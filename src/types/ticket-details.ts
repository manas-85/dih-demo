export enum ResponseState {
  NotStarted = 0,
  InProgress = 1,
  Completed = 2,
}

/**
 * Ticket form and details-specific types
 */

import { DropdownGroup } from './ticket-type-form-configurations';

export interface InputConfig {
  inputConfigId: string;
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
  configurationJson: string | null;
  sortOrder: number;
}

export interface FormDropdownSelection {
  valueId: string;
  value: string;
  displayText: string;
  selectionOrder: number;
}

export interface ResponseTag {
  responseTagValueId: string;
  tagValue: string;
  selectionOrder: number;
}

export interface FormMediaFile {
  mediaFileId: string;
  fileName: string;
  fileUrl: string;
  objectName: string;
  contentType: string;
  fileSizeBytes: number;
  description: string;
  createdAt: string;
}

export interface FormFieldResponse {
  fieldResponseId: string;
  formFieldId: string;
  fieldName: string;
  displayName: string;
  sortOrder: number;
  inputConfigs: InputConfig[];
  valueData: string | null;
  optionGroupValueId: string | null;
  optionGroupValueText: string | null;
  notesData: string | null;
  dropdownSelections: FormDropdownSelection[];
  mediaFiles: FormMediaFile[];
  responseTags: ResponseTag[];
  responseState: ResponseState | number;
  isCompleted: boolean;
  completedAt: string | null;
  completedBy: string | null;
}

export interface FormSectionInstance {
  instanceId: string;
  sectionInstanceId: string;
  instanceName: string | null;
  sortOrder: number;
  fields: FormFieldResponse[];
}

export interface FormSection {
  sectionId: string;
  sectionName: string;
  displayName: string;
  isRepeatable: boolean;
  sortOrder: number;
  instances: FormSectionInstance[];
  isReadOnly: boolean;
  isHidden: boolean;
  isSystemDefined: boolean;
  isRequired: boolean;
  isNotApplicable: boolean;
  isCustom: boolean;
  isOptional: boolean;
  sectionAction?: null | string;
}

export interface GetTicketFormDetailsResponse {
  sections?: FormSection[];

  ticketId?: string;
  ticketDisplayId?: string;
  ticketTypeId?: string;
  ticketTypeName?: string;
  formConfigurationId?: string;
  formConfigurationName?: string;
  configurationVersion?: number;
  statusId?: string;
  status?: string;
  formConfigurationSnapshot?: null;
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface UpdateDropdownSelection {
  dropdownResponseId: string | null;
  dropdownGroupValueId: string;
  selectionOrder: number;
  isDeleted: boolean;
}

export interface UpdateResponseTag {
  responseTagId: string | null;
  responseTagValueId: string;
  selectionOrder: number;
  isDeleted: boolean;
}

export interface UpdateMediaFile {
  mediaFileId: string | null;
  fileName: string;
  fileUrl: string;
  objectName: string;
  contentType: string;
  fileSizeBytes: number;
  description: string;
  fileData: string | null;
  isDeleted: boolean;
}

export interface UpdateFormField {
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

export interface UpdateSectionInstance {
  sectionInstanceId: string | null;
  formSectionId: string;
  instanceId: string;
  instanceName: string | null;
  sortOrder: number;
  isDeleted: boolean;
  fields: UpdateFormField[];
}

export interface UpdateTicketFormDataRequest {
  ticketId: string;
  sections: UpdateSectionInstance[];
}

export interface UpdateTicketFormDataResponse {
  ticketId: string;
  message: string;
  updatedAt: string;
}

export class FormRule {
  id: string;
  ticketTypeId: string;
  ruleType: number;
  scope: string;
  parsedScope: any;
  condition: string;
  parsedCondition: any;
  action: string;
  targetEntityType: string;
  targetEntityId: string;
  metadata: string;
  priority: number;
  isActive: boolean;
  configurationVersion: number;
  createdAt: string;
  updatedAt: string;
}

export class GetFormRulesResponse {
  fieldFormulas?: FormRule[];
  formConditions?: FormRule[] | any[];
  formValidations?: FormRule[] | any[];

  constructor(init?: Partial<GetFormRulesResponse>) {
    Object.assign(this, init);
  }
}
