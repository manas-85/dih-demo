import { useState, useEffect } from 'react';
import { augmentAiApi } from 'src/app/api/augment-ai';
import { useAuthStore } from 'src/lib/stores/auth-store';
import type { SessionData } from '../types/augment-ai';

export function useAugmentAuth() {
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const token = useAuthStore(state => state.token);

  useEffect(() => {
    const checkAndEstablishSession = async () => {
      try {
        const jwtToken = token;

        let sessionData: SessionData = { authenticated: false };
        try {
          sessionData = await augmentAiApi.checkSession();
        } catch (sessionError) { }

        if (!sessionData || !sessionData.authenticated) {
          if (!jwtToken) {
            throw new Error('No authentication token found. Please log in again.');
          }

          await augmentAiApi.authTokenLogin({ token: jwtToken });
        }

        setIsAuthenticating(false);
        setAuthError(null);
      } catch (error) {
        setAuthError(error instanceof Error ? error.message : 'Authentication failed');
        setIsAuthenticating(false);
      }
    };

    checkAndEstablishSession();
  }, [token]);

  return { isAuthenticating, authError };
}
