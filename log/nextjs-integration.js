/**
 * Next.js Integration Module
 * 
 * This module provides seamless integration of the global error handler
 * with Next.js applications, including:
 * - Server-side error handling
 * - Client-side error boundary integration
 * - API route error handling
 * - Middleware error handling
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

const errorHandler = require('./error-handler');
const logger = require('./utils/logger');

/**
 * Initializes the error handler for Next.js
 * This should be called early in the application lifecycle
 * @param {Object} options - Initialization options
 */
function initializeNextJsErrorHandler(options = {}) {
  // Initialize the global error handler
  errorHandler.initialize({
    ENABLE_GRACEFUL_SHUTDOWN: true,
    CAPTURE_REQUEST_CONTEXT: true,
    CAPTURE_STACK_TRACES: true,
    ...options
  });

  logger.info('Next.js error handler initialized', {
    nextVersion: process.env.NEXT_VERSION || 'unknown',
    nodeEnv: process.env.NODE_ENV
  });
}

/**
 * Creates a Next.js API route wrapper that handles errors
 * @param {Function} handler - API route handler function
 * @param {Object} options - Wrapper options
 * @returns {Function} - Wrapped API route handler
 */
function withErrorHandling(handler, options = {}) {
  return async (req, res) => {
    try {
      // Set request context for error tracking
      errorHandler.setRequestContext(req);
      
      // Add error handling headers
      res.setHeader('X-Error-Handler', 'enabled');
      
      // Call the original handler
      await handler(req, res);
      
    } catch (error) {
      // Log the error with full context
      errorHandler.logError(error, {
        route: req.url,
        method: req.method,
        handler: handler.name,
        ...options.context
      });
      
      // Send error response
      if (!res.headersSent) {
        const statusCode = error.statusCode || error.status || 500;
        const errorId = error.errorId || 'unknown';
        
        res.status(statusCode).json({
          error: {
            id: errorId,
            message: process.env.NODE_ENV === 'production' 
              ? 'Internal Server Error' 
              : error.message,
            ...(process.env.NODE_ENV !== 'production' && { 
              stack: error.stack,
              details: error.details 
            })
          }
        });
      }
    } finally {
      // Clear request context
      errorHandler.clearRequestContext();
    }
  };
}

/**
 * Creates a Next.js middleware wrapper that handles errors
 * @param {Function} middleware - Middleware function
 * @param {Object} options - Wrapper options
 * @returns {Function} - Wrapped middleware function
 */
function withMiddlewareErrorHandling(middleware, options = {}) {
  return async (req, res, next) => {
    try {
      // Set request context
      errorHandler.setRequestContext(req);
      
      // Call the original middleware
      await middleware(req, res, next);
      
    } catch (error) {
      // Log the error
      errorHandler.logError(error, {
        middleware: middleware.name,
        route: req.url,
        method: req.method,
        ...options.context
      });
      
      // Continue to next middleware or error handler
      if (next) {
        next(error);
      } else {
        // If no next function, send error response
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
    } finally {
      // Clear request context
      errorHandler.clearRequestContext();
    }
  };
}

/**
 * Creates a React Error Boundary component for client-side error handling
 * @param {Object} options - Error boundary options
 * @returns {React.Component} - Error boundary component
 */
function createErrorBoundary(options = {}) {
  const { 
    fallback: FallbackComponent = DefaultErrorFallback,
    onError = null,
    level = 'error'
  } = options;

  return class NextJsErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
      return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
      this.setState({ errorInfo });
      
      // Log the error to our error handler
      const errorContext = {
        componentStack: errorInfo.componentStack,
        errorBoundary: true,
        ...options.context
      };
      
      // Send error to server for logging
      if (typeof window !== 'undefined') {
        fetch('/api/log-error', {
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
            context: errorContext,
            level,
            timestamp: new Date().toISOString()
          })
        }).catch(logError => {
          console.error('Failed to log error to server:', logError);
        });
      }
      
      // Call custom error handler if provided
      if (onError) {
        onError(error, errorContext);
      }
    }

    render() {
      if (this.state.hasError) {
        return React.createElement(FallbackComponent, {
          error: this.state.error,
          errorInfo: this.state.errorInfo
        });
      }

      return this.props.children;
    }
  };
}

/**
 * Default error fallback component
 * @param {Object} props - Component props
 * @returns {React.Element} - Error fallback JSX
 */
