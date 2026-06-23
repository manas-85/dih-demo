'use client';

import { useEffect } from 'react';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useRouter } from 'src/lib/hooks/use-router';
import { useAuth } from 'src/lib/stores/auth-store';
import { paths } from 'src/paths';

/** Legacy `/dashboard` route — redirects to the Home landing page. */
export default function DashboardPage() {
  const isMounted = useMounted();
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (!isMounted()) return;

    if (user?.uiMode && user.uiMode.toLowerCase() === 'ai') {
      router.replace(paths.dashboard.augmentAi.index);
      return;
    }

    router.replace(paths.dashboard.home);
  }, [isMounted, router, user]);

  return null;
}
