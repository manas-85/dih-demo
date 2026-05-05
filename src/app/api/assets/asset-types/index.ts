import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { AssetType, CreateAssetTypeRequest, CreateAssetTypeResponse, UpdateAssetTypeRequest } from '@/types/asset-types';

const BASE = '/api/v1/assets';

class AssetTypesApi {
  async getAllAssetTypes(): Promise<AssetType[]> {
    return handleApiCall<AssetType[]>(() => apiClient.get(`${BASE}/types`));
  }

  async createAssetType(request: CreateAssetTypeRequest): Promise<CreateAssetTypeResponse> {
    return handleApiCall<CreateAssetTypeResponse>(() => apiClient.post(`${BASE}/types`, request));
  }

  async updateAssetType(id: string, request: UpdateAssetTypeRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.put(`${BASE}/types/${id}`, request));
  }

  async getAssetTypeById(id: string): Promise<AssetType> {
    return handleApiCall<AssetType>(() => apiClient.get(`${BASE}/types/${id}`));
  }

  async deleteAssetType(id: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/types/${id}`));
  }
}

export const assetTypesApi = new AssetTypesApi();
