/**
 * Snapshot and diff computation utilities for ticket editing
 * Handles initial state snapshots and computing changes for partial updates
 */

import { TicketCreationFormState, ConfiguredField, DefaultFieldIds, PriorityOption, LocationOption, MediaFilePayload } from '@/types/tickets';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { UploadFileResponse } from '@/types/storage';
import {
  SnapshotEntry,
  createSnapshotEntry,
  resolveDataTypeId,
  normalizeDateToIso,
  convertDropdownValueToIds,
  extractFileIds,
  toIsoOrNull,
} from './ticket-edit-helpers';

// ============================================================================
// Snapshot Creation
// ============================================================================

/**
 * Creates initial snapshot from transformed form state
 * Used to track initial values for diff computation
 */
export function createInitialSnapshot(
  transformedState: Partial<TicketCreationFormState>,
  configuredFields: ConfiguredField[],
  priorities: PriorityOption[],
  locations: LocationOption[],
  ticketData: { plannedDate?: string; priorityId?: string | number } | null
): Record<string, SnapshotEntry> {
  const snap: Record<string, SnapshotEntry> = {};

  configuredFields.forEach(cf => {
    const defaultFieldId = cf.defaultFieldId;
    const ts = transformedState as Record<string, unknown>;

    // Use strict equality (===) for defaultFieldId checks
    if (defaultFieldId === DefaultFieldIds.Summary) {
      snap[cf.id] = createSnapshotEntry(cf, String(ts.isDescriptionValue ?? ticketData?.plannedDate ?? ''), 'value');
    } else if (defaultFieldId === DefaultFieldIds.PlannedDate) {
      const v = ts.isStartDate;
      const iso =
        v && typeof (v as { toDate?: () => Date }).toDate === 'function'
          ? (v as { toDate: () => Date }).toDate().toISOString()
          : v
            ? new Date(v as string | number | Date).toISOString()
            : ticketData?.plannedDate
              ? new Date(ticketData.plannedDate).toISOString()
              : null;
      snap[cf.id] = createSnapshotEntry(cf, iso, 'value');
    } else if (defaultFieldId === DefaultFieldIds.Priority) {
      const name = ts.priority as string;
      const match = priorities.find(p => p.name.toLowerCase() === (name || '').toLowerCase());
      const pId = match ? String(match.id) : ticketData?.priorityId ? String(ticketData.priorityId) : null;
      snap[cf.id] = createSnapshotEntry(cf, null, 'dropdown', { set: pId ? new Set([pId]) : new Set<string>() });
    } else if (defaultFieldId === DefaultFieldIds.Locations) {
      const names: string[] = (ts.selectedLocationRows as string[]) || [];
      const ids = names
        .map(n => locations.find(l => l.name === n)?.id)
        .filter(Boolean)
        .map(String);
      snap[cf.id] = createSnapshotEntry(cf, null, 'dropdownSet', { set: new Set(ids) });
    } else if (defaultFieldId === DefaultFieldIds.AssignedTo) {
      const ids: string[] = ((ts.assigneeCount as Array<{ id: string }>) || []).map(a => String(a.id));
      snap[cf.id] = createSnapshotEntry(cf, null, 'dropdownSet', { set: new Set(ids) });
    } else {
      // Generic snapshot for custom fields (fields without defaultFieldId)
      // Use DataTypeEnum constants for all custom field types
      const typeId = resolveDataTypeId(cf);
      const curr = (ts.dynamicFieldValues as Record<string, unknown>)?.[cf.id];

      // DATE: date only (no time)
      if (typeId === DataTypeEnum.Date) {
        snap[cf.id] = createSnapshotEntry(cf, normalizeDateToIso(curr, true), 'value');
      }
      // TIME: datetime (date with time)
      else if (typeId === DataTypeEnum.DateTime) {
        snap[cf.id] = createSnapshotEntry(cf, normalizeDateToIso(curr, false), 'value');
      }
      // DROPDOWN: multi-select dropdown
      else if (typeId === DataTypeEnum.Dropdown) {
        const candidates = cf?.dropdownGroup?.values || [];
        const initialOptions = cf?.initialOptions || cf?.InitialOptions || [];
        const ids = convertDropdownValueToIds(curr, candidates, initialOptions);
        snap[cf.id] = createSnapshotEntry(cf, null, 'dropdownSet', { set: new Set(ids) });
      }
      // DOCUMENT / MEDIA: file/media fields
      else if (typeId === DataTypeEnum.Document || typeId === DataTypeEnum.Image || typeId === DataTypeEnum.Media) {
        const existingIds = extractFileIds(Array.isArray(curr) ? curr : []);
        snap[cf.id] = createSnapshotEntry(cf, null, 'media', { set: new Set(existingIds) });
      }
      // All other types (TEXT, NUMBER, CHECKBOX, EMAIL, PHONE): store as value
      else {
        snap[cf.id] = createSnapshotEntry(cf, (curr ?? null) as string | null, 'value');
      }
    }
  });

  // Attachments snapshot from transformed state (existing files)
  const attachFieldForSnap = configuredFields.find(c => c.defaultFieldId === DefaultFieldIds.Attachment);
  if (attachFieldForSnap) {
    const existingIds = extractFileIds((transformedState.files || []) as unknown[]);
    snap[attachFieldForSnap.id] = createSnapshotEntry(attachFieldForSnap, null, 'media', { set: new Set(existingIds) });
  }

  return snap;
}

