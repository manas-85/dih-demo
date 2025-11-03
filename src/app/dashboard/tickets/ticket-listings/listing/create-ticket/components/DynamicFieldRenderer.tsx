import React from 'react';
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
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import { ConfiguredField, TicketCreationFormState, AssigneeOption, DefaultFieldIds } from '../types/ticket-creation.types';

interface DynamicFieldRendererProps {
  field: ConfiguredField;
  formState: TicketCreationFormState;
  onFieldChange: (fieldId: string, value: any, opts?: { isSummary?: boolean }) => void;
  onPriorityChange: (event: React.MouseEvent<HTMLElement>, newPriority: string) => void;
  onLocationInputChange: (event: any, newInputValue: string) => void;
  onAssigneeChange: (event: any, newValue: AssigneeOption[] | null) => void;
  fetchAssignees: (search: string) => void;
  onFilesDrop: (newFiles: File[]) => void;
  onFileRemove: (file: File) => void;
  onFilesRemoveAll: () => void;
  onUploadStart: () => void;
  fetchLocations: (search: string) => void;
  generateAvatarInitials: (name: string) => string;
  mapPriorityColor: (priority: string) => 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
  avatarBackgroundColors: Array<{ id: string; color: string }>;
  updateFormState: (updates: Partial<TicketCreationFormState>) => void;
}

