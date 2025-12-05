// BOM Unit of Measure
export enum AssetBOMUnitOfMeasure {
  Unit = 1,
  Each = 2,
  Pcs = 3,
  Meter = 4,
}

export enum AssetBOMStatus
{
  Draft = 1,
  RequestForReview = 2,
  UnderReview = 3,
  Approved = 4,
  Rejected = 5,
  Active = 6,
  Obsolete = 7
}

// Status name mapping from enum
export const getStatusName = (statusId: number): string => {
  const statusMap: Record<number, string> = {
    [AssetBOMStatus.Draft]: 'Draft',
    [AssetBOMStatus.RequestForReview]: 'Request For Review',
    [AssetBOMStatus.UnderReview]: 'Under Review',
    [AssetBOMStatus.Approved]: 'Approved',
    [AssetBOMStatus.Rejected]: 'Rejected',
    [AssetBOMStatus.Active]: 'Active',
    [AssetBOMStatus.Obsolete]: 'Obsolete',
  };
  return statusMap[statusId] || 'Draft';
};

// Get allowed status transitions based on current status
export const getAllowedStatusTransitions = (currentStatusId: number): number[] => {
  const allowedTransitions: Record<number, number[]> = {
    [AssetBOMStatus.Draft]: [AssetBOMStatus.RequestForReview], // Draft → Request for Review
    [AssetBOMStatus.RequestForReview]: [], // System automatically moves to Under Review
    [AssetBOMStatus.UnderReview]: [AssetBOMStatus.Approved, AssetBOMStatus.Rejected], // Under Review → Approved or Rejected
    [AssetBOMStatus.Approved]: [AssetBOMStatus.Active], // Approved → Active
    [AssetBOMStatus.Rejected]: [AssetBOMStatus.RequestForReview], // Rejected → Request for Review (after rework)
    [AssetBOMStatus.Active]: [AssetBOMStatus.Obsolete], // Active → Obsolete
    [AssetBOMStatus.Obsolete]: [], // Obsolete cannot transition to any other status
  };
  return allowedTransitions[currentStatusId] || [];
};

// BOM & BOM Types API Types

// BOM Type
export interface BOMType {
  id: string; // Guid
  name: string;
  isActive: boolean;
  createdAt: string; // ISO 8601 date-time
}

// Create BOM Type Request
export interface CreateBOMTypeRequest {
  name: string; // Required, max length 50
}

// Create BOM Type Response
export type CreateBOMTypeResponse = BOMType;

// BOM (Bill of Materials) item returned from list endpoint
export interface BOM {
  id: string; // Guid
  name: string;
  type: string;
  statusId: number;
  status: string;
  statusColor: string;
  description?: string | null;
  createdBy: string;
  createdAt: string; // ISO 8601 date-time
  lastModifiedBy?: string | null;
  lastModifiedAt?: string | null;
  canEdit: boolean;
  canDelete: boolean;
}

// Create BOM Request
export interface CreateBOMRequest {
  name: string; // Required, max length 30
  assetBOMTypeId: string; // Guid
  description?: string | null; // Optional, max length 500
}

// Update BOM Request
export interface UpdateBOMRequest {
  id: string; // Guid
  name: string; // Required, max length 30
  assetBOMTypeId: string; // Guid
  description?: string | null; // Optional, max length 500
}

// Create BOM Response (from create endpoint)
export interface CreateBOMResponse {
  id: string; // Guid
  name: string;
  assetBOMTypeId: string; // Guid
  assetBOMTypeName: string;
  description?: string | null;
  statusId: number;
  status: string;
  statusColor: string;
  createdAt: string; // ISO 8601 date-time
  createdBy: string;
}

// BOM Material
export interface BOMMaterial {
  id: string; // Guid
  assetBOMId: string; // Guid
  partName: string;
  partNumber: string;
  specifications?: string | null;
  quantity: number;
  unitOfMeasureId: number;
  unitOfMeasure: string;
  unitPrice: number;
  cost: number;
  locationId?: string | null; // Guid
  locationName?: string | null;
  sortOrder: number;
}

// Create BOM Material Request
export interface CreateBOMMaterialRequest {
  partName: string; // Required, max length 70
  partNumber: string; // Required, max length 70
  specifications?: string | null; // Optional, max length 500
  quantity: number; // Required, min 0.01, max 99999.99
  unitOfMeasure: number; // Required, int32
  unitPrice: number; // Required, min 0, max 9900090.99
  locationId?: string | null; // Optional, Guid
}

// Create BOM Material Response
export type CreateBOMMaterialResponse = BOMMaterial;

// Update BOM Material Request
export interface UpdateBOMMaterialRequest {
  id: string; // Guid, required
  partName: string; // Required, max length 70
  partNumber: string; // Required, max length 70
  specifications?: string | null; // Optional, max length 500
  quantity: number; // Required, min 0.01, max 99999.99
  unitOfMeasure: number; // Required, int32
  unitPrice: number; // Required, min 0, max 9990000.99
  locationId?: string | null; // Optional, Guid
}

// BOM Status
export interface BOMStatus {
  id: number; // int32
  name: string;
  color: string;
}

// Change BOM Status Response
export interface ChangeBOMStatusResponse {
  bomId: string; // Guid
  previousStatusId: number; // int32
  previousStatus: string;
  newStatusId: number; // int32
  newStatus: string;
  newStatusColor: string;
  message: string;
  changedAt: string; // ISO 8601 date-time
}


