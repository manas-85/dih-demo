import { useState, useEffect, useCallback, useMemo } from 'react';
import { File } from 'src/components/file-dropzone';
import {
  TicketCreationFormState,
  AssigneeOption,
  LocationOption,
  TicketType,
  ValidationResult,
  CreateTicketDto,
  CreateTicketFieldResponse,
  ConfiguredField,
  DefaultFieldIds,
  MediaFilePayload,
} from '@/types/tickets';
import {
  fetchTicketTypes,
  fetchTicketTypeConfiguration,
  fetchPriorities,
  fetchAssignees as fetchAssigneesApi,
  fetchLocations as fetchLocationsApi,
  createTicket,
  uploadFiles,
} from '@/app/api/tickets/createTicket';

/**
 * Helper function to get field value from form state
 */
function getFieldValue(field: ConfiguredField, formState: TicketCreationFormState): any {
  const fieldName = field.displayName.toLowerCase();

  // Handle special field mappings first
  if (fieldName.includes('priority')) {
    return formState.priority;
  }
  
  if (fieldName.includes('location')) {
    return formState.locationInputValue;
  }
  
  if (fieldName.includes('assignee') || fieldName.includes('assigned to') || fieldName.includes('user')) {
    return formState.assigneeCount;
  }
  
  if (fieldName.includes('summary') || fieldName.includes('description')) {
    return formState.isDescriptionValue;
  }
  
  if (fieldName.includes('attachment') || fieldName.includes('file')) {
    return formState.files;
  }

  // For dynamic fields, check the dynamicFieldValues
  const dynamicValue = formState.dynamicFieldValues?.[field.id];
  if (dynamicValue !== undefined) {
    return dynamicValue;
  }

  return null;
}

/**
 * Helper function to normalize date to ISO string
 */
function normalizeToIsoString(value: any, options?: { dateOnly?: boolean }): string | null {
  if (!value) return null;
  // Handle Dayjs or similar objects with toDate
  if (typeof value?.toDate === 'function') {
    const d = value.toDate();
    return options?.dateOnly ? d.toISOString().split('T')[0] : d.toISOString();
  }
  if (value instanceof Date) {
    return options?.dateOnly ? value.toISOString().split('T')[0] : value.toISOString();
  }
  // If string, return as-is
  if (typeof value === 'string') return value;
  return null;
}

/**
 * Helper function to format field value based on field type
 */
function formatFieldValue(field: ConfiguredField, value: any): any {
  switch (field.dataTypeName.toLowerCase()) {
    case 'date':
      return normalizeToIsoString(value, { dateOnly: true });
    
    case 'datetime':
      return normalizeToIsoString(value);
    
    case 'number':
      return typeof value === 'string' ? parseFloat(value) : value;
    
    case 'boolean':
      return Boolean(value);
    
    case 'multiselect':
      // handled as dropdownSelections
      return null;
    
    default:
      return typeof value === 'object' && value !== null
        ? String(value)
        : value;
  }
}

/**
 * Helper function to extract dropdown selections from field value
 */
