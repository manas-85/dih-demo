// Form Configuration Types based on the API documentation

export interface FormConfiguration {
  id: string;
  ticketTypeId: string;
  formName: string;
  description: string;
  isPublished: boolean;
  version: number;
  sections: FormSection[];
  availableOptionGroups: OptionGroup[];
  draftId?: string;
  draftVersion?: number;
  createdAt: string;
  updatedAt: string;
}

export interface FormSection {
  id: string;
  sectionName: string;
  displayName: string;
  isRepeatable: boolean;
  maxRepetitions?: number;
  sortOrder: number;
  fields: FormField[];
  isDeleted?: boolean;
}

export interface FormField {
  id: string;
  fieldName: string;
  displayName: string;
  sortOrder: number;
  inputConfigs: InputConfig[];
  isDeleted?: boolean;
}

export interface InputConfig {
  id: string;
  inputTypeGroup: 'VALUE' | 'OPTION_CHOICE' | 'NOTES' | 'MEDIA';
  dataTypeId?: number;
  dataType?: DataType;
  dropdownGroupId?: string;
  dropdownGroup?: DropdownGroup;
  optionGroupId?: string;
  optionGroup?: OptionGroup;
  requirementLevel: 'REQUIRED' | 'OPTIONAL' | 'CONDITIONAL';
  maxLength?: number;
  maxFiles?: number;
  maxDropdownSelections?: number;
  decimalPrecision?: number;
  configurationJson?: string;
  sortOrder: number;
}

export interface DataType {
  id: number;
  typeName: string;
  validationRules: Record<string, any>;
}

export interface DropdownGroup {
  id: string;
  groupName: string;
  allowMultiSelect: boolean;
  values: DropdownValue[];
}

export interface DropdownValue {
  id: string;
  value: string;
  displayText: string;
  sortOrder: number;
  isActive: boolean;
}

export interface OptionGroup {
  id: string;
  groupName: string;
  description: string;
  isMultiSelect: boolean;
  values: OptionValue[];
}

export interface OptionValue {
  id: string;
  value: string;
  displayText: string;
  sortOrder: number;
  isActive: boolean;
}

// Request/Response Types
export interface CreateFormConfigurationRequest {
  formName: string;
  description: string;
}

export interface CreateFormConfigurationResponse {
  formId: string;
  formName: string;
  description: string;
  isPublished: boolean;
  version: number;
}

export interface UpdateFormConfigurationRequest {
  id: string;
  formName: string;
  description: string;
}

export interface CreateFormConfigurationDraftRequest {
  jsonData: {
    sections: FormSection[];
  };
}

export interface CreateFormConfigurationDraftResponse {
  draftId: string;
  formConfigurationId: string;
  version: number;
  createdAt: string;
}

export interface UpdateFormConfigurationDraftRequest {
  jsonData: {
    sections: FormSection[];
  };
}

export interface UpdateFormConfigurationDraftResponse {
  draftId: string;
  formConfigurationId: string;
  version: number;
  updatedAt: string;
}

export interface PublishFormConfigurationDraftResponse {
  formConfigurationId: string;
  formName: string;
  version: number;
  sectionsCreated: number;
  sectionsUpdated: number;
  fieldsCreated: number;
  fieldsUpdated: number;
  inputConfigsCreated: number;
  inputConfigsUpdated: number;
  publishedAt: string;
}

// Constants
export const DATA_TYPES = {
  TEXT: 1,
  DATE: 2,
  TIME: 3,
  DROPDOWN: 4,
  NUMBER: 5,
  DOCUMENT: 6,
  CHECKBOX: 7,
  EMAIL: 8,
  PHONE: 9,
} as const;

export const INPUT_TYPE_GROUPS = {
  VALUE: 'VALUE' as const,
  OPTION_CHOICE: 'OPTION_CHOICE' as const,
  NOTES: 'NOTES' as const,
  MEDIA: 'MEDIA' as const,
} as const;

export const REQUIREMENT_LEVELS = {
  REQUIRED: 'REQUIRED' as const,
  OPTIONAL: 'OPTIONAL' as const,
  CONDITIONAL: 'CONDITIONAL' as const,
} as const;
