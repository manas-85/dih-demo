'use client';

import { type MouseEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

// MUI components
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import type { GridColDef } from '@mui/x-data-grid';
import type { GridDensity } from '@mui/x-data-grid';
import { GridColumnMenu, type GridColumnMenuItemProps, type GridColumnMenuProps } from '@mui/x-data-grid-premium';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import Groups2RoundedIcon from '@mui/icons-material/Groups2Rounded';

// Third-party
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faCheckCircle, faTimesCircle, faUsersMedical, faEllipsisStrokeVertical, faCloudArrowUp } from '@fortawesome/pro-light-svg-icons';

// Project
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid, formatExportTimestamp } from '@/custom-components/reusable-functions/functions';
import { createExcelPreProcess, createExcelPostProcess } from '@/lib/utils/excel-export-helpers';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useLoadingDelay, useFilterPanel } from '@/custom-hooks';
import { Scrollbar } from '@/components/scrollbar';
import { useUI } from '@/lib/hooks/use-ui';
import CustomDrawer from '@/custom-components/custom-drawer/custom-drawer';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { indigo } from '@/theme/colors';
import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { RuleType, CreateTicketTypeRuleRequest, UpdateTicketTypeRuleRequest } from '@/types/ticket-type-rules';
import type { TicketTypeRule } from '@/types/ticket-type-rules';
import { rolesApi } from '@/app/api/roles';
import type { RoleDTO } from '@/types/role';

/**
 * Module: Ticket Rules Permission Tab
 * Manages role-based access rules for a ticket type, including local draft edits,
 * publish/delete actions, and unsaved-change guards.
 */

/** Input contract for the RBAC tab bound to a specific ticket type. */
interface TicketRulesPermissionProps {
  ticketTypeId: string;
  ticketTypeName: string;
  /** Callback fired when local draft state becomes dirty/clean relative to backend */
  onDirtyChange?: (dirty: boolean) => void;
}

type AccessValue = 'allow' | 'deny';
type PermissionField = 'create' | 'edit' | 'delete';

/** UI-friendly representation of role permissions for DataGrid display and editing */
interface RoleRule {
  roleId: string;
  roleName: string;
  create: AccessValue;
  edit: AccessValue;
  delete: AccessValue;
  /** Data visibility scope: 'All' = all_tickets, 'Own' = my_tickets */
  dataScope: 'All' | 'Own';
  priority: number;
  /** Flag for temporary roles not yet persisted to backend */
  isNewlyCreated?: boolean;
  /** Flag for soft-deleted roles pending backend sync */
  isDeleted?: boolean;
}

// Toggle mapping for permission pills — clicking "allow" switches to "deny" and vice versa
const valueCycle: Record<AccessValue, AccessValue> = {
  allow: 'deny',
  deny: 'allow',
};

const permissionColumns: Array<{ field: PermissionField; headerName: string; minWidth: number }> = [
  { field: 'create', headerName: 'Create', minWidth: 145 },
  { field: 'edit', headerName: 'Edit', minWidth: 145 },
  { field: 'delete', headerName: 'Delete', minWidth: 145 },
];

const isPermissionField = (field: string): field is PermissionField => permissionColumns.some(column => column.field === field);

interface BulkPermissionColumnMenuItemProps extends GridColumnMenuItemProps {
  icon: ReactNode;
  label: string;
  onApply: (field: PermissionField) => void;
}

const BulkPermissionColumnMenuItem = ({ colDef, icon, label, onApply, onClick }: BulkPermissionColumnMenuItemProps) => {
  const field = colDef.field;
  if (!isPermissionField(field)) return null;

  return (
    <MenuItem
      onClick={event => {
        onApply(field);
        onClick(event);
      }}
    >
      <Box component='span' sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 20, mr: 1.5 }}>
        {icon}
      </Box>
      {label}
    </MenuItem>
  );
};

interface BulkDataScopeColumnMenuItemProps extends GridColumnMenuItemProps {
  icon: ReactNode;
  label: string;
  onApply: () => void;
}

const BulkDataScopeColumnMenuItem = ({ colDef, icon, label, onApply, onClick }: BulkDataScopeColumnMenuItemProps) => {
  if (colDef.field !== 'dataScope') return null;

  return (
    <MenuItem
      onClick={event => {
        onApply();
        onClick(event);
      }}
    >
      <Box component='span' sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 20, mr: 1.5 }}>
        {icon}
      </Box>
      {label}
    </MenuItem>
  );
};

interface PermissionColumnMenuProps extends GridColumnMenuProps {
  onSetAllAllowed: (field: PermissionField) => void;
  onSetAllDenied: (field: PermissionField) => void;
  onSetAllDataScopeAll: () => void;
  onSetAllDataScopeOwn: () => void;
}

const PermissionColumnMenu = ({ onSetAllAllowed, onSetAllDenied, onSetAllDataScopeAll, onSetAllDataScopeOwn, slots, slotProps, ...props }: PermissionColumnMenuProps) => (
  <GridColumnMenu
    {...props}
    slots={{
      ...slots,
      columnMenuSetAllAllowedItem: BulkPermissionColumnMenuItem,
      columnMenuSetAllDeniedItem: BulkPermissionColumnMenuItem,
      columnMenuSetAllViewAllItem: BulkDataScopeColumnMenuItem,
      columnMenuSetAllViewOwnItem: BulkDataScopeColumnMenuItem,
    }}
    slotProps={{
      ...slotProps,
      columnMenuSetAllAllowedItem: {
        displayOrder: 1,
        label: 'Set all Allowed',
        icon: <FontAwesomeIcon icon={faCheckCircle} fontSize='16px' />,
        onApply: onSetAllAllowed,
      },
      columnMenuSetAllDeniedItem: {
        displayOrder: 2,
        label: 'Set all Denied',
        icon: <FontAwesomeIcon icon={faTimesCircle} fontSize='16px' />,
        onApply: onSetAllDenied,
      },
      columnMenuSetAllViewAllItem: {
        displayOrder: 3,
        label: 'Set all All',
        icon: <Groups2RoundedIcon sx={{ fontSize: 16 }} />,
        onApply: () => onSetAllDataScopeAll(),
      },
      columnMenuSetAllViewOwnItem: {
        displayOrder: 4,
        label: 'Set all Own',
        icon: <PersonRoundedIcon sx={{ fontSize: 16 }} />,
        onApply: () => onSetAllDataScopeOwn(),
      },
    }}
  />
);

