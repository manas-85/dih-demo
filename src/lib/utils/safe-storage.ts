/**
 * Safe storage utilities for handling localStorage in SSR environments
 */

/**
 * Safely get an item from localStorage
 * @param key - The key to retrieve
 * @returns The stored value or null if not available
 */
export const safeGetItem = (key: string): string | null => {
  if (typeof window === 'undefined' || !localStorage) {
    return null;
  }
  
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.error(`Error getting localStorage key "${key}":`, error);
    return null;
  }
};

/**
 * Safely set an item in localStorage
 * @param key - The key to set
 * @param value - The value to store
 * @returns true if successful, false otherwise
 */
export const safeSetItem = (key: string, value: string): boolean => {
  if (typeof window === 'undefined' || !localStorage) {
    return false;
  }
  
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.error(`Error setting localStorage key "${key}":`, error);
    return false;
  }
};

/**
 * Safely remove an item from localStorage
 * @param key - The key to remove
 * @returns true if successful, false otherwise
 */
export const safeRemoveItem = (key: string): boolean => {
  if (typeof window === 'undefined' || !localStorage) {
    return false;
  }
  
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing localStorage key "${key}":`, error);
    return false;
  }
};

/**
 * Safely get and parse JSON from localStorage
 * @param key - The key to retrieve
 * @param defaultValue - Default value if parsing fails
 * @returns The parsed value or default value
 */
export const safeGetJSON = <T>(key: string, defaultValue: T): T => {
  const item = safeGetItem(key);
  if (!item) {
    return defaultValue;
  }
  
  try {
    return JSON.parse(item);
  } catch (error) {
    console.error(`Error parsing JSON from localStorage key "${key}":`, error);
    return defaultValue;
  }
};

/**
 * Safely set JSON in localStorage
 * @param key - The key to set
 * @param value - The value to store
 * @returns true if successful, false otherwise
 */
export const safeSetJSON = (key: string, value: unknown): boolean => {
  try {
    const jsonString = JSON.stringify(value);
    return safeSetItem(key, jsonString);
  } catch (error) {
    console.error(`Error stringifying JSON for localStorage key "${key}":`, error);
    return false;
  }
};

/**
 * Check if localStorage is available
 * @returns true if localStorage is available, false otherwise
 */
export const isLocalStorageAvailable = (): boolean => {
  return typeof window !== 'undefined' && !!localStorage;
};
