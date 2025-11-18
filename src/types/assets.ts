/**
 * Asset Activity History Types
 */

/**
 * Request parameters for getting asset activity history
 */
export interface GetAssetHistoryRequest {
  assetId: string;
  page?: number;
  pageSize?: number;
  timezoneOffsetMinutes?: number;
  sortDescending?: boolean;
  searchTerm?: string;
  categoryFilter?: string;
  sortBy?: string;
}

/**
 * Asset history item
 */
export interface AssetHistoryItem {
  category: string;
  action: string;
  performedBy: string;
  dateTime: string;
}

/**
 * Response from asset activity history API
 */
export interface GetAssetHistoryResponse {
  items: AssetHistoryItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hintText: string | null;
  noResultsMessage: string | null;
}

/**
 * Request parameters for exporting asset history
 */
export interface ExportAssetHistoryRequest {
  assetId: string;
  searchTerm?: string;
  categoryFilter?: string;
  timezoneOffsetMinutes?: number;
}

