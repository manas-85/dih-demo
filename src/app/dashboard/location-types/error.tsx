'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function LocationTypesError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Location types" {...props} />;
}
