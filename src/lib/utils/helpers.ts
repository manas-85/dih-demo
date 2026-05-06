// String utilities
export const truncate = (str: string, length: number): string => {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
};

export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const camelCaseToTitleCase = (str: string): string => {
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
};

export const slugify = (str: string): string => {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Date utilities
export const formatDate = (date: Date | string, options?: Intl.DateTimeFormatOptions): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return dateObj.toLocaleDateString('en-US', { ...defaultOptions, ...options });
};

export const formatDateTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getRelativeTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;

  return formatDate(dateObj);
};

export const formatTimestampForExport = (date?: Date | string): string => {
  const now = date ? (typeof date === 'string' ? new Date(date) : date) : new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
  const year = now.getFullYear();

  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours === 0 ? 12 : hours; // the hour '0' should be '12'
  const formattedHours = String(hours).padStart(2, '0');

  return `${day}-${month}-${year} ${formattedHours} ${minutes} ${ampm}`;
};

/**
 * Formats a date as "November 25, 2025 - HH:mm:ss AM/PM" for Last Modified columns
 * @param date - Date object or date string
 * @returns Formatted date string (e.g., "November 25, 2025 - 11:35:30 AM")
 */
export const formatLastModifiedDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const year = dateObj.getFullYear();
  const month = monthNames[dateObj.getMonth()];
  const day = dateObj.getDate();
  let hours = dateObj.getHours();
  const minutes = String(dateObj.getMinutes()).padStart(2, '0');
  const seconds = String(dateObj.getSeconds()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const hours12 = String(hours).padStart(2, '0');
  return `${month} ${day}, ${year} - ${hours12}:${minutes}:${seconds} ${ampm}`;
};

// Number utilities
export const formatNumber = (num: number, options?: Intl.NumberFormatOptions): string => {
  return new Intl.NumberFormat('en-US', options).format(num);
};

export const formatCurrency = (amount: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const formatPercentage = (value: number, decimals = 1): string => {
  return `${(value * 100).toFixed(decimals)}%`;
};

// Array utilities
export const unique = <T>(array: T[]): T[] => {
  return [...new Set(array)];
};

export const groupBy = <T, K extends keyof T>(array: T[], key: K): Record<string, T[]> => {
  return array.reduce(
    (groups, item) => {
      const group = String(item[key]);
      groups[group] = groups[group] || [];
      groups[group].push(item);
      return groups;
    },
    {} as Record<string, T[]>
  );
};

export const sortBy = <T>(array: T[], key: keyof T, direction: 'asc' | 'desc' = 'asc'): T[] => {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];

    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });
};

// Object utilities
export const omit = <T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> => {
  const result = { ...obj };
  keys.forEach(key => delete result[key]);
  return result;
};

export const pick = <T extends Record<string, unknown>, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> => {
  const result = {} as Pick<T, K>;
  keys.forEach(key => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
};

export const deepClone = <T>(obj: T): T => {
  if (obj === undefined || obj === null) {
    return obj;
  }
  return JSON.parse(JSON.stringify(obj));
};

// Async utilities
export const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Required: TypeScript's Parameters<T> constraint needs (...args: any[]) => any
export const debounce = <T extends (...args: any[]) => any>(func: T, wait: number): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Required: TypeScript's Parameters<T> constraint needs (...args: any[]) => any
export const throttle = <T extends (...args: any[]) => any>(func: T, limit: number): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// Browser utilities
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy text: ', err);
    return false;
  }
};

export const downloadFile = (data: Blob | string, filename: string, type = 'text/plain'): void => {
  const blob = typeof data === 'string' ? new Blob([data], { type }) : data;
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const downloadFileFromBlob = (blob: Blob, fileName: string): void => {
  try {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading file:', error);
    throw new Error('Failed to download export file');
  }
};

export const downloadFileFromBase64 = (base64Content: string, fileName: string, contentType: string): void => {
  try {
    const byteCharacters = atob(base64Content);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: contentType });
    downloadFileWithExtension(blob, fileName, contentType);
  } catch (error) {
    console.error('Error downloading file from base64:', error);
    throw new Error('Failed to download export file');
  }
};

/**
 * Download a file given a data URL by converting it to a Blob first
 *
 * @param dataUrl - A data URL string (e.g., data:image/png;base64,...)
 * @param fileName - The file name to save as
 */
