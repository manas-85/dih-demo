'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { GridRowParams } from '@mui/x-data-grid-premium';
import { Box, Card, Stack, Typography, useTheme } from '@mui/material';

import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { paths } from 'src/paths';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import {
  MY_REVIEWS_TOTAL_AWAITING,
  REVIEW_QUEUE_ROWS,
  filterReviewQueue,
  type ReviewQueueRow,
} from './my-reviews-data';
import { createMyReviewsColumns, getMyReviewsGridSx } from './my-reviews-theme';

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

export default function MyReviewsPage() {
  const theme = useTheme();
  const router = useRouter();
  const [query] = useState('');

  const filteredRows = useMemo(() => filterReviewQueue(REVIEW_QUEUE_ROWS, query), [query]);
  const columns = useMemo(() => createMyReviewsColumns(theme), [theme]);
  const gridSx = useMemo(() => getMyReviewsGridSx(theme), [theme]);

  const openDeal = useCallback(
    (row: ReviewQueueRow) => {
      router.push(paths.dashboard.diligenceWorkbenchDealTab(row.slug, 'diligence', 'facts'));
    },
    [router]
  );

  const handleRowClick = useCallback(
    (params: GridRowParams<ReviewQueueRow>) => {
      openDeal(params.row);
    },
    [openDeal]
  );

  return (
    <DashboardPageShell search={false}>
      <Stack
        alignItems={{ xs: 'stretch', md: 'flex-start' }}
        direction={{ xs: 'column', md: 'row' }}
        justifyContent='space-between'
        spacing={1.5}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ ...dashboardSectionTitleSx, color: 'primary.main' }}>Diligence / My Reviews</Typography>
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
              fontWeight: 700,
              letterSpacing: '-0.01em',
              lineHeight: 1.2,
              mt: 0.35,
            }}
          >
            My Reviews
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, mt: 0.5, maxWidth: 720 }}>
            Agent outputs awaiting your sign-off across all deals — human-in-the-loop queue
          </Typography>
        </Box>

        <Box
          sx={{
            alignSelf: { xs: 'flex-start', md: 'center' },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '8px',
            flexShrink: 0,
            minWidth: 120,
            px: 2,
            py: 1.25,
            textAlign: 'center',
          }}
        >
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue,
              fontWeight: 700,
              lineHeight: 1.1,
            }}
          >
            {MY_REVIEWS_TOTAL_AWAITING}
          </Typography>
          <Typography
            sx={{
              ...captionSx,
              color: 'text.secondary',
              fontWeight: 700,
              letterSpacing: '0.08em',
              mt: 0.35,
              textTransform: 'uppercase',
            }}
          >
            Awaiting
          </Typography>
        </Box>
      </Stack>

      <Stack spacing={1}>
        <Stack alignItems={{ xs: 'flex-start', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' spacing={0.5}>
          <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
            Review queue · {REVIEW_QUEUE_ROWS.length} deals
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
            {MY_REVIEWS_TOTAL_AWAITING} agent outputs awaiting review
          </Typography>
        </Stack>

        <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0, overflow: 'hidden', width: '100%' }}>
          <Box sx={{ minWidth: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
            <StyledDataGrid
              autoHeight
              columnHeaderHeight={36}
              columns={columns}
              disableColumnFilter
              disableColumnMenu
              disableColumnSelector
              disableRowSelectionOnClick
              hideFooter
              onRowClick={handleRowClick}
              rowHeight={48}
              rows={filteredRows}
              sx={gridSx}
            />
          </Box>

          <Stack
            sx={{
              borderTop: '1px solid',
              borderColor: 'divider',
              px: 1.5,
              py: 1,
            }}
          >
            <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
              {REVIEW_QUEUE_ROWS.length} deals · {MY_REVIEWS_TOTAL_AWAITING} awaiting · click a row to open diligence facts
            </Typography>
          </Stack>
        </Card>
      </Stack>
    </DashboardPageShell>
  );
}
