import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { GetWorkspacesResponse } from '@/types/user';

const BASE = '/api/v1/workspaces';

class WorkspacesApi {
  async getWorkspaces(): Promise<GetWorkspacesResponse> {
    const data = await handleApiCall<any>(() => apiClient.get(BASE));
    return { workspaces: data?.workspaces || [] };
  }

  async GetAllWorkspacesAsync(): Promise<any> {
    const data = await handleApiCall<any>(() => apiClient.get(BASE));
    return { data, status: 200 };
  }
}

export const WorkspacesApiInstance = new WorkspacesApi();
