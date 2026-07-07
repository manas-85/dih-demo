'use client';

import NextLink from 'next/link';
import { Box, Card, Stack, Typography, useTheme } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { useChartColors } from '@/lib/hooks/use-chart-colors';
import { getSemanticToneColor } from '@/lib/theme/dashboard-module-theme';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays, faChartSimple } from '@fortawesome/pro-light-svg-icons';
import type { DealRecord } from './deal-data';
import { buildDealDetailsPath } from './deal-detail-data';
import { buildPipelineDashboardData, type PipelineBarRow } from './deal-pipeline-data';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY, dashboardElevatedCardSx } from '../../atlas/atlas-proposals-ui';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      sx={{
        color: 'primary.main',
        fontFamily: DIH_FONT_FAMILY,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        display: 'block',
        mb: 1.25,
      }}
    >
      {children}
    </Typography>
  );
}

function MetricCard({ label, value, subtext, accent }: { label: string; value: string; subtext: string; accent: string }) {
  return (
    <Card
      sx={{
        ...dashboardElevatedCardSx,
        p: 1.75,
        borderRadius: 1.5,
        borderTop: `3px solid ${accent}`,
        height: '100%',
      }}
    >
      <Typography
        sx={{
          color: 'text.secondary',
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          fontWeight: 700,
          letterSpacing: '0.08em',
        }}
      >
        {label.toUpperCase()}
      </Typography>
      <Typography
        sx={{
          color: 'primary.main',
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue,
          fontWeight: 700,
          mt: 0.75,
          lineHeight: 1.1,
        }}
      >
        {value}
      </Typography>
      <Typography
        sx={{
          color: 'text.secondary',
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          mt: 0.5,
          display: 'block',
          lineHeight: 1.4,
        }}
      >
        {subtext}
      </Typography>
    </Card>
  );
}

function DashboardPanel({ icon, title, subtitle, children }: { icon: IconDefinition; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <Card
      sx={{
        ...dashboardElevatedCardSx,
        borderRadius: 1.5,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction='row' spacing={1.25} alignItems='flex-start'>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1,
              bgcolor: 'primary.lighter',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FontAwesomeIcon icon={icon} style={{ fontSize: 14 }} />
          </Box>
          <Box>
            <Typography sx={{ color: 'primary.main', fontFamily: DIH_FONT_FAMILY, fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell, fontWeight: 700 }}>
              {title}
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontFamily: DIH_FONT_FAMILY, fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption }}>{subtitle}</Typography>
          </Box>
        </Stack>
      </Box>
      <Box sx={{ p: 2.5 }}>{children}</Box>
    </Card>
  );
}

function HorizontalBarChart({ rows, barColor }: { rows: PipelineBarRow[]; barColor: string }) {
  const maxValue = Math.max(...rows.map(row => row.value), 1);

  return (
    <Stack spacing={1.25}>
      {rows.map(row => {
        const widthPct = row.value > 0 ? Math.max((row.value / maxValue) * 100, 4) : 0;

        return (
          <Stack key={row.id} direction='row' alignItems='center' spacing={1.5}>
            <Typography
              noWrap
              sx={{
                color: 'text.secondary',
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                width: { xs: 88, sm: 120 },
                flexShrink: 0,
              }}
            >
              {row.label || '\u00A0'}
            </Typography>
            <Box
              sx={{
                flex: 1,
                height: 10,
                borderRadius: 1,
                bgcolor: 'action.hover',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  width: `${widthPct}%`,
                  height: '100%',
                  borderRadius: 1,
                  bgcolor: row.value > 0 ? barColor : 'transparent',
                  transition: 'width 0.3s ease',
                }}
              />
            </Box>
            <Typography
              sx={{
                color: 'text.primary',
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                fontWeight: 700,
                width: 88,
                textAlign: 'right',
                flexShrink: 0,
              }}
            >
              {row.displayValue}
            </Typography>
          </Stack>
        );
      })}
    </Stack>
  );
}

function OutlineBadge({ label, color }: { label: string; color: string }) {
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 24,
        px: 1,
        borderRadius: '6px',
        border: '1px solid',
        borderColor: color,
        color,
        fontFamily: DIH_FONT_FAMILY,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
        fontWeight: 700,
        letterSpacing: '0.04em',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  );
}

