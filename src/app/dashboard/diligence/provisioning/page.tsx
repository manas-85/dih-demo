'use client';

import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  LinearProgress,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';

import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import {
  IN_SETUP_DEALS,
  PROVISIONING_TABS,
  READY_TO_PROVISION_DEALS,
  TERMINATED_DEALS,
  getProvisioningTabCount,
  type ProvisioningInSetupDeal,
  type ProvisioningReadyDeal,
  type ProvisioningTabKey,
  type ProvisioningTerminatedDeal,
} from './provisioning-data';
import { ProvisionDealDrawer } from './provision-deal-drawer';

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

/** Compact card type ramp — matches provisioning mockup at 5-across density. */
const cardTypography = {
  title: '0.875rem',
  meta: '0.6875rem',
  metaSmall: '0.625rem',
  badge: '0.5625rem',
  button: '0.75rem',
} as const;

const cardContentSx = {
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  p: 1.25,
  '&:last-child': { pb: 1.25 },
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

const cardGridSx = {
  display: 'grid',
  gap: 1,
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(5, minmax(0, 1fr))' },
  width: '100%',
  minWidth: 0,
} as const;

const cardActionButtonSx = {
  ...actionButtonSx,
  fontSize: cardTypography.button,
  fontWeight: 600,
  minHeight: 28,
  px: 1.25,
  py: 0.35,
} as const;

const dotSeparator = ' · ';

function ReadyDealCard({ deal }: { deal: ProvisioningReadyDeal }) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        ...dashboardElevatedCardSx,
        borderLeft: '4px solid',
        borderLeftColor: 'primary.main',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <CardContent sx={cardContentSx}>
        <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={0.5}>
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: cardTypography.title,
              fontWeight: 700,
              lineHeight: 1.25,
              minWidth: 0,
            }}
          >
            {deal.name}
          </Typography>
          <SeverityPill
            sx={{
              backgroundColor: alpha(theme.palette.success.main, 0.12),
              border: '1px solid',
              borderColor: alpha(theme.palette.success.main, 0.4),
              color: 'success.dark',
              fontSize: cardTypography.badge,
              fontWeight: 700,
              letterSpacing: '0.06em',
              lineHeight: 1,
              px: 0.5,
              py: 0.2,
              flexShrink: 0,
            }}
          >
            READY
          </SeverityPill>
        </Stack>

        <Typography
          sx={{
            ...captionSx,
            color: 'text.secondary',
            fontSize: cardTypography.meta,
            lineHeight: 1.35,
            mt: 0.5,
          }}
        >
          {deal.sector}
          {dotSeparator}
          {deal.region}
        </Typography>
        <Typography
          sx={{
            ...captionSx,
            color: 'text.secondary',
            fontSize: cardTypography.metaSmall,
            lineHeight: 1.35,
            mt: 0.25,
          }}
        >
          Authorization {deal.authorizationId}
          {dotSeparator}
          {deal.authorizationNote}
          {dotSeparator}
          residency {deal.residency}
        </Typography>

        <Box sx={{ flex: 1, minHeight: 8 }} />

        <Divider sx={{ my: 1 }} />

        <Stack alignItems='center' direction='row' justifyContent='space-between' spacing={0.75}>
          <Typography
            sx={{
              ...captionSx,
              color: 'text.secondary',
              fontSize: cardTypography.metaSmall,
              fontWeight: 600,
              lineHeight: 1.35,
              minWidth: 0,
            }}
          >
            Ready to provision
          </Typography>
          <Button
            variant='contained'
            sx={{
              ...cardActionButtonSx,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              flexShrink: 0,
              '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
            }}
          >
            Provision
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

