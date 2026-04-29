import React, { useEffect, useRef, useState } from 'react';
import { Formik, Form, Field } from 'formik';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Scrollbar } from 'src/components/scrollbar';
import Grid from '@mui/material/Unstable_Grid2';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import {
  faChevronDown,
  faChevronUp,
  faTableRows,
  faDiagramProject,
  faProjectDiagram,
  faGrid3,
  faPlus,
  faArrowsRotate,
  faX,
  faCheck,
  faTrash,
  faArrowRight,
  faTh,
  faPenToSquare,
} from '@fortawesome/pro-regular-svg-icons';
import {
  SvgIcon,
  CardContent,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
  Box,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  ListItemText,
  OutlinedInput,
  Chip,
  FormHelperText,
  List,
  ListItem,
  ListItemIcon,
  ListItemButton,
  Tooltip,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { paths } from 'src/paths';
import { useUI } from '@/hooks/use-ui';
import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { RuleType, CreateTicketTypeRuleRequest, UpdateTicketTypeRuleRequest, TicketTypeRule } from '@/types/ticket-type-rules';
import { ticketStatusesApi } from '@/app/api/ticket-types/statuses';
import { rolesApi } from '@/app/api/roles';
import { TicketStatusesByTypeResponse } from '@/types/ticket-types';
import type { RoleDTO } from '@/types/role';
import CustomDrawer from '@/custom-components/custom-drawer/custom-drawer';

interface Status {
  id: string;
  name: string;
  color?: string;
}

interface TransitionFormData {
  fromStatus: string;
  toStatuses: string[];
  allowedRoles: string[];
  requireMandatoryFormFields: boolean;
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

interface EditingTransition {
  fromStatusId: string;
  toStatusId: string;
}

interface ParsedTransitionRule {
  rule: TicketTypeRule;
  fromStatusId: string;
  toStatusId: string;
  allowedRoleIds: string[];
  requireMandatoryFormFields: boolean;
}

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

export const WorkflowTransition = ({ ticketTypeId }: WorkflowTransitionProps) => {
  const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toStatusesFieldRef = useRef<HTMLDivElement | null>(null);
  const rolesFieldRef = useRef<HTMLDivElement | null>(null);
  const [transitionForm, setTransitionForm] = useState<TransitionFormData>({
    fromStatus: '',
    toStatuses: [],
    allowedRoles: [],
    requireMandatoryFormFields: false,
  });
  const [workflowTransitionRules, setWorkflowTransitionRules] = useState<ParsedTransitionRule[]>([]);
  const [statusesData, setStatusesData] = useState<TicketStatusesByTypeResponse | null>(null);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [creatingTransition, setCreatingTransition] = useState<boolean>(false);
  const [editingTransition, setEditingTransition] = useState<EditingTransition | null>(null);
  const [hasRoleChanges, setHasRoleChanges] = useState<boolean>(false);
  const [transitionRolesMap, setTransitionRolesMap] = useState<Record<string, string[]>>({});
  const [transitionMandatoryFieldsMap, setTransitionMandatoryFieldsMap] = useState<Record<string, boolean>>({});
  const [deletedTransitions, setDeletedTransitions] = useState<Map<string, { fromStatusId: string; toStatusId: string }>>(new Map());
  const [initialFormValues, setInitialFormValues] = useState<WorkflowTransitionFormValues>({
    transitions: [],
  });
  const { showSnackbar } = useUI();
  const router = useRouter();
  const [pageViews, setpageViews] = React.useState('table');

  const getTransitionKey = (fromStatusId: string, toStatusId: string) => `${fromStatusId}-${toStatusId}`;

  const parseTransitionRule = (rule: TicketTypeRule): ParsedTransitionRule | null => {
    try {
      const scope = rule.scope ? JSON.parse(rule.scope) : {};
      const condition = rule.condition ? JSON.parse(rule.condition) : {};
      const readCaseInsensitive = (obj: any, key: string) => {
        if (!obj || typeof obj !== 'object') return undefined;
        const entry = Object.entries(obj).find(([k]) => k.toLowerCase() === key.toLowerCase());
        const value = entry?.[1];
        return typeof value === 'string' ? value : undefined;
      };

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

      if (allowedRoleIds.length === 0 || !fromStatusId || !toStatusId) return null;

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

  const fetchWorkflowTransitions = async () => {
    try {
      setLoading(true);
      const response = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Transition.toString() });
      const normalizedRules = normalizeRulesResponse(response);
      const parsedRules = normalizedRules.map(rule => parseTransitionRule(rule)).filter(Boolean) as ParsedTransitionRule[];
      setWorkflowTransitionRules(parsedRules);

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
      console.error('Error fetching workflow transitions:', error);
      showSnackbar('error', 'Error fetching workflow transitions');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatuses = async () => {
    try {
      const data = await ticketStatusesApi.getTicketStatusesByType(ticketTypeId);
      setStatusesData(data);
    } catch (error) {
      console.error('Error fetching statuses:', error);
      showSnackbar('error', 'Error fetching statuses');
    }
  };

  const fetchRoles = async () => {
    try {
      const data = await rolesApi.getRoles();
      setRoles(data);
    } catch (error) {
      console.error('Error fetching roles:', error);
      showSnackbar('error', 'Error fetching roles');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchWorkflowTransitions(), fetchStatuses(), fetchRoles()]);
    };
    loadData();
  }, [ticketTypeId]);

  const handleChange = (event: React.MouseEvent<HTMLElement>, newAlignment: string) => {
    setpageViews(newAlignment);
  };

  const handleOpenDrawer = () => {
    setDrawerOpen(true);
    setEditingTransition(null);
    // Reset form when opening for create mode
    setTransitionForm({
      fromStatus: '',
      toStatuses: [],
      allowedRoles: [],
      requireMandatoryFormFields: false,
    });
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setEditingTransition(null);
  };

  const handleFormChange = (field: keyof TransitionFormData, value: any) => {
    if (field === 'allowedRoles' || field === 'requireMandatoryFormFields') {
      setHasRoleChanges(true);
    }

    setTransitionForm(prev => {
      const newForm = {
        ...prev,
        [field]: value,
      };

      // If fromStatus changed, clear toStatuses and check if all transitions are added
      if (field === 'fromStatus') {
        newForm.toStatuses = [];
      }

      return newForm;
    });
  };

  const handleSave = async (values: WorkflowTransitionFormValues) => {
    const getApiErrorMessage = (error: any): string =>
      error?.response?.data?.message || error?.error?.message || error?.message || 'Failed to save transitions. Please try again.';

    try {
      setSaving(true);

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
              condition: null,
              action: existingEntry.primaryRule.rule.action || 'allow',
              targetEntityType: existingEntry.primaryRule.rule.targetEntityType || 'transition',
              targetEntityId: existingEntry.primaryRule.rule.targetEntityId || toStatusId,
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
            condition: null,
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
          } catch (error: any) {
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
          } catch (error: any) {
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

  const handleCloseContextMenu = () => {
    // This function is called when closing context menus
  };

  const handleEditTransition = (fromStatusId: string, toStatusId: string) => {
    const transitionKey = getTransitionKey(fromStatusId, toStatusId);
    setEditingTransition({ fromStatusId, toStatusId });
    setDrawerOpen(true);
    setTransitionForm({
      fromStatus: fromStatusId,
      toStatuses: [toStatusId],
      allowedRoles: transitionRolesMap[transitionKey] || [],
      requireMandatoryFormFields: transitionMandatoryFieldsMap[transitionKey] || false,
    });
  };

  const handleAddTransitions = (setFieldValue: any, values: WorkflowTransitionFormValues) => {
    if (!transitionForm.fromStatus || transitionForm.toStatuses.length === 0) {
      showSnackbar('error', 'Please select a from status and at least one to status.');
      return;
    }
    if (transitionForm.allowedRoles.length === 0) {
      showSnackbar('error', 'Please select at least one role.');
      return;
    }

    try {
      setCreatingTransition(true);

      let updatedTransitions = [...values.transitions];
      let toIdsForUndo = [...transitionForm.toStatuses];

      if (editingTransition) {
        const editingIndex = updatedTransitions.findIndex(t => t.fromStatusId === editingTransition.fromStatusId);

        if (editingIndex >= 0) {
          const existing = updatedTransitions[editingIndex];
          const existingWithoutEdited = (existing.toStatusIds || []).filter(id => id !== editingTransition.toStatusId);
          const mergedToStatusIds = Array.from(new Set([...existingWithoutEdited, ...transitionForm.toStatuses]));

          if (mergedToStatusIds.length > 0) {
            updatedTransitions[editingIndex] = {
              fromStatusId: editingTransition.fromStatusId,
              toStatusIds: mergedToStatusIds,
            };
          } else {
            updatedTransitions.splice(editingIndex, 1);
          }
        } else {
          updatedTransitions.push({
            fromStatusId: editingTransition.fromStatusId,
            toStatusIds: transitionForm.toStatuses,
          });
        }

        toIdsForUndo = [editingTransition.toStatusId, ...transitionForm.toStatuses];
      } else {
        // Add the new transition to the Formik form values
        const newTransition = {
          fromStatusId: transitionForm.fromStatus,
          toStatusIds: transitionForm.toStatuses,
        };

        // Check if this fromStatus already exists in the form
        const existingTransitionIndex = updatedTransitions.findIndex(t => t.fromStatusId === transitionForm.fromStatus);

        if (existingTransitionIndex >= 0) {
          // Merge with existing toStatusIds instead of replacing
          const existing = updatedTransitions[existingTransitionIndex];
          const mergedToStatusIds = Array.from(new Set([...(existing.toStatusIds || []), ...transitionForm.toStatuses]));

          updatedTransitions[existingTransitionIndex] = {
            fromStatusId: transitionForm.fromStatus,
            toStatusIds: mergedToStatusIds,
          };
          toIdsForUndo = mergedToStatusIds;
        } else {
          // Add new transition
          updatedTransitions = [...updatedTransitions, newTransition];
        }
      }

      setFieldValue('transitions', updatedTransitions);

      const activeFromStatusId = editingTransition ? editingTransition.fromStatusId : transitionForm.fromStatus;
      const activeToStatusIds = [...transitionForm.toStatuses];
      const previousRoleSet = editingTransition ? transitionRolesMap[getTransitionKey(editingTransition.fromStatusId, editingTransition.toStatusId)] || [] : [];
      const nextRoleSet = [...transitionForm.allowedRoles];
      const didRolesChange = previousRoleSet.length !== nextRoleSet.length || previousRoleSet.some(roleId => !nextRoleSet.includes(roleId));

      setTransitionRolesMap(prev => {
        const next = { ...prev };

        // If edit changed destination, remove the old key
        if (editingTransition) {
          const oldKey = getTransitionKey(editingTransition.fromStatusId, editingTransition.toStatusId);
          if (!activeToStatusIds.includes(editingTransition.toStatusId)) {
            delete next[oldKey];
          }
        }

        activeToStatusIds.forEach(toId => {
          next[getTransitionKey(activeFromStatusId, toId)] = [...transitionForm.allowedRoles];
        });

        return next;
      });
      setTransitionMandatoryFieldsMap(prev => {
        const next = { ...prev };

        if (editingTransition) {
          const oldKey = getTransitionKey(editingTransition.fromStatusId, editingTransition.toStatusId);
          if (!activeToStatusIds.includes(editingTransition.toStatusId)) {
            delete next[oldKey];
          }
        }

        activeToStatusIds.forEach(toId => {
          next[getTransitionKey(activeFromStatusId, toId)] = transitionForm.requireMandatoryFormFields;
        });

        return next;
      });

      if (editingTransition && didRolesChange) {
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

      if (editingTransition) {
        showSnackbar('success', 'Transition updated in form. Click Save to apply changes.');
      } else {
        showSnackbar('success', `Added ${transitionForm.toStatuses.length} transition(s) to form. Click Save to apply changes.`);
      }

      handleCloseDrawer();
    } catch (error) {
      console.error('Error adding transitions:', error);
      showSnackbar('error', 'Failed to add transitions. Please try again.');
    } finally {
      setCreatingTransition(false);
    }
  };

  // Get available statuses that can be transitioned to from the selected fromStatus
  const getAvailableToStatuses = (formValues: WorkflowTransitionFormValues) => {
    if (!statusesData || !transitionForm.fromStatus) return [];

    // Get all statuses from the statuses data
    const allStatuses = statusesData.categories.flatMap(category => category.statuses || []);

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
    const allExistingToStatuses = Array.from(new Set([...savedToStatuses, ...unsavedToStatuses])).filter(statusId => !deletedToStatuses.has(statusId));

    // Return statuses that don't already have transitions from the selected fromStatus.
    // In edit mode, keep the currently edited destination available.
    return allStatuses.filter(status => {
      if (status.id === transitionForm.fromStatus) return false;
      if (editingTransition && editingTransition.fromStatusId === transitionForm.fromStatus && status.id === editingTransition.toStatusId) {
        return true;
      }
      return !allExistingToStatuses.includes(status.id);
    });
  };

  // Check if all possible transitions have been added for the selected fromStatus
  const areAllTransitionsAdded = (formValues: WorkflowTransitionFormValues) => {
    if (!transitionForm.fromStatus) return false;

    const availableToStatuses = getAvailableToStatuses(formValues);
    return availableToStatuses.length === 0;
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
    // showSnackbar('success', 'Transition marked for deletion. Click Save to apply changes.');
  };

  const handleUndoDelete = (fromStatusId: string, toStatusId: string) => {
    // Remove from deleted transitions
    const transitionKey = `${fromStatusId}-${toStatusId}`;
    setDeletedTransitions(prev => {
      const newMap = new Map(prev);
      newMap.delete(transitionKey);
      return newMap;
    });
    // showSnackbar('success', 'Transition deletion undone.');
  };

  // Show loading state
  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '200px', gap: 2 }}>
        <CircularProgress size={40} />
        <Typography variant='h6' color='text.secondary'>
          Loading workflow transitions...
        </Typography>
      </Box>
    );
  }

  return (
    <Formik initialValues={initialFormValues} enableReinitialize={true} onSubmit={handleSave}>
      {({ values, setFieldValue, isSubmitting, dirty }) => (
        <>
          <Form>
            <Scrollbar sx={{ height: 'calc(100vh - 240px)', marginTop: '0 !important', overflowX: 'hidden' }} autoHide={true}>
              <Grid container spacing={2} rowSpacing={2}>
                <Grid
                  xl={8}
                  lg={8}
                  md={12}
                  sx={{
                    margin: '0 auto',
                  }}
                >
                  <Card>
                    <CardHeader
                      sx={{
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
                      }}
                      /* action={
                        <IconButton
                          sx={{ color: 'text.secondary' }}
                          size="small"
                          onClick={() => setIsCustomFieldsExpanded(!isCustomFieldsExpanded)}
                        >
                          <SvgIcon sx={{ fontSize: '16px' }}>
                            <FontAwesomeIcon
                              icon={isCustomFieldsExpanded ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                      } */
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
                    {isCustomFieldsExpanded && <Divider />}

                    {isCustomFieldsExpanded && (
                      <CardContent sx={{ padding: '24px !important' }}>
                        {/* <Box
                          sx={{
                            mb: 2,
                            p: 2,
                            borderRadius: 1,
                            border: '1px solid',
                            borderColor: 'divider',
                            backgroundColor: 'grey.50',
                            overflowX: 'auto',
                          }}
                        >
                          <Typography variant='subtitle2' sx={{ mb: 1 }}>
                            Roles JSON
                          </Typography>
                          <Box component='pre' sx={{ m: 0, fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                            {JSON.stringify(roles, null, 2)}
                          </Box>
                        </Box> */}
                        {values.transitions.length > 0 ? (
                          <Stack
                            direction='row'
                            justifyContent='flex-end'
                            // justifyContent="space-between"
                            alignItems='center'
                          >
                            {/* <ToggleButtonGroup
                      color="primary"
                      size="medium"
                      value={pageViews}
                      exclusive
                      onChange={handleChange}
                      aria-label="Platform"
                    >
                      <ToggleButton value="table">
                        <SvgIcon sx={{ fontSize: '16px', marginRight: '6px' }}>
                          <FontAwesomeIcon icon={faTableRows} />
                        </SvgIcon>
                        Table
                      </ToggleButton>
                      <ToggleButton value="graph">
                        <SvgIcon sx={{ fontSize: '16px', marginRight: '6px' }}>
                          <FontAwesomeIcon icon={faDiagramProject} />
                        </SvgIcon>
                        Graph
                      </ToggleButton>
                    </ToggleButtonGroup> */}

                            <Button variant='contained' color='primary' onClick={handleOpenDrawer}>
                              Add Transition
                            </Button>
                          </Stack>
                        ) : (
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
                        )}

                        {values.transitions.length > 0 && (
                          <Stack sx={{ mt: 2 }}>
                            <Card>
                              <CardContent sx={{ padding: '24px !important' }}>
                                {pageViews === 'table' && (
                                  <Stack spacing={2}>
                                    {values.transitions.map((transition, index) => {
                                      // Get status info from statusesData
                                      const fromStatus = statusesData?.categories
                                        .flatMap(category => category.statuses || [])
                                        .find(s => s.id === transition.fromStatusId);
                                      const toStatuses = transition.toStatusIds
                                        .map(toStatusId => statusesData?.categories.flatMap(category => category.statuses || []).find(s => s.id === toStatusId))
                                        .filter(Boolean);

                                      return (
                                        <Box key={transition.fromStatusId} sx={{ mt: index === 0 ? 0 : '32px !important' }}>
                                          {/* Group Header */}
                                          <Box
                                            sx={{
                                              mb: 1,
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: 1,
                                            }}
                                          >
                                            <Box
                                              sx={{
                                                width: 8,
                                                height: 8,
                                                borderRadius: '50%',
                                                backgroundColor: fromStatus?.color || '#9E9E9E',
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
                                          </Box>

                                          {/* Individual Transitions */}
                                          <Stack spacing={1}>
                                            {toStatuses.map(toStatus => {
                                              const transitionKey = `${transition.fromStatusId}-${toStatus.id}`;
                                              const isDeleted = deletedTransitions.has(transitionKey);
                                              const assignedRoleIds = transitionRolesMap[transitionKey] || [];
                                              const assignedRoleNames = assignedRoleIds
                                                .map(roleId => roles.find(role => role.id === roleId)?.name || roleId)
                                                .filter(Boolean);
                                              const visibleRoleNames = assignedRoleNames.slice(0, 2);
                                              const hiddenRoleNames = assignedRoleNames.slice(2);

                                              return (
                                                <Card
                                                  key={`${transition.fromStatusId}-${toStatus.id}`}
                                                  variant='outlined'
                                                  sx={{
                                                    p: 2,
                                                    opacity: isDeleted ? 0.5 : 1,
                                                    backgroundColor: isDeleted ? 'grey.100' : 'transparent',
                                                    borderColor: isDeleted ? 'grey.300' : 'divider',
                                                    '& .actions-container': {
                                                      opacity: 0,
                                                      transition: 'opacity 0.2s ease-in-out',
                                                    },
                                                    '&:hover': {
                                                      '& .actions-container': {
                                                        opacity: 1,
                                                      },
                                                    },
                                                  }}
                                                >
                                                  <Stack direction='row' alignItems='center' justifyContent='space-between'>
                                                    <Stack direction='row' alignItems='center' spacing={2} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                                                      <Box
                                                        sx={{
                                                          width: 8,
                                                          height: 8,
                                                          borderRadius: '50%',
                                                          backgroundColor: fromStatus?.color || '#9E9E9E',
                                                        }}
                                                      />
                                                      <Typography
                                                        variant='body2'
                                                        sx={{
                                                          fontWeight: 500,
                                                          fontSize: '1rem',
                                                          marginLeft: '8px !important',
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
                                                          backgroundColor: toStatus?.color || '#9E9E9E',
                                                        }}
                                                      />
                                                      <Typography
                                                        variant='body2'
                                                        sx={{
                                                          fontWeight: 500,
                                                          fontSize: '1rem',
                                                          marginLeft: '8px !important',
                                                        }}
                                                      >
                                                        {toStatus?.statusName}
                                                      </Typography>
                                                      {assignedRoleNames.length > 0 && (
                                                        <Stack direction='row' alignItems='center' spacing={1} sx={{ ml: '32px !important' }}>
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
                                                        </Stack>
                                                      )}
                                                    </Stack>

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
                                                            onClick={() => handleEditTransition(transition.fromStatusId, toStatus.id)}
                                                            sx={{
                                                              color: 'text.secondary',
                                                              '&:hover': { color: 'primary.main' },
                                                            }}
                                                          >
                                                            <SvgIcon sx={{ fontSize: '16px' }}>
                                                              <FontAwesomeIcon icon={faPenToSquare} />
                                                            </SvgIcon>
                                                          </IconButton>
                                                          <IconButton
                                                            size='small'
                                                            className='actions-container'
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
                                )}

                                {pageViews === 'graph' && (
                                  <Stack direction='column' alignItems='center' justifyContent='center' spacing={2}>
                                    <Typography variant='h6' color='text.secondary'>
                                      Graph View - Coming Soon
                                    </Typography>
                                  </Stack>
                                )}
                              </CardContent>
                            </Card>
                          </Stack>
                        )}
                      </CardContent>
                    )}
                  </Card>
                </Grid>
              </Grid>
            </Scrollbar>
            {(values.transitions.length > 0 || deletedTransitions.size > 0 || dirty || hasRoleChanges) && (
              <Grid container spacing={0} mt={'16px !important'}>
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
            title={editingTransition ? 'Edit Status Transition' : 'Add Status Transitions'}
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
                        disabled={Boolean(editingTransition)}
                      >
                        {statusesData?.categories
                          .flatMap(category => category.statuses || [])
                          .map(status => (
                            <MenuItem key={status.id} value={status.id}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Box
                                  sx={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    backgroundColor: status.color || '#9E9E9E',
                                  }}
                                />
                                {status.statusName}
                              </Box>
                            </MenuItem>
                          ))}
                      </Select>
                      <FormHelperText>Choose the starting status for the transition</FormHelperText>
                    </FormControl>

                    {/* Can Transition To */}
                    {areAllTransitionsAdded(values) ? (
                      <Box
                        sx={{
                          border: '1px solid',
                          borderColor: 'grey.300',
                          borderRadius: 1,
                          p: 2,
                          backgroundColor: 'grey.50',
                          textAlign: 'center',
                          color: 'text.secondary',
                          minHeight: '56px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Typography variant='body2'>
                          All possible transitions from "
                          {statusesData?.categories.flatMap(category => category.statuses || []).find(s => s.id === transitionForm.fromStatus)?.statusName}"
                          have already been added.
                        </Typography>
                      </Box>
                    ) : (
                      <FormControl fullWidth ref={toStatusesFieldRef}>
                        <InputLabel>Can Transition To</InputLabel>
                        <Select
                          value={transitionForm.toStatuses[0] || ''}
                          onChange={e => handleFormChange('toStatuses', e.target.value ? [e.target.value] : [])}
                          input={<OutlinedInput label='Can Transition To' />}
                          disabled={!transitionForm.fromStatus}
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                width: toStatusesFieldRef.current?.clientWidth,
                                maxWidth: toStatusesFieldRef.current?.clientWidth,
                              },
                            },
                          }}
                          renderValue={selected => {
                            const allStatuses = statusesData?.categories.flatMap(category => category.statuses || []) || [];
                            const status = allStatuses.find(s => s.id === selected);
                            return (
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {status ? (
                                  <Chip
                                    key={status.id}
                                    label={status.statusName}
                                    size='small'
                                    sx={{
                                      backgroundColor: 'white',
                                      border: '1px solid transparent',
                                      borderColor: status.color || 'grey.300',
                                      color: status.color || 'grey.300',
                                      '& .MuiChip-label': {
                                        color: status.color || 'grey.300',
                                      },
                                    }}
                                  />
                                ) : null}
                              </Box>
                            );
                          }}
                        >
                          {getAvailableToStatuses(values).map(status => (
                            <MenuItem key={status.id} value={status.id}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                                <Box
                                  sx={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    backgroundColor: status.color || '#9E9E9E',
                                  }}
                                />
                                <ListItemText primary={status.statusName} />
                                {transitionForm.toStatuses.includes(status.id) && (
                                  <SvgIcon sx={{ color: 'primary.main', ml: 'auto', fontSize: '16px' }}>
                                    <FontAwesomeIcon icon={faCheck} />
                                  </SvgIcon>
                                )}
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>

                        <FormHelperText>
                          {!transitionForm.fromStatus
                            ? 'Please select a "From Status" first'
                            : areAllTransitionsAdded(values)
                              ? 'Select a destination status'
                              : transitionForm.toStatuses.length === 1
                                ? '1 status selected'
                                : 'Select a destination status'}
                        </FormHelperText>
                      </FormControl>
                    )}

                    <FormControl fullWidth ref={rolesFieldRef}>
                      <InputLabel>Roles (select multiple)</InputLabel>
                      <Select
                        multiple
                        value={transitionForm.allowedRoles}
                        onChange={e => handleFormChange('allowedRoles', e.target.value)}
                        input={<OutlinedInput label='Roles (select multiple)' />}
                        MenuProps={{
                          PaperProps: {
                            sx: {
                              width: rolesFieldRef.current?.clientWidth,
                              maxWidth: rolesFieldRef.current?.clientWidth,
                            },
                          },
                        }}
                        renderValue={selected => (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {selected.map(value => {
                              const role = roles.find(item => item.id === value);
                              return <Chip key={value} label={role?.name ?? value} size='small' />;
                            })}
                          </Box>
                        )}
                      >
                        {roles.map(role => (
                          <MenuItem key={role.id} value={role.id}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                              <ListItemText primary={role.name} />
                              {transitionForm.allowedRoles.includes(role.id) && (
                                <SvgIcon sx={{ color: 'primary.main', ml: 'auto', fontSize: '16px' }}>
                                  <FontAwesomeIcon icon={faCheck} />
                                </SvgIcon>
                              )}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                      <FormHelperText>
                        {transitionForm.allowedRoles.length > 0
                          ? `${transitionForm.allowedRoles.length} role${transitionForm.allowedRoles.length !== 1 ? 's' : ''} selected`
                          : 'Choose which roles can perform this transition'}
                      </FormHelperText>
                    </FormControl>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={transitionForm.requireMandatoryFormFields}
                          onChange={e => handleFormChange('requireMandatoryFormFields', e.target.checked)}
                        />
                      }
                      label='Mandatory fields Check'
                    />
                  </Stack>
                </Scrollbar>
                <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
                  <Button onClick={handleCloseDrawer} variant='outlined'>
                    Cancel
                  </Button>
                  <Button
                    variant='contained'
                    onClick={() => handleAddTransitions(setFieldValue, values)}
                    disabled={
                      !transitionForm.fromStatus ||
                      transitionForm.toStatuses.length === 0 ||
                      (!editingTransition && areAllTransitionsAdded(values)) ||
                      creatingTransition
                    }
                  >
                    {creatingTransition ? (editingTransition ? 'Updating...' : 'Adding...') : editingTransition ? 'Update' : 'Add'}
                  </Button>
                </Stack>
              </Stack>
            }
          />
        </>
      )}
    </Formik>
  );
};