function ClosingRow({
  codename,
  dealId,
  expectedClose,
  amount,
  probability,
  statusLabel,
  secondaryLabel,
  description,
}: {
  codename: string;
  dealId: number;
  expectedClose: string;
  amount: string;
  probability: string;
  statusLabel: string;
  secondaryLabel?: string;
  description: string;
}) {
  const theme = useTheme();

  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      alignItems={{ xs: 'flex-start', md: 'center' }}
      spacing={{ xs: 1, md: 2 }}
      sx={{
        py: 1.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-child': { borderBottom: 0, pb: 0 },
      }}
    >
      <Typography
        component={NextLink}
        href={buildDealDetailsPath(dealId, 'pipeline')}
        color='primary.main'
        noWrap
        sx={{
          width: { md: 140 },
          flexShrink: 0,
          textDecoration: 'none',
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          fontWeight: 700,
          '&:hover': { textDecoration: 'underline' },
        }}
      >
        {codename}
      </Typography>
      <Typography
        sx={{ width: { md: 130 }, flexShrink: 0, color: 'text.secondary', fontFamily: DIH_FONT_FAMILY, fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta }}
      >
        {expectedClose}
      </Typography>
      <Typography
        sx={{
          width: { md: 72 },
          flexShrink: 0,
          color: 'text.primary',
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          fontWeight: 600,
        }}
      >
        {amount}
      </Typography>
      <Typography
        sx={{ width: { md: 88 }, flexShrink: 0, color: 'text.secondary', fontFamily: DIH_FONT_FAMILY, fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta }}
      >
        {probability}
      </Typography>
      <Stack direction='row' spacing={0.75} flexWrap='wrap' useFlexGap sx={{ flex: 1 }}>
        <OutlineBadge label={statusLabel} color={theme.palette.primary.main} />
        {secondaryLabel ? <OutlineBadge label={secondaryLabel} color={getSemanticToneColor(theme, 'warning')} /> : null}
      </Stack>
      <Typography
        color='text.secondary'
        noWrap
        title={description}
        sx={{
          maxWidth: { md: 220 },
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
        }}
      >
        {description}
      </Typography>
    </Stack>
  );
}

export function DealPipelineDashboard({ activeDeals }: { activeDeals: DealRecord[] }) {
  const data = buildPipelineDashboardData(activeDeals);
  const metricAccentColors = useChartColors(data.metrics.length);
  const chartAccentColors = useChartColors(2);

  return (
    <Stack spacing={3} sx={{ pb: 2 }}>
      <Box>
        <SectionHeading>Pipeline overview</SectionHeading>
        <Grid container spacing={2}>
          {data.metrics.map((metric, index) => (
            <Grid key={metric.label} xs={12} sm={6} lg={3}>
              <MetricCard {...metric} accent={metricAccentColors[index]} />
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box>
        <SectionHeading>Breakdown</SectionHeading>
        <Grid container spacing={2}>
          <Grid xs={12} lg={6}>
            <DashboardPanel icon={faChartSimple} title='Stage funnel' subtitle='Probability-weighted EV by stage — deal counts in brackets'>
              <HorizontalBarChart rows={data.stageFunnel} barColor='primary.dark' />
            </DashboardPanel>
          </Grid>
          <Grid xs={12} lg={6}>
            <DashboardPanel icon={faChartSimple} title='EV by vertical' subtitle='Estimated EV (USD) — unsized deals counted but not summed'>
              <HorizontalBarChart rows={data.evByVertical} barColor={chartAccentColors[1] ?? chartAccentColors[0]} />
            </DashboardPanel>
          </Grid>
        </Grid>
      </Box>

      <Box>
        <SectionHeading>Closing calendar</SectionHeading>
        <DashboardPanel icon={faCalendarDays} title='Expected closings' subtitle='Deals with an expected close — earliest target first'>
          {data.closings.length > 0 ? (
            <Stack>
              {data.closings.map(closing => (
                <ClosingRow key={closing.id} dealId={closing.id} {...closing} />
              ))}
            </Stack>
          ) : (
            <Typography variant='body2' color='text.secondary'>
              No deals with an expected close quarter yet.
            </Typography>
          )}
        </DashboardPanel>
      </Box>
    </Stack>
  );
}
