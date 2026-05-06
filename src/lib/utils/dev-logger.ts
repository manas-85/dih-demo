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

import React from 'react';

// Client-safe import of the development logger
let devLogger: ReturnType<typeof createBrowserLogger>;

if (typeof window === 'undefined') {
  // Server-side: use the full development logger
  try {
    devLogger = require('../../../log/dev-logging-handler');
  } catch (error) {
    // Fallback to no-op if loading fails
    devLogger = createNoOpLogger();
  }
} else {
  // Client-side: use a browser-compatible logger
  devLogger = createBrowserLogger();
}

/**
 * Creates a no-op logger for fallback scenarios
 */
function createNoOpLogger() {
  return {
    error: (..._args: unknown[]) => {},
    warn: (..._args: unknown[]) => {},
    info: (..._args: unknown[]) => {},
    debug: (..._args: unknown[]) => {},
    success: (..._args: unknown[]) => {},
    api: (..._args: unknown[]) => {},
    component: (..._args: unknown[]) => {},
    performance: (..._args: unknown[]) => {},
    user: (..._args: unknown[]) => {},
    state: (..._args: unknown[]) => {},
    group: <T>(_title: string, fn: () => T) => fn(),
    table: (..._args: unknown[]) => {},
    getConfig: () => ({}),
    updateConfig: (..._args: unknown[]) => {},
  };
}

/**
 * Creates a browser-compatible logger for client-side usage
 */
function createBrowserLogger() {
  const isDev = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
  
  if (!isDev) {
    return createNoOpLogger();
  }

  // Color codes for console output
  const COLORS = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    gray: '\x1b[90m'
  };

  const LEVEL_COLORS = {
    error: COLORS.red,
    warn: COLORS.yellow,
    info: COLORS.blue,
    debug: COLORS.gray,
    success: COLORS.green
  };

  function formatTimestamp(date = new Date()) {
    return date.toISOString().replace('T', ' ').replace('Z', '');
  }

  function formatConsoleMessage(level: string, message: string, context: Record<string, unknown> = {}) {
    const timestamp = formatTimestamp();
    const color = LEVEL_COLORS[level as keyof typeof LEVEL_COLORS] || COLORS.white;
    const reset = COLORS.reset;
    
    let formattedMessage = `${COLORS.gray}${timestamp}${reset} ${color}${level.toUpperCase().padEnd(5)}${reset} ${color}${message}${reset}`;
    
    if (Object.keys(context).length > 0) {
      formattedMessage += `\n${COLORS.dim}Context: ${JSON.stringify(context, null, 2)}${reset}`;
    }
    
    return formattedMessage;
  }

  function browserLog(level: string, message: string, context: Record<string, unknown> = {}, error?: Error) {
    const formattedMessage = formatConsoleMessage(level, message, context);
    
    if (error) {
      console.error(formattedMessage);
      console.error(error);
    } else {
      console.log(formattedMessage);
    }
  }

  return {
    error: (message: string, context: Record<string, unknown> = {}, error?: Error) => {
      browserLog('error', message, context, error);
    },
    warn: (message: string, context: Record<string, unknown> = {}) => {
      browserLog('warn', message, context);
    },
    info: (message: string, context: Record<string, unknown> = {}) => {
      browserLog('info', message, context);
    },
    debug: (message: string, context: Record<string, unknown> = {}) => {
      browserLog('debug', message, context);
    },
    success: (message: string, context: Record<string, unknown> = {}) => {
      browserLog('success', message, context);
    },
    api: (method: string, url: string, options: Record<string, unknown> = {}, response?: unknown) => {
      const context: Record<string, unknown> = { method, url, ...options };
      if (response) context.response = response;
      browserLog('info', `API ${method} ${url}`, context);
    },
    component: (component: string, event: string, props: Record<string, unknown> = {}) => {
      const context: Record<string, unknown> = { component, event, ...(Object.keys(props).length > 0 && { props }) };
      browserLog('debug', `Component ${component} ${event}`, context);
    },
    performance: (operation: string, duration: number, metrics: Record<string, unknown> = {}) => {
      const context = { operation, duration: `${duration}ms`, ...metrics };
      const level = duration > 1000 ? 'warn' : 'info';
      browserLog(level, `Performance: ${operation}`, context);
    },
    user: (action: string, details: Record<string, unknown> = {}) => {
      const context = { action, ...details };
      browserLog('info', `User Action: ${action}`, context);
    },
    state: (store: string, action: string, state: Record<string, unknown> = {}, prevState?: Record<string, unknown>) => {
      const context: Record<string, unknown> = { store, action, state, ...(prevState && { prevState }) };
      browserLog('debug', `State Change: ${store}`, context);
    },
    group: <T>(title: string, fn: () => T): T => {
      console.group(`${COLORS.cyan}${title}${COLORS.reset}`);
      try {
        return fn();
      } finally {
        console.groupEnd();
      }
    },
    table: (title: string, data: unknown[] | Record<string, unknown>) => {
      console.log(`${COLORS.cyan}${title}${COLORS.reset}`);
      console.table(data);
    },
    getConfig: () => ({}),
    updateConfig: () => {},
  };
}

/**
 * Log levels for type safety
 */
export type LogLevel = 'error' | 'warn' | 'info' | 'debug' | 'success';

/**
 * Context object for logging
 */
export interface LogContext {
  [key: string]: unknown;
}

/**
 * Performance metrics interface
 */
export interface PerformanceMetrics {
  duration: number;
  memoryUsage?: NodeJS.MemoryUsage;
  renderCount?: number;
  [key: string]: unknown;
}

