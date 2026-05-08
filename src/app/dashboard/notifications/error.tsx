'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function NotificationsError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Notifications" {...props} />;
}
