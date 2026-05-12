/**
 * Module: Dashboard/TicketTypes/WorkflowTransition
 *
 * Manages the configuration of status-to-status transition rules for a ticket type.
 * Each transition defines which source status can move to which destination status,
 * which roles are allowed to perform that transition, and whether mandatory form
 * fields are enforced. Rules are persisted via the access-control rules API and
 * reconciled with a three-phase save (update existing, create new, delete removed).
 */

import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Formik, Form } from 'formik';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Scrollbar } from '@/components/scrollbar';
import Grid from '@mui/material/Unstable_Grid2';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { faTableRows, faTrash, faArrowRight, faPenToSquare, faAsterisk, faDiagramProject } from '@fortawesome/pro-regular-svg-icons';
import SvgIcon from '@mui/material/SvgIcon';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import ListItemText from '@mui/material/ListItemText';
import OutlinedInput from '@mui/material/OutlinedInput';
import Chip from '@mui/material/Chip';
import FormHelperText from '@mui/material/FormHelperText';
import Tooltip from '@mui/material/Tooltip';
import { useRouter } from 'next/navigation';
import { paths } from '@/paths';
import { useUI } from '@/hooks/use-ui';
import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { RuleType, CreateTicketTypeRuleRequest, UpdateTicketTypeRuleRequest, TicketTypeRule } from '@/types/ticket-type-rules';
import { ticketStatusesApi } from '@/app/api/ticket-types/statuses';
import { rolesApi } from '@/app/api/roles';
import { TransitionFlowView } from './TransitionflowView';
import { TicketStatusesByTypeResponse } from '@/types/ticket-types';
import type { RoleDTO } from '@/types/role';
import CustomDrawer from '@/custom-components/custom-drawer/custom-drawer';

// ── Types ─────────────────────────────────────────────────

/** Local drawer form state for creating or editing a single transition. */
interface TransitionFormData {
  fromStatus: string;
  toStatuses: string[];
  transitionConfigByToStatus: Record<
    string,
    {
      allowedRoles: string[];
      requireMandatoryFormFields: boolean;
    }
  >;
}

interface WorkflowTransitionFormValues {
  transitions: Array<{
    fromStatusId: string;
    toStatusIds: string[];
  }>;
}

interface WorkflowTransitionProps {
  ticketTypeId: string;
}

/** Extracted fields from a serialized TicketTypeRule (scope/condition/metadata are JSON strings). */
interface ParsedTransitionRule {
  rule: TicketTypeRule;
  fromStatusId: string;
  toStatusId: string;
  allowedRoleIds: string[];
  requireMandatoryFormFields: boolean;
}

// ── Constants & Helpers ───────────────────────────────────

const FALLBACK_STATUS_COLOR = '#9E9E9E';
const ALL_ROLES_OPTION = '__ALL_ROLES__';

/** Backend returns inconsistent key casing across scope/condition JSON; this normalizes lookups. */
const readCaseInsensitive = (obj: unknown, key: string): string | undefined => {
  if (!obj || typeof obj !== 'object') return undefined;
  const entry = Object.entries(obj as Record<string, unknown>).find(([k]) => k.toLowerCase() === key.toLowerCase());
  const value = entry?.[1];
  return typeof value === 'string' ? value : undefined;
};

const loadingContainerSx = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  height: '200px',
  gap: 2,
} as const;

const cardHeaderSx = {
  padding: 3,
  '& .MuiCardHeader-action': {
    margin: 0,
    alignSelf: 'center',
  },
  '& .MuiCardHeader-content': {
    '& .MuiCardHeader-title': {
      marginBottom: '8px',
    },
  },
} as const;

const transitionCardBaseSx = {
  p: 2,
  '& .actions-container': {
    opacity: 0,
    transition: 'opacity 0.2s ease-in-out',
  },
  '&:hover': {
    '& .actions-container': {
      opacity: 1,
    },
  },
} as const;

/**
 * Normalizes the rules API response into a flat array of TicketTypeRule.
 * The backend may return a plain array, a `{ rules: [...] }` wrapper, or a
 * `{ data: [...] }` envelope — and each item may be bare or wrapped in `{ rule: ... }`.
 */
const normalizeRulesResponse = (response: unknown): TicketTypeRule[] => {
  if (Array.isArray(response)) {
    return response
      .map(item => {
        if (!item || typeof item !== 'object') return null;
        const maybeWrapped = (item as { rule?: TicketTypeRule }).rule;
        return maybeWrapped ?? (item as TicketTypeRule);
      })
      .filter(Boolean) as TicketTypeRule[];
  }

  if (response && typeof response === 'object') {
    const obj = response as Record<string, unknown>;
    const list = (Array.isArray(obj.rules) ? obj.rules : Array.isArray(obj.data) ? obj.data : []) as unknown[];
    return list
      .map(item => {
        if (!item || typeof item !== 'object') return null;
        const maybeWrapped = (item as { rule?: TicketTypeRule }).rule;
        return maybeWrapped ?? (item as TicketTypeRule);
      })
      .filter(Boolean) as TicketTypeRule[];
  }

  return [];
};

// ── Component ─────────────────────────────────────────────

/**
 * Renders the workflow-transition configuration UI for a given ticket type.
 * Users define which statuses can transition to which, assign role-based
 * permissions, and optionally require mandatory form fields per transition.
 * All edits are staged locally in Formik and flushed to the backend on Save.
 *
 * @param props.ticketTypeId - The ticket type whose transition rules are managed.
 */
