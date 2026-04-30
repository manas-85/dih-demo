'use client';

import type React from 'react';
import { useEffect } from 'react';
import { initializeCookieBlocker } from 'src/lib/utils/cookie-blocker';

/**
 * Cookie Initializer Component
 * Initializes cookie blocking functionality on app mount
 * This ensures non-essential cookies are blocked until user consent is given
 */
export const CookieInitializer = (): React.ReactElement | null => {
  useEffect(() => {
    // Initialize cookie blocker to prevent non-essential cookies
    // until user consent is given
    initializeCookieBlocker();
  }, []);

  return null; // This component doesn't render anything
};

