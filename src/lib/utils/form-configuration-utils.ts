import { uuidv7 } from 'uuidv7';
import {
  FormSection,
  FormField,
  InputConfig,
  CreateFormConfigurationRequest,
} from '@/types/ticket-type-form-configurations';

/**
 * Utility functions for working with form configurations
 */
export class FormConfigurationUtils {
  /**
   * Generate a UUIDv7 for frontend use
   */
  static generateUUIDv7(): string {
    return uuidv7();
  }

  /**
   * Create a new section with generated ID
   */
  static createFormSection(
    sectionName: string,
    displayName: string,
    isRepeatable: boolean = false,
    maxRepetitions?: number,
    sortOrder: number = 0
  ): FormSection {
    return {
      id: this.generateUUIDv7(),
      sectionName,
      displayName,
      isRepeatable,
      maxRepetitions,
      sortOrder,
      fields: [],
    };
  }

  /**
   * Create a new field with generated ID
   */
  static createFormField(
    fieldName: string,
    displayName: string,
    sortOrder: number = 0
  ): FormField {
    return {
      id: this.generateUUIDv7(),
      fieldName,
      displayName,
      sortOrder,
      inputConfigs: [],
    };
  }

  /**
   * Create a new input config with generated ID
   */
  static createInputConfig(
    inputTypeGroup: InputConfig['inputTypeGroup'],
    requirementLevel: InputConfig['requirementLevel'],
    dataTypeId?: number,
    optionGroupId?: string,
    dropdownGroupId?: string,
    maxLength?: number,
    maxFiles?: number,
    maxDropdownSelections?: number,
    decimalPrecision?: number,
    configurationJson?: string,
    sortOrder: number = 0
  ): InputConfig {
    return {
      id: this.generateUUIDv7(),
      inputTypeGroup,
      dataTypeId,
      dropdownGroupId,
      optionGroupId,
      requirementLevel,
      maxLength,
      maxFiles,
      maxDropdownSelections,
      decimalPrecision,
      configurationJson,
      sortOrder,
    };
  }

  /**
   * Create a complete form configuration with basic structure
   */
  static createBasicFormConfiguration(
    ticketTypeId: string,
    formName: string,
    description: string
  ): { formConfig: CreateFormConfigurationRequest; sections: FormSection[] } {
    return {
      formConfig: {
        formName,
        description,
      },
      sections: [],
    };
  }
}
