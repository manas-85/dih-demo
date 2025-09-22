import {createAPIString, createMultiOptionAPIString, createMultiOptionAPIStringNoMethodName} from '@/lib/utils/api-url-create';
import {throwAxiosError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios, { HttpStatusCode } from 'axios';
import {useAuthStore} from 'src/lib/stores/auth-store';
import {FilterResponseDTO} from "@/types/fiter-shared";
import {CreateUsersQueueRequest, UserGridResponseDTO} from "@/types/user";

type UpdateUserRequest = {
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  jobTitle?: string;
  team?: string;
  phoneNo?: string;
};

type UpdateUserResponse = Promise<{
  id: string;
  firstName: string;
  lastName: string;
  profilePicture: string;
  jobTitle: string;
  team: string;
  phoneNo: string;
  updatedAt: string;
}>;

type GetUserDetailsResponse = Promise<{
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  profilePicture: string;
  jobTitle: string;
  team: string;
  phoneNo: string;
  workspaces: number[];
  createdAt: string;
  updatedAt: string;
}>;

type CreateUserRequest = {
  firstName: string;
  lastName: string;
  email: string;
  isSystemAdmin?: boolean;
  workspace?: string | null;
  isInvite?: boolean;
  workspaces?: number[] | null;
};

type CreateUserResponse = Promise<{
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}>;

type Workspace = {
  id: number;
  name: string;
};

type GetWorkspacesResponse = Promise<{
  workspaces: Workspace[];
}>;

class UserApi {
  async GetFilterOptions() {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Calling refresh token API...');

        debugger;
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Get authentication data from auth store
        const authStore = useAuthStore.getState();
        const { token, user } = authStore;

        // Get tenant ID from user object in auth store
        const tenantId = user?.tenantId || null;

        debugger;
        const apiURL = createMultiOptionAPIString(environmentPassing, 'users/grid', 'filter-options', apiVersion);
        const response = await axios.get(apiURL, {
          timeout: parseInt(environmentTimeout),
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'X-Tenant-Id': tenantId,
          },
        });

        debugger;
        resolve(response.data as FilterResponseDTO);
      } catch (error) {
        // console.error('[Auth Api - refreshToken]: ', error);
        reject(throwAxiosError(error, 'Auth Api - refreshToken'));
      }
    });
  }

  async GetUserGridData(incomingParams?: any) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Calling refresh token API...');

        debugger;
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Get authentication data from auth store
        const authStore = useAuthStore.getState();
        const { token, user } = authStore;

        // Get tenant ID from user object in auth store
        const tenantId = user?.tenantId || null;

        const searchParams = {
          page: incomingParams?.page + 1 || 1,
          pageSize: incomingParams?.pageSize || 100,
          sortModel: [
            {
              field: 'createdAt',
              sort: 'desc',
            },
          ],
          filterModel: {},
        };

        const apiURL = createMultiOptionAPIString(environmentPassing, 'users', 'grid', apiVersion);
        const response = await axios.post(apiURL, searchParams, {
          timeout: parseInt(environmentTimeout),

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'X-Tenant-Id': tenantId,
          },
        });

        debugger;
        resolve(response.data as UserGridResponseDTO);
      } catch (error) {
        // console.error('[Auth Api - refreshToken]: ', error);
        reject(throwAxiosError(error, 'Auth Api - refreshToken'));
      }
    });
  }

  async CreateUsersQueue(userData: CreateUsersQueueRequest) {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating user in queue...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Get authentication data from auth store
        const authStore = useAuthStore.getState();
        const { token, user } = authStore;

        // Get tenant ID from user object in auth store
        const tenantId = user?.tenantId || null;

        debugger;
        const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'users', apiVersion, 'POST');
        const response = await axios.post(apiURL, userData, {
          timeout: parseInt(environmentTimeout),
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'X-Tenant-Id': tenantId,
          },
        });

        debugger;

        // Check if response status is success (200 or 201)
        if (
          response.status === HttpStatusCode.Ok ||
          response.status === HttpStatusCode.Accepted ||
          response.status === HttpStatusCode.Created
        ) {
          resolve({
            data: response.data,
            status: response.status,
          });
        } else {
          // Handle unexpected success status codes
          reject({
            error: 'Unexpected response status',
            status: response.status,
            data: response.data,
          });
        }
      } catch (error) {
        // Handle axios errors and other failures
        const axiosError = error as any;
        if (axiosError.response) {
          // Server responded with error status
          const status = axiosError.response.status;
          const errorData = axiosError.response.data || axiosError.message;

          // Handle specific error status codes
          if (status === HttpStatusCode.BadRequest) {
            // 400 Bad Request - return error with status
            reject({
              error: errorData,
              status: status,
              message: 'Bad Request - Invalid data provided',
            });
          } else {
            // Other server errors
            reject({
              error: errorData,
              status: status,
            });
          }
        } else if (axiosError.request) {
          // Request was made but no response received
          reject({
            error: 'No response received from server',
            status: 0,
            message: 'Network error - Unable to connect to server',
          });
        } else {
          // Something else happened
          reject({
            error: axiosError.message || 'Unknown error occurred',
            status: 0,
            message: 'Unexpected error occurred',
          });
        }
      }
    });
  }

  async createUser(request: CreateUserRequest): CreateUserResponse {
    return new Promise(async (resolve, reject) => {
      try {
        debugger;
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

        // const apiURL = createAPIString(environmentPassing, 'users', '', true, apiVersion);
        const apiURL = `${environmentPassing}/api/${apiVersion}/users`;
        const response = await axios.post(apiURL, request, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        resolve({
          id: response.data?.id,
          name: response.data?.name,
          email: response.data?.email,
          role: response.data?.role,
          createdAt: response.data?.createdAt,
        });
      } catch (error) {
        console.error('[User Api - createUser]: ', error);
        reject(throwAxiosError(error, 'User Api - createUser'));
      }
    });
  }

  async getWorkspaces(): GetWorkspacesResponse {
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

        const headers: Record<string, string> = {};

        // Add Authorization header if token is available
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        // Add optional tenant header if available
        if (tenantId) {
          headers['X-Tenant-Id'] = tenantId;
        }

        // Try different endpoint patterns
        const apiURL = `${environmentPassing}/api/${apiVersion}/workspaces`;

        const response = await axios.get(apiURL, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        resolve({
          workspaces: response.data?.workspaces || [],
        });
      } catch (error) {
        console.error('[User Api - getWorkspaces]: ', error);
        reject(throwAxiosError(error, 'User Api - getWorkspaces'));
      }
    });
  }

  async updateUser(userId: string, request: UpdateUserRequest): UpdateUserResponse {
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

        const apiURL = createAPIString(environmentPassing, 'users', userId, true, apiVersion);
        const response = await axios.patch(apiURL, request, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        resolve({
          id: response.data?.id,
          firstName: response.data?.firstName,
          lastName: response.data?.lastName,
          profilePicture: response.data?.profilePicture,
          jobTitle: response.data?.jobTitle,
          team: response.data?.team,
          phoneNo: response.data?.phoneNo,
          updatedAt: response.data?.updatedAt,
        });
      } catch (error) {
        console.error('[User Api - updateUser]: ', error);
        reject(throwAxiosError(error, 'User Api - updateUser'));
      }
    });
  }

  async getUserDetails(userId: string): GetUserDetailsResponse {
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

        const headers: Record<string, string> = {};

        // Add Authorization header if token is available
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        // Add optional tenant header if available
        if (tenantId) {
          headers['X-Tenant-Id'] = tenantId;
        }

        const apiURL = createAPIString(environmentPassing, 'users', userId, true, apiVersion);
        const response = await axios.get(apiURL, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        resolve({
          id: response.data?.id,
          firstName: response.data?.firstName,
          lastName: response.data?.lastName,
          fullName: response.data?.fullName,
          email: response.data?.email,
          profilePicture: response.data?.profilePicture,
          jobTitle: response.data?.jobTitle,
          team: response.data?.team,
          phoneNo: response.data?.phoneNo,
          workspaces: response.data?.workspaces || [],
          createdAt: response.data?.createdAt,
          updatedAt: response.data?.updatedAt,
        });
      } catch (error) {
        console.error('[User Api - getUserDetails]: ', error);
        reject(throwAxiosError(error, 'User Api - getUserDetails'));
      }
    });
  }
}

export const userApi = new UserApi();
 