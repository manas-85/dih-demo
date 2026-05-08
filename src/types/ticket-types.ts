// Request DTOs
import { BaseDataType, BaseDropdownGroup, BaseDropdownValue } from './ticket-shared';

// Request DTOs
export interface CreateTicketTypeRequest {
  typeName: string;
  description?: string | null;
  ticketIdPrefix?: string | null;
}

export interface UpdateTicketTypeRequest {
  id: string;
  typeName: string;
  description?: string | null;
  isActive: boolean;
}

// Response DTOs
export interface TicketTypeDto {
  id: string;
  name?: string;
  typeName: string;
  description: string | null;
  ticketIdPrefix: string;
  isActive: boolean;
  createdByFullName: string;
  createdAt: string;
  updatedAt: string | null;
  updatedByFullName: string;
}

export interface CreateTicketTypeResponse {
  ticketTypeId: string;
  typeName: string;
  description: string | null;
  ticketIdPrefix: string;
  coreFieldsCopied: number;
  nonCoreFieldsCopied: number;
}

// Field Bank Configuration Types
export interface DropdownValue extends BaseDropdownValue {
  isDeleted?: boolean;
  isActive?: boolean;
}

export interface DropdownGroup extends BaseDropdownGroup<DropdownValue> {
  isGlobal: boolean;
  allowMultiSelect: boolean;
}

export interface DataType extends BaseDataType {
  displayName: string;
  validationRegex: string;
  minLength: number;
  maxLength: number;
  minValue: number;
  maxValue: number;
}

export interface TicketField {
  id: string;
  fieldName: string;
  displayName: string;
  fieldAlias: string;
  dataTypeId?: number;
  dataType?: DataType; // Keep for backward compatibility with API response
  dropdownGroup: DropdownGroup | null;
  isRequired: boolean;
  isActive: boolean;
  isCore: boolean;
  isSystemDefined: boolean;
  sortOrder: number;
  showInSummary: boolean;
  maxDropdownSelections: number;
  defaultFieldId: string;
  isDeleted?: boolean; // Used for soft deletion of custom fields
}

export interface TicketTypeFieldBankResponse {
  ticketTypeId: string;
  typeName: string;
  description: string;
  coreFields: TicketField[];
  optionalFields: TicketField[];
  customFields: TicketField[];
  totalFieldsInSummary: number;

  previewFields?: TicketField[];
  fields?: TicketField[];
}

// Update Field Bank Request/Response Types
export interface UpdateTicketTypeFieldBankRequest {
  optionalFields: TicketField[];
  customFields: TicketField[];
  coreFields: TicketField[];
}

export interface UpdateTicketTypeFieldBankResponse {
  ticketTypeId: string;
  optionalFieldsUpdated: number;
  customFieldsAdded: number;
  customFieldsUpdated: number;
  customFieldsDeleted: number;
  totalFieldsInSummary: number;
  validationWarnings: string[];
}

// Status Category Types
export interface StatusCategory {
  id: string;
  categoryName: string;
  isSystemDefined: boolean;
  sortOrder: number;
}

// Ticket Status Types
export interface TicketStatus {
  id: string;
  statusName: string;
  statusCategoryId: string;
  categoryName: string;
  isDefault: boolean;
  isDeletable: boolean;
  sortOrder: number;
  configurationVersion: number;
  color?: string; // Custom property for UI
  isDeleted?: boolean; // Soft delete flag
}

export interface StatusCategoryWithStatuses {
  categoryId: string;
  categoryName: string;
  sortOrder: number;
  statuses: TicketStatus[];
}

export interface TicketStatusesByTypeResponse {
  ticketTypeId: string;
  categories: StatusCategoryWithStatuses[];
}

// Create Status Request/Response
export interface CreateTicketStatusRequest {
  ticketTypeId: string;
  statusCategoryId: string;
  statusName: string;
  sortOrder: number;
}

export interface CreateTicketStatusResponse {
  statusId: string;
  statusName: string;
  statusCategoryId: string;
  sortOrder: number;
}

// Update Status Request
export interface UpdateTicketStatusRequest {
  statusId: string;
  ticketTypeId: string;
  statusName: string;
  statusCategoryId: string;
  sortOrder: number;
}

// Bulk Update Types
export interface StatusChange {
  statusCategoryId: string;
  statusName?: string;
  sortOrder?: number;
  action: 'create' | 'update' | 'delete';
  statusId?: string;
  isDeleted?: boolean;
  color?: string;
}

export interface BulkUpdateStatusesRequest {
  changes: StatusChange[];
}

export interface BulkUpdateStatusesResponse {
  statusesCreated: number;
  statusesUpdated: number;
  statusesDeleted: number;
  errors: string[];
}

// Workflow Transitions Types
export interface StatusInfo {
  statusId: string;
  statusName: string;
  statusCategoryId: string;
  statusCategoryName: string;
  sortOrder: number;
  color?: string;
}

export interface TransitionGroup {
  fromStatus: StatusInfo;
  toStatuses: StatusInfo[];
  transitionCount: number;
}

export interface WorkflowTransitionsResponse {
  transitionGroups: TransitionGroup[];
  transitionCount: number;
  totalTransitions: number;
}

// Create Transitions Request/Response
export interface CreateWorkflowTransitionsRequest {
  ticketTypeId: string;
  fromStatusId: string;
  toStatusIds: string[];
}

