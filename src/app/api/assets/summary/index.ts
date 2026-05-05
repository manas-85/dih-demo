import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  AssetSummaryResponse,
  ChangeAssetStatusRequest,
  ChangeAssetStatusResponse,
  GetLinkedTicketsRequest,
  GetLinkedTicketsResponse,
  LinkTicketsToAssetRequest,
  LinkTicketsToAssetResponse,
  UnlinkTicketsFromAssetRequest,
  UnlinkTicketsFromAssetResponse,
} from '@/types/assets';

const BASE = '/api/v1/assets';

class AssetSummaryAPI {
  async getAssetSummary(assetId: string): Promise<AssetSummaryResponse> {
    return handleApiCall<AssetSummaryResponse>(() =>
      apiClient.get(`${BASE}/${assetId}/summary`)
    );
  }

  async changeAssetStatus(assetId: string, request: ChangeAssetStatusRequest): Promise<ChangeAssetStatusResponse> {
    return handleApiCall<ChangeAssetStatusResponse>(() =>
      apiClient.post(`${BASE}/${assetId}/status-change`, request)
    );
  }

  async getLinkedTickets(assetId: string, request: GetLinkedTicketsRequest = {}): Promise<GetLinkedTicketsResponse> {
    const params: Record<string, string> = {};
    if (request.page !== undefined) params.page = request.page.toString();
    if (request.pageSize !== undefined) params.pageSize = request.pageSize.toString();

    return handleApiCall<GetLinkedTicketsResponse>(() =>
      apiClient.get(`${BASE}/${assetId}/linked-tickets`, { params })
    );
  }

  async linkTicketsToAsset(assetId: string, request: LinkTicketsToAssetRequest): Promise<LinkTicketsToAssetResponse> {
    return handleApiCall<LinkTicketsToAssetResponse>(() =>
      apiClient.post(`${BASE}/${assetId}/link-tickets`, request)
    );
  }

  async unlinkTicketsFromAsset(assetId: string, request: UnlinkTicketsFromAssetRequest): Promise<UnlinkTicketsFromAssetResponse> {
    return handleApiCall<UnlinkTicketsFromAssetResponse>(() =>
      apiClient.post(`${BASE}/${assetId}/unlink-tickets`, request)
    );
  }
}

export const assetSummaryAPI = new AssetSummaryAPI();
