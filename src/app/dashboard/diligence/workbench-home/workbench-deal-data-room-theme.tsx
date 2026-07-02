import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import type { GridColDef } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFolder } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { DataRoomFinding, DataRoomFolderRow } from './workbench-deal-data-room-data';
import { extendWorkbenchGridSx } from './workbench-home-theme';

const DATA_ROOM_TABLE_MIN_WIDTH = 1060;

const tableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

export function getDataRoomGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, { minWidth: DATA_ROOM_TABLE_MIN_WIDTH });
}

export function getScrollableDataRoomGridSx(theme: Theme): SxProps<Theme> {
  return extendWorkbenchGridSx(theme, {
    minWidth: DATA_ROOM_TABLE_MIN_WIDTH,
    height: '100%',
    minHeight: 0,
  });
}

function FindingPill({ finding, colors, theme }: { finding: DataRoomFinding; colors: ReturnType<typeof getExecutiveDashboardColors>; theme: Theme }) {
  const label = `${finding.count} — ${finding.level}`;

  if (finding.level === 'critical') {
    return (
      <SeverityPill
        sx={{
          backgroundColor: colors.primary,
          border: 'none',
          color: 'primary.contrastText',
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
          fontWeight: 700,
          px: 0.75,
          py: 0.2,
        }}
      >
        {label}
      </SeverityPill>
    );
  }

  const toneColor =
    finding.level === 'high'
      ? theme.palette.warning.dark
      : finding.level === 'med'
        ? theme.palette.warning.main
        : theme.palette.warning.light;

  return (
    <SeverityPill
      sx={{
        backgroundColor: 'transparent',
        border: '1px solid',
        borderColor: alpha(toneColor, 0.65),
        color: toneColor,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
        fontWeight: 700,
        px: 0.75,
        py: 0.2,
      }}
    >
      {label}
    </SeverityPill>
  );
}

function MetricProgress({
  value,
  accent,
  track,
  note,
}: {
  value: number;
  accent: string;
  track: string;
  note?: string;
}) {
  return (
    <Box sx={{ minWidth: 0, width: '100%' }}>
      <Stack alignItems='center' direction='row' spacing={0.75}>
        <Typography sx={{ ...tableCellSx, color: 'text.primary', fontWeight: 700, whiteSpace: 'nowrap' }}>{value}%</Typography>
        {note ? (
          <Typography sx={{ ...tableCellSx, color: 'text.secondary', fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption }}>{note}</Typography>
        ) : null}
      </Stack>
      <LinearProgress
        variant='determinate'
        value={value}
        sx={{
          borderRadius: 999,
          height: 5,
          mt: 0.35,
          bgcolor: track,
          maxWidth: 88,
          '& .MuiLinearProgress-bar': { bgcolor: accent, borderRadius: 999 },
        }}
      />
    </Box>
  );
}

export function createDataRoomColumns(theme: Theme): GridColDef<DataRoomFolderRow>[] {
  const colors = getExecutiveDashboardColors(theme);

  return [
    {
      field: 'name',
      headerName: 'FOLDER',
      width: 170,
      minWidth: 170,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Stack alignItems='center' direction='row' spacing={0.75} sx={{ minWidth: 0 }}>
          <FontAwesomeIcon icon={faFolder as IconProp} style={{ color: colors.primary, flexShrink: 0, fontSize: 13 }} />
          <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }} noWrap>
            {params.row.name}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'coverage',
      headerName: 'COVERAGE',
      width: 130,
      minWidth: 130,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <MetricProgress
          accent={params.row.coverage >= 75 ? colors.primary : colors.accent}
          note={params.row.coverageNote}
          track={colors.progressTrack}
          value={params.row.coverage}
        />
      ),
    },
    {
      field: 'factsVerified',
      headerName: 'FACTS — VERIFIED',
      width: 150,
      minWidth: 150,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Box sx={{ minWidth: 0, width: '100%' }}>
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary, fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption }}>
            {params.row.factCount} fact{params.row.factCount === 1 ? '' : 's'}
          </Typography>
          <MetricProgress
            accent={
              params.row.factsVerified === 0
                ? alpha(theme.palette.grey[500], 0.45)
                : params.row.factsVerified >= 75
                  ? colors.primary
                  : colors.accent
            }
            track={colors.progressTrack}
            value={params.row.factsVerified}
          />
        </Box>
      ),
    },
    {
      field: 'findings',
      headerName: 'FINDINGS',
      width: 170,
      minWidth: 170,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params =>
        params.row.findings.length > 0 ? (
          <Stack direction='row' flexWrap='wrap' gap={0.5} useFlexGap>
            {params.row.findings.map((finding, index) => (
              <FindingPill key={`${params.row.id}-${finding.level}-${index}`} colors={colors} finding={finding} theme={theme} />
            ))}
          </Stack>
        ) : (
          <Typography sx={{ ...tableCellSx, color: colors.textSecondary }}>none</Typography>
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
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 600 }} noWrap>
          {params.row.owner}
        </Typography>
      ),
    },
    {
      field: 'updated',
      headerName: 'UPDATED',
      width: 210,
      minWidth: 210,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textSecondary }} noWrap>
          {params.row.updated}
        </Typography>
      ),
    },
    {
      field: 'itemCount',
      headerName: 'ITEMS',
      width: 90,
      minWidth: 90,
      sortable: false,
      display: 'flex',
      align: 'left',
      renderCell: params => (
        <Typography sx={{ ...tableCellSx, color: colors.textPrimary, fontWeight: 700 }}>{params.row.itemCount} items</Typography>
      ),
    },
  ];
}
