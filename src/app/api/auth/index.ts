import type { User } from 'src/types/user';
import { createResourceId } from 'src/lib/utils/create-resource-id';
import { decode, JWT_EXPIRES_IN, JWT_SECRET, sign } from 'src/lib/utils/jwt';
import { wait } from 'src/lib/utils/wait';
import axios from 'axios';
import { useAuthStore } from 'src/lib/stores/auth-store';

import { users } from './data';
import { ClientListResponseDTO, LoginResponseDTO } from '@/types/auth';

const STORAGE_KEY = 'users';

// NOTE: We use sessionStorage since memory storage is lost after page reload.
//  This should be replaced with a server call that returns DB persisted data.

const getPersistedUsers = (): User[] => {
  try {
    const data = sessionStorage.getItem(STORAGE_KEY);

    if (!data) {
      return [];
    }

    return JSON.parse(data) as User[];
  } catch (err) {
    console.error(err);
    return [];
  }
};

const persistUser = (user: User): void => {
  try {
    const users = getPersistedUsers();
    const data = JSON.stringify([...users, user]);
    sessionStorage.setItem(STORAGE_KEY, data);
  } catch (err) {
    console.error(err);
  }
};

type SignInRequest = {
  email: string;
  password: string;
};

type SignInResponse = Promise<{
  accessToken: string;
}>;

type SignUpRequest = {
  email: string;
  name: string;
  password: string;
};

type SignUpResponse = Promise<{
  accessToken: string;
}>;

type MeRequest = {
  accessToken: string;
};

type MeResponse = Promise<User>;

type VerifyPasswordRequest = {
  userId: string;
  newPassword: string;
  confirmPassword: string;
};

type VerifyPasswordResponse = Promise<{
  message: string;
  updatedAt: string;
}>;

type ResetPasswordRequest = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type ResetPasswordResponse = Promise<{
  message: string;
  updatedAt: string;
}>;

type GetClientListRequest = {
  email: string;
};

type GetClientListResponse = Promise<{
  clientInfoList: any[];
  success: boolean;
  message?: string;
}>;

