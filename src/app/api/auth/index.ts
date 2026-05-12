import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { isAxiosError } from 'axios';
import {
  ClientListResponseDTO,
  VerifyPasswordRequest,
  VerifyPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
  AccountLockoutError,
} from '@/types/auth';

const BASE = '/api/v1/auth';

class AuthApi {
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
