/**
 * Asset Activity History Types
 */

import { createMultiOptionAPIString, getHeaders } from '@/utils/api-url-create';
import { handleApiCall, handleApiError } from '@/utils/axios-error-handler';
import axios from 'axios';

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

export interface BulkDeleteAssetsRequest {
  assetIds: string[];
}

export interface DropdownSelection {
  value?: string;
  label?: string;
}

export interface MediaFile {
  id?: string;
  fileName: string;
  fileUrl: string;
  mediaType: string;
  fileSize: number;
  objectName?: string;
  isDeleted?: boolean;
  objectPath?: string;
  extension?: string;
  version?: number;
  fileSizeBytes?: number;
  contentType?: string;
  uploadedAt?: Date;
}

export interface FieldResponse {
  id?: string;
  fieldName?: string;
  displayName?: string;
  isRequired;
  fieldAlias?: null | string;
  dataTypeId?: number;
  dataTypeName?: string;
  fieldTemplateId: string;
  value?: any;
  initialOptions?: DropdownSelection[] | null;
  dropdownSelections?: DropdownSelection[];
  mediaFiles?: MediaFile[];
}

export interface DetailedFieldResponse {
  fieldTemplateId: string;
  fieldName: string;
  displayName: string;
  dataTypeId: number;
  dataTypeName: string;
  isRequired: boolean;
  isCore: boolean;
  defaultFieldId?: number | null;
  value?: string | null;
  initialOptions?: DropdownSelection[] | null;
  dropdownSelections?: DropdownSelection[];
  mediaFiles?: MediaFile[];
}

export class CreateAssetRequest {
  assetTypeId?: string;
  locationId?: string | null;
  fieldResponses?: FieldResponse[];
}

export interface CreateAssetResponse {
  assetId: string;
  assetDisplayId: string;
  currentStatusId: string;
  currentStatusName: string;
  createdAt: string;
}

export interface UpdateAssetRequest {
  fieldResponses: FieldResponse[];
  assetTypeId?: string;
  locationId?: string | null;
}

export interface UpdateAssetResponse {
  assetId: string;
  assetDisplayId: string;
  updatedAt: string;
}

export interface GetAssetResponse {
  assetId: string;
  assetDisplayId: string;
  assetTypeId: string;
  assetTypeName: string;
  locationId?: string | null;
  locationCode: string;
  currentStatusId: string;
  currentStatusName: string;
  statusColor?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  fieldResponses: DetailedFieldResponse[];
}

export interface DropdownValue {
  id: string;
  value: string;
  displayText: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface ConfiguredField {
  id: string;
  fieldName: string;
  displayName: string;
  fieldAlias?: string | null;
  dataTypeId: number;
  dataTypeName: string;
  isRequired: boolean;
  isCore: boolean;
  isSystemDefined: boolean;
  defaultFieldId?: number | null;
  dropdownGroupId?: string | null;
  maxDropdownSelections?: number | null;
  sectionId?: string | null;
  sortOrder: number;
  initialOptions?: DropdownSelection[] | null;
  hasMoreOptions?: boolean | null;
}

export interface AssetTypeFormConfiguration {
  assetTypeId: string;
  typeName: string;
  assetIdPrefix: string;
  defaultStatusId: string;
  defaultStatusName: string;
  configuredFields: ConfiguredField[];
}

/**
 * Sort model for grid
 */
export interface SortModel {
  field: string;
  sort: string;
}

/**
 * Filter item for grid
 */
export interface FilterItem {
  field: string;
  operator: string;
  value?: any;
}

/**
 * Filter model for grid
 */
export interface FilterModel {
  items: FilterItem[];
  linkOperator: 'And' | 'Or';
}

/**
 * Request for fetching assets grid data
 */
export interface GetAssetsGridRequest {
  sortModel: SortModel[];
  filterModel: FilterModel;
}

/**
 * Asset grid item
 */
export class AssetGridItem {
  id: string;
  partName: string | null;
  partNumber: string | null;
  locationCode: string | null;
  locationId: string | null;
  serialNumber: string | null;
  assetTypeName: string | null;
  assetTypeId: string | null;
  assetId: string;
  currentStatusName: string | null;
  currentStatusId: string | null;
  statusColor: string | null;
  serializedTypeName: string | null;
  serializedType: number | null;
  quantity: number | null;
  manufacturerName: string | null;
  manufacturerId: number | null;
  description: string | null;
  createdByUserName: string | null;
  createdAt: string;
  updatedAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdByUserId: string | null;
  thumbnailUrl: string | null;
  firstImageObjectName: string | null;
  firstImageFileName: string | null;

