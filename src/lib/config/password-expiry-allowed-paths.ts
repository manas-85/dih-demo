/**
 * Centralized configuration for paths that are allowed when password is expired
 * This prevents duplication across multiple components and guards
 */

import { paths } from 'src/paths';

/**
 * Array of path patterns that are allowed when password is expired
 * These paths should not be blocked by password expiry guards or navigation blockers
 */
export const PASSWORD_EXPIRY_ALLOWED_PATHS = [
  paths.forcedPasswordReset, // The forced password reset page itself
  paths.index, // Homepage
] as const;

/**
 * Array of path prefixes that are allowed when password is expired
 * Any path starting with these prefixes will be allowed
 */
export const PASSWORD_EXPIRY_ALLOWED_PATH_PREFIXES = [] as const;

/**
 * Check if a given pathname is allowed when password is expired
 * @param pathname - The pathname to check
 * @returns true if the path is allowed, false otherwise
 */
export const isPasswordExpiryAllowedPath = (pathname: string): boolean => {
  // Check exact matches
  if ((PASSWORD_EXPIRY_ALLOWED_PATHS as readonly string[]).includes(pathname)) {
    return true;
  }

  // Check prefix matches
  return PASSWORD_EXPIRY_ALLOWED_PATH_PREFIXES.some(prefix => pathname.startsWith(prefix));
};

/**
 * Get all allowed paths for debugging/logging purposes
 */
export const getAllowedPaths = () => ({
  exactPaths: PASSWORD_EXPIRY_ALLOWED_PATHS,
  pathPrefixes: PASSWORD_EXPIRY_ALLOWED_PATH_PREFIXES,
});
