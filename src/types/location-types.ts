// Location Types API Types

import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { SearchQuerySkeleton } from '@/types/mui-grid-types';
import { DropdownSelection, MediaFile as MediaFileInstance, FilterOperator, FilterOption } from '@/types/common';

export interface LocationTypeCategory {
  id?: string;
  label?: string;
  name?: string;
  description?: string;
  version?: number;
  isDefault?: boolean;
  sortOrder?: number;
  createdAt?: string;
  /**
   * Optional draft metadata for this category.
   * Returned from the categories API and used to determine
   * whether the category is in a draft state or published.
   */
  draft?: {
    draftId?: string;
    hasChanges?: boolean;
    lastModified?: string;
  };
}

export interface LocationType {
  id: string;
  name: string;
  description?: string;
  categories: LocationTypeCategory[];
  createdAt: string;
  createdByName: string;
  updatedByName: string;
  updatedAt: string;
}

export interface MediaFile extends MediaFileInstance {}

interface NamedOption {
  id: number | string;
  name: string;
}

type SelectableOption = NamedOption | NamedOption[];

interface FieldMappingBase {
  freeSolo?: boolean | any;
  hintText?: string;
  label?: string;
  value?: string | any;
  required?: boolean;
  isActive?: boolean;
  solo?: any;
  name?: string;
  options?: NamedOption[];
  type?: string;
  typeId?: string;
  maxLength?: number;
  sectionId?: string;
  fieldName?: string;
  sectionName?: string;
  validationPattern?: string;
  fileExtension?: string;
  fileSize?: number;
  allowMultiSelect?: boolean;
  selectedOptions?: SelectableOption;
  defaultSelectedOptions?: SelectableOption;
}

interface LocationFieldPayloadBase {
  locationFieldTemplateId: string;
  value?: string;
  isNotApplicable?: boolean;
  dropdownValueIds?: string[];
}

export interface CreateLocationTypeRequest {
  name: string;
  description?: string;
}

export interface CreateLocationTypeResponse {
  id: string;
  name: string;
  defaultCategoryId: string;
  createdAt: string;
}

export interface UpdateLocationTypeRequest {
  id: string;
  name: string;
  description?: string;
}

export interface AddCategoryRequest {
  name: string;
  description?: string;
}

export interface AddCategoryResponse {
  id: string;
  locationTypeId: string;
  name: string;
  version: number;
  createdAt: string;
}

export interface UpdateCategoryRequest {
  name: string;
  description?: string;
}

export class DraftConfiguration {
  draftId: string;
}

export class CategoryConfigurationDTO {
  id?: string;
  name?: string;
  description?: string;
  locationTypeId?: string;
  locationTypeName?: string;
  version?: number;
  isDefault?: boolean;
  sections?: Section[];
  standaloneFields?: Field[];
  draft?: DraftConfiguration;
}

export class Section {
  id?: string;
  sectionName?: string;
  displayName?: string;
  description?: string;
  isActive?: boolean;
  isRepeatable?: boolean;
  repeatLimit?: number;
  sortOrder?: number;
  showOnSummaryPage?: boolean;
  isDeleted?: boolean;
  isSystemDefined?: boolean;
  defaultSectionId?: string;
  fields?: Field[];
  isSelected?: boolean;
  locationSectionTemplateId?: string;
  hintText?: string;
  isSystemSection?: boolean;
  isNotApplicable?: boolean;
  instances?: Instance[];
}

export class FieldsMapper implements FieldMappingBase {
  isSearchable?: boolean;
  freeSolo?: FieldMappingBase['freeSolo'];
  hintText?: FieldMappingBase['hintText'];
  label?: FieldMappingBase['label'];
  id?: string;
  locationFieldTemplateId?: string;
  value?: FieldMappingBase['value']; // Simple field value (text, number, etc.)
  required?: FieldMappingBase['required'];
  isActive?: FieldMappingBase['isActive'];
  solo?: FieldMappingBase['solo'];
  name?: FieldMappingBase['name'];
  maxValue?: number;
  minValue?: number;
  options?: FieldMappingBase['options'];
  type?: FieldMappingBase['type'];
  typeId?: FieldMappingBase['typeId'];
  maxLength?: FieldMappingBase['maxLength'];
  sectionId?: FieldMappingBase['sectionId'];
  fieldName?: FieldMappingBase['fieldName'];
  sectionName?: FieldMappingBase['sectionName'];
  validationPattern?: FieldMappingBase['validationPattern'];
  fileExtension?: FieldMappingBase['fileExtension'];
  fileSize?: FieldMappingBase['fileSize'];
  allowMultiSelect?: FieldMappingBase['allowMultiSelect'];
  // Dropdown-specific properties
  selectedOptions?: FieldMappingBase['selectedOptions'];
  defaultSelectedOptions?: FieldMappingBase['defaultSelectedOptions'];
}

