import {
  CreateTicketDto,
  TicketCreationFormState,
  FieldResponse,
  ValidationResult,
  AssigneeOption,
  ConfiguredField,
  DefaultFieldIds,
  MediaFilePayload,
  DropdownSelection,
} from '../../create-ticket/types/ticket-creation.types';
// Import TicketCreationDto for reuse
import { TicketCreationDto } from '../../create-ticket/dto/ticket-creation.dto';
import dayjs from 'dayjs';

/**
 * Data Transfer Object for Ticket Edit
 * Handles data transformation from API response to form state and vice versa
 */
export class TicketEditDto {
  private formState: TicketCreationFormState;

  constructor(formState: TicketCreationFormState) {
    this.formState = formState;
  }

  /**
   * Creates the API payload for ticket update
   * Reuses the same logic as ticket creation
   */
  public createApiPayload(): CreateTicketDto {
    const creationDto = new TicketCreationDto(this.formState);
    return creationDto.createApiPayload();
  }

  /**
   * Validates the current form state
   * Reuses the same validation logic as ticket creation
   */
  public validate(): ValidationResult {
    const creationDto = new TicketCreationDto(this.formState);
    return creationDto.validate();
  }

  /**
   * Transforms API response to form state
   */
  public static transformApiResponseToFormState(
    apiResponse: any,
    ticketTypes: Array<{ id: string; name: string }>,
    priorities: Array<{ id: string | number; name: string }>,
    assigneesOptions: AssigneeOption[],
    locationsOptions: Array<{ id: string; name: string }>
  ): Partial<TicketCreationFormState> {
    // Try to extract priority from root level first (similar to selectedTicketForm)
    let initialPriority = '';
    if (apiResponse?.priority) {
      initialPriority = typeof apiResponse.priority === 'string' ? apiResponse.priority : apiResponse.priority.name || apiResponse.priority.priorityName || '';
    } else if (apiResponse?.currentStatus?.priority) {
      initialPriority =
        typeof apiResponse.currentStatus.priority === 'string' ? apiResponse.currentStatus.priority : apiResponse.currentStatus.priority.name || '';
    } else if (apiResponse?.priorityName) {
      initialPriority = String(apiResponse.priorityName);
    } else if (apiResponse?.priorityId && priorities.length > 0) {
      // If we have priorityId, find the matching priority
      const priorityId = String(apiResponse.priorityId);
      const matchedPriority = priorities.find(p => String(p.id) === priorityId);
      if (matchedPriority) {
        initialPriority = matchedPriority.name;
      }
    }

    // Normalize initial priority to match priorities array if available
    if (initialPriority && priorities.length > 0) {
      const matched = priorities.find(p => p.name.toLowerCase() === initialPriority.toLowerCase());
      if (matched) {
        initialPriority = matched.name; // Use exact name from priorities array
      }
    }

    const formState: Partial<TicketCreationFormState> = {
      // Basic fields
      selectedTicketTypeId: apiResponse?.ticketTypeId || apiResponse?.ticketType?.id || '',
      selectedTicketType: [apiResponse?.ticketType?.name || apiResponse?.typeName || ''],
      selectedTicketForm: [apiResponse?.workflow?.name || apiResponse?.formConfiguration?.name || apiResponse?.workflowName || ''],
      priority: initialPriority, // Use the extracted priority from root level
      isDescriptionValue: '',
      isMaxLength: 500,

      // Date fields
      isStartDate: null,
      isEndDate: null,

      // Selection fields
      assigneeCount: [],
      locationInputValue: '',
      selectedLocationRows: [],
      selectedLocations: false,

      // Dynamic field values
      dynamicFieldValues: {},

      // File handling
      files: [],
      isUploadDocumentComplete: false,
      progress: 0,
      showProgress: false,

      // Loading states
      buttonLoading: false,
      ticketTypesLoading: false,
      workflowLoading: false,
      configurationLoading: false,
      assigneesLoading: false,
      locationsLoading: false,
      prioritiesLoading: false,

      // Options (pre-populated)
      ticketTypes: ticketTypes,
      ticketTypesApi: ticketTypes.map(t => t.name),
      workflowOptions: [],
      assigneesOptions: assigneesOptions,
      locationsOptions: locationsOptions.map(l => l.name),
      locationOptions: locationsOptions,
      priorities: priorities.map(p => p.name),
      priorityOptions: priorities,
    };

    // Extract field responses from API - check multiple possible locations
    const fieldResponses =
      apiResponse?.fieldResponses ||
      apiResponse?.fields ||
      apiResponse?.fieldResponse ||
      apiResponse?.ticketFieldResponses ||
      apiResponse?.FieldResponses ||
      [];

    // Get configured fields - they might be in the response itself or nested
    const configuredFields: ConfiguredField[] =
      apiResponse?.configuredFields || apiResponse?.ticketTypeConfiguration?.configuredFields || apiResponse?.ConfiguredFields || [];

    // Also handle root-level fields that might be separate
    // Summary field
    if (apiResponse?.summary && !formState.isDescriptionValue) {
      formState.isDescriptionValue = String(apiResponse.summary);
    }

    // Planned Date
    if (apiResponse?.plannedDate && !formState.isStartDate) {
      const date = this.extractDateValue({ value: apiResponse.plannedDate });
      if (date) {
        formState.isStartDate = date;
      }
    }

    // Assignees - might be in assignees array
    if (apiResponse?.assignees && Array.isArray(apiResponse.assignees)) {
      const assigneeIds = apiResponse.assignees.map((a: any) => a.id || a.userId || a.assigneeId).filter(Boolean);
      if (assigneeIds.length > 0 && assigneesOptions.length > 0) {
        const matchedAssignees = assigneesOptions.filter(a => assigneeIds.includes(a.id));
        if (matchedAssignees.length > 0) {
          formState.assigneeCount = matchedAssignees;
        }
      }
    }

    // Locations - might be in locations array
    if (apiResponse?.locations && Array.isArray(apiResponse.locations)) {
      const locationIds = apiResponse.locations.map((l: any) => String(l.id || l.locationId || l.Id || l.LocationId)).filter(Boolean);
      if (locationIds.length > 0 && locationsOptions.length > 0) {
        const matchedLocations = locationsOptions.filter(l => locationIds.includes(String(l.id)));
        if (matchedLocations.length > 0) {
          formState.selectedLocationRows = matchedLocations.map(l => l.name);
          formState.locationInputValue = matchedLocations[0].name;
        }
      }
    }

    // Priority is already initialized from root level above
    // But if FieldResponses has priority, it will override (more accurate)

    // Check for missing Priority field in field responses
    const priorityConfiguredField = configuredFields.find(cf => 
      cf.defaultFieldId?.includes(DefaultFieldIds.Priority) || 
      cf.displayName?.toLowerCase().includes('priority')
    );
    
    const priorityFieldResponse = fieldResponses.find((fr: any) => 
      priorityConfiguredField && fr.fieldTemplateId === priorityConfiguredField.id
    );
    
    // If Priority field is configured but missing from field responses, set a reasonable default
    if (priorityConfiguredField && !priorityFieldResponse) {
      // If no priority is set yet, use a reasonable default (Medium priority)
      if (!formState.priority && priorities.length > 0) {
        // Try to find "Medium" priority, otherwise use the middle one, otherwise use first
        const mediumPriority = priorities.find(p => p.name.toLowerCase() === 'medium');
        const defaultPriority = mediumPriority || priorities[Math.floor(priorities.length / 2)] || priorities[0];
        
        formState.priority = defaultPriority.name;
      }
    }

    // Process each field response
    console.log('🔄 Processing all field responses:', fieldResponses.map(fr => ({
      fieldTemplateId: fr.fieldTemplateId,
      fieldName: fr.fieldName,
      displayName: fr.displayName,
      defaultFieldId: fr.defaultFieldId,
      hasMediaFiles: !!fr.mediaFiles,
      mediaFilesCount: fr.mediaFiles?.length || 0,
    })));
    
    fieldResponses.forEach((fieldResponse: any) => {
      // Handle different field name formats (camelCase vs PascalCase)
      const fieldId =
        fieldResponse.fieldTemplateId ||
        fieldResponse.FieldTemplateId ||
        fieldResponse.fieldId ||
        fieldResponse.FieldId ||
        fieldResponse.ticketFieldTemplateId ||
        fieldResponse.TicketFieldTemplateId ||
        fieldResponse.id ||
        fieldResponse.Id ||
        '';
      const fieldName = fieldResponse.fieldName || fieldResponse.FieldName || '';
      const displayName = fieldResponse.displayName || fieldResponse.DisplayName || fieldName;
      const defaultValue = fieldResponse.value || fieldResponse.Value || fieldResponse.valueData || fieldResponse.ValueData;

      // Handle different dropdown selection formats
      // Backend returns: { Value: string (ID), DisplayText: string (name), Id: Guid }
      let dropdownSelections: any[] = [];
      if (fieldResponse.dropdownSelections) {
        dropdownSelections = fieldResponse.dropdownSelections;
      } else if (fieldResponse.DropdownSelections) {
        dropdownSelections = fieldResponse.DropdownSelections;
      } else if (fieldResponse.dropdownResponses) {
        // Convert dropdownResponses format to dropdownSelections
        dropdownSelections = fieldResponse.dropdownResponses.map((dr: any) => ({
          value: dr.dropdownGroupValueId || dr.valueId || dr.value || dr.id || dr.Value,
          displayText: dr.displayText || dr.DisplayText || dr.value,
        }));
      }

      // Ensure dropdown selections are in the correct format
      // Backend format: { Value: "3", DisplayText: "High", Id: Guid }
      // Our format expects: { value: "3" }
      dropdownSelections = dropdownSelections.map((ds: any) => ({
        value: ds.Value || ds.value || ds.valueId || ds.id || ds,
        displayText: ds.DisplayText || ds.displayText || ds.value || ds.Value,
        id: ds.Id || ds.id,
      }));

      // Check defaultFieldId first (most reliable)
      const defaultFieldId = fieldResponse.defaultFieldId || fieldResponse.DefaultFieldId || '';

      // Check if this is a priority field by matching to configured field's defaultFieldId
      // Backend doesn't return defaultFieldId in field response, so we match via configuredField
      const matchingConfiguredField = configuredFields.find(
        f => f.id === fieldId || f.fieldName === fieldName || f.displayName?.toLowerCase() === displayName?.toLowerCase()
      );

      const isPriorityByDefaultId = matchingConfiguredField?.defaultFieldId?.includes(DefaultFieldIds.Priority);
      const isPriorityByResponseDefaultId = defaultFieldId && defaultFieldId.includes(DefaultFieldIds.Priority);
      const isPriorityByName = displayName?.toLowerCase().includes('priority') || fieldName?.toLowerCase().includes('priority');

      const isPriorityField = isPriorityByDefaultId || isPriorityByResponseDefaultId || isPriorityByName;

      if (isPriorityField) {
        // Backend returns priority in DropdownSelections[0] with Value (ID) and DisplayText (name)
        // We need to match the Value (ID) to our priorities array
        const priorityValue = this.extractPriorityValue(
          {
            fieldTemplateId: fieldId,
            fieldName: fieldName,
            value: defaultValue,
            dropdownSelections: dropdownSelections,
          },
          priorities
        );
        
        if (priorityValue) {
          let finalPriority = priorityValue;
          if (priorities.length > 0) {
            const matched = priorities.find(p => p.name.toLowerCase() === priorityValue.toLowerCase());
            if (matched) {
              finalPriority = matched.name;
              formState.priority = finalPriority;
              return; // Early return - don't process further
            }
          }
        }
      }

      // Find the configured field - try multiple matching strategies
      const configuredField = configuredFields.find(
        f =>
          f.id === fieldId ||
          f.fieldName === fieldName ||
          f.fieldName === displayName ||
          f.fieldAlias === fieldName ||
          f.displayName?.toLowerCase() === displayName?.toLowerCase() ||
          f.displayName?.toLowerCase() === fieldName?.toLowerCase()
      );

      const rawMediaFiles = fieldResponse.mediaFiles || fieldResponse.MediaFiles || fieldResponse.mediaFilesData;
      console.log(`🔍 Processing field: ${displayName || fieldName}`, {
        fieldId,
        fieldName,
        displayName,
        defaultFieldId,
        hasConfiguredField: !!configuredField,
        configuredFieldId: configuredField?.id,
        configuredFieldDefaultId: configuredField?.defaultFieldId,
        isAttachmentByName: displayName?.toLowerCase().includes('attachment') || fieldName?.toLowerCase().includes('attachment'),
        hasMediaFiles: !!rawMediaFiles,
        mediaFilesCount: rawMediaFiles?.length || 0,
        mediaFiles: rawMediaFiles,
      });

      if (!configuredField) {
        // Try to map by display name pattern matching if we have defaultFieldId in response
        // (We already checked priority defaultFieldId above, so this handles other field types)
        if (defaultFieldId && !defaultFieldId.includes(DefaultFieldIds.Priority)) {
          // Only map if it's not a priority (we already handled priority above)
          this.mapFieldByDefaultId(
            {
              fieldTemplateId: fieldId,
              fieldName: fieldName,
              value: defaultValue,
              dropdownSelections: dropdownSelections.map((ds: any) => ({
                value: ds.value || ds.Value || ds.valueId || ds.id || ds,
              })),
              defaultFieldId: defaultFieldId as any,
              // CRITICAL: Include mediaFiles for attachment fields
              mediaFiles: fieldResponse.mediaFiles || fieldResponse.MediaFiles || fieldResponse.mediaFilesData || [],
            },
            defaultFieldId,
            formState,
            assigneesOptions,
            locationsOptions,
            priorities
          );
        }
        return;
      }

      // If configured field has priority defaultFieldId, handle it specially
      if (configuredField.defaultFieldId && configuredField.defaultFieldId.includes(DefaultFieldIds.Priority)) {
        const priorityValue = this.extractPriorityValue(
          {
            fieldTemplateId: fieldId,
            fieldName: fieldName,
            value: defaultValue,
            dropdownSelections: dropdownSelections.map((ds: any) => ({
              value: ds.value || ds.Value || ds.valueId || ds.id || ds,
            })),
          },
          priorities
        );
        if (priorityValue) {
          let finalPriority = priorityValue;
          if (priorities.length > 0) {
            const matched = priorities.find(p => p.name.toLowerCase() === priorityValue.toLowerCase());
            if (matched) {
              finalPriority = matched.name;
              formState.priority = finalPriority;
              return; // Early return - don't process further
            }
          }
        }
      }

      // Map field based on its type and configuration
      this.mapFieldValue(
        {
          fieldTemplateId: fieldId,
          fieldName: fieldName,
          value: defaultValue,
          dropdownSelections: dropdownSelections.map((ds: any) => ({
            value: ds.value || ds.Value || ds.valueId || ds.id || ds,
          })),
          defaultFieldId: configuredField.defaultFieldId as any,
          // CRITICAL: Include mediaFiles for attachment fields
          mediaFiles: fieldResponse.mediaFiles || fieldResponse.MediaFiles || fieldResponse.mediaFilesData || [],
        },
        configuredField,
        formState,
        assigneesOptions,
        locationsOptions,
        priorities
      );
    });

    // Final priority fallback - if still no priority set, use a reasonable default
    if (!formState.priority && priorities.length > 0) {
      // Try to find "Medium" priority, otherwise use the middle one, otherwise use first
      const mediumPriority = priorities.find(p => p.name.toLowerCase() === 'medium');
      const defaultPriority = mediumPriority || priorities[Math.floor(priorities.length / 2)] || priorities[0];
      
      formState.priority = defaultPriority.name;
    }

    console.log('🔄 Final form state files:', {
      filesCount: formState.files?.length || 0,
      files: formState.files,
      isUploadDocumentComplete: formState.isUploadDocumentComplete,
    });

    return formState;
  }

