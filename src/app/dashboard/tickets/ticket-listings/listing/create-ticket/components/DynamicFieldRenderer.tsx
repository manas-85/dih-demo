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
import { 
  ConfiguredField, 
  TicketCreationFormState, 
  AssigneeOption 
} from '../types/ticket-creation.types';

interface DynamicFieldRendererProps {
  field: ConfiguredField;
  formState: TicketCreationFormState;
  onFieldChange: (fieldId: string, value: any) => void;
  onPriorityChange: (event: React.MouseEvent<HTMLElement>, newPriority: string) => void;
  onLocationInputChange: (event: any, newInputValue: string) => void;
  onAssigneeChange: (event: any, newValue: AssigneeOption[] | null) => void;
  onFilesDrop: (newFiles: File[]) => void;
  onFileRemove: (file: File) => void;
  onFilesRemoveAll: () => void;
  onUploadStart: () => void;
  fetchLocations: (search: string) => void;
  generateAvatarInitials: (name: string) => string;
  mapPriorityColor: (priority: string) => 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
  avatarBackgroundColors: Array<{ id: string; color: string }>;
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
  onFilesDrop,
  onFileRemove,
  onFilesRemoveAll,
  onUploadStart,
  fetchLocations,
  generateAvatarInitials,
  mapPriorityColor,
  avatarBackgroundColors,
}) => {
  const fieldKey = `field_${field.id}`;

  // Helper function to get current field value
  const getFieldValue = (): any => {
    const fieldName = field.displayName.toLowerCase();

    // Check for special field mappings first
    if (fieldName.includes('priority')) {
      return formState.priority;
    }
    
    if (fieldName.includes('location')) {
      return formState.locationInputValue;
    }
    
    if (fieldName.includes('assignee') || fieldName.includes('assigned to') || fieldName.includes('user')) {
      return formState.assigneeCount;
    }
    
    if (fieldName.includes('summary') || fieldName.includes('description')) {
      return formState.isDescriptionValue;
    }
    
    if (fieldName.includes('attachment') || fieldName.includes('file')) {
      return formState.files;
    }

    // For dynamic fields, check the dynamicFieldValues
    const dynamicValue = formState.dynamicFieldValues[field.id];
    if (dynamicValue !== undefined) {
      return dynamicValue;
    }

    // Handle date fields specifically - return null for proper DatePicker handling
    if (field.dataTypeName.toLowerCase() === 'date' || field.dataTypeName.toLowerCase() === 'datetime') {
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
  const handleFieldValueChange = (value: any) => {
    onFieldChange(field.id, value);
  };

  // Special handling for attachment/file fields by name
  if (field.displayName.toLowerCase().includes('attachment') || field.displayName.toLowerCase().includes('file')) {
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
  }

  // Special handling for summary/description fields
  if (field.displayName.toLowerCase().includes('summary') || field.displayName.toLowerCase().includes('description')) {
    return (
      <TableRow key={fieldKey}>
        <TableCell>
          {field.displayName}
          {field.isRequired && <sup className='required-asterisk'>*</sup>}
        </TableCell>
        <TableCell>
          <TextField
            fullWidth
            placeholder={`Add ${field.displayName}`}
            className='no-label-textarea-field'
            value={formState.isDescriptionValue}
            onChange={(e) => handleFieldValueChange(e.target.value)}
            inputProps={{
              maxLength: formState.isMaxLength,
            }}
            multiline={true}
            rows={3}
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
            }}
          />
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
        </TableCell>
      </TableRow>
    );
  }

  // Render based on data type
  switch (field.dataTypeName.toLowerCase()) {
    case 'text':
    case 'textarea':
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
              multiline={field.dataTypeName.toLowerCase() === 'textarea'}
              rows={field.dataTypeName.toLowerCase() === 'textarea' ? 3 : 1}
              value={getFieldValue()}
              onChange={(e) => handleFieldValueChange(e.target.value)}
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

    case 'dropdown':
      // Special handling for Priority fields
      if (field.displayName.toLowerCase().includes('priority')) {
        return (
          <TableRow key={fieldKey}>
            <TableCell>
              {field.displayName}
              {field.isRequired && <sup className='required-asterisk'>*</sup>}
            </TableCell>
            <TableCell>
              <ToggleButtonGroup 
                value={formState.priority} 
                exclusive 
                onChange={onPriorityChange} 
                aria-label='Priority' 
                sx={{ height: '42px' }}
              >
                {(formState.priorities.length === 0 ? ['Low', 'Medium', 'High', 'Critical'] : formState.priorities).map(p => (
                  <ToggleButton key={p} color={mapPriorityColor(p)} sx={{ textTransform: 'none' }} value={p}>
                    {p}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </TableCell>
          </TableRow>
        );
      }

      // Special handling for Location fields
      if (field.displayName.toLowerCase().includes('location')) {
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
                    value={formState.locationInputValue}
                    options={formState.locationsOptions}
                    loading={formState.locationsLoading}
                    onInputChange={onLocationInputChange}
                    renderInput={params => (
                      <TextField 
                        {...params} 
                        placeholder='Select Location' 
                        required={field.isRequired} 
                      />
                    )}
                  />
                </Stack>
              </Stack>
            </TableCell>
          </TableRow>
        );
      }

      // Special handling for Assignee fields
      if (
        field.displayName.toLowerCase().includes('assignee') ||
        field.displayName.toLowerCase().includes('assigned to') ||
        field.displayName.toLowerCase().includes('user')
      ) {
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
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    renderInput={params => (
                      <TextField 
                        {...params} 
                        placeholder={formState.assigneeCount.length === 0 ? 'Select Assignee' : ''} 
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
              renderInput={params => (
                <TextField 
                  {...params} 
                  placeholder={`Select ${field.displayName}`} 
                  required={field.isRequired} 
                />
              )}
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

    case 'multiselect':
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
              multiple
              options={field.dropdownGroup?.values?.map(v => v.displayText) || []}
              value={getFieldValue()}
              onChange={(_, newValue) => handleFieldValueChange(newValue)}
              renderInput={params => (
                <TextField 
                  {...params} 
                  placeholder={`Select ${field.displayName}`} 
                  required={field.isRequired} 
                />
              )}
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

    case 'date':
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
                onChange={(newValue) => handleFieldValueChange(newValue)}
                slotProps={{ textField: { placeholder: `Select ${field.displayName}` } }}
              />
            </LocalizationProvider>
          </TableCell>
        </TableRow>
      );

    case 'datetime':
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
              onChange={(newValue) => handleFieldValueChange(newValue)}
              slotProps={{ textField: { placeholder: `Select ${field.displayName}` } }}
            />
          </TableCell>
        </TableRow>
      );

    case 'number':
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
              onChange={(e) => handleFieldValueChange(e.target.value)}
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

    case 'boolean':
      return (
        <TableRow key={fieldKey}>
          <TableCell>{field.displayName}</TableCell>
          <TableCell>
            <Switch
              size='medium'
              checked={Boolean(getFieldValue())}
              onChange={(e) => handleFieldValueChange(e.target.checked)}
              sx={{
                '&.MuiSwitch-root': {
                  width: '60px !important',
                },
                '& .MuiSwitch-track': {
                  borderRadius: '12px',
                },
                '& .MuiSwitch-thumb': {
                  marginBottom: '4px',
                  height: '20px',
                  width: '20px',
                },
              }}
            />
          </TableCell>
        </TableRow>
      );

    case 'file':
    case 'attachment':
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
              onChange={(e) => handleFieldValueChange(e.target.value)}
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
