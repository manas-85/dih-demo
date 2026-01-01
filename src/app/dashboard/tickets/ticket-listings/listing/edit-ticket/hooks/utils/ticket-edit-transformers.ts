/**
 * Transformer utilities for converting between API responses and form state
 * Handles complex data transformation logic for ticket editing
 */

// Dayjs is used via extractDateValue which returns Dayjs
import {
  TicketCreationFormState,
  AssigneeOption,
  TicketType,
  PriorityOption,
  LocationOption,
  DefaultFieldIds,
  FieldResponse,
  CreateTicketFieldResponse,
  CreateTicketDropdownSelection,
  ConfiguredField,
  MediaFilePayload,
  ApiTicketResponse,
} from '@/types/tickets';
import { DropdownSelection } from '@/types/common';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import {
  getProperty,
  extractFieldId,
  normalizeDropdownSelections,
  extractMediaFiles,
  createFileFromMediaFile,
  extractDateValue,
  extractLocationValues,
  extractAssigneeValues,
  findConfiguredField,
  isPriorityField,
  normalizePriorityName,
  getDefaultPriority,
  resolveDataTypeId,
  normalizeDateToIso,
  convertDropdownValueToIds,
  extractFileIds,
  createSnapshotEntry,
} from './ticket-edit-helpers';

// ============================================================================
// Error Handling
// ============================================================================

export class TicketEditError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'TicketEditError';
  }
}

// ============================================================================
// Field Value Extraction
// ============================================================================

/**
 * Extracts priority value from field response
 */
export function extractPriorityValue(fieldResponse: FieldResponse | CreateTicketFieldResponse, priorities: PriorityOption[]): string {
  // Try dropdown selections first
  if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
    const firstSelection = fieldResponse.dropdownSelections[0];
    const priorityIdStr = String(('value' in firstSelection ? firstSelection.value : null) || ('id' in firstSelection ? firstSelection.id : null) || '');
    const displayText = ('displayText' in firstSelection ? firstSelection.displayText : '') || '';

    if (priorityIdStr) {
      const priority = priorities.find(p => String(p.id) === priorityIdStr);
      if (priority) return priority.name;
    }

    if (displayText) {
      const priorityByName = priorities.find(p => p.name.toLowerCase() === displayText.toLowerCase());
      if (priorityByName) return priorityByName.name;

      const trimmed = displayText
        .toLowerCase()
        .replace(/\s*priority\s*/gi, '')
        .trim();
      const priorityByTrimmed = priorities.find(p => p.name.toLowerCase() === trimmed);
      if (priorityByTrimmed) return priorityByTrimmed.name;
    }
  }

  // Try direct value
  if (fieldResponse.value != null) {
    const valueStr = String(fieldResponse.value).trim();
    const priorityById = priorities.find(p => String(p.id) === valueStr);
    if (priorityById) return priorityById.name;

    const priorityByName = priorities.find(p => p.name.toLowerCase() === valueStr.toLowerCase());
    if (priorityByName) return priorityByName.name;
  }

  return '';
}

/**
 * Extracts priority value from API response (consolidated logic)
 */
export function extractPriorityFromResponse(response: ApiTicketResponse, priorities: PriorityOption[]): string {
  // Try root level priority
  const rootPriority = response.priority;
  if (rootPriority) {
    if (typeof rootPriority === 'string') return normalizePriorityName(rootPriority, priorities);
    if (typeof rootPriority === 'object' && rootPriority !== null) {
      const priorityObj = rootPriority as { name?: string; priorityName?: string };
      if (priorityObj.name) return normalizePriorityName(priorityObj.name, priorities);
      if (priorityObj.priorityName) return normalizePriorityName(priorityObj.priorityName, priorities);
    }
  }

  // Try currentStatus.priority
  const statusPriority = response.currentStatus?.priority;
  if (statusPriority) {
    if (typeof statusPriority === 'string') return normalizePriorityName(statusPriority, priorities);
    if (typeof statusPriority === 'object' && statusPriority !== null) {
      const priorityObj = statusPriority as { name?: string };
      if (priorityObj.name) return normalizePriorityName(priorityObj.name, priorities);
    }
  }

  // Try priorityName
  if (response.priorityName) {
    return normalizePriorityName(String(response.priorityName), priorities);
  }

  // Try priorityId
  if (response.priorityId && priorities.length > 0) {
    const priorityId = String(response.priorityId);
    const matched = priorities.find(p => String(p.id) === priorityId);
    if (matched) return matched.name;
  }

  return '';
}

