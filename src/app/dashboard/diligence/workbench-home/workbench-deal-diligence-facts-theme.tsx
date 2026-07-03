import { LinearProgress, Stack, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';

import { getExecutiveDashboardColors, getExecutiveDataGridBodySx } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { FactRow, FactStatus } from './workbench-deal-diligence-facts-data';
import { extendWorkbenchGridSx } from './workbench-home-theme';

const FACTS_TABLE_MIN_WIDTH = 1320;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

export function getFactStatusPillSx(status: FactStatus, colors: ReturnType<typeof getExecutiveDashboardColors>, theme: Theme) {
  switch (status) {
    case 'VERIFIED':
      return {
        color: theme.palette.success.dark,
        borderColor: theme.palette.success.main,
        backgroundColor: alpha(theme.palette.success.main, 0.1),
      };
    case 'EXTRACTED':
      return {
        color: theme.palette.info.dark,
        borderColor: theme.palette.info.main,
        backgroundColor: alpha(theme.palette.info.main, 0.08),
      };
    case 'DISPUTED':
      return {
        color: colors.accent,
        borderColor: colors.accent,
        backgroundColor: alpha(colors.accent, 0.1),
      };
    case 'ESTIMATED':
      return {
        color: colors.primary,
        borderColor: colors.primary,
        backgroundColor: alpha(colors.primary, 0.08),
      };
    default:
      return {
        color: colors.textSecondary,
        borderColor: colors.divider,
        backgroundColor: 'transparent',
      };
  }
}

function EmptyCell() {
  return <Typography sx={{ ...tableCellSx, color: 'text.disabled' }}>—</Typography>;
}

export function getFactsGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, {
    ...getExecutiveDataGridBodySx(theme),
    minWidth: FACTS_TABLE_MIN_WIDTH,
  });
}

export function createFactColumns(theme: Theme): GridColDef<FactRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'factId',
      headerName: 'FACT ID',
      width: 100,
      minWidth: 100,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontFamily: 'monospace', fontWeight: 700 }} noWrap>
          {params.row.factId}
        </Typography>
      ),
    },
    {
      field: 'fact',
      headerName: 'FACT',
      flex: 1,
      minWidth: 180,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 600 }} noWrap>
          {params.row.fact}
        </Typography>
      ),
    },
    {
      field: 'value',
      headerName: 'VALUE',
      width: 150,
      minWidth: 130,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }} noWrap>
          {params.row.value}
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
      field: 'source',
      headerName: 'SOURCE',
      flex: 1,
      minWidth: 200,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Stack alignItems='center' direction='row' spacing={0.75} sx={{ minWidth: 0 }}>
          <Typography sx={{ ...tableCellSx, color: 'primary.main', fontWeight: 600, minWidth: 0 }} noWrap>
            {params.row.source}
          </Typography>
          {params.row.sourceConflict ? (
            <SeverityPill
              sx={{
                bgcolor: alpha(colors.accent, 0.1),
                border: '1px solid',
                borderColor: colors.accent,
                color: colors.accent,
                flexShrink: 0,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                fontWeight: 700,
                letterSpacing: '0.04em',
                px: 0.5,
                py: 0.1,
              }}
            >
              CONFLICT
            </SeverityPill>
          ) : null}
        </Stack>
      ),
    },
    {
      field: 'confidence',
      headerName: 'CONF.',
      width: 88,
      minWidth: 88,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Stack alignItems='center' direction='row' spacing={0.75} sx={{ minWidth: 0, width: '100%' }}>
          <LinearProgress
            value={params.row.confidence}
            variant='determinate'
            sx={{
              borderRadius: 999,
              flex: '0 0 28px',
              height: 4,
              bgcolor: colors.progressTrack,
              '& .MuiLinearProgress-bar': {
                bgcolor: params.row.confidence >= 85 ? theme.palette.success.main : params.row.confidence >= 70 ? colors.primary : colors.accent,
                borderRadius: 999,
              },
            }}
          />
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary, flexShrink: 0, fontWeight: 700 }}>
            {params.row.confidence}%
          </Typography>
        </Stack>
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
            ...getFactStatusPillSx(params.row.status, colors, theme),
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
      field: 'reviewer',
      headerName: 'REVIEWER',
      width: 110,
      minWidth: 100,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 600 }} noWrap>
          {params.row.reviewer}
        </Typography>
      ),
    },
    {
      field: 'usedIn',
      headerName: 'USED IN',
      width: 110,
      minWidth: 100,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.usedIn ? (
          <Typography sx={{ ...tableCellSx, color: 'primary.main', fontWeight: 600 }} noWrap>
            {params.row.usedIn}
          </Typography>
        ) : (
          <EmptyCell />
        ),
    },
  ];
}
