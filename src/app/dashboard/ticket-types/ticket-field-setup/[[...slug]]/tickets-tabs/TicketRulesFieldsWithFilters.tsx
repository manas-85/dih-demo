'use client';
/**
 * Module: TicketRulesFieldsVisibilityWithFilters
 *
 * Manages per-role, per-status field visibility rules for a ticket type.
 * Renders a role×status matrix grid (DataGrid Premium) where each cell shows
 * a visibility summary chip. Selecting a role filter expands the grid into a
 * field×status matrix allowing inline edit/readOnly/hidden toggling.
 *
 * Persistence uses the access-control rules API with RuleType.FieldVisibility.
 * Each rule's `scope` encodes { roleId, statusId } and the access level is
 * carried on `action` directly (edit | readonly | hidden). `metadata` is null
 * on new writes; the legacy `metadata.access` side-channel is still honored
 * during read-back so pre-migration rules continue to deserialize correctly.
 *
 * Dirty-state tracking uses JSON snapshots of the current matrix compared
 * against a baseline captured when the drawer/filter opens.
 */
import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import { faCheckCircle, faEyeSlash, faLockKeyhole, faPencil, faTimesCircle } from '@fortawesome/pro-light-svg-icons';
import useMediaQuery from '@mui/material/useMediaQuery';
import { alpha, type Theme, useTheme } from '@mui/material/styles';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid';
import { useLoadingDelay, useFilterPanel } from '@/custom-hooks';
import CustomDrawer from '@/custom-components/custom-drawer/custom-drawer';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from '@/components/scrollbar';
import { useUI } from '@/lib/hooks/use-ui';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { CustomWidgetCard } from '@/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import LinearProgress from '@mui/material/LinearProgress';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCloudArrowUp } from '@fortawesome/pro-solid-svg-icons';

import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { rolesApi } from '@/app/api/roles';
import type { RoleDTO } from '@/types/role';
import { ticketTypesApi } from '@/app/api/ticket-types';

import { ticketStatusesApi } from '@/app/api/ticket-types/statuses';
import type { TicketField, TicketStatus } from '@/types/ticket-types';
import { RuleType } from '@/types/ticket-type-rules';
import type {
  CreateTicketTypeRuleRequest,
  FieldVisibilityRuleAction,
  TicketTypeRule,
  TicketTypeRuleWithVersions,
  UpdateTicketTypeRuleRequest,
} from '@/types/ticket-type-rules';

// ── Style Constants (module scope for stable references) ──────────────
const PUBLISH_DIALOG_PAPER_SX = {
  width: '100%',
  maxWidth: 430,
  borderRadius: 4,
  p: 1,
} as const;

const PUBLISH_DIALOG_CONTENT_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
  py: 3,
} as const;

const PUBLISH_ICON_BOX_SX = {
  width: 72,
  height: 72,
  borderRadius: 3,
  bgcolor: 'primary.main',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
} as const;

const getGridWrapperHeight = (tabletSize: boolean, isRoleFiltered: boolean) => {
  if (tabletSize) {
    return isRoleFiltered ? 'calc(100vh - 458px)' : 'calc(100vh - 236px)';
  }
  return isRoleFiltered ? 'calc(100vh - 342px)' : 'calc(100vh - 176px)';
};

const getDataGridSx = (theme: Theme) => {
  const isDark = theme.palette.mode === 'dark';
  const hoverBg = isDark ? (theme.palette.neutral?.[800] ?? 'rgb(28, 37, 54)') : alpha(theme.palette.primary.light, 0.08);
  const pinnedBg = isDark ? (theme.palette.neutral?.[900] ?? 'neutral.900') : theme.palette.common.white;

  return {
    ...dataGridStylesListView,
    '& .MuiDataGrid-cell--pinnedRight': {
      backgroundColor: pinnedBg,
      outline: 'transparent',
    },
    '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered': {
      backgroundColor: `${hoverBg} !important`,
      '& .MuiDataGrid-cell--pinnedRight': {
        backgroundColor: `${hoverBg} !important`,
      },
    },
    '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedRight': {
      backgroundColor: isDark ? (theme.palette.neutral?.[900] ?? '#0b0f19') : (theme.palette.neutral?.[100] ?? '#f3f4f6'),
      outline: 'transparent',
    },
  };
};

const ACCESS_CHIP_BUTTON_BASE_SX = {
  minWidth: 92,
  borderRadius: 1.25,
  px: 1,
  py: 0.5,
  fontSize: '0.75rem',
  fontWeight: 700,
  cursor: 'pointer',
  fontFamily: 'inherit',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.5,
  '&:hover': { opacity: 0.88 },
} as const;

const DRAWER_SUMMARY_ROW_SX = { width: '100%', mb: 0.75 } as const;
const DRAWER_SUMMARY_SLOT_SX = { flex: 1, display: 'flex', justifyContent: 'center' } as const;
const DRAWER_FIELD_ROW_BASE_SX = {
  borderRadius: 1.5,
  px: 1.25,
  py: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
} as const;

const getStatusPillButtonSx = (isClickable: boolean) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 48,
  px: 1,
  py: 0.25,
  borderRadius: 3,
  fontSize: '1rem',
  fontWeight: 500,
  lineHeight: 1.4,
  cursor: isClickable ? 'pointer' : 'default',
  fontFamily: 'inherit',
  '&:hover': isClickable ? { opacity: 0.88 } : undefined,
});

const ROLE_FILTER_SELECT_SX = {
  borderRadius: '8px',
  backgroundColor: (theme: Theme) => (theme.palette.mode === 'dark' ? 'transparent' : theme.palette.background.paper),
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: (theme: Theme) => theme.palette.divider,
  },
  '& .MuiSelect-select': { py: 1.125, fontSize: '0.875rem', fontWeight: 600 },
} as const;

const getDrawerSummaryPillSx = (theme: Theme, variant: 'edit' | 'readOnly' | 'hidden') => {
  const main = variant === 'edit' ? theme.palette.success.main : variant === 'readOnly' ? theme.palette.warning.main : theme.palette.error.main;

  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.5,
    px: 1.25,
    minWidth: 110,
    justifyContent: 'center',
    py: 0.45,
    borderRadius: 3,
    border: `1px solid ${alpha(main, variant === 'edit' ? 0.22 : 0.26)}`,
    backgroundColor: alpha(main, 0.08),
  } as const;
};

// ── Pure Helpers (module scope — no component deps, stable refs) ──────

/** Deserializes the JSON-encoded scope on a backend rule to extract roleId/statusId. */
const parseRuleScope = (scope: string): { roleId?: string; statusId?: string } | null => {
  try {
    const parsed = JSON.parse(scope) as { roleId?: string; statusId?: string };
    return typeof parsed?.roleId === 'string' ? parsed : null;
  } catch {
    return null;
  }
};

/** Strips the `status_` prefix to recover the raw status ID used by the API. */
const getStatusIdFromKey = (statusKey: string) => statusKey.replace(/^status_/, '');

/**
 * Maps backend action strings to the internal FieldAccessValue union.
 * Canonical values from the API are `edit` / `readonly` / `hidden`; legacy
 * variants (`show`, `hide`, `editable`, `read-only`, `read_only`) are still
 * accepted so pre-migration rows deserialize unchanged.
 */
const toAccessValueFromAction = (action: string): FieldAccessValue => {
  // Strip whitespace and hyphens so "read-only", "read_only", "ReadOnly" all normalize
  const normalized = action.toLowerCase().replace(/[\s-]/g, '');
  if (normalized === 'show' || normalized === 'edit' || normalized === 'editable') return 'edit';
  if (normalized === 'readonly' || normalized === 'read_only') return 'readOnly';
  if (normalized === 'hide' || normalized === 'hidden') return 'hidden';
  return 'readOnly';
};

/**
 * Extracts the `access` field from the JSON-encoded metadata string on a rule.
 * Only used as a legacy fallback — new rules write the access level on `action`
 * and leave `metadata` null. Returns null for null/empty/malformed metadata so
 * callers can cleanly fall back to `toAccessValueFromAction`.
 */
const toAccessValueFromMetadata = (metadata: string | null): FieldAccessValue | null => {
  if (!metadata) return null;
  try {
    const parsed = JSON.parse(metadata) as { access?: string };
    const access = parsed?.access;
    return access === 'edit' || access === 'readOnly' || access === 'hidden' ? access : null;
  } catch {
    return null;
  }
};

/**
 * Maps the UI-internal access value to the backend's action verb.
 * The UI keeps `edit`/`readOnly`/`hidden` for historical reasons; the wire
 * contract uses `edit`/`readonly`/`hidden`.
 */
