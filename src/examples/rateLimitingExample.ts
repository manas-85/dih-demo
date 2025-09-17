import { api } from '@/lib/api/client';
import { createRateLimiter } from '@/lib/utils/rateLimiter';

// /**
//  * Example usage of API rate limiting functionality
//  *
//  * This file demonstrates:
//  * 1. Default rate limiting (enabled by default)
//  * 2. Bypassing rate limiting for specific requests
//  * 3. Using custom rate limiters with different configurations
//  * 4. Monitoring rate limiter status
//  */
//
// // Example 1: Default rate limiting (100 requests per 60 seconds)
// export const exampleWithDefaultRateLimit = async () => {
//   console.log('=== Example 1: Default Rate Limiting ===');
//
//   try {
//     // This request will use the default rate limiter (100 req/60s)
//     const userData = await api.get('/api/users/profile');
//     console.log('User profile fetched:', userData);
//
//     // This request will also be rate limited
//     const notifications = await api.get('/api/notifications');
//     console.log('Notifications fetched:', notifications);
//   } catch (error) {
//     console.error('Error with default rate limiting:', error);
//   }
// };
//
// // Example 2: Bypassing rate limiting for critical requests
// export const exampleBypassRateLimit = async () => {
//   console.log('=== Example 2: Bypassing Rate Limiting ===');
//
//   try {
//     // Critical request that bypasses rate limiting
//     const criticalData = await api.get('/api/critical/health-check', undefined, {
//       rateLimit: false,
//     });
//     console.log('Critical health check (bypassed rate limit):', criticalData);
//
//     // Regular request that uses rate limiting
//     const regularData = await api.get('/api/users/list');
//     console.log('Regular user list (rate limited):', regularData);
//   } catch (error) {
//     console.error('Error with bypassed rate limiting:', error);
//   }
// };
//
// // Example 3: Custom rate limiter for specific use cases
// export const exampleCustomRateLimiter = async () => {
//   console.log('=== Example 3: Custom Rate Limiter ===');
//
//   // Create a custom rate limiter for high-frequency operations
//   const highFrequencyLimiter = createRateLimiter({
//     maxRequests: 10, // Only 10 requests
//     windowMs: 1000, // per second
//     queueMaxSize: 50,
//   });
//
//   // Create a custom rate limiter for low-frequency operations
//   const lowFrequencyLimiter = createRateLimiter({
//     maxRequests: 5, // Only 5 requests
//     windowMs: 30000, // per 30 seconds
//     queueMaxSize: 20,
//   });
//
//   try {
//     // Use high-frequency limiter for rapid requests
//     const rapidRequests = await Promise.all([
//       api.get('/api/search?q=term1', undefined, {
//         rateLimiter: highFrequencyLimiter,
//       }),
//       api.get('/api/search?q=term2', undefined, {
//         rateLimiter: highFrequencyLimiter,
//       }),
//       api.get('/api/search?q=term3', undefined, {
//         rateLimiter: highFrequencyLimiter,
//       }),
//     ]);
//     console.log('Rapid search requests completed:', rapidRequests.length);
//
//     // Use low-frequency limiter for expensive operations
//     const expensiveOperation = await api.post(
//       '/api/analytics/generate-report',
//       {
//         dateRange: '2024-01-01 to 2024-12-31',
//       },
//       { rateLimiter: lowFrequencyLimiter }
//     );
//     console.log('Expensive analytics report generated:', expensiveOperation);
//   } catch (error) {
//     console.error('Error with custom rate limiters:', error);
//   }
// };
//
// // Example 4: Monitoring rate limiter status
// export const exampleMonitorRateLimiter = async () => {
//   console.log('=== Example 4: Monitoring Rate Limiter ===');
//
//   const customLimiter = createRateLimiter({
//     maxRequests: 3,
//     windowMs: 5000, // 5 seconds
//     queueMaxSize: 10,
//   });
//
//   // Monitor the rate limiter status
//   const logStatus = () => {
//     const status = customLimiter.getQueueStatus();
//     console.log('Rate Limiter Status:', {
//       queueLength: status.queueLength,
//       tokensAvailable: status.tokensAvailable,
//       maxTokens: status.maxTokens,
//       isProcessing: status.isProcessing,
//     });
//   };
//
//   try {
//     // Make several requests to see the rate limiter in action
//     const requests = [];
//
//     for (let i = 0; i < 8; i++) {
//       requests.push(
//         api
//           .get(`/api/test/request-${i}`, undefined, {
//             rateLimiter: customLimiter,
//           })
//           .then(result => {
//             console.log(`Request ${i} completed`);
//             logStatus();
//             return result;
//           })
//           .catch(error => {
//             console.log(`Request ${i} failed:`, error.message);
//             logStatus();
//             throw error;
//           })
//       );
//     }
//
//     // Wait for all requests to complete
//     await Promise.allSettled(requests);
//   } catch (error) {
//     console.error('Error monitoring rate limiter:', error);
//   }
// };
//
// // Example 5: Real-world usage scenarios
// export const exampleRealWorldScenarios = async () => {
//   console.log('=== Example 5: Real-world Scenarios ===');
//
//   try {
//     // Scenario 1: User dashboard with mixed request types
//     console.log('Loading user dashboard...');
//
//     // Critical user data - bypass rate limiting
//     const userProfile = await api.get('/api/users/profile', undefined, {
//       rateLimit: false,
//     });
//
//     // Regular dashboard data - use default rate limiting
//     const [notifications, recentActivity, stats] = await Promise.all([
//       api.get('/api/notifications'),
//       api.get('/api/activity/recent'),
//       api.get('/api/dashboard/stats'),
//     ]);
//
//     console.log('Dashboard loaded successfully');
//
//     // Scenario 2: Search functionality with custom rate limiting
//     console.log('Performing search operations...');
//
//     const searchLimiter = createRateLimiter({
//       maxRequests: 5,
//       windowMs: 2000, // 2 seconds
//       queueMaxSize: 20,
//     });
//
//     const searchResults = await Promise.all([
//       api.get('/api/search/users?q=john', undefined, {
//         rateLimiter: searchLimiter,
//       }),
//       api.get('/api/search/posts?q=react', undefined, {
//         rateLimiter: searchLimiter,
//       }),
//       api.get('/api/search/projects?q=nextjs', undefined, {
//         rateLimiter: searchLimiter,
//       }),
//     ]);
//
//     console.log('Search completed:', searchResults.length, 'results');
//
//     // Scenario 3: File upload with no rate limiting
//     console.log('Uploading files...');
//
//     const fileData = new FormData();
//     fileData.append('file', new Blob(['test content'], { type: 'text/plain' }), 'test.txt');
//
//     const uploadResult = await api.post('/api/files/upload', fileData, {
//       rateLimit: false, // File uploads should not be rate limited
//     });
//
//     console.log('File uploaded successfully:', uploadResult);
//   } catch (error) {
//     console.error('Error in real-world scenarios:', error);
//   }
// };
//
// // Example 6: Error handling and queue management
// export const exampleErrorHandling = async () => {
//   console.log('=== Example 6: Error Handling ===');
//
//   const strictLimiter = createRateLimiter({
//     maxRequests: 2,
//     windowMs: 10000, // 10 seconds
//     queueMaxSize: 3, // Small queue
//   });
//
//   try {
//     // Make more requests than the queue can handle
//     const requests = [];
//
//     for (let i = 0; i < 6; i++) {
//       requests.push(
//         api
//           .get(`/api/test/request-${i}`, undefined, {
//             rateLimiter: strictLimiter,
//           })
//           .then(result => {
//             console.log(`Request ${i} succeeded`);
//             return result;
//           })
//           .catch(error => {
//             console.log(`Request ${i} failed:`, error.message);
//             return null;
//           })
//       );
//     }
//
//     const results = await Promise.allSettled(requests);
//     const successful = results.filter(r => r.status === 'fulfilled').length;
//     const failed = results.filter(r => r.status === 'rejected').length;
//
//     console.log(`Results: ${successful} successful, ${failed} failed`);
//   } catch (error) {
//     console.error('Error in error handling example:', error);
//   }
// };
//
// // Run all examples
//
//
// // Export individual examples for testing
// export {
//   exampleWithDefaultRateLimit,
//   exampleBypassRateLimit,
//   exampleCustomRateLimiter,
//   exampleMonitorRateLimiter,
//   exampleRealWorldScenarios,
//   exampleErrorHandling,
// };
