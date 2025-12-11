'use client';

import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';

declare global {
  interface Window {
    grecaptcha: {
      enterprise: {
        ready: (callback: () => void) => void;
        render: (container: HTMLElement, parameters: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback': () => void;
          'error-callback': () => void;
        }) => number;
        reset: (widgetId: number) => void;
        execute: (widgetId: number) => void;
      };
    };
  }
}

interface RecaptchaEnterpriseProps {
  siteKey: string;
  onChange: (token: string | null) => void;
  onExpired?: () => void;
  onError?: () => void;
}

export function RecaptchaEnterprise({ siteKey, onChange, onExpired, onError }: RecaptchaEnterpriseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  const isRenderingRef = useRef<boolean>(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  
  // Store callbacks in refs to avoid re-rendering
  const onChangeRef = useRef(onChange);
  const onExpiredRef = useRef(onExpired);
  const onErrorRef = useRef(onError);

  // Update refs when callbacks change
  useEffect(() => {
    onChangeRef.current = onChange;
    onExpiredRef.current = onExpired;
    onErrorRef.current = onError;
  }, [onChange, onExpired, onError]);

  useEffect(() => {
    // Check if script is already loaded
    if (window.grecaptcha?.enterprise) {
      setIsLoaded(true);
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src*="recaptcha/enterprise.js"]');
    if (existingScript) {
      // Script is already in the DOM, wait for it to load
      const checkLoaded = setInterval(() => {
        if (window.grecaptcha?.enterprise) {
          setIsLoaded(true);
          clearInterval(checkLoaded);
        }
      }, 100);

      return () => clearInterval(checkLoaded);
    }

    // Load the Enterprise script
    const script = document.createElement('script');
    script.src = 'https://www.google.com/recaptcha/enterprise.js?render=explicit';
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      setIsLoaded(true);
      setLoadError(false);
    };
    
    script.onerror = () => {
      setLoadError(true);
      setIsLoaded(false);
      if (onError) {
        onError();
      }
    };

    document.head.appendChild(script);

    // Don't remove script on cleanup - it might be used by other components
  }, [onError]);

  useEffect(() => {
    if (!isLoaded || !containerRef.current || !siteKey || isRenderingRef.current) {
      return;
    }

    // Check if widget is already rendered
    if (widgetIdRef.current !== null) {
      // Widget already exists, just reset it if siteKey changed
      return;
    }

    // Wait for grecaptcha.enterprise to be ready
    window.grecaptcha.enterprise.ready(() => {
      if (!containerRef.current || isRenderingRef.current) {
        return;
      }

      // Clear container before rendering
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }

      isRenderingRef.current = true;

      // Render the Enterprise widget
      try {
        const widgetId = window.grecaptcha.enterprise.render(containerRef.current, {
          sitekey: siteKey, 
          callback: (token: string) => {
            onChangeRef.current(token);
          },
          'expired-callback': () => {
            onChangeRef.current(null);
            if (onExpiredRef.current) {
              onExpiredRef.current();
            }
          },
          'error-callback': () => {
            onChangeRef.current(null);
            if (onErrorRef.current) {
              onErrorRef.current();
            }
          },
        });

        widgetIdRef.current = widgetId;
        isRenderingRef.current = false;
      } catch (error) {
        console.error('Error rendering reCAPTCHA Enterprise widget:', error);
        isRenderingRef.current = false;
        setLoadError(true);
        if (onErrorRef.current) {
          onErrorRef.current();
        }
      }
    });

    // Cleanup function
    return () => {
      if (widgetIdRef.current !== null && window.grecaptcha?.enterprise) {
        try {
          // Reset the widget instead of trying to remove it
          window.grecaptcha.enterprise.reset(widgetIdRef.current);
        } catch (e) {
          // Ignore reset errors during cleanup
        }
        widgetIdRef.current = null;
      }
      isRenderingRef.current = false;
    };
  }, [isLoaded, siteKey]); // Removed callback dependencies to prevent re-renders

  if (loadError) {
    return (
      <Box sx={{ color: 'error.main', fontSize: '12px', textAlign: 'center' }}>
        Failed to load reCAPTCHA. Please refresh the page.
      </Box>
    );
  }

  return (
    <Box
      ref={containerRef}
      sx={{
        display: 'flex',
        justifyContent: 'center',
        minHeight: '78px', // Standard reCAPTCHA height
        '& > div': {
          margin: '0 auto',
        },
      }}
    />
  );
}

