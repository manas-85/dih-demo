'use client';

import {useEffect} from 'react';
import {useAuthActions} from 'src/lib/stores/auth-store';
import {tokenRefreshService} from 'src/lib/services/token-refresh-service';

export const AuthInitializer = () => {
    const {initialize} = useAuthActions();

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

    return null; // This component doesn't render anything
};
