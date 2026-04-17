'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Collapse,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Link,
  Stack,
  Step,
  StepConnector,
  stepConnectorClasses,
  StepLabel,
  Stepper,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  Button,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import { alpha, styled, useTheme } from '@mui/material/styles';
import { DataGridPremium, type GridColDef } from '@mui/x-data-grid-premium';
import {
  GridToolbarColumnsButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarContainer,
  GridToolbarQuickFilter,
} from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faChevronDown,
  faChevronUp,
  faCircleCheck,
  faCircleExclamation,
  faCircleNodes,
  faClipboardCheck,
  faClockRotateLeft,
  faCubes,
  faDownload,
  faEye,
  faFileInvoice,
  faFileLines,
  faGears,
  faArrowsRotate,
  faBoxOpen,
  faTruck,
  faTruckFast,
  faWarehouse,
  faCodeMerge,
  faTicket,
} from '@fortawesome/pro-solid-svg-icons';
import { SeverityPill } from 'src/components/severity-pill';
import type { SeverityPillColor } from 'src/components/severity-pill';
import { CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ProcurementRequest {
  id: string;
  jiraKey: string;
  title: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  jiraStatus: string;
  integrationState: 'Synced' | 'Failed' | 'Retrying' | 'Pending';
  estimatedArrival: string;
  totalCost: number;
  vendor: string;
  requester: string;
  createdAt: string;
  externalOrderId: string;
  webhookLastReceived: string;
  activeStep: number;
  shippingStatus: number; // 0-100
  shippingStage: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const LIFECYCLE_STAGES = [
  { label: 'Jira Intake', icon: faClipboardCheck, owner: 'jira' },
  { label: 'Internal Approval', icon: faCircleCheck, owner: 'jira' },
  { label: 'API Handshake', icon: faCircleNodes, owner: 'integration' },
  { label: 'Vendor Processing', icon: faGears, owner: 'supplier' },
  { label: 'Fulfillment', icon: faTruckFast, owner: 'supplier' },
] as const;

const SHIPPING_STAGES = [
  { label: 'Order Placed', icon: faClipboardCheck, threshold: 0 },
  { label: 'In Warehouse', icon: faWarehouse, threshold: 25 },
  { label: 'Shipped', icon: faTruck, threshold: 50 },
  { label: 'Out for Delivery', icon: faTruckFast, threshold: 75 },
  { label: 'Delivered', icon: faBoxOpen, threshold: 100 },
];

const MOCK_JSON_PAYLOAD = {
  supplier: 'SAP Ariba',
  endpoint: '/api/v2/purchase-orders',
  method: 'POST',
  payload: {
    purchaseOrderId: 'PO-2026-04871',
    vendorCode: 'VND-SAP-3392',
    lineItems: [
      {
        sku: 'CAT6-FIBER-100M',
        description: 'Cat6 Fiber Optic Cable 100m',
        quantity: 250,
        unitPrice: 42.5,
        currency: 'USD',
      },
      {
        sku: 'SFP-10G-SR',
        description: '10G SFP+ Transceiver Module',
        quantity: 48,
        unitPrice: 189.0,
        currency: 'USD',
      },
    ],
    deliveryAddress: {
      facility: 'DC-East-Primary',
      street: '1400 Industrial Parkway',
      city: 'Newark',
      state: 'NJ',
      zip: '07102',
    },
    requestedDeliveryDate: '2026-05-02',
    priority: 'HIGH',
  },
  headers: {
    Authorization: 'Bearer ••••••••',
    'Content-Type': 'application/json',
    'X-Request-Id': 'req_a8f3c2e1-9d4b-4f7a-b6e5-1c3d8f2a9b70',
  },
  response: {
    status: 201,
    body: { confirmationId: 'SAP-CNF-88421', estimatedShipDate: '2026-04-28' },
  },
};

const SYNCED_DOCUMENTS = [
  { name: 'Purchase Order PO-2026-04871.pdf', type: 'PO', size: '248 KB', date: '2026-04-10' },
  { name: 'Invoice INV-SAP-88421.pdf', type: 'Invoice', size: '312 KB', date: '2026-04-12' },
  { name: 'Packing Slip PKS-04871-A.pdf', type: 'Packing Slip', size: '89 KB', date: '2026-04-13' },
  { name: 'Certificate of Conformity COC-88421.pdf', type: 'COC', size: '156 KB', date: '2026-04-13' },
];

const MOCK_REQUESTS: ProcurementRequest[] = [
  {
    id: 'REQ-001',
    jiraKey: 'PROC-123',
    title: 'Cat6 Fiber Optic Cable & SFP+ Modules',
    priority: 'High',
    jiraStatus: 'In Progress',
    integrationState: 'Synced',
    estimatedArrival: '2026-05-02',
    totalCost: 19697.0,
    vendor: 'SAP Ariba',
    requester: 'Sarah Chen',
    createdAt: '2026-04-08',
    externalOrderId: 'SUPP-99821-X',
    webhookLastReceived: '2026-04-14T09:32:18Z',
    activeStep: 3,
    shippingStatus: 50,
    shippingStage: 'Shipped',
  },
  {
    id: 'REQ-002',
    jiraKey: 'PROC-124',
    title: 'Rack-Mount Server Units (Dell R760)',
    priority: 'Critical',
    jiraStatus: 'Approved',
    integrationState: 'Synced',
    estimatedArrival: '2026-05-10',
    totalCost: 87450.0,
    vendor: 'Oracle Procurement',
    requester: 'James Morton',
    createdAt: '2026-04-09',
    externalOrderId: 'SUPP-99834-B',
    webhookLastReceived: '2026-04-14T08:15:42Z',
    activeStep: 4,
    shippingStatus: 75,
    shippingStage: 'Out for Delivery',
  },
  {
    id: 'REQ-003',
    jiraKey: 'PROC-125',
    title: 'UPS Battery Backup Systems',
    priority: 'Medium',
    jiraStatus: 'Pending Approval',
    integrationState: 'Pending',
    estimatedArrival: '2026-05-18',
    totalCost: 12300.0,
    vendor: 'SAP Ariba',
    requester: 'Li Wei',
    createdAt: '2026-04-10',
    externalOrderId: '—',
    webhookLastReceived: '2026-04-13T14:22:05Z',
    activeStep: 1,
    shippingStatus: 0,
    shippingStage: 'Order Placed',
  },
  {
    id: 'REQ-004',
    jiraKey: 'PROC-126',
    title: 'Cisco Catalyst 9300 Switches',
    priority: 'High',
    jiraStatus: 'In Progress',
    integrationState: 'Failed',
    estimatedArrival: '2026-05-08',
    totalCost: 34200.0,
    vendor: 'Oracle Procurement',
    requester: 'Amara Okafor',
    createdAt: '2026-04-07',
    externalOrderId: 'SUPP-99810-F',
    webhookLastReceived: '2026-04-14T07:01:33Z',
    activeStep: 2,
    shippingStatus: 0,
    shippingStage: 'Order Placed',
  },
  {
    id: 'REQ-005',
    jiraKey: 'PROC-127',
    title: 'Panduit Structured Cabling Kit',
    priority: 'Low',
    jiraStatus: 'Done',
    integrationState: 'Synced',
    estimatedArrival: '2026-04-14',
    totalCost: 5890.0,
    vendor: 'SAP Ariba',
    requester: 'Elena Vasquez',
    createdAt: '2026-04-01',
    externalOrderId: 'SUPP-99788-C',
    webhookLastReceived: '2026-04-14T10:00:01Z',
    activeStep: 4,
    shippingStatus: 100,
    shippingStage: 'Delivered',
  },
  {
    id: 'REQ-006',
    jiraKey: 'PROC-128',
    title: 'Environmental Monitoring Sensors',
    priority: 'Medium',
    jiraStatus: 'In Progress',
    integrationState: 'Retrying',
    estimatedArrival: '2026-05-14',
    totalCost: 8750.0,
    vendor: 'SAP Ariba',
    requester: 'David Kim',
    createdAt: '2026-04-11',
    externalOrderId: 'SUPP-99845-D',
    webhookLastReceived: '2026-04-14T09:58:12Z',
    activeStep: 2,
    shippingStatus: 0,
    shippingStage: 'Order Placed',
  },
  {
    id: 'REQ-007',
    jiraKey: 'PROC-129',
    title: 'Corning Fiber Patch Panels (48-port)',
    priority: 'High',
    jiraStatus: 'Approved',
    integrationState: 'Synced',
    estimatedArrival: '2026-04-28',
    totalCost: 15420.0,
    vendor: 'Oracle Procurement',
    requester: 'Sarah Chen',
    createdAt: '2026-04-05',
    externalOrderId: 'SUPP-99802-G',
    webhookLastReceived: '2026-04-14T09:45:30Z',
    activeStep: 3,
    shippingStatus: 25,
    shippingStage: 'In Warehouse',
  },
];

// Selected request for detail view
const SELECTED_REQUEST = MOCK_REQUESTS[0];

// ---------------------------------------------------------------------------
// Styled components
// ---------------------------------------------------------------------------

const StepperConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 22,
  },
  [`&.${stepConnectorClasses.active}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      background: `linear-gradient(95deg, ${theme.palette.primary.main} 0%, ${theme.palette.info.main} 100%)`,
    },
  },
  [`&.${stepConnectorClasses.completed}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      background: `linear-gradient(95deg, ${theme.palette.primary.main} 0%, ${theme.palette.info.main} 100%)`,
    },
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.neutral[700] : theme.palette.neutral[200],
    borderRadius: 1,
  },
}));

