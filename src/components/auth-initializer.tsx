'use client';

import type React from 'react';
import { useEffect } from 'react';
import { useAuthActions, useAuth } from 'src/lib/stores/auth-store';
import { tokenRefreshService } from 'src/lib/services/token-refresh-service';
import { webSocketService } from 'src/lib/services/websocket-service';

export const AuthInitializer = (): React.ReactElement | null => {
    const { initialize } = useAuthActions();
    const { isAuthenticated, token } = useAuth();

    useEffect(() => {
        // Initialize auth store
        initialize();

        // Start token refresh service
        tokenRefreshService.start();

        // Cleanup on unmount
        return () => {
            tokenRefreshService.stop();
        };
    }, [initialize]);

    // Handle WebSocket connection based on auth state
    useEffect(() => {
        if (isAuthenticated && token) {
            // Connect to WebSocket when user is authenticated
            webSocketService.connect(token).catch(error => {
                console.error('Failed to connect WebSocket:', error);
            });
        } else {
            // Disconnect WebSocket when user is not authenticated
            webSocketService.disconnect().catch(error => {
                console.error('Failed to disconnect WebSocket:', error);
            });
        }

        // Cleanup WebSocket connection on unmount
        return () => {
            webSocketService.disconnect().catch(error => {
                console.error('Failed to disconnect WebSocket on unmount:', error);
            });
        };
    }, [isAuthenticated, token]);

    return null; // This component doesn't render anything
};
