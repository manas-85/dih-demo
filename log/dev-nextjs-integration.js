/**
 * Development Next.js Integration
 * 
 * This module provides enhanced Next.js integration specifically for development
 * and testing environments, including:
 * - Development-friendly error boundaries
 * - Enhanced API route logging
 * - Component lifecycle tracking
 * - Performance monitoring
 * - Real-time debugging features
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const devLogger = require('./dev-logging-handler');
const { getEnvironmentConfig, isDevelopmentEnvironment } = require('./environment-config');

/**
 * Enhanced API route wrapper for development
 * @param {Function} handler - API route handler function
 * @param {Object} options - Wrapper options
 * @returns {Function} - Wrapped API route handler
 */
function withDevErrorHandling(handler, options = {}) {
  return async (req, res) => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substr(2, 9);
    
    // Log request start
    devLogger.info(`API Request Started: ${req.method} ${req.url}`, {
      requestId,
      method: req.method,
      url: req.url,
      headers: sanitizeHeaders(req.headers),
      query: req.query,
      body: sanitizeBody(req.body),
      userAgent: req.get('User-Agent'),
      ip: getClientIP(req)
    });
    
    try {
      // Add request ID to response headers
      res.setHeader('X-Request-ID', requestId);
      res.setHeader('X-Dev-Logging', 'enabled');
      
      // Call the original handler
      const result = await handler(req, res);
      
      // Log successful response
      const duration = Date.now() - startTime;
      devLogger.success(`API Request Completed: ${req.method} ${req.url}`, {
        requestId,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        responseSize: res.get('Content-Length') || 'unknown'
      });
      
      return result;
      
    } catch (error) {
      // Log error with full context
      const duration = Date.now() - startTime;
      devLogger.error(`API Request Failed: ${req.method} ${req.url}`, {
        requestId,
        error: error.message,
        stack: error.stack,
        duration: `${duration}ms`,
        ...options.context
      }, error);
      
      // Send error response
      if (!res.headersSent) {
        const statusCode = error.statusCode || error.status || 500;
        const errorResponse = {
          error: {
            id: requestId,
            message: process.env.NODE_ENV === 'production' 
              ? 'Internal Server Error' 
              : error.message,
            ...(process.env.NODE_ENV !== 'production' && { 
              stack: error.stack,
              details: error.details 
            })
          }
        };
        
        res.status(statusCode).json(errorResponse);
      }
    }
  };
}

/**
 * Enhanced middleware wrapper for development
 * @param {Function} middleware - Middleware function
 * @param {Object} options - Wrapper options
 * @returns {Function} - Wrapped middleware function
 */
function withDevMiddlewareErrorHandling(middleware, options = {}) {
  return async (req, res, next) => {
    const startTime = Date.now();
    const middlewareName = middleware.name || 'anonymous';
    
    devLogger.debug(`Middleware Started: ${middlewareName}`, {
      url: req.url,
      method: req.method,
      userAgent: req.get('User-Agent')
    });
    
    try {
      await middleware(req, res, next);
      
      const duration = Date.now() - startTime;
      devLogger.debug(`Middleware Completed: ${middlewareName}`, {
        duration: `${duration}ms`
      });
      
    } catch (error) {
      const duration = Date.now() - startTime;
      devLogger.error(`Middleware Failed: ${middlewareName}`, {
        error: error.message,
        stack: error.stack,
        duration: `${duration}ms`,
        ...options.context
      }, error);
      
      if (next) {
        next(error);
      } else {
        if (!res.headersSent) {
          res.status(500).json({
            error: {
              message: 'Middleware Error',
              ...(process.env.NODE_ENV !== 'production' && { 
                details: error.message 
              })
            }
          });
        }
      }
    }
  };
}

/**
 * Enhanced error boundary for development
 * @param {Object} options - Error boundary options
 * @returns {React.Component} - Error boundary component
 */
