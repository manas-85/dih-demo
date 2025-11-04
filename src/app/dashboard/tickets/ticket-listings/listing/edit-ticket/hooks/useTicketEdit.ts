import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { File } from 'src/components/file-dropzone';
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
import { MediaFile, DropdownSelection } from '@/types/common';
import { DATA_TYPES } from '@/types/ticket-type-form-configurations';
import { getProxyImageUrlFromParts } from '@/lib/utils/image-proxy';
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
import dayjs from 'dayjs';

// ============================================================================
// Consolidated Helper Functions
// ============================================================================

/**
 * Resolves data type ID from field configuration
 * Generic approach that handles custom data types by using field metadata
 *
 * Priority:
 * 1. Use dataTypeId if available (primary source of truth)
 * 2. Infer from field metadata (defaultFieldId, dropdownGroup, etc.)
 * 3. Attempt type name matching for known system types
 * 4. Default to TEXT for unknown/custom types
 */
function resolveDataTypeId(field: { dataTypeId?: number; dataTypeName?: string; defaultFieldId?: string; dropdownGroup?: { values?: any[] } }): number {
  // 1. Primary: Use dataTypeId if provided (most reliable)
  if (typeof field.dataTypeId === 'number') {
    return field.dataTypeId;
  }

  // 2. Infer from field metadata (handles custom fields and attachments)
  const defaultFieldId = field.defaultFieldId || '';

  // Attachment field - treat as DOCUMENT regardless of type name
  if (defaultFieldId.includes(DefaultFieldIds.Attachment)) {
    return DATA_TYPES.DOCUMENT;
  }

  // If field has dropdownGroup, it's a dropdown/multiselect
  if (field.dropdownGroup?.values && field.dropdownGroup.values.length > 0) {
    return DATA_TYPES.DROPDOWN;
  }

  // 3. Attempt type name matching for known system types (case-insensitive)
  const typeName = (field.dataTypeName || '').toLowerCase().trim();
  if (!typeName) {
    return DATA_TYPES.TEXT; // Default for unknown
  }

  // Check against DATA_TYPES values generically
  // Match common patterns without hardcoding every variation
  if (typeName.includes('date') && typeName.includes('time')) {
    return DATA_TYPES.TIME;
  }
  if (typeName.includes('date')) {
    return DATA_TYPES.DATE;
  }
  if (typeName.includes('dropdown') || typeName.includes('multiselect') || typeName.includes('select')) {
    return DATA_TYPES.DROPDOWN;
  }
  if (
    typeName.includes('document') ||
    typeName.includes('image') ||
    typeName.includes('file') ||
    typeName.includes('attachment') ||
    typeName.includes('media')
  ) {
    return DATA_TYPES.DOCUMENT;
  }
  if (typeName.includes('phone') || typeName.includes('tel')) {
    return DATA_TYPES.PHONE;
  }
  if (typeName.includes('email') || typeName.includes('mail')) {
    return DATA_TYPES.EMAIL;
  }
  if (typeName.includes('checkbox') || typeName.includes('boolean')) {
    return DATA_TYPES.CHECKBOX;
  }
  if (typeName.includes('number') || typeName.includes('decimal') || typeName.includes('numeric')) {
    return DATA_TYPES.NUMBER;
  }

  // 4. Default: Treat unknown/custom types as TEXT (generic value field)
  return DATA_TYPES.TEXT;
}

/**
 * Safely gets property from object with case-insensitive fallback
 */
function getProperty<T>(obj: Record<string, any>, ...keys: string[]): T | undefined {
  for (const key of keys) {
    if (key in obj) return obj[key] as T;
    const lowerKey = key.toLowerCase();
    const found = Object.keys(obj).find(k => k.toLowerCase() === lowerKey);
    if (found) return obj[found] as T;
  }
  return undefined;
}

/**
 * Extracts field ID from API response (handles case variations)
 */
function extractFieldId(fieldResponse: Record<string, any>): string {
  return (
    getProperty<string>(
      fieldResponse,
      'fieldTemplateId',
      'FieldTemplateId',
      'fieldId',
      'FieldId',
      'ticketFieldTemplateId',
      'TicketFieldTemplateId',
      'id',
      'Id'
    ) || ''
  );
}

/**
 * Normalizes dropdown selections from API response
 */
function normalizeDropdownSelections(selections: any[]): DropdownSelection[] {
  if (!Array.isArray(selections)) return [];
  return selections.map(sel => ({
    id: String(getProperty<string | number>(sel, 'id', 'Id', 'value', 'Value', 'valueId') || ''),
    value: String(getProperty<string | number>(sel, 'value', 'Value', 'valueId', 'id', 'Id') || ''),
    displayText: String(getProperty<string>(sel, 'displayText', 'DisplayText', 'value', 'Value') || ''),
    dropdownGroupValueId: getProperty<string>(sel, 'dropdownGroupValueId', 'valueId'),
    valueId: getProperty<string>(sel, 'valueId', 'id', 'Id'),
  }));
}

/**
 * Creates File-like object from API media file
 * Uses objectName to construct proper proxy URL for displaying images
 */
function createFileFromMediaFile(mediaFile: MediaFile | MediaFilePayload): File {
  const uploadedAt = 'uploadedAt' in mediaFile ? mediaFile.uploadedAt : undefined;
  // Check both 'id' and 'mediaFileId' (API may use mediaFileId)
  const fileId = 'id' in mediaFile ? mediaFile.id : 
                 ('mediaFileId' in mediaFile ? (mediaFile as any).mediaFileId : undefined);
  
  // Construct proper URL for displaying images
  // Prefer objectName (ULID identifier) for constructing storage API URL
  // Use getProxyImageUrlFromParts to create authenticated proxy URL
  let displayUrl: string | undefined;
  if ('objectName' in mediaFile && mediaFile.objectName) {
    // Use objectName to construct storage API URL: /api/v1/storage/{objectName}
    displayUrl = getProxyImageUrlFromParts(`/api/v1/storage/${mediaFile.objectName}`);
  } else if (mediaFile.fileUrl) {
    // Fallback to fileUrl if objectName not available
    // If fileUrl is already a full URL, use it directly
    // Otherwise, construct proxy URL
    if (mediaFile.fileUrl.startsWith('http://') || mediaFile.fileUrl.startsWith('https://')) {
      displayUrl = getProxyImageUrlFromParts(mediaFile.fileUrl);
    } else {
      // Relative path - construct full URL
      displayUrl = getProxyImageUrlFromParts(`/api/v1/storage/${mediaFile.fileUrl}`);
    }
  }
  
  const fileObj = {
    name: mediaFile.fileName || 'Unknown File',
    size: mediaFile.fileSize || 0,
    type: mediaFile.mediaType || 'application/octet-stream',
    lastModified: uploadedAt ? new Date(uploadedAt).getTime() : Date.now(),
    webkitRelativePath: '',
    existingUrl: displayUrl, // Use properly constructed proxy URL
    objectName: 'objectName' in mediaFile ? mediaFile.objectName : undefined, // Preserve objectName
    id: fileId, // Primary ID (from either id or mediaFileId)
    mediaFileId: 'mediaFileId' in mediaFile ? (mediaFile as any).mediaFileId : fileId, // Preserve mediaFileId if it exists
    isExisting: true,
    path: mediaFile.fileName || 'Unknown File',
  } as any;

  // Add required File interface methods
  Object.defineProperty(fileObj, 'stream', { value: () => new ReadableStream(), writable: false });
  Object.defineProperty(fileObj, 'text', { value: () => Promise.resolve(''), writable: false });
  Object.defineProperty(fileObj, 'arrayBuffer', { value: () => Promise.resolve(new ArrayBuffer(0)), writable: false });

  return fileObj as File;
}

