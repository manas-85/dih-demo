import { FullConfig } from '@playwright/test';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting global teardown...');
  
  // Add global teardown logic here, such as:
  // - Cleaning up test database
  // - Stopping external services
  // - Removing test data
  
  console.log('✅ Global teardown completed');
}

export default globalTeardown;