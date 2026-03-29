import { useLocalStorageValue } from '@/lib/hooks/use-local-storage-value';

interface DateTimeFormats {
  dateFormat: string;
  timeFormat: string;
}

/**
 * SSR-safe hook for reading persisted date/time format preferences.
 *
 * @returns { dateFormat, timeFormat }
 *
 * @example
 * ```tsx
 * const { dateFormat, timeFormat } = useDateTimeFormats();
 * formatCustomCompleteDate(date, dateFormat);
 * ```
 */
export function useDateTimeFormats(): DateTimeFormats {
  const dateFormat = useLocalStorageValue<string>('dateFormat', 'USA (MM/DD/YYYY)');
  const timeFormat = useLocalStorageValue<string>('timeFormat', 'USA (HH:MM AM/PM)');
  return { dateFormat, timeFormat };
}

export default useDateTimeFormats;
