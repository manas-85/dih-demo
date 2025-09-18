'use client';

import { useEffect } from 'react';
import { useAuthActions } from 'src/lib/stores/auth-store';

export const AuthInitializer = () => {
  const { initialize } = useAuthActions();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return null; // This component doesn't render anything
};
