import { BaseDataType, BaseDropdownGroup, BaseDropdownValue } from './ticket-shared';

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
  isDeleted?: boolean;
  isPersisted?: boolean;
}

export interface DataType extends BaseDataType {
  id: number;
  validationRules: Record<string, any>;
}

export interface DropdownGroup extends BaseDropdownGroup<DropdownValue> {
  allowMultiSelect: boolean;
}

export interface DropdownValue extends BaseDropdownValue {
  isActive: boolean;
}

export interface OptionGroup extends BaseDropdownGroup<OptionValue> {
  description: string;
  isMultiSelect: boolean;
}

export interface OptionValue extends BaseDropdownValue {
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
