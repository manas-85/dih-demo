import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  AssetStatusCategory,
  AssetStatusesResponse,
  CreateAssetStatusRequest,
  CreateAssetStatusResponse,
  UpdateAssetStatusRequest,
  ReorderAssetStatusesRequest,
  BulkUpdateAssetStatusesRequest,
  BulkUpdateAssetStatusesResponse,
} from '@/types/asset-statuses-transitions';

const BASE = '/api/v1/assets';

class AssetStatusesApi {
  async getAllStatusCategories(): Promise<AssetStatusCategory[]> {
    return handleApiCall<AssetStatusCategory[]>(() => apiClient.get(`${BASE}/status-categories`));
  }

  async getGlobalAssetStatuses(): Promise<AssetStatusesResponse> {
    return handleApiCall<AssetStatusesResponse>(() => apiClient.get(`${BASE}/statuses`));
  }

  async createAssetStatus(request: CreateAssetStatusRequest): Promise<CreateAssetStatusResponse> {
    return handleApiCall<CreateAssetStatusResponse>(() => apiClient.post(`${BASE}/statuses`, request));
  }

  async updateAssetStatus(statusId: string, request: UpdateAssetStatusRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.put(`${BASE}/statuses/${statusId}`, request));
  }

  async deleteAssetStatus(statusId: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/statuses/${statusId}`));
  }

  async reorderAssetStatuses(request: ReorderAssetStatusesRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.put(`${BASE}/statuses/reorder`, request));
  }

  async bulkUpdateAssetStatuses(request: BulkUpdateAssetStatusesRequest): Promise<BulkUpdateAssetStatusesResponse> {
    return handleApiCall<BulkUpdateAssetStatusesResponse>(() => apiClient.patch(`${BASE}/statuses/bulk`, request));
  }
}

export const assetStatusesApi = new AssetStatusesApi();
