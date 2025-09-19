import axios from 'axios';
import { useAuthStore } from 'src/lib/stores/auth-store';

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


class UserApi {
  async updateUser(userId: string, request: UpdateUserRequest): UpdateUserResponse {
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

        const response = await axios.patch(`https://localhost:7064/api/v1/users/${userId}`, request, {
          timeout: 20000, // 20 second timeout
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
      } catch (err) {
        console.error('[User Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  async getUserDetails(userId: string): GetUserDetailsResponse {
    return new Promise(async (resolve, reject) => {
      try {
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

        const response = await axios.get(`https://localhost:7064/api/v1/users/details/${userId}`, {
          timeout: 20000, // 20 second timeout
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
      } catch (err) {
        console.error('[User Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }
}

export const userApi = new UserApi();
