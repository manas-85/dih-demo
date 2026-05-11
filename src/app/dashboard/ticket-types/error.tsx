'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function TicketTypesError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Ticket types" {...props} />;
}
