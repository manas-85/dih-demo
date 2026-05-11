'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function AssetTypesError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Asset types" {...props} />;
}
