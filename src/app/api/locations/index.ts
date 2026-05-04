/**
 * Module: API/Locations
 *
 * Service layer for the Locations domain. Covers location types, CRUD,
 * grid/filter operations, section instances, media/folder management,
 * activity history, and bulk export workflows.
 *
 * All methods delegate to the shared `apiClient` (Axios) via `handleApiCall`,
 * which unwraps `response.data` and normalises errors. Blob-returning methods
 * (exports, downloads) bypass `handleApiCall` because they need the raw
 * Axios response to extract the binary payload.
 *
 * @see {@link @/lib/api/client} — centralised Axios instance (auth, tenant, retry)
 * @see {@link @/lib/utils/axios-error-handler} — `handleApiCall` / `handleApiError`
 * @see {@link @/types/location-types} — all request/response DTOs
 */

import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  AddCategoryRequest,
  AddCategoryResponse,
  AddSectionInstanceRequest,
  AddSectionInstanceResponse,
  CreateLocationRequest,
  CreateLocationResponse,
  CreateLocationTypeRequest,
  CreateLocationTypeResponse,
  ExportJobStatusResponse,
  ExportLocationsRequest,
  ExportLocationsResponse,
  GridFilterOptionsResponse,
  LocationActivityHistoryExportRequest,
  LocationActivityHistoryRequest,
  LocationActivityHistoryResponse,
  LocationDeleteDirectoryResponseDTO,
  LocationDeleteMediaRequestDTO,
  LocationDetailResponse,
  LocationDetailsDTO,
  LocationGridRequest,
  LocationGridResponse,
  LocationLiteResponse,
  LocationMediaDownloadResponseDTO,
  LocationMediaListDTO,
  LocationMediaResponseDTO,
  LocationSummaryResponse,
  LocationType,
  LocationUploadMediaRequestDTO,
  LocationUploadMediaResponseDTO,
  UpdateCategoryRequest,
  UpdateLocationRequest,
  UpdateLocationTypeRequest,
  UploadMediaRequest,
  UploadMediaResponse,
} from '@/types/location-types';
import { SearchQuerySkeletonRequest } from '@/types/mui-grid-types';
import { FilterValuesResponse } from '@/types/common';

/** Base path for all location REST endpoints. */
const BASE = '/api/v1/locations';

/**
 * Locations API service.
 *
 * Instantiated as the singleton `locationsApi` (exported at EOF).
 * Consumers should import that instance rather than constructing their own.
 */
class LocationsApi {
  // ── Location Types ──

  async getAllLocationTypes(): Promise<LocationType[]> {
    return handleApiCall<LocationType[]>(() => apiClient.get(`${BASE}/types`));
  }

  async createLocationType(request: CreateLocationTypeRequest): Promise<CreateLocationTypeResponse> {
    return handleApiCall<CreateLocationTypeResponse>(() => apiClient.post(`${BASE}/types`, request));
  }

