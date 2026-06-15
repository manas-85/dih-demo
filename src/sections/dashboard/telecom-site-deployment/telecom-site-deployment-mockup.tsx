'use client';

// ─── Imports ────────────────────────────────────────────────────
import { useState, useCallback, useMemo } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import Button from '@mui/material/Button';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Chip from '@mui/material/Chip';
import Checkbox from '@mui/material/Checkbox';
import LinearProgress from '@mui/material/LinearProgress';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { alpha, useTheme } from '@mui/material/styles';
import { useChartColors } from '@/lib/hooks/use-chart-colors';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTowerBroadcast,
  faSatelliteDish,
  faBatteryFull,
  faSolarPanel,
  faClipboardCheck,
  faFileSignature,
  faWrench,
  faPlug,
  faChartLine,
  faCircleCheck,
  faBox,
  faBolt,
  faSignal,
  faPlay,
  faArrowRight,
  faArrowLeft,
  faLocationDot,
  faCalendarDays,
  faTriangleExclamation,
  faClock,
  faArrowTrendUp,
} from '@fortawesome/pro-solid-svg-icons';
import { SeverityPill } from 'src/components/severity-pill';
import type { SeverityPillColor } from 'src/components/severity-pill';
import { Chart } from 'src/components/chart';
import type { ApexOptions } from 'apexcharts';
import toast from 'react-hot-toast';

// ─── Types ──────────────────────────────────────────────────────
interface StageConfig {
  label: string;
  icon: typeof faTowerBroadcast;
  description: string;
}

interface ChecklistItem {
  id: string;
  category: string;
  label: string;
  checked: boolean;
}

interface InventoryItem {
  id: string;
  name: string;
  status: 'On-Site' | 'In Transit' | 'Warehouse' | 'Ordered' | 'Installed';
  eta: string | null;
  icon: typeof faTowerBroadcast;
}

interface LogisticsItem {
  id: string;
  item: string;
  status: string;
  progress: number;
  color: SeverityPillColor;
}

interface AcquisitionMilestone {
  id: string;
  label: string;
  status: 'Complete' | 'In Progress' | 'Pending';
  date: string | null;
}

interface IntegrationTask {
  id: string;
  label: string;
  status: 'Complete' | 'In Progress' | 'Pending';
  progress: number;
}

// ─── Constants ──────────────────────────────────────────────────
const STAGES: StageConfig[] = [
  { label: 'Survey', icon: faClipboardCheck, description: 'TSSR & RF Planning' },
  { label: 'Acquisition', icon: faFileSignature, description: 'Site Lease & Permits' },
  { label: 'Civil Works', icon: faWrench, description: 'Construction & Install' },
  { label: 'Integration', icon: faPlug, description: 'Equipment Commissioning' },
  { label: 'Optimization', icon: faChartLine, description: 'KPI Tuning & Handover' },
];

const INITIAL_CHECKLIST: ChecklistItem[] = [
  { id: '1', category: 'TSSR', label: 'RF coverage analysis complete', checked: true },
  { id: '2', category: 'TSSR', label: 'Structural load assessment approved', checked: true },
  { id: '3', category: 'TSSR', label: 'Power availability confirmed', checked: false },
  { id: '4', category: 'TSSR', label: 'Site access route documented', checked: true },
  { id: '5', category: 'RF Nominal', label: 'Antenna azimuth & tilt defined', checked: true },
  { id: '6', category: 'RF Nominal', label: 'Frequency plan validated', checked: false },
  { id: '7', category: 'RF Nominal', label: 'Interference analysis completed', checked: false },
  { id: '8', category: 'RF Nominal', label: 'Neighbor cell list finalized', checked: false },
];

