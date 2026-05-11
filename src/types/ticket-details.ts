/**
 * Module: TicketDetails Types
 * DTOs and domain types for the ticket form system — form structure (sections, fields,
 * input configs), field responses (values, dropdowns, media, tags), and form rules
 * (formulas, conditions, validations).
 *
 * Consumed by `@/app/api/tickets/details` and ticket detail UI sections.
 */

import { DropdownGroup } from './ticket-type-form-configurations';
import { SortableItem, ValueDisplayPair } from './ticket-shared';

// ── Enums ─────────────────────────────────────────────────

/** Tracks completion progress of a form field response */
export enum ResponseState {
  NotStarted = 0,
  InProgress = 1,
  Completed = 2,
}

// ── Shared/Reusable Type Fragments ─────────────────────────

/** Shared sortable contract used across sections, fields, and selection lists */
export interface HasSortOrder extends SortableItem {}

/** Common display-text pair used by dropdown-like payloads */
export interface DisplayValuePair extends ValueDisplayPair {}

/** Shared media file metadata across response/read and update/write models */
export interface MediaFileMetadata {
  fileName: string;
  fileUrl: string;
  /** Storage object key (e.g. S3/blob path) */
  objectName: string;
  contentType: string;
  fileSizeBytes: number;
  description: string;
}

// ── Form Configuration Types ──────────────────────────────

/** Defines how a form field captures input — its data type, constraints, and linked option/dropdown groups */
export interface InputConfig {
  inputConfigId: string;
  /** Determines the input category: free-text value, selectable option, rich-text notes, or file upload */
  inputTypeGroup: 'VALUE' | 'OPTION_CHOICE' | 'NOTES' | 'MEDIA';
  dataTypeId: number | null;
  dataTypeName: string | null;
  dropdownGroupId: string | null;
  dropdownGroupName: string | null;
  optionGroupId: string | null;
  optionGroupName: string | null;
  dropdownGroupValues: DropdownGroup[];
  requirementLevel: 'required' | 'optional';
  maxLength: number | null;
  maxFiles: number | null;
  maxDropdownSelections: number | null;
  decimalPrecision: number | null;
  /** Raw JSON string with additional input-specific configuration */
  configurationJson: string | null;
  sortOrder: number;
}

/** A single selected value within a dropdown field response */
export interface FormDropdownSelection extends DisplayValuePair, HasSortOrder {
  valueId: string;
  selectionOrder: HasSortOrder['sortOrder'];
}

/** A tag applied to a field response for categorization/filtering */
export interface ResponseTag {
  responseTagValueId: string;
  tagValue: string;
  selectionOrder: number;
}

/** A file attachment on a media-type field response */
export interface FormMediaFile extends MediaFileMetadata {
  mediaFileId: string;
  createdAt: string;
}

// ── Form Response Types ───────────────────────────────────

/** A single field's captured response — holds the value, selections, media, and completion state */
export interface FormFieldResponse {
  fieldResponseId: string;
  formFieldId: string;
  fieldName: string;
  displayName: string;
  sortOrder: HasSortOrder['sortOrder'];
  inputConfigs: InputConfig[];
  valueData: string | null;
  optionGroupValueId: string | null;
  optionGroupValueText: string | null;
  notesData: string | null;
  dropdownSelections: FormDropdownSelection[];
  mediaFiles: FormMediaFile[];
  responseTags: ResponseTag[];
  /** Union with number to handle raw backend values before enum mapping */
  responseState: ResponseState | number;
  isCompleted: boolean;
  completedAt: string | null;
  completedBy: string | null;
}

/** A single instance within a form section — repeatable sections can have multiple instances */
export interface FormSectionInstance extends HasSortOrder {
  instanceId: string;
  sectionInstanceId: string;
  instanceName: string | null;
  fields: FormFieldResponse[];
}

/** A top-level section of a ticket form, containing one or more field instances */
export interface FormSection extends HasSortOrder {
  sectionId: string;
  sectionName: string;
  displayName: string;
  /** When true, users can add multiple instances of this section (e.g. repeating checklists) */
  isRepeatable: boolean;
  instances: FormSectionInstance[];
  isReadOnly: boolean;
  isHidden: boolean;
  /** System-defined sections are managed by the platform and cannot be deleted by users */
  isSystemDefined: boolean;
  isRequired: boolean;
  /** Marked N/A by the user — section is present but intentionally left unfilled */
  isNotApplicable: boolean;
  isCustom: boolean;
  isOptional: boolean;
  /** Action identifier for section-level operations (e.g. "approve", "reject") */
  sectionAction?: null | string;
}

// ── API Response DTOs ─────────────────────────────────────

