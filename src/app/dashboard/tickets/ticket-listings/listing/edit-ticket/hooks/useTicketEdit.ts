import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { File } from 'src/components/file-dropzone';
import { TicketCreationFormState, AssigneeOption, TicketType, ValidationResult, DefaultFieldIds } from '../../create-ticket/types/ticket-creation.types';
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

  // Create DTO instance
  const ticketDto = useMemo(() => new TicketEditDto(formState), [formState]);

  // Validation
  const validation = useMemo(() => ticketDto.validate(), [ticketDto]);

  // Helpers to normalize values for snapshot/diff
  const normalizeDateToIso = (d: any): string | null => {
    if (!d) return null;
    try {
      const jsDate: Date = d && typeof (d as any).toDate === 'function' ? (d as any).toDate() : new Date(d);
      const year = jsDate.getFullYear();
      const month = jsDate.getMonth();
      const day = jsDate.getDate();
      const utcMidnight = new Date(Date.UTC(year, month, day, 0, 0, 0));
      return utcMidnight.toISOString().slice(0, 19) + 'Z';
    } catch {
      return null;
    }
  };

  const resolveTypeId = (cf: any): number => {
    const name = (cf?.dataTypeName || '').toLowerCase();
    const map: Record<string, number> = {
      text: 1,
      textarea: 1,
      number: 7,
      decimal: 7,
      phonenumber: 8,
      wholenumber: 9,
      date: 2,
      datetime: 3,
      dropdown: 4,
      image: 5,
      document: 6,
    };
    return map[name] ?? 1;
  };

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

          // Build initial snapshot for diffing FROM TRANSFORMED STATE to avoid phantom diffs
          const configured = configuration.configuredFields || [];
          const snap: Record<string, any> = {};
          configured.forEach(cf => {
            if (cf.defaultFieldId?.includes(DefaultFieldIds.Summary)) {
              snap[cf.id] = { type: 'value', value: String((transformedState as any).isDescriptionValue ?? data?.summary ?? ''), fieldName: cf.fieldName, displayName: cf.displayName, defaultFieldId: cf.defaultFieldId, dataTypeName: cf.dataTypeName };
            } else if (cf.defaultFieldId?.includes(DefaultFieldIds.PlannedDate)) {
              const v = (transformedState as any).isStartDate;
              const iso = v ? (typeof (v as any).toDate === 'function' ? (v as any).toDate().toISOString() : new Date(v).toISOString()) : (data?.plannedDate ? new Date(data.plannedDate).toISOString() : null);
              snap[cf.id] = { type: 'value', value: iso, fieldName: cf.fieldName, displayName: cf.displayName, defaultFieldId: cf.defaultFieldId, dataTypeName: cf.dataTypeName };
            } else if (cf.defaultFieldId?.includes(DefaultFieldIds.Priority)) {
              const name = (transformedState as any).priority as string;
              const match = prioritiesList.find(p => p.name.toLowerCase() === (name || '').toLowerCase());
              const pId = match ? String(match.id) : (data?.priorityId ? String(data.priorityId) : null);
              snap[cf.id] = { type: 'dropdown', set: pId ? new Set([pId]) : new Set<string>(), fieldName: cf.fieldName, displayName: cf.displayName, defaultFieldId: cf.defaultFieldId, dataTypeName: cf.dataTypeName };
            } else if (cf.defaultFieldId?.includes(DefaultFieldIds.Locations)) {
              const names: string[] = (transformedState as any).selectedLocationRows || [];
              const ids = names
                .map(n => locationsList.find(l => l.name === n)?.id)
                .filter(Boolean)
                .map(String);
              snap[cf.id] = { type: 'dropdownSet', set: new Set(ids), fieldName: cf.fieldName, displayName: cf.displayName, defaultFieldId: cf.defaultFieldId, dataTypeName: cf.dataTypeName };
            } else if (cf.defaultFieldId?.includes(DefaultFieldIds.AssignedTo)) {
              const ids: string[] = ((transformedState as any).assigneeCount || []).map((a: any) => String(a.id));
              snap[cf.id] = { type: 'dropdownSet', set: new Set(ids), fieldName: cf.fieldName, displayName: cf.displayName, defaultFieldId: cf.defaultFieldId, dataTypeName: cf.dataTypeName };
            } else {
              // Generic snapshot for custom fields
              const typeId = resolveTypeId(cf);
              const curr = (transformedState as any).dynamicFieldValues?.[cf.id];
              if (typeId === 2 || typeId === 3) {
                const iso = normalizeDateToIso(curr);
                snap[cf.id] = { type: 'value', value: iso, fieldName: cf.fieldName, displayName: cf.displayName, defaultFieldId: cf.defaultFieldId, dataTypeName: cf.dataTypeName };
              } else if (typeId === 4) {
                const candidates = cf?.dropdownGroup?.values || [];
                const toIds = (val: any): string[] => {
                  const arr = Array.isArray(val) ? val : val != null ? [val] : [];
                  return arr
                    .map((v: any) => {
                      const str = String(v);
                      const match = candidates.find((c: any) => String(c.id) === str || String(c.value) === str || String(c.displayText).toLowerCase() === str.toLowerCase());
                      return match ? String(match.id ?? match.value) : str;
                    })
                    .filter(Boolean);
                };
                const ids = toIds(curr);
                // If multiselect, treat as set; if single, still store as set for easy diff
                snap[cf.id] = { type: 'dropdownSet', set: new Set(ids), fieldName: cf.fieldName, displayName: cf.displayName, defaultFieldId: cf.defaultFieldId, dataTypeName: cf.dataTypeName };
              } else if (typeId === 5 || typeId === 6) {
                const existingIds: string[] = (Array.isArray(curr) ? curr : [])
                  .map((f: any) => String(f?.id || ''))
                  .filter(Boolean);
                snap[cf.id] = { type: 'media', set: new Set(existingIds), fieldName: cf.fieldName, displayName: cf.displayName, defaultFieldId: cf.defaultFieldId, dataTypeName: cf.dataTypeName };
              } else {
                // Text/number-like
                snap[cf.id] = { type: 'value', value: curr ?? null, fieldName: cf.fieldName, displayName: cf.displayName, defaultFieldId: cf.defaultFieldId, dataTypeName: cf.dataTypeName };
              }
            }
          });
          // Attachments snapshot from transformed state (existing files)
          const attachFieldForSnap = configured.find((c: any) => c.defaultFieldId?.includes(DefaultFieldIds.Attachment));
          if (attachFieldForSnap) {
            const existingIds: string[] = ((transformedState as any).files || [])
              .map((f: any) => String(f.id || ''))
              .filter(Boolean);
            snap[attachFieldForSnap.id] = {
              type: 'media',
              set: new Set(existingIds),
              fieldName: attachFieldForSnap.fieldName,
              displayName: attachFieldForSnap.displayName,
              defaultFieldId: attachFieldForSnap.defaultFieldId,
              dataTypeName: attachFieldForSnap.dataTypeName,
            };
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
        const trimmed = (search || '').trim();
        if (trimmed.length > 0) {
          const pageSize = 100;
          let skip = 0;
          const all: AssigneeOption[] = [];
          const maxItems = 2000;
          while (all.length < maxItems) {
            const chunk = await TicketEditService.fetchAssignees(trimmed, skip, pageSize);
            all.push(...chunk);
            if (chunk.length < pageSize) break;
            skip += pageSize;
          }
          const unique = Array.from(new Map(all.map(a => [a.id, a])).values());
          updateFormState({
            assigneesOptions: unique,
            assigneesLoading: false,
          });
          return;
        }
        const assignees = await TicketEditService.fetchAssignees('', 0, 10);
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
        files: formState.files.filter(_file => {
          const a: any = _file as any;
          const b: any = file as any;
          // Prefer stable id for existing files
          if (a?.id || b?.id) {
            return String(a?.id || '') !== String(b?.id || '');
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
            fieldResponses.push({ fieldTemplateId, fieldName: s?.fieldName, displayName: s?.displayName, defaultFieldId: s?.defaultFieldId,   value: current });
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
      configured.forEach((cf: any) => {
        // Summary
        if (cf.defaultFieldId?.includes(DefaultFieldIds.Summary)) {
          addDiff(cf, formStateRef.current.isDescriptionValue || '');
        }
        // PlannedDate
        else if (cf.defaultFieldId?.includes(DefaultFieldIds.PlannedDate)) {
          addDiff(cf, toIsoOrNull(formStateRef.current.isStartDate));
        }
        // Priority
        else if (cf.defaultFieldId?.includes(DefaultFieldIds.Priority)) {
          const currentName = formStateRef.current.priority || '';
          const match = (formStateRef.current.priorityOptions || []).find(p => p.name.toLowerCase() === currentName.toLowerCase());
          const currentId = match ? String(match.id) : '';
          addSetDiff(cf, currentId ? new Set([currentId]) : new Set());
        }
        // Locations
        else if (cf.defaultFieldId?.includes(DefaultFieldIds.Locations)) {
          const ids = (formStateRef.current.selectedLocationRows || [])
            .map(n => (formStateRef.current.locationOptions || []).find(lo => lo.name === n)?.id)
            .filter(Boolean)
            .map(String);
          addSetDiff(cf, new Set(ids));
        }
        // Assignees
        else if (cf.defaultFieldId?.includes(DefaultFieldIds.AssignedTo)) {
          const ids = (formStateRef.current.assigneeCount || []).map(a => String(a.id));
          addSetDiff(cf, new Set(ids));
        } else {
          // Generic custom fields
          const typeId = resolveTypeId(cf);
          const curr = formStateRef.current.dynamicFieldValues?.[cf.id];
          if (typeId === 2 || typeId === 3) {
            addDiff(cf, normalizeDateToIso(curr));
          } else if (typeId === 4) {
            const candidates = cf?.dropdownGroup?.values || [];
            const toIds = (val: any): string[] => {
              const arr = Array.isArray(val) ? val : val != null ? [val] : [];
              return arr
                .map((v: any) => {
                  const str = String(v);
                  const match = candidates.find((c: any) => String(c.id) === str || String(c.value) === str || String(c.displayText).toLowerCase() === str.toLowerCase());
                  return match ? String(match.id ?? match.value) : str;
                })
                .filter(Boolean);
            };
            const ids = toIds(curr);
            addSetDiff(cf, new Set(ids));
          } else if (typeId === 5 || typeId === 6) {
            // File-like custom fields
            const s = snap[cf.id];
            if (s) {
              const prev: Set<string> = (s?.set as Set<string>) || new Set();
              const currExistingIds = (Array.isArray(curr) ? curr : [])
                .map((f: any) => String(f?.id || ''))
                .filter(Boolean);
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
                .map((f: any) => ({
                  fileName: f?.name,
                  fileUrl: f?.uploadedUrl || f?.existingUrl || f?.preview || '',
                  mediaType: f?.type || 'application/octet-stream',
                  fileSize: f?.size || 0,
                }))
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
            addDiff(cf, curr ?? null);
          }
        }
      });

      // Attachments diff
      const attachField = configured.find((c: any) => c.defaultFieldId?.includes(DefaultFieldIds.Attachment));
      if (attachField) {
        const s = snap[attachField.id];
        const prev: Set<string> = (s?.set as Set<string>) || new Set();
        // current existing file ids
        const currExistingIds = (formStateRef.current.files || [])
          .map((f: any) => f.id)
          .filter(Boolean)
          .map(String);
        const currSet = new Set(currExistingIds);
        const dels: string[] = [...prev].filter(v => !currSet.has(v));
        if (dels.length) {
          fieldResponses.push({
            fieldTemplateId: attachField.id,
            fieldName: attachField.fieldName,
            displayName: attachField.displayName,
            defaultFieldId: attachField.defaultFieldId,
            mediaFiles: dels.map(id => ({ id, isDeleted: true })),
          });
        }
        // Additions: files without id (new uploads) that have an URL/metadata
        const additions = (formStateRef.current.files || [])
          .filter((f: any) => !f.id)
          .map((f: any) => ({
            fileName: f.name,
            fileUrl: f.uploadedUrl || f.existingUrl || f.preview || '',
            mediaType: f.type || 'application/octet-stream',
            fileSize: f.size || 0,
          }))
          .filter(m => m.fileName && m.fileUrl);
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

      await TicketEditService.updateTicketPartial(ticketId, payload);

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
  }, [ticketId, ticketDto, updateFormState, enqueueSnackbar]);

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
    startUploadProgress,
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
    isReadyForSubmission: ticketDto.isReadyForSubmission(),
    ticketSummary: ticketDto.getTicketSummary(),
  };
};
