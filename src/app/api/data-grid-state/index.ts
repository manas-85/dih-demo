import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  DataGridId,
  GetDataGridStateResponse,
  SaveDataGridStateRequest,
  SaveDataGridStateResponse,
  GetGridStateParams,
  DataGridStatePayload,
  SavedDataGridState,
} from '@/types/dataGridState';

const BASE = '/api/v1/data-grid-state';

class DataGridStateApi {
  async saveGridState(payload: DataGridStatePayload): Promise<SaveDataGridStateResponse> {
    const { gridId, typeId, subTypeId, ...stateData } = payload;

    const requestBody: SaveDataGridStateRequest = {
      gridId,
      typeId: typeId ?? null,
      subTypeId: subTypeId ?? null,
      stateJson: JSON.stringify(stateData),
    };

    const response = await handleApiCall<SavedDataGridState>(() =>
      apiClient.post(`${BASE}/save`, requestBody)
    );

    if (!response) throw new Error('Empty response received from server');

    let parsedState: DataGridStatePayload | null = null;
    try {
      parsedState = JSON.parse(response.stateJson) as DataGridStatePayload;
      parsedState = {
        ...parsedState,
        gridId: response.gridId,
        typeId: response.typeId,
        subTypeId: response.subTypeId,
      };
    } catch (parseError) {
      console.error('Failed to parse stateJson from response', parseError);
    }

    return { success: true, state: parsedState as any };
  }

  async getGridState(params: GetGridStateParams): Promise<GetDataGridStateResponse> {
    const { gridId, typeId, subTypeId } = params;

    const queryParams: Record<string, string> = { gridId };
    if (typeId) queryParams.typeId = typeId;
    if (subTypeId) queryParams.subTypeId = subTypeId;

    const response = await handleApiCall<SavedDataGridState>(() =>
      apiClient.get(BASE, { params: queryParams })
    );

    if (!response) return {} as GetDataGridStateResponse;

    let parsedState: DataGridStatePayload | null = null;
    try {
      if (response.stateJson) {
        parsedState = JSON.parse(response.stateJson) as DataGridStatePayload;
        parsedState = {
          ...parsedState,
          gridId: response.gridId,
          typeId: response.typeId,
          subTypeId: response.subTypeId,
        };
      }
    } catch (parseError) {
      console.error('Failed to parse stateJson from response', parseError);
      return {} as GetDataGridStateResponse;
    }

    return parsedState as any;
  }
}

export const dataGridStateApi = new DataGridStateApi();
export { DataGridId };
