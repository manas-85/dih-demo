'use client';

import { useEffect } from 'react';
import NextLink from 'next/link';
import { Box, Button, Card, CardContent, Divider, LinearProgress, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import type { GridColDef } from '@mui/x-data-grid-premium';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useChartColors } from 'src/lib/hooks/use-chart-colors';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { SeverityPill } from 'src/components/severity-pill';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { paths } from 'src/paths';
import {
  AT_RISK_ITEMS,
  KEY_DEALS,
  PIPELINE_KPIS,
  PIPELINE_STAGES,
  QUEUE_ACTION_ITEMS,
  RECENT_DECISIONS,
  SLIPPING_MILESTONES,
  type KeyDealRow,
  type QueueActionItem,
  type QueuePillTone,
} from './home-data';

const pageSectionGap = 2.5;

const twoColumnGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
  gap: pageSectionGap,
  width: '100%',
  minWidth: 0,
  alignItems: 'start',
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
  gap: { xs: 1, md: 1.5 },
  width: '100%',
  minWidth: 0,
} as const;

const kpiGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, minmax(0, 1fr))' },
  gap: 1.5,
  width: '100%',
  minWidth: 0,
} as const;

const sectionTitleSx = {
  fontSize: '13px',
  fontWeight: 800,
  letterSpacing: 0.6,
  textTransform: 'uppercase',
  color: 'text.primary',
} as const;

const bodyPrimarySx = {
  fontSize: '16px',
  lineHeight: 1.5,
} as const;

const bodySecondarySx = {
  fontSize: '14px',
  lineHeight: 1.57,
} as const;

const homePageSx = {
  pb: { xs: 3, md: 4 },
  pt: { xs: 1.5, md: 2 },
  px: { xs: 1.5, md: 2.5 },
  width: '100%',
  maxWidth: '100%',
  minWidth: 0,
  overflowX: 'hidden',
  boxSizing: 'border-box',
  '& .MuiTypography-body1': bodyPrimarySx,
  '& .MuiTypography-body2': bodySecondarySx,
  '& .MuiTypography-caption': bodySecondarySx,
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
          fontSize: '11px',
          fontWeight: 700,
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
        fontSize: '11px',
        fontWeight: 700,
      }}
    >
      {label}
    </SeverityPill>
  );
}

