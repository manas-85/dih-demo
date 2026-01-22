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
  fileUrl?: string;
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
  tempBlobUrl?: string; // Temporary blob URL for newly uploaded files (client-side only)
}

export interface FieldResponse {
  id?: string;
  fieldName?: string;
  displayName?: string;
  isRequired?: boolean;
  fieldAlias?: null | string;
  dataTypeId?: number;
  dataTypeName?: string;
  fieldTemplateId: string;
  value?: any;
  initialOptions?: DropdownSelection[] | null;
  dropdownSelections?: DropdownSelection[];
  mediaFiles?: MediaFile[];

  isCore?: boolean;
  defaultFieldId: number | null;
  sectionId?: string | null;
  sectionName?: string | null;
}

export interface DetailedFieldResponse {
  fieldTemplateId: string;
  fieldName: string;
  displayName: string;
  dataTypeId: number;
  dataTypeName: string;
  isRequired: boolean;
  isCore: boolean;
  defaultFieldId: number | null;
  value?: string | null;
  initialOptions?: DropdownSelection[] | null;
  dropdownSelections?: DropdownSelection[];
  mediaFiles?: MediaFile[];
}

export class CreateAssetRequest {
  assetTypeId?: string;
  locationId?: string | null;
  fieldResponses?: FieldResponse[];
  allowTicketLinking?: boolean;
}

export interface CreateAssetResponse {
  assetId: string;
  assetDisplayId: string;
  currentStatusId: string;
  currentStatusName: string;
  createdAt: string;
}

