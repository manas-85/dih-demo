import type { User } from 'src/types/user';
import { createResourceId } from 'src/lib/utils/create-resource-id';
import { decode, JWT_EXPIRES_IN, JWT_SECRET, sign } from 'src/lib/utils/jwt';
import { wait } from 'src/lib/utils/wait';
import { handleApiError, handleApiCall } from 'src/lib/utils/axios-error-handler';
import { env } from 'src/lib/utils/environment';
import axios from 'axios';
import { users } from './data';
import {
  ClientListResponseDTO,
  SignInRequest,
  SignInResponse,
  SignUpRequest,
  SignUpResponse,
  MeRequest,
  MeResponse,
  VerifyPasswordRequest,
  VerifyPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
  AccountLockoutError,
} from '@/types/auth';
import { createAPIString, createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';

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

class AuthApi {
  async signIn(request: SignInRequest): Promise<SignInResponse> {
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

  async signUp(request: SignUpRequest): Promise<SignUpResponse> {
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

  me(request: MeRequest): Promise<MeResponse> {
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
        console.log('🔄 Getting client list...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;
        const Parameters: { Key: string; Value: string | number | boolean | null }[] = [
          {
            Key: 'email',
            Value: incomingParameters.email,
          },
        ];
        const apiURL = createMultiOptionAPIString(environmentPassing, 'auth', 'clients', apiVersion, 'GET', Parameters);

        const data = await handleApiCall<any>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders('application/json', false, false),
          })
        );

        resolve({
          clientInfoList: data?.clientInfoList || [],
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  async login(values: {
    rememberMe: boolean;
    email: string;
    password: string;
    tenantId: string;
    submit: string | null;
    recaptchaToken?: string;
  }) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Logging in...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;
        const apiURL = createAPIString(environmentPassing, 'auth', 'login', true, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.post(apiURL, values, {
            timeout: parseInt(environmentTimeout),
            headers: {
              'Content-Type': 'application/json',
              'X-Tenant-Id': values.tenantId,
            },
          })
        );

        resolve({
          LoginResponseDTO: data || {},
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  async refreshToken(incomingPreviousRefreshToken?: string) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Refreshing token...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'auth', 'refresh-token', true, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.post(
            apiURL,
            { refreshToken: incomingPreviousRefreshToken },
            {
              timeout: parseInt(environmentTimeout),
              headers: getHeaders('application/json', false, true),
            }
          )
        );

        resolve({
          accessToken: data?.accessToken,
          refreshToken: data?.refreshToken,
          expiresAt: data?.expiresAt,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  async verifyPassword(request: VerifyPasswordRequest): Promise<VerifyPasswordResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Verifying password...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'auth', 'update-password', true, apiVersion);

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

        const data = await handleApiCall<any>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: headers,
          })
        );

        resolve({
          message: data?.message,
          updatedAt: data?.updatedAt,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  async resetPassword(request: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Resetting password...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'auth', 'reset-password', true, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve({
          message: data?.message,
          updatedAt: data?.updatedAt,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  async verifyToken(request: VerifyEmailRequest): Promise<VerifyEmailResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Verifying token...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'auth', 'verify-token', true, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.get(`${apiURL}?token=${encodeURIComponent(request.token)}`, {
            timeout: parseInt(environmentTimeout),
            headers: {
              'Content-Type': 'application/json',
              'X-Tenant-Id': request.tenantId,
            },
          })
        );

        resolve({
          userId: data?.userId,
          email: data?.email,
          verifiedAt: data?.verifiedAt,
          message: data?.message,
          accessToken: data?.accessToken,
          tenantId: data?.tenantId,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  async forgetPassword(email: string, tenantId: string): Promise<{ message: string; success: boolean }> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Sending forgot password email...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'auth', 'forgot-password', true, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.post(
            `${apiURL}`,
            { email },
            {
              timeout: parseInt(environmentTimeout),
              headers: {
                'Content-Type': 'application/json',
                'X-Tenant-Id': tenantId,
              },
            }
          )
        );

        resolve({
          message: data?.message || 'Password reset email sent successfully',
          success: true,
        });
      } catch (error: any) {
        // Check if this is a 423 Locked status (account lockout)
        // handleApiError returns { error, status, message }, but we need the raw axios error for 423
        if (axios.isAxiosError(error) && error.response?.status === 423) {
          const lockoutData: AccountLockoutError = error.response.data;
          const lockoutError = new Error(lockoutData.message || 'Account locked');
          (lockoutError as any).isLockoutError = true;
          (lockoutError as any).lockoutData = lockoutData;
          reject(lockoutError);
          return;
        }
        reject(handleApiError(error));
      }
    });
  }
}

export const authApi = new AuthApi();
