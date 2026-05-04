import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  AssetWorkflowTransitionsResponse,
  CreateAssetWorkflowTransitionsRequest,
  CreateAssetWorkflowTransitionsResponse,
  UpdateAssetWorkflowTransitionsRequest,
  BulkUpdateAssetWorkflowTransitionsRequest,
  BulkUpdateAssetWorkflowTransitionsResponse,
} from '@/types/asset-statuses-transitions';

const BASE = '/api/v1/assets';

class AssetWorkflowTransitionsApi {
  async getGlobalAssetWorkflowTransitions(): Promise<AssetWorkflowTransitionsResponse> {
    return handleApiCall<AssetWorkflowTransitionsResponse>(() =>
      apiClient.get(`${BASE}/statuses/transitions`)
    );
  }

  async createAssetWorkflowTransitions(request: CreateAssetWorkflowTransitionsRequest): Promise<CreateAssetWorkflowTransitionsResponse> {
    return handleApiCall<CreateAssetWorkflowTransitionsResponse>(() =>
      apiClient.post(`${BASE}/statuses/transitions`, request)
    );
  }

  async updateAssetWorkflowTransitions(fromStatusId: string, request: UpdateAssetWorkflowTransitionsRequest): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.put(`${BASE}/statuses/transitions/${fromStatusId}`, request)
    );
  }

  async deleteAssetWorkflowTransition(fromStatusId: string, toStatusId: string): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/statuses/transitions/${fromStatusId}/to/${toStatusId}`)
    );
  }

  async bulkUpdateAssetWorkflowTransitions(request: BulkUpdateAssetWorkflowTransitionsRequest): Promise<BulkUpdateAssetWorkflowTransitionsResponse> {
    return handleApiCall<BulkUpdateAssetWorkflowTransitionsResponse>(() =>
      apiClient.patch(`${BASE}/statuses/transitions/bulk`, request)
    );
  }
}

export const assetWorkflowTransitionsApi = new AssetWorkflowTransitionsApi();