function extractDropdownSelections(field: ConfiguredField, rawValue: any, formState: TicketCreationFormState): string[] {
  const name = field.displayName.toLowerCase();

  // Special mapping for assignees
  if (name.includes('assignee') || name.includes('assigned to') || name.includes('user')) {
    return Array.isArray(formState.assigneeCount)
      ? formState.assigneeCount.map((a: AssigneeOption) => a.id).filter(Boolean)
      : [];
  }

  // Special mapping for locations
  if (name.includes('location')) {
    const opts = (formState as any).locationOptions as Array<{ id: string; name: string }> | undefined;
    const mapNameToId = (text: string): string | null => {
      if (!opts) return null;
      const found = opts.find(o => o.name === text || o.id === text);
      return found?.id || null;
    };

    const out: string[] = [];
    if (Array.isArray(formState.selectedLocationRows) && formState.selectedLocationRows.length > 0) {
      for (const v of formState.selectedLocationRows) {
        out.push(mapNameToId(String(v)) || String(v));
      }
    }
    if (formState.locationInputValue) {
      const id = mapNameToId(formState.locationInputValue) || formState.locationInputValue;
      if (!out.includes(id)) out.push(id);
    }
    return out;
  }

  // Priority mapping: try to find matching dropdown value id by display text/name
  if (name.includes('priority')) {
    const selected = formState.priority;
    // First, try to map using fetched priorityOptions (id+name)
    const optionMatch = (formState as any).priorityOptions?.find((p: any) => p?.name?.toLowerCase() === selected?.toLowerCase());
    if (optionMatch?.id !== undefined && optionMatch?.id !== null) {
      return [String(optionMatch.id)];
    }

    // Next, try using configured dropdown values (if present in configuration)
    const candidates = field.dropdownGroup?.values || [];
    const match = candidates.find(v => v.displayText?.toLowerCase() === selected?.toLowerCase() || v.value?.toLowerCase() === selected?.toLowerCase() || String(v.id).toLowerCase() === selected?.toLowerCase());
    if (match?.id) return [String(match.id)];
    if (match?.value) return [String(match.value)];

    // Finally, fallback to static mapping
    const map: Record<string, string> = { none: '0', low: '1', medium: '2', high: '3', critical: '4' };
    const key = (selected || '').toLowerCase();
    return key in map ? [map[key]] : [];
  }

  // Generic dropdown: map selected display texts to ids using dropdownGroup values
  const candidates = field.dropdownGroup?.values || [];
  if (Array.isArray(rawValue)) {
    const ids = rawValue
      .map((v: any) => {
        const text = typeof v === 'string' ? v : String(v);
        const item = candidates.find(c => c.displayText === text || c.value === text || c.id === text);
        return item?.id || text;
      })
      .filter(Boolean);
    return ids;
  }
  if (rawValue) {
    const text = typeof rawValue === 'string' ? rawValue : String(rawValue);
    const item = candidates.find(c => c.displayText === text || c.value === text || c.id === text);
    return item?.id ? [item.id] : [text];
  }
  return [];
}

/**
 * Helper function to build field responses for API payload
 */
function buildFieldResponses(formState: TicketCreationFormState): CreateTicketFieldResponse[] {
  const responses: CreateTicketFieldResponse[] = [];

  if (!formState.ticketTypeConfiguration?.configuredFields) {
    return responses;
  }

  formState.ticketTypeConfiguration.configuredFields.forEach((field: ConfiguredField) => {
    const rawValue = getFieldValue(field, formState);

    const fieldResponse: CreateTicketFieldResponse = {
      fieldTemplateId: field.id,
      fieldName: field.fieldName,
      value: null,
    };

    const dataType = field.dataTypeName.toLowerCase();
    const isDropdown = dataType === 'dropdown' || dataType === 'multiselect';
    const isAttachment = (field.defaultFieldId || '').includes(DefaultFieldIds.Attachment) || field.displayName.toLowerCase().includes('attachment');

    if (isDropdown) {
      // Build dropdownSelections from selected values
      const selections: string[] = extractDropdownSelections(field, rawValue, formState);
      if (selections.length > 0) {
        fieldResponse.dropdownSelections = selections.map(v => ({ value: String(v) }));
      }
    } else if (isAttachment) {
      const files = Array.isArray(formState.files) ? formState.files : [];
      const mapped: MediaFilePayload[] = files.map((f: any) => ({
        fileName: f.name || '',
        fileUrl: (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') ? URL.createObjectURL(f) : '',
        mediaType: f.type || '',
        fileSize: typeof f.size === 'number' ? f.size : 0,
      }));
      if (mapped.length > 0) {
        fieldResponse.mediaFiles = mapped;
      }
    } else {
      const formatted = formatFieldValue(field, rawValue);
      if (formatted !== null && formatted !== undefined && formatted !== '') {
        fieldResponse.value = formatted as any;
      }
    }

    // Only push if we have either a value, dropdown selections, or media files
    if (
      fieldResponse.value !== null ||
      (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) ||
      (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0)
    ) {
      responses.push(fieldResponse);
    }
  });

  return responses;
}

/**
 * Helper function to validate dynamic fields
 */
function validateDynamicFields(formState: TicketCreationFormState): ValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};

  if (!formState.ticketTypeConfiguration?.configuredFields) {
    return { isValid: true, errors, fieldErrors };
  }

  formState.ticketTypeConfiguration.configuredFields.forEach((field: ConfiguredField) => {
    if (field.isRequired) {
      const fieldValue = getFieldValue(field, formState);
      
      if (!fieldValue || (Array.isArray(fieldValue) && fieldValue.length === 0)) {
        errors.push(`${field.displayName} is required`);
        fieldErrors[field.fieldName] = `${field.displayName} is required`;
      }
    }
  });

  return { isValid: errors.length === 0, errors, fieldErrors };
}

/**
 * Helper function to validate workflow-specific fields
 */
