'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { GridRowParams } from '@mui/x-data-grid-premium';
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';

import {
  DashboardGlobalSearch,
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { paths } from 'src/paths';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import {
  WORKBENCH_DEALS,
  WORKBENCH_KPIS,
  filterWorkbenchDeals,
  getWorkbenchDealSlug,
  type WorkbenchDealRow,
  type WorkbenchStageFilter,
} from './workbench-home-data';
import { createWorkbenchColumns, getWorkbenchGridSx } from './workbench-home-theme';
import { getWorkbenchSearchFieldSx, WorkbenchFilterSelect } from './workbench-filter-select';
import { ProvisionDealDrawer } from '../provisioning/provision-deal-drawer';

const STAGE_FILTERS: { key: WorkbenchStageFilter; label: string }[] = [
  { key: 'sourced', label: 'Sourced' },
  { key: 'in-review', label: 'In Review' },
  { key: 'active', label: 'Active' },
  { key: 'at-ic', label: 'At IC' },
  { key: 'signed', label: 'Signed' },
  { key: 'closed', label: 'Closed' },
];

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

const cardGridSx = {
  display: 'grid',
  gap: 1.25,
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(5, minmax(0, 1fr))' },
  width: '100%',
  minWidth: 0,
} as const;

export default function WorkbenchHomePage() {
  const theme = useTheme();
  const router = useRouter();
  const colors = getExecutiveDashboardColors(theme);
  const [view, setView] = useState<'grid' | 'card'>('grid');
  const [stageFilters, setStageFilters] = useState<WorkbenchStageFilter[]>([]);
  const [query, setQuery] = useState('');
  const [provisionDrawerOpen, setProvisionDrawerOpen] = useState(false);

  const openDeal = useCallback(
    (deal: WorkbenchDealRow) => {
      router.push(paths.dashboard.diligenceWorkbenchDeal(getWorkbenchDealSlug(deal)));
    },
    [router]
  );

  const columns = useMemo(() => createWorkbenchColumns(theme), [theme]);
  const gridSx = useMemo(() => getWorkbenchGridSx(theme), [theme]);
  const searchFieldSx = useMemo(() => getWorkbenchSearchFieldSx(theme), [theme]);

  const filteredDeals = useMemo(
    () => filterWorkbenchDeals(WORKBENCH_DEALS, stageFilters, query),
    [stageFilters, query]
  );

  const totalCount = WORKBENCH_DEALS.length;

  return (
    <DashboardPageShell search={false}>
      <Stack
        alignItems={{ xs: 'stretch', md: 'flex-start' }}
        direction={{ xs: 'column', md: 'row' }}
        justifyContent='space-between'
        spacing={1.5}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ ...dashboardSectionTitleSx, color: 'primary.main' }}>Diligence</Typography>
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
            Deals
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, mt: 0.5, maxWidth: 720 }}>
            Every deal you can access — sourcing → close. Scoped by MNPI walls. Live data: DIH Pipeline Tracker v5.0.
          </Typography>
        </Box>
        <Button
          variant='contained'
          onClick={() => setProvisionDrawerOpen(true)}
          sx={{
            ...actionButtonSx,
            alignSelf: { xs: 'flex-start', md: 'center' },
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            flexShrink: 0,
            '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
          }}
        >
          + Provision new deal
        </Button>
      </Stack>

      <Box sx={kpiGridSx}>
        {WORKBENCH_KPIS.map(kpi => (
          <Card
            key={kpi.label}
            sx={{
              ...dashboardElevatedCardSx,
              borderTop: '4px solid',
              borderTopColor: kpi.accent,
              height: '100%',
            }}
          >
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography
                sx={{
                  ...captionSx,
                  color: 'text.secondary',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  lineHeight: 1.3,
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
                {kpi.subtitle}
                {'highlight' in kpi && kpi.highlight ? (
                  <>
                    {' · '}
                    <Box component='span' sx={{ color: 'warning.dark', fontWeight: 700 }}>
                      {kpi.highlight}
                    </Box>
                  </>
                ) : null}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Stack spacing={1.25}>
        <Stack
          alignItems={{ xs: 'stretch', lg: 'center' }}
          direction={{ xs: 'column', lg: 'row' }}
          flexWrap='wrap'
          gap={1}
          useFlexGap
        >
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
                variant='header'
                placeholder='Filter by name, sector, partner...'
                value={query}
                onChange={setQuery}
                sx={searchFieldSx}
              />
            </Box>

            <WorkbenchFilterSelect
              allLabel='All Stages'
              minWidth={148}
              onChange={setStageFilters}
              options={STAGE_FILTERS}
              value={stageFilters}
            />
          </Stack>

          <Stack alignItems='center' direction='row' spacing={0.75} sx={{ flexShrink: 0, ml: { lg: 'auto' } }}>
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
                    onClick={() => setView(mode)}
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
        </Stack>

        <Stack
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent='space-between'
          spacing={0.5}
        >
          <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
            Deals · sorted by last activity
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
            Showing {filteredDeals.length} of {totalCount} · scoped by MNPI walls
          </Typography>
        </Stack>

        {view === 'grid' ? (
          <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0, overflow: 'hidden', width: '100%' }}>
            <Box sx={{ minWidth: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
              <StyledDataGrid
                rows={filteredDeals}
                columns={columns}
                sx={gridSx}
                rowHeight={44}
                columnHeaderHeight={36}
                autoHeight
                hideFooter
                disableRowSelectionOnClick
                disableColumnMenu
                disableColumnFilter
                disableColumnSelector
                onRowClick={(params: GridRowParams<WorkbenchDealRow>) => openDeal(params.row)}
              />
            </Box>
          </Card>
        ) : (
          <Box sx={cardGridSx}>
            {filteredDeals.map(deal => (
              <Card
                key={deal.id}
                onClick={() => openDeal(deal)}
                sx={{
                  ...dashboardElevatedCardSx,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  transition: 'box-shadow 0.15s ease',
                  '&:hover': { boxShadow: theme.shadows[4] },
                }}
              >
                <CardContent sx={{ display: 'flex', flex: 1, flexDirection: 'column', p: 1.75, '&:last-child': { pb: 1.75 } }}>
                  <Typography
                    sx={{
                      ...captionSx,
                      color: 'text.secondary',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {deal.subtitle}
                  </Typography>
                  <Typography
                    sx={{
                      color: 'primary.main',
                      fontFamily: DIH_FONT_FAMILY,
                      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.stageCount,
                      fontWeight: 700,
                      lineHeight: 1.2,
                      mt: 0.5,
                    }}
                  >
                    {deal.deal}
                  </Typography>
                  <Stack direction='row' flexWrap='wrap' gap={0.75} sx={{ mt: 1 }} useFlexGap>
                    <SeverityPill
                      sx={{
                        border: '1px solid',
                        borderColor: 'primary.main',
                        color: 'primary.main',
                        backgroundColor: alpha(colors.primary, 0.08),
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                        fontWeight: 700,
                        px: 0.75,
                        py: 0.25,
                      }}
                    >
                      {deal.stage}
                    </SeverityPill>
                    <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 700 }}>
                      WALL {deal.mnpi}
                    </Typography>
                  </Stack>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 1 }}>
                    {deal.docs} docs · {deal.eval}% eval
                  </Typography>
                  <Divider sx={{ borderColor: 'divider', mt: 'auto', pt: 1.5 }} />
                  <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mt: 1.25 }}>
                    <Typography sx={{ ...captionSx, color: 'text.secondary' }}>{deal.lastActivity}</Typography>
                    <Typography
                      sx={{
                        ...captionSx,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '999px',
                        color: 'text.secondary',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        px: 0.75,
                        py: 0.25,
                        textTransform: 'uppercase',
                      }}
                    >
                      {deal.role}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Stack>

      <ProvisionDealDrawer open={provisionDrawerOpen} onClose={() => setProvisionDrawerOpen(false)} />
    </DashboardPageShell>
  );
}
