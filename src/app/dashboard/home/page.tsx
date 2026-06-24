'use client';

import { useEffect } from 'react';
import NextLink from 'next/link';
import { Box, Button, Card, CardContent, Divider, LinearProgress, Stack, Typography, useMediaQuery } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import type { GridColDef } from '@mui/x-data-grid-premium';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { SeverityPill } from 'src/components/severity-pill';
import { StyledDataGrid, convertHexToRGBA } from 'src/custom-components/reusable-functions/functions';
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
  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
  gap: 1,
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
  pb: 4,
  pt: 2,
  px: { xs: 1.5, md: 2.5 },
  width: '100%',
  maxWidth: '100%',
  minWidth: 0,
  overflowX: 'clip',
  boxSizing: 'border-box',
  '& .MuiTypography-body1': bodyPrimarySx,
  '& .MuiTypography-body2': bodySecondarySx,
  '& .MuiTypography-caption': bodySecondarySx,
} as const;

function renderQueuePill(label: string, tone: QueuePillTone, color?: string) {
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

  const accent = color ?? '#0F172A';
  return (
    <SeverityPill
      sx={theme => ({
        color: accent,
        backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(accent, 12),
        borderColor: accent,
        borderStyle: 'solid',
        borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
        fontSize: '11px',
        fontWeight: 700,
      })}
    >
      {label}
    </SeverityPill>
  );
}

