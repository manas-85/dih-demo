import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  BOM,
  BOMType,
  BOMMaterial,
  BOMStatus,
  ChangeBOMStatusResponse,
  CreateBOMRequest,
  CreateBOMResponse,
  CreateBOMTypeRequest,
  CreateBOMTypeResponse,
  CreateBOMMaterialRequest,
  CreateBOMMaterialResponse,
  UpdateBOMRequest,
  UpdateBOMMaterialRequest,
} from '@/types/bom';

const BASE = '/api/v1/assets';

class BOMApi {
  // ── BOM Types ───────────────────────────────────────────

  async createBOMType(request: CreateBOMTypeRequest): Promise<CreateBOMTypeResponse> {
    return handleApiCall<CreateBOMTypeResponse>(() => apiClient.post(`${BASE}/bom-types`, request));
  }

  async getBOMTypes(): Promise<BOMType[]> {
    return handleApiCall<BOMType[]>(() => apiClient.get(`${BASE}/bom-types`));
  }

  // ── BOMs ────────────────────────────────────────────────

  async createBOM(request: CreateBOMRequest): Promise<CreateBOMResponse> {
    return handleApiCall<CreateBOMResponse>(() => apiClient.post(`${BASE}/boms`, request));
  }

  async updateBOM(id: string, request: UpdateBOMRequest): Promise<void> {
    await handleApiCall<void>(() => apiClient.put(`${BASE}/boms/${id}`, request));
  }

  async getBOMs(): Promise<BOM[]> {
    return handleApiCall<BOM[]>(() => apiClient.get(`${BASE}/boms`));
  }

  async deleteBOM(id: string): Promise<void> {
    await handleApiCall<void>(() => apiClient.delete(`${BASE}/boms/${id}`));
  }

  // ── BOM Materials ───────────────────────────────────────

  async getBOMMaterials(bomId: string): Promise<BOMMaterial[]> {
    return handleApiCall<BOMMaterial[]>(() => apiClient.get(`${BASE}/boms/${bomId}/materials`));
  }

  async createBOMMaterial(bomId: string, request: CreateBOMMaterialRequest): Promise<CreateBOMMaterialResponse> {
    return handleApiCall<CreateBOMMaterialResponse>(() =>
      apiClient.post(`${BASE}/boms/${bomId}/materials`, request)
    );
  }

  async updateBOMMaterial(bomId: string, materialId: string, request: UpdateBOMMaterialRequest): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.put(`${BASE}/boms/${bomId}/materials/${materialId}`, request)
    );
  }

  async deleteBOMMaterial(bomId: string, materialId: string): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/boms/${bomId}/materials/${materialId}`)
    );
  }

  // ── BOM Statuses ────────────────────────────────────────

  async getBOMStatuses(): Promise<BOMStatus[]> {
    return handleApiCall<BOMStatus[]>(() => apiClient.get(`${BASE}/bom-statuses`));
  }

  /** PATCH with empty body — status is encoded in the URL path. */
  async changeBOMStatus(id: string, newStatusId: number): Promise<ChangeBOMStatusResponse> {
    return handleApiCall<ChangeBOMStatusResponse>(() =>
      apiClient.patch(`${BASE}/boms/${id}/status/${newStatusId}`, {})
    );
  }
}

export const bomApi = new BOMApi();
