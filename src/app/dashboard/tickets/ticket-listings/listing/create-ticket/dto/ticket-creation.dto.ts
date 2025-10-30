import { 
  CreateTicketDto, 
  TicketCreationFormState, 
  FieldResponse, 
  ValidationResult, 
  FieldValidationRule,
  AssigneeOption,
  ConfiguredField
} from '../types/ticket-creation.types';

/**
 * Data Transfer Object for Ticket Creation
 * Handles data transformation, validation, and API payload preparation
 */
export class TicketCreationDto {
  private formState: TicketCreationFormState;

  constructor(formState: TicketCreationFormState) {
    this.formState = formState;
  }

  /**
   * Creates the API payload for ticket creation
   */
  public createApiPayload(): CreateTicketDto {
    const fieldResponses = this.buildFieldResponses();
    
    return {
      ticketTypeId: this.formState.selectedTicketTypeId || undefined,
      formConfigurationId: undefined, // Will be set based on workflow if needed
      summary: this.formState.isDescriptionValue || '',
      plannedDate: this.formState.isStartDate ? new Date(this.formState.isStartDate).toISOString() : null,
      allowTicketLinking: false,
      fieldResponses,
      assigneeIds: this.extractAssigneeIds(),
      locationIds: this.extractLocationIds(),
      mediaFiles: this.formState.files || [],
    };
  }

  /**
   * Validates the current form state
   */
  public validate(): ValidationResult {
    const errors: string[] = [];
    const fieldErrors: Record<string, string> = {};

    // Basic validation
    if (!this.formState.selectedTicketTypeId) {
      errors.push('Ticket type is required');
      fieldErrors.ticketType = 'Please select a ticket type';
    }

    if (!this.formState.selectedTicketForm[0]) {
      errors.push('Workflow is required');
      fieldErrors.workflow = 'Please select a workflow';
    }

    // Dynamic field validation
    const dynamicFieldValidation = this.validateDynamicFields();
    errors.push(...dynamicFieldValidation.errors);
    Object.assign(fieldErrors, dynamicFieldValidation.fieldErrors);

    // Workflow-specific validation
    const workflowValidation = this.validateWorkflowSpecificFields();
    errors.push(...workflowValidation.errors);
    Object.assign(fieldErrors, workflowValidation.fieldErrors);

    return {
      isValid: errors.length === 0,
      errors,
      fieldErrors,
    };
  }

  /**
   * Validates dynamic fields based on configuration
   */
  private validateDynamicFields(): ValidationResult {
    const errors: string[] = [];
    const fieldErrors: Record<string, string> = {};

    if (!this.formState.ticketTypeConfiguration?.configuredFields) {
      return { isValid: true, errors, fieldErrors };
    }

    this.formState.ticketTypeConfiguration.configuredFields.forEach((field: ConfiguredField) => {
      if (field.isRequired) {
        const fieldValue = this.getFieldValue(field);
        
        if (!fieldValue || (Array.isArray(fieldValue) && fieldValue.length === 0)) {
          errors.push(`${field.displayName} is required`);
          fieldErrors[field.fieldName] = `${field.displayName} is required`;
        }
      }
    });

    return { isValid: errors.length === 0, errors, fieldErrors };
  }

  /**
   * Validates workflow-specific required fields
   */
  private validateWorkflowSpecificFields(): ValidationResult {
    const errors: string[] = [];
    const fieldErrors: Record<string, string> = {};
    const workflow = this.formState.selectedTicketForm[0];

    switch (workflow) {
      case 'Preventive Maintenance':
      case 'Asset Decommissioning':
        if (!this.formState.locationInputValue) {
          errors.push('Location is required');
          fieldErrors.location = 'Please select a location';
        }
        if (!this.formState.assigneeCount.length) {
          errors.push('At least one assignee is required');
          fieldErrors.assignees = 'Please select at least one assignee';
        }
        if (!this.formState.priority) {
          errors.push('Priority is required');
          fieldErrors.priority = 'Please select a priority';
        }
        break;

      case 'Operational Visit':
        // Add specific validation for operational visit
        if (!this.formState.isStartDate) {
          errors.push('Start date is required');
          fieldErrors.startDate = 'Please select a start date';
        }
        if (!this.formState.isEndDate) {
          errors.push('End date is required');
          fieldErrors.endDate = 'Please select an end date';
        }
        break;

      case 'Asset Audit':
        if (!this.formState.locationInputValue) {
          errors.push('Location is required');
          fieldErrors.location = 'Please select a location';
        }
        if (!this.formState.assigneeCount.length) {
          errors.push('At least one assignee is required');
          fieldErrors.assignees = 'Please select at least one assignee';
        }
        break;
    }

    return { isValid: errors.length === 0, errors, fieldErrors };
  }

