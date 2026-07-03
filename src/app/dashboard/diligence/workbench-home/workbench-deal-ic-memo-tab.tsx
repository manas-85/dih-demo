'use client';

import { useCallback, useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Stack, Typography, useTheme } from '@mui/material';
import type { GridRowParams } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDownToLine, faSparkles } from '@fortawesome/pro-regular-svg-icons';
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
  filterIcMemoSections,
  getWorkbenchDealIcMemo,
  type IcMemoSectionStatus,
  type IcMemoSectionRow,
} from './workbench-deal-ic-memo-data';
import { createIcMemoColumns, getScrollableIcMemoGridSx } from './workbench-deal-ic-memo-theme';
import { WorkbenchDealIcMemoSectionView } from './workbench-deal-ic-memo-section-view';
import { getWorkbenchSearchFieldSx, WorkbenchFilterSelect } from './workbench-filter-select';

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

const STATUS_FILTERS: { key: IcMemoSectionStatus; label: string }[] = [
  { key: 'AGENT DRAFT', label: 'Agent draft' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'IN REVIEW', label: 'In review' },
  { key: 'DRAFTING', label: 'Drafting' },
  { key: 'NOT STARTED', label: 'Not started' },
];

export function WorkbenchDealIcMemoTab({ detail }: { detail: WorkbenchDealDetail }) {
  const theme = useTheme();
  const icMemo = useMemo(() => getWorkbenchDealIcMemo(detail), [detail]);
  const [statusFilters, setStatusFilters] = useState<IcMemoSectionStatus[]>([]);
  const [query, setQuery] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);

  const selectedSection = useMemo(
    () => (selectedSectionId ? icMemo.sections.find(section => section.id === selectedSectionId) ?? null : null),
    [icMemo.sections, selectedSectionId]
  );

  const openSection = useCallback((section: IcMemoSectionRow) => {
    setSelectedSectionId(section.id);
  }, []);

  const handleRowClick = useCallback(
    (params: GridRowParams<IcMemoSectionRow>) => {
      openSection(params.row);
    },
    [openSection]
  );

  const filteredSections = useMemo(
    () => filterIcMemoSections(icMemo.sections, statusFilters, query),
    [icMemo.sections, query, statusFilters]
  );

  const columns = useMemo(() => createIcMemoColumns(theme), [theme]);
  const gridSx = useMemo(() => getScrollableIcMemoGridSx(theme), [theme]);
  const searchFieldSx = useMemo(() => getWorkbenchSearchFieldSx(theme), [theme]);

  if (selectedSection) {
    return (
      <WorkbenchDealIcMemoSectionView
        onBack={() => setSelectedSectionId(null)}
        section={selectedSection}
        totalSections={icMemo.totalSections}
      />
    );
  }

  return (
    <Stack sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }} spacing={1.5}>
      <Stack spacing={1.5} sx={{ flexShrink: 0 }}>
        <Box sx={kpiGridSx}>
          {icMemo.kpis.map(kpi => (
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
                    color: kpi.valueColor ?? 'primary.main',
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
                  {kpi.subHighlight ? (
                    <>
                      <Box component='span' sx={{ color: 'warning.dark', fontWeight: 700 }}>
                        {kpi.subHighlight}
                      </Box>{' '}
                      {kpi.sub}
                    </>
                  ) : (
                    kpi.sub
                  )}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>{icMemo.statusSummary}</Typography>

        <Stack alignItems={{ xs: 'stretch', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }} flexWrap='wrap' gap={1} useFlexGap>
          <Stack
            alignItems={{ xs: 'stretch', sm: 'center' }}
            direction={{ xs: 'column', sm: 'row' }}
            flexWrap='wrap'
            gap={0.75}
            sx={{ flex: { lg: 1 }, minWidth: 0 }}
            useFlexGap
          >
            <Box sx={{ minWidth: { xs: '100%', sm: 220 }, maxWidth: { sm: 320 }, width: { xs: '100%', sm: 320 } }}>
              <DashboardGlobalSearch
                fullWidth
                onChange={setQuery}
                placeholder='Filter sections...'
                sx={searchFieldSx}
                value={query}
                variant='header'
              />
            </Box>

            <WorkbenchFilterSelect
              allLabel='All Statuses'
              minWidth={148}
              onChange={setStatusFilters}
              options={STATUS_FILTERS}
              value={statusFilters}
            />
          </Stack>

          <Stack
            alignItems={{ xs: 'stretch', sm: 'center' }}
            direction={{ xs: 'column', sm: 'row' }}
            flexShrink={0}
            gap={0.75}
            ml={{ lg: 'auto' }}
            useFlexGap
          >
            <Button
              startIcon={<FontAwesomeIcon icon={faSparkles as IconProp} style={{ fontSize: 12 }} />}
              sx={{
                ...actionButtonSx,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                whiteSpace: 'nowrap',
                '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
              }}
              variant='contained'
            >
              Compose all with agent
            </Button>
            <Button
              startIcon={<FontAwesomeIcon icon={faArrowDownToLine as IconProp} style={{ fontSize: 12 }} />}
              sx={{
                ...actionButtonSx,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'primary.main',
                color: 'primary.main',
                whiteSpace: 'nowrap',
                '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.dark', color: 'primary.dark', boxShadow: 'none' },
              }}
              variant='outlined'
            >
              Export memo — DOCX
            </Button>
          </Stack>
        </Stack>

        <Stack alignItems={{ xs: 'flex-start', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' spacing={0.5}>
          <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>IC Memo · {detail.deal}</Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
            Showing {filteredSections.length} of {icMemo.totalSections} sections · click to open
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
            hideFooter
            onRowClick={handleRowClick}
            rowHeight={44}
            rows={filteredSections}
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
            {icMemo.totalSections} sections · {icMemo.draftedPercent}% drafted · recommendation: {icMemo.recommendation} · source:{' '}
            {icMemo.footerSource}
          </Typography>
        </Stack>
      </Card>
    </Stack>
  );
}
