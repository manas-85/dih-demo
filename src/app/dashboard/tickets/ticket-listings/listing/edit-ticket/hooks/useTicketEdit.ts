/**
 * Custom hook for managing ticket edit state and operations
 * 
 * This hook provides a complete interface for editing tickets, including:
 * - Form state management
 * - Data fetching and transformation
 * - File upload handling
 * - Partial update diff computation
 * - Validation and error handling
 * 
 * @param ticketId - The ID of the ticket to edit, or null for new tickets
 * @param showSnackbar - Optional callback for displaying snackbar notifications
 * @returns Hook interface with state and handlers
 */

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import dayjs from 'dayjs';
import type { File } from 'src/components/file-dropzone';
import {
  TicketCreationFormState,
  AssigneeOption,
  LocationOption,
  DefaultFieldIds,
  ApiTicketResponse,
  TicketTypeConfiguration,
  MediaFilePayload,
} from '@/types/tickets';
import {
  fetchTicket,
  updateTicketPartial,
  fetchTicketTypes,
  fetchTicketTypeConfiguration,
  fetchPriorities,
  fetchAssignees as fetchAssigneesApi,
  fetchLocations as fetchLocationsApi,
} from '@/app/api/tickets/editTicket';
import { validateTicketFormState } from '../../create-ticket/hooks/useTicketCreation';
import { UploadFileResponse } from '@/types/storage';
import { storageApi } from '@/app/api/storage';
import { validateFiles } from '../../shared/utils/file-validation';
import { toIsoOrNull } from './utils/ticket-edit-helpers';
import { transformApiResponseToFormState, TicketEditError, resolveDataTypeId, normalizeDateToIso } from './utils/ticket-edit-transformers';
import {
  createInitialSnapshot,
  computeFieldResponseDiffs,
  rebuildFileAdditionsAfterUpload,
  FieldResponseDiff,
} from './utils/ticket-edit-snapshot';
import { SnapshotEntry } from './utils/ticket-edit-helpers';
import { DataTypeEnum } from '@/types/dataTypeEnum';

// ============================================================================
// Error Handling Utilities
// ============================================================================

/**
 * Logs errors with context for debugging
 */
function logError(error: unknown, context: string, additionalContext?: Record<string, unknown>): void {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorStack = error instanceof Error ? error.stack : undefined;
  
  console.error(`[useTicketEdit] ${context}`, {
    error: errorMessage,
    stack: errorStack,
    ...additionalContext,
  });
}

/**
 * Creates a safe snackbar function that handles errors
 */
function createSafeSnackbar(
  showSnackbar?: (type: 'success' | 'error' | 'info' | 'warning', message: string) => void
): (type: 'success' | 'error' | 'info' | 'warning', message: string) => void {
  return (type: string, message: string) => {
    try {
      if (showSnackbar) {
        showSnackbar(type as 'success' | 'error' | 'info' | 'warning', message);
      }
    } catch (error) {
      logError(error, 'Error in snackbar callback', { type, message });
    }
  };
}

// ============================================================================
// Initial State
// ============================================================================

/**
 * Creates initial form state
 */
function createInitialFormState(): TicketCreationFormState {
  return {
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
    assigneeInputValue: '',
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
    
    // Linkages
    allowTicketLinking: false,
  };
}

// ============================================================================
// Main Hook
// ============================================================================

