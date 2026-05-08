'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function PreferencesError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Preferences" {...props} />;
}
