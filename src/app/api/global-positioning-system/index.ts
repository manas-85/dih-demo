import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { GPSCoordinatesRequestDTO, GPSCoordinatesResponseDTO } from '@/types/global-positioning-system';

class GlobalPositioningSystemAPI {
  async FetchCoordinatesForViewport(request: GPSCoordinatesRequestDTO): Promise<GPSCoordinatesResponseDTO> {
    return handleApiCall<GPSCoordinatesResponseDTO>(() =>
      apiClient.post('/api/v1/locations/map/viewport', request)
    );
  }
}

export const GPSRequestInterface = new GlobalPositioningSystemAPI();
