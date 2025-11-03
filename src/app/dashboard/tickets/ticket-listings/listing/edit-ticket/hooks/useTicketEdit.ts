import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { File } from 'src/components/file-dropzone';
import { TicketCreationFormState, AssigneeOption, TicketType, ValidationResult } from '../../create-ticket/types/ticket-creation.types';
import { TicketEditService } from '../services/ticket-edit.service';
import { TicketEditDto } from '../dto/ticket-edit.dto';

/**
 * Custom hook for managing ticket edit state and operations
 */
export const useTicketEdit = (ticketId: string | null, showSnackbar?: (type: 'success' | 'error' | 'info' | 'warning', message: string) => void) => {
  // Use provided snackbar function or create a default one
  const enqueueSnackbar =
    showSnackbar ||
    ((type: string, message: string) => {
      // Silent fallback - no logging
    });

  // Initialize form state
  const [formState, setFormState] = useState<TicketCreationFormState>({
    // Basic fields
    selectedTicketType: [''],
    selectedTicketTypeId: '',
    selectedTicketForm: [''],
    priority: '',
    isDescriptionValue: '',
    isMaxLength: 500,

    // Date fields
    isStartDate: null,
    isEndDate: null,

    // Selection fields
    assigneeCount: [],
    locationInputValue: '',
    selectedLocationRows: [],
    selectedLocations: false,

    // Dynamic field values
    dynamicFieldValues: {},

    // File handling
    files: [],
    isUploadDocumentComplete: false,
    progress: 0,
    showProgress: false,

    // Loading states
    buttonLoading: false,
    ticketTypesLoading: false,
    workflowLoading: false,
    configurationLoading: false,
    assigneesLoading: false,
    locationsLoading: false,
    prioritiesLoading: false,

    // Options
    ticketTypes: [],
    ticketTypesApi: [],
    workflowOptions: [],
    assigneesOptions: [],
    locationsOptions: [],
    priorities: [],

    // Configuration
    ticketTypeConfiguration: null,
  });

  // Loading state for initial ticket data
  const [isLoadingTicket, setIsLoadingTicket] = useState(false);
  const [ticketData, setTicketData] = useState<any>(null);

  // Use ref to access latest formState without causing dependency issues
  const formStateRef = useRef(formState);
  useEffect(() => {
    formStateRef.current = formState;
  }, [formState]);

  // Dialog states
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  // Create DTO instance
  const ticketDto = useMemo(() => new TicketEditDto(formState), [formState]);

  // Validation
  const validation = useMemo(() => ticketDto.validate(), [ticketDto]);

  /**
   * Updates form state
   */
  const updateFormState = useCallback((updates: Partial<TicketCreationFormState>) => {
    setFormState(prev => ({ ...prev, ...updates }));
  }, []);

  /**
   * Fetches initial data (ticket types, priorities, etc.)
   */
  const initializeData = useCallback(async () => {
    const controller = new AbortController();

    try {
      // Fetch ticket types
      updateFormState({ ticketTypesLoading: true });
      const ticketTypes = await TicketEditService.fetchTicketTypes(controller.signal);
      updateFormState({
        ticketTypes,
        ticketTypesApi: ticketTypes.map(type => type.name),
        ticketTypesLoading: false,
      });

      // Fetch priorities
      updateFormState({ prioritiesLoading: true });
      const priorityOptions = await TicketEditService.fetchPriorities();
      const priorityNames = priorityOptions.map(p => p.name);
      updateFormState({
        priorities: priorityNames,
        priorityOptions,
        // Don't set default priority here - let the ticket data set it
        priority: '',
        prioritiesLoading: false,
      });

      // Fetch initial assignees and locations
      await Promise.all([fetchAssignees(''), fetchLocations('')]);
    } catch (error) {
      enqueueSnackbar('error', 'Failed to load initial data');
      updateFormState({
        ticketTypesLoading: false,
        prioritiesLoading: false,
      });
    }

    return () => controller.abort();
  }, [enqueueSnackbar, updateFormState]);

  /**
   * Fetches ticket data by ID
   */
  const fetchTicketData = useCallback(
    async (id: string) => {
      if (!id) {
        return;
      }

      setIsLoadingTicket(true);

      try {
        const data = await TicketEditService.fetchTicket(id);
        setTicketData(data);

        // Get ticket type ID from response
        const ticketTypeId = data?.ticketTypeId || data?.ticketType?.id || data?.typeId;

        if (ticketTypeId) {
          // Fetch ticket type configuration first
          const configuration = await TicketEditService.fetchTicketTypeConfiguration(ticketTypeId);

          const workflows = configuration.availableWorkflows || [];
          const workflowNames = workflows.map(w => w.name).filter(Boolean);

          // Get workflow ID from the ticket data or configuration
          const workflowId = data?.formConfigurationId || data?.workflow?.id;
          const workflowName =
            data?.formConfigurationName || data?.workflow?.name || data?.workflowName || workflows.find(w => w.id === workflowId)?.name || '';

          // Ensure we have priorities, assignees and locations loaded before transforming
          // They're needed to map IDs to names
          let prioritiesList = formStateRef.current.priorityOptions || [];
          let assigneesList = formStateRef.current.assigneesOptions;
          let locationsList = formStateRef.current.locationOptions || [];

          // If priorities are not loaded yet, fetch them (CRITICAL for priority mapping)
          if (prioritiesList.length === 0) {
            prioritiesList = await TicketEditService.fetchPriorities();
          }

          // If assignees are not loaded yet, fetch them
          if (assigneesList.length === 0) {
            assigneesList = await TicketEditService.fetchAssignees('', 0, 100);
          }

          // If locations are not loaded yet, fetch them
          if (locationsList.length === 0) {
            const locations = await TicketEditService.fetchLocations('', 0, 100);
            locationsList = locations;
          }

          // Update form state with fetched options first
          const priorityNames = prioritiesList.map(p => p.name);
          updateFormState({
            priorities: priorityNames,
            priorityOptions: prioritiesList,
            assigneesOptions: assigneesList,
            locationOptions: locationsList,
            locationsOptions: locationsList.map(l => l.name),
          });

          // Merge ticket data with configuration for transformation
          const ticketDataWithConfig = {
            ...data,
            ticketTypeConfiguration: configuration,
            configuredFields: configuration.configuredFields || [],
          };

          // Transform API response to form state
          // Use ref to get latest formState values without causing dependency issues
          const currentState = formStateRef.current;
          const transformedState = TicketEditDto.transformApiResponseToFormState(
            ticketDataWithConfig,
            currentState.ticketTypes,
            prioritiesList, // Use freshly fetched priorities (CRITICAL)
            assigneesList, // Use freshly fetched assignees
            locationsList // Use freshly fetched locations
          );

          // Merge transformed state with configuration and workflow
          updateFormState({
            ...transformedState,
            selectedTicketTypeId: ticketTypeId,
            selectedTicketType: [data?.ticketTypeName || data?.typeName || ''],
            selectedTicketForm: workflowName ? [workflowName] : [],
            ticketTypeConfiguration: configuration,
            workflowOptions: workflowNames,
            priorities: priorityNames, // Ensure we keep the fetched priorities
            priorityOptions: prioritiesList, // Ensure we keep the priority options
            assigneesOptions: assigneesList, // Ensure we keep the fetched assignees
            locationOptions: locationsList, // Ensure we keep the fetched locations
            locationsOptions: locationsList.map(l => l.name),
            configurationLoading: false,
            workflowLoading: false,
          });
        }
      } catch (error) {
        enqueueSnackbar('error', 'Failed to load ticket data');
      } finally {
        setIsLoadingTicket(false);
      }
    },
    [enqueueSnackbar, updateFormState]
  );

  /**
   * Handles ticket type change and loads configuration
   */
  const handleTicketTypeChange = useCallback(
    async (ticketTypeId: string, existingTicketData?: any) => {
      updateFormState({
        selectedTicketTypeId: ticketTypeId,
        configurationLoading: true,
        workflowLoading: true,
      });

      try {
        const configuration = await TicketEditService.fetchTicketTypeConfiguration(ticketTypeId);

        const workflows = configuration.availableWorkflows || [];
        const workflowNames = workflows.map(w => w.name).filter(Boolean);

        updateFormState({
          ticketTypeConfiguration: configuration,
          workflowOptions: workflowNames,
          configurationLoading: false,
          workflowLoading: false,
        });

        // If we have existing ticket data, transform it to form state
        if (existingTicketData) {
          const transformedState = TicketEditDto.transformApiResponseToFormState(
            existingTicketData,
            formState.ticketTypes,
            formState.priorityOptions || [],
            formState.assigneesOptions,
            formState.locationOptions || []
          );
          updateFormState(transformedState);
        }
      } catch (error) {
        enqueueSnackbar('error', 'Failed to load ticket type configuration');
        updateFormState({
          configurationLoading: false,
          workflowLoading: false,
        });
      }
    },
    [formState.ticketTypes, formState.priorityOptions, formState.assigneesOptions, formState.locationOptions, updateFormState, enqueueSnackbar]
  );

  /**
   * Fetches assignees with search
   */
  const fetchAssignees = useCallback(
    async (search: string) => {
      try {
        updateFormState({ assigneesLoading: true });
        const assignees = await TicketEditService.fetchAssignees(search, 0, 10);
        updateFormState({
          assigneesOptions: assignees,
          assigneesLoading: false,
        });
      } catch (error) {
        updateFormState({ assigneesLoading: false });
      }
    },
    [updateFormState]
  );

  /**
   * Fetches locations with search
   */
  const fetchLocations = useCallback(
    async (search: string) => {
      try {
        updateFormState({ locationsLoading: true });
        const locations = await TicketEditService.fetchLocations(search, 0, 10);
        updateFormState({
          locationsOptions: locations.map(l => l.name),
          locationOptions: locations,
          locationsLoading: false,
        });
      } catch (error) {
        updateFormState({ locationsLoading: false });
      }
    },
    [updateFormState]
  );

  /**
   * Handles priority change
   */
  const handlePriorityChange = useCallback(
    (event: React.MouseEvent<HTMLElement>, newPriority: string) => {
      updateFormState({ priority: newPriority });
    },
    [updateFormState]
  );

  /**
   * Handles workflow change
   */
  const handleWorkflowChange = useCallback(
    (newValue: string | null) => {
      updateFormState({ selectedTicketForm: [(newValue ?? '') as string] });
    },
    [updateFormState]
  );

  /**
   * File handling functions
   */
  const handleFilesDrop = useCallback(
    (newFiles: File[]): void => {
      updateFormState({
        files: [...formState.files, ...newFiles],
      });
    },
    [formState.files, updateFormState]
  );

  const handleFileRemove = useCallback(
    (file: File): void => {
      updateFormState({
        files: formState.files.filter(_file => _file.path !== file.path),
      });
    },
    [formState.files, updateFormState]
  );

  const handleFilesRemoveAll = useCallback((): void => {
    updateFormState({
      files: [],
      isUploadDocumentComplete: false,
    });
  }, [updateFormState]);

  /**
   * Starts file upload progress simulation
   */
  const startUploadProgress = useCallback(async () => {
    try {
      updateFormState({ progress: 0, showProgress: true, isUploadDocumentComplete: false });
      await TicketEditService.uploadFiles(formState.files, (percent: number) => {
        updateFormState({ progress: percent, showProgress: true });
      });
      updateFormState({ progress: 100, isUploadDocumentComplete: true });
      setTimeout(() => updateFormState({ showProgress: false }), 800);
      enqueueSnackbar('success', 'Files uploaded');
    } catch (e) {
      enqueueSnackbar('error', 'Failed to upload files');
      updateFormState({ showProgress: false });
    }
  }, [formState.files, updateFormState, enqueueSnackbar]);

  /**
   * Updates the ticket
   */
  const handleUpdateTicket = useCallback(async () => {
    if (!ticketId) {
      enqueueSnackbar('error', 'Ticket ID is required');
      return;
    }

    try {
      updateFormState({ buttonLoading: true });

      // Validate form
      const validationResult = ticketDto.validate();
      if (!validationResult.isValid) {
        enqueueSnackbar('error', 'Please fix the form errors before submitting');
        updateFormState({ buttonLoading: false });
        return;
      }

      // Create API payload
      const payload = ticketDto.createApiPayload();

      // Update ticket
      const response = await TicketEditService.updateTicket(ticketId, payload);

      enqueueSnackbar('success', 'Ticket updated successfully');
      setSuccessDialogOpen(true);
    } catch (error) {
      enqueueSnackbar('error', 'Failed to update ticket');
    } finally {
      updateFormState({ buttonLoading: false });
    }
  }, [ticketId, ticketDto, updateFormState, enqueueSnackbar]);

  /**
   * Resets the form to initial state
   */
  const resetForm = useCallback(() => {
    const initialState = {
      selectedTicketType: [''],
      selectedTicketTypeId: '',
      selectedTicketForm: [''],
      priority: '',
      isDescriptionValue: '',
      assigneeCount: [],
      locationInputValue: '',
      selectedLocationRows: [],
      dynamicFieldValues: {},
      files: [],
      isUploadDocumentComplete: false,
      progress: 0,
      showProgress: false,
      buttonLoading: false,
    };
    updateFormState({
      ...initialState,
      // Keep the loaded options
      ticketTypes: formState.ticketTypes,
      ticketTypesApi: formState.ticketTypesApi,
      priorities: formState.priorities,
      assigneesOptions: formState.assigneesOptions,
      locationsOptions: formState.locationsOptions,
    });
  }, [formState.ticketTypes, formState.ticketTypesApi, formState.priorities, formState.assigneesOptions, formState.locationsOptions, updateFormState]);

  /**
   * Handles dialog close events
   */
  const handleSuccessDialogClose = useCallback(() => {
    setSuccessDialogOpen(false);
  }, []);

  const handleCancelDialogClose = useCallback(() => {
    setCancelDialogOpen(false);
  }, []);

  // Initialize data on mount
  useEffect(() => {
    initializeData();
  }, [initializeData]);

  // Fetch ticket data when ticketId changes
  useEffect(() => {
    if (ticketId && !isLoadingTicket) {
      fetchTicketData(ticketId);
    }
    // Only depend on ticketId to avoid infinite loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  return {
    // State
    formState,
    validation,
    ticketData,
    isLoadingTicket,
    successDialogOpen,
    cancelDialogOpen,

    // Actions
    updateFormState,
    handleTicketTypeChange,
    handleWorkflowChange,
    handlePriorityChange,
    handleFilesDrop,
    handleFileRemove,
    handleFilesRemoveAll,
    startUploadProgress,
    handleUpdateTicket,
    resetForm,
    fetchAssignees,
    fetchLocations,

    // Dialog handlers
    handleSuccessDialogClose,
    handleCancelDialogClose,
    setSuccessDialogOpen,
    setCancelDialogOpen,

    // Computed values
    isFormValid: validation.isValid,
    isReadyForSubmission: ticketDto.isReadyForSubmission(),
    ticketSummary: ticketDto.getTicketSummary(),
  };
};
