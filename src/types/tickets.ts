import type { Dayjs } from 'dayjs';
import { FilterModel, SortModel } from './mui-grid-types';
import { DropdownSelection, MediaFile, FilterOperator, FilterOption, UserInfo } from './common';
import { BaseDataType, BaseDropdownGroup, BaseDropdownValue } from './ticket-shared';

// ============================================================================
// Shared/Base Types
// ============================================================================

/**
 * Shared id + name pair used by many option objects.
 */
export interface NamedEntity<TId = string> {
  id: TId;
  name: string;
}

/**
 * Shared pagination request shape.
 */
export interface PaginatedRequest {
  page?: number;
  pageSize?: number;
}

/**
 * Shared pagination response shape.
 */
export interface PaginatedResponse<TItem> {
  data: TItem[];
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Shared geo-location data commonly used in ticket payloads.
 */
export interface GeoLocationData {
  locationId: string;
  locationCode: string;
  address: string;
  latitude: number;
  longitude: number;
}

// ============================================================================
// Core Ticket Types - Shared across ticket creation and editing
// ============================================================================

/**
 * Default field IDs for system-defined ticket fields
 */
export enum DefaultFieldIds {
  Summary = '019330c0-0002-7000-8000-000000000002',
  AssignedTo = '019330c0-0002-7000-8000-000000000003',
  Priority = '019330c0-0002-7000-8000-000000000004',
  PlannedDate = '019330c0-0002-7000-8000-000000000005',
  Locations = '019330c0-0002-7000-8000-000000000006',
  Attachment = '019330c0-0002-7000-8000-000000000007',
}

/**
 * Ticket type information
 */
export interface TicketType extends NamedEntity<string> {}

/**
 * Assignee option for ticket forms
 */
export interface AssigneeOption extends NamedEntity<string> {
  email?: string;
}

/**
 * Location option for ticket forms
 */
export interface LocationOption extends NamedEntity<string> {
  displayName?: string;
  locationId?: string;
  code?: string;
}

/**
 * Priority option with color coding
 */
export interface PriorityOption extends NamedEntity<string | number> {
  priorityId?: string | number;
  displayName?: string;
  colorCode?: string;
  description?: string;
  sortOrder?: number;
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success'; // For Fallback
}

/**
 * Workflow/form configuration option
 */
export interface WorkflowOption extends NamedEntity<string> {
  formName?: string;
  displayName?: string;
  isPublished?: boolean;
}

/**
 * Dropdown value option
 */
export interface DropdownValue extends BaseDropdownValue {
  isActive?: boolean;
}

/**
 * Dropdown group configuration
 */
export interface DropdownGroup extends BaseDropdownGroup<DropdownValue> {
  isGlobal: boolean;
  allowMultiSelect: boolean;
}

/**
 * Data type information
 */
export interface DataType extends BaseDataType {
  displayName: string;
  validationRegex?: string;
  minLength?: number;
  maxLength?: number;
  minValue?: number;
  maxValue?: number;
}

/**
 * Initial dropdown option from API
 */
export interface InitialDropdownOption {
  value: string;
  label: string;
}

/**
 * Configured field for ticket types
 */
export interface ConfiguredField {
  id: string;
  fieldName: string;
  displayName: string;
  fieldAlias?: string;
  dataTypeId?: number;
  dataTypeName: string;
  dropdownGroup?: DropdownGroup;
  dropdownGroupId?: string;
  isRequired: boolean;
  isActive: boolean;
  isCore?: boolean;
  isSystemDefined?: boolean;
  sortOrder: number;
  showInSummary?: boolean;
  maxDropdownSelections?: number;
  defaultFieldId?: string;
  initialOptions?: InitialDropdownOption[];
  InitialOptions?: InitialDropdownOption[]; // Case variation from API
  hasMoreOptions?: boolean;
  HasMoreOptions?: boolean; // Case variation from API

  isReadOnly?: boolean;
}

/**
 * Ticket type configuration with workflows and fields
 */
export interface TicketTypeConfiguration {
  ticketTypeId: string;
  typeName: string;
  description?: string;
  configuredFields: ConfiguredField[];
  availableWorkflows?: WorkflowOption[];
  AvailableWorkflows?: WorkflowOption[]; // Alternative naming from API
}

/**
 * Validation result
 */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  fieldErrors: Record<string, string>;
}

/**
 * Field validation rule
 */
export interface FieldValidationRule {
  fieldId: string;
  required: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  customValidator?: (value: any) => boolean;
}

