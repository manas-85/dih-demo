/**
 * Development Logging Demo Page
 *
 * This page demonstrates the development logging functionality.
 * It includes interactive examples and API testing capabilities.
 *
 * @author Augment-UI Team
 * @version 1.0.0
 */

'use client';

import dynamic from 'next/dynamic';

// Only load the component in development to avoid Node.js module imports in production
const DevLoggingDemo = dynamic(
  () => import('@/components/examples/DevLoggingDemo').then(mod => ({ default: mod.DevLoggingDemo })),
  {
    ssr: false,
    loading: () => <p>Loading...</p>
  }
);

export default function DevLoggingDemoPage() {
  // Only render in development to avoid Node.js fs module issues
  if (process.env.NODE_ENV === 'production') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto py-8">
          <h1 className="text-3xl font-bold mb-8">Development Logging Demo</h1>
          <p>This demo is only available in development mode.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <DevLoggingDemo title="Development Logging System Demo" />
      </div>
    </div>
  );
}
