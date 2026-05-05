/**
 * JWT Refresh with Request Queue - Usage Examples
 * 
 * This file demonstrates how to use the enhanced JWT refresh system
 * that handles HTTP calls during token refresh operations.
 */

import { api } from '@/lib/api/client';
import { unifiedTokenRefreshManager } from '@/lib/services/unified-token-refresh-manager';
import { requestQueueManager } from '@/lib/services/request-queue-manager';

// Example 1: Basic API calls that will be automatically queued during token refresh
export async function basicApiCalls() {
  try {
    // These calls will automatically handle token refresh if needed
    const users = await api.get('/api/users');
    const projects = await api.get('/api/projects');
    const settings = await api.get('/api/settings');
    
    console.log('All API calls completed successfully:', { users, projects, settings });
    return { users, projects, settings };
  } catch (error) {
    console.error('API calls failed:', error);
    throw error;
  }
}

// Example 2: Multiple simultaneous requests during token refresh
export async function simultaneousRequestsDuringRefresh() {
  console.log('🚀 Starting multiple simultaneous requests...');
  
  // Start multiple requests at the same time
  const promises = [
    api.get('/api/users'),
    api.get('/api/projects'),
    api.get('/api/dashboard'),
    api.get('/api/notifications'),
    api.get('/api/preferences'),
  ];

  try {
    // All requests will be queued if token refresh is needed
    const results = await Promise.all(promises);
    console.log('✅ All simultaneous requests completed:', results);
    return results;
  } catch (error: any) {
    console.error('❌ Some requests failed:', error);
    throw error;
  }
}

// Example 3: Monitoring refresh status and queue
export function monitorRefreshStatus() {
  const status = unifiedTokenRefreshManager.getRefreshStatus();
  
  console.log('📊 Refresh Status:', {
    isRefreshing: status.isRefreshing,
    hasActivePromise: status.hasActivePromise,
    isTimerActive: status.isTimerActive,
    queueSize: status.queueStatus.size,
    oldestRequestAge: status.queueStatus.oldestRequestAge,
    isQueueActive: status.queueStatus.isActive,
  });

  return status;
}

// Example 4: Handling specific request types with custom options
export async function customRequestOptions() {
  try {
    // Request that skips token refresh (for public endpoints)
    const publicData = await api.get('/api/public/data', undefined, {
      skipTokenRefresh: true,
    });

    // Request with custom retry settings
    const criticalData = await api.get('/api/critical/data', undefined, {
      maxRetries: 5,
      retryDelay: 2000,
    });

    // Request with rate limiting disabled
    const bulkData = await api.get('/api/bulk/data', undefined, {
      rateLimit: false,
    });

    return { publicData, criticalData, bulkData };
  } catch (error: any) {
    console.error('Custom requests failed:', error);
    throw error;
  }
}

// Example 5: Error handling during token refresh
export async function errorHandlingExample() {
  try {
    // This will trigger token refresh if token is expired
    const data = await api.get('/api/protected/data');
    return data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      console.log('🔐 Authentication failed - user needs to login again');
      // Handle authentication failure
    } else if (error.message?.includes('Request queue is full')) {
      console.log('📋 Too many requests queued - retry later');
      // Handle queue overflow
    } else {
      console.log('❌ Other error occurred:', error.message);
      // Handle other errors
    }
    throw error;
  }
}

// Example 6: Manual token refresh
export async function manualTokenRefresh() {
  try {
    console.log('🔄 Manually refreshing token...');
    await unifiedTokenRefreshManager.manualRefresh();
    console.log('✅ Manual token refresh completed');
  } catch (error) {
    console.error('❌ Manual token refresh failed:', error);
    throw error;
  }
}

// Example 7: Cleanup and emergency stop
export function emergencyCleanup() {
  console.log('🛑 Performing emergency cleanup...');
  
  // Stop all refresh operations and clear queues
  unifiedTokenRefreshManager.forceStop();
  
  console.log('✅ Emergency cleanup completed');
}

// Example 8: Real-world scenario - Dashboard data loading
export async function loadDashboardData() {
  console.log('📊 Loading dashboard data...');
  
  try {
    // These requests will be queued if token refresh is needed
    const [userProfile, notifications, recentActivity, analytics] = await Promise.all([
      api.get('/api/user/profile'),
      api.get('/api/notifications'),
      api.get('/api/activity/recent'),
      api.get('/api/analytics/summary'),
    ]);

    console.log('✅ Dashboard data loaded successfully');
    return {
      userProfile,
      notifications,
      recentActivity,
      analytics,
    };
  } catch (error) {
    console.error('❌ Failed to load dashboard data:', error);
    throw error;
  }
}

// Example 9: Testing the queue system
export async function testQueueSystem() {
  console.log('🧪 Testing queue system...');
  
  // Get initial status
  const initialStatus = monitorRefreshStatus();
  console.log('Initial status:', initialStatus);
  
  // Make multiple requests that might trigger token refresh
  const promises = Array.from({ length: 10 }, (_, i) => 
    api.get(`/api/test/endpoint-${i}`)
  );
  
  try {
    const results = await Promise.all(promises);
    console.log('✅ All test requests completed');
    return results;
  } catch (error) {
    console.error('❌ Test requests failed:', error);
    throw error;
  } finally {
    // Check final status
    const finalStatus = monitorRefreshStatus();
    console.log('Final status:', finalStatus);
  }
}

// Example 10: Integration with React components
export const useApiWithQueue = () => {
  const makeRequest = async <T>(url: string, options?: any): Promise<T> => {
    try {
      return await api.get<T>(url, undefined, options);
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  };

  const getRefreshStatus = () => {
    return unifiedTokenRefreshManager.getRefreshStatus();
  };

  return {
    makeRequest,
    getRefreshStatus,
    isRefreshing: () => unifiedTokenRefreshManager.getRefreshStatus().isRefreshing,
    queueSize: () => unifiedTokenRefreshManager.getRefreshStatus().queueStatus.size,
  };
};