const toFieldVisibilityAction = (value: FieldAccessValue): FieldVisibilityRuleAction =>
  value === 'readOnly' ? 'readonly' : value === 'hidden' ? 'hidden' : 'edit';

/** Builds a composite lookup key for O(1) rule-ID resolution during save. */
const makeRuleCompositeKey = (roleId: string, statusKey: string, fieldId: string) => `${roleId}|${statusKey}|${fieldId}`;

/**
 * Normalizes the rules API response into a consistent TicketTypeRuleWithVersions[].
 * Handles multiple backend response shapes: flat array, { rules: [] } wrapper,
 * and pre-wrapped { rule, versions } objects.
 */
const normalizeRulesResponse = (input: unknown): TicketTypeRuleWithVersions[] => {
  const payload = input as unknown;
  const rows = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object' && Array.isArray((payload as { rules?: unknown[] }).rules)
      ? (payload as { rules: unknown[] }).rules
      : [];

  return rows
    .map(item => {
      const maybeWrapped = item as Partial<TicketTypeRuleWithVersions>;
      if (maybeWrapped?.rule && typeof maybeWrapped.rule === 'object') {
        return {
          rule: maybeWrapped.rule as TicketTypeRule,
          versions: Array.isArray(maybeWrapped.versions) ? maybeWrapped.versions : [],
        };
      }

      const maybeRule = item as Partial<TicketTypeRule>;
      if (maybeRule?.id && maybeRule?.scope) {
        return {
          rule: maybeRule as TicketTypeRule,
          versions: [],
        };
      }

      return null;
    })
    .filter((row): row is TicketTypeRuleWithVersions => Boolean(row));
};

const parseFilteredBaseline = (baseline: FilteredBaselineRow[] | null): Record<string, FieldAccessValue> | null => {
  if (!baseline) return null;
  return baseline.reduce<Record<string, FieldAccessValue>>((acc, row) => {
    if (row?.statusKey && row?.fieldName && (row.value === 'edit' || row.value === 'readOnly' || row.value === 'hidden')) {
      acc[`${row.statusKey}|${row.fieldName}`] = row.value;
    }
    return acc;
  }, {});
};

const parseDrawerBaseline = (baseline: DrawerBaselineRow[] | null): Record<string, FieldAccessValue> | null => {
  if (!baseline) return null;
  return baseline.reduce<Record<string, FieldAccessValue>>((acc, row) => {
    if (row?.fieldName && (row.value === 'edit' || row.value === 'readOnly' || row.value === 'hidden')) {
      acc[row.fieldName] = row.value;
    }
    return acc;
  }, {});
};

const summarizeAccessValues = (values: FieldAccessValue[]) =>
  values.reduce(
    (acc, access) => {
      if (access === 'edit') acc.edit += 1;
      else if (access === 'readOnly') acc.readOnly += 1;
      else acc.hidden += 1;
      return acc;
    },
    { edit: 0, readOnly: 0, hidden: 0 }
  );

const getNextAccessValue = (current: FieldAccessValue): FieldAccessValue => {
  if (current === 'edit') return 'readOnly';
  if (current === 'readOnly') return 'hidden';
  return 'edit';
};

type AccessChipStyle = {
  label: 'Edit' | 'Read-Only' | 'Hidden';
  icon: typeof EditOutlinedIcon | typeof LockOutlinedIcon | typeof VisibilityOffOutlinedIcon;
  color: string;
  borderColor: string;
  backgroundColor: string;
};

const DRAWER_SUMMARY_EDIT_TEXT_SX = { color: 'success.dark', fontWeight: 500, whiteSpace: 'nowrap' } as const;
const DRAWER_SUMMARY_READ_ONLY_TEXT_SX = { color: 'warning.main', fontWeight: 500, whiteSpace: 'nowrap' } as const;
const DRAWER_SUMMARY_HIDDEN_TEXT_SX = { color: 'error.main', fontWeight: 500, whiteSpace: 'nowrap' } as const;

const buildAccessChipSx = (chipStyles: AccessChipStyle) =>
  ({
    ...ACCESS_CHIP_BUTTON_BASE_SX,
    border: `1px solid ${chipStyles.borderColor}`,
    backgroundColor: chipStyles.backgroundColor,
    color: chipStyles.color,
  }) as const;

const WIDGET_AVATAR_COLOR = (theme: Theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF');

interface LocalErrorBoundaryProps {
  children: ReactNode;
}

interface LocalErrorBoundaryState {
  hasError: boolean;
}

/**
 * Tab-scoped error boundary so a render failure inside the field-visibility
 * matrix does not take down the surrounding ticket-field-setup shell. Exposes
 * a manual retry that clears the error flag and re-mounts children.
 */
class LocalErrorBoundary extends Component<LocalErrorBoundaryProps, LocalErrorBoundaryState> {
  override state: LocalErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): LocalErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('TicketRulesFieldsWithFilters crashed:', error, errorInfo);
  }

  private readonly handleRetry = () => {
    this.setState({ hasError: false });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Card sx={{ mt: 2, p: 2 }}>
          <Typography variant='body1' color='error.main' sx={{ mb: 1 }}>
            Something went wrong while rendering field visibility rules.
          </Typography>
          <Button variant='contained' onClick={this.handleRetry}>
            Retry
          </Button>
        </Card>
      );
    }
    return this.props.children;
  }
}

// ── Types ─────────────────────────────────────────────────────────────

/** The three visibility states a field can have for a given role + status. */
type FieldAccessValue = 'edit' | 'readOnly' | 'hidden';
type DrawerBaselineRow = { fieldName: string; value: FieldAccessValue };
type FilteredBaselineRow = { statusKey: string; fieldName: string; value: FieldAccessValue };

/** In-memory representation of one role's full field-visibility matrix. */
interface RoleRule {
  id: string;
  role: string;
  /** Keyed by `status_<id>`, each value maps fieldName → access level. */
  statusFields: Record<string, Record<string, FieldAccessValue>>;
}

/**
 * Row shape for the field-level DataGrid shown when a single role is filtered.
 * Dynamic `[status_key]` columns carry the access value for that status.
 */
interface FieldMatrixRow {
  id: string;
  /** 'summary' = aggregate row at top; 'field' = individual field row. */
  kind: 'summary' | 'field';
  fieldName: string;
  [key: string]: string;
}

interface RoleOption {
  id: string;
  name: string;
}

interface StatusOption {
  id: string;
  name: string;
  sortOrder?: number;
}

interface FieldOption {
  id: string;
  name: string;
}

interface TicketRulesFieldsVisibilityWithFiltersProps {
  /** Ticket type to load roles, statuses, field bank, and rules for. */
  ticketTypeId: string;
  /**
   * Fires whenever the aggregate unsaved-changes state flips. Parent uses this
   * to drive app-level navigation guards (e.g. tab switch / route prompt) — do
   * not assume it fires for every cell edit, only when `hasUnsavedChanges` toggles.
   */
  onDirtyChange?: (dirty: boolean) => void;
}

interface RoleFilterSelectControlProps {
  loading: boolean;
  value: 'all' | string;
  rules: RoleRule[];
  onChange: (next: 'all' | string) => void;
}

/**
 * Toolbar role dropdown injected into the DataGrid's `CustomToolbar` via
 * `toolbarSlotAfterSearch`. Renders a skeleton during the initial bootstrap
 * so the toolbar height stays stable while rules/roles are still loading.
 */