/**
 * Extracts generic field value based on data type
 */
export function extractGenericFieldValue(
  fieldResponse: FieldResponse | CreateTicketFieldResponse,
  configuredField: ConfiguredField,
  dataTypeName: string
): unknown {
  const lowerDataTypeName = dataTypeName.toLowerCase();

  if (lowerDataTypeName === 'dropdown' || lowerDataTypeName === 'multiselect') {
    if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
      const candidates = configuredField.dropdownGroup?.values || [];
      const initialOptions = configuredField.initialOptions || configuredField.InitialOptions || [];

      // Check if this is a single-select dropdown (maxDropdownSelections === 1 or undefined/null)
      const maxSelections = configuredField?.maxDropdownSelections;
      const isSingleSelect = maxSelections === 1 || maxSelections === undefined || maxSelections === null;

      const displayTexts = fieldResponse.dropdownSelections
        .map(sel => {
          const selectionId = String(('value' in sel ? sel.value : null) || ('id' in sel ? sel.id : null) || '');
          const displayTextFromBackend = ('displayText' in sel ? sel.displayText : '') || '';

          // First, check initialOptions for custom dropdowns (like Vendor)
          // The API returns value IDs, we need to map them to labels for display
          if (initialOptions.length > 0) {
            const initialOption = initialOptions.find(opt => opt.value === selectionId);
            if (initialOption?.label) {
              return initialOption.label;
            }
          }

          // Fallback to dropdownGroup.values
          const candidate = candidates.find(
            c => String(c.id) === selectionId || String(c.value) === selectionId || String(c.id).toLowerCase() === selectionId.toLowerCase()
          );
          if (candidate?.displayText) return candidate.displayText;

          if (displayTextFromBackend) {
            const match = candidates.find(
              c => c.displayText?.toLowerCase() === displayTextFromBackend.toLowerCase() || c.value?.toLowerCase() === displayTextFromBackend.toLowerCase()
            );
            if (match?.displayText) return match.displayText;
            return displayTextFromBackend;
          }

          return selectionId;
        })
        .filter(Boolean);

      // For single-select dropdowns, always return a single value (not array)
      // For multi-select dropdowns, return array
      if (isSingleSelect) {
        return displayTexts[0] || null;
      }
      // For multi-select, check dataTypeName or return array
      return lowerDataTypeName === 'multiselect' ? displayTexts : displayTexts;
    }
    return fieldResponse.value;
  }

  if (lowerDataTypeName === 'date' || lowerDataTypeName === 'datetime') {
    return extractDateValue(fieldResponse);
  }

  return fieldResponse.value;
}

// ============================================================================
// Field Response Creation
// ============================================================================

/**
 * Creates CreateTicketFieldResponse from raw field data
 */
export function createFieldResponse(
  fieldId: string,
  fieldName: string,
  defaultValue: unknown,
  dropdownSelections: DropdownSelection[],
  defaultFieldId: string,
  mediaFiles: Array<{ id?: string; fileName?: string; fileUrl?: string; objectName?: string; mediaType?: string; fileSize?: number }>
): CreateTicketFieldResponse {
  // Convert MediaFile to MediaFilePayload format
  const mediaFilesPayload: MediaFilePayload[] = mediaFiles.map(mf => ({
    id: mf.id || '',
    fileName: mf.fileName || '',
    fileUrl: mf.fileUrl || '',
    objectName: mf.objectName,
    mediaType: mf.mediaType || 'application/octet-stream',
    fileSize: mf.fileSize || 0,
  }));

  return {
    fieldTemplateId: fieldId,
    fieldName,
    value: defaultValue as string | number | boolean,
    dropdownSelections: dropdownSelections.map(ds => ({ value: String(ds.value || ds.id) })) as CreateTicketDropdownSelection[],
    defaultFieldId: defaultFieldId as DefaultFieldIds,
    mediaFiles: mediaFilesPayload,
  };
}

