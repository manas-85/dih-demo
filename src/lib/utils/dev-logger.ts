/**
 * Development Logger Utilities
 *
 * TypeScript utilities for development logging in React components and API routes.
 * This module provides type-safe logging functions that automatically adapt to
 * the current environment (development, QA, production).
 *
 * @author Augment-UI Team
 * @version 1.0.0
 */

// Import the development logger (will be no-op in production and browser)
let devLogger: any = null;

// Only import the logger on the server side
if (typeof window === 'undefined') {
  try {
    devLogger = require('../../../log/dev-logging-handler');
  } catch (error) {
    // Fallback if logger is not available (e.g., in client-side builds)
    devLogger = null;
  }
}

/**
 * Log levels for type safety
 */
export type LogLevel = 'error' | 'warn' | 'info' | 'debug' | 'success';

/**
 * Context object for logging
 */
export interface LogContext {
  [key: string]: any;
}

/**
 * Performance metrics interface
 */
export interface PerformanceMetrics {
  duration: number;
  memoryUsage?: NodeJS.MemoryUsage;
  renderCount?: number;
  [key: string]: any;
}

/**
 * API request context
 */
export interface ApiContext {
  method: string;
  url: string;
  statusCode?: number;
  duration?: number;
  requestId?: string;
  headers?: Record<string, string>;
  body?: any;
  response?: any;
}

/**
 * Component lifecycle context
 */
export interface ComponentContext {
  component: string;
  event: 'mounted' | 'unmounted' | 'updated' | 'error';
  props?: Record<string, any>;
  state?: Record<string, any>;
  error?: Error;
}

/**
 * User interaction context
 */
export interface UserInteractionContext {
  action: string;
  element?: string;
  value?: any;
  timestamp?: number;
  userId?: string;
  sessionId?: string;
}

/**
 * State change context
 */
export interface StateChangeContext {
  store: string;
  action: string;
  state: Record<string, any>;
  prevState?: Record<string, any>;
  timestamp?: number;
}

/**
 * Development Logger Class
 *
 * Provides type-safe logging methods for development and testing environments.
 * In production, all methods are no-ops to ensure zero performance impact.
 */
export class DevLogger {
  /**
   * Log an error message
   */
  static error(message: string, context: LogContext = {}, error?: Error): void {
    if (devLogger?.error) {
      devLogger.error(message, context, error);
    } else if (typeof console !== 'undefined') {
      console.error(message, context, error);
    }
  }

  /**
   * Log a warning message
   */
  static warn(message: string, context: LogContext = {}): void {
    if (devLogger?.warn) {
      devLogger.warn(message, context);
    } else if (typeof console !== 'undefined') {
      console.warn(message, context);
    }
  }

  /**
   * Log an info message
   */
  static info(message: string, context: LogContext = {}): void {
    if (devLogger?.info) {
      devLogger.info(message, context);
    } else if (typeof console !== 'undefined') {
      console.info(message, context);
    }
  }

  /**
   * Log a debug message
   */
  static debug(message: string, context: LogContext = {}): void {
    if (devLogger?.debug) {
      devLogger.debug(message, context);
    } else if (typeof console !== 'undefined') {
      console.debug(message, context);
    }
  }

  /**
   * Log a success message
   */
  static success(message: string, context: LogContext = {}): void {
    if (devLogger?.success) {
      devLogger.success(message, context);
    } else if (typeof console !== 'undefined') {
      console.log(message, context);
    }
  }

  /**
   * Log API request/response details
   */
  static api(method: string, url: string, options: Partial<ApiContext> = {}, response?: any): void {
    if (devLogger?.api) {
      devLogger.api(method, url, options, response);
    }
  }

  /**
   * Log component lifecycle events
   */
  static component(
    component: string,
    event: ComponentContext['event'],
    props: Record<string, any> = {}
  ): void {
    if (devLogger?.component) {
      devLogger.component(component, event, props);
    }
  }

  /**
   * Log performance metrics
   */
  static performance(
    operation: string,
    duration: number,
    metrics: Partial<PerformanceMetrics> = {}
  ): void {
    devLogger.performance(operation, duration, metrics);
  }

  /**
   * Log user interactions
   */
  static user(action: string, details: Partial<UserInteractionContext> = {}): void {
    devLogger.user(action, details);
  }

  /**
   * Log state changes
   */
  static state(
    store: string,
    action: string,
    state: Record<string, any> = {},
    prevState?: Record<string, any>
  ): void {
    devLogger.state(store, action, state, prevState);
  }

  /**
   * Create a log group for related operations
   */
  static group<T>(title: string, fn: () => T): T {
    return devLogger.group(title, fn);
  }

  /**
   * Log a table of data
   */
  static table(title: string, data: any[] | Record<string, any>): void {
    devLogger.table(title, data);
  }

  /**
   * Get current configuration
   */
  static getConfig(): Record<string, any> {
    return devLogger.getConfig();
  }

  /**
   * Update configuration
   */
  static updateConfig(newConfig: Record<string, any>): void {
    devLogger.updateConfig(newConfig);
  }
}

/**
 * React Hook for Component Lifecycle Logging
 *
 * Automatically logs component mount, unmount, and update events.
 *
 * @param componentName - Name of the component
 * @param props - Component props to log
 */
export function useDevComponentLogging(
  componentName: string,
  props: Record<string, any> = {}
): void {
  React.useEffect(() => {
    DevLogger.component(componentName, 'mounted', props);

    return () => {
      DevLogger.component(componentName, 'unmounted', props);
    };
  }, [componentName, props]);

  React.useEffect(() => {
    DevLogger.component(componentName, 'updated', props);
  });
}

