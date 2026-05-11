import type { User } from 'src/types/user';
import { createResourceId } from 'src/lib/utils/create-resource-id';
import { decode, getMockJwtSecret, isMockAuthEnabled, JWT_EXPIRES_IN, sign } from 'src/lib/utils/jwt';
import { wait } from 'src/lib/utils/wait';
import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { isAxiosError } from 'axios';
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

const STORAGE_KEY = 'users';
const BASE = '/api/v1/auth';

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
  // ── Mock Auth Methods ───────────────────────────────────
  private assertMockAuthEnabled(): void {
    if (!isMockAuthEnabled()) {
      throw new Error('Mock auth is disabled in this environment');
    }
  }

  async signIn(request: SignInRequest): Promise<SignInResponse> {
    this.assertMockAuthEnabled();
    const { email, password } = request;

    await wait(500);

    return new Promise((resolve, reject) => {
      try {
        // Merge static users (data file) with persisted users (browser storage)
        const mergedUsers = [...users, ...getPersistedUsers()];

        // Find the user
        const user = mergedUsers.find((user) => user.email === email);

        if (!user || user.password !== password) {
          reject(new Error('Please check your email and password'));
          return;
        }

        // Create the access token
        const accessToken = sign({ userId: user.id }, getMockJwtSecret(), {
          expiresIn: JWT_EXPIRES_IN,
        });

        resolve({ accessToken });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  async signUp(request: SignUpRequest): Promise<SignUpResponse> {
    this.assertMockAuthEnabled();
    const { email, name, password } = request;

    await wait(1000);

    return new Promise((resolve, reject) => {
      try {
        // Merge static users (data file) with persisted users (browser storage)
        const mergedUsers = [...users, ...getPersistedUsers()];

        // Check if a user already exists
        let user = mergedUsers.find((user) => user.email === email);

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

        const accessToken = sign({ userId: user.id }, getMockJwtSecret(), {
          expiresIn: JWT_EXPIRES_IN,
        });

        resolve({ accessToken });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  me(request: MeRequest): Promise<MeResponse> {
    this.assertMockAuthEnabled();
    const { accessToken } = request;

    return new Promise((resolve, reject) => {
      try {
        // Decode access token
        const decodedToken = decode(accessToken, getMockJwtSecret()) as any;

        // Merge static users (data file) with persisted users (browser storage)
        const mergedUsers = [...users, ...getPersistedUsers()];

        // Find the user
        const { userId } = decodedToken;
        const user = mergedUsers.find((user) => user.id === userId);

        if (!user) {
          reject(new Error('Invalid authorization token'));
          return;
        }

        resolve({
          id: user.id,
          avatar: user.avatar ?? '',
          email: user.email ?? '',
          name: user.name ?? '',
          plan: user.plan ?? '',
        });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  // ── Real API Methods ────────────────────────────────────

  async getClientList(incomingParameters: { email: string }): Promise<ClientListResponseDTO> {
    const data = await handleApiCall<any>(() =>
      apiClient.get(`${BASE}/clients`, {
        params: { email: incomingParameters.email },
        skipTokenRefresh: true,
      })
    );
    return { clientInfoList: data?.clientInfoList || [] };
  }

  async login(values: {
    rememberMe: boolean;
    email: string;
    password: string;
    tenantId: string;
    submit: string | null;
    recaptchaToken?: string;
  }) {
    const data = await handleApiCall<any>(() =>
      apiClient.post(`${BASE}/login`, values, {
        headers: { 'X-Tenant-Id': values.tenantId },
        skipTokenRefresh: true,
      })
    );
    return { LoginResponseDTO: data || {} };
  }

  async refreshToken(incomingPreviousRefreshToken?: string) {
    const data = await handleApiCall<any>(() =>
      apiClient.post(
        `${BASE}/refresh-token`,
        { refreshToken: incomingPreviousRefreshToken },
        { skipTokenRefresh: true }
      )
    );
    return {
      accessToken: data?.accessToken,
      refreshToken: data?.refreshToken,
      expiresAt: data?.expiresAt,
    };
  }

  async verifyPassword(request: VerifyPasswordRequest): Promise<VerifyPasswordResponse> {
    const headers: Record<string, string> = {};
    if (request.accessToken) headers['Authorization'] = `Bearer ${request.accessToken}`;
    if (request.tenantId) headers['X-Tenant-Id'] = request.tenantId;

    const data = await handleApiCall<any>(() =>
      apiClient.post(`${BASE}/update-password`, request, { headers })
    );
    return { message: data?.message, updatedAt: data?.updatedAt };
  }

  async resetPassword(request: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    const data = await handleApiCall<any>(() =>
      apiClient.post(`${BASE}/reset-password`, request)
    );
    return { message: data?.message, updatedAt: data?.updatedAt };
  }

  async verifyToken(request: VerifyEmailRequest): Promise<VerifyEmailResponse> {
    const data = await handleApiCall<any>(() =>
      apiClient.get(`${BASE}/verify-token`, {
        params: { token: request.token },
        headers: { 'X-Tenant-Id': request.tenantId },
        skipTokenRefresh: true,
      })
    );
    return {
      userId: data?.userId,
      email: data?.email,
      verifiedAt: data?.verifiedAt,
      message: data?.message,
      accessToken: data?.accessToken,
      tenantId: data?.tenantId,
    };
  }

  async forgetPassword(email: string, tenantId: string): Promise<{ message: string; success: boolean }> {
    try {
      const data = await handleApiCall<any>(() =>
        apiClient.post(
          `${BASE}/forgot-password`,
          { email },
          {
            headers: { 'X-Tenant-Id': tenantId },
            skipTokenRefresh: true,
          }
        )
      );
      return {
        message: data?.message || 'Password reset email sent successfully',
        success: true,
      };
    } catch (error: any) {
      // 423 Locked = account lockout — surface as a typed error for UI handling
      if (isAxiosError(error) && error.response?.status === 423) {
        const lockoutData: AccountLockoutError = error.response.data;
        const lockoutError = new Error(lockoutData.message || 'Account locked');
        (lockoutError as any).isLockoutError = true;
        (lockoutError as any).lockoutData = lockoutData;
        throw lockoutError;
      }
      throw error;
    }
  }
}

export const authApi = new AuthApi();