export class UserGroupDTO extends FieldsMapper {
  email?: string;
  fullName?: string;
}

export class Field {
  id?: string;
  fieldName?: string;
  displayName?: string;
  fieldAlias?: string;
  description?: string;
  dataType?: DataType;
  dropdownGroup?: DropdownGroup;
  userOptions?: UserGroupDTO[];
  isRequired?: boolean;
  isActive?: boolean;
  isCore?: boolean;
  isSystemDefined?: boolean;
  sortOrder?: number;
  showOnSummaryPage?: boolean;
  maxDropdownSelections?: number;
  defaultFieldId?: string;
  isDeleted?: boolean;
  isConfigurable?: boolean;
  locationFieldTemplateId?: string;
  dataTypeName?: string;
  value?: string;
  isNotApplicable?: boolean;
  dropdownSelections?: DropdownSelection[];
  mediaFiles?: MediaFile[];
  isSearchable?: boolean;
  sectionId?: string;
  isStandalone: boolean;
}

export class DataType {
  id?: string;
  typeName?: string;
  fieldName?: string;
  displayName?: string;
  validationRegex?: string;
  defaultFieldId?: string;
  minLength?: number;
  maxLength?: number;
  minValue?: number;
  maxValue?: number;
  allowedMediaTypes?: string;
  icon?: string;
  label?: string;
  value?: string;
  description?: string;
  maxFileSizeMB?: number;
}

export class DropdownGroup {
  id?: string;
  groupName?: string;
  isGlobal?: boolean;
  allowMultiSelect?: boolean;
  values?: DropdownValue[];
}

