import { Stack, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import { getExecutiveDashboardColors, getExecutiveDataGridBodySx } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { FindingRow, FindingSeverity, FindingStatus } from './workbench-deal-diligence-findings-data';
import { extendWorkbenchGridSx } from './workbench-home-theme';

const FINDINGS_TABLE_MIN_WIDTH = 1280;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

const metaCellSx = {
  ...tableCellSx,
  color: 'text.secondary',
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  fontWeight: 600,
  letterSpacing: '0.04em',
  lineHeight: 1.35,
} as const;

export function getFindingSeverityPillSx(
  severity: FindingSeverity,
  colors: ReturnType<typeof getExecutiveDashboardColors>,
  theme: Theme
) {
  switch (severity) {
    case 'CRITICAL':
      return {
        color: theme.palette.error.dark,
        borderColor: theme.palette.error.main,
        backgroundColor: alpha(theme.palette.error.main, 0.1),
      };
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
        color: colors.textSecondary,
        borderColor: colors.divider,
        backgroundColor: alpha(colors.textSecondary, 0.06),
      };
  }
}

export function getFindingStatusPillSx(
  status: FindingStatus,
  colors: ReturnType<typeof getExecutiveDashboardColors>,
  theme: Theme
) {
  switch (status) {
    case 'CLOSED':
    case 'MITIGATED':
      return {
        color: theme.palette.success.dark,
        borderColor: theme.palette.success.main,
        backgroundColor: alpha(theme.palette.success.main, 0.1),
      };
    case 'OPEN':
      return {
        color: colors.accent,
        borderColor: colors.accent,
        backgroundColor: alpha(colors.accent, 0.1),
      };
    case 'ACCEPTED':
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

export function getFindingsGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, {
    ...getExecutiveDataGridBodySx(theme),
    minWidth: FINDINGS_TABLE_MIN_WIDTH,
    '& .MuiDataGrid-row': {
      cursor: 'pointer',
    },
  });
}

export function createFindingColumns(theme: Theme): GridColDef<FindingRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'findingId',
      headerName: 'ID',
      width: 96,
      minWidth: 96,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontFamily: 'monospace', fontWeight: 700 }} noWrap>
          {params.row.findingId}
        </Typography>
      ),
    },
    {
      field: 'finding',
      headerName: 'FINDING',
      flex: 1,
      minWidth: 200,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }} noWrap>
          {params.row.finding}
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
      field: 'severity',
      headerName: 'SEVERITY',
      width: 100,
      minWidth: 100,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <SeverityPill
          sx={{
            ...getFindingSeverityPillSx(params.row.severity, colors, theme),
            borderStyle: 'solid',
            borderWidth: 1,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
            fontWeight: 700,
            letterSpacing: '0.04em',
            px: 0.6,
            py: 0.15,
          }}
        >
          • {params.row.severity}
        </SeverityPill>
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
            ...getFindingStatusPillSx(params.row.status, colors, theme),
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
      field: 'impactMetric',
      headerName: 'IMPACT',
      width: 150,
      minWidth: 140,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Stack spacing={0.15} sx={{ minWidth: 0 }}>
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }} noWrap>
            {params.row.impactMetric}
          </Typography>
          <Typography sx={metaCellSx} noWrap>
            {params.row.impactCategory}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'owner',
      headerName: 'OWNER',
      width: 88,
      minWidth: 88,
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
      field: 'evidence',
      headerName: 'EVIDENCE',
      width: 92,
      minWidth: 92,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }}>{params.row.evidence}</Typography>
      ),
    },
    {
      field: 'raised',
      headerName: 'RAISED',
      width: 100,
      minWidth: 100,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Stack alignItems='center' direction='row' spacing={0.5}>
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 600 }} noWrap>
            {params.row.raised}
          </Typography>
          <FontAwesomeIcon icon={faChevronRight as IconProp} style={{ color: colors.textSecondary, fontSize: 10 }} />
        </Stack>
      ),
    },
  ];
}