/**
 * Form configuration for different ticket types
 */
export interface TicketFormConfiguration {
  ticketType: string;
  workflow: string;
  requiredFields: string[];
  validationRules: FieldValidationRule[];
}

/**
 * Form state interface for ticket creation/editing UI
 * This represents the complete form state for the ticket creation/editing forms
 */
export interface TicketCreationFormState {
  // Basic fields
  selectedTicketType: string[];
  selectedTicketTypeId: string;
  selectedTicketForm: string[];
  priority: string;
  isDescriptionValue: string;
  isMaxLength: number;

  // Date fields
  isStartDate: Dayjs | Date | null;
  isEndDate: Dayjs | Date | null;

  // Selection fields
  assigneeCount: AssigneeOption[];
  assigneeInputValue: string;
  locationInputValue: string;
  selectedLocationRows: string[];
  selectedLocations: boolean;

  // Dynamic field values
  dynamicFieldValues: Record<string, any>;

  // File handling
  files: any[]; // File[] from file-dropzone component
  uploadedFiles?: any[]; // UploadFileResponse[] from storage API (matches page.tsx pattern)
  isUploadDocumentComplete: boolean;
  progress: number;
  showProgress: boolean;

  // Loading states
  buttonLoading: boolean;
  ticketTypesLoading: boolean;
  workflowLoading: boolean;
  configurationLoading: boolean;
  assigneesLoading: boolean;
  locationsLoading: boolean;
  prioritiesLoading: boolean;

  // Options
  ticketTypes: TicketType[];
  ticketTypesApi: string[];
  workflowOptions: string[];
  assigneesOptions: AssigneeOption[];
  locationsOptions: string[];
  locationOptions?: LocationOption[];
  priorities: string[];
  priorityOptions?: PriorityOption[];

  // Configuration
  ticketTypeConfiguration: TicketTypeConfiguration | null;

  // Linkages
  allowTicketLinking?: boolean;
}

// ============================================================================
// API Request/Response Types
// ============================================================================

/**
 * Request payload for fetching tickets grid data
 */
export interface GetTicketsGridRequest extends PaginatedRequest {
  sortModel?: SortModel[];
  filterModel?: FilterModel;
  globalFilterModel?: FilterModel;
  globalSearch?: string;
}

/**
 * Response type for tickets grid
 */
export interface GetTicketsGridResponse {
  data?: TicketDatum[];
  totalCount?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
}

/**
 * Ticket interface - Define your ticket structure here
 */
export interface TicketDatum {
  id?: string;
  ticketId?: string;
  ticketTypeName?: string;
  ticketTypeId?: string;
  currentStatusName?: string;
  currentStatusId?: string;
  statusCategoryName?: string;
  summary?: string;
  plannedDate?: Date;
  isRecurring?: boolean;
  createdByUserName?: string;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: string;
  updatedBy?: string;
  createdByUserId?: string;
  assignees?: string;
  locations?: string;
}

/**
 * Editable cell tracking map for ticket/location grid rows.
 */
export interface TicketEditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

/**
 * Grid param subset used for edited-cell class evaluation.
 */
export interface TicketGridCellParamRef {
  id: string | number;
  field: string;
}

/**
 * Option shape for ticket assignee autocomplete controls.
 */
export type TicketPageOption = {
  id: number;
  name: string;
};

/**
 * Ticket page row extension for UI-only display properties.
 */
export type TicketGridRow = TicketDatum & {
  id: number | string;
  description?: string;
  statusBgOpacity?: number;
  status?: string;
};

/**
 * Grid row shape used in ticket approvals listing screens.
 */
export interface ApprovalTicketRow {
  id: number;
  ticketId: string;
  type: string;
  ticketForm: string;
  requestedBy: string[];
  requestedOn: string;
  approvalCategory: string;
  approver: string[];
  status?: string;
  description?: string;
}

/**
 * Applied filter payload shape for ticket approvals filters.
 */
export interface ApprovalFilterValues {
  ticketType: string[];
  requestedBy: string[];
  workflow: string[];
  approvalCategory: string[];
  approver: string[];
  requestedOn: string[];
}

/**
 * Workflow map for ticket form local-storage persistence.
 */
export type TicketFormMap = Record<string, string>;

/**
 * Column configuration with filter and sort capabilities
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
 * Response type for grid filter options
 */
export interface GetGridFilterOptionsResponse {
  columns: GridColumnConfig[];
  timestamp: string;
}

