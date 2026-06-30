import { Box, Stack, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';

import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { DataRoomDocument, DataRoomDocumentStatus } from './workbench-deal-data-room-data';
import { getWorkbenchGridSx } from './workbench-home-theme';

const DOCUMENT_TABLE_MIN_WIDTH = 1180;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

function getStatusPillSx(status: DataRoomDocumentStatus, colors: ReturnType<typeof getExecutiveDashboardColors>, theme: Theme) {
  switch (status) {
    case 'REQUESTED':
      return {
        color: colors.accent,
        borderColor: colors.accent,
        backgroundColor: alpha(colors.accent, 0.08),
      };
    case 'REVIEWED':
      return {
        color: theme.palette.success.dark,
        borderColor: theme.palette.success.main,
        backgroundColor: alpha(theme.palette.success.main, 0.1),
      };
    case 'MISSING':
      return {
        color: theme.palette.error.dark,
        borderColor: theme.palette.error.main,
        backgroundColor: alpha(theme.palette.error.main, 0.08),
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
  return (
    <Typography sx={{ ...tableCellSx, color: 'text.disabled' }}>—</Typography>
  );
}

export function getDataRoomDocumentGridSx(theme: Theme): SxProps<Theme> {
  return {
    ...(getWorkbenchGridSx(theme) as object),
    minWidth: DOCUMENT_TABLE_MIN_WIDTH,
  };
}

export function getScrollableDataRoomDocumentGridSx(theme: Theme): SxProps<Theme> {
  return {
    ...(getDataRoomDocumentGridSx(theme) as object),
    height: '100%',
    minHeight: 0,
  };
}

export function createDataRoomDocumentColumns(theme: Theme): GridColDef<DataRoomDocument>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'name',
      headerName: 'DOCUMENT',
      width: 190,
      minWidth: 190,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }} noWrap>
            {params.row.name}
          </Typography>
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption }} noWrap>
            {params.row.fileType}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'category',
      headerName: 'CATEGORY',
      width: 120,
      minWidth: 120,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 600 }} noWrap>
          {params.row.category}
        </Typography>
      ),
    },
    {
      field: 'folderLabel',
      headerName: 'FOLDER',
      width: 130,
      minWidth: 130,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
          {params.row.folderLabel}
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'STATUS',
      width: 110,
      minWidth: 110,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <SeverityPill
          sx={{
            ...getStatusPillSx(params.row.status, colors, theme),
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
      width: 120,
      minWidth: 120,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.owner ? (
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 600 }} noWrap>
            {params.row.owner}
          </Typography>
        ) : (
          <EmptyCell />
        ),
    },
    {
      field: 'updated',
      headerName: 'UPDATED',
      width: 90,
      minWidth: 90,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.updated ? (
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
            {params.row.updated}
          </Typography>
        ) : (
          <EmptyCell />
        ),
    },
    {
      field: 'ai',
      headerName: 'AI',
      width: 110,
      minWidth: 110,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.ai ? (
          <Stack alignItems='center' direction='row' spacing={0.5}>
            <Box
              sx={{
                bgcolor: params.row.ai === 'Classified' ? 'success.main' : 'warning.main',
                borderRadius: '50%',
                flexShrink: 0,
                height: 6,
                width: 6,
              }}
            />
            <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
              {params.row.ai}
            </Typography>
          </Stack>
        ) : (
          <EmptyCell />
        ),
    },
    {
      field: 'cites',
      headerName: 'CITES',
      width: 70,
      minWidth: 70,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.cites != null ? (
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }}>{params.row.cites}</Typography>
        ) : (
          <EmptyCell />
        ),
    },
    {
      field: 'findings',
      headerName: 'FINDINGS',
      width: 90,
      minWidth: 90,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.findings ? (
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary }}>{params.row.findings}</Typography>
        ) : (
          <EmptyCell />
        ),
    },
    {
      field: 'checklist',
      headerName: 'CHECKLIST',
      width: 90,
      minWidth: 90,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.primary, fontWeight: 700 }}>{params.row.checklist}</Typography>
      ),
    },
  ];
}