interface StepIconRootProps {
  ownerState: { completed?: boolean; active?: boolean; ownerType: string };
}

const StepIconRoot = styled('div')<StepIconRootProps>(({ theme, ownerState }) => {
  const getColor = () => {
    if (ownerState.ownerType === 'jira') return theme.palette.info.main;
    if (ownerState.ownerType === 'integration') return theme.palette.warning.main;
    return theme.palette.success.main;
  };

  return {
    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.neutral[800] : theme.palette.neutral[100],
    zIndex: 1,
    color: theme.palette.text.secondary,
    width: 48,
    height: 48,
    display: 'flex',
    borderRadius: '50%',
    justifyContent: 'center',
    alignItems: 'center',
    border: `2px solid ${theme.palette.mode === 'dark' ? theme.palette.neutral[700] : theme.palette.neutral[300]}`,
    transition: 'all 0.3s ease',
    ...(ownerState.active && {
      backgroundColor: alpha(getColor(), 0.12),
      color: getColor(),
      borderColor: getColor(),
      boxShadow: `0 0 0 4px ${alpha(getColor(), 0.08)}`,
    }),
    ...(ownerState.completed && {
      backgroundColor: getColor(),
      color: theme.palette.common.white,
      borderColor: getColor(),
    }),
  };
});