function QueueActionCard({ item }: { item: QueueActionItem }) {
  return (
    <Card variant='outlined' sx={{ borderRadius: 2 }}>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack spacing={1.5}>
          <Stack direction='row' alignItems='flex-start' justifyContent='space-between' spacing={2}>
            <Stack direction='row' spacing={0.75} flexWrap='wrap' useFlexGap>
              {renderQueuePill(item.module, item.moduleTone)}
              {renderQueuePill(item.priority, item.priorityTone, item.priorityColor)}
            </Stack>
            {item.deadline ? (
              <Typography variant='caption' color='warning.dark' fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                {item.deadline}
              </Typography>
            ) : null}
          </Stack>

          <Typography variant='body1' fontWeight={700} sx={{ lineHeight: 1.35 }}>
            {item.title}
          </Typography>

          {item.confidence != null ? (
            <Stack spacing={0.75}>
              <Stack direction='row' alignItems='center' justifyContent='space-between'>
                <Typography variant='caption' color='text.secondary' fontWeight={600}>
                  AI confidence
                </Typography>
                <Stack direction='row' spacing={1} alignItems='center'>
                  <Typography variant='caption' fontWeight={700}>
                    {item.confidence}%
                  </Typography>
                  {item.escalated ? (
                    <SeverityPill
                      sx={{
                        color: '#EA580C',
                        borderColor: '#FDBA74',
                        backgroundColor: '#FFF7ED',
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
                  bgcolor: 'grey.200',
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
                sx={{ textTransform: 'none', fontWeight: 600, borderColor: index === 0 ? undefined : 'divider' }}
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

const keyDealColumns: GridColDef<KeyDealRow>[] = [
  {
    field: 'deal',
    headerName: 'DEAL',
    flex: 1.25,
    minWidth: 140,
    sortable: false,
    display: 'flex',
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
    flex: 0.9,
    minWidth: 100,
    sortable: false,
    renderCell: params => (
      <Typography variant='body2' fontWeight={700}>
        {params.row.stage}
      </Typography>
    ),
  },
  {
    field: 'grossEv',
    headerName: 'GROSS EV',
    flex: 0.7,
    minWidth: 84,
    sortable: false,
    renderCell: params => (
      <Typography variant='body1' color='primary.main' fontWeight={600}>
        {params.row.grossEv}
      </Typography>
    ),
  },
  {
    field: 'probWtdEv',
    headerName: 'PROB-WTD EV',
    flex: 0.8,
    minWidth: 100,
    sortable: false,
    renderCell: params => (
      <Typography variant='body1' color='primary.main' fontWeight={600}>
        {params.row.probWtdEv}
      </Typography>
    ),
  },
  {
    field: 'closeProb',
    headerName: 'CLOSE PROB.',
    flex: 0.7,
    minWidth: 84,
    sortable: false,
  },
  {
    field: 'overallRisk',
    headerName: 'OVERALL RISK',
    flex: 0.75,
    minWidth: 100,
    sortable: false,
    display: 'flex',
    renderCell: params => (
      <Typography variant='body1' fontWeight={700} color={params.row.overallRisk >= 4 ? 'warning.dark' : 'text.primary'}>
        {params.row.overallRisk.toFixed(1)}
      </Typography>
    ),
  },
  {
    field: 'nextMilestone',
    headerName: 'NEXT MILESTONE',
    flex: 1,
    minWidth: 128,
    sortable: false,
    renderCell: params => (
      <>
        <Typography variant='body1' component='span'>
          {params.row.nextMilestone}
        </Typography>
        <Typography
          variant='body2'
          component='span'
          color={params.row.milestoneOverdue ? 'warning.dark' : 'text.secondary'}
          fontWeight={params.row.milestoneOverdue ? 700 : 400}
          sx={{ ml: 0.5 }}
        >
          · {params.row.milestoneDays}
        </Typography>
      </>
    ),
  },
];

export default function HomePage() {
  const isMounted = useMounted();
  const { setComponent, clearComponent } = useUI<UiContextType>();
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));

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
          borderBottomColor: theme => (theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2'),
        }}
      />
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

          <Button variant='outlined' sx={{ alignSelf: 'flex-start', textTransform: 'none', fontWeight: 600 }}>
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
                  <Stack key={item.project} direction='row' justifyContent='space-between' alignItems='flex-start' spacing={2}>
                    <Box>
                      <Typography variant='body1' fontWeight={800}>
                        {item.project}
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {item.subtitle}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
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
                  <Stack key={item.project} direction='row' alignItems='center' spacing={1.5} sx={{ minWidth: 0 }}>
                    <Typography
                      variant='caption'
                      fontWeight={700}
                      color={item.overdue ? 'warning.dark' : 'text.secondary'}
                      sx={{ minWidth: 56, flexShrink: 0 }}
                    >
                      {item.daysLabel}
                    </Typography>
                    <Typography variant='body1' fontWeight={800} sx={{ minWidth: 72, flexShrink: 0 }}>
                      {item.project}
                    </Typography>
                    <Typography variant='body2' color='text.secondary' noWrap sx={{ minWidth: 0 }}>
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
          {PIPELINE_KPIS.map(kpi => (
            <Card
              key={kpi.label}
              variant='outlined'
              sx={{
                borderRadius: 2,
                borderTop: `3px solid ${kpi.accent}`,
                height: '100%',
              }}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ letterSpacing: 0.4 }}>
                  {kpi.label}
                </Typography>
                <Typography variant='h4' fontWeight={800} sx={{ mt: 0.5, lineHeight: 1.1 }}>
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
                  <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ letterSpacing: 0.3, lineHeight: 1.3, display: 'block' }}>
                    {stage.label}
                  </Typography>
                  <Typography variant='h6' fontWeight={800} sx={{ lineHeight: 1.2 }}>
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

        <Card variant='outlined' sx={{ borderRadius: 2, overflow: 'hidden', width: '100%', minWidth: 0 }}>
          <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant='body1' fontWeight={800}>
              Key deals by value
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              top 6 by enterprise value · where they stand · risk &amp; next milestone
            </Typography>
          </Box>
          <Box sx={{ width: '100%', minWidth: 0, overflowX: 'auto' }}>
            <StyledDataGrid
              rows={KEY_DEALS}
              columns={keyDealColumns}
              sx={{
                ...dataGridStylesListView,
                width: '100%',
                '& .MuiDataGrid-root': { minWidth: 0 },
                '& .MuiDataGrid-cell': { fontSize: '16px' },
                '& .MuiDataGrid-columnHeaderTitle': { fontSize: '14px' },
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
          <Box sx={{ px: 2, py: 1.25, bgcolor: 'grey.50', borderTop: '1px solid', borderColor: 'divider' }}>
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
                  <Typography variant='caption' color='text.secondary' sx={{ whiteSpace: 'nowrap' }}>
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
          px: 2.5,
          py: 2,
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
