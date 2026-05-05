import { alpha, type Theme } from '@mui/material/styles';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import type { TicketTypeRule, TicketTypeRuleWithVersions } from '@/types/ticket-type-rules';

// ── Style Constants ──────────────────────────────────────────────────

export const PUBLISH_DIALOG_PAPER_SX = { width: '100%', maxWidth: 430, borderRadius: 4, p: 1 } as const;
export const PUBLISH_DIALOG_CONTENT_SX = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 3 } as const;
export const PUBLISH_ICON_BOX_SX = { width: 72, height: 72, borderRadius: 3, bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center' } as const;

export const ACCESS_CHIP_BUTTON_BASE_SX = {
  minWidth: 92, borderRadius: 1.25, px: 1, py: 0.5, fontSize: '0.75rem', fontWeight: 700,
  cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center',
  justifyContent: 'center', gap: 0.5, '&:hover': { opacity: 0.88 },
} as const;

export const getDataGridSx = (theme: Theme) => {
  const isDark = theme.palette.mode === 'dark';
  const hoverBg = isDark ? (theme.palette.neutral?.[800] ?? 'rgb(28, 37, 54)') : alpha(theme.palette.primary.light, 0.08);
  return {
    ...dataGridStylesListView,
    '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered': {
      backgroundColor: `${hoverBg} !important`,
    },
  };
};

export const WIDGET_AVATAR_COLOR = (theme: Theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white');

// ── Types ────────────────────────────────────────────────────────────

export type SectionAccessValue = 'edit' | 'readOnly' | 'hidden';

export interface RoleSectionRule {
  id: string;
  role: string;
  statusSections: Record<string, Record<string, SectionAccessValue>>;
}

/** Flat grid row — either a group (role) header or a section child. */
export interface SectionGridRow {
  id: string;
  /** Display name — role name for groups, section name for children. */
  displayName: string;
  /** 'group' = role header row, 'child' = section row. */
  kind: 'group' | 'child';
  roleId: string;
  [key: string]: string;
}

export interface RoleOption { id: string; name: string; }
export interface StatusOption { id: string; name: string; sortOrder?: number; }
export interface SectionOption { id: string; name: string; }
export interface FormOption { id: string; name: string; sections: SectionOption[]; }

export interface AccessChipStyle {
  label: 'Edit' | 'Read-Only' | 'Hidden';
  icon: typeof EditOutlinedIcon | typeof LockOutlinedIcon | typeof VisibilityOffOutlinedIcon;
  color: string; borderColor: string; backgroundColor: string;
}

// ── Pure Helpers ─────────────────────────────────────────────────────

export const parseRuleScope = (scope: string): { roleId?: string; statusId?: string } | null => {
  try {
    const parsed = JSON.parse(scope) as { roleId?: string; statusId?: string };
    return typeof parsed?.roleId === 'string' ? parsed : null;
  } catch {
    return null;
  }
};

export const getStatusIdFromKey = (statusKey: string) => statusKey.replace(/^status_/, '');

export const toAccessValueFromAction = (action: string): SectionAccessValue => {
  const normalized = action.toLowerCase().replace(/[\s-]/g, '');
  if (normalized === 'edit' || normalized === 'editable') return 'edit';
  if (normalized === 'readonly' || normalized === 'read_only') return 'readOnly';
  if (normalized === 'hidden' || normalized === 'hide') return 'hidden';
  return 'readOnly';
};

export const toAccessValueFromMetadata = (metadata: string): SectionAccessValue | null => {
  try {
    const parsed = JSON.parse(metadata) as { access?: string };
    const access = parsed?.access;
    return access === 'edit' || access === 'readOnly' || access === 'hidden' ? access : null;
  } catch {
    return null;
  }
};

export const toRuleActionFromAccess = (access: SectionAccessValue): 'edit' | 'readonly' | 'hidden' => {
  if (access === 'edit') return 'edit';
  if (access === 'hidden') return 'hidden';
  return 'readonly';
};

export const makeRuleCompositeKey = (roleId: string, statusKey: string, sectionId: string) => `${roleId}|${statusKey}|${sectionId}`;

export const normalizeRulesResponse = (input: unknown): TicketTypeRuleWithVersions[] => {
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

export const getNextAccessValue = (current: SectionAccessValue): SectionAccessValue => {
  if (current === 'edit') return 'readOnly';
  if (current === 'readOnly') return 'hidden';
  return 'edit';
};

export const buildAccessChipSx = (chipStyles: AccessChipStyle) => ({
  ...ACCESS_CHIP_BUTTON_BASE_SX,
  border: `1px solid ${chipStyles.borderColor}`,
  backgroundColor: chipStyles.backgroundColor,
  color: chipStyles.color,
}) as const;
