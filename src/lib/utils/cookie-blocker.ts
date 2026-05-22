/**
 * Cookie Blocker Utility
 * Prevents non-essential cookies from being set until user consent is given
 * Only strictly necessary cookies are allowed by default
 */

import { hasCategoryConsent, type CookieCategory } from './cookie-consent';

/**
 * Check if a cookie can be set based on consent
 * @param cookieName - Name of the cookie
 * @param category - Category of the cookie (defaults to 'marketing' for unknown cookies)
 * @returns true if cookie can be set, false otherwise
 */
export function canSetCookie(cookieName: string, category?: CookieCategory): boolean {
  // Always allow necessary cookies
  if (category === 'necessary') {
    return true;
  }

  // Check for essential cookie names that should always be allowed
  const essentialCookieNames = [
    'auth-token',
    'refresh-token',
    'session',
    'csrf',
    'sessionid',
    'next-auth',
    'remember-me',
    'app.settings',
  ];

  if (essentialCookieNames.some(name => cookieName.toLowerCase().includes(name.toLowerCase()))) {
    return true;
  }

  // Allow Next.js internal cookies (HMR, dev tooling)
  if (cookieName.startsWith('__next_')) {
    return true;
  }

  // If no category specified, default to requiring marketing consent (most restrictive)
  const cookieCategory = category || 'marketing';

  // Check if user has consented to this category
  return hasCategoryConsent(cookieCategory);
}

/**
 * Intercept document.cookie setter to block non-essential cookies
 * This should be called once on app initialization
 */
export function initializeCookieBlocker(): void {
  if (typeof window === 'undefined') return;

  // Store original cookie descriptor
  const originalDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie') ||
    Object.getOwnPropertyDescriptor(HTMLDocument.prototype, 'cookie');

  if (!originalDescriptor) return;

  // Override cookie setter
  Object.defineProperty(document, 'cookie', {
    get: originalDescriptor.get,
    set: function(value: string) {
      // Parse cookie name
      const cookieName = value.split('=')[0].trim();

      // Check if this is a necessary cookie
      const essentialCookieNames = [
        'auth-token',
        'refresh-token',
        'session',
        'csrf',
        'sessionid',
        'next-auth',
        'remember-me',
        'app.settings',
      ];

      const isEssential = essentialCookieNames.some(name =>
        cookieName.toLowerCase().includes(name.toLowerCase())
      );

      // Always allow essential cookies (necessary for app functionality)
      if (isEssential) {
        if (originalDescriptor.set) {
          originalDescriptor.set.call(this, value);
        }
        return;
      }

      // Allow Next.js internal cookies (HMR, dev tooling)
      if (cookieName.startsWith('__next_')) {
        if (originalDescriptor.set) {
          originalDescriptor.set.call(this, value);
        }
        return;
      }

      // For non-essential cookies, check category and consent
      const analyticsCookies = ['_ga', '_gid', '_gat', 'analytics', 'gtag'];
      const marketingCookies = ['_fbp', '_fbc', 'fbpixel', 'marketing', 'advertising'];
      const functionalCookies = ['preferences', 'settings', 'theme', 'language'];

      let category: CookieCategory | undefined;

      if (analyticsCookies.some(name => cookieName.toLowerCase().includes(name.toLowerCase()))) {
        category = 'analytics';
      } else if (marketingCookies.some(name => cookieName.toLowerCase().includes(name.toLowerCase()))) {
        category = 'marketing';
      } else if (functionalCookies.some(name => cookieName.toLowerCase().includes(name.toLowerCase()))) {
        category = 'functional';
      }

      // If category identified, check consent
      if (category) {
        if (hasCategoryConsent(category)) {
          // User has consented to this category, allow the cookie
          if (originalDescriptor.set) {
            originalDescriptor.set.call(this, value);
          }
        } else {
          console.warn(`Cookie "${cookieName}" blocked: No consent for ${category} cookies`);
        }
      } else {
        // Unknown cookie category - block by default (most restrictive)
        // This prevents third-party scripts from setting cookies without explicit consent
        console.warn(`Cookie "${cookieName}" blocked: Unknown category, no consent given`);
      }
    },
    configurable: true,
  });
}

/**
 * Safe cookie setter that respects consent
 * Use this instead of document.cookie for non-essential cookies
 */
export function setCookieWithConsent(
  name: string,
  value: string,
  category: CookieCategory,
  options?: {
    expires?: number | Date;
    path?: string;
    domain?: string;
    secure?: boolean;
    sameSite?: 'strict' | 'lax' | 'none';
  }
): boolean {
  if (!canSetCookie(name, category)) {
    console.warn(`Cookie "${name}" not set: No consent for ${category} cookies`);
    return false;
  }

  try {
    let cookieString = `${name}=${value}`;

    if (options?.expires) {
      const expires = typeof options.expires === 'number'
        ? new Date(Date.now() + options.expires * 864e5)
        : options.expires;
      cookieString += `; expires=${expires.toUTCString()}`;
    }

    if (options?.path) {
      cookieString += `; path=${options.path}`;
    } else {
      cookieString += '; path=/';
    }

    if (options?.domain) {
      cookieString += `; domain=${options.domain}`;
    }

    if (options?.secure) {
      cookieString += '; secure';
    }

    if (options?.sameSite) {
      cookieString += `; samesite=${options.sameSite}`;
    }

    document.cookie = cookieString;
    return true;
  } catch (error) {
    console.error(`Failed to set cookie "${name}":`, error);
    return false;
  }
}