  /**
   * Maps a field value based on configured field
   */
  private static mapFieldValue(
    fieldResponse: FieldResponse,
    configuredField: ConfiguredField,
    formState: Partial<TicketCreationFormState>,
    assigneesOptions: AssigneeOption[],
    locationsOptions: Array<{ id: string; name: string }>,
    priorities: Array<{ id: string | number; name: string }>
  ): void {
    const defaultFieldId = configuredField.defaultFieldId || '';
    const displayName = configuredField.displayName.toLowerCase();
    const dataTypeName = configuredField.dataTypeName.toLowerCase();

    // Handle by defaultFieldId first (most reliable)
    if (defaultFieldId) {
      this.mapFieldByDefaultId(fieldResponse, defaultFieldId, formState, assigneesOptions, locationsOptions, priorities);
      return;
    }

    // Handle by display name and data type
    if (displayName.includes('priority')) {
      const priorityValue = this.extractPriorityValue(fieldResponse, priorities);
      if (priorityValue) {
        // CRITICAL: Ensure priority value exactly matches one in priorities array
        let finalPriority = priorityValue;
        if (priorities.length > 0) {
          const matched = priorities.find(p => p.name.toLowerCase() === priorityValue.toLowerCase());
          if (matched) {
            finalPriority = matched.name; // Use exact name from priorities array
          }
        }
        // Field response priority is more specific, always use it
        formState.priority = finalPriority;
      }
    } else if (displayName.includes('location')) {
      // Extract multiple locations
      const locationNames = this.extractLocationValues(fieldResponse, locationsOptions);
      if (locationNames.length > 0) {
        formState.selectedLocationRows = locationNames;
        formState.locationInputValue = locationNames[0]; // Set first as input value
      }
    } else if (displayName.includes('assignee') || displayName.includes('assigned to')) {
      const assignees = this.extractAssigneeValues(fieldResponse, assigneesOptions);
      if (assignees.length > 0) formState.assigneeCount = assignees;
    } else if (displayName.includes('summary') || displayName.includes('description')) {
      const value = fieldResponse.value;
      if (value) formState.isDescriptionValue = String(value);
    } else if (displayName.includes('attachment') || displayName.includes('file')) {
      console.log('📎 Processing attachment by display name:', {
        displayName,
        fieldName: configuredField.fieldName,
        hasMediaFiles: !!fieldResponse.mediaFiles,
        mediaFilesCount: fieldResponse.mediaFiles?.length || 0,
        mediaFiles: fieldResponse.mediaFiles,
      });
      
      // Handle file attachments
      if (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0) {
        // Convert media files to a format that FileDropzone can understand
        const existingFiles = fieldResponse.mediaFiles.map((mediaFile: any) => {
          // Create a File-like object that FileDropzone can handle
          const fileObj = {
            name: mediaFile.fileName || 'Unknown File',
            size: mediaFile.fileSize || 0,
            type: mediaFile.mediaType || 'application/octet-stream',
            lastModified: new Date(mediaFile.uploadedAt || Date.now()).getTime(),
            webkitRelativePath: '',
            // Add the existing file URL for display
            existingUrl: mediaFile.fileUrl,
            id: mediaFile.id,
            // Mark as existing file so FileDropzone knows it's already uploaded
            isExisting: true,
            // Add path property that FileDropzone expects
            path: mediaFile.fileName || 'Unknown File',
          };
          
          // Add File-like methods that might be needed
          Object.defineProperty(fileObj, 'stream', {
            value: () => new ReadableStream(),
            writable: false
          });
          
          Object.defineProperty(fileObj, 'text', {
            value: () => Promise.resolve(''),
            writable: false
          });
          
          Object.defineProperty(fileObj, 'arrayBuffer', {
            value: () => Promise.resolve(new ArrayBuffer(0)),
            writable: false
          });
          
          return fileObj;
        });
        
        console.log('✅ Setting attachment files by display name:', existingFiles);
        formState.files = existingFiles as any;
        formState.isUploadDocumentComplete = true;
      } else {
        // For now, mark as uploaded
        formState.isUploadDocumentComplete = true;
      }
    } else {
      // Generic field - store in dynamicFieldValues
      const value = this.extractGenericFieldValue(fieldResponse, configuredField, dataTypeName);
      if (value !== null && value !== undefined) {
        if (!formState.dynamicFieldValues) {
          formState.dynamicFieldValues = {};
        }
        formState.dynamicFieldValues[configuredField.id] = value;
      }
    }
  }

