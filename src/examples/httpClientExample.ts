/**
 * HTTP Client Usage Examples
 *
 * This file demonstrates how to use the HTTP client utility with various timeout configurations.
 * Run these examples to see the timeout functionality in action.
 */

import {
  httpClient,
  httpRequest,
  HttpTimeoutError,
  HttpNetworkError,
} from '@/lib/utils/httpClient';

// Example data types
interface User {
  id: number;
  name: string;
  email: string;
}

interface CreateUserRequest {
  name: string;
  email: string;
}

// Example 1: Basic GET request with default timeout (30 seconds)
export async function fetchUsersWithDefaultTimeout(): Promise<User[]> {
  try {
    console.log('Fetching users with default 30s timeout...');
    const users = await httpClient.get<User[]>('/api/users');
    console.log('Users fetched successfully:', users);
    return users;
  } catch (error) {
    if (error instanceof HttpTimeoutError) {
      console.error('Request timed out:', error.message);
    } else {
      console.error('Error fetching users:', error);
    }
    throw error;
  }
}

// Example 2: GET request with custom timeout (5 seconds)
export async function fetchUsersWithCustomTimeout(): Promise<User[]> {
  try {
    console.log('Fetching users with custom 5s timeout...');
    const users = await httpClient.get<User[]>('/api/users', {
      timeout: 5000, // 5 seconds
    });
    console.log('Users fetched successfully:', users);
    return users;
  } catch (error) {
    if (error instanceof HttpTimeoutError) {
      console.error('Request timed out after 5 seconds:', error.message);
    } else {
      console.error('Error fetching users:', error);
    }
    throw error;
  }
}

// Example 3: POST request with custom timeout and headers
export async function createUserWithTimeout(
  userData: CreateUserRequest
): Promise<User> {
  try {
    console.log('Creating user with 10s timeout...');
    const newUser = await httpClient.post<User>('/api/users', userData, {
      timeout: 10000, // 10 seconds
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': 'user-creation-' + Date.now(),
      },
    });
    console.log('User created successfully:', newUser);
    return newUser;
  } catch (error) {
    if (error instanceof HttpTimeoutError) {
      console.error('User creation timed out:', error.message);
    } else if (error instanceof HttpNetworkError) {
      console.error('Network error during user creation:', error.message);
    } else {
      console.error('Error creating user:', error);
    }
    throw error;
  }
}

// Example 4: Request with retry on timeout
export async function fetchSlowDataWithRetry(): Promise<any> {
  try {
    console.log('Fetching slow data with retry on timeout...');
    const data = await httpClient.get('/api/slow-endpoint', {
      timeout: 3000, // 3 seconds
      retryOnTimeout: true,
      retryAttempts: 2,
      retryDelay: 1000, // 1 second delay between retries
    });
    console.log('Slow data fetched successfully:', data);
    return data;
  } catch (error) {
    if (error instanceof HttpTimeoutError) {
      console.error('All retry attempts failed due to timeout:', error.message);
    } else {
      console.error('Error fetching slow data:', error);
    }
    throw error;
  }
}

// Example 5: Using the generic httpRequest function
export async function genericRequestExample(): Promise<any> {
  try {
    console.log('Making generic request with custom timeout...');
    const response = await httpRequest(
      {
        method: 'GET',
        url: '/api/data',
        params: { page: 1, limit: 10 },
      },
      {
        timeout: 8000, // 8 seconds
        headers: {
          Accept: 'application/json',
        },
      }
    );
    console.log('Generic request successful:', response);
    return response;
  } catch (error) {
    if (error instanceof HttpTimeoutError) {
      console.error('Generic request timed out:', error.message);
    } else {
      console.error('Error in generic request:', error);
    }
    throw error;
  }
}

