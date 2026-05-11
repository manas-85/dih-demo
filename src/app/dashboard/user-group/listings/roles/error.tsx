'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function RolesListingError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Roles" {...props} />;
}