/**
 * Renders dynamic form fields based on field configuration
 */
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
  mapPriorityColor,
  avatarBackgroundColors,
  updateFormState,
}) => {
  const fieldKey = `field_${field.id}`;

  // Derive flags from defaultFieldId primarily (server canonical IDs)
  const defaultId = field.defaultFieldId || '';
  const isSummary = defaultId.includes(DefaultFieldIds.Summary);
  const isAssignee = defaultId.includes(DefaultFieldIds.AssignedTo);
  const isPriority = defaultId.includes(DefaultFieldIds.Priority);
  const isPlannedDate = defaultId.includes(DefaultFieldIds.PlannedDate);
  const isLocation = defaultId.includes(DefaultFieldIds.Locations);
  const isAttachment = defaultId.includes(DefaultFieldIds.Attachment);
  // Fallback: also normalize display name (helps for custom fields without default id)
  const normalizedName = (field.displayName || '').toLowerCase();

  // Helper function to get current field value
  const getFieldValue = (): any => {
    // Special mappings via flags
    if (isPriority) return formState.priority;
    if (isLocation) return formState.locationInputValue;
    if (isAssignee) return formState.assigneeCount;
    if (isAttachment) return formState.files;

    // For dynamic fields, check the dynamicFieldValues
    const dynamicValue = formState.dynamicFieldValues[field.id];
    if (dynamicValue !== undefined) {
      return dynamicValue;
    }

    // Handle summary/description
    if (isSummary) {
      return formState.isDescriptionValue;
    }

    // Handle planned date specifically
    if (isPlannedDate) {
      return formState.isStartDate;
    }

    // Handle other date fields - return null for proper picker handling
    if (field.dataTypeName.toLowerCase() === 'date' || field.dataTypeName.toLowerCase() === 'datetime') {
      // Check if there's a dynamic field value for this date field
      const dynamicValue = formState.dynamicFieldValues[field.id];
      if (dynamicValue !== undefined) {
        return dynamicValue;
      }
      return null;
    }

    // For dropdown/multiselect fields, return empty array or null
    if (field.dataTypeName.toLowerCase() === 'multiselect') {
      return [];
    }

    // For boolean fields, return false
    if (field.dataTypeName.toLowerCase() === 'boolean') {
      return false;
    }

    // For other fields, return empty string
    return '';
  };

  // Helper function to handle field value changes
  const handleFieldValueChange = (value: any, opts?: { isSummary?: boolean }) => {
    onFieldChange(field.id, value, opts);
  };

  // Note: Attachment/image/document and Summary are handled inside the switch based on dataTypeId/name

  // Helper to resolve numeric data type id from name when needed
  const __resolveTypeId = (): number => {
    if (typeof field.dataTypeId === 'number') return field.dataTypeId;
    const name = (field.dataTypeName || '').toLowerCase();
    const map: Record<string, number> = {
      text: 1,
      date: 2,
      datetime: 3,
      dropdown: 4,
      image: 5,
      document: 6,
      decimal: 7,
      phonenumber: 8,
      wholenumber: 9,
      textarea: 1,
      number: 7,
    };
    return map[name] ?? 1;
  };

  // Render based on numeric data type id
  switch (__resolveTypeId()) {
    case 1: {
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
          </TableCell>
          <TableCell>
            <TextField
              placeholder={isSummary ? `Add ${field.displayName}` : field.displayName}
              fullWidth
              className={isSummary ? 'no-label-textarea-field' : undefined}
              multiline={isSummary || field.dataTypeName.toLowerCase() === 'textarea'}
              // rows={isSummary || field.dataTypeName.toLowerCase() === 'textarea' ? 3 : 1}
              value={isSummary ? formState.isDescriptionValue : getFieldValue()}
              onChange={e => handleFieldValueChange(e.target.value, { isSummary: isSummary })}
              inputProps={isSummary ? { maxLength: formState.isMaxLength } : undefined}
              sx={{
                flexGrow: 1,
                '&.MuiTextField-root .MuiInputBase-root:hover': { borderColor: 'neutral.200' },
                '& .MuiFormLabel-asterisk': { color: 'error.main' },
                '& .MuiInputBase-root': { overflow: 'hidden' },
                '& .MuiFilledInput-input': { paddingTop: !isSummary && '16px !important', paddingBottom: !isSummary && '14px !important' },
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

    case 2:
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
          </TableCell>
          <TableCell>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                className='no-label-date-field'
                sx={{ width: '100%' }}
                value={getFieldValue()}
                onChange={newValue => {
                  if (isPlannedDate) {
                    updateFormState({ isStartDate: newValue as any });
                  } else {
                    handleFieldValueChange(newValue);
                  }
                }}
                slotProps={{ textField: { placeholder: `Select ${field.displayName}` } }}
              />
            </LocalizationProvider>
          </TableCell>
        </TableRow>
      );

    case 3:
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
          </TableCell>
          <TableCell>
              <DateTimePicker
              sx={{ width: '100%' }}
              className='no-label-date-field'
              value={getFieldValue()}
                onChange={newValue => {
                  if (isPlannedDate) {
                    updateFormState({ isStartDate: newValue as any });
                  } else {
                    handleFieldValueChange(newValue);
                  }
                }}
              slotProps={{ textField: { placeholder: `Select ${field.displayName}` } }}
            />
          </TableCell>
        </TableRow>
      );

    case 4:
      // Special handling for Priority fields
      if (isPriority) {
        return (
          <TableRow key={fieldKey}>
            <TableCell>
              {field.displayName}
              {field.isRequired && <sup className='required-asterisk'>*</sup>}
            </TableCell>
            <TableCell>
              <ToggleButtonGroup value={formState.priority} exclusive onChange={onPriorityChange} aria-label='Priority' sx={{ height: '42px' }}>
                {(formState.priorities.length === 0 ? ['Low', 'Medium', 'High', 'Critical'] : formState.priorities).map(p => {
                  const label = typeof p === 'string' ? p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : p;
                  return (
                    <ToggleButton key={p} color={mapPriorityColor(label)} sx={{ textTransform: 'none' }} value={p}>
                      {label}
                    </ToggleButton>
                  );
                })}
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
            </TableCell>
            <TableCell>
              <Stack flexDirection='row' gap={2} alignItems='center' justifyContent='space-between'>
                <Stack sx={{ width: '100%' }}>
                  <Autocomplete
                    className='no-label-autocomplete-field'
                    multiple
                    value={formState.selectedLocationRows}
                    options={formState.locationsOptions}
                    loading={formState.locationsLoading}
                    onInputChange={onLocationInputChange}
                    onChange={(_, newValue) => updateFormState({ selectedLocationRows: (newValue || []) as string[] })}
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
                          onDelete={() => updateFormState({ selectedLocationRows: formState.selectedLocationRows.filter(l => l !== loc) })}
                        />
                      ))}
                      <Chip
                        sx={{ fontSize: '14px', height: '24px',}}
                        label='Clear All'
                        size='small'
                        onClick={() => updateFormState({ selectedLocationRows: [] })}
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
            </TableCell>
            <TableCell>
              <Stack direction='row' gap={2} className='autocompleteStack'>
                <Stack direction='row' alignItems='center' gap={1}>
                  <Autocomplete
                    className='selectAssigneeAutocomplete'
                    multiple
                    options={formState.assigneesOptions}
                    loading={formState.assigneesLoading}
                    sx={{ width: '100%' }}
                    getOptionLabel={(user: AssigneeOption) => user.name}
                    value={formState.assigneeCount}
                    onChange={onAssigneeChange}
                    onInputChange={(_, value) => fetchAssignees(value)}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    renderInput={params => <TextField {...params} placeholder={formState.assigneeCount.length === 0 ? 'Select Assignee' : ''} />}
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

      // Default dropdown for other fields
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
          </TableCell>
          <TableCell>
            <Autocomplete
              className='no-label-autocomplete-field'
              fullWidth
              options={field.dropdownGroup?.values?.map(v => v.displayText) || []}
              value={getFieldValue()}
              onChange={(_, newValue) => handleFieldValueChange(newValue)}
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

    case 5:
    case 6:
      return (
        <TableRow key={fieldKey}>
          <TableCell className='longHeight-Attachmentlabel'>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
          </TableCell>
          <TableCell>
            <FileDropzone
              accept={{ 'image/*, document/*': [] }}
              caption='Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB'
              files={formState.files}
              onDrop={onFilesDrop}
              onRemove={onFileRemove}
              onRemoveAll={onFilesRemoveAll}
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

    case 7:
    case 9:
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
          </TableCell>
          <TableCell>
            <TextField
              type='number'
              placeholder={field.displayName}
              fullWidth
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

    // case 'boolean':
    //   return (
    //     <TableRow key={fieldKey}>
    //       <TableCell>{field.displayName}</TableCell>
    //       <TableCell>
    //         <Switch
    //           size='medium'
    //           checked={Boolean(getFieldValue())}
    //           onChange={(e) => handleFieldValueChange(e.target.checked)}
    //           sx={{
    //             '&.MuiSwitch-root': {
    //               width: '60px !important',
    //             },
    //             '& .MuiSwitch-track': {
    //               borderRadius: '12px',
    //             },
    //             '& .MuiSwitch-thumb': {
    //               marginBottom: '4px',
    //               height: '20px',
    //               width: '20px',
    //             },
    //           }}
    //         />
    //       </TableCell>
    //     </TableRow>
    //   );

    default:
      return (
        <TableRow key={fieldKey}>
          <TableCell>
            {field.displayName}
            {field.isRequired && <sup className='required-asterisk'>*</sup>}
          </TableCell>
          <TableCell>
            <TextField
              placeholder={field.displayName}
              fullWidth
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
