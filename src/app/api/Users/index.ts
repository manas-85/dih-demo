import { createAPIString, createMultiOptionAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { FilterResponseDTO } from '@/types/fiter-shared';
import { CreateUsersQueueRequest, UserGridResponseDTO, UserStatsWidgetDTO, UserAccessResponse } from '@/types/user';
import { CreateUserRequest, CreateUserResponse, GetUserDetailsResponse, UpdateUserRequest, UpdateUserResponse } from '@/types/user';

class UserApi {
  /**
   * Get filter options
   * @returns {Promise<FilterResponseDTO>}
   */
  async GetFilterOptions(): Promise<FilterResponseDTO> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIString(environmentPassing, 'users/grid', 'filter-options', apiVersion);

    return handleApiCall<FilterResponseDTO>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }

  async GetUserCount(): Promise<UserStatsWidgetDTO> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'users/counts', apiVersion);

    return handleApiCall<UserStatsWidgetDTO>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: {
          ...getHeaders(),
          'Cache-Control': 'no-cache',
        },
      })
    );
  }

  /**
   * Get user grid data
   * @param {any} incomingParams
   * @returns {Promise<UserGridResponseDTO>}
   */
  async GetUserGridData(incomingParams?: any): Promise<UserGridResponseDTO> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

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

    const apiURL = createMultiOptionAPIString(environmentPassing, 'users', 'grid', apiVersion);

    return handleApiCall<UserGridResponseDTO>(() =>
      axios.post(apiURL, searchParams, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }

  /**
   * Create users queue
   * @param {CreateUsersQueueRequest} userData
   * @returns {Promise<{ data: any; status: number }>}
   */
  async CreateUsersQueue(userData: CreateUsersQueueRequest): Promise<{ data: any; status: number }> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'users', apiVersion, 'POST');

    const data = await handleApiCall<any>(() =>
      axios.post(apiURL, userData, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return { data, status: 200 };
  }

  /**
   * Create user
   * @param {CreateUserRequest} request
   * @returns {Promise<CreateUserResponse>}
   */
  async createUser(request: CreateUserRequest): Promise<CreateUserResponse> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = `${environmentPassing}/api/${apiVersion}/users`;

    const data = await handleApiCall<CreateUserResponse>(() =>
      axios.post(apiURL, request, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return data;
  }

  /**
   * Update user
   * @param {string} userId
   * @param {UpdateUserRequest} request
   * @returns {Promise<UpdateUserResponse>}
   */
  async updateUser(userId: string, request: UpdateUserRequest): Promise<UpdateUserResponse> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'users', userId, true, apiVersion);

    const data = await handleApiCall<UpdateUserResponse>(() =>
      axios.patch(apiURL, request, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return {
      ...data,
      workspaces: data?.workspaces || [],
      isSystemAdmin: data?.isSystemAdmin || false,
    };
  }

  /**
   * Get user details
   * @param {string} userId
   * @returns {Promise<GetUserDetailsResponse>}
   */
  async getUserDetails(userId: string): Promise<GetUserDetailsResponse> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'users', userId, true, apiVersion);

    const data = await handleApiCall<GetUserDetailsResponse>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return {
      ...data,
      workspaces: data?.workspaces || [],
      isSystemAdmin: data?.isSystemAdmin || false,
    };
  }

  /**
   * Delete user individual
   * @param {string} userId
   * @returns {Promise<{ data: unknown; status: number }>}
   */
  async DeleteUserIndividual(userId: string): Promise<{ data: unknown; status: number }> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'users', userId, false, apiVersion);

    const data = await handleApiCall<unknown>(() =>
      axios.delete(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return { data, status: 200 };
  }

  /**
   * Log user export
   * @param {string} exportFormat
   * @returns {Promise<{ message: string; timestamp: string }>}
   */
  async logUserExport(exportFormat: string): Promise<{ message: string; timestamp: string }> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = `${environmentPassing}/api/${apiVersion}/users/export/audit`;

    const requestBody = {
      exportFormat: exportFormat,
    };

    const data = await handleApiCall<{ message?: string; timestamp?: string }>(() =>
      axios.post(apiURL, requestBody, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return {
      message: data?.message || 'Export audit logged successfully',
      timestamp: data?.timestamp || new Date().toISOString(),
    };
  }

  /**
   * Resend activation email
   * @param {string} userId
   * @returns {Promise<unknown>}
   */
  async resendActivationEmail(userId: string): Promise<unknown> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIString(environmentPassing, 'users', `${userId}/resend-activation`, apiVersion);

    return handleApiCall<unknown>(() =>
      axios.post(
        apiURL,
        {},
        {
          timeout: parseInt(environmentTimeout),
          headers: getHeaders(),
        }
      )
    );
  }

  /**
   * Deactivate user
   * @param {string} userId
   * @returns {Promise<unknown>}
   */
  async deactivateUser(userId: string): Promise<unknown> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIString(environmentPassing, 'users', `${userId}/deactivate`, apiVersion);

    return handleApiCall<unknown>(() =>
      axios.post(
        apiURL,
        {},
        {
          timeout: parseInt(environmentTimeout),
          headers: getHeaders(),
        }
      )
    );
  }

  /**
   * Reactivate user
   * @param {string} userId
   * @returns {Promise<unknown>}
   */
  async reactivateUser(userId: string): Promise<unknown> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIString(environmentPassing, 'users', `${userId}/activate`, apiVersion);

    return handleApiCall<unknown>(() =>
      axios.post(
        apiURL,
        {},
        {
          timeout: parseInt(environmentTimeout),
          headers: getHeaders(),
        }
      )
    );
  }

  /**
   * Unlock user
   * @param {string} userId
   * @returns {Promise<unknown>}
   */
  async unlockUser(userId: string): Promise<unknown> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIString(environmentPassing, 'users', 'unlock-account', apiVersion);

    return handleApiCall<unknown>(() =>
      axios.post(
        apiURL,
        { userId },
        {
          timeout: parseInt(environmentTimeout),
          headers: getHeaders(),
        }
      )
    );
  }

  /**
   * Get current user's access (role and workspaces)
   * @returns {Promise<UserAccessResponse>}
   */
  async getUserAccess(): Promise<UserAccessResponse> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIString(environmentPassing, 'users', 'me/access', apiVersion);

    return handleApiCall<UserAccessResponse>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }
}

export const userApi = new UserApi();