  /**
   * Builds field responses for dynamic fields
   */
  private buildFieldResponses(): FieldResponse[] {
    const responses: FieldResponse[] = [];

    if (!this.formState.ticketTypeConfiguration?.configuredFields) {
      return responses;
    }

    this.formState.ticketTypeConfiguration.configuredFields.forEach((field: ConfiguredField) => {
      const value = this.getFieldValue(field);
      
      if (value !== null && value !== undefined && value !== '') {
        responses.push({
          fieldId: field.id,
          fieldName: field.fieldName,
          value: this.formatFieldValue(field, value),
        });
      }
    });

    return responses;
  }

  /**
   * Gets the current value for a specific field
   */
  private getFieldValue(field: ConfiguredField): any {
    const fieldName = field.displayName.toLowerCase();

    // Handle special field mappings first
    if (fieldName.includes('priority')) {
      return this.formState.priority;
    }
    
    if (fieldName.includes('location')) {
      return this.formState.locationInputValue;
    }
    
    if (fieldName.includes('assignee') || fieldName.includes('assigned to') || fieldName.includes('user')) {
      return this.formState.assigneeCount;
    }
    
    if (fieldName.includes('summary') || fieldName.includes('description')) {
      return this.formState.isDescriptionValue;
    }
    
    if (fieldName.includes('attachment') || fieldName.includes('file')) {
      return this.formState.files;
    }

    // For dynamic fields, check the dynamicFieldValues
    const dynamicValue = this.formState.dynamicFieldValues?.[field.id];
    if (dynamicValue !== undefined) {
      return dynamicValue;
    }

    // Return null for fields without values
    return null;
  }

  /**
   * Formats field value based on field type
   */
  private formatFieldValue(field: ConfiguredField, value: any): any {
    switch (field.dataTypeName.toLowerCase()) {
      case 'date':
        return value instanceof Date ? value.toISOString().split('T')[0] : value;
      
      case 'datetime':
        return value instanceof Date ? value.toISOString() : value;
      
      case 'number':
        return typeof value === 'string' ? parseFloat(value) : value;
      
      case 'boolean':
        return Boolean(value);
      
      case 'multiselect':
        return Array.isArray(value) ? value : [value];
      
      default:
        return value;
    }
  }

  /**
   * Extracts assignee IDs from the form state
   */
  private extractAssigneeIds(): string[] {
    return Array.isArray(this.formState.assigneeCount) 
      ? this.formState.assigneeCount.map((assignee: AssigneeOption) => assignee.id).filter(Boolean)
      : [];
  }

  /**
   * Extracts location IDs from the form state
   */
  private extractLocationIds(): string[] {
    return Array.isArray(this.formState.selectedLocationRows) 
      ? this.formState.selectedLocationRows.filter(Boolean)
      : this.formState.locationInputValue 
        ? [this.formState.locationInputValue] 
        : [];
  }

  /**
   * Checks if the form is ready for submission
   */
  public isReadyForSubmission(): boolean {
    const validation = this.validate();
    return validation.isValid && !this.formState.buttonLoading;
  }

  /**
   * Gets a summary of the ticket being created
   */
  public getTicketSummary(): string {
    const type = this.formState.selectedTicketType[0] || 'Unknown';
    const workflow = this.formState.selectedTicketForm[0] || 'Unknown';
    const assigneeCount = this.formState.assigneeCount.length;
    
    return `${type} - ${workflow} (${assigneeCount} assignee${assigneeCount !== 1 ? 's' : ''})`;
  }

  /**
   * Resets the form state to initial values
   */
  public static getInitialFormState(): Partial<TicketCreationFormState> {
    return {
      selectedTicketType: [''],
      selectedTicketTypeId: '',
      selectedTicketForm: [''],
      priority: '',
      isDescriptionValue: '',
      isMaxLength: 500,
      isStartDate: null,
      isEndDate: null,
      assigneeCount: [],
      locationInputValue: '',
      selectedLocationRows: [],
      selectedLocations: false,
      dynamicFieldValues: {},
      files: [],
      isUploadDocumentComplete: false,
      progress: 0,
      showProgress: false,
      buttonLoading: false,
      ticketTypesLoading: false,
      workflowLoading: false,
      configurationLoading: false,
      assigneesLoading: false,
      locationsLoading: false,
      prioritiesLoading: false,
      ticketTypes: [],
      ticketTypesApi: [],
      workflowOptions: [],
      assigneesOptions: [],
      locationsOptions: [],
      priorities: [],
      ticketTypeConfiguration: null,
    };
  }
}
