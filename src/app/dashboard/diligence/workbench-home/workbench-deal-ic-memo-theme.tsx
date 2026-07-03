import { Box, Stack, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { IcMemoSectionRow, IcMemoSectionStatus } from './workbench-deal-ic-memo-data';
import { extendWorkbenchGridSx, getScrollableWorkbenchGridSx } from './workbench-home-theme';

const IC_MEMO_TABLE_MIN_WIDTH = 980;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

export function getIcMemoStatusPillSx(status: IcMemoSectionStatus, colors: ReturnType<typeof getExecutiveDashboardColors>, theme: Theme) {
  switch (status) {
    case 'APPROVED':
      return {
        color: theme.palette.success.dark,
        borderColor: theme.palette.success.main,
        backgroundColor: alpha(theme.palette.success.main, 0.1),
      };
    case 'IN REVIEW':
      return {
        color: colors.accent,
        borderColor: colors.accent,
        backgroundColor: alpha(colors.accent, 0.1),
      };
    case 'AGENT DRAFT':
      return {
        color: colors.primary,
        borderColor: colors.primary,
        backgroundColor: alpha(colors.primary, 0.08),
      };
    case 'DRAFTING':
      return {
        color: theme.palette.info.dark,
        borderColor: theme.palette.info.main,
        backgroundColor: alpha(theme.palette.info.main, 0.1),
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

export function getIcMemoGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, { minWidth: IC_MEMO_TABLE_MIN_WIDTH });
}

export function getScrollableIcMemoGridSx(theme: Theme): SxProps<Theme> {
  return getScrollableWorkbenchGridSx(theme, {
    minWidth: IC_MEMO_TABLE_MIN_WIDTH,
    '& .MuiDataGrid-row': {
      cursor: 'pointer',
    },
  });
}

export function createIcMemoColumns(theme: Theme): GridColDef<IcMemoSectionRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'index',
      headerName: '#',
      width: 48,
      minWidth: 48,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 600 }}>{params.row.index}</Typography>
      ),
    },
    {
      field: 'section',
      headerName: 'SECTION',
      flex: 1,
      minWidth: 220,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }} noWrap>
          {params.row.section}
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'STATUS',
      width: 140,
      minWidth: 140,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <SeverityPill
          sx={{
            ...getIcMemoStatusPillSx(params.row.status, colors, theme),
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
      field: 'citations',
      headerName: 'CITATIONS',
      width: 100,
      minWidth: 100,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.citations != null ? (
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }}>{params.row.citations}</Typography>
        ) : (
          <EmptyCell />
        ),
    },
    {
      field: 'words',
      headerName: 'WORDS',
      width: 90,
      minWidth: 90,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 600 }}>{params.row.words}</Typography>
      ),
    },
    {
      field: 'owner',
      headerName: 'OWNER',
      width: 100,
      minWidth: 100,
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
      field: 'updated',
      headerName: 'UPDATED',
      width: 110,
      minWidth: 110,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ minWidth: 0, width: '100%' }}>
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
            {params.row.updated}
          </Typography>
          <FontAwesomeIcon icon={faChevronRight as IconProp} style={{ color: colors.textSecondary, fontSize: 10, flexShrink: 0 }} />
        </Stack>
      ),
    },
  ];
}
