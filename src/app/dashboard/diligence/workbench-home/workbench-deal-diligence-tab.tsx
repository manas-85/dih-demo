'use client';

import { useCallback, useMemo, useState } from 'react';
import type { GridRowParams } from '@mui/x-data-grid';
import { Box, Button, Card, CardContent, LinearProgress, Stack, Tab, Tabs, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDownToLine, faPlus } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import {
  DashboardGlobalSearch,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { WorkbenchDealDetail } from './workbench-deal-detail-data';
import {
  countIrlItemsNeedingReview,
  filterIrlItems,
  getWorkbenchDealDiligence,
  type DiligenceSubTab,
  type IrlWorkstream,
} from './workbench-deal-diligence-data';
import { createIrlColumns, getDiligenceGridSx } from './workbench-deal-diligence-theme';
import { countFactsNeedingReview, filterFacts, getWorkbenchDealFacts } from './workbench-deal-diligence-facts-data';
import { createFactColumns, getFactsGridSx } from './workbench-deal-diligence-facts-theme';
import {
  countDiscrepanciesNeedingReview,
  filterDiscrepancies,
  getWorkbenchDealDiscrepancies,
  type DiscrepancyStatusFilter,
} from './workbench-deal-diligence-discrepancies-data';
import { createDiscrepancyColumns, getDiscrepanciesGridSx } from './workbench-deal-diligence-discrepancies-theme';
import { DiscrepancyInboxCard } from './workbench-deal-diligence-discrepancy-card';
import {
  countFindingsNeedingReview,
  filterFindings,
  getFindingDetail,
  getWorkbenchDealFindings,
  type FindingRow,
  type FindingSeverityFilter,
  type FindingStatusFilter,
} from './workbench-deal-diligence-findings-data';
import { WorkbenchDealDiligenceFindingDetailView } from './workbench-deal-diligence-finding-detail-view';
import { createFindingColumns, getFindingsGridSx } from './workbench-deal-diligence-findings-theme';
import { getWorkbenchSearchFieldSx, WorkbenchFilterSelect } from './workbench-filter-select';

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

const contentGridSx = {
  display: 'grid',
  gap: 1.25,
  gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1fr) minmax(260px, 300px)' },
  width: '100%',
  minWidth: 0,
} as const;

const discrepancyCardGridSx = {
  display: 'grid',
  gap: 1.25,
  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', xl: 'repeat(3, minmax(0, 1fr))' },
  width: '100%',
  minWidth: 0,
} as const;

const SUB_TABS: { value: DiligenceSubTab; label: string }[] = [
  { value: 'checklist', label: 'Checklist' },
  { value: 'facts', label: 'Facts' },
  { value: 'discrepancies', label: 'Discrepancies' },
  { value: 'findings', label: 'Findings' },
];

const WORKSTREAM_FILTERS: { key: IrlWorkstream; label: string }[] = [
  { key: 'COMMERCIAL', label: 'Commercial' },
  { key: 'FINANCIAL', label: 'Financial' },
  { key: 'TAX', label: 'Tax' },
  { key: 'LEGAL & REGULATORY', label: 'Legal & Regulatory' },
  { key: 'TECHNICAL', label: 'Technical' },
  { key: 'ESG/HSE', label: 'ESG/HSE' },
  { key: 'IT & CYBER', label: 'IT & Cyber' },
  { key: 'INSURANCE', label: 'Insurance' },
  { key: 'INTEGRITY/KYC', label: 'Integrity/KYC' },
];

const DISCREPANCY_STATUS_FILTERS: { key: DiscrepancyStatusFilter; label: string }[] = [
  { key: 'open', label: 'Open' },
  { key: 'high-severity', label: 'High severity' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'waived', label: 'Waived' },
];

const FINDING_SEVERITY_FILTERS: { key: FindingSeverityFilter; label: string }[] = [
  { key: 'critical', label: 'Critical' },
  { key: 'high', label: 'High' },
  { key: 'medium', label: 'Medium' },
  { key: 'low', label: 'Low' },
];

const FINDING_STATUS_FILTERS: { key: FindingStatusFilter; label: string }[] = [
  { key: 'open', label: 'Open' },
  { key: 'mitigated', label: 'Mitigated' },
  { key: 'closed', label: 'Closed' },
  { key: 'accepted', label: 'Accepted' },
];

