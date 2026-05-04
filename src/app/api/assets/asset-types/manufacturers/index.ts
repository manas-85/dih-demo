import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  Manufacturer,
  CreateManufacturerRequest,
  CreateManufacturerResponse,
} from '@/types/manufacturer-management';

const BASE = '/api/v1/assets';

class ManufacturersApi {
  async getAllManufacturers(includeInactive: boolean = false): Promise<Manufacturer[]> {
    return handleApiCall<Manufacturer[]>(() =>
      apiClient.get(`${BASE}/manufacturers`, { params: { includeInactive } })
    );
  }

  async createManufacturer(request: CreateManufacturerRequest): Promise<CreateManufacturerResponse> {
    return handleApiCall<CreateManufacturerResponse>(() =>
      apiClient.post(`${BASE}/manufacturers`, request)
    );
  }
}

export const manufacturersApi = new ManufacturersApi();