export interface UpdateAssetRequest {
  allowTicketLinking?: boolean;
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
  allowTicketLinking?: boolean;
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
  defaultFieldId: number | null;
  dropdownGroupId?: string | null;
  maxDropdownSelections?: number | null;
  sectionId?: string | null;
  sectionName?:string | null;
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
  sectionSet:SectionDetailsLite[] | any[];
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
  sortModel?: SortModel[];
  filterModel?: FilterModel;
  globalFilterModel?: FilterModel;
  page?: number;
  pageSize?: number;
  globalSearch?: string;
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
  part_number = 1,
  part_name = 2,
  serialized = 3,
  serial_number = 4,
  quantity = 5,
  manufacturer = 6,
  description = 7,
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
  sortOrder?: number;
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
 * Asset Summary API Types
 */

// Get Asset Summary Response Types
export interface AssetSummarySystemField {
  fieldName: string;
  displayName: string;
  value: string | null;
  dataType: string;
  dropdownSelections?: Array<{
    value: string;
    label: string;
  }>;
}

export interface AssetSummaryField {
  fieldTemplateId: string | null;
  fieldName: string;
  displayName: string;
  defaultFieldId: number | null;
  isSystemField: boolean;
  isEditable: boolean;
  dataTypeId: number;
  dataTypeName: string;
  sortOrder: number;
  value: any;
  formattedValue: string | null;
  unit: string | null;
  dropdownSelections: Array<{
    value: string;
    label: string;
  }>;
  mediaFiles: MediaFile[];
}

export interface AssetSummarySection {
  sectionId: string;
  sectionName: string;
  displayName: string;
  type: number;
  sortOrder: number;
  isExpandedByDefault: boolean;
  showPill: boolean;
  fields: AssetSummaryField[];
}

export interface SectionDetailsLite
{
  sectionId: string | null;
  sectionName: string | null;
  displayName: string | null;
}

export interface AssetSummaryTimelineItem {
  transitionedAt: string;
  changedByColorCode: string;
  changedByName: string;
  changedByInitials: string;
  comments: string | null;
  statusColor: string;
  statusHistoryId: string;
  statusId: string;
  statusName: string;
}

export interface AssetSummaryLinkedTicket {
  linkId: string;
  ticketId: string;
  ticketDisplayId: string;
  ticketSummary: string;
  ticketStatus: string;
  ticketTypeName: string;
  locationName: string | null;
  linkedAt: string;
  linkedByUserId: string;
  linkedByUserName: string;
}

export interface AssetSummaryLocationMap {
  locationId: string;
  locationCode: string;
  latitude: number;
  longitude: number;
  address: string;
}

export interface AssetSummaryCurrentStatus {
  statusId: string;
  statusName: string;
  statusColor: string;
}

export interface AssetSummaryOverview {
  assetCategory: string;
  createdDate: string;
  systemFields: AssetSummarySystemField[];
}

export interface AssetSummaryResponse {
  assetId: string;
  assetDisplayId: string;
  partName: string;
  primaryImageObjectName: string | null;
  assetTypeId: string;
  assetTypeName: string;
  currentStatusId: string;
  currentStatusName: string;
  statusColor: string;
  sections: AssetSummarySection[];
  timeline: AssetSummaryTimelineItem[];
  location: AssetSummaryLocationMap | null;
  linkedTicketsCount: number;
  availableStatusTransitions: AssetSummaryStatusTransition[];
  createdAt: string;
  updatedAt: string | null;
  createdByName: string;
  updatedByName: string | null;
  allowTicketLinking?: boolean;
}

export interface AssetSummaryStatusTransition {
  statusId: string;
  statusName: string;
  statusColor: string;
  statusCategoryId: number;
  statusCategoryName: string | null;
}

// Change Asset Status Types
export interface ChangeAssetStatusRequest {
  newStatusId: string;
  comments?: string | null;
}

export interface ChangeAssetStatusResponse {
  assetId: string;
  assetDisplayId: string;
  previousStatusId: string | null;
  previousStatusName: string | null;
  newStatusId: string;
  newStatusName: string;
  statusColor: string;
  changedAt: string;
  changedBy: string;
}

// Get Linked Tickets Types
export interface GetLinkedTicketsRequest {
  page?: number;
  pageSize?: number;
}

export interface LinkedTicketLinkedBy {
  userId: string;
  userName: string;
  userInitials: string;
}

export interface LinkedTicketItem {
  linkId: string;
  ticketId: string;
  ticketDisplayId: string;
  ticketSummary: string;
  ticketStatus: string;
  ticketStatusColor: string;
  ticketTypeName: string;
  ticketFormConfiguration: string;
  locationId: string | null;
  locationName: string | null;
  priority: number;
  priorityLabel: string;
  plannedDate: string | null;
  linkedAt: string;
  linkedBy: LinkedTicketLinkedBy;
  linkReason: string | null;
  linkNotes: string | null;
}

export interface GetLinkedTicketsResponse {
  assetId: string;
  assetDisplayId: string;
  items: LinkedTicketItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Link Tickets to Asset Types
export interface LinkTicketsToAssetRequest {
  ticketIds: string[];
  linkReason?: string | null;
  linkNotes?: string | null;
}

export interface LinkTicketsToAssetLinkResult {
  linkId: string | null;
  ticketId: string;
  ticketDisplayId: string;
  linkedAt: string | null;
  success: boolean;
  errorMessage: string | null;
}

export interface LinkTicketsToAssetResponse {
  assetId: string;
  assetDisplayId: string;
  totalAttempted: number;
  successfulLinks: number;
  failedLinks: number;
  links: LinkTicketsToAssetLinkResult[];
}

// Unlink Tickets from Asset Types
export interface UnlinkTicketsFromAssetRequest {
  linkIds: string[];
}

export interface UnlinkTicketsFromAssetUnlinkResult {
  linkId: string;
  ticketId: string;
  ticketDisplayId: string;
  unlinkedAt: string | null;
  success: boolean;
  errorMessage: string | null;
}

export interface UnlinkTicketsFromAssetResponse {
  assetId: string;
  assetDisplayId: string;
  totalAttempted: number;
  successfulUnlinks: number;
  failedUnlinks: number;
  unlinks: UnlinkTicketsFromAssetUnlinkResult[];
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
