import { createMultiOptionAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { GPSCoordinatesRequestDTO, GPSCoordinatesResponseDTO } from '@/types/global-positioning-system';


class GlobalPositioningSystemAPI {

  async FetchCoordinatesForViewport(request: GPSCoordinatesRequestDTO): Promise<GPSCoordinatesResponseDTO> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Adding category to location type...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `map/viewport`, apiVersion);

        const data = await handleApiCall<GPSCoordinatesResponseDTO>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          }),
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }


  // async FetchCoordinatesForViewport(request: GPSCoordinatesRequestDTO): Promise<GPSCoordinatesResponseDTO> {
  //   return new Promise(async (resolve, reject) => {
  //     try {
  //       console.log('🔄 Adding category to location type...');
  //
  //       const environmentPassing = env.api().baseUrl;
  //       const environmentTimeout = env.config().timeout;
  //       const apiVersion = env.config().apiVersion;
  //
  //       const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `map/viewport`, apiVersion);
  //
  //       const data = await handleApiCall<GPSCoordinatesResponseDTO>(() =>
  //         axios.post(apiURL, request, {
  //           timeout: parseInt(environmentTimeout),
  //           headers: getHeaders(),
  //         }),
  //       );
  //
  //       resolve(data);
  //     } catch (error) {
  //       reject(handleApiError(error));
  //     }
  //   });
  // }


}

export const GPSRequestInterface = new GlobalPositioningSystemAPI();
