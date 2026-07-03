import { Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';

import { getExecutiveDashboardColors, getExecutiveDataGridBodySx } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { IrlItemRow, IrlPriority, IrlStatus } from './workbench-deal-diligence-data';
import { extendWorkbenchGridSx } from './workbench-home-theme';

const DILIGENCE_TABLE_MIN_WIDTH = 1180;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

export function getIrlPriorityPillSx(priority: IrlPriority, colors: ReturnType<typeof getExecutiveDashboardColors>, theme: Theme) {
  switch (priority) {
    case 'HIGH':
      return {
        color: colors.accent,
        borderColor: colors.accent,
        backgroundColor: alpha(colors.accent, 0.08),
      };
    case 'MED':
      return {
        color: theme.palette.info.dark,
        borderColor: theme.palette.info.main,
        backgroundColor: alpha(theme.palette.info.main, 0.08),
      };
    default:
      return {
        color: colors.textSecondary,
        borderColor: colors.divider,
        backgroundColor: 'transparent',
      };
  }
}

export function getIrlStatusPillSx(status: IrlStatus, colors: ReturnType<typeof getExecutiveDashboardColors>, theme: Theme) {
  switch (status) {
    case 'RECEIVED':
    case 'REVIEWED':
      return {
        color: theme.palette.success.dark,
        borderColor: theme.palette.success.main,
        backgroundColor: alpha(theme.palette.success.main, 0.1),
      };
    case 'OVERDUE':
      return {
        color: colors.accent,
        borderColor: colors.accent,
        backgroundColor: alpha(colors.accent, 0.1),
      };
    case 'PARTIAL':
      return {
        color: colors.primary,
        borderColor: colors.primary,
        backgroundColor: alpha(colors.primary, 0.08),
      };
    case 'WAIVED':
      return {
        color: colors.textSecondary,
        borderColor: colors.divider,
        backgroundColor: alpha(colors.textSecondary, 0.06),
      };
    default:
      return {
        color: colors.textPrimary,
        borderColor: colors.divider,
        backgroundColor: 'transparent',
      };
  }
}

function EmptyCell() {
  return <Typography sx={{ ...tableCellSx, color: 'text.disabled' }}>—</Typography>;
}

export function getDiligenceGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, {
    ...getExecutiveDataGridBodySx(theme),
    minWidth: DILIGENCE_TABLE_MIN_WIDTH,
  });
}

export function getScrollableDiligenceGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, {
    ...getExecutiveDataGridBodySx(theme),
    height: '100%',
    minHeight: 0,
    minWidth: DILIGENCE_TABLE_MIN_WIDTH,
  });
}

export function createIrlColumns(theme: Theme): GridColDef<IrlItemRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'ref',
      headerName: 'IRL REF',
      width: 118,
      minWidth: 118,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700, fontFamily: 'monospace' }} noWrap>
          {params.row.ref}
        </Typography>
      ),
    },
    {
      field: 'item',
      headerName: 'IRL ITEM',
      flex: 1,
      minWidth: 240,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 600 }} noWrap>
          {params.row.item}
        </Typography>
      ),
    },
    {
      field: 'workstream',
      headerName: 'WORKSTREAM',
      width: 150,
      minWidth: 150,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 600, letterSpacing: '0.04em' }} noWrap>
          {params.row.workstream}
        </Typography>
      ),
    },
    {
      field: 'priority',
      headerName: 'PRIORITY',
      width: 88,
      minWidth: 88,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <SeverityPill
          sx={{
            ...getIrlPriorityPillSx(params.row.priority, colors, theme),
            borderStyle: 'solid',
            borderWidth: 1,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
            fontWeight: 700,
            letterSpacing: '0.04em',
            px: 0.6,
            py: 0.15,
          }}
        >
          {params.row.priority}
        </SeverityPill>
      ),
    },
    {
      field: 'requested',
      headerName: 'REQUESTED',
      width: 100,
      minWidth: 100,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
          {params.row.requested}
        </Typography>
      ),
    },
    {
      field: 'received',
      headerName: 'RECEIVED',
      width: 110,
      minWidth: 110,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.received ? (
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
            {params.row.received}
            {params.row.receivedNote ? ` (${params.row.receivedNote})` : ''}
          </Typography>
        ) : (
          <EmptyCell />
        ),
    },
    {
      field: 'status',
      headerName: 'STATUS',
      width: 130,
      minWidth: 130,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <SeverityPill
          sx={{
            ...getIrlStatusPillSx(params.row.status, colors, theme),
            borderStyle: 'solid',
            borderWidth: 1,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
            fontWeight: 700,
            letterSpacing: '0.04em',
            px: 0.75,
            py: 0.25,
          }}
        >
          {params.row.status}
        </SeverityPill>
      ),
    },
    {
      field: 'owner',
      headerName: 'OWNER',
      width: 90,
      minWidth: 90,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 600 }} noWrap>
          {params.row.owner}
        </Typography>
      ),
    },
    {
      field: 'docs',
      headerName: 'DOCS',
      width: 70,
      minWidth: 70,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }}>{params.row.docs}</Typography>
      ),
    },
  ];
}
