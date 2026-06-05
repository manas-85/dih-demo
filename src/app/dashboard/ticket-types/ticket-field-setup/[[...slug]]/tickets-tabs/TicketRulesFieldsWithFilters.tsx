'use client';
/**
 * Module: TicketRulesFieldsVisibilityWithFilters
 *
 * Manages per-role, per-status field visibility rules for a ticket type.
 * Renders a tree data grid grouped by Role where each row is a field
 * and each column is a status. Cells show an editable access chip (edit/readOnly/hidden)
 * that cycles on click.
 *
 * Persistence uses the access-control rules API with RuleType.FieldVisibility.
 * Each rule's `scope` encodes { roleId, statusId } and the access level is
 * carried on `action` directly (edit | readonly | hidden). `metadata` is null
 * on new writes; the legacy `metadata.access` side-channel is still honored
 * during read-back so pre-migration rules continue to deserialize correctly.
 */
import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import LinearProgress from '@mui/material/LinearProgress';
import { faCheckCircle, faChevronDown, faChevronUp } from '@fortawesome/pro-light-svg-icons';
import useMediaQuery from '@mui/material/useMediaQuery';
import { alpha, type Theme, useTheme } from '@mui/material/styles';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import IconButton from '@mui/material/IconButton';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import ListItemText from '@mui/material/ListItemText';
import { useLoadingDelay, useFilterPanel } from '@/custom-hooks';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { useUI } from '@/lib/hooks/use-ui';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCloudArrowUp } from '@fortawesome/pro-solid-svg-icons';

import { accessControlApi } from '@/app/api/ticket-types/access-control';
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

// ── Style Constants ──────────────────────────────────────────────────

const PUBLISH_DIALOG_PAPER_SX = { width: '100%', maxWidth: 430, borderRadius: 4, p: 1 } as const;
const PUBLISH_DIALOG_CONTENT_SX = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 3 } as const;
const PUBLISH_ICON_BOX_SX = {
  width: 72,
  height: 72,
  borderRadius: 3,
  bgcolor: 'primary.main',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
} as const;

const ACCESS_CHIP_BUTTON_BASE_SX = {
  minWidth: 92,
  borderRadius: 1.25,
  px: 1,
  py: 0.5,
  fontSize: '14px',
  fontWeight: 700,
  cursor: 'pointer',
  fontFamily: 'inherit',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.5,
  '&:hover': { opacity: 0.88 },
} as const;

const getDataGridSx = (theme: Theme) => {
  const isDark = theme.palette.mode === 'dark';
  const hoverBg = isDark ? (theme.palette.neutral?.[800] ?? 'rgb(28, 37, 54)') : alpha(theme.palette.primary.light, 0.08);
  return {
    ...dataGridStylesListView,
    '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered': {
      backgroundColor: `${hoverBg} !important`,
    },
    '& .MuiDataGrid-cell[data-field="actions"]': {
      visibility: 'hidden',
    },
    '& .MuiDataGrid-row:hover .MuiDataGrid-cell[data-field="actions"]': {
      visibility: 'visible',
    },
  };
};

// ── Pure Helpers ─────────────────────────────────────────────────────

type FieldAccessValue = 'edit' | 'readOnly' | 'hidden';

const parseRuleScope = (scope: string): { roleId?: string; statusId?: string } | null => {
  try {
    const parsed = JSON.parse(scope) as { roleId?: string; statusId?: string };
    return typeof parsed?.roleId === 'string' ? parsed : null;
  } catch {
    return null;
  }
};

const getStatusIdFromKey = (statusKey: string) => statusKey.replace(/^status_/, '');

/**
 * Maps backend action strings to the internal FieldAccessValue union.
 * Canonical values from the API are `edit` / `readonly` / `hidden`; legacy
 * variants (`show`, `hide`, `editable`, `read-only`, `read_only`) are still
 * accepted so pre-migration rows deserialize unchanged.
 */
const toAccessValueFromAction = (action: string): FieldAccessValue => {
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

const makeRuleCompositeKey = (roleId: string, statusKey: string, fieldId: string) => `${roleId}|${statusKey}|${fieldId}`;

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
        return { rule: maybeWrapped.rule as TicketTypeRule, versions: Array.isArray(maybeWrapped.versions) ? maybeWrapped.versions : [] };
      }
      const maybeRule = item as Partial<TicketTypeRule>;
      if (maybeRule?.id && maybeRule?.scope) {
        return { rule: maybeRule as TicketTypeRule, versions: [] };
      }
      return null;
    })
    .filter((row): row is TicketTypeRuleWithVersions => Boolean(row));
};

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

const buildAccessChipSx = (chipStyles: AccessChipStyle) =>
  ({
    ...ACCESS_CHIP_BUTTON_BASE_SX,
    border: `1px solid ${chipStyles.borderColor}`,
    backgroundColor: chipStyles.backgroundColor,
    color: chipStyles.color,
  }) as const;

// ── Bulk-set chip with dropdown ──────────────────────────────────────

interface BulkSetChipProps {
  chipSx: Record<string, unknown>;
  icon: React.ElementType;
  label: string;
  onSetAll: (value: FieldAccessValue) => void;
}

const BulkSetChip: React.FC<BulkSetChipProps> = ({ chipSx, icon: ChipIcon, label, onSetAll }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  return (
    <>
      <Box component='button' onClick={e => setAnchorEl(e.currentTarget)} sx={chipSx}>
        <ChipIcon sx={{ fontSize: 14 }} />
        {label}
      </Box>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 180, mt: 0.5 } } }}
      >
        <MenuItem
          onClick={() => {
            onSetAll('edit');
            setAnchorEl(null);
          }}
        >
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}>Set all Edit</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onSetAll('readOnly');
            setAnchorEl(null);
          }}
        >
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}>Set all Read-Only</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onSetAll('hidden');
            setAnchorEl(null);
          }}
        >
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}>Set all Hidden</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

interface BulkSetBarsProps {
  segments: { count: number; color: string }[];
  e: number;
  ro: number;
  h: number;
  onSetAll: (value: FieldAccessValue) => void;
}

