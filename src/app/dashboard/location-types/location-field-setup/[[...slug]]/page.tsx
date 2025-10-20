import React from 'react';
import { Stack } from '@mui/material';
import { LocationFieldSetupClient } from './location-field-setup-client';

interface PageProps {
  params: Promise<{
    slug: string[];
  }>;
  searchParams: Promise<{
    tab?: string;
  }>;
}

const Page = async ({ params, searchParams }: PageProps) => {
  const { slug } = await params;
  const searchParamsResolved = await searchParams;
  const currentTab = searchParamsResolved.tab || 'system';
  
  

  return (
    <Stack spacing={3} px={2}>
      <LocationFieldSetupClient 
        currentTab={currentTab} 
        routeParams={slug}
      />
    </Stack>
  );
};

export default Page;
