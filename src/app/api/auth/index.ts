import type {User} from 'src/types/user';
import {createResourceId} from 'src/lib/utils/create-resource-id';
import {decode, JWT_EXPIRES_IN, JWT_SECRET, sign} from 'src/lib/utils/jwt';
import {wait} from 'src/lib/utils/wait';
import {throwAxiosError} from 'src/lib/utils/axios-error-handler';
import {env} from 'src/lib/utils/environment';
import axios from 'axios';
import {users} from './data';
import {ClientListResponseDTO} from '@/types/auth';
import {createAPIString, createMultiOptionAPIString} from '@/lib/utils/api-url-create';
import {useAuthStore} from "@/stores/auth-store";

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
  accessToken: string;
  tenantId: string;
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

type VerifyEmailRequest = {
  token: string;
  tenantId?: string;
};

type VerifyEmailResponse = Promise<{
  userId: string;
  email: string;
  verifiedAt: string;
  message: string;
  accessToken: string;
  tenantId: string;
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

    async getClientList(incomingParameters: { email: string; }): Promise<ClientListResponseDTO> {
        return new Promise(async (resolve, reject) => {
            try {
                debugger;
                let environmentPassing = env.api().baseUrl;
                let environmentTimeout = env.config().timeout;
                let apiVersion = env.config().apiVersion;
                let Parameters: { Key: string; Value: string | number | boolean | null }[] = [{
                    Key: 'email',
                    Value: incomingParameters.email,
                }];
                const apiURL = createMultiOptionAPIString(environmentPassing, 'auth', 'get-client-list', apiVersion, "GET", Parameters);
                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout), // 20 second timeout
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

        resolve({
          clientInfoList: response.data?.clientInfoList || [],
        });
      } catch (error) {
        console.error('[Auth Api - getClientList]: ', error);
        reject(throwAxiosError(error, 'Auth Api - getClientList'));
      }
    });
  }

    async login(values: { rememberMe: boolean; email: string; password: string; tenantId: string; submit: null }) {
        return new Promise(async (resolve, reject) => {
            try {
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;
                const apiURL = createAPIString(environmentPassing, 'auth', 'login', true, apiVersion);
                const response = await axios.post(apiURL, values, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Tenant-Id': values.tenantId
                    },
                });

                resolve({
                    LoginResponseDTO: response.data || {},
                });

            } catch (error) {
                console.error('[Auth Api - login]: ', error);
                reject(throwAxiosError(error, 'Auth Api - login'));
            }
        });
  }

  async refreshToken(incomingPreviousRefreshToken?: string) {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Calling refresh token API...');
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {user} = authStore;


                const apiURL = createAPIString(environmentPassing, 'auth', 'refresh-token', true, apiVersion);
                const response = await axios.post(apiURL, {"refreshToken": incomingPreviousRefreshToken}, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Tenant-Id': user.tenantId
                    },
                });
                
                resolve({
                    accessToken: response.data?.accessToken,
                    refreshToken: response.data?.refreshToken,
                    expiresAt: response.data?.expiresAt,
                });

            } catch (error) {
                console.error('[Auth Api - refreshToken]: ', error);
                reject(throwAxiosError(error, 'Auth Api - refreshToken'));
            }
        });
  }

  async verifyPassword(request: VerifyPasswordRequest): VerifyPasswordResponse {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        // Add Authorization header if token is available
        if (request.accessToken) {
          headers['Authorization'] = `Bearer ${request.accessToken}`;
        }

        // Add optional tenant header if available
        if (request.tenantId) {
          headers['X-Tenant-Id'] = request.tenantId;
        }

        const apiURL = createAPIString(environmentPassing, 'auth', 'verify-password', true, apiVersion);
        const response = await axios.post(apiURL, request, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        resolve({
          message: response.data?.message,
          updatedAt: response.data?.updatedAt,
        });
      } catch (error) {
        console.error('[Auth Api - verifyPassword]: ', error);
        reject(throwAxiosError(error, 'Auth Api - verifyPassword'));
      }
    });
  }

  async resetPassword(request: ResetPasswordRequest): ResetPasswordResponse {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;
        
        // Get authentication data from auth store
        const authStore = useAuthStore.getState();
        const { token, user } = authStore;
        
        // Get tenant ID from user object in auth store
        const tenantId = user?.tenantId || null;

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

        const apiURL = createAPIString(environmentPassing, 'auth', 'reset-password', true, apiVersion);
        const response = await axios.post(apiURL, request, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        resolve({
          message: response.data?.message,
          updatedAt: response.data?.updatedAt,
        });
      } catch (error) {
        console.error('[Auth Api - resetPassword]: ', error);
        reject(throwAxiosError(error, 'Auth Api - resetPassword'));
      }
    });
  }

  async verifyEmail(request: VerifyEmailRequest): VerifyEmailResponse {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        // Add optional tenant header if provided
        if (request.tenantId) {
          headers['X-Tenant-Id'] = request.tenantId;
        }

        const apiURL = createAPIString(environmentPassing, 'auth', 'verify-email', true, apiVersion);
        const response = await axios.get(`${apiURL}?token=${encodeURIComponent(request.token)}`, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        resolve({
          userId: response.data?.userId,
          email: response.data?.email,
          verifiedAt: response.data?.verifiedAt,
          message: response.data?.message,
          accessToken: response.data?.accessToken,
          tenantId: response.data?.tenantId,
        });
      } catch (error) {
        console.error('[Auth Api - verifyEmail]: ', error);
        reject(throwAxiosError(error, 'Auth Api - verifyEmail'));
      }
    });
  }

  async forgetPassword(email: string, tenantId: string): Promise<{ message: string; success: boolean }> {
    return new Promise(async (resolve, reject) => {
      try {
        debugger;
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        // Add optional tenant header if available
        if (tenantId) {
          headers['X-Tenant-Id'] = tenantId;
        }

        const apiURL = createAPIString(environmentPassing, 'auth', 'forgot-password', true, apiVersion);
        const response = await axios.post(`${apiURL}`, { email }, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        resolve({
          message: response.data?.message || 'Password reset email sent successfully',
          success: true,
        });
      } catch (error) {
        console.error('[Auth Api - forgetPassword]: ', error);
        reject(throwAxiosError(error, 'Auth Api - forgetPassword'));
      }
    });
  }
}

export const authApi = new AuthApi();