const RoleFilterSelectControl = ({ loading, value, rules, onChange }: RoleFilterSelectControlProps) => (
  <>
    {loading ? (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Skeleton animation='wave' variant='rounded' width={108} height={40} />
      </Box>
    ) : (
      <FormControl size='small' sx={{ minWidth: 200 }}>
        <Select value={value} onChange={e => onChange(e.target.value as 'all' | string)} displayEmpty variant='outlined' sx={ROLE_FILTER_SELECT_SX}>
          <MenuItem value='all'>All Roles</MenuItem>
          {rules.map(rule => (
            <MenuItem key={rule.id} value={rule.id}>
              {rule.role}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    )}
  </>
);

/**
 * Field-visibility rules editor for a ticket type.
 *
 * Two view modes controlled by the toolbar role-filter:
 * - **All Roles** (default): role×status summary grid — each cell shows visible-field count.
 * - **Single Role**: field×status matrix grid — each cell is a clickable access-level chip.
 *
 * Dirty-state is tracked via JSON baseline snapshots so the parent can show
 * unsaved-changes guards (via `onDirtyChange`).
 */
export const TicketRulesFieldsVisibilityWithFilters = ({ ticketTypeId, onDirtyChange }: TicketRulesFieldsVisibilityWithFiltersProps) => {
  // Shared abort controller for the component lifetime — cancelled on unmount
  const componentAbortRef = useRef<AbortController>(new AbortController());
  const { showSnackbar } = useUI();
  useEffect(() => {
    const controller = componentAbortRef.current;
    return () => controller.abort();
  }, []);

  // ── State & Refs ───────────────────────────────────────────────────
  const theme = useTheme();
  const [density, setDensity] = useState<GridDensity>('standard');
  const [rules, setRules] = useState<RoleRule[]>([]);
  const [ruleIdsByComposite, setRuleIdsByComposite] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState({ current: 0, total: 0, currentRoleName: '' });
  const [drawerBaseline, setDrawerBaseline] = useState<DrawerBaselineRow[] | null>(null);
  const [filteredRoleBaseline, setFilteredRoleBaseline] = useState<FilteredBaselineRow[] | null>(null);
  const [isSaveConfirmOpen, setIsSaveConfirmOpen] = useState(false);
  const [isSaveSuccessOpen, setIsSaveSuccessOpen] = useState(false);
  const [isUnsavedDialogOpen, setIsUnsavedDialogOpen] = useState(false);
  const [unsavedDialogContext, setUnsavedDialogContext] = useState<'drawer' | 'filtered' | null>(null);
  const [savedCount, setSavedCount] = useState({ added: 0, updated: 0 });
  const [pendingSaveConfig, setPendingSaveConfig] = useState<{ roleId?: string; closeAfterSave: boolean } | null>(null);
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<string>('');
  const [toolbarRoleFilter, setToolbarRoleFilter] = useState<'all' | string>('all');
  const [allRoles, setAllRoles] = useState<RoleOption[]>([]);
  const [allStatuses, setAllStatuses] = useState<StatusOption[]>([]);
  const [allFields, setAllFields] = useState<FieldOption[]>([]);
  const [isDrawerDirty, setIsDrawerDirty] = useState(false);
  const [isFilteredDirty, setIsFilteredDirty] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const lastFilteredRoleRef = useRef<'all' | string>('all');

  // Flash-and-clear pattern: show snackbar once then reset so the same message can re-trigger
  useEffect(() => {
    if (!fetchError) return;
    showSnackbar('error', fetchError);
    setFetchError(null);
  }, [fetchError, showSnackbar]);

  const isDark = theme.palette.mode === 'dark';
  const progressBarSx = useMemo(
    () => ({
      height: 8,
      borderRadius: 4,
      backgroundColor: isDark ? 'grey.800' : 'grey.200',
      '& .MuiLinearProgress-bar': { borderRadius: 4 },
    }),
    [isDark]
  );

  // ── Data Fetching ────────────────────────────────────────────────────
  useEffect(() => {
    const controller = new AbortController();
    const fetchRoles = async (): Promise<RoleOption[]> => {
      try {
        const roles = await rolesApi.getRoles(controller.signal);
        if (controller.signal.aborted) return [];

        return roles.map((role: RoleDTO) => ({
          id: role.id,
          name: role.name,
        }));
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Failed to fetch roles:', error);
        }
        return [];
      }
    };

    const fetchFields = async (): Promise<FieldOption[]> => {
      try {
        const fieldBank = await ticketTypesApi.getTicketTypeFieldBank(ticketTypeId, controller.signal);
        if (controller.signal.aborted) return [];

        const fieldBankRecord = fieldBank as unknown as Record<string, unknown>;
        const objectCandidates = Array.isArray(fieldBank)
          ? []
          : ([
              fieldBankRecord,
              typeof fieldBankRecord?.data === 'object' && fieldBankRecord?.data !== null ? (fieldBankRecord.data as Record<string, unknown>) : null,
            ].filter(Boolean) as Record<string, unknown>[]);

        const objectFields = objectCandidates.flatMap(candidate => {
          const fields = Array.isArray(candidate.fields) ? (candidate.fields as TicketField[]) : [];
          const previewFields = Array.isArray(candidate.previewFields) ? (candidate.previewFields as TicketField[]) : [];
          const coreFields = Array.isArray(candidate.coreFields) ? (candidate.coreFields as TicketField[]) : [];
          const optionalFields = Array.isArray(candidate.optionalFields) ? (candidate.optionalFields as TicketField[]) : [];
          const customFields = Array.isArray(candidate.customFields) ? (candidate.customFields as TicketField[]) : [];
          return [...fields, ...previewFields, ...coreFields, ...optionalFields, ...customFields];
        });

        const rawFields: TicketField[] = Array.isArray(fieldBank)
          ? (fieldBank as TicketField[])
          : Array.isArray(fieldBankRecord?.data)
            ? (fieldBankRecord.data as TicketField[])
            : objectFields;

        const dedupedFields = Array.from(
          rawFields
            .reduce<Map<string, TicketField>>((acc, field) => {
              if (!field?.id) return acc;
              if (!acc.has(field.id)) acc.set(field.id, field);
              return acc;
            }, new Map())
            .values()
        );

        return dedupedFields.map((field: TicketField) => ({
          id: field.id,
          name: field.displayName || field.fieldName,
        }));
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Failed to fetch field bank:', error);
        }
        return [];
      }
    };

    const fetchStatuses = async (): Promise<StatusOption[]> => {
      try {
        const statusesByType = await ticketStatusesApi.getTicketStatusesByType(ticketTypeId, controller.signal);
        if (controller.signal.aborted) return [];

        const flattenedStatuses: TicketStatus[] = (statusesByType.categories ?? []).flatMap(category => category.statuses ?? []);
        return flattenedStatuses.map((status: TicketStatus) => ({
          id: status.id,
          name: status.statusName,
          sortOrder: status.sortOrder,
        }));
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Failed to fetch statuses:', error);
        }
        return [];
      }
    };

    const fetchBootstrapData = async () => {
      if (!ticketTypeId) {
        setAllRoles([]);
        setAllFields([]);
        setAllStatuses([]);
        return;
      }

      const [roles, fields, statuses] = await Promise.all([fetchRoles(), fetchFields(), fetchStatuses()]);
      if (controller.signal.aborted) return;

      setAllRoles(roles);
      setAllFields(fields);
      setAllStatuses(statuses);

      if (!roles.length) {
        setFetchError('Unable to load roles.');
      } else if (!fields.length) {
        setFetchError('Unable to load fields for this ticket type.');
      } else if (!statuses.length) {
        setFetchError('Unable to load statuses for this ticket type.');
      } else {
        setFetchError(null);
      }
    };

    fetchBootstrapData();

    return () => controller.abort();
  }, [ticketTypeId]);

  // ── Derived / Memoized Data ──────────────────────────────────────────
  const fieldNames = useMemo(() => allFields.map(field => field.name), [allFields]);

  const statusMeta = useMemo(
    () =>
      [...allStatuses]
        .filter(status => status.id !== null && status.id !== undefined && status.name)
        .sort((a, b) => (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER))
        .map(status => ({
          key: `status_${String(status.id)}`,
          label: status.name,
        })),
    [allStatuses]
  );

  /** Builds a full role×status×field matrix defaulting every cell to 'readOnly'. */
  const buildDefaultRules = useCallback((): RoleRule[] => {
    return allRoles.map(role => {
      const statusFields: Record<string, Record<string, FieldAccessValue>> = {};

      statusMeta.forEach(status => {
        statusFields[status.key] = fieldNames.reduce<Record<string, FieldAccessValue>>((acc, fieldName) => {
          acc[fieldName] = 'readOnly';
          return acc;
        }, {});
      });

      return {
        id: role.id,
        role: role.name,
        statusFields,
      };
    });
  }, [allRoles, statusMeta, fieldNames]);

  /**
   * Fetches persisted FieldVisibility rules from the backend and merges them
   * into the provided default rule set. Rules are matched by scope (roleId + statusId)
   * and targetEntityId (fieldId). Access level is read from `action` (the canonical
   * source post-migration); `metadata.access` is consulted only as a legacy fallback
   * for rules written before the backend supported `edit`/`hidden` action verbs.
   */
  const fetchFieldVisibilityRules = useCallback(
    async (baseRules: RoleRule[]) => {
      if (!ticketTypeId) return;

      let backendRules: TicketTypeRuleWithVersions[] = [];
      try {
        const backendRulesResponse = await accessControlApi.getRules(
          ticketTypeId,
          {
            isActive: true,
            ruleType: RuleType.FieldVisibility.toString(),
          },
          componentAbortRef.current.signal
        );
        backendRules = normalizeRulesResponse(backendRulesResponse);
      } catch (error) {
        setFetchError('Unable to load field visibility rules. Please refresh and try again.');
        console.error('Failed to fetch field visibility rules:', error);
        return;
      }

      const fieldNameById = new Map(allFields.map(field => [field.id, field.name]));
      const statusKeyByStatusId = new Map(statusMeta.map(status => [getStatusIdFromKey(status.key), status.key]));
      const nextRuleIdsByComposite: Record<string, string> = {};

      const mergedRules = baseRules.map(rule => ({
        ...rule,
        statusFields: { ...rule.statusFields },
      }));
      const mergedRuleById = new Map(mergedRules.map(rule => [rule.id, rule]));

      backendRules.forEach(item => {
        const scope = parseRuleScope(item.rule.scope);
        if (!scope?.roleId || typeof scope.statusId !== 'string') {
          return;
        }

        const statusKey = statusKeyByStatusId.get(scope.statusId);
        if (!statusKey) return;

        const fieldId = item.rule.targetEntityId;
        if (!fieldId) return;

        const fieldName = fieldNameById.get(fieldId);
        if (!fieldName) return;

        const matchingRule = mergedRuleById.get(scope.roleId);
        if (!matchingRule) return;

        if (!matchingRule.statusFields[statusKey]) {
          matchingRule.statusFields[statusKey] = {};
        }
        const accessFromMetadata = toAccessValueFromMetadata(item.rule.metadata);
        matchingRule.statusFields[statusKey][fieldName] = accessFromMetadata ?? toAccessValueFromAction(item.rule.action);
        nextRuleIdsByComposite[makeRuleCompositeKey(scope.roleId, statusKey, fieldId)] = item.rule.id;
      });

      setRuleIdsByComposite(nextRuleIdsByComposite);
      setRules(mergedRules);
    },
    [allFields, statusMeta, ticketTypeId]
  );

  useEffect(() => {
    if (!allRoles.length || !statusMeta.length) {
      setRules([]);
      setRuleIdsByComposite({});
      return;
    }

    const nextRules = buildDefaultRules();
    setRules(nextRules);

    fetchFieldVisibilityRules(nextRules);
  }, [allRoles, statusMeta, fieldNames, buildDefaultRules, fetchFieldVisibilityRules]);

  // Reconcile selection state when the underlying role/status data changes
  // (e.g. after a refetch or ticket-type switch): fall back to the first status,
  // clear the toolbar filter if its role disappeared, and drop `activeRoleId`
  // if the drawer is pointing at a role that no longer exists.
  useEffect(() => {
    if (!statusMeta.length) {
      setActiveStatus('');
    } else {
      setActiveStatus(prev => (prev && statusMeta.some(status => status.key === prev) ? prev : statusMeta[0].key));
    }

    if (toolbarRoleFilter !== 'all' && !rules.some(rule => rule.id === toolbarRoleFilter)) {
      setToolbarRoleFilter('all');
    }

    if (activeRoleId && !rules.some(rule => rule.id === activeRoleId)) {
      setActiveRoleId(null);
    }
  }, [activeRoleId, rules, statusMeta, toolbarRoleFilter]);

  const tabletSize = useMediaQuery(theme.breakpoints.down(1201));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const loading = useLoadingDelay(1000);
  const { filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl, isFilterActive, setFilterActive } = useFilterPanel();

  const wrapperStyle = useMemo(
    () => ({
      height: getGridWrapperHeight(tabletSize, toolbarRoleFilter !== 'all'),
      width: '100%' as const,
    }),
    [tabletSize, toolbarRoleFilter]
  );

  const dataGridSx = useMemo(() => getDataGridSx(theme), [theme]);

  const getVisibleCount = useCallback(
    (rule: RoleRule, statusId: string) => Object.values(rule.statusFields[statusId] ?? {}).filter(value => value === 'edit' || value === 'readOnly').length,
    []
  );

  const getStatusValue = useCallback(
    (rule: RoleRule, statusId: string) => `${getVisibleCount(rule, statusId)}/${fieldNames.length}`,
    [fieldNames.length, getVisibleCount]
  );
  const getStatusBreakdown = useCallback((rule: RoleRule, statusId: string) => summarizeAccessValues(Object.values(rule.statusFields[statusId] ?? {})), []);
  const getStatusLabel = useCallback((statusId: string) => statusMeta.find(item => item.key === statusId)?.label ?? statusId, [statusMeta]);

  const valueStyles = useMemo(
    () => ({
      color: theme.palette.text.primary,
      borderColor: theme.palette.divider,
      backgroundColor: theme.palette.background.paper,
    }),
    [theme]
  );

  const statusPillStyles = useMemo(
    () => ({
      color: theme.palette.info.main,
      borderColor: theme.palette.info.light,
      backgroundColor: alpha(theme.palette.info.main, 0.08),
    }),
    [theme]
  );

  const statusChipClickableSx = useMemo(
    () => ({
      ...getStatusPillButtonSx(true),
      color: statusPillStyles.color,
      border: `1px solid ${statusPillStyles.borderColor}`,
      backgroundColor: statusPillStyles.backgroundColor,
    }),
    [statusPillStyles]
  );

  const statusChipReadonlySx = useMemo(
    () => ({
      ...getStatusPillButtonSx(false),
      color: valueStyles.color,
      border: `1px solid ${valueStyles.borderColor}`,
      backgroundColor: valueStyles.backgroundColor,
    }),
    [valueStyles]
  );

  const closeDrawer = () => {
    setActiveRoleId(null);
    setDrawerBaseline(null);
  };

  const restoreDrawerBaseline = useCallback(() => {
    if (!activeRoleId || !activeStatus || !drawerBaseline) {
      return;
    }

    try {
      const baselineMap = (drawerBaseline ?? []).reduce<Record<string, FieldAccessValue>>((acc, item) => {
        if (item?.fieldName && (item.value === 'edit' || item.value === 'readOnly' || item.value === 'hidden')) {
          acc[item.fieldName] = item.value;
        }
        return acc;
      }, {});

      setRules(prev =>
        prev.map(rule => {
          if (rule.id !== activeRoleId) return rule;
          return {
            ...rule,
            statusFields: {
              ...rule.statusFields,
              [activeStatus]: fieldNames.reduce<Record<string, FieldAccessValue>>((acc, fieldName) => {
                acc[fieldName] = baselineMap[fieldName] ?? 'readOnly';
                return acc;
              }, {}),
            },
          };
        })
      );
      setIsDrawerDirty(false);
    } catch (error) {
      console.error('Failed to restore drawer baseline:', error);
    }
  }, [activeRoleId, activeStatus, drawerBaseline, fieldNames]);

  const restoreFilteredRoleBaseline = useCallback(() => {
    if (toolbarRoleFilter === 'all' || !filteredRoleBaseline) {
      return;
    }

    try {
      const baselineMap = (filteredRoleBaseline ?? []).reduce<Record<string, FieldAccessValue>>((acc, item) => {
        if (item?.statusKey && item?.fieldName && (item.value === 'edit' || item.value === 'readOnly' || item.value === 'hidden')) {
          acc[`${item.statusKey}|${item.fieldName}`] = item.value;
        }
        return acc;
      }, {});

      setRules(prev =>
        prev.map(rule => {
          if (rule.id !== toolbarRoleFilter) return rule;
          const nextStatusFields: Record<string, Record<string, FieldAccessValue>> = { ...rule.statusFields };

          statusMeta.forEach(status => {
            nextStatusFields[status.key] = fieldNames.reduce<Record<string, FieldAccessValue>>((acc, fieldName) => {
              acc[fieldName] = baselineMap[`${status.key}|${fieldName}`] ?? 'readOnly';
              return acc;
            }, {});
          });

          return {
            ...rule,
            statusFields: nextStatusFields,
          };
        })
      );
      setIsFilteredDirty(false);
    } catch (error) {
      console.error('Failed to restore filtered role baseline:', error);
    }
  }, [fieldNames, filteredRoleBaseline, statusMeta, toolbarRoleFilter]);

  const handleToolbarRoleFilterChange = useCallback((next: 'all' | string) => {
    setToolbarRoleFilter(next);
    if (next === 'all') return;
    setActiveRoleId(prev => (prev !== null && prev !== next ? null : prev));
  }, []);

  const roleFilterSelect = useMemo(
    () => <RoleFilterSelectControl loading={loading} value={toolbarRoleFilter} rules={rules} onChange={handleToolbarRoleFilterChange} />,
    [handleToolbarRoleFilterChange, loading, rules, toolbarRoleFilter]
  );

  const handleDensityChange = useCallback((newDensity: GridDensity) => setDensity(newDensity), []);

  const dataGridInitialState = useMemo(
    () => ({
      pagination: {
        paginationModel: { pageSize: 100 },
      },
    }),
    []
  );

  const dataGridSlots = useMemo(
    () => ({
      toolbar: CustomToolbar,
      noRowsOverlay: CustomNoRowsOverlay,
      noResultsOverlay: CustomNoResultOverlay,
    }),
    []
  );

  const panelSlotProps = useMemo(
    () => ({
      anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
      ...(!isFilterActive ? { placement: 'bottom-end' as const } : {}),
    }),
    [columnsButtonEl, filterButtonEl, isFilterActive]
  );

  const toolbarSlotProps = useMemo(
    () => ({
      showCreateButton: false,
      loadingState: loading,
      showSearchBar: true,
      searchPlaceholder: 'Search',
      showFilterButton: false,
      showColumnsButton: true,
      showDensitySelector: true,
      setFilterButtonEl,
      setColumnsButtonEl,
      setFilterActive,
      showCustomFilterButton: false,
      toolbarSlotAfterSearch: roleFilterSelect,
    }),
    [loading, roleFilterSelect, setColumnsButtonEl, setFilterActive, setFilterButtonEl]
  );

  const columnsPanelSlotProps = useMemo(
    () => ({
      sx: {
        [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
          display: 'none',
        },
      },
    }),
    []
  );

  const dataGridSlotProps = useMemo(
    () => ({
      panel: panelSlotProps,
      toolbar: toolbarSlotProps,
      columnsPanel: columnsPanelSlotProps,
    }),
    [columnsPanelSlotProps, panelSlotProps, toolbarSlotProps]
  );

  const handleRequestSave = useCallback((roleId?: string, closeAfterSave: boolean = true) => {
    setPendingSaveConfig({ roleId, closeAfterSave });
    setIsSaveConfirmOpen(true);
  }, []);

  // ── Dirty-State Tracking ─────────────────────────────────────────────
  // Baselines are JSON snapshots captured when a drawer/filter opens.
  // Comparing current state to the snapshot determines if changes exist.

  const getStatusFieldSnapshot = useCallback(
    (roleId: string | null, statusId: string): DrawerBaselineRow[] | null => {
      if (!roleId || !statusId) return null;
      const role = rules.find(rule => rule.id === roleId);
      if (!role) return null;

      return fieldNames.map(fieldName => ({
        fieldName,
        value: role.statusFields[statusId]?.[fieldName] ?? 'readOnly',
      }));
    },
    [rules, fieldNames]
  );

  const getRoleMatrixSnapshot = useCallback(
    (roleId: string | null): FilteredBaselineRow[] | null => {
      if (!roleId) return null;
      const role = rules.find(rule => rule.id === roleId);
      if (!role) return null;

      return statusMeta.flatMap(status =>
        fieldNames.map(fieldName => ({
          statusKey: status.key,
          fieldName,
          value: role.statusFields[status.key]?.[fieldName] ?? 'readOnly',
        }))
      );
    },
    [rules, statusMeta, fieldNames]
  );

  const hasDrawerChanges = useMemo(
    () => Boolean(activeRoleId && activeStatus && drawerBaseline && isDrawerDirty),
    [activeRoleId, activeStatus, drawerBaseline, isDrawerDirty]
  );

  const hasFilteredRoleChanges = useMemo(
    () => Boolean(toolbarRoleFilter !== 'all' && filteredRoleBaseline && isFilteredDirty),
    [filteredRoleBaseline, isFilteredDirty, toolbarRoleFilter]
  );

  const hasUnsavedChanges = useMemo(() => hasDrawerChanges || hasFilteredRoleChanges, [hasDrawerChanges, hasFilteredRoleChanges]);

  useEffect(() => {
    onDirtyChange?.(hasUnsavedChanges);
  }, [hasUnsavedChanges, onDirtyChange]);

  // Guard against browser close/refresh when there are unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Note: we intentionally do NOT intercept sidebar/Link navigation here.
  // The app-level navigation guard handles it; intercepting locally caused double dialogs.

  const handleRequestCloseDrawer = useCallback(() => {
    if (hasDrawerChanges) {
      setUnsavedDialogContext('drawer');
      setIsUnsavedDialogOpen(true);
      return;
    }
    closeDrawer();
  }, [hasDrawerChanges]);

  const handleRequestDiscardFiltered = useCallback(() => {
    if (!hasFilteredRoleChanges) {
      return;
    }
    setUnsavedDialogContext('filtered');
    setIsUnsavedDialogOpen(true);
  }, [hasFilteredRoleChanges]);

  useEffect(() => {
    if (!activeRoleId || !activeStatus || drawerBaseline) {
      return;
    }

    const initialSnapshot = getStatusFieldSnapshot(activeRoleId, activeStatus);
    if (initialSnapshot) {
      setDrawerBaseline(initialSnapshot);
      setIsDrawerDirty(false);
    }
  }, [activeRoleId, activeStatus, drawerBaseline, getStatusFieldSnapshot]);

  useEffect(() => {
    if (toolbarRoleFilter === 'all') {
      setFilteredRoleBaseline(null);
      setIsFilteredDirty(false);
      lastFilteredRoleRef.current = 'all';
      return;
    }

    // Only reset filtered baseline when the selected role filter changes.
    // If rules mutate while staying on the same filter, keep dirty state intact.
    if (lastFilteredRoleRef.current === toolbarRoleFilter) {
      return;
    }

    setFilteredRoleBaseline(getRoleMatrixSnapshot(toolbarRoleFilter));
    setIsFilteredDirty(false);
    lastFilteredRoleRef.current = toolbarRoleFilter;
  }, [getRoleMatrixSnapshot, toolbarRoleFilter]);

  // ── Save Logic ──────────────────────────────────────────────────────

  /**
   * Diffs the current role matrix against the captured baseline and returns
   * only the cells that changed — unchanged cells are skipped so we never
   * make redundant writes. Mode-dependent: a filtered save spans every status
   * for the selected role, while a drawer save is limited to `activeStatus`.
   */
  const getSaveTargets = useCallback(
    (params: { roleRule: RoleRule; roleIdToSave: string; isFilteredSave: boolean }) => {
      const { roleRule, roleIdToSave, isFilteredSave } = params;
      if (isFilteredSave) {
        const baselineMapByStatusAndField = parseFilteredBaseline(filteredRoleBaseline);
        return statusMeta.flatMap(status =>
          allFields
            .map(field => {
              const currentValue = roleRule.statusFields[status.key]?.[field.name] ?? 'readOnly';
              const baselineValue = baselineMapByStatusAndField?.[`${status.key}|${field.name}`] ?? 'readOnly';
              if (baselineMapByStatusAndField && currentValue === baselineValue) return null;
              return { statusKey: status.key, field, value: currentValue };
            })
            .filter((entry): entry is { statusKey: string; field: FieldOption; value: FieldAccessValue } => entry !== null)
        );
      }

      const currentStatusKey = activeStatus;
      const currentStatusId = getStatusIdFromKey(currentStatusKey);
      if (!currentStatusId) {
        throw new Error('No valid status selected for save.');
      }

      const baselineByFieldName = roleIdToSave === activeRoleId ? parseDrawerBaseline(drawerBaseline) : null;
      return allFields
        .map(field => {
          const currentValue = roleRule.statusFields[currentStatusKey]?.[field.name] ?? 'readOnly';
          const baselineValue = baselineByFieldName?.[field.name] ?? 'readOnly';
          if (baselineByFieldName && currentValue === baselineValue) return null;
          return { statusKey: currentStatusKey, field, value: currentValue };
        })
        .filter((entry): entry is { statusKey: string; field: FieldOption; value: FieldAccessValue } => entry !== null);
    },
    [activeRoleId, activeStatus, allFields, drawerBaseline, filteredRoleBaseline, statusMeta]
  );

  const handleSaveFieldVisibility = useCallback(
    async (roleIdOverride?: string, closeAfterSave: boolean = true) => {
      const roleIdToSave = roleIdOverride ?? activeRoleId;
      if (!ticketTypeId || !roleIdToSave) {
        if (closeAfterSave) closeDrawer();
        return;
      }

      const activeRoleRule = rules.find(rule => rule.id === roleIdToSave);
      if (!activeRoleRule) {
        if (closeAfterSave) closeDrawer();
        return;
      }

      setIsSaving(true);
      try {
        let addedCount = 0;
        let updatedCount = 0;

        // Filtered save = saving from the inline matrix (all statuses at once);
        // Drawer save = saving from the side drawer (single status only).
        const isFilteredSave = roleIdOverride !== undefined && closeAfterSave === false;

        const saveTargets = getSaveTargets({ roleRule: activeRoleRule, roleIdToSave, isFilteredSave });

        if (saveTargets.length === 0) {
          if (closeAfterSave) closeDrawer();
          return;
        }

        setSaveProgress({
          current: 0,
          total: saveTargets.length,
          currentRoleName: `Processing ${activeRoleRule.role}...`,
        });

        // Rebuilds the composite-key → ruleId map from a fresh backend snapshot.
        // Called once before the upsert pass and again after a conflict-retry
        // refetch, so create/update decisions always use the latest server state
        // rather than the stale component-level `ruleIdsByComposite`.
        const buildLatestRuleMap = (backendRules: TicketTypeRuleWithVersions[]) => {
          const statusKeyByStatusId = new Map(statusMeta.map(status => [getStatusIdFromKey(status.key), status.key]));
          const latestRuleIdByComposite: Record<string, string> = {};

          backendRules.forEach(item => {
            const scope = parseRuleScope(item.rule.scope);
            if (!scope?.roleId || !scope.statusId || !item.rule.targetEntityId) {
              return;
            }
            const statusKey = statusKeyByStatusId.get(scope.statusId);
            if (!statusKey) return;
            latestRuleIdByComposite[makeRuleCompositeKey(scope.roleId, statusKey, item.rule.targetEntityId)] = item.rule.id;
          });

          return latestRuleIdByComposite;
        };

        const abortSignal = componentAbortRef.current.signal;

        let latestBackendRulesResponse = await accessControlApi.getRules(
          ticketTypeId,
          {
            isActive: true,
            ruleType: RuleType.FieldVisibility.toString(),
          },
          abortSignal
        );
        let latestBackendRules = normalizeRulesResponse(latestBackendRulesResponse);
        let latestRuleIdByComposite = buildLatestRuleMap(latestBackendRules);
        let maxPriority = latestBackendRules.reduce((max, item) => Math.max(max, item.rule.priority ?? 0), 0);
        let refreshedOnConflict = false;

        // Upsert in batches to avoid overwhelming the backend with concurrent requests
        let processed = 0;
        const BATCH_SIZE = 5;
        const upsertOne = async (target: { statusKey: string; field: FieldOption; value: FieldAccessValue }) => {
          const { statusKey, field, value } = target;
          const statusId = getStatusIdFromKey(statusKey);
          if (!statusId) return;

          const action = toFieldVisibilityAction(value);
          const scope = JSON.stringify({ roleId: activeRoleRule.id, statusId });
          // Access level now rides on `action`; metadata is retired for new writes.
          const metadata = null;
          const compositeKey = makeRuleCompositeKey(activeRoleRule.id, statusKey, field.id);
          const existingRuleId = latestRuleIdByComposite[compositeKey] ?? ruleIdsByComposite[compositeKey];
          const priority = existingRuleId ? maxPriority : ++maxPriority;

          if (existingRuleId) {
            const updateRequest: UpdateTicketTypeRuleRequest = {
              ruleType: RuleType.FieldVisibility,
              scope,
              condition: null,
              action,
              targetEntityType: 'field',
              targetEntityId: field.id,
              metadata,
              priority,
              isActive: true,
            };
            await accessControlApi.updateRule(ticketTypeId, existingRuleId, updateRequest, abortSignal);
            updatedCount += 1;
            return;
          }

          const createRequest: CreateTicketTypeRuleRequest = {
            ruleType: RuleType.FieldVisibility,
            scope,
            condition: null as unknown as string,
            action,
            targetEntityType: 'field',
            targetEntityId: field.id,
            metadata,
            priority,
          };

          try {
            await accessControlApi.createRule(ticketTypeId, createRequest, abortSignal);
            addedCount += 1;
          } catch (createError) {
            // Race condition: another tab/user may have created the rule between our
            // initial fetch and now. Refetch the rules map once and retry as an update.
            if (!refreshedOnConflict) {
              latestBackendRulesResponse = await accessControlApi.getRules(
                ticketTypeId,
                { isActive: true, ruleType: RuleType.FieldVisibility.toString() },
                abortSignal
              );
              latestBackendRules = normalizeRulesResponse(latestBackendRulesResponse);
              latestRuleIdByComposite = buildLatestRuleMap(latestBackendRules);
              refreshedOnConflict = true;
            }
            const recoveredRuleId = latestRuleIdByComposite[compositeKey];

            if (recoveredRuleId) {
              const updateRequest: UpdateTicketTypeRuleRequest = {
                ruleType: RuleType.FieldVisibility,
                scope,
                condition: null,
                action,
                targetEntityType: 'field',
                targetEntityId: field.id,
                metadata,
                priority,
                isActive: true,
              };
              await accessControlApi.updateRule(ticketTypeId, recoveredRuleId, updateRequest, abortSignal);
              updatedCount += 1;
            } else {
              console.error('Field visibility create payload failed:', createRequest);
              throw createError;
            }
          }
        };

        for (let batchStart = 0; batchStart < saveTargets.length; batchStart += BATCH_SIZE) {
          const batch = saveTargets.slice(batchStart, batchStart + BATCH_SIZE);
          await Promise.all(batch.map(item => upsertOne(item)));
          processed += batch.length;
          setSaveProgress({
            current: processed,
            total: saveTargets.length,
            currentRoleName: `Processing ${activeRoleRule.role}...`,
          });
        }

        const defaultRules = buildDefaultRules();
        await fetchFieldVisibilityRules(defaultRules);
        if (isFilteredSave) {
          setFilteredRoleBaseline(getRoleMatrixSnapshot(roleIdToSave));
          setIsFilteredDirty(false);
        } else {
          setDrawerBaseline(getStatusFieldSnapshot(roleIdToSave, activeStatus));
          setIsDrawerDirty(false);
        }
        setSavedCount({ added: addedCount, updated: updatedCount });
        setIsSaveSuccessOpen(true);
        if (closeAfterSave) closeDrawer();
      } catch (error) {
        console.error('Failed to save field visibility:', error);
        setFetchError('Unable to save field visibility rules. Please try again.');
      } finally {
        setIsSaving(false);
        setSaveProgress({ current: 0, total: 0, currentRoleName: '' });
      }
    },
    [
      activeRoleId,
      buildDefaultRules,
      fetchFieldVisibilityRules,
      getSaveTargets,
      getStatusFieldSnapshot,
      getRoleMatrixSnapshot,
      ruleIdsByComposite,
      rules,
      statusMeta,
      ticketTypeId,
      activeStatus,
    ]
  );

  // ── Event Handlers & Rendering Helpers ───────────────────────────────

  const openDrawer = useCallback(
    (roleId: string, statusId: string) => {
      setActiveRoleId(roleId);
      setActiveStatus(statusId);
      setDrawerBaseline(getStatusFieldSnapshot(roleId, statusId));
    },
    [getStatusFieldSnapshot]
  );

  const getAccessChipStyles = useCallback(
    (value: FieldAccessValue): AccessChipStyle => {
      if (value === 'edit') {
        const color = theme.palette.success.dark;
        return {
          label: 'Edit',
          icon: EditOutlinedIcon,
          color,
          borderColor: alpha(theme.palette.success.main, 0.35),
          backgroundColor: alpha(theme.palette.success.main, 0.12),
        };
      }
      if (value === 'hidden') {
        const color = theme.palette.error.main;
        return {
          label: 'Hidden',
          icon: VisibilityOffOutlinedIcon,
          color,
          borderColor: alpha(theme.palette.error.main, 0.35),
          backgroundColor: alpha(theme.palette.error.main, 0.12),
        };
      }
      const color = theme.palette.warning.main;
      return {
        label: 'Read-Only',
        icon: LockOutlinedIcon,
        color,
        borderColor: alpha(theme.palette.warning.main, 0.38),
        backgroundColor: alpha(theme.palette.warning.main, 0.12),
      };
    },
    [theme]
  );
  const accessChipSxByValue = useMemo(
    () => ({
      edit: buildAccessChipSx(getAccessChipStyles('edit')),
      readOnly: buildAccessChipSx(getAccessChipStyles('readOnly')),
      hidden: buildAccessChipSx(getAccessChipStyles('hidden')),
    }),
    [getAccessChipStyles]
  );

  const cycleFieldVisibility = useCallback(
    (roleId: string, statusId: string, fieldName: string) => {
      setRules(prev =>
        prev.map(rule => {
          if (rule.id !== roleId) {
            return rule;
          }

          return {
            ...rule,
            statusFields: {
              ...rule.statusFields,
              [statusId]: {
                ...(rule.statusFields[statusId] ?? {}),
                [fieldName]: getNextAccessValue(rule.statusFields[statusId]?.[fieldName] ?? 'readOnly'),
              },
            },
          };
        })
      );
      if (roleId === activeRoleId && statusId === activeStatus) {
        setIsDrawerDirty(true);
      }
      if (toolbarRoleFilter !== 'all' && roleId === toolbarRoleFilter) {
        setIsFilteredDirty(true);
      }
    },
    [activeRoleId, activeStatus, toolbarRoleFilter]
  );

  const renderStatusChip = useCallback(
    (value: string, row: RoleRule, statusId: string, isClickable = true) => {
      const breakdown = getStatusBreakdown(row, statusId);
      const tooltipText = `${row.role} @ ${getStatusLabel(statusId)}: ${breakdown.edit} editable, ${breakdown.readOnly} read-only, ${breakdown.hidden} hidden`;

      return (
        <Tooltip title={tooltipText} arrow placement='top'>
          <Box
            component='button'
            onClick={isClickable ? () => openDrawer(row.id, statusId) : undefined}
            sx={isClickable ? statusChipClickableSx : statusChipReadonlySx}
          >
            {value}
          </Box>
        </Tooltip>
      );
    },
    [getStatusBreakdown, getStatusLabel, openDrawer, statusChipClickableSx, statusChipReadonlySx]
  );

  const selectedRole = useMemo(() => rules.find(rule => rule.id === toolbarRoleFilter) ?? null, [rules, toolbarRoleFilter]);

  const renderFieldVisibilityChip = useCallback(
    (value: FieldAccessValue, fieldName: string, statusId: string) => {
      if (!selectedRole) {
        return null;
      }
      const chipStyles = getAccessChipStyles(value);
      const ChipIcon = chipStyles.icon;

      return (
        <Box component='button' onClick={() => cycleFieldVisibility(selectedRole.id, statusId, fieldName)} sx={accessChipSxByValue[value]}>
          <ChipIcon sx={{ fontSize: 14 }} />
          {chipStyles.label}
        </Box>
      );
    },
    [cycleFieldVisibility, getAccessChipStyles, selectedRole]
  );

  // ── DataGrid Column Definitions ──────────────────────────────────────

  /** Columns for the "all roles" view: one role-name column + one column per status. */
  const roleColumns = useMemo<GridColDef<RoleRule>[]>(
    () => [
      {
        field: 'role',
        headerName: 'Roles',
        minWidth: 220,
        flex: 2,
      },
      ...statusMeta.map(status => ({
        field: status.key,
        headerName: status.label.toUpperCase(),
        minWidth: 120,
        flex: 1,
        align: 'center' as const,
        headerAlign: 'center' as const,
        sortable: false,
        filterable: false,
        renderCell: (params: GridRenderCellParams<RoleRule>) => renderStatusChip(getStatusValue(params.row, status.key), params.row, status.key),
      })),
    ],
    [getStatusValue, renderStatusChip, statusMeta]
  );

  /** Columns for the single-role "field matrix" view: field-name + access chips per status. */
  const fieldMatrixColumns = useMemo<GridColDef<FieldMatrixRow>[]>(
    () => [
      {
        field: 'fieldName',
        /* headerName: selectedRole ? `${selectedRole.role} / Status` : 'Field / Status', */
        headerName: 'Fields',
        minWidth: 220,
        flex: 2,
        renderCell: (params: GridRenderCellParams<FieldMatrixRow>) => {
          if (params.row.kind === 'summary') {
            return null;
          }

          return params.row.fieldName;
        },
      },
      ...statusMeta.map(status => ({
        field: status.key,
        headerName: status.label.toUpperCase(),
        minWidth: 120,
        flex: 1,
        align: 'center' as const,
        headerAlign: 'center' as const,
        sortable: false,
        filterable: false,
        renderCell: (params: GridRenderCellParams<FieldMatrixRow>) => {
          if (params.row.kind === 'summary' && selectedRole) {
            return renderStatusChip(getStatusValue(selectedRole, status.key), selectedRole, status.key, false);
          }
          return renderFieldVisibilityChip(params.value as FieldAccessValue, params.row.fieldName, status.key);
        },
      })),
    ],
    [getStatusValue, renderFieldVisibilityChip, renderStatusChip, selectedRole, statusMeta]
  );

  const roleRows = useMemo(() => rules, [rules]);

  const fieldMatrixRows = useMemo<FieldMatrixRow[]>(
    () =>
      selectedRole
        ? [
            {
              id: `${selectedRole.id}-summary`,
              kind: 'summary',
              fieldName: selectedRole.role,
              ...statusMeta.reduce<Record<string, FieldAccessValue>>((acc, status) => {
                acc[status.key] = 'readOnly';
                return acc;
              }, {}),
            },
            ...fieldNames.map(fieldName => {
              const row: FieldMatrixRow = {
                id: `${selectedRole.id}-${fieldName}`,
                kind: 'field',
                fieldName,
              };

              statusMeta.forEach(status => {
                row[status.key] = selectedRole.statusFields[status.key]?.[fieldName] ?? 'readOnly';
              });

              return row;
            }),
          ]
        : [],
    [fieldNames, selectedRole, statusMeta]
  );

  const gridRows = useMemo(() => (selectedRole ? fieldMatrixRows : roleRows), [selectedRole, fieldMatrixRows, roleRows]);
  const gridColumns = useMemo(() => (selectedRole ? fieldMatrixColumns : roleColumns), [selectedRole, fieldMatrixColumns, roleColumns]);

  const getRoleAccessSummary = useCallback(
    (role: RoleRule | null) => {
      if (!role) {
        return { edit: 0, readOnly: 0, hidden: 0 };
      }

      return statusMeta.reduce(
        (acc, status) => {
          Object.values(role.statusFields[status.key]).forEach(access => {
            if (access === 'edit') {
              acc.edit += 1;
            } else if (access === 'readOnly') {
              acc.readOnly += 1;
            } else {
              acc.hidden += 1;
            }
          });
          return acc;
        },
        { edit: 0, readOnly: 0, hidden: 0 }
      );
    },
    [statusMeta]
  );

  const summary = useMemo(() => getRoleAccessSummary(selectedRole), [getRoleAccessSummary, selectedRole]);

  const activeRole = useMemo(() => rules.find(rule => rule.id === activeRoleId) ?? null, [activeRoleId, rules]);
  const drawerSummary = useMemo(
    () => (activeRole ? getStatusBreakdown(activeRole, activeStatus) : { edit: 0, readOnly: 0, hidden: 0 }),
    [activeRole, activeStatus, getStatusBreakdown]
  );
  const activeStatusLabel = statusMeta.find(item => item.key === activeStatus)?.label ?? 'Status';
  const drawerEditPillSx = useMemo(() => getDrawerSummaryPillSx(theme, 'edit'), [theme]);
  const drawerReadOnlyPillSx = useMemo(() => getDrawerSummaryPillSx(theme, 'readOnly'), [theme]);
  const drawerHiddenPillSx = useMemo(() => getDrawerSummaryPillSx(theme, 'hidden'), [theme]);
  const drawerFieldRowSx = useMemo(
    () => ({
      ...DRAWER_FIELD_ROW_BASE_SX,
      border: `1px solid ${theme.palette.divider}`,
    }),
    [theme]
  );
  const handleDrawerRoleChange = useCallback(
    (nextRoleId: string) => {
      setActiveRoleId(nextRoleId);
      setDrawerBaseline(getStatusFieldSnapshot(nextRoleId, activeStatus));
      setIsDrawerDirty(false);
    },
    [activeStatus, getStatusFieldSnapshot]
  );

  const handleDrawerStatusChange = useCallback(
    (nextStatus: string) => {
      if (!activeRole) return;
      setActiveStatus(nextStatus);
      setDrawerBaseline(getStatusFieldSnapshot(activeRole.id, nextStatus));
      setIsDrawerDirty(false);
    },
    [activeRole, getStatusFieldSnapshot]
  );
  const handleDrawerRoleSelectChange = useCallback((e: SelectChangeEvent<string>) => handleDrawerRoleChange(e.target.value), [handleDrawerRoleChange]);
  const handleDrawerStatusSelectChange = useCallback((e: SelectChangeEvent<string>) => handleDrawerStatusChange(e.target.value), [handleDrawerStatusChange]);

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <LocalErrorBoundary>
      {toolbarRoleFilter !== 'all' && (
        <Grid container spacing={2} mt={0}>
          <Grid item xs={12} md={4} lg={4} xl={4}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title='Edit'
              amount={String(summary.edit)}
              avatarIcon={faPencil}
              showAvatarLeft={true}
              cardHeight='88px'
              avatarColor={WIDGET_AVATAR_COLOR}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showCardContent={false}
            />
          </Grid>

          <Grid item xs={12} md={4} lg={4} xl={4}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={WIDGET_AVATAR_COLOR}
              avatarIcon={faLockKeyhole}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showTitleAndValue={true}
              showCardContent={false}
              title='Read-Only'
              showAmount={true}
              amount={String(summary.readOnly)}
              cardHeight='88px'
            />
          </Grid>

          <Grid item xs={12} md={4} lg={4} xl={4}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={WIDGET_AVATAR_COLOR}
              avatarIcon={faEyeSlash}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showTitleAndValue={true}
              showCardContent={false}
              title='Hidden'
              showAmount={true}
              amount={String(summary.hidden)}
              cardHeight='88px'
            />
          </Grid>
        </Grid>
      )}
      <Card sx={{ mt: 2 }}>
        <div style={wrapperStyle}>
          <StyledDataGrid
            rows={gridRows}
            getRowId={row => row.id}
            columns={gridColumns}
            density={density}
            onDensityChange={handleDensityChange}
            sx={dataGridSx}
            pagination
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            initialState={dataGridInitialState}
            slots={dataGridSlots}
            slotProps={dataGridSlotProps}
          />
        </div>
      </Card>
      {toolbarRoleFilter !== 'all' && (
        <Grid container spacing={0} mt={2}>
          <Grid
            item
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
              <Button variant='text' color='inherit' onClick={handleRequestDiscardFiltered}>
                Discard
              </Button>
              <Button
                variant='contained'
                color='primary'
                onClick={() => handleRequestSave(toolbarRoleFilter, false)}
                disabled={isSaving || toolbarRoleFilter === 'all' || !hasFilteredRoleChanges}
              >
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      )}

      <CustomDrawer
        isOpen={Boolean(activeRole)}
        onClose={handleRequestCloseDrawer}
        title={activeRole ? `${activeRole.role} - ${activeStatusLabel}` : 'Field Visibility'}
        subTitle='Field visibility for this role at this status'
        drawerWidth={420}
        contentPadding={2}
        content={
          activeRole ? (
            <Stack spacing={2}>
              <Stack direction='row' spacing={1} justifyContent='space-between' alignItems='center' sx={DRAWER_SUMMARY_ROW_SX}>
                <Box sx={DRAWER_SUMMARY_SLOT_SX}>
                  <Box sx={drawerEditPillSx}>
                    <EditOutlinedIcon sx={{ fontSize: 18, color: 'success.dark' }} />
                    <Typography variant='body1' sx={DRAWER_SUMMARY_EDIT_TEXT_SX}>
                      Edit {drawerSummary.edit}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={DRAWER_SUMMARY_SLOT_SX}>
                  <Box sx={drawerReadOnlyPillSx}>
                    <LockOutlinedIcon sx={{ fontSize: 18, color: 'warning.main' }} />
                    <Typography variant='body1' sx={DRAWER_SUMMARY_READ_ONLY_TEXT_SX}>
                      Read-Only {drawerSummary.readOnly}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={DRAWER_SUMMARY_SLOT_SX}>
                  <Box sx={drawerHiddenPillSx}>
                    <VisibilityOffOutlinedIcon sx={{ fontSize: 18, color: 'error.main' }} />
                    <Typography variant='body1' sx={DRAWER_SUMMARY_HIDDEN_TEXT_SX}>
                      Hidden {drawerSummary.hidden}
                    </Typography>
                  </Box>
                </Box>
              </Stack>
              <Stack spacing={1.25} gap={2}>
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select value={activeRole.id} onChange={handleDrawerRoleSelectChange} size='medium' fullWidth label='Role'>
                    {rules.map(rule => (
                      <MenuItem key={rule.id} value={rule.id}>
                        {rule.role}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select value={activeStatus} onChange={handleDrawerStatusSelectChange} size='medium' fullWidth label='Status'>
                    {statusMeta.map(status => (
                      <MenuItem key={status.key} value={status.key}>
                        {status.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
              <Scrollbar sx={{ height: 'calc(100vh - 386px)' }}>
                <Stack spacing={1.25}>
                  <Typography variant='subtitle2' sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: 1 }}>
                    FIELDS ({fieldNames.length})
                  </Typography>
                  {fieldNames.map(fieldName => {
                    const accessValue = activeRole.statusFields[activeStatus]?.[fieldName] ?? 'readOnly';
                    const chipStyles = getAccessChipStyles(accessValue);
                    const ChipIcon = chipStyles.icon;

                    return (
                      <Box key={fieldName} sx={drawerFieldRowSx}>
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          {fieldName}
                        </Typography>
                        <Box
                          component='button'
                          onClick={() => cycleFieldVisibility(activeRole.id, activeStatus, fieldName)}
                          sx={accessChipSxByValue[accessValue]}
                        >
                          <ChipIcon sx={{ fontSize: 14 }} />
                          {chipStyles.label}
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>
              </Scrollbar>

              <Stack direction='row' spacing={1} justifyContent='flex-end'>
                <Button variant='contained' color='inherit' onClick={handleRequestCloseDrawer}>
                  Cancel
                </Button>
                <Button variant='contained' onClick={() => handleRequestSave()} disabled={isSaving || !hasDrawerChanges}>
                  {isSaving ? 'Saving...' : 'Save'}
                </Button>
              </Stack>
            </Stack>
          ) : null
        }
      />

      <Dialog open={isSaving} PaperProps={{ sx: PUBLISH_DIALOG_PAPER_SX }}>
        <DialogContent sx={PUBLISH_DIALOG_CONTENT_SX}>
          <Box sx={PUBLISH_ICON_BOX_SX}>
            <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 32, color: 'white' }} />
          </Box>
          <Typography variant='h6' fontWeight={700}>
            Publishing Rules
          </Typography>
          <Box sx={{ width: '100%' }}>
            <LinearProgress variant='determinate' value={saveProgress.total > 0 ? (saveProgress.current / saveProgress.total) * 100 : 0} sx={progressBarSx} />
          </Box>
          <Typography variant='body2' color='text.secondary'>
            {saveProgress.currentRoleName || 'Preparing...'}
          </Typography>
          <Typography variant='caption' color='text.disabled'>
            {saveProgress.current} of {saveProgress.total} rule(s) processed
          </Typography>
        </DialogContent>
      </Dialog>

      <CustomDialog
        isOpen={isSaveConfirmOpen}
        onClose={() => {
          setIsSaveConfirmOpen(false);
          setPendingSaveConfig(null);
        }}
        icon={faCloudArrowUp}
        iconBackgroundColor='primary.main'
        title='Publish Rules'
        content='Are you sure you want to update field visibility rules? This action will create/update the rules in the system.'
        button1Text='Cancel'
        button2Text='Publish'
        Button1={() => {
          setIsSaveConfirmOpen(false);
          setPendingSaveConfig(null);
        }}
        Button2={async () => {
          const config = pendingSaveConfig;
          setIsSaveConfirmOpen(false);
          if (!config) return;
          await handleSaveFieldVisibility(config.roleId, config.closeAfterSave);
          setPendingSaveConfig(null);
        }}
      />

      <CustomDialog
        isOpen={isSaveSuccessOpen}
        onClose={() => setIsSaveSuccessOpen(false)}
        icon={faCheckCircle}
        iconBackgroundColor='success.main'
        title='Rules Published'
        content={`${savedCount.added === 0 && savedCount.updated === 0 ? 'No changes were detected.' : `${savedCount.added > 0 ? `${savedCount.added} added` : ''}${savedCount.added > 0 && savedCount.updated > 0 ? ' and ' : ''}${savedCount.updated > 0 ? `${savedCount.updated} updated` : ''} field visibility rule(s) have been successfully published.`}`}
        button1Text='OK'
        Button1={() => setIsSaveSuccessOpen(false)}
      />

      <CustomDialog
        isOpen={isUnsavedDialogOpen}
        onClose={() => {
          setIsUnsavedDialogOpen(false);
          setUnsavedDialogContext(null);
        }}
        icon={faTimesCircle}
        iconBackgroundColor='warning.main'
        title='Unsaved Changes'
        content='You have unsaved changes. Are you sure you want to leave? Your changes will be lost.'
        button1Text='Cancel'
        button2Text='Leave'
        Button1={() => {
          setIsUnsavedDialogOpen(false);
          setUnsavedDialogContext(null);
        }}
        Button2={() => {
          if (unsavedDialogContext === 'drawer') {
            restoreDrawerBaseline();
            closeDrawer();
          } else if (unsavedDialogContext === 'filtered') {
            restoreFilteredRoleBaseline();
          }
          setIsUnsavedDialogOpen(false);
          setUnsavedDialogContext(null);
        }}
      />
    </LocalErrorBoundary>
  );
};
