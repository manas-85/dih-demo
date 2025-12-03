import React from 'react';
import TicketFieldSetup from './ticket-field-setup';
import { Stack } from '@mui/material';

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

  return <TicketFieldSetup ticketTypeId={slug[0]} ticketTypeName={decodeURIComponent(slug[1])} />;
};

export default Page;
