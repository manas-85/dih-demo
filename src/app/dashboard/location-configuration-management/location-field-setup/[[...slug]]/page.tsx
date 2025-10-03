import React from 'react';
import { Stack } from '@mui/material';
import { LocationFieldSetupClient } from './location-field-setup-client';

interface PageProps {
  searchParams: Promise<{
    tab?: string;
  }>;
}

const Page = async ({ searchParams }: PageProps) => {
  const params = await searchParams;
  const currentTab = params.tab || 'system';

  return (
    <Stack spacing={3}>
      <LocationFieldSetupClient currentTab={currentTab} />
    </Stack>
  );
};

export default Page;