function createDevErrorBoundary(options = {}) {
  const { 
    fallback: FallbackComponent = DevErrorFallback,
    onError = null,
    level = 'error',
    enablePerformanceTracking = true
  } = options;

  return class DevErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { 
        hasError: false, 
        error: null, 
        errorInfo: null,
        errorId: null
      };
    }

    static getDerivedStateFromError(error) {
      return { 
        hasError: true, 
        error,
        errorId: Math.random().toString(36).substr(2, 9)
      };
    }

    componentDidCatch(error, errorInfo) {
      this.setState({ errorInfo });
      
      const errorContext = {
        errorId: this.state.errorId,
        componentStack: errorInfo.componentStack,
        errorBoundary: true,
        props: sanitizeProps(this.props),
        state: sanitizeState(this.state),
        ...options.context
      };
      
      // Log the error
      devLogger.error('React Error Boundary Caught Error', errorContext, error);
      
      // Send error to server for logging
      if (typeof window !== 'undefined') {
        this.logErrorToServer(error, errorContext);
      }
      
      // Call custom error handler if provided
      if (onError) {
        onError(error, errorContext);
      }
    }
    
    logErrorToServer = async (error, context) => {
      try {
        await fetch('/api/log-error', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            error: {
              name: error.name,
              message: error.message,
              stack: error.stack
            },
            context,
            level,
            timestamp: new Date().toISOString()
          })
        });
      } catch (logError) {
        devLogger.error('Failed to log error to server', { logError: logError.message });
      }
    };

    render() {
      if (this.state.hasError) {
        return React.createElement(FallbackComponent, {
          error: this.state.error,
          errorInfo: this.state.errorInfo,
          errorId: this.state.errorId,
          onRetry: () => {
            this.setState({ hasError: false, error: null, errorInfo: null, errorId: null });
          }
        });
      }

      return this.props.children;
    }
  };
}

/**
 * Development error fallback component
 * @param {Object} props - Component props
 * @returns {React.Element} - Error fallback JSX
 */
function DevErrorFallback({ error, errorInfo, errorId, onRetry }) {
  const [showDetails, setShowDetails] = React.useState(false);
  
  return React.createElement('div', {
    style: {
      padding: '2rem',
      textAlign: 'center',
      backgroundColor: '#fafafa',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'monospace'
    }
  }, [
    React.createElement('div', {
      key: 'error-container',
      style: {
        maxWidth: '800px',
        padding: '2rem',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        border: '2px solid #f44336'
      }
    }, [
      React.createElement('h2', {
        key: 'error-title',
        style: { color: '#f44336', marginBottom: '1rem', fontSize: '1.5rem' }
      }, '🚨 Development Error Boundary'),
      
      React.createElement('p', {
        key: 'error-id',
        style: { color: '#666', marginBottom: '1rem', fontSize: '0.9rem' }
      }, `Error ID: ${errorId}`),
      
      React.createElement('p', {
        key: 'error-message',
        style: { color: '#333', marginBottom: '2rem', fontSize: '1.1rem' }
      }, error?.message || 'An unexpected error occurred'),
      
      React.createElement('button', {
        key: 'toggle-details',
        onClick: () => setShowDetails(!showDetails),
        style: {
          backgroundColor: '#1976d2',
          color: 'white',
          border: 'none',
          padding: '0.5rem 1rem',
          borderRadius: '4px',
          cursor: 'pointer',
          marginRight: '1rem',
          marginBottom: '1rem'
        }
      }, showDetails ? 'Hide Details' : 'Show Details'),
      
      React.createElement('button', {
        key: 'retry-button',
        onClick: onRetry,
        style: {
          backgroundColor: '#4caf50',
          color: 'white',
          border: 'none',
          padding: '0.5rem 1rem',
          borderRadius: '4px',
          cursor: 'pointer',
          marginBottom: '1rem'
        }
      }, '🔄 Retry'),
      
      showDetails && React.createElement('div', {
        key: 'error-details',
        style: { 
          textAlign: 'left', 
          marginTop: '2rem',
          padding: '1rem',
          backgroundColor: '#f5f5f5',
          borderRadius: '4px',
          border: '1px solid #ddd'
        }
      }, [
        React.createElement('h4', {
          key: 'stack-title',
          style: { marginBottom: '0.5rem', color: '#333' }
        }, 'Stack Trace:'),
        React.createElement('pre', {
          key: 'error-stack',
          style: { 
            fontSize: '0.75rem', 
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
            backgroundColor: '#fff',
            padding: '1rem',
            borderRadius: '4px',
            border: '1px solid #ccc'
          }
        }, error?.stack || 'No stack trace available'),
        
        errorInfo?.componentStack && React.createElement('div', {
          key: 'component-stack',
          style: { marginTop: '1rem' }
        }, [
          React.createElement('h4', {
            key: 'component-stack-title',
            style: { marginBottom: '0.5rem', color: '#333' }
          }, 'Component Stack:'),
          React.createElement('pre', {
            key: 'component-stack-content',
            style: { 
              fontSize: '0.75rem', 
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
              backgroundColor: '#fff',
              padding: '1rem',
              borderRadius: '4px',
              border: '1px solid #ccc'
            }
          }, errorInfo.componentStack)
        ])
      ])
    ])
  ]);
}

/**
 * Performance monitoring hook for development
 * @param {string} componentName - Name of the component
 * @returns {Object} - Performance monitoring utilities
 */
