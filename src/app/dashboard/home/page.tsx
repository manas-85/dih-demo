'use client';

import { useEffect, useMemo } from 'react';
import NextLink from 'next/link';
import { Box, Button, Card, CardContent, Divider, LinearProgress, Stack, Typography, useTheme } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useChartColors } from 'src/lib/hooks/use-chart-colors';
import { UiContextType } from 'src/providers/ui';
import { SeverityPill } from 'src/components/severity-pill';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import {
  DashboardHomeTagline,
  DashboardPageShell,
  DashboardSectionHeader,
  DashboardSectionMetaHighlight,
  DASHBOARD_PAGE,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardCardSx,
  dashboardElevatedCardSx,
  dashboardSidebarCardSx,
  dashboardSidebarSectionTitleSx,
  dashboardTwoColumnGridSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { paths } from 'src/paths';
import { createKeyDealColumns, getKeyDealsGridSx } from './home-theme';
import {
  AT_RISK_ITEMS,
  KEY_DEALS,
  PIPELINE_KPIS,
  PIPELINE_STAGES,
  QUEUE_ACTION_ITEMS,
  RECENT_DECISIONS,
  SLIPPING_MILESTONES,
  type QueueActionItem,
  type QueuePillTone,
} from './home-data';

const bodyTextSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.cardTitle,
  lineHeight: 1.35,
} as const;

const bodySmallSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.body,
  lineHeight: 1.5,
} as const;

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

const pipelineStagesGridSx = {
  display: 'grid',
  gridTemplateColumns: {
    xs: 'repeat(2, minmax(0, 1fr))',
    sm: 'repeat(2, minmax(0, 1fr))',
    md: 'repeat(3, minmax(0, 1fr))',
    lg: 'repeat(4, minmax(0, 1fr))',
    xl: 'repeat(7, minmax(0, 1fr))',
  },
  gap: { xs: 1, md: 1.25 },
  width: '100%',
  minWidth: 0,
} as const;

const kpiGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, minmax(0, 1fr))' },
  gap: 1.25,
  width: '100%',
  minWidth: 0,
} as const;

const widgetBodySx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetBody,
  lineHeight: 1.45,
} as const;

const widgetLabelSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetLabel,
  lineHeight: 1.4,
} as const;

const widgetMetaSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  lineHeight: 1.3,
} as const;

function getQueuePillAccent(theme: Theme, tone: QueuePillTone): string {
  switch (tone) {
    case 'warning':
      return theme.palette.warning.dark;
    case 'escalation':
      return theme.palette.error.main;
    case 'accent':
      return theme.palette.primary.main;
    default:
      return theme.palette.text.secondary;
  }
}

function getCardAccentColor(tone: QueuePillTone, theme: Theme): string {
  switch (tone) {
    case 'warning':
    case 'escalation':
      return theme.palette.warning.dark;
    default:
      return theme.palette.primary.main;
  }
}

function renderQueuePill(label: string, tone: QueuePillTone, theme: Theme) {
  if (tone === 'outline') {
    return (
      <SeverityPill
        sx={{
          color: 'text.secondary',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          borderStyle: 'solid',
          borderWidth: 1,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          fontWeight: 700,
          letterSpacing: '0.04em',
          px: 1,
          py: 0.25,
        }}
      >
        • {label}
      </SeverityPill>
    );
  }

  if (tone === 'warning') {
    return (
      <SeverityPill
        sx={{
          backgroundColor: 'warning.dark',
          border: 'none',
          color: 'warning.contrastText',
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          fontWeight: 700,
          letterSpacing: '0.02em',
          px: 1,
          py: 0.25,
        }}
      >
        {label}
      </SeverityPill>
    );
  }

  const accent = getQueuePillAccent(theme, tone);
  return (
    <SeverityPill
      sx={{
        color: accent,
        backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : alpha(accent, 0.12),
        borderColor: accent,
        borderStyle: 'solid',
        borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
        fontWeight: 700,
        px: 1,
        py: 0.25,
      }}
    >
      • {label}
    </SeverityPill>
  );
}

function renderSourceText(item: QueueActionItem) {
  if (!item.sourceHighlight) {
    return item.source;
  }

  const parts = item.source.split(item.sourceHighlight);
  if (parts.length < 2) {
    return item.source;
  }

  return (
    <>
      {parts[0]}
      <Box component='span' sx={{ fontWeight: 700 }}>
        {item.sourceHighlight}
      </Box>
      {parts.slice(1).join(item.sourceHighlight)}
    </>
  );
}