function validateWorkflowSpecificFields(formState: TicketCreationFormState): ValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};
  const workflow = formState.selectedTicketForm[0];

  switch (workflow) {
    case 'Preventive Maintenance':
    case 'Asset Decommissioning':
      if (!formState.locationInputValue) {
        errors.push('Location is required');
        fieldErrors.location = 'Please select a location';
      }
      if (!formState.assigneeCount.length) {
        errors.push('At least one assignee is required');
        fieldErrors.assignees = 'Please select at least one assignee';
      }
      if (!formState.priority) {
        errors.push('Priority is required');
        fieldErrors.priority = 'Please select a priority';
      }
      break;

    case 'Operational Visit':
      if (!formState.isStartDate) {
        errors.push('Start date is required');
        fieldErrors.startDate = 'Please select a start date';
      }
      if (!formState.isEndDate) {
        errors.push('End date is required');
        fieldErrors.endDate = 'Please select an end date';
      }
      break;

    case 'Asset Audit':
      if (!formState.locationInputValue) {
        errors.push('Location is required');
        fieldErrors.location = 'Please select a location';
      }
      if (!formState.assigneeCount.length) {
        errors.push('At least one assignee is required');
        fieldErrors.assignees = 'Please select at least one assignee';
      }
      break;
  }

  return { isValid: errors.length === 0, errors, fieldErrors };
}

/**
 * Helper function to validate form state
 * Exported for use in edit hook
 */
export function validateTicketFormState(formState: TicketCreationFormState): ValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};

  // Basic validation
  if (!formState.selectedTicketTypeId) {
    errors.push('Ticket type is required');
    fieldErrors.ticketType = 'Please select a ticket type';
  }

  // Dynamic field validation
  const dynamicFieldValidation = validateDynamicFields(formState);
  errors.push(...dynamicFieldValidation.errors);
  Object.assign(fieldErrors, dynamicFieldValidation.fieldErrors);

  // Workflow-specific validation
  const workflowValidation = validateWorkflowSpecificFields(formState);
  errors.push(...workflowValidation.errors);
  Object.assign(fieldErrors, workflowValidation.fieldErrors);

  return {
    isValid: errors.length === 0,
    errors,
    fieldErrors,
  };
}

/**
 * Helper function to create API payload
 */
