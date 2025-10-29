import { FilterModel, SortModel } from './mui-grid-types';
import { DropdownSelection, MediaFile, FilterOperator, FilterOption, UserInfo } from './common';

/**
 * Request payload for fetching tickets grid data
 */
export interface GetTicketsGridRequest {
  sortModel?: SortModel[];
  filterModel?: FilterModel;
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
  name: string;
  fullPath: string;
  assignmentOrder: number;
}

/**
 * Field response for dynamic ticket fields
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
