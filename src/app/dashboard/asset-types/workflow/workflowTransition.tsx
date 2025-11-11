import React, { useState } from 'react';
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
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {
  SvgIcon,
  CardContent,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
  Box,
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
import { useUI } from 'src/lib/hooks/use-ui';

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

interface Transition {
  id: string;
  fromStatus: string;
  toStatus: string;
  allowedRoles: string[];
}

export const WorkflowTransition = () => {
  const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [transitionForm, setTransitionForm] = useState<TransitionFormData>({
    fromStatus: '',
    toStatuses: [],
    allowedRoles: [],
  });
  const [transitions, setTransitions] = useState<Transition[]>([
    // Sample data to demonstrate the functionality
    {
      id: 'in-progress-todo-1',
      fromStatus: 'in-progress',
      toStatus: 'completed',
      allowedRoles: ['admin'],
    },
    {
      id: 'in-progress-completed-1',
      fromStatus: 'completed',
      toStatus: 'approved',
      allowedRoles: ['admin'],
    },
  ]);
  const { showSnackbar } = useUI();
  const router = useRouter();
  const [pageViews, setpageViews] = React.useState('table');

  // Available statuses (matching the workflow status component)
  const availableStatuses: Status[] = [
    /* { id: 'todo', name: 'To Do', color: '#9E9E9E' },
    { id: 'assigned', name: 'Assigned', color: '#FF9800' }, */
    { id: 'in-progress', name: 'Healthy', color: '#2196F3' },
    { id: 'completed', name: 'Faulty', color: '#F44336' },
    { id: 'approved', name: 'Repaired', color: '#4CAF50' },
  ];

  // Available roles
  const availableRoles = ['admin', 'manager', 'technician', 'viewer'];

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
    setTransitionForm((prev) => {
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

  const handleAddTransitions = () => {
    if (!transitionForm.fromStatus || transitionForm.toStatuses.length === 0) {
      showSnackbar('error', 'Please select a from status and at least one to status.');
      return;
    }

    if (areAllTransitionsAdded()) {
      showSnackbar('error', 'All possible transitions from this status have already been added.');
      return;
    }

    // Create individual transitions for each toStatus
    const newTransitions: Transition[] = transitionForm.toStatuses.map((toStatus) => ({
      id: `${transitionForm.fromStatus}-${toStatus}-${Date.now()}`,
      fromStatus: transitionForm.fromStatus,
      toStatus: toStatus,
      allowedRoles:
        transitionForm.allowedRoles.length > 0 ? transitionForm.allowedRoles : availableRoles,
    }));

    setTransitions((prev) => [...prev, ...newTransitions]);
    showSnackbar(
      'success',
      `Added ${transitionForm.toStatuses.length} transition(s) successfully.`
    );
    handleCloseDrawer();
  };

  const getSelectedStatuses = () => {
    return availableStatuses.filter((status) => transitionForm.toStatuses.includes(status.id));
  };

  // Get available statuses that can be transitioned to from the selected fromStatus
  const getAvailableToStatuses = () => {
    if (!transitionForm.fromStatus) return availableStatuses;

    // Get all statuses that already have transitions from the selected fromStatus
    const existingToStatuses = transitions
      .filter((t) => t.fromStatus === transitionForm.fromStatus)
      .map((t) => t.toStatus);

    // Return statuses that don't already have transitions
    return availableStatuses.filter(
      (status) => status.id !== transitionForm.fromStatus && !existingToStatuses.includes(status.id)
    );
  };

  // Check if all possible transitions have been added for the selected fromStatus
  const areAllTransitionsAdded = () => {
    if (!transitionForm.fromStatus) return false;

    const availableToStatuses = getAvailableToStatuses();
    return availableToStatuses.length === 0;
  };

  const handleDeleteTransition = (transitionId: string) => {
    setTransitions((prev) => prev.filter((t) => t.id !== transitionId));
    showSnackbar('success', 'Transition deleted successfully.');
  };

  const getTransitionsByFromStatus = () => {
    const grouped = transitions.reduce(
      (acc, transition) => {
        if (!acc[transition.fromStatus]) {
          acc[transition.fromStatus] = [];
        }
        acc[transition.fromStatus].push(transition);
        return acc;
      },
      {} as Record<string, Transition[]>
    );

    return Object.entries(grouped).map(([fromStatus, transitions]) => ({
      fromStatus,
      transitions,
    }));
  };

  return (
    <>
      <Scrollbar
        sx={{ height: 'calc(100vh - 246px)', marginTop: '0 !important', overflowX: 'hidden' }}
        autoHide={true}
      >
        <Grid
          container
          spacing={2}
          rowSpacing={2}
        >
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
                title="Configure Workflow Transitions"
                subheader="Define and manage allowed movements between statuses to control how assets progress through their workflow."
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
                  {transitions.length !== 0 ? (
                    <Stack
                      direction="row"
                      justifyContent="flex-end"
                      // justifyContent="space-between"
                      alignItems="center"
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

                      <Button
                        variant="contained"
                        color="primary"
                        onClick={handleOpenDrawer}
                      >
                        Add Transitions
                      </Button>
                    </Stack>
                  ) : (
                    <Stack
                      direction="column"
                      alignItems="center"
                      justifyContent="center"
                      spacing={2}
                    >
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
                      <Stack
                        direction="column"
                        alignItems="center"
                        spacing={1}
                      >
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            color: 'text.primary',
                            textAlign: 'center',
                          }}
                        >
                          No Transitions Defined
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            color: 'text.secondary',
                            textAlign: 'center',
                          }}
                        >
                          Start by adding your first workflow transition to connect statuses.
                        </Typography>
                      </Stack>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={handleOpenDrawer}
                        sx={{
                          mt: 2,
                        }}
                      >
                        Add Your First Transition
                      </Button>
                    </Stack>
                  )}

                  {transitions.length !== 0 && (
                    <Stack sx={{ mt: 2 }}>
                      <Card>
                        <CardContent sx={{ padding: '24px !important' }}>
                          {pageViews === 'table' && (
                            <Stack spacing={2}>
                              {getTransitionsByFromStatus().map(
                                ({ fromStatus, transitions: statusTransitions }, index) => {
                                  const fromStatusData = availableStatuses.find(
                                    (s) => s.id === fromStatus
                                  );
                                  return (
                                    <Box
                                      key={fromStatus}
                                      sx={{ mt: index === 0 ? 0 : '32px !important' }}
                                    >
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
                                            backgroundColor: fromStatusData?.color || '#9E9E9E',
                                          }}
                                        />
                                        <Typography
                                          variant="subtitle1"
                                          sx={{
                                            fontWeight: 600,
                                            fontSize: '1.15rem',
                                            marginLeft: '4px',
                                          }}
                                        >
                                          {fromStatusData?.name}
                                        </Typography>
                                        <Typography
                                          variant="body2"
                                          sx={{ color: 'text.secondary' }}
                                        >
                                          ({statusTransitions.length} transition
                                          {statusTransitions.length !== 1 ? 's' : ''})
                                        </Typography>
                                      </Box>

                                      {/* Individual Transitions */}
                                      <Stack spacing={1}>
                                        {statusTransitions.map((transition) => {
                                          const toStatusData = availableStatuses.find(
                                            (s) => s.id === transition.toStatus
                                          );
                                          return (
                                            <Card
                                              key={transition.id}
                                              variant="outlined"
                                              sx={{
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
                                              }}
                                            >
                                              <Stack
                                                direction="row"
                                                alignItems="center"
                                                justifyContent="space-between"
                                              >
                                                <Stack
                                                  direction="row"
                                                  alignItems="center"
                                                  spacing={2}
                                                >
                                                  <Box
                                                    sx={{
                                                      width: 8,
                                                      height: 8,
                                                      borderRadius: '50%',
                                                      backgroundColor:
                                                        fromStatusData?.color || '#9E9E9E',
                                                    }}
                                                  />
                                                  <Typography
                                                    variant="body2"
                                                    sx={{
                                                      fontWeight: 500,
                                                      fontSize: '1rem',
                                                      marginLeft: '8px !important',
                                                    }}
                                                  >
                                                    {fromStatusData?.name}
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
                                                      backgroundColor:
                                                        toStatusData?.color || '#9E9E9E',
                                                    }}
                                                  />
                                                  <Typography
                                                    variant="body2"
                                                    sx={{
                                                      fontWeight: 500,
                                                      fontSize: '1rem',
                                                      marginLeft: '8px !important',
                                                    }}
                                                  >
                                                    {toStatusData?.name}
                                                  </Typography>
                                                </Stack>

                                                <Stack
                                                  direction="row"
                                                  alignItems="center"
                                                  spacing={1}
                                                >
                                                  {/* <Typography
                                                variant="body2"
                                                sx={{ color: 'text.secondary' }}
                                              >
                                                Allowed:
                                              </Typography>
                                              {transition.allowedRoles
                                                .slice(0, 1)
                                                .map((role) => (
                                                  <Chip
                                                    key={role}
                                                    label={role}
                                                    size="small"
                                                    sx={{
                                                      backgroundColor: 'primary.main',
                                                      color: 'white',
                                                      '& .MuiChip-label': {
                                                        color: 'white',
                                                      },
                                                    }}
                                                  />
                                                ))}
                                              {transition.allowedRoles.length > 1 && (
                                                <Typography
                                                  variant="body2"
                                                  sx={{ color: 'text.secondary' }}
                                                >
                                                  +{transition.allowedRoles.length - 1} more
                                                </Typography>
                                              )} */}
                                                  <IconButton
                                                    size="small"
                                                    className="actions-container"
                                                    onClick={() =>
                                                      handleDeleteTransition(transition.id)
                                                    }
                                                    sx={{
                                                      color: 'text.secondary',
                                                      '&:hover': { color: 'error.main' },
                                                    }}
                                                  >
                                                    <SvgIcon sx={{ fontSize: '16px' }}>
                                                      <FontAwesomeIcon icon={faTrash} />
                                                    </SvgIcon>
                                                  </IconButton>
                                                </Stack>
                                              </Stack>
                                            </Card>
                                          );
                                        })}
                                      </Stack>
                                    </Box>
                                  );
                                }
                              )}
                            </Stack>
                          )}

                          {pageViews === 'graph' && (
                            <Stack
                              direction="column"
                              alignItems="center"
                              justifyContent="center"
                              spacing={2}
                            >
                              <Typography
                                variant="h6"
                                color="text.secondary"
                              >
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
      {transitions.length !== 0 && (
        <Grid
          container
          spacing={0}
          mt={'16px !important'}
          marginRight={2}
        >
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Stack
              display={'flex'}
              flexDirection={'row'}
              justifyContent={'flex-end'}
              gap={2}
            >
              <Button
                variant="text"
                color="inherit"
                onClick={() => {
                  router.push(paths.dashboard.ticketTypes.index);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  showSnackbar('success', 'Configuration saved successfully.');
                }}
              >
                Save
              </Button>
            </Stack>
          </Grid>
        </Grid>
      )}

      <CustomDrawer
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        title="Add Status Transitions"
        subTitle="Add Field"
        titleColor="text.primary"
        subTitleVariant="subtitle1"
        showSubTitle={false}
        subTitleColor="text.secondary"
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
              <Stack
                spacing={2}
                sx={{ mt: '8px', px: '2px' }}
              >
                {/* From Status */}
                <FormControl fullWidth>
                  <InputLabel>From Status</InputLabel>
                  <Select
                    value={transitionForm.fromStatus}
                    onChange={(e) => handleFormChange('fromStatus', e.target.value)}
                    label="From Status"
                  >
                    {availableStatuses.map((status) => (
                      <MenuItem
                        key={status.id}
                        value={status.id}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              backgroundColor: status.color,
                            }}
                          />
                          {status.name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>Choose the starting status for the transition</FormHelperText>
                </FormControl>

                {/* Can Transition To */}
                {areAllTransitionsAdded() ? (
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
                    <Typography variant="body2">
                      All possible transitions from "
                      {availableStatuses.find((s) => s.id === transitionForm.fromStatus)?.name}"
                      have already been added.
                    </Typography>
                  </Box>
                ) : (
                  <FormControl fullWidth>
                    <InputLabel>Can Transition To (select multiple)</InputLabel>
                    <Select
                      multiple
                      value={transitionForm.toStatuses}
                      onChange={(e) => handleFormChange('toStatuses', e.target.value)}
                      input={<OutlinedInput label="Can Transition To (select multiple)" />}
                      renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selected.map((value) => {
                            const status = availableStatuses.find((s) => s.id === value);
                            return (
                              <Chip
                                key={value}
                                label={status?.name}
                                size="small"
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
                      {getAvailableToStatuses().map((status) => (
                        <MenuItem
                          key={status.id}
                          value={status.id}
                        >
                          <Box
                            sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}
                          >
                            <Box
                              sx={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                backgroundColor: status.color,
                              }}
                            />
                            <ListItemText primary={status.name} />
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
                      {areAllTransitionsAdded()
                        ? 'Select one or more destination statuses'
                        : `${transitionForm.toStatuses.length} status${
                            transitionForm.toStatuses.length !== 1 ? 'es' : ''
                          } selected`}
                    </FormHelperText>
                  </FormControl>
                )}

                {/* Who Can Perform This Transition */}
                {/* <FormControl fullWidth>
                  <InputLabel>Who Can Perform This Transition?</InputLabel>
                  <Select
                    multiple
                    value={transitionForm.allowedRoles}
                    onChange={(e) => handleFormChange('allowedRoles', e.target.value)}
                    input={<OutlinedInput label="Who Can Perform This Transition?" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip
                            key={value}
                            label={value}
                            size="small"
                          />
                        ))}
                      </Box>
                    )}
                  >
                    {availableRoles.map((role) => (
                      <MenuItem
                        key={role}
                        value={role}
                      >
                        <ListItemText primary={role} />
                        {transitionForm.allowedRoles.includes(role) && (
                          <SvgIcon sx={{ color: 'primary.main', ml: 'auto' }}>
                            <FontAwesomeIcon icon={faCheck} />
                          </SvgIcon>
                        )}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>
                    Hold Ctrl/Cmd to select multiple roles, or leave empty for all roles
                  </FormHelperText>
                </FormControl> */}

                {/* Preview */}
                {/* <Box>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 600, mb: 1 }}
                  >
                    Preview
                  </Typography>
                  <Card
                    variant="outlined"
                    sx={{ p: 2 }}
                  >
                    <Stack spacing={1}>
                      <Typography variant="body2">
                        <strong>From:</strong>{' '}
                        {availableStatuses.find((s) => s.id === transitionForm.fromStatus)?.name ||
                          'Not selected'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>To:</strong> {transitionForm.toStatuses.length} status
                        {transitionForm.toStatuses.length !== 1 ? 'es' : ''}
                      </Typography>
                      {getSelectedStatuses().map((status) => (
                        <Typography
                          key={status.id}
                          variant="body2"
                          sx={{ ml: 2 }}
                        >
                          • {status.name}
                        </Typography>
                      ))}
                    </Stack>
                  </Card>
                </Box> */}
              </Stack>
            </Scrollbar>
            <Stack
              flexDirection="row"
              gap={1}
              alignItems="center"
              justifyContent="flex-end"
            >
              <Button
                onClick={handleCloseDrawer}
                variant="outlined"
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleAddTransitions}
                disabled={
                  !transitionForm.fromStatus ||
                  transitionForm.toStatuses.length === 0 ||
                  areAllTransitionsAdded()
                }
              >
                {/* Add {transitionForm.toStatuses.length} Transition
                {transitionForm.toStatuses.length !== 1 ? 's' : ''} */}
                Add
              </Button>
            </Stack>
          </Stack>
        }
      />
    </>
  );
};
