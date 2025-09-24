import { createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { GetWorkspacesResponse } from '@/types/user';

class WorkspacesApi {
  /**
   * Get all workspaces
   * @returns {Promise<GetWorkspacesResponse>}
   */
  async getWorkspaces(): Promise<GetWorkspacesResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting workspaces...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${environmentPassing}/api/${apiVersion}/workspaces`;

        const data = await handleApiCall<any>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve({
          workspaces: data?.workspaces || [],
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get all workspaces
   * @returns {Promise<GetWorkspacesResponse>}
   */
  async GetAllWorkspacesAsync(): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'workspaces', apiVersion, 'GET');

        const data = await handleApiCall<any>(() =>
          axios.get(apiURL, {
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
}

export const WorkspacesApiInstance = new WorkspacesApi();
