import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  AssetTypeConfigurationResponse,
  UpdateAssetTypeConfigurationRequest,
  UpdateAssetTypeConfigurationResponse,
} from '@/types/asset-type-configuration';

const BASE = '/api/v1/assets';

class AssetTypeConfigurationApi {
  async getAssetTypeConfiguration(assetTypeId: string): Promise<AssetTypeConfigurationResponse> {
    return handleApiCall<AssetTypeConfigurationResponse>(() =>
      apiClient.get(`${BASE}/types/${assetTypeId}/configuration`)
    );
  }

  async updateAssetTypeConfiguration(assetTypeId: string, request: UpdateAssetTypeConfigurationRequest): Promise<UpdateAssetTypeConfigurationResponse> {
    return handleApiCall<UpdateAssetTypeConfigurationResponse>(() =>
      apiClient.put(`${BASE}/types/${assetTypeId}/configuration`, request)
    );
  }
}

export const assetTypeConfigurationApi = new AssetTypeConfigurationApi();
