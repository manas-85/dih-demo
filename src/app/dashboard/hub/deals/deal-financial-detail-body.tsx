'use client';

import { useMemo } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid-premium';
import { faDollarSign, faFileLines, faFlag, faPenToSquare, faTriangleExclamation, faUsers, faWallet } from '@fortawesome/pro-light-svg-icons';
import { StyledDataGrid, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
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
  const statusRenderCell = (params: GridRenderCellParams<{ status: string }>) => (
    <GridStatusBadge label={params.row.status} />
  );

  const fundingColumns = useMemo(
    () =>
      createTextColumns<DealFundingFacility>([
        { field: 'provider', headerName: 'PROVIDER', flex: 1.1, minWidth: 140 },
        { field: 'type', headerName: 'TYPE', flex: 0.8, minWidth: 100 },
        { field: 'amount', headerName: 'AMOUNT', flex: 0.8, minWidth: 100 },
        { field: 'status', headerName: 'STATUS', flex: 0.8, minWidth: 110, renderCell: statusRenderCell },
        { field: 'notes', headerName: 'NOTES', flex: 1.2, minWidth: 140 },
        { field: 'source', headerName: 'SOURCE', flex: 0.8, minWidth: 100 },
      ]),
    []
  );

  const cashflowColumns = useMemo(
    () =>
      createTextColumns<DealCashflow>([
        { field: 'payment', headerName: 'PAYMENT', flex: 1.1, minWidth: 130 },
        { field: 'direction', headerName: 'DIRECTION', flex: 0.8, minWidth: 100 },
        { field: 'amount', headerName: 'AMOUNT', flex: 0.8, minWidth: 100 },
        { field: 'due', headerName: 'DUE', flex: 0.8, minWidth: 100 },
        { field: 'trigger', headerName: 'TRIGGER', flex: 1, minWidth: 120 },
        { field: 'status', headerName: 'STATUS', flex: 0.8, minWidth: 110, renderCell: statusRenderCell },
        { field: 'source', headerName: 'SOURCE', flex: 0.8, minWidth: 100 },
      ]),
    []
  );

  const advisorColumns = useMemo(
    () =>
      createTextColumns<DealAdvisor>([
        { field: 'workstream', headerName: 'WORKSTREAM', flex: 1, minWidth: 120 },
        { field: 'firm', headerName: 'FIRM', flex: 1.1, minWidth: 130 },
        { field: 'side', headerName: 'SIDE', flex: 0.7, minWidth: 90 },
        { field: 'status', headerName: 'STATUS', flex: 0.8, minWidth: 100 },
        { field: 'fee', headerName: 'FEE', flex: 0.7, minWidth: 90 },
        { field: 'contact', headerName: 'CONTACT', flex: 1, minWidth: 120 },
        { field: 'source', headerName: 'SOURCE', flex: 0.8, minWidth: 100 },
      ]),
    []
  );

  const documentColumns = useMemo<GridColDef<DealDocumentRecord>[]>(
    () => [
      {
        field: 'name',
        headerName: 'DOCUMENT',
        flex: 1.4,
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
      { field: 'type', headerName: 'TYPE', flex: 0.5, minWidth: 90, sortable: false, display: 'flex' },
      { field: 'status', headerName: 'STATUS', flex: 0.5, minWidth: 90, sortable: false, display: 'flex' },
      { field: 'filed', headerName: 'FILED', flex: 0.6, minWidth: 110, sortable: false, display: 'flex' },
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
        {profile.metrics.map(metric => (
          <Grid xs={12} sm={6} md={4} lg={2} key={metric.label}>
            <MetricCard {...metric} />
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
        <Box sx={{ height: Math.max(280, profile.documents.length * 52 + 60), width: '100%' }}>
          <StyledDataGrid
            rows={profile.documents}
            columns={documentColumns}
            sx={dataGridStylesListView}
            hideFooter
            disableRowSelectionOnClick
            disableColumnMenu
            disableColumnFilter
            slots={{
              noRowsOverlay: () => <CustomNoRowsOverlay text='No documents filed' description={null} />,
            }}
          />
        </Box>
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
              <Typography variant='body2' color='text.primary' sx={{ mt: 0.75 }}>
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
            <Typography variant='body2' color='text.primary' sx={{ mt: 0.75 }}>
              {profile.notes?.trim() && profile.notes !== EMPTY ? profile.notes : EMPTY}
            </Typography>
          </Box>

          {showOwnerFields ? (
            <Grid container spacing={2}>
              <Grid xs={12} md={6}>
                <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ letterSpacing: 0.5 }}>
                  OWNER
                </Typography>
                <Typography variant='body2' color='text.primary' sx={{ mt: 0.5 }}>
                  {profile.owner}
                </Typography>
              </Grid>
              <Grid xs={12} md={6}>
                <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ letterSpacing: 0.5 }}>
                  SOURCE OF NUMBERS
                </Typography>
                <Typography variant='body2' color='text.primary' sx={{ mt: 0.5 }}>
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
