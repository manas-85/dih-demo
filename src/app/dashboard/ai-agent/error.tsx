'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function AiAgentError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="AI Agent" {...props} />;
}
