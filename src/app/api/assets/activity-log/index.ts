import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  GetAssetHistoryRequest,
  GetAssetHistoryResponse,
  ExportAssetHistoryRequest,
} from '@/types/assets';

const BASE = '/api/v1/assets';

class AssetActivityLogApi {
  async getAssetHistory(request: GetAssetHistoryRequest): Promise<GetAssetHistoryResponse> {
    const params: Record<string, string> = {};
    if (request.page !== undefined) params.page = request.page.toString();
    if (request.pageSize !== undefined) params.pageSize = request.pageSize.toString();
    if (request.timezoneOffsetMinutes !== undefined) params.timezoneOffsetMinutes = request.timezoneOffsetMinutes.toString();
    if (request.sortDescending !== undefined) params.sortDescending = request.sortDescending.toString();
    if (request.searchTerm) params.searchTerm = request.searchTerm;
    if (request.categoryFilter) params.categoryFilter = request.categoryFilter;
    if (request.sortBy) params.sortBy = request.sortBy;

    return handleApiCall<GetAssetHistoryResponse>(() =>
      apiClient.get(`${BASE}/${request.assetId}/history`, { params })
    );
  }

  async exportAssetHistory(request: ExportAssetHistoryRequest): Promise<Blob> {
    const params: Record<string, string> = {};
    if (request.searchTerm) params.searchTerm = request.searchTerm;
    if (request.categoryFilter) params.categoryFilter = request.categoryFilter;
    if (request.timezoneOffsetMinutes !== undefined) params.timezoneOffsetMinutes = request.timezoneOffsetMinutes.toString();

    const response = await apiClient.get(`${BASE}/${request.assetId}/history/export`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  }
}

export const assetActivityLogApi = new AssetActivityLogApi();