export const useTicketEdit = (
  ticketId: string | null,
  showSnackbar?: (type: 'success' | 'error' | 'info' | 'warning', message: string) => void
) => {
  // Safe snackbar function with error handling
  const enqueueSnackbar = useMemo(() => createSafeSnackbar(showSnackbar), [showSnackbar]);

  // Initialize form state
  const [formState, setFormState] = useState<TicketCreationFormState>(createInitialFormState);

  // Loading state for initial ticket data
  const [isLoadingTicket, setIsLoadingTicket] = useState(false);
  const [ticketData, setTicketData] = useState<ApiTicketResponse | null>(null);

  // Snapshot of initial values for diff computation
  const initialSnapshotRef = useRef<Record<string, SnapshotEntry> | null>(null);

  // Store original form state to restore on cancel
  const originalFormStateRef = useRef<Partial<TicketCreationFormState> | null>(null);

  // Use ref to access latest formState without causing dependency issues
  const formStateRef = useRef(formState);
  useEffect(() => {
    formStateRef.current = formState;
  }, [formState]);

  // Dialog states
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  // Validation - memoized to avoid unnecessary recalculations
  const validation = useMemo(() => {
    try {
      let stateForValidation: TicketCreationFormState = formState;

      // Special handling for Planned Date when editing an existing ticket:
      // - If the original planned date (from ticketData) is in the past
      // - AND the user has NOT changed the planned date value
      //   → skip planned-date-in-past validation by treating it as unchanged
      if (ticketData?.plannedDate) {
        const today = dayjs().startOf('day');

        const original = dayjs(ticketData.plannedDate).startOf('day');
        const current = formState.isStartDate ? dayjs(formState.isStartDate).startOf('day') : null;

        const originalIsPast = original.isValid() && original.isBefore(today, 'day');
        const userHasNotChangedDate = current !== null && current.isSame(original, 'day');

        if (originalIsPast && userHasNotChangedDate) {
          // Clone state and clear isStartDate just for validation purposes,
          // so validateTicketFormState does not flag the historical planned date.
          stateForValidation = {
            ...formState,
            isStartDate: null,
          };
        }
      }

      return validateTicketFormState(stateForValidation);
    } catch (error) {
      logError(error, 'Validation error', { formState });
      return { isValid: false, errors: {} };
    }
  }, [formState, ticketData]);

  // ============================================================================
  // State Management
  // ============================================================================

  /**
   * Updates form state with type safety
   */
  const updateFormState = useCallback((updates: Partial<TicketCreationFormState>) => {
    setFormState(prev => {
      try {
        return { ...prev, ...updates };
      } catch (error) {
        logError(error, 'Error updating form state', { updates });
        return prev;
      }
    });
  }, []);

  // ============================================================================
  // Data Fetching
  // ============================================================================

  /**
   * Fetches initial data (ticket types, priorities, etc.)
   */
  const initializeData = useCallback(async () => {
    const controller = new AbortController();

    try {
      // Fetch ticket types
      updateFormState({ ticketTypesLoading: true });
      const ticketTypes = await fetchTicketTypes(controller.signal);
      updateFormState({
        ticketTypes,
        ticketTypesApi: ticketTypes.map(type => type.name),
        ticketTypesLoading: false,
      });

      // Fetch priorities
      updateFormState({ prioritiesLoading: true });
      const priorityOptions = await fetchPriorities();
      const priorityNames = priorityOptions.map(p => p.name);
      updateFormState({
        priorities: priorityNames,
        priorityOptions,
        priority: '', // Don't set default priority here - let the ticket data set it
        prioritiesLoading: false,
      });
    } catch (error) {
      logError(error, 'Failed to initialize data');
      enqueueSnackbar('error', 'Failed to load initial data');
      updateFormState({
        ticketTypesLoading: false,
        prioritiesLoading: false,
      });
    }

    return () => {
      controller.abort();
    };
  }, [enqueueSnackbar, updateFormState]);

  /**
   * Extracts assignees and locations from configuration
   */
  function extractOptionsFromConfiguration(configuration: TicketTypeConfiguration): {
    assignees: AssigneeOption[];
    locations: LocationOption[];
  } {
    const configuredFields = configuration.configuredFields || [];
    
    const assigneeField = configuredFields.find(cf => 
      cf.defaultFieldId?.includes(DefaultFieldIds.AssignedTo)
    );
    const locationField = configuredFields.find(cf => 
      cf.defaultFieldId?.includes(DefaultFieldIds.Locations)
    );

    // Extract initial assignees from initialOptions
    const assigneeInitialOptions = assigneeField?.initialOptions || assigneeField?.InitialOptions || [];
    const assignees: AssigneeOption[] = assigneeInitialOptions.map(opt => ({
      id: opt.value,
      name: opt.label || opt.value,
      email: undefined,
    }));

    // Extract initial locations from initialOptions
    const locationInitialOptions = locationField?.initialOptions || locationField?.InitialOptions || [];
    const locations: LocationOption[] = locationInitialOptions.map(opt => ({
      id: opt.value,
      name: opt.label || opt.value,
    }));

    return { assignees, locations };
  }

  /**
   * Enriches assignees list with ticket response data
   */
  function enrichAssigneesFromTicket(
    assignees: AssigneeOption[],
    ticketFieldResponses: Array<Record<string, unknown>>
  ): AssigneeOption[] {
    const ticketAssigneeField = ticketFieldResponses.find((fr: Record<string, unknown>) => {
      const defaultFieldId = fr.defaultFieldId as string | undefined;
      // Fallback to name-based detection when defaultFieldId is missing from API
      const fieldName = (fr.fieldName as string | undefined) || (fr.displayName as string | undefined) || '';
      const isAssigneeByName = fieldName.trim().toLowerCase() === 'assignee';
      return defaultFieldId?.includes(DefaultFieldIds.AssignedTo) || isAssigneeByName;
    });

    if (!ticketAssigneeField || !('dropdownSelections' in ticketAssigneeField)) {
      return assignees;
    }

    const selections = (ticketAssigneeField as { dropdownSelections?: unknown[] }).dropdownSelections || [];
    const existingIds = new Set(assignees.map(a => a.id));
    const enriched = [...assignees];

    selections.forEach((sel: unknown) => {
      const selection = sel as { value?: string | number; id?: string | number; displayText?: string };
      const assigneeId = String(selection.value || selection.id || '');
      const displayText = selection.displayText || '';
      
      if (assigneeId && displayText && !existingIds.has(assigneeId)) {
        enriched.push({
          id: assigneeId,
          name: displayText,
        });
        existingIds.add(assigneeId);
      }
    });

    return enriched;
  }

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
        const data = await fetchTicket(id);
        setTicketData(data);

        // Get ticket type ID from response
        const ticketTypeId = data?.ticketTypeId || (data?.ticketType?.id as string) || (data?.typeId as string);

        if (!ticketTypeId) {
          throw new TicketEditError('Ticket type ID not found in response', 'MISSING_TICKET_TYPE_ID', { data });
        }

        // Fetch ticket type configuration
        const configuration = await fetchTicketTypeConfiguration(ticketTypeId);

        const workflows = configuration.availableWorkflows || [];
        const workflowNames = workflows.map(w => w.name).filter(Boolean);

        // Get workflow ID from the ticket data or configuration
        const workflowId = data?.formConfigurationId || (data?.workflow?.id as string);
        const workflowName =
          (data?.formConfigurationName as string) ||
          (data?.workflow?.name as string) ||
          (data?.workflowName as string) ||
          workflows.find(w => w.id === workflowId)?.name ||
          '';

        // Ensure we have priorities loaded before transforming
        let prioritiesList = formStateRef.current.priorityOptions || [];
        if (prioritiesList.length === 0) {
          prioritiesList = await fetchPriorities();
        }

        // Extract initial assignees and locations from configuration
        const { assignees: initialAssignees, locations: initialLocations } = extractOptionsFromConfiguration(configuration);

        // Enrich assignees with ticket response data
        const ticketFieldResponses = 
          (data?.fieldResponses || data?.fields || data?.fieldResponse || []) as Array<Record<string, unknown>>;
        const assigneesList = enrichAssigneesFromTicket(initialAssignees, ticketFieldResponses);

        // Update form state with fetched options first
        const priorityNames = prioritiesList.map(p => p.name);
        updateFormState({
          priorities: priorityNames,
          priorityOptions: prioritiesList,
          assigneesOptions: assigneesList,
          locationOptions: initialLocations,
          locationsOptions: initialLocations.map(l => l.name),
        });

        // Merge ticket data with configuration for transformation
        const ticketDataWithConfig: ApiTicketResponse = {
          ...data,
          ticketTypeConfiguration: configuration,
          configuredFields: configuration.configuredFields || [],
        } as ApiTicketResponse;

        // Transform API response to form state
        const currentState = formStateRef.current;
        const transformedState = transformApiResponseToFormState(
          ticketDataWithConfig,
          currentState.ticketTypes,
          prioritiesList,
          assigneesList,
          initialLocations
        );

        // Build initial snapshot for diffing FROM TRANSFORMED STATE to avoid phantom diffs
        const configured = configuration.configuredFields || [];
        const snap = createInitialSnapshot(
          transformedState,
          configured,
          prioritiesList,
          initialLocations,
          {
            plannedDate: data?.plannedDate as string | undefined,
            priorityId: data?.priorityId as string | number | undefined,
          }
        );

        initialSnapshotRef.current = snap;

        // Store the original form state for reset on cancel
        const originalState: Partial<TicketCreationFormState> = {
          ...transformedState,
          selectedTicketTypeId: ticketTypeId,
          selectedTicketType: [(data?.ticketTypeName || data?.typeName || '') as string],
          selectedTicketForm: workflowName ? [workflowName] : [],
          allowTicketLinking: Boolean((data as any)?.allowTicketLinking),
          ticketTypeConfiguration: configuration,
          workflowOptions: workflowNames,
          priorities: priorityNames,
          priorityOptions: prioritiesList,
          assigneesOptions: assigneesList,
          locationOptions: initialLocations,
          locationsOptions: initialLocations.map(l => l.name),
          configurationLoading: false,
          workflowLoading: false,
        };
        originalFormStateRef.current = originalState;

        // Finally, push transformed state into UI
        updateFormState(originalState);
      } catch (error) {
        logError(error, 'Failed to fetch ticket data', { ticketId: id });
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
    async (ticketTypeId: string, existingTicketData?: ApiTicketResponse) => {
      updateFormState({
        selectedTicketTypeId: ticketTypeId,
        configurationLoading: true,
        workflowLoading: true,
      });

      try {
        const configuration = await fetchTicketTypeConfiguration(ticketTypeId);

        const workflows = configuration.availableWorkflows || [];
        const workflowNames = workflows.map(w => w.name).filter(Boolean);

        // Extract initial assignees and locations from configuration
        const { assignees: initialAssignees, locations: initialLocations } = extractOptionsFromConfiguration(configuration);

        updateFormState({
          ticketTypeConfiguration: configuration,
          workflowOptions: workflowNames,
          assigneesOptions: initialAssignees,
          locationOptions: initialLocations,
          locationsOptions: initialLocations.map(l => l.name),
          configurationLoading: false,
          workflowLoading: false,
        });

        // If we have existing ticket data, transform it to form state
        if (existingTicketData) {
          const transformedState = transformApiResponseToFormState(
            existingTicketData,
            formState.ticketTypes,
            formState.priorityOptions || [],
            formState.assigneesOptions,
            formState.locationOptions || []
          );
          updateFormState(transformedState);
        }
      } catch (error) {
        logError(error, 'Failed to load ticket type configuration', { ticketTypeId });
        enqueueSnackbar('error', 'Failed to load ticket type configuration');
        updateFormState({
          configurationLoading: false,
          workflowLoading: false,
        });
      }
    },
    [formState.ticketTypes, formState.priorityOptions, formState.assigneesOptions, formState.locationOptions, updateFormState, enqueueSnackbar]
  );

  // ============================================================================
  // Search and Fetch Utilities
  // ============================================================================

  /**
   * Fetches assignees with search - only called when user searches
   * Appends to existing assignees list (from config/ticket) rather than replacing
   */
  const fetchAssignees = useCallback(
    async (search: string) => {
      const trimmed = search.trim();
      // Only fetch if user is actually searching (not empty)
      if (!trimmed) {
        return;
      }

      updateFormState({ assigneesLoading: true });
      try {
        const fetchedAssignees = await fetchAssigneesApi(trimmed, 0);
        // Merge with existing assignees (from config/ticket), avoiding duplicates
        setFormState(prev => {
          const existingIds = new Set(prev.assigneesOptions.map(a => a.id));
          const newAssignees = fetchedAssignees.filter(a => !existingIds.has(a.id));
          return {
            ...prev,
            assigneesOptions: [...prev.assigneesOptions, ...newAssignees],
            assigneesLoading: false,
          };
        });
      } catch (error) {
        logError(error, 'Failed to fetch assignees', { search: trimmed });
        updateFormState({ assigneesLoading: false });
      }
    },
    [updateFormState]
  );

  /**
   * Fetches locations with search - only called when user searches
   * Appends to existing locations list (from config/ticket) rather than replacing
   */
  const fetchLocations = useCallback(
    async (search: string) => {
      const trimmed = search.trim();
      // Only fetch if user is actually searching (not empty)
      if (!trimmed) {
        return;
      }

      updateFormState({ locationsLoading: true });
      try {
        const fetchedLocations = await fetchLocationsApi(trimmed, 0);
        // Merge with existing locations (from config/ticket), avoiding duplicates
        setFormState(prev => {
          const existingIds = new Set((prev.locationOptions || []).map(l => l.id));
          const newLocations = fetchedLocations.filter(l => !existingIds.has(l.id));
          const mergedLocations = [...(prev.locationOptions || []), ...newLocations];
          return {
            ...prev,
            locationOptions: mergedLocations,
            locationsOptions: mergedLocations.map(l => l.name),
            locationsLoading: false,
          };
        });
      } catch (error) {
        logError(error, 'Failed to fetch locations', { search: trimmed });
        updateFormState({ locationsLoading: false });
      }
    },
    [updateFormState]
  );

  // ============================================================================
  // Form Field Handlers
  // ============================================================================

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

  // ============================================================================
  // File Handling
  // ============================================================================

  /**
   * Checks if a file is a new upload (not from API)
   */
  function isNewFile(file: File & { isExisting?: boolean; id?: string; mediaFileId?: string }): boolean {
    // Skip files that are marked as existing (from API)
    if (file.isExisting) return false;
    // Skip files that have an id (from API)
    if (file.id || file.mediaFileId) return false;
    // Only upload real File instances (not File-like objects from API)
    return file instanceof File;
  }

  /**
   * File handling functions
   * fieldId: if provided, this is a custom Document field; otherwise, it's the system Attachment field
   */
  const handleFilesDrop = useCallback(
    (newFiles: File[], fieldId?: string): void => {
      // Validate files using common validation function
      const { validFiles, rejectedFiles } = validateFiles(newFiles);
      
      // Show snackbar for rejected files
      if (rejectedFiles.length > 0) {
        rejectedFiles.forEach(({ result }) => {
          if (result.errorMessage) {
            enqueueSnackbar('error', result.errorMessage);
          }
        });
      }
      
      // Only add valid files to state
      if (validFiles.length > 0) {
        if (fieldId) {
          // Custom Document field - store in dynamicFieldValues
          const currentFiles = formState.dynamicFieldValues[fieldId] || [];
          updateFormState({
            dynamicFieldValues: {
              ...formState.dynamicFieldValues,
              [fieldId]: [...currentFiles, ...validFiles]
            }
          });
        } else {
          // System Attachment field - store in formState.files
          updateFormState({
            files: [...formState.files, ...validFiles],
          });
        }
      }
    },
    [formState.files, formState.dynamicFieldValues, updateFormState, enqueueSnackbar]
  );

  const handleFileRemove = useCallback(
    (file: File & { id?: string; mediaFileId?: string; objectName?: string; name?: string; path?: string }, fieldId?: string): void => {
      const fileToRemove = file;
      const objectName = fileToRemove.objectName;
      const fileName = fileToRemove.name || '';

      if (fieldId) {
        // Custom Document field - remove from dynamicFieldValues
        const currentFiles = (formState.dynamicFieldValues[fieldId] || []) as File[];
        const updatedFiles = currentFiles.filter(_file => {
          const fileObj = _file as File & { id?: string; mediaFileId?: string; path?: string; name?: string };
          // Prefer stable id for existing files (check both id and mediaFileId)
          const aId = fileObj.id || fileObj.mediaFileId || '';
          const bId = fileToRemove.id || fileToRemove.mediaFileId || '';
          if (aId || bId) {
            return String(aId) !== String(bId);
          }
          // Fallback to path or name comparison for new files
          if (fileObj.path || fileToRemove.path) return fileObj.path !== fileToRemove.path;
          return fileObj.name !== fileToRemove.name;
        });
        
        updateFormState({
          dynamicFieldValues: {
            ...formState.dynamicFieldValues,
            [fieldId]: updatedFiles
          }
        });
      } else {
        // System Attachment field - remove from formState.files
        const updatedFiles = formState.files.filter(_file => {
          const fileObj = _file as File & { id?: string; mediaFileId?: string; path?: string; name?: string };
          // Prefer stable id for existing files (check both id and mediaFileId)
          const aId = fileObj.id || fileObj.mediaFileId || '';
          const bId = fileToRemove.id || fileToRemove.mediaFileId || '';
          if (aId || bId) {
            return String(aId) !== String(bId);
          }
          // Fallback to path or name comparison for new files
          if (fileObj.path || fileToRemove.path) return fileObj.path !== fileToRemove.path;
          return fileObj.name !== fileToRemove.name;
        });

        // Also remove from uploadedFiles if it was a newly uploaded file
        const updatedUploadedFiles = formState.uploadedFiles?.filter((uploaded: UploadFileResponse) => {
          if (objectName && uploaded.objectName === objectName) return false;
          if (fileName && uploaded.fileName === fileName) return false;
          return true;
        }) || [];

        updateFormState({
          files: updatedFiles,
          uploadedFiles: updatedUploadedFiles,
        });
      }
    },
    [formState.files, formState.uploadedFiles, formState.dynamicFieldValues, updateFormState]
  );

  const handleFilesRemoveAll = useCallback((fieldId?: string): void => {
    if (fieldId) {
      // Custom Document field - clear from dynamicFieldValues
      updateFormState({ 
        dynamicFieldValues: {
          ...formState.dynamicFieldValues,
          [fieldId]: []
        }
      });
    } else {
      // System Attachment field - clear from formState.files
      updateFormState({
        files: [],
        uploadedFiles: [],
        isUploadDocumentComplete: false,
      });
    }
  }, [formState.dynamicFieldValues, updateFormState]);

  /**
   * Uploads files to storage
   * Only uploads real File instances - never uploads existing files from API (they use GET via proxy)
   */
  const handleFileUpload = useCallback(
    async (filesToUpload: File[]): Promise<void> => {
      if (filesToUpload.length === 0) return;

      // Filter to ensure only real File instances are uploaded (not File-like objects from API)
      const realFiles = filesToUpload.filter(isNewFile);

      if (realFiles.length === 0) return;

      // Validate files using common validation function (safety check)
      const { validFiles, rejectedFiles } = validateFiles(realFiles);
      
      // Show error messages for rejected files
      if (rejectedFiles.length > 0) {
        rejectedFiles.forEach(({ result }) => {
          if (result.errorMessage) {
            enqueueSnackbar('error', result.errorMessage);
          }
        });
      }

      if (validFiles.length === 0) {
        enqueueSnackbar('error', 'No valid files to upload. All files were either empty or exceeded the 10MB size limit.');
        return;
      }

      updateFormState({ showProgress: true, progress: 0, isUploadDocumentComplete: false });
      const uploadedFilesData: UploadFileResponse[] = [];

      try {
        for (let i = 0; i < validFiles.length; i++) {
          const file = validFiles[i];
          const uploadResponse = await storageApi.uploadFile(file);

          if (uploadResponse?.objectPath) {
            uploadedFilesData.push(uploadResponse);
          }

          // Update progress
          const percent = Math.round(((i + 1) / validFiles.length) * 100);
          updateFormState({ progress: percent });
        }

        // Merge new uploads with existing uploadedFiles (preserve existing from API)
        const existingUploadedFiles = formStateRef.current.uploadedFiles || [];
        updateFormState({
          uploadedFiles: [...existingUploadedFiles, ...uploadedFilesData],
          progress: 100,
          isUploadDocumentComplete: true,
        });

        // Hide progress after short delay
        setTimeout(() => updateFormState({ showProgress: false }), 800);
        enqueueSnackbar('success', 'Files uploaded');
      } catch (error) {
        logError(error, 'Error uploading files', { fileCount: realFiles.length });
        enqueueSnackbar('error', 'Failed to upload files. Please try again.');
        updateFormState({ showProgress: false });
      }
    },
    [updateFormState, enqueueSnackbar]
  );

  // Effect to auto-upload files when they are added
  // Only upload new files (not existing files from API which have id, mediaFileId, or isExisting properties)
  useEffect(() => {
    if (formState.showProgress) return; // Don't start new upload if one is in progress
    
    const uploadedFiles = Array.isArray(formState.uploadedFiles) ? formState.uploadedFiles : [];
    const allFilesToUpload: File[] = [];
    
    // Filter out existing files from system Attachment field - they should NOT trigger POST upload (use GET via proxy URL instead)
    const newAttachmentFiles = formState.files.filter(isNewFile);
    const attachmentFilesToUpload = newAttachmentFiles.filter((file: File) => 
      !uploadedFiles.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name)
    );
    allFilesToUpload.push(...attachmentFilesToUpload);
    
    // Check custom Document fields
    if (formState.ticketTypeConfiguration?.configuredFields) {
      formState.ticketTypeConfiguration.configuredFields.forEach(field => {
        const dataTypeId = field.dataTypeId;
        const isDocument = dataTypeId === DataTypeEnum.Document || 
                         dataTypeId === DataTypeEnum.Image || 
                         dataTypeId === DataTypeEnum.Media;
        const isAttachment = field.defaultFieldId === DefaultFieldIds.Attachment;
        
        // Only process custom Document fields (not the system Attachment field)
        if (isDocument && !isAttachment) {
          const customFiles = (formState.dynamicFieldValues[field.id] as File[] || []).filter(isNewFile);
          const customFilesToUpload = customFiles.filter((file: File) => 
            !uploadedFiles.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name)
          );
          allFilesToUpload.push(...customFilesToUpload);
        }
      });
    }
    
    const filesToUpload = allFilesToUpload;

    if (filesToUpload.length > 0 && !formState.showProgress) {
      handleFileUpload(filesToUpload);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formState.files, formState.dynamicFieldValues]);

  // ============================================================================
  // Ticket Update
  // ============================================================================

  /**
   * Updates the ticket with partial update (only changed fields)
   */
  const handleUpdateTicket = useCallback(async () => {
    if (!ticketId) {
      enqueueSnackbar('error', 'Ticket ID is required');
      return;
    }

    try {
      updateFormState({ buttonLoading: true });

      // Validate form
      const validationResult = validateTicketFormState(formStateRef.current);
      if (!validationResult.isValid) {
        enqueueSnackbar('error', 'Please fix the form errors before submitting');
        updateFormState({ buttonLoading: false });
        return;
      }

      // Build PATCH diff payload (only edited fields)
      const configuration = formStateRef.current.ticketTypeConfiguration;
      if (!configuration) {
        throw new TicketEditError('Ticket configuration not found', 'MISSING_CONFIGURATION');
      }

      const configured = configuration.configuredFields || [];
      const snap = initialSnapshotRef.current || {};

      // Compute field response diffs
      let fieldResponses = computeFieldResponseDiffs(
        formStateRef.current,
        configured,
        snap,
        formStateRef.current.priorityOptions || []
      );

      // Check if there are new files that need to be uploaded BEFORE building final payload
      // Check both Attachment field and custom Document fields
      const allFilesToUpload: File[] = [];
      
      // Check system Attachment field
      const newAttachmentFiles = formStateRef.current.files.filter(isNewFile);
      const attachmentFilesToUpload = newAttachmentFiles.filter((file: File) => 
        !formStateRef.current.uploadedFiles?.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name)
      );
      allFilesToUpload.push(...attachmentFilesToUpload);
      
      // Check custom Document fields
      const customDocumentFields = configured.filter(field => {
        const dataTypeId = field.dataTypeId;
        const isDocument = dataTypeId === DataTypeEnum.Document || 
                         dataTypeId === DataTypeEnum.Image || 
                         dataTypeId === DataTypeEnum.Media;
        const isAttachment = field.defaultFieldId === DefaultFieldIds.Attachment;
        return isDocument && !isAttachment;
      });
      
      customDocumentFields.forEach(field => {
        const customFiles = (formStateRef.current.dynamicFieldValues[field.id] as File[] || []).filter(isNewFile);
        const customFilesToUpload = customFiles.filter((file: File) => 
          !formStateRef.current.uploadedFiles?.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name)
        );
        allFilesToUpload.push(...customFilesToUpload);
      });

      if (allFilesToUpload.length > 0) {
        // Upload files first if not already uploaded
        await handleFileUpload(allFilesToUpload);
        
        // Wait for upload to complete and state to update
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Rebuild additions with newly uploaded files for ALL Document fields
        const uploadedFiles = formStateRef.current.uploadedFiles || [];
        
        // Rebuild Attachment field additions
        const attachField = configured.find(c => c.defaultFieldId === DefaultFieldIds.Attachment);
        if (attachField && uploadedFiles.length > 0) {
          // Remove old additions and rebuild with new upload responses
          const oldAdditionsIndex = fieldResponses.findIndex(
            fr => fr.fieldTemplateId === attachField.id && fr.mediaFiles?.some(mf => !('id' in mf && mf.id))
          );
          if (oldAdditionsIndex >= 0) {
            fieldResponses.splice(oldAdditionsIndex, 1);
          }

          // Rebuild additions with uploaded file paths from uploadedFiles state
          // Filter to only include files that are in formState.files
          const attachmentFileNames = new Set((formStateRef.current.files || []).map((f: File) => f.name));
          const attachmentAdditions = uploadedFiles
            .filter((uploadResponse: UploadFileResponse) => 
              uploadResponse?.objectPath && 
              uploadResponse?.fileName && 
              attachmentFileNames.has(uploadResponse.fileName)
            )
            .map((uploadResponse: UploadFileResponse) => ({
              id: null,
              fileName: uploadResponse.fileName || '',
              fileUrl: uploadResponse.objectPath,
              objectName: uploadResponse.objectName || '',
              mediaType: uploadResponse.contentType || 'application/octet-stream',
              fileSize: uploadResponse.fileSizeBytes || 0,
            }))
            .filter((m: MediaFilePayload | null): m is MediaFilePayload => m !== null);

          if (attachmentAdditions.length > 0) {
            fieldResponses.push({
              fieldTemplateId: attachField.id,
              fieldName: attachField.fieldName,
              displayName: attachField.displayName,
              defaultFieldId: attachField.defaultFieldId,
              mediaFiles: attachmentAdditions,
            });
          }
        }
        
        // Rebuild custom Document field additions
        customDocumentFields.forEach(field => {
          const customFiles = formStateRef.current.dynamicFieldValues[field.id] as File[] || [];
          const customFileNames = new Set(customFiles.map((f: File) => f.name));
          
          // Remove old additions for this field
          const oldAdditionsIndex = fieldResponses.findIndex(
            fr => fr.fieldTemplateId === field.id && fr.mediaFiles?.some(mf => !('id' in mf && mf.id))
          );
          if (oldAdditionsIndex >= 0) {
            fieldResponses.splice(oldAdditionsIndex, 1);
          }
          
          // Rebuild additions with uploaded file paths from uploadedFiles state
          const customAdditions = uploadedFiles
            .filter((uploadResponse: UploadFileResponse) => 
              uploadResponse?.objectPath && 
              uploadResponse?.fileName && 
              customFileNames.has(uploadResponse.fileName)
            )
            .map((uploadResponse: UploadFileResponse) => ({
              id: null,
              fileName: uploadResponse.fileName || '',
              fileUrl: uploadResponse.objectPath,
              objectName: uploadResponse.objectName || '',
              mediaType: uploadResponse.contentType || 'application/octet-stream',
              fileSize: uploadResponse.fileSizeBytes || 0,
            }))
            .filter((m: MediaFilePayload | null): m is MediaFilePayload => m !== null);

          if (customAdditions.length > 0) {
            fieldResponses.push({
              fieldTemplateId: field.id,
              fieldName: field.fieldName,
              displayName: field.displayName,
              defaultFieldId: field.defaultFieldId,
              mediaFiles: customAdditions,
            });
          }
        });
      }

      // Determine if allowTicketLinking changed vs original ticket data
      const originalAllow = Boolean(originalFormStateRef.current?.allowTicketLinking ?? (ticketData as any)?.allowTicketLinking);
      const currentAllow = Boolean(formStateRef.current.allowTicketLinking);
      const allowChanged = originalAllow !== currentAllow;

      // Build final payload after file uploads (if any)
      // Only include allowTicketLinking if it changed
      const payload: {
        ticketId: string;
        allowTicketLinking?: boolean;
        fieldResponses: typeof fieldResponses;
      } = {
        ticketId,
        fieldResponses,
      };

      // Only include allowTicketLinking in payload if it changed
      if (allowChanged) {
        payload.allowTicketLinking = currentAllow;
      }

      // Short-circuit only if nothing changed at all (no field diffs and linkage unchanged)
      // IMPORTANT: Check fieldResponses AFTER file uploads and rebuilds are complete
      if (fieldResponses.length === 0 && !allowChanged) {
        enqueueSnackbar('info', 'No changes to update');
        updateFormState({ buttonLoading: false });
        return;
      }
      
      // Debug logging to help diagnose issues
      if (process.env.NODE_ENV === 'development') {
        console.log('📤 Update payload:', {
          fieldResponsesCount: fieldResponses.length,
          allowChanged,
          fieldResponses: fieldResponses.map(fr => ({
            fieldId: fr.fieldTemplateId,
            fieldName: fr.fieldName,
            hasMediaFiles: !!(fr.mediaFiles && fr.mediaFiles.length > 0),
            mediaFilesCount: fr.mediaFiles?.length || 0,
          })),
        });
      }

      await updateTicketPartial(ticketId, payload);

      // Update snapshot with saved values to prevent phantom diffs if drawer is reopened
      // Only update fields that were actually changed in this update
      if (initialSnapshotRef.current && configured.length > 0) {
        fieldResponses.forEach(fr => {
          const cf = configured.find(c => c.id === fr.fieldTemplateId);
          if (!cf) return;

          // Update snapshot based on field type
          if (cf.defaultFieldId?.includes(DefaultFieldIds.PlannedDate)) {
            const newIso = toIsoOrNull(formStateRef.current.isStartDate);
            if (initialSnapshotRef.current[cf.id]) {
              initialSnapshotRef.current[cf.id] = {
                ...initialSnapshotRef.current[cf.id],
                value: newIso,
              };
            }
          } else if (cf.defaultFieldId === DefaultFieldIds.AssignedTo) {
            const ids = (formStateRef.current.assigneeCount || []).map(a => String(a.id));
            if (initialSnapshotRef.current[cf.id]) {
              initialSnapshotRef.current[cf.id] = {
                ...initialSnapshotRef.current[cf.id],
                set: new Set(ids),
              };
            }
          } else if (cf.defaultFieldId?.includes(DefaultFieldIds.Locations)) {
            const locationNames = formStateRef.current.selectedLocationRows || [];
            if (initialSnapshotRef.current[cf.id]) {
              initialSnapshotRef.current[cf.id] = {
                ...initialSnapshotRef.current[cf.id],
                set: new Set(locationNames),
              };
            }
          } else if (fr.value !== undefined) {
            // Generic field value update
            const value = formStateRef.current.dynamicFieldValues?.[cf.id];
            if (initialSnapshotRef.current[cf.id] && value !== undefined) {
              const dataTypeId = resolveDataTypeId(cf);
              const snapshotValue = 
                (dataTypeId === DataTypeEnum.Date || dataTypeId === DataTypeEnum.DateTime)
                  ? normalizeDateToIso(value, dataTypeId === DataTypeEnum.Date)
                  : value;
              initialSnapshotRef.current[cf.id] = {
                ...initialSnapshotRef.current[cf.id],
                value: snapshotValue,
              };
            }
          }
        });
      }

      enqueueSnackbar('success', 'Ticket updated successfully');
      setSuccessDialogOpen(true);
    } catch (error) {
      logError(error, 'Failed to update ticket', { ticketId });
      enqueueSnackbar('error', 'Failed to update ticket');
    } finally {
      updateFormState({ buttonLoading: false });
    }
  }, [ticketId, updateFormState, enqueueSnackbar, handleFileUpload]);

  // ============================================================================
  // Form Reset
  // ============================================================================

  /**
   * Resets the form to initial state (empty form)
   */
  const resetForm = useCallback(() => {
    const initialState = createInitialFormState();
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
   * Resets the form to the original ticket data (for cancel action)
   */
  const resetToOriginalTicketData = useCallback(() => {
    if (originalFormStateRef.current) {
      // Restore to original state
      updateFormState({
        ...originalFormStateRef.current,
        // Keep current options (don't reset them)
        ticketTypes: formStateRef.current.ticketTypes,
        ticketTypesApi: formStateRef.current.ticketTypesApi,
        priorities: formStateRef.current.priorities,
        assigneesOptions: formStateRef.current.assigneesOptions,
        locationsOptions: formStateRef.current.locationsOptions,
        locationOptions: formStateRef.current.locationOptions,
      });
    } else if (ticketId) {
      // If no original state stored, re-fetch the ticket data
      fetchTicketData(ticketId);
    }
  }, [ticketId, updateFormState, fetchTicketData]);

  // ============================================================================
  // Dialog Handlers
  // ============================================================================

  /**
   * Handles dialog close events
   */
  const handleSuccessDialogClose = useCallback(() => {
    setSuccessDialogOpen(false);
  }, []);

  const handleCancelDialogClose = useCallback(() => {
    setCancelDialogOpen(false);
  }, []);

  // ============================================================================
  // Effects
  // ============================================================================

  // Initialize data on mount
  useEffect(() => {
    initializeData();
  }, [initializeData]);

  // Fetch ticket data when ticketId changes
  // Only fetch if ticketId is provided and not already loading
  useEffect(() => {
    if (ticketId && !isLoadingTicket) {
      fetchTicketData(ticketId);
    } else if (!ticketId) {
      // Reset state when ticketId becomes null (drawer closed)
      setIsLoadingTicket(false);
      setTicketData(null);
      initialSnapshotRef.current = null;
      originalFormStateRef.current = null;
    }
    // Only depend on ticketId to avoid infinite loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  // ============================================================================
  // Return Interface
  // ============================================================================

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
    handleFileUpload,
    handleUpdateTicket,
    resetForm,
    resetToOriginalTicketData,
    fetchAssignees,
    fetchLocations,

    // Dialog handlers
    handleSuccessDialogClose,
    handleCancelDialogClose,
    setSuccessDialogOpen,
    setCancelDialogOpen,

    // Computed values
    isFormValid: validation.isValid,
    isReadyForSubmission: validation.isValid && !formState.buttonLoading,
    ticketSummary: `${formState.selectedTicketType[0] || 'Unknown'} - ${formState.selectedTicketForm[0] || 'Unknown'} (${formState.assigneeCount.length} assignee${formState.assigneeCount.length !== 1 ? 's' : ''})`,
  };
};