  /**
   * Maps field by defaultFieldId
   */
  private static mapFieldByDefaultId(
    fieldResponse: FieldResponse,
    defaultFieldId: string,
    formState: Partial<TicketCreationFormState>,
    assigneesOptions: AssigneeOption[],
    locationsOptions: Array<{ id: string; name: string }>,
    priorities: Array<{ id: string | number; name: string }>
  ): void {
    if (defaultFieldId.includes(DefaultFieldIds.Summary)) {
      const value = fieldResponse.value;
      if (value) formState.isDescriptionValue = String(value);
    } else if (defaultFieldId.includes(DefaultFieldIds.AssignedTo)) {
      const assignees = this.extractAssigneeValues(fieldResponse, assigneesOptions);
      if (assignees.length > 0) formState.assigneeCount = assignees;
    } else if (defaultFieldId.includes(DefaultFieldIds.Priority)) {
      const priorityValue = this.extractPriorityValue(fieldResponse, priorities);
      if (priorityValue) {
        // CRITICAL: Ensure priority value exactly matches one in priorities array
        let finalPriority = priorityValue;
        if (priorities.length > 0) {
          const matched = priorities.find(p => p.name.toLowerCase() === priorityValue.toLowerCase());
          if (matched) {
            finalPriority = matched.name; // Use exact name from priorities array
          } else {
            finalPriority = priorityValue;
          }
        } else {
          finalPriority = priorityValue;
        }
        formState.priority = finalPriority;
      }
    } else if (defaultFieldId.includes(DefaultFieldIds.PlannedDate)) {
      const dateValue = this.extractDateValue(fieldResponse);
      if (dateValue) {
        formState.isStartDate = dateValue;
      }
    } else if (defaultFieldId.includes(DefaultFieldIds.Locations)) {
      // Extract multiple locations
      const locationNames = this.extractLocationValues(fieldResponse, locationsOptions);
      if (locationNames.length > 0) {
        formState.selectedLocationRows = locationNames;
        formState.locationInputValue = locationNames[0]; // Set first as input value
      }
    } else if (defaultFieldId.includes(DefaultFieldIds.Attachment)) {
      console.log('📎 Processing Attachment field:', {
        fieldTemplateId: fieldResponse.fieldTemplateId,
        hasMediaFiles: !!fieldResponse.mediaFiles,
        mediaFilesCount: fieldResponse.mediaFiles?.length || 0,
        mediaFiles: fieldResponse.mediaFiles,
        value: fieldResponse.value,
      });
      
      // Handle existing attachments
      if (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0) {
        // Convert media files to a format that FileDropzone can understand
        const existingFiles = fieldResponse.mediaFiles.map((mediaFile: any) => {
          // Create a File-like object that FileDropzone can handle
          const fileObj = {
            name: mediaFile.fileName || 'Unknown File',
            size: mediaFile.fileSize || 0,
            type: mediaFile.mediaType || 'application/octet-stream',
            lastModified: new Date(mediaFile.uploadedAt || Date.now()).getTime(),
            webkitRelativePath: '',
            // Add the existing file URL for display
            existingUrl: mediaFile.fileUrl,
            id: mediaFile.id,
            // Mark as existing file so FileDropzone knows it's already uploaded
            isExisting: true,
            // Add path property that FileDropzone expects
            path: mediaFile.fileName || 'Unknown File',
          };
          
          // Add File-like methods that might be needed
          Object.defineProperty(fileObj, 'stream', {
            value: () => new ReadableStream(),
            writable: false
          });
          
          Object.defineProperty(fileObj, 'text', {
            value: () => Promise.resolve(''),
            writable: false
          });
          
          Object.defineProperty(fileObj, 'arrayBuffer', {
            value: () => Promise.resolve(new ArrayBuffer(0)),
            writable: false
          });
          
          return fileObj;
        });
        
        console.log('✅ Setting attachment files in formState.files:', existingFiles);
        // Store in formState.files so DynamicFieldRenderer can access it
        formState.files = existingFiles as any;
        formState.isUploadDocumentComplete = true;
      } else if (fieldResponse.value) {
        // If there's a value but no mediaFiles, just mark as uploaded
        formState.isUploadDocumentComplete = true;
      }
    }
  }

