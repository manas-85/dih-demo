'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import NextLink from 'next/link';
import {
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Divider,
  LinearProgress,
  Link,
  Stack,
  Tab,
  Tabs,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';

import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { WorkbenchDealDetail, WorkbenchDealTab } from './workbench-deal-detail-data';
import { WorkbenchDealAuditTab } from './workbench-deal-audit-tab';
import { WorkbenchDealDataRoomTab } from './workbench-deal-data-room-tab';
import { WorkbenchDealDiligenceTab } from './workbench-deal-diligence-tab';
import { WorkbenchDealIcMemoTab } from './workbench-deal-ic-memo-tab';
import { WorkbenchDealOrchestratorTab } from './workbench-deal-orchestrator-tab';
import { parseDiligenceSubTab, parseWorkbenchDealTab } from './workbench-deal-navigation';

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

const twoColumnSx = {
  display: 'grid',
  gap: 1.25,
  gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.1fr) minmax(0, 0.9fr)' },
  width: '100%',
  minWidth: 0,
} as const;

const DEAL_TABS: { value: WorkbenchDealTab; label: string; badge?: number }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'orchestrator', label: 'Orchestrator' },
  { value: 'data-room', label: 'Data Room' },
  { value: 'diligence', label: 'Diligence', badge: 39 },
  { value: 'ic-memo', label: 'IC Memo' },
  { value: 'audit', label: 'Audit' },
];

function MetaChip({ label }: { label: string }) {
  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '999px',
        color: 'text.secondary',
        fontFamily: DIH_FONT_FAMILY,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
        fontWeight: 600,
        px: 1,
        py: 0.25,
      }}
    >
      {label}
    </Box>
  );
}

function ProgressRow({
  label,
  progress,
  completed,
  total,
  accent,
  track,
}: {
  label: string;
  progress: number;
  completed: number;
  total: number;
  accent: string;
  track: string;
}) {
  return (
    <Stack alignItems='center' direction='row' spacing={1.25} sx={{ minWidth: 0, width: '100%' }}>
      <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, minWidth: 108, fontWeight: 600 }}>
        {label}
      </Typography>
      <LinearProgress
        variant='determinate'
        value={progress}
        sx={{
          borderRadius: 999,
          flex: 1,
          height: 5,
          bgcolor: track,
          minWidth: 0,
          '& .MuiLinearProgress-bar': { bgcolor: accent, borderRadius: 999 },
        }}
      />
      <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, fontWeight: 700, minWidth: 34 }}>
        {progress}%
      </Typography>
      <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, minWidth: 38, textAlign: 'right' }}>
        {completed}/{total}
      </Typography>
    </Stack>
  );
}