export interface CreateWorkflowTransitionsResponse {
  transitionIds: string[];
  transitionsCreated: number;
  fromStatusId: string;
  toStatusIds: string[];
}

// Update Transitions Request
export interface UpdateWorkflowTransitionsRequest {
  ticketTypeId: string;
  fromStatusId: string;
  toStatusIds: string[];
}

// Bulk Update Transitions Types
export interface TransitionChange {
  fromStatusId: string;
  toStatusId: string;
  action: 'create' | 'delete';
  isDeleted?: boolean;
}

export interface BulkUpdateTransitionsRequest {
  changes: TransitionChange[];
}

export interface BulkUpdateTransitionsResponse {
  transitionsCreated: number;
  transitionsDeleted: number;
  errors: string[];
}

// Reorder Statuses Types
export interface StatusReorderItem {
  statusId: string;
  sortOrder: number;
}

export interface ReorderTicketStatusesRequest {
  ticketTypeId: string;
  statusCategoryId: number;
  statuses: StatusReorderItem[];
}

// Rules Client Payload Types
export type TicketRulesFieldAction = 'Hidden' | 'ReadOnly' | 'Editable';
export type TicketRulesSectionAction = 'Hidden' | 'Collapsed' | 'Expanded';
export type TicketRulesTransitionAction = 'Show' | 'Hide' | 'Enable' | 'Disable';
export type TicketRulesConditionOperator = 'Equals' | 'NotEquals' | 'Contains' | 'StartsWith' | 'EndsWith' | 'GreaterThan' | 'LessThan' | 'In';
export type TicketRulesValidationSeverity = 'Info' | 'Warning' | 'Error';

export interface TicketRulesAllowedTransition {
  fromStatusId: string;
  toStatusId: string;
  requiresComment: boolean;
}

export interface TicketRulesTransitionGating {
  fromStatusId?: string;
  toStatusId?: string;
  requireMandatoryFormFields?: boolean;
  requiredTicketFieldIds?: string[];
  requiredFormFieldIds?: string[];
}

export interface TicketRulesFormCondition {
  targetFieldId: string;
  action: TicketRulesTransitionAction | string;
  sourceFieldId: string;
  operator: TicketRulesConditionOperator | string;
  value: string | number | boolean | null;
  statusId: string | null;
}

export interface TicketRulesFormValidation {
  severity?: TicketRulesValidationSeverity | string;
  operator?: TicketRulesConditionOperator | string;
  value?: string | number | boolean | null;
  compareToFieldId?: string | null;

  targetFieldId?: string;
  message?: string;
  sourceFieldId?: string;
}

export interface TicketRulesFormulaVariable {
  name: string;
  fieldId: string;
}

export interface TicketRulesFieldFormula {
  targetFieldId: string;
  expression: string;
  variables: TicketRulesFormulaVariable[];
  triggerFieldIds: string[];
}

export interface TicketRulesDropdownDependencyMapping {
  parentValue: string;
  allowedOptions: string[];
}

export interface TicketRulesDropdownDependency {
  parentFieldId: string;
  childFieldId: string;
  mappings: TicketRulesDropdownDependencyMapping[];
}

export interface TicketTypeRulesClientPayloadResponse {
  fieldActions: Record<string, TicketRulesFieldAction | string>;
  sectionActions: Record<string, TicketRulesSectionAction | string>;
  allowedTransitions: TicketRulesAllowedTransition[];
  allowedLinkTypes: string[];
  defaultReadOnly?: boolean;
  transitionGating: TicketRulesTransitionGating[];
  formConditions: TicketRulesFormCondition[];
  formValidations: TicketRulesFormValidation[];
  fieldFormulas: TicketRulesFieldFormula[];
  dropdownDependencies: TicketRulesDropdownDependency[];
}

// ─────────────────────────────────────────────────────────────
// Field Dependencies Types (Dropdown Dependency Configuration)
// ─────────────────────────────────────────────────────────────

export interface FieldDependencyMapping {
  parentValueId: string;
  childValueIds: string[];
}

// Request format for API (different field names)
export interface FieldDependencyMappingRequest {
  parentValue: string;
  allowedOptions: string[];
}

export interface FieldDependency {
  id: string;
  ticketTypeId: string;
  parentFieldId: string;
  childFieldId: string;
  mappings: FieldDependencyMapping[];
  createdAt: string;
  updatedAt: string;
}

export interface FieldDependenciesResponse {
  dependencies: FieldDependency[];
}

export interface CreateFieldDependencyRequest {
  parentFieldId: string;
  childFieldId: string;
  mappings: FieldDependencyMappingRequest[];
}

export interface UpdateFieldDependencyRequest {
  mappings: FieldDependencyMappingRequest[];
}

// Published Form Fields Types
export interface PublishedFormFieldDropdownValue {
  id: string;
  value: string;
  displayText: string;
  sortOrder: number;
}

export interface PublishedFormFieldDropdownGroup {
  id: string;
  groupName: string;
  values: PublishedFormFieldDropdownValue[];
}

export interface PublishedFormField {
  id: string;
  formId: string;
  formName: string;
  sectionId: string;
  sectionName: string;
  fieldName: string;
  displayName: string;
  inputTypeGroup: string;
  dataTypeId: number;
  dataTypeName: string;
  requirementLevel: string;
  sortOrder: number;
  dropdownGroup: PublishedFormFieldDropdownGroup | null;
  isRepeatable: boolean;
}

export interface PublishedFormFieldsResponse {
  fields: PublishedFormField[];
}