function useDevPerformance(componentName) {
  const renderStartTime = React.useRef(Date.now());
  const renderCount = React.useRef(0);
  
  React.useEffect(() => {
    const renderTime = Date.now() - renderStartTime.current;
    renderCount.current += 1;
    
    devLogger.performance(`${componentName} Render`, renderTime, {
      renderCount: renderCount.current
    });
    
    renderStartTime.current = Date.now();
  });
  
  const measureAsync = React.useCallback(async (operation, fn) => {
    const startTime = Date.now();
    try {
      const result = await fn();
      const duration = Date.now() - startTime;
      devLogger.performance(`${componentName} ${operation}`, duration);
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      devLogger.error(`${componentName} ${operation} Failed`, {
        duration: `${duration}ms`,
        error: error.message
      }, error);
      throw error;
    }
  }, [componentName]);
  
  return { measureAsync };
}

/**
 * Component lifecycle tracking hook
 * @param {string} componentName - Name of the component
 * @param {Object} props - Component props
 */
function useDevComponentLifecycle(componentName, props = {}) {
  React.useEffect(() => {
    devLogger.component(componentName, 'mounted', props);
    
    return () => {
      devLogger.component(componentName, 'unmounted', props);
    };
  }, []);
  
  React.useEffect(() => {
    devLogger.component(componentName, 'updated', props);
  });
}

/**
 * API client wrapper with development logging
 * @param {Function} apiCall - API call function
 * @param {Object} options - Options
 * @returns {Function} - Wrapped API call
 */
function withDevApiLogging(apiCall, options = {}) {
  return async (...args) => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substr(2, 9);
    
    devLogger.api('REQUEST', options.url || 'Unknown', {
      requestId,
      args: sanitizeArgs(args),
      ...options
    });
    
    try {
      const result = await apiCall(...args);
      const duration = Date.now() - startTime;
      
      devLogger.api('RESPONSE', options.url || 'Unknown', {
        requestId,
        duration: `${duration}ms`,
        success: true,
        result: sanitizeResult(result)
      });
      
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      
      devLogger.api('ERROR', options.url || 'Unknown', {
        requestId,
        duration: `${duration}ms`,
        success: false,
        error: error.message
      }, error);
      
      throw error;
    }
  };
}

// Utility functions
function sanitizeHeaders(headers) {
  const sensitive = ['authorization', 'cookie', 'x-api-key'];
  const sanitized = { ...headers };
  sensitive.forEach(key => {
    if (sanitized[key]) {
      sanitized[key] = '[REDACTED]';
    }
  });
  return sanitized;
}

function sanitizeBody(body) {
  if (!body) return body;
  const sensitive = ['password', 'token', 'secret', 'key'];
  const sanitized = { ...body };
  sensitive.forEach(key => {
    if (sanitized[key]) {
      sanitized[key] = '[REDACTED]';
    }
  });
  return sanitized;
}

function sanitizeProps(props) {
  const sensitive = ['password', 'token', 'secret', 'key'];
  const sanitized = { ...props };
  sensitive.forEach(key => {
    if (sanitized[key]) {
      sanitized[key] = '[REDACTED]';
    }
  });
  return sanitized;
}

function sanitizeState(state) {
  const sensitive = ['password', 'token', 'secret', 'key'];
  const sanitized = { ...state };
  sensitive.forEach(key => {
    if (sanitized[key]) {
      sanitized[key] = '[REDACTED]';
    }
  });
  return sanitized;
}

function sanitizeArgs(args) {
  return args.map(arg => {
    if (typeof arg === 'object' && arg !== null) {
      return sanitizeBody(arg);
    }
    return arg;
  });
}

function sanitizeResult(result) {
  if (typeof result === 'object' && result !== null) {
    return sanitizeBody(result);
  }
  return result;
}

function getClientIP(req) {
  return req.ip || 
         req.connection?.remoteAddress || 
         req.socket?.remoteAddress ||
         req.headers['x-forwarded-for']?.split(',')[0] ||
         'unknown';
}

// Only export if we're in a development environment
if (isDevelopmentEnvironment()) {
  module.exports = {
    withDevErrorHandling,
    withDevMiddlewareErrorHandling,
    createDevErrorBoundary,
    DevErrorFallback,
    useDevPerformance,
    useDevComponentLifecycle,
    withDevApiLogging
  };
} else {
  // In production, export no-op functions
  const noOp = () => {};
  const noOpComponent = () => ({ children }) => children;
  
  module.exports = {
    withDevErrorHandling: (handler) => handler,
    withDevMiddlewareErrorHandling: (middleware) => middleware,
    createDevErrorBoundary: () => noOpComponent,
    DevErrorFallback: noOpComponent,
    useDevPerformance: () => ({ measureAsync: (_, fn) => fn() }),
    useDevComponentLifecycle: noOp,
    withDevApiLogging: (apiCall) => apiCall
  };
}
