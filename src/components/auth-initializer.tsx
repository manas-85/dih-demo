'use client';

import type React from 'react';
import { useEffect } from 'react';
import { useAuth } from 'src/lib/stores/auth-store';
import { webSocketService } from 'src/lib/services/websocket-service';
import { DEMO_MODE } from 'src/lib/demo/config';

export const AuthInitializer = (): React.ReactElement | null => {
  const { isAuthenticated, token } = useAuth();

  useEffect(() => {
    if (DEMO_MODE) return;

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
      if (!DEMO_MODE) {
        webSocketService.disconnect().catch(error => {
          console.error('Failed to disconnect WebSocket on unmount:', error);
        });
      }
    };
  }, [isAuthenticated, token]);

  return null;
};