/**
 * React Hook for Performance Monitoring
 *
 * Tracks component render performance and provides utilities for measuring async operations.
 *
 * @param componentName - Name of the component
 * @returns Performance monitoring utilities
 */
export function useDevPerformance(componentName: string) {
  const renderStartTime = React.useRef(Date.now());
  const renderCount = React.useRef(0);

  React.useEffect(() => {
    const renderTime = Date.now() - renderStartTime.current;
    renderCount.current += 1;

    DevLogger.performance(`${componentName} Render`, renderTime, {
      renderCount: renderCount.current,
    });

    renderStartTime.current = Date.now();
  });

  const measureAsync = React.useCallback(
    async <T>(operation: string, fn: () => Promise<T>): Promise<T> => {
      const startTime = Date.now();
      try {
        const result = await fn();
        const duration = Date.now() - startTime;
        DevLogger.performance(`${componentName} ${operation}`, duration);
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        DevLogger.error(
          `${componentName} ${operation} Failed`,
          {
            duration: `${duration}ms`,
            error: error instanceof Error ? error.message : String(error),
          },
          error instanceof Error ? error : new Error(String(error))
        );
        throw error;
      }
    },
    [componentName]
  );

  return { measureAsync };
}

/**
 * React Hook for User Interaction Logging
 *
 * Provides utilities for logging user interactions with components.
 *
 * @param componentName - Name of the component
 * @returns User interaction logging utilities
 */
export function useDevUserLogging(componentName: string) {
  const logInteraction = React.useCallback(
    (action: string, details: Partial<UserInteractionContext> = {}) => {
      DevLogger.user(action, {
        ...details,
        component: componentName,
        timestamp: Date.now(),
      });
    },
    [componentName]
  );

  const logClick = React.useCallback(
    (element: string, value?: any) => {
      logInteraction('click', { element, value });
    },
    [logInteraction]
  );

  const logInput = React.useCallback(
    (element: string, value: any) => {
      logInteraction('input', { element, value });
    },
    [logInteraction]
  );

  const logNavigation = React.useCallback(
    (route: string) => {
      logInteraction('navigation', { route });
    },
    [logInteraction]
  );

  return {
    logInteraction,
    logClick,
    logInput,
    logNavigation,
  };
}

/**
 * React Hook for State Change Logging
 *
 * Logs state changes in components or stores.
 *
 * @param storeName - Name of the store/component
 * @returns State change logging utilities
 */
export function useDevStateLogging(storeName: string) {
  const logStateChange = React.useCallback(
    (action: string, state: Record<string, any>, prevState?: Record<string, any>) => {
      DevLogger.state(storeName, action, state, prevState);
    },
    [storeName]
  );

  return { logStateChange };
}

/**
 * API Client Wrapper with Development Logging
 *
 * Wraps API calls with automatic request/response logging.
 *
 * @param apiCall - The API call function
 * @param options - Logging options
 * @returns Wrapped API call function
 */
export function withDevApiLogging<T extends any[], R>(
  apiCall: (...args: T) => Promise<R>,
  options: {
    url?: string;
    method?: string;
    [key: string]: any;
  } = {}
): (...args: T) => Promise<R> {
  return async (...args: T): Promise<R> => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substr(2, 9);

    DevLogger.api(options.method || 'REQUEST', options.url || 'Unknown', {
      requestId,
      args: sanitizeArgs(args),
      ...options,
    });

    try {
      const result = await apiCall(...args);
      const duration = Date.now() - startTime;

      DevLogger.api(options.method || 'RESPONSE', options.url || 'Unknown', {
        requestId,
        duration: `${duration}ms`,
        success: true,
        result: sanitizeResult(result),
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      DevLogger.api(
        options.method || 'ERROR',
        options.url || 'Unknown',
        {
          requestId,
          duration: `${duration}ms`,
          success: false,
          error: error instanceof Error ? error.message : String(error),
        },
        error instanceof Error ? error : new Error(String(error))
      );

      throw error;
    }
  };
}

/**
 * Error Boundary Component with Development Logging
 *
 * Creates an error boundary that logs errors with development-friendly details.
 *
 * @param options - Error boundary options
 * @returns Error boundary component
 */
export function createDevErrorBoundary(
  options: {
    fallback?: React.ComponentType<{ error: Error; errorInfo: any; onRetry: () => void }>;
    onError?: (error: Error, context: LogContext) => void;
    level?: LogLevel;
  } = {}
) {
  const { createDevErrorBoundary: createBoundary } = require('../../../log/dev-nextjs-integration');
  return createBoundary(options);
}

/**
 * Utility function to sanitize sensitive data
 */
function sanitizeArgs(args: any[]): any[] {
  return args.map(arg => {
    if (typeof arg === 'object' && arg !== null) {
      return sanitizeObject(arg);
    }
    return arg;
  });
}

/**
 * Utility function to sanitize result data
 */
function sanitizeResult(result: any): any {
  if (typeof result === 'object' && result !== null) {
    return sanitizeObject(result);
  }
  return result;
}

/**
 * Utility function to sanitize objects by removing sensitive fields
 */
function sanitizeObject(obj: Record<string, any>): Record<string, any> {
  const sensitive = ['password', 'token', 'secret', 'key', 'authorization', 'cookie'];
  const sanitized = { ...obj };

  sensitive.forEach(key => {
    if (sanitized[key]) {
      sanitized[key] = '[REDACTED]';
    }
  });

  // Recursively sanitize nested objects
  Object.keys(sanitized).forEach(key => {
    if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeObject(sanitized[key]);
    }
  });

  return sanitized;
}

// Export the main logger instance for convenience
export const logger = DevLogger;

// Export default
export default DevLogger;
