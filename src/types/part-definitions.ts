// Part Definitions API Types

// Part Definition Response
export interface PartDefinition {
  id: string; // Guid
  assetTypeId: string; // Guid
  partName: string;
  partNumber?: string | null;
  description?: string | null;
  manufacturerId?: number | null;
  manufacturerName?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string; // ISO 8601 date-time
  updatedAt?: string | null; // ISO 8601 date-time
}

// Create Part Definition Request
export interface CreatePartDefinitionRequest {
  partName: string; // Required
  partNumber?: string | null;
  description?: string | null;
  manufacturerId?: number | null;
}

// Create Part Definition Response
export interface CreatePartDefinitionResponse {
  id: string; // Guid
  assetTypeId: string; // Guid
  partName: string;
  partNumber?: string | null;
  description?: string | null;
  manufacturerId?: number | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string; // ISO 8601 date-time
}

// Update Part Definition Request
export interface UpdatePartDefinitionRequest {
  partName: string; // Required
  partNumber?: string | null;
  description?: string | null;
  manufacturerId?: number | null;
}



