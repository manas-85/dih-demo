'use client';
/**
 * Module: TicketRulesSectionControl
 *
 * Manages per-role, per-status section edit rules for a ticket type.
 * Renders a tree data grid grouped by Role where each row is a form section
 * and each column is a status. Cells show an editable access chip (edit/readOnly/hidden)
 * that cycles on click — identical UX to FieldVisibility.
 *
 * Persistence uses the access-control rules API with RuleType.SectionEdit.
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
import { faCheckCircle, faEyeSlash, faLockKeyhole, faPencil, faTimesCircle, faChevronDown, faChevronUp } from '@fortawesome/pro-light-svg-icons';
import { faUpDownLeftRight } from '@fortawesome/pro-regular-svg-icons';
import useMediaQuery from '@mui/material/useMediaQuery';
import { alpha, type Theme, useTheme } from '@mui/material/styles';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from '@/custom-components/reusable-functions/functions';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { GridColDef, GridDensity, GridRenderCellParams } from '@mui/x-data-grid-premium';
import IconButton from '@mui/material/IconButton';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import Menu from '@mui/material/Menu';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { useLoadingDelay, useFilterPanel } from '@/custom-hooks';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { useUI } from '@/lib/hooks/use-ui';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { CustomWidgetCard } from '@/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCloudArrowUp } from '@fortawesome/pro-solid-svg-icons';

import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { formConfigurationsApi } from '@/app/api/ticket-types/forms';
import { ticketStatusesApi } from '@/app/api/ticket-types/statuses';
import type { TicketStatus } from '@/types/ticket-types';
import { RuleType } from '@/types/ticket-type-rules';
import type { CreateTicketTypeRuleRequest, TicketTypeRule, TicketTypeRuleWithVersions, UpdateTicketTypeRuleRequest } from '@/types/ticket-type-rules';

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

const WIDGET_AVATAR_COLOR = (theme: Theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white');

// ── Pure Helpers ─────────────────────────────────────────────────────

type SectionAccessValue = 'edit' | 'readOnly' | 'hidden';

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
 * Maps backend action strings to the internal SectionAccessValue union.
 * Canonical values from the API are `show` / `readonly` / `hide`; historical
 * variants (`edit`, `editable`, `hidden`, `read-only`, `read_only`) are still
 * accepted so pre-migration rows deserialize unchanged.
 */
