'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function AccountError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Account" {...props} />;
}
