'use client';

import { useMemo, useState } from 'react';
import {
  Box,
  Breadcrumbs,
  Button,
  Card,
  IconButton,
  Link,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faPlus } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import {
  DashboardGlobalSearch,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { WorkbenchDealDetail } from './workbench-deal-detail-data';
import {
  getDataRoomFolderDocuments,
  type DataRoomDocumentStatus,
  type DataRoomSelectedFolder,
} from './workbench-deal-data-room-data';
import {
  createDataRoomDocumentColumns,
  getScrollableDataRoomDocumentGridSx,
} from './workbench-deal-data-room-documents-theme';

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

type DocumentStatusFilter = 'all' | DataRoomDocumentStatus;

const DOCUMENT_STATUS_FILTERS: { key: DocumentStatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'REVIEWED', label: 'Reviewed' },
  { key: 'REQUESTED', label: 'Requested' },
  { key: 'PENDING', label: 'Pending' },
];

export function WorkbenchDealDataRoomFolderView({
  detail,
  folder,
  onBack,
}: {
  detail: WorkbenchDealDetail;
  folder: DataRoomSelectedFolder;
  onBack: () => void;
}) {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatusFilter>('all');

  const documents = useMemo(() => getDataRoomFolderDocuments(folder), [folder]);

  const statusCounts = useMemo(
    () => ({
      all: documents.length,
      REVIEWED: documents.filter(doc => doc.status === 'REVIEWED').length,
      REQUESTED: documents.filter(doc => doc.status === 'REQUESTED').length,
      PENDING: documents.filter(doc => doc.status === 'PENDING').length,
      MISSING: documents.filter(doc => doc.status === 'MISSING').length,
    }),
    [documents]
  );

  const filteredDocuments = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    return documents.filter(doc => {
      if (statusFilter !== 'all' && doc.status !== statusFilter) {
        return false;
      }
      if (!trimmed) {
        return true;
      }
      return doc.name.toLowerCase().includes(trimmed) || doc.fileType.toLowerCase().includes(trimmed);
    });
  }, [documents, query, statusFilter]);

  const columns = useMemo(() => createDataRoomDocumentColumns(theme), [theme]);
  const gridSx = useMemo(() => getScrollableDataRoomDocumentGridSx(theme), [theme]);
  const remainingInFolder = Math.max(folder.docCount - filteredDocuments.length, 0);

  return (
    <Stack sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }} spacing={1.5}>
      <Stack spacing={1.5} sx={{ flexShrink: 0 }}>
      <Stack alignItems='center' direction='row' spacing={0.75}>
        <IconButton
          onClick={onBack}
          size='small'
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '6px',
            color: 'text.secondary',
            height: 28,
            width: 28,
          }}
        >
          <FontAwesomeIcon icon={faChevronLeft as IconProp} style={{ fontSize: 11 }} />
        </IconButton>
        <Breadcrumbs
          aria-label='data room folder breadcrumb'
          separator={
            <Typography component='span' sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1 }}>
              /
            </Typography>
          }
          sx={{
            '& .MuiBreadcrumbs-ol': { alignItems: 'center', flexWrap: 'nowrap' },
            '& .MuiBreadcrumbs-li': { alignItems: 'center', display: 'inline-flex' },
            '& .MuiBreadcrumbs-separator': { mx: 0.5 },
          }}
        >
          <Link
            component='button'
            onClick={onBack}
            sx={{
              ...captionSx,
              alignItems: 'center',
              bgcolor: 'transparent',
              border: 'none',
              color: 'text.secondary',
              cursor: 'pointer',
              display: 'inline-flex',
              lineHeight: 1,
              p: 0,
              textDecoration: 'none',
            }}
            underline='hover'
          >
            All folders
          </Link>
          <Typography component='span' sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1 }}>
            Data Room
          </Typography>
          <Typography component='span' sx={{ ...captionSx, color: 'primary.main', fontWeight: 700, lineHeight: 1 }}>
            {folder.displayName}
          </Typography>
        </Breadcrumbs>
      </Stack>

      <Stack
        alignItems={{ xs: 'stretch', lg: 'center' }}
        direction={{ xs: 'column', lg: 'row' }}
        flexWrap='wrap'
        gap={1}
        useFlexGap
      >
        <Stack direction='row' flexWrap='wrap' gap={0.75} useFlexGap>
          {DOCUMENT_STATUS_FILTERS.map(filter => {
            const isActive = statusFilter === filter.key;
            const count = statusCounts[filter.key];

            return (
              <Button
                key={filter.key}
                onClick={() => {
                  setStatusFilter(filter.key);
                }}
                sx={{
                  ...actionButtonSx,
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: isActive ? 'primary.main' : 'divider',
                  borderRadius: '999px',
                  color: isActive ? 'primary.main' : 'text.secondary',
                  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                  fontWeight: 600,
                  minHeight: 30,
                  px: 1.25,
                  py: 0.25,
                  textTransform: 'none',
                  '&:hover': {
                    bgcolor: 'background.paper',
                    borderColor: 'primary.main',
                    boxShadow: 'none',
                  },
                }}
                variant='outlined'
              >
                {filter.label} {count}
              </Button>
            );
          })}
        </Stack>

        <Box sx={{ flex: { lg: 1 }, minWidth: { xs: '100%', lg: 220 }, maxWidth: { lg: 320 } }}>
          <DashboardGlobalSearch
            fullWidth
            onChange={value => {
              setQuery(value);
            }}
            placeholder='Filter documents...'
            sx={{ maxWidth: '100%' }}
            value={query}
            variant='header'
          />
        </Box>

        <Button
          startIcon={<FontAwesomeIcon icon={faPlus as IconProp} style={{ fontSize: 12 }} />}
          sx={{
            ...actionButtonSx,
            alignSelf: { xs: 'flex-start', lg: 'center' },
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            flexShrink: 0,
            ml: { lg: 'auto' },
            whiteSpace: 'nowrap',
            '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
          }}
          variant='contained'
        >
          Request document
        </Button>
      </Stack>

      <Stack
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent='space-between'
        spacing={0.5}
      >
        <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
          Data Room · {detail.deal} · {folder.displayName}
        </Typography>
        <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
          Showing {filteredDocuments.length} of {folder.docCount} · {folder.requestedCount} requested · {folder.missingCount} missing
        </Typography>
      </Stack>
      </Stack>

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
            rowHeight={48}
            rows={filteredDocuments}
            sx={gridSx}
          />
        </Box>

        <Stack
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          direction={{ xs: 'column', sm: 'row' }}
          flexShrink={0}
          justifyContent='space-between'
          spacing={1}
          sx={{ borderTop: '1px solid', borderColor: 'divider', px: 1.5, py: 1 }}
        >
          <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
            Showing {filteredDocuments.length} of {folder.docCount}
            {remainingInFolder > 0 && statusFilter === 'all' && !query.trim()
              ? ` · ${remainingInFolder} more in ${folder.displayName}`
              : ''}
          </Typography>
        </Stack>
      </Card>
    </Stack>
  );
}