const GlassCard = styled(Card)(({ theme }) => ({
  borderRadius: 20,
  backdropFilter: 'blur(8px)',
  backgroundColor:
    theme.palette.mode === 'dark'
      ? alpha(theme.palette.background.paper, 0.85)
      : theme.palette.background.paper,
  border: `1px solid ${
    theme.palette.mode === 'dark' ? alpha(theme.palette.neutral[700], 0.5) : alpha(theme.palette.neutral[200], 0.8)
  }`,
}));

const CodeBlock = styled(Box)(({ theme }) => ({
  fontFamily: '"Roboto Mono", monospace',
  fontSize: 12,
  lineHeight: 1.6,
  padding: theme.spacing(2),
  borderRadius: 8,
  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.neutral[900] : theme.palette.neutral[50],
  border: `1px solid ${theme.palette.mode === 'dark' ? theme.palette.neutral[700] : theme.palette.neutral[200]}`,
  overflow: 'auto',
  maxHeight: 360,
  color: theme.palette.mode === 'dark' ? theme.palette.neutral[200] : theme.palette.neutral[800],
  whiteSpace: 'pre',
  '&::-webkit-scrollbar': {
    width: 7,
    height: 7,
  },
  '&::-webkit-scrollbar-thumb': {
    borderRadius: 4,
    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.neutral[600] : theme.palette.neutral[300],
  },
}));

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function CustomStepIcon(props: { active?: boolean; completed?: boolean; icon: React.ReactNode; className?: string; ownerType: string }) {
  const { active, completed, icon, ownerType } = props;
  const stageIndex = Number(icon) - 1;
  const stage = LIFECYCLE_STAGES[stageIndex];

  return (
    <StepIconRoot ownerState={{ completed, active, ownerType: stage?.owner ?? ownerType }}>
      <FontAwesomeIcon icon={stage?.icon ?? faCircleCheck} style={{ fontSize: 18 }} />
    </StepIconRoot>
  );
}

