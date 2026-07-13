import type { FC, ReactNode } from 'react';
import { useEffect, useState } from 'react';

import { useAuthStore } from 'src/lib/stores/auth-store';
import { useRouter } from 'src/lib/hooks/use-router';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { paths } from 'src/paths';
import { DEMO_MODE } from 'src/lib/demo/config';

interface GuestGuardProps {
  children: ReactNode;
}

export const GuestGuard: FC<GuestGuardProps> = props => {
  const { children } = props;
  const { isAuthenticated, user, isInitializing, token } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [hasHydrated, setHasHydrated] = useState(useAuthStore.persist.hasHydrated());
  const [checked, setChecked] = useState<boolean>(DEMO_MODE);

  useEffect(() => {
    if (hasHydrated) return;

    const unsub = useAuthStore.persist.onFinishHydration(() => {
      setHasHydrated(true);
    });

    return unsub;
  }, [hasHydrated]);

  useEffect(() => {
    if (!hasHydrated || isInitializing) return;

    // Only redirect when we have an active in-memory session (token acquired).
    // Persisted isAuthenticated alone can disagree with httpOnly cookies and
    // would fight middleware redirects (login <-> dashboard loop).
    if (isAuthenticated && token && !pathname.startsWith('/auth/verify')) {
      let redirectPath = paths.dashboard.index;

      if (user?.uiMode && user.uiMode.toLowerCase() === 'ai') {
        redirectPath = paths.dashboard.augmentAi.index;
      }

      router.replace(redirectPath);
      return;
    }

    setChecked(true);
  }, [hasHydrated, isInitializing, isAuthenticated, token, router, pathname, user]);

  if (!checked) {
    return null;
  }

  return <>{children}</>;
};
