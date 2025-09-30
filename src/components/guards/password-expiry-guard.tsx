import React, { useEffect, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useNavigationBlocker } from '@/lib/hooks/use-navigation-blocker';
import { paths } from 'src/paths';
import { isPasswordExpiryAllowedPath } from 'src/lib/config/password-expiry-allowed-paths';

interface PasswordExpiryGuardProps {
  children: ReactNode;
}

export const PasswordExpiryGuard: FC<PasswordExpiryGuardProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { passwordExpiringSoon, daysUntilPasswordExpiry, isAuthenticated } = useAuthStore();
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Use the navigation blocker hook
  useNavigationBlocker();

  useEffect(() => {
    console.log('🛡️ Password Expiry Guard - Checking:', {
      isAuthenticated,
      pathname,
      passwordExpiringSoon,
      daysUntilPasswordExpiry,
    });

    // Only check if user is authenticated
    if (!isAuthenticated) {
      console.log('🛡️ Password Expiry Guard - User not authenticated, skipping');
      return;
    }

    // Allow access to forced password reset page
    if (pathname === paths.forcedPasswordReset) {
      console.log('🛡️ Password Expiry Guard - On forced reset page, allowing access');
      setIsRedirecting(false);
      return;
    }

    // Allow access to allowed pages
    if (isPasswordExpiryAllowedPath(pathname)) {
      console.log('🛡️ Password Expiry Guard - On allowed page, allowing access');
      setIsRedirecting(false);
      return;
    }

    // Only redirect to forced password reset if password has expired (days === 0)
    // and we're not already on the forced reset page
    if (passwordExpiringSoon && daysUntilPasswordExpiry === 0 && pathname !== paths.forcedPasswordReset) {
      console.log('🛡️ Password Expiry Guard - Password expired, redirecting to forced reset');
      setIsRedirecting(true);
      router.replace(paths.forcedPasswordReset); // Use replace instead of push to prevent back navigation
      return;
    }

    console.log('🛡️ Password Expiry Guard - No redirect needed');
    setIsRedirecting(false);
  }, [passwordExpiringSoon, daysUntilPasswordExpiry, isAuthenticated, pathname, router]);

  // Show loading state while redirecting
  if (isRedirecting) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          backgroundColor: '#f5f5f5',
        }}
      >
        <div>Redirecting to password reset...</div>
      </div>
    );
  }

  // Don't render children if password is expired and user is not on allowed pages
  if (isAuthenticated && passwordExpiringSoon && daysUntilPasswordExpiry === 0 && !isPasswordExpiryAllowedPath(pathname)) {
    return null;
  }

  return <>{children}</>;
};
