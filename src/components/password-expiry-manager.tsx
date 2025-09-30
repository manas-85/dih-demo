import React, { useEffect, useState } from 'react';
import type { FC } from 'react';
import { useAuthStore } from '@/lib/stores/auth-store';
import { PasswordExpiryPopup } from './password-expiry-popup';
import { useRouter } from 'src/lib/hooks/use-router';
import { usePathname } from 'next/navigation';
import { paths } from 'src/paths';
import { isPasswordExpiryAllowedPath } from 'src/lib/config/password-expiry-allowed-paths';

export const PasswordExpiryManager: FC = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [dismissedUntil, setDismissedUntil] = useState<Date | null>(null);
  const { passwordExpiringSoon, daysUntilPasswordExpiry, clearPasswordExpiry, setPasswordExpiry } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  // For testing purposes - set password expiry to true with 7 days
  // useEffect(() => {
  //   // Only set test data if not already set and in development
  //   if (process.env.NODE_ENV === 'development' && !passwordExpiringSoon) {
  //     console.log('🧪 Setting test password expiry data: passwordExpiringSoon=true, daysUntilPasswordExpiry=7');
  //     setPasswordExpiry(true, 7);
  //   }
  // }, [passwordExpiringSoon, setPasswordExpiry]);

  // Add keyboard shortcuts for testing
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (process.env.NODE_ENV === 'development') {
        // Ctrl+Shift+P: Test password expiring soon (7 days)
        if (event.ctrlKey && event.shiftKey && event.key === 'L') {
          event.preventDefault();
          console.log('🧪 Manual trigger: Setting password expiry test data (7 days)');
          setPasswordExpiry(true, 7);
          setDismissedUntil(null); // Reset dismissal
          setShowPopup(true);
        }

        // Ctrl+Shift+O: Test password expired (0 days)
        if (event.ctrlKey && event.shiftKey && event.key === 'P') {
          event.preventDefault();
          console.log('🧪 Manual trigger: Setting password expired test data (0 days)');
          setPasswordExpiry(true, 0);
          setDismissedUntil(null); // Reset dismissal
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setPasswordExpiry]);

  useEffect(() => {
    console.log('🔍 Password Expiry Manager - State:', { passwordExpiringSoon, daysUntilPasswordExpiry, pathname });

    // Check if password has expired (daysUntilPasswordExpiry === 0)
    if (passwordExpiringSoon && daysUntilPasswordExpiry === 0) {
      // Don't redirect if already on allowed pages
      if (isPasswordExpiryAllowedPath(pathname)) {
        console.log('🚨 Password Expiry Manager - Password expired but on allowed page, not redirecting', { pathname });
        return;
      }

      console.log('🚨 Password Expiry Manager - Password expired, redirecting to forced reset', { pathname });
      // Redirect to forced password reset page
      router.push(paths.forcedPasswordReset);
      return;
    }

    // Show popup if password is expiring soon and not recently dismissed
    if (passwordExpiringSoon && daysUntilPasswordExpiry !== 0) {
      const now = new Date();
      const shouldShow = !dismissedUntil || now > dismissedUntil;

      if (shouldShow) {
        console.log('⚠️ Password Expiry Manager - Showing expiry popup');
        setShowPopup(true);
      }
    }
  }, [passwordExpiringSoon, daysUntilPasswordExpiry, dismissedUntil, pathname, router]);

  const handleClosePopup = () => {
    setShowPopup(false);
    // Dismiss for 1 hour to avoid being too annoying
    const dismissUntil = new Date(Date.now() + 60 * 60 * 1000);
    setDismissedUntil(dismissUntil);
  };

  const handleChangePassword = () => {
    setShowPopup(false);
    // Clear the dismissed state when user takes action
    setDismissedUntil(null);
  };

  return (
    <PasswordExpiryPopup
      isOpen={showPopup}
      onClose={handleClosePopup}
      daysUntilExpiry={daysUntilPasswordExpiry}
      onChangePassword={handleChangePassword}
    />
  );
};
