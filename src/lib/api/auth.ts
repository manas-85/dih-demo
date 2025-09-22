import { api, apiClient } from './client';
import type {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  ClientListResponse,
} from '@/types/auth';
import type { User } from '@/lib/stores/auth-store';

export interface AuthService {
  getClientList(email: string): Promise<ClientListResponse>;
  login(credentials: LoginCredentials, tenantId?: string): Promise<AuthResponse>;
}

class ApiAuthService implements AuthService {
  async getClientList(email: string): Promise<ClientListResponse> {
    console.log('Making API call to get client list for email:', email);
    console.log('Base URL:', process.env.NEXT_PUBLIC_API_URL);

    try {
      const response = await apiClient.get<ClientListResponse>(
        `/api/v1/auth/get-client-list?email=${email}`
      );
      console.log('Client list response:', response.data);
      debugger;
      return response.data;
    } catch (error) {
      console.error('Error fetching client list:', error);
      throw error;
    }
  }

  async login(credentials: LoginCredentials, tenantId?: string): Promise<AuthResponse> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (tenantId) {
      headers['X-Tenant-Id'] = tenantId;
    }

    const response = await apiClient.post<AuthResponse>(
      `/api/v1/auth/login`,
      {
        email: credentials.email,
        password: credentials.password,
      },
      { headers }
    );

    // Store tokens in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      localStorage.setItem('tenantId', response.data.user.tenantId);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response.data;
  }
}

// Export singleton instance
export const authService = new ApiAuthService();

// Export for dependency injection in tests
export { ApiAuthService };