function CountBarRow({
  label,
  count,
  maxCount,
  accent,
  track,
}: {
  label: string;
  count: number;
  maxCount: number;
  accent: string;
  track: string;
}) {
  const percent = maxCount > 0 ? (count / maxCount) * 100 : 0;

  return (
    <Stack alignItems='center' direction='row' spacing={1} sx={{ minWidth: 0 }}>
      <Typography sx={{ ...captionSx, color: 'text.secondary', flex: 1, fontWeight: 600, minWidth: 0 }} noWrap>
        {label}
      </Typography>
      <LinearProgress
        value={percent}
        variant='determinate'
        sx={{
          borderRadius: 999,
          flex: '0 0 72px',
          height: 4,
          bgcolor: track,
          '& .MuiLinearProgress-bar': {
            bgcolor: count > 0 ? accent : track,
            borderRadius: 999,
          },
        }}
      />
      <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, fontWeight: 700, minWidth: 16, textAlign: 'right' }}>
        {count}
      </Typography>
    </Stack>
  );
}

function CoverageRow({
  label,
  percent,
  tone,
  accent,
  track,
  warning,
}: {
  label: string;
  percent: number;
  tone?: 'default' | 'warning';
  accent: string;
  track: string;
  warning: string;
}) {
  return (
    <Stack alignItems='center' direction='row' spacing={1} sx={{ minWidth: 0 }}>
      <Typography sx={{ ...captionSx, color: 'text.secondary', flex: 1, fontWeight: 600, minWidth: 0 }} noWrap>
        {label}
      </Typography>
      <LinearProgress
        value={percent}
        variant='determinate'
        sx={{
          borderRadius: 999,
          flex: '0 0 72px',
          height: 4,
          bgcolor: track,
          '& .MuiLinearProgress-bar': {
            bgcolor: tone === 'warning' ? warning : accent,
            borderRadius: 999,
          },
        }}
      />
      <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, fontWeight: 700, minWidth: 34, textAlign: 'right' }}>
        {percent}%
      </Typography>
    </Stack>
  );
}