class AuthApi {
  async signIn(request: SignInRequest): SignInResponse {
    const { email, password } = request;

    await wait(500);

    return new Promise((resolve, reject) => {
      try {
        // Merge static users (data file) with persisted users (browser storage)
        const mergedUsers = [...users, ...getPersistedUsers()];

        // Find the user
        const user = mergedUsers.find(user => user.email === email);

        if (!user || user.password !== password) {
          reject(new Error('Please check your email and password'));
          return;
        }

        // Create the access token
        const accessToken = sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        resolve({ accessToken });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  async signUp(request: SignUpRequest): SignUpResponse {
    const { email, name, password } = request;

    await wait(1000);

    return new Promise((resolve, reject) => {
      try {
        // Merge static users (data file) with persisted users (browser storage)
        const mergedUsers = [...users, ...getPersistedUsers()];

        // Check if a user already exists
        let user = mergedUsers.find(user => user.email === email);

        if (user) {
          reject(new Error('User already exists'));
          return;
        }

        user = {
          id: createResourceId(),
          avatar: undefined,
          email,
          name,
          password,
          plan: 'Standard',
        };

        persistUser(user);

        const accessToken = sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        resolve({ accessToken });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  me(request: MeRequest): MeResponse {
    const { accessToken } = request;

    return new Promise((resolve, reject) => {
      try {
        // Decode access token
        const decodedToken = decode(accessToken) as any;

        // Merge static users (data file) with persisted users (browser storage)
        const mergedUsers = [...users, ...getPersistedUsers()];

        // Find the user
        const { userId } = decodedToken;
        const user = mergedUsers.find(user => user.id === userId);

        if (!user) {
          reject(new Error('Invalid authorization token'));
          return;
        }

        resolve({
          id: user.id,
          avatar: user.avatar,
          email: user.email,
          name: user.name,
          plan: user.plan,
        });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  async getClientList(incomingParameters: { email: string }): Promise<ClientListResponseDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        debugger;
        const response = await axios.get(`https://localhost:7064/api/v1/auth/get-client-list?email=${incomingParameters.email}`, {
          timeout: 20000, // 20 second timeout
          headers: {
            'Content-Type': 'application/json',
          },
        });

        resolve({
          clientInfoList: response.data?.clientInfoList || [],
        });
      } catch (error) {
        console.error('[Auth Api - getClientList]: ', error);

        if (axios.isAxiosError(error)) {
          if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
            reject(new Error('Unable to connect to the server. Please check your connection.'));
          } else if (error.response) {
            reject(new Error(`Server error: ${error.response.status} - ${error.response.data?.message || 'Unknown error'}`));
          } else if (error.request) {
            reject(new Error('No response from server. Please try again.'));
          } else {
            reject(new Error('An unexpected error occurred. Please try again.'));
          }
        } else {
          reject(new Error('An unexpected error occurred. Please try again.'));
        }
      }
    });
  }

  async login(values: { rememberMe: boolean; email: string; password: string; tenantId: string; submit: null }) {
    return new Promise(async (resolve, reject) => {
      try {
        debugger;
        const response = await axios.post(`https://localhost:7064/api/v1/auth/login`, values, {
          timeout: 20000, // 20 second timeout
          headers: {
            'Content-Type': 'application/json',
            'X-Tenant-Id': values.tenantId,
          },
        });

        resolve({
          LoginResponseDTO: response.data || {},
        });
      } catch (error) {
        console.error('[Auth Api - getClientList]: ', error);

        if (axios.isAxiosError(error)) {
          if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
            reject(new Error('Unable to connect to the server. Please check your connection.'));
          } else if (error.response) {
            reject(new Error(`Server error: ${error.response.status} - ${error.response.data?.message || 'Unknown error'}`));
          } else if (error.request) {
            reject(new Error('No response from server. Please try again.'));
          } else {
            reject(new Error('An unexpected error occurred. Please try again.'));
          }
        } else {
          reject(new Error('An unexpected error occurred. Please try again.'));
        }
      }
    });
  }

  async refreshToken() {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Calling refresh token API...');

        // Refresh token is automatically sent in httpOnly cookie
        const response = await axios.post(
          `https://localhost:7064/api/v1/auth/refresh`,
          {},
          {
            timeout: 10000, // 10 second timeout
            headers: {
              'Content-Type': 'application/json',
            },
            withCredentials: true, // Include httpOnly cookies
          }
        );

        resolve({
          accessToken: response.data?.accessToken,
          refreshToken: response.data?.refreshToken,
          expiresAt: response.data?.expiresAt,
        });
      } catch (error) {
        console.error('[Auth Api - refreshToken]: ', error);

        if (axios.isAxiosError(error)) {
          if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
            reject(new Error('Unable to connect to the server. Please check your connection.'));
          } else if (error.response) {
            reject(new Error(`Server error: ${error.response.status} - ${error.response.data?.message || 'Unknown error'}`));
          } else if (error.request) {
            reject(new Error('No response from server. Please try again.'));
          } else {
            reject(new Error('An unexpected error occurred. Please try again.'));
          }
        } else {
          reject(new Error('An unexpected error occurred. Please try again.'));
        }
      }
    });
  }

  async verifyPassword(request: VerifyPasswordRequest): VerifyPasswordResponse {
    return new Promise(async (resolve, reject) => {
      try {
        // Get authentication data from auth store
        const authStore = useAuthStore.getState();
        const { token, user } = authStore;
        
        // Get tenant ID from user object in auth store
        const tenantId = user?.tenantId || null;
        
        // Generate correlation ID for request tracing
        const correlationId = crypto.randomUUID();

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        // Add Authorization header if token is available
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        // Add optional tenant header if available
        if (tenantId) {
          headers['X-Tenant-Id'] = tenantId;
        }

        // Add correlation ID for request tracing
        headers['X-Correlation-ID'] = correlationId;

        const response = await axios.post(`https://localhost:7064/api/v1/auth/verify-password`, request, {
          timeout: 20000, // 20 second timeout
          headers,
        });

        resolve({
          message: response.data?.message,
          updatedAt: response.data?.updatedAt,
        });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  async resetPassword(request: ResetPasswordRequest): ResetPasswordResponse {
    return new Promise(async (resolve, reject) => {
      try {
        debugger;
        // Get authentication data from auth store
        const authStore = useAuthStore.getState();
        const { token, user } = authStore;
        
        // Get tenant ID from user object in auth store
        const tenantId = user?.tenantId || null;
        
        // Generate correlation ID for request tracing
        const correlationId = crypto.randomUUID();

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        // Add Authorization header if token is available
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        // Add optional tenant header if available
        if (tenantId) {
          headers['X-Tenant-Id'] = tenantId;
        }

        // Add correlation ID for request tracing
        headers['X-Correlation-ID'] = correlationId;

        const response = await axios.post(`https://localhost:7064/api/v1/auth/reset-password`, request, {
          timeout: 20000, // 20 second timeout
          headers,
        });

        resolve({
          message: response.data?.message,
          updatedAt: response.data?.updatedAt,
        });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }
}

export const authApi = new AuthApi();
