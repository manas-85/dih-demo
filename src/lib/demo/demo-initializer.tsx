'use client';

import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/lib/stores/auth-store';
import { DEMO_MODE, DEMO_USER, DEMO_TOKEN, DEMO_REFRESH_TOKEN } from './config';

export function DemoInitializer() {
  const initialized = useRef(false);

  useEffect(() => {
    if (!DEMO_MODE || initialized.current) return;
    initialized.current = true;

    if (!localStorage.getItem('changeMenu')) {
      localStorage.setItem('changeMenu', 'false');
    }

    const store = useAuthStore.getState();

    if (!store.isAuthenticated) {
      store.setUser(DEMO_USER);
      useAuthStore.setState({
        user: DEMO_USER,
        token: DEMO_TOKEN,
        refreshToken: DEMO_REFRESH_TOKEN,
        isAuthenticated: true,
        isLoading: false,
        isInitializing: false,
        sessionExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        workspaces: [1],
      });
    }
  }, []);

  return null;
}
