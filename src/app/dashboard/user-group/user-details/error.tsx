'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function UserDetailsError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="User details" {...props} />;
}
