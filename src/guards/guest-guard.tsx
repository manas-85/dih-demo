import type { FC, ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';

import { useAuthStore } from 'src/lib/stores/auth-store';
import { useRouter } from 'src/lib/hooks/use-router';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { paths } from 'src/paths';

interface GuestGuardProps {
  children: ReactNode;
}

export const GuestGuard: FC<GuestGuardProps> = props => {
  const { children } = props;
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState<boolean>(false);

  const check = useCallback(() => {
    // Allow /auth/verify even if authenticated (for account verification)
    if (isAuthenticated && !pathname.startsWith('/auth/verify')) {
      // Determine redirect path based on uiMode
      let redirectPath = paths.dashboard.index; // Default to dashboard
      
      // If uiMode is 'AI', redirect to augment-ai page
      if (user?.uiMode && user.uiMode.toLowerCase() === 'ai') {
        redirectPath = paths.dashboard.augmentAi.index;
      }
      
      router.replace(redirectPath);
    } else {
      setChecked(true);
    }
  }, [isAuthenticated, router, pathname, user]);

  // Only check on mount, this allows us to redirect the user manually when auth state changes
  useEffect(
    () => {
      check();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  if (!checked) {
    return null;
  }

  // If got here, it means that the redirect did not occur, and that tells us that the user is
  // not authenticated / authorized.

  return <>{children}</>;
};
