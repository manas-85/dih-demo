import { Box, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import { getExecutiveDashboardColors, getExecutiveDataGridHeaderSx } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { ReviewQueueRow } from './my-reviews-data';

const TABLE_MIN_WIDTH = 1040;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

export function getMyReviewsGridSx(theme: Theme): SxProps<Theme> {
  const colors = getExecutiveDashboardColors(theme);
  const listStyles =
    typeof dataGridStylesListView === 'function' ? dataGridStylesListView(theme) : dataGridStylesListView;

  return [
    ...(Array.isArray(listStyles) ? listStyles : [listStyles]),
    {
      minWidth: TABLE_MIN_WIDTH,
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

export function createMyReviewsColumns(theme: Theme): GridColDef<ReviewQueueRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'deal',
      headerName: 'DEAL',
      width: 160,
      minWidth: 140,
      flex: 0.9,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.primary, fontWeight: 700 }} noWrap>
          {params.row.deal}
        </Typography>
      ),
    },
    {
      field: 'vertical',
      headerName: 'VERTICAL',
      width: 150,
      minWidth: 130,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box
          sx={{
            bgcolor: alpha(colors.textSecondary, 0.08),
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '4px',
            color: colors.textSecondary,
            fontFamily: DIH_FONT_FAMILY,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
            fontWeight: 700,
            letterSpacing: '0.04em',
            px: 0.75,
            py: 0.3,
          }}
        >
          {params.row.vertical}
        </Box>
      ),
    },
    {
      field: 'region',
      headerName: 'REGION',
      width: 100,
      minWidth: 90,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 600 }} noWrap>
          {params.row.region}
        </Typography>
      ),
    },
    {
      field: 'stage',
      headerName: 'STAGE',
      width: 150,
      minWidth: 130,
      flex: 0.8,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 600 }} noWrap>
          {params.row.stage}
        </Typography>
      ),
    },
    {
      field: 'awaiting',
      headerName: 'AWAITING',
      width: 100,
      minWidth: 90,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box
          sx={{
            alignItems: 'center',
            bgcolor: alpha(colors.accent, 0.12),
            borderRadius: '999px',
            color: colors.accent,
            display: 'inline-flex',
            fontFamily: DIH_FONT_FAMILY,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
            fontWeight: 700,
            height: 28,
            justifyContent: 'center',
            minWidth: 28,
            px: 0.75,
          }}
        >
          {params.row.awaiting}
        </Box>
      ),
    },
    {
      field: 'breakdown',
      headerName: 'BREAKDOWN',
      flex: 1,
      minWidth: 240,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
          {params.row.breakdown}
        </Typography>
      ),
    },
    {
      field: 'open',
      headerName: '',
      width: 72,
      minWidth: 72,
      sortable: false,
      display: 'flex',
      align: 'right',
      renderCell: () => (
        <Box sx={{ alignItems: 'center', color: colors.primary, display: 'inline-flex', gap: 0.35 }}>
          <Typography sx={{ ...tableCellSx, color: colors.primary, fontWeight: 700 }}>Open</Typography>
          <FontAwesomeIcon icon={faChevronRight as IconProp} style={{ fontSize: 10 }} />
        </Box>
      ),
    },
  ];
}
