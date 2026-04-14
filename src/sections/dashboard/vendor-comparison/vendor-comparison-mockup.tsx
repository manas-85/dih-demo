'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Stack,
  Typography,
  Slider,
  Avatar,
  Chip,
  LinearProgress,
  Tooltip,
  IconButton,
  Divider,
  Grid,
  useTheme,
  alpha,
  Button,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTrophy,
  faScaleBalanced,
  faClock,
  faStar,
  faShieldCheck,
  faSliders,
  faArrowsRotate,
  faChevronRight,
  faCircleCheck,
  faEnvelopeOpenText,
  faInboxIn,
  faMagnifyingGlassChart,
  faFlagCheckered,
  faDollarSign,
  faBuilding,
} from '@fortawesome/pro-solid-svg-icons';
import type { GridColDef } from '@mui/x-data-grid-premium';
import { SeverityPill } from 'src/components/severity-pill';
import type { SeverityPillColor } from 'src/components/severity-pill';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';

// ---------------------------------------------------------------------------
// Types & Interfaces
// ---------------------------------------------------------------------------

interface TechnicalSpec {
  name: string;
  met: boolean;
}

interface Supplier {
  id: string;
  name: string;
  logo: string; // initials for avatar
  avatarColor: string;
  bidAmount: number;
  deliveryDays: number;
  qualityRating: number; // 0–100
  complianceScore: number; // 0–100
  technicalSpecs: TechnicalSpec[];
  status: SourcingStage;
  location: string;
  contactEmail: string;
}

interface CriterionWeight {
  key: 'price' | 'leadTime' | 'quality' | 'compliance';
  label: string;
  icon: any;
  weight: number; // 0–100, all weights must sum to 100
  color: string;
}

type SourcingStage = 'RFP Sent' | 'Bids Received' | 'In Evaluation' | 'Finalized';

interface SourcingProject {
  id: string;
  name: string;
  description: string;
  stage: SourcingStage;
  suppliers: Supplier[];
  createdAt: string;
  deadline: string;
}

// ---------------------------------------------------------------------------
// Scoring Utility
// ---------------------------------------------------------------------------

function calculateWeightedScore(
  supplier: Supplier,
  weights: CriterionWeight[],
  allSuppliers: Supplier[]
): number {
  const priceW = weights.find((w) => w.key === 'price')!.weight / 100;
  const leadW = weights.find((w) => w.key === 'leadTime')!.weight / 100;
  const qualityW = weights.find((w) => w.key === 'quality')!.weight / 100;
  const complianceW = weights.find((w) => w.key === 'compliance')!.weight / 100;

  // Normalize price: lower is better → invert against max bid
  const maxBid = Math.max(...allSuppliers.map((s) => s.bidAmount));
  const minBid = Math.min(...allSuppliers.map((s) => s.bidAmount));
  const priceRange = maxBid - minBid || 1;
  const priceScore = ((maxBid - supplier.bidAmount) / priceRange) * 100;

  // Normalize lead time: fewer days is better → invert against max
  const maxDays = Math.max(...allSuppliers.map((s) => s.deliveryDays));
  const minDays = Math.min(...allSuppliers.map((s) => s.deliveryDays));
  const daysRange = maxDays - minDays || 1;
  const leadTimeScore = ((maxDays - supplier.deliveryDays) / daysRange) * 100;

  const total =
    priceScore * priceW +
    leadTimeScore * leadW +
    supplier.qualityRating * qualityW +
    supplier.complianceScore * complianceW;

  return Math.round(total * 100) / 100;
}

// ---------------------------------------------------------------------------
// Mock Data
// ---------------------------------------------------------------------------

