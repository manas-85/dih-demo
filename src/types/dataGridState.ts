import type { FilterModel, SortModel } from '@/types/assets';

/**
 * Unique identifier for each grid whose state we want to persist.
 * Add new entries here when wiring up more grids.
 */
// NOTE:
// These enum values are UUIDv7 strings so each grid has a globally unique,
// stable identifier that can also be safely stored server-side.
// Do NOT change existing values once they are in use, as that would orphan
// previously persisted grid state.
export enum DataGridId {
  LocationsList = '018fb1b6-4c2a-7d46-b8a5-3f0e4a962f90',
  TicketsList = '018fb1b6-4c2a-7d46-b8a5-3f0e4a962f91',
  AssetsList = '018fb1b6-4c2a-7d46-b8a5-3f0e4a962f92',
  LocationTypesList = '018fb1b6-4c2a-7d46-b8a5-3f0e4a962f93',
  TicketTypesList = '018fb1b6-4c2a-7d46-b8a5-3f0e4a962f94',
  AssetTypesList = '018fb1b6-4c2a-7d46-b8a5-3f0e4a962f95',
}

export type DataGridDensity = 'compact' | 'standard' | 'comfortable';

/**
 * Core persisted state for a single MUI DataGrid instance.
 */
export interface DataGridStatePayload {
  gridId: DataGridId;
  /**
   * Optional identifiers to further scope the grid state to a specific
   * type/subtype context (e.g., ticket type, location type, asset type).
   */
  typeId?: string | null;
  subTypeId?: string | null;

  // Grid configuration
  sortModel?: SortModel[];
  filterModel?: FilterModel; // This filterModel will NOT contain type filters when persisted
  density?: DataGridDensity;

  columnVisibilityModel?: Record<string, boolean>;
  columnOrder?: string[];
  columnWidths?: Record<string, number>;
  
  /**
   * Type-based dropdown selection stored as filter items (same structure as filterModel.items).
   * This is persisted separately from filterModel but combined with it when making API calls.
   * Each item has { field, operator, value } where value is the type ID.
   */
  typeDropdownSelection?: Array<{ field: string; operator: string; value: string }>;
}

/**
 * Request body structure for saving grid state.
 * The backend expects the state to be serialized as JSON in stateJson field.
 */
export interface SaveDataGridStateRequest {
  gridId: DataGridId;
  typeId?: string | null;
  subTypeId?: string | null;
  stateJson: string; // Serialized JSON string of the grid state
}

/**
 * Response structure from the backend.
 * The stateJson field contains the serialized grid state as a JSON string.
 */
export interface SavedDataGridState {
  id?: string;
  gridId: DataGridId;
  typeId?: string | null;
  subTypeId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  stateJson: string; // Serialized JSON string of the grid state
}

export interface SaveDataGridStateResponse {
  success: boolean;
  state: SavedDataGridState;
}

export interface GetDataGridStateRequest {
  gridId: DataGridId;
  typeId?: string | null;
  subTypeId?: string | null;
}

// Alias used by the data-grid-state API client
export type GetGridStateParams = GetDataGridStateRequest;

/**
 * Response from GET endpoint.
 * After parsing stateJson, this is the actual grid state payload.
 */
export interface GetDataGridStateResponse extends DataGridStatePayload {}


