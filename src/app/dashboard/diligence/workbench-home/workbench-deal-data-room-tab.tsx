'use client';

import { useCallback, useMemo, useState } from 'react';
import type { GridRowParams } from '@mui/x-data-grid-premium';
import { Box, Button, Card, CardContent, Stack, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFolder } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import {
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { WorkbenchDealDetail } from './workbench-deal-detail-data';
import {
  getWorkbenchDataRoom,
  resolveDataRoomFolder,
  type DataRoomFolderCard,
  type DataRoomFolderRow,
} from './workbench-deal-data-room-data';
import { WorkbenchDealDataRoomFolderView } from './workbench-deal-data-room-folder-view';
import { createDataRoomColumns, getScrollableDataRoomGridSx } from './workbench-deal-data-room-theme';

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

const actionButtonSx = {
  borderRadius: '6px',
  boxShadow: 'none',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.button,
  fontWeight: 600,
  lineHeight: 1.25,
  minHeight: 36,
  px: 1.75,
  py: 0.75,
  textTransform: 'none',
} as const;

const kpiGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, minmax(0, 1fr))' },
  gap: 1.25,
  width: '100%',
  minWidth: 0,
} as const;

const folderCardGridSx = {
  display: 'grid',
  gap: 1.25,
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))', xl: 'repeat(4, minmax(0, 1fr))' },
  width: '100%',
  minWidth: 0,
} as const;

type DataRoomView = 'grid' | 'card';

function ViewToggle({ view, onChange }: { view: DataRoomView; onChange: (view: DataRoomView) => void }) {
  return (
    <Stack alignItems='center' direction='row' spacing={0.75} sx={{ flexShrink: 0 }}>
      <Typography
        sx={{
          ...captionSx,
          color: 'text.secondary',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}
      >
        View:
      </Typography>
      <Stack direction='row' spacing={0}>
        {(['grid', 'card'] as const).map(mode => {
          const isActive = view === mode;
          return (
            <Button
              key={mode}
              onClick={() => onChange(mode)}
              sx={{
                ...actionButtonSx,
                border: '1px solid',
                borderColor: isActive ? 'primary.main' : 'divider',
                borderRadius: mode === 'grid' ? '6px 0 0 6px' : '0 6px 6px 0',
                bgcolor: isActive ? 'primary.main' : 'background.paper',
                color: isActive ? 'primary.contrastText' : 'primary.main',
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                fontWeight: 700,
                letterSpacing: '0.06em',
                minHeight: 30,
                minWidth: 56,
                px: 1.25,
                py: 0.25,
                textTransform: 'uppercase',
                '&:hover': {
                  bgcolor: isActive ? 'primary.dark' : 'background.paper',
                  borderColor: 'primary.main',
                  boxShadow: 'none',
                },
              }}
            >
              {mode}
            </Button>
          );
        })}
      </Stack>
    </Stack>
  );
}

function FolderProgressBar({
  reviewed,
  flagged,
  open,
  total,
}: {
  reviewed: number;
  flagged: number;
  open: number;
  total: number;
}) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const safeTotal = Math.max(total, 1);
  const segments = [
    { count: reviewed, color: colors.primary },
    { count: flagged, color: theme.palette.warning.main },
    { count: open, color: alpha(theme.palette.grey[500], 0.35) },
  ];

  return (
    <Stack
      direction='row'
      sx={{
        bgcolor: colors.progressTrack,
        borderRadius: 999,
        height: 4,
        mt: 1.25,
        overflow: 'hidden',
        width: '100%',
      }}
    >
      {segments.map((segment, index) =>
        segment.count > 0 ? (
          <Box
            key={index}
            sx={{
              bgcolor: segment.color,
              flexShrink: 0,
              height: '100%',
              width: `${(segment.count / safeTotal) * 100}%`,
            }}
          />
        ) : null
      )}
    </Stack>
  );
}