/**
 * Request payload for bulk deleting tickets
 */
export interface BulkDeleteTicketsRequest {
  ticketIds: string[];
}

/**
 * Response type for bulk delete operation
 */
export interface BulkDeleteTicketsResponse {
  success: boolean;
  deletedCount?: number;
  message?: string;
}

/**
 * Ticket status information
 */
export interface TicketStatus {
  id: string;
  name: string;
  categoryId: number;
  categoryName: string;
}

/**
 * Assignee information with assignment order
 */
export interface TicketAssignee extends UserInfo {
  assignmentOrder: number;
}

/**
 * Location information for tickets
 */
export interface TicketLocation {
  locationId: string | null;
  locationCode: any;
  name: string;
  fullPath: string;
  assignmentOrder: number;
}

/**
 * Field response for dynamic ticket fields (API Response)
 */
export interface FieldResponse {
  fieldTemplateId: string;
  fieldName: string;
  displayName: string;
  dataTypeId: number;
  value: string;
  dropdownSelections: DropdownSelection[];
}

/**
 * Dropdown selection for ticket creation/update requests
 */
export interface CreateTicketDropdownSelection {
  value: string | number;
}

/**
 * Media file payload for ticket creation/update
 */
export interface MediaFilePayload {
  id: string;
  fileName: string;
  fileUrl: string;
  objectName?: string;
  mediaType: string;
  fileSize: number;
}

/**
 * Field response for ticket creation/update requests (API Request)
 */
export interface CreateTicketFieldResponse {
  fieldTemplateId?: string;
  fieldId?: string;
  fieldName?: string;
  defaultFieldId?: DefaultFieldIds;
  value?: string | number | boolean | null;
  dropdownSelections?: CreateTicketDropdownSelection[];
  mediaFiles?: MediaFilePayload[];
}

/**
 * Request payload for creating a ticket
 */
export interface CreateTicketDto {
  ticketTypeId?: string;
  formConfigurationId?: string;
  allowTicketLinking: boolean;
  fieldResponses: CreateTicketFieldResponse[];
}

/**
 * Response for ticket creation
 */
export interface CreateTicketResponse {
  ticketId: string;
  ticketNumber?: string;
  message?: string;
}

/**
 * Complete ticket details response
 */
export interface TicketDetailsResponse {
  id: string;
  ticketId: string;
  ticketTypeId: string;
  ticketTypeName: string;
  formConfigurationId: string;
  formConfigurationName: string;
  summary: string;
  plannedDate: string;
  allowTicketLinking: boolean;
  currentStatus: TicketStatus;
  createdBy: UserInfo;
  createdAt: string;
  updatedAt: string;
  fieldResponses: FieldResponse[];
  assignees: TicketAssignee[];
  locations: TicketLocation[];
  mediaFiles: MediaFile[];
}

/**
 * API ticket response with variations (handles different API response shapes)
 * Extends TicketDetailsResponse to handle case variations and alternative field names
 */
export type ApiTicketResponse = Partial<TicketDetailsResponse> & {
  // Field response variations
  fieldResponses?: FieldResponse[];
  fields?: FieldResponse[];
  fieldResponse?: FieldResponse[];
  ticketFieldResponses?: FieldResponse[];
  FieldResponses?: FieldResponse[];

  // Configuration field variations
  configuredFields?: ConfiguredField[];
  ticketTypeConfiguration?: { configuredFields?: ConfiguredField[] };
  ConfiguredFields?: ConfiguredField[];

  // Priority variations
  priority?: string | { name?: string; priorityName?: string };
  priorityName?: string;
  priorityId?: string | number;
  currentStatus?: { priority?: string | { name?: string } };

  // Ticket type variations
  ticketType?: { id?: string; name?: string };
  typeName?: string;
  typeId?: string;

  // Workflow variations
  workflow?: { id?: string; name?: string };
  workflowName?: string;
  formConfiguration?: { name?: string };
  formConfigurationName?: string;

  // Assignee variations
  assignees?: Array<{ id?: string; userId?: string; assigneeId?: string }>;

  // Location variations
  locations?: Array<{ id?: string; locationId?: string; Id?: string; LocationId?: string }>;

  // Root-level fields
  summary?: string;
  plannedDate?: string | Date;
};

/**
 * Request payload for changing ticket status
 */
export interface ChangeTicketStatusRequest {
  newStatusId: string;
  comment?: string;
}

