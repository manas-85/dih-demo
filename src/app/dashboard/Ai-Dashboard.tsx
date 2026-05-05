'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Grid from '@mui/material/Unstable_Grid2';
import {
  Stack,
  Skeleton,
  Divider,
  Autocomplete,
  TextField,
  LinearProgress,
  CircularProgress,
  Box,
  Typography,
} from '@mui/material';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFile, faCheck, faClock, faListCheck } from '@fortawesome/pro-regular-svg-icons';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { DashboardLineChart } from 'src/sections/dashboard/dashboard-charts/line-chart';
import { DashboardLineChartDaily } from 'src/sections/dashboard/dashboard-charts/line-chart-daily';
import { DashboardPieChart } from 'src/sections/dashboard/dashboard-charts/pie-chart';
import { DashboardScatterChart } from 'src/sections/dashboard/dashboard-charts/scatter-chart';
import BarCharts from 'src/custom-components/apex-charts/bar-chart';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { CustomChartCard } from 'src/custom-components/custom-card/charts-cards-component/custom-chart-card';
import { augmentAiApi } from 'src/app/api/augment-ai';

// Lazy-load DynamicGraphs since it's only used when a saved dashboard is loaded
const DynamicGraphs = dynamic(
  () => import('./augment-ai/components/dynamic-graphs'),
  { ssr: false }
);

// ─── Static Data ─────────────────────────────────────────────────────────────

const PLANS = [
  '5G RAN Deployment', 'Asset Audit', 'Power System Upgrade',
  'Built to Suit Towers', 'Nationwide IoT Rollout', 'Antenna Installation',
  'Fiber Deployment', 'Capacity Enhancement', 'EV Charger Deployment',
  'Urban Wi-Fi Network Deployment', 'Telecom Site Safety Upgrades',
];

const ASSESSMENTS = [
  'Initial Assessment', 'PAC', 'Asset Audit', 'Installation',
  'Backhaul Troubleshooting', 'Site Acquisition Report - SAR',
  'Site Entry Control', 'Preventive Maintenance', 'C&I Acceptance',
];

const EVENTS_OPTIONS = [
  { label: 'Mid-Atlantic' }, { label: 'Southeast' },
  { label: 'Great Lakes' }, { label: 'Northeast' },
];

// Reusable responsive breakpoints for bar charts
const STANDARD_RESPONSIVE_SIZES = [
  { breakpoint: 1930, height: 450, columnWidth: 22, borderRadius: 4, legendMargin: 20 },
  { breakpoint: 1610, height: 450, columnWidth: 22, borderRadius: 4, legendMargin: 10 },
  { breakpoint: 1450, height: 400, columnWidth: 22, borderRadius: 4, legendMargin: 10, legendFullWidth: true },
  { breakpoint: 1370, height: 350, columnWidth: 22, borderRadius: 4, legendMargin: 10, legendFullWidth: true },
  { breakpoint: 1030, height: 350, columnWidth: 22, borderRadius: 4, legendMargin: 10, legendFullWidth: true },
  { breakpoint: 450, height: 350, columnWidth: 14, borderRadius: 4, legendMargin: 10, legendFullWidth: true },
];

const buildResponsiveSize = (sizes: typeof STANDARD_RESPONSIVE_SIZES) =>
  sizes.map(({ breakpoint, height, columnWidth, borderRadius, legendMargin, legendFullWidth }) => ({
    breakpoint,
    options: {
      chart: { height },
      plotOptions: { bar: { borderRadius, columnWidth } },
      legend: {
        ...(legendFullWidth ? { width: '100%' } : {}),
        itemMargin: { horizontal: legendMargin },
      },
    },
  }));

const ASSET_BAR_DATA = [
  { name: 'Created', data: [77, 82, 58, 78, 22] },
  { name: 'Faulty', data: [25, 20, 15, 17, 21] },
  { name: 'Fire Burnt', data: [10, 7, 6, 12, 8] },
  { name: 'In-Transit', data: [30, 36, 24, 20, 32] },
];

const ASSET_MONTHS = ['May 2024', 'Jun 2024', 'Jul 2024', 'Aug 2024', 'Sep 2024'];
const ASSET_DAYS = ['1 Jul', '2 Jul', '3 Jul', '4 Jul', '5 Jul'];
const ASSET_COLORS = ['#6366F1', '#FFB800', '#F23333', '#3CCB7F'];

// ─── Small Status Bar Chart helper ───────────────────────────────────────────

