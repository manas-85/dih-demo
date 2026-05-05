import { useState, useEffect } from 'react';
import { useAuthStore } from 'src/lib/stores/auth-store';

export function useAugmentAuth() {
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    let cancelled = false;
    const start = Date.now();
    const timeoutMs = 8000;

    const tick = () => {
      if (cancelled) return;

      const hydrated = (useAuthStore as any).persist?.hasHydrated?.() === true;
      if (!hydrated) {
        if (Date.now() - start > timeoutMs) {
          setAuthError('Authentication state failed to load. Please refresh the page.');
          setIsAuthenticating(false);
          return;
        }
        requestAnimationFrame(tick);
        return;
      }

      if (!token) {
        setAuthError('No authentication token found. Please log in again.');
        setIsAuthenticating(false);
        return;
      }

      setIsAuthenticating(false);
      setAuthError(null);
    };

    tick();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return { isAuthenticating, authError };
}
