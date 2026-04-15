import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { faPlus, faCheckCircle, faTimesCircle, faUsersMedical, faEllipsisStrokeVertical, faCloudArrowUp } from '@fortawesome/pro-light-svg-icons';
import { useMediaQuery, useTheme } from '@mui/system';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridDensity } from '@mui/x-data-grid';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useLoadingDelay, useFilterPanel } from '@/custom-hooks';
import { Scrollbar } from '@/components/scrollbar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Dialog, DialogContent, LinearProgress, Skeleton } from '@mui/material';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'next/navigation';
import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { RuleType, TicketTypeRule, CreateTicketTypeRuleRequest, UpdateTicketTypeRuleRequest } from '@/types/ticket-type-rules';
import { rolesApi } from '@/app/api/roles';
import { RoleDTO } from '@/types/role';

interface TicketRulesPermissionProps {
  ticketTypeId: string;
  onDirtyChange?: (dirty: boolean) => void;
}

type AccessValue = 'allow' | 'deny';
type PermissionField = 'create' | 'edit' | 'delete' | 'view' | 'review';

interface RoleRule {
  roleId: string;
  roleName: string;
  create: AccessValue;
  edit: AccessValue;
  delete: AccessValue;
  view: AccessValue;
  review: AccessValue;
  dataScope: 'All' | 'Own';
  priority: number;
  isNewlyCreated?: boolean;
  isDeleted?: boolean;
}

const availableUsers = ['Ahmed K.', 'Sara M.', 'Roza A.', 'John S.', 'Fatima N.', 'Michael B.'];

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

// Mapping: UI permission field ↔ API permission type
// UI "Review" column maps to API "view" permission
const uiToApiPermission: Record<string, string> = { create: 'create', edit: 'edit', delete: 'delete', review: 'view' };
const apiToUiPermission: Record<string, PermissionField> = { create: 'create', edit: 'edit', delete: 'delete', view: 'review' };

const parseScope = (scope: string): { roleId: string } | null => {
  try {
    return JSON.parse(scope);
  } catch {
    return null;
  }
};
const parseMetadata = (metadata: string): { accessScope: string; permissions: string[] } | null => {
  try {
    return JSON.parse(metadata);
  } catch {
    return null;
  }
};

