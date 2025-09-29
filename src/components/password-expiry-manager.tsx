import React, { useEffect, useState } from 'react';
import type { FC } from 'react';
import { useAuthStore } from '@/lib/stores/auth-store';
import { PasswordExpiryPopup } from './password-expiry-popup';

export const PasswordExpiryManager: FC = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [dismissedUntil, setDismissedUntil] = useState<Date | null>(null);
  const { passwordExpiringSoon, daysUntilPasswordExpiry, clearPasswordExpiry, setPasswordExpiry } = useAuthStore();

  // For testing purposes - set password expiry to true with 7 days
  useEffect(() => {
    // Only set test data if not already set and in development
    if (process.env.NODE_ENV === 'development' && !passwordExpiringSoon) {
      console.log('🧪 Setting test password expiry data: passwordExpiringSoon=true, daysUntilPasswordExpiry=7');
      setPasswordExpiry(true, 7);
    }
  }, [passwordExpiringSoon, setPasswordExpiry]);

  // Add keyboard shortcut for testing (Ctrl+Shift+P)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (process.env.NODE_ENV === 'development' && event.ctrlKey && event.shiftKey && event.key === 'P') {
        event.preventDefault();
        console.log('🧪 Manual trigger: Setting password expiry test data');
        setPasswordExpiry(true, 7);
        setDismissedUntil(null); // Reset dismissal
        setShowPopup(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setPasswordExpiry]);

  useEffect(() => {
    // Show popup if password is expiring soon and not recently dismissed
    if (passwordExpiringSoon) {
      const now = new Date();
      const shouldShow = !dismissedUntil || now > dismissedUntil;

      if (shouldShow) {
        setShowPopup(true);
      }
    }
  }, [passwordExpiringSoon, dismissedUntil]);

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
