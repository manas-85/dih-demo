import { FilterModel, SortModel } from './mui-grid-types';

/**
 * Request payload for fetching tickets grid data
 */
export interface GetTicketsGridRequest {
  sortModel?: SortModel[];
  filterModel?: FilterModel;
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
