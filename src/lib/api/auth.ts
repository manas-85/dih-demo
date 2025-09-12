import { api } from './client';
import type {
  AuthResponse,
  LoginCredentials,
  RegisterData,
} from '@/types/auth';
import type { User } from '@/lib/stores/auth-store';

export interface AuthService {
  login(credentials: LoginCredentials): Promise<AuthResponse>;
  register(data: RegisterData): Promise<AuthResponse>;
  logout(): Promise<void>;
  refreshToken(
    refreshToken: string
  ): Promise<{ token: string; expiresAt: string }>;
  forgotPassword(email: string): Promise<void>;
  resetPassword(token: string, password: string): Promise<void>;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
  getProfile(): Promise<User>;
  updateProfile(data: Partial<User>): Promise<User>;
}

class ApiAuthService implements AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      '/api/auth/login',
      credentials
    );

    // Store tokens in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('refreshToken', response.refreshToken);
      localStorage.setItem('tenantId', response.user.tenantId);
    }

    return response;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/register', data);

    // Store tokens in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('refreshToken', response.refreshToken);
      localStorage.setItem('tenantId', response.user.tenantId);
    }

    return response;
  }

  async logout(): Promise<void> {
    try {
      await api.post('/api/auth/logout');
    } catch (error) {
      // Log error but don't prevent logout
      console.error('Logout API call failed:', error);
    } finally {
      // Always clear local storage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('tenantId');
        localStorage.removeItem('user');
      }
    }
  }

  async refreshToken(
    refreshToken: string
  ): Promise<{ token: string; expiresAt: string }> {
    const response = await api.post<{ token: string; expiresAt: string }>(
      '/api/auth/refresh',
      { refreshToken }
    );

    // Update token in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', response.token);
    }

    return response;
  }

  async forgotPassword(email: string): Promise<void> {
    await api.post('/api/auth/forgot-password', { email });
  }

  async resetPassword(token: string, password: string): Promise<void> {
    await api.post('/api/auth/reset-password', { token, password });
  }

  async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    await api.post('/api/auth/change-password', {
      currentPassword,
      newPassword,
    });
  }

  async getProfile(): Promise<User> {
    return api.get<User>('/api/auth/profile');
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    return api.put<User>('/api/auth/profile', data);
  }
}

// Export singleton instance
export const authService = new ApiAuthService();

// Export for dependency injection in tests
export { ApiAuthService };
