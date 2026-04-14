import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import Groups2RoundedIcon from '@mui/icons-material/Groups2Rounded';
import { faPlus, faCheckCircle, faTimesCircle, faUsersMedical, faEllipsisStrokeVertical } from '@fortawesome/pro-light-svg-icons';
import { useMediaQuery, useTheme } from '@mui/system';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridDensity } from '@mui/x-data-grid';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useLoadingDelay, useFilterPanel } from '@/custom-hooks';
import { Scrollbar } from '@/components/scrollbar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Skeleton } from '@mui/material';
import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { RuleType, TicketTypeRuleWithVersions } from '@/types/ticket-type-rules';
import { rolesApi } from '@/app/api/roles';
import { RoleDTO } from '@/types/role';

interface TicketRulesPermissionProps {
  ticketTypeId: string;
}

type AccessValue = 'allow' | 'deny';
type PermissionField = 'create' | 'edit' | 'delete' | 'view' | 'review';

interface RoleRule {
  role: string;
  create: AccessValue;
  edit: AccessValue;
  delete: AccessValue;
  view: AccessValue;
  review: AccessValue;
  dataScope: string;
  priority: number;
}

const availableUsers = ['Ahmed K.', 'Sara M.', 'Roza A.', 'John S.', 'Fatima N.', 'Michael B.'];

const initialRules: RoleRule[] = [];

const valueCycle: Record<AccessValue, AccessValue> = {
  allow: 'deny',
  deny: 'allow',
};

const permissionColumns: Array<{ field: PermissionField; headerName: string; minWidth: number }> = [
  { field: 'create', headerName: 'Create', minWidth: 110 },
  { field: 'edit', headerName: 'Edit', minWidth: 110 },
  { field: 'delete', headerName: 'Delete', minWidth: 110 },
  /* { field: 'view', headerName: 'View', minWidth: 110 }, */
  { field: 'review', headerName: 'Review', minWidth: 110 },
];

const getValueChipStyles = (value: AccessValue) => {
  switch (value) {
    case 'allow':
      return {
        icon: <FontAwesomeIcon icon={faCheckCircle} fontSize='24px' />,
        color: '#3CB179',
        backgroundColor: 'rgba(60,177,121,0.14)',
        borderColor: 'rgba(60,177,121,0.45)',
        label: 'Allow',
      };
    case 'deny':
      return {
        icon: <FontAwesomeIcon icon={faTimesCircle} fontSize='24px' />,
        color: '#ED4B5C',
        backgroundColor: 'rgba(237,75,92,0.14)',
        borderColor: 'rgba(237,75,92,0.45)',
        label: 'Deny',
      };
  }
};

const getDataScopeChipIcon = (scope: string) => (scope === 'All' ? <Groups2RoundedIcon sx={{ fontSize: 16 }} /> : <PersonRoundedIcon sx={{ fontSize: 16 }} />);

