import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  PartDefinition,
  CreatePartDefinitionRequest,
  CreatePartDefinitionResponse,
  UpdatePartDefinitionRequest,
} from '@/types/part-definitions';

const BASE = '/api/v1/assets';

class PartDefinitionsApi {
  async getPartDefinitionsByAssetType(assetTypeId: string, includeInactive: boolean = false): Promise<PartDefinition[]> {
    return handleApiCall<PartDefinition[]>(() =>
      apiClient.get(`${BASE}/types/${assetTypeId}/part-definitions`, { params: { includeInactive } })
    );
  }

  async createPartDefinition(assetTypeId: string, request: CreatePartDefinitionRequest): Promise<CreatePartDefinitionResponse> {
    return handleApiCall<CreatePartDefinitionResponse>(() =>
      apiClient.post(`${BASE}/types/${assetTypeId}/part-definitions`, request)
    );
  }

  async updatePartDefinition(assetTypeId: string, id: string, request: UpdatePartDefinitionRequest): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.put(`${BASE}/types/${assetTypeId}/part-definitions/${id}`, request)
    );
  }

  async deletePartDefinition(assetTypeId: string, id: string): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/types/${assetTypeId}/part-definitions/${id}`)
    );
  }
}

export const partDefinitionsApi = new PartDefinitionsApi();
