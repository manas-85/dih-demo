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

// Manufacturer Types (for reference)
export interface Manufacturer {
  id: number;
  manufacturerName: string;
  description?: string | null;
  email?: string | null;
  phoneNo?: string | null;
  address?: string | null;
  identifierNo?: string | null;
  isActive: boolean;
  createdAt: string; // ISO 8601 date-time
  updatedAt?: string | null; // ISO 8601 date-time
}

// Create Manufacturer Request
export interface CreateManufacturerRequest {
  manufacturerName: string; // Required
  description?: string | null;
  email?: string | null;
  phoneNo?: string | null;
  address?: string | null;
  identifierNo?: string | null;
}

// Create Manufacturer Response
export interface CreateManufacturerResponse {
  id: number;
  manufacturerName: string;
  description?: string | null;
  email?: string | null;
  phoneNo?: string | null;
  address?: string | null;
  identifierNo?: string | null;
  isActive: boolean;
  createdAt: string; // ISO 8601 date-time
}

