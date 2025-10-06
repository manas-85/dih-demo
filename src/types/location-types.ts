// Location Types API Types

import {Draft} from "immer";

export interface LocationTypeCategory {
    id?: string;
    label?: string;
    name?: string;
    description?: string;
    version?: number;
    isDefault?: boolean;
    sortOrder?: number;
    createdAt?: string;
}

export interface LocationType {
    id: string;
    name: string;
    description?: string;
    categories: LocationTypeCategory[];
    createdAt: string;
}

export interface CreateLocationTypeRequest {
    name: string;
    description?: string;
}

export interface CreateLocationTypeResponse {
    id: string;
    name: string;
    defaultCategoryId: string;
    createdAt: string;
}

export interface UpdateLocationTypeRequest {
    id: string;
    name: string;
    description?: string;
}

export interface AddCategoryRequest {
    name: string;
    description?: string;
}

export interface AddCategoryResponse {
    id: string;
    locationTypeId: string;
    name: string;
    version: number;
    createdAt: string;
}

export interface UpdateCategoryRequest {
    name: string;
    description?: string;
}

export interface ApiErrorResponse {
    error: string;
}

export class DraftConfiguration {
    draftId: string;
}

export class CategoryConfigurationDTO {
    id?: string;
    name?: string;
    description?: string;
    locationTypeId?: string;
    locationTypeName?: string;
    version?: number;
    isDefault?: boolean;
    sections?: Section[];
    draft?: DraftConfiguration;
}

export class Section {
    id?: string;
    sectionName?: string;
    displayName?: string;
    description?: string;
    isActive?: boolean;
    isRepeatable?: boolean;
    repeatLimit?: number;
    sortOrder?: number;
    showOnSummaryPage?: boolean;
    isDeleted?: boolean;
    isSystemDefined?: boolean;
    defaultSectionId?: string;
    fields?: Field[];
}

export class Field {
    id?: string;
    fieldName?: string;
    displayName?: string;
    fieldAlias?: string;
    description?: string;
    dataType?: DataType;
    dropdownGroup?: DropdownGroup;
    isRequired?: boolean;
    isActive?: boolean;
    isCore?: boolean;
    isSystemDefined?: boolean;
    sortOrder?: number;
    showOnSummaryPage?: boolean;
    maxDropdownSelections?: number;
    defaultFieldId?: string;
    isDeleted?: boolean;
}

export class DataType {
    id?: string;
    typeName?: string;
    displayName?: string;
    validationRegex?: string;
    minLength?: number;
    maxLength?: number;
    minValue?: number;
    maxValue?: number;
    allowedMediaTypes?: string;
    maxFileSizeMB?: number;
}

export class DropdownGroup {
    id?: string;
    groupName?: string;
    isGlobal?: boolean;
    allowMultiSelect?: boolean;
    values?: Value[];
}

export interface Value {
    id?: string;
    value?: string;
    isDeleted?: boolean;
    displayText?: string;
    sortOrder?: number;
    isActive?: boolean;
}

export type DataTypesConfigurationDTO = {
    id?: string;
    typeName?: string;
    displayName?: string;
    validationRegex?: string;
    minLength?: number;
    maxLength?: number;
    minValue?: number;
    maxValue?: number;
    allowedMediaTypes?: string;
    maxFileSizeMb?: number;
    description?: string;
};


export type DataConfigurationDraftResponse = {
    categoryId?: string;
    draftId?: string;
    userId?: string;
    updatedAt?: string;
}

export type ConfigurationPublishResponseDTO = {
    categoryId?:      string;
    newVersion?:      number;
    error?:           string;
    message?:         string;
    sectionsCreated?: number;
    sectionsUpdated?: number;
    fieldsCreated?:   number;
    fieldsUpdated?:   number;
    publishedAt?:     Date;
    type?:            string;
    title?:           string;
    status?:          number;
    errors?:          Errors;
}

export type Errors = {
    field?: string[];
}
