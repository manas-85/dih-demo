import { 
  CreateTicketDto, 
  TicketCreationFormState, 
  FieldResponse, 
  ValidationResult, 
  FieldValidationRule,
  AssigneeOption,
  ConfiguredField,
  DefaultFieldIds,
  MediaFilePayload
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
    
    // Resolve formConfigurationId from selected workflow if available
    const workflows = this.formState.ticketTypeConfiguration?.availableWorkflows || [];
    const selectedWorkflowName = this.formState.selectedTicketForm?.[0] || '';
    const selectedWorkflowId = workflows.find(w => (w.name || w.formName)?.toLowerCase() === selectedWorkflowName?.toLowerCase())?.id;

    return {
      ticketTypeId: this.formState.selectedTicketTypeId || undefined,
      formConfigurationId: selectedWorkflowId || undefined,
      allowTicketLinking: false,
      fieldResponses,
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

    // Workflow is optional as per current requirement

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
      const rawValue = this.getFieldValue(field);

      const fieldResponse: FieldResponse = {
        fieldTemplateId: field.id,
        fieldName: field.fieldName,
        value: null,
      };

      const dataType = field.dataTypeName.toLowerCase();
      const isDropdown = dataType === 'dropdown' || dataType === 'multiselect';
      const isAttachment = (field.defaultFieldId || '').includes(DefaultFieldIds.Attachment) || field.displayName.toLowerCase().includes('attachment');

      if (isDropdown) {
        // Build dropdownSelections from selected values
        const selections: string[] = this.extractDropdownSelections(field, rawValue);
        if (selections.length > 0) {
          fieldResponse.dropdownSelections = selections.map(v => ({ value: String(v) }));
        }
      } else if (isAttachment) {
        const files = Array.isArray(this.formState.files) ? this.formState.files : [];
        const mapped: MediaFilePayload[] = files.map((f: any) => ({
          fileName: f.name || '',
          fileUrl: (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') ? URL.createObjectURL(f) : '',
          mediaType: f.type || '',
          fileSize: typeof f.size === 'number' ? f.size : 0,
        }));
        if (mapped.length > 0) {
          fieldResponse.mediaFiles = mapped;
        }
      } else {
        const formatted = this.formatFieldValue(field, rawValue);
        if (formatted !== null && formatted !== undefined && formatted !== '') {
          fieldResponse.value = formatted as any;
        }
      }

      // Only push if we have either a value, dropdown selections, or media files
      if (
        fieldResponse.value !== null ||
        (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) ||
        (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0)
      ) {
        responses.push(fieldResponse);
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
        return this.normalizeToIsoString(value, { dateOnly: true });
      
      case 'datetime':
        return this.normalizeToIsoString(value);
      
      case 'number':
        return typeof value === 'string' ? parseFloat(value) : value;
      
      case 'boolean':
        return Boolean(value);
      
      case 'multiselect':
        // handled as dropdownSelections
        return null;
      
      default:
        return typeof value === 'object' && value !== null
          ? String(value)
          : value;
    }
  }

  private normalizeToIsoString(value: any, options?: { dateOnly?: boolean }): string | null {
    if (!value) return null;
    // Handle Dayjs or similar objects with toDate
    if (typeof value?.toDate === 'function') {
      const d = value.toDate();
      return options?.dateOnly ? d.toISOString().split('T')[0] : d.toISOString();
    }
    if (value instanceof Date) {
      return options?.dateOnly ? value.toISOString().split('T')[0] : value.toISOString();
    }
    // If string, return as-is
    if (typeof value === 'string') return value;
    return null;
  }

  private extractDropdownSelections(field: ConfiguredField, rawValue: any): string[] {
    const name = field.displayName.toLowerCase();

    // Special mapping for assignees
    if (name.includes('assignee') || name.includes('assigned to') || name.includes('user')) {
      return Array.isArray(this.formState.assigneeCount)
        ? this.formState.assigneeCount.map((a: AssigneeOption) => a.id).filter(Boolean)
        : [];
    }

    // Special mapping for locations
    if (name.includes('location')) {
      const opts = (this.formState as any).locationOptions as Array<{ id: string; name: string }> | undefined;
      const mapNameToId = (text: string): string | null => {
        if (!opts) return null;
        const found = opts.find(o => o.name === text || o.id === text);
        return found?.id || null;
      };

      const out: string[] = [];
      if (Array.isArray(this.formState.selectedLocationRows) && this.formState.selectedLocationRows.length > 0) {
        for (const v of this.formState.selectedLocationRows) {
          out.push(mapNameToId(String(v)) || String(v));
        }
      }
      if (this.formState.locationInputValue) {
        const id = mapNameToId(this.formState.locationInputValue) || this.formState.locationInputValue;
        if (!out.includes(id)) out.push(id);
      }
      return out;
    }

    // Priority mapping: try to find matching dropdown value id by display text/name
    if (name.includes('priority')) {
      const selected = this.formState.priority;
      // First, try to map using fetched priorityOptions (id+name)
      const optionMatch = (this.formState as any).priorityOptions?.find((p: any) => p?.name?.toLowerCase() === selected?.toLowerCase());
      if (optionMatch?.id !== undefined && optionMatch?.id !== null) {
        return [String(optionMatch.id)];
      }

      // Next, try using configured dropdown values (if present in configuration)
      const candidates = field.dropdownGroup?.values || [];
      const match = candidates.find(v => v.displayText?.toLowerCase() === selected?.toLowerCase() || v.value?.toLowerCase() === selected?.toLowerCase() || String(v.id).toLowerCase() === selected?.toLowerCase());
      if (match?.id) return [String(match.id)];
      if (match?.value) return [String(match.value)];

      // Finally, fallback to static mapping
      const map: Record<string, string> = { none: '0', low: '1', medium: '2', high: '3', critical: '4' };
      const key = (selected || '').toLowerCase();
      return key in map ? [map[key]] : [];
    }

    // Generic dropdown: map selected display texts to ids using dropdownGroup values
    const candidates = field.dropdownGroup?.values || [];
    if (Array.isArray(rawValue)) {
      const ids = rawValue
        .map((v: any) => {
          const text = typeof v === 'string' ? v : String(v);
          const item = candidates.find(c => c.displayText === text || c.value === text || c.id === text);
          return item?.id || text;
        })
        .filter(Boolean);
      return ids;
    }
    if (rawValue) {
      const text = typeof rawValue === 'string' ? rawValue : String(rawValue);
      const item = candidates.find(c => c.displayText === text || c.value === text || c.id === text);
      return item?.id ? [item.id] : [text];
    }
    return [];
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
    // First, prefer mapping via fetched locationOptions (ids+names)
    const options = (this.formState as any).locationOptions as Array<{ id: string; name: string }> | undefined;
    const collected: string[] = [];

    const mapByOptions = (text: string): string | null => {
      if (!options) return null;
      const found = options.find(o => o.name === text || o.id === text);
      return found?.id || null;
    };

    // If grid selection exists, map each to id if possible
    if (Array.isArray(this.formState.selectedLocationRows) && this.formState.selectedLocationRows.length > 0) {
      for (const v of this.formState.selectedLocationRows) {
        const id = mapByOptions(String(v)) || String(v);
        collected.push(id);
      }
    }

    // If free input exists, try to map to id
    if (this.formState.locationInputValue) {
      const id = mapByOptions(this.formState.locationInputValue) || this.formState.locationInputValue;
      if (!collected.includes(id)) collected.push(id);
    }

    // Fallback to configuration dropdown values if present
    const configuredFields = this.formState.ticketTypeConfiguration?.configuredFields || [];
    const locationField = configuredFields.find(f => f.displayName?.toLowerCase().includes('location'));
    const candidates = locationField?.dropdownGroup?.values || [];
    const mapToId = (text: string): string | null => {
      const item = candidates.find(c => c.displayText === text || c.value === text || c.id === text);
      return item?.id || null;
    };
    if (locationField) {
      const dropdownIds = this.extractDropdownSelections(locationField, this.formState.locationInputValue);
      for (const id of dropdownIds) {
        if (!collected.includes(id)) collected.push(id);
      }
    }

    // Only keep values that look like ids when candidates exist; otherwise pass through
    return collected.filter(Boolean);
  }

  private getLocationIdsFromResponses(fieldResponses: FieldResponse[]): string[] {
    const configFields = this.formState.ticketTypeConfiguration?.configuredFields || [];
    const locationFieldIds = new Set(
      configFields
        .filter(f => f.displayName?.toLowerCase().includes('location'))
        .map(f => f.id)
    );

    const ids: string[] = [];
    for (const fr of fieldResponses) {
      if (fr.fieldTemplateId && locationFieldIds.has(fr.fieldTemplateId) && fr.dropdownSelections && fr.dropdownSelections.length > 0) {
        for (const sel of fr.dropdownSelections) {
          if (sel?.value) ids.push(String(sel.value));
        }
      }
    }
    return ids;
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