function OwnerLegend() {
  const theme = useTheme();
  const items = [
    { label: 'Jira-Managed', color: theme.palette.info.main },
    { label: 'Integration Layer', color: theme.palette.warning.main },
    { label: 'Supplier-Managed', color: theme.palette.success.main },
  ];

  return (
    <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 1 }}>
      {items.map((item) => (
        <Stack key={item.label} direction="row" spacing={0.75} alignItems="center">
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color }} />
          <Typography variant="caption" color="text.secondary">
            {item.label}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

// ---------------------------------------------------------------------------
// Section 1: Unified Lifecycle Stepper
// ---------------------------------------------------------------------------

function LifecycleStepper({ activeStep }: { activeStep: number }) {
  return (
    <GlassCard>
      <CardHeader
        title="Process Rail — Procurement Lifecycle"
        subheader="Track where each request currently lives across systems"
        titleTypographyProps={{ variant: 'h6' }}
        subheaderTypographyProps={{ variant: 'body2' }}
      />
      <CardContent sx={{ pt: 0 }}>
        <Stepper alternativeLabel activeStep={activeStep} connector={<StepperConnector />}>
          {LIFECYCLE_STAGES.map((stage, index) => (
            <Step key={stage.label} completed={index < activeStep}>
              <StepLabel
                StepIconComponent={(stepIconProps) => (
                  <CustomStepIcon {...stepIconProps} ownerType={stage.owner} />
                )}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: index === activeStep ? 600 : 400,
                    color: index === activeStep ? 'text.primary' : 'text.secondary',
                  }}
                >
                  {stage.label}
                </Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>
        <OwnerLegend />
      </CardContent>
    </GlassCard>
  );
}

// ---------------------------------------------------------------------------
// Section 2: Integration "Heartbeat" Monitor
// ---------------------------------------------------------------------------

function HeartbeatMonitor({ request }: { request: ProcurementRequest }) {
  const theme = useTheme();
  const [payloadOpen, setPayloadOpen] = useState(false);

  const webhookTime = new Date(request.webhookLastReceived);
  const timeSince = Math.round((Date.now() - webhookTime.getTime()) / 60000);

  return (
    <GlassCard>
      <CardHeader
        title="Integration Heartbeat"
        subheader="Real-time sync status between Jira and external suppliers"
        titleTypographyProps={{ variant: 'h6' }}
        subheaderTypographyProps={{ variant: 'body2' }}
      />
      <CardContent sx={{ pt: 0 }}>
        <Stack spacing={3}>
          {/* Jira Link */}
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Jira Issue
            </Typography>
            <Chip
              icon={<FontAwesomeIcon icon={faTicket} style={{ fontSize: 14 }} />}
              label={request.jiraKey}
              size="small"
              clickable
              component="a"
              href="#"
              sx={{
                fontWeight: 600,
                fontSize: 13,
                bgcolor: alpha(theme.palette.info.main, 0.08),
                color: theme.palette.info.main,
                borderColor: alpha(theme.palette.info.main, 0.3),
                borderWidth: 1,
                borderStyle: 'solid',
                '&:hover': {
                  bgcolor: alpha(theme.palette.info.main, 0.16),
                },
                '& .MuiChip-icon': {
                  color: theme.palette.info.main,
                },
              }}
            />
          </Stack>

          <Divider />

          {/* Webhook Status */}
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Webhook Status
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <SeverityPill color="success">
                <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 12, marginRight: 6 }} />
                Success
              </SeverityPill>
              <Tooltip title={webhookTime.toLocaleString()} arrow>
                <Typography variant="caption" color="text.secondary">
                  {timeSince < 60 ? `${timeSince}m ago` : `${Math.round(timeSince / 60)}h ago`}
                </Typography>
              </Tooltip>
            </Stack>
          </Stack>

          <Divider />

          {/* Sync Frequency */}
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Sync Frequency
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <FontAwesomeIcon
                icon={faClockRotateLeft}
                style={{ fontSize: 14, color: theme.palette.text.secondary }}
              />
              <Typography variant="body2">Every 5 minutes</Typography>
            </Stack>
          </Stack>

          <Divider />

          {/* External Payload */}
          <Box>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              onClick={() => setPayloadOpen(!payloadOpen)}
              sx={{
                cursor: 'pointer',
                py: 0.5,
                '&:hover': { opacity: 0.8 },
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <FontAwesomeIcon
                  icon={faCodeMerge}
                  style={{ fontSize: 14, color: theme.palette.text.secondary }}
                />
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                  External Payload (SAP Ariba)
                </Typography>
              </Stack>
              <IconButton size="small">
                <FontAwesomeIcon
                  icon={payloadOpen ? faChevronUp : faChevronDown}
                  style={{ fontSize: 12 }}
                />
              </IconButton>
            </Stack>
            <Collapse in={payloadOpen}>
              <Box sx={{ mt: 1.5 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Stack direction="row" spacing={1}>
                    <Chip label="POST" size="small" sx={{ fontFamily: '"Roboto Mono", monospace', fontSize: 11, fontWeight: 600, height: 22 }} />
                    <Typography variant="caption" sx={{ fontFamily: '"Roboto Mono", monospace', color: 'text.secondary' }}>
                      /api/v2/purchase-orders
                    </Typography>
                  </Stack>
                  <Chip
                    label="201 Created"
                    size="small"
                    sx={{
                      fontFamily: '"Roboto Mono", monospace',
                      fontSize: 11,
                      fontWeight: 600,
                      height: 22,
                      bgcolor: alpha(theme.palette.success.main, 0.1),
                      color: theme.palette.success.main,
                    }}
                  />
                </Stack>
                <CodeBlock>
                  {JSON.stringify(MOCK_JSON_PAYLOAD, null, 2)}
                </CodeBlock>
              </Box>
            </Collapse>
          </Box>
        </Stack>
      </CardContent>
    </GlassCard>
  );
}

// ---------------------------------------------------------------------------
// Section 3: Vendor & Logistics Tracking
// ---------------------------------------------------------------------------

function VendorLogistics({ request }: { request: ProcurementRequest }) {
  const theme = useTheme();

  const docTypeIcon = (type: string) => {
    switch (type) {
      case 'PO':
        return faFileLines;
      case 'Invoice':
        return faFileInvoice;
      default:
        return faFileLines;
    }
  };

  const currentShippingStageIndex = SHIPPING_STAGES.findIndex(
    (s) => s.threshold >= request.shippingStatus
  );

  return (
    <GlassCard>
      <CardHeader
        title="Vendor & Logistics"
        subheader="Third-party order tracking and synced documents"
        titleTypographyProps={{ variant: 'h6' }}
        subheaderTypographyProps={{ variant: 'body2' }}
      />
      <CardContent sx={{ pt: 0 }}>
        <Stack spacing={3}>
          {/* External Order Info */}
          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                External Order ID
              </Typography>
              <Chip
                label={request.externalOrderId}
                size="small"
                sx={{
                  fontFamily: '"Roboto Mono", monospace',
                  fontSize: 13,
                  fontWeight: 600,
                  bgcolor: alpha(theme.palette.warning.main, 0.08),
                  color: theme.palette.mode === 'dark' ? theme.palette.warning.light : theme.palette.warning.dark,
                }}
              />
            </Stack>

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                Vendor
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {request.vendor}
              </Typography>
            </Stack>

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                Est. Arrival
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {new Date(request.estimatedArrival).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </Typography>
            </Stack>
          </Stack>

          <Divider />

          {/* Shipping Progress */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 2 }}>
              Shipping Status
            </Typography>
            <Box sx={{ px: 1 }}>
              <LinearProgress
                variant="determinate"
                value={request.shippingStatus}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: theme.palette.mode === 'dark' ? theme.palette.neutral[800] : theme.palette.neutral[100],
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.success.main})`,
                  },
                }}
              />
              <Stack direction="row" justifyContent="space-between" sx={{ mt: 1.5 }}>
                {SHIPPING_STAGES.map((stage, index) => {
                  const isActive = index === currentShippingStageIndex;
                  const isCompleted = stage.threshold < request.shippingStatus;
                  const isFuture = stage.threshold > request.shippingStatus;

                  return (
                    <Stack key={stage.label} alignItems="center" spacing={0.5} sx={{ flex: 1 }}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: isCompleted
                            ? alpha(theme.palette.success.main, 0.12)
                            : isActive
                              ? alpha(theme.palette.primary.main, 0.12)
                              : 'transparent',
                          color: isCompleted
                            ? theme.palette.success.main
                            : isActive
                              ? theme.palette.primary.main
                              : theme.palette.text.disabled,
                          border: isFuture
                            ? `1px dashed ${theme.palette.mode === 'dark' ? theme.palette.neutral[700] : theme.palette.neutral[300]}`
                            : 'none',
                        }}
                      >
                        <FontAwesomeIcon icon={stage.icon} style={{ fontSize: 14 }} />
                      </Avatar>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: isActive ? 600 : 400,
                          color: isFuture ? 'text.disabled' : 'text.secondary',
                          textAlign: 'center',
                          fontSize: 10,
                          lineHeight: 1.3,
                        }}
                      >
                        {stage.label}
                      </Typography>
                    </Stack>
                  );
                })}
              </Stack>
            </Box>
          </Box>

          <Divider />

          {/* Synced Documents */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Synced Documents
            </Typography>
            <List dense disablePadding>
              {SYNCED_DOCUMENTS.map((doc) => (
                <ListItem
                  key={doc.name}
                  sx={{
                    px: 1.5,
                    py: 1,
                    borderRadius: 2,
                    mb: 0.5,
                    '&:hover': {
                      bgcolor: theme.palette.mode === 'dark'
                        ? alpha(theme.palette.neutral[700], 0.3)
                        : alpha(theme.palette.neutral[100], 0.8),
                    },
                  }}
                >
                  <ListItemAvatar sx={{ minWidth: 40 }}>
                    <Avatar
                      variant="rounded"
                      sx={{
                        width: 32,
                        height: 32,
                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                        color: theme.palette.primary.main,
                      }}
                    >
                      <FontAwesomeIcon icon={docTypeIcon(doc.type)} style={{ fontSize: 14 }} />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant="body2" fontWeight={500} noWrap>
                        {doc.name}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        {doc.type} &middot; {doc.size} &middot; {doc.date}
                      </Typography>
                    }
                  />
                  <ListItemSecondaryAction>
                    <Stack direction="row" spacing={0.5}>
                      <Tooltip title="Preview">
                        <IconButton size="small">
                          <FontAwesomeIcon icon={faEye} style={{ fontSize: 13 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Download">
                        <IconButton size="small">
                          <FontAwesomeIcon icon={faDownload} style={{ fontSize: 13 }} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </Box>
        </Stack>
      </CardContent>
    </GlassCard>
  );
}

// ---------------------------------------------------------------------------
// Section 4: Complex Data Table
// ---------------------------------------------------------------------------

function ProcurementToolbar() {
  return (
    <GridToolbarContainer sx={{ px: 2, py: 1.5, gap: 1 }}>
      <GridToolbarQuickFilter
        variant="outlined"
        size="small"
        sx={{
          '& .MuiInputBase-root': { borderRadius: '12px', fontSize: 14 },
          minWidth: 240,
        }}
      />
      <Box sx={{ flex: 1 }} />
      <GridToolbarColumnsButton
        slotProps={{ button: { size: 'small', sx: { textTransform: 'none', fontWeight: 600 } } }}
      />
      <GridToolbarDensitySelector
        slotProps={{ button: { size: 'small', sx: { textTransform: 'none', fontWeight: 600 } } }}
      />
      <GridToolbarExport
        slotProps={{ button: { size: 'small', sx: { textTransform: 'none', fontWeight: 600 } } }}
      />
      <Button
        size="small"
        startIcon={<FontAwesomeIcon icon={faArrowsRotate} style={{ fontSize: 13 }} />}
        sx={{ textTransform: 'none', fontWeight: 600 }}
      >
        Refresh
      </Button>
    </GridToolbarContainer>
  );
}

function ProcurementDataTable({ viewMode }: { viewMode: 'summary' | 'technical' }) {
  const theme = useTheme();

  const priorityColorMap: Record<string, SeverityPillColor> = {
    Critical: 'error',
    High: 'warning',
    Medium: 'info',
    Low: 'success',
  };

  const integrationColorMap: Record<string, SeverityPillColor> = {
    Synced: 'success',
    Failed: 'error',
    Retrying: 'warning',
    Pending: 'info',
  };

  const summaryColumns: GridColDef[] = [
    {
      field: 'jiraKey',
      headerName: 'Jira Key',
      minWidth: 130,
      flex: 0.5,
      renderCell: (params) => (
        <Link
          href="#"
          underline="hover"
          sx={{ fontWeight: 600, color: theme.palette.info.main, fontSize: 13 }}
        >
          {params.value}
        </Link>
      ),
    },
    {
      field: 'title',
      headerName: 'Description',
      minWidth: 260,
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2" noWrap fontWeight={500}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'priority',
      headerName: 'Priority',
      minWidth: 110,
      flex: 0.5,
      renderCell: (params) => (
        <SeverityPill color={priorityColorMap[params.value as string] ?? 'primary'}>
          {params.value}
        </SeverityPill>
      ),
    },
    {
      field: 'jiraStatus',
      headerName: 'Jira Status',
      minWidth: 150,
      flex: 0.7,
      renderCell: (params) => (
        <Chip label={params.value as string} size="small" variant="outlined" sx={{ fontWeight: 500, fontSize: 12 }} />
      ),
    },
    {
      field: 'vendor',
      headerName: 'Vendor',
      minWidth: 160,
      flex: 0.7,
    },
    {
      field: 'estimatedArrival',
      headerName: 'Est. Arrival',
      minWidth: 130,
      flex: 0.6,
      renderCell: (params) => (
        <Typography variant="body2">
          {new Date(params.value as string).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </Typography>
      ),
    },
    {
      field: 'totalCost',
      headerName: 'Total Cost',
      minWidth: 130,
      flex: 0.6,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600}>
          ${(params.value as number).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </Typography>
      ),
    },
  ];

  const technicalColumns: GridColDef[] = [
    {
      field: 'id',
      headerName: 'ID',
      minWidth: 100,
      flex: 0.4,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontFamily: '"Roboto Mono", monospace', fontSize: 12 }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'jiraKey',
      headerName: 'Jira Key',
      minWidth: 120,
      flex: 0.5,
      renderCell: (params) => (
        <Link
          href="#"
          underline="hover"
          sx={{ fontWeight: 600, color: theme.palette.info.main, fontSize: 13 }}
        >
          {params.value}
        </Link>
      ),
    },
    {
      field: 'priority',
      headerName: 'Priority',
      minWidth: 110,
      flex: 0.5,
      renderCell: (params) => (
        <SeverityPill color={priorityColorMap[params.value as string] ?? 'primary'}>
          {params.value}
        </SeverityPill>
      ),
    },
    {
      field: 'jiraStatus',
      headerName: 'Jira Status',
      minWidth: 140,
      flex: 0.6,
      renderCell: (params) => (
        <Chip label={params.value as string} size="small" variant="outlined" sx={{ fontWeight: 500, fontSize: 12 }} />
      ),
    },
    {
      field: 'integrationState',
      headerName: 'Integration State',
      minWidth: 150,
      flex: 0.7,
      renderCell: (params) => (
        <SeverityPill color={integrationColorMap[params.value as string] ?? 'primary'}>
          {params.value === 'Failed' && (
            <FontAwesomeIcon icon={faCircleExclamation} style={{ fontSize: 11, marginRight: 5 }} />
          )}
          {params.value === 'Synced' && (
            <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 11, marginRight: 5 }} />
          )}
          {params.value === 'Retrying' && (
            <FontAwesomeIcon icon={faArrowsRotate} style={{ fontSize: 11, marginRight: 5 }} />
          )}
          {params.value}
        </SeverityPill>
      ),
    },
    {
      field: 'externalOrderId',
      headerName: 'External Order ID',
      minWidth: 160,
      flex: 0.7,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontFamily: '"Roboto Mono", monospace', fontSize: 12 }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'webhookLastReceived',
      headerName: 'Last Webhook',
      minWidth: 160,
      flex: 0.7,
      renderCell: (params) => {
        const date = new Date(params.value as string);
        return (
          <Tooltip title={date.toLocaleString()} arrow>
            <Typography variant="body2" sx={{ fontSize: 12 }}>
              {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} &middot;{' '}
              {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'estimatedArrival',
      headerName: 'Est. Arrival',
      minWidth: 120,
      flex: 0.5,
      renderCell: (params) => (
        <Typography variant="body2">
          {new Date(params.value as string).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </Typography>
      ),
    },
    {
      field: 'totalCost',
      headerName: 'Total Cost',
      minWidth: 120,
      flex: 0.5,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600}>
          ${(params.value as number).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </Typography>
      ),
    },
  ];

  const columns = viewMode === 'summary' ? summaryColumns : technicalColumns;

  return (
    <GlassCard>
      <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
        <DataGridPremium
          rows={MOCK_REQUESTS}
          columns={columns}
          getRowId={(row) => row.id}
          autoHeight
          disableRowSelectionOnClick
          pageSizeOptions={[5, 10, 25]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
            sorting: { sortModel: [{ field: 'priority', sort: 'asc' }] },
          }}
          slots={{
            toolbar: ProcurementToolbar,
            noRowsOverlay: CustomNoRowsOverlay,
          }}
          slotProps={{
            noRowsOverlay: { text: 'No procurement requests found' } as any,
          }}
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              bgcolor: (t) =>
                t.palette.mode === 'dark' ? alpha(t.palette.neutral[800], 0.5) : t.palette.neutral[50],
              fontSize: 12,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            },
            '& .MuiDataGrid-cell': {
              py: '11px',
              px: '16px',
              display: 'flex',
              alignItems: 'center',
            },
            '& .MuiDataGrid-row:hover': {
              bgcolor: (t) =>
                t.palette.mode === 'dark'
                  ? alpha(t.palette.primary.main, 0.04)
                  : 'rgb(252,232,240)',
            },
            '& .MuiDataGrid-footerContainer': {
              borderTop: (t) =>
                `1px solid ${t.palette.mode === 'dark' ? t.palette.neutral[700] : t.palette.neutral[200]}`,
            },
            '&::-webkit-scrollbar': { width: 7, height: 7 },
            '&::-webkit-scrollbar-thumb': {
              borderRadius: 4,
              bgcolor: (t) =>
                t.palette.mode === 'dark' ? t.palette.neutral[600] : t.palette.neutral[300],
            },
          }}
        />
      </CardContent>
    </GlassCard>
  );
}

// ---------------------------------------------------------------------------
// Stat Cards
// ---------------------------------------------------------------------------

function StatCards() {
  const theme = useTheme();

  const stats = [
    {
      label: 'Active Requests',
      value: '5',
      change: '+2 this week',
      icon: faCubes,
      color: theme.palette.primary.main,
    },
    {
      label: 'Synced',
      value: '4',
      change: '80% success',
      icon: faCircleCheck,
      color: theme.palette.success.main,
    },
    {
      label: 'Failed / Retrying',
      value: '2',
      change: 'Action needed',
      icon: faCircleExclamation,
      color: theme.palette.error.main,
    },
    {
      label: 'Total Value',
      value: '$183K',
      change: 'Across 7 orders',
      icon: faFileInvoice,
      color: theme.palette.info.main,
    },
  ];

  return (
    <Grid container spacing={3}>
      {stats.map((stat) => (
        <Grid item xs={12} sm={6} md={3} key={stat.label}>
          <GlassCard>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Stack spacing={0.5}>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 600, letterSpacing: 1 }}>
                    {stat.label}
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stat.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stat.change}
                  </Typography>
                </Stack>
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: alpha(stat.color, 0.12),
                    color: stat.color,
                  }}
                >
                  <FontAwesomeIcon icon={stat.icon} style={{ fontSize: 20 }} />
                </Avatar>
              </Stack>
            </CardContent>
          </GlassCard>
        </Grid>
      ))}
    </Grid>
  );
}

// ---------------------------------------------------------------------------
// Main Mockup Component
// ---------------------------------------------------------------------------

export function ProcurementEngineMockup() {
  const theme = useTheme();
  const [viewMode, setViewMode] = useState<'summary' | 'technical'>('summary');

  const handleViewChange = useCallback((_: React.SyntheticEvent, newValue: 'summary' | 'technical') => {
    setViewMode(newValue);
  }, []);

  return (
    <Box sx={{ px: { xs: 2, md: 3 }, pt: 2, pb: 3 }}>
      {/* Page Header */}
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} sx={{ mb: 3 }}>
        <Stack spacing={0.5}>
          <Typography variant="h4" fontWeight={700}>
            Procurement Engine
          </Typography>
          <Typography variant="body2" color="text.secondary">
            End-to-end lifecycle tracking from Jira intake to third-party order fulfillment
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            icon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 11 }} />}
            label="Open in Jira"
            size="small"
            clickable
            component="a"
            href="#"
            variant="outlined"
            sx={{ fontWeight: 500, borderRadius: '12px' }}
          />
          <Button
            variant="contained"
            size="small"
            startIcon={<FontAwesomeIcon icon={faClipboardCheck} style={{ fontSize: 13 }} />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '12px' }}
          >
            New Request
          </Button>
        </Stack>
      </Stack>

      {/* Stat Cards */}
      <Box sx={{ mb: 3 }}>
        <StatCards />
      </Box>

      {/* Lifecycle Stepper */}
      <Box sx={{ mb: 3 }}>
        <LifecycleStepper activeStep={SELECTED_REQUEST.activeStep} />
      </Box>

      {/* Heartbeat Monitor + Vendor Logistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={5}>
          <HeartbeatMonitor request={SELECTED_REQUEST} />
        </Grid>
        <Grid item xs={12} lg={7}>
          <VendorLogistics request={SELECTED_REQUEST} />
        </Grid>
      </Grid>

      {/* View Toggle + Data Table */}
      <Box>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ sm: 'center' }}
          spacing={2}
          sx={{ mb: 2 }}
        >
          <Typography variant="h6" fontWeight={600}>
            All Procurement Requests
          </Typography>
          <Tabs
            value={viewMode}
            onChange={handleViewChange}
            sx={{
              minHeight: 40,
              '& .MuiTab-root': {
                minHeight: 40,
                textTransform: 'none',
                fontWeight: 500,
                fontSize: 14,
              },
            }}
          >
            <Tab
              label="Summary View"
              value="summary"
              icon={<FontAwesomeIcon icon={faEye} style={{ fontSize: 13 }} />}
              iconPosition="start"
            />
            <Tab
              label="Technical Integration View"
              value="technical"
              icon={<FontAwesomeIcon icon={faGears} style={{ fontSize: 13 }} />}
              iconPosition="start"
            />
          </Tabs>
        </Stack>
        <ProcurementDataTable viewMode={viewMode} />
      </Box>
    </Box>
  );
}
