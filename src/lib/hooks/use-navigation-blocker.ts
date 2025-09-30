import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';
import { paths } from 'src/paths';
import { isPasswordExpiryAllowedPath } from 'src/lib/config/password-expiry-allowed-paths';

export const useNavigationBlocker = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { passwordExpiringSoon, daysUntilPasswordExpiry, isAuthenticated } = useAuthStore();

  useEffect(() => {
    // Only block navigation if user is authenticated and password is expired
    if (!isAuthenticated || !passwordExpiringSoon || daysUntilPasswordExpiry !== 0) {
      return;
    }

    // Allow access to allowed pages
    if (isPasswordExpiryAllowedPath(pathname)) {
      return;
    }

    // Block all other navigation
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = 'Your password has expired. You must change it before continuing.';
      return 'Your password has expired. You must change it before continuing.';
    };

    // Block browser back/forward navigation
    const handlePopState = (event: PopStateEvent) => {
      if (pathname !== paths.forcedPasswordReset) {
        // Push the forced reset page to history to prevent going back
        window.history.pushState(null, '', paths.forcedPasswordReset);
        router.replace(paths.forcedPasswordReset);
      }
    };

    // Intercept all link clicks
    const handleLinkClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const link = target.closest('a');

      if (link && link.href) {
        const url = new URL(link.href);
        const targetPath = url.pathname;

        // Allow allowed pages
        if (isPasswordExpiryAllowedPath(targetPath)) {
          return;
        }

        // Block all other navigation
        event.preventDefault();
        event.stopPropagation();
        router.replace(paths.forcedPasswordReset);
        return false;
      }
    };

    // Intercept programmatic navigation
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;

    window.history.pushState = function (...args) {
      const url = new URL(args[2] as string, window.location.origin);
      if (!isPasswordExpiryAllowedPath(url.pathname)) {
        router.replace(paths.forcedPasswordReset);
        return;
      }
      return originalPushState.apply(this, args);
    };

    window.history.replaceState = function (...args) {
      const url = new URL(args[2] as string, window.location.origin);
      if (!isPasswordExpiryAllowedPath(url.pathname)) {
        router.replace(paths.forcedPasswordReset);
        return;
      }
      return originalReplaceState.apply(this, args);
    };

    // Add event listeners
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleLinkClick, true);

    // Cleanup
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleLinkClick, true);

      // Restore original history methods
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, [isAuthenticated, passwordExpiringSoon, daysUntilPasswordExpiry, pathname, router]);
};