function InSetupDealCard({ deal }: { deal: ProvisioningInSetupDeal }) {
  const theme = useTheme();
  const progress = (deal.progressCurrent / deal.progressTotal) * 100;

  return (
    <Card
      sx={{
        ...dashboardElevatedCardSx,
        borderLeft: '4px solid',
        borderLeftColor: 'warning.main',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <CardContent sx={cardContentSx}>
        <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={0.5}>
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: cardTypography.title,
              fontWeight: 700,
              lineHeight: 1.25,
              minWidth: 0,
            }}
          >
            {deal.name}
          </Typography>
          <SeverityPill
            sx={{
              backgroundColor: 'transparent',
              border: '1px solid',
              borderColor: 'warning.main',
              color: 'warning.dark',
              fontSize: cardTypography.badge,
              fontWeight: 700,
              letterSpacing: '0.04em',
              lineHeight: 1,
              px: 0.5,
              py: 0.2,
              flexShrink: 0,
            }}
          >
            IN SETUP - {deal.progressCurrent}/{deal.progressTotal}
          </SeverityPill>
        </Stack>

        <Typography
          sx={{
            ...captionSx,
            color: 'text.secondary',
            fontSize: cardTypography.meta,
            lineHeight: 1.35,
            mt: 0.5,
          }}
        >
          {deal.sector}
          {dotSeparator}
          {deal.region}
          {dotSeparator}
          {deal.geo}
        </Typography>

        <LinearProgress
          variant='determinate'
          value={progress}
          sx={{
            borderRadius: 999,
            height: 4,
            mt: 0.75,
            bgcolor: alpha(theme.palette.warning.main, 0.15),
            '& .MuiLinearProgress-bar': {
              borderRadius: 999,
              bgcolor: 'warning.main',
            },
          }}
        />

        <Box sx={{ flex: 1, minHeight: 8 }} />

        <Divider sx={{ my: 1 }} />

        <Stack alignItems='center' direction='row' justifyContent='space-between' spacing={0.75}>
          <Stack alignItems='center' direction='row' minWidth={0} spacing={0.5}>
            <Box
              sx={{
                bgcolor: 'warning.main',
                borderRadius: '50%',
                flexShrink: 0,
                height: 6,
                width: 6,
              }}
            />
            <Typography
              sx={{
                ...captionSx,
                color: 'text.secondary',
                fontSize: cardTypography.metaSmall,
                fontWeight: 600,
                lineHeight: 1.35,
              }}
              noWrap
            >
              {deal.statusMessage}
            </Typography>
          </Stack>
          <Button
            variant='outlined'
            sx={{
              ...cardActionButtonSx,
              borderColor: 'divider',
              color: 'text.primary',
              flexShrink: 0,
              '&:hover': { borderColor: 'primary.main', bgcolor: 'background.paper' },
            }}
          >
            Resume
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

function TerminatedDealCard({ deal }: { deal: ProvisioningTerminatedDeal }) {
  return (
    <Card
      sx={{
        ...dashboardElevatedCardSx,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <CardContent sx={cardContentSx}>
        <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={0.5}>
          <Typography
            sx={{
              color: 'text.primary',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: cardTypography.title,
              fontWeight: 700,
              lineHeight: 1.25,
              minWidth: 0,
            }}
          >
            {deal.name}
          </Typography>
          <SeverityPill
            sx={{
              backgroundColor: 'action.hover',
              border: '1px solid',
              borderColor: 'divider',
              color: 'text.secondary',
              fontSize: cardTypography.badge,
              fontWeight: 700,
              letterSpacing: '0.06em',
              lineHeight: 1,
              px: 0.5,
              py: 0.2,
              flexShrink: 0,
            }}
          >
            SEALED
          </SeverityPill>
        </Stack>

        <Typography
          sx={{
            ...captionSx,
            color: 'text.secondary',
            fontSize: cardTypography.meta,
            lineHeight: 1.35,
            mt: 0.5,
          }}
        >
          {deal.sector}
          {dotSeparator}
          {deal.country}
          {dotSeparator}
          {deal.region}
        </Typography>
        <Typography
          sx={{
            ...captionSx,
            color: 'text.secondary',
            fontSize: cardTypography.metaSmall,
            lineHeight: 1.35,
            mt: 0.25,
          }}
        >
          {deal.note}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function ProvisioningPage() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const [activeTab, setActiveTab] = useState<ProvisioningTabKey>('ready');
  const [provisionDrawerOpen, setProvisionDrawerOpen] = useState(false);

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
            Provisioning
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, mt: 0.5, maxWidth: 720 }}>
            Stand up a deal — bound, walled, scoped and running. From &apos;ready to provision&apos; to the first agent
            output landing in the review queue.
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

      <Stack direction='row' flexWrap='wrap' gap={0.75} sx={{ mt: 2 }} useFlexGap>
        {PROVISIONING_TABS.map(tab => {
          const isActive = activeTab === tab.key;
          const count = getProvisioningTabCount(tab.key);

          return (
            <Button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              variant='outlined'
              sx={{
                ...actionButtonSx,
                bgcolor: isActive ? alpha(colors.primary, 0.06) : 'background.paper',
                borderColor: isActive ? 'primary.main' : 'divider',
                borderRadius: '999px',
                color: isActive ? 'primary.main' : 'text.secondary',
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                fontWeight: 600,
                minHeight: 34,
                px: 1.5,
                py: 0.35,
                '&:hover': {
                  bgcolor: isActive ? alpha(colors.primary, 0.08) : 'background.paper',
                  borderColor: 'primary.main',
                },
              }}
            >
              {tab.label} {count}
            </Button>
          );
        })}
      </Stack>

      <Box sx={{ ...cardGridSx, mt: 2 }}>
        {activeTab === 'ready' &&
          READY_TO_PROVISION_DEALS.map(deal => <ReadyDealCard key={deal.id} deal={deal} />)}
        {activeTab === 'in-setup' &&
          IN_SETUP_DEALS.map(deal => <InSetupDealCard key={deal.id} deal={deal} />)}
        {activeTab === 'terminated' &&
          TERMINATED_DEALS.map(deal => <TerminatedDealCard key={deal.id} deal={deal} />)}
      </Box>

      <ProvisionDealDrawer open={provisionDrawerOpen} onClose={() => setProvisionDrawerOpen(false)} />
    </DashboardPageShell>
  );
}