/**
 * Response from GET /tickets/{ticketId}/form-details.
 * Contains the full form structure (sections/fields) plus ticket metadata.
 */
export interface GetTicketFormDetailsResponse {
  sections?: FormSection[];

  ticketId?: string;
  /** Human-readable ticket ID (e.g. "TKT-001") */
  ticketDisplayId?: string;
  ticketTypeId?: string;
  ticketTypeName?: string;
  formConfigurationId?: string;
  formConfigurationName?: string;
  /** Version of the form configuration this ticket was created with */
  configurationVersion?: number;
  statusId?: string;
  status?: string;
  /** Reserved for future use — snapshot of the form config at ticket creation time */
  formConfigurationSnapshot?: null;
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

// ── Update/Mutation DTOs ──────────────────────────────────

/** Upsert payload for a dropdown selection within a field update */
export interface UpdateDropdownSelection {
  /** Null for new selections, existing ID for updates */
  dropdownResponseId: string | null;
  dropdownGroupValueId: string;
  selectionOrder: HasSortOrder['sortOrder'];
  isDeleted: boolean;
}

/** Upsert payload for a tag on a field response */
export interface UpdateResponseTag {
  /** Null for new tags, existing ID for updates */
  responseTagId: string | null;
  responseTagValueId: string;
  selectionOrder: HasSortOrder['sortOrder'];
  isDeleted: boolean;
}

/** Upsert payload for a media file attachment */
export interface UpdateMediaFile extends MediaFileMetadata {
  /** Null for new uploads, existing ID for updates */
  mediaFileId: string | null;
  /** Base64-encoded file content for new uploads; null for existing files */
  fileData: string | null;
  isDeleted: boolean;
}

/** Upsert payload for a single form field's response data */
export interface UpdateFormField {
  /** Null when creating a new response, existing ID when updating */
  fieldResponseId: string | null;
  formFieldId: string;
  valueData: string | null;
  optionGroupValueId: string | null;
  notesData: string | null;
  dropdownSelections: UpdateDropdownSelection[];
  responseTags: UpdateResponseTag[];
  mediaFiles: UpdateMediaFile[];
  isCompleted: boolean;
  isDeleted: boolean;
}

/** Upsert payload for a section instance within a form update */
export interface UpdateSectionInstance extends HasSortOrder {
  /** Null when creating a new instance (repeatable sections), existing ID for updates */
  sectionInstanceId: string | null;
  formSectionId: string;
  instanceId: string;
  instanceName: string | null;
  isDeleted: boolean;
  fields: UpdateFormField[];
}

/** Request payload for PUT /tickets/{ticketId}/form-data */
export interface UpdateTicketFormDataRequest {
  ticketId: string;
  sections: UpdateSectionInstance[];
}

/** Response from PUT /tickets/{ticketId}/form-data */
export interface UpdateTicketFormDataResponse {
  ticketId: string;
  message: string;
  updatedAt: string;
}

// ── Form Rules ────────────────────────────────────────────

/**
 * A rule that governs form behavior — can be a field formula,
 * a conditional show/hide rule, or a validation constraint.
 */
export class FormRule {
  id: string;
  ticketTypeId: string;
  /** Numeric rule category — maps to formula, condition, or validation */
  ruleType: number;
  /** Raw scope expression defining which fields/sections this rule applies to */
  scope: string;
  /** Pre-parsed scope object for direct consumption by the rule engine */
  parsedScope: any;
  /** Raw condition expression that determines when this rule fires */
  condition: string;
  /** Pre-parsed condition object for direct consumption by the rule engine */
  parsedCondition: any;
  /** The action to perform when the condition is met (e.g. "show", "hide", "calculate") */
  action: string;
  targetEntityType: string;
  targetEntityId: string;
  /** JSON string with additional rule-specific configuration */
  metadata: string;
  /** Higher values evaluate first; on equal priority, deny beats allow */
  priority: number;
  isActive: boolean;
  configurationVersion: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Response from GET /tickets/types/{typeId}/rules/form-rules.
 * Rules are categorized into three groups that the form engine evaluates independently.
 */
export class GetFormRulesResponse {
  /** Calculated field rules (e.g. sum, concatenation) */
  fieldFormulas?: FormRule[];
  /** Show/hide and enable/disable rules based on field values */
  formConditions?: FormRule[] | any[];
  /** Validation constraints enforced on form submission */
  formValidations?: FormRule[] | any[];