// ============================================================================
// Field Mapping
// ============================================================================

/**
 * Maps a field value based on configured field
 * Uses defaultFieldId if available, otherwise falls back to display name matching
 */
export function mapFieldValue(
  fieldResponse: CreateTicketFieldResponse,
  configuredField: ConfiguredField,
  formState: Partial<TicketCreationFormState>,
  assigneesOptions: AssigneeOption[],
  locationsOptions: LocationOption[],
  priorities: PriorityOption[]
): void {
  // Handle Document/Image/Media fields with mediaFiles
  const dataTypeId = configuredField.dataTypeId;
  const isDocument = dataTypeId === DataTypeEnum.Document || 
                     dataTypeId === DataTypeEnum.Image || 
                     dataTypeId === DataTypeEnum.Media;
  const isAttachment = configuredField.defaultFieldId === DefaultFieldIds.Attachment;
  
  if (isDocument && fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0) {
    if (isAttachment) {
      // System Attachment field - store in formState.files
      formState.files = fieldResponse.mediaFiles.map(createFileFromMediaFile);
      formState.isUploadDocumentComplete = true;
    } else {
      // Custom Document field - store in dynamicFieldValues[fieldId]
      if (!formState.dynamicFieldValues) formState.dynamicFieldValues = {};
      formState.dynamicFieldValues[configuredField.id] = fieldResponse.mediaFiles.map(createFileFromMediaFile);
      formState.isUploadDocumentComplete = true;
    }
    return;
  }
  
  // Strict: use DefaultFieldIds for system fields
  if (configuredField.defaultFieldId) {
    mapFieldByDefaultId(fieldResponse, configuredField.defaultFieldId, formState, assigneesOptions, locationsOptions, priorities);
    return;
  }
  // Fallback: Some responses may miss defaultFieldId; detect by common display/name
  const configuredName = (configuredField.displayName || configuredField.fieldName || '').trim().toLowerCase();
  if (configuredName === 'assignee') {
    const assignees = extractAssigneeValues(fieldResponse, assigneesOptions);
    if (assignees.length > 0) {
      formState.assigneeCount = assignees;
      return;
    }
  }
  // Generic dynamic field: rely on DATA_TYPES via configuredField metadata
  const dataTypeName = configuredField.dataTypeName.toLowerCase();
  const value = extractGenericFieldValue(fieldResponse, configuredField, dataTypeName);
  if (value !== null && value !== undefined) {
    if (!formState.dynamicFieldValues) formState.dynamicFieldValues = {};
    formState.dynamicFieldValues[configuredField.id] = value;
  }
}

/**
 * Maps field by defaultFieldId
 */
export function mapFieldByDefaultId(
  fieldResponse: CreateTicketFieldResponse,
  defaultFieldId: string,
  formState: Partial<TicketCreationFormState>,
  assigneesOptions: AssigneeOption[],
  locationsOptions: LocationOption[],
  priorities: PriorityOption[]
): void {
  if (defaultFieldId.includes(DefaultFieldIds.Summary)) {
    if (fieldResponse.value) formState.isDescriptionValue = String(fieldResponse.value);
  } else if (defaultFieldId.includes(DefaultFieldIds.AssignedTo)) {
    const assignees = extractAssigneeValues(fieldResponse, assigneesOptions);
    if (assignees.length > 0) formState.assigneeCount = assignees;
  } else if (defaultFieldId.includes(DefaultFieldIds.Priority)) {
    const priorityValue = extractPriorityValue(fieldResponse, priorities);
    if (priorityValue) formState.priority = normalizePriorityName(priorityValue, priorities);
  } else if (defaultFieldId.includes(DefaultFieldIds.PlannedDate)) {
    const dateValue = extractDateValue(fieldResponse);
    // Keep as Dayjs object - DatePicker expects Dayjs, not Date
    if (dateValue) formState.isStartDate = dateValue as unknown as Date;
  } else if (defaultFieldId.includes(DefaultFieldIds.Locations)) {
    const locationNames = extractLocationValues(fieldResponse, locationsOptions);
    if (locationNames.length > 0) {
      formState.selectedLocationRows = locationNames;
      formState.locationInputValue = locationNames[0];
    }
  } else if (defaultFieldId === DefaultFieldIds.Attachment) {
    // System Attachment field - store files in formState.files
    if (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0) {
      formState.files = fieldResponse.mediaFiles.map(createFileFromMediaFile);
    }
    formState.isUploadDocumentComplete = true;
  }
}

