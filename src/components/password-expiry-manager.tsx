import React, { useEffect, useState } from 'react';
import type { FC } from 'react';
import { useAuthStore } from '@/lib/stores/auth-store';
import { PasswordExpiryPopup } from './password-expiry-popup';
import { useRouter } from 'src/lib/hooks/use-router';
import { usePathname } from 'next/navigation';
import { paths } from 'src/paths';
import { isPasswordExpiryAllowedPath } from 'src/lib/config/password-expiry-allowed-paths';

// Helper functions for localStorage
const getIsDismissedFromStorage = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const stored = localStorage.getItem('passwordExpiryDismissed');
    // Return false if item doesn't exist (null) or if it's not 'true'
    return stored !== null && stored === 'true';
  } catch {
    return false;
  }
};

const setIsDismissedInStorage = (value: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('passwordExpiryDismissed', value.toString());
  } catch {
    // Silently fail if localStorage is not available
  }
};

export const PasswordExpiryManager: FC = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [isDismissed, setIsDismissed] = useState(getIsDismissedFromStorage);
  const { passwordExpiringSoon, daysUntilPasswordExpiry, clearPasswordExpiry, setPasswordExpiry } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  // Custom setter that updates both state and localStorage
  const updateIsDismissed = (value: boolean) => {
    setIsDismissed(value);
    setIsDismissedInStorage(value);
  };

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
          updateIsDismissed(false); // Reset dismissal
        }

        // Ctrl+Shift+O: Test password expired (0 days)
        if (event.ctrlKey && event.shiftKey && event.key === 'P') {
          event.preventDefault();
          console.log('🧪 Manual trigger: Setting password expired test data (0 days)');
          setPasswordExpiry(true, 0);
          updateIsDismissed(false); // Reset dismissal
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setPasswordExpiry]);

  useEffect(() => {
    console.log('🔍 Password Expiry Manager - State:', { passwordExpiringSoon, daysUntilPasswordExpiry, pathname });
    debugger;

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

    // Show popup if password is expiring soon and not dismissed
    if (passwordExpiringSoon && daysUntilPasswordExpiry !== 0) {
      let shouldShow = true;
      shouldShow = !getIsDismissedFromStorage();

      if (shouldShow) {
        console.log('⚠️ Password Expiry Manager - Showing expiry popup');
        setShowPopup(true);
      }
    }
  }, [passwordExpiringSoon, daysUntilPasswordExpiry, isDismissed, pathname, router]);

  const handleClosePopup = () => {
    setShowPopup(false);
    // Dismiss until next login session
    updateIsDismissed(true);
  };

  const handleChangePassword = () => {
    setShowPopup(false);
    // Clear the dismissed state when user takes action
    updateIsDismissed(false);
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
