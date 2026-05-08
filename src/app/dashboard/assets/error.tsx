'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function AssetsError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Assets" {...props} />;
}
