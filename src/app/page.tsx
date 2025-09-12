export default function HomePage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: '#f5f5f5',
      }}
    >
      <div>
        <h1
          style={{
            fontSize: '3rem',
            fontWeight: 700,
            marginBottom: '1rem',
            color: '#1976d2',
          }}
        >
          Welcome to Augment UI
        </h1>
        <p
          style={{
            fontSize: '1.25rem',
            marginBottom: '2rem',
            color: '#666',
            maxWidth: '600px',
          }}
        >
          Enterprise Web Application - Event-Driven Frontend Foundation built with Next.js 15,
          TypeScript, Material-UI, and Prettier + ESLint with pre-commit hooks
        </p>
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#1976d2',
              color: 'white',
              borderRadius: '8px',
            }}
          >
            ⚡ Next.js 15.5.2
          </div>
          <div
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#dc004e',
              color: 'white',
              borderRadius: '8px',
            }}
          >
            📦 TypeScript 5.6.3
          </div>
          <div
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#4caf50',
              color: 'white',
              borderRadius: '8px',
            }}
          >
            🎨 Material-UI v5
          </div>
        </div>
      </div>
    </div>
  );
}
