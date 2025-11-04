import { useState, useEffect, useCallback, useMemo } from 'react';
import { File } from 'src/components/file-dropzone';
import { 
  TicketCreationFormState, 
  AssigneeOption, 
  TicketType,
  ValidationResult 
} from '../types/ticket-creation.types';
import { TicketCreationService } from '../services/ticket-creation.service';
import { TicketCreationDto } from '../dto/ticket-creation.dto';

/**
 * Custom hook for managing ticket creation state and operations
 */
export const useTicketCreation = (showSnackbar?: (type: 'success' | 'error' | 'info' | 'warning', message: string) => void) => {
  // Use provided snackbar function or create a default one
  const enqueueSnackbar = showSnackbar || ((type: string, message: string) => {
    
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

  // Dialog states
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  // Create DTO instance
  const ticketDto = useMemo(() => new TicketCreationDto(formState), [formState]);

  // Validation
  const validation = useMemo(() => ticketDto.validate(), [ticketDto]);

  /**
   * Updates form state
   */
  const updateFormState = useCallback((updates: Partial<TicketCreationFormState>) => {
    setFormState(prev => ({ ...prev, ...updates }));
  }, []);

  /**
   * Fetches initial data when component mounts
   */
  const initializeData = useCallback(async () => {
    const controller = new AbortController();

    try {
      // Fetch ticket types
      updateFormState({ ticketTypesLoading: true });
      const ticketTypes = await TicketCreationService.fetchTicketTypes(controller.signal);
      updateFormState({ 
        ticketTypes,
        ticketTypesApi: ticketTypes.map(type => type.name),
        ticketTypesLoading: false 
      });

      // Fetch priorities (ids + names). Keep names for UI, store options for DTO mapping
      updateFormState({ prioritiesLoading: true });
      const priorityOptions = await TicketCreationService.fetchPriorities();
      const priorityNames = priorityOptions.map(p => p.name);
      updateFormState({ 
        priorities: priorityNames,
        priorityOptions,
        priority: priorityNames.length > 0 ? priorityNames[0] : '',
        prioritiesLoading: false 
      });

      // Fetch initial assignees and locations
      await Promise.all([
        fetchAssignees(''),
        fetchLocations('')
      ]);

    } catch (error) {
      
      enqueueSnackbar('error', 'Failed to load initial data');
      updateFormState({ 
        ticketTypesLoading: false,
        prioritiesLoading: false 
      });
    }

    return () => controller.abort();
  }, [enqueueSnackbar, updateFormState]);

  /**
   * Fetches assignees with search
   */
  const fetchAssignees = useCallback(async (search: string) => {
    try {
      updateFormState({ assigneesLoading: true });
      const trimmed = (search || '').trim();
      if (trimmed.length > 0) {
        const pageSize = 100;
        let skip = 0;
        const all: AssigneeOption[] = [];
        // Paginate until fewer than pageSize items are returned
        // Safeguard: stop after 2000 items to avoid runaway requests
        const maxItems = 2000;
        while (all.length < maxItems) {
          const chunk = await TicketCreationService.fetchAssignees(trimmed, skip, pageSize);
          all.push(...chunk);
          if (chunk.length < pageSize) break;
          skip += pageSize;
        }
        // De-dup by id in case of overlaps
        const unique = Array.from(new Map(all.map(a => [a.id, a])).values());
        updateFormState({ 
          assigneesOptions: unique,
          assigneesLoading: false 
        });
        return;
      }
      // Initial (no search): only first page of 10
      const assignees = await TicketCreationService.fetchAssignees('', 0, 10);
      updateFormState({ 
        assigneesOptions: assignees,
        assigneesLoading: false 
      });
    } catch (error) {
      
      updateFormState({ assigneesLoading: false });
    }
  }, [updateFormState]);

  /**
   * Fetches locations with search
   */
  const fetchLocations = useCallback(async (search: string) => {
    try {
      updateFormState({ locationsLoading: true });
      const locations = await TicketCreationService.fetchLocations(search, 0, 10);
      updateFormState({ 
        locationsOptions: locations.map(l => l.name),
        locationOptions: locations,
        locationsLoading: false 
      });
    } catch (error) {
      
      updateFormState({ locationsLoading: false });
    }
  }, [updateFormState]);

  /**
   * Handles ticket type change
   */
  const handleTicketTypeChange = useCallback(async (newValue: string | null) => {
    const newTicketType = (newValue ?? '') as string;
    const typeId = formState.ticketTypes.find(t => t.name === newTicketType)?.id || '';

    updateFormState({
      selectedTicketType: [newTicketType],
      selectedTicketTypeId: typeId,
      selectedTicketForm: [''], // Reset workflow
      workflowOptions: [], // Clear workflows
    });

    if (!typeId) return;

    try {
      updateFormState({ configurationLoading: true, workflowLoading: true });
      
      const configuration = await TicketCreationService.fetchTicketTypeConfiguration(typeId);
      
      const workflows = configuration.availableWorkflows || [];
      const workflowNames = workflows.map(w => w.name).filter(Boolean);

      updateFormState({
        ticketTypeConfiguration: configuration,
        workflowOptions: workflowNames,
        configurationLoading: false,
        workflowLoading: false,
      });
    } catch (error) {
      
      enqueueSnackbar('error', 'Failed to load ticket type configuration');
      updateFormState({ 
        configurationLoading: false,
        workflowLoading: false 
      });
    }
  }, [formState.ticketTypes, updateFormState, enqueueSnackbar]);

  /**
   * Handles priority change
   */
  const handlePriorityChange = useCallback((event: React.MouseEvent<HTMLElement>, newPriority: string) => {
    updateFormState({ priority: newPriority });
  }, [updateFormState]);

  /**
   * Handles workflow change
   */
  const handleWorkflowChange = useCallback((newValue: string | null) => {
    updateFormState({ selectedTicketForm: [(newValue ?? '') as string] });
  }, [updateFormState]);

  /**
   * File handling functions
   */
  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    updateFormState({ 
      files: [...formState.files, ...newFiles] 
    });
  }, [formState.files, updateFormState]);

  const handleFileRemove = useCallback((file: File): void => {
    updateFormState({ 
      files: formState.files.filter(_file => _file.path !== file.path) 
    });
  }, [formState.files, updateFormState]);

  const handleFilesRemoveAll = useCallback((): void => {
    updateFormState({ 
      files: [],
      isUploadDocumentComplete: false 
    });
  }, [updateFormState]);

  /**
   * Starts file upload progress simulation
   */
  const startUploadProgress = useCallback(async () => {
    try {
      updateFormState({ progress: 0, showProgress: true, isUploadDocumentComplete: false });
      await TicketCreationService.uploadFiles(formState.files, (percent: number) => {
        updateFormState({ progress: percent, showProgress: true });
      });
      updateFormState({ progress: 100, isUploadDocumentComplete: true });
      // Optionally hide progress after short delay
      setTimeout(() => updateFormState({ showProgress: false }), 800);
      enqueueSnackbar('success', 'Files uploaded');
    } catch (e) {
      
      enqueueSnackbar('error', 'Failed to upload files');
      updateFormState({ showProgress: false });
    }
  }, [formState.files, updateFormState, enqueueSnackbar]);

  /**
   * Creates the ticket
   */
  const handleCreateTicket = useCallback(async () => {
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

      // Create ticket
      const response = await TicketCreationService.createTicket(payload);
      
      enqueueSnackbar('success', 'Ticket created successfully');
      setSuccessDialogOpen(true);
      
      // Reset form
      resetForm();

    } catch (error) {
      
      enqueueSnackbar('error', 'Failed to create ticket');
    } finally {
      updateFormState({ buttonLoading: false });
    }
  }, [ticketDto, updateFormState, enqueueSnackbar]);

  /**
   * Resets the form to initial state
   */
  const resetForm = useCallback(() => {
    const initialState = TicketCreationDto.getInitialFormState();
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

  return {
    // State
    formState,
    validation,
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
    handleCreateTicket,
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
