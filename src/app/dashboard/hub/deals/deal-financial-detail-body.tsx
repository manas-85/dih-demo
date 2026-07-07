'use client';

import { useMemo } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { useChartColors } from '@/lib/hooks/use-chart-colors';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { faDollarSign, faFileLines, faFlag, faPenToSquare, faTriangleExclamation, faUsers, faWallet } from '@fortawesome/pro-light-svg-icons';
import type { DealDocumentRecord } from './deal-detail-data';
import type { DealAdvisor, DealCashflow, DealDetailBadge, DealDetailProfile, DealFundingFacility } from './deal-detail-profiles';
import {
  createTextColumns,
  DealDetailSection,
  DealSectionGrid,
  FundingStackBar,
  GridStatusBadge,
  HeaderBadge,
  MetricCard,
  MilestoneTimeline,
  RiskScoreBlocks,
} from './deal-detail-shared';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from '../../atlas/atlas-proposals-ui';

const EMPTY = '—';

interface DealFinancialDetailBodyProps {
  profile: DealDetailProfile;
  headerBadges: DealDetailBadge[];
  showNextActions?: boolean;
  showOwnerFields?: boolean;
}

export function DealFinancialDetailBody({
  profile,
  headerBadges,
  showNextActions = true,
  showOwnerFields = true,
}: DealFinancialDetailBodyProps) {
  const metricAccentColors = useChartColors(profile.metrics.length);

  const statusRenderCell = (params: GridRenderCellParams<{ status: string }>) => (
    <GridStatusBadge label={params.row.status} />
  );

  const fundingColumns = useMemo(
    () =>
      createTextColumns<DealFundingFacility>([
        { field: 'provider', headerName: 'PROVIDER', minWidth: 140 },
        { field: 'type', headerName: 'TYPE', minWidth: 100 },
        { field: 'amount', headerName: 'AMOUNT', minWidth: 100 },
        { field: 'status', headerName: 'STATUS', minWidth: 110, renderCell: statusRenderCell },
        { field: 'notes', headerName: 'NOTES', minWidth: 140 },
        { field: 'source', headerName: 'SOURCE', minWidth: 100 },
      ]),
    []
  );

  const cashflowColumns = useMemo(
    () =>
      createTextColumns<DealCashflow>([
        { field: 'payment', headerName: 'PAYMENT', minWidth: 130 },
        { field: 'direction', headerName: 'DIRECTION', minWidth: 100 },
        { field: 'amount', headerName: 'AMOUNT', minWidth: 100 },
        { field: 'due', headerName: 'DUE', minWidth: 100 },
        { field: 'trigger', headerName: 'TRIGGER', minWidth: 120 },
        { field: 'status', headerName: 'STATUS', minWidth: 110, renderCell: statusRenderCell },
        { field: 'source', headerName: 'SOURCE', minWidth: 100 },
      ]),
    []
  );

  const advisorColumns = useMemo(
    () =>
      createTextColumns<DealAdvisor>([
        { field: 'workstream', headerName: 'WORKSTREAM', minWidth: 120 },
        { field: 'firm', headerName: 'FIRM', minWidth: 130 },
        { field: 'side', headerName: 'SIDE', minWidth: 90 },
        { field: 'status', headerName: 'STATUS', minWidth: 100 },
        { field: 'fee', headerName: 'FEE', minWidth: 90 },
        { field: 'contact', headerName: 'CONTACT', minWidth: 120 },
        { field: 'source', headerName: 'SOURCE', minWidth: 100 },
      ]),
    []
  );

  const documentColumns = useMemo<GridColDef<DealDocumentRecord>[]>(
    () => [
      {
        field: 'name',
        headerName: 'DOCUMENT',
        flex: 1.6,
        minWidth: 280,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Typography
            component='button'
            variant='body2'
            color='primary.main'
            fontWeight={600}
            noWrap
            title={params.row.name}
            sx={{
              background: 'none',
              border: 0,
              p: 0,
              cursor: 'pointer',
              textAlign: 'left',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {params.row.name}
          </Typography>
        ),
      },
      { field: 'type', headerName: 'TYPE', flex: 0.65, minWidth: 90, sortable: false, display: 'flex' },
      { field: 'status', headerName: 'STATUS', flex: 0.65, minWidth: 90, sortable: false, display: 'flex' },
      { field: 'filed', headerName: 'FILED', flex: 0.75, minWidth: 110, sortable: false, display: 'flex' },
    ],
    []
  );

  const fundingHeight = Math.max(220, profile.funding.length * 52 + 80);
  const cashflowHeight = Math.max(200, profile.cashflows.length * 52 + 40);
  const advisorHeight = Math.max(220, profile.advisors.length * 52 + 40);
  const hasNextActions = profile.nextActions?.trim() && profile.nextActions !== EMPTY;

  return (
    <>
      <Stack direction='row' justifyContent='flex-end' flexWrap='wrap' useFlexGap spacing={1}>
        {headerBadges.map(badge => (
          <HeaderBadge key={badge.label} badge={badge} />
        ))}
      </Stack>

      <Grid container spacing={2}>
        {profile.metrics.map((metric, index) => (
          <Grid xs={12} sm={6} md={4} lg={2} key={metric.label}>
            <MetricCard {...metric} accent={metricAccentColors[index]} />
          </Grid>
        ))}
      </Grid>

      <DealDetailSection icon={faWallet} title='Funding stack' subtitle={profile.fundingSummary} flush>
        {profile.funding.length > 0 ? <FundingStackBar facilities={profile.funding} /> : null}
        <DealSectionGrid<DealFundingFacility>
          rows={profile.funding}
          columns={fundingColumns}
          emptyMessage='No funding facilities recorded for this deal yet.'
          minHeight={fundingHeight}
        />
      </DealDetailSection>

      <DealDetailSection icon={faDollarSign} title='Scheduled cashflows' subtitle='Deferred consideration, earnouts and recurring fees' flush>
        <DealSectionGrid<DealCashflow>
          rows={profile.cashflows}
          columns={cashflowColumns}
          emptyMessage='No scheduled cashflows recorded.'
          minHeight={cashflowHeight}
        />
      </DealDetailSection>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
          width: '100%',
          alignItems: 'stretch',
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex' }}>
          <DealDetailSection
            icon={faFlag}
            title='Milestones'
            subtitle={`${profile.milestoneCount} tracked process milestones`}
            flush
            fillHeight
          >
            <MilestoneTimeline milestones={profile.milestones} />
          </DealDetailSection>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex' }}>
          <DealDetailSection
            icon={faTriangleExclamation}
            title='Risk register'
            subtitle='1 = low · 5 = high; deal-specific dimensions included'
            flush
            fillHeight
          >
            <RiskScoreBlocks risks={profile.risks} />
          </DealDetailSection>
        </Box>
      </Box>

      <DealDetailSection icon={faUsers} title='Advisors' subtitle='DIH-side, counterparty and lender advisors with engagement status and fees' flush>
        <DealSectionGrid<DealAdvisor>
          rows={profile.advisors}
          columns={advisorColumns}
          emptyMessage='No advisors recorded.'
          minHeight={advisorHeight}
        />
      </DealDetailSection>

      <DealDetailSection
        icon={faFileLines}
        title='Documents'
        subtitle={`${profile.documents.length} documents filed under this deal's SharePoint folder`}
        flush
      >
        <DealSectionGrid<DealDocumentRecord>
          rows={profile.documents}
          columns={documentColumns}
          emptyMessage='No documents filed'
          minHeight={Math.max(280, profile.documents.length * 52 + 60)}
        />
      </DealDetailSection>

      <DealDetailSection icon={faPenToSquare} title='Next steps & notes' subtitle='Pipeline actions and deal commentary'>
        <Stack spacing={2}>
          {showNextActions && hasNextActions ? (
            <Box
              sx={{
                borderRadius: 1.5,
                border: '1px solid',
                borderColor: 'primary.light',
                borderLeft: '4px solid',
                borderLeftColor: 'primary.main',
                bgcolor: 'primary.lighter',
                p: 2,
              }}
            >
              <Typography variant='caption' color='primary.main' fontWeight={700} sx={{ letterSpacing: 0.6 }}>
                NEXT ACTIONS
              </Typography>
              <Typography
                sx={{
                  color: 'text.primary',
                  fontFamily: DIH_FONT_FAMILY,
                  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                  lineHeight: 1.35,
                  mt: 0.75,
                }}
              >
                {profile.nextActions}
              </Typography>
            </Box>
          ) : null}

          <Box
            sx={{
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: 'warning.light',
              borderLeft: '4px solid',
              borderLeftColor: 'warning.main',
              bgcolor: 'warning.lighter',
              p: 2,
            }}
          >
            <Typography variant='caption' color='warning.dark' fontWeight={700} sx={{ letterSpacing: 0.6 }}>
              NOTES
            </Typography>
            <Typography
              sx={{
                color: 'text.primary',
                fontFamily: DIH_FONT_FAMILY,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                lineHeight: 1.35,
                mt: 0.75,
              }}
            >
              {profile.notes?.trim() && profile.notes !== EMPTY ? profile.notes : EMPTY}
            </Typography>
          </Box>

          {showOwnerFields ? (
            <Grid container spacing={2}>
              <Grid xs={12} md={6}>
                <Typography
                  sx={{
                    color: 'text.secondary',
                    fontFamily: DIH_FONT_FAMILY,
                    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                  }}
                >
                  OWNER
                </Typography>
                <Typography sx={{ color: 'text.primary', fontFamily: DIH_FONT_FAMILY, fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption, mt: 0.5 }}>
                  {profile.owner}
                </Typography>
              </Grid>
              <Grid xs={12} md={6}>
                <Typography
                  sx={{
                    color: 'text.secondary',
                    fontFamily: DIH_FONT_FAMILY,
                    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                  }}
                >
                  SOURCE OF NUMBERS
                </Typography>
                <Typography sx={{ color: 'text.primary', fontFamily: DIH_FONT_FAMILY, fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption, mt: 0.5 }}>
                  {profile.sourceOfNumbers}
                </Typography>
              </Grid>
            </Grid>
          ) : null}
        </Stack>
      </DealDetailSection>
    </>
  );
}