const SmallStatusBarChart = ({ categories, data }: { categories: string[]; data: number[] }) => (
  <BarCharts
    Categories={categories}
    BarWidth={10}
    ShowLegend={false}
    ShowLablesXaxis={false}
    ShowLablesYaxis={false}
    BarColors={['#6366F1']}
    BarRadius={0}
    FixesTooltip={true}
    BarData={[{ name: '', data }]}
    Width={80}
    Height={100}
  />
);

// Status summary section used across Tickets, Assets, Events, Leases cards
const StatusSummaryGrid = ({
  chartCategories, chartData, items, MobileSize,
}: {
  chartCategories: string[];
  chartData: number[];
  items: { value: number | string; label: string }[];
  MobileSize: boolean;
}) => (
  <Grid container spacing={2}>
    <Grid lg={4} md={4} sm={4} xs={12}>
      <Stack flexDirection="row" alignItems="center">
        <Stack sx={{ height: '66px', marginTop: '-28px', marginLeft: '-15px' }}>
          <SmallStatusBarChart categories={chartCategories} data={chartData} />
        </Stack>
        <Stack mt={1}>
          <Typography><strong>Status</strong></Typography>
        </Stack>
      </Stack>
    </Grid>
    <Grid lg={4} md={4} sm={4} xs={12} mt={MobileSize ? 3.5 : 0}>
      <Stack gap={MobileSize ? 2 : 0}>
        {items.slice(0, 2).map((item) => (
          <Typography key={item.label} variant="subtitle1">
            <strong>{item.value}</strong> {item.label}
          </Typography>
        ))}
      </Stack>
    </Grid>
    <Grid lg={4} md={4} sm={4} xs={12} mt={MobileSize ? 0.5 : 0}>
      <Stack gap={MobileSize ? 2 : 0}>
        {items.slice(2).map((item) => (
          <Typography key={item.label} variant="subtitle1">
            <strong>{item.value}</strong> {item.label}
          </Typography>
        ))}
      </Stack>
    </Grid>
  </Grid>
);

// ─── Saved Dashboard renderer (single) ───────────────────────────────────────