function DefaultErrorFallback({ error, errorInfo }) {
  return React.createElement('div', {
    style: {
      padding: '2rem',
      textAlign: 'center',
      backgroundColor: '#fafafa',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, [
    React.createElement('div', {
      key: 'error-container',
      style: {
        maxWidth: '500px',
        padding: '2rem',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }
    }, [
      React.createElement('h2', {
        key: 'error-title',
        style: { color: '#f44336', marginBottom: '1rem' }
      }, 'Something went wrong'),
      React.createElement('p', {
        key: 'error-message',
        style: { color: '#666', marginBottom: '2rem' }
      }, 'An unexpected error occurred. Please try refreshing the page.'),
      process.env.NODE_ENV === 'development' && React.createElement('details', {
        key: 'error-details',
        style: { textAlign: 'left', marginBottom: '2rem' }
      }, [
        React.createElement('summary', { key: 'summary' }, 'Error Details'),
        React.createElement('pre', {
          key: 'error-stack',
          style: { fontSize: '0.75rem', overflow: 'auto' }
        }, error?.stack || 'No stack trace available')
      ]),
      React.createElement('button', {
        key: 'retry-button',
        onClick: () => window.location.reload(),
        style: {
          backgroundColor: '#1976d2',
          color: 'white',
          border: 'none',
          padding: '0.75rem 2rem',
          borderRadius: '8px',
          cursor: 'pointer'
        }
      }, 'Reload Page')
    ])
  ]);
}

/**
 * Creates a custom error page component for Next.js
 * @param {Object} options - Error page options
 * @returns {React.Component} - Error page component
 */
function createErrorPage(options = {}) {
  const { 
    title = 'Something went wrong',
    description = 'An unexpected error occurred. Please try again.',
    showDetails = process.env.NODE_ENV !== 'production'
  } = options;

  return function ErrorPage({ error, reset }) {
    React.useEffect(() => {
      // Log the error
      if (error) {
        const errorContext = {
          page: 'error-page',
          ...options.context
        };
        
        // Send error to server for logging
        fetch('/api/log-error', {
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
            context: errorContext,
            level: 'error',
            timestamp: new Date().toISOString()
          })
        }).catch(logError => {
          console.error('Failed to log error to server:', logError);
        });
      }
    }, [error]);

    return React.createElement('div', {
      style: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        backgroundColor: '#fafafa'
      }
    }, React.createElement('div', {
      style: {
        maxWidth: '500px',
        width: '100%',
        padding: '2rem',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        textAlign: 'center'
      }
    }, [
      React.createElement('h2', {
        key: 'title',
        style: { color: '#f44336', marginBottom: '1rem' }
      }, title),
      React.createElement('p', {
        key: 'description',
        style: { color: '#666', marginBottom: '2rem' }
      }, description),
      showDetails && error && React.createElement('details', {
        key: 'details',
        style: { textAlign: 'left', marginBottom: '2rem' }
      }, [
        React.createElement('summary', { key: 'summary' }, 'Error Details'),
        React.createElement('pre', {
          key: 'stack',
          style: { fontSize: '0.75rem', overflow: 'auto' }
        }, error.stack)
      ]),
      reset && React.createElement('button', {
        key: 'retry',
        onClick: reset,
        style: {
          backgroundColor: '#1976d2',
          color: 'white',
          border: 'none',
          padding: '0.75rem 2rem',
          borderRadius: '8px',
          cursor: 'pointer'
        }
      }, 'Try again')
    ]));
  };
}

/**
 * Creates an API route for logging client-side errors
 * @returns {Function} - API route handler
 */
function createErrorLoggingApi() {
  return withErrorHandling(async (req, res) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const { error, context, level = 'error', timestamp } = req.body;

    if (!error) {
      return res.status(400).json({ error: 'Error data is required' });
    }

    // Log the error using our error handler
    const errorObj = new Error(error.message);
    errorObj.name = error.name;
    errorObj.stack = error.stack;

    errorHandler.logError(errorObj, {
      ...context,
      clientSide: true,
      timestamp: timestamp || new Date().toISOString()
    }, level);

    res.status(200).json({ success: true });
  });
}

module.exports = {
  initializeNextJsErrorHandler,
  withErrorHandling,
  withMiddlewareErrorHandling,
  createErrorBoundary,
  createErrorPage,
  createErrorLoggingApi,
  DefaultErrorFallback
};
