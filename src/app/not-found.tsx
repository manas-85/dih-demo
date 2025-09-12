import Link from 'next/link';

export default function NotFound() {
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
            fontSize: '4rem',
            fontWeight: '700',
            color: '#1976d2',
            marginBottom: '1rem',
          }}
        >
          404
        </div>
        <h2
          style={{
            fontSize: '1.5rem',
            fontWeight: '600',
            color: '#333',
            marginBottom: '1rem',
          }}
        >
          Page Not Found
        </h2>
        <p
          style={{
            color: '#666',
            marginBottom: '2rem',
            lineHeight: '1.6',
          }}
        >
          Sorry, we couldn't find the page you're looking for. The page might
          have been moved, deleted, or you may have entered an incorrect URL.
        </p>
        <Link
          href="/"
          style={{
            display: 'inline-block',
            backgroundColor: '#1976d2',
            color: 'white',
            textDecoration: 'none',
            padding: '0.75rem 2rem',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: '500',
            transition: 'background-color 0.2s',
          }}
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
}
