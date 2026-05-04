import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { FilterResponseDTO } from '@/types/fiter-shared';
import { CreateUsersQueueRequest, UserGridResponseDTO, UserStatsWidgetDTO, UserAccessResponse } from '@/types/user';
import { CreateUserRequest, CreateUserResponse, GetUserDetailsResponse, UpdateUserRequest, UpdateUserResponse } from '@/types/user';

const BASE = '/api/v1/users';

class UserApi {
  async GetFilterOptions(): Promise<FilterResponseDTO> {
    return handleApiCall<FilterResponseDTO>(() =>
      apiClient.get(`${BASE}/grid/filter-options`)
    );
  }

  async GetUserCount(): Promise<UserStatsWidgetDTO> {
    return handleApiCall<UserStatsWidgetDTO>(() =>
      apiClient.get(`${BASE}/counts`, {
        headers: { 'Cache-Control': 'no-cache' },
      })
    );
  }

  async GetUserGridData(incomingParams?: any): Promise<UserGridResponseDTO> {
    const searchParams = {
      page: incomingParams?.page + 1 || 1,
      pageSize: incomingParams?.pageSize || 100,
      sortModel: incomingParams?.sortModel || [
        {
          field: 'createdAt',
          sort: 'desc',
        },
      ],
      filterModel: incomingParams?.filterModel || incomingParams?.filterQuery || {},
      globalSearch: incomingParams?.searchQuery || '',
    };

    return handleApiCall<UserGridResponseDTO>(() =>
      apiClient.post(`${BASE}/grid`, searchParams)
    );
  }

  async CreateUsersQueue(userData: CreateUsersQueueRequest): Promise<{ data: any; status: number }> {
    const data = await handleApiCall<any>(() =>
      apiClient.post(BASE, userData)
    );

    return { data, status: 200 };
  }

  async createUser(request: CreateUserRequest): Promise<CreateUserResponse> {
    return handleApiCall<CreateUserResponse>(() =>
      apiClient.post(BASE, request)
    );
  }

  async updateUser(userId: string, request: UpdateUserRequest): Promise<UpdateUserResponse> {
    const data = await handleApiCall<UpdateUserResponse>(() =>
      apiClient.patch(`${BASE}/${userId}`, request)
    );

    return {
      ...data,
      workspaces: data?.workspaces || [],
      isSystemAdmin: data?.isSystemAdmin || false,
    };
  }

  async getUserDetails(userId: string): Promise<GetUserDetailsResponse> {
    const data = await handleApiCall<GetUserDetailsResponse>(() =>
      apiClient.get(`${BASE}/${userId}`)
    );

    return {
      ...data,
      workspaces: data?.workspaces || [],
      isSystemAdmin: data?.isSystemAdmin || false,
    };
  }

  async DeleteUserIndividual(userId: string): Promise<{ data: unknown; status: number }> {
    const data = await handleApiCall<unknown>(() =>
      apiClient.delete(`${BASE}/${userId}`)
    );

    return { data, status: 200 };
  }

  async logUserExport(exportFormat: string): Promise<{ message: string; timestamp: string }> {
    const data = await handleApiCall<{ message?: string; timestamp?: string }>(() =>
      apiClient.post(`${BASE}/export/audit`, { exportFormat })
    );

    return {
      message: data?.message || 'Export audit logged successfully',
      timestamp: data?.timestamp || new Date().toISOString(),
    };
  }

  async resendActivationEmail(userId: string): Promise<unknown> {
    return handleApiCall<unknown>(() =>
      apiClient.post(`${BASE}/${userId}/resend-activation`, {})
    );
  }

  async deactivateUser(userId: string): Promise<unknown> {
    return handleApiCall<unknown>(() =>
      apiClient.post(`${BASE}/${userId}/deactivate`, {})
    );
  }

  async reactivateUser(userId: string): Promise<unknown> {
    return handleApiCall<unknown>(() =>
      apiClient.post(`${BASE}/${userId}/activate`, {})
    );
  }

  async unlockUser(userId: string): Promise<unknown> {
    return handleApiCall<unknown>(() =>
      apiClient.post(`${BASE}/unlock-account`, { userId })
    );
  }

  async getUserAccess(): Promise<UserAccessResponse> {
    return handleApiCall<UserAccessResponse>(() =>
      apiClient.get(`${BASE}/me/access`)
    );
  }
}

export const userApi = new UserApi();