  /**
   * Extracts priority value from field response
   * IMPORTANT: Returns the EXACT priority name that exists in the priorities array
   * This ensures ToggleButtonGroup can match it correctly
   */
  private static extractPriorityValue(fieldResponse: FieldResponse, priorities: Array<{ id: string | number; name: string }>): string {
    
    // Try dropdown selections first (most reliable - contains ID)
    // Backend format: dropdownSelections[0] = { Value: "3", DisplayText: "High", Id: Guid }
    if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
      const firstSelection = fieldResponse.dropdownSelections[0] as any;
      // Backend uses PascalCase: Value (ID) and DisplayText (name)
      // But TypeScript type uses camelCase, so check both
      const priorityIdStr = String((firstSelection as any).Value || (firstSelection as any).value || firstSelection.value || '');
      const displayText = String((firstSelection as any).DisplayText || (firstSelection as any).displayText || '');

      // Strategy 1: Try matching by ID first (backend Value = priority ID as string)
      if (priorityIdStr) {
        const priority = priorities.find(p => String(p.id) === priorityIdStr);
        if (priority) {
          return priority.name; // Return exact name from priorities array
        }
      }

      // Strategy 2: If ID match fails, use DisplayText (backend sends "High" here)
      if (displayText) {
        // Try exact case-insensitive match
        const priorityByName = priorities.find(p => p.name.toLowerCase() === displayText.toLowerCase());
        if (priorityByName) {
          return priorityByName.name;
        }

        // Try with "Priority" suffix removed (in case backend sends "High Priority")
        const displayTextTrimmed = displayText
          .toLowerCase()
          .replace(/\s*priority\s*/gi, '')
          .trim();
        const priorityByNameTrimmed = priorities.find(p => p.name.toLowerCase() === displayTextTrimmed);
        if (priorityByNameTrimmed) {
          return priorityByNameTrimmed.name;
        }
      }
    }

