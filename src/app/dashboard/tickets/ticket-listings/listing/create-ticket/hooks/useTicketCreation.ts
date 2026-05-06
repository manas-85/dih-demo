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

  // For custom Document fields (without defaultFieldId), check if it's a Document type
  // and return files from dynamicFieldValues if available
  const dataTypeId = field.dataTypeId;
  const isDocument = dataTypeId === DataTypeEnum.Document || dataTypeId === DataTypeEnum.Image || dataTypeId === DataTypeEnum.Media;
  if (isDocument && !defaultFieldId) {
    const customFiles = formState.dynamicFieldValues?.[field.id];
    if (Array.isArray(customFiles)) {
      return customFiles;
    }
    return [];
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
  if (dataTypeId === DataTypeEnum.Document || dataTypeId === DataTypeEnum.Image || dataTypeId === DataTypeEnum.Media) {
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
  if (dataTypeId === DataTypeEnum.Text || dataTypeId === DataTypeEnum.Notes || dataTypeId === DataTypeEnum.BarCode) {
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
  return typeof value === 'object' && value !== null ? String(value) : value;
}

/**
 * Helper function to extract dropdown selections from field value
 * Uses DefaultFieldIds with strict equality (===) - no field name matching
 */
function extractDropdownSelections(field: ConfiguredField, rawValue: any, formState: TicketCreationFormState): string[] {
  const defaultFieldId = field.defaultFieldId;

  // Special mapping for assignees using DefaultFieldIds
  if (defaultFieldId === DefaultFieldIds.AssignedTo) {
    return Array.isArray(formState.assigneeCount) ? formState.assigneeCount.map((a: AssigneeOption) => a.id).filter(Boolean) : [];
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
    const match = candidates.find(
      v =>
        v.displayText?.toLowerCase() === selected?.toLowerCase() ||
        v.value?.toLowerCase() === selected?.toLowerCase() ||
        String(v.id).toLowerCase() === selected?.toLowerCase()
    );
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
    const dropdownItem = dropdownGroupValues.find(item => item.displayText === label || item.value === label || String(item.id) === label);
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
function buildFieldResponses(formState: TicketCreationFormState, touchedFields?: Set<string>): CreateTicketFieldResponse[] {
  const responses: CreateTicketFieldResponse[] = [];

  if (!formState.ticketTypeConfiguration?.configuredFields) {
    return responses;
  }

  // Track if Attachment field was found in configuredFields
  let attachmentFieldFound = false;

  formState.ticketTypeConfiguration.configuredFields.forEach((field: ConfiguredField) => {
    // Skip fields not touched by the user (create-mode optimization)
    if (touchedFields && !touchedFields.has(field.id)) {
      return;
    }

    // Track if this is the Attachment field
    if (field.defaultFieldId === DefaultFieldIds.Attachment) {
      attachmentFieldFound = true;
    }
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
    const isDocument = dataTypeId === DataTypeEnum.Document || dataTypeId === DataTypeEnum.Image || dataTypeId === DataTypeEnum.Media;
    const isAttachment = field.defaultFieldId === DefaultFieldIds.Attachment;

    if (isDropdown) {
      // Build dropdownSelections from selected values
      const selections: string[] = extractDropdownSelections(field, rawValue, formState);
      if (selections.length > 0) {
        fieldResponse.dropdownSelections = selections.map(v => ({ value: String(v) }));
      }
    } else if (isDocument || isAttachment) {
      // Handle both custom Document fields and system Attachment field
      // Note: Attachment field might not have dataTypeId === Document, so we check isAttachment separately
      // Get files from the correct location based on field type
      // IMPORTANT: Declare currentFiles outside the if/else so it's accessible later
      let currentFiles: File[] = [];
      let uploadedFilesToUse: UploadFileResponse[] = [];

      if (isAttachment) {
        // System Attachment field - use formState.files and formState.uploadedFiles
        currentFiles = formState.files || [];
        uploadedFilesToUse = Array.isArray(formState.uploadedFiles) ? formState.uploadedFiles : [];

        // Debug: Log Attachment field processing
        if (process.env.NODE_ENV === 'development') {
          console.log('📎 Processing Attachment field:', {
            fieldId: field.id,
            fieldName: field.fieldName,
            defaultFieldId: field.defaultFieldId,
            dataTypeId: field.dataTypeId,
            currentFilesCount: currentFiles.length,
            uploadedFilesCount: uploadedFilesToUse.length,
            fileNames: currentFiles.map(f => f.name),
          });
        }
      } else {
        // Custom Document field - get files from dynamicFieldValues
        const customFiles = rawValue;
        if (Array.isArray(customFiles)) {
          currentFiles = customFiles;
        }
        // For custom Document fields, we need to track uploaded files separately
        // For now, we'll use the same uploadedFiles array but filter by field-specific files
        // TODO: Consider storing uploadedFiles per field in a separate structure
        uploadedFilesToUse = Array.isArray(formState.uploadedFiles) ? formState.uploadedFiles : [];
      }

      const currentFileNames = new Set(currentFiles.map((f: File) => f.name));

      // Match uploaded files to current files by filename
      // This works even when multiple fields share the same uploadedFiles array
      // because we filter by the specific field's currentFileNames
      const mapped: MediaFilePayload[] = uploadedFilesToUse
        .filter((uploadResponse: UploadFileResponse) => {
          // Only include files that:
          // 1. Have been uploaded (have objectPath)
          // 2. Are still present in current files (not removed by user)
          // 3. Match by filename (case-sensitive match)
          return uploadResponse?.objectPath && uploadResponse?.fileName && currentFileNames.has(uploadResponse.fileName);
        })
        .map((uploadResponse: UploadFileResponse) => {
          return {
            id: null as any,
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

        // Debug logging for successful mapping
        if (process.env.NODE_ENV === 'development') {
          console.log(`✅ ${isAttachment ? 'Attachment' : 'Custom Document'} field mapped successfully:`, {
            fieldId: field.id,
            fieldName: field.fieldName,
            mappedCount: mapped.length,
            currentFilesCount: currentFiles.length,
          });
        }
      } else if (currentFiles.length > 0) {
        // If field has files but mapping failed, log for debugging
        if (process.env.NODE_ENV === 'development') {
          console.warn(`⚠️ ${isAttachment ? 'Attachment' : 'Custom Document'} field has files but mapping failed:`, {
            fieldId: field.id,
            fieldName: field.fieldName,
            currentFilesCount: currentFiles.length,
            uploadedFilesCount: uploadedFilesToUse.length,
            currentFileNames: Array.from(currentFileNames),
            uploadedFileNames: uploadedFilesToUse.map(u => u.fileName),
          });
        }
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
    // For Attachment field, ensure mediaFiles is set if files exist
    let hasMediaFiles = fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0;

    // For Attachment field, if files exist but weren't mapped (e.g., timing issue), try to map them again
    // This is a fallback to ensure Attachment field files are always included when they exist
    if (isAttachment && formState.files && formState.files.length > 0 && !hasMediaFiles) {
      const attachmentFiles = formState.files || [];
      const uploadedFiles = Array.isArray(formState.uploadedFiles) ? formState.uploadedFiles : [];
      const currentFileNames = new Set(attachmentFiles.map((f: File) => f.name));

      // Try to match files again - this handles cases where files were uploaded but not yet in uploadedFiles
      // when the field was first processed
      const mapped: MediaFilePayload[] = uploadedFiles
        .filter((uploadResponse: UploadFileResponse) => {
          return uploadResponse?.objectPath && uploadResponse?.fileName && currentFileNames.has(uploadResponse.fileName);
        })
        .map((uploadResponse: UploadFileResponse) => {
          return {
            id: null as any,
            fileName: uploadResponse.fileName || '',
            fileUrl: uploadResponse.objectPath,
            objectName: uploadResponse.objectName || '',
            mediaType: uploadResponse.contentType || 'application/octet-stream',
            fileSize: uploadResponse.fileSizeBytes || 0,
          };
        })
        .filter((m: MediaFilePayload | null): m is MediaFilePayload => m !== null);

      if (mapped.length > 0) {
        fieldResponse.mediaFiles = mapped;
        if (process.env.NODE_ENV === 'development') {
          console.log('✅ Attachment field mapped on retry:', { mappedCount: mapped.length });
        }
      } else {
        // If mapping still failed, log error but DON'T skip the field
        // Instead, we'll try one more time with a fresh check of uploadedFiles
        // This handles race conditions where files might be uploaded between field processing
        if (process.env.NODE_ENV === 'development') {
          console.error('❌ Attachment field mapping failed after retry - attempting final check', {
            attachmentFilesCount: attachmentFiles.length,
            uploadedFilesCount: uploadedFiles.length,
            attachmentFileNames: Array.from(currentFileNames),
            uploadedFileNames: uploadedFiles.map(u => u.fileName),
          });
        }
        // Don't return - let the field be processed normally below
        // The field will be included if it has mediaFiles, or skipped if it doesn't
      }
    }

    // Final check for Attachment field - ensure files are matched before including
    // This is critical when both Attachment and custom Document fields have files
    if (isAttachment && formState.files && formState.files.length > 0) {
      const currentHasMediaFiles = fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0;

      if (!currentHasMediaFiles) {
        // Final attempt: check uploadedFiles one more time with latest state
        // This handles cases where files were uploaded during field processing
        const attachmentFiles = formState.files || [];
        const uploadedFiles = Array.isArray(formState.uploadedFiles) ? formState.uploadedFiles : [];
        const attachmentFileNames = new Set(attachmentFiles.map((f: File) => f.name));

        const finalMapped: MediaFilePayload[] = uploadedFiles
          .filter((uploadResponse: UploadFileResponse) => {
            return uploadResponse?.objectPath && uploadResponse?.fileName && attachmentFileNames.has(uploadResponse.fileName);
          })
          .map((uploadResponse: UploadFileResponse) => {
            return {
              id: null as any,
              fileName: uploadResponse.fileName || '',
              fileUrl: uploadResponse.objectPath,
              objectName: uploadResponse.objectName || '',
              mediaType: uploadResponse.contentType || 'application/octet-stream',
              fileSize: uploadResponse.fileSizeBytes || 0,
            };
          })
          .filter((m: MediaFilePayload | null): m is MediaFilePayload => m !== null);

        if (finalMapped.length > 0) {
          fieldResponse.mediaFiles = finalMapped;
          if (process.env.NODE_ENV === 'development') {
            console.log('✅ Attachment field mapped in final check before inclusion:', {
              mappedCount: finalMapped.length,
              fieldId: field.id,
            });
          }
        } else {
          // If still no match, log detailed error
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ Attachment field FINAL mapping failed before inclusion:', {
              fieldId: field.id,
              fieldName: field.fieldName,
              attachmentFilesCount: attachmentFiles.length,
              uploadedFilesCount: uploadedFiles.length,
              attachmentFileNames: Array.from(attachmentFileNames),
              uploadedFileNames: uploadedFiles.map(u => u.fileName),
            });
          }
        }
      }
    }

    // Determine if this field should be included in the response
    // CRITICAL: Both Attachment and custom Document fields should be included independently
    // if they have mediaFiles, even if they share the same uploadedFiles array
    const hasValue = fieldResponse.value !== null;
    const hasDropdownSelections = fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0;
    // Update hasMediaFiles after all retry attempts
    hasMediaFiles = fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0;

    const shouldInclude =
      hasValue ||
      isPlannedDate || // Always include PlannedDate field
      hasDropdownSelections ||
      hasMediaFiles;

    if (shouldInclude) {
      // Debug logging for field inclusion
      if (process.env.NODE_ENV === 'development' && (isAttachment || isDocument)) {
        console.log(`📤 Including ${isAttachment ? 'Attachment' : 'Custom Document'} field in response:`, {
          fieldId: field.id,
          fieldName: field.fieldName,
          defaultFieldId: field.defaultFieldId,
          hasMediaFiles: hasMediaFiles,
          mediaFilesCount: fieldResponse.mediaFiles?.length || 0,
          shouldInclude: shouldInclude,
        });
      }
      responses.push(fieldResponse);
    } else {
      // Log why field was not included
      if (process.env.NODE_ENV === 'development') {
        if (isAttachment && formState.files && formState.files.length > 0) {
          console.error('❌ Attachment field has files but was not included in response!', {
            fieldId: field.id,
            fieldName: field.fieldName,
            filesCount: formState.files.length,
            uploadedFilesCount: formState.uploadedFiles?.length || 0,
            hasMediaFiles: hasMediaFiles,
            hasValue: hasValue,
            hasDropdownSelections: hasDropdownSelections,
            isPlannedDate: isPlannedDate,
            fieldResponse: fieldResponse,
          });
        } else if (isDocument) {
          // Get currentFiles from dynamicFieldValues for custom Document fields
          const customFiles = formState.dynamicFieldValues[field.id];
          if (Array.isArray(customFiles) && customFiles.length > 0) {
            console.error('❌ Custom Document field has files but was not included in response!', {
              fieldId: field.id,
              fieldName: field.fieldName,
              filesCount: customFiles.length,
              uploadedFilesCount: formState.uploadedFiles?.length || 0,
              hasMediaFiles: hasMediaFiles,
              hasValue: hasValue,
              hasDropdownSelections: hasDropdownSelections,
              fieldResponse: fieldResponse,
            });
          }
        }
      }
    }
  });

  // If Attachment field was not found in configuredFields but has files, add it manually
  if (!attachmentFieldFound && formState.files && formState.files.length > 0) {
    const uploadedFiles = Array.isArray(formState.uploadedFiles) ? formState.uploadedFiles : [];
    const currentFileNames = new Set(formState.files.map((f: File) => f.name));

    const mapped: MediaFilePayload[] = uploadedFiles
      .filter((uploadResponse: UploadFileResponse) => {
        return uploadResponse?.objectPath && uploadResponse?.fileName && currentFileNames.has(uploadResponse.fileName);
      })
      .map((uploadResponse: UploadFileResponse) => {
        return {
          id: null as any,
          fileName: uploadResponse.fileName || '',
          fileUrl: uploadResponse.objectPath,
          objectName: uploadResponse.objectName || '',
          mediaType: uploadResponse.contentType || 'application/octet-stream',
          fileSize: uploadResponse.fileSizeBytes || 0,
        };
      })
      .filter((m: MediaFilePayload | null): m is MediaFilePayload => m !== null);

    if (mapped.length > 0) {
      // Create Attachment field response manually
      const attachmentFieldResponse: CreateTicketFieldResponse = {
        fieldTemplateId: '', // Will be set by backend if needed
        fieldName: 'Attachment',
        defaultFieldId: DefaultFieldIds.Attachment,
        value: null,
        mediaFiles: mapped,
      };
      responses.push(attachmentFieldResponse);
    }
  }

  // Debug: Log summary of all fields with mediaFiles
  if (process.env.NODE_ENV === 'development') {
    const fieldsWithMedia = responses.filter(r => r.mediaFiles && r.mediaFiles.length > 0);
    if (fieldsWithMedia.length > 0) {
      console.log('📋 Summary of fields with mediaFiles in response:', {
        totalFieldsWithMedia: fieldsWithMedia.length,
        fields: fieldsWithMedia.map(f => ({
          fieldId: f.fieldTemplateId,
          fieldName: f.fieldName,
          defaultFieldId: f.defaultFieldId,
          mediaFilesCount: f.mediaFiles?.length || 0,
        })),
        totalResponses: responses.length,
      });
    }
  }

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
    // Fields that are required but also read-only should bypass the `isRequired` validation.
    // This is because read-only fields are expected to have their values pre-filled or managed
    // by the system, and the user cannot interact with them to provide a value.
    if (field.isRequired && !field.isReadOnly) {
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
function createApiPayload(formState: TicketCreationFormState, touchedFields?: Set<string>): CreateTicketDto {
  const fieldResponses = buildFieldResponses(formState, touchedFields);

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
  const enqueueSnackbar = showSnackbar || ((type: string, message: string) => {});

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

  // Ref to access latest formState in callbacks
  const formStateRef = useRef(formState);
  useEffect(() => {
    formStateRef.current = formState;
  }, [formState]);

  // Ref to track which files have already been processed for upload
  // This prevents re-uploading files when other fields change
  const processedFilesRef = useRef<Set<string>>(new Set());

  // Memoize only file-related fields from dynamicFieldValues to prevent unnecessary upload triggers
  // This ensures the upload effect only runs when file fields change, not when other fields change
  const fileFieldsSnapshot = useMemo(() => {
    if (!formState.ticketTypeConfiguration?.configuredFields) {
      return '';
    }

    // Extract only file fields and create a stable snapshot
    const fileFields: Array<{ fieldId: string; fileNames: string[] }> = [];
    formState.ticketTypeConfiguration.configuredFields.forEach(field => {
      const dataTypeId = field.dataTypeId;
      const isDocument = dataTypeId === DataTypeEnum.Document || dataTypeId === DataTypeEnum.Image || dataTypeId === DataTypeEnum.Media;
      const isAttachment = field.defaultFieldId === DefaultFieldIds.Attachment;

      // Only track custom Document fields (not Attachment, which uses formState.files)
      if (isDocument && !isAttachment) {
        const customFiles = formState.dynamicFieldValues[field.id];
        if (Array.isArray(customFiles) && customFiles.length > 0) {
          fileFields.push({
            fieldId: field.id,
            fileNames: customFiles.map(f => f.name).sort(),
          });
        }
      }
    });

    // Return a stable string representation
    return JSON.stringify(fileFields.sort((a, b) => a.fieldId.localeCompare(b.fieldId)));
  }, [
    formState.ticketTypeConfiguration?.configuredFields,
    formState.dynamicFieldValues,
  ]);

  // Memoize attachment files snapshot
  const attachmentFilesSnapshot = useMemo(() => {
    const files = formState.files || [];
    return files
      .map(f => f.name)
      .sort()
      .join(',');
  }, [formState.files]);

  // Tracks which field IDs the user has interacted with (dirty tracking for create payload optimization)
  const touchedFieldsRef = useRef<Set<string>>(new Set());

  const markFieldTouched = useCallback((fieldId: string) => {
    touchedFieldsRef.current.add(fieldId);
  }, []);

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
        ticketTypesLoading: false,
      });

      // Fetch priorities (ids + names). Keep names for UI, store options for DTO mapping
      updateFormState({ prioritiesLoading: true });
      const priorityOptions = await fetchPriorities();
      const priorityNames = priorityOptions.map(p => p.name);
      updateFormState({
        priorities: priorityNames,
        priorityOptions,
        priority: priorityNames.length > 0 ? priorityNames[0] : '',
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
   * Fetches assignees with search - follows same pattern as location search
   * Only searches when input length >= 2, restores initial when cleared
   */
  const fetchAssignees = useCallback(
    async (search: string) => {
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
          assigneesLoading: false,
        });
      } else {
        // Input length is 1 - clear options
        updateFormState({
          assigneesOptions: [],
          assigneesLoading: false,
        });
      }
    },
    [updateFormState]
  );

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
  const handleTicketTypeChange = useCallback(
    async (newValue: string | null) => {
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
        const assigneeField = configuredFields.find(cf => cf.defaultFieldId === DefaultFieldIds.AssignedTo);
        const locationField = configuredFields.find(cf => cf.defaultFieldId === DefaultFieldIds.Locations);

        // Extract initial assignees from initialOptions (API provides 10 initial values)
        const assigneeInitialOptions = assigneeField?.initialOptions || assigneeField?.InitialOptions || [];
        const initialAssignees: AssigneeOption[] = assigneeInitialOptions.map(opt => ({
          id: opt.value,
          name: opt.label || opt.value,
          email: undefined as any,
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
          workflowLoading: false,
        });
      }
    },
    [formState.ticketTypes, updateFormState, enqueueSnackbar]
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
              [fieldId]: [...currentFiles, ...validFiles],
            },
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
    (file: File, fieldId?: string): void => {
      const fileName = file.name || '';
      const filePath = file.path || '';

      if (fieldId) {
        // Custom Document field - remove from dynamicFieldValues
        const currentFiles = (formState.dynamicFieldValues[fieldId] || []) as File[];
        const updatedFiles = currentFiles.filter(_file => {
          // Match by path (most reliable for new files)
          if (_file.path && filePath) {
            return _file.path !== filePath;
          }
          // Fallback to name comparison
          return _file.name !== fileName;
        });

        // Clear from processedFilesRef
        processedFilesRef.current.delete(`${fieldId}:${fileName}`);

        updateFormState({
          dynamicFieldValues: {
            ...formState.dynamicFieldValues,
            [fieldId]: updatedFiles,
          },
        });
      } else {
        // System Attachment field - remove from formState.files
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

        // Clear from processedFilesRef
        processedFilesRef.current.delete(`attachment:${fileName}`);

        updateFormState({
          files: updatedFiles,
          uploadedFiles: updatedUploadedFiles,
        });
      }
    },
    [formState.files, formState.uploadedFiles, formState.dynamicFieldValues, updateFormState]
  );

  const handleFilesRemoveAll = useCallback(
    (fieldId?: string): void => {
      if (fieldId) {
        // Custom Document field - clear from dynamicFieldValues
        const currentFiles = (formState.dynamicFieldValues[fieldId] || []) as File[];
        // Clear all files for this field from processedFilesRef
        currentFiles.forEach(file => {
          processedFilesRef.current.delete(`${fieldId}:${file.name}`);
        });

        updateFormState({
          dynamicFieldValues: {
            ...formState.dynamicFieldValues,
            [fieldId]: [],
          },
        });
      } else {
        // System Attachment field - clear from formState.files
        // Clear all attachment files from processedFilesRef
        formState.files.forEach(file => {
          processedFilesRef.current.delete(`attachment:${file.name}`);
        });

        updateFormState({
          files: [],
          uploadedFiles: [], // Clear uploaded files as well
          isUploadDocumentComplete: false,
        });
      }
    },
    [formState.dynamicFieldValues, formState.files, updateFormState]
  );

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

        // Append new uploaded files to existing ones (don't replace)
        // Use formStateRef to get latest state to avoid stale closures
        const currentState = formStateRef.current;
        const existingUploadedFiles = Array.isArray(currentState.uploadedFiles) ? currentState.uploadedFiles : [];
        // Filter out duplicates by fileName to prevent re-adding already uploaded files
        const newUploadedFileNames = new Set(uploadedFilesData.map(u => u.fileName));
        const filteredExisting = existingUploadedFiles.filter((u: UploadFileResponse) => !newUploadedFileNames.has(u.fileName));
        const allUploadedFiles = [...filteredExisting, ...uploadedFilesData];

        updateFormState({
          uploadedFiles: allUploadedFiles,
          progress: 100,
          isUploadDocumentComplete: true,
        });
        console.log('✅ All files uploaded successfully:', uploadedFilesData);

        // Clear processed files ref for successfully uploaded files
        uploadedFilesData.forEach(uploaded => {
          processedFilesRef.current.delete(`attachment:${uploaded.fileName}`);
          // Also clear from custom fields
          currentState.ticketTypeConfiguration?.configuredFields?.forEach(field => {
            processedFilesRef.current.delete(`${field.id}:${uploaded.fileName}`);
          });
        });

        // Hide progress after short delay
        setTimeout(() => updateFormState({ showProgress: false }), 800);
        enqueueSnackbar('success', 'Files uploaded');
      } catch (error) {
        console.error('❌ Error uploading files:', error);
        enqueueSnackbar('error', 'Failed to upload files. Please try again.');
        updateFormState({ showProgress: false });
      }
    },
    [updateFormState, enqueueSnackbar, formStateRef]
  );

  // Effect to auto-upload files when they are added (matches page.tsx pattern)
  // IMPORTANT: Only triggers when file fields actually change, not when other fields change
  useEffect(() => {
    if (formState.showProgress) return; // Don't start new upload if one is in progress

    // Collect all files that need to be uploaded from all fields
    const allFilesToUpload: File[] = [];
    const currentProcessedFiles = new Set<string>();

    // Check system Attachment field
    const attachmentFiles = formState.files || [];
    const attachmentFilesToUpload = attachmentFiles.filter((file: any) => {
      const fileKey = `attachment:${file.name}`;
      currentProcessedFiles.add(fileKey);

      // Only upload if:
      // 1. Not already in uploadedFiles
      // 2. Not already processed in this session
      const uploadedFiles = formState.uploadedFiles || [];
      return !uploadedFiles.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name) && !processedFilesRef.current.has(fileKey);
    });
    allFilesToUpload.push(...attachmentFilesToUpload);

    // Check custom Document fields
    if (formState.ticketTypeConfiguration?.configuredFields) {
      formState.ticketTypeConfiguration.configuredFields.forEach(field => {
        const dataTypeId = field.dataTypeId;
        const isDocument = dataTypeId === DataTypeEnum.Document || dataTypeId === DataTypeEnum.Image || dataTypeId === DataTypeEnum.Media;
        const isAttachment = field.defaultFieldId === DefaultFieldIds.Attachment;

        // Only process custom Document fields (not the system Attachment field)
        if (isDocument && !isAttachment) {
          const customFiles = formState.dynamicFieldValues[field.id];
          if (!Array.isArray(customFiles)) return;
          const customFilesToUpload = customFiles.filter((file: any) => {
            const fileKey = `${field.id}:${file.name}`;
            currentProcessedFiles.add(fileKey);

            // Only upload if:
            // 1. Not already in uploadedFiles
            // 2. Not already processed in this session
            const uploadedFiles = formState.uploadedFiles || [];
            return !uploadedFiles.some((uploaded: UploadFileResponse) => uploaded.fileName === file.name) && !processedFilesRef.current.has(fileKey);
          });
          allFilesToUpload.push(...customFilesToUpload);
        }
      });
    }

    if (allFilesToUpload.length > 0) {
      // Mark files as being processed to prevent duplicate uploads
      allFilesToUpload.forEach(file => {
        // Find which field this file belongs to and mark it
        const isAttachmentFile = attachmentFiles.some(f => f.name === file.name);
        if (isAttachmentFile) {
          processedFilesRef.current.add(`attachment:${file.name}`);
        } else {
          // Find which custom field this belongs to
          formState.ticketTypeConfiguration?.configuredFields?.forEach(field => {
            const customFiles = formState.dynamicFieldValues[field.id];
            if (Array.isArray(customFiles) && customFiles.some(f => f.name === file.name)) {
              processedFilesRef.current.add(`${field.id}:${file.name}`);
            }
          });
        }
      });

      if (process.env.NODE_ENV === 'development') {
        console.log('📤 Triggering file upload for:', {
          fileCount: allFilesToUpload.length,
          fileNames: allFilesToUpload.map(f => f.name),
        });
      }

      handleFileUpload(allFilesToUpload);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attachmentFilesSnapshot, fileFieldsSnapshot, formState.uploadedFiles]);

  /**
   * Creates the ticket
   */
  const handleCreateTicket = useCallback(async () => {
    try {
      updateFormState({ buttonLoading: true });

      // Get latest formState from ref
      const currentFormState = formStateRef.current;

      // Validate form
      const validationResult = validateTicketFormState(currentFormState);
      if (!validationResult.isValid) {
        enqueueSnackbar('error', 'Please fix the form errors before submitting');
        updateFormState({ buttonLoading: false });
        return;
      }

      // Files are already auto-uploaded via useEffect when user selects them
      // No need to upload again here - just wait if upload is in progress
      if (currentFormState.showProgress) {
        // Wait for upload to complete (max 30 seconds)
        let waitCount = 0;
        while (formStateRef.current.showProgress && waitCount < 30) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          waitCount++;
        }
      }

      // Get latest formState again after waiting (in case it changed)
      const latestFormState = formStateRef.current;

      // Create API payload with latest state
      const payload = createApiPayload(latestFormState, touchedFieldsRef.current);

      // Create ticket
      const response = await createTicket(payload);

      enqueueSnackbar('success', 'Ticket created successfully');
      setSuccessDialogOpen(true);

      // Reset form
      resetForm();
    } catch (error: any) {
      // error is ApiErrorResponse { error: responseData, status, message }
      // BE response body is in error.error (e.g. { message: "You do not have permission..." })
      const responseMessage =
        error?.error?.message ||
        (typeof error?.error === 'string' ? error.error : null) ||
        error?.message;
      enqueueSnackbar('error', responseMessage || 'Failed to create ticket');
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
    touchedFieldsRef.current.clear();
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
    markFieldTouched,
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