const MOCK_SUPPLIERS: Supplier[] = [
  {
    id: '1',
    name: 'Apex Industrial Solutions',
    logo: 'AI',
    avatarColor: '#2970FF',
    bidAmount: 142500,
    deliveryDays: 28,
    qualityRating: 92,
    complianceScore: 96,
    technicalSpecs: [
      { name: 'ISO 9001 Certified', met: true },
      { name: 'On-site Support', met: true },
      { name: 'Custom Fabrication', met: true },
      { name: '24/7 Helpdesk', met: false },
    ],
    status: 'Bids Received',
    location: 'Dallas, TX',
    contactEmail: 'sales@apexindustrial.com',
  },
  {
    id: '2',
    name: 'Sterling Materials Co.',
    logo: 'SM',
    avatarColor: '#10B981',
    bidAmount: 128750,
    deliveryDays: 35,
    qualityRating: 87,
    complianceScore: 91,
    technicalSpecs: [
      { name: 'ISO 9001 Certified', met: true },
      { name: 'On-site Support', met: false },
      { name: 'Custom Fabrication', met: true },
      { name: '24/7 Helpdesk', met: true },
    ],
    status: 'Bids Received',
    location: 'Houston, TX',
    contactEmail: 'bids@sterlingmat.com',
  },
  {
    id: '3',
    name: 'NovaTech Engineering',
    logo: 'NT',
    avatarColor: '#F79009',
    bidAmount: 156200,
    deliveryDays: 21,
    qualityRating: 95,
    complianceScore: 98,
    technicalSpecs: [
      { name: 'ISO 9001 Certified', met: true },
      { name: 'On-site Support', met: true },
      { name: 'Custom Fabrication', met: true },
      { name: '24/7 Helpdesk', met: true },
    ],
    status: 'In Evaluation',
    location: 'Chicago, IL',
    contactEmail: 'procurement@novatech.io',
  },
  {
    id: '4',
    name: 'Pacific Supply Group',
    logo: 'PS',
    avatarColor: '#06AED4',
    bidAmount: 134900,
    deliveryDays: 42,
    qualityRating: 78,
    complianceScore: 84,
    technicalSpecs: [
      { name: 'ISO 9001 Certified', met: true },
      { name: 'On-site Support', met: false },
      { name: 'Custom Fabrication', met: false },
      { name: '24/7 Helpdesk', met: true },
    ],
    status: 'RFP Sent',
    location: 'Portland, OR',
    contactEmail: 'rfp@pacificsupply.com',
  },
  {
    id: '5',
    name: 'Meridian Fabricators',
    logo: 'MF',
    avatarColor: '#820064',
    bidAmount: 149800,
    deliveryDays: 30,
    qualityRating: 90,
    complianceScore: 93,
    technicalSpecs: [
      { name: 'ISO 9001 Certified', met: true },
      { name: 'On-site Support', met: true },
      { name: 'Custom Fabrication', met: false },
      { name: '24/7 Helpdesk', met: false },
    ],
    status: 'Bids Received',
    location: 'Atlanta, GA',
    contactEmail: 'quotes@meridionfab.com',
  },
];

const MOCK_PROJECT: SourcingProject = {
  id: 'SP-2026-041',
  name: 'Industrial Valve Assembly — Q3 Procurement',
  description: 'Source high-pressure valve assemblies for the Permian Basin expansion project.',
  stage: 'In Evaluation',
  suppliers: MOCK_SUPPLIERS,
  createdAt: '2026-03-15',
  deadline: '2026-05-01',
};

