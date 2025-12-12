/**
 * Cookie Consent Management Utility
 * Handles storage and retrieval of cookie consent preferences by category
 * with 12-month expiry and per-device/browser storage
 */

export type CookieCategory = 'necessary' | 'functional' | 'analytics' | 'marketing';

export interface CookieConsent {
  timestamp: string;
  categories: {
    necessary: boolean;
    functional: boolean;
    analytics: boolean;
    marketing: boolean;
  };
  policyVersion: string;
  expiresAt: string; // ISO date string for 12 months from consent
}

const CONSENT_STORAGE_KEY = 'cookie-consent-data';
const POLICY_VERSION = '1.0.0';
const CONSENT_EXPIRY_MONTHS = 12;

/**
 * Check if consent has been given and is still valid
 */
export function hasValidConsent(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const consentData = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!consentData) return false;

    const consent: CookieConsent = JSON.parse(consentData);
    const expiresAt = new Date(consent.expiresAt);
    const now = new Date();

    // Check if consent has expired
    if (now > expiresAt) {
      localStorage.removeItem(CONSENT_STORAGE_KEY);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error checking consent:', error);
    return false;
  }
}

/**
 * Get current consent preferences
 */
export function getConsent(): CookieConsent | null {
  if (typeof window === 'undefined') return null;

  try {
    const consentData = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!consentData) return null;

    const consent: CookieConsent = JSON.parse(consentData);
    const expiresAt = new Date(consent.expiresAt);
    const now = new Date();

    // Check if consent has expired
    if (now > expiresAt) {
      localStorage.removeItem(CONSENT_STORAGE_KEY);
      return null;
    }

    return consent;
  } catch (error) {
    console.error('Error getting consent:', error);
    return null;
  }
}

/**
 * Check if a specific category is consented
 */
export function hasCategoryConsent(category: CookieCategory): boolean {
  const consent = getConsent();
  if (!consent) return false;

  // Necessary cookies are always allowed
  if (category === 'necessary') return true;

  return consent.categories[category] === true;
}

/**
 * Save consent preferences
 */
export function saveConsent(categories: Partial<Record<CookieCategory, boolean>>): void {
  if (typeof window === 'undefined') return;

  try {
    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setMonth(expiresAt.getMonth() + CONSENT_EXPIRY_MONTHS);

    const consent: CookieConsent = {
      timestamp: now.toISOString(),
      categories: {
        necessary: true, // Always true, cannot be disabled
        functional: categories.functional ?? false,
        analytics: categories.analytics ?? false,
        marketing: categories.marketing ?? false,
      },
      policyVersion: POLICY_VERSION,
      expiresAt: expiresAt.toISOString(),
    };

    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consent));

    // Trigger custom event for other parts of the app to react to consent changes
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cookieConsentUpdated', { detail: consent }));
    }
  } catch (error) {
    console.error('Error saving consent:', error);
  }
}

/**
 * Accept all cookies
 */
export function acceptAllCookies(): void {
  saveConsent({
    necessary: true,
    functional: true,
    analytics: true,
    marketing: true,
  });
}

/**
 * Clear consent (for testing or user request)
 */
export function clearConsent(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CONSENT_STORAGE_KEY);
  
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cookieConsentUpdated', { detail: null }));
  }
}

/**
 * Check if consent banner should be shown
 * Only show on first visit (no valid consent exists)
 */
export function shouldShowConsentBanner(): boolean {
  return !hasValidConsent();
}

/**
 * Get cookie policy URL
 * This can be configured via environment variable or default to a static page
 */
export function getCookiePolicyUrl(): string {
  if (typeof window === 'undefined') return '#';
  
  // You can set this via environment variable
  const policyUrl = process.env.NEXT_PUBLIC_COOKIE_POLICY_URL;
  return policyUrl || '/cookie-policy';
}

