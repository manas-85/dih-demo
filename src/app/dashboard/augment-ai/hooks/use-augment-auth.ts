import { useState, useEffect } from 'react';
import { augmentAiApi } from 'src/app/api/augment-ai';
import type { SessionData } from '../types/augment-ai';

export function useAugmentAuth() {
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const checkAndEstablishSession = async () => {
      try {
        const authStore = localStorage.getItem('auth-store');
        const jwtToken = JSON.parse(authStore || '{}').state?.token;

        if (jwtToken) {
        }

        let sessionData: SessionData = { authenticated: false };
        try {
          sessionData = await augmentAiApi.checkSession();
        } catch (sessionError) { }

        if (!sessionData || !sessionData.authenticated) {
          if (!jwtToken) {
            throw new Error('No authentication token found. Please log in again.');
          }

          const oauthResponse = await augmentAiApi.authTokenLogin({ token: jwtToken });
        }

        setIsAuthenticating(false);
        setAuthError(null);
      } catch (error) {
        setAuthError(error instanceof Error ? error.message : 'Authentication failed');
        setIsAuthenticating(false);
      }
    };

    checkAndEstablishSession();
  }, []);

  return { isAuthenticating, authError };
}