export interface DropdownValue {
  id?: string;
  value?: string;
  isDeleted?: boolean;
  displayText?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export type DataTypesConfigurationDTO = {
  id?: string;
  typeName?: string;
  displayName?: string;
  validationRegex?: string;
  minLength?: number;
  maxLength?: number;
  minValue?: number;
  maxValue?: number;
  allowedMediaTypes?: string;
  maxFileSizeMb?: number;
  description?: string;
  icon?: IconProp;
};

export type DataConfigurationDraftResponse = {
  categoryId?: string;
  draftId?: string;
  userId?: string;
  updatedAt?: string;
  error?: any;
};

export type ConfigurationPublishResponseDTO = {
  categoryId?: string;
  newVersion?: number;
  error?: string;
  message?: string;
  sectionsCreated?: number;
  sectionsUpdated?: number;
  fieldsCreated?: number;
  fieldsUpdated?: number;
  publishedAt?: Date;
  type?: string;
  title?: string;
  status?: number;
  errors?: Errors;
};

export type Errors = {
  field?: string[];
};

export class LocationCategoryCreationResponseDTO {
  id?: string;
  name?: string;
  description?: string;
  version?: number;
  createdAt?: string;
  locationTypeId?: string;
  error?: Errors | string;
  message?: string;
  'retryAfter': 60;
}

// Location Data API Types

export interface LocationGridRequest extends SearchQuerySkeleton {}

export interface LocationGridResponse {
  data: LocationGridItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface LocationGridItem {
  id: string;
  locationCode: string;
  locationTypeName: string;
  locationTypeId: string;
  locationCategoryName: string;
  locationCategoryId: string;
  address: string;
  latitude: number;
  longitude: number;
  regionName?: string;
  regionId?: string;
  cityName?: string;
  cityId?: string;
  stateName?: string;
  stateId?: string;
  statusName?: string;
  statusId?: string;
  ownerName?: string;
  ownerId?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface GridFilterOptionsResponse {
  columns: GridColumn[];
  timestamp: string;
}

export interface GridColumn {
  field: string;
  headerName: string;
  dataType: string;
  filterable: boolean;
  sortable: boolean;
  filterOperators: FilterOperator[];
  filterOptions?: FilterOption[];
  filterField?: string;
  /** Whether this column supports async search for filter values */
  supportsSearch?: boolean;
  /** API endpoint for searching filter values (e.g., "grid/filter-values/fieldName") */
  searchEndpoint?: string;
  /** Source of filter options: "Static" | "Search" */
  optionsSource?: string;
}

export interface CreateLocationRequest {
  locationCode?: string;
  locationTypeId?: string;
  locationCategoryId?: string;
  latitude: number;
  longitude: number;
  address: string;
  regionId?: string;
  cityId?: string;
  stateId?: string;
  ownerId?: string;
  managerId?: string;
  attachment?: string | string[];
  statusId?: string;
  sections: LocationSection[];
  id?: string;
  locationMedia?: MediaFile[];
}

export interface LocationSection {
  locationSectionTemplateId: string;
  isNotApplicable?: boolean;
  instances: LocationInstance[];
}

export interface LocationInstance {
  instanceNumber: number;
  instanceName?: string;
  isNotApplicable?: boolean;
  fields?: LocationField[];
  OriginalId?: string;
}

export interface LocationField extends LocationFieldPayloadBase {}

export interface CreateLocationResponse {
  id?: string;
  locationCode?: string;
  createdAt?: string;
}

export interface LocationDetailResponse {
  id: string;
  locationCode: string;
  locationTypeId: string;
  locationTypeName: string;
  locationCategoryId: string;
  locationCategoryName: string;
  latitude: number;
  longitude: number;
  address: string;
  regionId?: string;
  regionName?: string;
  cityId?: string;
  cityName?: string;
  stateId?: string;
  stateName?: string;
  ownerId?: string;
  ownerName?: string;
  statusId?: string;
  statusName?: string;
  sections: LocationSectionResponse[];
  mediaFiles: MediaFile[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface LocationSectionResponse {
  id: string;
  locationSectionTemplateId: string;
  sectionName: string;
  isNotApplicable: boolean;
  instances: LocationInstanceResponse[];
}

export interface LocationInstanceResponse {
  id: string;
  instanceNumber: number;
  instanceName: string;
  isNotApplicable: boolean;
  fields: LocationFieldResponse[];
}

export interface LocationFieldResponse {
  id: string;
  locationFieldTemplateId: string;
  fieldName: string;
  displayName: string;
  dataType: string;
  value?: string;
  isNotApplicable: boolean;
  dropdownSelections: DropdownSelection[];
}

// LocationMediaFile is now using the shared MediaFile interface from common.ts
// All properties are already defined in the common MediaFile interface

export interface UpdateLocationRequest {
  id?: string;
  locationCode?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  regionId?: string;
  cityId?: string;
  stateId?: string;
  ownerId?: string;
  statusId?: string;
  sections?: UpdateLocationSection[];
}

export interface UpdateLocationSection {
  id?: string;
  locationSectionTemplateId: string;
  isNotApplicable?: boolean;
  instances?: UpdateLocationInstance[];
}

export interface UpdateLocationInstance {
  id?: string;
  instanceNumber?: number;
  instanceName?: string;
  isNotApplicable?: boolean;
  fields?: UpdateLocationField[];
}

export interface UpdateLocationField extends LocationFieldPayloadBase {
  id?: string;
}

export interface AddSectionInstanceRequest {
  locationId: string;
  locationSectionTemplateId: string;
  instanceName?: string;
  fields: LocationField[];
}

export interface AddSectionInstanceResponse {
  instanceId: string;
}

export interface UploadMediaRequest {
  locationId: string;
  file: File;
  sectionInstanceId?: string;
  fieldResponseId?: string;
}

export interface UploadMediaResponse {
  mediaFileId: string;
}

export interface LocationApiErrorResponse {
  success?: boolean;
  errors?: ApiError[];
  error?: {
    code: string;
    message: string;
  };
}

export interface ApiError {
  code: string;
  message: string;
}

// Location Summary API Types

export interface LocationSummaryResponse {
  id?: string;
  locationCode?: string;
  locationStatus?: string;
  locationTypeName?: string;
  locationCategoryName?: string;
  coreFields?: LocationCoreFieldsDto;
  optionalFields?: SummaryFieldDto[];
  primaryImage?: LocationMediaFileDto;
  nonRepeatableFields?: SummaryFieldDto[];
  repeatableSections?: SummaryRepeatableSectionDto[];
  createdAt?: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface LocationCoreFieldsDto {
  locationCode: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface SummaryFieldDto {
  key: string;
  value?: string;
}

export interface SummaryRepeatableSectionDto {
  id: string;
  displayName: string;
  instances: SummaryInstanceDto[];
}

export interface SummaryInstanceDto {
  id: string;
  instanceNumber: number;
  instanceName?: string;
  fields: SummaryFieldDto[];
}

export interface LocationMediaFileDto {
  id: string;
  fileName: string;
  fileUrl?: string;
  contentType: string;
  fileSizeBytes: number;
  sectionName?: string;
  description?: string;
  createdAt: string;
  downloadUrl?: string;
  locationFieldResponseId: string;
  locationFieldTemplateId: string;
  objectName: string;
}

// Location Activity History Types
export interface LocationActivityHistoryItem {
  category: string;
  action: string;
  performedBy: string;
  dateTime: string;
}

export interface LocationActivityHistoryResponse {
  items: LocationActivityHistoryItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hintText: string;
  noResultsMessage: string;
}

export interface LocationActivityHistoryRequest {
  page?: number;
  pageSize?: number;
  timezoneOffsetMinutes?: number;
  sortDescending?: boolean;
  searchTerm?: string;
  categoryFilter?: string;
  sortBy?: string;
}

export interface LocationActivityHistoryExportRequest {
  searchTerm?: string;
  categoryFilter?: string;
  timezoneOffsetMinutes?: number;
}

// Export to Excel Types
export interface ExportLocationsRequest {
  gridRequest: {
    sortModel: Array<{
      field: string;
      sort: string;
    }>;
    filterModel: {
      items: Array<{
        field: string;
        operator: string;
      }>;
      LinkOperator: string;
    };
  };
  options: {
    selectedColumns: Array<string | null>;
  } | null;
}

export interface ExportLocationsResponse {
  mode: string;
  fileContents: string;
  fileName: string;
  contentType: string;
  jobId: string | null;
  statusUrl: string;
  totalRecords: number;
  estimatedSeconds: number;
}

export interface ExportJobStatusResponse {
  status: string;
  progress: number;
  message: string;
  fileUrl: string;
  errorMessage: string;
}

export type LocationDetailsDTO = {
  id?: string;
  locationCode?: string;
  locationTypeId?: string;
  locationTypeName?: string;
  locationCategoryId?: string;
  locationCategoryName?: string;
  configurationVersion?: number;
  latitude?: number;
  longitude?: number;
  sections?: Section[];
  mediaFiles?: MediaFile[];
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
};

// Extended FieldsMapper to track instance information
export class FieldsMapperWithInstance extends FieldsMapper {
  instanceNumber?: number;
  instanceId?: number | string;
  originalFieldId?: string;
  id?: string;
  locationCode?: string;
  locationTypeId?: string;
  locationTypeName?: string;
  locationCategoryId?: string;
  locationCategoryName?: string;
  configurationVersion?: number;
  latitude?: number;
  longitude?: number;
  sections?: Section[];
  mediaFiles?: any[];
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;

  maxValue?: number;
  minValue?: number;
}

export type Instance = {
  id?: string;
  instanceNumber?: number;
  instanceName?: string;
  isNotApplicable?: boolean;
  fields?: any[];
};

// Type for tracking empty fields with section info
export interface EmptyFieldInfo {
  label: string;
  sectionName?: string;
  instanceNumber?: number;
}

export enum CoreFieldDefaultIds {
  Latitude = '019ac527-69f9-7691-b8f2-e2d34c91dbca',
  Longitude = '019ac527-69f9-769e-ab9a-7b6ec5b64340',
  Address = '019ac527-69f9-76ab-8939-a026daa14f92',
  Region = '019ac527-69f9-76c3-b26b-44c396bd4d3e',
  City = '019ac527-69f9-76d0-9c14-672452131a18',
  State = '019ac527-69f9-76dc-942a-8e49f89fc71a',
}

export class LocationMediaListDTO {
  folders?: Folder[];

  constructor() {}
}

export interface Folder {
  id?: string | number;
  folderName?: string;
  displayName?: string;
  folderType?: string;
  isSystemFolder?: boolean;
  allowUpload?: boolean;
  allowDelete?: boolean;
  fileCount?: number;
  totalSizeBytes?: number;
  formattedSize?: string;
  lastUpdatedBy?: string;
  lastUpdatedAt?: Date;
  createdAt?: Date;
}

export class LocationMediaResponseDTO {
  items?: MediaItem[];
  data?: MediaItem[];
  totalCount?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;

  constructor() {}
}

export interface MediaItem {
  id?: string;
  fileName?: string;
  fileType?: string;
  fileSizeBytes?: number;
  formattedSize?: string;
  objectName?: string;
  uploadedAt?: Date;
  uploadedBy?: string;
  folderName?: string;
  folderId?: string;
  fieldName?: string;
  isPreviewable?: boolean;
  thumbnailUrl?: string;
  downloadUrl?: string;

  isFolder?: boolean;

  description?: null | string;

  mediaSourceType?: null | string;
  sourceType?: null | string;
  fileTypeDisplay?: null | string;
  canDelete?: boolean;
  locationId?: string;
  createdAt?: string;
  updatedAt?: null;
  createdBy?: string;
  updatedBy?: null;
  sortOrder?: number;
}

export class LocationUploadMediaRequestDTO {
  files?: UploadingFile[];
}

export interface UploadingFile {
  objectName?: string;
  objectPath?: string;
  fileName?: string;
  contentType?: string;
  fileSizeBytes?: number;
  folderId?: string | null;
  description?: string;
}

export class LocationUploadMediaResponseDTO {
  totalFiles?: number;
  successCount?: number;
  failureCount?: number;
  savedFiles?: FileResponse[];
  failedFiles?: FileResponse[];
  deletedCount?: number;
  deletedFileIds?: string[];
  errors?: string[];
}

export class FileResponse {
  mediaFileId?: string | null;
  fileName?: string;
  objectName?: string;
  uploadedAt?: string;
  error?: string;
}

export interface LocationDeleteMediaRequestDTO {
  mediaFileIds?: any[];
}

export interface LocationDeleteDirectoryResponseDTO {
  totalFolders?: number;
  deletedFoldersCount?: number;
  totalDeletedFilesCount?: number;
  deletedFolders?: DeletedFolder[];
  errors?: string[];
}

export interface DeletedFolder {
  folderId?: string;
  folderName?: string;
  deletedFilesCount?: number;
  deletedSubfoldersCount?: number;
}

export interface LocationMediaDownloadResponseDTO {
  fileStream?: string;
  contentType?: string;
  fileDownloadName?: string;
  lastModified?: string;
  entityTag?: EntityTag;
  enableRangeProcessing?: boolean;
}

/**
 * Request payload for downloading media files/folders as ZIP
 */
export interface DownloadMediaFilesRequest {
  fileIds?: string[];
  folderIds?: string[];
}

export interface EntityTag {
  tag?: Tag;
  isWeak?: boolean;
}

export interface Tag {
  buffer?: string;
  offset?: number;
  length?: number;
  value?: string;
  hasValue?: boolean;
}

export interface PathHierarchyDTO {
  path?: Path[];
}

export interface Path {
  folderId?: string;
  folderName?: string;
  level?: number;
  allowUpload?: boolean;
  allowDelete?: boolean;
}

// Publish Draft API Types
export interface PublishDraftRequest {
  sections: PublishDraftSection[];
  standaloneFields: PublishDraftField[];
}

export interface PublishDraftSection {
  id?: string | null;
  sectionName: string;
  displayName: string;
  isActive: boolean;
  isRepeatable: boolean;
  repeatLimit?: number | null;
  sortOrder: number;
  showOnSummaryPage: boolean;
  defaultSectionId?: string;
  isDeleted?: boolean;
  fields: PublishDraftField[];
}

export interface PublishDraftField {
  id?: string | null;
  fieldName: string;
  displayName: string;
  fieldAlias?: string;
  dataTypeId: string;
  dropdownGroupId?: string;
  sectionId?: string | null;
  isRequired: boolean;
  isActive: boolean;
  sortOrder: number;
  showOnSummaryPage: boolean;
  maxDropdownSelections?: number;
  defaultFieldId?: string;
  isDeleted?: boolean;
  dropdownGroup?: PublishDraftDropdownGroup;
}

export interface PublishDraftDropdownGroup {
  id?: string;
  groupName: string;
  isGlobal: boolean;
  allowMultiSelect: boolean;
  values: PublishDraftDropdownValue[];
}

export interface PublishDraftDropdownValue {
  id?: string;
  value: string;
  displayText: string;
  sortOrder: number;
  isActive: boolean;
}

export interface PublishDraftResponse {
  categoryId?: string;
  newVersion?: number;
  sectionsCreated?: number;
  sectionsUpdated?: number;
  sectionsDeleted?: number;
  fieldsCreated?: number;
  fieldsUpdated?: number;
  fieldsDeleted?: number;
  fieldsMoved?: number;
  publishedAt?: string;
  message?: string;
  error?: string;
  status?: number;
}


export class LocationLiteResponse {
  locationId?: string;
  name?:       string;
  address?:    string;
}