const queueActionButtonSx = {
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

function QueueActionCard({ item }: { item: QueueActionItem }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const accentColor = getCardAccentColor(item.priorityTone === 'warning' ? 'warning' : item.escalated ? 'escalation' : item.priorityTone, theme);

  return (
    <Card
      sx={{
        ...dashboardCardSx,
        borderLeft: `4px solid ${accentColor}`,
        overflow: 'hidden',
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 2.25 }, '&:last-child': { pb: { xs: 2, sm: 2.25 } } }}>
        <Stack spacing={1.25}>
          <Stack
            direction='row'
            alignItems='flex-start'
            justifyContent='space-between'
            spacing={1.5}
          >
            <Stack direction='row' spacing={0.75} flexWrap='wrap' useFlexGap>
              {renderQueuePill(item.module, item.moduleTone, theme)}
              {renderQueuePill(item.priority, item.priorityTone, theme)}
            </Stack>
            {item.deadline ? (
              <Typography
                sx={{
                  ...captionSx,
                  color: 'warning.dark',
                  flexShrink: 0,
                  fontWeight: 700,
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                }}
              >
                {item.deadline}
              </Typography>
            ) : null}
          </Stack>

          <Typography sx={{ ...bodyTextSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.35 }}>
            {item.title}
          </Typography>

          {item.confidence != null ? (
            <Stack direction='row' alignItems='center' flexWrap='wrap' gap={1.25} useFlexGap>
              <Box sx={{ flexShrink: 0, width: { xs: 72, sm: 88 } }}>
                <LinearProgress
                  variant='determinate'
                  value={item.confidence}
                  sx={{
                    borderRadius: 999,
                    height: 5,
                    bgcolor: colors.progressTrack,
                    '& .MuiLinearProgress-bar': {
                      bgcolor: item.escalated ? colors.accent : colors.primary,
                      borderRadius: 999,
                    },
                  }}
                />
              </Box>
              <Typography
                sx={{
                  ...captionSx,
                  color: 'text.secondary',
                  fontWeight: 400,
                  lineHeight: 1.4,
                  minWidth: 0,
                }}
              >
                Confidence{' '}
                <Box component='span' sx={{ color: 'text.primary', fontWeight: 700 }}>
                  {item.confidence}%
                </Box>
                {item.confidenceNote ? ` · ${item.confidenceNote}` : null}
              </Typography>
              {item.escalated ? (
                <SeverityPill
                  sx={{
                    backgroundColor: alpha(colors.accent, 0.12),
                    border: 'none',
                    color: 'warning.dark',
                    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                    fontWeight: 700,
                    ml: { xs: 0, sm: 'auto' },
                    px: 1,
                    py: 0.25,
                  }}
                >
                  ESCALATED — NEEDS YOUR CALL
                </SeverityPill>
              ) : null}
            </Stack>
          ) : null}

          {item.deterministicNote ? (
            <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 600, lineHeight: 1.4 }}>
              {item.deterministicNote}
            </Typography>
          ) : null}

          <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>
            {renderSourceText(item)}
          </Typography>
          {item.authority ? (
            <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, mt: -0.75 }}>
              {item.authority}
            </Typography>
          ) : null}

          <Typography
            sx={{
              ...captionSx,
              color: 'primary.main',
              cursor: 'pointer',
              fontWeight: 600,
              lineHeight: 1.4,
            }}
          >
            ▸ Why this is here
          </Typography>

          <Stack direction='row' flexWrap='wrap' spacing={1} sx={{ gap: 1, mt: 1.5, pt: 0.25 }} useFlexGap>
            {item.actions.map((action, index) => (
              <Button
                key={action}
                variant={index === 0 ? 'contained' : 'outlined'}
                sx={{
                  ...queueActionButtonSx,
                  ...(index === 0
                    ? {
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
                      }
                    : index === 1
                      ? {
                          bgcolor: 'background.paper',
                          borderColor: 'primary.main',
                          color: 'primary.main',
                          '&:hover': {
                            bgcolor: 'background.paper',
                            borderColor: 'primary.dark',
                            color: 'primary.dark',
                          },
                        }
                      : {
                          bgcolor: 'background.paper',
                          borderColor: 'divider',
                          color: 'text.secondary',
                          '&:hover': {
                            bgcolor: 'background.paper',
                            borderColor: 'text.secondary',
                            color: 'text.primary',
                          },
                        }),
                }}
              >
                {action}
              </Button>
            ))}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function HomePage() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const isMounted = useMounted();
  const { clearComponent } = useUI<UiContextType>();
  const kpiAccentColors = useChartColors(PIPELINE_KPIS.length);
  const keyDealColumns = useMemo(() => createKeyDealColumns(theme), [theme]);
  const keyDealsGridSx = useMemo(() => getKeyDealsGridSx(theme), [theme]);

  useEffect(() => {
    if (!isMounted()) return;
    clearComponent();
  }, [clearComponent, isMounted]);

  return (
    <DashboardPageShell
      search={false}
      header={{
        title: 'Good morning, Sara.',
        subtitle: "Executive view — the AI has surfaced what it isn't sure about. You decide.",
      }}
    >
      <Box sx={dashboardTwoColumnGridSx}>
        <Stack spacing={2.5} sx={{ minWidth: 0 }}>
          <DashboardSectionHeader
            title='Needs you'
            meta={
              <>
                <DashboardSectionMetaHighlight>12 items</DashboardSectionMetaHighlight> awaiting your decision ·
                scoped to your authority · ethical walls applied
              </>
            }
          />

          <Stack spacing={2}>
            {QUEUE_ACTION_ITEMS.map(item => (
              <QueueActionCard key={item.id} item={item} />
            ))}
          </Stack>
        </Stack>

        <Stack spacing={2.5} sx={{ minWidth: 0 }}>
          <DashboardHomeTagline />
          <Card sx={dashboardSidebarCardSx}>
            <CardContent sx={{ p: { xs: 1.75, sm: 2 }, '&:last-child': { pb: { xs: 1.75, sm: 2 } } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, mb: 1.25 }}>At risk — your attention</Typography>
              <Stack
                spacing={1}
                divider={<Divider flexItem sx={{ borderColor: 'divider' }} />}
                sx={{ '& > .MuiStack-root': { py: 0.25 } }}
              >
                {AT_RISK_ITEMS.map(item => (
                  <Stack
                    key={item.project}
                    direction='row'
                    justifyContent='space-between'
                    alignItems='flex-start'
                    spacing={1.5}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ ...bodySmallSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.3 }}>
                        {item.project}
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.35, mt: 0.25 }}>
                        {item.subtitle}
                      </Typography>
                    </Box>
                    <Box sx={{ flexShrink: 0, textAlign: 'right' }}>
                      <Typography
                        sx={{
                          color: 'warning.dark',
                          fontFamily: DIH_FONT_FAMILY,
                          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.riskScore,
                          fontWeight: 700,
                          lineHeight: 1,
                        }}
                      >
                        {item.score.toFixed(1)}
                      </Typography>
                      <Typography
                        sx={{
                          color: 'text.secondary',
                          fontFamily: DIH_FONT_FAMILY,
                          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.riskLabel,
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          lineHeight: 1.2,
                          mt: 0.25,
                          textTransform: 'uppercase',
                        }}
                      >
                        {item.driver}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
              <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 1.25 }}>
                Overall risk = max of six dimensions. Driver shown.
              </Typography>
            </CardContent>
          </Card>

          <Card sx={dashboardSidebarCardSx}>
            <CardContent sx={{ p: { xs: 1.75, sm: 2 }, '&:last-child': { pb: { xs: 1.75, sm: 2 } } }}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, mb: 1.25 }}>Slipping milestones</Typography>
              <Stack
                spacing={1}
                divider={<Divider flexItem sx={{ borderColor: 'divider' }} />}
              >
                {SLIPPING_MILESTONES.map(item => (
                  <Box
                    key={item.project}
                    sx={{
                      alignItems: 'center',
                      columnGap: 1.5,
                      display: 'grid',
                      gridTemplateColumns: '52px minmax(0, 1fr) minmax(0, 1fr)',
                      minWidth: 0,
                      py: 0.25,
                      width: '100%',
                    }}
                  >
                    <Typography
                      sx={{
                        color: item.overdue ? colors.accent : colors.textSecondary,
                        fontFamily: DIH_FONT_FAMILY,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                        fontWeight: item.overdue ? 700 : 500,
                        lineHeight: 1.3,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.daysLabel}
                    </Typography>
                    <Typography
                      sx={{
                        color: 'text.primary',
                        fontFamily: DIH_FONT_FAMILY,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.body,
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        lineHeight: 1.3,
                        textTransform: 'uppercase',
                      }}
                    >
                      {item.project}
                    </Typography>
                    <Typography
                      sx={{
                        color: 'text.secondary',
                        fontFamily: DIH_FONT_FAMILY,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                        fontWeight: 400,
                        lineHeight: 1.3,
                        minWidth: 0,
                        textAlign: 'right',
                        wordBreak: 'break-word',
                      }}
                    >
                      {item.label}
                    </Typography>
                  </Box>
                ))}
              </Stack>
              <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 1.25 }}>
                Delivery flags from deal milestones (Days-to-Target &lt; 0 or at threshold).
              </Typography>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', pt: 0.5, width: '100%' }}>
        <Button
          variant='outlined'
          sx={{
            bgcolor: 'background.paper',
            borderColor: 'divider',
            borderRadius: '999px',
            boxShadow: theme.palette.mode === 'dark' ? 'none' : '0 1px 2px rgba(15, 23, 42, 0.04)',
            color: 'text.primary',
            fontFamily: DIH_FONT_FAMILY,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.button,
            fontWeight: 600,
            minHeight: 36,
            px: 3,
            py: 0.75,
            textTransform: 'none',
            '&:hover': {
              bgcolor: 'background.paper',
              borderColor: 'text.secondary',
            },
          }}
        >
          Show 8 more items in your queue
        </Button>
      </Box>

      <Stack spacing={{ xs: 3, md: 4 }} sx={{ width: '100%', minWidth: 0 }}>
        <DashboardSectionHeader
          title='Pipeline at a glance'
          description='across 3 verticals · Towers, Data Centres, Fibre — all stages · as of today'
        />

        <Box sx={kpiGridSx}>
          {PIPELINE_KPIS.map((kpi, index) => (
            <Card
              key={kpi.label}
              sx={{
                ...dashboardElevatedCardSx,
                borderTop: `4px solid ${kpiAccentColors[index] ?? colors.primary}`,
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
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Box>
          <DashboardSectionHeader
            title='Deals by stage'
            description='Diligence is your busiest stage right now'
          />
          <Box sx={{ ...pipelineStagesGridSx, mt: 1.5 }}>
            {PIPELINE_STAGES.map(stage => (
              <Card
                key={stage.label}
                sx={{
                  ...dashboardElevatedCardSx,
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  minWidth: 0,
                  borderColor: stage.mostActive ? colors.highlight : colors.divider,
                  boxShadow: stage.mostActive
                    ? `0 1px 3px rgba(15, 23, 42, 0.06), 0 0 0 1px ${colors.highlight}`
                    : theme.palette.mode === 'dark'
                      ? `0 0 0 1px ${colors.divider}`
                      : '0 1px 3px rgba(15, 23, 42, 0.06)',
                }}
              >
                <CardContent
                  sx={{
                    display: 'flex',
                    flex: 1,
                    flexDirection: 'column',
                    p: 1.5,
                    '&:last-child': { pb: 1.5 },
                  }}
                >
                  <Typography
                    sx={{
                      ...captionSx,
                      color: 'text.secondary',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      lineHeight: 1.3,
                      textTransform: 'uppercase',
                      wordBreak: 'break-word',
                    }}
                  >
                    {stage.label}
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
                    {stage.count}
                  </Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.5 }}>
                    {stage.value}
                  </Typography>
                  {stage.mostActive ? (
                    <Typography
                      sx={{
                        ...captionSx,
                        color: 'secondary.main',
                        fontWeight: 700,
                        lineHeight: 1.3,
                        mt: 'auto',
                        pt: 0.75,
                      }}
                    >
                      • MOST ACTIVE
                    </Typography>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        <Box>
          <DashboardSectionHeader
            title='Key deals by value'
            titleTone='petrol'
            description='top 6 by enterprise value · where they stand · risk & next milestone'
          />
          <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0, mt: 1.5, width: '100%' }}>
            <Box
              sx={{
                width: '100%',
                minWidth: 0,
                overflowX: 'auto',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              <StyledDataGrid
                rows={KEY_DEALS}
                columns={keyDealColumns}
                sx={keyDealsGridSx}
                rowHeight={44}
                columnHeaderHeight={36}
                autoHeight
                hideFooter
                disableRowSelectionOnClick
                disableColumnMenu
                disableColumnFilter
                disableColumnSelector
                getRowClassName={() => 'super-app-theme--active'}
              />
            </Box>
            <Box sx={{ bgcolor: colors.tableFooter, borderTop: `1px solid ${colors.divider}`, px: 2, py: 1.25 }}>
              <Typography sx={{ ...widgetMetaSx, color: 'text.secondary', lineHeight: 1.5, wordBreak: 'break-word' }}>
                Overall risk = max of six dimensions; elevated (≥ 4.0) shown in orange. Probability-weighted EV = gross EV × probability of close.{' '}
                <Box
                  component={NextLink}
                  href={paths.dashboard.hubDeals}
                  sx={{ color: 'primary.main', fontWeight: 700, textDecoration: 'none' }}
                >
                  See full pipeline →
                </Box>
              </Typography>
            </Box>
          </Card>
        </Box>
      </Stack>

      <Box sx={{ ...dashboardTwoColumnGridSx, alignItems: 'stretch' }}>
        <Stack spacing={1.5} sx={{ display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0 }}>
          <DashboardSectionHeader
            title='Recent decisions'
            meta='every change is logged — who, what, when, why'
            titleTone='petrol'
          />
          <Card sx={{ ...dashboardElevatedCardSx, display: 'flex', flex: 1, flexDirection: 'column', minWidth: 0 }}>
            <CardContent sx={{ '&:last-child': { pb: 2 }, display: 'flex', flex: 1, flexDirection: 'column', p: 2 }}>
              <Stack divider={<Divider sx={{ borderColor: 'divider' }} />} spacing={0}>
                {RECENT_DECISIONS.map(decision => (
                  <Stack
                    key={decision.auditId}
                    alignItems={{ sm: 'center' }}
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={{ xs: 0.25, sm: 1.25 }}
                    sx={{ opacity: decision.dimmed ? 0.55 : 1, py: 1 }}
                  >
                    <Typography sx={{ ...widgetLabelSx, color: 'text.secondary', flexShrink: 0, minWidth: 44 }}>
                      {decision.time}
                    </Typography>
                    <Typography sx={{ ...widgetBodySx, color: 'text.primary', flex: 1, minWidth: 0 }}>
                      {decision.actor ? (
                        <>
                          <Box component='span' sx={{ fontWeight: 700 }}>
                            {decision.actor}
                          </Box>{' '}
                          {decision.action} —{' '}
                          <Box component='span' sx={{ fontWeight: 700 }}>
                            {decision.project}
                          </Box>
                        </>
                      ) : (
                        <>
                          {decision.action} — {decision.project}
                        </>
                      )}
                    </Typography>
                    <Typography
                      sx={{
                        ...widgetMetaSx,
                        color: colors.faintText,
                        flexShrink: 0,
                        whiteSpace: { sm: 'nowrap' },
                        wordBreak: 'break-all',
                      }}
                    >
                      {decision.auditId}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Stack>

        <Stack spacing={1.5} sx={{ display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0 }}>
          <Typography sx={dashboardSidebarSectionTitleSx}>Investors</Typography>
          <Card sx={{ ...dashboardElevatedCardSx, display: 'flex', flex: 1, flexDirection: 'column', minWidth: 0 }}>
            <CardContent sx={{ '&:last-child': { pb: 2 }, display: 'flex', flex: 1, flexDirection: 'column', p: 2 }}>
              <Typography
                sx={{
                  ...captionSx,
                  color: 'primary.main',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                CAPITAL HEADLINE
              </Typography>
              <Stack spacing={1.25} sx={{ mt: 1.5 }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between'>
                  <Typography sx={{ ...widgetLabelSx, color: 'text.secondary' }}>Fund II committed</Typography>
                  <Typography sx={{ ...widgetBodySx, color: 'secondary.main', fontWeight: 700 }}>$1.40bn</Typography>
                </Stack>
                <Stack alignItems='center' direction='row' justifyContent='space-between'>
                  <Typography sx={{ ...widgetLabelSx, color: 'text.secondary' }}>Called to date</Typography>
                  <Typography sx={{ ...widgetBodySx, color: 'secondary.main', fontWeight: 700 }}>62%</Typography>
                </Stack>
                <Stack alignItems='center' direction='row' justifyContent='space-between'>
                  <Typography sx={{ ...widgetLabelSx, color: 'text.secondary' }}>Reports due (30d)</Typography>
                  <Typography sx={{ ...widgetBodySx, color: 'warning.dark', fontWeight: 700 }}>4 LPs</Typography>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      <Box
        sx={{
          bgcolor: 'primary.main',
          borderRadius: `${DASHBOARD_PAGE.cardRadius}px`,
          boxSizing: 'border-box',
          color: 'primary.contrastText',
          minWidth: 0,
          px: { xs: 2, sm: 3 },
          py: 1.75,
          width: '100%',
        }}
      >
        <Typography sx={{ ...widgetBodySx, color: 'primary.contrastText', lineHeight: 1.55, wordBreak: 'break-word' }}>
          <Box component='span' sx={{ fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            HOW THIS PAGE BEHAVES:
          </Box>{' '}
          Rules run first; the AI shows its confidence and reasons; anything uncertain is escalated to you, never guessed; and your decisions are final and
          logged. Nothing on this screen was acted on silently.
        </Typography>
      </Box>
    </DashboardPageShell>
  );
}
