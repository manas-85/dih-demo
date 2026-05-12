import { useState, useEffect, useCallback, useRef } from 'react';

interface UseProgressTimerOptions {
  increment?: number;
  intervalMs?: number;
  onComplete?: () => void;
}

export function useProgressTimer(options: UseProgressTimerOptions = {}) {
  const { increment = 50, intervalMs = 500 } = options;
  const onCompleteRef = useRef(options.onComplete);
  onCompleteRef.current = options.onComplete;

  const [progress, setProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const start = useCallback(() => {
    setProgress(0);
    setShowProgress(true);
    setIsComplete(false);
    setIsRunning(true);
  }, []);

  useEffect(() => {
    if (isRunning) {
      const timer = setInterval(() => {
        setProgress(prevProgress => {
          if (prevProgress >= 100) {
            setShowProgress(false);
            setIsComplete(true);
            clearInterval(timer);
            setIsRunning(false);
            onCompleteRef.current?.();
            return prevProgress;
          }
          return prevProgress + increment;
        });
      }, intervalMs);

      return () => clearInterval(timer);
    }
  }, [isRunning, increment, intervalMs]);

  return { progress, showProgress, isComplete, start };
}
