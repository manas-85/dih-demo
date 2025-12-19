import { createAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  DataGridId,
  GetDataGridStateResponse,
  SaveDataGridStateRequest,
  SaveDataGridStateResponse,
  GetGridStateParams,
  DataGridStatePayload,
  SavedDataGridState,
} from '@/types/dataGridState';

class DataGridStateApi {
  /**
   * Persist the state of a specific grid for a specific user.
   *
   * POST /api/v{version}/data-grid-state/save
   * Body: { gridId, userId, typeId, subTypeId, stateJson }
   */
  async saveGridState(payload: DataGridStatePayload): Promise<SaveDataGridStateResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        if (!payload || !payload.gridId || !payload.userId) {
          reject(new Error('gridId and userId are required to save grid state'));
          return;
        }

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        if (!environmentPassing) {
          reject(new Error('API base URL is not configured'));
          return;
        }

        // Extract metadata fields
        const { gridId, userId, typeId, subTypeId, ...stateData } = payload;

        // Serialize the grid state to JSON string
        const stateJson = JSON.stringify(stateData);

        // Build request body matching API structure
        const requestBody: SaveDataGridStateRequest = {
          gridId,
          userId,
          typeId: typeId ?? null,
          subTypeId: subTypeId ?? null,
          stateJson,
        };

        const apiURL = createAPIString(environmentPassing, 'data-grid-state', 'save', true, apiVersion);

        const response = await handleApiCall<SavedDataGridState>(() =>
          axios.post(apiURL, requestBody, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        if (!response) {
          reject(new Error('Empty response received from server'));
          return;
        }

        // Parse stateJson and return in expected format
        let parsedState: DataGridStatePayload | null = null;
        try {
          parsedState = JSON.parse(response.stateJson) as DataGridStatePayload;
          // Merge with metadata from response
          parsedState = {
            ...parsedState,
            gridId: response.gridId,
            userId: response.userId,
            typeId: response.typeId,
            subTypeId: response.subTypeId,
          };
        } catch (parseError) {
          console.error('Failed to parse stateJson from response', parseError);
        }

        resolve({
          success: true,
          state: parsedState as any,
        });
      } catch (error) {
        console.error('❌ Error saving grid state:', error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Load the last persisted state for a grid, user, and optional type/subType context.
   *
   * GET /api/v{version}/data-grid-state?gridId=...&userId=...&typeId=...&subTypeId=...
   * Returns the saved state directly, with stateJson parsed into the state object.
   */
  async getGridState(params: GetGridStateParams): Promise<GetDataGridStateResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const { gridId, userId, typeId, subTypeId } = params;

        if (!gridId || !userId) {
          reject(new Error('gridId and userId are required to load grid state'));
          return;
        }

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        if (!environmentPassing) {
          reject(new Error('API base URL is not configured'));
          return;
        }

        const parameters: { Key: string; Value: string | number | boolean | null }[] = [
          { Key: 'gridId', Value: gridId },
          { Key: 'userId', Value: userId },
        ];

        if (typeId) {
          parameters.push({ Key: 'typeId', Value: typeId });
        }

        if (subTypeId) {
          parameters.push({ Key: 'subTypeId', Value: subTypeId });
        }

        const apiURL = createMultiOptionAPIStringNoMethodName(
          environmentPassing,
          'data-grid-state',
          apiVersion,
          'GET',
          parameters
        );

        const response = await handleApiCall<SavedDataGridState>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        if (!response) {
          // Return null state if no response (no saved state exists)
          resolve({} as GetDataGridStateResponse);
          return;
        }

        // Parse stateJson and merge with metadata
        let parsedState: DataGridStatePayload | null = null;
        try {
          if (response.stateJson) {
            parsedState = JSON.parse(response.stateJson) as DataGridStatePayload;
            // Merge with metadata from response
            parsedState = {
              ...parsedState,
              gridId: response.gridId,
              userId: response.userId,
              typeId: response.typeId,
              subTypeId: response.subTypeId,
            };
          }
        } catch (parseError) {
          console.error('Failed to parse stateJson from response', parseError);
          // Return null if parsing fails
          resolve({} as GetDataGridStateResponse);
          return;
        }

        resolve(parsedState as any);
      } catch (error) {
        console.error('❌ Error loading grid state:', error);
        reject(handleApiError(error));
      }
    });
  }
}

export const dataGridStateApi = new DataGridStateApi();
export { DataGridId };