const BulkSetBars: React.FC<BulkSetBarsProps> = ({ segments, e, ro, h, onSetAll }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  return (
    <>
      <Box
        component='button'
        onClick={evt => setAnchorEl(evt.currentTarget)}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.75,
          cursor: 'pointer',
          background: 'none',
          border: 'none',
          fontFamily: 'inherit',
          borderRadius: 1,
          px: 0.5,
          py: 0.25,
          '&:hover': { backgroundColor: 'action.hover' },
        }}
      >
        <Box sx={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
          {segments.map((seg, si) =>
            Array.from({ length: seg.count }).map((_, bi) => (
              <Box key={`${si}-${bi}`} sx={{ width: 8, height: 20, borderRadius: '3px', backgroundColor: seg.color }} />
            ))
          )}
        </Box>
        <Typography sx={{ fontSize: 14, fontWeight: 600, color: 'text.secondary' }}>mixed</Typography>
      </Box>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 180, mt: 0.5 } } }}
      >
        <MenuItem
          onClick={() => {
            onSetAll('edit');
            setAnchorEl(null);
          }}
        >
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}>Set all Edit</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onSetAll('readOnly');
            setAnchorEl(null);
          }}
        >
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}>Set all Read-Only</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onSetAll('hidden');
            setAnchorEl(null);
          }}
        >
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}>Set all Hidden</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

// ── Row actions menu (3-dot) ─────────────────────────────────────────

interface RowActionsMenuProps {
  onSetAll: (value: FieldAccessValue) => void;
}

const RowActionsMenu: React.FC<RowActionsMenuProps> = ({ onSetAll }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  return (
    <>
      <IconButton
        size='small'
        onClick={e => {
          e.stopPropagation();
          setAnchorEl(e.currentTarget);
        }}
      >
        <MoreVertIcon sx={{ fontSize: 18 }} />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { borderRadius: 2, minWidth: 180, mt: 0.5 } } }}
      >
        <MenuItem
          onClick={() => {
            onSetAll('edit');
            setAnchorEl(null);
          }}
        >
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}>Set all Edit</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onSetAll('readOnly');
            setAnchorEl(null);
          }}
        >
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}>Set all Read-Only</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onSetAll('hidden');
            setAnchorEl(null);
          }}
        >
          <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}>Set all Hidden</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

// ── Error Boundary ───────────────────────────────────────────────────

class LocalErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  override state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('FieldVisibility crashed:', error, errorInfo);
  }
  private readonly handleRetry = () => {
    this.setState({ hasError: false });
  };
  override render() {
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

// ── Types ────────────────────────────────────────────────────────────

interface RoleFieldRule {
  id: string;
  role: string;
  statusFields: Record<string, Record<string, FieldAccessValue>>;
}

/** Flat grid row — either a group (role) header or a field child. */
interface FieldGridRow {
  id: string;
  /** Display name — role name for groups, field name for children. */
  displayName: string;
  /** 'group' = role header row, 'child' = field row. */
  kind: 'group' | 'child';
  roleId: string;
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
  ticketTypeId: string;
  onDirtyChange?: (dirty: boolean) => void;
}

// ── Component ────────────────────────────────────────────────────────

export const TicketRulesFieldsVisibilityWithFilters = ({ ticketTypeId, onDirtyChange }: TicketRulesFieldsVisibilityWithFiltersProps) => {
  const componentAbortRef = useRef<AbortController>(new AbortController());
  const { showSnackbar } = useUI();
  useEffect(() => {
    const c = componentAbortRef.current;
    return () => c.abort();
  }, []);

  const theme = useTheme();
  const [density, setDensity] = useState<GridDensity>('standard');
  const [rules, setRules] = useState<RoleFieldRule[]>([]);
  const rulesRef = useRef<RoleFieldRule[]>(rules);
  rulesRef.current = rules;
  const [ruleIdsByComposite, setRuleIdsByComposite] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState({ current: 0, total: 0, currentRoleName: '' });
  const [isSaveConfirmOpen, setIsSaveConfirmOpen] = useState(false);
  const [isSaveSuccessOpen, setIsSaveSuccessOpen] = useState(false);
  const [savedCount, setSavedCount] = useState({ added: 0, updated: 0 });
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [emptyStateType, setEmptyStateType] = useState<'no-roles' | null>(null);
  const [allRoles, setAllRoles] = useState<RoleOption[]>([]);
  const [allStatuses, setAllStatuses] = useState<StatusOption[]>([]);
  const [allFields, setAllFields] = useState<FieldOption[]>([]);
  const [baselineSnapshot, setBaselineSnapshot] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());
  /** Roles where the progress bar is toggled to show text counts instead. */
  const [showCountsRoles, setShowCountsRoles] = useState<Set<string>>(new Set());
  /** Role filter: 'all' shows all roles, a specific roleId filters to that role only. */
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<'all' | string>('all');
  const [searchText, setSearchText] = useState('');
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    if (!fetchError) return;
    showSnackbar('error', fetchError);
    setFetchError(null);
  }, [fetchError, showSnackbar]);
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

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

  // ── Data Fetching ──────────────────────────────────────────────────

  useEffect(() => {
    const controller = new AbortController();

    /**
     * Fetch roles that have at least one active RBAC rule for this ticket type.
     * This is the authoritative "configured roles" list — a role removed from
     * Access Control won't appear here, which naturally hides it from the grid.
     * Its existing Field Visibility rules remain in the backend untouched, so
     * re-adding the role in AC restores the prior config verbatim.
     */
    const fetchRoles = async (): Promise<RoleOption[]> => {
      try {
        const roles = await accessControlApi.getRbacRoles(ticketTypeId, controller.signal);
        if (controller.signal.aborted) return [];
        return roles.map(role => ({ id: role.id, name: role.name }));
      } catch (error) {
        if (!controller.signal.aborted) console.error('Failed to fetch RBAC-configured roles:', error);
        return [];
      }
    };

    /**
     * Fetches field-bank data for the current ticket type and normalizes it into
     * `FieldOption[]` for matrix rendering.
     *
     * The API has returned multiple payload shapes over time:
     * - `TicketField[]`
     * - `{ data: TicketField[] }`
     * - grouped objects containing `fields` / `previewFields` / `coreFields` /
     *   `optionalFields` / `customFields` (at root or nested under `data`).
     *
     * For grouped payloads, required/system fields are excluded because this
     * screen only edits configurable field visibility.
     *
     * @returns Normalized `{ id, name }` options used by the UI.
     */
    const fetchFields = async (): Promise<FieldOption[]> => {
      try {
        const fieldBank = await ticketTypesApi.getTicketTypeFieldBank(ticketTypeId, controller.signal);
        if (controller.signal.aborted) return [];

        const fieldBankRecord = fieldBank as unknown as Record<string, unknown>;
        // Single-pass normalization:
        // - handles all payload variants
        // - deduplicates by field ID while iterating
        // - avoids building large intermediate arrays
        const dedupedFieldOptions = new Map<string, FieldOption>();
        const appendField = (field: TicketField) => {
          if (!field?.id || dedupedFieldOptions.has(field.id)) return;
          dedupedFieldOptions.set(field.id, {
            id: field.id,
            name: field.displayName || field.fieldName,
          });
        };

        if (Array.isArray(fieldBank)) {
          (fieldBank as TicketField[]).forEach(appendField);
          return Array.from(dedupedFieldOptions.values());
        }

        if (Array.isArray(fieldBankRecord?.data)) {
          (fieldBankRecord.data as TicketField[]).forEach(appendField);
          return Array.from(dedupedFieldOptions.values());
        }

        // Probe both root and nested `data` objects so we can support legacy and
        // current response wrappers with one normalization path.
        const objectCandidates = [
          fieldBankRecord,
          typeof fieldBankRecord?.data === 'object' && fieldBankRecord?.data !== null ? (fieldBankRecord.data as Record<string, unknown>) : null,
        ].filter(Boolean) as Record<string, unknown>[];

        objectCandidates.forEach(candidate => {
          const groupedFields = [
            Array.isArray(candidate.previewFields) ? (candidate.previewFields as TicketField[]) : [],
            Array.isArray(candidate.coreFields) ? (candidate.coreFields as TicketField[]) : [],
            Array.isArray(candidate.optionalFields) ? (candidate.optionalFields as TicketField[]) : [],
            Array.isArray(candidate.customFields) ? (candidate.customFields as TicketField[]) : [],
          ];

          groupedFields.forEach(group => {
            group.forEach(field => {
              // // Required/system fields are not configurable in this screen, so we
              // // retain only optional/custom candidates when flattening grouped payloads.
              // if (field?.isRequired == true) return;
              appendField(field);
            });
          });
        });

        return Array.from(dedupedFieldOptions.values());
      } catch (error) {
        if (!controller.signal.aborted) console.error('Failed to fetch field bank:', error);
        return [];
      }
    };

    const fetchStatuses = async (): Promise<StatusOption[]> => {
      try {
        const statusesByType = await ticketStatusesApi.getTicketStatusesByType(ticketTypeId, controller.signal);
        if (controller.signal.aborted) return [];
        let globalOrder = 0;
        const flattenedStatuses = (statusesByType.categories ?? []).flatMap(category =>
          (category.statuses ?? []).map(status => ({
            ...status,
            globalSortOrder: globalOrder++,
          }))
        );
        return flattenedStatuses.map(status => ({
          id: status.id,
          name: status.statusName,
          sortOrder: status.globalSortOrder,
        }));
      } catch (error) {
        if (!controller.signal.aborted) console.error('Failed to fetch statuses:', error);
        return [];
      }
    };

    const fetchAll = async () => {
      if (!ticketTypeId) {
        setAllRoles([]);
        setAllFields([]);
        setAllStatuses([]);
        return;
      }

      const [roles, fields, statuses] = await Promise.all([fetchRoles(), fetchFields(), fetchStatuses()]);
      if (controller.signal.aborted) return;

      // var filteredFields=fields.filter(field=>field.i);
      setAllRoles(roles);
      setAllFields(fields);
      setAllStatuses(statuses);

      if (!roles.length) {
        setEmptyStateType('no-roles');
        setIsInitialLoading(false);
      } else if (!fields.length) {
        setFetchError('Unable to load fields for this ticket type.');
        setIsInitialLoading(false);
      } else if (!statuses.length) {
        setFetchError('Unable to load statuses for this ticket type.');
        setIsInitialLoading(false);
      }
    };

    fetchAll();
    return () => controller.abort();
  }, [ticketTypeId]);

  // ── Derived / Memoized ────────────────────────────────────────────

  const fieldNames = useMemo(() => allFields.map(f => f.name), [allFields]);
  const statusMeta = useMemo(
    () =>
      [...allStatuses]
        .filter(s => s.id && s.name)
        .sort((a, b) => (a.sortOrder ?? Infinity) - (b.sortOrder ?? Infinity))
        .map(s => ({ key: `status_${s.id}`, label: s.name })),
    [allStatuses]
  );

  const buildDefaultRules = useCallback((): RoleFieldRule[] => {
    return allRoles.map(role => {
      const statusFields: Record<string, Record<string, FieldAccessValue>> = {};
      statusMeta.forEach(s => {
        statusFields[s.key] = fieldNames.reduce<Record<string, FieldAccessValue>>((acc, n) => {
          acc[n] = 'readOnly';
          return acc;
        }, {});
      });
      return { id: role.id, role: role.name, statusFields };
    });
  }, [allRoles, statusMeta, fieldNames]);

  const fetchFieldVisibilityRules = useCallback(
    async (baseRules: RoleFieldRule[]) => {
      if (!ticketTypeId) return;
      let backendRules: TicketTypeRuleWithVersions[] = [];
      try {
        const resp = await accessControlApi.getRules(
          ticketTypeId,
          { isActive: true, ruleType: RuleType.FieldVisibility.toString() },
          componentAbortRef.current.signal
        );
        backendRules = normalizeRulesResponse(resp);
      } catch (err) {
        setFetchError('Unable to load field visibility rules. Please refresh and try again.');
        setIsInitialLoading(false);
        return;
      }

      const fieldNameById = new Map(allFields.map(f => [f.id, f.name]));
      const statusKeyById = new Map(statusMeta.map(s => [getStatusIdFromKey(s.key), s.key]));
      const nextIds: Record<string, string> = {};
      const merged = baseRules.map(r => ({ ...r, statusFields: { ...r.statusFields } }));
      const mergedById = new Map(merged.map(r => [r.id, r]));

      backendRules.forEach(item => {
        const scope = parseRuleScope(item.rule.scope);
        if (!scope?.roleId || typeof scope.statusId !== 'string') return;
        const statusKey = statusKeyById.get(scope.statusId);
        if (!statusKey) return;
        const fieldId = item.rule.targetEntityId;
        if (!fieldId) return;
        const fieldName = fieldNameById.get(fieldId);
        if (!fieldName) return;
        const match = mergedById.get(scope.roleId);
        if (!match) return;
        if (!match.statusFields[statusKey]) match.statusFields[statusKey] = {};
        const fromMeta = toAccessValueFromMetadata(item.rule.metadata);
        match.statusFields[statusKey][fieldName] = fromMeta ?? toAccessValueFromAction(item.rule.action);
        nextIds[makeRuleCompositeKey(scope.roleId, statusKey, fieldId)] = item.rule.id;
      });

      setRuleIdsByComposite(nextIds);
      setRules(merged);
      setBaselineSnapshot(JSON.stringify(merged.map(r => r.statusFields)));
      setIsDirty(false);
      setIsInitialLoading(false);
    },
    [allFields, statusMeta, ticketTypeId]
  );

  useEffect(() => {
    if (!allRoles.length || !statusMeta.length) {
      setRules([]);
      return;
    }
    const defaults = buildDefaultRules();
    setRules(defaults);
    fetchFieldVisibilityRules(defaults);
    // Expand the first group by default
    if (allRoles.length > 0 && expandedRoles.size === 0) {
      setExpandedRoles(new Set([allRoles[0].id]));
    }
  }, [allRoles, statusMeta, fieldNames, buildDefaultRules, fetchFieldVisibilityRules]);

  // ── Dirty tracking ─────────────────────────────────────────────────

  useEffect(() => {
    if (!baselineSnapshot) return;
    const current = JSON.stringify(rules.map(r => r.statusFields));
    setIsDirty(current !== baselineSnapshot);
  }, [rules, baselineSnapshot]);

  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  // ── Grid config ────────────────────────────────────────────────────

  const tabletSize = useMediaQuery(theme.breakpoints.down(1201));
  const loading = useLoadingDelay(1000);
  const { filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl, isFilterActive, setFilterActive } = useFilterPanel();

  const roleFilterSelect = useMemo(() => {
    if (loading) {
      return <Skeleton animation='wave' variant='rounded' width={180} height={40} />;
    }
    return (
      <FormControl size='small' sx={{ minWidth: 180 }}>
        <Select
          value={selectedRoleFilter}
          onChange={e => setSelectedRoleFilter(e.target.value as 'all' | string)}
          displayEmpty
          variant='outlined'
          sx={{
            borderRadius: '8px',
            backgroundColor: (t: Theme) => (t.palette.mode === 'dark' ? 'transparent' : t.palette.background.paper),
            '& .MuiOutlinedInput-notchedOutline': { borderColor: (t: Theme) => t.palette.divider },
            '& .MuiSelect-select': { py: 1.125, fontSize: '14px', fontWeight: 600 },
          }}
        >
          <MenuItem value='all'>All Roles</MenuItem>
          {rules.map(r => (
            <MenuItem key={r.id} value={r.id}>
              {r.role}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }, [loading, selectedRoleFilter, rules]);

  const wrapperStyle = useMemo(
    () => ({
      height: tabletSize ? 'calc(100dvh - 342px)' : 'calc(100dvh - 240px)',
      width: '100%' as const,
    }),
    [tabletSize]
  );

  const dataGridSx = useMemo(() => getDataGridSx(theme), [theme]);

  const getAccessChipStyles = useCallback(
    (value: FieldAccessValue): AccessChipStyle => {
      if (value === 'edit')
        return {
          label: 'Edit',
          icon: EditOutlinedIcon,
          color: theme.palette.success.dark,
          borderColor: alpha(theme.palette.success.main, 0.35),
          backgroundColor: alpha(theme.palette.success.main, 0.12),
        };
      if (value === 'hidden')
        return {
          label: 'Hidden',
          icon: VisibilityOffOutlinedIcon,
          color: theme.palette.error.main,
          borderColor: alpha(theme.palette.error.main, 0.35),
          backgroundColor: alpha(theme.palette.error.main, 0.12),
        };
      return {
        label: 'Read-Only',
        icon: LockOutlinedIcon,
        color: theme.palette.warning.main,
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

  const cycleFieldAccess = useCallback((roleId: string, statusKey: string, fieldName: string) => {
    setRules(prev =>
      prev.map(r => {
        if (r.id !== roleId) return r;
        return {
          ...r,
          statusFields: {
            ...r.statusFields,
            [statusKey]: {
              ...(r.statusFields[statusKey] ?? {}),
              [fieldName]: getNextAccessValue(r.statusFields[statusKey]?.[fieldName] ?? 'readOnly'),
            },
          },
        };
      })
    );
  }, []);

  // ── Bulk-set handler for group rows ─────────────────────────────

  const bulkSetAll = useCallback(
    (roleId: string, statusKey: string, value: FieldAccessValue) => {
      setRules(prev =>
        prev.map(r => {
          if (r.id !== roleId) return r;
          const updatedFields: Record<string, FieldAccessValue> = {};
          for (const name of fieldNames) {
            updatedFields[name] = value;
          }
          return {
            ...r,
            statusFields: {
              ...r.statusFields,
              [statusKey]: updatedFields,
            },
          };
        })
      );
    },
    [fieldNames]
  );

  const toggleRole = useCallback((roleId: string) => {
    setExpandedRoles(prev => {
      const next = new Set(prev);
      if (next.has(roleId)) next.delete(roleId);
      else next.add(roleId);
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    const targetRules = selectedRoleFilter === 'all' ? rules : rules.filter(r => r.id === selectedRoleFilter);
    setExpandedRoles(new Set(targetRules.map(r => r.id)));
  }, [rules, selectedRoleFilter]);

  const collapseAll = useCallback(() => {
    setExpandedRoles(new Set());
  }, []);

  const isAllExpanded = useMemo(() => {
    const visibleRules = selectedRoleFilter === 'all' ? rules : rules.filter(r => r.id === selectedRoleFilter);
    return visibleRules.length > 0 && visibleRules.every(r => expandedRoles.has(r.id));
  }, [rules, expandedRoles, selectedRoleFilter]);

  // Auto-expand the selected role when filtering to a specific role
  useEffect(() => {
    if (selectedRoleFilter !== 'all') {
      setExpandedRoles(new Set([selectedRoleFilter]));
    }
  }, [selectedRoleFilter]);

  const toggleProgressView = useCallback((roleId: string) => {
    setShowCountsRoles(prev => {
      const next = new Set(prev);
      if (next.has(roleId)) next.delete(roleId);
      else next.add(roleId);
      return next;
    });
  }, []);

  const expandCollapseButton = useMemo(
    () => (
      <Button
        variant='outlined'
        size='small'
        onClick={isAllExpanded ? collapseAll : expandAll}
        startIcon={<FontAwesomeIcon icon={isAllExpanded ? faChevronUp : faChevronDown} style={{ fontSize: 16 }} />}
        sx={{
          textTransform: 'none',
          fontSize: '14px',
          fontWeight: 600,
          borderColor: (t: Theme) => t.palette.divider,
          px: 1.5,
          height: 36,
          whiteSpace: 'nowrap',
          '&:hover': { borderColor: 'primary.main', color: 'primary.main' },
        }}
      >
        {isAllExpanded ? 'Collapse All' : 'Expand All'}
      </Button>
    ),
    [isAllExpanded, collapseAll, expandAll]
  );

  /** Set all statuses across an entire row to a single value.
   *  For group rows: sets every field x every status under that role.
   *  For child rows: sets every status for that one field under that role. */
  const setRowAll = useCallback(
    (roleId: string, fieldName: string | null, value: FieldAccessValue) => {
      setRules(prev =>
        prev.map(r => {
          if (r.id !== roleId) return r;
          const nextStatusFields = { ...r.statusFields };
          for (const sk of Object.keys(nextStatusFields)) {
            if (fieldName) {
              // Child row — only this field across all statuses
              nextStatusFields[sk] = { ...nextStatusFields[sk], [fieldName]: value };
            } else {
              // Group row — all fields across all statuses
              const updated: Record<string, FieldAccessValue> = {};
              for (const name of fieldNames) {
                updated[name] = value;
              }
              nextStatusFields[sk] = updated;
            }
          }
          return { ...r, statusFields: nextStatusFields };
        })
      );
    },
    [fieldNames]
  );

  // ── Flat rows: group headers + visible children ─────────────────────

  const filteredRules = useMemo(() => {
    if (selectedRoleFilter === 'all') return rules;
    return rules.filter(r => r.id === selectedRoleFilter);
  }, [rules, selectedRoleFilter]);

  const gridRows = useMemo<FieldGridRow[]>(() => {
    const query = searchText.trim().toLowerCase();
    const rows: FieldGridRow[] = [];
    for (const rule of filteredRules) {
      const roleMatches = query.length > 0 && rule.role.toLowerCase().includes(query);
      const matchedFieldNames = query.length > 0 ? fieldNames.filter(name => name.toLowerCase().includes(query)) : fieldNames;
      const shouldShowBySearch = query.length === 0 ? true : roleMatches || matchedFieldNames.length > 0;
      if (!shouldShowBySearch) continue;

      // Group header
      const groupRow: FieldGridRow = { id: `group__${rule.id}`, displayName: rule.role, kind: 'group', roleId: rule.id };
      rows.push(groupRow);
      // Children: keep normal expand/collapse behavior without search,
      // but always reveal matching rows when a search query is active.
      const shouldShowChildren = query.length > 0 || expandedRoles.has(rule.id);
      if (shouldShowChildren) {
        const childFieldNames = roleMatches ? fieldNames : matchedFieldNames;
        for (const fieldName of childFieldNames) {
          const childRow: FieldGridRow = { id: `${rule.id}__${fieldName}`, displayName: fieldName, kind: 'child', roleId: rule.id };
          statusMeta.forEach(s => {
            childRow[s.key] = rule.statusFields[s.key]?.[fieldName] ?? 'readOnly';
          });
          rows.push(childRow);
        }
      }
    }
    return rows;
  }, [filteredRules, expandedRoles, fieldNames, statusMeta, searchText]);

  // ── Columns ────────────────────────────────────────────────────────

  const columns = useMemo<GridColDef<FieldGridRow>[]>(
    () => [
      {
        field: 'displayName',
        headerName: 'ROLE / FIELD',
        minWidth: 360,
        flex: 2,
        sortable: false,
        filterable: false,
        pinnable: false,
        hideable: false,
        renderCell: (params: GridRenderCellParams<FieldGridRow>) => {
          if (!params.row) return null;
          if (params.row.kind === 'group') {
            const isExpanded = expandedRoles.has(params.row.roleId);
            // Compute totals across ALL statuses for this role
            const role = rulesRef.current.find(r => r.id === params.row.roleId);
            let totalE = 0,
              totalR = 0,
              totalH = 0;
            if (role) {
              for (const sk of Object.keys(role.statusFields)) {
                for (const val of Object.values(role.statusFields[sk])) {
                  if (val === 'edit') totalE++;
                  else if (val === 'readOnly') totalR++;
                  else totalH++;
                }
              }
            }
            const total = totalE + totalR + totalH;
            const pctE = total > 0 ? (totalE / total) * 100 : 0;
            const pctR = total > 0 ? (totalR / total) * 100 : 0;

            return (
              <Box sx={{ display: 'flex', alignItems: 'center', height: '100%', width: '100%', gap: 1.5 }}>
                <IconButton onClick={() => toggleRole(params.row.roleId)} tabIndex={-1} size='small'>
                  <ExpandMoreIcon sx={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
                </IconButton>
                <Typography variant='subtitle2' sx={{ fontWeight: 600, color: 'primary.main', whiteSpace: 'nowrap' }}>
                  {params.row.displayName}
                </Typography>
                {total > 0 && (
                  <Tooltip
                    title={
                      <Box sx={{ fontSize: 14, lineHeight: 1.8, py: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'success.main', flexShrink: 0 }} />
                          <span>{totalE} Edits</span>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'warning.main', flexShrink: 0 }} />
                          <span>{totalR} Read Only</span>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'error.main', flexShrink: 0 }} />
                          <span>{totalH} Hidden</span>
                        </Box>
                      </Box>
                    }
                    arrow
                    placement='top'
                  >
                    <Box
                      onClick={evt => {
                        evt.stopPropagation();
                        toggleProgressView(params.row.roleId);
                      }}
                      sx={{ flex: 1, minWidth: 60, maxWidth: 200, cursor: 'pointer', display: 'flex', alignItems: 'center', '&:hover': { opacity: 0.8 } }}
                    >
                      {showCountsRoles.has(params.row.roleId) ? (
                        <Stack direction='row' gap={0.75} alignItems='center'>
                          {totalE > 0 && (
                            <Typography component='span' sx={{ fontSize: 14, fontWeight: 600, color: 'success.main' }}>
                              {totalE} Edit
                            </Typography>
                          )}
                          {totalR > 0 && (
                            <Typography component='span' sx={{ fontSize: 14, fontWeight: 600, color: 'warning.main' }}>
                              {totalR} Read Only
                            </Typography>
                          )}
                          {totalH > 0 && (
                            <Typography component='span' sx={{ fontSize: 14, fontWeight: 600, color: 'error.main' }}>
                              {totalH} Hidden
                            </Typography>
                          )}
                        </Stack>
                      ) : (
                        <Box sx={{ width: '100%', height: 8, borderRadius: 4, overflow: 'hidden', display: 'flex', backgroundColor: theme.palette.error.main }}>
                          {pctE > 0 && (
                            <Box sx={{ width: `${pctE}%`, height: '100%', backgroundColor: theme.palette.success.main, transition: 'width 0.3s ease' }} />
                          )}
                          {pctR > 0 && (
                            <Box sx={{ width: `${pctR}%`, height: '100%', backgroundColor: theme.palette.warning.main, transition: 'width 0.3s ease' }} />
                          )}
                        </Box>
                      )}
                    </Box>
                  </Tooltip>
                )}
              </Box>
            );
          }
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', height: '100%', ml: 7 }}>
              <Typography variant='body2' sx={{ fontWeight: 500, color: 'text.primary' }}>
                {params.row.displayName}
              </Typography>
            </Box>
          );
        },
      },
      ...statusMeta.map(status => ({
        field: status.key,
        headerName: status.label.toUpperCase(),
        minWidth: 130,
        flex: 1,
        align: 'center' as const,
        headerAlign: 'center' as const,
        sortable: false,
        filterable: false,
        renderCell: (params: GridRenderCellParams<FieldGridRow>) => {
          if (!params.row) return null;

          // Group row
          if (params.row.kind === 'group') {
            const role = rulesRef.current.find(r => r.id === params.row.roleId);
            if (!role) return null;
            const vals = Object.values(role.statusFields[status.key] ?? {});
            const e = vals.filter(v => v === 'edit').length;
            const ro = vals.filter(v => v === 'readOnly').length;
            const h = vals.filter(v => v === 'hidden').length;
            const isExpanded = expandedRoles.has(params.row.roleId);

            // Collapsed — hide status cells on group row
            if (!isExpanded) {
              return null;
            }

            // Expanded — progress bar, clickable with bulk-set dropdown
            const onSetAll = (value: FieldAccessValue) => bulkSetAll(role.id, status.key, value);
            const total = e + ro + h;
            const pctE = total > 0 ? (e / total) * 100 : 0;
            const pctR = total > 0 ? (ro / total) * 100 : 0;

            const ProgressBarIcon = () => (
              <Box
                sx={{ width: '100%', height: 8, borderRadius: 4, overflow: 'hidden', display: 'flex', backgroundColor: theme.palette.error.main, minWidth: 60 }}
              >
                {pctE > 0 && <Box sx={{ width: `${pctE}%`, height: '100%', backgroundColor: theme.palette.success.main, transition: 'width 0.3s ease' }} />}
                {pctR > 0 && <Box sx={{ width: `${pctR}%`, height: '100%', backgroundColor: theme.palette.warning.main, transition: 'width 0.3s ease' }} />}
              </Box>
            );

            return total > 0 ? (
              <Tooltip
                title={
                  <Box sx={{ fontSize: 14, lineHeight: 1.8, py: 0.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'success.main', flexShrink: 0 }} />
                      <span>{e} Edits</span>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'warning.main', flexShrink: 0 }} />
                      <span>{ro} Read Only</span>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'error.main', flexShrink: 0 }} />
                      <span>{h} Hidden</span>
                    </Box>
                  </Box>
                }
                arrow
                placement='top'
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', px: 2 }}>
                  <BulkSetChip
                    chipSx={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      display: 'flex',
                      width: '100%',
                      p: 0,
                      minWidth: 'auto',
                      '&:hover': { opacity: 0.8 },
                    }}
                    icon={ProgressBarIcon}
                    label=''
                    onSetAll={onSetAll}
                  />
                </Box>
              </Tooltip>
            ) : null;
          }

          // Child row — clickable access chip
          const value = params.value as FieldAccessValue;
          const chipStyles = getAccessChipStyles(value);
          const ChipIcon = chipStyles.icon;
          return (
            <Box component='button' onClick={() => cycleFieldAccess(params.row.roleId, status.key, params.row.displayName)} sx={accessChipSxByValue[value]}>
              <ChipIcon sx={{ fontSize: 14 }} />
              {chipStyles.label}
            </Box>
          );
        },
      })),
      {
        field: 'actions',
        headerName: '',
        width: 50,
        minWidth: 50,
        maxWidth: 50,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        align: 'center' as const,
        renderCell: (params: GridRenderCellParams<FieldGridRow>) => {
          if (!params.row) return null;
          const isGroup = params.row.kind === 'group';
          return <RowActionsMenu onSetAll={value => setRowAll(params.row.roleId, isGroup ? null : params.row.displayName, value)} />;
        },
      },
    ],
    [
      statusMeta,
      getAccessChipStyles,
      accessChipSxByValue,
      cycleFieldAccess,
      bulkSetAll,
      theme,
      expandedRoles,
      toggleRole,
      setRowAll,
      showCountsRoles,
      toggleProgressView,
    ]
  );

  // ── Summary ────────────────────────────────────────────────────────

  const summary = useMemo(() => {
    let edit = 0,
      readOnly = 0,
      hidden = 0;
    for (const rule of rules) {
      for (const statusKey of Object.keys(rule.statusFields)) {
        for (const val of Object.values(rule.statusFields[statusKey])) {
          if (val === 'edit') edit++;
          else if (val === 'readOnly') readOnly++;
          else hidden++;
        }
      }
    }
    return { edit, readOnly, hidden };
  }, [rules]);

  // ── Save ───────────────────────────────────────────────────────────

  const handleSave = useCallback(async () => {
    if (!ticketTypeId || !isDirty) return;
    setIsSaving(true);
    try {
      const abortSignal = componentAbortRef.current.signal;
      let addedCount = 0,
        updatedCount = 0;

      // Build save targets: every changed cell
      const baseline = baselineSnapshot ? (JSON.parse(baselineSnapshot) as Record<string, Record<string, FieldAccessValue>>[]) : null;
      const targets: { roleIdx: number; roleId: string; roleName: string; statusKey: string; fieldId: string; fieldName: string; value: FieldAccessValue }[] =
        [];

      rules.forEach((rule, rIdx) => {
        statusMeta.forEach(status => {
          allFields.forEach(field => {
            const current = rule.statusFields[status.key]?.[field.name] ?? 'readOnly';
            const base = baseline?.[rIdx]?.[status.key]?.[field.name] ?? 'readOnly';
            if (current !== base) {
              targets.push({
                roleIdx: rIdx,
                roleId: rule.id,
                roleName: rule.role,
                statusKey: status.key,
                fieldId: field.id,
                fieldName: field.name,
                value: current,
              });
            }
          });
        });
      });

      if (targets.length === 0) {
        setIsSaving(false);
        return;
      }

      setSaveProgress({ current: 0, total: targets.length, currentRoleName: 'Processing...' });

      // Rebuilds the composite-key -> ruleId map from a fresh backend snapshot.
      // Called once before the upsert pass and again after a conflict-retry
      // refetch, so create/update decisions always use the latest server state.
      const buildLatestRuleMap = (backendRules: TicketTypeRuleWithVersions[]) => {
        const statusKeyByStatusId = new Map(statusMeta.map(s => [getStatusIdFromKey(s.key), s.key]));
        const latestRuleIdByComposite: Record<string, string> = {};
        backendRules.forEach(item => {
          const scope = parseRuleScope(item.rule.scope);
          if (!scope?.roleId || !scope.statusId || !item.rule.targetEntityId) return;
          const sk = statusKeyByStatusId.get(scope.statusId);
          if (sk) latestRuleIdByComposite[makeRuleCompositeKey(scope.roleId, sk, item.rule.targetEntityId)] = item.rule.id;
        });
        return latestRuleIdByComposite;
      };

      // Fetch latest backend rules for conflict detection
      let latestBackendRulesResponse = await accessControlApi.getRules(
        ticketTypeId,
        { isActive: true, ruleType: RuleType.FieldVisibility.toString() },
        abortSignal
      );
      let latestBackendRules = normalizeRulesResponse(latestBackendRulesResponse);
      let latestRuleIdByComposite = buildLatestRuleMap(latestBackendRules);
      let maxPriority = latestBackendRules.reduce((m, i) => Math.max(m, i.rule.priority ?? 0), 0);
      let refreshedOnConflict = false;

      const BATCH_SIZE = 5;
      let processed = 0;

      const upsertOne = async (t: {
        roleIdx: number;
        roleId: string;
        roleName: string;
        statusKey: string;
        fieldId: string;
        fieldName: string;
        value: FieldAccessValue;
      }) => {
        const statusId = getStatusIdFromKey(t.statusKey);
        const action = toFieldVisibilityAction(t.value);
        const scope = JSON.stringify({ roleId: t.roleId, statusId });
        // Access level now rides on `action`; metadata is retired for new writes.
        const metadata: any = null;
        const compositeKey = makeRuleCompositeKey(t.roleId, t.statusKey, t.fieldId);
        const existingId = latestRuleIdByComposite[compositeKey] ?? ruleIdsByComposite[compositeKey];
        const priority = existingId ? maxPriority : ++maxPriority;

        if (existingId) {
          const req: UpdateTicketTypeRuleRequest = {
            ruleType: RuleType.FieldVisibility,
            scope,
            condition: null,
            action,
            targetEntityType: 'field',
            targetEntityId: t.fieldId,
            metadata,
            priority,
            isActive: true,
          };
          await accessControlApi.updateRule(ticketTypeId, existingId, req, abortSignal);
          updatedCount++;
          return;
        }

        const req: CreateTicketTypeRuleRequest = {
          ruleType: RuleType.FieldVisibility,
          scope,
          condition: null as unknown as string,
          action,
          targetEntityType: 'field',
          targetEntityId: t.fieldId,
          metadata,
          priority,
        };

        try {
          await accessControlApi.createRule(ticketTypeId, req, abortSignal);
          addedCount++;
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
            const updateReq: UpdateTicketTypeRuleRequest = {
              ruleType: RuleType.FieldVisibility,
              scope,
              condition: null,
              action,
              targetEntityType: 'field',
              targetEntityId: t.fieldId,
              metadata,
              priority,
              isActive: true,
            };
            await accessControlApi.updateRule(ticketTypeId, recoveredRuleId, updateReq, abortSignal);
            updatedCount++;
          } else {
            console.error('Field visibility create payload failed:', req);
            throw createError;
          }
        }
      };

      for (let i = 0; i < targets.length; i += BATCH_SIZE) {
        const batch = targets.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(item => upsertOne(item)));
        processed += batch.length;
        setSaveProgress({ current: processed, total: targets.length, currentRoleName: 'Processing...' });
      }

      // Refresh
      const defaults = buildDefaultRules();
      await fetchFieldVisibilityRules(defaults);
      setSavedCount({ added: addedCount, updated: updatedCount });
      setIsSaveSuccessOpen(true);
    } catch (err) {
      console.error('Failed to save field visibility rules:', err);
      setFetchError('Unable to save field visibility rules. Please try again.');
    } finally {
      setIsSaving(false);
      setSaveProgress({ current: 0, total: 0, currentRoleName: '' });
    }
  }, [ticketTypeId, isDirty, rules, statusMeta, allFields, baselineSnapshot, ruleIdsByComposite, buildDefaultRules, fetchFieldVisibilityRules]);

  const handleDiscard = useCallback(() => {
    if (!baselineSnapshot) return;
    const baseline = JSON.parse(baselineSnapshot) as Record<string, Record<string, FieldAccessValue>>[];
    setRules(prev => prev.map((r, i) => ({ ...r, statusFields: baseline[i] ?? r.statusFields })));
    setIsDirty(false);
  }, [baselineSnapshot]);

  // ── Grid slots ─────────────────────────────────────────────────────

  const dataGridSlots = useMemo(() => ({ toolbar: CustomToolbar, noRowsOverlay: CustomNoRowsOverlay, noResultsOverlay: CustomNoResultOverlay }), []);
  const panelSlotProps = useMemo(
    () => ({ anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl, ...(!isFilterActive ? { placement: 'bottom-end' as const } : {}) }),
    [columnsButtonEl, filterButtonEl, isFilterActive]
  );
  const toolbarSlotProps = useMemo(
    () => ({
      showCreateButton: false,
      loadingState: loading,
      showSearchBar: true,
      searchPlaceholder: 'Search fields',
      searchValue: searchText,
      enableRealTimeFiltering: false,
      onSearchSubmit: (value: string) => setSearchText(value),
      showFilterButton: true,
      showColumnsButton: true,
      showDensitySelector: true,
      showExportButton: false,
      setFilterButtonEl,
      setColumnsButtonEl,
      setFilterActive,
      showCustomFilterButton: false,
      toolbarSlotAfterSearch: roleFilterSelect,
      showCustomIconButtons: true,
      customIconButtons: expandCollapseButton,
    }),
    [loading, setColumnsButtonEl, setFilterActive, setFilterButtonEl, expandCollapseButton, roleFilterSelect, searchText]
  );
  const dataGridSlotProps = useMemo(() => ({ panel: panelSlotProps, toolbar: toolbarSlotProps }), [panelSlotProps, toolbarSlotProps]);
  const dataGridInitialState = useMemo(
    () => ({
      pagination: { paginationModel: { pageSize: 100 } },
      pinnedColumns: { left: ['displayName'] },
    }),
    []
  );

  // ── Render ─────────────────────────────────────────────────────────

  return (
    <LocalErrorBoundary>
      {isInitialLoading ? (
        <Card sx={{ mt: 2, borderRadius: 2 }}>
          <Box sx={{ p: 2 }}>
            <Stack direction='row' spacing={2} alignItems='center' sx={{ mb: 2 }}>
              <Skeleton variant='rounded' width={220} height={40} />
              <Skeleton variant='rounded' width={180} height={40} />
              <Skeleton variant='rounded' width={120} height={36} />
            </Stack>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} variant='rounded' height={44} sx={{ mb: 1, borderRadius: 1 }} />
            ))}
          </Box>
        </Card>
      ) : emptyStateType === 'no-roles' ? (
        <Card sx={{ borderRadius: 2, mt: 2, height: 'calc(100dvh - 240px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Stack justifyContent='center' alignItems='center' gap={1} sx={{ maxWidth: 480, textAlign: 'center' }}>
            <LockOutlinedIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
            <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: 600 }}>
              No permissions available
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              Field-level permissions require roles to be configured first. Add roles in Access Control to define visibility and edit access for fields.
            </Typography>
          </Stack>
        </Card>
      ) : (
        <>
          <Card sx={{ mt: 2 }}>
            <div style={wrapperStyle}>
              <StyledDataGrid
                rows={gridRows}
                getRowId={(row: FieldGridRow) => row.id}
                columns={columns}
                density={density}
                onDensityChange={(d: GridDensity) => setDensity(d)}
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

          <Grid container spacing={0} mt={2}>
            <Grid item xl={12} md={12} sx={{ margin: '0 auto' }}>
              <Stack
                display='flex'
                flexDirection='row'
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
                  onClick={handleDiscard}
                  disabled={!isDirty}
                >
                  Discard
                </Button>
                <Button
                  variant='contained'
                  color='primary'
                  onClick={() => setIsSaveConfirmOpen(true)}
                  disabled={isSaving || !isDirty}
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </>
      )}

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
        onClose={() => setIsSaveConfirmOpen(false)}
        icon={faCloudArrowUp}
        iconBackgroundColor='primary.main'
        title='Publish Rules'
        content='Are you sure you want to update field visibility rules? This action will create/update the rules in the system.'
        button1Text='Cancel'
        button2Text='Publish'
        Button1={() => setIsSaveConfirmOpen(false)}
        Button2={async () => {
          setIsSaveConfirmOpen(false);
          await handleSave();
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
    </LocalErrorBoundary>
  );
};
