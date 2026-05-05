import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { BulkDeleteAssetsRequest } from '@/types/assets';

const BASE = '/api/v1/assets';

class AssetsDeletionApi {
  async bulkDeleteAssets(request: BulkDeleteAssetsRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.post(`${BASE}/bulk-delete`, request));
  }

  async deleteAsset(assetId: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/${assetId}`));
  }
}

export const assetsDeletionApi = new AssetsDeletionApi();