export const TicketRulesPermission = ({ ticketTypeId, onDirtyChange }: TicketRulesPermissionProps) => {
  const { showSnackbar } = useUI();
  const router = useRouter();
  const [density, setDensity] = useState<GridDensity>('standard');
  const [rules, setRules] = useState<TicketTypeRule[]>([]);
  const [isLoadingRules, setIsLoadingRules] = useState(false);
  const [rulesError, setRulesError] = useState<string | null>(null);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);
  const [assignedUsers, setAssignedUsers] = useState<string[]>(['Ahmed K.', 'Sara M.', 'Roza A.']);
  const [isAddRolesDrawerOpen, setIsAddRolesDrawerOpen] = useState(false);
  const [selectedRolesToAdd, setSelectedRolesToAdd] = useState<string[]>([]);
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);
  const [actionsAnchorEl, setActionsAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedActionRoleId, setSelectedActionRoleId] = useState<string | null>(null);
  const [draftRole, setDraftRole] = useState<RoleRule | null>(null);
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [publishedCount, setPublishedCount] = useState({ added: 0, updated: 0 });
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteTargetRoleId, setDeleteTargetRoleId] = useState<string | null>(null);
  const [deleteTargetRoleName, setDeleteTargetRoleName] = useState<string>('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [publishProgress, setPublishProgress] = useState({ current: 0, total: 0, currentRoleName: '' });
  const [isUnsavedDialogOpen, setIsUnsavedDialogOpen] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  const savedRuleIdsRef = useRef<Set<string>>(new Set());
  const savedRulesSnapshotRef = useRef<Map<string, string>>(new Map());
  const isMountedRef = useRef(true);
  useEffect(() => { isMountedRef.current = true; return () => { isMountedRef.current = false; }; }, []);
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
      const response = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Rbac.toString() });
      if (!isMountedRef.current) return;
      console.log('✅ Ticket rules fetched:', response);
      // Normalize: response may be an array directly or an object wrapping one (e.g. { rules: [...] } or { data: [...] })
      const data = Array.isArray(response)
        ? response
        : Array.isArray((response as any)?.rules)
          ? (response as any).rules
          : Array.isArray((response as any)?.data)
            ? (response as any).data
            : [];
      savedRuleIdsRef.current = new Set(data.map((r: TicketTypeRule) => r.id));
      savedRulesSnapshotRef.current = new Map(
        data.map((r: TicketTypeRule) => [r.id, JSON.stringify({ scope: r.scope, metadata: r.metadata, action: r.action, priority: r.priority })])
      );
      setRules(data);
    } catch (error) {
      if (!isMountedRef.current) return;
      console.error('❌ Error fetching ticket rules:', error);
      setRulesError(error instanceof Error ? error.message : 'Failed to fetch ticket rules');
    } finally {
      if (isMountedRef.current) setIsLoadingRules(false);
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
      if (!isMountedRef.current) return;
      console.log('✅ Roles fetched:', data);
      setRoles(data);
    } catch (error) {
      if (!isMountedRef.current) return;
      console.error('❌ Error fetching roles:', error);
      setRolesError(error instanceof Error ? error.message : 'Failed to fetch roles');
    } finally {
      if (isMountedRef.current) setIsLoadingRoles(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  // Track whether local state has diverged from backend
  const hasUnsavedChanges = useMemo(() => {
    if (savedRuleIdsRef.current.size === 0 && rules.length === 0) return false;
    // Any temporary (not saved to backend) rules?
    const hasTemporaryRules = rules.some(r => !savedRuleIdsRef.current.has(r.id));
    if (hasTemporaryRules) return true;
    // Check if any saved rule's metadata, scope, action, or priority changed locally
    for (const rule of rules) {
      const original = savedRulesSnapshotRef.current.get(rule.id);
      if (!original) continue;
      const current = JSON.stringify({ scope: rule.scope, metadata: rule.metadata, action: rule.action, priority: rule.priority });
      if (current !== original) return true;
    }
    return false;
  }, [rules]);

  // Build dynamic publish confirmation message
  const publishConfirmMessage = useMemo(() => {
    if (roles.length === 0) return '';

    const rolesMap = new Map(roles.map(r => [r.id, r.name]));
    const newRoleNames: string[] = [];
    const updatedRoleNames: string[] = [];

    // Group rules by roleId to get unique roles
    const roleIds = new Set<string>();
    for (const rule of rules) {
      const scope = parseScope(rule.scope);
      if (scope) roleIds.add(scope.roleId);
    }

    for (const roleId of roleIds) {
      const roleRules = rules.filter(r => parseScope(r.scope)?.roleId === roleId);
      const roleName = rolesMap.get(roleId) ?? roleId;
      const isNew = roleRules.some(r => !savedRuleIdsRef.current.has(r.id));
      const isModified = roleRules.some(r => {
        const original = savedRulesSnapshotRef.current.get(r.id);
        if (!original) return false;
        const current = JSON.stringify({ scope: r.scope, metadata: r.metadata, action: r.action, priority: r.priority });
        return current !== original;
      });

      if (isNew) newRoleNames.push(roleName);
      else if (isModified) updatedRoleNames.push(roleName);
    }

    const parts: string[] = [];
    if (newRoleNames.length > 0) parts.push(`add ${newRoleNames.join(', ')}`);
    if (updatedRoleNames.length > 0) parts.push(`update ${updatedRoleNames.join(', ')}`);

    if (parts.length === 0) return 'No changes to publish.';
    return `Are you sure you want to ${parts.join(' and ')} access control rule(s)? This action will create/update the rules in the system.`;
  }, [rules, roles]);

  // Notify parent of dirty state changes
  useEffect(() => {
    onDirtyChange?.(hasUnsavedChanges);
  }, [hasUnsavedChanges, onDirtyChange]);

  // Browser beforeunload guard
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Derive display rows from API-format rules + roles lookup
  const gridRows = useMemo<RoleRule[]>(() => {
    if (roles.length === 0) return [];

    const rolesMap = new Map(roles.map(r => [r.id, r.name]));
    const grouped = new Map<string, TicketTypeRule[]>();

    for (const rule of rules) {
      const scope = parseScope(rule.scope);
      if (!scope) continue;
      if (!grouped.has(scope.roleId)) grouped.set(scope.roleId, []);
      grouped.get(scope.roleId)!.push(rule);
    }

    const rows: RoleRule[] = [];
    for (const [roleId, apiRules] of grouped) {
      const row: RoleRule = {
        roleId,
        roleName: rolesMap.get(roleId) ?? roleId,
        create: 'deny',
        edit: 'deny',
        delete: 'deny',
        view: 'deny',
        review: 'deny',
        dataScope: 'Own',
        priority: Math.min(...apiRules.map(r => r.priority)),
      };

      for (const apiRule of apiRules) {
        const metadata = parseMetadata(apiRule.metadata);
        if (!metadata) continue;

        row.dataScope = metadata.accessScope === 'all_tickets' ? 'All' : 'Own';

        for (const perm of metadata.permissions) {
          const uiField = apiToUiPermission[perm];
          if (uiField) row[uiField] = 'allow';
        }
      }

      rows.push(row);
    }

    return rows;
  }, [rules, roles]);

  const closeRoleEditor = () => {
    setActiveRoleId(null);
    setDraftRole(null);
  };

  const handleDraftPermissionToggle = (key: keyof Omit<RoleRule, 'roleId' | 'roleName' | 'dataScope' | 'priority' | 'isNewlyCreated' | 'isDeleted'>) => {
    setDraftRole(prev => {
      if (!prev) return prev;
      return { ...prev, [key]: valueCycle[prev[key]] };
    });
  };

  const saveRolePermissions = () => {
    if (!draftRole) return;

    const permissions: string[] = [];
    if (draftRole.create === 'allow') permissions.push('create');
    if (draftRole.edit === 'allow') permissions.push('edit');
    if (draftRole.delete === 'allow') permissions.push('delete');
    if (draftRole.review === 'allow') permissions.push('view');

    const accessScope = draftRole.dataScope === 'All' ? 'all_tickets' : 'my_tickets';

    setRules(prev =>
      prev.map(rule => {
        const scope = parseScope(rule.scope);
        if (!scope || scope.roleId !== draftRole.roleId) return rule;
        return { ...rule, metadata: JSON.stringify({ accessScope, permissions }), priority: draftRole.priority };
      })
    );

    closeRoleEditor();
  };

  const handleCloneRule = (roleId: string) => {
    const sourceRule = rules.find(rule => parseScope(rule.scope)?.roleId === roleId);
    if (!sourceRule) return;

    const nextPriority = Math.max(...rules.map(r => r.priority), 0) + 1;
    setRules(prev => [
      ...prev,
      {
        ...sourceRule,
        id: crypto.randomUUID(),
        scope: JSON.stringify({ roleId: crypto.randomUUID() }),
        priority: nextPriority,
        createdAt: new Date().toISOString(),
        updatedAt: '',
      },
    ]);
  };

  const isActionsMenuOpen = Boolean(actionsAnchorEl);

  const handleActionsMenuOpen = (event: React.MouseEvent<HTMLElement>, roleId: string) => {
    setActionsAnchorEl(event.currentTarget);
    setSelectedActionRoleId(roleId);
  };

  const handleActionsMenuClose = () => {
    setActionsAnchorEl(null);
    setSelectedActionRoleId(null);
  };

  const handleDeleteRule = async (roleId: string) => {
    setIsDeleting(true);
    const roleName = deleteTargetRoleName;
    try {
      const roleRules = rules.filter(rule => parseScope(rule.scope)?.roleId === roleId);
      const backendRuleIds = roleRules.filter(r => savedRuleIdsRef.current.has(r.id)).map(r => r.id);
      const isTemporaryOnly = backendRuleIds.length === 0;

      if (isTemporaryOnly) {
        // Temporary role — just remove from local state
        setRules(prev => prev.filter(rule => parseScope(rule.scope)?.roleId !== roleId));
      } else {
        // Backend role — delete via API, then merge fetched data with local temporary rules
        await Promise.all(backendRuleIds.map(ruleId => accessControlApi.deleteRule(ticketTypeId, ruleId)));

        // Collect local temporary rules (not on backend) that belong to OTHER roles
        const localTemporaryRules = rules.filter(r => !savedRuleIdsRef.current.has(r.id) && parseScope(r.scope)?.roleId !== roleId);

        // Fetch latest backend state
        const response = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Rbac.toString() });
        const fetchedRules: TicketTypeRule[] = Array.isArray(response)
          ? response
          : Array.isArray((response as any)?.rules)
            ? (response as any).rules
            : Array.isArray((response as any)?.data)
              ? (response as any).data
              : [];

        savedRuleIdsRef.current = new Set(fetchedRules.map(r => r.id));
        savedRulesSnapshotRef.current = new Map(
          fetchedRules.map(r => [r.id, JSON.stringify({ scope: r.scope, metadata: r.metadata, action: r.action, priority: r.priority })])
        );
        setRules([...fetchedRules, ...localTemporaryRules]);
      }

      if (activeRoleId === roleId) closeRoleEditor();
      showSnackbar('success', `"${roleName}" has been deleted`);
    } catch (error) {
      console.error('❌ Error deleting rule:', error);
    } finally {
      setIsDeleting(false);
      setIsDeleteConfirmOpen(false);
      setDeleteTargetRoleId(null);
      setDeleteTargetRoleName('');
    }
  };

  const handlePermissionCellToggle = (roleId: string, field: PermissionField) => {
    const apiPerm = uiToApiPermission[field];
    if (!apiPerm) return;

    setRules(prev =>
      prev.map(rule => {
        const scope = parseScope(rule.scope);
        if (!scope || scope.roleId !== roleId) return rule;

        const metadata = parseMetadata(rule.metadata);
        if (!metadata) return rule;

        const hasPermission = metadata.permissions.includes(apiPerm);
        const updatedPermissions = hasPermission ? metadata.permissions.filter(p => p !== apiPerm) : [...metadata.permissions, apiPerm];

        return { ...rule, metadata: JSON.stringify({ ...metadata, permissions: updatedPermissions }) };
      })
    );
  };

  const handleDataScopeToggle = (roleId: string) => {
    setRules(prev =>
      prev.map(rule => {
        const scope = parseScope(rule.scope);
        if (!scope || scope.roleId !== roleId) return rule;

        const metadata = parseMetadata(rule.metadata);
        if (!metadata) return rule;

        const newAccessScope = metadata.accessScope === 'all_tickets' ? 'my_tickets' : 'all_tickets';
        return { ...rule, metadata: JSON.stringify({ ...metadata, accessScope: newAccessScope }) };
      })
    );
  };

  const handleAddRolesApply = () => {
    if (selectedRolesToAdd.length === 0) {
      setIsAddRolesDrawerOpen(false);
      return;
    }

    setRules(prev => {
      const existingRoleIds = new Set<string>();
      for (const rule of prev) {
        const scope = parseScope(rule.scope);
        if (scope) existingRoleIds.add(scope.roleId);
      }

      const nextRules = [...prev];
      let nextPriority = Math.max(...prev.map(r => r.priority), 0) + 1;

      selectedRolesToAdd.forEach(roleId => {
        if (existingRoleIds.has(roleId)) return;

        nextRules.push({
          id: crypto.randomUUID(),
          ticketTypeId,
          ruleType: 1,
          scope: JSON.stringify({ roleId }),
          condition: '',
          action: 'allow',
          targetEntityType: 'type',
          metadata: JSON.stringify({ accessScope: 'my_tickets', permissions: [] }),
          priority: nextPriority,
          isActive: true,
          configurationVersion: 1,
          createdAt: new Date().toISOString(),
          updatedAt: '',
        });
        existingRoleIds.add(roleId);
        nextPriority += 1;
      });

      return nextRules;
    });

    setSelectedRolesToAdd([]);
    setIsAddRolesDrawerOpen(false);
  };

  const handleOpenAddRolesDrawer = () => {
    const existingRoleIds: string[] = [];
    for (const rule of rules) {
      const scope = parseScope(rule.scope);
      if (scope) existingRoleIds.push(scope.roleId);
    }
    setSelectedRolesToAdd(existingRoleIds);
    setIsAddRolesDrawerOpen(true);
  };

  const handlePublish = async () => {
    setIsPublishConfirmOpen(false);
    setIsPublishing(true);

    try {
      let addedCount = 0;
      let updatedCount = 0;

      const rolesMap = new Map(roles.map(r => [r.id, r.name]));

      // Build list of actionable rules (skip unchanged existing ones)
      const actionableRules = rules.filter(rule => {
        const isExisting = savedRuleIdsRef.current.has(rule.id);
        if (!isExisting) return true;
        const original = savedRulesSnapshotRef.current.get(rule.id);
        const current = JSON.stringify({ scope: rule.scope, metadata: rule.metadata, action: rule.action, priority: rule.priority });
        return original !== current;
      });

      setPublishProgress({ current: 0, total: actionableRules.length, currentRoleName: '' });

      const BATCH_SIZE = 3;
      let completed = 0;

      for (let batchStart = 0; batchStart < actionableRules.length; batchStart += BATCH_SIZE) {
        const batch = actionableRules.slice(batchStart, batchStart + BATCH_SIZE);
        const batchNames = batch.map(rule => {
          const scope = parseScope(rule.scope);
          return scope ? (rolesMap.get(scope.roleId) ?? 'Unknown') : 'Unknown';
        });

        setPublishProgress({
          current: completed,
          total: actionableRules.length,
          currentRoleName: `Processing ${batchNames.join(', ')}...`,
        });

        await Promise.all(
          batch.map(async rule => {
            const isExisting = savedRuleIdsRef.current.has(rule.id);

            if (isExisting) {
              const updateRequest: UpdateTicketTypeRuleRequest = {
                ruleType: rule.ruleType as number,
                scope: rule.scope,
                condition: rule.condition ?? null,
                action: rule.action,
                targetEntityType: rule.targetEntityType,
                targetEntityId: rule.targetEntityId ?? null,
                metadata: rule.metadata,
                priority: rule.priority,
                isActive: rule.isActive ?? true,
              };
              await accessControlApi.updateRule(ticketTypeId, rule.id, updateRequest);
              updatedCount += 1;
            } else {
              const createRequest: CreateTicketTypeRuleRequest = {
                ruleType: rule.ruleType as number,
                scope: rule.scope,
                condition: null,
                action: rule.action,
                targetEntityType: rule.targetEntityType,
                targetEntityId: rule.targetEntityId,
                metadata: rule.metadata,
                priority: rule.priority,
              };
              await accessControlApi.createRule(ticketTypeId, createRequest);
              addedCount += 1;
            }
          })
        );

        completed += batch.length;
        setPublishProgress({
          current: completed,
          total: actionableRules.length,
          currentRoleName: `Processing ${batchNames.join(', ')}...`,
        });
      }

      console.log('✅ All rules published successfully');
      setPublishedCount({ added: addedCount, updated: updatedCount });
      setIsSuccessDialogOpen(true);
      // Re-fetch to sync local state with backend, resetting dirty tracking
      await fetchRules();
    } catch (error) {
      console.error('❌ Error publishing rules:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to publish rules. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  const renderAccessPill = (roleId: string, field: PermissionField, value: AccessValue) => {
    const config = getValueChipStyles(value);
    return (
      <Tooltip title={config.label}>
        <IconButton
          size='small'
          onClick={() => handlePermissionCellToggle(roleId, field)}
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
      { field: 'roleName', headerName: 'Role', flex: 1.2, minWidth: 180 },
      ...permissionColumns.map(({ field, headerName, minWidth }) => ({
        field,
        headerName,
        flex: 0.8,
        minWidth,
        sortable: false,
        filterable: false,
        renderCell: params => renderAccessPill(params.row.roleId, field, params.row[field]),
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
              onClick={() => handleDataScopeToggle(params.row.roleId)}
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
              <IconButton aria-label='project-menu' sx={{ width: '34px' }} onClick={event => handleActionsMenuOpen(event, params.row.roleId)}>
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
      {isLoadingRules || isLoadingRoles || gridRows.length > 0 ? (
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
                  {/* {JSON.stringify(rules)} */}
                  <StyledDataGrid
                    rows={gridRows}
                    getRowId={row => row.roleId}
                    columns={ruleColumns}
                    density={density}
                    onDensityChange={newDensity => setDensity(newDensity)}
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
                    <Button
                      variant='text'
                      color='inherit'
                      onClick={() => {
                        if (hasUnsavedChanges) {
                          setPendingNavigation(() => () => router.back());
                          setIsUnsavedDialogOpen(true);
                        } else {
                          router.back();
                        }
                      }}
                    >
                      Cancel
                    </Button>
                    <Button variant='outlined' color='primary' disabled={!hasUnsavedChanges}>
                      Save Draft
                    </Button>
                    <Button variant='contained' color='success' disabled={!hasUnsavedChanges || isPublishing} onClick={() => setIsPublishConfirmOpen(true)}>
                      {isPublishing ? 'Publishing...' : 'Publish'}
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
                  getOptionLabel={option => option.name}
                  value={roles.filter(role => selectedRolesToAdd.includes(role.id))}
                  onChange={(_, value) => setSelectedRolesToAdd(value.map(role => role.id))}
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
        isOpen={Boolean(activeRoleId && draftRole)}
        onClose={closeRoleEditor}
        title={draftRole?.roleName ?? 'Role Permissions'}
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
                        {(['Own', 'All'] as const).map(scope => (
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
        {/* <MenuItem
          onClick={() => {
            if (selectedActionRoleId) {
              handleCloneRule(selectedActionRoleId);
            }
            handleActionsMenuClose();
          }}
        >
          Clone
        </MenuItem> */}
        {/* <MenuItem
          onClick={() => {
            if (selectedActionRoleId) {
              openRoleEditor(selectedActionRoleId);
            }
            handleActionsMenuClose();
          }}
        >
          Edit
        </MenuItem> */}
        <MenuItem
          onClick={() => {
            if (selectedActionRoleId) {
              const roleName = gridRows.find(r => r.roleId === selectedActionRoleId)?.roleName ?? '';
              setDeleteTargetRoleId(selectedActionRoleId);
              setDeleteTargetRoleName(roleName);
              setIsDeleteConfirmOpen(true);
            }
            handleActionsMenuClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <CustomDialog
        isOpen={isPublishConfirmOpen}
        onClose={() => setIsPublishConfirmOpen(false)}
        icon={faCloudArrowUp}
        iconBackgroundColor='primary.main'
        title='Publish Rules'
        content={publishConfirmMessage}
        button1Text='Cancel'
        button2Text='Publish'
        Button1={() => setIsPublishConfirmOpen(false)}
        Button2={handlePublish}
      />

      <Dialog
        open={isPublishing}
        PaperProps={{
          sx: {
            borderRadius: 3,
            minWidth: 400,
            maxWidth: 460,
            p: 4,
            textAlign: 'center',
          },
        }}
      >
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5, p: 0 }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: '16px',
              backgroundColor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 32, color: '#fff' }} />
          </Box>
          <Typography variant='h6' fontWeight={700}>
            Publishing Rules
          </Typography>
          <Box sx={{ width: '100%' }}>
            <LinearProgress
              variant='determinate'
              value={publishProgress.total > 0 ? (publishProgress.current / publishProgress.total) * 100 : 0}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: theme => theme.palette.mode === 'dark' ? 'grey.800' : 'grey.200',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                },
              }}
            />
          </Box>
          <Typography variant='body2' color='text.secondary'>
            {publishProgress.currentRoleName || 'Preparing...'}
          </Typography>
          <Typography variant='caption' color='text.disabled'>
            {publishProgress.current} of {publishProgress.total} rule(s) processed
          </Typography>
        </DialogContent>
      </Dialog>

      <CustomDialog
        isOpen={isSuccessDialogOpen}
        onClose={() => setIsSuccessDialogOpen(false)}
        icon={faCheckCircle}
        iconBackgroundColor='success.main'
        title='Rules Published'
        content={(() => {
          const parts: string[] = [];
          if (publishedCount.added > 0) parts.push(`${publishedCount.added} added`);
          if (publishedCount.updated > 0) parts.push(`${publishedCount.updated} updated`);
          return `${parts.join(' and ')} access control rule(s) have been successfully published.`;
        })()}
        button1Text='OK'
        Button1={() => setIsSuccessDialogOpen(false)}
      />

      <CustomDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setDeleteTargetRoleId(null);
          setDeleteTargetRoleName('');
        }}
        icon={faTimesCircle}
        iconBackgroundColor='error.main'
        title='Delete Rule'
        content={`Are you sure you want to delete "${deleteTargetRoleName}"?`}
        button1Text='Cancel'
        button2Text='Yes'
        Button1={() => {
          setIsDeleteConfirmOpen(false);
          setDeleteTargetRoleId(null);
          setDeleteTargetRoleName('');
        }}
        Button2={() => {
          if (deleteTargetRoleId) {
            handleDeleteRule(deleteTargetRoleId);
          }
        }}
      />

      <CustomDialog
        isOpen={isUnsavedDialogOpen}
        onClose={() => {
          setIsUnsavedDialogOpen(false);
          setPendingNavigation(null);
        }}
        icon={faTimesCircle}
        iconBackgroundColor='warning.main'
        title='Unsaved Changes'
        content='You have unsaved changes. Are you sure you want to leave? Your changes will be lost.'
        button1Text='Cancel'
        button2Text='Leave'
        Button1={() => {
          setIsUnsavedDialogOpen(false);
          setPendingNavigation(null);
        }}
        Button2={() => {
          setIsUnsavedDialogOpen(false);
          if (pendingNavigation) pendingNavigation();
          setPendingNavigation(null);
        }}
      />
    </>
  );
};
