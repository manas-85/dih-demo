import { File } from 'src/components/file-dropzone';

// Core ticket creation interfaces
export enum DefaultFieldIds {
  Summary = '019330c0-0002-7000-8000-000000000002',
  AssignedTo = '019330c0-0002-7000-8000-000000000003',
  Priority = '019330c0-0002-7000-8000-000000000004',
  PlannedDate = '019330c0-0002-7000-8000-000000000005',
  Locations = '019330c0-0002-7000-8000-000000000006',
  Attachment = '019330c0-0002-7000-8000-000000000007',
}
export interface TicketType {
  id: string;
  name: string;
}

export interface AssigneeOption {
  id: string;
  name: string;
  email?: string;
}

export interface LocationOption {
  id: string;
  name: string;
  displayName?: string;
  locationId?: string;
  code?: string;
}

export interface PriorityOption {
  id: string | number;
  name: string;
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
}

export interface WorkflowOption {
  id: string;
  name: string;
  formName?: string;
  displayName?: string;
  isPublished?: boolean;
}

// Dynamic field configuration interfaces
export interface DropdownValue {
  id: string;
  value: string;
  displayText: string;
  sortOrder: number;
  isActive?: boolean;
}

export interface DropdownGroup {
  id: string;
  groupName: string;
  isGlobal: boolean;
  allowMultiSelect: boolean;
  values: DropdownValue[];
}

export interface DataType {
  id: string | number;
  typeName: string;
  displayName: string;
  validationRegex?: string;
  minLength?: number;
  maxLength?: number;
  minValue?: number;
  maxValue?: number;
}

export interface ConfiguredField {
  id: string;
  fieldName: string;
  displayName: string;
  fieldAlias?: string;
  dataTypeId?: number;
  dataTypeName: string;
  dropdownGroup?: DropdownGroup;
  dropdownGroupId?: string;
  isRequired: boolean;
  isActive: boolean;
  isCore?: boolean;
  isSystemDefined?: boolean;
  sortOrder: number;
  showInSummary?: boolean;
  maxDropdownSelections?: number;
  defaultFieldId?: string;
}

export interface TicketTypeConfiguration {
  ticketTypeId: string;
  typeName: string;
  description?: string;
  configuredFields: ConfiguredField[];
  availableWorkflows?: WorkflowOption[];
  AvailableWorkflows?: WorkflowOption[]; // Alternative naming from API
}

// Field response interface for dynamic fields
export interface DropdownSelection {
  value: string | number;
}

export interface FieldResponse {
  fieldTemplateId?: string; // API expects fieldTemplateId
  fieldId?: string; // kept for internal mapping
  fieldName?: string;
  defaultFieldId?: DefaultFieldIds;
  value?: string | number | boolean | null;
  dropdownSelections?: DropdownSelection[];
  mediaFiles?: MediaFilePayload[];
}

// Main ticket creation DTO
export interface CreateTicketDto {
  ticketTypeId?: string;
  formConfigurationId?: string;
  allowTicketLinking: boolean;
  fieldResponses: FieldResponse[];
}

export interface MediaFilePayload {
  fileName: string;
  fileUrl: string;
  mediaType: string;
  fileSize: number;
}

// Form state interface
export interface TicketCreationFormState {
  // Basic fields
  selectedTicketType: string[];
  selectedTicketTypeId: string;
  selectedTicketForm: string[];
  priority: string;
  isDescriptionValue: string;
  isMaxLength: number;
  
  // Date fields
  isStartDate: Date | null;
  isEndDate: Date | null;
  
  // Selection fields
  assigneeCount: AssigneeOption[];
  locationInputValue: string;
  selectedLocationRows: string[];
  selectedLocations: boolean;
  
  // Dynamic field values
  dynamicFieldValues: Record<string, any>;
  
  // File handling
  files: File[];
  isUploadDocumentComplete: boolean;
  progress: number;
  showProgress: boolean;
  
  // Loading states
  buttonLoading: boolean;
  ticketTypesLoading: boolean;
  workflowLoading: boolean;
  configurationLoading: boolean;
  assigneesLoading: boolean;
  locationsLoading: boolean;
  prioritiesLoading: boolean;
  
  // Options
  ticketTypes: TicketType[];
  ticketTypesApi: string[];
  workflowOptions: string[];
  assigneesOptions: AssigneeOption[];
  locationsOptions: string[];
  locationOptions?: LocationOption[];
  priorities: string[];
  priorityOptions?: PriorityOption[];
  
  // Configuration
  ticketTypeConfiguration: TicketTypeConfiguration | null;
}

// API response interfaces
export interface CreateTicketResponse {
  ticketId: string;
  ticketNumber?: string;
  message?: string;
}

// Validation interfaces
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  fieldErrors: Record<string, string>;
}

// Field validation rules
export interface FieldValidationRule {
  fieldId: string;
  required: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  customValidator?: (value: any) => boolean;
}

// Form configuration for different ticket types
export interface TicketFormConfiguration {
  ticketType: string;
  workflow: string;
  requiredFields: string[];
  validationRules: FieldValidationRule[];
}
