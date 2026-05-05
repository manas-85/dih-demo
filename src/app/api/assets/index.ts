import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  GetAssetsGridRequest,
  GetAssetsGridResponse,
  GetGridFilterOptionsResponse,
  GetFilterValuesResponse,
  BulkDeleteAssetsRequest,
  GetAssetMediaGridRequest,
  GetAssetMediaGridResponse,
  GetAssetMediaFilterOptionsResponse,
  GetAssetMediaFilterValuesRequest,
  GetAssetMediaFilterValuesResponse,
  AssetMediaDownloadResponse,
} from '@/types/assets';

const BASE = '/api/v1/assets';

class AssetsMainApi {
  // ── Grid & Filters ────────────────────��─────────────────

  async getAssetsGrid(request: GetAssetsGridRequest): Promise<GetAssetsGridResponse> {
    return handleApiCall<GetAssetsGridResponse>(() => apiClient.post(`${BASE}/grid`, request));
  }

  async getGridFilterOptions(): Promise<GetGridFilterOptionsResponse> {
    return handleApiCall<GetGridFilterOptionsResponse>(() => apiClient.get(`${BASE}/grid/filter-options`));
  }

  async getFilterValues(field: string): Promise<GetFilterValuesResponse> {
    return handleApiCall<GetFilterValuesResponse>(() => apiClient.get(`${BASE}/grid/filter-values/${field}`));
  }

  // ── Asset Deletion ──────────────────────────────────────

  async deleteAsset(assetId: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/${assetId}`));
  }

  async bulkDeleteAssets(request: BulkDeleteAssetsRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.post(`${BASE}/bulk-delete`, request));
  }

  // ── Asset Media Grid ─────────────────────────���──────────

  async getAssetMediaGrid(assetId: string, request: GetAssetMediaGridRequest = {}): Promise<GetAssetMediaGridResponse> {
    return handleApiCall<GetAssetMediaGridResponse>(() =>
      apiClient.post(`${BASE}/${assetId}/media/grid`, request)
    );
  }

  async getAssetMediaFilterOptions(assetId: string): Promise<GetAssetMediaFilterOptionsResponse> {
    return handleApiCall<GetAssetMediaFilterOptionsResponse>(() =>
      apiClient.get(`${BASE}/${assetId}/media/grid/filter-options`)
    );
  }

  async getAssetMediaFilterValues(
    assetId: string,
    field: string,
    request: GetAssetMediaFilterValuesRequest = {}
  ): Promise<GetAssetMediaFilterValuesResponse> {
    const params: Record<string, string> = {};
    if (request.search) params.search = request.search;
    if (request.limit) params.limit = request.limit.toString();

    return handleApiCall<GetAssetMediaFilterValuesResponse>(() =>
      apiClient.get(`${BASE}/${assetId}/media/grid/filter-values/${field}`, { params })
    );
  }

  /** Returns a Blob — bypasses handleApiCall to preserve the binary response. */
  async assetMediaDownload(fileIds?: string, assetId?: string): Promise<AssetMediaDownloadResponse> {
    const response = await apiClient.post(
      `${BASE}/${assetId}/media/download-zip`,
      { fileIds: fileIds ? fileIds.split(',') : [null] },
      { responseType: 'blob' }
    );
    return response.data as Blob;
  }

  // ── Export ───────────────────���──────────────────────────

  async exportAssetsGrid(request: {
    gridRequest: {
      filterModel?: any;
      sortModel?: any[];
      pageNumber?: number;
      pageSize?: number;
      globalSearch?: string;
    };
    options?: {
      selectedColumns?: string[];
      fileName?: string;
      includeFilterSummary?: boolean;
      timezoneOffsetMinutes?: number;
    };
  }): Promise<{
    mode: 'sync' | 'async';
    fileContents?: string;
    fileName?: string;
    contentType?: string;
    totalRecords?: number;
    jobId?: string;
    statusUrl?: string;
    estimatedSeconds?: number;
  }> {
    const exportRequest = { ...request };
    if (!exportRequest.options) exportRequest.options = {};
    // Default to browser timezone if not explicitly provided
    if (exportRequest.options.timezoneOffsetMinutes === undefined || exportRequest.options.timezoneOffsetMinutes === null) {
      exportRequest.options.timezoneOffsetMinutes = new Date().getTimezoneOffset();
    }

    return handleApiCall<any>(() => apiClient.post(`${BASE}/export`, exportRequest));
  }

  async pollExportStatus(jobId: string): Promise<{
    status: 'queued' | 'processing' | 'completed' | 'failed' | 'expired';
    progress: number;
    message?: string;
    fileUrl?: string;
    errorMessage?: string;
  }> {
    return handleApiCall<any>(() => apiClient.get(`${BASE}/export/${jobId}/status`));
  }

  /** Returns a Blob — bypasses handleApiCall to preserve the binary response. */
  async downloadExportFile(jobId: string): Promise<Blob> {
    const response = await apiClient.get(`${BASE}/export/${jobId}/file`, {
      responseType: 'blob',
    });
    return response.data;
  }
}

export const assetsMainApi = new AssetsMainApi();