/**
 * API request context
 */
export interface ApiContext {
  method?: string;
  url?: string;
  statusCode?: number;
  duration?: number | string;
  requestId?: string;
  headers?: Record<string, string>;
  body?: unknown;
  success?: boolean;
  response?: unknown;
  result?: unknown;
  error?: unknown;
  args?: unknown[];
}

/**
 * Component lifecycle context
 */
export interface ComponentContext {
  component: string;
  event: 'mounted' | 'unmounted' | 'updated' | 'error';
  props?: Record<string, unknown>;
  state?: Record<string, unknown>;
  error?: Error;
}

/**
 * User interaction context
 */
export interface UserInteractionContext {
  action: string;
  element?: string;
  value?: unknown;
  timestamp?: number;
  userId?: string;
  sessionId?: string;
  component?: string;
  route?: string;
}

/**
 * State change context
 */
export interface StateChangeContext {
  store: string;
  action: string;
  state: Record<string, unknown>;
  prevState?: Record<string, unknown>;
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
  static api(method: string, url: string, options: Partial<ApiContext> = {}, response?: unknown): void {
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
    props: Record<string, unknown> = {}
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
    state: Record<string, unknown> = {},
    prevState?: Record<string, unknown>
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
  static table(title: string, data: unknown[] | Record<string, unknown>): void {
    devLogger.table(title, data);
  }

  /**
   * Get current configuration
   */
  static getConfig(): Record<string, unknown> {
    return devLogger.getConfig();
  }

  /**
   * Update configuration
   */
  static updateConfig(newConfig: Record<string, unknown>): void {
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
  props: Record<string, unknown> = {}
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
    (element: string, value?: unknown) => {
      logInteraction('click', { element, value });
    },
    [logInteraction]
  );

  const logInput = React.useCallback(
    (element: string, value: unknown) => {
      logInteraction('input', { element, value });
    },
    [logInteraction]
  );

  const logNavigation = React.useCallback((route: string) => {
    logInteraction('navigation', { action: 'navigate', route });
  }, [logInteraction]);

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
    (action: string, state: Record<string, unknown>, prevState?: Record<string, unknown>) => {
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
export function withDevApiLogging<T extends unknown[], R>(
  apiCall: (...args: T) => Promise<R>,
  options: {
    url?: string;
    method?: string;
    [key: string]: unknown;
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
export function createDevErrorBoundary(options: {
  fallback?: React.ComponentType<{ error: Error; errorInfo: Record<string, unknown>; onRetry: () => void }>;
  onError?: (error: Error, context: LogContext) => void;
  level?: LogLevel;
} = {}) {
  // Only import server-side error boundary on server
  if (typeof window === 'undefined') {
    try {
      const { createDevErrorBoundary: createBoundary } = require('../../../log/dev-nextjs-integration');
      return createBoundary(options);
    } catch (error) {
      // Fallback to basic error boundary if server-side import fails
      return createBasicErrorBoundary(options);
    }
  } else {
    // Client-side: use basic error boundary
    return createBasicErrorBoundary(options);
  }
}

/**
 * Basic error boundary for client-side usage
 */
function createBasicErrorBoundary(options: {
  fallback?: React.ComponentType<{ error: Error; errorInfo: Record<string, unknown>; onRetry: () => void }>;
  onError?: (error: Error, context: LogContext) => void;
  level?: LogLevel;
} = {}) {
  return class BasicErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { hasError: boolean; error?: Error }
  > {
    constructor(props: { children: React.ReactNode }) {
      super(props);
      this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error) {
      return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
      DevLogger.error('Error Boundary Caught Error', {
        error: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack
      }, error);
      
      if (options.onError) {
        options.onError(error, { errorInfo });
      }
    }

    render() {
      if (this.state.hasError) {
        if (options.fallback) {
          return React.createElement(options.fallback, {
            error: this.state.error!,
            errorInfo: {},
            onRetry: () => this.setState({ hasError: false, error: undefined })
          });
        }
        
        return React.createElement('div', {
          style: {
            padding: '20px',
            border: '1px solid #ff6b6b',
            borderRadius: '4px',
            backgroundColor: '#ffe0e0',
            color: '#d63031'
          }
        }, [
          React.createElement('h2', { key: 'title' }, 'Something went wrong.'),
          React.createElement('p', { key: 'message' }, this.state.error?.message || 'An unexpected error occurred.'),
          React.createElement('button', {
            key: 'retry',
            onClick: () => this.setState({ hasError: false, error: undefined }),
            style: {
              marginTop: '10px',
              padding: '8px 16px',
              backgroundColor: '#ff6b6b',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }
          }, 'Try again')
        ]);
      }

      return this.props.children;
    }
  };
}

/**
 * Utility function to sanitize sensitive data
 */
function sanitizeArgs(args: unknown[]): unknown[] {
  return args.map(arg => {
    if (typeof arg === 'object' && arg !== null) {
      return sanitizeObject(arg as Record<string, unknown>);
    }
    return arg;
  });
}

function sanitizeResult(result: unknown): unknown {
  if (typeof result === 'object' && result !== null) {
    return sanitizeObject(result as Record<string, unknown>);
  }
  return result;
}

function sanitizeObject(obj: Record<string, unknown>): Record<string, unknown> {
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
      sanitized[key] = sanitizeObject(sanitized[key] as Record<string, unknown>);
    }
  });

  return sanitized;
}

// Export the main logger instance for convenience
export const logger = DevLogger;

// Export default
export default DevLogger;
