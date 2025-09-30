import {
  createAPIString,
  createMultiOptionAPIString,
  createMultiOptionAPIStringNoMethodName,
  getHeaders,
} from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { FilterResponseDTO } from '@/types/fiter-shared';
import {CreateUsersQueueRequest, UserGridResponseDTO, UserStatsWidgetDTO} from '@/types/user';
import { CreateUserRequest, CreateUserResponse, GetUserDetailsResponse, UpdateUserRequest, UpdateUserResponse } from '@/types/user';

class UserApi {
  /**
   * Get filter options
   * @returns {Promise<FilterResponseDTO>}
   */
  async GetFilterOptions(): Promise<FilterResponseDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting filter options...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'users/grid', 'filter-options', apiVersion);

        const data = await handleApiCall<FilterResponseDTO>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
  
  async GetUserCount(): Promise<any> {
      return new Promise(async (resolve, reject) => {
          try {

              const environmentPassing = env.api().baseUrl;
              const environmentTimeout = env.config().timeout;
              const apiVersion = env.config().apiVersion;

              const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'users/counts', apiVersion);

              const data = await handleApiCall<UserStatsWidgetDTO>(() =>
                  axios.get(apiURL, {
                      timeout: parseInt(environmentTimeout),
                      
                      headers: getHeaders(),
                  })
              );

              resolve(data);
          } catch (error) {
              reject(handleApiError(error));
          }
      });
  }

  /**
   * Get user grid data
   * @param {any} incomingParams
   * @returns {Promise<UserGridResponseDTO>}
   */
  async GetUserGridData(incomingParams?: any) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting user grid data...');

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
          filterModel: incomingParams?.filterModel || incomingParams.filterQuery ||{},
          globalSearch: incomingParams?.searchQuery || '',
        };

        const apiURL = createMultiOptionAPIString(environmentPassing, 'users', 'grid', apiVersion);

        const data = await handleApiCall<UserGridResponseDTO>(() =>
          axios.post(apiURL, searchParams, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Create users queue
   * @param {CreateUsersQueueRequest} userData
   * @returns {Promise<any>}
   */
  async CreateUsersQueue(userData: CreateUsersQueueRequest) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating user in queue...');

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

        resolve({
          data: data,
          status: 200,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Create user
   * @param {CreateUserRequest} request
   * @returns {Promise<CreateUserResponse>}
   */
  async createUser(request: CreateUserRequest): Promise<CreateUserResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        debugger;
        console.log('🔄 Creating user...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${environmentPassing}/api/${apiVersion}/users`;

        const data = await handleApiCall<any>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve({
          id: data?.id,
          name: data?.name,
          email: data?.email,
          role: data?.role,
          createdAt: data?.createdAt,
        });
      } catch (error) {
        debugger;
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Update user
   * @param {string} userId
   * @param {UpdateUserRequest} request
   * @returns {Promise<UpdateUserResponse>}
   */
  async updateUser(userId: string, request: UpdateUserRequest): Promise<UpdateUserResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating user...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'users', userId, true, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.patch(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve({
          id: data?.id,
          firstName: data?.firstName,
          lastName: data?.lastName,
          profilePicture: data?.profilePicture,
          jobTitle: data?.jobTitle,
          team: data?.team,
          phoneNo: data?.phoneNo,
          workspaces: data?.workspaces || [],
          isSystemAdmin: data?.isSystemAdmin || false,
          updatedAt: data?.updatedAt,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get user details
   * @param {string} userId
   * @returns {Promise<GetUserDetailsResponse>}
   */
  async getUserDetails(userId: string): Promise<GetUserDetailsResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting user details...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'users', userId, true, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve({
          id: data?.id,
          firstName: data?.firstName,
          lastName: data?.lastName,
          fullName: data?.fullName,
          email: data?.email,
          profilePicture: data?.profilePicture,
          jobTitle: data?.jobTitle,
          team: data?.team,
          phoneNo: data?.phoneNo,
          workspaces: data?.workspaces || [],
          isSystemAdmin: data?.isSystemAdmin || false,
          createdAt: data?.createdAt,
          updatedAt: data?.updatedAt,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Delete user individual
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async DeleteUserIndividual(userId: string): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting user...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'users', userId, false, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.delete(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve({
          data: data,
          status: 200,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Log user export
   * @param {string} exportFormat
   * @returns {Promise<{ message: string; timestamp: string }>}
   */
  async logUserExport(exportFormat: string): Promise<{ message: string; timestamp: string }> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Logging user export audit...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Create the API URL for the export audit endpoint
        const apiURL = `${environmentPassing}/api/${apiVersion}/users/export/audit`;

        // Request body with exportFormat
        const requestBody = {
          exportFormat: exportFormat,
        };

        const data = await handleApiCall<any>(() =>
          axios.post(apiURL, requestBody, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve({
          message: data?.message || 'Export audit logged successfully',
          timestamp: data?.timestamp || new Date().toISOString(),
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Resend activation email
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async resendActivationEmail(userId: string): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Resending activation email...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'users', `${userId}/resend-activation`, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.post(
            apiURL,
            {},
            {
              timeout: parseInt(environmentTimeout),
              headers: getHeaders(),
            }
          )
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Deactivate user
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async deactivateUser(userId: string): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deactivating user...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'users', `${userId}/deactivate`, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.post(
            apiURL,
            {},
            {
              timeout: parseInt(environmentTimeout),
              headers: getHeaders(),
            }
          )
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Reactivate user
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async reactivateUser(userId: string): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Reactivating user...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'users', `${userId}/activate`, apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.post(
            apiURL,
            {},
            {
              timeout: parseInt(environmentTimeout),
              headers: getHeaders(),
            }
          )
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Unlock user
   * @param {string} userId
   * @returns {Promise<any>}
   */
  async unlockUser(userId: string): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Unlocking user...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'users', 'unlock-account', apiVersion);

        const data = await handleApiCall<any>(() =>
          axios.post(
            apiURL,
            { userId },
            {
              timeout: parseInt(environmentTimeout),
              headers: getHeaders(),
            }
          )
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
}

export const userApi = new UserApi();