/**
 * Response for changing ticket status
 */
export interface ChangeTicketStatusResponse {
  ticketId: string;
  ticketDisplayId: string;
  previousStatusId: string;
  previousStatusName: string;
  newStatusId: string;
  newStatusName: string;
  changedAt: string;
  changedBy: string;
}

/**
 * Status change record for ticket timeline
 */
export interface StatusChange {
  id: string;
  fromStatusId: string | null;
  fromStatusName: string | null;
  toStatusId: string;
  toStatusName: string;
  transitionedAt: string;
  changedByUserId: string;
  changedByUserName: string;
  comments: string | null;
}

/**
 * Response for ticket timeline
 */
export interface TicketTimelineResponse {
  ticketId: string;
  statusChanges: StatusChange[];
}

/**
 * Linked ticket information
 */
export interface LinkedTicket {
  linkId: string;
  linkedTicketId: string;
  linkedTicketDisplayId: string;
  linkType: string;
  summary: string | null;
  ticketTypeId: string;
  locations: TicketLocation[] | any[];
  ticketTypeName: string;
  formConfigurationId: string | null;
  formName: string | null;
  currentStatusId: string;
  currentStatusName: string;
  statusColor: string | null;
  createdAt: string;
}

/**
 * Response for linked tickets
 */
export interface LinkedTicketsResponse {
  ticketId: string;
  linkedTickets: LinkedTicket[];
}

/**
 * Request payload for creating ticket link
 */
export interface CreateTicketLinkRequest {
  linkedTicketId: string;
  linkType?: string;
}

/**
 * Response for creating ticket link
 */
export interface CreateTicketLinkResponse {
  linkId: string;
  message: string;
}

/**
 * Request payload for bulk creating ticket links
 */
export interface BulkCreateTicketLinksRequest {
  linkedTicketIds: string[];
  linkType?: string;
}

/**
 * Created link information in bulk create response
 */
export interface CreatedLink {
  linkId: string;
  linkedTicketId: string;
  linkedTicketDisplayId: string;
  linkType: string;
  createdAt: string;
}

/**
 * Error information for failed link creation
 */
export interface BulkCreateTicketLinksError {
  linkedTicketId: string;
  error: string;
}

/**
 * Response for bulk creating ticket links
 */
export interface BulkCreateTicketLinksResponse {
  totalAttempted: number;
  successfulLinks: number;
  failedLinks: number;
  createdLinks: CreatedLink[];
  errors: BulkCreateTicketLinksError[];
}

/**
 * Request payload for bulk deleting ticket links
 */
export interface BulkDeleteTicketLinksRequest {
  linkIds: string[];
}

/**
 * Deleted link information in bulk delete response
 */
export interface DeletedLink {
  linkId: string;
  deletedAt: string;
}

/**
 * Error information for failed link deletion
 */
export interface BulkDeleteTicketLinksError {
  linkId: string;
  error: string;
}

/**
 * Response for bulk deleting ticket links
 */
export interface BulkDeleteTicketLinksResponse {
  totalAttempted: number;
  successfulDeletions: number;
  failedDeletions: number;
  deletedLinks: DeletedLink[];
  errors: BulkDeleteTicketLinksError[];
}

/**
 * Response for deleting ticket link
 */
export interface DeleteTicketLinkResponse {
  success: boolean;
}

/**
 * Response for deleting media files
 */
export interface DeleteMediaFilesResponse {
  deletedCount: number;
  deletedFileIds: string[];
  errors: string[];
}

/**
 * Ticket summary property with location data
 */
export interface TicketSummaryLocationData {
  locationId: GeoLocationData['locationId'];
  locationName: string;
  locationCode: GeoLocationData['locationCode'];
  address: GeoLocationData['address'];
  latitude: GeoLocationData['latitude'];
  longitude: GeoLocationData['longitude'];
}

/**
 * Ticket summary property dropdown value
 */
export interface TicketSummaryDropdownValue {
  valueId: string;
  value: string;
  displayText: string;
}

/**
 * Ticket summary property
 */
export interface TicketSummaryProperty {
  defaultFieldId?: string;
  fieldTemplateId?: string;
  fieldName?: string;
  displayName?: string;
  dataType?: string;
  value?: string | null;
  formattedValue?: string | null;
  isSystemField?: boolean;
  sortOrder?: number;
  dropdownValues?: TicketSummaryDropdownValue[] | null;
  locationData?: TicketSummaryLocationData | null;
}

