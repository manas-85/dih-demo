/**
 * Helper utilities for ticket editing
 * Extracted from useTicketEdit for better maintainability and testability
 */

import dayjs, { Dayjs } from 'dayjs';
import { DATA_TYPES } from '@/types/ticket-type-form-configurations';
import { DefaultFieldIds, PriorityOption, LocationOption, AssigneeOption, ConfiguredField } from '@/types/tickets';
import { DropdownSelection } from '@/types/common';
import type { File } from 'src/components/file-dropzone';
import { MediaFile } from '@/types/common';
import { MediaFilePayload } from '@/types/tickets';
import { getProxyImageUrlFromParts } from '@/lib/utils/image-proxy';

// ============================================================================
// Type Definitions
// ============================================================================

export interface FieldMetadata {
  dataTypeId?: number;
  dataTypeName?: string;
  defaultFieldId?: string;
  dropdownGroup?: { values?: Array<{ id?: string | number; value?: string | number; displayText?: string }> };
}

export interface SnapshotEntry {
  type: 'value' | 'dropdown' | 'dropdownSet' | 'media';
  value?: string | null;
  set?: Set<string>;
  fieldName?: string;
  displayName?: string;
  defaultFieldId?: string;
  dataTypeName?: string;
  // Optional media index to preserve metadata for deletions
  mediaIndex?: Record<string, { id?: string; objectName?: string }>;
}

// ============================================================================
// Property Access Helpers
// ============================================================================

/**
 * Safely gets property from object with case-insensitive fallback
 * Handles API response variations in property naming
 */