export function WorkbenchDealDetailView({ detail }: { detail: WorkbenchDealDetail }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<WorkbenchDealTab>(
    () => parseWorkbenchDealTab(searchParams.get('tab')) ?? 'overview'
  );
  const initialDiligenceSubTab = parseDiligenceSubTab(searchParams.get('subTab'));

  return (
    <DashboardPageShell search={false}>
      <Breadcrumbs
        aria-label='deal breadcrumb'
        separator={
          <Typography component='span' sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1 }}>
            /
          </Typography>
        }
        sx={{
          '& .MuiBreadcrumbs-ol': {
            alignItems: 'center',
            flexWrap: 'nowrap',
          },
          '& .MuiBreadcrumbs-li': {
            alignItems: 'center',
            display: 'inline-flex',
          },
          '& .MuiBreadcrumbs-separator': {
            mx: 0.5,
          },
        }}
      >
        <Link
          component={NextLink}
          href={paths.dashboard.diligenceWorkbenchHome}
          sx={{
            ...captionSx,
            alignItems: 'center',
            color: 'text.secondary',
            display: 'inline-flex',
            lineHeight: 1,
            textDecoration: 'none',
          }}
          underline='hover'
        >
          Deals
        </Link>
        <Typography
          component='span'
          sx={{ ...captionSx, color: 'primary.main', fontWeight: 700, lineHeight: 1 }}
        >
          {detail.deal}
        </Typography>
      </Breadcrumbs>

      <Stack
        alignItems={{ xs: 'stretch', md: 'flex-start' }}
        direction={{ xs: 'column', md: 'row' }}
        justifyContent='space-between'
        spacing={1.5}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            {detail.deal}
          </Typography>
          <Stack direction='row' flexWrap='wrap' gap={0.75} sx={{ mt: 1 }} useFlexGap>
            <MetaChip label={detail.sector} />
            <MetaChip label={detail.region} />
            <MetaChip label={`MNPI Wall ${detail.mnpiWall}`} />
          </Stack>
          <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, mt: 1 }}>
            Lead:{' '}
            <Box component='span' sx={{ color: 'text.primary', fontWeight: 700 }}>
              {detail.lead}
            </Box>{' '}
            · Members: {detail.members} · GC: {detail.gc}
          </Typography>
        </Box>
        <Box sx={{ flexShrink: 0, textAlign: { xs: 'left', md: 'right' } }}>
          <SeverityPill
            sx={{
              border: '1px solid',
              borderColor: 'primary.main',
              color: 'primary.main',
              backgroundColor: alpha(colors.primary, 0.08),
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
              fontWeight: 700,
              letterSpacing: '0.04em',
              px: 1,
              py: 0.25,
            }}
          >
            {detail.stageLabel}
          </SeverityPill>
          <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.75 }}>
            IC scheduled{' '}
            <Box component='span' sx={{ color: 'warning.dark', fontWeight: 700 }}>
              {detail.icDate}
            </Box>{' '}
            {detail.icDaysLabel}
          </Typography>
        </Box>
      </Stack>

      <Tabs
        onChange={(_, value: WorkbenchDealTab) => setActiveTab(value)}
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          minHeight: 40,
          '& .MuiTab-root': {
            fontFamily: DIH_FONT_FAMILY,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
            fontWeight: 600,
            letterSpacing: '0.02em',
            minHeight: 40,
            px: 1.5,
            textTransform: 'none',
          },
        }}
        value={activeTab}
      >
        {DEAL_TABS.map(tab => (
          <Tab
            key={tab.value}
            label={
              tab.badge ? (
                <Stack alignItems='center' direction='row' spacing={0.75}>
                  <span>{tab.label}</span>
                  <Box
                    component='span'
                    sx={{
                      bgcolor: alpha(theme.palette.warning.dark, 0.12),
                      borderRadius: '999px',
                      color: 'warning.dark',
                      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                      fontWeight: 700,
                      px: 0.75,
                      py: 0.15,
                    }}
                  >
                    {detail.diligenceCount}
                  </Box>
                </Stack>
              ) : (
                tab.label
              )
            }
            value={tab.value}
          />
        ))}
      </Tabs>

      {activeTab === 'overview' ? (
        <Stack spacing={1.5}>
          <Box sx={kpiGridSx}>
            {Object.entries(detail.kpis).map(([key, kpi]) => (
              <Card key={key} sx={{ ...dashboardElevatedCardSx, borderTop: '4px solid', borderTopColor: kpi.accent }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {key === 'ddProgress'
                      ? 'DD Progress'
                      : key === 'documents'
                        ? 'Documents'
                        : key === 'awaitingReview'
                          ? 'Awaiting Your Review'
                          : 'Eval Pass Rate'}
                  </Typography>
                  <Typography sx={{ color: 'primary.main', fontFamily: DIH_FONT_FAMILY, fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue, fontWeight: 700, lineHeight: 1.1, mt: 0.75 }}>
                    {kpi.value}
                  </Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75 }}>
                    {kpi.sub}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>

          <Box sx={twoColumnSx}>
            <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mb: 1.5 }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
                    DD progress by section
                  </Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary' }}>Click a function to expand its tasks ›</Typography>
                </Stack>
                <Stack spacing={1.1}>
                  {detail.ddSections.map(section => (
                    <ProgressRow
                      key={section.label}
                      accent={colors.primary}
                      completed={section.completed}
                      label={section.label}
                      progress={section.progress}
                      total={section.total}
                      track={colors.progressTrack}
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mb: 1.5 }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
                    Awaiting your review · {detail.reviewItems.length}
                  </Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary' }}>Bulk-approve disabled (by design)</Typography>
                </Stack>
                <Stack spacing={1.25}>
                  {detail.reviewItems.map(item => (
                    <Box
                      key={item.id}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderLeft: `3px solid ${theme.palette.warning.dark}`,
                        borderRadius: '8px',
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: 112,
                        p: 1.5,
                      }}
                    >
                      <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.35 }}>
                        {item.title}
                      </Typography>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.5 }}>{item.meta}</Typography>
                      {item.links ? (
                        <Stack direction='row' flexWrap='wrap' gap={0.75} sx={{ mt: 1 }} useFlexGap>
                          {item.links.map(link => (
                            <Box
                              key={link}
                              sx={{
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: '6px',
                                color: 'primary.main',
                                fontFamily: DIH_FONT_FAMILY,
                                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                                fontWeight: 600,
                                px: 0.75,
                                py: 0.25,
                              }}
                            >
                              {link}
                            </Box>
                          ))}
                        </Stack>
                      ) : null}
                      <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mt: 'auto', pt: 1.25 }}>
                        <SeverityPill
                          sx={{
                            backgroundColor:
                              item.statusTone === 'warning'
                                ? alpha(theme.palette.warning.dark, 0.12)
                                : alpha(colors.primary, 0.1),
                            border: 'none',
                            color: item.statusTone === 'warning' ? 'warning.dark' : 'primary.main',
                            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                            fontWeight: 700,
                            px: 0.75,
                            py: 0.25,
                          }}
                        >
                          {item.status}
                        </SeverityPill>
                        <Typography sx={{ ...captionSx, color: 'primary.main', cursor: 'pointer', fontWeight: 700 }}>
                          Open ›
                        </Typography>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Box>

          <Box sx={twoColumnSx}>
            <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mb: 1.25 }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>Where it&apos;s stuck</Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary' }}>Bottleneck</Typography>
                </Stack>
                <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.55 }}>
                  {detail.stuckSummary}
                </Typography>
                <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 700, letterSpacing: '0.06em', mt: 2, textTransform: 'uppercase' }}>
                  Lowest-progress workstreams
                </Typography>
                <Stack spacing={1} sx={{ mt: 1 }}>
                  {detail.lowestWorkstreams.map(section => (
                    <ProgressRow
                      key={section.label}
                      accent={colors.accent}
                      completed={section.completed}
                      label={section.label}
                      progress={section.progress}
                      total={section.total}
                      track={colors.progressTrack}
                    />
                  ))}
                </Stack>
                <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 1.5 }}>{detail.stuckFooter}</Typography>
              </CardContent>
            </Card>

            <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mb: 1.25 }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
                    Risk register · 6 dimensions
                  </Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary' }}>Overall {detail.overallRisk}</Typography>
                </Stack>
                <Stack spacing={1}>
                  {detail.risks.map(risk => (
                    <Stack key={risk.label} alignItems='center' direction='row' spacing={1.25}>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, minWidth: 92, fontWeight: 600 }}>
                        {risk.label}
                      </Typography>
                      <LinearProgress
                        variant='determinate'
                        value={(risk.score / 5) * 100}
                        sx={{
                          borderRadius: 999,
                          flex: 1,
                          height: 5,
                          bgcolor: colors.progressTrack,
                          '& .MuiLinearProgress-bar': {
                            bgcolor: risk.level === 'SEVERE' || risk.level === 'HIGH' ? colors.accent : colors.primary,
                            borderRadius: 999,
                          },
                        }}
                      />
                      <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, fontWeight: 700, minWidth: 28 }}>
                        {risk.score}/5
                      </Typography>
                      <Typography
                        sx={{
                          ...captionSx,
                          color: risk.level === 'SEVERE' || risk.level === 'HIGH' ? 'warning.dark' : 'primary.main',
                          flexShrink: 0,
                          fontWeight: 700,
                          minWidth: 64,
                          textAlign: 'right',
                        }}
                      >
                        {risk.level}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Box>

          <Card sx={{ ...dashboardElevatedCardSx, border: '1px solid', borderColor: alpha(colors.primary, 0.2) }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Stack alignItems={{ xs: 'flex-start', md: 'center' }} direction={{ xs: 'column', md: 'row' }} justifyContent='space-between' spacing={1.5}>
                <Box>
                  <Typography sx={{ ...captionSx, color: 'primary.main', fontWeight: 700 }}>Start with the Orchestrator</Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, mt: 0.5, maxWidth: 720 }}>
                    Ask questions, run agents, and review outputs in context — scoped to <Box component='span' sx={{ fontWeight: 700 }}>{detail.deal}</Box> and your MNPI wall.
                  </Typography>
                </Box>
                <Button
                  onClick={() => setActiveTab('orchestrator')}
                  sx={{
                    ...actionButtonSx,
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'primary.main',
                    color: 'primary.main',
                    '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.dark', color: 'primary.dark' },
                  }}
                  variant='outlined'
                >
                  Open Orchestrator ›
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      ) : activeTab === 'orchestrator' ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: { xs: 'calc(100dvh - 268px)', md: 'calc(100dvh - 312px)' },
            mb: -2,
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          <WorkbenchDealOrchestratorTab detail={detail} />
        </Box>
      ) : activeTab === 'data-room' ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: { xs: 'calc(100dvh - 268px)', md: 'calc(100dvh - 312px)' },
            mb: -2,
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          <WorkbenchDealDataRoomTab detail={detail} />
        </Box>
      ) : activeTab === 'diligence' ? (
        <WorkbenchDealDiligenceTab detail={detail} initialSubTab={initialDiligenceSubTab ?? undefined} />
      ) : activeTab === 'audit' ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: { xs: 'calc(100dvh - 268px)', md: 'calc(100dvh - 312px)' },
            mb: -2,
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          <WorkbenchDealAuditTab detail={detail} />
        </Box>
      ) : activeTab === 'ic-memo' ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: { xs: 'calc(100dvh - 268px)', md: 'calc(100dvh - 312px)' },
            mb: -2,
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          <WorkbenchDealIcMemoTab detail={detail} />
        </Box>
      ) : (
        <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
          <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
            <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
              {DEAL_TABS.find(tab => tab.value === activeTab)?.label} view coming soon.
            </Typography>
          </CardContent>
        </Card>
      )}
    </DashboardPageShell>
  );
}
