'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function LocationsError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Locations" {...props} />;
}