// Pre-created icon elements — avoids re-creating JSX on every call [M3]
// Pre-created icon elements — avoids re-creating JSX on every render for performance
const AllowIcon = <FontAwesomeIcon icon={faCheckCircle} fontSize='24px' />;
const DenyIcon = <FontAwesomeIcon icon={faTimesCircle} fontSize='24px' />;
const AllScopeIcon = <Groups2RoundedIcon sx={{ fontSize: 16 }} />;
const OwnScopeIcon = <PersonRoundedIcon sx={{ fontSize: 16 }} />;

// Style tokens lifted to module scope for performance and consistency
const VALUE_STYLES = {
  allow: { icon: AllowIcon, color: 'success.main', backgroundColor: 'rgba(60,177,121,0.14)', borderColor: 'rgba(60,177,121,0.45)', label: 'Allowed' },
  deny: { icon: DenyIcon, color: 'error.main', backgroundColor: 'rgba(237,75,92,0.14)', borderColor: 'rgba(237,75,92,0.45)', label: 'Denied' },
} as const;

const getValueChipStyles = (value: AccessValue) => VALUE_STYLES[value];

const getDataScopeChipIcon = (scope: string) => (scope === 'All' ? AllScopeIcon : OwnScopeIcon);

const ACCESS_PILL_SX = {
  allow: {
    width: 28,
    height: 28,
    '& svg path': { fill: (theme: any) => theme.palette.success.main },
    '&:hover': { backgroundColor: 'action.hover' },
  },
  deny: {
    width: 28,
    height: 28,
    '& svg path': { fill: (theme: any) => theme.palette.error.main },
    '&:hover': { backgroundColor: 'action.hover' },
  },
} as const;

const DRAFT_PERMISSION_SX = {
  allow: {
    width: 28,
    height: 28,
    color: VALUE_STYLES.allow.color,
    backgroundColor: VALUE_STYLES.allow.backgroundColor,
    border: `1px solid ${VALUE_STYLES.allow.borderColor}`,
    '&:hover': { backgroundColor: VALUE_STYLES.allow.backgroundColor },
  },
  deny: {
    width: 28,
    height: 28,
    color: VALUE_STYLES.deny.color,
    backgroundColor: VALUE_STYLES.deny.backgroundColor,
    border: `1px solid ${VALUE_STYLES.deny.borderColor}`,
    '&:hover': { backgroundColor: VALUE_STYLES.deny.backgroundColor },
  },
} as const;

const DATA_SCOPE_CHIP_SX = {
  all: {
    minWidth: 68,
    borderRadius: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    color: 'common.white',
    '& .MuiChip-icon': { color: 'common.white' },
    backgroundColor: 'primary.main',
    border: (theme: any) => `1px solid ${theme.palette.primary.main}`,
    '&:hover': { backgroundColor: 'primary.dark' },
  },
  own: {
    minWidth: 68,
    borderRadius: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    color: 'text.primary',
    '& .MuiChip-icon': { color: 'text.primary' },
    backgroundColor: 'transparent',
    border: (theme: any) => `1px solid ${theme.palette.grey[300]}`,
    '&:hover': { backgroundColor: 'action.hover' },
  },
} as const;

const PUBLISH_DIALOG_PAPER_SX = {
  borderRadius: 3,
  minWidth: 400,
  maxWidth: 460,
  p: 4,
  textAlign: 'center' as const,
};

const PUBLISH_DIALOG_CONTENT_SX = {
  display: 'flex',
  flexDirection: 'column' as const,
  alignItems: 'center',
  gap: 2.5,
  p: 0,
};