const SavedDashboard = ({ dashboardId }: { dashboardId: string }) => {
  const [dashboardState, setDashboardState] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchDashboard = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const state = await augmentAiApi.getDashboardState(dashboardId);
        if (!cancelled) setDashboardState(state as unknown as Record<string, unknown>);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard');
          setDashboardState(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    fetchDashboard();
    return () => { cancelled = true; };
  }, [dashboardId]);

  if (isLoading) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 300 }}>
        <CircularProgress />
        <Typography variant="body2" color="text.secondary" mt={2}>
          Loading dashboard...
        </Typography>
      </Stack>
    );
  }

  if (error) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 200 }}>
        <Typography variant="body1" color="error">{error}</Typography>
      </Stack>
    );
  }

  if (!dashboardState) return null;

  return (
    <DynamicGraphs
      visualData={dashboardState}
      dashboardId={dashboardId}
      hideChartActions
    />
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

interface AiDashboardProps {
  dashboardId?: string | null;
}

const AiDashboard = ({ dashboardId }: AiDashboardProps) => {
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const MobileSize = useMediaQuery(theme.breakpoints.down(500));

  const widgetSize = macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large';

  // ─── If a dashboard ID is provided, render saved dashboard ─────────────────
  if (dashboardId) {
    return (
      <SavedDashboard key={dashboardId} dashboardId={dashboardId} />
    );
  }

  // ─── Default static dashboard ──────────────────────────────────────────────

  return (
    <Stack p={2}>
      {/* Header */}
      <Grid container spacing={2} px={2}>
        <Grid xs={12} sm={6} md={6} lg={6} alignItems="center" display="flex">
          {loading ? <Skeleton width={200} height={40} /> : <Typography variant="h6">Dashboard</Typography>}
        </Grid>
        <Grid xs={12} sm={6} md={6} lg={6} display="flex" justifyContent="flex-end" alignItems="center" gap={2}>
          <Typography variant="subtitle1">
            {loading ? <Skeleton width={100} height={30} /> : 'Projects'}
          </Typography>
          {loading ? (
            <Skeleton width={200} height={40} />
          ) : (
            <Autocomplete
              className="no-label-autocomplete"
              size="small"
              options={PLANS}
              sx={{ width: 300 }}
              value={PLANS[0]}
              filterSelectedOptions
              renderInput={(params) => <TextField {...params} fullWidth placeholder="Select Project" />}
            />
          )}
        </Grid>
      </Grid>

      <Divider sx={{ my: 2, borderColor: 'neutral.200' }} />

      {/* Widget Cards */}
      <Grid container spacing={2}>
        {[
          { title: 'Tasks', amount: '11', color: '#6366f1', icon: faFile },
          { title: 'Completed', amount: '2', color: '#10b981', icon: faCheck },
          { title: 'In Progress', amount: '4', color: '#f79009', icon: faClock },
          { title: 'To Do', amount: '5', color: '#a4a8ad', icon: faListCheck },
        ].map(({ title, amount, color, icon }) => (
          <Grid key={title} xs={6} md={3} lg={laptopSize ? 3 : 2}>
            <CustomWidgetCard
              widgetSize={widgetSize}
              showAvatarLeft
              avatarColor={color}
              avatarIcon={icon}
              showTitleAndValue
              showCardContent={false}
              title={title}
              showAmount
              amount={amount}
              cardHeight="88px"
            />
          </Grid>
        ))}
        <Grid xs={12} md={12} lg={laptopSize ? 12 : 4}>
          <CustomWidgetCard
            showOnlyContent
            content={
              <Stack padding={2} justifyContent="center" sx={{ width: '100%' }}>
                <LinearProgress variant="determinate" color="success" value={44} sx={{ height: 32, borderRadius: 12 }} />
                <Stack direction="row" justifyContent="space-between" alignItems="center" mt="4px !important" px={1}>
                  <Typography variant="body2" color="text.secondary">Start Date: 5/22/2024</Typography>
                  <Typography variant="body2" color="text.secondary">End Date: 12/31/2024</Typography>
                </Stack>
              </Stack>
            }
            cardHeight="88px"
          />
        </Grid>
      </Grid>

      {/* Task Progress Chart */}
      <Grid container>
        <Grid xs={12} pt={2}>
          <CustomChartCard
            title="Task Progress - Location wise"
            showStatus={false}
            showContent
            content={
              loading
                ? <Skeleton width="100%" height={600} />
                : <Image src="/assets/charts/funnel-chart.svg" alt="Task Progress" width={800} height={400} style={{ width: '100%', height: 'auto' }} />
            }
          />
        </Grid>
      </Grid>

      {/* Project Timeline */}
      <Grid container>
        <Grid xs={12} pt={2}>
          <CustomChartCard
            title="Project Timeline Overview"
            showStatus={false}
            showContent
            content={
              loading
                ? <Skeleton width="100%" height={600} />
                : <Image src="/assets/dashboard/chart-2.svg" alt="Project Timeline" width={800} height={400} style={{ width: '100%', height: 'auto' }} />
            }
          />
        </Grid>
      </Grid>

      {/* Tickets & Assets Row */}
      <Grid container spacing={2} pt={1}>
        <Grid xs={12} md={12} lg={6} pt={2}>
          <CustomChartCard
            title="Tickets"
            showStatus
            showHeaderContent
            headerContent={
              <Stack mt={-2.5} sx={{ height: '19px' }}>
                <Autocomplete
                  options={ASSESSMENTS}
                  sx={{ width: 220 }}
                  className="no-label-autocomplete"
                  size="small"
                  filterSelectedOptions
                  value={ASSESSMENTS[0]}
                  renderInput={(params) => (
                    <TextField variant="outlined" {...params} fullWidth label="Workflow" />
                  )}
                />
              </Stack>
            }
            statusContent={
              <StatusSummaryGrid
                chartCategories={['Planned for today', 'Overdue', 'Rejected']}
                chartData={[6, 3, 2]}
                items={[
                  { value: 6, label: 'Planned for today' },
                  { value: 3, label: 'Overdue' },
                  { value: 2, label: 'Rejected' },
                ]}
                MobileSize={MobileSize}
              />
            }
            toggleButtonContent={[
              {
                label: 'Monthly',
                content: <Stack alignItems="center" width="100%"><DashboardLineChart /></Stack>,
              },
              {
                label: 'Daily',
                content: <Stack alignItems="center" width="100%"><DashboardLineChartDaily /></Stack>,
              },
            ]}
          />
        </Grid>

        <Grid xs={12} md={12} lg={6} pt={2}>
          <CustomChartCard
            title="Assets"
            showStatus
            statusContent={
              <StatusSummaryGrid
                chartCategories={['RMA', 'Faulty', 'Damaged', 'In-transit']}
                chartData={[8, 3, 4, 12]}
                items={[
                  { value: 8, label: 'RMA' },
                  { value: 3, label: 'Faulty' },
                  { value: 4, label: 'Damaged' },
                  { value: 12, label: 'In-transit' },
                ]}
                MobileSize={MobileSize}
              />
            }
            tabsContent={[
              {
                label: 'Asset Timeline',
                toggleOptions: [
                  {
                    label: 'Monthly',
                    content: (
                      <Stack alignItems="center" width="100%">
                        <BarCharts
                          Categories={ASSET_MONTHS}
                          BarColors={ASSET_COLORS}
                          ShowBarNumber
                          BarWidth={20}
                          BarRadius={8}
                          BarNumberOffsetY={-20}
                          Width="100%"
                          Height="450px"
                          ResponsiveSize={buildResponsiveSize(STANDARD_RESPONSIVE_SIZES)}
                          BarData={ASSET_BAR_DATA}
                        />
                      </Stack>
                    ),
                  },
                  {
                    label: 'Daily',
                    content: (
                      <Stack alignItems="center">
                        <BarCharts
                          Categories={ASSET_DAYS}
                          BarColors={ASSET_COLORS}
                          ShowBarNumber
                          BarWidth={20}
                          BarRadius={8}
                          BarNumberOffsetY={-20}
                          Width="100%"
                          Height="450px"
                          ResponsiveSize={buildResponsiveSize(STANDARD_RESPONSIVE_SIZES)}
                          BarData={ASSET_BAR_DATA}
                        />
                      </Stack>
                    ),
                  },
                ],
              },
              {
                label: 'Manufacturer',
                content: (
                  <Stack alignItems="center">
                    <BarCharts
                      Categories={['Ericsson', 'Perkins', 'Nokia', 'Eltek', 'EnerSys', 'Exide']}
                      BarColors={['#6366F1']}
                      Width="100%"
                      Height="500px"
                      ResponsiveSize={buildResponsiveSize([
                        { breakpoint: 1930, height: 500, columnWidth: 22, borderRadius: 4, legendMargin: 15 },
                        { breakpoint: 1610, height: 515, columnWidth: 22, borderRadius: 4, legendMargin: 10 },
                        { breakpoint: 1450, height: 466, columnWidth: 22, borderRadius: 4, legendMargin: 10, legendFullWidth: true },
                        { breakpoint: 1370, height: 415, columnWidth: 22, borderRadius: 4, legendMargin: 10, legendFullWidth: true },
                        { breakpoint: 1030, height: 400, columnWidth: 22, borderRadius: 4, legendMargin: 10, legendFullWidth: true },
                        { breakpoint: 450, height: 400, columnWidth: 22, borderRadius: 4, legendMargin: 10, legendFullWidth: true },
                      ])}
                      BarData={[{ name: '', data: [230, 380, 170, 420, 390, 310] }]}
                    />
                  </Stack>
                ),
              },
            ]}
          />
        </Grid>
      </Grid>

      {/* Events & Leases Row */}
      <Grid container spacing={2} pt={1}>
        <Grid xs={12} md={12} lg={6} pt={2}>
          <CustomChartCard
            title="Events"
            showStatus
            showContent
            statusContent={
              <StatusSummaryGrid
                chartCategories={['Active', 'High', 'Critical', 'Low']}
                chartData={[560, 185, 250, 125]}
                items={[
                  { value: 560, label: 'Active' },
                  { value: 185, label: 'High' },
                  { value: 250, label: 'Critical' },
                  { value: 125, label: 'Low' },
                ]}
                MobileSize={MobileSize}
              />
            }
            content={
              <>
                <Stack display="flex" flexDirection="row" justifyContent="space-between" alignItems="center" pb={2}>
                  <Typography variant="subtitle1">Geographical Spread</Typography>
                  {loading ? (
                    <Skeleton width={200} height={40} />
                  ) : (
                    <Autocomplete
                      className="no-label-autocomplete"
                      size="small"
                      disablePortal
                      options={EVENTS_OPTIONS}
                      sx={{ width: 150 }}
                      renderInput={(params) => <TextField {...params} fullWidth placeholder="Regional" />}
                    />
                  )}
                </Stack>
                {loading ? (
                  <Skeleton width="100%" height={600} />
                ) : (
                  <Stack alignItems="center"><DashboardPieChart /></Stack>
                )}
              </>
            }
          />
        </Grid>

        <Grid xs={12} md={12} lg={6} pt={2}>
          <CustomChartCard
            title="Leases"
            showStatus
            showContent
            statusContent={
              <StatusSummaryGrid
                chartCategories={['Due Payments', 'Expired Leases', 'Awaiting Approval', 'Hold']}
                chartData={[15, 5, 6, 4]}
                items={[
                  { value: 15, label: 'Due Payments' },
                  { value: 5, label: 'Expired Leases' },
                  { value: 6, label: 'Awaiting Approval' },
                  { value: 4, label: 'Hold' },
                ]}
                MobileSize={MobileSize}
              />
            }
            content={
              loading ? (
                <Skeleton width="100%" height={600} />
              ) : (
                <Stack alignItems="center" width="100%"><DashboardScatterChart /></Stack>
              )
            }
          />
        </Grid>
      </Grid>
    </Stack>
  );
};

export default AiDashboard;
