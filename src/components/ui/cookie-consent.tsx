'use client';

import { useState, useEffect } from 'react';
import { Button } from './button';

interface CookieConsentProps {
  message?: string;
  acceptButtonText?: string;
  storageKey?: string;
  className?: string;
}

export function CookieConsent({
  message = "We use cookies to improve your experience. By using our site, you agree to our use of cookies.",
  acceptButtonText = "Accept",
  storageKey = "cookieConsent",
  className = "",
}: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // Check if component is mounted (client-side)
    setIsMounted(true);
    
    // Check for existing consent
    const hasConsent = localStorage.getItem(storageKey);
    if (!hasConsent) {
      setIsVisible(true);
    }
  }, [storageKey]);

  const handleAccept = () => {
    // Store consent in localStorage
    localStorage.setItem(storageKey, 'true');
    setIsVisible(false);
  };

  // Don't render on server-side to avoid hydration mismatch
  if (!isMounted || !isVisible) {
    return null;
  }

  return (
    <div
      className={`cookie-consent-banner ${className}`}
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-message"
    >
      <div className="cookie-consent-content">
        <div className="cookie-consent-text">
          <h3 
            id="cookie-consent-title" 
            className="cookie-consent-title"
          >
            Cookie Notice
          </h3>
          <p 
            id="cookie-consent-message" 
            className="cookie-consent-message"
          >
            {message}
          </p>
        </div>
        
        <div className="cookie-consent-actions">
          <Button
            onClick={handleAccept}
            className="cookie-consent-button"
            aria-label="Accept cookies and close this notice"
          >
            {acceptButtonText}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Dark mode support
export function CookieConsentDark({
  message = "We use cookies to improve your experience. By using our site, you agree to our use of cookies.",
  acceptButtonText = "Accept",
  storageKey = "cookieConsent",
  className = "",
}: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // Check if component is mounted (client-side)
    setIsMounted(true);
    
    // Check for existing consent
    const hasConsent = localStorage.getItem(storageKey);
    if (!hasConsent) {
      setIsVisible(true);
    }
  }, [storageKey]);

  const handleAccept = () => {
    // Store consent in localStorage
    localStorage.setItem(storageKey, 'true');
    setIsVisible(false);
  };

  // Don't render on server-side to avoid hydration mismatch
  if (!isMounted || !isVisible) {
    return null;
  }

  return (
    <div
      className={`cookie-consent-banner cookie-consent-banner--dark ${className}`}
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-message"
    >
      <div className="cookie-consent-content">
        <div className="cookie-consent-text">
          <h3 
            id="cookie-consent-title" 
            className="cookie-consent-title"
          >
            Cookie Notice
          </h3>
          <p 
            id="cookie-consent-message" 
            className="cookie-consent-message"
          >
            {message}
          </p>
        </div>
        
        <div className="cookie-consent-actions">
          <Button
            onClick={handleAccept}
            className="cookie-consent-button"
            aria-label="Accept cookies and close this notice"
          >
            {acceptButtonText}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Auto-detecting theme version
export function CookieConsentAuto({
  message = "We use cookies to improve your experience. By using our site, you agree to our use of cookies.",
  acceptButtonText = "Accept",
  storageKey = "cookieConsent",
  className = "",
}: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check if component is mounted (client-side)
    setIsMounted(true);
    
    // Check for dark mode preference
    const checkDarkMode = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDarkMode(prefersDark);
    };
    
    checkDarkMode();
    
    // Listen for theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', checkDarkMode);
    
    // Check for existing consent
    const hasConsent = localStorage.getItem(storageKey);
    if (!hasConsent) {
      setIsVisible(true);
    }
    
    return () => {
      mediaQuery.removeEventListener('change', checkDarkMode);
    };
  }, [storageKey]);

  const handleAccept = () => {
    // Store consent in localStorage
    localStorage.setItem(storageKey, 'true');
    setIsVisible(false);
  };

  // Don't render on server-side to avoid hydration mismatch
  if (!isMounted || !isVisible) {
    return null;
  }

  return (
    <div
      className={`cookie-consent-banner ${isDarkMode ? 'cookie-consent-banner--dark' : ''} ${className}`}
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-message"
    >
      <div className="cookie-consent-content">
        <div className="cookie-consent-text">
          <h3 
            id="cookie-consent-title" 
            className="cookie-consent-title"
          >
            Cookie Notice
          </h3>
          <p 
            id="cookie-consent-message" 
            className="cookie-consent-message"
          >
            {message}
          </p>
        </div>
        
        <div className="cookie-consent-actions">
          <Button
            onClick={handleAccept}
            className="cookie-consent-button"
            aria-label="Accept cookies and close this notice"
          >
            {acceptButtonText}
          </Button>
        </div>
      </div>
    </div>
  );
}