  async updateLocationType(id: string, request: UpdateLocationTypeRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.put(`${BASE}/types/${id}`, request));
  }

  async getLocationTypeById(id: string): Promise<LocationType> {
    return handleApiCall<LocationType>(() => apiClient.get(`${BASE}/types/${id}`));
  }

  async deleteLocationType(id: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/types/${id}`));
  }

  async addCategoryToLocationType(locationTypeId: string, request: AddCategoryRequest): Promise<AddCategoryResponse> {
    return handleApiCall<AddCategoryResponse>(() => apiClient.post(`${BASE}/types/${locationTypeId}/categories`, request));
  }

  async updateLocationCategory(categoryId: string, request: UpdateCategoryRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.put(`${BASE}/types/categories/${categoryId}`, request));
  }

  async deleteLocationCategory(categoryId: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/types/categories/${categoryId}`));
  }

  // ── Location Grid ──

  /**
   * Fetches paginated location grid data.
   * Supports AbortSignal so the DataGrid can cancel in-flight requests
   * when the user changes filters/sort before the previous request resolves.
   *
   * POST /api/v1/locations/grid
   */
  async getLocationsGrid(request: LocationGridRequest, signal?: AbortSignal): Promise<LocationGridResponse> {
    try {
      debugger;
      return await handleApiCall<LocationGridResponse>(() => apiClient.post(`${BASE}/grid`, request, { signal }));
    } catch (error) {
      // Re-tag cancelled requests so callers can silently ignore them
      const apiError = handleApiError(error);
      if (apiError.status === 0 && apiError.message === 'Request was cancelled') {
        throw { ...apiError, isCancelled: true };
      }
      throw apiError;
    }
  }

  async getGridFilterOptions(): Promise<GridFilterOptionsResponse> {
    return handleApiCall<GridFilterOptionsResponse>(() => apiClient.get(`${BASE}/grid/filter-options`));
  }

  /** GET /api/v1/locations/grid/filter-values/:field — typeahead search for a single filter column. */
  async searchFilterValues(field: string, search: string, limit: number = 50): Promise<FilterValuesResponse> {
    return handleApiCall<FilterValuesResponse>(() => apiClient.get(`${BASE}/grid/filter-values/${field}`, { params: { search, limit } }));
  }

  // ── Location CRUD ──

  async createLocation(request: CreateLocationRequest): Promise<CreateLocationResponse> {
    return handleApiCall<CreateLocationResponse>(() => apiClient.post(BASE, request));
  }

  async getLocationById(id: string): Promise<LocationDetailResponse> {
    return handleApiCall<LocationDetailResponse>(() => apiClient.get(`${BASE}/${id}`));
  }

  async getLocationSummary(id: string): Promise<LocationSummaryResponse> {
    return handleApiCall<LocationSummaryResponse>(() => apiClient.get(`${BASE}/${id}/summary`));
  }

  /** Looks up a location by its human-readable code (e.g. "LOC-001") rather than UUID. */
  async getLocationByCode(code: string): Promise<LocationDetailResponse> {
    return handleApiCall<LocationDetailResponse>(() => apiClient.get(`${BASE}/by-code/${code}`));
  }

  async updateLocation(id: string, request: UpdateLocationRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.put(`${BASE}/${id}`, request));
  }

  async deleteLocation(id: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/${id}`));
  }

  // ── Section Instances ──

  async addSectionInstance(locationId: string, sectionResponseId: string, request: AddSectionInstanceRequest): Promise<AddSectionInstanceResponse> {
    return handleApiCall<AddSectionInstanceResponse>(() => apiClient.post(`${BASE}/${locationId}/sections/${sectionResponseId}/instances`, request));
  }

  async removeSectionInstance(locationId: string, sectionResponseId: string, instanceId: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/${locationId}/sections/${sectionResponseId}/instances/${instanceId}`));
  }

  // ── Media ──

  /**
   * Uploads a single media file to a location.
   * Builds a multipart/form-data payload; optional fields link the file
   * to a specific section instance or field response within the location.
   *
   * POST /api/v1/locations/:locationId/media (multipart)
   */
  async uploadMedia(locationId: string, request: UploadMediaRequest): Promise<UploadMediaResponse> {
    const formData = new FormData();
    formData.append('locationId', request.locationId);
    formData.append('file', request.file);
    if (request.sectionInstanceId) {
      formData.append('sectionInstanceId', request.sectionInstanceId);
    }
    if (request.fieldResponseId) {
      formData.append('fieldResponseId', request.fieldResponseId);
    }

    return handleApiCall<UploadMediaResponse>(() =>
      apiClient.post(`${BASE}/${locationId}/media`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    );
  }

  async deleteMedia(locationId: string, mediaFileId: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/${locationId}/media/${mediaFileId}`));
  }

  // ── Activity History ──

  /**
   * Fetches paginated activity history for a location.
   * Converts numeric/boolean request fields to strings because the
   * backend expects all query params as string values.
   *
   * GET /api/v1/locations/:id/history
   */
  async getLocationActivityHistory(id: string, request: LocationActivityHistoryRequest = {}): Promise<LocationActivityHistoryResponse> {
    const params: Record<string, string> = {};
    if (request.page !== undefined) params.page = request.page.toString();
    if (request.pageSize !== undefined) params.pageSize = request.pageSize.toString();
    if (request.timezoneOffsetMinutes !== undefined) params.timezoneOffsetMinutes = request.timezoneOffsetMinutes.toString();
    if (request.sortDescending !== undefined) params.sortDescending = request.sortDescending.toString();
    if (request.searchTerm) params.searchTerm = request.searchTerm;
    if (request.categoryFilter) params.categoryFilter = request.categoryFilter;
    if (request.sortBy) params.sortBy = request.sortBy;

    return handleApiCall<LocationActivityHistoryResponse>(() => apiClient.get(`${BASE}/${id}/history`, { params }));
  }

  /**
   * Exports activity history as an Excel file.
   * Returns a raw Blob — bypasses `handleApiCall` to preserve the binary response.
   *
   * GET /api/v1/locations/:id/history/export (blob)
   */
  async exportLocationActivityHistoryToExcel(id: string, request: LocationActivityHistoryExportRequest = {}): Promise<Blob> {
    const params: Record<string, string> = {};
    if (request.searchTerm) params.searchTerm = request.searchTerm;
    if (request.categoryFilter) params.categoryFilter = request.categoryFilter;
    if (request.timezoneOffsetMinutes !== undefined) params.timezoneOffsetMinutes = request.timezoneOffsetMinutes.toString();

    const response = await apiClient.get(`${BASE}/${id}/history/export`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  }

  // ── Export ──

  async exportLocationsToExcel(request: ExportLocationsRequest): Promise<ExportLocationsResponse> {
    return handleApiCall<ExportLocationsResponse>(() => apiClient.post(`${BASE}/export`, request));
  }

  async getExportJobStatus(jobId: string): Promise<ExportJobStatusResponse> {
    return handleApiCall<ExportJobStatusResponse>(() => apiClient.get(`${BASE}/export/${jobId}/status`));
  }

  /**
   * Downloads a completed export file as a Blob.
   * Bypasses `handleApiCall` to preserve the binary payload.
   *
   * GET /api/v1/locations/export/:jobId/file (blob)
   */
  async downloadExportFile(jobId: string): Promise<Blob> {
    const response = await apiClient.get(`${BASE}/export/${jobId}/file`, {
      responseType: 'blob',
    });
    return response.data;
  }

  /**
   * Fetches location details as `LocationDetailsDTO`.
   * Hits the same endpoint as `getLocationById` but returns a different
   * DTO shape (`LocationDetailsDTO` vs `LocationDetailResponse`).
   */
  async fetchLocationDetails(locationId: string): Promise<LocationDetailsDTO> {
    return handleApiCall<LocationDetailsDTO>(() => apiClient.get(`${BASE}/${locationId}`));
  }

  // ── Media Folders & Grid ──

  async FetchMediaFolders(locationId: string): Promise<LocationMediaListDTO> {
    return handleApiCall<LocationMediaListDTO>(() =>
      apiClient.get(`${BASE}/${locationId}/media/folders`)
    );
  }

  async FetchMediaFilterOptions(locationId: string): Promise<GridFilterOptionsResponse> {
    return handleApiCall<GridFilterOptionsResponse>(() =>
      apiClient.get(`${BASE}/${locationId}/media/grid/filter-options`)
    );
  }

  async FetchLocationBySearch(searchQuery?: string): Promise<LocationLiteResponse[]> {
    return handleApiCall<LocationLiteResponse[]>(() =>
      apiClient.get(BASE, {
        params: searchQuery ? { search: searchQuery } : undefined,
      })
    );
  }

  async FetchLocationMediaGrid(request: SearchQuerySkeletonRequest, locationId: string, locationFolderId: string): Promise<LocationMediaResponseDTO> {
    return handleApiCall<LocationMediaResponseDTO>(() =>
      apiClient.post(`${BASE}/${locationId}/media/grid`, request, {
        params: { folderId: locationFolderId },
      })
    );
  }

  async PostLocationMedia(request: LocationUploadMediaRequestDTO, locationId: string): Promise<LocationUploadMediaResponseDTO> {
    return handleApiCall<LocationUploadMediaResponseDTO>(() =>
      apiClient.post(`${BASE}/${locationId}/media/files/batch`, request)
    );
  }

  /** DELETE body is required — Axios passes it via `{ data }` since DELETE has no native body support. */
  async DeleteLocationMedia(request: LocationDeleteMediaRequestDTO, locationId: string): Promise<LocationUploadMediaResponseDTO> {
    return handleApiCall<LocationUploadMediaResponseDTO>(() =>
      apiClient.delete(`${BASE}/${locationId}/media/files`, { data: request })
    );
  }

  /** Wraps the single folderId in an array to match the backend's batch-delete contract. */
  async DeleteDirectoryMedia(locationId: string, folderIds?: string): Promise<LocationDeleteDirectoryResponseDTO> {
    return handleApiCall<LocationDeleteDirectoryResponseDTO>(() =>
      apiClient.delete(`${BASE}/${locationId}/media/folders`, {
        data: { folderIds: [folderIds] },
      })
    );
  }

  async GetHierarchyMediaPath(locationId: string, folderId: string): Promise<unknown> {
    return handleApiCall<unknown>(() =>
      apiClient.get(`${BASE}/${locationId}/media/folders/${folderId}/path`)
    );
  }

  async CreateMediaDirectory(locationId: string, displayName?: string, parentFolderId?: string | null): Promise<LocationUploadMediaResponseDTO> {
    return handleApiCall<LocationUploadMediaResponseDTO>(() =>
      apiClient.post(`${BASE}/${locationId}/media/folders`, {
        displayName: displayName || '',
        parentFolderId: parentFolderId || null,
      })
    );
  }

  async getMediaGridFilterOptions({ locationId }: { locationId: string }): Promise<GridFilterOptionsResponse> {
    return handleApiCall<GridFilterOptionsResponse>(() => apiClient.get(`${BASE}/${locationId}/media/grid/filter-options`));
  }

  /**
   * Downloads media files/folders as a single archive (blob).
   * Callers pass comma-separated ID strings; this method splits them into
   * arrays for the backend's batch-download contract.
   *
   * POST /api/v1/locations/:locationId/media/download (blob)
   */
  async LocationMediaDownload(locationId: string, mediaIds?: string, folderIds?: string): Promise<LocationMediaDownloadResponseDTO> {
    return handleApiCall<LocationMediaDownloadResponseDTO>(() =>
      apiClient.post(
        `${BASE}/${locationId}/media/download`,
        {
          fileIds: mediaIds ? mediaIds.split(',') : null,
          folderIds: folderIds ? folderIds.split(',') : null,
        },
        {
          responseType: 'blob',
        }
      )
    );
  }
}

export const locationsApi = new LocationsApi();