/**
 * Extracts media files from field response (handles case variations)
 */
function extractMediaFiles(fieldResponse: Record<string, any>): Array<MediaFile | MediaFilePayload> {
  return fieldResponse.mediaFiles || fieldResponse.MediaFiles || fieldResponse.mediaFilesData || [];
}

/**
 * Extracts priority value from API response (consolidated logic)
 */
function extractPriorityFromResponse(response: ApiTicketResponse, priorities: PriorityOption[]): string {
  // Try root level priority
  const rootPriority = response.priority;
  if (rootPriority) {
    if (typeof rootPriority === 'string') return normalizePriorityName(rootPriority, priorities);
    if (rootPriority.name) return normalizePriorityName(rootPriority.name, priorities);
    if (rootPriority.priorityName) return normalizePriorityName(rootPriority.priorityName, priorities);
  }

  // Try currentStatus.priority
  const statusPriority = response.currentStatus?.priority;
  if (statusPriority) {
    if (typeof statusPriority === 'string') return normalizePriorityName(statusPriority, priorities);
    if (statusPriority.name) return normalizePriorityName(statusPriority.name, priorities);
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
 * Normalizes priority name to match available priorities
 */
function normalizePriorityName(priorityName: string, priorities: PriorityOption[]): string {
  if (!priorityName || priorities.length === 0) return priorityName;
  const matched = priorities.find(p => p.name.toLowerCase() === priorityName.toLowerCase());
  return matched?.name || priorityName;
}

/**
 * Gets default priority (medium or middle of list)
 */
function getDefaultPriority(priorities: PriorityOption[]): string {
  if (priorities.length === 0) return '';
  const medium = priorities.find(p => p.name.toLowerCase() === 'medium');
  return medium?.name || priorities[Math.floor(priorities.length / 2)]?.name || priorities[0]?.name || '';
}

/**
 * Extracts priority value from field response
 */
function extractPriorityValue(fieldResponse: FieldResponse | CreateTicketFieldResponse, priorities: PriorityOption[]): string {
  // Try dropdown selections first
  if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
    const firstSelection = fieldResponse.dropdownSelections[0];
    const priorityIdStr = String(firstSelection.value || ('id' in firstSelection ? firstSelection.id : '') || '');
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
 * Extracts date value from field response
 */
function extractDateValue(fieldResponse: { value?: any }): dayjs.Dayjs | null {
  const value = fieldResponse.value;
  if (!value) return null;

  if (typeof value === 'string') {
    const parsed = dayjs(value);
    return parsed.isValid() ? parsed : null;
  }

  if (value && typeof value === 'object' && 'isValid' in value && typeof value.isValid === 'function') {
    return value.isValid() ? value : null;
  }

  if (value && typeof value === 'object' && Object.prototype.toString.call(value) === '[object Date]') {
    const dayjsDate = dayjs(value as Date);
    return dayjsDate.isValid() ? dayjsDate : null;
  }

  return null;
}

/**
 * Normalizes date to ISO string for snapshot
 * @param date - The date value to normalize
 * @param dateOnly - If true, returns date only (UTC midnight). If false, returns full datetime with time.
 */
function normalizeDateToIso(date: any, dateOnly: boolean = true): string | null {
  if (!date) return null;
  try {
    const jsDate: Date = date && typeof (date as any).toDate === 'function' ? (date as any).toDate() : new Date(date);
    
    if (dateOnly) {
      // DATE: date only (UTC midnight)
      const year = jsDate.getFullYear();
      const month = jsDate.getMonth();
      const day = jsDate.getDate();
      const utcMidnight = new Date(Date.UTC(year, month, day, 0, 0, 0));
      return utcMidnight.toISOString().slice(0, 19) + 'Z';
    } else {
      // TIME: full datetime with time
      return jsDate.toISOString();
    }
  } catch {
    return null;
  }
}

/**
 * Converts date to ISO string for API
 */
function toIsoOrNull(date: any): string | null {
  if (!date) return null;
  try {
    const dateObj = date && typeof (date as any).toDate === 'function' ? (date as any).toDate() : date;
    return new Date(dateObj).toISOString();
  } catch {
    return null;
  }
}

/**
 * Extracts location values from field response
 */
function extractLocationValues(fieldResponse: FieldResponse | CreateTicketFieldResponse, locationsOptions: LocationOption[]): string[] {
  const locationNames: string[] = [];

  if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
    fieldResponse.dropdownSelections.forEach(sel => {
      // Handle both DropdownSelection (has id) and CreateTicketDropdownSelection (only value)
      const locationId = String(('id' in sel ? sel.id : null) || sel.value || '');
      const location = locationsOptions.find(l => l.id === locationId);
      if (location && !locationNames.includes(location.name)) {
        locationNames.push(location.name);
      } else if (!location && !locationNames.includes(locationId)) {
        locationNames.push(locationId);
      }
    });
  }

  if (fieldResponse.value && locationNames.length === 0) {
    const valueStr = String(fieldResponse.value);
    if (valueStr.includes(',')) {
      const parts = valueStr
        .split(',')
        .map(p => p.trim())
        .filter(Boolean);
      parts.forEach(part => {
        const location = locationsOptions.find(l => l.id === part || l.name === part);
        if (location && !locationNames.includes(location.name)) {
          locationNames.push(location.name);
        } else if (!location && !locationNames.includes(part)) {
          locationNames.push(part);
        }
      });
    } else {
      const location = locationsOptions.find(l => l.id === valueStr || l.name === valueStr);
      if (location) {
        locationNames.push(location.name);
      } else {
        locationNames.push(valueStr);
      }
    }
  }

  return locationNames;
}

/**
 * Extracts assignee values from field response
 * Creates assignee objects from ticket response if not found in fetched assignees list
 * This ensures assignees show up even if they weren't in the first batch of fetched assignees
 */
function extractAssigneeValues(fieldResponse: FieldResponse | CreateTicketFieldResponse, assigneesOptions: AssigneeOption[]): AssigneeOption[] {
  const assignees: AssigneeOption[] = [];
  if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
    fieldResponse.dropdownSelections.forEach(sel => {
      // Handle both DropdownSelection (has id) and CreateTicketDropdownSelection (only value)
      const assigneeId = String(('id' in sel ? sel.id : null) || sel.value || '');
      const displayText = 'displayText' in sel ? sel.displayText : '';

      // Try to find in fetched assignees list
      let assignee = assigneesOptions.find(a => a.id === assigneeId);

      // If not found, create assignee object from ticket response data
      // This handles cases where assignee wasn't in first batch of fetched assignees
      if (!assignee && assigneeId && displayText) {
        assignee = {
          id: assigneeId,
          name: displayText as string,
        };
        // Add to assigneesOptions so it's available for future use
        assigneesOptions.push(assignee);
      }

      if (assignee) {
        // Avoid duplicates
        if (!assignees.find(a => a.id === assignee.id)) {
          assignees.push(assignee);
        }
      }
    });
  }
  return assignees;
}

/**
 * Extracts generic field value based on data type
 */
function extractGenericFieldValue(fieldResponse: FieldResponse | CreateTicketFieldResponse, configuredField: ConfiguredField, dataTypeName: string): any {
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
          const selectionId = String(sel.value || sel.id || '');
          const displayTextFromBackend = sel.displayText || '';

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

/**
 * Finds configured field by matching criteria
 */
function findConfiguredField(fieldId: string, fieldName: string, displayName: string, configuredFields: ConfiguredField[]): ConfiguredField | undefined {
  return configuredFields.find(
    f =>
      f.id === fieldId ||
      f.fieldName === fieldName ||
      f.fieldName === displayName ||
      f.fieldAlias === fieldName ||
      f.displayName?.toLowerCase() === displayName?.toLowerCase() ||
      f.displayName?.toLowerCase() === fieldName?.toLowerCase()
  );
}

/**
 * Checks if field is a priority field
 */
function isPriorityField(field: { defaultFieldId?: string; displayName?: string; fieldName?: string }): boolean {
  const defaultId = field.defaultFieldId || '';
  const displayName = (field.displayName || '').toLowerCase();
  const fieldName = (field.fieldName || '').toLowerCase();
  return defaultId.includes(DefaultFieldIds.Priority) || displayName.includes('priority') || fieldName.includes('priority');
}

/**
 * Snapshot entry type
 */
interface SnapshotEntry {
  type: 'value' | 'dropdown' | 'dropdownSet' | 'media';
  value?: string | null;
  set?: Set<string>;
  fieldName?: string;
  displayName?: string;
  defaultFieldId?: string;
  dataTypeName?: string;
}

/**
 * Creates snapshot entry for a configured field
 */
function createSnapshotEntry(
  cf: ConfiguredField,
  value: any,
  type: SnapshotEntry['type'],
  options?: {
    set?: Set<string>;
    priorities?: PriorityOption[];
    locations?: LocationOption[];
    assignees?: AssigneeOption[];
    data?: any;
  }
): SnapshotEntry {
  const base = {
    type,
    fieldName: cf.fieldName,
    displayName: cf.displayName,
    defaultFieldId: cf.defaultFieldId,
    dataTypeName: cf.dataTypeName,
  };

  if (type === 'value') {
    return { ...base, value };
  }
  if (type === 'dropdown' || type === 'dropdownSet' || type === 'media') {
    return { ...base, set: options?.set || new Set<string>() };
  }
  return base;
}

/**
 * Converts dropdown values to IDs using candidates
 * For custom dropdowns, also checks initialOptions (which have label/value properties)
 */
function convertDropdownValueToIds(
  val: any, 
  candidates: Array<{ id?: string | number; value?: string | number; displayText?: string }>,
  initialOptions?: Array<{ label?: string; value?: string }>
): string[] {
  const arr = Array.isArray(val) ? val : val != null ? [val] : [];
  return arr
    .map((v: any) => {
      const str = String(v);
      
      // First, check initialOptions (for custom dropdowns like Vendor)
      if (initialOptions && initialOptions.length > 0) {
        const initialOption = initialOptions.find(opt => opt.label === str || opt.value === str);
        if (initialOption?.value) {
          return initialOption.value;
        }
      }
      
      // Fallback to dropdownGroup.values
      const match = candidates.find((c: any) => 
        String(c.id) === str || 
        String(c.value) === str || 
        String(c.displayText?.toLowerCase()) === str.toLowerCase()
      );
      return match ? String(match.id ?? match.value) : str;
    })
    .filter(Boolean);
}

/**
 * Extracts file IDs from media array
 * Checks both 'id' and 'mediaFileId' properties (API may use either)
 */
function extractFileIds(files: any[]): string[] {
  return (Array.isArray(files) ? files : []).map((f: any) => {
    // Check both id and mediaFileId (API may use mediaFileId)
    const fileId = f?.id || f?.mediaFileId || '';
    return String(fileId);
  }).filter(Boolean);
}

/**
 * Transforms API response to form state
 * Helper function for converting API ticket data to form state
 */
function transformApiResponseToFormState(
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
    selectedTicketTypeId: apiResponse?.ticketTypeId || apiResponse?.ticketType?.id || '',
    selectedTicketType: [apiResponse?.ticketType?.name || apiResponse?.typeName || ''],
    selectedTicketForm: [apiResponse?.workflow?.name || apiResponse?.formConfiguration?.name || apiResponse?.workflowName || ''],
    priority: initialPriority,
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
  const fieldResponses: FieldResponse[] =
    apiResponse.fieldResponses || apiResponse.fields || apiResponse.fieldResponse || apiResponse.ticketFieldResponses || apiResponse.FieldResponses || [];

  // Get configured fields
  const configuredFields: ConfiguredField[] =
    apiResponse.configuredFields || apiResponse.ticketTypeConfiguration?.configuredFields || apiResponse.ConfiguredFields || [];

  // Handle root-level fields
  if (apiResponse.summary && !formState.isDescriptionValue) {
    formState.isDescriptionValue = String(apiResponse.summary);
  }

  if (apiResponse.plannedDate && !formState.isStartDate) {
    const date = extractDateValue({ value: apiResponse.plannedDate });
    if (date) formState.isStartDate = date as any;
  }

  // Assignees
  if (apiResponse.assignees && Array.isArray(apiResponse.assignees)) {
    const assigneeIds = apiResponse.assignees
      .map(a => ('id' in a ? a.id : null) || ('userId' in a ? a.userId : null) || ('assigneeId' in a ? a.assigneeId : null))
      .filter(Boolean) as string[];
    if (assigneeIds.length > 0 && assigneesOptions.length > 0) {
      const matchedAssignees = assigneesOptions.filter(a => assigneeIds.includes(a.id));
      if (matchedAssignees.length > 0) formState.assigneeCount = matchedAssignees;
    }
  }

  // Locations
  if (apiResponse.locations && Array.isArray(apiResponse.locations)) {
    const locationIds = apiResponse.locations
      .map((l: any) => {
        if (l.locationId) return String(l.locationId);
        if (l.id) return String(l.id);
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
    const fieldId = extractFieldId(fieldResponseRaw as Record<string, any>);
    const fieldName = getProperty<string>(fieldResponseRaw as Record<string, any>, 'fieldName', 'FieldName') || '';
    const displayName = getProperty<string>(fieldResponseRaw as Record<string, any>, 'displayName', 'DisplayName') || fieldName;
    const defaultValue = getProperty<string>(fieldResponseRaw as Record<string, any>, 'value', 'Value', 'valueData', 'ValueData');
    const defaultFieldId = getProperty<string>(fieldResponseRaw as Record<string, any>, 'defaultFieldId', 'DefaultFieldId') || '';

    // Normalize dropdown selections
    const rawSelections = getProperty<any[]>(fieldResponseRaw as Record<string, any>, 'dropdownSelections', 'DropdownSelections', 'dropdownResponses') || [];
    const dropdownSelections = normalizeDropdownSelections(rawSelections);

    // Create normalized field response
    const normalizedFieldResponse: FieldResponse = {
      fieldTemplateId: fieldId,
      fieldName,
      displayName,
      dataTypeId: getProperty<number>(fieldResponseRaw as Record<string, any>, 'dataTypeId', 'DataTypeId') || 0,
      value: defaultValue || '',
      dropdownSelections,
    };

    // Find matching configured field
    const configuredField = findConfiguredField(fieldId, fieldName, displayName, configuredFields);

    // Handle priority field
    if (isPriorityField({ defaultFieldId, displayName, fieldName }) || (configuredField && isPriorityField(configuredField))) {
      const priorityValue = extractPriorityValue(normalizedFieldResponse, priorities);
      if (priorityValue) {
        formState.priority = normalizePriorityName(priorityValue, priorities);
        return;
      }
    }

    // Handle file attachments
    const mediaFiles = extractMediaFiles(fieldResponseRaw as Record<string, any>);
    if (mediaFiles.length > 0) {
      formState.files = mediaFiles.map(createFileFromMediaFile);
      formState.isUploadDocumentComplete = true;
    } else {
      formState.isUploadDocumentComplete = true;
    }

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

/**
 * Creates CreateTicketFieldResponse from raw field data
 */
function createFieldResponse(
  fieldId: string,
  fieldName: string,
  defaultValue: any,
  dropdownSelections: DropdownSelection[],
  defaultFieldId: string,
  mediaFiles: Array<MediaFile | MediaFilePayload>
): CreateTicketFieldResponse {
  // Convert MediaFile to MediaFilePayload format
  const mediaFilesPayload: MediaFilePayload[] = mediaFiles.map(mf => ({
    fileName: mf.fileName || '',
    fileUrl: mf.fileUrl || '',
    objectName: 'objectName' in mf ? mf.objectName : undefined, // Preserve objectName if present
    mediaType: mf.mediaType || 'application/octet-stream',
    fileSize: mf.fileSize || 0,
  }));

  return {
    fieldTemplateId: fieldId,
    fieldName,
    value: defaultValue,
    dropdownSelections: dropdownSelections.map(ds => ({ value: String(ds.value || ds.id) })) as CreateTicketDropdownSelection[],
    defaultFieldId: defaultFieldId as DefaultFieldIds,
    mediaFiles: mediaFilesPayload,
  };
}

/**
 * Maps a field value based on configured field
 * Uses defaultFieldId if available, otherwise falls back to display name matching
 */
function mapFieldValue(
  fieldResponse: CreateTicketFieldResponse,
  configuredField: ConfiguredField,
  formState: Partial<TicketCreationFormState>,
  assigneesOptions: AssigneeOption[],
  locationsOptions: LocationOption[],
  priorities: PriorityOption[]
): void {
  // Prefer defaultFieldId for system fields
  if (configuredField.defaultFieldId) {
    mapFieldByDefaultId(fieldResponse, configuredField.defaultFieldId, formState, assigneesOptions, locationsOptions, priorities);
    return;
  }

  // Fallback to display name matching for custom fields
  const displayName = configuredField.displayName.toLowerCase();
  const dataTypeName = configuredField.dataTypeName.toLowerCase();

  if (displayName.includes('priority')) {
    const priorityValue = extractPriorityValue(fieldResponse, priorities);
    if (priorityValue) formState.priority = normalizePriorityName(priorityValue, priorities);
  } else if (displayName.includes('location')) {
    const locationNames = extractLocationValues(fieldResponse, locationsOptions);
    if (locationNames.length > 0) {
      formState.selectedLocationRows = locationNames;
      formState.locationInputValue = locationNames[0];
    }
  } else if (displayName.includes('assignee') || displayName.includes('assigned to')) {
    const assignees = extractAssigneeValues(fieldResponse, assigneesOptions);
    if (assignees.length > 0) formState.assigneeCount = assignees;
  } else if (displayName.includes('summary') || displayName.includes('description')) {
    if (fieldResponse.value) formState.isDescriptionValue = String(fieldResponse.value);
  } else if (displayName.includes('attachment') || displayName.includes('file')) {
    if (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0) {
      formState.files = fieldResponse.mediaFiles.map(createFileFromMediaFile);
    }
    formState.isUploadDocumentComplete = true;
  } else {
    // Generic dynamic field
    const value = extractGenericFieldValue(fieldResponse, configuredField, dataTypeName);
    if (value !== null && value !== undefined) {
      if (!formState.dynamicFieldValues) formState.dynamicFieldValues = {};
      formState.dynamicFieldValues[configuredField.id] = value;
    }
  }
}

/**
 * Maps field by defaultFieldId
 */
function mapFieldByDefaultId(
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
    if (dateValue) formState.isStartDate = dateValue as any;
  } else if (defaultFieldId.includes(DefaultFieldIds.Locations)) {
    const locationNames = extractLocationValues(fieldResponse, locationsOptions);
    if (locationNames.length > 0) {
      formState.selectedLocationRows = locationNames;
      formState.locationInputValue = locationNames[0];
    }
  } else if (defaultFieldId.includes(DefaultFieldIds.Attachment)) {
    if (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0) {
      formState.files = fieldResponse.mediaFiles.map(createFileFromMediaFile);
    }
    formState.isUploadDocumentComplete = true;
  }
}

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
  // Snapshot of initial values for diff
  const initialSnapshotRef = useRef<Record<string, any> | null>(null);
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

  // Validation
  const validation = useMemo(() => validateTicketFormState(formState), [formState]);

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
        // Don't set default priority here - let the ticket data set it
        priority: '',
        prioritiesLoading: false,
      });

      // Don't fetch assignees/locations here - they'll come from ticket type configuration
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
        const data = await fetchTicket(id);
        setTicketData(data);

        // Get ticket type ID from response
        const ticketTypeId = data?.ticketTypeId || data?.ticketType?.id || data?.typeId;

        if (ticketTypeId) {
          // Fetch ticket type configuration first
          const configuration = await fetchTicketTypeConfiguration(ticketTypeId);

          const workflows = configuration.availableWorkflows || [];
          const workflowNames = workflows.map(w => w.name).filter(Boolean);

          // Get workflow ID from the ticket data or configuration
          const workflowId = data?.formConfigurationId || data?.workflow?.id;
          const workflowName =
            data?.formConfigurationName || data?.workflow?.name || data?.workflowName || workflows.find(w => w.id === workflowId)?.name || '';

          // Ensure we have priorities loaded before transforming
          let prioritiesList = formStateRef.current.priorityOptions || [];
          if (prioritiesList.length === 0) {
            prioritiesList = await fetchPriorities();
          }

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
          let assigneesList: AssigneeOption[] = assigneeInitialOptions.map(opt => ({
            id: opt.value,
            name: opt.label || opt.value,
            email: undefined,
          }));

          // Extract initial locations from initialOptions (API provides 10 initial values)
          const locationInitialOptions = locationField?.initialOptions || locationField?.InitialOptions || [];
          let locationsList: LocationOption[] = locationInitialOptions.map(opt => ({
            id: opt.value,
            name: opt.label || opt.value,
          }));

          // Extract assignees from ticket response and add them if not already in list
          // This ensures assignees from ticket show up even if they weren't in initial config
          const ticketFieldResponses = data?.fieldResponses || data?.fields || data?.fieldResponse || [];
          const ticketAssigneeField = ticketFieldResponses.find(
            (fr: any) =>
              fr?.defaultFieldId?.includes(DefaultFieldIds.AssignedTo) ||
              fr?.displayName?.toLowerCase()?.includes('assignee') ||
              fr?.fieldName?.toLowerCase()?.includes('assignee')
          );

          if (ticketAssigneeField?.dropdownSelections) {
            const existingIds = new Set(assigneesList.map(a => a.id));
            ticketAssigneeField.dropdownSelections.forEach((sel: any) => {
              const assigneeId = String(sel.value || sel.id || '');
              const displayText = sel.displayText || '';
              if (assigneeId && displayText && !existingIds.has(assigneeId)) {
                assigneesList.push({
                  id: assigneeId,
                  name: displayText,
                });
                existingIds.add(assigneeId);
              }
            });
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
          const transformedState = transformApiResponseToFormState(
            ticketDataWithConfig,
            currentState.ticketTypes,
            prioritiesList, // Use freshly fetched priorities (CRITICAL)
            assigneesList, // Use freshly fetched assignees
            locationsList // Use freshly fetched locations
          );

          // Build initial snapshot for diffing FROM TRANSFORMED STATE to avoid phantom diffs
          const configured = configuration.configuredFields || [];
          const snap: Record<string, SnapshotEntry> = {};

          configured.forEach(cf => {
            const defaultFieldId = cf.defaultFieldId;
            const ts = transformedState as any;

            // Use strict equality (===) for defaultFieldId checks
            if (defaultFieldId === DefaultFieldIds.Summary) {
              snap[cf.id] = createSnapshotEntry(cf, String(ts.isDescriptionValue ?? data?.summary ?? ''), 'value');
            } else if (defaultFieldId === DefaultFieldIds.PlannedDate) {
              const v = ts.isStartDate;
              const iso = v
                ? typeof v.toDate === 'function'
                  ? v.toDate().toISOString()
                  : new Date(v).toISOString()
                : data?.plannedDate
                  ? new Date(data.plannedDate).toISOString()
                  : null;
              snap[cf.id] = createSnapshotEntry(cf, iso, 'value');
            } else if (defaultFieldId === DefaultFieldIds.Priority) {
              const name = ts.priority as string;
              const match = prioritiesList.find(p => p.name.toLowerCase() === (name || '').toLowerCase());
              const pId = match ? String(match.id) : data?.priorityId ? String(data.priorityId) : null;
              snap[cf.id] = createSnapshotEntry(cf, null, 'dropdown', { set: pId ? new Set([pId]) : new Set<string>() });
            } else if (defaultFieldId === DefaultFieldIds.Locations) {
              const names: string[] = ts.selectedLocationRows || [];
              const ids = names
                .map(n => locationsList.find(l => l.name === n)?.id)
                .filter(Boolean)
                .map(String);
              snap[cf.id] = createSnapshotEntry(cf, null, 'dropdownSet', { set: new Set(ids) });
            } else if (defaultFieldId === DefaultFieldIds.AssignedTo) {
              const ids: string[] = (ts.assigneeCount || []).map((a: any) => String(a.id));
              snap[cf.id] = createSnapshotEntry(cf, null, 'dropdownSet', { set: new Set(ids) });
            } else {
              // Generic snapshot for custom fields (fields without defaultFieldId)
              // Use DATA_TYPES constants for all custom field types
              const typeId = resolveDataTypeId(cf);
              const curr = ts.dynamicFieldValues?.[cf.id];

              // DATE: date only (no time)
              if (typeId === DATA_TYPES.DATE) {
                snap[cf.id] = createSnapshotEntry(cf, normalizeDateToIso(curr, true), 'value');
              }
              // TIME: datetime (date with time)
              else if (typeId === DATA_TYPES.TIME) {
                snap[cf.id] = createSnapshotEntry(cf, normalizeDateToIso(curr, false), 'value');
              }
              // DROPDOWN: multi-select dropdown
              else if (typeId === DATA_TYPES.DROPDOWN) {
                const candidates = cf?.dropdownGroup?.values || [];
                const initialOptions = cf?.initialOptions || cf?.InitialOptions || [];
                const ids = convertDropdownValueToIds(curr, candidates, initialOptions);
                snap[cf.id] = createSnapshotEntry(cf, null, 'dropdownSet', { set: new Set(ids) });
              }
              // DOCUMENT: file/media fields
              else if (typeId === DATA_TYPES.DOCUMENT) {
                const existingIds = extractFileIds(Array.isArray(curr) ? curr : []);
                snap[cf.id] = createSnapshotEntry(cf, null, 'media', { set: new Set(existingIds) });
              }
              // All other types (TEXT, NUMBER, CHECKBOX, EMAIL, PHONE): store as value
              else {
                snap[cf.id] = createSnapshotEntry(cf, curr ?? null, 'value');
              }
            }
          });

          // Attachments snapshot from transformed state (existing files)
          const attachFieldForSnap = configured.find(c => c.defaultFieldId === DefaultFieldIds.Attachment);
          if (attachFieldForSnap) {
            const existingIds = extractFileIds((transformedState as any).files || []);
            snap[attachFieldForSnap.id] = createSnapshotEntry(attachFieldForSnap, null, 'media', { set: new Set(existingIds) });
          }
          initialSnapshotRef.current = snap;

          // Store the original form state for reset on cancel
          const originalState = {
            ...transformedState,
            selectedTicketTypeId: ticketTypeId,
            selectedTicketType: [data?.ticketTypeName || data?.typeName || ''],
            selectedTicketForm: workflowName ? [workflowName] : [],
            ticketTypeConfiguration: configuration,
            workflowOptions: workflowNames,
            priorities: priorityNames,
            priorityOptions: prioritiesList,
            assigneesOptions: assigneesList,
            locationOptions: locationsList,
            locationsOptions: locationsList.map(l => l.name),
            configurationLoading: false,
            workflowLoading: false,
          };
          originalFormStateRef.current = originalState;

          // Finally, push transformed state into UI
          updateFormState(originalState);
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
        const configuration = await fetchTicketTypeConfiguration(ticketTypeId);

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
      } catch {
        updateFormState({ assigneesLoading: false });
      }
    },
    []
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
      } catch {
        updateFormState({ locationsLoading: false });
      }
    },
    []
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
        files: formState.files.filter(_file => {
          const a: any = _file as any;
          const b: any = file as any;
          // Prefer stable id for existing files (check both id and mediaFileId)
          const aId = a?.id || a?.mediaFileId || '';
          const bId = b?.id || b?.mediaFileId || '';
          if (aId || bId) {
            return String(aId) !== String(bId);
          }
          // Fallback to path or name comparison for new files
          if (a?.path || b?.path) return a?.path !== b?.path;
          return a?.name !== b?.name;
        }),
      });
    },
    [formState.files, updateFormState]
  );

  const handleFilesRemoveAll = useCallback((): void => {
    updateFormState({
      files: [],
      uploadedFiles: [],
      isUploadDocumentComplete: false,
    });
  }, [updateFormState]);

  /**
   * Uploads files to storage (matches page.tsx pattern)
   */
  const handleFileUpload = useCallback(
    async (filesToUpload: File[]): Promise<void> => {
      if (filesToUpload.length === 0) return;

      updateFormState({ showProgress: true, progress: 0, isUploadDocumentComplete: false });
      const uploadedFilesData: UploadFileResponse[] = [];

      try {
        for (let i = 0; i < filesToUpload.length; i++) {
          const file = filesToUpload[i];
          console.log('🔄 Uploading file:', file.name);
          const uploadResponse = await storageApi.uploadFile(file);

          if (uploadResponse && uploadResponse.objectPath) {
            uploadedFilesData.push(uploadResponse);
          }
          
          // Update progress
          const percent = Math.round(((i + 1) / filesToUpload.length) * 100);
          updateFormState({ progress: percent });
        }

        // Merge new uploads with existing uploadedFiles (preserve existing from API)
        const existingUploadedFiles = formStateRef.current.uploadedFiles || [];
        updateFormState({ 
          uploadedFiles: [...existingUploadedFiles, ...uploadedFilesData],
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
  // Only upload new files (not existing files from API which have id property)
  useEffect(() => {
    const newFiles = formState.files.filter((file: any) => !file.id); // Only new files
    const uploadedFiles = Array.isArray(formState.uploadedFiles) ? formState.uploadedFiles : [];
    const filesToUpload = newFiles.filter((file: any) => 
      !uploadedFiles.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name)
    );

    if (filesToUpload.length > 0 && !formState.showProgress) {
      handleFileUpload(filesToUpload);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formState.files]);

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
      const validationResult = validateTicketFormState(formStateRef.current);
      if (!validationResult.isValid) {
        enqueueSnackbar('error', 'Please fix the form errors before submitting');
        updateFormState({ buttonLoading: false });
        return;
      }

      // Build PATCH diff payload (only edited fields)
      const configuration = formStateRef.current.ticketTypeConfiguration;
      const configured = configuration?.configuredFields || [];
      const snap = initialSnapshotRef.current || {};

      const fieldResponses: Array<{
        fieldTemplateId: string;
        fieldName?: string;
        displayName?: string;
        defaultFieldId?: string;
        value?: string | null;
        dropdownSelections?: Array<{ value: string; isDeleted?: boolean }>;
        mediaFiles?: Array<{ id?: string | null; fileName?: string; fileUrl?: string; mediaType?: string; fileSize?: number; isDeleted?: boolean }>;
      }> = [];

      // Helpers
      const toIsoOrNull = (d: any): string | null => {
        if (!d) return null;
        try {
          // dayjs value or Date
          const dateObj = d && typeof (d as any).toDate === 'function' ? (d as any).toDate() : d;
          return new Date(dateObj).toISOString();
        } catch {
          return null;
        }
      };

      const addDiff = (cfIdOrCf: any, current: any) => {
        const fieldTemplateId = typeof cfIdOrCf === 'string' ? cfIdOrCf : (cfIdOrCf?.id as string);
        const s = snap[fieldTemplateId];
        if (!s || s.type === 'value') {
          const prev = s?.value ?? null;
          if ((prev || null) !== (current || null)) {
            fieldResponses.push({ fieldTemplateId, fieldName: s?.fieldName, displayName: s?.displayName, defaultFieldId: s?.defaultFieldId, value: current });
          }
        }
      };

      const addSetDiff = (cfIdOrCf: any, currentSet: Set<string>) => {
        const fieldTemplateId = typeof cfIdOrCf === 'string' ? cfIdOrCf : (cfIdOrCf?.id as string);
        const s = snap[fieldTemplateId];
        const prevSet: Set<string> = (s?.set as Set<string>) || new Set();
        const adds: string[] = [...currentSet].filter(v => !prevSet.has(v));
        const dels: string[] = [...prevSet].filter(v => !currentSet.has(v));
        if (adds.length || dels.length) {
          fieldResponses.push({
            fieldTemplateId,
            fieldName: s?.fieldName,
            displayName: s?.displayName,
            defaultFieldId: s?.defaultFieldId,
            dropdownSelections: [...adds.map(v => ({ value: v, isDeleted: false })), ...dels.map(v => ({ value: v, isDeleted: true }))],
          });
        }
      };

      // Walk configured fields and compute diffs for system & custom fields
      // Use strict equality (===) for defaultFieldId checks
      configured.forEach((cf: any) => {
        // Summary
        if (cf.defaultFieldId === DefaultFieldIds.Summary) {
          addDiff(cf, formStateRef.current.isDescriptionValue || '');
        }
        // PlannedDate
        else if (cf.defaultFieldId === DefaultFieldIds.PlannedDate) {
          addDiff(cf, toIsoOrNull(formStateRef.current.isStartDate));
        }
        // Priority
        else if (cf.defaultFieldId === DefaultFieldIds.Priority) {
          const currentName = formStateRef.current.priority || '';
          const match = (formStateRef.current.priorityOptions || []).find(p => p.name.toLowerCase() === currentName.toLowerCase());
          const currentId = match ? String(match.id) : '';
          addSetDiff(cf, currentId ? new Set([currentId]) : new Set());
        }
        // Locations
        else if (cf.defaultFieldId === DefaultFieldIds.Locations) {
          const ids = (formStateRef.current.selectedLocationRows || [])
            .map(n => (formStateRef.current.locationOptions || []).find(lo => lo.name === n)?.id)
            .filter(Boolean)
            .map(String);
          addSetDiff(cf, new Set(ids));
        }
        // Assignees
        else if (cf.defaultFieldId === DefaultFieldIds.AssignedTo) {
          const ids = (formStateRef.current.assigneeCount || []).map(a => String(a.id));
          addSetDiff(cf, new Set(ids));
        } else {
          // Generic custom fields - use DATA_TYPES constants for all types
          const typeId = resolveDataTypeId(cf);
          const curr = formStateRef.current.dynamicFieldValues?.[cf.id];
          
          // DATE: date only (no time)
          if (typeId === DATA_TYPES.DATE) {
            addDiff(cf, normalizeDateToIso(curr, true));
          }
          // TIME: datetime (date with time)
          else if (typeId === DATA_TYPES.TIME) {
            addDiff(cf, normalizeDateToIso(curr, false));
          }
          // DROPDOWN: handle single-select vs multi-select dropdowns
          else if (typeId === DATA_TYPES.DROPDOWN) {
            const candidates = cf?.dropdownGroup?.values || [];
            const initialOptions = cf?.initialOptions || cf?.InitialOptions || [];
            const ids = convertDropdownValueToIds(curr, candidates, initialOptions);
            const currentSet = new Set(ids);
            
            // Check if this is a single-select dropdown (maxDropdownSelections === 1 or undefined)
            const maxSelections = cf?.maxDropdownSelections;
            const isSingleSelect = maxSelections === 1 || maxSelections === undefined || maxSelections === null;
            
            if (isSingleSelect) {
              // Single-select dropdown: send only the new value (replacement), not add/delete
              const s = snap[cf.id];
              const prevSet: Set<string> = (s?.set as Set<string>) || new Set();
              const prevValue = prevSet.size > 0 ? [...prevSet][0] : null;
              const currentValue = currentSet.size > 0 ? [...currentSet][0] : null;
              
              // Only send if value changed
              if (prevValue !== currentValue) {
                if (currentValue) {
                  // New value selected: send only the new value
                  fieldResponses.push({
                    fieldTemplateId: cf.id,
                    fieldName: cf.fieldName,
                    displayName: cf.displayName,
                    defaultFieldId: cf.defaultFieldId,
                    dropdownSelections: [{ value: currentValue, isDeleted: false }],
                  });
                } else if (prevValue) {
                  // Value cleared: send deletion of old value
                  fieldResponses.push({
                    fieldTemplateId: cf.id,
                    fieldName: cf.fieldName,
                    displayName: cf.displayName,
                    defaultFieldId: cf.defaultFieldId,
                    dropdownSelections: [{ value: prevValue, isDeleted: true }],
                  });
                }
              }
            } else {
              // Multi-select dropdown: use set diff (adds + deletes)
              addSetDiff(cf, currentSet);
            }
          } else if (typeId === DATA_TYPES.DOCUMENT) {
            // Media/document fields - handle file additions and deletions
            const s = snap[cf.id];
            if (s) {
              const prev: Set<string> = (s?.set as Set<string>) || new Set();
              const currExistingIds = extractFileIds(Array.isArray(curr) ? curr : []);
              const currSet = new Set(currExistingIds);
              const dels: string[] = [...prev].filter(v => !currSet.has(v));

              if (dels.length) {
                fieldResponses.push({
                  fieldTemplateId: cf.id,
                  fieldName: cf.fieldName,
                  displayName: cf.displayName,
                  defaultFieldId: cf.defaultFieldId,
                  mediaFiles: dels.map(id => ({ id, isDeleted: true })),
                });
              }

              const additions = (Array.isArray(curr) ? curr : [])
                .filter((f: any) => !f?.id)
                .map((f: any) => {
                  // Use uploaded file's objectPath if available (from upload response)
                  const uploadResponse = f.uploadResponse as UploadFileResponse | undefined;
                  const objectPath = uploadResponse?.objectPath || '';
                  
                  // For existing files, use existingUrl if available (from API)
                  const fileUrl = objectPath || f?.existingUrl || '';
                  
                  return {
                    fileName: uploadResponse?.fileName || f?.name || '',
                    fileUrl: fileUrl, // Use objectPath instead of blob URL
                    objectName: uploadResponse?.objectName || '', // Include objectName from storage API
                    mediaType: uploadResponse?.contentType || f?.type || 'application/octet-stream',
                    fileSize: uploadResponse?.fileSizeBytes || f?.size || 0,
                  };
                })
                .filter(m => m.fileName && m.fileUrl);

              if (additions.length) {
                fieldResponses.push({
                  fieldTemplateId: cf.id,
                  fieldName: cf.fieldName,
                  displayName: cf.displayName,
                  defaultFieldId: cf.defaultFieldId,
                  mediaFiles: additions,
                });
              }
            }
          } else {
            // Text/number/other value fields
            addDiff(cf, curr ?? null);
          }
        }
      });

      // Attachments diff - handle like dropdown fields (with proper deletion tracking)
      const attachField = configured.find((c: any) => c.defaultFieldId === DefaultFieldIds.Attachment);
      if (attachField) {
        const s = snap[attachField.id];
        const prev: Set<string> = (s?.set as Set<string>) || new Set();
        // Current existing file IDs (only files that have IDs - existing files from API)
        const currExistingIds = extractFileIds(formStateRef.current.files || []);
        const currSet = new Set(currExistingIds);
        
        // Deletions: files that were in snapshot but are no longer in current files
        const dels: string[] = [...prev].filter(v => !currSet.has(v));
        
        if (dels.length > 0) {
          // Send deletions with isDeleted flag (like dropdown fields)
          fieldResponses.push({
            fieldTemplateId: attachField.id,
            fieldName: attachField.fieldName,
            displayName: attachField.displayName,
            defaultFieldId: attachField.defaultFieldId,
            mediaFiles: dels.map(id => ({ 
              id: id, // Use id (backend expects Id which gets serialized)
              isDeleted: true 
            })),
          });
        }
        // Additions: files without id (new uploads) - use uploadedFiles from state (matches page.tsx pattern)
        const uploadedFiles = formStateRef.current.uploadedFiles || [];
        const additions: MediaFilePayload[] = uploadedFiles
          .map((uploadResponse: UploadFileResponse) => {
            // Only include files that have been uploaded (have objectPath)
            if (!uploadResponse?.objectPath) {
              return null;
            }

            return {
              fileName: uploadResponse.fileName || '',
              fileUrl: uploadResponse.objectPath, // Use objectPath from storage API
              objectName: uploadResponse.objectName || '', // Include objectName from storage API
              mediaType: uploadResponse.contentType || 'application/octet-stream',
              fileSize: uploadResponse.fileSizeBytes || 0,
            };
          })
          .filter((m: MediaFilePayload | null): m is MediaFilePayload => m !== null);
        if (additions.length) {
          fieldResponses.push({
            fieldTemplateId: attachField.id,
            fieldName: attachField.fieldName,
            displayName: attachField.displayName,
            defaultFieldId: attachField.defaultFieldId,
            mediaFiles: additions,
          });
        }
        // Note: adding new files upload flow is separate; assume upload provides URLs beforehand
      }

      // Check if there are new files that need to be uploaded BEFORE building final payload
      const newFiles = formStateRef.current.files.filter((f: any) => !f.id); // Only new files
      const filesToUpload = newFiles.filter((file: any) => 
        !formStateRef.current.uploadedFiles.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name)
      );
      
      if (filesToUpload.length > 0) {
        // Upload files first if not already uploaded (matches page.tsx pattern)
        await handleFileUpload(filesToUpload);
        // Wait a bit for the upload to complete
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Rebuild additions with newly uploaded files
        const attachField = configured.find((c: any) => c.defaultFieldId === DefaultFieldIds.Attachment);
        if (attachField) {
          // Remove old additions and rebuild with new upload responses
          const oldAdditionsIndex = fieldResponses.findIndex(fr => fr.fieldTemplateId === attachField.id && fr.mediaFiles?.some(mf => !mf.id));
          if (oldAdditionsIndex >= 0) {
            fieldResponses.splice(oldAdditionsIndex, 1);
          }
          
          // Rebuild additions with uploaded file paths from uploadedFiles state
          const uploadedFiles = formStateRef.current.uploadedFiles || [];
          const newAdditions = uploadedFiles
            .map((uploadResponse: UploadFileResponse) => {
              if (!uploadResponse?.objectPath) {
                return null;
              }
              return {
                fileName: uploadResponse.fileName || '',
                fileUrl: uploadResponse.objectPath,
                objectName: uploadResponse.objectName || '', // Include objectName from storage API
                mediaType: uploadResponse.contentType || 'application/octet-stream',
                fileSize: uploadResponse.fileSizeBytes || 0,
              };
            })
            .filter((m: MediaFilePayload | null): m is MediaFilePayload => m !== null);
          
          if (newAdditions.length > 0) {
            fieldResponses.push({
              fieldTemplateId: attachField.id,
              fieldName: attachField.fieldName,
              displayName: attachField.displayName,
              defaultFieldId: attachField.defaultFieldId,
              mediaFiles: newAdditions,
            });
          }
        }
      }

      // Build final payload after file uploads (if any)
      const payload = {
        ticketId,
        fieldResponses,
      };

      // Short-circuit if nothing changed
      if (fieldResponses.length === 0) {
        enqueueSnackbar('info', 'No changes to update');
        updateFormState({ buttonLoading: false });
        return;
      }

      await updateTicketPartial(ticketId, payload);

      // Refresh ticket data to reflect persisted values (incl. planned date)
      await fetchTicketData(ticketId);

      // Update snapshot to the latest values so subsequent diffs are correct
      if (initialSnapshotRef.current && configured.length > 0) {
        const plannedField = configured.find((c: any) => c.defaultFieldId?.includes(DefaultFieldIds.PlannedDate));
        if (plannedField) {
          const newIso = toIsoOrNull(formStateRef.current.isStartDate);
          initialSnapshotRef.current[plannedField.id] = {
            ...(initialSnapshotRef.current[plannedField.id] || { type: 'value' }),
            type: 'value',
            value: newIso,
            fieldName: plannedField.fieldName,
            displayName: plannedField.displayName,
            defaultFieldId: plannedField.defaultFieldId,
            dataTypeName: plannedField.dataTypeName,
          };
        }
      }

      enqueueSnackbar('success', 'Ticket updated successfully');
      setSuccessDialogOpen(true);
    } catch (error) {
      enqueueSnackbar('error', 'Failed to update ticket');
    } finally {
      updateFormState({ buttonLoading: false });
    }
  }, [ticketId, formState, updateFormState, enqueueSnackbar]);

  /**
   * Resets the form to initial state (empty form)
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