const PUBLISH_ICON_BOX_SX = {
  width: 72,
  height: 72,
  borderRadius: '16px',
  backgroundColor: 'primary.main',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const DRAWER_SCOPE_CHIP_SX = {
  active: {
    minWidth: 58,
    borderRadius: '999px',
    fontWeight: 600,
    color: 'common.white',
    '& .MuiChip-icon': { color: 'common.white' },
    backgroundColor: 'primary.main',
    border: (theme: any) => `1px solid ${theme.palette.primary.main}`,
    '&:hover': { backgroundColor: 'primary.dark' },
  },
  inactive: {
    minWidth: 58,
    borderRadius: '999px',
    fontWeight: 600,
    color: 'text.primary',
    '& .MuiChip-icon': { color: 'text.primary' },
    backgroundColor: 'transparent',
    border: (theme: any) => `1px solid ${theme.palette.grey[300]}`,
    '&:hover': { backgroundColor: 'action.hover' },
  },
} as const;

const DATAGRID_INITIAL_STATE = {
  pagination: {
    paginationModel: {
      pageSize: 100,
    },
  },
};

const GRID_WRAPPER_SX = { margin: '0 auto' };
const CARD_SX = { mt: '16px !important' };
const EMPTY_STATE_CARD_SX = { borderRadius: 2, mt: 2, height: 'calc(100dvh - 176px)', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const AUTOCOMPLETE_SX = { '& .MuiFilledInput-root': { paddingBottom: '12px !important', paddingTop: '12px !important' } };
const DRAWER_FOOTER_SX = { mt: 'auto', pt: 1.5, borderTop: (theme: Theme) => `1px solid ${theme.palette.divider}` };

// Mapping: UI permission field ↔ API permission type
// "view" is not user-toggled and is derived from accessScope
const uiToApiPermission: Record<PermissionField, string> = { create: 'create', edit: 'edit', delete: 'delete' };
const apiToUiPermission: Record<string, PermissionField | undefined> = { create: 'create', edit: 'edit', delete: 'delete' };

// Backend derives visibility from access scope, so "view" must always be present
// for ticket-scoped RBAC rules regardless of which granular actions are toggled
const ensureViewPermission = (accessScope: string, permissions: string[]): string[] => {
  const unique = Array.from(new Set(permissions));
  if (accessScope === 'my_tickets' || accessScope === 'all_tickets') {
    return unique.includes('view') ? unique : [...unique, 'view'];
  }
  return unique;
};

// Safe JSON parsers for API rule fields — return null on malformed data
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

/** Serialise the fields we track for dirty-checking */
const snapshotRule = (rule: TicketTypeRule): string =>
  JSON.stringify({ scope: rule.scope, metadata: rule.metadata, action: rule.action, priority: rule.priority });

/** True when a saved rule's tracked fields differ from its backend snapshot */
const isRuleModified = (rule: TicketTypeRule, snapshotMap: Map<string, string>): boolean => {
  const original = snapshotMap.get(rule.id);
  return !!original && snapshotRule(rule) !== original;
};

/** Safely extract TicketTypeRule[] from various API response shapes */
const normalizeRulesResponse = (response: unknown): TicketTypeRule[] => {
  if (Array.isArray(response)) return response;
  if (response && typeof response === 'object') {
    const obj = response as Record<string, unknown>;
    if (Array.isArray(obj.rules)) return obj.rules as TicketTypeRule[];
    if (Array.isArray(obj.data)) return obj.data as TicketTypeRule[];
  }
  return [];
};

/**
 * Displays and edits RBAC permission rules for a specific ticket type.
 * Supports optimistic local edits with publish-time synchronization to the backend.
 */
export const TicketRulesPermission = ({ ticketTypeId, ticketTypeName, onDirtyChange }: TicketRulesPermissionProps) => {
  // ── Local State and UI Context ─────────────────────────────────────────────
  const { showSnackbar } = useUI();
  const router = useRouter();
  const [density, setDensity] = useState<GridDensity>('standard');
  const [rules, setRules] = useState<TicketTypeRule[]>([]);
  const [isLoadingRules, setIsLoadingRules] = useState(false);
  const [rulesError, setRulesError] = useState<string | null>(null);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);
  const [isAddRolesDrawerOpen, setIsAddRolesDrawerOpen] = useState(false);
  const [selectedRolesToAdd, setSelectedRolesToAdd] = useState<string[]>([]);
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);
  const [actionsAnchorEl, setActionsAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedActionRoleId, setSelectedActionRoleId] = useState<string | null>(null);
  const [selectedActionRoleName, setSelectedActionRoleName] = useState<string>('');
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
  const hoveredRowRef = useRef<HTMLElement | null>(null);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1201));
  const loading = useLoadingDelay(1000);
  const isDark = theme.palette.mode === 'dark';
  const { filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl, isFilterActive, setFilterActive } = useFilterPanel();
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [roleSearchText, setRoleSearchText] = useState('');
  const componentAbortRef = useRef<AbortController>(new AbortController());

  // ── Lifecycle Guard ────────────────────────────────────────────────────────
  // Cleanup: abort any pending requests when component unmounts
  useEffect(() => {
    const controller = componentAbortRef.current;
    return () => controller.abort();
  }, []);

  // ── Derived Data and Memoized Styling ─────────────────────────────────────
  // Create lookup map for role ID → role name for UI display
  const rolesMap = useMemo(() => new Map(roles.map(r => [r.id, r.name])), [roles]);

  const progressBarSx = useMemo(
    () => ({
      height: 8,
      borderRadius: 4,
      backgroundColor: isDark ? 'grey.800' : 'grey.200',
      '& .MuiLinearProgress-bar': { borderRadius: 4 },
    }),
    [isDark]
  );

  const wrapperStyle = useMemo(
    () => ({
      height: tabletSize ? 'calc(100dvh - 230px)' : 'calc(100dvh - 238px)',
      width: '100%' as const,
    }),
    [tabletSize]
  );

  const dataGridSx = useMemo(
    () => ({
      ...dataGridStylesListView,
      '& .MuiDataGrid-cell--pinnedRight': {
        backgroundColor: isDark ? 'neutral.900' : 'common.white',
        outline: 'transparent',
      },
      '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered': {
        backgroundColor: `${isDark ? theme.palette.neutral![800] : indigo.lightest} !important`,

        '& .MuiDataGrid-cell--pinnedRight': {
          backgroundColor: `${isDark ? theme.palette.neutral![800] : indigo.lightest} !important`,
        },
      },
      '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedRight': {
        backgroundColor: isDark ? theme.palette.neutral![900] : theme.palette.neutral![100],
        outline: 'transparent',
      },
    }),
    [isDark, theme]
  );

  // ── Data Fetching ──────────────────────────────────────────────────────────
  const fetchRules = useCallback(
    async (signal?: AbortSignal) => {
      if (!ticketTypeId) return;

      setIsLoadingRules(true);
      setRulesError(null);

      try {
        const response = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Rbac.toString() });
        if (signal?.aborted) return;

        const data = normalizeRulesResponse(response);
        // Track which rules exist on backend for dirty checking
        savedRuleIdsRef.current = new Set(data.map(r => r.id));
        savedRulesSnapshotRef.current = new Map(data.map((r: TicketTypeRule) => [r.id, snapshotRule(r)]));
        setRules(data);
      } catch (error) {
        if (signal?.aborted) return;
        const message = error instanceof Error ? error.message : 'Failed to fetch ticket rules';
        console.error('❌ Error fetching ticket rules:', error);
        setRulesError(message);
        showSnackbar('error', message);
      } finally {
        if (!signal?.aborted) setIsLoadingRules(false);
      }
    },
    [ticketTypeId]
  );

  // Fetch rules on component mount and when fetchRules dependencies change
  useEffect(() => {
    const controller = new AbortController();
    fetchRules(controller.signal);
    return () => controller.abort();
  }, [fetchRules]);

  const fetchRoles = useCallback(async (signal?: AbortSignal) => {
    setIsLoadingRoles(true);
    setRolesError(null);

    try {
      const data = await rolesApi.getRoles();
      if (signal?.aborted) return;

      setRoles(data);
    } catch (error) {
      if (signal?.aborted) return;
      const message = error instanceof Error ? error.message : 'Failed to fetch roles';
      console.error('❌ Error fetching roles:', error);
      setRolesError(message);
      showSnackbar('error', message);
    } finally {
      if (!signal?.aborted) setIsLoadingRoles(false);
    }
  }, []);

  // Fetch available roles for autocomplete on component mount
  useEffect(() => {
    const controller = new AbortController();
    fetchRoles(controller.signal);
    return () => controller.abort();
  }, [fetchRoles]);

  // ── Change Detection and Navigation Safety ─────────────────────────────────
  // Track whether local state has diverged from backend
  const hasUnsavedChanges = useMemo(() => {
    if (savedRuleIdsRef.current.size === 0 && rules.length === 0) return false;
    // Any temporary (not saved to backend) rules?
    const hasTemporaryRules = rules.some(r => !savedRuleIdsRef.current.has(r.id));
    if (hasTemporaryRules) return true;
    // Check if any saved rule's metadata, scope, action, or priority changed locally
    if (rules.some(r => isRuleModified(r, savedRulesSnapshotRef.current))) return true;
    return false;
  }, [rules]);

  // Build dynamic publish confirmation message based on pending changes
  const publishConfirmMessage = useMemo(() => {
    if (rolesMap.size === 0) return '';

    const newRoleNames: string[] = [];
    const updatedRoleNames: string[] = [];

    // Group rules by roleId in a single pass
    const rulesByRole = new Map<string, TicketTypeRule[]>();
    for (const rule of rules) {
      const scope = parseScope(rule.scope);
      if (!scope) continue;
      const group = rulesByRole.get(scope.roleId);
      if (group) group.push(rule);
      else rulesByRole.set(scope.roleId, [rule]);
    }

    for (const [roleId, roleRules] of rulesByRole) {
      const roleName = rolesMap.get(roleId) ?? roleId;
      const isNew = roleRules.some(r => !savedRuleIdsRef.current.has(r.id));
      const isModified = roleRules.some(r => isRuleModified(r, savedRulesSnapshotRef.current));

      if (isNew) newRoleNames.push(roleName);
      else if (isModified) updatedRoleNames.push(roleName);
    }

    const parts: string[] = [];
    if (newRoleNames.length > 0) parts.push(`add ${newRoleNames.join(', ')}`);
    if (updatedRoleNames.length > 0) parts.push(`update ${updatedRoleNames.join(', ')}`);

    if (parts.length === 0) return 'No changes to publish.';
    return `Are you sure you want to ${parts.join(' and ')} access control rule(s)? This action will create/update the rules in the system.`;
  }, [rules, rolesMap]);

  const publishSuccessMessage = useMemo(() => {
    const parts: string[] = [];
    if (publishedCount.added > 0) parts.push(`${publishedCount.added} added`);
    if (publishedCount.updated > 0) parts.push(`${publishedCount.updated} updated`);
    return `${parts.join(' and ')} access control rule(s) have been successfully published.`;
  }, [publishedCount]);

  // Notify parent component when dirty state changes (for navigation guards)
  useEffect(() => {
    onDirtyChange?.(hasUnsavedChanges);
  }, [hasUnsavedChanges, onDirtyChange]);

  // Browser beforeunload guard — prevent accidental navigation away from unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Derive display rows from API-format rules + roles lookup
  // Transform backend TicketTypeRule[] into UI-friendly RoleRule[] for DataGrid
  const gridRows = useMemo<RoleRule[]>(() => {
    if (rolesMap.size === 0) return [];

    // Group API rules by roleId since each role can have multiple permission rules
    const grouped = new Map<string, TicketTypeRule[]>();

    for (const rule of rules) {
      const scope = parseScope(rule.scope);
      if (!scope) continue;
      if (!grouped.has(scope.roleId)) grouped.set(scope.roleId, []);
      grouped.get(scope.roleId)!.push(rule);
    }

    // Convert grouped API rules to UI display format
    const rows: RoleRule[] = [];
    for (const [roleId, apiRules] of grouped) {
      // Start with deny-all defaults
      const row: RoleRule = {
        roleId,
        roleName: rolesMap.get(roleId) ?? roleId,
        create: 'deny',
        edit: 'deny',
        delete: 'deny',
        dataScope: 'Own',
        priority: Math.min(...apiRules.map(r => r.priority)),
      };

      // Overlay permissions from API rules
      for (const apiRule of apiRules) {
        const metadata = parseMetadata(apiRule.metadata || '');
        if (!metadata) continue;

        row.dataScope = metadata.accessScope === 'all_tickets' ? 'All' : 'Own';

        // Convert API permission strings to UI field toggles
        for (const perm of metadata.permissions) {
          const uiField = apiToUiPermission[perm];
          if (uiField) row[uiField] = 'allow';
        }
      }

      rows.push(row);
    }

    // // Prepend "Set All" row if there are roles
    // if (rows.length > 0) {
    //   rows.unshift({
    //     roleId: '__set_all__',
    //     roleName: 'Set All',
    //     create: rows.every(r => r.create === 'allow') ? 'allow' : 'deny',
    //     edit: rows.every(r => r.edit === 'allow') ? 'allow' : 'deny',
    //     delete: rows.every(r => r.delete === 'allow') ? 'allow' : 'deny',
    //     view: rows.every(r => r.view === 'allow') ? 'allow' : 'deny',
    //     review: rows.every(r => r.review === 'allow') ? 'allow' : 'deny',
    //     dataScope: rows.every(r => r.dataScope === 'All') ? 'All' : 'Own',
    //     priority: 0,
    //   });
    // }

    return rows;
  }, [rules, rolesMap]);

  const filteredGridRows = useMemo(() => {
    const query = roleSearchText.trim().toLowerCase();
    if (!query) return gridRows;

    return gridRows.filter(row => row.roleName.toLowerCase().includes(query));
  }, [gridRows, roleSearchText]);

  // ── Interaction Handlers ───────────────────────────────────────────────────
  const closeRoleEditor = () => {
    setActiveRoleId(null);
    setDraftRole(null);
  };

  const handleDraftPermissionToggle = (key: keyof Pick<RoleRule, 'create' | 'edit' | 'delete'>) => {
    setDraftRole(prev => {
      if (!prev) return prev;
      return { ...prev, [key]: valueCycle[prev[key]] };
    });
  };

  const saveRolePermissions = () => {
    if (!draftRole) return;

    // Build permissions array from draft toggles
    const permissions: string[] = [];
    if (draftRole.create === 'allow') permissions.push('create');
    if (draftRole.edit === 'allow') permissions.push('edit');
    if (draftRole.delete === 'allow') permissions.push('delete');

    const accessScope = draftRole.dataScope === 'All' ? 'all_tickets' : 'my_tickets';
    // Keep payloads compliant with the access-scope contract before persisting draft edits
    const nextPermissions = ensureViewPermission(accessScope, permissions);

    setRules(prev =>
      prev.map(rule => {
        const scope = parseScope(rule.scope);
        if (!scope || scope.roleId !== draftRole.roleId) return rule;
        return { ...rule, metadata: JSON.stringify({ accessScope, permissions: nextPermissions }), priority: draftRole.priority };
      })
    );

    closeRoleEditor();
  };

  const isActionsMenuOpen = Boolean(actionsAnchorEl);

  const handleActionsMenuOpen = useCallback((event: MouseEvent<HTMLElement>, roleId: string, roleName: string) => {
    setActionsAnchorEl(event.currentTarget);
    setSelectedActionRoleId(roleId);
    setSelectedActionRoleName(roleName);
    // Keep the row visually highlighted while actions menu is open
    const row = (event.currentTarget as HTMLElement).closest<HTMLElement>('.MuiDataGrid-row');
    if (row) {
      row.classList.add('Mui-hovered');
      hoveredRowRef.current = row;
    }
  }, []);

  const handleActionsMenuClose = useCallback(() => {
    if (hoveredRowRef.current) {
      hoveredRowRef.current.classList.remove('Mui-hovered');
      hoveredRowRef.current = null;
    }
    setActionsAnchorEl(null);
    setSelectedActionRoleId(null);
    setSelectedActionRoleName('');
  }, []);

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

        // Fetch latest backend state and merge with remaining temporary rules
        const response = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Rbac.toString() });
        const fetchedRules = normalizeRulesResponse(response);

        savedRuleIdsRef.current = new Set(fetchedRules.map(r => r.id));
        savedRulesSnapshotRef.current = new Map(fetchedRules.map(r => [r.id, snapshotRule(r)]));
        setRules([...fetchedRules, ...localTemporaryRules]);
      }

      if (activeRoleId === roleId) closeRoleEditor();
      showSnackbar('success', `"${roleName}" has been deleted`);
    } catch (error) {
      console.error('❌ Error deleting rule:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to delete rule. Please try again.');
    } finally {
      setIsDeleting(false);
      setIsDeleteConfirmOpen(false);
      setDeleteTargetRoleId(null);
      setDeleteTargetRoleName('');
    }
  };

  const handleTrashSelected = useCallback(() => {
    if (selectedRowIds.length === 0) return;
    const roleName = selectedRowIds.length === 1
      ? (gridRows.find(r => r.roleId === selectedRowIds[0])?.roleName ?? '')
      : `${selectedRowIds.length} roles`;
    setDeleteTargetRoleId('__bulk__');
    setDeleteTargetRoleName(roleName);
    setIsDeleteConfirmOpen(true);
  }, [selectedRowIds, gridRows]);

  const handleBulkDeleteRoles = useCallback(async () => {
    if (selectedRowIds.length === 0) return;
    setIsDeleting(true);
    try {
      const roleIdsToDelete = new Set(selectedRowIds);

      // Collect all backend rule IDs for the selected roles
      const backendRuleIdsToDelete: string[] = [];
      for (const rule of rules) {
        const scope = parseScope(rule.scope);
        if (scope && roleIdsToDelete.has(scope.roleId) && savedRuleIdsRef.current.has(rule.id)) {
          backendRuleIdsToDelete.push(rule.id);
        }
      }

      // Delete backend rules
      if (backendRuleIdsToDelete.length > 0) {
        await Promise.all(backendRuleIdsToDelete.map(ruleId => accessControlApi.deleteRule(ticketTypeId, ruleId)));
      }

      // Remove from local state (both temporary and backend)
      const localTemporaryRules = rules.filter(r => {
        const scope = parseScope(r.scope);
        return scope && !roleIdsToDelete.has(scope.roleId) && !savedRuleIdsRef.current.has(r.id);
      });

      // Fetch latest backend state
      const response = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Rbac.toString() });
      const fetchedRules = normalizeRulesResponse(response);

      savedRuleIdsRef.current = new Set(fetchedRules.map(r => r.id));
      savedRulesSnapshotRef.current = new Map(fetchedRules.map(r => [r.id, snapshotRule(r)]));
      setRules([...fetchedRules, ...localTemporaryRules]);

      // Close editor if active role was deleted
      if (activeRoleId && roleIdsToDelete.has(activeRoleId)) closeRoleEditor();

      setSelectedRowIds([]);
      showSnackbar('success', `${selectedRowIds.length} role(s) deleted successfully`);
    } catch (error) {
      console.error('❌ Error deleting roles:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to delete roles. Please try again.');
    } finally {
      setIsDeleting(false);
      setIsDeleteConfirmOpen(false);
      setDeleteTargetRoleId(null);
      setDeleteTargetRoleName('');
    }
  }, [selectedRowIds, rules, ticketTypeId, activeRoleId, showSnackbar]);

  const handlePermissionCellToggle = useCallback((roleId: string, field: PermissionField) => {
    const apiPerm = uiToApiPermission[field];
    if (!apiPerm) return;

    setRules(prev =>
      prev.map(rule => {
        const scope = parseScope(rule.scope);
        if (!scope || scope.roleId !== roleId) return rule;

        const metadata = parseMetadata(rule.metadata || '');
        if (!metadata) return rule;

        const hasPermission = metadata.permissions.includes(apiPerm);
        const updatedPermissions = hasPermission ? metadata.permissions.filter(p => p !== apiPerm) : [...metadata.permissions, apiPerm];
        // Action toggles still preserve "view" when scope implies ticket visibility
        const nextPermissions = ensureViewPermission(metadata.accessScope, updatedPermissions);

        return { ...rule, metadata: JSON.stringify({ ...metadata, permissions: nextPermissions }) };
      })
    );
  }, []);

  const handleDataScopeToggle = useCallback((roleId: string) => {
    setRules(prev =>
      prev.map(rule => {
        const scope = parseScope(rule.scope);
        if (!scope || scope.roleId !== roleId) return rule;

        const metadata = parseMetadata(rule.metadata || '');
        if (!metadata) return rule;

        const newAccessScope = metadata.accessScope === 'all_tickets' ? 'my_tickets' : 'all_tickets';
        // Scope changes can invalidate permission shape, so re-normalize in the same write
        const nextPermissions = ensureViewPermission(newAccessScope, metadata.permissions);
        return { ...rule, metadata: JSON.stringify({ ...metadata, accessScope: newAccessScope, permissions: nextPermissions }) };
      })
    );
  }, []);

  const handleAddRolesApply = () => {
    if (selectedRolesToAdd.length === 0) {
      setIsAddRolesDrawerOpen(false);
      return;
    }

    setRules(prev => {
      // Find existing role IDs to avoid duplicates
      const existingRoleIds = new Set<string>();
      for (const rule of prev) {
        const scope = parseScope(rule.scope);
        if (scope) existingRoleIds.add(scope.roleId);
      }

      const nextRules = [...prev];
      let nextPriority = Math.max(...prev.map(r => r.priority), 0) + 1;

      selectedRolesToAdd.forEach(roleId => {
        if (existingRoleIds.has(roleId)) return;

        // Create minimal rule structure for new role
        nextRules.push({
          id: crypto.randomUUID(),
          ticketTypeId,
          ruleType: 1,
          scope: JSON.stringify({ roleId }),
          condition: '',
          action: 'allow',
          targetEntityType: 'type',
          // New local rules start in a backend-valid state: own-scope access always includes view
          metadata: JSON.stringify({ accessScope: 'my_tickets', permissions: ['view'] }),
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
    // Pre-select existing roles so user can see what's already configured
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

      // Build list of actionable rules (skip unchanged existing ones)
      const actionableRules = rules.filter(rule => !savedRuleIdsRef.current.has(rule.id) || isRuleModified(rule, savedRulesSnapshotRef.current));

      setPublishProgress({ current: 0, total: actionableRules.length, currentRoleName: '' });

      const BATCH_SIZE = 3;
      let completed = 0;

      // Process in small batches to balance API throughput and progress feedback granularity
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
                targetEntityId: rule.targetEntityId ?? null,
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

      setPublishedCount({ added: addedCount, updated: updatedCount });
      setIsSuccessDialogOpen(true);
      // Re-fetch to sync local state with backend, resetting dirty tracking
      await fetchRules(componentAbortRef.current.signal);
    } catch (error) {
      console.error('❌ Error publishing rules:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to publish rules. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  /** Set all roles to allow or deny for a given permission column. */
  const handleSetAllColumn = useCallback((field: PermissionField, value: AccessValue) => {
    const apiPerm = uiToApiPermission[field];
    if (!apiPerm) return;

    setRules(prev =>
      prev.map(rule => {
        const metadata = parseMetadata(rule.metadata || '');
        if (!metadata) return rule;

        const hasPermission = metadata.permissions.includes(apiPerm);
        if (value === 'allow' && !hasPermission) {
          return { ...rule, metadata: JSON.stringify({ ...metadata, permissions: [...metadata.permissions, apiPerm] }) };
        }
        if (value === 'deny' && hasPermission) {
          return { ...rule, metadata: JSON.stringify({ ...metadata, permissions: metadata.permissions.filter(p => p !== apiPerm) }) };
        }
        return rule;
      })
    );
  }, []);

  /** Set all roles to the same data scope. */
  const handleSetAllDataScope = useCallback((scope: 'All' | 'Own') => {
    const accessScope = scope === 'All' ? 'all_tickets' : 'my_tickets';
    setRules(prev =>
      prev.map(rule => {
        const metadata = parseMetadata(rule.metadata || '');
        if (!metadata) return rule;
        return { ...rule, metadata: JSON.stringify({ ...metadata, accessScope }) };
      })
    );
  }, []);

  /** Compute the aggregate value for a permission column across all roles. */
  const getColumnAggregate = useCallback((field: PermissionField): AccessValue | 'mixed' => {
    if (gridRows.length === 0) return 'deny';
    const allAllow = gridRows.every(r => r[field] === 'allow');
    const allDeny = gridRows.every(r => r[field] === 'deny');
    if (allAllow) return 'allow';
    if (allDeny) return 'deny';
    return 'mixed';
  }, [gridRows]);

  const getDataScopeAggregate = useCallback((): 'All' | 'Own' | 'mixed' => {
    if (gridRows.length === 0) return 'Own';
    const allAll = gridRows.every(r => r.dataScope === 'All');
    const allOwn = gridRows.every(r => r.dataScope === 'Own');
    if (allAll) return 'All';
    if (allOwn) return 'Own';
    return 'mixed';
  }, [gridRows]);

  const renderAccessPill = useCallback(
    (roleId: string, field: PermissionField, value: AccessValue) => {
      const config = getValueChipStyles(value);
      return (
        <Tooltip title={config.label}>
          <IconButton size='small' onClick={() => handlePermissionCellToggle(roleId, field)} sx={ACCESS_PILL_SX[value]}>
            {config.icon}
          </IconButton>
        </Tooltip>
      );
    },
    [handlePermissionCellToggle]
  );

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
        valueFormatter: (value: AccessValue) => (value === 'allow' ? 'Allowed' : 'Denied'),
        renderCell: (params: any) => {
          if (params.row.roleId === '__set_all__') {
            const value = params.row[field] as AccessValue;
            const config = getValueChipStyles(value);
            return (
              <Tooltip title={`Set all roles to ${value === 'allow' ? 'Deny' : 'Allow'}`}>
                <IconButton size='small' onClick={() => handleSetAllColumn(field, value === 'allow' ? 'deny' : 'allow')} sx={ACCESS_PILL_SX[value]}>
                  {config.icon}
                </IconButton>
              </Tooltip>
            );
          }
          return renderAccessPill(params.row.roleId, field, params.row[field]);
        },
      })),
      {
        field: 'dataScope',
        headerName: 'View',
        flex: 0.9,
        minWidth: 120,
        sortable: false,
        valueFormatter: (value: string) => (value === 'All' ? 'All Tickets' : 'My Tickets'),
        renderCell: params => {
          if (params.row.roleId === '__set_all__') {
            const scope = params.row.dataScope as 'All' | 'Own';
            return (
              <Tooltip title={`Set all roles to ${scope === 'All' ? 'Own' : 'All'}`}>
                <Chip
                  size='small'
                  icon={getDataScopeChipIcon(scope)}
                  label={scope}
                  onClick={() => handleSetAllDataScope(scope === 'All' ? 'Own' : 'All')}
                  sx={scope === 'All' ? DATA_SCOPE_CHIP_SX.all : DATA_SCOPE_CHIP_SX.own}
                />
              </Tooltip>
            );
          }
          return (
            <Tooltip title={params.row.dataScope === 'All' ? 'All Tickets' : 'My Tickets'}>
              <Chip
                size='small'
                icon={getDataScopeChipIcon(params.row.dataScope)}
                label={params.row.dataScope}
                onClick={() => handleDataScopeToggle(params.row.roleId)}
                sx={params.row.dataScope === 'All' ? DATA_SCOPE_CHIP_SX.all : DATA_SCOPE_CHIP_SX.own}
              />
            </Tooltip>
          );
        },
      },
      {
        field: 'Actions',
        filterable: false,
        hideable: false,
        disableExport: true,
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
        renderCell: params => {
          if (params.row.roleId === '__set_all__') return null;
          return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' height={30} width={30} />
            ) : (
              <IconButton aria-label='project-menu' sx={{ width: '34px' }} onClick={event => handleActionsMenuOpen(event, params.row.roleId, params.row.roleName)}>
                <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
              </IconButton>
            )}
          </>
        );
        },
      },
    ],
    [loading, renderAccessPill, handleDataScopeToggle, handleActionsMenuOpen, handleSetAllColumn, handleSetAllDataScope]
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  if (rulesError || rolesError) {
    return (
      <Card sx={EMPTY_STATE_CARD_SX}>
        <CardContent sx={{ p: 2 }}>
          <Stack justifyContent='center' alignItems='center' gap={2}>
            <Typography variant='h6' sx={{ color: 'error.main', fontWeight: 600 }}>
              {rulesError || rolesError}
            </Typography>
            <Button
              variant='contained'
              onClick={() => {
                const controller = new AbortController();
                if (rulesError) fetchRules(controller.signal);
                if (rolesError) fetchRoles(controller.signal);
              }}
            >
              Retry
            </Button>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {isLoadingRules || isLoadingRoles || gridRows.length > 0 ? (
        <Grid container spacing={0} mt={0}>
          <Grid xl={12} lg={12} md={12} sx={GRID_WRAPPER_SX}>
            <Stack spacing={2}>
              <Card sx={CARD_SX}>
                <div style={wrapperStyle}>
                  <StyledDataGrid
                    rows={filteredGridRows}
                    getRowId={(row: any) => row.roleId}
                    columns={ruleColumns}
                    density={density}
                    loading={isLoadingRules || isLoadingRoles}
                    sx={dataGridSx}
                    onDensityChange={setDensity}
                    pagination
                    checkboxSelection
                    isRowSelectable={(params: any) => params.row.roleId !== '__set_all__'}
                    disableRowSelectionOnClick
                    disableAggregation
                    disableRowGrouping
                    onRowSelectionModelChange={(model: any) => setSelectedRowIds(model as string[])}
                    initialState={DATAGRID_INITIAL_STATE}
                    slots={{
                      toolbar: CustomToolbar,
                      columnMenu: PermissionColumnMenu,
                      noRowsOverlay: CustomNoRowsOverlay,
                      noResultsOverlay: CustomNoResultOverlay,
                    }}
                    slotProps={{
                      columnMenu: {
                        onSetAllAllowed: (field: PermissionField) => handleSetAllColumn(field, 'allow'),
                        onSetAllDenied: (field: PermissionField) => handleSetAllColumn(field, 'deny'),
                        onSetAllDataScopeAll: () => handleSetAllDataScope('All'),
                        onSetAllDataScopeOwn: () => handleSetAllDataScope('Own'),
                      },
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
                        searchValue: roleSearchText,
                        enableRealTimeFiltering: false,
                        onSearchSubmit: (value: string) => setRoleSearchText(value),
                        showFilterButton: false,
                        showColumnsButton: true,
                        showDensitySelector: true,
                        setFilterButtonEl,
                        setColumnsButtonEl,
                        setFilterActive,
                        showCustomFilterButton: false,
                        showExportButton: true,
                        csvOptions: {
                          fileName: `${ticketTypeName} - Access Control - ${formatExportTimestamp()}`,
                          delimiter: ',',
                          utf8WithBom: true,
                        },
                        excelOptions: {
                          fileName: `${ticketTypeName} - Access Control - ${formatExportTimestamp()}`,
                          exceljsPreProcess: createExcelPreProcess('Access Control'),
                          exceljsPostProcess: createExcelPostProcess(),
                        },
                        RowSelectionModel: selectedRowIds.length > 0,
                        showTrashButton: selectedRowIds.length > 0,
                        showEllipsisMenuButton: false,
                        showEllipsisButton:false,
                        onTrashButtonClick: handleTrashSelected,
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
              <Stack
                direction='row'
                justifyContent='flex-end'
                gap={2}
                sx={{
                  position: { xs: 'fixed', sm: 'static' },
                  bottom: 0,
                  left: 0,
                  right: 0,
                  zIndex: { xs: 1200, sm: 'auto' },
                  bgcolor: { xs: 'background.paper', sm: 'transparent' },
                  boxShadow: { xs: '0 -2px 8px rgba(0,0,0,0.15)', sm: 'none' },
                  px: { xs: 2, sm: 0 },
                  py: { xs: 1.5, sm: 0 },
                  mt: { xs: 0, sm: 2 },
                }}
              >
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
                <Button
                  variant='contained'
                  color='primary'
                  disabled={!hasUnsavedChanges || isPublishing}
                  onClick={() => setIsPublishConfirmOpen(true)}
                >
                  {isPublishing ? 'Saving...' : 'Save'}
                </Button>
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      ) : (
        <Card sx={EMPTY_STATE_CARD_SX}>
          <CardContent sx={{ p: 2 }}>
            <Stack justifyContent='center' gap={2} width={'100%'}>
              <Box display='flex' alignItems='center' flexDirection='column' gap={2}>
                <Stack direction='row' alignItems='center' gap={1} sx={{ '& svg path': { fill: 'text.secondary' } }}>
                  <FontAwesomeIcon icon={faUsersMedical} size='3x' />
                </Stack>
                <Box display='flex' flexDirection='column' alignItems='center' gap={0.5}>
                  <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: 600 }}>
                    No permissions configured yet
                  </Typography>
                  <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                  Add a role to define who can create, edit, and delete tickets of this type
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
            <Scrollbar sx={{ height: 'calc(100dvh - 174px)' }}>
              <Stack spacing={1}>
                <Typography variant='subtitle1' sx={{ mb: 1, px: 0.5, mt: 2 }}>
                  Add Roles
                </Typography>
                <Autocomplete
                  multiple
                  size='small'
                  loading={isLoadingRoles}
                  sx={AUTOCOMPLETE_SX}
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
              <Scrollbar sx={{ height: 'calc(100dvh - 186px)' }}>
                <Stack spacing={1}>
                  <Typography variant='subtitle1' sx={{ mb: 1, px: 0.5 }}>
                    Permission Summary
                  </Typography>
                  <Card variant='outlined' sx={{ borderRadius: 2 }}>
                    <CardContent sx={{ p: 2 }}>
                      <Stack spacing={1.25}>
                        {(['create', 'edit', 'delete'] as const).map(key => {
                          const config = getValueChipStyles(draftRole[key]);
                          return (
                            <Stack key={key} direction='row' alignItems='center' justifyContent='space-between'>
                              <Typography variant='body2'>{key}</Typography>
                              <Tooltip title={config.label}>
                                <IconButton size='small' onClick={() => handleDraftPermissionToggle(key)} sx={DRAFT_PERMISSION_SX[draftRole[key]]}>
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
                  <Typography variant='subtitle1' sx={{ mb: 1, px: 0.5, mt: 2 }}>
                    Data Scope
                  </Typography>
                  <Card variant='outlined' sx={{ borderRadius: 2 }}>
                    <CardContent sx={{ p: 2 }}>
                      <Stack direction='row' spacing={1}>
                        {(['Own', 'All'] as const).map(scope => (
                          <Chip
                            key={scope}
                            icon={getDataScopeChipIcon(scope)}
                            label={scope}
                            clickable
                            onClick={() => setDraftRole(prev => (prev ? { ...prev, dataScope: scope } : prev))}
                            sx={draftRole.dataScope === scope && scope === 'All' ? DRAWER_SCOPE_CHIP_SX.active : DRAWER_SCOPE_CHIP_SX.inactive}
                          />
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </Stack>
              </Scrollbar>

              <Stack direction='row' spacing={1} justifyContent='flex-end' sx={DRAWER_FOOTER_SX}>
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
            if (selectedActionRoleId) {
              setDeleteTargetRoleId(selectedActionRoleId);
              setDeleteTargetRoleName(selectedActionRoleName);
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

      <Dialog open={isPublishing} PaperProps={{ sx: PUBLISH_DIALOG_PAPER_SX }}>
        <DialogContent sx={PUBLISH_DIALOG_CONTENT_SX}>
          <Box sx={PUBLISH_ICON_BOX_SX}>
            <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 32, color: 'white' }} />
          </Box>
          <Typography variant='h6' fontWeight={700}>
            Publishing Rules
          </Typography>
          <Box sx={{ width: '100%' }}>
            <LinearProgress
              variant='determinate'
              value={publishProgress.total > 0 ? (publishProgress.current / publishProgress.total) * 100 : 0}
              sx={progressBarSx}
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
        content={publishSuccessMessage}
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
          if (deleteTargetRoleId === '__bulk__') {
            handleBulkDeleteRoles();
          } else if (deleteTargetRoleId) {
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
