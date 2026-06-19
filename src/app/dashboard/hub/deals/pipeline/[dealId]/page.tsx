'use client';

import { useParams } from 'next/navigation';
import { Stack, Typography } from '@mui/material';
import { getDealById } from '../../deal-detail-data';
import { DealPipelineDetailView } from '../../deal-pipeline-detail-view';

export default function Page() {
  const params = useParams<{ dealId: string }>();
  const dealId = Number(params.dealId);
  const deal = Number.isFinite(dealId) ? getDealById(dealId) : undefined;

  if (!deal) {
    return (
      <Stack spacing={2} sx={{ px: { xs: 1.5, md: 2.5 }, py: 4 }}>
        <Typography variant='h6' color='text.primary'>
          Deal not found
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          The requested deal could not be found in the pipeline.
        </Typography>
      </Stack>
    );
  }

  return <DealPipelineDetailView deal={deal} />;
}
