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
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { paths } from 'src/paths';
import { useUI } from '@/hooks/use-ui';
import { workflowTransitionsApi } from '@/app/api/ticket-types/workflow-transitions';
import { ticketStatusesApi } from '@/app/api/ticket-types/statuses';
import { rolesApi } from '@/app/api/roles';
import { WorkflowTransitionsResponse, TicketStatusesByTypeResponse, BulkUpdateTransitionsRequest, TransitionChange } from '@/types/ticket-types';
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

export const WorkflowTransition = ({ ticketTypeId }: WorkflowTransitionProps) => {
  const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toStatusesFieldRef = useRef<HTMLDivElement | null>(null);
  const rolesFieldRef = useRef<HTMLDivElement | null>(null);
  const [transitionForm, setTransitionForm] = useState<TransitionFormData>({
    fromStatus: '',
    toStatuses: [],
    allowedRoles: [],
  });
  const [workflowTransitionsData, setWorkflowTransitionsData] = useState<WorkflowTransitionsResponse | null>(null);
  const [statusesData, setStatusesData] = useState<TicketStatusesByTypeResponse | null>(null);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [creatingTransition, setCreatingTransition] = useState<boolean>(false);
  const [deletedTransitions, setDeletedTransitions] = useState<Map<string, { fromStatusId: string; toStatusId: string }>>(new Map());
  const [initialFormValues, setInitialFormValues] = useState<WorkflowTransitionFormValues>({
    transitions: [],
  });
  const { showSnackbar } = useUI();
  const router = useRouter();
  const [pageViews, setpageViews] = React.useState('table');

  const fetchWorkflowTransitions = async () => {
    try {
      setLoading(true);
      const data = await workflowTransitionsApi.getWorkflowTransitions(ticketTypeId);
      setWorkflowTransitionsData(data);

      // Transform API data to Formik form values
      const formValues: WorkflowTransitionFormValues = {
        transitions: data.transitionGroups.map(group => ({
          fromStatusId: group.fromStatus.statusId,
          toStatusIds: group.toStatuses.map(status => status.statusId),
        })),
      };
      setInitialFormValues(formValues);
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
    // Reset form when opening
    setTransitionForm({
      fromStatus: '',
      toStatuses: [],
      allowedRoles: [],
    });
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
  };

  const handleFormChange = (field: keyof TransitionFormData, value: any) => {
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
    try {
      setSaving(true);

      // Calculate changes by comparing current form values with initial values
      const changes: TransitionChange[] = [];

      // Get all current transitions from form
      const currentTransitions = new Map<string, Set<string>>();
      values.transitions.forEach(transition => {
        currentTransitions.set(transition.fromStatusId, new Set(transition.toStatusIds));
      });

      // Get all initial transitions
      const initialTransitions = new Map<string, Set<string>>();
      initialFormValues.transitions.forEach(transition => {
        initialTransitions.set(transition.fromStatusId, new Set(transition.toStatusIds));
      });

      // Find transitions to delete (in initial but not in current)
      initialTransitions.forEach((toStatusIds, fromStatusId) => {
        const currentToStatusIds = currentTransitions.get(fromStatusId) || new Set();
        toStatusIds.forEach(toStatusId => {
          if (!currentToStatusIds.has(toStatusId)) {
            changes.push({
              fromStatusId,
              toStatusId,
              action: 'delete',
              isDeleted: true,
            });
          }
        });
      });

      // Add transitions marked for deletion
      deletedTransitions.forEach(transition => {
        changes.push({
          fromStatusId: transition.fromStatusId,
          toStatusId: transition.toStatusId,
          action: 'delete',
          isDeleted: true,
        });
      });

      // Find transitions to create (in current but not in initial)
      currentTransitions.forEach((toStatusIds, fromStatusId) => {
        const initialToStatusIds = initialTransitions.get(fromStatusId) || new Set();
        toStatusIds.forEach(toStatusId => {
          if (!initialToStatusIds.has(toStatusId)) {
            changes.push({
              fromStatusId,
              toStatusId,
              action: 'create',
            });
          }
        });
      });

      if (changes.length > 0) {
        const request: BulkUpdateTransitionsRequest = { changes };
        const response = await workflowTransitionsApi.bulkUpdateWorkflowTransitions(ticketTypeId, request);

        showSnackbar('success', `Configuration saved successfully.`);

        // Clear deleted transitions after successful save
        setDeletedTransitions(new Map());

        // Re-fetch transitions to update the UI
        await fetchWorkflowTransitions();
      } else {
        showSnackbar('success', 'No changes to save.');
      }
    } catch (error) {
      console.error('Error saving transitions:', error);
      showSnackbar('error', 'Failed to save transitions. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCloseContextMenu = () => {
    // This function is called when closing context menus
  };

  const handleAddTransitions = (setFieldValue: any, values: WorkflowTransitionFormValues) => {
    if (!transitionForm.fromStatus || transitionForm.toStatuses.length === 0) {
      showSnackbar('error', 'Please select a from status and at least one to status.');
      return;
    }

    try {
      setCreatingTransition(true);

      // Add the new transition to the Formik form values
      const newTransition = {
        fromStatusId: transitionForm.fromStatus,
        toStatusIds: transitionForm.toStatuses,
      };

      // Check if this fromStatus already exists in the form
      const existingTransitionIndex = values.transitions.findIndex(t => t.fromStatusId === transitionForm.fromStatus);

      let updatedTransitions;
      if (existingTransitionIndex >= 0) {
        // Merge with existing toStatusIds instead of replacing
        const existing = values.transitions[existingTransitionIndex];
        const mergedToStatusIds = Array.from(new Set([...(existing.toStatusIds || []), ...transitionForm.toStatuses]));

        updatedTransitions = [...values.transitions];
        updatedTransitions[existingTransitionIndex] = {
          fromStatusId: transitionForm.fromStatus,
          toStatusIds: mergedToStatusIds,
        };
      } else {
        // Add new transition
        updatedTransitions = [...values.transitions, newTransition];
      }

      setFieldValue('transitions', updatedTransitions);

      // If any of the (from -> to) pairs were previously marked for deletion,
      // undo those deletions since the user re-added them.
      setDeletedTransitions(prev => {
        const next = new Map(prev);
        const toIds = existingTransitionIndex >= 0 ? updatedTransitions[existingTransitionIndex]?.toStatusIds || [] : transitionForm.toStatuses;
        toIds.forEach(toId => {
          const key = `${transitionForm.fromStatus}-${toId}`;
          if (next.has(key)) {
            next.delete(key);
          }
        });
        return next;
      });

      showSnackbar('success', `Added ${transitionForm.toStatuses.length} transition(s) to form. Click Save to apply changes.`);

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

    // Find existing transitions for the selected fromStatus from saved data (API)
    const existingTransitions = workflowTransitionsData?.transitionGroups.find(group => group.fromStatus.statusId === transitionForm.fromStatus);
    const savedToStatuses = existingTransitions?.toStatuses.map(status => status.statusId) || [];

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

    // Return statuses that don't already have transitions from the selected fromStatus
    // Deleted transitions are automatically excluded from allExistingToStatuses above
    return allStatuses.filter(status => status.id !== transitionForm.fromStatus && !allExistingToStatuses.includes(status.id));
  };

  // Check if all possible transitions have been added for the selected fromStatus
  const areAllTransitionsAdded = (formValues: WorkflowTransitionFormValues) => {
    if (!transitionForm.fromStatus) return false;

    const availableToStatuses = getAvailableToStatuses(formValues);
    return availableToStatuses.length === 0;
  };

  const handleDeleteTransition = (fromStatusId: string, toStatusId: string) => {
    // Mark transition for deletion
    const transitionKey = `${fromStatusId}-${toStatusId}`;
    const transition = { fromStatusId, toStatusId };
    setDeletedTransitions(prev => new Map([...prev, [transitionKey, transition]]));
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
                                                    <Stack direction='row' alignItems='center' spacing={2}>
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
            {(values.transitions.length > 0 || deletedTransitions.size > 0 || dirty) && (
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
                    <Button variant='contained' color='primary' type='submit' disabled={(!dirty && deletedTransitions.size === 0) || isSubmitting || saving}>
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
            title='Add Status Transitions'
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
                      <Select value={transitionForm.fromStatus} onChange={e => handleFormChange('fromStatus', e.target.value)} label='From Status'>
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
                        <InputLabel>Can Transition To (select multiple)</InputLabel>
                        <Select
                          multiple
                          value={transitionForm.toStatuses}
                          onChange={e => handleFormChange('toStatuses', e.target.value)}
                          input={<OutlinedInput label='Can Transition To (select multiple)' />}
                          disabled={!transitionForm.fromStatus}
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                width: toStatusesFieldRef.current?.clientWidth,
                                maxWidth: toStatusesFieldRef.current?.clientWidth,
                              },
                            },
                          }}
                          renderValue={selected => (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {selected.map(value => {
                                // Find the status from all available statuses in the API response
                                const allStatuses = statusesData?.categories.flatMap(category => category.statuses || []) || [];
                                const status = allStatuses.find(s => s.id === value);
                                return (
                                  <Chip
                                    key={value}
                                    label={status?.statusName}
                                    size='small'
                                    sx={{
                                      backgroundColor: 'white',
                                      border: '1px solid transparent',
                                      borderColor: status?.color || 'grey.300',
                                      color: status?.color || 'grey.300',
                                      '& .MuiChip-label': {
                                        color: status?.color || 'grey.300',
                                      },
                                    }}
                                  />
                                );
                              })}
                            </Box>
                          )}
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
                              ? 'Select one or more destination statuses'
                              : `${transitionForm.toStatuses.length} status${transitionForm.toStatuses.length !== 1 ? 'es' : ''} selected`}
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
                  </Stack>
                </Scrollbar>
                <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
                  <Button onClick={handleCloseDrawer} variant='outlined'>
                    Cancel
                  </Button>
                  <Button
                    variant='contained'
                    onClick={() => handleAddTransitions(setFieldValue, values)}
                    disabled={!transitionForm.fromStatus || transitionForm.toStatuses.length === 0 || areAllTransitionsAdded(values) || creatingTransition}
                  >
                    {creatingTransition ? 'Adding...' : 'Add'}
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