// ============================================================================
// Diff Computation Types
// ============================================================================

export interface FieldResponseDiff {
  fieldTemplateId: string;
  fieldName?: string;
  displayName?: string;
  defaultFieldId?: string;
  value?: string | null;
  dropdownSelections?: Array<{ value: string; isDeleted?: boolean }>;
  mediaFiles?: Array<
    { id?: string | null; fileName?: string; fileUrl?: string; mediaType?: string; fileSize?: number; isDeleted?: boolean } | MediaFilePayload
  >;
}

// ============================================================================
// Diff Computation
// ============================================================================

/**
 * Computes field response diffs for partial update
 * Only includes fields that have changed
 */
export function computeFieldResponseDiffs(
  formState: TicketCreationFormState,
  configuredFields: ConfiguredField[],
  snapshot: Record<string, SnapshotEntry>,
  priorities: PriorityOption[]
): FieldResponseDiff[] {
  const fieldResponses: FieldResponseDiff[] = [];

  // Helper to add value diff
  const addDiff = (cfIdOrCf: ConfiguredField | string, current: string | null) => {
    const fieldTemplateId = typeof cfIdOrCf === 'string' ? cfIdOrCf : cfIdOrCf.id;
    const s = snapshot[fieldTemplateId];
    if (!s || s.type === 'value') {
      const prev = (s?.value ?? null) as string | null;
      if ((prev || null) !== (current || null)) {
        fieldResponses.push({
          fieldTemplateId,
          fieldName: s?.fieldName,
          displayName: s?.displayName,
          defaultFieldId: s?.defaultFieldId,
          value: current,
        });
      }
    }
  };

  // Helper to add set diff (for dropdowns, assignees, locations)
  const addSetDiff = (cfIdOrCf: ConfiguredField | string, currentSet: Set<string>) => {
    const fieldTemplateId = typeof cfIdOrCf === 'string' ? cfIdOrCf : cfIdOrCf.id;
    const s = snapshot[fieldTemplateId];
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
  configuredFields.forEach(cf => {
    // Summary
    if (cf.defaultFieldId === DefaultFieldIds.Summary) {
      addDiff(cf, formState.isDescriptionValue || '');
    }
    // PlannedDate
    else if (cf.defaultFieldId === DefaultFieldIds.PlannedDate) {
      addDiff(cf, toIsoOrNull(formState.isStartDate));
    }
    // Priority
    else if (cf.defaultFieldId === DefaultFieldIds.Priority) {
      const currentName = formState.priority || '';
      const match = priorities.find(p => p.name.toLowerCase() === currentName.toLowerCase());
      const currentId = match ? String(match.id) : '';
      addSetDiff(cf, currentId ? new Set([currentId]) : new Set());
    }
    // Locations
    else if (cf.defaultFieldId === DefaultFieldIds.Locations) {
      const ids = (formState.selectedLocationRows || [])
        .map(n => formState.locationOptions?.find(lo => lo.name === n)?.id)
        .filter(Boolean)
        .map(String);
      addSetDiff(cf, new Set(ids));
    }
    // Assignees
    else if (cf.defaultFieldId === DefaultFieldIds.AssignedTo) {
      const ids = (formState.assigneeCount || []).map(a => String(a.id));
      addSetDiff(cf, new Set(ids));
    } else {
      // Generic custom fields - use DataTypeEnum constants for all types
      const typeId = resolveDataTypeId(cf);
      const curr = formState.dynamicFieldValues?.[cf.id];

      // DATE: date only (no time)
      if (typeId === DataTypeEnum.Date) {
        addDiff(cf, normalizeDateToIso(curr, true));
      }
      // TIME: datetime (date with time)
      else if (typeId === DataTypeEnum.DateTime) {
        addDiff(cf, normalizeDateToIso(curr, false));
      }
      // DROPDOWN: handle single-select vs multi-select dropdowns
      else if (typeId === DataTypeEnum.Dropdown) {
        const candidates = cf?.dropdownGroup?.values || [];
        const initialOptions = cf?.initialOptions || cf?.InitialOptions || [];
        const ids = convertDropdownValueToIds(curr, candidates, initialOptions);
        const currentSet = new Set(ids);

        // Check if this is a single-select dropdown (maxDropdownSelections === 1 or undefined)
        const maxSelections = cf?.maxDropdownSelections;
        const isSingleSelect = maxSelections === 1 || maxSelections === undefined || maxSelections === null;

        if (isSingleSelect) {
          // Single-select dropdown: send only the new value (replacement), not add/delete
          const s = snapshot[cf.id];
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
      } else if (typeId === DataTypeEnum.Document || typeId === DataTypeEnum.Image || typeId === DataTypeEnum.Media) {
        // Skip the system Attachment field here; it has a dedicated handler below
        if (cf.defaultFieldId === DefaultFieldIds.Attachment) {
          // handled in the dedicated attachments diff block
        } else {
          // Media/document fields - handle file additions and deletions
          const s = snapshot[cf.id];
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
                // If backend requires id, we provide it when available.
                // Fallback: also include fileUrl with the same token so server can resolve by path/objectName.
                mediaFiles: dels.map(id => ({ id, isDeleted: true })),
              });
            }

            // Get new files (files without id) from current state
            const newFiles = (Array.isArray(curr) ? curr : []).filter((f: unknown) => {
              const file = f as Record<string, unknown>;
              return !file?.id;
            });
            
            // Match new files with uploadedFiles by filename to get upload responses
            const uploadedFiles = formState.uploadedFiles || [];
            const currentFileNames = new Set(newFiles.map((f: unknown) => {
              const file = f as File & { name?: string };
              return file.name || '';
            }).filter(Boolean));
            
            const additions: MediaFilePayload[] = uploadedFiles
              .filter((uploadResponse: UploadFileResponse) => {
                // Only include files that:
                // 1. Have been uploaded (have objectPath)
                // 2. Are still present in current files (not removed by user)
                return uploadResponse?.objectPath && 
                       uploadResponse?.fileName && 
                       currentFileNames.has(uploadResponse.fileName);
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
        }
      } else {
        // Text/number/other value fields
        addDiff(cf, (curr ?? null) as string | null);
      }
    }
  });

  // Attachments diff - handle like dropdown fields (with proper deletion tracking)
  const attachField = configuredFields.find(c => c.defaultFieldId === DefaultFieldIds.Attachment);
  if (attachField) {
    const s = snapshot[attachField.id];
    const prev: Set<string> = (s?.set as Set<string>) || new Set();
    // Current existing file IDs (only files that have IDs - existing files from API)
    const currExistingIds = extractFileIds((formState.files || []) as unknown[]);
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
        mediaFiles: dels.map(id => ({ id, fileUrl: id, isDeleted: true })),
      });
    }
    // Additions: files without id (new uploads) - use uploadedFiles from state
    // Only include files that are still present in formState.files (not removed by user)
    const uploadedFiles = formState.uploadedFiles || [];
    const currentFileNames = new Set((formState.files || []).map((f: unknown) => {
      const file = f as File & { name?: string };
      return file.name || '';
    }).filter(Boolean));
    
    const additions: MediaFilePayload[] = uploadedFiles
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
          id: null as any,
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
  }

  return fieldResponses;
}

/**
 * Rebuilds file additions after upload completes
 */
export function rebuildFileAdditionsAfterUpload(attachField: ConfiguredField, uploadedFiles: UploadFileResponse[]): MediaFilePayload[] {
  return uploadedFiles
    .map((uploadResponse: UploadFileResponse) => {
      // Only include files that have been uploaded (have objectPath)
      if (!uploadResponse?.objectPath) {
        return null;
      }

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
}
