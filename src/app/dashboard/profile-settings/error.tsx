'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function ProfileSettingsError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Profile settings" {...props} />;
}
