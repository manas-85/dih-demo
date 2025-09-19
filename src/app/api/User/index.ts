import axios from 'axios';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { env } from 'src/lib/utils/environment';
import { createAPIString } from '@/lib/utils/api-url-create';
import { throwAxiosError } from 'src/lib/utils/axios-error-handler';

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
        
        // Generate correlation ID for request tracing
        const correlationId = crypto.randomUUID();

        const headers: Record<string, string> = {};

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
        
        // Generate correlation ID for request tracing
        const correlationId = crypto.randomUUID();

        const headers: Record<string, string> = {};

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