const toAccessValueFromAction = (action: string): SectionAccessValue => {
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
const toAccessValueFromMetadata = (metadata: string | null): SectionAccessValue | null => {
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
 * Per the SectionEdit spec, the wire contract is `edit` / `readonly` / `hidden`.
 * The UI-side union differs only in casing (`readOnly` vs `readonly`).
 */
const toSectionEditAction = (value: SectionAccessValue): 'edit' | 'readonly' | 'hidden' => (value === 'readOnly' ? 'readonly' : value);

const makeRuleCompositeKey = (roleId: string, statusKey: string, sectionId: string) => `${roleId}|${statusKey}|${sectionId}`;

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

const getNextAccessValue = (current: SectionAccessValue): SectionAccessValue => {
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
  onSetAll: (value: SectionAccessValue) => void;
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
  onSetAll: (value: SectionAccessValue) => void;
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
  onSetAll: (value: SectionAccessValue) => void;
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
    console.error('SectionControl crashed:', error, errorInfo);
  }
  private readonly handleRetry = () => {
    this.setState({ hasError: false });
  };
  override render() {
    if (this.state.hasError) {
      return (
        <Card sx={{ mt: 2, p: 2 }}>
          <Typography variant='body1' color='error.main' sx={{ mb: 1 }}>
            Something went wrong while rendering section control rules.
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

interface RoleSectionRule {
  id: string;
  role: string;
  statusSections: Record<string, Record<string, SectionAccessValue>>;
}

/** Flat grid row — either a group (role) header or a section child. */
interface SectionGridRow {
  id: string;
  /** Display name — role name for groups, section name for children. */
  displayName: string;
  /** 'group' = role header row, 'child' = section row. */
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
interface SectionOption {
  id: string;
  name: string;
}
interface FormOption {
  id: string;
  name: string;
  sections: SectionOption[];
}

interface TicketRulesSectionControlProps {
  ticketTypeId: string;
  selectedFormId?: string;
  onDirtyChange?: (dirty: boolean) => void;
}

// ── Component ────────────────────────────────────────────────────────

export const TicketRulesSectionControl = ({ ticketTypeId, selectedFormId: externalFormId, onDirtyChange }: TicketRulesSectionControlProps) => {
  const componentAbortRef = useRef<AbortController>(new AbortController());
  const { showSnackbar } = useUI();
  useEffect(() => {
    const c = componentAbortRef.current;
    return () => c.abort();
  }, []);

  const theme = useTheme();
  const [density, setDensity] = useState<GridDensity>('standard');
  const [rules, setRules] = useState<RoleSectionRule[]>([]);
  const rulesRef = useRef<RoleSectionRule[]>(rules);
  rulesRef.current = rules;
  const [ruleIdsByComposite, setRuleIdsByComposite] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState({ current: 0, total: 0, currentRoleName: '' });
  const [isSaveConfirmOpen, setIsSaveConfirmOpen] = useState(false);
  const [isSaveSuccessOpen, setIsSaveSuccessOpen] = useState(false);
  const [savedCount, setSavedCount] = useState({ added: 0, updated: 0 });
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [emptyStateType, setEmptyStateType] = useState<'no-roles' | 'no-forms' | null>(null);
  const [allRoles, setAllRoles] = useState<RoleOption[]>([]);
  const [allStatuses, setAllStatuses] = useState<StatusOption[]>([]);
  const [allSections, setAllSections] = useState<SectionOption[]>([]);
  const [allForms, setAllForms] = useState<FormOption[]>([]);
  const [selectedFormId, setSelectedFormId] = useState<string>('');
  const [baselineSnapshot, setBaselineSnapshot] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());
  /** Roles where the progress bar is toggled to show text counts instead. */
  const [showCountsRoles, setShowCountsRoles] = useState<Set<string>>(new Set());
  const [searchValue, setSearchValue] = useState('');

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

    const fetchAll = async () => {
      if (!ticketTypeId) {
        setAllRoles([]);
        setAllSections([]);
        setAllStatuses([]);
        setIsInitialLoading(false);
        return;
      }
      setIsInitialLoading(true);

      try {
        // Roles come from the RBAC-configured-roles endpoint — a role removed
        // from Access Control disappears here automatically. Prior section
        // rules for that role remain in the backend untouched, so re-adding
        // the role in AC restores the saved config verbatim.
        const [rolesData, statusesData, formsList] = await Promise.all([
          accessControlApi.getRbacRoles(ticketTypeId, controller.signal).catch((): any[] => []),
          ticketStatusesApi.getTicketStatusesByType(ticketTypeId, controller.signal).catch(() => ({ categories: [] as any[] })),
          formConfigurationsApi.getFormConfigurations(ticketTypeId).catch((): any[] => []),
        ]);
        if (controller.signal.aborted) return;

        const roles: RoleOption[] = rolesData.map(r => ({ id: r.id, name: r.name }));
        let globalOrder = 0;
        const statuses: StatusOption[] = (statusesData.categories ?? []).flatMap((c: { statuses?: TicketStatus[] }) =>
          (c.statuses ?? []).map((s: TicketStatus) => ({ id: s.id, name: s.statusName, sortOrder: globalOrder++ }))
        );

        // Build form options — use sections from list response if available, otherwise leave empty for lazy fetching
        const forms: FormOption[] = [];
        const hasPopulatedSections = formsList.some(f => f.sections && f.sections.length > 0);

        for (const form of formsList) {
          const secs = hasPopulatedSections
            ? (form.sections ?? []).filter((sec: any) => sec.id && !sec.isDeleted).map((sec: any) => ({ id: sec.id, name: sec.displayName || sec.sectionName }))
            : [];
          forms.push({ id: form.id, name: form.formName, sections: secs });
        }

        setAllRoles(roles);
        setAllStatuses(statuses);
        setAllForms(forms);

        const matchedForm = externalFormId ? forms.find(f => f.id === externalFormId) : undefined;
        const fallbackForm = forms.find(f => f.sections.length > 0) ?? forms[0];
        const initialForm = matchedForm ?? fallbackForm;

        if (initialForm) {
          if (initialForm.sections.length === 0) {
            const detail = await formConfigurationsApi.getFormConfiguration(initialForm.id).catch((): any => null);
            if (controller.signal.aborted) return;
            initialForm.sections = (detail?.sections ?? [])
              .filter((sec: any) => sec.id && !sec.isDeleted)
              .map((sec: any) => ({ id: sec.id, name: sec.displayName || sec.sectionName }));
          }
          setSelectedFormId(initialForm.id);
          setAllSections(initialForm.sections);
        } else {
          setSelectedFormId('');
          setAllSections([]);
        }

        if (!roles.length) {
          setFetchError('No roles are configured in Access Control. Configure roles there first to manage section control.');
          setIsInitialLoading(false);
        } else if (!initialForm?.sections.length) {
          setEmptyStateType('no-forms');
          setIsInitialLoading(false);
        } else if (!statuses.length) {
          setFetchError('Unable to load statuses for this ticket type.');
          setIsInitialLoading(false);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setFetchError('Failed to load data.');
          setIsInitialLoading(false);
        }
      }
    };
    fetchAll();
    return () => controller.abort();
  }, [ticketTypeId]);

  // ── Derived / Memoized ────────────────────────────────────────────

  const sectionNames = useMemo(() => allSections.map(s => s.name), [allSections]);
  const statusMeta = useMemo(
    () =>
      [...allStatuses]
        .filter(s => s.id && s.name)
        .sort((a, b) => (a.sortOrder ?? Infinity) - (b.sortOrder ?? Infinity))
        .map(s => ({ key: `status_${s.id}`, label: s.name })),
    [allStatuses]
  );

  const buildDefaultRules = useCallback((): RoleSectionRule[] => {
    return allRoles.map(role => {
      const statusSections: Record<string, Record<string, SectionAccessValue>> = {};
      statusMeta.forEach(s => {
        statusSections[s.key] = sectionNames.reduce<Record<string, SectionAccessValue>>((acc, n) => {
          acc[n] = 'readOnly';
          return acc;
        }, {});
      });
      return { id: role.id, role: role.name, statusSections };
    });
  }, [allRoles, statusMeta, sectionNames]);

  const fetchSectionEditRules = useCallback(
    async (baseRules: RoleSectionRule[]) => {
      if (!ticketTypeId) return;
      let backendRules: TicketTypeRuleWithVersions[] = [];
      try {
        const resp = await accessControlApi.getRules(
          ticketTypeId,
          { isActive: true, ruleType: RuleType.SectionEdit.toString() },
          componentAbortRef.current.signal
        );
        backendRules = normalizeRulesResponse(resp);
      } catch (err) {
        setFetchError('Unable to load section control rules.');
        setIsInitialLoading(false);
        return;
      }

      const sectionNameById = new Map(allSections.map(s => [s.id, s.name]));
      const statusKeyById = new Map(statusMeta.map(s => [getStatusIdFromKey(s.key), s.key]));
      const nextIds: Record<string, string> = {};
      const merged = baseRules.map(r => ({ ...r, statusSections: { ...r.statusSections } }));
      const mergedById = new Map(merged.map(r => [r.id, r]));

      backendRules.forEach(item => {
        const scope = parseRuleScope(item.rule.scope);
        if (!scope?.roleId || !scope.statusId) return;
        const statusKey = statusKeyById.get(scope.statusId);
        if (!statusKey) return;
        const sectionId = item.rule.targetEntityId;
        if (!sectionId) return;
        const sectionName = sectionNameById.get(sectionId);
        if (!sectionName) return;
        const match = mergedById.get(scope.roleId);
        if (!match) return;
        if (!match.statusSections[statusKey]) match.statusSections[statusKey] = {};
        const fromMeta = toAccessValueFromMetadata(item.rule.metadata);
        match.statusSections[statusKey][sectionName] = fromMeta ?? toAccessValueFromAction(item.rule.action);
        nextIds[makeRuleCompositeKey(scope.roleId, statusKey, sectionId)] = item.rule.id;
      });

      setRuleIdsByComposite(nextIds);
      setRules(merged);
      setBaselineSnapshot(JSON.stringify(merged.map(r => r.statusSections)));
      setIsDirty(false);
      setIsInitialLoading(false);
    },
    [allSections, statusMeta, ticketTypeId]
  );

  useEffect(() => {
    if (!allRoles.length || !statusMeta.length) {
      setRules([]);
      return;
    }
    const defaults = buildDefaultRules();
    setRules(defaults);
    fetchSectionEditRules(defaults);
    // Expand the first group by default
    if (allRoles.length > 0 && expandedRoles.size === 0) {
      setExpandedRoles(new Set([allRoles[0].id]));
    }
  }, [allRoles, statusMeta, sectionNames, buildDefaultRules, fetchSectionEditRules]);

  // ── Dirty tracking ─────────────────────────────────────────────────

  useEffect(() => {
    if (!baselineSnapshot) return;
    const current = JSON.stringify(rules.map(r => r.statusSections));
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
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const loading = useLoadingDelay(1000);
  const { filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl, isFilterActive, setFilterActive } = useFilterPanel();

  // ── Form filter ─────────────────────────────────────────────────────

  const handleFormChange = useCallback(
    async (formId: string) => {
      setSelectedFormId(formId);
      const form = allForms.find(f => f.id === formId);
      if (form && form.sections.length > 0) {
        setAllSections(form.sections);
        return;
      }
      try {
        const detail = await formConfigurationsApi.getFormConfiguration(formId);
        const secs = (detail?.sections ?? [])
          .filter((sec: any) => sec.id && !sec.isDeleted)
          .map((sec: any) => ({ id: sec.id, name: sec.displayName || sec.sectionName }));
        setAllForms(prev => prev.map(f => (f.id === formId ? { ...f, sections: secs } : f)));
        setAllSections(secs);
      } catch {
        setAllSections([]);
      }
    },
    [allForms]
  );

  const formFilterSelect = useMemo(() => {
    if (loading) {
      return <Skeleton animation='wave' variant='rounded' width={180} height={40} />;
    }
    return (
      <FormControl size='small' sx={{ minWidth: 180 }}>
        <Select
          value={selectedFormId}
          onChange={e => handleFormChange(e.target.value)}
          displayEmpty
          variant='outlined'
          sx={{
            borderRadius: '8px',
            backgroundColor: (t: Theme) => (t.palette.mode === 'dark' ? 'transparent' : t.palette.background.paper),
            '& .MuiOutlinedInput-notchedOutline': { borderColor: (t: Theme) => t.palette.divider },
            '& .MuiSelect-select': { py: 1.125, fontSize: '14px', fontWeight: 600 },
          }}
        >
          {allForms.map(form => (
            <MenuItem key={form.id} value={form.id}>
              {form.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }, [loading, selectedFormId, allForms, handleFormChange]);

  const wrapperStyle = useMemo(
    () => ({
      height: tabletSize ? 'calc(100dvh - 400px)' : 'calc(100dvh - 305px)',
      width: '100%' as const,
    }),
    [tabletSize]
  );

  const dataGridSx = useMemo(() => getDataGridSx(theme), [theme]);

  const getAccessChipStyles = useCallback(
    (value: SectionAccessValue): AccessChipStyle => {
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

  const cycleSectionAccess = useCallback((roleId: string, statusKey: string, sectionName: string) => {
    setRules(prev =>
      prev.map(r => {
        if (r.id !== roleId) return r;
        return {
          ...r,
          statusSections: {
            ...r.statusSections,
            [statusKey]: {
              ...(r.statusSections[statusKey] ?? {}),
              [sectionName]: getNextAccessValue(r.statusSections[statusKey]?.[sectionName] ?? 'readOnly'),
            },
          },
        };
      })
    );
  }, []);

  // ── Bulk-set handler for group rows ─────────────────────────────

  const bulkSetAll = useCallback(
    (roleId: string, statusKey: string, value: SectionAccessValue) => {
      setRules(prev =>
        prev.map(r => {
          if (r.id !== roleId) return r;
          const updatedSections: Record<string, SectionAccessValue> = {};
          for (const name of sectionNames) {
            updatedSections[name] = value;
          }
          return {
            ...r,
            statusSections: {
              ...r.statusSections,
              [statusKey]: updatedSections,
            },
          };
        })
      );
    },
    [sectionNames]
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
    setExpandedRoles(new Set(rules.map(r => r.id)));
  }, [rules]);

  const collapseAll = useCallback(() => {
    setExpandedRoles(new Set());
  }, []);

  const isAllExpanded = useMemo(() => rules.length > 0 && expandedRoles.size === rules.length, [rules, expandedRoles]);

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
   *  For group rows: sets every section × every status under that role.
   *  For child rows: sets every status for that one section under that role. */
  const setRowAll = useCallback(
    (roleId: string, sectionName: string | null, value: SectionAccessValue) => {
      setRules(prev =>
        prev.map(r => {
          if (r.id !== roleId) return r;
          const nextStatusSections = { ...r.statusSections };
          for (const sk of Object.keys(nextStatusSections)) {
            if (sectionName) {
              // Child row — only this section across all statuses
              nextStatusSections[sk] = { ...nextStatusSections[sk], [sectionName]: value };
            } else {
              // Group row — all sections across all statuses
              const updated: Record<string, SectionAccessValue> = {};
              for (const name of sectionNames) {
                updated[name] = value;
              }
              nextStatusSections[sk] = updated;
            }
          }
          return { ...r, statusSections: nextStatusSections };
        })
      );
    },
    [sectionNames]
  );

  // ── Flat rows: group headers + visible children ─────────────────────

  const gridRows = useMemo<SectionGridRow[]>(() => {
    const rows: SectionGridRow[] = [];
    for (const rule of rules) {
      // Group header
      const groupRow: SectionGridRow = { id: `group__${rule.id}`, displayName: rule.role, kind: 'group', roleId: rule.id };
      rows.push(groupRow);
      // Children — only if expanded
      if (expandedRoles.has(rule.id)) {
        for (const sectionName of sectionNames) {
          const childRow: SectionGridRow = { id: `${rule.id}__${sectionName}`, displayName: sectionName, kind: 'child', roleId: rule.id };
          statusMeta.forEach(s => {
            childRow[s.key] = rule.statusSections[s.key]?.[sectionName] ?? 'readOnly';
          });
          rows.push(childRow);
        }
      }
    }
    return rows;
  }, [rules, expandedRoles, sectionNames, statusMeta]);

  const filteredGridRows = useMemo<SectionGridRow[]>(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return gridRows;

    const rows: SectionGridRow[] = [];
    for (const rule of rules) {
      const roleMatches = rule.role.toLowerCase().includes(query);
      const matchingSectionNames = sectionNames.filter(sectionName => sectionName.toLowerCase().includes(query));

      if (!roleMatches && matchingSectionNames.length === 0) {
        continue;
      }

      rows.push({ id: `group__${rule.id}`, displayName: rule.role, kind: 'group', roleId: rule.id });

      const visibleSectionNames = roleMatches ? sectionNames : matchingSectionNames;
      for (const sectionName of visibleSectionNames) {
        const childRow: SectionGridRow = { id: `${rule.id}__${sectionName}`, displayName: sectionName, kind: 'child', roleId: rule.id };
        statusMeta.forEach(s => {
          childRow[s.key] = rule.statusSections[s.key]?.[sectionName] ?? 'readOnly';
        });
        rows.push(childRow);
      }
    }

    return rows;
  }, [gridRows, rules, searchValue, sectionNames, statusMeta]);

  // ── Columns ────────────────────────────────────────────────────────

  const columns = useMemo<GridColDef<SectionGridRow>[]>(
    () => [
      {
        field: 'displayName',
        headerName: 'ROLE / SECTION',
        minWidth: 360,
        flex: 2,
        sortable: false,
        filterable: false,
        pinnable: false,
        hideable: false,
        renderCell: (params: GridRenderCellParams<SectionGridRow>) => {
          if (!params.row) return null;
          if (params.row.kind === 'group') {
            const isExpanded = expandedRoles.has(params.row.roleId);
            // Compute totals across ALL statuses for this role
            const role = rulesRef.current.find(r => r.id === params.row.roleId);
            let totalE = 0,
              totalR = 0,
              totalH = 0;
            if (role) {
              for (const sk of Object.keys(role.statusSections)) {
                for (const val of Object.values(role.statusSections[sk])) {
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
        renderCell: (params: GridRenderCellParams<SectionGridRow>) => {
          if (!params.row) return null;

          // Group row
          if (params.row.kind === 'group') {
            const role = rulesRef.current.find(r => r.id === params.row.roleId);
            if (!role) return null;
            const vals = Object.values(role.statusSections[status.key] ?? {});
            const e = vals.filter(v => v === 'edit').length;
            const ro = vals.filter(v => v === 'readOnly').length;
            const h = vals.filter(v => v === 'hidden').length;
            const isExpanded = expandedRoles.has(params.row.roleId);

            // Collapsed — hide status cells on group row
            if (!isExpanded) {
              return null;
            }

            /* ── Collapsed progress bar (kept for future use) ──
          if (!isExpanded) {
            const total = e + ro + h;
            const pctE = total > 0 ? (e / total) * 100 : 0;
            const pctR = total > 0 ? (ro / total) * 100 : 0;
            return (
              <Tooltip title={...} arrow placement='top'>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', px: 2 }}>
                  {total > 0 ? (
                    <Box sx={{ width: '100%', height: 8, borderRadius: 4, overflow: 'hidden', display: 'flex', backgroundColor: theme.palette.error.main }}>
                      {pctE > 0 && <Box sx={{ width: `${pctE}%`, height: '100%', backgroundColor: theme.palette.success.main }} />}
                      {pctR > 0 && <Box sx={{ width: `${pctR}%`, height: '100%', backgroundColor: theme.palette.warning.main }} />}
                    </Box>
                  ) : null}
                </Box>
              </Tooltip>
            );
          }
          */

            // Expanded — progress bar, clickable with bulk-set dropdown
            const onSetAll = (value: SectionAccessValue) => bulkSetAll(role.id, status.key, value);
            const total = e + ro + h;
            const pctE = total > 0 ? (e / total) * 100 : 0;
            const pctR = total > 0 ? (ro / total) * 100 : 0;

            // Wrap progress bar in BulkSetChip for the dropdown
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
          const value = params.value as SectionAccessValue;
          const chipStyles = getAccessChipStyles(value);
          const ChipIcon = chipStyles.icon;
          return (
            <Box component='button' onClick={() => cycleSectionAccess(params.row.roleId, status.key, params.row.displayName)} sx={accessChipSxByValue[value]}>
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
        renderCell: (params: GridRenderCellParams<SectionGridRow>) => {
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
      cycleSectionAccess,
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
      for (const statusKey of Object.keys(rule.statusSections)) {
        for (const val of Object.values(rule.statusSections[statusKey])) {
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
      const baseline = baselineSnapshot ? (JSON.parse(baselineSnapshot) as Record<string, Record<string, SectionAccessValue>>[]) : null;
      const targets: {
        roleIdx: number;
        roleId: string;
        roleName: string;
        statusKey: string;
        sectionId: string;
        sectionName: string;
        value: SectionAccessValue;
      }[] = [];

      rules.forEach((rule, rIdx) => {
        statusMeta.forEach(status => {
          allSections.forEach(section => {
            const current = rule.statusSections[status.key]?.[section.name] ?? 'readOnly';
            const base = baseline?.[rIdx]?.[status.key]?.[section.name] ?? 'readOnly';
            if (current !== base) {
              targets.push({
                roleIdx: rIdx,
                roleId: rule.id,
                roleName: rule.role,
                statusKey: status.key,
                sectionId: section.id,
                sectionName: section.name,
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

      // Fetch latest backend rules for conflict detection
      const latestResp = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.SectionEdit.toString() }, abortSignal);
      const latestRules = normalizeRulesResponse(latestResp);
      const statusKeyById = new Map(statusMeta.map(s => [getStatusIdFromKey(s.key), s.key]));
      const latestIdMap: Record<string, string> = {};
      latestRules.forEach(item => {
        const scope = parseRuleScope(item.rule.scope);
        if (!scope?.roleId || !scope.statusId || !item.rule.targetEntityId) return;
        const sk = statusKeyById.get(scope.statusId);
        if (sk) latestIdMap[makeRuleCompositeKey(scope.roleId, sk, item.rule.targetEntityId)] = item.rule.id;
      });
      let maxPriority = latestRules.reduce((m, i) => Math.max(m, i.rule.priority ?? 0), 0);

      const BATCH_SIZE = 5;
      let processed = 0;

      for (let i = 0; i < targets.length; i += BATCH_SIZE) {
        const batch = targets.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async t => {
            const statusId = getStatusIdFromKey(t.statusKey);
            const action = toSectionEditAction(t.value);
            const scope = JSON.stringify({ roleId: t.roleId, statusId });
            // Access level rides on `action`; metadata is retired for new writes.
            const metadata: any = null;
            const compositeKey = makeRuleCompositeKey(t.roleId, t.statusKey, t.sectionId);
            const existingId = latestIdMap[compositeKey] ?? ruleIdsByComposite[compositeKey];
            const priority = existingId ? maxPriority : ++maxPriority;

            if (existingId) {
              const req: UpdateTicketTypeRuleRequest = {
                ruleType: RuleType.SectionEdit,
                scope,
                condition: null,
                action,
                targetEntityType: 'section',
                targetEntityId: t.sectionId,
                metadata,
                priority,
                isActive: true,
              };
              await accessControlApi.updateRule(ticketTypeId, existingId, req, abortSignal);
              updatedCount++;
            } else {
              const req: CreateTicketTypeRuleRequest = {
                ruleType: RuleType.SectionEdit,
                scope,
                condition: null as unknown as string,
                action,
                targetEntityType: 'section',
                targetEntityId: t.sectionId,
                metadata,
                priority,
              };
              await accessControlApi.createRule(ticketTypeId, req, abortSignal);
              addedCount++;
            }
          })
        );
        processed += batch.length;
        setSaveProgress({ current: processed, total: targets.length, currentRoleName: `Processing...` });
      }

      // Refresh
      const defaults = buildDefaultRules();
      await fetchSectionEditRules(defaults);
      setSavedCount({ added: addedCount, updated: updatedCount });
      setIsSaveSuccessOpen(true);
    } catch (err) {
      console.error('Failed to save section control rules:', err);
      setFetchError('Unable to save section control rules. Please try again.');
    } finally {
      setIsSaving(false);
      setSaveProgress({ current: 0, total: 0, currentRoleName: '' });
    }
  }, [ticketTypeId, isDirty, rules, statusMeta, allSections, baselineSnapshot, ruleIdsByComposite, buildDefaultRules, fetchSectionEditRules]);

  const handleDiscard = useCallback(() => {
    if (!baselineSnapshot) return;
    const baseline = JSON.parse(baselineSnapshot) as Record<string, Record<string, SectionAccessValue>>[];
    setRules(prev => prev.map((r, i) => ({ ...r, statusSections: baseline[i] ?? r.statusSections })));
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
      searchPlaceholder: 'Search sections',
      searchValue,
      enableRealTimeFiltering: false,
      onSearchSubmit: setSearchValue,
      showFilterButton: true,
      showColumnsButton: true,
      showDensitySelector: true,
      showExportButton: false,
      setFilterButtonEl,
      setColumnsButtonEl,
      setFilterActive,
      showCustomFilterButton: false,
      // toolbarSlotAfterSearch: formFilterSelect,
      showCustomIconButtons: true,
      customIconButtons: expandCollapseButton,
    }),
    [loading, searchValue, setColumnsButtonEl, setFilterActive, setFilterButtonEl, formFilterSelect, expandCollapseButton]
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
        <Card sx={{ borderRadius: 2, mt: 2, height: 'calc(100dvh - 240px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Skeleton animation='wave' variant='rounded' width={220} height={36} />
            <Skeleton animation='wave' variant='rounded' width={140} height={36} />
            <Box sx={{ flex: 1 }} />
            <Skeleton animation='wave' variant='rounded' width={100} height={36} />
          </Box>
          <Box sx={{ flex: 1, p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} animation='wave' variant='rounded' height={44} sx={{ borderRadius: 1 }} />
            ))}
          </Box>
        </Card>
      ) : emptyStateType === 'no-forms' ? (
        <Card sx={{ borderRadius: 2, mt: 2, height: 'calc(100dvh - 240px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Stack justifyContent='center' alignItems='center' gap={1} sx={{ maxWidth: 480, textAlign: 'center' }}>
            <LockOutlinedIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
            <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: 600 }}>
              No form structure available
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              Section and field permissions can be set after creating the form. Build your form by adding sections and fields first.
            </Typography>
          </Stack>
        </Card>
      ) : (
        <>
          <Card sx={{ mt: 2 }}>
            <div style={wrapperStyle}>
              <StyledDataGrid
                rows={filteredGridRows}
                getRowId={(row: SectionGridRow) => row.id}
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
        content='Are you sure you want to update section control rules? This action will create/update the rules in the system.'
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
        content={`${savedCount.added === 0 && savedCount.updated === 0 ? 'No changes were detected.' : `${savedCount.added > 0 ? `${savedCount.added} added` : ''}${savedCount.added > 0 && savedCount.updated > 0 ? ' and ' : ''}${savedCount.updated > 0 ? `${savedCount.updated} updated` : ''} section control rule(s) have been successfully published.`}`}
        button1Text='OK'
        Button1={() => setIsSaveSuccessOpen(false)}
      />
    </LocalErrorBoundary>
  );
};
