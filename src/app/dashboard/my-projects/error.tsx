'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function MyProjectsError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="My Projects" {...props} />;
}
