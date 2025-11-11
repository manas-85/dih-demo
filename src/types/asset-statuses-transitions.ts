// Asset Statuses API Types

// Status Category Types
export interface AssetStatusCategory {
  id: number;
  categoryName: string;
  description?: string;
  isSystemDefined: boolean;
  sortOrder: number;
}

// Asset Status Types
export interface AssetStatus {
  id: string; // uuid
  statusName: string;
  statusCategoryId: number;
  categoryName: string;
  color?: string | null; // hex color code
  isDefault: boolean;
  isDeletable: boolean;
  sortOrder: number;
  configurationVersion: number;
}

export interface AssetStatusCategoryWithStatuses {
  categoryId: number;
  categoryName: string;
  description?: string;
  sortOrder: number;
  statuses: AssetStatus[];
}

export interface AssetStatusesResponse {
  categories: AssetStatusCategoryWithStatuses[];
}

// Create Status Request/Response
export interface CreateAssetStatusRequest {
  statusCategoryId: number; // min: 1, max: 3
  statusName: string; // min: 1, max: 50
  color?: string | null; // pattern: ^#[0-9A-Fa-f]{6}$
  sortOrder?: number; // min: 0, max: 2147483647
}

export interface CreateAssetStatusResponse {
  statusId: string; // uuid
  statusName: string;
  statusCategoryId: number;
  color?: string | null;
  sortOrder: number;
}

// Update Status Request
export interface UpdateAssetStatusRequest {
  statusId: string; // uuid, must match URL parameter
  statusName: string; // min: 1, max: 50
  color?: string | null; // pattern: ^#[0-9A-Fa-f]{6}$
  statusCategoryId: number; // min: 1, max: 3
  sortOrder?: number; // min: 0, max: 2147483647
}

// Reorder Statuses Request
export interface ReorderAssetStatusesRequest {
  statusCategoryId: number; // min: 1, max: 3
  statuses: Array<{
    statusId: string; // uuid
  }>;
}

// Bulk Update Types
export interface AssetStatusChange {
  statusId?: string; // uuid, required for update/delete
  statusCategoryId?: number; // min: 1, max: 3
  statusName?: string; // min: 1, max: 50
  color?: string | null; // pattern: ^#[0-9A-Fa-f]{6}$
  sortOrder?: number; // min: 0, max: 2147483647
  action: 'create' | 'update' | 'delete';
  isDeleted?: boolean; // for delete action
}

export interface BulkUpdateAssetStatusesRequest {
  changes: AssetStatusChange[];
}

export interface BulkUpdateAssetStatusesResponse {
  statusesCreated: number;
  statusesUpdated: number;
  statusesDeleted: number;
  errors: string[];
}

// Workflow Transitions Types
export interface AssetTransitionFromStatus {
  fromStatus: AssetStatus;
  toStatuses: AssetStatus[];
  transitionCount: number;
}

export interface AssetWorkflowTransitionsResponse {
  fromStatuses: AssetTransitionFromStatus[];
  totalTransitions: number;
}

// Create Transitions Request/Response
export interface CreateAssetWorkflowTransitionsRequest {
  fromStatusId: string; // uuid
  toStatusIds: string[]; // uuid array, min 1
}

export interface CreateAssetWorkflowTransitionsResponse {
  transitionIds: string[]; // uuid array
  transitionsCreated: number;
  fromStatusId: string; // uuid
  toStatusIds: string[]; // uuid array
}

// Update Transitions Request
export interface UpdateAssetWorkflowTransitionsRequest {
  fromStatusId: string; // uuid, must match URL parameter
  toStatusIds: string[]; // uuid array
}

// Bulk Update Transitions Types
export interface AssetTransitionChange {
  fromStatusId: string; // uuid
  toStatusId: string; // uuid
  action?: 'create' | 'delete'; // optional in request
  isDeleted?: boolean; // for delete action
}

export interface BulkUpdateAssetWorkflowTransitionsRequest {
  changes: AssetTransitionChange[];
}

export interface BulkUpdateAssetWorkflowTransitionsResponse {
  transitionsCreated: number;
  transitionsDeleted: number;
  errors: Array<{
    message: string;
  }>;
}

