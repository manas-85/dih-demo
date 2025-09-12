/**
 * HTTP Client Utility with Timeout Support
 *
 * A clean, reusable utility for making HTTP requests with configurable timeouts.
 * Uses modern async/await patterns and AbortController for timeout handling.
 */

import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Types for HTTP request options
export interface HttpRequestOptions
  extends Omit<AxiosRequestConfig, 'timeout'> {
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
  /** Whether to retry on timeout (default: false) */
  retryOnTimeout?: boolean;
  /** Number of retry attempts (default: 1) */
  retryAttempts?: number;
  /** Delay between retries in milliseconds (default: 1000) */
  retryDelay?: number;
}

// Custom error class for timeout scenarios
export class HttpTimeoutError extends Error {
  public readonly timeout: number;
  public readonly url: string;
  public readonly method: string;

  constructor(timeout: number, url: string, method: string) {
    super(
      `Request timeout: ${method.toUpperCase()} ${url} exceeded ${timeout}ms`
    );
    this.name = 'HttpTimeoutError';
    this.timeout = timeout;
    this.url = url;
    this.method = method;
  }
}

// Custom error class for network errors
export class HttpNetworkError extends Error {
  public readonly url: string;
  public readonly method: string;
  public readonly originalError: Error;

  constructor(url: string, method: string, originalError: Error) {
    super(
      `Network error: ${method.toUpperCase()} ${url} - ${originalError.message}`
    );
    this.name = 'HttpNetworkError';
    this.url = url;
    this.method = method;
    this.originalError = originalError;
  }
}

// Default configuration
const DEFAULT_TIMEOUT = 30000; // 30 seconds
const DEFAULT_RETRY_ATTEMPTS = 1;
const DEFAULT_RETRY_DELAY = 1000; // 1 second

/**
 * Creates an AbortController with timeout
 */
function createTimeoutController(timeout: number): AbortController {
  const controller = new AbortController();

  setTimeout(() => {
    controller.abort();
  }, timeout);

  return controller;
}

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Determines if an error is a timeout error
 */
function isTimeoutError(error: any): boolean {
  return (
    error.name === 'AbortError' ||
    error.code === 'ECONNABORTED' ||
    error.message?.includes('timeout')
  );
}

/**
 * Determines if an error is a network error
 */
function isNetworkError(error: any): boolean {
  return (
    !error.response &&
    (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED')
  );
}

/**
 * Makes an HTTP request with timeout support
 */
async function makeRequest<T = any>(
  config: AxiosRequestConfig,
  options: HttpRequestOptions = {}
): Promise<AxiosResponse<T>> {
  const {
    timeout = DEFAULT_TIMEOUT,
    retryOnTimeout = false,
    retryAttempts = DEFAULT_RETRY_ATTEMPTS,
    retryDelay = DEFAULT_RETRY_DELAY,
    ...axiosConfig
  } = options;

  const finalConfig: AxiosRequestConfig = {
    ...axiosConfig,
    ...config,
    timeout,
  };

  let lastError: Error | null = null;
  let attempt = 0;

  while (attempt <= retryAttempts) {
    try {
      // Create timeout controller
      const timeoutController = createTimeoutController(timeout);
      finalConfig.signal = timeoutController.signal;

      // Make the request
      const response = await axios.request<T>(finalConfig);
      return response;
    } catch (error) {
      lastError = error as Error;
      const axiosError = error as AxiosError;

      // Handle timeout errors
      if (isTimeoutError(axiosError)) {
        const timeoutError = new HttpTimeoutError(
          timeout,
          finalConfig.url || 'unknown',
          finalConfig.method || 'GET'
        );

        if (retryOnTimeout && attempt < retryAttempts) {
          attempt++;
          await sleep(retryDelay);
          continue;
        }

        throw timeoutError;
      }

      // Handle network errors
      if (isNetworkError(axiosError)) {
        const networkError = new HttpNetworkError(
          finalConfig.url || 'unknown',
          finalConfig.method || 'GET',
          axiosError
        );

        if (retryOnTimeout && attempt < retryAttempts) {
          attempt++;
          await sleep(retryDelay);
          continue;
        }

        throw networkError;
      }

      // For other errors, don't retry
      throw axiosError;
    }
  }

  // This should never be reached, but TypeScript requires it
  throw lastError || new Error('Unknown error occurred');
}

/**
 * HTTP Client with timeout support
 */
export const httpClient = {
  /**
   * GET request with timeout
   */
  async get<T = any>(
    url: string,
    options: HttpRequestOptions = {}
  ): Promise<T> {
    const response = await makeRequest<T>({ method: 'GET', url }, options);
    return response.data;
  },

  /**
   * POST request with timeout
   */
  async post<T = any>(
    url: string,
    data?: any,
    options: HttpRequestOptions = {}
  ): Promise<T> {
    const response = await makeRequest<T>(
      { method: 'POST', url, data },
      options
    );
    return response.data;
  },

  /**
   * PUT request with timeout
   */
  async put<T = any>(
    url: string,
    data?: any,
    options: HttpRequestOptions = {}
  ): Promise<T> {
    const response = await makeRequest<T>(
      { method: 'PUT', url, data },
      options
    );
    return response.data;
  },

  /**
   * PATCH request with timeout
   */
  async patch<T = any>(
    url: string,
    data?: any,
    options: HttpRequestOptions = {}
  ): Promise<T> {
    const response = await makeRequest<T>(
      { method: 'PATCH', url, data },
      options
    );
    return response.data;
  },

  /**
   * DELETE request with timeout
   */
  async delete<T = any>(
    url: string,
    options: HttpRequestOptions = {}
  ): Promise<T> {
    const response = await makeRequest<T>({ method: 'DELETE', url }, options);
    return response.data;
  },

  /**
   * Generic request method with full control
   */
  async request<T = any>(
    config: AxiosRequestConfig,
    options: HttpRequestOptions = {}
  ): Promise<AxiosResponse<T>> {
    return makeRequest<T>(config, options);
  },
};

/**
 * Convenience function for making HTTP requests with timeout
 *
 * @param config - Axios request configuration
 * @param options - HTTP request options including timeout
 * @returns Promise resolving to the response data
 *
 * @example
 * // Basic usage with default 30s timeout
 * const data = await httpRequest({ method: 'GET', url: '/api/users' });
 *
 * @example
 * // Custom timeout
 * const data = await httpRequest(
 *   { method: 'POST', url: '/api/users', data: userData },
 *   { timeout: 10000 }
 * );
 *
 * @example
 * // With retry on timeout
 * const data = await httpRequest(
 *   { method: 'GET', url: '/api/slow-endpoint' },
 *   { timeout: 5000, retryOnTimeout: true, retryAttempts: 2 }
 * );
 */
export async function httpRequest<T = any>(
  config: AxiosRequestConfig,
  options: HttpRequestOptions = {}
): Promise<T> {
  const response = await makeRequest<T>(config, options);
  return response.data;
}

// Export types and error classes
export type { HttpRequestOptions };
export { HttpTimeoutError, HttpNetworkError };
