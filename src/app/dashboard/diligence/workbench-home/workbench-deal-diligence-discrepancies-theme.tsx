import { Stack, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';

import { getExecutiveDashboardColors, getExecutiveDataGridBodySx } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { DiscrepancyRow, DiscrepancySeverity, DiscrepancyStatus } from './workbench-deal-diligence-discrepancies-data';
import { extendWorkbenchGridSx } from './workbench-home-theme';

const DISCREPANCIES_TABLE_MIN_WIDTH = 1480;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

const metaCellSx = {
  ...tableCellSx,
  color: 'text.secondary',
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  lineHeight: 1.35,
} as const;

export function getDiscrepancySeverityPillSx(
  severity: DiscrepancySeverity,
  colors: ReturnType<typeof getExecutiveDashboardColors>,
  theme: Theme
) {
  switch (severity) {
    case 'HIGH':
      return {
        color: colors.accent,
        borderColor: colors.accent,
        backgroundColor: alpha(colors.accent, 0.1),
      };
    case 'MEDIUM':
      return {
        color: colors.primary,
        borderColor: colors.primary,
        backgroundColor: alpha(colors.primary, 0.08),
      };
    default:
      return {
        color: theme.palette.info.dark,
        borderColor: theme.palette.info.main,
        backgroundColor: alpha(theme.palette.info.main, 0.08),
      };
  }
}

export function getDiscrepancyStatusPillSx(
  status: DiscrepancyStatus,
  colors: ReturnType<typeof getExecutiveDashboardColors>,
  theme: Theme
) {
  switch (status) {
    case 'RESOLVED':
      return {
        color: theme.palette.success.dark,
        borderColor: theme.palette.success.main,
        backgroundColor: alpha(theme.palette.success.main, 0.1),
      };
    case 'WAIVED':
      return {
        color: colors.textSecondary,
        borderColor: colors.divider,
        backgroundColor: alpha(colors.textSecondary, 0.06),
      };
    case 'ESCALATED':
      return {
        color: theme.palette.error.dark,
        borderColor: theme.palette.error.main,
        backgroundColor: alpha(theme.palette.error.main, 0.08),
      };
    case 'INVESTIGATING':
      return {
        color: theme.palette.info.dark,
        borderColor: theme.palette.info.main,
        backgroundColor: alpha(theme.palette.info.main, 0.08),
      };
    default:
      return {
        color: colors.accent,
        borderColor: colors.accent,
        backgroundColor: alpha(colors.accent, 0.1),
      };
  }
}

function SourceCell({ source }: { source: DiscrepancyRow['sourceA'] }) {
  return (
    <Stack spacing={0.15} sx={{ minWidth: 0 }}>
      <Typography sx={{ ...metaCellSx, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }} noWrap>
        {source.label}
      </Typography>
      <Typography sx={{ ...tableCellSx, color: 'text.primary', fontWeight: 700 }} noWrap>
        {source.value}
      </Typography>
      <Typography sx={metaCellSx} noWrap>
        {source.reference}
      </Typography>
    </Stack>
  );
}

export function getDiscrepanciesGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, {
    ...getExecutiveDataGridBodySx(theme),
    minWidth: DISCREPANCIES_TABLE_MIN_WIDTH,
    '& .MuiDataGrid-row': {
      alignItems: 'stretch',
    },
    '& .MuiDataGrid-cell': {
      alignItems: 'center',
      py: 0.75,
    },
  });
}

export function createDiscrepancyColumns(theme: Theme): GridColDef<DiscrepancyRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'discId',
      headerName: 'ID',
      width: 96,
      minWidth: 96,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontFamily: 'monospace', fontWeight: 700 }} noWrap>
          {params.row.discId}
        </Typography>
      ),
    },
    {
      field: 'subject',
      headerName: 'SUBJECT',
      flex: 1,
      minWidth: 160,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }} noWrap>
          {params.row.subject}
        </Typography>
      ),
    },
    {
      field: 'workstream',
      headerName: 'WORKSTREAM',
      width: 148,
      minWidth: 148,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography
          sx={{
            ...tableCellSx,
            bgcolor: alpha(colors.textSecondary, 0.06),
            borderRadius: '4px',
            color: colors.textSecondary,
            fontWeight: 600,
            letterSpacing: '0.04em',
            px: 0.6,
            py: 0.2,
          }}
          noWrap
        >
          {params.row.workstream}
        </Typography>
      ),
    },
    {
      field: 'type',
      headerName: 'TYPE',
      width: 150,
      minWidth: 150,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 600, letterSpacing: '0.04em' }} noWrap>
          {params.row.type}
        </Typography>
      ),
    },
    {
      field: 'severity',
      headerName: 'SEVERITY',
      width: 92,
      minWidth: 92,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <SeverityPill
          sx={{
            ...getDiscrepancySeverityPillSx(params.row.severity, colors, theme),
            borderStyle: 'solid',
            borderWidth: 1,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
            fontWeight: 700,
            letterSpacing: '0.04em',
            px: 0.6,
            py: 0.15,
          }}
        >
          {params.row.severity}
        </SeverityPill>
      ),
    },
    {
      field: 'sourceA',
      headerName: 'SOURCE A',
      width: 150,
      minWidth: 140,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => <SourceCell source={params.row.sourceA} />,
    },
    {
      field: 'sourceB',
      headerName: 'SOURCE B',
      width: 150,
      minWidth: 140,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => <SourceCell source={params.row.sourceB} />,
    },
    {
      field: 'variance',
      headerName: 'VARIANCE',
      width: 120,
      minWidth: 110,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }} noWrap>
          {params.row.variance}
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'STATUS',
      width: 124,
      minWidth: 124,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <SeverityPill
          sx={{
            ...getDiscrepancyStatusPillSx(params.row.status, colors, theme),
            borderStyle: 'solid',
            borderWidth: 1,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
            fontWeight: 700,
            letterSpacing: '0.04em',
            px: 0.6,
            py: 0.15,
          }}
        >
          • {params.row.status}
        </SeverityPill>
      ),
    },
    {
      field: 'raisedBy',
      headerName: 'RAISED',
      width: 120,
      minWidth: 110,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Stack spacing={0.15} sx={{ minWidth: 0 }}>
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 600 }} noWrap>
            {params.row.raisedBy}
          </Typography>
          <Typography sx={metaCellSx} noWrap>
            {params.row.raisedDate}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'assignee',
      headerName: 'ASSIGNEE',
      width: 88,
      minWidth: 88,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 600 }} noWrap>
          {params.row.assignee}
        </Typography>
      ),
    },
    {
      field: 'linkedFact',
      headerName: 'LINKED',
      width: 96,
      minWidth: 96,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: 'primary.main', fontWeight: 700 }} noWrap>
          {params.row.linkedFact}
        </Typography>
      ),
    },
  ];
}
