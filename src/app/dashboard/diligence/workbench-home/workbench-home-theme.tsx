import { Box, LinearProgress, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';

import { getExecutiveDashboardColors, getExecutiveDataGridBodySx, getExecutiveDataGridHeaderSx } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from '@/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { WorkbenchDealRow } from './workbench-home-data';

const WORKBENCH_TABLE_MIN_WIDTH = 1180;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

function getStagePillSx(stage: WorkbenchDealRow['stage'], colors: ReturnType<typeof getExecutiveDashboardColors>) {
  switch (stage) {
    case 'AT IC':
      return { color: colors.accent, borderColor: colors.accent, backgroundColor: alpha(colors.accent, 0.1) };
    case 'SIGNED':
      return { color: colors.accent, borderColor: colors.accent, backgroundColor: alpha(colors.accent, 0.1) };
    case 'IN REVIEW':
      return { color: colors.highlight, borderColor: colors.highlight, backgroundColor: alpha(colors.highlight, 0.1) };
    default:
      return { color: colors.primary, borderColor: colors.primary, backgroundColor: alpha(colors.primary, 0.08) };
  }
}

export function getWorkbenchGridSx(theme: Theme): SxProps<Theme> {
  const colors = getExecutiveDashboardColors(theme);
  const listStyles =
    typeof dataGridStylesListView === 'function' ? dataGridStylesListView(theme) : dataGridStylesListView;

  return [
    ...(Array.isArray(listStyles) ? listStyles : [listStyles]),
    {
      minWidth: WORKBENCH_TABLE_MIN_WIDTH,
      border: 'none',
      ...getExecutiveDataGridHeaderSx(theme),
      '& .MuiDataGrid-cell': {
        ...tableCellSx,
        alignItems: 'center',
        display: 'flex',
        py: 1,
      },
      '& .MuiDataGrid-row:nth-of-type(even)': {
        bgcolor: colors.tableZebra,
      },
      '& .MuiDataGrid-row': {
        cursor: 'pointer',
      },
    },
  ];
}

export function extendWorkbenchGridSx(theme: Theme, extension: SxProps<Theme>): SxProps<Theme> {
  const base = getWorkbenchGridSx(theme);
  return [...(Array.isArray(base) ? base : [base]), extension];
}

export function getScrollableWorkbenchGridSx(theme: Theme, extension: SxProps<Theme> = {}): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, {
    ...(getExecutiveDataGridBodySx(theme) as Record<string, any>),
    height: '100%',
    minHeight: 0,
    ...(typeof extension === 'object' && extension !== null && !Array.isArray(extension) ? (extension as Record<string, any>) : {}),
  });
}

export function createWorkbenchColumns(theme: Theme): GridColDef<WorkbenchDealRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'deal',
      headerName: 'DEAL',
      width: 210,
      minWidth: 210,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }} noWrap>
            {params.row.deal}
          </Typography>
          <Typography
            sx={{
              ...tableCellSx,
              color: colors.textSecondary,
              display: 'block',
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
            }}
            noWrap
          >
            {params.row.subtitle}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'stage',
      headerName: 'STAGE',
      width: 100,
      minWidth: 100,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <SeverityPill
          sx={{
            ...getStagePillSx(params.row.stage, colors),
            borderStyle: 'solid',
            borderWidth: 1,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
            fontWeight: 700,
            letterSpacing: '0.04em',
            px: 0.75,
            py: 0.25,
          }}
        >
          {params.row.stage}
        </SeverityPill>
      ),
    },
    {
      field: 'mnpi',
      headerName: 'MNPI',
      width: 70,
      minWidth: 70,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.accent, fontWeight: 700 }}>{params.row.mnpi}</Typography>
      ),
    },
    {
      field: 'ddProgress',
      headerName: 'DD PROGRESS',
      width: 130,
      minWidth: 130,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <StackedProgress value={params.row.ddProgress} accent={params.row.ddProgress >= 80 ? colors.primary : colors.accent} track={colors.progressTrack} />
      ),
    },
    {
      field: 'eval',
      headerName: 'EVAL',
      width: 70,
      minWidth: 70,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }}>{params.row.eval}%</Typography>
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
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary }}>{params.row.docs}</Typography>
      ),
    },
    {
      field: 'drafts',
      headerName: 'DRAFTS',
      width: 80,
      minWidth: 80,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box
          sx={{
            border: `1px solid ${colors.accent}`,
            borderRadius: '4px',
            color: colors.accent,
            fontFamily: DIH_FONT_FAMILY,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
            fontWeight: 700,
            lineHeight: 1.2,
            minWidth: 22,
            px: 0.5,
            py: 0.25,
            textAlign: 'center',
          }}
        >
          {params.row.drafts}
        </Box>
      ),
    },
    {
      field: 'lead',
      headerName: 'LEAD',
      width: 70,
      minWidth: 70,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box
          sx={{
            alignItems: 'center',
            bgcolor: alpha(colors.highlight, 0.12),
            borderRadius: '50%',
            color: colors.primary,
            display: 'flex',
            fontFamily: DIH_FONT_FAMILY,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
            fontWeight: 700,
            height: 28,
            justifyContent: 'center',
            width: 28,
          }}
        >
          {params.row.lead}
        </Box>
      ),
    },
    {
      field: 'role',
      headerName: 'ROLE',
      width: 90,
      minWidth: 90,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 700, letterSpacing: '0.04em' }}>
          {params.row.role}
        </Typography>
      ),
    },
    {
      field: 'lastActivity',
      headerName: 'LAST ACTIVITY',
      width: 220,
      minWidth: 220,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
          {params.row.lastActivity}
        </Typography>
      ),
    },
  ];
}

function StackedProgress({
  value,
  accent,
  track,
}: {
  value: number;
  accent: string;
  track: string;
}) {
  return (
    <Box sx={{ alignItems: 'center', display: 'flex', gap: 1, minWidth: 0, width: '100%' }}>
      <LinearProgress
        variant='determinate'
        value={value}
        sx={{
          borderRadius: 999,
          flex: 1,
          height: 5,
          bgcolor: track,
          maxWidth: 72,
          '& .MuiLinearProgress-bar': { bgcolor: accent, borderRadius: 999 },
        }}
      />
      <Typography
        sx={{
          color: 'text.secondary',
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          fontWeight: 600,
          whiteSpace: 'nowrap',
        }}
      >
        {value}%
      </Typography>
    </Box>
  );
}