export const TicketRulesPermission = ({ ticketTypeId }: TicketRulesPermissionProps) => {
  const [density, setDensity] = useState<GridDensity>('standard');
  const [rules, setRules] = useState<RoleRule[]>(initialRules);
  const [rulesData, setRulesData] = useState<TicketTypeRuleWithVersions[]>([]);
  const [isLoadingRules, setIsLoadingRules] = useState(false);
  const [rulesError, setRulesError] = useState<string | null>(null);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);
  const [assignedUsers, setAssignedUsers] = useState<string[]>(['Ahmed K.', 'Sara M.', 'Roza A.']);
  const [isAddRolesDrawerOpen, setIsAddRolesDrawerOpen] = useState(false);
  const [selectedRolesToAdd, setSelectedRolesToAdd] = useState<string[]>([]);
  const [activeRoleName, setActiveRoleName] = useState<string | null>(null);
  const [actionsAnchorEl, setActionsAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedActionRole, setSelectedActionRole] = useState<string | null>(null);
  const [draftRole, setDraftRole] = useState<RoleRule | null>(null);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1201));
  const showPagination = true;
  const loading = useLoadingDelay(1000);
  const { filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl, isFilterActive, setFilterActive } = useFilterPanel();

  const fetchRules = useCallback(async () => {
    if (!ticketTypeId) return;

    setIsLoadingRules(true);
    setRulesError(null);

    try {
      const data = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Rbac.toString() });
      console.log('✅ Ticket rules fetched:', data);
      setRulesData(data);
    } catch (error) {
      console.error('❌ Error fetching ticket rules:', error);
      setRulesError(error instanceof Error ? error.message : 'Failed to fetch ticket rules');
    } finally {
      setIsLoadingRules(false);
    }
  }, [ticketTypeId]);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  const fetchRoles = useCallback(async () => {
    setIsLoadingRoles(true);
    setRolesError(null);

    try {
      const data = await rolesApi.getRoles();
      console.log('✅ Roles fetched:', data);
      setRoles(data);
    } catch (error) {
      console.error('❌ Error fetching roles:', error);
      setRolesError(error instanceof Error ? error.message : 'Failed to fetch roles');
    } finally {
      setIsLoadingRoles(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const closeRoleEditor = () => {
    setActiveRoleName(null);
    setDraftRole(null);
  };

  const handleDraftPermissionToggle = (key: keyof Omit<RoleRule, 'role' | 'dataScope' | 'priority'>) => {
    setDraftRole(prev => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        [key]: valueCycle[prev[key]],
      };
    });
  };

  const saveRolePermissions = () => {
    if (!draftRole) {
      return;
    }

    setRules(prev => prev.map(rule => (rule.role === draftRole.role ? draftRole : rule)));
    closeRoleEditor();
  };

  const handleCloneRule = (roleName: string) => {
    const sourceRule = rules.find(item => item.role === roleName);
    if (!sourceRule) {
      return;
    }

    const existingNames = new Set(rules.map(item => item.role));
    let cloneName = `${sourceRule.role} Copy`;
    let copyNumber = 2;

    while (existingNames.has(cloneName)) {
      cloneName = `${sourceRule.role} Copy ${copyNumber}`;
      copyNumber += 1;
    }

    const nextPriority = Math.max(...rules.map(item => item.priority), 0) + 1;
    setRules(prev => [...prev, { ...sourceRule, role: cloneName, priority: nextPriority }]);
  };

  const isActionsMenuOpen = Boolean(actionsAnchorEl);

  const handleActionsMenuOpen = (event: React.MouseEvent<HTMLElement>, roleName: string) => {
    setActionsAnchorEl(event.currentTarget);
    setSelectedActionRole(roleName);
  };

  const handleActionsMenuClose = () => {
    setActionsAnchorEl(null);
    setSelectedActionRole(null);
  };

  const handleDeleteRule = (roleName: string) => {
    setRules(prev => prev.filter(item => item.role !== roleName));

    if (activeRoleName === roleName) {
      closeRoleEditor();
    }
  };

  const handlePermissionCellToggle = (roleName: string, field: PermissionField) => {
    setRules(prev =>
      prev.map(rule => {
        if (rule.role !== roleName) {
          return rule;
        }

        return {
          ...rule,
          [field]: valueCycle[rule[field]],
        };
      })
    );
  };

  const handleDataScopeToggle = (roleName: string) => {
    setRules(prev =>
      prev.map(rule => {
        if (rule.role !== roleName) {
          return rule;
        }

        return {
          ...rule,
          dataScope: rule.dataScope === 'Own' ? 'All' : 'Own',
        };
      })
    );
  };

  const handleAddRolesApply = () => {
    if (selectedRolesToAdd.length === 0) {
      setIsAddRolesDrawerOpen(false);
      return;
    }

    setRules(prev => {
      const existingRoleNames = new Set(prev.map(item => item.role));
      const nextRules: RoleRule[] = [...prev];
      let nextPriority = Math.max(...prev.map(item => item.priority), 0) + 1;

      selectedRolesToAdd.forEach(roleName => {
        if (existingRoleNames.has(roleName)) {
          return;
        }

        nextRules.push({
          role: roleName,
          create: 'deny',
          edit: 'deny',
          delete: 'deny',
          view: 'allow',
          review: 'deny',
          dataScope: 'Own',
          priority: nextPriority,
        });
        existingRoleNames.add(roleName);
        nextPriority += 1;
      });

      return nextRules;
    });

    setSelectedRolesToAdd([]);
    setIsAddRolesDrawerOpen(false);
  };

  const handleOpenAddRolesDrawer = () => {
    setSelectedRolesToAdd(rules.map(rule => rule.role));
    setIsAddRolesDrawerOpen(true);
  };

  const renderAccessPill = (roleName: string, field: PermissionField, value: AccessValue) => {
    const config = getValueChipStyles(value);
    return (
      <Tooltip title={config.label}>
        <IconButton
          size='small'
          onClick={() => handlePermissionCellToggle(roleName, field)}
          sx={{
            width: 28,
            height: 28,
            /* color: config.color,
            backgroundColor: config.backgroundColor,
            border: `1px solid ${config.borderColor}`, */
            '& svg path': { fill: config.color },
            '&:hover': {
              backgroundColor: theme => theme.palette.action.hover,
            },
          }}
        >
          {config.icon}
        </IconButton>
      </Tooltip>
    );
  };

  const ruleColumns = useMemo<GridColDef<RoleRule>[]>(
    () => [
      { field: 'role', headerName: 'Role', flex: 1.2, minWidth: 180 },
      ...permissionColumns.map(({ field, headerName, minWidth }) => ({
        field,
        headerName,
        flex: 0.8,
        minWidth,
        sortable: false,
        renderCell: params => renderAccessPill(params.row.role, field, params.row[field]),
      })),
      {
        field: 'dataScope',
        headerName: 'View',
        flex: 0.9,
        minWidth: 120,
        sortable: false,
        renderCell: params => (
          <Tooltip title={params.row.dataScope === 'All' ? 'All Tickets' : 'My Tickets'}>
            <Chip
              size='small'
              icon={getDataScopeChipIcon(params.row.dataScope)}
              label={params.row.dataScope}
              onClick={() => handleDataScopeToggle(params.row.role)}
              sx={{
                minWidth: 68,
                borderRadius: '16px',
                fontWeight: 600,
                color: params.row.dataScope === 'All' ? 'common.white' : 'text.primary',
                '& .MuiChip-icon': { color: params.row.dataScope === 'All' ? 'common.white' : 'text.primary' },
                backgroundColor: params.row.dataScope === 'All' ? 'primary.main' : 'transparent',
                border: theme => `1px solid ${params.row.dataScope === 'All' ? theme.palette.primary.main : theme.palette.grey[300]}`,
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: params.row.dataScope === 'All' ? 'primary.dark' : 'action.hover',
                },
              }}
            />
          </Tooltip>
        ),
      },
      /* { field: 'priority', headerName: 'Priority', type: 'number', flex: 0.7, minWidth: 90 }, */
      {
        field: 'Actions',
        filterable: false,
        hideable: false,
        headerName: '',
        type: 'string',
        editable: false,
        disableColumnMenu: true,
        sortable: false,
        maxWidth: 60,
        align: 'center',
        cellClassName: 'option-cell',
        flex: 1,
        display: 'flex',
        renderCell: params => (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' height={30} width={30} />
            ) : (
              <IconButton aria-label='project-menu' sx={{ width: '34px' }} onClick={event => handleActionsMenuOpen(event, params.row.role)}>
                <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
              </IconButton>
            )}
          </>
        ),
      },
    ],
    [loading, theme]
  );

  return (
    <>
      {rules.length > 0 ? (
        <Grid container spacing={0} mt={'0 !important'}>
          <Grid
            xl={12}
            lg={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Stack spacing={2}>
              {/* <Stack>
                <Grid container columnSpacing={2} rowSpacing={0}>
                  <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
                    <CustomWidgetCard
                      widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                      showTitleAndValue={true}
                      showAmount={true}
                      title='Allowed'
                      amount={String(summary.allow)}
                      avatarIcon={faCheckCircle}
                      showAvatarLeft={true}
                      cardHeight='88px'
                      avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                      avatarIconHeight={30}
                      avatarIconWidth={30}
                      iconColor='primary.main'
                      showCardContent={false}
                    />
                  </Grid>

                  <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
                    <CustomWidgetCard
                      widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                      showAvatarLeft={true}
                      avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                      avatarIcon={faLock}
                      avatarIconHeight={30}
                      avatarIconWidth={30}
                      iconColor='primary.main'
                      showTitleAndValue={true}
                      showCardContent={false}
                      title='Read-only'
                      showAmount={true}
                      amount={String(summary.readonly)}
                      cardHeight='88px'
                    />
                  </Grid>

                  <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
                    <CustomWidgetCard
                      widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                      showAvatarLeft={true}
                      avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                      avatarIcon={faTimesCircle}
                      avatarIconHeight={30}
                      avatarIconWidth={30}
                      iconColor='primary.main'
                      showTitleAndValue={true}
                      showCardContent={false}
                      title='Denied'
                      showAmount={true}
                      amount={String(summary.deny)}
                      cardHeight='88px'
                    />
                  </Grid>

                  <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
                    <CustomWidgetCard
                      widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                      showAvatarLeft={true}
                      avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                      avatarIcon={faTriangleExclamation}
                      avatarIconHeight={30}
                      avatarIconWidth={30}
                      iconColor='primary.main'
                      showTitleAndValue={true}
                      showCardContent={false}
                      title='Conflicts'
                      showAmount={true}
                      amount={String(summary.conflicts)}
                      cardHeight='88px'
                    />
                  </Grid>
                </Grid>
              </Stack> */}

              <Card sx={{ mt: '16px !important' }}>
                <div
                  style={{
                    height: tabletSize ? 'calc(100vh - 230px)' : 'calc(100vh - 238px)',
                    width: '100%',
                  }}
                >
                  <StyledDataGrid
                    rows={rules}
                    getRowId={row => row.role}
                    columns={ruleColumns}
                    density={density}
                    onDensityChange={newDensity => setDensity(newDensity)}
                    disableVirtualization
                    sx={{
                      ...dataGridStylesListView,
                      '& .MuiDataGrid-cell--pinnedRight': {
                        backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '#fff !important',
                        outline: 'transparent',
                      },
                      // Add these new styles for row hover effects
                      '& .MuiDataGrid-row:hover': {
                        backgroundColor: theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',

                        '& .MuiDataGrid-cell--pinnedRight': {
                          backgroundColor: theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',
                        },
                      },
                      '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedRight': {
                        // backgroundColor: '#f3f4f6',
                        backgroundColor: theme.palette.mode === 'dark' ? '#0b0f19' : '#f3f4f6', // Darker background in dark mode
                        outline: 'transparent',
                      },
                    }}
                    pagination={showPagination}
                    disableRowSelectionOnClick
                    disableAggregation
                    disableRowGrouping
                    initialState={{
                      pagination: {
                        paginationModel: {
                          pageSize: 100,
                        },
                      },
                      pinnedColumns: {
                        right: ['Actions'],
                      },
                    }}
                    slots={{
                      toolbar: CustomToolbar,
                      noRowsOverlay: CustomNoRowsOverlay,
                      noResultsOverlay: CustomNoResultOverlay,
                    }}
                    slotProps={{
                      panel: {
                        anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                        ...(isFilterActive === false && {
                          placement: 'bottom-end',
                        }),
                      },
                      toolbar: {
                        showCreateButton: true,
                        buttonText: 'Add Roles',
                        singleButtonIcon: faPlus,
                        loadingState: loading,
                        onCreateButtonClick: handleOpenAddRolesDrawer,
                        showSearchBar: true,
                        searchPlaceholder: 'Search',
                        showFilterButton: true,
                        showColumnsButton: true,
                        showDensitySelector: true,
                        setFilterButtonEl,
                        setColumnsButtonEl,
                        setFilterActive,
                        showCustomFilterButton: false,
                      },
                      columnsPanel: {
                        sx: {
                          [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                            display: 'none',
                          },
                        },
                      },
                    }}
                  />
                </div>
              </Card>
              <Grid container spacing={0} mt={'16px !important'}>
                <Grid
                  xl={12}
                  md={12}
                  sx={{
                    margin: '0 auto',
                  }}
                >
                  <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
                    <Button variant='text' color='inherit'>
                      Cancel
                    </Button>
                    <Button variant='outlined' color='primary'>
                      Save Draft
                    </Button>
                    <Button variant='contained' color='success'>
                      Publish
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </Stack>
          </Grid>
        </Grid>
      ) : (
        <Card sx={{ borderRadius: 2, mt: 2, height: 'calc(100vh - 176px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CardContent sx={{ padding: '16px !important' }}>
            <Stack justifyContent='center' gap={2} width={'100%'}>
              <Box display='flex' alignItems='center' flexDirection='column' gap={2}>
                <Stack direction='row' alignItems='center' gap={1} sx={{ '& svg path': { fill: '#6C737F' } }}>
                  <FontAwesomeIcon icon={faUsersMedical} size='3x' />
                </Stack>
                <Box display='flex' flexDirection='column' alignItems='center' gap={0.5}>
                  <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: '600', fontSize: '1.25rem' }}>
                    No roles added yet.
                  </Typography>
                  <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                    Use the + Add Role button to add your first role.
                  </Typography>
                </Box>
              </Box>
              <Button variant='contained' startIcon={<FontAwesomeIcon icon={faPlus} />} sx={{ alignSelf: 'center' }} onClick={handleOpenAddRolesDrawer}>
                Add Roles
              </Button>
            </Stack>
          </CardContent>
        </Card>
      )}

      <CustomDrawer
        isOpen={isAddRolesDrawerOpen}
        onClose={() => {
          setIsAddRolesDrawerOpen(false);
          setSelectedRolesToAdd([]);
        }}
        title='Add Roles'
        subTitle='Select one or more roles to add.'
        drawerWidth={520}
        contentPadding={2}
        content={
          <Stack spacing={2}>
            <Scrollbar sx={{ height: 'calc(100vh - 174px)' }}>
              <Stack spacing={1}>
                <Typography variant='subtitle1' sx={{ mb: 1, px: 0.5, mt: '16px !important;' }}>
                  Add Roles
                </Typography>
                <Autocomplete
                  multiple
                  size='small'
                  loading={isLoadingRoles}
                  sx={{ '& .MuiFilledInput-root': { paddingBottom: '12px !important;', paddingTop: '12px !important;' } }}
                  options={roles}
                  getOptionLabel={(option) => option.name}
                  value={roles.filter((role) => selectedRolesToAdd.includes(role.name))}
                  onChange={(_, value) => setSelectedRolesToAdd(value.map((role) => role.name))}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  disableCloseOnSelect
                  filterSelectedOptions
                  renderInput={params => <TextField {...params} placeholder='Select roles' />}
                />
              </Stack>
            </Scrollbar>

            <Stack direction='row' spacing={1} justifyContent='flex-end'>
              <Button
                size='small'
                variant='text'
                onClick={() => {
                  setIsAddRolesDrawerOpen(false);
                  setSelectedRolesToAdd([]);
                }}
              >
                Cancel
              </Button>
              <Button size='small' variant='contained' onClick={handleAddRolesApply}>
                Add
              </Button>
            </Stack>
          </Stack>
        }
      />

      <CustomDrawer
        isOpen={Boolean(activeRoleName && draftRole)}
        onClose={closeRoleEditor}
        title={draftRole?.role ?? 'Role Permissions'}
        subTitle='Edit all permissions from this side panel.'
        drawerWidth={420}
        contentPadding={2}
        content={
          draftRole ? (
            <Stack spacing={2}>
              <Scrollbar sx={{ height: 'calc(100vh - 186px)' }}>
                <Stack spacing={1}>
                  <Typography variant='subtitle1' sx={{ mb: 1, px: 0.5 }}>
                    Permission Summary
                  </Typography>
                  <Card variant='outlined' sx={{ borderRadius: 2 }}>
                    <CardContent sx={{ padding: '16px !important;' }}>
                      <Stack spacing={1.25}>
                        {(['create', 'edit', 'delete', 'view', 'review'] as const).map(key => {
                          const config = getValueChipStyles(draftRole[key]);
                          return (
                            <Stack key={key} direction='row' alignItems='center' justifyContent='space-between'>
                              <Typography variant='body2'>{key}</Typography>
                              <Tooltip title={config.label}>
                                <IconButton
                                  size='small'
                                  onClick={() => handleDraftPermissionToggle(key)}
                                  sx={{
                                    width: 28,
                                    height: 28,
                                    color: config.color,
                                    backgroundColor: config.backgroundColor,
                                    border: `1px solid ${config.borderColor}`,
                                    '&:hover': {
                                      backgroundColor: config.backgroundColor,
                                    },
                                  }}
                                >
                                  {config.icon}
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          );
                        })}
                      </Stack>
                    </CardContent>
                  </Card>
                </Stack>

                <Stack spacing={1}>
                  <Typography variant='subtitle1' sx={{ mb: 1, px: 0.5, mt: '16px !important;' }}>
                    Data Scope
                  </Typography>
                  <Card variant='outlined' sx={{ borderRadius: 2 }}>
                    <CardContent sx={{ padding: '16px !important;' }}>
                      <Stack direction='row' spacing={1}>
                        {['Own', 'All'].map(scope => (
                          <Chip
                            key={scope}
                            icon={getDataScopeChipIcon(scope)}
                            label={scope}
                            clickable
                            onClick={() => setDraftRole(prev => (prev ? { ...prev, dataScope: scope } : prev))}
                            sx={{
                              minWidth: 58,
                              borderRadius: '999px',
                              fontWeight: 600,
                              color: draftRole.dataScope === scope && scope === 'All' ? 'common.white' : 'text.primary',
                              '& .MuiChip-icon': { color: draftRole.dataScope === scope && scope === 'All' ? 'common.white' : 'text.primary' },
                              backgroundColor: draftRole.dataScope === scope && scope === 'All' ? 'primary.main' : 'transparent',
                              border: theme =>
                                `1px solid ${draftRole.dataScope === scope && scope === 'All' ? theme.palette.primary.main : theme.palette.grey[300]}`,
                              '&:hover': {
                                backgroundColor: draftRole.dataScope === scope && scope === 'All' ? 'primary.dark' : 'action.hover',
                              },
                            }}
                          />
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </Stack>

                <Stack spacing={1}>
                  <Typography variant='subtitle1' sx={{ mb: 1, px: 0.5, mt: '16px !important;' }}>
                    Assigned Users
                  </Typography>
                  {/* <Card variant='outlined' sx={{ borderRadius: 2 }}>
                    <CardContent sx={{ padding: '16px !important;' }}> */}
                  <Autocomplete
                    multiple
                    size='small'
                    sx={{ '& .MuiFilledInput-root': { paddingBottom: '12px !important;', paddingTop: '12px !important;' } }}
                    options={availableUsers}
                    value={assignedUsers}
                    onChange={(_, value) => setAssignedUsers(value)}
                    filterSelectedOptions
                    renderInput={params => <TextField {...params} placeholder='Select users' />}
                  />
                  {/* <Stack direction='row' spacing={0.75} flexWrap='wrap' useFlexGap>
                        {assignedUsers.map(user => (
                          <Chip key={user} size='small' label={user} onDelete={() => setAssignedUsers(prev => prev.filter(item => item !== user))} />
                        ))}
                      </Stack> */}
                  {/* </CardContent>
                  </Card> */}
                </Stack>
              </Scrollbar>

              <Stack
                direction='row'
                spacing={1}
                justifyContent='flex-end'
                sx={{
                  mt: 'auto',
                  pt: 1.5,
                  borderTop: theme => `1px solid ${theme.palette.divider}`,
                }}
              >
                <Button size='small' variant='text' onClick={closeRoleEditor}>
                  Cancel
                </Button>
                <Button size='small' variant='contained' onClick={saveRolePermissions}>
                  Apply
                </Button>
              </Stack>
            </Stack>
          ) : null
        }
      />
      <Menu
        id='role-actions-menu'
        anchorEl={actionsAnchorEl}
        open={isActionsMenuOpen}
        onClose={handleActionsMenuClose}
        MenuListProps={{
          'aria-labelledby': 'role-actions-menu',
        }}
      >
        <MenuItem
          onClick={() => {
            if (selectedActionRole) {
              handleCloneRule(selectedActionRole);
            }
            handleActionsMenuClose();
          }}
        >
          Clone
        </MenuItem>
        {/* <MenuItem
          onClick={() => {
            if (selectedActionRole) {
              openRoleEditor(selectedActionRole);
            }
            handleActionsMenuClose();
          }}
        >
          Edit
        </MenuItem> */}
        <MenuItem
          onClick={() => {
            if (selectedActionRole) {
              handleDeleteRule(selectedActionRole);
            }
            handleActionsMenuClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>
    </>
  );
};
