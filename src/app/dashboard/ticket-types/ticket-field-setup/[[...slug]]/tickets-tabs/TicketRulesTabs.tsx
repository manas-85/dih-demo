import React, { useCallback, useMemo, useState } from 'react';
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
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import Groups2RoundedIcon from '@mui/icons-material/Groups2Rounded';
import { CustomWidgetCard } from '@/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import {
  faPlus,
  faCheckCircle,
  faLock,
  faTimesCircle,
  faTriangleExclamation,
  faServer,
  faUserGear,
  faUsersMedical,
  faEllipsisStrokeVertical,
} from '@fortawesome/pro-light-svg-icons';
import { useMediaQuery, useTheme } from '@mui/system';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridDensity } from '@mui/x-data-grid';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useLoadingDelay, useDateTimeFormats, useGridDensity, useFilterPanel } from '@/custom-hooks';
import { Scrollbar } from '@/components/scrollbar';
import SvgIcon from '@mui/icons-material/EditOutlined';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Skeleton } from '@mui/material';
import { TicketRulesPermission } from './TicketRulesPermission';
import { TicketRulesFieldsVisibility } from './TicketRulesFields';
import { TicketRulesFieldsVisibilityWithFilters } from './TicketRulesFieldsWithFilters';

interface TicketRulesTabsProps {
  ticketTypeId: string;
  onDirtyChange?: (dirty: boolean) => void;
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

const ruleSections = [
  { value: 'permissions', label: 'Access Control' },
  { value: 'field-visibility', label: 'Field Visibility' },
  { value: 'sections', label: 'Section Control' },
] as const;

const statuses = ['Draft', 'In Progress', 'QC Review', 'Correction', 'Completed'];
const availableUsers = ['Ahmed K.', 'Sara M.', 'Roza A.', 'John S.', 'Fatima N.', 'Michael B.'];
const availableRoleOptions = ['Supervisor', 'Technician', 'QC Reviewer', 'Regional Manager', 'External Auditor', 'Approver', 'Planner', 'Requester'];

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

export const TicketRulesTabs = ({ ticketTypeId, onDirtyChange }: TicketRulesTabsProps) => {
  const [selectedSection, setSelectedSection] = useState<(typeof ruleSections)[number]['value']>('permissions');
  const [isPermissionsDirty, setIsPermissionsDirty] = useState(false);
  const [isTabSwitchDialogOpen, setIsTabSwitchDialogOpen] = useState(false);
  const [pendingSection, setPendingSection] = useState<(typeof ruleSections)[number]['value'] | null>(null);
  const [selectedRole, setSelectedRole] = useState('All Roles');
  const [page, setPage] = useState(0);
  const [density, setDensity] = useState<GridDensity>('standard');
  const [rules, setRules] = useState<RoleRule[]>(initialRules);
  const [assignedUsers, setAssignedUsers] = useState<string[]>(['Ahmed K.', 'Sara M.', 'Roza A.']);
  const [isAddRolesDrawerOpen, setIsAddRolesDrawerOpen] = useState(false);
  const [selectedRolesToAdd, setSelectedRolesToAdd] = useState<string[]>([]);
  const [activeRoleName, setActiveRoleName] = useState<string | null>(null);
  const [actionsAnchorEl, setActionsAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedActionRole, setSelectedActionRole] = useState<string | null>(null);
  const [draftRole, setDraftRole] = useState<RoleRule | null>(null);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1201));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const showPagination = true;
  const visibleStatuses = useMemo(() => statuses.slice(page, page + 4), [page]);
  const loading = useLoadingDelay(1000);
  const {
    openAdvanceFilters,
    isDocktToLeft,
    advancedFiltersPanelRef,
    filterButtonEl,
    setFilterButtonEl,
    columnsButtonEl,
    setColumnsButtonEl,
    isFilterActive,
    setFilterActive,
    onCustomFilterButtonClick,
    handleCloseAdvanceFilters,
    handleDockChange,
  } = useFilterPanel();

  const handleSectionChange = (section: (typeof ruleSections)[number]['value']) => {
    if (section === selectedSection) return;

    if (selectedSection === 'permissions' && isPermissionsDirty) {
      setPendingSection(section);
      setIsTabSwitchDialogOpen(true);
      return;
    }

    setSelectedSection(section);
  };

  const handlePermissionsDirtyChange = useCallback((dirty: boolean) => {
    setIsPermissionsDirty(dirty);
    onDirtyChange?.(dirty);
  }, [onDirtyChange]);

  const openRoleEditor = (roleName: string) => {
    const role = rules.find(item => item.role === roleName);
    if (!role) {
      return;
    }

    setActiveRoleName(roleName);
    setDraftRole({ ...role });
  };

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

  const summary = useMemo(() => {
    const allValues = rules.flatMap(rule => [rule.create, rule.edit, rule.delete, rule.view, rule.review]);
    return {
      allow: allValues.filter(v => v === 'allow').length,
      deny: allValues.filter(v => v === 'deny').length,
      conflicts: 1,
    };
  }, [rules]);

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
    [activeRoleName, openRoleEditor, rules]
  );

  return (
    <>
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
            <Stack direction='row' pt={2} spacing={2} alignItems='center'>
              {ruleSections.map(section => (
                <Chip
                  key={section.value}
                  label={section.label}
                  size='small'
                  onClick={() => handleSectionChange(section.value)}
                  variant={selectedSection === section.value ? 'filled' : 'outlined'}
                  sx={{
                    backgroundColor: selectedSection === section.value ? 'primary.main' : 'transparent',
                    color: selectedSection === section.value ? 'common.white' : 'text.secondary',
                    borderColor: selectedSection === section.value ? 'primary.main' : 'grey.300',
                    '&:hover': {
                      backgroundColor: selectedSection === section.value ? 'primary.dark' : 'action.hover',
                    },
                    fontWeight: selectedSection === section.value ? 600 : 400,
                    borderRadius: '20px',
                    px: 2,
                    py: 1,
                    height: '36px',
                    textTransform: 'uppercase',
                  }}
                />
              ))}
            </Stack>
          </Stack>
          {selectedSection === 'permissions' && <TicketRulesPermission ticketTypeId={ticketTypeId} onDirtyChange={handlePermissionsDirtyChange} />}
          {selectedSection === 'field-visibility' && <TicketRulesFieldsVisibilityWithFilters />}
          {selectedSection === 'sections' && (
            <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: '600', fontSize: '1.25rem' }}>
              Section Control
            </Typography>
          )}
        </Grid>
      </Grid>

      <CustomDialog
        isOpen={isTabSwitchDialogOpen}
        onClose={() => {
          setIsTabSwitchDialogOpen(false);
          setPendingSection(null);
        }}
        icon={faTimesCircle}
        iconBackgroundColor='warning.main'
        title='Unsaved Changes'
        content='You have unsaved changes. Are you sure you want to leave? Your changes will be lost.'
        button1Text='Cancel'
        button2Text='Leave'
        Button1={() => {
          setIsTabSwitchDialogOpen(false);
          setPendingSection(null);
        }}
        Button2={() => {
          setIsTabSwitchDialogOpen(false);
          if (pendingSection) {
            setIsPermissionsDirty(false);
            setSelectedSection(pendingSection);
          }
          setPendingSection(null);
        }}
      />
    </>
  );
};