export const downloadFileFromDataUrl = async (dataUrl: string, fileName: string): Promise<void> => {
  try {
    const response = await fetch(dataUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch data URL: ${response.status} ${response.statusText}`);
    }
    const blob = await response.blob();
    downloadFileFromBlob(blob, fileName);
  } catch (error) {
    console.error('Error downloading file from data URL:', error);
    throw error;
  }
};

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix to get just the base64 content
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Helper function to get file extension from content type
export const getFileExtensionFromContentType = (contentType: string): string => {
  const mimeToExtension: Record<string, string> = {
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'application/vnd.ms-excel': '.xls',
    'application/pdf': '.pdf',
    'text/csv': '.csv',
    'application/json': '.json',
    'text/plain': '.txt',
    'application/zip': '.zip',
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/svg+xml': '.svg',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.ms-powerpoint': '.ppt',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  };

  return mimeToExtension[contentType] || '';
};

// Generic download function that automatically adds extension if missing
export const downloadFileWithExtension = (blob: Blob, fileName: string, contentType?: string): void => {
  let finalFileName = fileName;

  // If fileName doesn't have an extension and we have contentType, try to add it
  if (!fileName.includes('.') && contentType) {
    const extension = getFileExtensionFromContentType(contentType);
    if (extension) {
      finalFileName = `${fileName}${extension}`;
    }
  }

  downloadFileFromBlob(blob, finalFileName);
};

/**
 * Extracts filename from Content-Disposition header
 * @param response - The fetch Response object
 * @returns The filename or null if not found
 */
export const getFilenameFromResponse = (response: Response): string | null => {
  const disposition = response.headers.get('Content-Disposition');
  if (disposition && disposition.includes('filename=')) {
    return disposition.split('filename=')[1].replace(/"/g, '');
  }
  return null;
};

/**
 * Gets the user's timezone offset in minutes
 * @returns The timezone offset in minutes (e.g., -300 for EST, 330 for IST)
 */
export const getTimezoneOffsetMinutes = (): number => {
  return new Date().getTimezoneOffset() * -1;
};

/**
 * Creates a preparing progress tracker that shows periodic snackbar messages during export preparation
 * @param showSnackbar - Function to show snackbar messages (e.g., showSnackbar('info', 'message'))
 * @param message - The message to show periodically (default: 'Preparing your export… this may take a few seconds.')
 * @param intervalMs - Interval in milliseconds between progress messages (default: 10000 = 10 seconds)
 * @returns Object with start() and stop() methods to control the progress messages
 */
export const createPreparingProgressTracker = (
  showSnackbar: (severity: 'info' | 'success' | 'error' | 'warning', message: string) => void,
  message: string = 'Preparing your export… this may take a few seconds.',
  intervalMs: number = 2000
): { start: () => void; stop: () => void } => {
  let preparingProgressInterval: NodeJS.Timeout | null = null;

  const start = () => {
    // Clear any existing interval
    if (preparingProgressInterval) {
      clearInterval(preparingProgressInterval);
    }

    // Show message immediately
    showSnackbar('info', message);

    // Show message periodically
    preparingProgressInterval = setInterval(() => {
      showSnackbar('info', message);
    }, intervalMs);
  };

  const stop = () => {
    if (preparingProgressInterval) {
      clearInterval(preparingProgressInterval);
      preparingProgressInterval = null;
    }
  };

  return { start, stop };
};

/**
 * Creates a download progress tracker that shows periodic snackbar messages during file downloads
 * @param showSnackbar - Function to show snackbar messages (e.g., showSnackbar('info', 'message'))
 * @param intervalMs - Interval in milliseconds between progress messages (default: 10000 = 10 seconds)
 * @returns Object with start() and stop() methods to control the progress messages
 */
export const createDownloadProgressTracker = (
  showSnackbar: (severity: 'info' | 'success' | 'error' | 'warning', message: string) => void,
  intervalMs: number = 10000
): { start: () => void; stop: () => void } => {
  let downloadProgressInterval: NodeJS.Timeout | null = null;
  let elapsedSeconds = 0;

  const formatTimeMessage = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    let timeMessage = '';
    if (minutes > 0) {
      timeMessage = `${minutes} minute${minutes > 1 ? 's' : ''}`;
      if (remainingSeconds > 0) {
        timeMessage += ` ${remainingSeconds} second${remainingSeconds > 1 ? 's' : ''}`;
      }
    } else {
      timeMessage = `${remainingSeconds} second${remainingSeconds > 1 ? 's' : ''}`;
    }
    return timeMessage;
  };

  const start = () => {
    // Reset elapsed time when starting
    elapsedSeconds = 0;
    
    // Clear any existing interval
    if (downloadProgressInterval) {
      clearInterval(downloadProgressInterval);
    }

    downloadProgressInterval = setInterval(() => {
      elapsedSeconds += intervalMs / 1000; // Convert interval to seconds
      const timeMessage = formatTimeMessage(elapsedSeconds);
      showSnackbar('info', `Downloading file... (${timeMessage} elapsed)`);
    }, intervalMs);
  };

  const stop = () => {
    if (downloadProgressInterval) {
      clearInterval(downloadProgressInterval);
      downloadProgressInterval = null;
    }
    elapsedSeconds = 0;
  };

  return { start, stop };
};

// Storage utilities
export const storage = {
  get: <T>(key: string, defaultValue?: T): T | null => {
    try {
      if (typeof window === 'undefined') return defaultValue || null;
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue || null;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return defaultValue || null;
    }
  },

  set: <T>(key: string, value: T): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  },

  remove: (key: string): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  },

  clear: (): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.clear();
      }
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  },
};

// Color utilities
export const hexToRgb = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    return `${r}, ${g}, ${b}`;
  }
  return '0, 0, 0';
};