/**
 * Current status for ticket summary
 */
export interface TicketSummaryCurrentStatus {
  statusId: string;
  statusName: string;
  category: string;
  color: string;
  sortOrder: number;
}

/**
 * Available transition for ticket summary
 */
export interface TicketSummaryTransition {
  transitionId: string;
  toStatusId: string;
  toStatusName: string;
  toStatusCategory: string;
  toStatusColor: string;
}

/**
 * Response for ticket summary
 */
export interface TicketSummaryResponse {
  ticketId?: string;
  ticketDisplayId?: string;
  formName?: string;
  formConfigurationId?: string | null;
  ticketTypeId?: string;
  ticketTypeName?: string;
  currentStatus?: TicketSummaryCurrentStatus;
  availableTransitions?: TicketSummaryTransition[];
  properties?: TicketSummaryProperty[];
  totalDuration?: string;
  linkedTicketsCount?: number;
  createdAt?: string;
  createdBy?: string;
  createdByFullName?: string;
  updatedAt?: string;
  updatedBy?: string;
  updatedByFullName?: string;
  allowTicketLinking?: boolean;
  assignedLocations?: AssignedLocation[];
  assignedUsers?: AssignedUser[];
}

export class AssignedLocation {
  locationId?: GeoLocationData['locationId'];
  locationName?: string;
  locationCode?: GeoLocationData['locationCode'];
  address?: GeoLocationData['address'];
  latitude?: GeoLocationData['latitude'];
  longitude?: GeoLocationData['longitude'];
}

export class AssignedUser {
  userId?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  profilePicture?: null | string;
  jobTitle?: null | string;
}

/**
 * Request parameters for getting ticket history
 */
export interface GetTicketHistoryRequest {
  ticketId: string;
  page?: number;
  pageSize?: number;
  timezoneOffsetMinutes?: number;
  sortDescending?: boolean;
  searchTerm?: string;
  categoryFilter?: string;
  sortBy?: string;
}

/**
 * Ticket history item
 */
export interface TicketHistoryItem {
  category: string;
  action: string;
  performedBy: string;
  dateTime: string;
}

/**
 * Response for getting ticket history
 */
export interface GetTicketHistoryResponse {
  items: TicketHistoryItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hintText: string | null;
  noResultsMessage: string | null;
}

/**
 * Request parameters for exporting ticket history
 */
export interface ExportTicketHistoryRequest {
  ticketId: string;
  searchTerm?: string;
  categoryFilter?: string;
  timezoneOffsetMinutes?: number;
}

/**
 * Ticket media file information from the media grid API
 */
export interface TicketMediaFile {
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
  ticketId: string;
  uploadedBy: string;
  uploadedByName: string;
  createdAt: string;
}

/**
 * Request payload for fetching ticket media grid data
 */
export interface GetTicketMediaGridRequest extends PaginatedRequest {
  filterModel?: FilterModel;
  sortModel?: SortModel[];
  globalSearch?: string;
}

/**
 * Response type for ticket media grid
 */
export interface GetTicketMediaGridResponse extends PaginatedResponse<TicketMediaFile> {
  totalRecords: number;
}

/**
 * Filter option value for SingleSelect fields
 */
export interface TicketMediaFilterOption {
  value: string;
  label: string;
}

/**
 * Field configuration for ticket media grid filter options
 */
export interface TicketMediaFieldConfig {
  field: string;
  displayName: string;
  dataType: string;
  sortable: boolean;
  filterable: boolean;
  isSearchable?: boolean;
  operators: string[];
  options?: TicketMediaFilterOption[];
}

/**
 * Response type for ticket media grid filter options
 */
export interface GetTicketMediaFilterOptionsResponse {
  fields: TicketMediaFieldConfig[];
}

/**
 * Filter value item with count
 */
export interface TicketMediaFilterValue {
  value: string;
  label: string;
  count: number;
}

/**
 * Request parameters for getting ticket media filter values
 */
export interface GetTicketMediaFilterValuesRequest {
  search?: string;
  limit?: number;
}

/**
 * Response type for ticket media grid filter values
 */
export interface GetTicketMediaFilterValuesResponse {
  field: string;
  values: TicketMediaFilterValue[];
  totalCount: number;
}

export interface MediaDownloadResponseDTO {
  fileStream?: string;
  contentType?: string;
  fileDownloadName?: string;
  lastModified?: string;
  entityTag?: EntityTag;
  enableRangeProcessing?: boolean;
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
