import React from 'react';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import {
  TableRow,
  TableCell,
  TextField,
  Autocomplete,
  ToggleButtonGroup,
  ToggleButton,
  Stack,
  Switch,
  Chip,
  Avatar,
  AvatarGroup,
  Tooltip,
  Box,
  Typography,
  LinearProgress,
  CircularProgress,
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import {
  ConfiguredField,
  TicketCreationFormState,
  AssigneeOption,
  DefaultFieldIds,
  InitialDropdownOption,
} from '@/types/tickets';
import { DataTypeEnum } from '@/types/dataTypeEnum';

type DynamicFieldValue = string | string[] | AssigneeOption[] | File[] | Dayjs | Date | null;

interface DynamicFieldRendererProps {
  field: ConfiguredField;
  formState: TicketCreationFormState;
  onFieldChange: (fieldId: string, value: DynamicFieldValue, opts?: { isSummary?: boolean }) => void;
  onPriorityChange: (event: React.MouseEvent<HTMLElement>, newPriority: string) => void;
  onLocationInputChange: (event: React.SyntheticEvent, newInputValue: string) => void;
  onAssigneeChange: (event: React.SyntheticEvent, newValue: AssigneeOption[] | null) => void;
  fetchAssignees: (search: string) => void;
  onFilesDrop: (newFiles: File[], fieldId?: string) => void;
  onFileRemove: (file: File, fieldId?: string) => void;
  onFilesRemoveAll: (fieldId?: string) => void;
  onUploadStart: () => void;
  fetchLocations: (search: string) => void;
  generateAvatarInitials: (name: string) => string;
  avatarBackgroundColors: Array<{ id: string; color: string }>;
  updateFormState: (updates: Partial<TicketCreationFormState>) => void;
  /** When true, component is used from the Edit Ticket slider (data preloaded from API) */
  isEditMode?: boolean;
  /** Called when a field is touched by the user (for dirty tracking in create mode) */
  onFieldTouched?: (fieldId: string) => void;
}

const normalizeInitialOptions = (field: ConfiguredField): InitialDropdownOption[] => {
  return field.initialOptions ?? field.InitialOptions ?? [];
};

// Helper function to convert hex to rgba with opacity
const hexToRgba = (hex: string, opacity: number): string => {
  if (!hex) return '#e6e6e6';
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return hex;
  const r = parseInt(result[1], 16);
  const g = parseInt(result[2], 16);
  const b = parseInt(result[3], 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

export const DynamicFieldRenderer: React.FC<DynamicFieldRendererProps> = ({
  field,
  formState,
  onFieldChange,
  onPriorityChange,
  onLocationInputChange,
  onAssigneeChange,
  fetchAssignees,
  onFilesDrop,
  onFileRemove,
  onFilesRemoveAll,
  onUploadStart,
  fetchLocations,
  generateAvatarInitials,
  avatarBackgroundColors,
  updateFormState,
  isEditMode = false,
  onFieldTouched,
}) => {
  const fieldKey = `field_${field.id}`;
  const isReadOnly = Boolean(field.isReadOnly);

  // Derive flags from defaultFieldId primarily (server canonical IDs)
  const defaultId = field.defaultFieldId || '';
  const isSummary = defaultId === DefaultFieldIds.Summary;
  const isAssignee = defaultId === DefaultFieldIds.AssignedTo;
  const isPriority = defaultId === DefaultFieldIds.Priority;
  const isPlannedDate = defaultId === DefaultFieldIds.PlannedDate;
  const isLocation = defaultId === DefaultFieldIds.Locations;
  const isAttachment = defaultId === DefaultFieldIds.Attachment;
  // Note: avoid name-based inference; rely on DefaultFieldIds/DATA_TYPES only

  const today = React.useMemo(() => dayjs().startOf('day'), []);
  const plannedDateValue = isPlannedDate ? formState.isStartDate : null;
  
  // Track initial planned date value to detect if user changed it (for edit mode)
  // This ref stores the value that was loaded when the component first mounted (for edit mode)
  const initialPlannedDateRef = React.useRef<Dayjs | Date | null>(null);
  const hasUserChangedDateRef = React.useRef<boolean>(false);
  
  React.useEffect(() => {
    // Store initial value when component first loads with a planned date
    // This happens when editing an existing ticket with a planned date
    if (isPlannedDate && plannedDateValue && initialPlannedDateRef.current === null) {
      initialPlannedDateRef.current = plannedDateValue;
      hasUserChangedDateRef.current = false;
    }
  }, [isPlannedDate, plannedDateValue]);
  
  // Reset when planned date is cleared
  React.useEffect(() => {
    if (isPlannedDate && !plannedDateValue) {
      initialPlannedDateRef.current = null;
      hasUserChangedDateRef.current = false;
    }
  }, [isPlannedDate, plannedDateValue]);
  
  // Only show validation error if:
  // 1. The date is in the past AND
  // 2. For create mode: always validate
  //    For edit mode: only validate if user changed the date from the initial value
  const isPlannedDateInPast = React.useMemo(() => {
    if (!isPlannedDate || !plannedDateValue) return false;
    const parsed = dayjs(plannedDateValue);
    const isInPast = parsed.isValid() && parsed.isBefore(today, 'day');
    
    if (!isInPast) return false;
    
    // CREATE mode (new ticket): validate whenever in past
    if (!isEditMode) {
      return true;
    }

    // EDIT mode: only show error if user actually changed the date from initial API value
    return hasUserChangedDateRef.current;
  }, [isPlannedDate, plannedDateValue, today, isEditMode]);

  const fieldInitialOptions = normalizeInitialOptions(field);

  // Extract initial location names from field.initialOptions
  const initialLocationNames = React.useMemo(() => {
    if (isLocation && fieldInitialOptions.length > 0) {
      return fieldInitialOptions.map(opt => opt.label || opt.value);
    }
    return [];
  }, [isLocation, fieldInitialOptions]);

  // Extract initial assignees from field.initialOptions
  const initialAssignees = React.useMemo(() => {
    if (isAssignee && fieldInitialOptions.length > 0) {
      return fieldInitialOptions.map(opt => ({
        id: opt.value,
        name: opt.label || opt.value,
        email: undefined,
      }));
    }
    return [];
  }, [isAssignee, fieldInitialOptions]);

  // Extract initial custom dropdown options from field.initialOptions
  const initialCustomDropdownOptions = React.useMemo(() => {
    // For custom dropdowns (not assignee, not location), extract from initialOptions
    if (!isAssignee && !isLocation && !isPriority && fieldInitialOptions.length > 0) {
      return fieldInitialOptions.map(opt => opt.label || opt.value);
    }
    return [];
  }, [isAssignee, isLocation, isPriority, fieldInitialOptions]);

  // Combine initial location values with fetched options
  const allLocationOptions = React.useMemo(() => {
    if (!isLocation) return [];
    const existing = new Set(formState.locationsOptions);
    const merged = [...formState.locationsOptions];
    initialLocationNames.forEach(name => {
      if (!existing.has(name)) {
        merged.push(name);
      }
    });
    return merged;
  }, [isLocation, formState.locationsOptions, initialLocationNames]);

  // Use assignees from form state directly (hook manages initial vs search results)
  const allAssigneeOptions = React.useMemo(() => {
    if (!isAssignee) return [];
    // formState.assigneesOptions already contains the correct data:
    // - Initial assignees when no search
    // - Search results when searching
    return formState.assigneesOptions;
  }, [isAssignee, formState.assigneesOptions]);

  // Combine initial custom dropdown options with dropdownGroup.values
  const allCustomDropdownOptions = React.useMemo(() => {
    // Only for custom dropdowns (not assignee, not location, not priority)
    if (isAssignee || isLocation || isPriority) return [];
    
    // Get existing options from dropdownGroup.values
    const existingOptions = field.dropdownGroup?.values?.map(v => v.displayText || v.value) || [];
    const existingSet = new Set(existingOptions);
    
    // Merge initial options with existing options
    const merged = [...existingOptions];
    initialCustomDropdownOptions.forEach(option => {
      if (!existingSet.has(option)) {
        merged.push(option);
      }
    });
    
    return merged;
  }, [isAssignee, isLocation, isPriority, field.dropdownGroup?.values, initialCustomDropdownOptions]);

  const getFieldValue = (): DynamicFieldValue => {
    // Special mappings via flags (system fields with DefaultFieldIds)
    if (isPriority) return formState.priority;
    if (isLocation) return formState.locationInputValue;
    if (isAssignee) return formState.assigneeCount;
    if (isAttachment) return formState.files;
    if (isSummary) return formState.isDescriptionValue;
    if (isPlannedDate) return formState.isStartDate;

    // For custom fields (without DefaultFieldIds), check dynamicFieldValues
    const dynamicValue = formState.dynamicFieldValues[field.id];
    if (dynamicValue !== undefined) {
      return dynamicValue;
    }

    // Return default values based on DataTypeEnum
    const dataTypeId = field.dataTypeId;
    
    // DATE: date only fields
    if (dataTypeId === DataTypeEnum.Date) {
      return null; // Let DatePicker handle empty state
    }
    
    // TIME: datetime fields
    if (dataTypeId === DataTypeEnum.DateTime) {
      return null; // Let DateTimePicker handle empty state
    }
    
    // DROPDOWN: dropdown fields (single-select custom dropdowns)
    if (dataTypeId === DataTypeEnum.Dropdown) {
      return null; // Autocomplete handles null
    }
    
    // NUMBER-like: numeric fields (Decimal, WholeNumber, coordinates)
    if (
      dataTypeId === DataTypeEnum.Decimal ||
      dataTypeId === DataTypeEnum.WholeNumber ||
      dataTypeId === DataTypeEnum.Longitude ||
      dataTypeId === DataTypeEnum.Latitude
    ) {
      return '';
    }
    
    // EMAIL, PHONE, TEXT-like: string fields
    if (
      dataTypeId === DataTypeEnum.Email ||
      dataTypeId === DataTypeEnum.PhoneNumber ||
      dataTypeId === DataTypeEnum.Text ||
      dataTypeId === DataTypeEnum.Notes ||
      dataTypeId === DataTypeEnum.BarCode
    ) {
      return '';
    }
    
    // DOCUMENT / MEDIA: handled separately via files
    // For custom Document fields, check dynamicFieldValues first
    if (
      dataTypeId === DataTypeEnum.Document ||
      dataTypeId === DataTypeEnum.Image ||
      dataTypeId === DataTypeEnum.Media
    ) {
      // If it's a custom Document field (not system Attachment), check dynamicFieldValues
      if (!isAttachment) {
        const customFiles = formState.dynamicFieldValues[field.id];
        if (Array.isArray(customFiles)) {
          return customFiles;
        }
      }
      // For system Attachment or if no custom files found, return empty array
      return [];
    }

    // Default: return empty string
    return '';
  };

  const handleFieldValueChange = (value: DynamicFieldValue, opts?: { isSummary?: boolean }) => {
    onFieldTouched?.(field.id);
    onFieldChange(field.id, value, opts);
  };

  // Note: Attachment/image/document and Summary are handled inside the switch based on dataTypeId/name

  // Helper to resolve DataTypeEnum from field configuration
  // Uses DataTypeEnum constants from dataTypeEnum.ts
  // NOTE: dataTypeName is user-configurable and can be anything, so we ONLY use dataTypeId
  const resolveDataTypeId = (): number => {
    // Primary: Use dataTypeId if provided (source of truth from backend)
    if (typeof field.dataTypeId === 'number') {
      return field.dataTypeId;
    }

    // Special system fields: Use defaultFieldId for system fields
    if (isAttachment || defaultId === DefaultFieldIds.Attachment) {
      return DataTypeEnum.Document;
    }

    // If field has dropdownGroup, it's a dropdown (for backward compatibility)
    if (field.dropdownGroup?.values && field.dropdownGroup.values.length > 0) {
      return DataTypeEnum.Dropdown;
    }

    // Default: Treat unknown/missing types as TEXT
    // Do NOT infer from dataTypeName as it's user-configurable and unreliable
    return DataTypeEnum.Text;
  };

  // Render based on DataTypeEnum constants
  const resolvedTypeId = resolveDataTypeId();
  switch (resolvedTypeId) {
    case DataTypeEnum.Text:
    case DataTypeEnum.Notes: {
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
            {isReadOnly && (
              <Tooltip title='This field is read-only field. No changes can happen on it.'>
                <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
              </Tooltip>
            )}
          </TableCell>
          <TableCell>
            <TextField
              placeholder={isSummary ? `Add ${field.displayName}` : field.displayName}
              fullWidth
              className={isSummary ? 'no-label-textarea-field' : undefined}
              multiline={isSummary}
              disabled={isReadOnly}
              // rows={isSummary ? 3 : 1}
              value={isSummary ? formState.isDescriptionValue : getFieldValue()}
              onChange={e => handleFieldValueChange(e.target.value, { isSummary: isSummary })}
              inputProps={isSummary ? { maxLength: formState.isMaxLength } : undefined}
              sx={{
                flexGrow: 1,
                '&.MuiTextField-root .MuiInputBase-root:hover': { borderColor: 'neutral.200' },
                '& .MuiFormLabel-asterisk': { color: 'error.main' },
                '& .MuiInputBase-root': { overflow: 'hidden' },
                '& .MuiFilledInput-input': {
                  paddingTop: !isSummary ? '16px !important' : undefined,
                  paddingBottom: !isSummary ? '14px !important' : undefined,
                },
              }}
            />
            {isSummary && (
              <div
                style={{
                  textAlign: 'right',
                  margin: '5px 10px -10px auto',
                  fontSize: '0.75em',
                  fontWeight: 300,
                }}
              >
                {`${formState.isDescriptionValue.length}/${formState.isMaxLength}`}
              </div>
            )}
          </TableCell>
        </TableRow>
      );
    }

    case DataTypeEnum.Date:
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
            {isReadOnly && (
              <Tooltip title='This field is read-only field. No changes can happen on it.'>
                <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
              </Tooltip>
            )}
          </TableCell>
          <TableCell>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                className='no-label-date-field'
                sx={{ width: '100%' }}
                value={getFieldValue() as Dayjs | null}
                disablePast
                minDate={today}
                disabled={isReadOnly}
                onChange={newValue => {
                  onFieldTouched?.(field.id);
                  // Only use updateFormState for PlannedDate (system field)
                  // Custom date fields use handleFieldValueChange
                  if (isPlannedDate) {
                    // Mark that the user has changed the date (for validation purposes)
                    if (initialPlannedDateRef.current !== null) {
                      // We're in edit mode - check if the value actually changed
                      const initialParsed = dayjs(initialPlannedDateRef.current);
                      const newParsed = dayjs(newValue);
                      if (!initialParsed.isSame(newParsed, 'day')) {
                        hasUserChangedDateRef.current = true;
                      }
                    }
                    updateFormState({ isStartDate: newValue });
                  } else {
                    // Custom date field - store in dynamicFieldValues
                    handleFieldValueChange(newValue);
                  }
                }}
                slotProps={{
                  textField: {
                    placeholder: `Select ${field.displayName}`,
                    error: isPlannedDateInPast,
                    helperText: isPlannedDateInPast ? 'Planned Date cannot be earlier than today' : undefined,
                  },
                }}
              />
            </LocalizationProvider>
          </TableCell>
        </TableRow>
      );

    case DataTypeEnum.DateTime:
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
            {isReadOnly && (
              <Tooltip title='This field is read-only field. No changes can happen on it.'>
                <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
              </Tooltip>
            )}
          </TableCell>
          <TableCell>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                sx={{ width: '100%' }}
                className='no-label-date-field'
                value={getFieldValue() as Dayjs | null}
                minDate={today}
                disabled={isReadOnly}
                onChange={newValue => {
                  onFieldTouched?.(field.id);
                  // Only use updateFormState for PlannedDate (system field)
                  // Custom datetime fields use handleFieldValueChange
                  if (isPlannedDate) {
                    // Mark that the user has changed the date (for validation purposes)
                    if (initialPlannedDateRef.current !== null) {
                      // We're in edit mode - check if the value actually changed
                      const initialParsed = dayjs(initialPlannedDateRef.current);
                      const newParsed = dayjs(newValue);
                      if (!initialParsed.isSame(newParsed, 'day')) {
                        hasUserChangedDateRef.current = true;
                      }
                    }
                    updateFormState({ isStartDate: newValue });
                  } else {
                    // Custom datetime field - store in dynamicFieldValues
                    handleFieldValueChange(newValue);
                  }
                }}
                slotProps={{
                  textField: {
                    placeholder: `Select ${field.displayName}`,
                    error: isPlannedDateInPast,
                    helperText: isPlannedDateInPast ? 'Planned Date cannot be earlier than today' : undefined,
                  },
                }}
              />
            </LocalizationProvider>
          </TableCell>
        </TableRow>
      );

    case DataTypeEnum.Dropdown:
      // Special handling for Priority fields
      if (isPriority) {
        const priorityOptions = formState.priorityOptions || [];
        const currentPriority = formState.priority;

        // Sort priorities by sortOrder if available, otherwise maintain original order
        const sortedPriorities = [...priorityOptions].sort((a, b) => {
          const sortA = a.sortOrder ?? a.priorityId ?? a.id;
          const sortB = b.sortOrder ?? b.priorityId ?? b.id;
          if (typeof sortA === 'number' && typeof sortB === 'number') {
            return sortA - sortB;
          }
          return String(sortA).localeCompare(String(sortB));
        });

        return (
          <TableRow key={fieldKey}>
            <TableCell>
              {field.displayName}
              {field.isRequired && <sup className='required-asterisk'>*</sup>}
              {isReadOnly && (
                <Tooltip title='This field is read-only field. No changes can happen on it.'>
                  <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
                </Tooltip>
              )}
            </TableCell>
            <TableCell>
              <ToggleButtonGroup value={currentPriority} exclusive onChange={(e, v) => { onFieldTouched?.(field.id); onPriorityChange(e, v); }} aria-label='Priority' sx={{ height: '42px' }} disabled={isReadOnly}>
                {sortedPriorities.length > 0
                  ? sortedPriorities.map(priority => {
                      const priorityId = String(priority.priorityId ?? priority.id);
                      const displayName = priority.displayName || priority.name;
                      const colorCode = priority.colorCode;
                      // Use case-insensitive comparison to handle any case mismatches
                      const isSelected = currentPriority && priority.name && currentPriority.toLowerCase() === priority.name.toLowerCase();

                      return (
                        <ToggleButton
                          key={priorityId}
                          value={priority.name}
                          disabled={isReadOnly}
                          sx={{
                            textTransform: 'none',
                            backgroundColor: isSelected && colorCode ? hexToRgba(colorCode, 0.3) : 'transparent',
                            color: 'inherit',
                            '&:hover': {
                              backgroundColor: colorCode ? hexToRgba(colorCode, 0.1) : '#e6e6e6',
                              color: colorCode ? colorCode : 'inherit',
                            },
                            '&.Mui-selected': {
                              backgroundColor: colorCode ? hexToRgba(colorCode, 0.2) : '#e6e6e6',
                              color: colorCode ? colorCode : 'inherit',
                              '&:hover': {
                                backgroundColor: colorCode ? hexToRgba(colorCode, 0.2) : '#e6e6e6',
                                color: colorCode ? colorCode : 'inherit',
                              },
                            },
                          }}
                        >
                          {displayName}
                        </ToggleButton>
                      );
                    })
                  : // Fallback if no priority options available
                    ['Low', 'Medium', 'High', 'Critical'].map(p => (
                      <ToggleButton key={p} sx={{ textTransform: 'none', backgroundColor: '#e6e6e6' }} value={p.toLowerCase()} disabled={isReadOnly}>
                        {p}
                      </ToggleButton>
                    ))}
              </ToggleButtonGroup>
            </TableCell>
          </TableRow>
        );
      }

      // Special handling for Location fields
      if (isLocation) {
        return (
          <TableRow key={fieldKey}>
            <TableCell>
              {field.displayName}
              {field.isRequired && <sup className='required-asterisk'>*</sup>}
              {isReadOnly && (
                <Tooltip title='This field is read-only field. No changes can happen on it.'>
                  <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
                </Tooltip>
              )}
            </TableCell>
            <TableCell>
              <Stack flexDirection='row' gap={2} alignItems='center' justifyContent='space-between'>
                <Stack sx={{ width: '100%' }}>
                  <Autocomplete
                    className='no-label-autocomplete-field'
                    multiple
                    disableCloseOnSelect
                    disabled={isReadOnly}
                    value={formState.selectedLocationRows}
                    options={allLocationOptions}
                    loading={formState.locationsLoading}
                    openOnFocus
                    onInputChange={(event, value, reason) => {
                      // Only fetch if user is actually typing (not just focusing)
                      if (reason === 'input' && value.trim()) {
                        onLocationInputChange(event, value);
                      }
                    }}
                    onChange={(_, newValue) => { onFieldTouched?.(field.id); updateFormState({ selectedLocationRows: (newValue || []) as string[] }); }}
                    renderTags={() => null}
                    renderInput={params => <TextField {...params} placeholder='Select Location(s)' required={field.isRequired} />}
                  />
                  {formState.selectedLocationRows.length > 0 && (
                    <Stack direction='row' my={2} gap={1} flexWrap='wrap'>
                      {formState.selectedLocationRows.map(loc => (
                        <Chip
                          sx={{ fontSize: '14px', height: '24px', backgroundColor: 'primary.light', color: 'primary.main' }}
                          key={loc}
                          label={loc}
                          size='small'
                          onDelete={isReadOnly ? undefined : () => updateFormState({ selectedLocationRows: formState.selectedLocationRows.filter(l => l !== loc) })}
                        />
                      ))}
                      <Chip
                        sx={{ fontSize: '14px', height: '24px' }}
                        label='Clear All'
                        size='small'
                        onClick={isReadOnly ? undefined : () => updateFormState({ selectedLocationRows: [] })}
                        disabled={isReadOnly}
                        variant='outlined'
                      />
                    </Stack>
                  )}
                </Stack>
              </Stack>
            </TableCell>
          </TableRow>
        );
      }

      // Special handling for Assignee fields
      if (isAssignee) {
        return (
          <TableRow key={fieldKey}>
            <TableCell>
              {field.displayName}
              {field.isRequired && <sup className='required-asterisk'>*</sup>}
              {isReadOnly && (
                <Tooltip title='This field is read-only field. No changes can happen on it.'>
                  <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
                </Tooltip>
              )}
            </TableCell>
            <TableCell>
              <Stack direction='row' gap={2} className='autocompleteStack'>
                <Stack direction='row' alignItems='center' gap={1}>
                  <Autocomplete
                    className='selectAssigneeAutocomplete'
                    multiple
                    disabled={isReadOnly}
                    options={allAssigneeOptions}
                    loading={formState.assigneesLoading}
                    sx={{ width: '100%' }}
                    openOnFocus
                    getOptionLabel={(user: AssigneeOption) => user.name}
                    value={formState.assigneeCount}
                    onChange={(e, v) => { onFieldTouched?.(field.id); onAssigneeChange(e, v); }}
                    onInputChange={(event, value, reason) => {
                      // Update input value state
                      updateFormState({ assigneeInputValue: value });
                      // Fetch when user types
                      if (reason === 'input') {
                        fetchAssignees(value);
                      }
                    }}
                    inputValue={formState.assigneeInputValue || ''}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    filterSelectedOptions
                    noOptionsText={(formState.assigneeInputValue?.length || 0) < 2 ? 'Type at least 2 characters to search' : (formState.assigneesLoading ? 'Loading...' : 'No assignees found')}
                    renderOption={(props, option) => (
                      <li {...props} key={option.id}>
                        {option.name}
                      </li>
                    )}
                    renderInput={params => (
                      <TextField
                        {...params}
                        placeholder={formState.assigneeCount.length === 0 ? 'Select Assignee' : ''}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {formState.assigneesLoading ? <CircularProgress color='inherit' size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                    renderTags={(value, getTagProps) => (
                      <div style={{ display: 'flex', alignItems: 'center' }} className='avatarContainer'>
                        {formState.assigneeCount.length > 3 ? (
                          <AvatarGroup max={6}>
                            {value.map((user, index) => (
                              <Tooltip title={user.name} key={index}>
                                <Avatar
                                  sx={{
                                    width: 24,
                                    height: 24,
                                    marginRight: '0 !important',
                                    backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
                                  }}
                                >
                                  {generateAvatarInitials(user.name)}
                                </Avatar>
                              </Tooltip>
                            ))}
                          </AvatarGroup>
                        ) : (
                          value.map((user, index) => (
                            <Stack mr={2} flexDirection={'row'} alignItems={'center'} key={index}>
                              <Avatar
                                sx={{
                                  width: 24,
                                  height: 24,
                                  marginRight: '6px !important',
                                  backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
                                }}
                              >
                                {generateAvatarInitials(user.name)}
                              </Avatar>
                              {user.name}
                            </Stack>
                          ))
                        )}
                      </div>
                    )}
                  />
                </Stack>
              </Stack>
            </TableCell>
          </TableRow>
        );
      }

      // Default dropdown for custom fields (not assignee, location, or priority)
      // Use initialOptions from API and merge with dropdownGroup.values
      // Check if this is a single-select dropdown (maxDropdownSelections === 1 or undefined/null)
      const maxSelections = field?.maxDropdownSelections;
      const isSingleSelect = maxSelections === 1 || maxSelections === undefined || maxSelections === null;
      
      const fieldValue = getFieldValue() as string | string[] | null;
      const normalizedValue = isSingleSelect
        ? (Array.isArray(fieldValue) ? fieldValue[0] || null : fieldValue)
        : (Array.isArray(fieldValue) ? fieldValue : fieldValue ? [fieldValue] : []);
      
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
            {isReadOnly && (
              <Tooltip title='This field is read-only field. No changes can happen on it.'>
                <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
              </Tooltip>
            )}
          </TableCell>
          <TableCell>
            <Autocomplete
              className='no-label-autocomplete-field'
              fullWidth
              disabled={isReadOnly}
              multiple={!isSingleSelect}
              options={allCustomDropdownOptions}
              value={normalizedValue}
              onChange={(_, newValue) => {
                const valueToStore = isSingleSelect
                  ? (Array.isArray(newValue) ? (newValue[0] as string) || null : (newValue as string | null))
                  : (newValue as string[]);
                handleFieldValueChange(valueToStore);
              }}
              openOnFocus
              renderInput={params => <TextField {...params} placeholder={`Select ${field.displayName}`} required={field.isRequired} />}
              sx={{
                '& .MuiFilledInput-root': {
                  pt: 1,
                  pb: 0,
                },
                '& .MuiInputBase-input': { marginTop: '8px' },
              }}
            />
          </TableCell>
        </TableRow>
      );

    case DataTypeEnum.Document:
      // Check if this is the system Attachment field or a custom Document field
      const isSystemAttachment = isAttachment;
      // For custom Document fields, get files from dynamicFieldValues
      // For system Attachment field, use formState.files
      const fieldFiles = isSystemAttachment
        ? formState.files
        : ((getFieldValue() || []) as File[]);
      
      return (
        <TableRow key={fieldKey}>
          <TableCell className='longHeight-Attachmentlabel'>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
            {isReadOnly && (
              <Tooltip title='This field is read-only field. No changes can happen on it.'>
                <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
              </Tooltip>
            )}
          </TableCell>
          <TableCell>
            <FileDropzone
              accept={{ 'image/*, document/*': [] }}
              caption='Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB'
              files={fieldFiles}
              disabled={isReadOnly}
              onDrop={(newFiles) => { onFieldTouched?.(field.id); onFilesDrop(newFiles, isSystemAttachment ? undefined : field.id); }}
              onRemove={(file) => onFileRemove(file, isSystemAttachment ? undefined : field.id)}
              onRemoveAll={() => onFilesRemoveAll(isSystemAttachment ? undefined : field.id)}
              onUpload={onUploadStart}
              uploadDone={formState.isUploadDocumentComplete}
            />
            {formState.showProgress && (
              <Stack mt={1} gap={0.5} flexDirection={'row'} alignItems={'center'}>
                <Box sx={{ width: '100%', mr: 1 }}>
                  <LinearProgress variant='determinate' value={formState.progress} />
                </Box>
                <Box sx={{ minWidth: 35 }}>
                  <Typography variant='body2' color='text.secondary'>
                    {`${Math.round(formState.progress)}%`}
                  </Typography>
                </Box>
              </Stack>
            )}
          </TableCell>
        </TableRow>
      );

    case DataTypeEnum.Decimal:
    case DataTypeEnum.WholeNumber:
    case DataTypeEnum.Longitude:
    case DataTypeEnum.Latitude:
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
            {isReadOnly && (
              <Tooltip title='This field is read-only field. No changes can happen on it.'>
                <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
              </Tooltip>
            )}
          </TableCell>
          <TableCell>
            <TextField
              type='number'
              placeholder={field.displayName}
              fullWidth
              disabled={isReadOnly}
              value={getFieldValue()}
              onChange={e => handleFieldValueChange(e.target.value)}
              sx={{
                flexGrow: 1,
                '&.MuiTextField-root .MuiInputBase-root:hover': {
                  borderColor: 'neutral.200',
                },
                '& .MuiFormLabel-asterisk': {
                  color: 'error.main',
                },
                '& .MuiInputBase-root': {
                  overflow: 'hidden',
                },
                '& .MuiFilledInput-input': {
                  paddingTop: '16px !important',
                  paddingBottom: '14px !important',
                },
              }}
            />
          </TableCell>
        </TableRow>
      );

    case DataTypeEnum.Email:
    case DataTypeEnum.PhoneNumber:
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
            {isReadOnly && (
              <Tooltip title='This field is read-only field. No changes can happen on it.'>
                <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
              </Tooltip>
            )}
          </TableCell>
          <TableCell>
            <TextField
              type={resolvedTypeId === DataTypeEnum.Email ? 'email' : 'tel'}
              placeholder={field.displayName}
              fullWidth
              disabled={isReadOnly}
              value={getFieldValue()}
              onChange={e => handleFieldValueChange(e.target.value)}
              sx={{
                flexGrow: 1,
                '&.MuiTextField-root .MuiInputBase-root:hover': {
                  borderColor: 'neutral.200',
                },
                '& .MuiFormLabel-asterisk': {
                  color: 'error.main',
                },
                '& .MuiInputBase-root': {
                  overflow: 'hidden',
                },
                '& .MuiFilledInput-input': {
                  paddingTop: '16px !important',
                  paddingBottom: '14px !important',
                },
              }}
            />
          </TableCell>
        </TableRow>
      );

    default:
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
            {isReadOnly && (
              <Tooltip title='This field is read-only field. No changes can happen on it.'>
                <InfoOutlinedIcon sx={{ ml: 0.5, fontSize: '16px', verticalAlign: 'middle', color: 'text.secondary', cursor: 'help' }} />
              </Tooltip>
            )}
          </TableCell>
          <TableCell>
            <TextField
              placeholder={field.displayName}
              fullWidth
              disabled={isReadOnly}
              value={getFieldValue()}
              onChange={e => handleFieldValueChange(e.target.value)}
              sx={{
                flexGrow: 1,
                '&.MuiTextField-root .MuiInputBase-root:hover': {
                  borderColor: 'neutral.200',
                },
                '& .MuiFormLabel-asterisk': {
                  color: 'error.main',
                },
                '& .MuiInputBase-root': {
                  overflow: 'hidden',
                },
                '& .MuiFilledInput-input': {
                  paddingTop: '16px !important',
                  paddingBottom: '14px !important',
                },
              }}
            />
          </TableCell>
        </TableRow>
      );
  }
};
