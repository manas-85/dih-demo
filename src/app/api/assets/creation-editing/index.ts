import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  AssetTypeFormConfiguration,
  CreateAssetRequest,
  CreateAssetResponse,
  DropdownValue,
  GetAssetResponse,
  UpdateAssetRequest,
  UpdateAssetResponse,
} from '@/types/assets';

const BASE = '/api/v1/assets';

class AssetsCreationAPI {
  async getAssetTypeFormConfiguration(assetTypeId: string): Promise<AssetTypeFormConfiguration> {
    return handleApiCall<AssetTypeFormConfiguration>(() =>
      apiClient.get(`${BASE}/types/${assetTypeId}/form-configuration`)
    );
  }

  async getFieldDropdownValues(assetTypeId: string, fieldTemplateId: string): Promise<DropdownValue[]> {
    return handleApiCall<DropdownValue[]>(() =>
      apiClient.get(`${BASE}/types/${assetTypeId}/fields/${fieldTemplateId}/dropdown-values`)
    );
  }

  async getAsset(assetId: string): Promise<GetAssetResponse> {
    return handleApiCall<GetAssetResponse>(() => apiClient.get(`${BASE}/${assetId}`));
  }

  async createAsset(request: CreateAssetRequest): Promise<CreateAssetResponse> {
    return handleApiCall<CreateAssetResponse>(() => apiClient.post(BASE, request));
  }

  async updateAsset(assetId: string, request: UpdateAssetRequest): Promise<UpdateAssetResponse> {
    return handleApiCall<UpdateAssetResponse>(() => apiClient.patch(`${BASE}/${assetId}`, request));
  }
}

export const assetsCreationAPI = new AssetsCreationAPI();
