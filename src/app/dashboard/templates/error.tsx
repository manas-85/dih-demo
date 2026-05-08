'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function TemplatesError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Templates" {...props} />;
}