function FolderCard({ folder, onOpen }: { folder: DataRoomFolderCard; onOpen: (folderId: string) => void }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Card
      onClick={() => onOpen(folder.id)}
      sx={{
        ...dashboardElevatedCardSx,
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
        '&:hover': { boxShadow: theme.shadows[4], borderColor: alpha(colors.primary, 0.35) },
      }}
    >
      <CardContent sx={{ display: 'flex', flex: 1, flexDirection: 'column', p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1}>
          <FontAwesomeIcon icon={faFolder as IconProp} style={{ color: colors.primary, fontSize: 14, marginTop: 2 }} />
          <Typography
            sx={{
              ...captionSx,
              color: 'text.secondary',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textAlign: 'right',
              textTransform: 'uppercase',
            }}
          >
            {folder.category}
          </Typography>
        </Stack>

        <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.35, mt: 1.25 }}>
          {folder.number} {folder.name}
        </Typography>
        <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.35 }}>{folder.docCount} docs</Typography>

        <FolderProgressBar flagged={folder.flagged} open={folder.open} reviewed={folder.reviewed} total={folder.docCount} />

        <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, mt: 1.25 }}>
          <Box component='span' sx={{ color: 'primary.main', fontWeight: 700 }}>
            ●
          </Box>{' '}
          {folder.reviewed} reviewed{' '}
          <Box component='span' sx={{ color: 'warning.main', fontWeight: 700 }}>
            ●
          </Box>{' '}
          {folder.flagged} flagged{' '}
          <Box component='span' sx={{ color: 'text.disabled', fontWeight: 700 }}>
            ●
          </Box>{' '}
          {folder.open} open
        </Typography>
      </CardContent>
    </Card>
  );
}

export function WorkbenchDealDataRoomTab({ detail }: { detail: WorkbenchDealDetail }) {
  const theme = useTheme();
  const dataRoom = useMemo(() => getWorkbenchDataRoom(detail), [detail]);
  const [view, setView] = useState<DataRoomView>('card');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const columns = useMemo(() => createDataRoomColumns(theme), [theme]);
  const gridSx = useMemo(() => getScrollableDataRoomGridSx(theme), [theme]);

  const selectedFolder = useMemo(
    () => (selectedFolderId ? resolveDataRoomFolder(selectedFolderId, dataRoom) : null),
    [dataRoom, selectedFolderId]
  );

  const openFolder = useCallback((folderId: string) => {
    setSelectedFolderId(folderId);
  }, []);

  const handleRowClick = useCallback(
    (params: GridRowParams<DataRoomFolderRow>) => {
      openFolder(params.row.id);
    },
    [openFolder]
  );

  if (selectedFolder) {
    return (
      <WorkbenchDealDataRoomFolderView
        detail={detail}
        folder={selectedFolder}
        onBack={() => setSelectedFolderId(null)}
      />
    );
  }

  const summaryLabel = `${dataRoom.totalDocuments} documents · ${dataRoom.folderCount} folders`;

  return (
    <Stack sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }} spacing={1.5}>
      <Stack spacing={1.5} sx={{ flexShrink: 0 }}>
        <Box sx={kpiGridSx}>
        {dataRoom.kpis.map(kpi => (
          <Card key={kpi.key} sx={{ ...dashboardElevatedCardSx, borderTop: '4px solid', borderTopColor: kpi.accent, height: '100%' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography
                sx={{
                  ...captionSx,
                  color: 'text.secondary',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                {kpi.label}
              </Typography>
              <Typography
                sx={{
                  color: 'primary.main',
                  fontFamily: DIH_FONT_FAMILY,
                  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue,
                  fontWeight: 700,
                  lineHeight: 1.1,
                  mt: 0.75,
                }}
              >
                {kpi.value}
              </Typography>
              <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75 }}>
                {kpi.sub}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>{dataRoom.statusLine}</Typography>

      <Stack
        alignItems={{ xs: 'flex-start', md: 'center' }}
        direction={{ xs: 'column', md: 'row' }}
        justifyContent='space-between'
        spacing={1}
      >
        <Stack alignItems={{ xs: 'flex-start', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>Data-room folders</Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary' }}>{summaryLabel}</Typography>
        </Stack>
        <ViewToggle onChange={setView} view={view} />
      </Stack>
      </Stack>

      {view === 'card' ? (
        <Box sx={{ ...folderCardGridSx, flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {dataRoom.folderCards.map(folder => (
            <FolderCard key={folder.id} folder={folder} onOpen={openFolder} />
          ))}
        </Box>
      ) : (
        <Card
          sx={{
            ...dashboardElevatedCardSx,
            display: 'flex',
            flex: 1,
            flexDirection: 'column',
            minHeight: 0,
            minWidth: 0,
            overflow: 'hidden',
            width: '100%',
          }}
        >
          <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
            <StyledDataGrid
              columnHeaderHeight={36}
              columns={columns}
              disableColumnFilter
              disableColumnMenu
              disableColumnSelector
              disableRowSelectionOnClick
              hideFooter
              onRowClick={handleRowClick}
              rowHeight={52}
              rows={dataRoom.folderRows}
              sx={gridSx}
            />
          </Box>
        </Card>
      )}
    </Stack>
  );
}