function QueueActionCard({ item }: { item: QueueActionItem }) {
  const theme = useTheme();

  return (
    <Card variant='outlined' sx={{ borderRadius: 2 }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
        <Stack spacing={1.5}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'flex-start' }}
            justifyContent='space-between'
            spacing={1}
          >
            <Stack direction='row' spacing={0.75} flexWrap='wrap' useFlexGap>
              {renderQueuePill(item.module, item.moduleTone, theme)}
              {renderQueuePill(item.priority, item.priorityTone, theme)}
            </Stack>
            {item.deadline ? (
              <Typography variant='caption' color='warning.dark' fontWeight={700} sx={{ whiteSpace: { sm: 'nowrap' } }}>
                {item.deadline}
              </Typography>
            ) : null}
          </Stack>

          <Typography variant='body1' fontWeight={700} sx={{ lineHeight: 1.35 }}>
            {item.title}
          </Typography>

          {item.confidence != null ? (
            <Stack spacing={0.75}>
              <Stack direction='row' alignItems='center' justifyContent='space-between' flexWrap='wrap' useFlexGap gap={0.75}>
                <Typography variant='caption' color='text.secondary' fontWeight={600}>
                  AI confidence
                </Typography>
                <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
                  <Typography variant='caption' fontWeight={700}>
                    {item.confidence}%
                  </Typography>
                  {item.escalated ? (
                    <SeverityPill
                      sx={{
                        color: 'warning.dark',
                        borderColor: 'warning.light',
                        backgroundColor: theme => alpha(theme.palette.warning.main, 0.12),
                        borderStyle: 'solid',
                        borderWidth: 1,
                        fontSize: '10px',
                        fontWeight: 700,
                      }}
                    >
                      ESCALATED — NEEDS YOUR CALL
                    </SeverityPill>
                  ) : null}
                </Stack>
              </Stack>
              <LinearProgress
                variant='determinate'
                value={item.confidence}
                sx={{
                  height: 6,
                  borderRadius: 1,
                  bgcolor: theme => (theme.palette.mode === 'dark' ? 'action.hover' : 'grey.200'),
                  '& .MuiLinearProgress-bar': { bgcolor: item.escalated ? 'warning.main' : 'primary.main', borderRadius: 1 },
                }}
              />
            </Stack>
          ) : null}

          {item.deterministicNote ? (
            <Typography variant='caption' color='text.secondary' fontWeight={600}>
              {item.deterministicNote}
            </Typography>
          ) : null}

          <Stack spacing={0.25}>
            <Typography variant='caption' color='text.secondary'>
              {item.source}
            </Typography>
            {item.authority ? (
              <Typography variant='caption' color='text.secondary'>
                {item.authority}
              </Typography>
            ) : null}
          </Stack>

          <Typography variant='caption' color='primary.main' fontWeight={600} sx={{ cursor: 'pointer' }}>
            ▸ Why this is here
          </Typography>

          <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
            {item.actions.map((action, index) => (
              <Button
                key={action}
                size='small'
                variant={index === 0 ? 'contained' : 'outlined'}
                color={index === 0 ? 'primary' : 'inherit'}
                sx={{ textTransform: 'none', fontWeight: 600, borderColor: index === 0 ? undefined : 'divider', color: index === 0 ? undefined : 'text.secondary' }}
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

const KEY_DEALS_TABLE_MIN_WIDTH = 1015;

const keyDealColumns: GridColDef<KeyDealRow>[] = [
  {
    field: 'deal',
    headerName: 'DEAL',
    width: 200,
    minWidth: 200,
    sortable: false,
    display: 'flex',
    align: 'left',
    renderCell: params => (
      <Box sx={{ minWidth: 0 }}>
        <Typography variant='body1' fontWeight={800} noWrap>
          {params.row.deal}
        </Typography>
        <Typography variant='body2' color='text.secondary' noWrap display='block'>
          {params.row.subtitle}
        </Typography>
      </Box>
    ),
  },
  {
    field: 'stage',
    headerName: 'STAGE',
    width: 150,
    minWidth: 150,
    sortable: false,
    display: 'flex',
    align: 'left',
    renderCell: params => (
      <Typography variant='body2' fontWeight={700} noWrap>
        {params.row.stage}
      </Typography>
    ),
  },
  {
    field: 'grossEv',
    headerName: 'GROSS EV',
    width: 105,
    minWidth: 105,
    sortable: false,
    display: 'flex',
    align: 'left',
    renderCell: params => (
      <Typography variant='body1' color='primary.main' fontWeight={600} noWrap>
        {params.row.grossEv}
      </Typography>
    ),
  },
  {
    field: 'probWtdEv',
    headerName: 'PROB-WTD EV',
    width: 115,
    minWidth: 115,
    sortable: false,
    display: 'flex',
    align: 'left',
    renderCell: params => (
      <Typography variant='body1' color='primary.main' fontWeight={600} noWrap>
        {params.row.probWtdEv}
      </Typography>
    ),
  },
  {
    field: 'closeProb',
    headerName: 'CLOSE PROB.',
    width: 110,
    minWidth: 110,
    sortable: false,
    display: 'flex',
    align: 'left',
  },
  {
    field: 'overallRisk',
    headerName: 'OVERALL RISK',
    width: 115,
    minWidth: 115,
    sortable: false,
    display: 'flex',
    align: 'right',
    headerAlign: 'right',
    renderCell: params => (
      <Typography variant='body1' fontWeight={700} color={params.row.overallRisk >= 4 ? 'warning.dark' : 'text.primary'}>
        {params.row.overallRisk.toFixed(1)}
      </Typography>
    ),
  },
  {
    field: 'nextMilestone',
    headerName: 'NEXT MILESTONE',
    width: 220,
    minWidth: 220,
    sortable: false,
    display: 'flex',
    align: 'left',
    renderCell: params => (
      <Box sx={{ minWidth: 0 }}>
        <Typography variant='body1' component='span' noWrap>
          {params.row.nextMilestone}
        </Typography>
        <Typography
          variant='body2'
          component='span'
          color={params.row.milestoneOverdue ? 'warning.dark' : 'text.secondary'}
          fontWeight={params.row.milestoneOverdue ? 700 : 400}
          sx={{ ml: 0.5 }}
          noWrap
        >
          · {params.row.milestoneDays}
        </Typography>
      </Box>
    ),
  },
];

export default function HomePage() {
  const isMounted = useMounted();
  const { setComponent, clearComponent } = useUI<UiContextType>();
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const kpiAccentColors = useChartColors(PIPELINE_KPIS.length);

  useEffect(() => {
    if (!isMounted()) return;

    if (lgUp) {
      setComponent(
        <NavInfo title='Good morning, Sara.' showProjectInfo={true} subTitle="Executive view — the AI has surfaced what it isn't sure about. You decide." />
      );
      return;
    }

    clearComponent();
  }, [clearComponent, isMounted, lgUp, setComponent]);

  return (
    <Stack spacing={pageSectionGap} sx={homePageSx}>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: 'divider',
        }}
      />
      {!lgUp ? (
        <Box sx={{ minWidth: 0 }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.25 }}>
            Good morning, Sara.
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            Executive view — the AI has surfaced what it isn&apos;t sure about. You decide.
          </Typography>
        </Box>
      ) : null}

      <Box sx={twoColumnGridSx}>
        <Stack spacing={2} sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, alignItems: { sm: 'center' }, flexWrap: 'wrap' }}>
            <Typography sx={sectionTitleSx}>Needs you</Typography>
            <Typography variant='body2' color='text.secondary'>
              <Box component='span' sx={{ color: 'warning.dark', fontWeight: 700 }}>
                12 items
              </Box>{' '}
              awaiting your decision · scoped to your authority · ethical walls applied
            </Typography>
          </Box>

          <Stack spacing={1.5}>
            {QUEUE_ACTION_ITEMS.map(item => (
              <QueueActionCard key={item.id} item={item} />
            ))}
          </Stack>

          <Button
            variant='outlined'
            color='primary'
            sx={{
              alignSelf: { xs: 'stretch', sm: 'flex-start' },
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            Show 8 more items in your queue
          </Button>
        </Stack>

        <Stack spacing={2} sx={{ minWidth: 0 }}>
          <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ letterSpacing: 0.8 }}>
            AI ASSISTS · HUMAN DECIDES
          </Typography>
          <Card variant='outlined' sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>At risk — your attention</Typography>
              <Stack spacing={1.5} divider={<Divider flexItem />}>
                {AT_RISK_ITEMS.map(item => (
                  <Stack
                    key={item.project}
                    direction={{ xs: 'column', sm: 'row' }}
                    justifyContent='space-between'
                    alignItems={{ xs: 'flex-start', sm: 'flex-start' }}
                    spacing={{ xs: 0.75, sm: 2 }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant='body1' fontWeight={800}>
                        {item.project}
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {item.subtitle}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: { xs: 'left', sm: 'right' }, flexShrink: 0 }}>
                      <Typography variant='h5' fontWeight={800} color='warning.dark' lineHeight={1}>
                        {item.score.toFixed(1)}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' fontWeight={700}>
                        {item.driver}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
              <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 1.5 }}>
                Overall risk = max of six dimensions. Driver shown.
              </Typography>
            </CardContent>
          </Card>

          <Card variant='outlined' sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>Slipping milestones</Typography>
              <Stack spacing={1.25}>
                {SLIPPING_MILESTONES.map(item => (
                  <Stack
                    key={item.project}
                    direction={{ xs: 'column', sm: 'row' }}
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    spacing={{ xs: 0.25, sm: 1.5 }}
                    sx={{ minWidth: 0 }}
                  >
                    <Stack direction='row' spacing={1.5} alignItems='center' sx={{ minWidth: 0 }}>
                      <Typography
                        variant='caption'
                        fontWeight={700}
                        color={item.overdue ? 'warning.dark' : 'text.secondary'}
                        sx={{ minWidth: 56, flexShrink: 0 }}
                      >
                        {item.daysLabel}
                      </Typography>
                      <Typography variant='body1' fontWeight={800} sx={{ flexShrink: 0 }}>
                        {item.project}
                      </Typography>
                    </Stack>
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      sx={{ minWidth: 0, pl: { xs: 0, sm: 0 }, wordBreak: 'break-word' }}
                    >
                      {item.label}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
              <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 1.5 }}>
                Delivery flags from deal milestones (Days-to-Target &lt; 0 or at threshold).
              </Typography>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      <Stack spacing={pageSectionGap} sx={{ width: '100%', minWidth: 0 }}>
        <Box>
          <Typography sx={sectionTitleSx}>Pipeline at a glance</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            Diligence is your busiest stage right now
          </Typography>
        </Box>

        <Box sx={kpiGridSx}>
          {PIPELINE_KPIS.map((kpi, index) => (
            <Card
              key={kpi.label}
              variant='outlined'
              sx={{
                borderRadius: 2,
                borderTop: theme => `3px solid ${kpiAccentColors[index] ?? theme.palette.primary.main}`,
                height: '100%',
              }}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ letterSpacing: 0.4 }}>
                  {kpi.label}
                </Typography>
                <Typography variant='h4' fontWeight={800} sx={{ mt: 0.5, lineHeight: 1.1, fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
                  {kpi.value}
                </Typography>
                <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.75 }}>
                  {kpi.subtitle}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Box>
          <Typography variant='body1' fontWeight={800} sx={{ mb: 1 }}>
            Deals by stage
          </Typography>
          <Box sx={pipelineStagesGridSx}>
            {PIPELINE_STAGES.map(stage => (
              <Card
                key={stage.label}
                variant='outlined'
                sx={{
                  borderRadius: 2,
                  minWidth: 0,
                  height: '100%',
                  borderColor: stage.mostActive ? 'primary.main' : 'divider',
                  boxShadow: stage.mostActive ? theme => `0 0 0 1px ${theme.palette.primary.main}` : undefined,
                }}
              >
                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                  {stage.mostActive ? (
                    <Typography variant='caption' color='primary.main' fontWeight={700} sx={{ display: 'block', mb: 0.5 }}>
                      • MOST ACTIVE
                    </Typography>
                  ) : (
                    <Box sx={{ height: 18 }} />
                  )}
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    fontWeight={700}
                    sx={{ letterSpacing: 0.3, lineHeight: 1.3, display: 'block', wordBreak: 'break-word' }}
                  >
                    {stage.label}
                  </Typography>
                  <Typography variant='h6' fontWeight={800} sx={{ lineHeight: 1.2, fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
                    {stage.count}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {stage.value}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        <Card variant='outlined' sx={{ borderRadius: 2, width: '100%', minWidth: 0 }}>
          <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant='body1' fontWeight={800}>
              Key deals by value
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              top 6 by enterprise value · where they stand · risk &amp; next milestone
            </Typography>
          </Box>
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
              sx={{
                ...dataGridStylesListView,
                minWidth: KEY_DEALS_TABLE_MIN_WIDTH,
                border: 'none',
                '& .MuiDataGrid-cell': { fontSize: '16px', display: 'flex', alignItems: 'center' },
                '& .MuiDataGrid-columnHeader': { display: 'flex', alignItems: 'center' },
                '& .MuiDataGrid-columnHeaderTitle': { fontSize: '14px', overflow: 'visible', textOverflow: 'clip' },
              }}
              autoHeight
              hideFooter
              disableRowSelectionOnClick
              disableColumnMenu
              disableColumnFilter
              disableColumnSelector
              getRowClassName={() => 'super-app-theme--active'}
            />
          </Box>
          <Box sx={{ px: 2, py: 1.25, bgcolor: 'action.hover', borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant='caption' color='text.secondary' sx={{ wordBreak: 'break-word' }}>
              Overall risk = max of six dimensions; elevated (≥ 4.0) shown in orange. Probability-weighted EV = gross EV × probability of close.{' '}
              <Box component={NextLink} href={paths.dashboard.hubDeals} sx={{ color: 'primary.main', fontWeight: 700, textDecoration: 'none' }}>
                See full pipeline →
              </Box>
            </Typography>
          </Box>
        </Card>
      </Stack>

      <Box sx={{ ...twoColumnGridSx, alignItems: 'stretch' }}>
        <Card variant='outlined' sx={{ borderRadius: 2, minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', '&:last-child': { pb: 2 } }}>
            <Stack direction='row' alignItems='baseline' spacing={1} flexWrap='wrap' useFlexGap sx={{ mb: 1.5, minWidth: 0 }}>
              <Typography sx={sectionTitleSx}>Recent decisions</Typography>
              <Typography variant='caption' color='text.secondary' sx={{ minWidth: 0 }}>
                every change is logged — who, what, when, why
              </Typography>
            </Stack>
            <Stack spacing={0} divider={<Divider />}>
              {RECENT_DECISIONS.map(decision => (
                <Stack
                  key={decision.auditId}
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={{ xs: 0.25, sm: 1.5 }}
                  alignItems={{ sm: 'center' }}
                  sx={{ py: 1.25, opacity: decision.dimmed ? 0.55 : 1 }}
                >
                  <Typography variant='body2' color='text.secondary' sx={{ minWidth: 48 }}>
                    {decision.time}
                  </Typography>
                  <Typography variant='body1' sx={{ flex: 1 }}>
                    {decision.actor ? (
                      <>
                        <Box component='span' fontWeight={700}>
                          {decision.actor}
                        </Box>{' '}
                        {decision.action} — {decision.project}
                      </>
                    ) : (
                      <>
                        {decision.action} — {decision.project}
                      </>
                    )}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' sx={{ whiteSpace: { xs: 'normal', sm: 'nowrap' }, wordBreak: 'break-all' }}>
                    {decision.auditId}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>

        <Card variant='outlined' sx={{ borderRadius: 2, minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', '&:last-child': { pb: 2 } }}>
            <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>Investors</Typography>
            <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ letterSpacing: 0.4 }}>
              CAPITAL HEADLINE
            </Typography>
            <Stack spacing={1.25} sx={{ mt: 1.5 }}>
              <Stack direction='row' justifyContent='space-between' alignItems='center'>
                <Typography variant='body2' color='text.secondary'>
                  Fund II committed
                </Typography>
                <Typography variant='body1' fontWeight={800}>
                  $1.40bn
                </Typography>
              </Stack>
              <Stack direction='row' justifyContent='space-between' alignItems='center'>
                <Typography variant='body2' color='text.secondary'>
                  Called to date
                </Typography>
                <Typography variant='body1' fontWeight={800}>
                  62%
                </Typography>
              </Stack>
              <Stack direction='row' justifyContent='space-between' alignItems='center'>
                <Typography variant='body2' color='text.secondary'>
                  Reports due (30d)
                </Typography>
                <Typography variant='body1' fontWeight={800} color='warning.dark'>
                  4 LPs
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <Box
        sx={{
          borderRadius: 2,
          px: { xs: 1.5, sm: 2.5 },
          py: { xs: 1.5, sm: 2 },
          bgcolor: 'primary.main',
          color: 'common.white',
          width: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <Typography variant='body1' sx={{ lineHeight: 1.6, wordBreak: 'break-word', color: 'common.white' }}>
          <Box component='span' fontWeight={800}>
            HOW THIS PAGE BEHAVES:
          </Box>{' '}
          Rules run first; the AI shows its confidence and reasons; anything uncertain is escalated to you, never guessed; and your decisions are final and
          logged. Nothing on this screen was acted on silently.
        </Typography>
      </Box>
    </Stack>
  );
}