// ============================================================================
// API Response Transformation
// ============================================================================

/**
 * Transforms API response to form state
 * Helper function for converting API ticket data to form state
 */
export function transformApiResponseToFormState(
  apiResponse: ApiTicketResponse,
  ticketTypes: TicketType[],
  priorities: PriorityOption[],
  assigneesOptions: AssigneeOption[],
  locationsOptions: LocationOption[]
): Partial<TicketCreationFormState> {
  // Extract priority from response
  let initialPriority = extractPriorityFromResponse(apiResponse, priorities);

  const formState: Partial<TicketCreationFormState> = {
    // Basic fields
    selectedTicketTypeId: apiResponse?.ticketTypeId || (apiResponse?.ticketType?.id as string) || '',
    selectedTicketType: [apiResponse?.ticketType?.name || (apiResponse?.typeName as string) || ''],
    selectedTicketForm: [apiResponse?.workflow?.name || (apiResponse?.formConfiguration?.name as string) || (apiResponse?.workflowName as string) || ''],
    priority: initialPriority,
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

    // Options (pre-populated)
    ticketTypes: ticketTypes,
    ticketTypesApi: ticketTypes.map(t => t.name),
    workflowOptions: [],
    assigneesOptions: assigneesOptions,
    locationsOptions: locationsOptions.map(l => l.name),
    locationOptions: locationsOptions,
    priorities: priorities.map(p => p.name),
    priorityOptions: priorities,
  };

  // Extract field responses from API - check multiple possible locations
  const fieldResponses: FieldResponse[] = (apiResponse.fieldResponses ||
    apiResponse.fields ||
    apiResponse.fieldResponse ||
    apiResponse.ticketFieldResponses ||
    apiResponse.FieldResponses ||
    []) as FieldResponse[];

  // Get configured fields
  const configuredFields: ConfiguredField[] = (apiResponse.configuredFields ||
    apiResponse.ticketTypeConfiguration?.configuredFields ||
    apiResponse.ConfiguredFields ||
    []) as ConfiguredField[];

  // Handle root-level fields
  if (apiResponse.summary && !formState.isDescriptionValue) {
    formState.isDescriptionValue = String(apiResponse.summary);
  }

  if (apiResponse.plannedDate && !formState.isStartDate) {
    const date = extractDateValue({ value: apiResponse.plannedDate });
    // Keep as Dayjs object - DatePicker expects Dayjs, not Date
    if (date) formState.isStartDate = date as unknown as Date;
  }

  // Assignees
  if (apiResponse.assignees && Array.isArray(apiResponse.assignees)) {
    const assigneeIds = apiResponse.assignees
      .map(a => {
        const assignee = a as { id?: string; userId?: string; assigneeId?: string };
        return (
          ('id' in assignee ? assignee.id : null) || ('userId' in assignee ? assignee.userId : null) || ('assigneeId' in assignee ? assignee.assigneeId : null)
        );
      })
      .filter(Boolean) as string[];
    if (assigneeIds.length > 0 && assigneesOptions.length > 0) {
      const matchedAssignees = assigneesOptions.filter(a => assigneeIds.includes(a.id));
      if (matchedAssignees.length > 0) formState.assigneeCount = matchedAssignees;
    }
  }

  // Locations
  if (apiResponse.locations && Array.isArray(apiResponse.locations)) {
    const locationIds = apiResponse.locations
      .map((l: unknown) => {
        const location = l as { locationId?: string; id?: string };
        if (location.locationId) return String(location.locationId);
        if (location.id) return String(location.id);
        return '';
      })
      .filter(Boolean) as string[];
    if (locationIds.length > 0 && locationsOptions.length > 0) {
      const matchedLocations = locationsOptions.filter(l => locationIds.includes(String(l.id)));
      if (matchedLocations.length > 0) {
        formState.selectedLocationRows = matchedLocations.map(l => l.name);
        formState.locationInputValue = matchedLocations[0].name;
      }
    }
  }

  // Check for missing Priority field in field responses
  const priorityConfiguredField = configuredFields.find(cf => isPriorityField(cf));
  const priorityFieldResponse = fieldResponses.find(fr => priorityConfiguredField && fr.fieldTemplateId === priorityConfiguredField.id);

  if (priorityConfiguredField && !priorityFieldResponse && !formState.priority && priorities.length > 0) {
    formState.priority = getDefaultPriority(priorities);
  }

  // Process each field response
  fieldResponses.forEach(fieldResponseRaw => {
    const fieldResponseRecord = fieldResponseRaw as unknown as Record<string, unknown>;
    const fieldId = extractFieldId(fieldResponseRecord);
    const fieldName = getProperty<string>(fieldResponseRecord, 'fieldName', 'FieldName') || '';
    const displayName = getProperty<string>(fieldResponseRecord, 'displayName', 'DisplayName') || fieldName;
    const defaultValue = getProperty<string>(fieldResponseRecord, 'value', 'Value', 'valueData', 'ValueData');
    const defaultFieldId = getProperty<string>(fieldResponseRecord, 'defaultFieldId', 'DefaultFieldId') || '';

    // Normalize dropdown selections
    const rawSelections = getProperty<unknown[]>(fieldResponseRecord, 'dropdownSelections', 'DropdownSelections', 'dropdownResponses') || [];
    const dropdownSelections = normalizeDropdownSelections(rawSelections);

    // Create normalized field response
    const normalizedFieldResponse: FieldResponse = {
      fieldTemplateId: fieldId,
      fieldName,
      displayName,
      dataTypeId: getProperty<number>(fieldResponseRecord, 'dataTypeId', 'DataTypeId') || 0,
      value: defaultValue || '',
      dropdownSelections,
    };

    // Find matching configured field
    const configuredField = findConfiguredField(fieldId, fieldName, displayName, configuredFields);

    // Handle priority field
    if (isPriorityField({ defaultFieldId }) || (configuredField && isPriorityField(configuredField))) {
      const priorityValue = extractPriorityValue(normalizedFieldResponse, priorities);
      if (priorityValue) {
        formState.priority = normalizePriorityName(priorityValue, priorities);
        return;
      }
    }

    // Extract mediaFiles for field response
    const mediaFiles = extractMediaFiles(fieldResponseRecord);

    // Create field response object
    const fieldResponseObj = createFieldResponse(
      fieldId,
      fieldName,
      defaultValue,
      dropdownSelections,
      configuredField?.defaultFieldId || defaultFieldId,
      mediaFiles
    );

    // If no configured field, try to map by defaultFieldId
    if (!configuredField) {
      if (defaultFieldId && !defaultFieldId.includes(DefaultFieldIds.Priority)) {
        mapFieldByDefaultId(fieldResponseObj, defaultFieldId, formState, assigneesOptions, locationsOptions, priorities);
      } else {
        // Fallback: detect assignee by field name when defaultFieldId is absent
        const normalizedName = (displayName || fieldName || '').trim().toLowerCase();
        if (normalizedName === 'assignee') {
          const assignees = extractAssigneeValues(fieldResponseObj, assigneesOptions);
          if (assignees.length > 0) formState.assigneeCount = assignees;
        }
      }
      return;
    }

    // Map field value using configured field
    mapFieldValue(fieldResponseObj, configuredField, formState, assigneesOptions, locationsOptions, priorities);
  });

  // Final priority fallback
  if (!formState.priority && priorities.length > 0) {
    formState.priority = getDefaultPriority(priorities);
  }

  return formState;
}

// Re-export helpers for convenience
export {
  extractDateValue,
  extractLocationValues,
  extractAssigneeValues,
  findConfiguredField,
  isPriorityField,
  normalizePriorityName,
  getDefaultPriority,
  resolveDataTypeId,
  normalizeDateToIso,
  convertDropdownValueToIds,
  extractFileIds,
  createSnapshotEntry,
};
