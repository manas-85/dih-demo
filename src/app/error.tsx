'use client';

import { useEffect } from 'react';
import { safeFetch } from '@/lib/api/safe-fetch';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to our error handler
    const logError = async () => {
      try {
        await safeFetch('/api/log-error', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          skipTokenRefresh: true,
          maxRetries: 0,
          body: JSON.stringify({
            error: {
              name: error.name,
              message: error.message,
              stack: error.stack,
            },
            context: {
              page: 'error-boundary',
              digest: error.digest,
              timestamp: new Date().toISOString(),
            },
            level: 'error',
          }),
        });
      } catch (logError) {
        console.error('Failed to log error to server:', logError);
      }
    };

    logError();
    console.error('Application Error:', error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        backgroundColor: '#fafafa',
      }}
    >
      <div
        style={{
          maxWidth: '500px',
          width: '100%',
          padding: '2rem',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: '3rem',
            marginBottom: '1rem',
            color: '#f44336',
          }}
        >
          ⚠️
        </div>
        <h2
          style={{
            fontSize: '1.5rem',
            fontWeight: '600',
            color: '#f44336',
            marginBottom: '1rem',
          }}
        >
          Something went wrong
        </h2>
        <p
          style={{
            color: '#666',
            marginBottom: '2rem',
            lineHeight: '1.6',
          }}
        >
          We're sorry, but something unexpected happened. Please try refreshing the page or contact
          support if the problem persists.
        </p>
        {process.env.NODE_ENV === 'development' && (
          <div
            style={{
              padding: '1rem',
              backgroundColor: '#f5f5f5',
              borderRadius: '8px',
              marginBottom: '2rem',
              textAlign: 'left',
            }}
          >
            <pre
              style={{
                fontSize: '0.75rem',
                color: '#666',
                overflow: 'auto',
                maxHeight: '200px',
              }}
            >
              {error.message}
            </pre>
          </div>
        )}
        <button
          onClick={reset}
          style={{
            backgroundColor: '#1976d2',
            color: 'white',
            border: 'none',
            padding: '0.75rem 2rem',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
          }}
          onMouseOver={e => (e.currentTarget.style.backgroundColor = '#1565c0')}
          onMouseOut={e => (e.currentTarget.style.backgroundColor = '#1976d2')}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