export const WorkflowTransition = ({ ticketTypeId }: WorkflowTransitionProps) => {
  // ── State & Refs ──────────────────────────────────────
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [transitionForm, setTransitionForm] = useState<TransitionFormData>({
    fromStatus: '',
    toStatuses: [],
    transitionConfigByToStatus: {},
  });
  const [statusesData, setStatusesData] = useState<TicketStatusesByTypeResponse | null>(null);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [creatingTransition, setCreatingTransition] = useState<boolean>(false);
  const [editingFromStatusId, setEditingFromStatusId] = useState<string | null>(null);
  const [editingVisibleToStatusIds, setEditingVisibleToStatusIds] = useState<string[]>([]);
  const [hasRoleChanges, setHasRoleChanges] = useState<boolean>(false);
  // Keyed by "fromStatusId-toStatusId" — tracks role assignments per transition
  const [transitionRolesMap, setTransitionRolesMap] = useState<Record<string, string[]>>({});
  const [transitionMandatoryFieldsMap, setTransitionMandatoryFieldsMap] = useState<Record<string, boolean>>({});
  // Soft-deleted transitions — kept in memory until Save sends DELETE requests
  const [deletedTransitions, setDeletedTransitions] = useState<Map<string, { fromStatusId: string; toStatusId: string }>>(new Map());
  const [pageView, setPageView] = useState<'table' | 'flowchart'>('table');
  const [initialFormValues, setInitialFormValues] = useState<WorkflowTransitionFormValues>({
    transitions: [],
  });
  const pendingReconnectRollbackRef = useRef<null | (() => void)>(null);
  const { showSnackbar } = useUI();
  const router = useRouter();

  const getTransitionKey = (fromStatusId: string, toStatusId: string) => `${fromStatusId}-${toStatusId}`;

  /**
   * Deserializes a TicketTypeRule's JSON scope/condition/metadata into a typed
   * object. Falls back through multiple field names and locations because the
   * backend has evolved its schema over time (scope vs condition, camelCase
   * vs PascalCase, roleId in scope vs allowedRoleIds in metadata).
   */
  const parseTransitionRule = (rule: TicketTypeRule): ParsedTransitionRule | null => {
    try {
      const scope = rule.scope ? JSON.parse(rule.scope) : {};
      const condition = rule.condition ? JSON.parse(rule.condition) : {};

      // Fallback chain: scope → condition, with multiple key name variants
      const fromStatusId =
        readCaseInsensitive(scope, 'fromStatusId') || readCaseInsensitive(condition, 'fromStatusId') || readCaseInsensitive(condition, 'fromStatus');
      const toStatusId =
        readCaseInsensitive(scope, 'toStatusId') ||
        readCaseInsensitive(condition, 'toStatusId') ||
        readCaseInsensitive(condition, 'toStatus') ||
        rule.targetEntityId;
      const roleId = readCaseInsensitive(scope, 'roleId');
      const metadata = rule.metadata ? JSON.parse(rule.metadata) : {};
      const metadataAllowedRoleIds = Array.isArray(metadata?.allowedRoleIds) ? metadata.allowedRoleIds.filter((id: unknown) => typeof id === 'string') : [];
      const allowedRoleIds = metadataAllowedRoleIds.length > 0 ? metadataAllowedRoleIds : roleId ? [roleId] : [];
      const requireMandatoryFormFields = Boolean(metadata?.requireMandatoryFormFields);

      // Keep transitions even when no role is assigned yet.
      // Some existing records intentionally store an empty allowedRoleIds array.
      if (!fromStatusId || !toStatusId) return null;

      return {
        rule,
        fromStatusId,
        toStatusId,
        allowedRoleIds,
        requireMandatoryFormFields,
      };
    } catch {
      return null;
    }
  };

  // ── Derived Data ─────────────────────────────────────

  const allStatuses = useMemo(() => statusesData?.categories.flatMap(category => category.statuses || []) || [], [statusesData]);
  const rolesMap = useMemo(() => new Map(roles.map(r => [r.id, r])), [roles]);

  // ── Data Fetching ───────────────────────────────────

  const fetchWorkflowTransitions = async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      const response = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Transition.toString() }, signal);
      if (signal?.aborted) return;
      const normalizedRules = normalizeRulesResponse(response);
      const parsedRules = normalizedRules.map(rule => parseTransitionRule(rule)).filter(Boolean) as ParsedTransitionRule[];
      const transitionGroups = new Map<string, Set<string>>();
      const transitionRoleMap: Record<string, string[]> = {};
      const transitionMandatoryMap: Record<string, boolean> = {};

      parsedRules.forEach(({ fromStatusId, toStatusId, allowedRoleIds, requireMandatoryFormFields }) => {
        if (!transitionGroups.has(fromStatusId)) {
          transitionGroups.set(fromStatusId, new Set());
        }
        transitionGroups.get(fromStatusId)?.add(toStatusId);

        const transitionKey = getTransitionKey(fromStatusId, toStatusId);
        if (!transitionRoleMap[transitionKey]) {
          transitionRoleMap[transitionKey] = [];
        }
        transitionRoleMap[transitionKey] = Array.from(new Set([...transitionRoleMap[transitionKey], ...allowedRoleIds]));
        transitionMandatoryMap[transitionKey] = requireMandatoryFormFields;
      });

      // Transform API data to Formik form values
      const formValues: WorkflowTransitionFormValues = {
        transitions: Array.from(transitionGroups.entries()).map(([fromStatusId, toStatusIds]) => ({
          fromStatusId,
          toStatusIds: Array.from(toStatusIds),
        })),
      };
      setInitialFormValues(formValues);
      setTransitionRolesMap(transitionRoleMap);
      setTransitionMandatoryFieldsMap(transitionMandatoryMap);
    } catch (error) {
      if (signal?.aborted) return;
      console.error('Error fetching workflow transitions:', error);
      showSnackbar('error', 'Error fetching workflow transitions');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  };

  const fetchStatuses = async (signal?: AbortSignal) => {
    try {
      const data = await ticketStatusesApi.getTicketStatusesByType(ticketTypeId, signal);
      if (signal?.aborted) return;
      setStatusesData(data);
    } catch (error) {
      if (signal?.aborted) return;
      console.error('Error fetching statuses:', error);
      showSnackbar('error', 'Error fetching statuses');
    }
  };

  const fetchRoles = async (signal?: AbortSignal) => {
    try {
      const data = await rolesApi.getRoles(signal);
      if (signal?.aborted) return;
      setRoles(data);
    } catch (error) {
      if (signal?.aborted) return;
      console.error('Error fetching roles:', error);
      showSnackbar('error', 'Error fetching roles');
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const loadData = async () => {
      await Promise.all([fetchWorkflowTransitions(controller.signal), fetchStatuses(controller.signal), fetchRoles(controller.signal)]);
    };
    loadData();
    return () => controller.abort();
  }, [ticketTypeId]);

  // ── Event Handlers ───────────────────────────────────

  const handleOpenDrawer = () => {
    pendingReconnectRollbackRef.current = null;
    setDrawerOpen(true);
    setEditingFromStatusId(null);
    setEditingVisibleToStatusIds([]);
    // Reset form when opening for create mode
    setTransitionForm({
      fromStatus: '',
      toStatuses: [],
      transitionConfigByToStatus: {},
    });
  };

  const handleCloseDrawer = (options?: { skipReconnectRollback?: boolean }) => {
    if (!options?.skipReconnectRollback && pendingReconnectRollbackRef.current) {
      pendingReconnectRollbackRef.current();
    }
    pendingReconnectRollbackRef.current = null;
    setDrawerOpen(false);
    setEditingFromStatusId(null);
    setEditingVisibleToStatusIds([]);
  };

  const handleFormChange = <K extends keyof TransitionFormData>(field: K, value: TransitionFormData[K]) => {
    setTransitionForm(prev => {
      const newForm = {
        ...prev,
        [field]: value,
      };

      // If fromStatus changed, clear destination selection and per-destination config.
      if (field === 'fromStatus') {
        newForm.toStatuses = [];
        newForm.transitionConfigByToStatus = {};
      }

      // Keep config map synchronized with selected destination statuses.
      if (field === 'toStatuses') {
        const selectedToStatuses = value as string[];
        const nextConfigByToStatus: TransitionFormData['transitionConfigByToStatus'] = {};

        selectedToStatuses.forEach(toStatusId => {
          nextConfigByToStatus[toStatusId] = prev.transitionConfigByToStatus[toStatusId] || {
            allowedRoles: [],
            requireMandatoryFormFields: false,
          };
        });

        newForm.transitionConfigByToStatus = nextConfigByToStatus;
      }

      return newForm;
    });
  };

  const handleTransitionStatusConfigChange = (toStatusId: string, field: 'allowedRoles' | 'requireMandatoryFormFields', value: string[] | boolean) => {
    setHasRoleChanges(true);
    setTransitionForm(prev => ({
      ...prev,
      transitionConfigByToStatus: {
        ...prev.transitionConfigByToStatus,
        [toStatusId]: {
          ...(prev.transitionConfigByToStatus[toStatusId] || {
            allowedRoles: [],
            requireMandatoryFormFields: false,
          }),
          [field]: value,
        },
      },
    }));
  };

  /**
   * Reconciles local Formik state with the backend using a three-phase approach:
   * 1. PUT existing transitions that changed (roles, mandatory-fields flag)
   * 2. POST new transitions not yet on the server
   * 3. DELETE transitions the user removed or that are duplicates
   *
   * Re-fetches the latest rules first to avoid conflicts with concurrent edits.
   * Conflict/not-found errors during create/delete are treated as already-synced.
   */
  const handleSave = async (values: WorkflowTransitionFormValues) => {
    const getApiErrorMessage = (error: unknown): string => {
      const err = error as { response?: { data?: { message?: string } }; error?: { message?: string }; message?: string };
      return err?.response?.data?.message || err?.error?.message || err?.message || 'Failed to save transitions. Please try again.';
    };

    try {
      setSaving(true);

      // Re-fetch latest rules to diff against, preventing blind overwrites
      const latestRulesResponse = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Transition.toString() });
      const latestNormalizedRules = normalizeRulesResponse(latestRulesResponse);
      const latestParsedRules = latestNormalizedRules.map(rule => parseTransitionRule(rule)).filter(Boolean) as ParsedTransitionRule[];

      const desiredByTransition = new Map<string, Set<string>>();
      values.transitions.forEach(transition => {
        transition.toStatusIds.forEach(toStatusId => {
          const transitionKey = getTransitionKey(transition.fromStatusId, toStatusId);
          if (deletedTransitions.has(transitionKey)) return;
          desiredByTransition.set(transitionKey, new Set(transitionRolesMap[transitionKey] || []));
        });
      });

      // Index existing rules by transition key; track duplicates for cleanup
      const existingByTransition = new Map<
        string,
        {
          primaryRule: ParsedTransitionRule;
          duplicateRuleIds: string[];
        }
      >();
      latestParsedRules.forEach(parsed => {
        const transitionKey = getTransitionKey(parsed.fromStatusId, parsed.toStatusId);
        const existing = existingByTransition.get(transitionKey);
        if (!existing) {
          existingByTransition.set(transitionKey, { primaryRule: parsed, duplicateRuleIds: [] });
          return;
        }
        existing.duplicateRuleIds.push(parsed.rule.id);
      });

      const createRequests: CreateTicketTypeRuleRequest[] = [];
      const updateRequests: Array<{ ruleId: string; request: UpdateTicketTypeRuleRequest }> = [];
      const deleteRuleIds: string[] = [];

      // Existing transitions are updated via PUT; new transitions are created via POST.
      desiredByTransition.forEach((desiredRoleSet, transitionKey) => {
        let fromStatusId = '';
        let toStatusId = '';
        values.transitions.some(transition => {
          return transition.toStatusIds.some(toId => {
            const key = getTransitionKey(transition.fromStatusId, toId);
            if (key !== transitionKey) return false;
            fromStatusId = transition.fromStatusId;
            toStatusId = toId;
            return true;
          });
        });
        if (!fromStatusId || !toStatusId) return;
        const allowedRoleIds = Array.from(desiredRoleSet);
        const existingEntry = existingByTransition.get(transitionKey);

        if (existingEntry) {
          updateRequests.push({
            ruleId: existingEntry.primaryRule.rule.id,
            request: {
              ruleType: RuleType.Transition,
              scope: JSON.stringify({ fromStatusId, toStatusId }),
              // Keep a mirrored condition payload for backward-compatible readers.
              condition: JSON.stringify({ fromStatusId, toStatusId }),
              action: existingEntry.primaryRule.rule.action || 'allow',
              targetEntityType: existingEntry.primaryRule.rule.targetEntityType || 'transition',
              // Never reuse legacy targetEntityId because it may encode stale/reversed direction.
              targetEntityId: toStatusId,
              metadata: JSON.stringify({
                allowedRoleIds,
                requireMandatoryFormFields: transitionMandatoryFieldsMap[transitionKey] || false,
              }),
              priority: existingEntry.primaryRule.rule.priority || 1,
              isActive: true,
            },
          });
          deleteRuleIds.push(...existingEntry.duplicateRuleIds);
        } else {
          createRequests.push({
            ruleType: RuleType.Transition,
            scope: JSON.stringify({ fromStatusId, toStatusId }),
            // Keep a mirrored condition payload for backward-compatible readers.
            condition: JSON.stringify({ fromStatusId, toStatusId }),
            action: 'allow',
            targetEntityType: 'transition',
            targetEntityId: toStatusId,
            metadata: JSON.stringify({
              allowedRoleIds,
              requireMandatoryFormFields: transitionMandatoryFieldsMap[transitionKey] || false,
            }),
            priority: 1,
          });
        }
      });

      // Any transitions removed entirely should delete all existing rules for that transition.
      existingByTransition.forEach((existingEntry, transitionKey) => {
        if (desiredByTransition.has(transitionKey)) return;
        deleteRuleIds.push(existingEntry.primaryRule.rule.id);
        deleteRuleIds.push(...existingEntry.duplicateRuleIds);
      });

      if (createRequests.length === 0 && updateRequests.length === 0 && deleteRuleIds.length === 0) {
        showSnackbar('success', 'No changes to save.');
        setHasRoleChanges(false);
        return;
      }

      await Promise.all(
        updateRequests.map(async ({ ruleId, request }) => {
          await accessControlApi.updateRule(ticketTypeId, ruleId, request);
        })
      );

      await Promise.all(
        createRequests.map(async request => {
          try {
            await accessControlApi.createRule(ticketTypeId, request);
          } catch (error: unknown) {
            // Treat duplicate/conflict creates as already-synced state.
            const combinedMessage = getApiErrorMessage(error).toLowerCase();
            if (combinedMessage.includes('conflicting rule already exists') || combinedMessage.includes('conflict')) {
              return;
            }

            throw error;
          }
        })
      );

      await Promise.all(
        Array.from(new Set(deleteRuleIds)).map(async ruleId => {
          try {
            await accessControlApi.deleteRule(ticketTypeId, ruleId);
          } catch (error: unknown) {
            const combinedMessage = getApiErrorMessage(error);
            // If already deleted or missing, treat as synced.
            if (combinedMessage.includes('not found') || combinedMessage.includes('does not exist') || combinedMessage.includes('already deleted')) {
              return;
            }
            throw error;
          }
        })
      );

      showSnackbar('success', 'Configuration saved successfully.');
      setDeletedTransitions(new Map());
      setHasRoleChanges(false);
      await fetchWorkflowTransitions();
    } catch (error) {
      console.error('Error saving transitions:', error);
      const message = getApiErrorMessage(error);
      showSnackbar('error', message);
    } finally {
      setSaving(false);
    }
  };

  const handleConfigureFromStatus = (fromStatusId: string, values: WorkflowTransitionFormValues) => {
    const transitionGroup = values.transitions.find(t => t.fromStatusId === fromStatusId);
    const selectedToStatuses = transitionGroup?.toStatusIds || [];
    setEditingFromStatusId(fromStatusId);
    setEditingVisibleToStatusIds(selectedToStatuses);
    setDrawerOpen(true);
    setTransitionForm({
      fromStatus: fromStatusId,
      toStatuses: selectedToStatuses,
      transitionConfigByToStatus: selectedToStatuses.reduce<TransitionFormData['transitionConfigByToStatus']>((acc, toStatusId) => {
        const transitionKey = getTransitionKey(fromStatusId, toStatusId);
        acc[toStatusId] = {
          allowedRoles: transitionRolesMap[transitionKey] || [],
          requireMandatoryFormFields: transitionMandatoryFieldsMap[transitionKey] || false,
        };
        return acc;
      }, {}),
    });
  };

  const handleAddTransitions = (
    setFieldValue: (field: string, value: WorkflowTransitionFormValues['transitions']) => void,
    values: WorkflowTransitionFormValues
  ) => {
    if (!transitionForm.fromStatus || transitionForm.toStatuses.length === 0) {
      showSnackbar('error', 'Please select a from status and at least one to status.');
      return;
    }
    const invalidStatus = transitionForm.toStatuses.find(toStatusId => {
      const config = transitionForm.transitionConfigByToStatus[toStatusId];
      return !config || config.allowedRoles.length === 0;
    });
    if (invalidStatus) {
      const statusName = allStatuses.find(status => status.id === invalidStatus)?.statusName || 'destination status';
      showSnackbar('error', `Please select at least one role for "${statusName}".`);
      return;
    }

    try {
      setCreatingTransition(true);

      let updatedTransitions = [...values.transitions];
      const existingTransitionIndex = updatedTransitions.findIndex(t => t.fromStatusId === transitionForm.fromStatus);
      let toIdsForUndo = [...transitionForm.toStatuses];

      if (editingFromStatusId) {
        const existingToStatusIds = existingTransitionIndex >= 0 ? updatedTransitions[existingTransitionIndex].toStatusIds || [] : [];
        const removedToStatusIds = existingToStatusIds.filter(id => !transitionForm.toStatuses.includes(id));

        if (existingTransitionIndex >= 0) {
          updatedTransitions[existingTransitionIndex] = {
            fromStatusId: transitionForm.fromStatus,
            toStatusIds: transitionForm.toStatuses,
          };
        } else {
          updatedTransitions = [
            ...updatedTransitions,
            {
              fromStatusId: transitionForm.fromStatus,
              toStatusIds: transitionForm.toStatuses,
            },
          ];
        }

        setDeletedTransitions(prev => {
          const next = new Map(prev);
          removedToStatusIds.forEach(toStatusId => {
            const key = getTransitionKey(transitionForm.fromStatus, toStatusId);
            next.set(key, { fromStatusId: transitionForm.fromStatus, toStatusId });
          });
          return next;
        });
      } else if (existingTransitionIndex >= 0) {
        const existing = updatedTransitions[existingTransitionIndex];
        const mergedToStatusIds = Array.from(new Set([...(existing.toStatusIds || []), ...transitionForm.toStatuses]));

        updatedTransitions[existingTransitionIndex] = {
          fromStatusId: transitionForm.fromStatus,
          toStatusIds: mergedToStatusIds,
        };
        toIdsForUndo = mergedToStatusIds;
      } else {
        updatedTransitions = [
          ...updatedTransitions,
          {
            fromStatusId: transitionForm.fromStatus,
            toStatusIds: transitionForm.toStatuses,
          },
        ];
      }

      setFieldValue('transitions', updatedTransitions);

      const activeFromStatusId = transitionForm.fromStatus;
      const activeToStatusIds = [...transitionForm.toStatuses];
      setTransitionRolesMap(prev => {
        const next = { ...prev };
        if (editingFromStatusId) {
          Object.keys(next).forEach(key => {
            if (key.startsWith(`${transitionForm.fromStatus}-`)) {
              const toStatusId = key.replace(`${transitionForm.fromStatus}-`, '');
              if (!activeToStatusIds.includes(toStatusId)) {
                delete next[key];
              }
            }
          });
        }

        activeToStatusIds.forEach(toId => {
          next[getTransitionKey(activeFromStatusId, toId)] = [...(transitionForm.transitionConfigByToStatus[toId]?.allowedRoles || [])];
        });

        return next;
      });
      setTransitionMandatoryFieldsMap(prev => {
        const next = { ...prev };

        if (editingFromStatusId) {
          Object.keys(next).forEach(key => {
            if (key.startsWith(`${transitionForm.fromStatus}-`)) {
              const toStatusId = key.replace(`${transitionForm.fromStatus}-`, '');
              if (!activeToStatusIds.includes(toStatusId)) {
                delete next[key];
              }
            }
          });
        }

        activeToStatusIds.forEach(toId => {
          next[getTransitionKey(activeFromStatusId, toId)] = Boolean(transitionForm.transitionConfigByToStatus[toId]?.requireMandatoryFormFields);
        });

        return next;
      });

      if (editingFromStatusId) {
        setHasRoleChanges(true);
      }

      // If any of the (from -> to) pairs were previously marked for deletion,
      // undo those deletions since the user re-added them.
      setDeletedTransitions(prev => {
        const next = new Map(prev);
        toIdsForUndo.forEach(toId => {
          const key = `${transitionForm.fromStatus}-${toId}`;
          if (next.has(key)) {
            next.delete(key);
          }
        });
        return next;
      });

      if (editingFromStatusId) {
        showSnackbar('success', 'Transitions updated in form. Click Save to apply changes.');
      } else {
        showSnackbar('success', `Added ${transitionForm.toStatuses.length} transition(s) to form. Click Save to apply changes.`);
      }

      handleCloseDrawer({ skipReconnectRollback: true });
    } catch (error) {
      console.error('Error adding transitions:', error);
      showSnackbar('error', 'Failed to add transitions. Please try again.');
    } finally {
      setCreatingTransition(false);
    }
  };

  // ── Computed Helpers ─────────────────────────────────

  // Get available statuses that can be transitioned to from the selected fromStatus
  const getAvailableToStatuses = (formValues: WorkflowTransitionFormValues) => {
    if (!statusesData || !transitionForm.fromStatus) return [];

    // Get all statuses from the statuses data
    // Find existing transitions for the selected fromStatus from current persisted form data
    const savedTransition = initialFormValues.transitions.find(t => t.fromStatusId === transitionForm.fromStatus);
    const savedToStatuses = savedTransition?.toStatusIds || [];

    // Find transitions added to form but not yet saved
    const formTransition = formValues.transitions.find(t => t.fromStatusId === transitionForm.fromStatus);
    const unsavedToStatuses = formTransition?.toStatusIds || [];

    // Get transitions marked for deletion for this fromStatus
    const deletedToStatuses = new Set(
      Array.from(deletedTransitions.values())
        .filter(t => t.fromStatusId === transitionForm.fromStatus)
        .map(t => t.toStatusId)
    );

    // Combine saved and unsaved transitions, but exclude deleted ones
    const existingToStatusSet = new Set([...savedToStatuses, ...unsavedToStatuses].filter(statusId => !deletedToStatuses.has(statusId)));

    // Return statuses that don't already have transitions from the selected fromStatus.
    // In configure mode, keep already-selected destinations available.
    return allStatuses.filter(status => {
      if (status.id === transitionForm.fromStatus) return false;
      // Always keep currently selected destinations visible (including drag-reconnect flow).
      if (transitionForm.toStatuses.includes(status.id)) {
        return true;
      }
      if (editingFromStatusId && editingVisibleToStatusIds.includes(status.id)) {
        return true;
      }
      return !existingToStatusSet.has(status.id);
    });
  };

  const handleDeleteTransition = (fromStatusId: string, toStatusId: string) => {
    // Mark transition for deletion
    const transitionKey = getTransitionKey(fromStatusId, toStatusId);
    const transition = { fromStatusId, toStatusId };
    setDeletedTransitions(prev => new Map([...prev, [transitionKey, transition]]));
    setTransitionRolesMap(prev => {
      const next = { ...prev };
      delete next[transitionKey];
      return next;
    });
    setTransitionMandatoryFieldsMap(prev => {
      const next = { ...prev };
      delete next[transitionKey];
      return next;
    });
  };

  const handleUndoDelete = (fromStatusId: string, toStatusId: string) => {
    // Remove from deleted transitions
    const transitionKey = `${fromStatusId}-${toStatusId}`;
    setDeletedTransitions(prev => {
      const newMap = new Map(prev);
      newMap.delete(transitionKey);
      return newMap;
    });
  };

  const handlePageViewChange = (_event: MouseEvent<HTMLElement>, nextView: 'table' | 'flowchart' | null) => {
    if (nextView) {
      setPageView(nextView);
    }
  };

  // ── Render ───────────────────────────────────────────

  if (loading) {
    return (
      <Box sx={loadingContainerSx}>
        <CircularProgress size={40} />
        <Typography variant='h6' color='text.secondary'>
          Loading workflow transitions...
        </Typography>
      </Box>
    );
  }

  // enableReinitialize syncs Formik when initialFormValues changes after fetch/save
  return (
    <Formik initialValues={initialFormValues} enableReinitialize={true} onSubmit={handleSave}>
      {({ values, setFieldValue, isSubmitting, dirty }) => {
        const drawerAvailableToStatuses = getAvailableToStatuses(values);
        const flowTransitions = values.transitions.flatMap(transition =>
          transition.toStatusIds
            .filter(toStatusId => !deletedTransitions.has(getTransitionKey(transition.fromStatusId, toStatusId)))
            .map(toStatusId => ({
              fromStatusId: transition.fromStatusId,
              toStatusId,
            }))
        );
        const activeFlowStatusIds = new Set(flowTransitions.flatMap(transition => [transition.fromStatusId, transition.toStatusId]));
        const flowMetaByFromStatus = values.transitions.reduce<Record<string, { roleNames: string[]; hasMandatoryFields: boolean }>>((acc, transition) => {
          const transitionMeta = transition.toStatusIds
            .filter(toStatusId => !deletedTransitions.has(getTransitionKey(transition.fromStatusId, toStatusId)))
            .map(toStatusId => {
              const transitionKey = getTransitionKey(transition.fromStatusId, toStatusId);
              const roleNamesForTransition = (transitionRolesMap[transitionKey] || []).map(roleId => rolesMap.get(roleId)?.name || roleId).filter(Boolean);
              return {
                roleNamesForTransition,
                hasMandatoryFields: Boolean(transitionMandatoryFieldsMap[transitionKey]),
              };
            });

          const uniqueRoleNames = Array.from(new Set(transitionMeta.flatMap(meta => meta.roleNamesForTransition)));
          const hasMandatoryFields = transitionMeta.some(meta => meta.hasMandatoryFields);

          acc[transition.fromStatusId] = {
            roleNames: uniqueRoleNames,
            hasMandatoryFields,
          };
          return acc;
        }, {});
        const flowStatuses = allStatuses
          .filter(status => activeFlowStatusIds.has(status.id))
          .map(status => ({
            id: status.id,
            statusName: status.statusName,
            color: status.color,
            roleNames: flowMetaByFromStatus[status.id]?.roleNames || [],
            hasMandatoryFields: flowMetaByFromStatus[status.id]?.hasMandatoryFields || false,
          }));

        const moveTransitionEdge = (fromStatusId: string, oldToStatusId: string, newToStatusId: string) => {
          if (oldToStatusId === newToStatusId) return;
          const previousTransitions = values.transitions.map(transition => ({
            ...transition,
            toStatusIds: [...transition.toStatusIds],
          }));
          const previousRolesMap: Record<string, string[]> = Object.fromEntries(
            Object.entries(transitionRolesMap).map(([key, roleIds]) => [key, [...roleIds]])
          );
          const previousMandatoryFieldsMap = { ...transitionMandatoryFieldsMap };
          const previousDeletedTransitions = new Map(deletedTransitions);

          const nextTransitions = values.transitions
            .map(transition => {
              if (transition.fromStatusId !== fromStatusId) return transition;
              const withoutOld = transition.toStatusIds.filter(toStatusId => toStatusId !== oldToStatusId);
              const withNew = withoutOld.includes(newToStatusId) ? withoutOld : [...withoutOld, newToStatusId];
              return {
                ...transition,
                toStatusIds: withNew,
              };
            })
            .filter(transition => transition.toStatusIds.length > 0);

          setFieldValue('transitions', nextTransitions);

          const oldKey = getTransitionKey(fromStatusId, oldToStatusId);
          const newKey = getTransitionKey(fromStatusId, newToStatusId);
          const nextAllowedRoles = [...(transitionRolesMap[newKey] || transitionRolesMap[oldKey] || [])];
          const nextRequiresMandatory = Boolean(
            typeof transitionMandatoryFieldsMap[newKey] === 'boolean' ? transitionMandatoryFieldsMap[newKey] : transitionMandatoryFieldsMap[oldKey]
          );
          const nextTransitionRolesMap: Record<string, string[]> = {
            ...transitionRolesMap,
            [newKey]: [...nextAllowedRoles],
          };
          delete nextTransitionRolesMap[oldKey];

          const nextTransitionMandatoryFieldsMap: Record<string, boolean> = {
            ...transitionMandatoryFieldsMap,
            [newKey]: nextRequiresMandatory,
          };
          delete nextTransitionMandatoryFieldsMap[oldKey];

          const movedTransitionGroup = nextTransitions.find(transition => transition.fromStatusId === fromStatusId);
          const selectedToStatuses = movedTransitionGroup?.toStatusIds || [];

          setTransitionRolesMap(prev => {
            const next = { ...prev };
            if (!next[newKey]) {
              next[newKey] = [...(next[oldKey] || [])];
            }
            delete next[oldKey];
            return next;
          });

          setTransitionMandatoryFieldsMap(prev => {
            const next = { ...prev };
            if (typeof next[newKey] === 'undefined') {
              next[newKey] = Boolean(next[oldKey]);
            }
            delete next[oldKey];
            return next;
          });

          setDeletedTransitions(prev => {
            const next = new Map(prev);
            next.set(oldKey, { fromStatusId, toStatusId: oldToStatusId });
            next.delete(newKey);
            return next;
          });

          pendingReconnectRollbackRef.current = () => {
            setFieldValue('transitions', previousTransitions);
            setTransitionRolesMap(previousRolesMap);
            setTransitionMandatoryFieldsMap(previousMandatoryFieldsMap);
            setDeletedTransitions(previousDeletedTransitions);
          };

          // After drag-reconnect, immediately open transition config so user can review/update roles and conditions.
          setEditingFromStatusId(fromStatusId);
          setEditingVisibleToStatusIds(selectedToStatuses);
          setDrawerOpen(true);
          setTransitionForm({
            fromStatus: fromStatusId,
            toStatuses: selectedToStatuses,
            transitionConfigByToStatus: selectedToStatuses.reduce<TransitionFormData['transitionConfigByToStatus']>((acc, toStatusId) => {
              const key = getTransitionKey(fromStatusId, toStatusId);
              acc[toStatusId] = {
                allowedRoles: [...(nextTransitionRolesMap[key] || [])],
                requireMandatoryFormFields: Boolean(nextTransitionMandatoryFieldsMap[key]),
              };
              return acc;
            }, {}),
          });
        };

        const createTransitionEdge = (fromStatusId: string, toStatusId: string) => {
          if (!fromStatusId || !toStatusId || fromStatusId === toStatusId) return;

          const transitionKey = getTransitionKey(fromStatusId, toStatusId);
          const openDrawerForEdge = () => {
            // Open in "add" mode so existing destinations from this source are preserved.
            setEditingFromStatusId(null);
            setEditingVisibleToStatusIds([]);
            setDrawerOpen(true);
            setTransitionForm({
              fromStatus: fromStatusId,
              toStatuses: [toStatusId],
              transitionConfigByToStatus: {
                [toStatusId]: {
                  allowedRoles: transitionRolesMap[transitionKey] || [],
                  requireMandatoryFormFields: Boolean(transitionMandatoryFieldsMap[transitionKey]),
                },
              },
            });
          };

          const existingGroup = values.transitions.find(transition => transition.fromStatusId === fromStatusId);
          if (existingGroup?.toStatusIds.includes(toStatusId)) {
            // Transition already exists; no need to reopen drawer from drag action.
            return;
          }

          // Immediately prompt for per-transition configuration after drawing a new line.
          // Do not mutate transitions yet; apply only when user confirms Add.
          openDrawerForEdge();
        };

        const deleteTransitionEdge = (fromStatusId: string, toStatusId: string) => {
          const transitionKey = getTransitionKey(fromStatusId, toStatusId);
          const hasEdge = values.transitions.some(transition => transition.fromStatusId === fromStatusId && transition.toStatusIds.includes(toStatusId));
          if (!hasEdge) return;

          const nextTransitions = values.transitions
            .map(transition =>
              transition.fromStatusId === fromStatusId
                ? {
                    ...transition,
                    toStatusIds: transition.toStatusIds.filter(id => id !== toStatusId),
                  }
                : transition
            )
            .filter(transition => transition.toStatusIds.length > 0);

          setFieldValue('transitions', nextTransitions);

          setTransitionRolesMap(prev => {
            const next = { ...prev };
            delete next[transitionKey];
            return next;
          });

          setTransitionMandatoryFieldsMap(prev => {
            const next = { ...prev };
            delete next[transitionKey];
            return next;
          });

          setDeletedTransitions(prev => {
            const next = new Map(prev);
            next.set(transitionKey, { fromStatusId, toStatusId });
            return next;
          });

          showSnackbar('success', 'Transition removed from flow. Click Save to apply changes.');
        };

        return (
          <>
            <Form>
              <Scrollbar sx={{ height: 'calc(100vh - 240px)', mt: 0, overflowX: 'hidden' }} autoHide={true}>
                <Grid container spacing={2} rowSpacing={2}>
                  <Grid
                    xl={pageView === 'table' ? 8 : 12}
                    lg={pageView === 'table' ? 8 : 12}
                    md={12}
                    sx={{
                      margin: '0 auto',
                    }}
                  >
                    <Card>
                      <CardHeader
                        sx={cardHeaderSx}
                        action={
                          <ToggleButtonGroup
                            color='primary'
                            size='small'
                            value={pageView}
                            exclusive
                            onChange={handlePageViewChange}
                            aria-label='Transition page view'
                          >
                            <Tooltip title='Card view'>
                              <ToggleButton value='table' aria-label='Table view'>
                                <SvgIcon sx={{ fontSize: '16px', mr: 0.75 }}>
                                  <FontAwesomeIcon icon={faTableRows} />
                                </SvgIcon>
                              </ToggleButton>
                            </Tooltip>
                            <Tooltip title='Flowchart view'>
                              <ToggleButton value='flowchart' aria-label='Flowchart view'>
                                <SvgIcon sx={{ fontSize: '16px', mr: 0.75 }}>
                                  <FontAwesomeIcon icon={faDiagramProject} />
                                </SvgIcon>
                              </ToggleButton>
                            </Tooltip>
                          </ToggleButtonGroup>
                        }
                        title='Define Valid Status Transitions'
                        subheader='Configure allowed transitions between statuses, set role permissions, define conditions, and add automation actions.'
                        titleTypographyProps={{
                          color: 'text.primary',
                          fontWeight: '600',
                          fontSize: '1.25rem',
                          variant: 'h6',
                        }}
                        subheaderTypographyProps={{
                          color: 'text.secondary',
                          variant: 'h6',
                        }}
                      ></CardHeader>
                      <Divider />
                      <CardContent sx={{ p: 3, paddingBottom: '24px !important' }}>
                        {pageView === 'table' && values.transitions.length > 0 ? (
                          <Stack direction='row' justifyContent='flex-end' alignItems='center'>
                            <Button variant='contained' color='primary' onClick={handleOpenDrawer}>
                              Add Transition
                            </Button>
                          </Stack>
                        ) : pageView === 'table' ? (
                          <Stack direction='column' alignItems='center' justifyContent='center' spacing={2}>
                            <Stack
                              sx={{
                                alignItems: 'center',
                                mb: 2,
                              }}
                            >
                              <SvgIcon sx={{ fontSize: '4rem', color: 'grey.400' }}>
                                <FontAwesomeIcon icon={faTableRows} />
                              </SvgIcon>
                            </Stack>
                            <Stack direction='column' alignItems='center' spacing={1}>
                              <Typography
                                variant='h6'
                                sx={{
                                  fontWeight: 600,
                                  color: 'text.primary',
                                  textAlign: 'center',
                                }}
                              >
                                No Transitions Defined
                              </Typography>
                              <Typography
                                variant='body2'
                                sx={{
                                  color: 'text.secondary',
                                  textAlign: 'center',
                                }}
                              >
                                Start by adding your first workflow transition to connect statuses.
                              </Typography>
                            </Stack>
                            <Button
                              variant='contained'
                              color='primary'
                              onClick={handleOpenDrawer}
                              sx={{
                                mt: 2,
                              }}
                            >
                              Add Your First Transition
                            </Button>
                          </Stack>
                        ) : (
                          <TransitionFlowView
                            statuses={flowStatuses}
                            transitions={flowTransitions}
                            onMoveTransition={moveTransitionEdge}
                            onCreateTransition={createTransitionEdge}
                            onOpenAddTransitionDrawer={handleOpenDrawer}
                            onDeleteTransition={deleteTransitionEdge}
                          />
                        )}

                        {pageView === 'table' && values.transitions.length > 0 && (
                          <Stack sx={{ mt: 2 }}>
                            <Card>
                              <CardContent sx={{ p: 3 }}>
                                <Stack spacing={2}>
                                  {values.transitions.map((transition, index) => {
                                    // Get status info from statusesData
                                    const fromStatus = allStatuses.find(s => s.id === transition.fromStatusId);
                                    const toStatuses = transition.toStatusIds
                                      .map(toStatusId => allStatuses.find(s => s.id === toStatusId))
                                      .filter((status): status is NonNullable<typeof status> => Boolean(status));

                                    return (
                                      <Box key={transition.fromStatusId} sx={{ mt: index === 0 ? 0 : 4 }}>
                                        {/* Group Header */}
                                        <Box
                                          sx={{
                                            mb: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1,
                                            justifyContent: 'space-between',
                                          }}
                                        >
                                          <Stack direction='row' alignItems='center' spacing={1}>
                                            <Box
                                              sx={{
                                                width: 8,
                                                height: 8,
                                                borderRadius: '50%',
                                                backgroundColor: fromStatus?.color || FALLBACK_STATUS_COLOR,
                                              }}
                                            />
                                            <Typography
                                              variant='subtitle1'
                                              sx={{
                                                fontWeight: 600,
                                                fontSize: '1.15rem',
                                                marginLeft: '4px',
                                              }}
                                            >
                                              {fromStatus?.statusName}
                                            </Typography>
                                            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                                              ({toStatuses.length} transition
                                              {toStatuses.length !== 1 ? 's' : ''})
                                            </Typography>
                                          </Stack>
                                          <Tooltip title='Configure'>
                                            <IconButton
                                              size='small'
                                              onClick={() => handleConfigureFromStatus(transition.fromStatusId, values)}
                                              sx={{
                                                color: 'text.secondary',
                                                '&:hover': {
                                                  color: 'primary.main',
                                                },
                                              }}
                                            >
                                              <SvgIcon sx={{ fontSize: '16px' }}>
                                                <FontAwesomeIcon icon={faPenToSquare} />
                                              </SvgIcon>
                                            </IconButton>
                                          </Tooltip>
                                        </Box>

                                        {/* Individual Transitions */}
                                        <Stack spacing={1}>
                                          {toStatuses.map(toStatus => {
                                            const transitionKey = `${transition.fromStatusId}-${toStatus.id}`;
                                            const isDeleted = deletedTransitions.has(transitionKey);
                                            const assignedRoleIds = transitionRolesMap[transitionKey] || [];
                                            const assignedRoleNames = assignedRoleIds.map(roleId => rolesMap.get(roleId)?.name || roleId).filter(Boolean);
                                            const visibleRoleNames = assignedRoleNames.slice(0, 3);
                                            const hiddenRoleNames = assignedRoleNames.slice(3);
                                            const mandatoryFieldsChecked = Boolean(transitionMandatoryFieldsMap[transitionKey]);

                                            return (
                                              <Card
                                                key={`${transition.fromStatusId}-${toStatus.id}`}
                                                variant='outlined'
                                                sx={{
                                                  ...transitionCardBaseSx,
                                                  opacity: isDeleted ? 0.5 : 1,
                                                  backgroundColor: isDeleted ? 'grey.100' : 'transparent',
                                                  borderColor: isDeleted ? 'grey.300' : 'divider',
                                                }}
                                              >
                                                <Stack direction='row' alignItems='center' justifyContent='space-between'>
                                                  <Stack direction='row' alignItems='center' spacing={2} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                                                    <Box
                                                      sx={{
                                                        width: 8,
                                                        height: 8,
                                                        borderRadius: '50%',
                                                        backgroundColor: fromStatus?.color || FALLBACK_STATUS_COLOR,
                                                      }}
                                                    />
                                                    <Typography
                                                      variant='body2'
                                                      sx={{
                                                        fontWeight: 500,
                                                        fontSize: '1rem',
                                                        ml: 1,
                                                      }}
                                                    >
                                                      {fromStatus?.statusName}
                                                    </Typography>
                                                    <SvgIcon
                                                      sx={{
                                                        fontSize: '16px',
                                                        color: 'text.secondary',
                                                      }}
                                                    >
                                                      <FontAwesomeIcon icon={faArrowRight} />
                                                    </SvgIcon>
                                                    <Box
                                                      sx={{
                                                        width: 8,
                                                        height: 8,
                                                        borderRadius: '50%',
                                                        backgroundColor: toStatus?.color || FALLBACK_STATUS_COLOR,
                                                      }}
                                                    />
                                                    <Typography
                                                      variant='body2'
                                                      sx={{
                                                        fontWeight: 500,
                                                        fontSize: '1rem',
                                                        ml: 1,
                                                      }}
                                                    >
                                                      {toStatus?.statusName}
                                                    </Typography>
                                                  </Stack>
                                                  {(assignedRoleNames.length > 0 || mandatoryFieldsChecked) && (
                                                    <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end', px: 2 }}>
                                                      <Stack direction='row' alignItems='center' spacing={1}>
                                                        {visibleRoleNames.map(roleName => (
                                                          <Chip
                                                            key={`${transitionKey}-${roleName}`}
                                                            label={roleName}
                                                            color='primary'
                                                            size='small'
                                                            variant='outlined'
                                                          />
                                                        ))}
                                                        {hiddenRoleNames.length > 0 && (
                                                          <Tooltip title={hiddenRoleNames.join(', ')}>
                                                            <Chip label={`+${hiddenRoleNames.length}`} color='primary' size='small' />
                                                          </Tooltip>
                                                        )}
                                                        {mandatoryFieldsChecked && (
                                                          <Tooltip title='Mandatory fields Checked'>
                                                            <SvgIcon sx={{ fontSize: '12px', color: 'primary.main' }}>
                                                              <FontAwesomeIcon icon={faAsterisk} />
                                                            </SvgIcon>
                                                          </Tooltip>
                                                        )}
                                                      </Stack>
                                                    </Box>
                                                  )}

                                                  <Stack direction='row' alignItems='center' spacing={1}>
                                                    {isDeleted ? (
                                                      <Button
                                                        size='small'
                                                        variant='outlined'
                                                        color='primary'
                                                        onClick={() => handleUndoDelete(transition.fromStatusId, toStatus.id)}
                                                        sx={{ fontSize: '12px', minWidth: 'auto', px: 1 }}
                                                      >
                                                        Undo
                                                      </Button>
                                                    ) : (
                                                      <>
                                                        <IconButton
                                                          size='small'
                                                          className='actions-container'
                                                          aria-label='Delete transition'
                                                          onClick={() => handleDeleteTransition(transition.fromStatusId, toStatus.id)}
                                                          sx={{
                                                            color: 'text.secondary',
                                                            '&:hover': { color: 'error.main' },
                                                          }}
                                                        >
                                                          <SvgIcon sx={{ fontSize: '16px' }}>
                                                            <FontAwesomeIcon icon={faTrash} />
                                                          </SvgIcon>
                                                        </IconButton>
                                                      </>
                                                    )}
                                                  </Stack>
                                                </Stack>
                                              </Card>
                                            );
                                          })}
                                        </Stack>
                                      </Box>
                                    );
                                  })}
                                </Stack>
                              </CardContent>
                            </Card>
                          </Stack>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Scrollbar>
              {/* Show Save bar when there are transitions to persist, pending deletes, or unsaved role/form changes */}
              {(values.transitions.length > 0 || deletedTransitions.size > 0 || dirty || hasRoleChanges) && (
                <Grid container spacing={0} mt={2}>
                  <Grid
                    xl={12}
                    md={12}
                    sx={{
                      margin: '0 auto',
                    }}
                  >
                    <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
                      <Button
                        variant='text'
                        color='inherit'
                        onClick={() => {
                          router.push(paths.dashboard.ticketTypes.index);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant='contained'
                        color='primary'
                        type='submit'
                        disabled={(!dirty && deletedTransitions.size === 0 && !hasRoleChanges) || isSubmitting || saving}
                      >
                        {saving ? 'Saving...' : 'Save'}
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              )}
            </Form>

            <CustomDrawer
              isOpen={drawerOpen}
              onClose={handleCloseDrawer}
              title={editingFromStatusId ? 'Edit Transition' : 'Add Transition'}
              subTitle='Add Field'
              titleColor='text.primary'
              subTitleVariant='subtitle1'
              subTitleColor='text.secondary'
              hideBackDrop={true}
              commentStyle={true}
              selectableBackground={true}
              drawerWidth={'450px'}
              content={
                <Stack gap={2}>
                  <Scrollbar
                    sx={{
                      height: 'calc(100vh - 206px)',
                      overflowX: 'hidden',
                    }}
                    autoHide={true}
                  >
                    <Stack spacing={2} sx={{ mt: '8px', px: '2px' }}>
                      {/* From Status */}
                      <FormControl fullWidth>
                        <InputLabel>From Status</InputLabel>
                        <Select
                          value={transitionForm.fromStatus}
                          onChange={e => handleFormChange('fromStatus', e.target.value)}
                          label='From Status'
                          disabled={Boolean(editingFromStatusId)}
                        >
                          {allStatuses.map(status => (
                            <MenuItem key={status.id} value={status.id}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Box
                                  sx={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    backgroundColor: status.color || FALLBACK_STATUS_COLOR,
                                  }}
                                />
                                {status.statusName}
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                        <FormHelperText>Select the source status for this transition</FormHelperText>
                      </FormControl>

                      {/* Destination Statuses */}
                      <Stack spacing={1}>
                        <Typography variant='body2' color='text.secondary'>
                          {!transitionForm.fromStatus ? '' : 'Enable transitions to the following statuses'}
                        </Typography>
                        <Stack spacing={1}>
                          {(transitionForm.fromStatus ? drawerAvailableToStatuses : []).map(status => {
                            const isChecked = transitionForm.toStatuses.includes(status.id);
                            const config = transitionForm.transitionConfigByToStatus[status.id] || {
                              allowedRoles: [],
                              requireMandatoryFormFields: false,
                            };
                            return (
                              <Card
                                key={`status-toggle-${status.id}`}
                                variant='outlined'
                                sx={{
                                  borderColor: isChecked ? 'primary.main' : 'divider',
                                }}
                              >
                                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                  <Stack spacing={1.5}>
                                    <Stack direction='row' alignItems='center' spacing={1}>
                                      <Checkbox
                                        checked={isChecked}
                                        onChange={(_, checked) => {
                                          const nextToStatuses = checked
                                            ? Array.from(new Set([...transitionForm.toStatuses, status.id]))
                                            : transitionForm.toStatuses.filter(toStatusId => toStatusId !== status.id);
                                          handleFormChange('toStatuses', nextToStatuses);
                                        }}
                                        size='small'
                                        sx={{ p: 0.5 }}
                                      />
                                      <Box
                                        sx={{
                                          width: 8,
                                          height: 8,
                                          borderRadius: '50%',
                                          backgroundColor: status.color || FALLBACK_STATUS_COLOR,
                                        }}
                                      />
                                      <Typography variant='subtitle1' fontWeight={600}>
                                        {status.statusName}
                                      </Typography>
                                    </Stack>

                                    <Collapse in={isChecked} timeout='auto' unmountOnExit>
                                      <Stack spacing={1}>
                                        <FormControl fullWidth>
                                          <InputLabel>Role Access</InputLabel>
                                          <Select
                                            multiple
                                            value={config.allowedRoles}
                                            onChange={e => {
                                              const value = e.target.value;
                                              const selectedValues = Array.isArray(value) ? value : value.split(',');
                                              const includesAllRolesOption = selectedValues.includes(ALL_ROLES_OPTION);
                                              const allRoleIds = roles.map(role => role.id);
                                              const allRolesSelected =
                                                allRoleIds.length > 0 && allRoleIds.every(roleId => config.allowedRoles.includes(roleId));

                                              const nextAllowedRoles = includesAllRolesOption
                                                ? allRolesSelected
                                                  ? []
                                                  : allRoleIds
                                                : selectedValues.filter(selectedRoleId => selectedRoleId !== ALL_ROLES_OPTION);

                                              handleTransitionStatusConfigChange(status.id, 'allowedRoles', nextAllowedRoles);
                                            }}
                                            input={<OutlinedInput label='Role Access' />}
                                            renderValue={selected => (
                                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                {(selected as string[]).length === roles.length && roles.length > 0 ? (
                                                  <Chip
                                                    key={`${status.id}-all-roles`}
                                                    label='All roles'
                                                    size='small'
                                                    onDelete={() => handleTransitionStatusConfigChange(status.id, 'allowedRoles', [])}
                                                    onMouseDown={event => {
                                                      event.stopPropagation();
                                                    }}
                                                  />
                                                ) : (
                                                  (selected as string[]).map(roleId => (
                                                    <Chip
                                                      key={`${status.id}-${roleId}`}
                                                      label={rolesMap.get(roleId)?.name || roleId}
                                                      size='small'
                                                      onDelete={() =>
                                                        handleTransitionStatusConfigChange(
                                                          status.id,
                                                          'allowedRoles',
                                                          config.allowedRoles.filter(allowedRoleId => allowedRoleId !== roleId)
                                                        )
                                                      }
                                                      onMouseDown={event => {
                                                        event.stopPropagation();
                                                      }}
                                                    />
                                                  ))
                                                )}
                                              </Box>
                                            )}
                                          >
                                            <MenuItem key={`${status.id}-all-roles`} value={ALL_ROLES_OPTION}>
                                              <Checkbox size='small' checked={roles.length > 0 && config.allowedRoles.length === roles.length} sx={{ mr: 1 }} />
                                              <ListItemText
                                                primary='All roles'
                                                primaryTypographyProps={{
                                                  fontWeight: 700,
                                                }}
                                              />
                                            </MenuItem>
                                            <Divider />
                                            {roles.map(role => (
                                              <MenuItem key={`${status.id}-${role.id}`} value={role.id}>
                                                <Checkbox size='small' checked={config.allowedRoles.includes(role.id)} sx={{ mr: 1 }} />
                                                <ListItemText primary={role.name} />
                                              </MenuItem>
                                            ))}
                                          </Select>
                                          <FormHelperText>
                                            {config.allowedRoles.length > 0
                                              ? config.allowedRoles.length === roles.length && roles.length > 0
                                                ? 'All roles selected'
                                                : `${config.allowedRoles.length} role${config.allowedRoles.length !== 1 ? 's' : ''} selected`
                                              : 'Select roles for this status'}
                                          </FormHelperText>
                                        </FormControl>

                                        <Stack direction='row' alignItems='center'>
                                          <Checkbox
                                            checked={Boolean(config.requireMandatoryFormFields)}
                                            onChange={e => handleTransitionStatusConfigChange(status.id, 'requireMandatoryFormFields', e.target.checked)}
                                            size='small'
                                            sx={{ p: 0.5, mr: 1 }}
                                          />
                                          <Typography variant='body2'>Require Mandatory Fields</Typography>
                                        </Stack>
                                      </Stack>
                                    </Collapse>
                                  </Stack>
                                </CardContent>
                              </Card>
                            );
                          })}
                        </Stack>
                      </Stack>
                    </Stack>
                  </Scrollbar>
                  <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
                    <Button onClick={() => handleCloseDrawer()} variant='outlined'>
                      Cancel
                    </Button>
                    <Button
                      variant='contained'
                      onClick={() => handleAddTransitions(setFieldValue, values)}
                      disabled={!transitionForm.fromStatus || transitionForm.toStatuses.length === 0 || creatingTransition}
                    >
                      {creatingTransition ? (editingFromStatusId ? 'Updating...' : 'Adding...') : editingFromStatusId ? 'Update' : 'Add'}
                    </Button>
                  </Stack>
                </Stack>
              }
            />
          </>
        );
      }}
    </Formik>
  );
};
