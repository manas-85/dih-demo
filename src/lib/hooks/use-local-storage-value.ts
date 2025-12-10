import { useState, useEffect } from 'react';

/**
 * SSR-safe hook for reading values from localStorage
 *
 * This hook safely accesses localStorage only on the client side,
 * preventing hydration mismatches and SSR crashes.
 *
 * @param key - The localStorage key to read from
 * @param defaultValue - The default value to use during SSR and if key doesn't exist
 * @returns The stored value or default value
 *
 * @example
 * ```tsx
 * const dateFormat = useLocalStorageValue('dateFormat', 'USA (MM/DD/YYYY)');
 * ```
 */
export function useLocalStorageValue<T extends string>(
  key: string,
  defaultValue: T
): T {
  const [value, setValue] = useState<T>(defaultValue);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        setValue(stored as T);
      }
    } catch {
      // localStorage not available (SSR or private browsing)
      // Keep the default value
    }
  }, [key]);

  return value;
}

export default useLocalStorageValue;