export function WorkbenchDealDiligenceTab({
  detail,
  initialSubTab,
}: {
  detail: WorkbenchDealDetail;
  initialSubTab?: DiligenceSubTab;
}) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const diligence = useMemo(() => getWorkbenchDealDiligence(detail), [detail]);
  const factsLedger = useMemo(() => getWorkbenchDealFacts(detail), [detail]);
  const discrepancies = useMemo(() => getWorkbenchDealDiscrepancies(detail), [detail]);
  const findingsLedger = useMemo(() => getWorkbenchDealFindings(detail), [detail]);
  const [activeSubTab, setActiveSubTab] = useState<DiligenceSubTab>(initialSubTab ?? 'checklist');
  const [workstreamFilters, setWorkstreamFilters] = useState<IrlWorkstream[]>([]);
  const [factsWorkstreamFilters, setFactsWorkstreamFilters] = useState<IrlWorkstream[]>([]);
  const [discrepancyWorkstreamFilters, setDiscrepancyWorkstreamFilters] = useState<IrlWorkstream[]>([]);
  const [discrepancyStatusFilters, setDiscrepancyStatusFilters] = useState<DiscrepancyStatusFilter[]>([]);
  const [discrepancyView, setDiscrepancyView] = useState<'list' | 'cards'>('cards');
  const [query, setQuery] = useState('');
  const [factsQuery, setFactsQuery] = useState('');
  const [discrepancyQuery, setDiscrepancyQuery] = useState('');
  const [findingsQuery, setFindingsQuery] = useState('');
  const [findingsWorkstreamFilters, setFindingsWorkstreamFilters] = useState<IrlWorkstream[]>([]);
  const [findingsSeverityFilters, setFindingsSeverityFilters] = useState<FindingSeverityFilter[]>([]);
  const [findingsStatusFilters, setFindingsStatusFilters] = useState<FindingStatusFilter[]>([]);
  const [needsReviewOnly, setNeedsReviewOnly] = useState(false);
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);

  const selectedFinding = useMemo(() => {
    if (!selectedFindingId) {
      return null;
    }

    const finding = findingsLedger.findings.find(row => row.id === selectedFindingId);
    return finding ? getFindingDetail(finding) : null;
  }, [findingsLedger.findings, selectedFindingId]);

  const handleFindingRowClick = useCallback((params: GridRowParams<FindingRow>) => {
    setSelectedFindingId(params.row.id);
  }, []);

  const handleNeedsReviewClick = useCallback(() => {
    setNeedsReviewOnly(current => !current);
    setSelectedFindingId(null);
  }, []);

  const filteredItems = useMemo(
    () => filterIrlItems(diligence.items, workstreamFilters, query, needsReviewOnly),
    [diligence.items, needsReviewOnly, query, workstreamFilters]
  );

  const filteredFacts = useMemo(
    () => filterFacts(factsLedger.facts, factsWorkstreamFilters, factsQuery, needsReviewOnly),
    [factsLedger.facts, factsQuery, factsWorkstreamFilters, needsReviewOnly]
  );

  const filteredDiscrepancies = useMemo(
    () =>
      filterDiscrepancies(
        discrepancies.items,
        discrepancyWorkstreamFilters,
        discrepancyStatusFilters,
        discrepancyQuery,
        needsReviewOnly
      ),
    [discrepancies.items, discrepancyQuery, discrepancyStatusFilters, discrepancyWorkstreamFilters, needsReviewOnly]
  );

  const filteredFindings = useMemo(
    () =>
      filterFindings(
        findingsLedger.findings,
        findingsWorkstreamFilters,
        findingsSeverityFilters,
        findingsStatusFilters,
        findingsQuery,
        needsReviewOnly
      ),
    [
      findingsLedger.findings,
      needsReviewOnly,
      findingsQuery,
      findingsSeverityFilters,
      findingsStatusFilters,
      findingsWorkstreamFilters,
    ]
  );

  const needsReviewCount = useMemo(() => {
    switch (activeSubTab) {
      case 'checklist':
        return countIrlItemsNeedingReview(diligence.items);
      case 'facts':
        return countFactsNeedingReview(factsLedger.facts);
      case 'discrepancies':
        return countDiscrepanciesNeedingReview(discrepancies.items);
      case 'findings':
        return countFindingsNeedingReview(findingsLedger.findings);
      default:
        return detail.diligenceCount;
    }
  }, [activeSubTab, detail.diligenceCount, diligence.items, discrepancies.items, factsLedger.facts, findingsLedger.findings]);

  const columns = useMemo(() => createIrlColumns(theme), [theme]);
  const factColumns = useMemo(() => createFactColumns(theme), [theme]);
  const discrepancyColumns = useMemo(() => createDiscrepancyColumns(theme), [theme]);
  const findingColumns = useMemo(() => createFindingColumns(theme), [theme]);
  const gridSx = useMemo(() => getDiligenceGridSx(theme), [theme]);
  const factsGridSx = useMemo(() => getFactsGridSx(theme), [theme]);
  const discrepanciesGridSx = useMemo(() => getDiscrepanciesGridSx(theme), [theme]);
  const findingsGridSx = useMemo(() => getFindingsGridSx(theme), [theme]);
  const searchFieldSx = useMemo(() => getWorkbenchSearchFieldSx(theme), [theme]);

  return (
    <Stack spacing={1.5}>
      <Stack alignItems={{ xs: 'stretch', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }} justifyContent='space-between' spacing={1}>
          <Tabs
            onChange={(_, value: DiligenceSubTab) => {
              setActiveSubTab(value);
              setSelectedFindingId(null);
              setNeedsReviewOnly(false);
            }}
            sx={{
              minHeight: 34,
              '& .MuiTab-root': {
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                fontWeight: 600,
                minHeight: 34,
                px: 1.25,
                textTransform: 'none',
              },
            }}
            value={activeSubTab}
          >
            {SUB_TABS.map(tab => (
              <Tab
                key={tab.value}
                label={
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
                        px: 0.6,
                        py: 0.1,
                      }}
                    >
                      {diligence.subTabCounts[tab.value]}
                    </Box>
                  </Stack>
                }
                value={tab.value}
              />
            ))}
          </Tabs>

          {!(activeSubTab === 'findings' && selectedFinding) ? (
          <Stack alignItems={{ xs: 'stretch', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} flexShrink={0} gap={0.75} useFlexGap>
            <Button
              onClick={handleNeedsReviewClick}
              sx={{
                ...actionButtonSx,
                bgcolor: needsReviewOnly ? alpha(theme.palette.primary.main, 0.08) : 'background.paper',
                border: '1px solid',
                borderColor: needsReviewOnly ? 'primary.main' : 'divider',
                color: needsReviewOnly ? 'primary.main' : 'text.secondary',
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                minHeight: 32,
                px: 1.25,
                py: 0.25,
                '&:hover': {
                  bgcolor: needsReviewOnly ? alpha(theme.palette.primary.main, 0.12) : 'background.paper',
                  borderColor: 'primary.main',
                  boxShadow: 'none',
                },
              }}
              variant='outlined'
            >
              Needs review{' '}
              <Box
                component='span'
                sx={{
                  bgcolor: alpha(theme.palette.warning.dark, 0.12),
                  borderRadius: '999px',
                  color: 'warning.dark',
                  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                  fontWeight: 700,
                  ml: 0.5,
                  px: 0.6,
                  py: 0.1,
                }}
              >
                {needsReviewCount}
              </Box>
            </Button>
          </Stack>
          ) : null}
        </Stack>

        {activeSubTab === 'checklist' ? (
          <>
            <Box sx={kpiGridSx}>
              {diligence.kpis.map(kpi => (
                <Card key={kpi.key} sx={{ ...dashboardElevatedCardSx, borderTop: '4px solid', borderTopColor: kpi.accent, height: '100%' }}>
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography
                      sx={{
                        ...captionSx,
                        color: 'text.secondary',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {kpi.label}
                    </Typography>
                    <Typography
                      sx={{
                        color: kpi.valueColor ?? 'primary.main',
                        fontFamily: DIH_FONT_FAMILY,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue,
                        fontWeight: 700,
                        lineHeight: 1.1,
                        mt: 0.75,
                      }}
                    >
                      {kpi.value}
                    </Typography>
                    <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75 }}>{kpi.sub}</Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>

            <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>{diligence.statusSummary}</Typography>

            <Stack alignItems={{ xs: 'stretch', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }} flexWrap='wrap' gap={1} useFlexGap>
              <Stack
                alignItems={{ xs: 'stretch', sm: 'center' }}
                direction={{ xs: 'column', sm: 'row' }}
                flexWrap='wrap'
                gap={0.75}
                sx={{ flex: { lg: 1 }, minWidth: 0 }}
                useFlexGap
              >
                <Box sx={{ minWidth: { xs: '100%', sm: 220 }, maxWidth: { sm: 320 }, width: { xs: '100%', sm: 320 } }}>
                  <DashboardGlobalSearch
                    fullWidth
                    onChange={setQuery}
                    placeholder='Filter IRL...'
                    sx={searchFieldSx}
                    value={query}
                    variant='header'
                  />
                </Box>

                <WorkbenchFilterSelect
                  allLabel='All Workstreams'
                  minWidth={168}
                  onChange={setWorkstreamFilters}
                  options={WORKSTREAM_FILTERS}
                  value={workstreamFilters}
                />
              </Stack>

              <Button
                startIcon={<FontAwesomeIcon icon={faPlus as IconProp} style={{ fontSize: 12 }} />}
                sx={{
                  ...actionButtonSx,
                  alignSelf: { xs: 'flex-start', lg: 'center' },
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  flexShrink: 0,
                  ml: { lg: 'auto' },
                  whiteSpace: 'nowrap',
                  '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
                }}
                variant='contained'
              >
                Add IRL Item
              </Button>
            </Stack>

            <Stack alignItems={{ xs: 'flex-start', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' spacing={0.5}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
                Information request list · {detail.deal}
              </Typography>
            </Stack>
          </>
        ) : activeSubTab === 'facts' ? (
          <>
            <Box sx={kpiGridSx}>
              {factsLedger.kpis.map(kpi => (
                <Card key={kpi.key} sx={{ ...dashboardElevatedCardSx, borderTop: '4px solid', borderTopColor: kpi.accent, height: '100%' }}>
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography
                      sx={{
                        ...captionSx,
                        color: 'text.secondary',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {kpi.label}
                    </Typography>
                    <Typography
                      sx={{
                        color: kpi.valueColor ?? 'primary.main',
                        fontFamily: DIH_FONT_FAMILY,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue,
                        fontWeight: 700,
                        lineHeight: 1.1,
                        mt: 0.75,
                      }}
                    >
                      {kpi.value}
                    </Typography>
                    <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75 }}>{kpi.sub}</Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>

            <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>{factsLedger.statusSummary}</Typography>

            <Stack alignItems={{ xs: 'stretch', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }} flexWrap='wrap' gap={1} useFlexGap>
              <Stack
                alignItems={{ xs: 'stretch', sm: 'center' }}
                direction={{ xs: 'column', sm: 'row' }}
                flexWrap='wrap'
                gap={0.75}
                sx={{ flex: { lg: 1 }, minWidth: 0 }}
                useFlexGap
              >
                <Box sx={{ minWidth: { xs: '100%', sm: 220 }, maxWidth: { sm: 320 }, width: { xs: '100%', sm: 320 } }}>
                  <DashboardGlobalSearch
                    fullWidth
                    onChange={setFactsQuery}
                    placeholder='Filter facts...'
                    sx={searchFieldSx}
                    value={factsQuery}
                    variant='header'
                  />
                </Box>

                <WorkbenchFilterSelect
                  allLabel='All Workstreams'
                  minWidth={168}
                  onChange={setFactsWorkstreamFilters}
                  options={WORKSTREAM_FILTERS}
                  value={factsWorkstreamFilters}
                />
              </Stack>

              <Button
                startIcon={<FontAwesomeIcon icon={faArrowDownToLine as IconProp} style={{ fontSize: 12 }} />}
                sx={{
                  ...actionButtonSx,
                  alignSelf: { xs: 'flex-start', lg: 'center' },
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  flexShrink: 0,
                  ml: { lg: 'auto' },
                  whiteSpace: 'nowrap',
                  '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
                }}
                variant='contained'
              >
                Export ledger
              </Button>
            </Stack>

            <Stack alignItems={{ xs: 'flex-start', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' spacing={0.5}>
              <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
                Fact ledger · {detail.deal}
              </Typography>
            </Stack>
          </>
        ) : activeSubTab === 'discrepancies' ? (
          <>
            <Box sx={kpiGridSx}>
              {discrepancies.kpis.map(kpi => (
                <Card key={kpi.key} sx={{ ...dashboardElevatedCardSx, borderTop: '4px solid', borderTopColor: kpi.accent, height: '100%' }}>
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography
                      sx={{
                        ...captionSx,
                        color: 'text.secondary',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {kpi.label}
                    </Typography>
                    <Typography
                      sx={{
                        color: kpi.valueColor ?? 'primary.main',
                        fontFamily: DIH_FONT_FAMILY,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue,
                        fontWeight: 700,
                        lineHeight: 1.1,
                        mt: 0.75,
                      }}
                    >
                      {kpi.value}
                    </Typography>
                    <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75 }}>{kpi.sub}</Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>

            <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>{discrepancies.statusSummary}</Typography>

            <Stack alignItems={{ xs: 'stretch', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }} flexWrap='wrap' gap={1} useFlexGap>
              <Stack
                alignItems={{ xs: 'stretch', sm: 'center' }}
                direction={{ xs: 'column', sm: 'row' }}
                flexWrap='wrap'
                gap={0.75}
                sx={{ flex: { lg: 1 }, minWidth: 0 }}
                useFlexGap
              >
                <Box sx={{ minWidth: { xs: '100%', sm: 220 }, maxWidth: { sm: 320 }, width: { xs: '100%', sm: 320 } }}>
                  <DashboardGlobalSearch
                    fullWidth
                    onChange={setDiscrepancyQuery}
                    placeholder='Filter discrepancies...'
                    sx={searchFieldSx}
                    value={discrepancyQuery}
                    variant='header'
                  />
                </Box>

                <WorkbenchFilterSelect
                  allLabel='All Statuses'
                  minWidth={148}
                  onChange={setDiscrepancyStatusFilters}
                  options={DISCREPANCY_STATUS_FILTERS}
                  value={discrepancyStatusFilters}
                />

                <WorkbenchFilterSelect
                  allLabel='All Workstreams'
                  minWidth={168}
                  onChange={setDiscrepancyWorkstreamFilters}
                  options={WORKSTREAM_FILTERS}
                  value={discrepancyWorkstreamFilters}
                />
              </Stack>

              <Stack alignItems={{ xs: 'stretch', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} flexShrink={0} gap={0.75} useFlexGap>
                <Button
                  startIcon={<FontAwesomeIcon icon={faArrowDownToLine as IconProp} style={{ fontSize: 12 }} />}
                  sx={{
                    ...actionButtonSx,
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'primary.main',
                    color: 'primary.main',
                    whiteSpace: 'nowrap',
                    '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.dark', color: 'primary.dark', boxShadow: 'none' },
                  }}
                  variant='outlined'
                >
                  Export log
                </Button>

                <Stack alignItems='center' direction='row' spacing={0.75} sx={{ flexShrink: 0 }}>
                  <Typography
                    sx={{
                      ...captionSx,
                      color: 'text.secondary',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                    }}
                  >
                    View:
                  </Typography>
                  <Stack direction='row' spacing={0}>
                    {(['list', 'cards'] as const).map(mode => {
                      const isActive = discrepancyView === mode;
                      return (
                        <Button
                          key={mode}
                          onClick={() => setDiscrepancyView(mode)}
                          sx={{
                            ...actionButtonSx,
                            border: '1px solid',
                            borderColor: isActive ? 'primary.main' : 'divider',
                            borderRadius: mode === 'list' ? '6px 0 0 6px' : '0 6px 6px 0',
                            bgcolor: isActive ? 'primary.main' : 'background.paper',
                            color: isActive ? 'primary.contrastText' : 'primary.main',
                            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            minHeight: 30,
                            minWidth: 56,
                            px: 1.25,
                            py: 0.25,
                            textTransform: 'uppercase',
                            '&:hover': {
                              bgcolor: isActive ? 'primary.dark' : 'background.paper',
                              borderColor: 'primary.main',
                              boxShadow: 'none',
                            },
                          }}
                          variant='outlined'
                        >
                          {mode}
                        </Button>
                      );
                    })}
                  </Stack>
                </Stack>
              </Stack>
            </Stack>

            <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
              Discrepancies inbox · {detail.deal}
            </Typography>
          </>
        ) : activeSubTab === 'findings' && !selectedFinding ? (
          <>
            <Box sx={kpiGridSx}>
              {findingsLedger.kpis.map(kpi => (
                <Card key={kpi.key} sx={{ ...dashboardElevatedCardSx, borderTop: '4px solid', borderTopColor: kpi.accent, height: '100%' }}>
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography
                      sx={{
                        ...captionSx,
                        color: 'text.secondary',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {kpi.label}
                    </Typography>
                    <Typography
                      sx={{
                        color: kpi.valueColor ?? 'primary.main',
                        fontFamily: DIH_FONT_FAMILY,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue,
                        fontWeight: 700,
                        lineHeight: 1.1,
                        mt: 0.75,
                      }}
                    >
                      {kpi.value}
                    </Typography>
                    <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75 }}>{kpi.sub}</Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>

            <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>{findingsLedger.statusSummary}</Typography>

            <Stack alignItems={{ xs: 'stretch', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }} flexWrap='wrap' gap={1} useFlexGap>
              <Stack
                alignItems={{ xs: 'stretch', sm: 'center' }}
                direction={{ xs: 'column', sm: 'row' }}
                flexWrap='wrap'
                gap={0.75}
                sx={{ flex: { lg: 1 }, minWidth: 0 }}
                useFlexGap
              >
                <Box sx={{ minWidth: { xs: '100%', sm: 220 }, maxWidth: { sm: 320 }, width: { xs: '100%', sm: 320 } }}>
                  <DashboardGlobalSearch
                    fullWidth
                    onChange={setFindingsQuery}
                    placeholder='Filter findings...'
                    sx={searchFieldSx}
                    value={findingsQuery}
                    variant='header'
                  />
                </Box>

                <WorkbenchFilterSelect
                  allLabel='All Severities'
                  minWidth={148}
                  onChange={setFindingsSeverityFilters}
                  options={FINDING_SEVERITY_FILTERS}
                  value={findingsSeverityFilters}
                />

                <WorkbenchFilterSelect
                  allLabel='All Statuses'
                  minWidth={148}
                  onChange={setFindingsStatusFilters}
                  options={FINDING_STATUS_FILTERS}
                  value={findingsStatusFilters}
                />

                <WorkbenchFilterSelect
                  allLabel='All Workstreams'
                  minWidth={168}
                  onChange={setFindingsWorkstreamFilters}
                  options={WORKSTREAM_FILTERS}
                  value={findingsWorkstreamFilters}
                />
              </Stack>
            </Stack>

            <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
              Findings register · {detail.deal}
            </Typography>
          </>
        ) : null}

      {activeSubTab === 'checklist' ? (
        <Box sx={contentGridSx}>
          <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0, overflow: 'hidden', width: '100%' }}>
            <Box sx={{ minWidth: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
              <StyledDataGrid
                autoHeight
                columnHeaderHeight={36}
                columns={columns}
                disableColumnFilter
                disableColumnMenu
                disableColumnSelector
                disableRowSelectionOnClick
                hideFooter
                rowHeight={44}
                rows={filteredItems}
                sx={gridSx}
              />
            </Box>

            <Stack
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              direction={{ xs: 'column', sm: 'row' }}
              flexShrink={0}
              justifyContent='space-between'
              spacing={1}
              sx={{ borderTop: '1px solid', borderColor: 'divider', px: 1.5, py: 1 }}
            >
              <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
                {diligence.totalItems} IRL items · {diligence.coveragePercent}% coverage · source: {diligence.footerSource}
              </Typography>
              <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
                Showing {filteredItems.length} of {diligence.totalItems} · {diligence.openCount} open
              </Typography>
            </Stack>
          </Card>

          <Stack spacing={1.25} sx={{ minWidth: 0 }}>
            <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
              <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mb: 1 }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>Coverage by workstream</Typography>
                  <Typography sx={{ ...captionSx, color: 'primary.main', fontWeight: 700 }}>{diligence.coveragePercent}%</Typography>
                </Stack>
                <Stack spacing={0.9}>
                  {diligence.workstreamCoverage.map(row => (
                    <CoverageRow
                      accent={colors.primary}
                      key={row.workstream}
                      label={row.workstream}
                      percent={row.percent}
                      tone={row.tone}
                      track={colors.progressTrack}
                      warning={colors.accent}
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
              <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mb: 1 }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>Critical outstanding</Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 700 }}>
                    {diligence.criticalOutstanding.length}
                  </Typography>
                </Stack>
                <Stack spacing={1}>
                  {diligence.criticalOutstanding.map(item => (
                    <Box
                      key={item.id}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '8px',
                        p: 1.25,
                      }}
                    >
                      <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1}>
                        <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.35 }}>
                          {item.title}
                        </Typography>
                        <SeverityPill
                          sx={{
                            bgcolor: alpha(colors.accent, 0.1),
                            border: '1px solid',
                            borderColor: colors.accent,
                            color: colors.accent,
                            flexShrink: 0,
                            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                            fontWeight: 700,
                            px: 0.6,
                            py: 0.15,
                          }}
                        >
                          {item.status}
                        </SeverityPill>
                      </Stack>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.5 }}>
                        {item.workstream} · {item.ref} · requested {item.requested}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Box>
      ) : activeSubTab === 'facts' ? (
        <Box sx={contentGridSx}>
          <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0, overflow: 'hidden', width: '100%' }}>
            <Box sx={{ minWidth: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
              <StyledDataGrid
                autoHeight
                columnHeaderHeight={36}
                columns={factColumns}
                disableColumnFilter
                disableColumnMenu
                disableColumnSelector
                disableRowSelectionOnClick
                hideFooter
                rowHeight={44}
                rows={filteredFacts}
                sx={factsGridSx}
              />
            </Box>

            <Stack
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              direction={{ xs: 'column', sm: 'row' }}
              flexShrink={0}
              justifyContent='space-between'
              spacing={1}
              sx={{ borderTop: '1px solid', borderColor: 'divider', px: 1.5, py: 1 }}
            >
              <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
                {factsLedger.totalFacts} facts · {factsLedger.verifiedPercent}% verified · avg confidence {factsLedger.avgConfidence}% · source:{' '}
                {factsLedger.footerSource}
              </Typography>
              <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
                Showing {filteredFacts.length} of {factsLedger.totalFacts} · {factsLedger.disputedCount} disputed
              </Typography>
            </Stack>
          </Card>

          <Stack spacing={1.25} sx={{ minWidth: 0 }}>
            <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
              <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mb: 1 }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>Verified by workstream</Typography>
                  <Typography sx={{ ...captionSx, color: 'primary.main', fontWeight: 700 }}>{factsLedger.verifiedPercent}%</Typography>
                </Stack>
                <Stack spacing={0.9}>
                  {factsLedger.verifiedByWorkstream.map(row => (
                    <CoverageRow
                      accent={colors.primary}
                      key={row.workstream}
                      label={row.workstream}
                      percent={row.percent}
                      tone={row.tone}
                      track={colors.progressTrack}
                      warning={colors.accent}
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
              <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mb: 1 }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>Disputed · needs adjudication</Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 700 }}>{factsLedger.disputedItems.length}</Typography>
                </Stack>
                <Stack spacing={1}>
                  {factsLedger.disputedItems.map(item => (
                    <Box
                      key={item.id}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '8px',
                        p: 1.25,
                      }}
                    >
                      <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1}>
                        <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.35 }}>
                          {item.title}
                        </Typography>
                        <SeverityPill
                          sx={{
                            bgcolor: alpha(colors.accent, 0.1),
                            border: '1px solid',
                            borderColor: colors.accent,
                            color: colors.accent,
                            flexShrink: 0,
                            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                            fontWeight: 700,
                            px: 0.6,
                            py: 0.15,
                          }}
                        >
                          CONFLICT
                        </SeverityPill>
                      </Stack>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.5 }}>
                        {item.workstream} · {item.source}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
              <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                <Stack alignItems='center' direction='row' justifyContent='space-between' sx={{ mb: 1 }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>Top of verification queue</Typography>
                  <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 700 }}>
                    {factsLedger.verificationQueue.length}
                  </Typography>
                </Stack>
                <Stack spacing={1}>
                  {factsLedger.verificationQueue.map(item => (
                    <Box
                      key={item.id}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '8px',
                        p: 1.25,
                      }}
                    >
                      <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1}>
                        <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.35 }}>
                          {item.title}
                        </Typography>
                        <Typography sx={{ ...captionSx, color: 'text.secondary', flexShrink: 0, fontWeight: 700 }}>
                          {item.confidence}%
                        </Typography>
                      </Stack>
                      <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.5 }}>
                        {item.workstream} · {item.source}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Box>
      ) : activeSubTab === 'discrepancies' ? (
        discrepancyView === 'list' ? (
          <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0, overflow: 'hidden', width: '100%' }}>
            <Box sx={{ minWidth: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
              <StyledDataGrid
                autoHeight
                columnHeaderHeight={36}
                columns={discrepancyColumns}
                disableColumnFilter
                disableColumnMenu
                disableColumnSelector
                disableRowSelectionOnClick
                hideFooter
                rowHeight={52}
                rows={filteredDiscrepancies}
                sx={discrepanciesGridSx}
              />
            </Box>

            <Stack
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              direction={{ xs: 'column', sm: 'row' }}
              flexShrink={0}
              justifyContent='space-between'
              spacing={1}
              sx={{ borderTop: '1px solid', borderColor: 'divider', px: 1.5, py: 1 }}
            >
              <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
                {discrepancies.totalItems} discrepancies · {discrepancies.resolvedPercent}% resolved · source: {discrepancies.footerSource}
              </Typography>
              <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
                Showing {filteredDiscrepancies.length} of {discrepancies.totalItems} · {discrepancies.openCount} open
              </Typography>
            </Stack>
          </Card>
        ) : (
          <Box sx={contentGridSx}>
            <Box sx={discrepancyCardGridSx}>
              {filteredDiscrepancies.map(item => (
                <DiscrepancyInboxCard item={item} key={item.id} />
              ))}
            </Box>

            <Stack spacing={1.25} sx={{ minWidth: 0 }}>
              <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
                <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>Open by workstream</Typography>
                  <Stack spacing={0.9}>
                    {discrepancies.openByWorkstream.map(row => (
                      <CountBarRow
                        accent={colors.primary}
                        count={row.count}
                        key={row.label}
                        label={row.label}
                        maxCount={Math.max(...discrepancies.openByWorkstream.map(entry => entry.count), 1)}
                        track={colors.progressTrack}
                      />
                    ))}
                  </Stack>
                </CardContent>
              </Card>

              <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
                <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>By type</Typography>
                  <Stack spacing={0.9}>
                    {discrepancies.byType.map(row => (
                      <CountBarRow
                        accent={colors.primary}
                        count={row.count}
                        key={row.label}
                        label={row.label}
                        maxCount={Math.max(...discrepancies.byType.map(entry => entry.count), 1)}
                        track={colors.progressTrack}
                      />
                    ))}
                  </Stack>
                </CardContent>
              </Card>

              <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0 }}>
                <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
                  <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main', mb: 1 }}>Recently resolved</Typography>
                  <Stack spacing={1}>
                    {discrepancies.recentlyResolved.map(item => (
                      <Box
                        key={item.id}
                        sx={{
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: '8px',
                          p: 1.25,
                        }}
                      >
                        <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.35 }}>
                          {item.title}
                        </Typography>
                        <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.5 }}>{item.meta}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Box>
        )
      ) : activeSubTab === 'findings' && selectedFinding ? (
        <WorkbenchDealDiligenceFindingDetailView finding={selectedFinding} onBack={() => setSelectedFindingId(null)} />
      ) : activeSubTab === 'findings' ? (
        <Card sx={{ ...dashboardElevatedCardSx, minWidth: 0, overflow: 'hidden', width: '100%' }}>
          <Box sx={{ minWidth: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
            <StyledDataGrid
              autoHeight
              columnHeaderHeight={36}
              columns={findingColumns}
              disableColumnFilter
              disableColumnMenu
              disableColumnSelector
              disableRowSelectionOnClick
              hideFooter
              onRowClick={handleFindingRowClick}
              rowHeight={52}
              rows={filteredFindings}
              sx={findingsGridSx}
            />
          </Box>

          <Stack
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            direction={{ xs: 'column', sm: 'row' }}
            flexShrink={0}
            spacing={1}
            sx={{ borderTop: '1px solid', borderColor: 'divider', px: 1.5, py: 1 }}
          >
            <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
              {findingsLedger.totalFindings} findings · {findingsLedger.criticalCount} critical · {findingsLedger.highCount} high · source:{' '}
              {findingsLedger.footerSource}
            </Typography>
          </Stack>
        </Card>
      ) : null}
    </Stack>
  );
}