const SOURCING_STAGES: { stage: SourcingStage; icon: any; color: SeverityPillColor }[] = [
  { stage: 'RFP Sent', icon: faEnvelopeOpenText, color: 'info' },
  { stage: 'Bids Received', icon: faInboxIn, color: 'warning' },
  { stage: 'In Evaluation', icon: faMagnifyingGlassChart, color: 'primary' },
  { stage: 'Finalized', icon: faFlagCheckered, color: 'success' },
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** KPI stat cards row */
function KpiCards({
  totalVendors,
  avgScore,
  lowestBid,
  shortestLead,
}: {
  totalVendors: number;
  avgScore: number;
  lowestBid: string;
  shortestLead: string;
}) {
  const cards = [
    { title: 'Total Vendors', amount: String(totalVendors), icon: faBuilding, color: 'primary.main' },
    { title: 'Avg. Score', amount: `${avgScore}%`, icon: faScaleBalanced, color: 'info.main' },
    { title: 'Lowest Bid', amount: lowestBid, icon: faDollarSign, color: 'success.main' },
    { title: 'Shortest Lead', amount: shortestLead, icon: faClock, color: 'warning.main' },
  ];

  return (
    <Grid container spacing={3}>
      {cards.map((c) => (
        <Grid item xs={12} sm={6} md={3} key={c.title}>
          <CustomWidgetCard
            cardHeight="100px"
            showAvatarLeft
            avatarColor={c.color}
            avatarIcon={c.icon}
            iconColor="#FFFFFF"
            showTitleAndValue
            title={c.title}
            amount={c.amount}
          />
        </Grid>
      ))}
    </Grid>
  );
}

/** Status tracker stepper */
function StatusTracker({ currentStage }: { currentStage: SourcingStage }) {
  const theme = useTheme();
  const currentIdx = SOURCING_STAGES.findIndex((s) => s.stage === currentStage);

  return (
    <Card sx={{ borderRadius: '20px' }}>
      <CardHeader
        title={
          <Typography variant="h6" fontWeight={500}>
            Sourcing Progress
          </Typography>
        }
        sx={{ px: 3, pt: 3, pb: 1 }}
      />
      <CardContent sx={{ px: 3, pb: 3 }}>
        <Stack direction="row" alignItems="center" spacing={0}>
          {SOURCING_STAGES.map((s, idx) => {
            const isCompleted = idx < currentIdx;
            const isCurrent = idx === currentIdx;
            const isPending = idx > currentIdx;

            return (
              <React.Fragment key={s.stage}>
                <Stack alignItems="center" spacing={1} sx={{ flex: 1 }}>
                  <Avatar
                    sx={{
                      width: 44,
                      height: 44,
                      bgcolor: isCompleted
                        ? 'success.main'
                        : isCurrent
                          ? `${s.color}.main`
                          : alpha(theme.palette.neutral[400], 0.2),
                      color: isCompleted || isCurrent ? '#fff' : 'neutral.500',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <FontAwesomeIcon
                      icon={isCompleted ? faCircleCheck : s.icon}
                      style={{ fontSize: 18 }}
                    />
                  </Avatar>
                  <Typography
                    variant="caption"
                    fontWeight={isCurrent ? 600 : 400}
                    color={isPending ? 'text.secondary' : 'text.primary'}
                    textAlign="center"
                    sx={{ lineHeight: 1.4 }}
                  >
                    {s.stage}
                  </Typography>
                </Stack>
                {idx < SOURCING_STAGES.length - 1 && (
                  <Box
                    sx={{
                      flex: 1,
                      height: 2,
                      bgcolor: idx < currentIdx ? 'success.main' : 'neutral.200',
                      mb: 3,
                      mx: -1,
                      transition: 'background-color 0.3s ease',
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}

/** Weight adjustment sliders panel */
function WeightSliders({
  weights,
  onWeightChange,
  onReset,
}: {
  weights: CriterionWeight[];
  onWeightChange: (key: string, value: number) => void;
  onReset: () => void;
}) {
  const theme = useTheme();

  return (
    <Card sx={{ borderRadius: '20px', height: '100%' }}>
      <CardHeader
        title={
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faSliders} style={{ fontSize: 16, color: theme.palette.primary.main }} />
            <Typography variant="h6" fontWeight={500}>
              Criteria Weightage
            </Typography>
          </Stack>
        }
        action={
          <Tooltip
            title="Reset to defaults"
            componentsProps={{
              tooltip: {
                sx: {
                  bgcolor: '#fff',
                  color: '#111927',
                  p: 1.5,
                  fontSize: 12,
                  boxShadow: '0px 3px 14px 0px rgba(0,0,0,0.08)',
                  border: '1px solid #D2D6DB',
                },
              },
            }}
          >
            <IconButton size="small" onClick={onReset}>
              <FontAwesomeIcon icon={faArrowsRotate} style={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
        }
        sx={{ px: 3, pt: 3, pb: 1 }}
      />
      <CardContent sx={{ px: 3, pb: 3 }}>
        <Stack spacing={3}>
          {weights.map((w) => (
            <Box key={w.key}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <FontAwesomeIcon icon={w.icon} style={{ fontSize: 14, color: w.color }} />
                  <Typography variant="body2" fontWeight={500}>
                    {w.label}
                  </Typography>
                </Stack>
                <Chip
                  label={`${w.weight}%`}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: 12,
                    bgcolor: alpha(w.color, 0.12),
                    color: w.color,
                    height: 24,
                    minWidth: 48,
                  }}
                />
              </Stack>
              <Slider
                value={w.weight}
                onChange={(_, val) => onWeightChange(w.key, val as number)}
                min={0}
                max={100}
                step={5}
                sx={{
                  color: w.color,
                  height: 6,
                  '& .MuiSlider-thumb': {
                    width: 16,
                    height: 16,
                    '&:hover, &.Mui-focusVisible': {
                      boxShadow: `0 0 0 8px ${alpha(w.color, 0.16)}`,
                    },
                  },
                  '& .MuiSlider-rail': {
                    opacity: 0.2,
                  },
                }}
              />
            </Box>
          ))}
          <Divider />
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="body2" fontWeight={600}>
              Total Weight
            </Typography>
            <Typography
              variant="body2"
              fontWeight={700}
              color={
                weights.reduce((s, w) => s + w.weight, 0) === 100
                  ? 'success.main'
                  : 'error.main'
              }
            >
              {weights.reduce((s, w) => s + w.weight, 0)}%
              {weights.reduce((s, w) => s + w.weight, 0) !== 100 && (
                <Typography component="span" variant="caption" color="error.main" sx={{ ml: 0.5 }}>
                  (must equal 100%)
                </Typography>
              )}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

/** Top-pick highlight card */
function TopPickCard({ supplier, score }: { supplier: Supplier; score: number }) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        borderRadius: '20px',
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.04)} 0%, ${alpha(theme.palette.success.main, 0.06)} 100%)`,
        border: `2px solid ${theme.palette.primary.main}`,
        position: 'relative',
        overflow: 'visible',
      }}
    >
      {/* Top Pick badge */}
      <Box
        sx={{
          position: 'absolute',
          top: -14,
          left: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          bgcolor: 'primary.main',
          color: '#fff',
          px: 2,
          py: 0.5,
          borderRadius: '12px',
          boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
        }}
      >
        <FontAwesomeIcon icon={faTrophy} style={{ fontSize: 14 }} />
        <Typography variant="caption" fontWeight={600} sx={{ letterSpacing: 0.5 }}>
          TOP PICK
        </Typography>
      </Box>

      <CardContent sx={{ px: 3, pt: 4, pb: 3 }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar
            sx={{
              bgcolor: supplier.avatarColor,
              width: 56,
              height: 56,
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            {supplier.logo}
          </Avatar>
          <Stack spacing={0.25} sx={{ flex: 1 }}>
            <Typography variant="h6" fontWeight={600}>
              {supplier.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {supplier.location}
            </Typography>
          </Stack>
          <Stack alignItems="center" spacing={0.5}>
            <Typography variant="h4" fontWeight={700} color="primary.main">
              {score}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              / 100
            </Typography>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Grid container spacing={2}>
          <Grid item xs={3}>
            <Stack alignItems="center" spacing={0.5}>
              <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                Bid Amount
              </Typography>
              <Typography variant="subtitle2" fontWeight={600}>
                ${supplier.bidAmount.toLocaleString()}
              </Typography>
            </Stack>
          </Grid>
          <Grid item xs={3}>
            <Stack alignItems="center" spacing={0.5}>
              <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                Lead Time
              </Typography>
              <Typography variant="subtitle2" fontWeight={600}>
                {supplier.deliveryDays} days
              </Typography>
            </Stack>
          </Grid>
          <Grid item xs={3}>
            <Stack alignItems="center" spacing={0.5}>
              <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                Quality
              </Typography>
              <Typography variant="subtitle2" fontWeight={600}>
                {supplier.qualityRating}%
              </Typography>
            </Stack>
          </Grid>
          <Grid item xs={3}>
            <Stack alignItems="center" spacing={0.5}>
              <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                Compliance
              </Typography>
              <Typography variant="subtitle2" fontWeight={600}>
                {supplier.complianceScore}%
              </Typography>
            </Stack>
          </Grid>
        </Grid>

        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          {supplier.technicalSpecs.map((spec) => (
            <Chip
              key={spec.name}
              label={spec.name}
              size="small"
              icon={
                <FontAwesomeIcon
                  icon={spec.met ? faCircleCheck : faChevronRight}
                  style={{ fontSize: 12, color: spec.met ? '#10B981' : '#9DA4AE' }}
                />
              }
              sx={{
                fontSize: 12,
                bgcolor: spec.met ? alpha('#10B981', 0.08) : alpha('#9DA4AE', 0.08),
                color: spec.met ? 'success.dark' : 'text.secondary',
                borderRadius: '8px',
                '& .MuiChip-icon': { ml: 0.5 },
              }}
            />
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

const DEFAULT_WEIGHTS: CriterionWeight[] = [
  { key: 'price', label: 'Price', icon: faDollarSign, weight: 40, color: '#2970FF' },
  { key: 'leadTime', label: 'Lead Time', icon: faClock, weight: 20, color: '#F79009' },
  { key: 'quality', label: 'Quality Rating', icon: faStar, weight: 20, color: '#10B981' },
  { key: 'compliance', label: 'Compliance', icon: faShieldCheck, weight: 20, color: '#06AED4' },
];

export function VendorComparisonMockup() {
  const theme = useTheme();
  const [weights, setWeights] = useState<CriterionWeight[]>(DEFAULT_WEIGHTS);

  const handleWeightChange = useCallback(
    (key: string, value: number) => {
      setWeights((prev) => prev.map((w) => (w.key === key ? { ...w, weight: value } : w)));
    },
    []
  );

  const handleReset = useCallback(() => {
    setWeights(DEFAULT_WEIGHTS);
  }, []);

  // Compute scores for all suppliers
  const scoredSuppliers = useMemo(() => {
    return MOCK_PROJECT.suppliers
      .map((s) => ({
        ...s,
        weightedScore: calculateWeightedScore(s, weights, MOCK_PROJECT.suppliers),
      }))
      .sort((a, b) => b.weightedScore - a.weightedScore);
  }, [weights]);

  const topPick = scoredSuppliers[0];
  const avgScore = Math.round(
    scoredSuppliers.reduce((acc, s) => acc + s.weightedScore, 0) / scoredSuppliers.length
  );
  const lowestBid = Math.min(...scoredSuppliers.map((s) => s.bidAmount));
  const shortestLead = Math.min(...scoredSuppliers.map((s) => s.deliveryDays));

  // DataGrid columns
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: 'rank',
        headerName: '#',
        width: 56,
        sortable: false,
        renderCell: (params) => {
          const rank = scoredSuppliers.findIndex((s) => s.id === params.row.id) + 1;
          return (
            <Stack alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
              {rank === 1 ? (
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    bgcolor: alpha(theme.palette.warning.main, 0.12),
                    color: 'warning.dark',
                    fontSize: 14,
                  }}
                >
                  <FontAwesomeIcon icon={faTrophy} />
                </Avatar>
              ) : (
                <Typography variant="body2" fontWeight={600} color="text.secondary">
                  {rank}
                </Typography>
              )}
            </Stack>
          );
        },
      },
      {
        field: 'name',
        headerName: 'VENDOR',
        flex: 1,
        minWidth: 220,
        renderCell: (params) => {
          const supplier = params.row as Supplier & { weightedScore: number };
          const isTop = supplier.id === topPick.id;
          return (
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{ height: '100%' }}
            >
              <Avatar
                sx={{
                  bgcolor: supplier.avatarColor,
                  width: 36,
                  height: 36,
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {supplier.logo}
              </Avatar>
              <Stack spacing={0}>
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <Typography variant="body2" fontWeight={600}>
                    {supplier.name}
                  </Typography>
                  {isTop && (
                    <Chip
                      label="Top Pick"
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: 11,
                        fontWeight: 600,
                        bgcolor: alpha(theme.palette.primary.main, 0.12),
                        color: 'primary.main',
                        borderRadius: '8px',
                      }}
                    />
                  )}
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {supplier.location}
                </Typography>
              </Stack>
            </Stack>
          );
        },
      },
      {
        field: 'bidAmount',
        headerName: 'BID AMOUNT',
        width: 140,
        renderCell: (params) => (
          <Stack justifyContent="center" sx={{ height: '100%' }}>
            <Typography variant="body2" fontWeight={500}>
              ${(params.value as number).toLocaleString()}
            </Typography>
          </Stack>
        ),
      },
      {
        field: 'deliveryDays',
        headerName: 'LEAD TIME',
        width: 120,
        renderCell: (params) => (
          <Stack justifyContent="center" sx={{ height: '100%' }}>
            <Typography variant="body2" fontWeight={500}>
              {params.value} days
            </Typography>
          </Stack>
        ),
      },
      {
        field: 'qualityRating',
        headerName: 'QUALITY',
        width: 160,
        renderCell: (params) => {
          const value = params.value as number;
          const color = value >= 90 ? 'success' : value >= 80 ? 'warning' : 'error';
          return (
            <Stack spacing={0.5} justifyContent="center" sx={{ height: '100%', width: '100%', pr: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption" fontWeight={600}>
                  {value}%
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={value}
                sx={{
                  height: 6,
                  borderRadius: 999,
                  bgcolor: alpha(theme.palette[color].main, 0.12),
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 999,
                    bgcolor: `${color}.main`,
                  },
                }}
              />
            </Stack>
          );
        },
      },
      {
        field: 'complianceScore',
        headerName: 'COMPLIANCE',
        width: 160,
        renderCell: (params) => {
          const value = params.value as number;
          const color = value >= 90 ? 'success' : value >= 80 ? 'warning' : 'error';
          return (
            <Stack spacing={0.5} justifyContent="center" sx={{ height: '100%', width: '100%', pr: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption" fontWeight={600}>
                  {value}%
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={value}
                sx={{
                  height: 6,
                  borderRadius: 999,
                  bgcolor: alpha(theme.palette[color].main, 0.12),
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 999,
                    bgcolor: `${color}.main`,
                  },
                }}
              />
            </Stack>
          );
        },
      },
      {
        field: 'technicalSpecs',
        headerName: 'TECH SPECS',
        width: 130,
        sortable: false,
        renderCell: (params) => {
          const specs = params.value as TechnicalSpec[];
          const metCount = specs.filter((s) => s.met).length;
          return (
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ height: '100%' }}>
              <SeverityPill color={metCount === specs.length ? 'success' : metCount >= specs.length / 2 ? 'warning' : 'error'}>
                {metCount}/{specs.length} passed
              </SeverityPill>
            </Stack>
          );
        },
      },
      {
        field: 'status',
        headerName: 'STATUS',
        width: 140,
        renderCell: (params) => {
          const stage = params.value as SourcingStage;
          const stageInfo = SOURCING_STAGES.find((s) => s.stage === stage);
          return (
            <Stack justifyContent="center" sx={{ height: '100%' }}>
              <SeverityPill color={stageInfo?.color || 'primary'}>
                {stage}
              </SeverityPill>
            </Stack>
          );
        },
      },
      {
        field: 'weightedScore',
        headerName: 'SCORE',
        width: 100,
        renderCell: (params) => {
          const score = params.value as number;
          const isTop = params.row.id === topPick.id;
          return (
            <Stack alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
              <Chip
                label={score.toFixed(1)}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: 13,
                  bgcolor: isTop
                    ? alpha(theme.palette.primary.main, 0.12)
                    : alpha(theme.palette.neutral[500], 0.12),
                  color: isTop ? 'primary.main' : 'text.primary',
                  borderRadius: '8px',
                  minWidth: 56,
                }}
              />
            </Stack>
          );
        },
      },
    ],
    [scoredSuppliers, topPick, theme]
  );

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack spacing={3}>
        {/* Page Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Stack spacing={0.5}>
            <Typography variant="h5" fontWeight={700}>
              {MOCK_PROJECT.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {MOCK_PROJECT.description}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
              <Chip
                label={`Project ${MOCK_PROJECT.id}`}
                size="small"
                variant="outlined"
                sx={{ borderRadius: '8px', fontSize: 12, fontWeight: 500 }}
              />
              <Typography variant="caption" color="text.secondary">
                Deadline: {new Date(MOCK_PROJECT.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </Typography>
            </Stack>
          </Stack>
          <Button
            variant="contained"
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              fontWeight: 600,
              px: 2.5,
              py: 1,
            }}
          >
            Finalize Selection
          </Button>
        </Stack>

        {/* KPI Cards */}
        <KpiCards
          totalVendors={scoredSuppliers.length}
          avgScore={avgScore}
          lowestBid={`$${lowestBid.toLocaleString()}`}
          shortestLead={`${shortestLead} days`}
        />

        {/* Status Tracker */}
        <StatusTracker currentStage={MOCK_PROJECT.stage} />

        {/* Top Pick + Weight Sliders */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={7}>
            <TopPickCard supplier={topPick} score={topPick.weightedScore} />
          </Grid>
          <Grid item xs={12} md={5}>
            <WeightSliders
              weights={weights}
              onWeightChange={handleWeightChange}
              onReset={handleReset}
            />
          </Grid>
        </Grid>

        {/* Comparison Matrix (DataGrid) */}
        <Card sx={{ borderRadius: '20px' }}>
          <CardHeader
            title={
              <Typography variant="h6" fontWeight={500}>
                Vendor Comparison Matrix
              </Typography>
            }
            subheader={
              <Typography variant="body2" color="text.secondary">
                Rankings update in real-time as you adjust the criteria weightage above
              </Typography>
            }
            sx={{ px: 3, pt: 3, pb: 1 }}
          />
          <CardContent sx={{ px: 0, pb: 0 }}>
            <StyledDataGrid
              rows={scoredSuppliers}
              columns={columns}
              disableRowSelectionOnClick
              hideFooter
              autoHeight
              getRowId={(row: any) => row.id}
              sx={{
                ...dataGridStylesListView,
                border: 'none',
                '& .MuiDataGrid-row': {
                  ...((dataGridStylesListView as any)?.['& .MuiDataGrid-row'] || {}),
                  cursor: 'pointer',
                },
                '& .MuiDataGrid-row:hover': {
                  bgcolor: 'rgb(252,232,240)',
                },
                '& .MuiDataGrid-columnHeaders': {
                  textTransform: 'uppercase',
                  fontSize: 12,
                },
                '& .MuiDataGrid-cell': {
                  py: 1,
                },
              }}
              slots={{
                noRowsOverlay: CustomNoRowsOverlay,
              }}
            />
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
