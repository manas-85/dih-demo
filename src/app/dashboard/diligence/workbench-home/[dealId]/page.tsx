'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import NextLink from 'next/link';
import { Link, Stack, Typography } from '@mui/material';

import { DashboardPageShell } from 'src/components/dashboard/page-layout';
import { paths } from 'src/paths';

import { getWorkbenchDealDetail } from '../workbench-deal-detail-data';
import { WorkbenchDealDetailView } from '../workbench-deal-detail-view';

function WorkbenchDealDetailPageContent() {
  const params = useParams<{ dealId: string }>();
  const slug = params.dealId ?? '';
  const detail = getWorkbenchDealDetail(slug);

  if (!detail) {
    return (
      <DashboardPageShell search={false}>
        <Stack spacing={1.5} sx={{ py: 2 }}>
          <Typography sx={{ color: 'text.primary', fontSize: '1.25rem', fontWeight: 700 }}>
            Deal not found
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
            The requested deal could not be found in your workbench.
          </Typography>
          <Link component={NextLink} href={paths.dashboard.diligenceWorkbenchHome} sx={{ fontWeight: 600 }}>
            Back to deals
          </Link>
        </Stack>
      </DashboardPageShell>
    );
  }

  return <WorkbenchDealDetailView detail={detail} />;
}

export default function WorkbenchDealDetailPage() {
  return (
    <Suspense>
      <WorkbenchDealDetailPageContent />
    </Suspense>
  );
}
