import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import dayjs from 'dayjs';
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
} from '@/app/api/tickets/createTicket';
import { UploadFileResponse } from '@/types/storage';
import { storageApi } from '@/app/api/storage';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { validateFiles, filterValidFiles } from '../../shared/utils/file-validation';

/**
 * Helper function to get field value from form state
 * Uses DefaultFieldIds with strict equality (===) - no field name matching
 */
function getFieldValue(field: ConfiguredField, formState: TicketCreationFormState): any {
  const defaultFieldId = field.defaultFieldId;

  // Handle special field mappings by defaultFieldId using strict equality
  if (defaultFieldId === DefaultFieldIds.PlannedDate) {
    return formState.isStartDate;
  }
  
  if (defaultFieldId === DefaultFieldIds.Priority) {
    return formState.priority;
  }
  
  if (defaultFieldId === DefaultFieldIds.Locations) {
    // Location field uses selectedLocationRows, not locationInputValue
    // Return null here as extractDropdownSelections handles Location specially
    return null;
  }
  
  if (defaultFieldId === DefaultFieldIds.AssignedTo) {
    return formState.assigneeCount;
  }
  
  if (defaultFieldId === DefaultFieldIds.Summary) {
    return formState.isDescriptionValue;
  }
  
  if (defaultFieldId === DefaultFieldIds.Attachment) {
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
 * For date-only fields, uses local timezone to avoid UTC conversion issues
 */
function normalizeToIsoString(value: any, options?: { dateOnly?: boolean }): string | null {
  if (!value) return null;
  
  // Handle Dayjs or similar objects
  if (typeof value?.toDate === 'function') {
    const d = value.toDate();
    if (options?.dateOnly) {
      // For date-only fields, use local timezone to preserve the selected date
      // Format as YYYY-MM-DD using local date components
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
    return d.toISOString();
  }
  
  if (value instanceof Date) {
    if (options?.dateOnly) {
      // For date-only fields, use local timezone to preserve the selected date
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, '0');
      const day = String(value.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
    return value.toISOString();
  }
  
  // If string, return as-is
  if (typeof value === 'string') return value;
  return null;
}

/**
 * Helper function to format field value based on field type
 * Uses DataTypeEnum constants for type checking.
 */
function formatFieldValue(field: ConfiguredField, value: any): any {
  const dataTypeId = field.dataTypeId;
  const dataTypeName = field.dataTypeName?.toLowerCase() || '';

  // DATE: date only (no time)
  if (dataTypeId === DataTypeEnum.Date) {
    return normalizeToIsoString(value, { dateOnly: true });
  }
  
  // TIME: datetime (date with time)
  if (dataTypeId === DataTypeEnum.DateTime) {
    return normalizeToIsoString(value); // Full datetime ISO string
  }
  
  // NUMBER / DECIMAL: numeric values
  if (
    dataTypeId === DataTypeEnum.Decimal ||
    dataTypeId === DataTypeEnum.WholeNumber ||
    dataTypeId === DataTypeEnum.Longitude ||
    dataTypeId === DataTypeEnum.Latitude
  ) {
    if (value === null || value === undefined || value === '') return null;
    const num = typeof value === 'string' ? parseFloat(value) : Number(value);
    return isNaN(num) ? null : num;
  }
  
  // CHECKBOX: boolean values
  if (dataTypeId === undefined && (dataTypeName === 'checkbox' || dataTypeName === 'boolean')) {
    return Boolean(value);
  }
  
  // DROPDOWN: handled separately as dropdownSelections
  if (dataTypeId === DataTypeEnum.Dropdown) {
    return null; // handled as dropdownSelections
  }
  
  // DOCUMENT: handled separately as mediaFiles
  if (
    dataTypeId === DataTypeEnum.Document ||
    dataTypeId === DataTypeEnum.Image ||
    dataTypeId === DataTypeEnum.Media
  ) {
    return null; // handled as mediaFiles
  }
  
  // EMAIL: string value (email format validation handled by backend)
  if (dataTypeId === DataTypeEnum.Email) {
    return value === null || value === undefined ? null : String(value).trim();
  }
  
  // PHONE: string value (phone format validation handled by backend)
  if (dataTypeId === DataTypeEnum.PhoneNumber) {
    return value === null || value === undefined ? null : String(value).trim();
  }
  
  // TEXT / NOTES / BARCODE: string value (default for text-like fields)
  if (
    dataTypeId === DataTypeEnum.Text ||
    dataTypeId === DataTypeEnum.Notes ||
    dataTypeId === DataTypeEnum.BarCode
  ) {
    return value === null || value === undefined ? null : String(value);
  }
  
  // Fallback: if dataTypeId not set, try to infer from dataTypeName (for backward compatibility)
  if (!dataTypeId) {
    if (dataTypeName === 'date') {
      return normalizeToIsoString(value, { dateOnly: true });
    }
    if (dataTypeName === 'datetime' || dataTypeName === 'time') {
      return normalizeToIsoString(value);
    }
    if (dataTypeName === 'number' || dataTypeName === 'decimal' || dataTypeName === 'numeric') {
      const num = typeof value === 'string' ? parseFloat(value) : Number(value);
      return isNaN(num) ? null : num;
    }
    if (dataTypeName === 'checkbox' || dataTypeName === 'boolean') {
      return Boolean(value);
    }
  }
  
  // Default: handle as string or return value as-is
  return typeof value === 'object' && value !== null
    ? String(value)
    : value;
}

/**
 * Helper function to extract dropdown selections from field value
 * Uses DefaultFieldIds with strict equality (===) - no field name matching
 */
function extractDropdownSelections(field: ConfiguredField, rawValue: any, formState: TicketCreationFormState): string[] {
  const defaultFieldId = field.defaultFieldId;

  // Special mapping for assignees using DefaultFieldIds
  if (defaultFieldId === DefaultFieldIds.AssignedTo) {
    return Array.isArray(formState.assigneeCount)
      ? formState.assigneeCount.map((a: AssigneeOption) => a.id).filter(Boolean)
      : [];
  }

  // Special mapping for locations using DefaultFieldIds
  if (defaultFieldId === DefaultFieldIds.Locations) {
    const opts = (formState as any).locationOptions as Array<{ id: string; name: string }> | undefined;
    const mapNameToId = (text: string): string | null => {
      if (!opts) return null;
      const found = opts.find(o => o.name === text || o.id === text);
      return found?.id || null;
    };

    const out: string[] = [];
    // Only use selectedLocationRows (the actual selected locations)
    // Do NOT use locationInputValue as it's just for search input, not the selected value
    if (Array.isArray(formState.selectedLocationRows) && formState.selectedLocationRows.length > 0) {
      for (const v of formState.selectedLocationRows) {
        const locationId = mapNameToId(String(v));
        if (locationId) {
          out.push(locationId);
        }
      }
    }
    // Only return location IDs, not the search input value
    return out;
  }

  // Priority mapping using DefaultFieldIds
  if (defaultFieldId === DefaultFieldIds.Priority) {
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

  // Generic dropdown: map selected labels to values using initialOptions (for custom dropdowns)
  // Custom dropdowns have initialOptions with label and value properties
  const initialOptions = field.initialOptions || field.InitialOptions || [];
  const dropdownGroupValues = field.dropdownGroup?.values || [];
  
  // Helper to find value from label (check initialOptions first, then dropdownGroup.values)
  const findValueFromLabel = (label: string): string | null => {
    // First, check initialOptions (for custom dropdowns like Vendor)
    const initialOption = initialOptions.find(opt => opt.label === label || opt.value === label);
    if (initialOption?.value) {
      return initialOption.value;
    }
    
    // Fallback to dropdownGroup.values
    const dropdownItem = dropdownGroupValues.find(item => 
      item.displayText === label || item.value === label || String(item.id) === label
    );
    if (dropdownItem?.id) return String(dropdownItem.id);
    if (dropdownItem?.value) return String(dropdownItem.value);
    
    return null;
  };

  if (Array.isArray(rawValue)) {
    const values = rawValue
      .map((v: any) => {
        const text = typeof v === 'string' ? v : String(v);
        const foundValue = findValueFromLabel(text);
        return foundValue || text; // Return value if found, otherwise return as-is
      })
      .filter(Boolean);
    return values;
  }
  
  if (rawValue) {
    const text = typeof rawValue === 'string' ? rawValue : String(rawValue);
    const foundValue = findValueFromLabel(text);
    return foundValue ? [foundValue] : [text];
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
    const isPlannedDate = field.defaultFieldId === DefaultFieldIds.PlannedDate;

    const fieldResponse: CreateTicketFieldResponse = {
      fieldTemplateId: field.id,
      fieldName: field.fieldName,
      defaultFieldId: field.defaultFieldId as DefaultFieldIds | undefined,
      value: null,
    };

    const dataTypeId = field.dataTypeId;
    const dataTypeName = field.dataTypeName?.toLowerCase() || '';
    
    // Use DataTypeEnum constants for type checking
    const isDropdown = dataTypeId === DataTypeEnum.Dropdown;
    const isDocument =
      dataTypeId === DataTypeEnum.Document ||
      dataTypeId === DataTypeEnum.Image ||
      dataTypeId === DataTypeEnum.Media;
    const isAttachment = field.defaultFieldId === DefaultFieldIds.Attachment;

    if (isDropdown) {
      // Build dropdownSelections from selected values
      const selections: string[] = extractDropdownSelections(field, rawValue, formState);
      if (selections.length > 0) {
        fieldResponse.dropdownSelections = selections.map(v => ({ value: String(v) }));
      }
    } else if (isDocument || isAttachment) {
      // Use uploadedFiles from state, but only include files that are still in formState.files
      // This ensures removed files are not sent to backend
      const uploadedFiles = Array.isArray(formState.uploadedFiles) ? formState.uploadedFiles : [];
      const currentFileNames = new Set((formState.files || []).map((f: File) => f.name));
      
      const mapped: MediaFilePayload[] = uploadedFiles
        .filter((uploadResponse: UploadFileResponse) => {
          // Only include files that:
          // 1. Have been uploaded (have objectPath)
          // 2. Are still present in formState.files (not removed by user)
          return uploadResponse?.objectPath && 
                 uploadResponse?.fileName && 
                 currentFileNames.has(uploadResponse.fileName);
        })
        .map((uploadResponse: UploadFileResponse) => {
          return {
            id: null,
            fileName: uploadResponse.fileName || '',
            fileUrl: uploadResponse.objectPath, // Use objectPath from storage API
            objectName: uploadResponse.objectName || '', // Include objectName from storage API
            mediaType: uploadResponse.contentType || 'application/octet-stream',
            fileSize: uploadResponse.fileSizeBytes || 0,
          };
        })
        .filter((m: MediaFilePayload | null): m is MediaFilePayload => m !== null);
      
      if (mapped.length > 0) {
        fieldResponse.mediaFiles = mapped;
      }
    } else {
      // Handle all other types (DATE, TIME, NUMBER/DECIMAL, CHECKBOX, TEXT, EMAIL, PHONE, etc.)
      const formatted = formatFieldValue(field, rawValue);
      
      // For date/time fields, ensure proper formatting
      const isDateField = dataTypeId === DataTypeEnum.Date;
      const isTimeField = dataTypeId === DataTypeEnum.DateTime;
      
      if (formatted !== null && formatted !== undefined && formatted !== '') {
        fieldResponse.value = formatted as any;
      } else if ((isDateField || isTimeField) && rawValue !== null && rawValue !== undefined) {
        // If rawValue exists but formatting failed, try to format it manually
        const manualFormat = normalizeToIsoString(rawValue, { dateOnly: isDateField });
        if (manualFormat) {
          fieldResponse.value = manualFormat;
        }
      }
      
      // Debug logging for PlannedDate field
      if (isPlannedDate) {
        console.log('📅 PlannedDate field:', {
          fieldName: field.fieldName,
          rawValue,
          formatted,
          fieldResponseValue: fieldResponse.value,
          isStartDate: formState.isStartDate,
        });
      }
    }

    // Only push if we have either a value, dropdown selections, or media files
    // Always include PlannedDate field if it exists in configuration (even if null, backend may need it)
    if (
      fieldResponse.value !== null ||
      isPlannedDate || // Always include PlannedDate field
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

  // If ticket type is selected but configuration is still loading or not loaded, validation should fail
  if (formState.selectedTicketTypeId) {
    if (formState.configurationLoading) {
      // Configuration is still loading, form is not valid yet
      errors.push('Loading ticket type configuration...');
      return { isValid: false, errors, fieldErrors };
    }
    
    if (!formState.ticketTypeConfiguration?.configuredFields) {
      // Ticket type selected but configuration not loaded yet, form is not valid
      errors.push('Ticket type configuration not loaded');
      return { isValid: false, errors, fieldErrors };
    }
  } else {
    // No ticket type selected, no dynamic fields to validate
    return { isValid: true, errors, fieldErrors };
  }

  formState.ticketTypeConfiguration.configuredFields.forEach((field: ConfiguredField) => {
    if (field.isRequired) {
      // Special handling for Location fields
      if (field.defaultFieldId === DefaultFieldIds.Locations) {
        // Location fields use selectedLocationRows, not locationInputValue
        if (!formState.selectedLocationRows || formState.selectedLocationRows.length === 0) {
          errors.push(`${field.displayName} is required`);
          fieldErrors[field.fieldName] = `${field.displayName} is required`;
        }
      } else {
        const fieldValue = getFieldValue(field, formState);
        
        if (!fieldValue || (Array.isArray(fieldValue) && fieldValue.length === 0)) {
          errors.push(`${field.displayName} is required`);
          fieldErrors[field.fieldName] = `${field.displayName} is required`;
        }
      }
    }

    // Planned Date must not be in the past
    if (field.defaultFieldId === DefaultFieldIds.PlannedDate && formState.isStartDate) {
      const plannedDate = dayjs(formState.isStartDate);
      if (plannedDate.isValid()) {
        const today = dayjs().startOf('day');
        if (plannedDate.isBefore(today, 'day')) {
          const message = 'Planned Date cannot be earlier than today';
          errors.push(message);
          fieldErrors[field.fieldName] = message;
        }
      }
    }
  });

  return { isValid: errors.length === 0, errors, fieldErrors };
}

/**
 * Removed validateWorkflowSpecificFields - validation is now fully dynamic based on
 * backend configuration. All required fields are determined by the isRequired flag
 * in configuredFields, which is validated by validateDynamicFields.
 */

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

  // Form/Workflow validation - required for all tickets
  if (!formState.selectedTicketForm || formState.selectedTicketForm.length === 0 || formState.selectedTicketForm[0] === '') {
    errors.push('Form is required');
    fieldErrors.ticketForm = 'Please select a form';
  }

  // Dynamic field validation (based on backend configuration)
  // All required fields are determined by the isRequired flag in configuredFields
  const dynamicFieldValidation = validateDynamicFields(formState);
  errors.push(...dynamicFieldValidation.errors);
  Object.assign(fieldErrors, dynamicFieldValidation.fieldErrors);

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
    allowTicketLinking: Boolean(formState.allowTicketLinking),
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
    
    // Uploaded files state (separate from files to match page.tsx pattern)
    uploadedFiles: [],
    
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
  });

  // Dialog states
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  // Ref to store initial assignees from configuration
  const initialAssigneesRef = useRef<AssigneeOption[]>([]);

  // Validation
  const validation = useMemo(() => {
    const result = validateTicketFormState(formState);
    // Debug logging for validation issues
    if (!result.isValid && process.env.NODE_ENV === 'development') {
      console.log('Validation errors:', result.errors);
      console.log('Field errors:', result.fieldErrors);
      console.log('Form state:', {
        selectedTicketTypeId: formState.selectedTicketTypeId,
        selectedTicketForm: formState.selectedTicketForm,
        locationInputValue: formState.locationInputValue,
        selectedLocationRows: formState.selectedLocationRows,
        assigneeCount: formState.assigneeCount,
        priority: formState.priority,
        isStartDate: formState.isStartDate,
        isEndDate: formState.isEndDate,
        dynamicFieldValues: formState.dynamicFieldValues,
      });
    }
    return result;
  }, [formState]);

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
   * Fetches assignees with search - follows same pattern as location search
   * Only searches when input length >= 2, restores initial when cleared
   */
  const fetchAssignees = useCallback(async (search: string) => {
    const trimmed = search.trim();
    
    if (trimmed.length >= 2) {
      // User is typing - fetch with search query
      updateFormState({ assigneesLoading: true });
      try {
        const fetchedAssignees = await fetchAssigneesApi(trimmed, 0);
        // Replace options with search results (don't append)
        updateFormState({
          assigneesOptions: fetchedAssignees,
          assigneesLoading: false,
        });
      } catch {
        updateFormState({ assigneesLoading: false });
      }
    } else if (trimmed.length === 0) {
      // User cleared the input - restore initial assignees
      updateFormState({ 
        assigneesOptions: initialAssigneesRef.current,
        assigneesLoading: false 
      });
    } else {
      // Input length is 1 - clear options
      updateFormState({ 
        assigneesOptions: [],
        assigneesLoading: false 
      });
    }
  }, [updateFormState]);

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
        cf.defaultFieldId === DefaultFieldIds.AssignedTo
      );
      const locationField = configuredFields.find(cf => 
        cf.defaultFieldId === DefaultFieldIds.Locations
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

      // Store initial assignees in ref for restore functionality
      initialAssigneesRef.current = initialAssignees;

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
      updateFormState({ 
        files: [...formState.files, ...validFiles] 
      });
    }
  }, [formState.files, updateFormState, enqueueSnackbar]);

  const handleFileRemove = useCallback((file: File): void => {
    const fileName = file.name || '';
    const filePath = file.path || '';
    
    // Remove from files array
    const updatedFiles = formState.files.filter(_file => {
      // Match by path (most reliable for new files)
      if (_file.path && filePath) {
        return _file.path !== filePath;
      }
      // Fallback to name comparison
      return _file.name !== fileName;
    });
    
    // Also remove from uploadedFiles if it was a newly uploaded file
    // Match by fileName to find the corresponding UploadFileResponse
    const updatedUploadedFiles = (formState.uploadedFiles || []).filter((uploaded: UploadFileResponse) => {
      // Match by fileName (most reliable)
      if (uploaded.fileName && fileName) {
        return uploaded.fileName !== fileName;
      }
      // Fallback: match by objectName if available
      if (uploaded.objectName && filePath) {
        return uploaded.objectName !== filePath;
      }
      return true;
    });
    
    updateFormState({
      files: updatedFiles,
      uploadedFiles: updatedUploadedFiles,
    });
  }, [formState.files, formState.uploadedFiles, updateFormState]);

  const handleFilesRemoveAll = useCallback((): void => {
    updateFormState({ 
      files: [],
      uploadedFiles: [], // Clear uploaded files as well
      isUploadDocumentComplete: false 
    });
  }, [updateFormState]);

  /**
   * Uploads files to storage (matches page.tsx pattern)
   */
  const handleFileUpload = useCallback(
    async (filesToUpload: File[]): Promise<void> => {
      if (filesToUpload.length === 0) return;

      // Validate files using common validation function (safety check)
      const { validFiles, rejectedFiles } = validateFiles(filesToUpload);
      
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
          console.log('🔄 Uploading file:', file.name);
          const uploadResponse = await storageApi.uploadFile(file);

          if (uploadResponse && uploadResponse.objectPath) {
            uploadedFilesData.push(uploadResponse);
          }
          
          // Update progress
          const percent = Math.round(((i + 1) / validFiles.length) * 100);
          updateFormState({ progress: percent });
        }

        updateFormState({ 
          uploadedFiles: uploadedFilesData,
          progress: 100,
          isUploadDocumentComplete: true 
        });
        console.log('✅ All files uploaded successfully:', uploadedFilesData);
        
        // Hide progress after short delay
        setTimeout(() => updateFormState({ showProgress: false }), 800);
        enqueueSnackbar('success', 'Files uploaded');
      } catch (error) {
        console.error('❌ Error uploading files:', error);
        enqueueSnackbar('error', 'Failed to upload files. Please try again.');
        updateFormState({ showProgress: false });
      }
    },
    [updateFormState, enqueueSnackbar]
  );

  // Effect to auto-upload files when they are added (matches page.tsx pattern)
  useEffect(() => {
    // Only upload files that haven't been uploaded yet
    const filesToUpload = formState.files.filter((file: any) => 
      !formState.uploadedFiles.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name)
    );

    if (filesToUpload.length > 0 && !formState.showProgress) {
      handleFileUpload(filesToUpload);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formState.files]);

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

      // Check if there are files that need to be uploaded
      const filesToUpload = formState.files.filter((file: any) => 
        !formState.uploadedFiles.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name)
      );
      
      if (filesToUpload.length > 0) {
        // Upload files first if not already uploaded (matches page.tsx pattern)
        await handleFileUpload(filesToUpload);
        // Wait a bit for the upload to complete
        await new Promise(resolve => setTimeout(resolve, 1000));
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
      assigneeInputValue: '',
      locationInputValue: '',
      selectedLocationRows: [],
      selectedLocations: false,
      dynamicFieldValues: {},
      files: [],
      uploadedFiles: [],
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
      allowTicketLinking: false,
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
    handleFileUpload,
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