const ACQUISITION_MILESTONES: AcquisitionMilestone[] = [
  { id: '1', label: 'Site lease agreement signed', status: 'Complete', date: '2026-02-12' },
  { id: '2', label: 'Environmental impact assessment', status: 'Complete', date: '2026-02-28' },
  { id: '3', label: 'Regulatory permit (RURA) obtained', status: 'Complete', date: '2026-03-10' },
  { id: '4', label: 'Power utility connection approved', status: 'In Progress', date: null },
  { id: '5', label: 'Fiber backhaul lease finalized', status: 'In Progress', date: null },
  { id: '6', label: 'Community engagement completed', status: 'Pending', date: null },
];

const LOGISTICS_ITEMS: LogisticsItem[] = [
  { id: '1', item: 'CommScope APXVAARR13 Antenna (\u00d73)', status: 'Installed', progress: 100, color: 'success' },
  { id: '2', item: 'Nokia AirScale BTS Cabinet', status: 'Mounting', progress: 65, color: 'info' },
  { id: '3', item: '48V Lithium Battery Rack', status: 'Delivered', progress: 40, color: 'warning' },
  { id: '4', item: 'Solar Panel Array 3kW', status: 'Installed', progress: 100, color: 'success' },
  { id: '5', item: 'Fiber Backhaul Termination', status: 'In Progress', progress: 55, color: 'info' },
  { id: '6', item: 'Grounding & Surge Protection', status: 'Pending', progress: 0, color: 'error' },
];

const INTEGRATION_TASKS: IntegrationTask[] = [
  { id: '1', label: 'Equipment power-up sequence', status: 'Complete', progress: 100 },
  { id: '2', label: 'Backhaul link establishment', status: 'Complete', progress: 100 },
  { id: '3', label: 'RAN configuration & parameter load', status: 'In Progress', progress: 72 },
  { id: '4', label: 'Sector activation (S1/S2/S3)', status: 'In Progress', progress: 33 },
  { id: '5', label: 'Drive test route preparation', status: 'Pending', progress: 0 },
  { id: '6', label: 'First call / data session test', status: 'Pending', progress: 0 },
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: '1', name: 'Solis Inverter 5kW', status: 'In Transit', eta: '2026-04-18', icon: faBolt },
  { id: '2', name: 'CommScope Antennas (\u00d73)', status: 'On-Site', eta: null, icon: faSatelliteDish },
  { id: '3', name: 'Nokia AirScale BTS', status: 'Warehouse', eta: '2026-04-22', icon: faTowerBroadcast },
  { id: '4', name: 'Lithium Battery 48V', status: 'On-Site', eta: null, icon: faBatteryFull },
  { id: '5', name: 'Fiber Patch Panel', status: 'In Transit', eta: '2026-04-16', icon: faPlug },
  { id: '6', name: 'GPS Antenna', status: 'On-Site', eta: null, icon: faSatelliteDish },
  { id: '7', name: 'Surge Protector Kit', status: 'Ordered', eta: '2026-04-25', icon: faBolt },
  { id: '8', name: 'Solar Panel Array 3kW', status: 'Installed', eta: null, icon: faSolarPanel },
];

const INVENTORY_STATUS_COLOR: Record<string, SeverityPillColor> = {
  'On-Site': 'success',
  'In Transit': 'info',
  Warehouse: 'warning',
  Ordered: 'primary',
  Installed: 'success',
};

// Mock KPI data for Optimization stage
const KPI_TIMESTAMPS = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
const RSSI_DATA = [-72, -68, -65, -70, -67, -73, -69, -71, -66];
const LATENCY_DATA = [28, 22, 18, 32, 25, 35, 20, 24, 19];
const THROUGHPUT_DATA = [85, 102, 118, 92, 108, 78, 112, 95, 120];

// ─── Sub-Components ─────────────────────────────────────────────