export function getProperty<T>(obj: Record<string, unknown>, ...keys: string[]): T | undefined {
  if (!obj || typeof obj !== 'object') return undefined;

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
export function extractFieldId(fieldResponse: Record<string, unknown>): string {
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

// ============================================================================
// Data Type Resolution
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
export function resolveDataTypeId(field: FieldMetadata): number {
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

// ============================================================================
// Dropdown Selection Helpers
// ============================================================================

/**
 * Normalizes dropdown selections from API response
 */
export function normalizeDropdownSelections(selections: unknown[]): DropdownSelection[] {
  if (!Array.isArray(selections)) return [];
  return selections.map(sel => {
    const selection = sel as Record<string, unknown>;
    return {
      id: String(getProperty<string | number>(selection, 'id', 'Id', 'value', 'Value', 'valueId') || ''),
      value: String(getProperty<string | number>(selection, 'value', 'Value', 'valueId', 'id', 'Id') || ''),
      displayText: String(getProperty<string>(selection, 'displayText', 'DisplayText', 'value', 'Value') || ''),
      dropdownGroupValueId: getProperty<string>(selection, 'dropdownGroupValueId', 'valueId'),
      valueId: getProperty<string>(selection, 'valueId', 'id', 'Id'),
    };
  });
}

/**
 * Converts dropdown values to IDs using candidates
 * For custom dropdowns, also checks initialOptions (which have label/value properties)
 */
export function convertDropdownValueToIds(
  val: unknown,
  candidates: Array<{ id?: string | number; value?: string | number; displayText?: string }>,
  initialOptions?: Array<{ label?: string; value?: string }>
): string[] {
  const arr = Array.isArray(val) ? val : val != null ? [val] : [];
  return arr
    .map((v: unknown) => {
      const str = String(v);

      // First, check initialOptions (for custom dropdowns like Vendor)
      if (initialOptions && initialOptions.length > 0) {
        const initialOption = initialOptions.find(opt => opt.label === str || opt.value === str);
        if (initialOption?.value) {
          return initialOption.value;
        }
      }

      // Fallback to dropdownGroup.values
      const match = candidates.find(
        (c: { id?: string | number; value?: string | number; displayText?: string }) =>
          String(c.id) === str || String(c.value) === str || String(c.displayText?.toLowerCase()) === str.toLowerCase()
      );
      return match ? String(match.id ?? match.value) : str;
    })
    .filter(Boolean);
}

// ============================================================================
// File/Media Helpers
// ============================================================================

/**
 * Extracts media files from field response (handles case variations)
 */
export function extractMediaFiles(fieldResponse: Record<string, unknown>): Array<MediaFile | MediaFilePayload> {
  return (fieldResponse.mediaFiles || fieldResponse.MediaFiles || fieldResponse.mediaFilesData || []) as Array<MediaFile | MediaFilePayload>;
}

/**
 * Creates File-like object from API media file
 * Uses objectName to construct proper proxy URL for displaying images
 */
export function createFileFromMediaFile(mediaFile: MediaFile | MediaFilePayload): File {
  const uploadedAt = 'uploadedAt' in mediaFile ? mediaFile.uploadedAt : undefined;
  // Check both 'id' and 'mediaFileId' (API may use mediaFileId)
  const fileId =
    'id' in mediaFile ? mediaFile.id : 'mediaFileId' in mediaFile ? (mediaFile as MediaFilePayload & { mediaFileId?: string }).mediaFileId : undefined;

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
    mediaFileId: 'mediaFileId' in mediaFile ? (mediaFile as MediaFilePayload & { mediaFileId?: string }).mediaFileId : fileId, // Preserve mediaFileId if it exists
    isExisting: true,
    path: mediaFile.fileName || 'Unknown File',
  } as File & { existingUrl?: string; objectName?: string; id?: string; mediaFileId?: string; isExisting?: boolean; path?: string };

  // Add required File interface methods
  Object.defineProperty(fileObj, 'stream', { value: () => new ReadableStream(), writable: false });
  Object.defineProperty(fileObj, 'text', { value: () => Promise.resolve(''), writable: false });
  Object.defineProperty(fileObj, 'arrayBuffer', { value: () => Promise.resolve(new ArrayBuffer(0)), writable: false });

  return fileObj as File;
}

/**
 * Extracts file IDs from media array
 * Checks both 'id' and 'mediaFileId' properties (API may use either)
 */
export function extractFileIds(files: unknown[]): string[] {
  return (Array.isArray(files) ? files : [])
    .map((f: unknown) => {
      const file = f as Record<string, unknown>;
      // Check both id and mediaFileId (API may use mediaFileId)
      const fileId = (file?.id || file?.mediaFileId || file?.objectName || file?.fileUrl || file?.existingUrl || '') as string;
      return String(fileId);
    })
    .filter(Boolean);
}

// ============================================================================
// Priority Helpers
// ============================================================================

/**
 * Normalizes priority name to match available priorities
 */
export function normalizePriorityName(priorityName: string, priorities: PriorityOption[]): string {
  if (!priorityName || priorities.length === 0) return priorityName;
  const matched = priorities.find(p => p.name.toLowerCase() === priorityName.toLowerCase());
  return matched?.name || priorityName;
}

/**
 * Gets default priority (medium or middle of list)
 */
export function getDefaultPriority(priorities: PriorityOption[]): string {
  if (priorities.length === 0) return '';
  const medium = priorities.find(p => p.name.toLowerCase() === 'medium');
  return medium?.name || priorities[Math.floor(priorities.length / 2)]?.name || priorities[0]?.name || '';
}

/**
 * Checks if field is a priority field
 */
export function isPriorityField(field: { defaultFieldId?: string }): boolean {
  const defaultId = field.defaultFieldId || '';
  return defaultId.includes(DefaultFieldIds.Priority);
}

// ============================================================================
// Date Helpers
// ============================================================================

/**
 * Extracts date value from field response
 */
export function extractDateValue(fieldResponse: { value?: unknown }): Dayjs | null {
  const value = fieldResponse.value;
  if (!value) return null;

  if (typeof value === 'string') {
    const parsed = dayjs(value);
    return parsed.isValid() ? parsed : null;
  }

  if (value && typeof value === 'object' && 'isValid' in value && typeof value.isValid === 'function') {
    return (value as Dayjs).isValid() ? (value as Dayjs) : null;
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
export function normalizeDateToIso(date: unknown, dateOnly: boolean = true): string | null {
  if (!date) return null;
  try {
    const jsDate: Date =
      date && typeof (date as { toDate?: () => Date }).toDate === 'function'
        ? (date as { toDate: () => Date }).toDate()
        : new Date(date as string | number | Date);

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
export function toIsoOrNull(date: unknown): string | null {
  if (!date) return null;
  try {
    const dateObj = date && typeof (date as { toDate?: () => Date }).toDate === 'function' ? (date as { toDate: () => Date }).toDate() : date;
    return new Date(dateObj as string | number | Date).toISOString();
  } catch {
    return null;
  }
}

// ============================================================================
// Location Helpers
// ============================================================================

/**
 * Extracts location values from field response
 */
export function extractLocationValues(fieldResponse: { dropdownSelections?: unknown[]; value?: unknown }, locationsOptions: LocationOption[]): string[] {
  const locationNames: string[] = [];

  if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
    fieldResponse.dropdownSelections.forEach(sel => {
      const selection = sel as Record<string, unknown>;
      // Handle both DropdownSelection (has id) and CreateTicketDropdownSelection (only value)
      const locationId = String(('id' in selection ? selection.id : null) || selection.value || '');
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

// ============================================================================
// Assignee Helpers
// ============================================================================

/**
 * Extracts assignee values from field response
 * Creates assignee objects from ticket response if not found in fetched assignees list
 * This ensures assignees show up even if they weren't in the first batch of fetched assignees
 */
export function extractAssigneeValues(fieldResponse: { dropdownSelections?: unknown[] }, assigneesOptions: AssigneeOption[]): AssigneeOption[] {
  const assignees: AssigneeOption[] = [];
  if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
    fieldResponse.dropdownSelections.forEach(sel => {
      const selection = sel as Record<string, unknown>;
      // Handle both DropdownSelection (has id) and CreateTicketDropdownSelection (only value)
      const assigneeId = String(('id' in selection ? selection.id : null) || selection.value || '');
      const displayText = ('displayText' in selection ? selection.displayText : '') as string;

      // Try to find in fetched assignees list
      let assignee = assigneesOptions.find(a => a.id === assigneeId);

      // If not found, create assignee object from ticket response data
      // This handles cases where assignee wasn't in first batch of fetched assignees
      if (!assignee && assigneeId && displayText) {
        assignee = {
          id: assigneeId,
          name: displayText,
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

// ============================================================================
// Snapshot Helpers
// ============================================================================

/**
 * Creates snapshot entry for a configured field
 */
export function createSnapshotEntry(
  cf: ConfiguredField,
  value: unknown,
  type: SnapshotEntry['type'],
  options?: {
    set?: Set<string>;
    priorities?: PriorityOption[];
    locations?: LocationOption[];
    assignees?: AssigneeOption[];
    data?: unknown;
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
    return { ...base, value: value as string | null };
  }
  if (type === 'dropdown' || type === 'dropdownSet' || type === 'media') {
    const entry: SnapshotEntry = { ...base, set: options?.set || new Set<string>() };
    // If media snapshot and a media index was provided, attach it
    if (type === 'media' && options?.data && typeof options.data === 'object') {
      const dataObj = options.data as Record<string, { id?: string; objectName?: string }>;
      entry.mediaIndex = dataObj;
    }
    return entry;
  }
  return base;
}

// ============================================================================
// Field Finding Helpers
// ============================================================================

/**
 * Finds configured field by matching criteria
 */
export function findConfiguredField(
  fieldId: string,
  _fieldName: string,
  _displayName: string,
  configuredFields: ConfiguredField[]
): ConfiguredField | undefined {
  // Strict: match by configured field template ID only
  return configuredFields.find(f => f.id === fieldId);
}
