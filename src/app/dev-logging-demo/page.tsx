/**
 * Development Logging Demo Page
 * 
 * This page demonstrates the development logging functionality.
 * It includes interactive examples and API testing capabilities.
 * 
 * @author Augment-UI Team
 * @version 1.0.0
 */

import { DevLoggingDemo } from '@/components/examples/DevLoggingDemo';

export default function DevLoggingDemoPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <DevLoggingDemo title="Development Logging System Demo" />
      </div>
    </div>
  );
}
