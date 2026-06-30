import { Box, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';

import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from '@/components/dashboard/page-layout';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { KeyDealRow } from './home-data';

const KEY_DEALS_TABLE_MIN_WIDTH = 1015;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

const tableHeaderCellSx = {
  ...tableCellSx,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
} as const;

export function getKeyDealsGridSx(theme: Theme): SxProps<Theme> {
  const colors = getExecutiveDashboardColors(theme);
  const listStyles =
    typeof dataGridStylesListView === 'function' ? dataGridStylesListView(theme) : dataGridStylesListView;

  return {
    ...(listStyles as object),
    minWidth: KEY_DEALS_TABLE_MIN_WIDTH,
    border: 'none',
    '& .MuiDataGrid-columnHeaders': {
      bgcolor: colors.tableHeader,
      borderBottom: `1px solid ${colors.divider}`,
      minHeight: '36px !important',
      maxHeight: '36px !important',
    },
    '& .MuiDataGrid-columnHeader': {
      display: 'flex',
      alignItems: 'center',
    },
    '& .MuiDataGrid-columnHeaderTitle': {
      ...tableHeaderCellSx,
      color: colors.textSecondary,
      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableHeader,
      overflow: 'visible',
      textOverflow: 'clip',
    },
    '& .MuiDataGrid-cell': {
      ...tableCellSx,
      alignItems: 'center',
      display: 'flex',
      py: 1,
    },
    '& .MuiDataGrid-row:nth-of-type(even)': {
      bgcolor: colors.tableZebra,
    },
  };
}

export function createKeyDealColumns(theme: Theme): GridColDef<KeyDealRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'deal',
      headerName: 'DEAL',
      width: 200,
      minWidth: 200,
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
      width: 150,
      minWidth: 150,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 700 }} noWrap>
          {params.row.stage}
        </Typography>
      ),
    },
    {
      field: 'grossEv',
      headerName: 'GROSS EV',
      width: 105,
      minWidth: 105,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.highlight, fontWeight: 700 }} noWrap>
          {params.row.grossEv}
        </Typography>
      ),
    },
    {
      field: 'probWtdEv',
      headerName: 'PROB-WTD EV',
      width: 115,
      minWidth: 115,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.highlight, fontWeight: 700 }} noWrap>
          {params.row.probWtdEv}
        </Typography>
      ),
    },
    {
      field: 'closeProb',
      headerName: 'CLOSE PROB.',
      width: 110,
      minWidth: 110,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
          {params.row.closeProb}
        </Typography>
      ),
    },
    {
      field: 'overallRisk',
      headerName: 'OVERALL RISK',
      width: 115,
      minWidth: 115,
      sortable: false,
      display: 'flex',
      align: 'right',
      headerAlign: 'right',
      renderCell: params => (
        <Typography
          sx={{
            ...tableCellSx,
            color: params.row.overallRisk >= 4 ? colors.accent : colors.textPrimary,
            fontWeight: 700,
          }}
        >
          {params.row.overallRisk.toFixed(1)}
        </Typography>
      ),
    },
    {
      field: 'nextMilestone',
      headerName: 'NEXT MILESTONE',
      width: 220,
      minWidth: 220,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} component='span' noWrap>
            {params.row.nextMilestone}
          </Typography>
          <Typography
            sx={{
              ...tableCellSx,
              color: params.row.milestoneOverdue ? colors.accent : colors.textSecondary,
              fontWeight: params.row.milestoneOverdue ? 700 : 400,
              ml: 0.5,
            }}
            component='span'
            noWrap
          >
            · {params.row.milestoneDays}
          </Typography>
        </Box>
      ),
    },
  ];
}
