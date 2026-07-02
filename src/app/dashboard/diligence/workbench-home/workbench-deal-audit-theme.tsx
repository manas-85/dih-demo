import { Box, Stack, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';

import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { AuditActorType, AuditEventRow } from './workbench-deal-audit-data';
import { extendWorkbenchGridSx } from './workbench-home-theme';

const AUDIT_TABLE_MIN_WIDTH = 1080;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

function getActorPillSx(actorType: AuditActorType, colors: ReturnType<typeof getExecutiveDashboardColors>, theme: Theme) {
  switch (actorType) {
    case 'agent':
      return {
        color: colors.primary,
        borderColor: colors.primary,
        backgroundColor: alpha(colors.primary, 0.08),
      };
    case 'human':
      return {
        color: theme.palette.info.dark,
        borderColor: theme.palette.info.main,
        backgroundColor: alpha(theme.palette.info.main, 0.1),
      };
    case 'rule':
      return {
        color: colors.accent,
        borderColor: colors.accent,
        backgroundColor: alpha(colors.accent, 0.1),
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

export function getAuditGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, { minWidth: AUDIT_TABLE_MIN_WIDTH });
}

export function getScrollableAuditGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, {
    minWidth: AUDIT_TABLE_MIN_WIDTH,
    height: '100%',
    minHeight: 0,
  });
}

export function createAuditColumns(theme: Theme): GridColDef<AuditEventRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'time',
      headerName: 'TIME',
      width: 110,
      minWidth: 110,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary, whiteSpace: 'nowrap' }}>{params.row.time}</Typography>
      ),
    },
    {
      field: 'actorName',
      headerName: 'ACTOR',
      width: 150,
      minWidth: 150,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box sx={{ minWidth: 0 }}>
          <SeverityPill
            sx={{
              ...getActorPillSx(params.row.actorType, colors, theme),
              borderStyle: 'solid',
              borderWidth: 1,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
              fontWeight: 700,
              letterSpacing: '0.06em',
              px: 0.6,
              py: 0.15,
              textTransform: 'uppercase',
            }}
          >
            {params.row.actorType}
          </SeverityPill>
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700, mt: 0.35 }} noWrap>
            {params.row.actorName}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'description',
      headerName: 'EVENT',
      flex: 1,
      minWidth: 320,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              ...tableCellSx,
              color: colors.primary,
              fontFamily: 'monospace',
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
            }}
            noWrap
          >
            {params.row.eventType}
          </Typography>
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary, lineHeight: 1.45, mt: 0.25 }}>{params.row.description}</Typography>
        </Box>
      ),
    },
    {
      field: 'entity',
      headerName: 'ENTITY',
      width: 100,
      minWidth: 100,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.entity ? (
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }}>{params.row.entity}</Typography>
        ) : (
          <EmptyCell />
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
      renderCell: params =>
        params.row.workstream ? (
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontWeight: 600, letterSpacing: '0.04em' }} noWrap>
            {params.row.workstream}
          </Typography>
        ) : (
          <EmptyCell />
        ),
    },
    {
      field: 'source',
      headerName: 'SOURCE',
      width: 120,
      minWidth: 120,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.source ? (
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
            {params.row.source}
          </Typography>
        ) : (
          <EmptyCell />
        ),
    },
  ];
}
