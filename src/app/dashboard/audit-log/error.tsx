'use client';

import { SectionError } from '@/components/error-boundary/section-error';

export default function AuditLogError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError sectionName="Audit log" {...props} />;
}