  // Additional properties for compatibility with local AssetType interface
  location?: string | null;
  serialized?: string | null;
  status?: string | null;
  category?: string | null;
  manufacturer?: string | null;
  inTransit?: string | null;
  creationSource?: string | null;
  verificationStatus?: string | null;
  serialNo?: string | null;
}

/**
 * Response for assets grid data
 */
export class GetAssetsGridResponse {
  data: AssetGridItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export enum AssetDefaultQuestionsType {
  part_number = '019a91e6-4b63-725c-a074-77ec5cedf803',
  part_name = '019a91e6-4b63-779b-8b44-17658f7bccc0',
  serialized = '019a91e6-4b63-7aad-a2e2-334e690129c3',
  serial_number = '019a91e6-4b63-7a27-9131-50b1ca46c3d9',
  quantity = '019a91e6-4b63-7118-a048-ce0b00c8ba87',
  manufacturer = '019a91e6-4b63-762c-aa9f-e1fd386e568a',
  description = '019a91e6-4b63-7db0-ae6d-e44f56cd8fae',
}
/**
 * Filter operator for grid columns
 */
export interface FilterOperator {
  value: string;
  label: string;
  requiresValue: boolean;
  multiValue: boolean;
}

/**
 * Filter option for grid columns
 */
export interface FilterOption {
  value: string;
  label: string;
}

/**
 * Grid column configuration
 */
export interface GridColumnConfig {
  field: string;
  headerName: string;
  dataType: string;
  filterable: boolean;
  sortable: boolean;
  filterOperators: FilterOperator[];
  filterOptions: FilterOption[];
  filterField: string;
  optionsSource: string;
  supportsSearch: boolean;
  searchEndpoint: string;
}

/**
 * Response for grid filter options
 */
export interface GetGridFilterOptionsResponse {
  columns: GridColumnConfig[];
  timestamp: string;
}

/**
 * Filter value option
 */
export interface FilterValue {
  value: string;
  label: string;
}

/**
 * Response for filter values for a specific field
 */
export interface GetFilterValuesResponse {
  field: string;
  values: FilterValue[];
  totalCount: number;
  hasMore: boolean;
}

/**
 * Asset Media Types
 */

/**
 * Individual asset media file
 */
export interface AssetMediaFile {
  id: string;
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
  formattedSize: string;
  objectName: string;
  previewUrl: string;
  downloadUrl: string;
  fieldName: string;
  fileTypeDisplay: string;
  fileType: string;
  assetId: string;
  uploadedBy: string;
  uploadedByName: string;
  createdAt: string;
}

/**
 * Request for fetching asset media grid data
 */
export interface GetAssetMediaGridRequest {
  sortModel?: SortModel[];
  filterModel?: FilterModel;
  page?: number;
  pageSize?: number;
  globalSearch?: string;
}

/**
 * Response for asset media grid data
 */
export interface GetAssetMediaGridResponse {
  data: AssetMediaFile[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Request for fetching asset media filter values
 */
export interface GetAssetMediaFilterValuesRequest {
  search?: string;
  limit?: number;
}

/**
 * Response for asset media filter options
 */
export interface GetAssetMediaFilterOptionsResponse {
  columns: GridColumnConfig[];
  timestamp: string;
}

/**
 * Response for asset media filter values
 */
export interface GetAssetMediaFilterValuesResponse {
  field: string;
  values: FilterValue[];
  totalCount: number;
  hasMore: boolean;
}

/**
 * Request for downloading asset media files
 */
export interface AssetMediaDownloadRequest {
  fileIds?: string[];
  folderIds?: string[];
}

/**
 * Response for asset media download (blob)
 */
export type AssetMediaDownloadResponse = Blob;