function SiteKpiCards({
  activeStage,
  networkLive,
}: {
  activeStage: number;
  networkLive: boolean;
}) {
  const theme = useTheme();
  const stageLabel = STAGES[activeStage]?.label ?? 'Unknown';
  const completion = Math.round(((activeStage + (networkLive ? 1 : 0)) / STAGES.length) * 100);

  const cards = [
    { title: 'Site ID', value: 'KGL-0042', icon: faLocationDot, color: theme.palette.primary.main },
    {
      title: 'Current Stage',
      value: stageLabel,
      icon: STAGES[activeStage]?.icon ?? faCircleCheck,
      color: networkLive ? theme.palette.success.main : theme.palette.info.main,
    },
    { title: 'Completion', value: `${completion}%`, icon: faChartLine, color: theme.palette.warning.main },
    { title: 'Target Go-Live', value: '15 May 2026', icon: faCalendarDays, color: theme.palette.error.main },
  ];

  return (
    <Grid container spacing={3}>
      {cards.map((c) => (
        <Grid xs={12} sm={6} md={3} key={c.title}>
          <Card sx={{ borderRadius: '20px' }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: alpha(c.color, 0.12),
                    color: c.color,
                  }}
                >
                  <FontAwesomeIcon icon={c.icon} size="lg" />
                </Avatar>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {c.title}
                  </Typography>
                  <Typography variant="h6" fontWeight={600}>
                    {c.value}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

function SurveyPane({
  checklist,
  onToggle,
}: {
  checklist: ChecklistItem[];
  onToggle: (id: string) => void;
}) {
  const theme = useTheme();
  const grouped = useMemo(() => {
    const map: Record<string, ChecklistItem[]> = {};
    checklist.forEach((item) => {
      if (!map[item.category]) map[item.category] = [];
      map[item.category].push(item);
    });
    return map;
  }, [checklist]);

  const totalChecked = checklist.filter((i) => i.checked).length;
  const total = checklist.length;

  return (
    <Card sx={{ borderRadius: '20px' }}>
      <CardHeader
        title={
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="h6" fontWeight={500}>
              Site Survey Checklist
            </Typography>
            <Chip
              label={`${totalChecked}/${total}`}
              size="small"
              sx={{
                fontWeight: 600,
                fontSize: 12,
                bgcolor: alpha(theme.palette.primary.main, 0.12),
                color: theme.palette.primary.main,
                height: 24,
              }}
            />
          </Stack>
        }
        sx={{ px: 3, pt: 3, pb: 1 }}
      />
      <CardContent sx={{ px: 3, pb: 3 }}>
        <LinearProgress
          variant="determinate"
          value={(totalChecked / total) * 100}
          sx={{
            height: 6,
            borderRadius: 999,
            mb: 3,
            bgcolor: alpha(theme.palette.primary.main, 0.12),
            '& .MuiLinearProgress-bar': { borderRadius: 999, bgcolor: 'primary.main' },
          }}
        />
        <Stack spacing={3}>
          {Object.entries(grouped).map(([category, items]) => (
            <Box key={category}>
              <Typography variant="overline" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                {category}
              </Typography>
              <Stack spacing={0.5}>
                {items.map((item) => (
                  <Stack
                    key={item.id}
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{
                      py: 0.75,
                      px: 1,
                      borderRadius: '8px',
                      '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) },
                      cursor: 'pointer',
                    }}
                    onClick={() => onToggle(item.id)}
                  >
                    <Checkbox checked={item.checked} size="small" sx={{ p: 0 }} color="primary" />
                    <Typography
                      variant="body2"
                      sx={{
                        textDecoration: item.checked ? 'line-through' : 'none',
                        color: item.checked ? 'text.secondary' : 'text.primary',
                      }}
                    >
                      {item.label}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

function AcquisitionPane({ milestones }: { milestones: AcquisitionMilestone[] }) {
  const theme = useTheme();

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Complete':
        return { color: theme.palette.success.main, icon: faCircleCheck, pill: 'success' as SeverityPillColor };
      case 'In Progress':
        return { color: theme.palette.info.main, icon: faClock, pill: 'info' as SeverityPillColor };
      default:
        return { color: theme.palette.warning.main, icon: faTriangleExclamation, pill: 'warning' as SeverityPillColor };
    }
  };

  const completedCount = milestones.filter((m) => m.status === 'Complete').length;

  return (
    <Card sx={{ borderRadius: '20px' }}>
      <CardHeader
        title={
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="h6" fontWeight={500}>
              Site Acquisition Milestones
            </Typography>
            <Chip
              label={`${completedCount}/${milestones.length}`}
              size="small"
              sx={{
                fontWeight: 600,
                fontSize: 12,
                bgcolor: alpha(theme.palette.success.main, 0.12),
                color: theme.palette.success.main,
                height: 24,
              }}
            />
          </Stack>
        }
        sx={{ px: 3, pt: 3, pb: 1 }}
      />
      <CardContent sx={{ px: 3, pb: 3 }}>
        <Stack spacing={0}>
          {milestones.map((m, idx) => {
            const style = getStatusStyle(m.status);
            return (
              <Stack key={m.id}>
                <Stack direction="row" alignItems="center" spacing={2} sx={{ py: 1.5 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: alpha(style.color, 0.12),
                      color: style.color,
                    }}
                  >
                    <FontAwesomeIcon icon={style.icon} size="sm" />
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={500}>
                      {m.label}
                    </Typography>
                    {m.date && (
                      <Typography variant="caption" color="text.secondary">
                        Completed {m.date}
                      </Typography>
                    )}
                  </Box>
                  <SeverityPill color={style.pill}>{m.status}</SeverityPill>
                </Stack>
                {idx < milestones.length - 1 && <Divider />}
              </Stack>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}

function CivilWorksPane({ items }: { items: LogisticsItem[] }) {
  const theme = useTheme();

  return (
    <Card sx={{ borderRadius: '20px' }}>
      <CardHeader
        title={
          <Typography variant="h6" fontWeight={500}>
            Civil Works & Logistics Tracker
          </Typography>
        }
        sx={{ px: 3, pt: 3, pb: 1 }}
      />
      <CardContent sx={{ px: 3, pb: 3 }}>
        <Stack spacing={2.5}>
          {items.map((item) => (
            <Box key={item.id}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="body2" fontWeight={500}>
                  {item.item}
                </Typography>
                <SeverityPill color={item.color}>{item.status}</SeverityPill>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={item.progress}
                sx={{
                  height: 8,
                  borderRadius: 999,
                  bgcolor: alpha(theme.palette[item.color].main, 0.12),
                  '& .MuiLinearProgress-bar': { borderRadius: 999, bgcolor: `${item.color}.main` },
                }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                {item.progress}% complete
              </Typography>
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

function IntegrationPane({
  tasks,
  isSimulating,
  onSimulate,
}: {
  tasks: IntegrationTask[];
  isSimulating: boolean;
  onSimulate: () => void;
}) {
  const theme = useTheme();

  const statusColor = (status: string) => {
    if (status === 'Complete') return theme.palette.success.main;
    if (status === 'In Progress') return theme.palette.info.main;
    return theme.palette.text.disabled;
  };

  return (
    <Card sx={{ borderRadius: '20px' }}>
      <CardHeader
        title={
          <Typography variant="h6" fontWeight={500}>
            Integration Commissioning
          </Typography>
        }
        action={
          <Button
            variant="contained"
            startIcon={
              isSimulating ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <FontAwesomeIcon icon={faPlay} />
              )
            }
            onClick={onSimulate}
            disabled={isSimulating}
            sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
          >
            {isSimulating ? 'Simulating...' : 'Simulate Integration'}
          </Button>
        }
        sx={{ px: 3, pt: 3, pb: 1 }}
      />
      <CardContent sx={{ px: 3, pb: 3 }}>
        {isSimulating && (
          <Alert severity="info" sx={{ mb: 2, borderRadius: '8px' }}>
            Running integration sequence — activating sectors and establishing network connectivity...
          </Alert>
        )}
        <Stack spacing={2}>
          {tasks.map((task) => (
            <Stack key={task.id} direction="row" alignItems="center" spacing={2}>
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: alpha(statusColor(task.status), 0.12),
                  color: statusColor(task.status),
                  fontSize: 14,
                }}
              >
                {task.status === 'Complete' ? (
                  <FontAwesomeIcon icon={faCircleCheck} />
                ) : (
                  <Typography variant="caption" fontWeight={700}>
                    {task.id}
                  </Typography>
                )}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={500}>
                  {task.label}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={task.progress}
                  sx={{
                    height: 4,
                    borderRadius: 999,
                    mt: 0.5,
                    bgcolor: alpha(statusColor(task.status), 0.12),
                    '& .MuiLinearProgress-bar': { borderRadius: 999, bgcolor: statusColor(task.status) },
                  }}
                />
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ minWidth: 36, textAlign: 'right' }}>
                {task.progress}%
              </Typography>
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

function OptimizationPane({ networkLive }: { networkLive: boolean }) {
  const theme = useTheme();
  const chartColors = useChartColors(4);

  const rssiOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        type: 'area' as const,
        toolbar: { show: false },
        fontFamily: theme.typography.fontFamily as string,
      },
      colors: [chartColors[0]],
      fill: {
        type: 'gradient',
        gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.1, stops: [0, 90, 100] },
      },
      stroke: { curve: 'smooth' as const, width: 2 },
      xaxis: {
        categories: KPI_TIMESTAMPS,
        labels: { style: { fontSize: '12px', colors: theme.palette.text.secondary } },
      },
      yaxis: {
        labels: {
          formatter: (val: number) => `${val} dBm`,
          style: { fontSize: '12px', colors: theme.palette.text.secondary },
        },
        min: -90,
        max: -60,
      },
      grid: { borderColor: theme.palette.divider, strokeDashArray: 4 },
      tooltip: { theme: theme.palette.mode },
      dataLabels: { enabled: false },
    }),
    [theme, chartColors]
  );

  const latencyOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        type: 'line' as const,
        toolbar: { show: false },
        fontFamily: theme.typography.fontFamily as string,
      },
      colors: [chartColors[2]],
      stroke: { curve: 'smooth' as const, width: 2 },
      xaxis: {
        categories: KPI_TIMESTAMPS,
        labels: { style: { fontSize: '12px', colors: theme.palette.text.secondary } },
      },
      yaxis: {
        labels: {
          formatter: (val: number) => `${val} ms`,
          style: { fontSize: '12px', colors: theme.palette.text.secondary },
        },
        min: 0,
        max: 50,
      },
      grid: { borderColor: theme.palette.divider, strokeDashArray: 4 },
      tooltip: { theme: theme.palette.mode },
      dataLabels: { enabled: false },
      markers: { size: 3, strokeWidth: 0 },
    }),
    [theme, chartColors]
  );

  const throughputOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        type: 'bar' as const,
        toolbar: { show: false },
        fontFamily: theme.typography.fontFamily as string,
      },
      colors: [chartColors[3]],
      plotOptions: { bar: { borderRadius: 4, columnWidth: '50%' } },
      xaxis: {
        categories: KPI_TIMESTAMPS,
        labels: { style: { fontSize: '12px', colors: theme.palette.text.secondary } },
      },
      yaxis: {
        labels: {
          formatter: (val: number) => `${val} Mbps`,
          style: { fontSize: '12px', colors: theme.palette.text.secondary },
        },
        min: 0,
        max: 150,
      },
      grid: { borderColor: theme.palette.divider, strokeDashArray: 4 },
      tooltip: { theme: theme.palette.mode },
      dataLabels: { enabled: false },
    }),
    [theme, chartColors]
  );

  return (
    <Stack spacing={3}>
      {networkLive && (
        <Alert
          severity="success"
          icon={<FontAwesomeIcon icon={faTowerBroadcast} />}
          sx={{ borderRadius: '8px' }}
        >
          <Typography variant="body2" fontWeight={600}>
            Network is LIVE — Site KGL-0042 is actively serving traffic. KPIs below reflect real-time performance.
          </Typography>
        </Alert>
      )}

      {/* KPI stat cards */}
      <Grid container spacing={3}>
        {[
          { label: 'Avg RSSI', value: '-69.2 dBm', color: theme.palette.primary.main, icon: faSignal },
          { label: 'Avg Latency', value: '24.8 ms', color: theme.palette.warning.main, icon: faClock },
          { label: 'Peak Throughput', value: '120 Mbps', color: theme.palette.success.main, icon: faArrowTrendUp },
          { label: 'Availability', value: '99.4%', color: theme.palette.info.main, icon: faCircleCheck },
        ].map((stat) => (
          <Grid xs={6} md={3} key={stat.label}>
            <Card sx={{ borderRadius: '20px' }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: alpha(stat.color, 0.12), color: stat.color }}>
                    <FontAwesomeIcon icon={stat.icon} />
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {stat.label}
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {stat.value}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid xs={12} md={6}>
          <Card sx={{ borderRadius: '20px' }}>
            <CardHeader
              title={<Typography variant="h6" fontWeight={500}>RSSI Signal Strength</Typography>}
              subheader={
                <Typography variant="body2" color="text.secondary">
                  Target range: -65 to -75 dBm
                </Typography>
              }
              sx={{ px: 3, pt: 3, pb: 0 }}
            />
            <CardContent sx={{ px: 2, pb: 2 }}>
              <Chart
                height={260}
                options={rssiOptions}
                series={[{ name: 'RSSI', data: RSSI_DATA }]}
                type="area"
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid xs={12} md={6}>
          <Card sx={{ borderRadius: '20px' }}>
            <CardHeader
              title={<Typography variant="h6" fontWeight={500}>Latency</Typography>}
              subheader={
                <Typography variant="body2" color="text.secondary">
                  Round-trip time (target: &lt; 30 ms)
                </Typography>
              }
              sx={{ px: 3, pt: 3, pb: 0 }}
            />
            <CardContent sx={{ px: 2, pb: 2 }}>
              <Chart
                height={260}
                options={latencyOptions}
                series={[{ name: 'Latency', data: LATENCY_DATA }]}
                type="line"
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid xs={12}>
          <Card sx={{ borderRadius: '20px' }}>
            <CardHeader
              title={<Typography variant="h6" fontWeight={500}>Downlink Throughput</Typography>}
              subheader={
                <Typography variant="body2" color="text.secondary">
                  Per-sector aggregate (Band 3 + Band 7)
                </Typography>
              }
              sx={{ px: 3, pt: 3, pb: 0 }}
            />
            <CardContent sx={{ px: 2, pb: 2 }}>
              <Chart
                height={240}
                options={throughputOptions}
                series={[{ name: 'Throughput', data: THROUGHPUT_DATA }]}
                type="bar"
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}

function InventorySidebar({ items }: { items: InventoryItem[] }) {
  const theme = useTheme();

  return (
    <Card sx={{ borderRadius: '20px' }}>
      <CardHeader
        title={
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faBox} style={{ color: theme.palette.text.secondary }} />
            <Typography variant="h6" fontWeight={500}>
              Equipment Inventory
            </Typography>
          </Stack>
        }
        sx={{ px: 3, pt: 3, pb: 1 }}
      />
      <CardContent sx={{ px: 1, pb: 2 }}>
        <Stack spacing={0}>
          {items.map((item, idx) => (
            <Stack key={item.id}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{
                  py: 1.25,
                  px: 2,
                  borderRadius: '8px',
                  '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) },
                }}
              >
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    bgcolor: alpha(theme.palette.text.secondary, 0.08),
                    color: theme.palette.text.secondary,
                  }}
                >
                  <FontAwesomeIcon icon={item.icon} size="sm" />
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    fontWeight={500}
                    noWrap
                    sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    {item.name}
                  </Typography>
                  {item.eta && (
                    <Typography variant="caption" color="text.secondary">
                      ETA: {item.eta}
                    </Typography>
                  )}
                </Box>
                <SeverityPill color={INVENTORY_STATUS_COLOR[item.status] ?? 'primary'}>
                  {item.status}
                </SeverityPill>
              </Stack>
              {idx < items.length - 1 && <Divider sx={{ mx: 2 }} />}
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

function PowerSystemWidget() {
  const theme = useTheme();
  const load = 62;
  const battery = 78;
  const solarOutput = 3.2;
  const maxSolar = 5.0;

  const bars: { label: string; value: number; max: number; unit: string; color: string; icon: typeof faBolt }[] = [
    { label: 'Solar Output', value: solarOutput, max: maxSolar, unit: 'kW', color: 'warning', icon: faSolarPanel },
    { label: 'Load', value: load, max: 100, unit: '%', color: 'error', icon: faBolt },
    { label: 'Battery', value: battery, max: 100, unit: '%', color: 'success', icon: faBatteryFull },
  ];

  return (
    <Card sx={{ borderRadius: '20px' }}>
      <CardHeader
        title={
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faSolarPanel} style={{ color: theme.palette.warning.main }} />
            <Typography variant="h6" fontWeight={500}>
              Power System
            </Typography>
          </Stack>
        }
        subheader={
          <Typography variant="body2" color="text.secondary">
            Solis 5kW Solar Hybrid Inverter
          </Typography>
        }
        sx={{ px: 3, pt: 3, pb: 1 }}
      />
      <CardContent sx={{ px: 3, pb: 3 }}>
        <Stack spacing={3}>
          {bars.map((bar) => {
            const palette = theme.palette[bar.color as 'warning' | 'error' | 'success'];
            const displayValue = bar.unit === 'kW' ? `${bar.value} / ${bar.max} ${bar.unit}` : `${bar.value}${bar.unit}`;
            return (
              <Box key={bar.label}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <FontAwesomeIcon icon={bar.icon} style={{ color: palette.main, fontSize: 14 }} />
                    <Typography variant="body2" fontWeight={500}>
                      {bar.label}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" fontWeight={600} color={`${bar.color}.main`}>
                    {displayValue}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={(bar.value / bar.max) * 100}
                  sx={{
                    height: 10,
                    borderRadius: 999,
                    bgcolor: alpha(palette.main, 0.12),
                    '& .MuiLinearProgress-bar': { borderRadius: 999, bgcolor: `${bar.color}.main` },
                  }}
                />
              </Box>
            );
          })}

          <Divider />

          <Stack spacing={1.5}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                System Status
              </Typography>
              <SeverityPill color="success">Normal</SeverityPill>
            </Stack>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                Mode
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                Solar Priority
              </Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                Grid Backup
              </Typography>
              <SeverityPill color="info">Standby</SeverityPill>
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

// ─── Main Component ─────────────────────────────────────────────
export function TelecomSiteDeploymentMockup() {
  const theme = useTheme();
  const [activeStage, setActiveStage] = useState(2); // Start at Civil Works
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [isSimulating, setIsSimulating] = useState(false);
  const [networkLive, setNetworkLive] = useState(false);

  const handleChecklistToggle = useCallback((id: string) => {
    setChecklist((prev) => prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)));
  }, []);

  const handleSimulateIntegration = useCallback(() => {
    setIsSimulating(true);
    // Step 1: Animate through Integration after a short delay
    setTimeout(() => setActiveStage(3), 800);
    // Step 2: Arrive at Optimization and mark network as live
    setTimeout(() => {
      setActiveStage(4);
      setIsSimulating(false);
      setNetworkLive(true);
      toast.success('Network Live \u2014 Site KGL-0042 is now active and serving traffic', {
        duration: 5000,
        style: { borderRadius: '12px', background: '#111927', color: '#fff' },
      });
    }, 2400);
  }, []);

  const handleStageClick = useCallback(
    (index: number) => {
      if (!isSimulating) {
        setActiveStage(index);
        if (index < 4) setNetworkLive(false);
      }
    },
    [isSimulating]
  );

  const handlePrev = useCallback(() => {
    if (activeStage > 0 && !isSimulating) {
      setActiveStage((s) => s - 1);
      setNetworkLive(false);
    }
  }, [activeStage, isSimulating]);

  const handleNext = useCallback(() => {
    if (activeStage < 4 && !isSimulating) {
      setActiveStage((s) => s + 1);
    }
  }, [activeStage, isSimulating]);

  const renderWorkpane = useMemo(() => {
    switch (activeStage) {
      case 0:
        return <SurveyPane checklist={checklist} onToggle={handleChecklistToggle} />;
      case 1:
        return <AcquisitionPane milestones={ACQUISITION_MILESTONES} />;
      case 2:
        return <CivilWorksPane items={LOGISTICS_ITEMS} />;
      case 3:
        return (
          <IntegrationPane tasks={INTEGRATION_TASKS} isSimulating={isSimulating} onSimulate={handleSimulateIntegration} />
        );
      case 4:
        return <OptimizationPane networkLive={networkLive} />;
      default:
        return null;
    }
  }, [activeStage, checklist, handleChecklistToggle, isSimulating, handleSimulateIntegration, networkLive]);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack spacing={3}>
        {/* ── Page Header ── */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Avatar
              sx={{
                width: 44,
                height: 44,
                bgcolor: alpha(theme.palette.primary.main, 0.12),
                color: theme.palette.primary.main,
              }}
            >
              <FontAwesomeIcon icon={faTowerBroadcast} size="lg" />
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                Telecom Site Deployment & Ops Center
              </Typography>
              <Typography variant="body2" color="text.secondary">
                KGL-0042 &mdash; Kigali, Gasabo District &mdash; 4G LTE Greenfield &mdash; 30m Monopole
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<FontAwesomeIcon icon={faArrowLeft} />}
              onClick={handlePrev}
              disabled={activeStage === 0 || isSimulating}
              sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
            >
              Previous
            </Button>
            <Button
              variant="contained"
              endIcon={<FontAwesomeIcon icon={faArrowRight} />}
              onClick={handleNext}
              disabled={activeStage === 4 || isSimulating}
              sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
            >
              Next Stage
            </Button>
          </Stack>
        </Stack>

        {/* ── KPI Cards ── */}
        <SiteKpiCards activeStage={activeStage} networkLive={networkLive} />

        {/* ── Lifecycle Stepper ── */}
        <Card sx={{ borderRadius: '20px' }}>
          <CardContent sx={{ px: 3, py: 2.5 }}>
            <Stepper
              activeStep={activeStage}
              alternativeLabel
              sx={{
                '& .MuiStepLabel-label': { fontSize: 14, fontWeight: 500, mt: 1 },
                '& .MuiStepLabel-label.Mui-active': { fontWeight: 600, color: 'primary.main' },
                '& .MuiStepLabel-label.Mui-completed': { fontWeight: 600, color: 'success.main' },
                '& .MuiStepIcon-root.Mui-active': { color: 'primary.main' },
                '& .MuiStepIcon-root.Mui-completed': { color: 'success.main' },
                '& .MuiStepConnector-line': { borderTopWidth: 3 },
              }}
            >
              {STAGES.map((stage, index) => (
                <Step
                  key={stage.label}
                  completed={index < activeStage}
                  sx={{ cursor: isSimulating ? 'default' : 'pointer' }}
                  onClick={() => handleStageClick(index)}
                >
                  <StepLabel
                    optional={
                      <Typography variant="caption" color="text.secondary">
                        {stage.description}
                      </Typography>
                    }
                  >
                    {stage.label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>

        {/* ── Main Content + Sidebar ── */}
        <Grid container spacing={3}>
          <Grid xs={12} lg={8}>
            {renderWorkpane}
          </Grid>
          <Grid xs={12} lg={4}>
            <Stack spacing={3}>
              <InventorySidebar items={INITIAL_INVENTORY} />
              <PowerSystemWidget />
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
}
