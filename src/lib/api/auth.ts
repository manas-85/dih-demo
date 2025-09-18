import {api, apiClient} from './client';
import type {AuthResponse, LoginCredentials, RegisterData, ClientListResponse} from '@/types/auth';
import type {User} from '@/lib/stores/auth-store';

export interface AuthService {
    getClientList(email: string): Promise<ClientListResponse>;

    login(credentials: LoginCredentials, tenantId?: string): Promise<AuthResponse>;

    register(data: RegisterData): Promise<AuthResponse>;

    logout(): Promise<void>;

    forgotPassword(email: string): Promise<void>;

    resetPassword(token: string, password: string): Promise<void>;

    changePassword(currentPassword: string, newPassword: string): Promise<void>;

    getProfile(): Promise<User>;

    updateProfile(data: Partial<User>): Promise<User>;
}

class ApiAuthService implements AuthService {
    async getClientList(email: string): Promise<ClientListResponse> {
        console.log('Making API call to get client list for email:', email);
        console.log('Base URL:', process.env.NEXT_PUBLIC_API_URL);

        try {
            const response = await apiClient.get<ClientListResponse>(`/api/v1/auth/get-client-list?email=${email}`);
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
            {headers}
        );

        // Store tokens in localStorage
        if (typeof window !== 'undefined') {
            // localStorage.setItem('authToken', response.data.accessToken);
            // localStorage.setItem('refreshToken', response.data.refreshToken);
            localStorage.setItem('tenantId', response.data.user.tenantId);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        }

        return response.data;
    }

    async register(data: RegisterData): Promise<AuthResponse> {
        const response = await apiClient.post<AuthResponse>(`/api/v1/auth/register`, data);
        return response.data;
    }

    async logout(): Promise<void> {
        try {
            await apiClient.post('/api/v1/auth/logout');
        } catch (error) {
            console.error('Logout API error:', error);
        }

        // Clear tokens from localStorage
        if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('tenantId');
            localStorage.removeItem('user');
        }
    }

    async forgotPassword(email: string): Promise<void> {
        await apiClient.post('/api/v1/auth/forgot-password', {email});
    }

    async resetPassword(token: string, password: string): Promise<void> {
        await apiClient.post('/api/v1/auth/reset-password', {token, password});
    }

    async changePassword(currentPassword: string, newPassword: string): Promise<void> {
        await apiClient.post('/api/v1/auth/change-password', {
            currentPassword,
            newPassword,
        });
    }

    async getProfile(): Promise<User> {
        const response = await apiClient.get<User>('/api/v1/auth/profile');
        return response.data;
    }

    async updateProfile(data: Partial<User>): Promise<User> {
        const response = await apiClient.patch<User>('/api/v1/auth/profile', data);
        return response.data;
    }
}

// Export singleton instance
export const authService = new ApiAuthService();

// Export for dependency injection in tests
export {ApiAuthService};
