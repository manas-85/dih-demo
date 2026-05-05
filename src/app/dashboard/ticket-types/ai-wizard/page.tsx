'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { paths } from 'src/paths';

export default function AIWizardPage(): React.JSX.Element | null {
  const router = useRouter();

  useEffect(() => {
    router.replace(`${paths.dashboard.orchestrator}?context=ticket-types`);
  }, [router]);

  return null;
}