// Example 6: PUT request with timeout
export async function updateUserWithTimeout(
  id: number,
  userData: Partial<User>
): Promise<User> {
  try {
    console.log(`Updating user ${id} with 15s timeout...`);
    const updatedUser = await httpClient.put<User>(
      `/api/users/${id}`,
      userData,
      {
        timeout: 15000, // 15 seconds
      }
    );
    console.log('User updated successfully:', updatedUser);
    return updatedUser;
  } catch (error) {
    if (error instanceof HttpTimeoutError) {
      console.error('User update timed out:', error.message);
    } else {
      console.error('Error updating user:', error);
    }
    throw error;
  }
}

// Example 7: DELETE request with timeout
export async function deleteUserWithTimeout(id: number): Promise<void> {
  try {
    console.log(`Deleting user ${id} with 5s timeout...`);
    await httpClient.delete(`/api/users/${id}`, {
      timeout: 5000, // 5 seconds
    });
    console.log('User deleted successfully');
  } catch (error) {
    if (error instanceof HttpTimeoutError) {
      console.error('User deletion timed out:', error.message);
    } else {
      console.error('Error deleting user:', error);
    }
    throw error;
  }
}

// Example 8: Batch requests with different timeouts
export async function batchRequestsExample(): Promise<{
  users: User[];
  posts: any[];
}> {
  try {
    console.log('Making batch requests with different timeouts...');

    // Start both requests concurrently
    const [users, posts] = await Promise.allSettled([
      httpClient.get<User[]>('/api/users', { timeout: 10000 }), // 10s timeout
      httpClient.get<any[]>('/api/posts', { timeout: 5000 }), // 5s timeout
    ]);

    const result = {
      users: users.status === 'fulfilled' ? users.value : [],
      posts: posts.status === 'fulfilled' ? posts.value : [],
    };

    if (users.status === 'rejected') {
      console.error('Failed to fetch users:', users.reason);
    }
    if (posts.status === 'rejected') {
      console.error('Failed to fetch posts:', posts.reason);
    }

    console.log('Batch requests completed:', result);
    return result;
  } catch (error) {
    console.error('Error in batch requests:', error);
    throw error;
  }
}

// Example 9: Error handling demonstration
export async function errorHandlingExample(): Promise<void> {
  try {
    // This will likely timeout
    await httpClient.get('/api/very-slow-endpoint', {
      timeout: 1000, // 1 second - very short timeout
    });
  } catch (error) {
    if (error instanceof HttpTimeoutError) {
      console.log('Caught timeout error:');
      console.log('- Timeout duration:', error.timeout, 'ms');
      console.log('- URL:', error.url);
      console.log('- Method:', error.method);
      console.log('- Message:', error.message);
    } else if (error instanceof HttpNetworkError) {
      console.log('Caught network error:');
      console.log('- URL:', error.url);
      console.log('- Method:', error.method);
      console.log('- Original error:', error.originalError.message);
    } else {
      console.log('Caught other error:', error);
    }
  }
}

// Example 10: Real-world usage in a React component (commented out for reference)
/*
import { useState, useEffect } from 'react';
import { httpClient, HttpTimeoutError } from '@/lib/utils/httpClient';

export function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUsers() {
      try {
        setLoading(true);
        setError(null);
        
        // Use custom timeout for user list
        const userData = await httpClient.get<User[]>('/api/users', {
          timeout: 10000, // 10 seconds
        });
        
        setUsers(userData);
      } catch (err) {
        if (err instanceof HttpTimeoutError) {
          setError('Request timed out. Please try again.');
        } else {
          setError('Failed to load users. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  if (loading) return <div>Loading users...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>Users</h2>
      {users.map(user => (
        <div key={user.id}>
          {user.name} - {user.email}
        </div>
      ))}
    </div>
  );
}
*/

// Export all examples for easy testing
export const examples = {
  fetchUsersWithDefaultTimeout,
  fetchUsersWithCustomTimeout,
  createUserWithTimeout,
  fetchSlowDataWithRetry,
  genericRequestExample,
  updateUserWithTimeout,
  deleteUserWithTimeout,
  batchRequestsExample,
  errorHandlingExample,
};
