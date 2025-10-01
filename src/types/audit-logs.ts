// Audit History Types
export interface AuditHistoryItem {
  category: string;
  subcategory: string;
  subcategoryId: number;
  action: string;
  modifiedBy: string;
  dateOfChange: string;
  source: string;
  details: any;
}

export interface AuditHistoryResponse {
  items: AuditHistoryItem[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

export interface AuditHistoryParams {
  tabId?: number;
  pageNumber?: number;
  pageSize?: number;
  startDate?: string;
  endDate?: string;
  action?: string;
}
