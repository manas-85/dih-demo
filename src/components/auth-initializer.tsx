'use client';

import type React from 'react';
import { useEffect } from 'react';
import { useAuth } from 'src/lib/stores/auth-store';
import { webSocketService } from 'src/lib/services/websocket-service';

export const AuthInitializer = (): React.ReactElement | null => {
  const { isAuthenticated, token } = useAuth();

  // Session init runs once via auth-store onRehydrateStorage.
  // Token refresh is started from setAuth after a successful session.

  useEffect(() => {
    if (isAuthenticated && token) {
      webSocketService.connect(token).catch(error => {
        console.error('Failed to connect WebSocket:', error);
      });
    } else {
      webSocketService.disconnect().catch(error => {
        console.error('Failed to disconnect WebSocket:', error);
      });
    }

    return () => {
      webSocketService.disconnect().catch(error => {
        console.error('Failed to disconnect WebSocket on unmount:', error);
      });
    };
  }, [isAuthenticated, token]);

  return null;
};
