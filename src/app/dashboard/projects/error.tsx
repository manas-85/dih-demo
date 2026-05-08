'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function ProjectsError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Projects" {...props} />;
}