    // Try direct value (could be ID or name)
    if (fieldResponse.value !== null && fieldResponse.value !== undefined) {
      const valueStr = String(fieldResponse.value).trim();

      // Try exact ID match first
      const priorityById = priorities.find(p => String(p.id) === valueStr);
      if (priorityById) {
        return priorityById.name; // Return exact name from priorities array
      }

      // Try case-insensitive name match - return EXACT name from array
      const priorityByName = priorities.find(p => p.name.toLowerCase() === valueStr.toLowerCase());
      if (priorityByName) {
        return priorityByName.name; // Return exact name from priorities array
      }

      // Return empty string to indicate failure rather than wrong value
      // This ensures we don't set a priority that won't match ToggleButtonGroup
      return '';
    }

    return '';
  }

  /**
   * Extracts location values from field response (handles multiple locations)
   * Returns array of location names
   */
  private static extractLocationValues(fieldResponse: FieldResponse, locationsOptions: Array<{ id: string; name: string }>): string[] {
    const locationNames: string[] = [];

    // Try dropdown selections first (multiple locations)
    if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
      fieldResponse.dropdownSelections.forEach((sel: any) => {
        const locationId = String(sel.value || sel);
        const location = locationsOptions.find(l => l.id === locationId);
        if (location && !locationNames.includes(location.name)) {
          locationNames.push(location.name);
        } else if (!location && !locationNames.includes(locationId)) {
          // If we can't find by ID, try to keep the ID as fallback
          locationNames.push(locationId);
        }
      });
    }

    // Try direct value (single location or comma-separated)
    if (fieldResponse.value && locationNames.length === 0) {
      const valueStr = String(fieldResponse.value);
      // Check if it's comma-separated
      if (valueStr.includes(',')) {
        const parts = valueStr
          .split(',')
          .map(p => p.trim())
          .filter(Boolean);
        parts.forEach(part => {
          const location = locationsOptions.find(l => l.id === part || l.name === part);
          if (location && !locationNames.includes(location.name)) {
            locationNames.push(location.name);
          } else if (!location && !locationNames.includes(part)) {
            locationNames.push(part);
          }
        });
      } else {
        // Single location
        const location = locationsOptions.find(l => l.id === valueStr || l.name === valueStr);
        if (location) {
          locationNames.push(location.name);
        } else {
          locationNames.push(valueStr);
        }
      }
    }

    return locationNames;
  }

  /**
   * Extracts location value from field response (single location - kept for backward compatibility)
   */
  private static extractLocationValue(fieldResponse: FieldResponse, locationsOptions: Array<{ id: string; name: string }>): string {
    const locations = this.extractLocationValues(fieldResponse, locationsOptions);
    return locations.length > 0 ? locations[0] : '';
  }

  /**
   * Extracts assignee values from field response
   */
  private static extractAssigneeValues(fieldResponse: FieldResponse, assigneesOptions: AssigneeOption[]): AssigneeOption[] {
    const assignees: AssigneeOption[] = [];

    // Try dropdown selections first
    if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
      fieldResponse.dropdownSelections.forEach(sel => {
        const assigneeId = String(sel.value);
        const assignee = assigneesOptions.find(a => a.id === assigneeId);
        if (assignee) assignees.push(assignee);
      });
    }

    return assignees;
  }

  /**
   * Extracts date value from field response
   */
  private static extractDateValue(fieldResponse: FieldResponse | { value?: any }): any {
    const value = fieldResponse.value;
    
    if (!value) {
      return null;
    }

    if (typeof value === 'string') {
      const parsed = dayjs(value);
      return parsed.isValid() ? parsed : null; // Return Dayjs object, not Date
    }

    // Check if it's already a Dayjs object
    if (value && typeof value === 'object' && 'isValid' in value && typeof value.isValid === 'function') {
      return value.isValid() ? value : null;
    }

    // Check if it's a Date object - convert to Dayjs
    if (value && typeof value === 'object' && Object.prototype.toString.call(value) === '[object Date]') {
      const dayjsDate = dayjs(value as Date);
      return dayjsDate.isValid() ? dayjsDate : null;
    }

    return null;
  }

  /**
   * Extracts generic field value based on data type
   * For dropdown fields, maps IDs to displayText to match UI expectations
   */
  private static extractGenericFieldValue(fieldResponse: FieldResponse, configuredField: ConfiguredField, dataTypeName: string): any {
    // For dropdown/multiselect, map IDs to displayText (UI expects displayText, not IDs)
    if (dataTypeName === 'dropdown' || dataTypeName === 'multiselect') {
      if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
        const dropdownGroup = configuredField.dropdownGroup;
        const candidates = dropdownGroup?.values || [];

        // Map each selection ID to its displayText
        const displayTexts = fieldResponse.dropdownSelections
          .map((sel: any) => {
            const selectionId = String((sel as any).Value || (sel as any).value || sel.value || '');
            const displayTextFromBackend = String((sel as any).DisplayText || (sel as any).displayText || '');

            // First, try to find by ID in dropdownGroup
            const candidate = candidates.find(
              c => String(c.id) === selectionId || String(c.value) === selectionId || String(c.id).toLowerCase() === selectionId.toLowerCase()
            );
            if (candidate?.displayText) {
              return candidate.displayText;
            }

            // If we have DisplayText from backend, try to match it exactly
            if (displayTextFromBackend) {
              const match = candidates.find(
                c => c.displayText?.toLowerCase() === displayTextFromBackend.toLowerCase() || c.value?.toLowerCase() === displayTextFromBackend.toLowerCase()
              );
              if (match?.displayText) {
                return match.displayText;
              }
              // If no match in candidates but backend sent DisplayText, use it as-is
              return displayTextFromBackend;
            }

            // Fallback: return ID if we can't map it
            return selectionId;
          })
          .filter(Boolean);

        // Return single value for dropdown, array for multiselect
        return dataTypeName === 'multiselect' ? displayTexts : displayTexts[0] || null;
      }
      // Fallback to direct value if no dropdownSelections
      return fieldResponse.value;
    }

    // For dates, return Dayjs object
    if (dataTypeName === 'date' || dataTypeName === 'datetime') {
      return this.extractDateValue(fieldResponse);
    }

    // For other types, return direct value
    return fieldResponse.value;
  }

  /**
   * Checks if the form is ready for submission
   */
  public isReadyForSubmission(): boolean {
    const validation = this.validate();
    return validation.isValid && !this.formState.buttonLoading;
  }

  /**
   * Gets a summary of the ticket being edited
   */
  public getTicketSummary(): string {
    const type = this.formState.selectedTicketType[0] || 'Unknown';
    const workflow = this.formState.selectedTicketForm[0] || 'Unknown';
    const assigneeCount = this.formState.assigneeCount.length;

    return `${type} - ${workflow} (${assigneeCount} assignee${assigneeCount !== 1 ? 's' : ''})`;
  }
}
