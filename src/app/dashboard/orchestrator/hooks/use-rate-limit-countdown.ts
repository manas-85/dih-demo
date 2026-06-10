'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

export interface UseRateLimitCountdownReturn {
  rateLimitRetryAfter: number;
  startRateLimitCountdown: (seconds: number) => void;
  clearRateLimitTimer: () => void;
}

export function useRateLimitCountdown(): UseRateLimitCountdownReturn {
  const [rateLimitRetryAfter, setRateLimitRetryAfter] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearRateLimitTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRateLimitRetryAfter(0);
  }, []);

  useEffect(() => {
    return () => { clearRateLimitTimer(); };
  }, [clearRateLimitTimer]);

  const startRateLimitCountdown = useCallback((seconds: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRateLimitRetryAfter(seconds);
    let remaining = seconds;
    timerRef.current = setInterval(() => {
      remaining -= 1;
      setRateLimitRetryAfter(remaining);
      if (remaining <= 0) {
        clearInterval(timerRef.current!);
        timerRef.current = null;
      }
    }, 1000);
  }, []);

  return { rateLimitRetryAfter, startRateLimitCountdown, clearRateLimitTimer };
}