function createApiPayload(formState: TicketCreationFormState): CreateTicketDto {
  const fieldResponses = buildFieldResponses(formState);
  
  // Resolve formConfigurationId from selected workflow if available
  const workflows = formState.ticketTypeConfiguration?.availableWorkflows || [];
  const selectedWorkflowName = formState.selectedTicketForm?.[0] || '';
  const selectedWorkflowId = workflows.find(w => (w.name || w.formName)?.toLowerCase() === selectedWorkflowName?.toLowerCase())?.id;

  return {
    ticketTypeId: formState.selectedTicketTypeId || undefined,
    formConfigurationId: selectedWorkflowId || undefined,
    allowTicketLinking: false,
    fieldResponses,
  };
}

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

  // Validation
  const validation = useMemo(() => validateTicketFormState(formState), [formState]);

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
      const ticketTypes = await fetchTicketTypes(controller.signal);
      updateFormState({ 
        ticketTypes,
        ticketTypesApi: ticketTypes.map(type => type.name),
        ticketTypesLoading: false 
      });

      // Fetch priorities (ids + names). Keep names for UI, store options for DTO mapping
      updateFormState({ prioritiesLoading: true });
      const priorityOptions = await fetchPriorities();
      const priorityNames = priorityOptions.map(p => p.name);
      updateFormState({ 
        priorities: priorityNames,
        priorityOptions,
        priority: priorityNames.length > 0 ? priorityNames[0] : '',
        prioritiesLoading: false 
      });

      // Don't fetch assignees/locations here - they'll come from ticket type configuration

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
   * Fetches assignees with search - only called when user searches
   * Appends to existing assignees list (from config) rather than replacing
   */
  const fetchAssignees = useCallback(async (search: string) => {
    const trimmed = search.trim();
    // Only fetch if user is actually searching (not empty)
    if (!trimmed) {
      return;
    }

    updateFormState({ assigneesLoading: true });
    try {
      const fetchedAssignees = await fetchAssigneesApi(trimmed, 0);
      // Merge with existing assignees (from config), avoiding duplicates
      setFormState(prev => {
        const existingIds = new Set(prev.assigneesOptions.map(a => a.id));
        const newAssignees = fetchedAssignees.filter(a => !existingIds.has(a.id));
        return {
          ...prev,
          assigneesOptions: [...prev.assigneesOptions, ...newAssignees],
          assigneesLoading: false,
        };
      });
    } catch {
      updateFormState({ assigneesLoading: false });
    }
  }, []);

  /**
   * Fetches locations with search - only called when user searches
   * Appends to existing locations list (from config) rather than replacing
   */
  const fetchLocations = useCallback(async (search: string) => {
    const trimmed = search.trim();
    // Only fetch if user is actually searching (not empty)
    if (!trimmed) {
      return;
    }

    updateFormState({ locationsLoading: true });
    try {
      const fetchedLocations = await fetchLocationsApi(trimmed, 0);
      // Merge with existing locations (from config), avoiding duplicates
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
    } catch {
      updateFormState({ locationsLoading: false });
    }
  }, []);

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
      
      const configuration = await fetchTicketTypeConfiguration(typeId);
      
      const workflows = configuration.availableWorkflows || [];
      const workflowNames = workflows.map(w => w.name).filter(Boolean);

      // Extract initial assignees and locations from configuration initialOptions
      const configuredFields = configuration.configuredFields || [];
      const assigneeField = configuredFields.find(cf => 
        cf.defaultFieldId?.includes(DefaultFieldIds.AssignedTo)
      );
      const locationField = configuredFields.find(cf => 
        cf.defaultFieldId?.includes(DefaultFieldIds.Locations)
      );

      // Extract initial assignees from initialOptions (API provides 10 initial values)
      const assigneeInitialOptions = assigneeField?.initialOptions || assigneeField?.InitialOptions || [];
      const initialAssignees: AssigneeOption[] = assigneeInitialOptions.map(opt => ({
        id: opt.value,
        name: opt.label || opt.value,
        email: undefined,
      }));

      // Extract initial locations from initialOptions (API provides 10 initial values)
      const locationInitialOptions = locationField?.initialOptions || locationField?.InitialOptions || [];
      const initialLocations: LocationOption[] = locationInitialOptions.map(opt => ({
        id: opt.value,
        name: opt.label || opt.value,
      }));

      updateFormState({
        ticketTypeConfiguration: configuration,
        workflowOptions: workflowNames,
        assigneesOptions: initialAssignees,
        locationOptions: initialLocations,
        locationsOptions: initialLocations.map(l => l.name),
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
      await uploadFiles(formState.files, (percent: number) => {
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
      const validationResult = validateTicketFormState(formState);
      if (!validationResult.isValid) {
        enqueueSnackbar('error', 'Please fix the form errors before submitting');
        updateFormState({ buttonLoading: false });
        return;
      }

      // Create API payload
      const payload = createApiPayload(formState);

      // Create ticket
      const response = await createTicket(payload);
      
      enqueueSnackbar('success', 'Ticket created successfully');
      setSuccessDialogOpen(true);
      
      // Reset form
      resetForm();

    } catch (error) {
      
      enqueueSnackbar('error', 'Failed to create ticket');
    } finally {
      updateFormState({ buttonLoading: false });
    }
  }, [formState, updateFormState, enqueueSnackbar]);

  /**
   * Resets the form to initial state
   */
  const resetForm = useCallback(() => {
    const initialState: Partial<TicketCreationFormState> = {
      selectedTicketType: [''],
      selectedTicketTypeId: '',
      selectedTicketForm: [''],
      priority: '',
      isDescriptionValue: '',
      isMaxLength: 500,
      isStartDate: null,
      isEndDate: null,
      assigneeCount: [],
      locationInputValue: '',
      selectedLocationRows: [],
      selectedLocations: false,
      dynamicFieldValues: {},
      files: [],
      isUploadDocumentComplete: false,
      progress: 0,
      showProgress: false,
      buttonLoading: false,
      ticketTypesLoading: false,
      workflowLoading: false,
      configurationLoading: false,
      assigneesLoading: false,
      locationsLoading: false,
      prioritiesLoading: false,
      ticketTypes: [],
      ticketTypesApi: [],
      workflowOptions: [],
      assigneesOptions: [],
      locationsOptions: [],
      priorities: [],
      ticketTypeConfiguration: null,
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
    isReadyForSubmission: validation.isValid && !formState.buttonLoading,
    ticketSummary: `${formState.selectedTicketType[0] || 'Unknown'} - ${formState.selectedTicketForm[0] || 'Unknown'} (${formState.assigneeCount.length} assignee${formState.assigneeCount.length !== 1 ? 's' : ''})`,
  };
};
