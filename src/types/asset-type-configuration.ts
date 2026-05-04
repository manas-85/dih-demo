// Asset Type Configuration API Types

// Dropdown Group Value
export interface DropdownGroupValue {
  id: string | null;
  value: string;
  displayText: string;
  sortOrder: number;
  isActive?: boolean;
  isDeleted?: boolean;
}

// Dropdown Group
export interface DropdownGroup {
  id: string | null;
  groupName: string;
  isGlobal?: boolean;
  allowMultiSelect: boolean;
  values: DropdownGroupValue[];
  isDeleted: boolean;
}

// Field (for GET response)
export interface AssetTypeConfigurationField {
  id: string;
  fieldName: string;
  displayName: string;
  fieldAlias: string | null;
  dataTypeId: number;
  dropdownGroup: DropdownGroup | null;
  isRequired: boolean;
  isActive: boolean;
  isCore: boolean;
  isSystemDefined: boolean;
  sortOrder: number;
  showInSummary: boolean;
  maxDropdownSelections: number | null;
  defaultFieldId: number | null;
  sectionId: string | null; // null for unassigned fields
  isDeleted: boolean;
}

// Section (for GET response)
export interface AssetTypeConfigurationSection {
  id: string;
  sectionName: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  isDefault: boolean;
  isSystemDefined: boolean;
  fields: AssetTypeConfigurationField[]; // initialFields
  isDeleted: boolean;
}

// GET Asset Type Configuration Response
export interface AssetTypeConfigurationResponse {
  assetTypeId: string;
  typeName: string;
  description: string | null;
  sections: AssetTypeConfigurationSection[];
  UnassignedCustomFields: AssetTypeConfigurationField[];
  totalFieldsInSummary: number;
}

// Field (for UPDATE request)
export interface UpdateAssetTypeConfigurationField {
  id: string | null;
  defaultFieldId: number | null;
  fieldName?: string;
  displayName?: string;
  fieldAlias?: string | null;
  dataTypeId?: number;
  dropdownGroupId?: string | null;
  dropdownGroup?: DropdownGroup | null;
  maxDropdownSelections?: number | null;
  isRequired?: boolean;
  isActive?: boolean;
  showInSummary?: boolean;
  sortOrder?: number;
  isDeleted?: boolean;
}

// Section (for UPDATE request)
export interface UpdateAssetTypeConfigurationSection {
  id: string | null;
  isDefault: boolean;
  sectionName?: string;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
  isDeleted?: boolean;
  fields: UpdateAssetTypeConfigurationField[];
}

// UPDATE Asset Type Configuration Request
export interface UpdateAssetTypeConfigurationRequest {
  sections: UpdateAssetTypeConfigurationSection[];
  UnassignedCustomFields: UpdateAssetTypeConfigurationField[];
}

// UPDATE Asset Type Configuration Response
export interface UpdateAssetTypeConfigurationResponse {
  assetTypeId: string;
  defaultFieldsUpdated: number;
  sectionsAdded: number;
  sectionsUpdated: number;
  sectionsDeleted: number;
  customFieldsAdded: number;
  customFieldsUpdated: number;
  customFieldsDeleted: number;
  totalFieldsInSummary: number;
  validationWarnings: string[];
}