  constructor(init?: Partial<GetFormRulesResponse>) {
    Object.assign(this, init);
  }
}

export interface UseFormRuleEngineResult {
  conditionStates: ConditionStateMap;
  validationResults: ValidationResultMap;
  formulaResults: FormulaResultMap;
  hasBlockingErrors: boolean;
}

// ── Types ────────────────────────────────────────────────────

/** Pre-parsed shape of `FormRule.parsedCondition` — describes when a rule fires */
export interface ParsedCondition {
  sourceFieldId: string;
  operator: string;
  value?: any;
  /** When set, the rule compares two field values instead of a field vs. a static value */
  compareToFieldId?: string;
}

/** Pre-parsed shape of `FormRule.parsedScope` — limits a rule to a specific status/form */
export interface ParsedScope {
  formConfigurationId?: string;
  /** When present, rule only applies when the ticket is in this status */
  statusId?: string;
}

/** Per-field UI state produced by evaluating ruleType 8 (formConditions) */
export interface ConditionState {
  hidden: boolean;
  readOnly: boolean;
  required: boolean;
}

/** A single validation result produced by evaluating ruleType 9 (formValidations) */
export interface ValidationMessage {
  /** 'error' blocks save; 'warning' is informational only */
  type: 'error' | 'warning';
  /** User-facing message extracted from `FormRule.metadata.message` */
  message: string;
  ruleId: string;
}

export type FieldValueMap = Map<string, any>;
export type ConditionStateMap = Map<string, ConditionState>;
export type ValidationResultMap = Map<string, ValidationMessage[]>;

// ── Field Formula Types (ruleType 7) ─────────────────────────

/** Pre-parsed shape of `FormRule.parsedCondition` for field formulas */
export interface ParsedFormulaCondition {
  expression: string;
  variables: Array<{ name: string; fieldId: string }>;
}

/** Result of evaluating a single field formula */
export interface FormulaResult {
  /** Computed numeric value, or null if evaluation failed */
  value: number | null;
  error?: string;
  ruleId: string;
}

/** Map from targetEntityId (formFieldId) to its computed formula result */
export type FormulaResultMap = Map<string, FormulaResult>;

// ── Ticket Form Grid Row Types ──────────────────────────────

/** A selectable option within a dropdown or option-choice field on the ticket form grid */
export interface TicketFormDropdownOption {
  id: string;
  value?: string;
  displayText?: string;
  optionValue?: string;
  sortOrder?: number;
  isActive?: boolean;
}

/** A media file attachment associated with a ticket form field row */
export interface TicketFormMediaItem {
  fileName: MediaFileMetadata['fileName'];
  fileUrl: MediaFileMetadata['fileUrl'];
  objectName: MediaFileMetadata['objectName'];
  contentType: MediaFileMetadata['contentType'];
  fileSizeBytes: MediaFileMetadata['fileSizeBytes'];
  description: MediaFileMetadata['description'];
  objectPath?: string;
  mediaFileId: string | null;
}

/** Snapshot of a dropdown selection as it was when the form was loaded */
export interface OriginalDropdownSelection extends DisplayValuePair {
  dropdownResponseId: string | null;
  dropdownGroupValueId: string | null;
  selectionOrder: HasSortOrder['sortOrder'];
}

/** A single flattened row in the ticket form Tree DataGrid — leaf fields, section headers, and instance nodes */
export interface TicketFormRow {
  id: string;
  hierarchy: string[];
  sectionId: string;
  sectionInstanceId: string | null;
  instanceIdOriginal: string | null;
  formFieldId: string;
  fieldResponseId: string | null;
  value: string | Date | null;
  optionChoice: string;
  tags: string[];
  comments: string;
  notesMaxLength: number;
  fieldType: string;
  dataTypeId: number | null;
  hasValueConfig: boolean;
  hasOptionChoice: boolean;
  hasNotesConfig: boolean;
  hasMediaConfig: boolean;
  valueDropdownOptions: TicketFormDropdownOption[];
  optionChoiceOptions: TicketFormDropdownOption[];
  originalDropdownSelections: OriginalDropdownSelection[];
  responseState: ResponseState | number;
  valueMandatory: boolean;
  optionChoiceMandatory: boolean;
  videoCount: number;
  imageCount: number;
  documentCount: number;
  audioCount: number;
  media: TicketFormMediaItem[];
  originalMedia: TicketFormMediaItem[];
  progress: string;
  lastUpdated: string[];
  ticketType: string;
  time: string | null;
  isReadOnly?: boolean;
  isDeleted?: boolean;
}

/** The Formik value shape for a single field within the ticket form */
export interface TicketFormFieldValue {
  value: string | Date | null;
  optionChoice: string;
  comments: string;
  media: TicketFormMediaItem[];
  time?: string;
}

/** Formik values record keyed by row ID */
export type TicketFormValues = Record<string, TicketFormFieldValue>;

/** A repeatable section instance group displayed in the ticket form itinerary UI */
export interface TicketFormItineraryGroup {
  id: string;
  hierarchy: string[];
  children: TicketFormRow[];
}
