// Asset Types API Types (aligned with ASSET_TYPES_API_SAMPLES.md)

export interface AssetType {
  id: string;
  typeName: string;
  description?: string;
  assetIdPrefix?: string;
  isActive?: boolean;
  configurationVersion?: number;
  createdAt: string;
  createdBy?: string;
  updatedAt?: string | null;
  updatedBy?: string | null;
}

export interface CreateAssetTypeRequest {
  typeName: string;
  description?: string;
  assetIdPrefix?: string; // optional, max 5 chars
  cloneFromAssetTypeId?: string; // optional
}

export interface CreateAssetTypeResponse extends AssetType {}

export interface UpdateAssetTypeRequest {
  id: string; // must match URL parameter
  typeName: string;
  description?: string;
}

