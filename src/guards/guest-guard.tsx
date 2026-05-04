import type { FC, ReactNode } from 'react';
import { useEffect, useState } from 'react';

import { useAuthStore } from 'src/lib/stores/auth-store';
import { useRouter } from 'src/lib/hooks/use-router';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { paths } from 'src/paths';

interface GuestGuardProps {
  children: ReactNode;
}

export const GuestGuard: FC<GuestGuardProps> = props => {
  const { children } = props;
  const { isAuthenticated, user, isInitializing } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [hasHydrated, setHasHydrated] = useState(useAuthStore.persist.hasHydrated());
  const [checked, setChecked] = useState<boolean>(false);

  useEffect(() => {
    if (hasHydrated) return;
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      setHasHydrated(true);
    });
    return unsub;
  }, [hasHydrated]);

  useEffect(() => {
    if (!hasHydrated || isInitializing) return;

    // Allow /auth/verify even if authenticated (for account verification)
    if (isAuthenticated && !pathname.startsWith('/auth/verify')) {
      let redirectPath = paths.dashboard.index;

      if (user?.uiMode && user.uiMode.toLowerCase() === 'ai') {
        redirectPath = paths.dashboard.augmentAi.index;
      }

      router.replace(redirectPath);
    } else {
      setChecked(true);
    }
  }, [hasHydrated, isInitializing, isAuthenticated, router, pathname, user]);

  if (!checked) {
    return null;
  }

  return <>{children}</>;
};
