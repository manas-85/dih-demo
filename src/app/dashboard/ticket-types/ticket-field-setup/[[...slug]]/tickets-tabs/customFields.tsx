import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import {
  faPlus,
  faTrash,
  faEdit,
  faCalendar,
  faList,
  faImage,
  faUser,
  faMapMarkerAlt,
  faClock,
  faInputNumeric,
  faMobileScreen,
  faGripDotsVertical,
  faEnvelope,
  faEllipsisVertical,
  faClone,
  faTimes,
  faCheck,
  faMemoCircleInfo,
  faServer,
  faFile,
} from '@fortawesome/pro-regular-svg-icons';
import { SvgIcon, Switch, Tooltip, Menu } from '@mui/material';
import { TicketField } from '@/types/ticket-types';
import { uuidv7 } from 'uuidv7';
import { DataTypeEnum } from '@/types/dataTypeEnum';


const fieldTypes = [
  { value: DataTypeEnum.Text, label: 'Text', icon: faEdit },
  { value: DataTypeEnum.Date, label: 'Date', icon: faCalendar },
  { value: DataTypeEnum.DateTime, label: 'Date-Time', icon: faClock },
  { value: DataTypeEnum.Dropdown, label: 'Dropdown', icon: faList },
  { value: DataTypeEnum.Image, label: 'Image', icon: faImage },
  { value: DataTypeEnum.Document, label: 'Document', icon: faFile },
  { value: DataTypeEnum.WholeNumber, label: 'Whole Number', icon: faInputNumeric },
  { value: DataTypeEnum.PhoneNumber, label: 'Phone Number', icon: faMobileScreen },
];


interface EntityCustomFieldsProps {
  customFieldsData?: TicketField[];
  formikProps?: {
    values: any;
    setFieldValue: (field: string, value: any) => void;
    getFieldProps: (name: string) => any;
    setFieldTouched: (field: string, touched: boolean) => void;
    setFieldError: (field: string, error: string) => void;
  };
}

export const EntityCustomFields = ({ customFieldsData = [], formikProps }: EntityCustomFieldsProps) => {
  const [fields, setFields] = useState<TicketField[]>(customFieldsData);
  const [openAddField, setOpenAddField] = useState(false);
  const [openEditField, setOpenEditField] = useState(false);
  const [editingCustomFieldId, setEditingCustomFieldId] = useState<number | string | null>(null);
  const [newField, setNewField] = useState({
    label: '',
    type: DataTypeEnum.Text,
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
  });
  const [editCustomField, setEditCustomField] = useState({
    label: '',
    type: DataTypeEnum.Text,
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
  });
  const [newDropdownOption, setNewDropdownOption] = useState('');
  const [editDropdownOption, setEditDropdownOption] = useState('');
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedFieldForMenu, setSelectedFieldForMenu] = useState<number | string | null>(null);
  const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);
  const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
  const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
  const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(null);
  const [openTooltipFieldId, setOpenTooltipFieldId] = useState<number | string | null>(null);

  // Drag and drop state
  const [draggedFieldId, setDraggedFieldId] = useState<number | string | null>(null);
  const [dragOverFieldId, setDragOverFieldId] = useState<number | string | null>(null);
  const [fieldNameError, setFieldNameError] = useState<string>('');
  const [editFieldNameError, setEditFieldNameError] = useState<string>('');
  const [dropdownOptionError, setDropdownOptionError] = useState<string>('');
  const [editDropdownOptionError, setEditDropdownOptionError] = useState<string>('');

  // Update fields when customFieldsData changes
  useEffect(() => {
    setFields(customFieldsData);
  }, [customFieldsData]);

  // Helper function to check if field name is unique
  const isFieldNameUnique = (name: string, currentFieldId?: number | string): boolean => {
    if (!name.trim()) return true; // Empty names are handled by required validation
    
    const trimmedName = name.trim().toLowerCase();
    const optionalFields = formikProps?.values?.optionalFields || [];
    const customFields = formikProps?.values?.customFields || [];
    
    // Check against optional fields
    const optionalFieldMatch = optionalFields.some((field: TicketField) => {
      if (currentFieldId && field.id === currentFieldId) return false; // Exclude current field when editing
      const fieldAlias = field.fieldAlias?.toLowerCase() || '';
      const displayName = field.displayName?.toLowerCase() || '';
      const fieldName = field.fieldName?.toLowerCase() || '';
      return fieldAlias === trimmedName || displayName === trimmedName || fieldName === trimmedName;
    });
    
    if (optionalFieldMatch) return false;
    
    // Check against custom fields
    const customFieldMatch = customFields.some((field: TicketField) => {
      if (currentFieldId && field.id === currentFieldId) return false; // Exclude current field when editing
      const fieldAlias = field.fieldAlias?.toLowerCase() || '';
      const displayName = field.displayName?.toLowerCase() || '';
      const fieldName = field.fieldName?.toLowerCase() || '';
      return fieldAlias === trimmedName || displayName === trimmedName || fieldName === trimmedName;
    });
    
    return !customFieldMatch;
  };



  // Handle field name change with validation (for create)
  const handleFieldNameChange = (value: string) => {
    setNewField({ ...newField, label: value });
    
    // Validate uniqueness in real-time (only if name is not empty)
    if (value.trim()) {
      if (!isFieldNameUnique(value)) {
        setFieldNameError('Field name already exists. Please choose a different name.');
      } else {
        setFieldNameError('');
      }
    } else {
      setFieldNameError('');
    }
  };

  // Handle field name change with validation (for edit)
  const handleEditFieldNameChange = (value: string) => {
    setEditCustomField({ ...editCustomField, label: value });
    
    // Validate uniqueness in real-time (only if name is not empty)
    if (value.trim()) {
      if (!isFieldNameUnique(value, editingCustomFieldId || undefined)) {
        setEditFieldNameError('Field name already exists. Please choose a different name.');
      } else {
        setEditFieldNameError('');
      }
    } else {
      setEditFieldNameError('');
    }
  };

  // Helper function to check if dropdown option is duplicate
  const isDropdownOptionDuplicate = (option: string, existingOptions: string[]): boolean => {
    if (!option.trim()) return false;
    const trimmedOption = option.trim().toLowerCase();
    return existingOptions.some(existing => existing.trim().toLowerCase() === trimmedOption);
  };

  // Handle dropdown option change with validation (for create)
  const handleDropdownOptionChange = (value: string) => {
    setNewDropdownOption(value);
    
    // Validate for duplicates in real-time
    if (value.trim()) {
      if (isDropdownOptionDuplicate(value, newField.dropdownOptions)) {
        setDropdownOptionError('This option already exists. Please enter a different value.');
      } else {
        setDropdownOptionError('');
      }
    } else {
      setDropdownOptionError('');
    }
  };

  // Handle dropdown option change with validation (for edit)
  const handleEditDropdownOptionChange = (value: string) => {
    setEditDropdownOption(value);
    
    // Validate for duplicates in real-time
    if (value.trim()) {
      if (isDropdownOptionDuplicate(value, editCustomField.dropdownOptions)) {
        setEditDropdownOptionError('This option already exists. Please enter a different value.');
      } else {
        setEditDropdownOptionError('');
      }
    } else {
      setEditDropdownOptionError('');
    }
  };

  // Helper function to update formik and mark field as touched
  const updateFormikField = (updatedFields: TicketField[]) => {
    if (formikProps?.setFieldValue) {
      formikProps.setFieldValue('customFields', updatedFields);
      formikProps.setFieldTouched('customFields', true);
      
      // Clear any existing errors for custom fields
      if (formikProps.setFieldError) {
        formikProps.setFieldError('customFields', '');
      }
    }
  };


  const handleAddDropdownOption = (isEdit: boolean = false) => {
    const option = isEdit ? editDropdownOption : newDropdownOption;
    if (option.trim()) {
      // Check for duplicates before adding
      const existingOptions = isEdit ? editCustomField.dropdownOptions : newField.dropdownOptions;
      if (isDropdownOptionDuplicate(option, existingOptions)) {
        if (isEdit) {
          setEditDropdownOptionError('This option already exists. Please enter a different value.');
        } else {
          setDropdownOptionError('This option already exists. Please enter a different value.');
        }
        return;
      }

      if (isEdit) {
        setEditCustomField({
          ...editCustomField,
          dropdownOptions: [...editCustomField.dropdownOptions, option.trim()],
        });
        setEditDropdownOption('');
        setEditDropdownOptionError('');
      } else {
        setNewField({
          ...newField,
          dropdownOptions: [...newField.dropdownOptions, option.trim()],
        });
        setNewDropdownOption('');
        setDropdownOptionError('');
      }
    }
  };

  const handleRemoveDropdownOption = (index: number, isEdit: boolean = false) => {
    // For now, we'll still filter out the options from the UI
    // but in the actual field creation, we'll mark them as deleted
    if (isEdit) {
      setEditCustomField({
        ...editCustomField,
        dropdownOptions: editCustomField.dropdownOptions.filter((_, i) => i !== index),
      });
    } else {
      setNewField({
        ...newField,
        dropdownOptions: newField.dropdownOptions.filter((_, i) => i !== index),
      });
    }
  };

  const handleAddField = () => {
    if (newField.label.trim()) {
      // Validate uniqueness before adding
      if (!isFieldNameUnique(newField.label)) {
        setFieldNameError('Field name already exists. Please choose a different name.');
        return;
      }

      const newFieldObj: TicketField = {
        id: uuidv7(),
        fieldName: newField.label,
        displayName: newField.label,
        fieldAlias: newField.label.toLowerCase().replace(/\s+/g, '_'),
        dataTypeId: newField.type,
        dropdownGroup: newField.type === DataTypeEnum.Dropdown && newField.dropdownOptions.length > 0 ? {
          id: uuidv7(),
          groupName: newField.label,
          isGlobal: false,
          allowMultiSelect: false,
          values: newField.dropdownOptions.map((option, index) => ({
            id: uuidv7(),
            value: option,
            displayText: option,
            sortOrder: index,
            isDeleted: false,
            isActive: true,
          })),
        } : {
          id: uuidv7(),
          groupName: newField.label,
          isGlobal: false,
          allowMultiSelect: false,
          values: [],
        },
        isRequired: newField.required,
        isActive: true,
        isDeleted: false,
        isCore: false,
        isSystemDefined: false,
        sortOrder: fields.filter(f => !f.isDeleted).length,
        showInSummary: newField.showInSummary,
        maxDropdownSelections: 1,
        defaultFieldId: '',
      };
      
      const updatedFields = [...fields, newFieldObj];
      setFields(updatedFields);
      updateFormikField(updatedFields);
      
      setNewField({
        label: '',
        type: DataTypeEnum.Text,
        required: false,
        showInSummary: false,
        dropdownOptions: [],
      });
      setNewDropdownOption('');
      setFieldNameError('');
      setDropdownOptionError('');
      setOpenAddField(false);
    }
  };

  const handleDeleteField = (fieldId: number | string) => {
    // Mark field as deleted instead of removing it
    const updatedFields = fields.map(f => 
      f.id === fieldId 
        ? { ...f, isDeleted: true, isActive: false }
        : f
    );
    setFields(updatedFields);
    updateFormikField(updatedFields);
  };

  const handleEditCustomField = (fieldId: number | string) => {
    const field = fields.find(f => f.id === fieldId);
    if (field) {
      // Only show active (non-deleted) dropdown options in the UI
      const activeOptions = field.dropdownGroup?.values?.filter(v => v.isActive !== false) || [];
      setEditCustomField({
        label: field.displayName || field.fieldName,
        type: field.dataTypeId || DataTypeEnum.Text,
        required: field.isRequired,
        showInSummary: field.showInSummary,
        dropdownOptions: activeOptions.map(v => v.displayText || v.value),
      });
      setEditingCustomFieldId(fieldId);
      setEditFieldNameError(''); // Reset error when opening
      setEditDropdownOptionError(''); // Reset dropdown error when opening
      setOpenEditField(true);
    }
  };

  const handleUpdateCustomField = () => {
    if (editCustomField.label.trim() && editingCustomFieldId) {
      // Validate uniqueness before updating
      if (!isFieldNameUnique(editCustomField.label, editingCustomFieldId)) {
        setEditFieldNameError('Field name already exists. Please choose a different name.');
        return;
      }

      const updatedFields = fields.map(f => {
        if (f.id === editingCustomFieldId) {
          return {
            ...f,
            displayName: editCustomField.label,
            fieldName: editCustomField.label,
            fieldAlias: editCustomField.label.toLowerCase().replace(/\s+/g, '_'),
            dataTypeId: editCustomField.type,
            isRequired: editCustomField.required,
            showInSummary: editCustomField.showInSummary,
            dropdownGroup: editCustomField.type === DataTypeEnum.Dropdown && editCustomField.dropdownOptions.length > 0 ? {
              id: f.dropdownGroup?.id || uuidv7(),
              groupName: editCustomField.label,
              isGlobal: false,
              allowMultiSelect: false,
              values: (() => {
                const existingValues = f.dropdownGroup?.values || [];
                const currentOptions = editCustomField.dropdownOptions;
                
                // Mark existing values that are no longer in current options as deleted
                const updatedValues = existingValues.map(existingValue => {
                  const stillExists = currentOptions.includes(existingValue.displayText || existingValue.value);
                  return {
                    ...existingValue,
                    isDeleted: !stillExists,
                    isActive: stillExists,
                  };
                });
                
                // Add new options
                const newOptions = currentOptions
                  .filter(option => !existingValues.some(existing => 
                    (existing.displayText || existing.value) === option && existing.isActive !== false
                  ))
                  .map((option, index) => ({
                    id: uuidv7(),
                    value: option,
                    displayText: option,
                    sortOrder: existingValues.length + index,
                    isDeleted: false,
                    isActive: true,
                  }));
                
                return [...updatedValues, ...newOptions];
              })(),
            } : {
              id: f.dropdownGroup?.id || uuidv7(),
              groupName: editCustomField.label,
              isGlobal: false,
              allowMultiSelect: false,
              values: [],
            },
          };
        }
        return f;
      });
      
      setFields(updatedFields);
      updateFormikField(updatedFields);
      
      setOpenEditField(false);
      setEditingCustomFieldId(null);
      setEditCustomField({
        label: '',
        type: DataTypeEnum.Text,
        required: false,
        showInSummary: false,
        dropdownOptions: [],
      });
      setEditDropdownOption('');
      setEditFieldNameError('');
      setEditDropdownOptionError('');
    }
  };

  const handleFieldMenuOpen = (event: React.MouseEvent<HTMLElement>, fieldId: number | string) => {
    event.stopPropagation();
    setFieldMenuAnchor(event.currentTarget);
    setSelectedFieldForMenu(fieldId);
  };

  const handleFieldMenuClose = () => {
    setFieldMenuAnchor(null);
    setSelectedFieldForMenu(null);
  };

  const handleFieldMenuEdit = () => {
    if (selectedFieldForMenu) {
      handleEditCustomField(selectedFieldForMenu);
    }
    handleFieldMenuClose();
  };

  const handleFieldMenuDelete = () => {
    if (selectedFieldForMenu) {
      handleDeleteField(selectedFieldForMenu);
    }
    handleFieldMenuClose();
  };

  const handleCloneField = () => {
    if (selectedFieldForMenu) {
      const fieldToClone = fields.find(f => f.id === selectedFieldForMenu);

      if (fieldToClone) {
        const newFieldId = uuidv7();
        const clonedField: TicketField = {
          ...fieldToClone,
          id: newFieldId,
          fieldName: `${fieldToClone.displayName || fieldToClone.fieldName} (Copy)`,
          displayName: `${fieldToClone.displayName || fieldToClone.fieldName} (Copy)`,
          fieldAlias: `${fieldToClone.fieldAlias}_copy`,
        };

        const updatedFields = [...fields, clonedField];
        setFields(updatedFields);
        updateFormikField(updatedFields);
      }
    }
    handleFieldMenuClose();
  };

  const handleDropdownOptionMenuOpen = (event: React.MouseEvent<HTMLElement>, index: number, isEdit: boolean) => {
    event.stopPropagation();
    setDropdownOptionMenuAnchor(event.currentTarget);
    setSelectedDropdownOptionForMenu({ index, isEdit });
  };

  const handleDropdownOptionMenuClose = () => {
    setDropdownOptionMenuAnchor(null);
    setSelectedDropdownOptionForMenu(null);
  };

  const handleEditDropdownOption = () => {
    if (selectedDropdownOptionForMenu) {
      const { index, isEdit } = selectedDropdownOptionForMenu;
      const currentOptions = isEdit ? editCustomField.dropdownOptions : newField.dropdownOptions;
      setEditingDropdownOptionIndex(index);
      setEditingDropdownOptionValue(currentOptions[index]);
    }
    handleDropdownOptionMenuClose();
  };

  const handleUpdateDropdownOption = () => {
    if (editingDropdownOptionIndex !== null) {
      const index = editingDropdownOptionIndex;
      // Determine if we're in edit mode by checking if we're in the edit field drawer
      const isEdit = openEditField;

      if (isEdit) {
        const updatedOptions = [...editCustomField.dropdownOptions];
        updatedOptions[index] = editingDropdownOptionValue;
        setEditCustomField({ ...editCustomField, dropdownOptions: updatedOptions });
      } else {
        const updatedOptions = [...newField.dropdownOptions];
        updatedOptions[index] = editingDropdownOptionValue;
        setNewField({ ...newField, dropdownOptions: updatedOptions });
      }
      setEditingDropdownOptionIndex(null);
      setEditingDropdownOptionValue('');
    }
  };

  const handleCancelEditDropdownOption = () => {
    setEditingDropdownOptionIndex(null);
    setEditingDropdownOptionValue('');
  };

  const handleDeleteDropdownOptionFromMenu = () => {
    if (selectedDropdownOptionForMenu) {
      const { index, isEdit } = selectedDropdownOptionForMenu;
      handleRemoveDropdownOption(index, isEdit);
    }
    handleDropdownOptionMenuClose();
  };

  // Drag and drop handlers for dropdown options
  const handleDropdownOptionDragStart = (e: React.DragEvent, index: number) => {
    setDraggedDropdownOptionIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `dropdown-option-${index}`);
  };

  const handleDropdownOptionDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverDropdownOptionIndex(index);
  };

  const handleDropdownOptionDragLeave = () => {
    setDragOverDropdownOptionIndex(null);
  };

  const handleDropdownOptionDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const draggedIndex = draggedDropdownOptionIndex;

    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      const isEdit = openEditField;
      const currentOptions = isEdit ? editCustomField.dropdownOptions : newField.dropdownOptions;

      if (draggedIndex < currentOptions.length && targetIndex < currentOptions.length) {
        const newOptions = [...currentOptions];
        const [draggedOption] = newOptions.splice(draggedIndex, 1);
        newOptions.splice(targetIndex, 0, draggedOption);

        if (isEdit) {
          setEditCustomField({ ...editCustomField, dropdownOptions: newOptions });
        } else {
          setNewField({ ...newField, dropdownOptions: newOptions });
        }
      }
    }

    setDraggedDropdownOptionIndex(null);
    setDragOverDropdownOptionIndex(null);
  };

  // Drag and drop handlers for fields
  const handleFieldDragStart = (e: React.DragEvent, fieldId: number | string) => {
    setDraggedFieldId(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `field-${fieldId}`);
  };

  const handleFieldDragOver = (e: React.DragEvent, fieldId: number | string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverFieldId(fieldId);
  };

  const handleFieldDragLeave = () => {
    setDragOverFieldId(null);
  };

  const handleFieldDrop = (e: React.DragEvent, targetFieldId: number | string) => {
    e.preventDefault();
    const draggedId = draggedFieldId;

    if (draggedId && draggedId !== targetFieldId) {
      // Only work with non-deleted fields
      const activeFields = fields.filter(f => !f.isDeleted);
      const draggedIndex = activeFields.findIndex(f => f.id === draggedId);
      const targetIndex = activeFields.findIndex(f => f.id === targetFieldId);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        // Get all fields (including deleted ones) to maintain them
        const deletedFields = fields.filter(f => f.isDeleted);
        const newActiveFields = [...activeFields];
        const [draggedField] = newActiveFields.splice(draggedIndex, 1);
        newActiveFields.splice(targetIndex, 0, draggedField);
        
        // Update sortOrder for all active fields based on their new positions
        const updatedActiveFields = newActiveFields.map((field, index) => ({
          ...field,
          sortOrder: index,
        }));
        
        // Combine active and deleted fields
        const updatedFields = [...updatedActiveFields, ...deletedFields];
        
        setFields(updatedFields);
        updateFormikField(updatedFields);
      }
    }

    setDraggedFieldId(null);
    setDragOverFieldId(null);
  };

  const handleOpenTooltipField = (fieldId: number | string, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipFieldId(fieldId);
    }
  };

  const handleCloseTooltipField = () => {
    setOpenTooltipFieldId(null);
  };

  return (
    <>
      <Card sx={{ p: 3 }}>
        <Stack spacing={3}>
          <Stack direction='row' justifyContent='space-between' alignItems='center'>
            <Typography
              variant='h6'
              sx={{
                fontWeight: 600,
                fontSize: '1.125rem',
              }}
            >
              Custom Fields
            </Typography>
            <Button variant='contained' startIcon={<FontAwesomeIcon icon={faPlus} />} onClick={() => setOpenAddField(true)}>
              Add Field
            </Button>
          </Stack>

          <Stack spacing={2}>
            {fields.filter(f => !f.isDeleted).length > 0 ? (
              <Stack sx={{ gap: 2, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' }}>
                {fields.filter(f => !f.isDeleted).map(field => {
                  const activeFields = fields.filter(f => !f.isDeleted);
                  return (
                  <Card
                    key={field.id}
                    onDragOver={activeFields.length > 1 ? e => handleFieldDragOver(e, field.id) : undefined}
                    onDragLeave={activeFields.length > 1 ? handleFieldDragLeave : undefined}
                    onDrop={activeFields.length > 1 ? e => handleFieldDrop(e, field.id) : undefined}
                    sx={{
                      p: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      opacity: activeFields.length > 1 && draggedFieldId === field.id ? 0.5 : 1,
                      transform: activeFields.length > 1 && dragOverFieldId === field.id ? 'scale(1.02)' : 'scale(1)',
                      transition: activeFields.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                      '& .actions-container': {
                        opacity: 0,
                        transition: 'opacity 0.2s ease-in-out',
                      },
                      '&:hover': {
                        '& .actions-container': {
                          opacity: 1,
                        },
                      },
                    }}
                  >
                    <Stack direction='row' justifyContent='space-between' alignItems='center'>
                      <Stack spacing={1} direction='row' alignItems='center' sx={{ flex: 1, maxWidth: '98%' }}>
                        {activeFields.length > 1 && (
                          <IconButton
                            className='actions-container'
                            size='small'
                            draggable
                            onDragStart={e => handleFieldDragStart(e, field.id)}
                            sx={{
                              color: 'text.secondary',
                              cursor: 'grab',
                              '&:active': {
                                cursor: 'grabbing',
                              },
                            }}
                            onMouseDown={e => e.stopPropagation()}
                            onClick={e => e.stopPropagation()}
                          >
                            <FontAwesomeIcon icon={faGripDotsVertical} />
                          </IconButton>
                        )}
                        <Stack mt={'0 !important'} sx={{ width: '100%' }} spacing={1}>
                          <Stack direction='row' alignItems='center' spacing={1}>
                            <Tooltip
                              title={field.displayName || field.fieldName}
                              open={openTooltipFieldId === field.id}
                              onOpen={() => handleOpenTooltipField(field.id, field.displayName || field.fieldName, 120)}
                              onClose={handleCloseTooltipField}
                            >
                              <Typography
                                variant='h6'
                                sx={{
                                  maxWidth: '96%',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {field.displayName || field.fieldName}
                              </Typography>
                            </Tooltip>
                          </Stack>

                          <Stack direction='row' alignItems='center' spacing={1}>
                            <Chip label={fieldTypes.find(t => t.value === field.dataTypeId)?.label || 'Text'} size='small' color='primary' variant='outlined' />
                            {field.isRequired && <Chip label='Required' size='small' color='error' variant='outlined' />}
                            {field.showInSummary && <Chip label='Show in Summary' size='small' color='success' variant='outlined' />}
                          </Stack>
                        </Stack>
                      </Stack>

                      <IconButton size='small' className='actions-container' onClick={e => handleFieldMenuOpen(e, field.id)} sx={{ color: 'text.secondary' }}>
                        <FontAwesomeIcon icon={faEllipsisVertical} />
                      </IconButton>
                    </Stack>
                  </Card>
                  );
                })}
              </Stack>
            ) : (
              <Stack direction='column' alignItems='center' gap={2}>
                <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                  <FontAwesomeIcon icon={faMemoCircleInfo} />
                </SvgIcon>
                <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                  No custom fields have been configured yet. Add custom fields to get started.
                </Typography>
              </Stack>
            )}
          </Stack>
        </Stack>
      </Card>

      <CustomDrawer
        isOpen={openAddField}
        onClose={() => {
          setOpenAddField(false);
          setFieldNameError('');
          setDropdownOptionError('');
        }}
        title='Custom Fields'
        subTitle='Add Field'
        titleColor='text.primary'
        subTitleVariant='subtitle1'
        subTitleColor='text.secondary'
        hideBackDrop={true}
        commentStyle={true}
        selectableBackground={true}
        drawerWidth={'450px'}
        content={
          <Stack gap={2}>
            <Scrollbar
              sx={{
                height: 'calc(100dvh - 206px)',
                overflowX: 'hidden',
              }}
              autoHide={true}
            >
              <Stack spacing={2} sx={{ mt: '2px', px: '2px' }}>
                <Box>
                  <TextField
                    placeholder='Enter Field Name'
                    label='Field Name'
                    required
                    fullWidth
                    value={newField.label}
                    onChange={e => handleFieldNameChange(e.target.value)}
                    error={!!fieldNameError}
                    helperText={fieldNameError}
                    inputProps={{ maxLength: 100, fontSize: '1rem' }}
                  />
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                    {newField.label.length}/100 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl fullWidth variant='filled'>
                    <InputLabel id='select-label'>Field Type</InputLabel>
                    <Select
                      labelId='select-label'
                      value={newField.type}
                      onChange={e => setNewField({ ...newField, type: parseInt(e.target.value as string) as DataTypeEnum })}
                      displayEmpty
                      required
                    >
                      {fieldTypes.map(type => (
                        <MenuItem key={type.value} value={type.value}>
                          <Stack direction='row' alignItems='center' spacing={1}>
                            <FontAwesomeIcon icon={type.icon} />
                            <Typography>{type.label}</Typography>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <FormControlLabel
                  control={<Checkbox checked={newField.required} onChange={e => setNewField({ ...newField, required: e.target.checked })} />}
                  label='Required field'
                />

                <Tooltip title='Enable this to display the field on the Location Summary view.'>
                  <FormControlLabel
                    control={<Switch checked={newField.showInSummary} onChange={e => setNewField({ ...newField, showInSummary: e.target.checked })} />}
                    label='Show in Summary'
                  />
                </Tooltip>

                {newField.type === DataTypeEnum.Dropdown && (
                  <Box>
                    <Typography variant='subtitle1' sx={{ mb: 1 }}>
                      Dropdown Options
                    </Typography>
                    <Stack spacing={2}>
                      <Stack direction='row' alignItems='flex-start' spacing={1}>
                        <Stack flex={1}>
                          <TextField
                            fullWidth
                            label='Add new option'
                            required
                            placeholder='Add new option'
                            inputProps={{ maxLength: 50 }}
                            value={newDropdownOption}
                            onChange={e => handleDropdownOptionChange(e.target.value)}
                            error={!!dropdownOptionError}
                            helperText={dropdownOptionError}
                            onKeyPress={e => {
                              if (e.key === 'Enter' && !dropdownOptionError) {
                                handleAddDropdownOption(false);
                              }
                            }}
                          />
                          <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                            {newDropdownOption.length}/50 characters
                          </Typography>
                        </Stack>
                        <Button
                          sx={{ mt: '8px !important' }}
                          variant='contained'
                          onClick={() => handleAddDropdownOption(false)}
                          disabled={!newDropdownOption.trim() || !!dropdownOptionError}
                        >
                          Add
                        </Button>
                      </Stack>
                      {newField.dropdownOptions.map((option, index) => (
                        <Stack
                          key={index}
                          direction='row'
                          alignItems='center'
                          spacing={1}
                          onDragOver={newField.dropdownOptions.length > 1 ? e => handleDropdownOptionDragOver(e, index) : undefined}
                          onDragLeave={newField.dropdownOptions.length > 1 ? handleDropdownOptionDragLeave : undefined}
                          onDrop={newField.dropdownOptions.length > 1 ? e => handleDropdownOptionDrop(e, index) : undefined}
                          sx={{
                            opacity: newField.dropdownOptions.length > 1 && draggedDropdownOptionIndex === index ? 0.5 : 1,
                            transform: newField.dropdownOptions.length > 1 && dragOverDropdownOptionIndex === index ? 'scale(1.02)' : 'scale(1)',
                            transition: newField.dropdownOptions.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                            cursor: newField.dropdownOptions.length > 1 ? 'grab' : 'default',
                            '&:active': {
                              cursor: newField.dropdownOptions.length > 1 ? 'grabbing' : 'default',
                            },
                          }}
                        >
                          {newField.dropdownOptions.length > 1 && (
                            <IconButton
                              size='small'
                              draggable
                              onDragStart={e => handleDropdownOptionDragStart(e, index)}
                              sx={{
                                color: 'text.secondary',
                                cursor: 'grab',
                                '&:active': {
                                  cursor: 'grabbing',
                                },
                              }}
                              onMouseDown={e => e.stopPropagation()}
                              onClick={e => e.stopPropagation()}
                            >
                              <FontAwesomeIcon icon={faGripDotsVertical} />
                            </IconButton>
                          )}
                          <TextField
                            fullWidth
                            value={editingDropdownOptionIndex === index ? editingDropdownOptionValue : option}
                            disabled={editingDropdownOptionIndex !== index}
                            onChange={e => {
                              if (editingDropdownOptionIndex === index) {
                                setEditingDropdownOptionValue(e.target.value);
                              } else {
                                const updatedOptions = [...newField.dropdownOptions];
                                updatedOptions[index] = e.target.value;
                                setNewField({ ...newField, dropdownOptions: updatedOptions });
                              }
                            }}
                            placeholder='Enter option'
                            sx={{
                              flexGrow: 1,
                              '&.MuiTextField-root .MuiInputBase-root:hover': {
                                borderColor: 'neutral.200',
                              },
                              '& .MuiFormLabel-asterisk': {
                                color: 'error.main',
                              },
                              '& .MuiInputBase-root': {
                                overflow: 'hidden', // Prevent scrollbar from appearing
                              },
                              '& .MuiFilledInput-input': {
                                paddingTop: '16px !important',
                                paddingBottom: '14px !important',
                              },
                            }}
                          />
                          {editingDropdownOptionIndex === index ? (
                            <Stack direction='row' spacing={0.5}>
                              <IconButton
                                size='small'
                                onClick={handleUpdateDropdownOption}
                                disabled={!editingDropdownOptionValue.trim()}
                                sx={{ color: 'success.main' }}
                              >
                                <FontAwesomeIcon icon={faCheck} fontSize={16} />
                              </IconButton>
                              <IconButton size='small' onClick={handleCancelEditDropdownOption} sx={{ color: 'error.main' }}>
                                <FontAwesomeIcon icon={faTimes} fontSize={16} />
                              </IconButton>
                            </Stack>
                          ) : (
                            <IconButton size='small' onClick={e => handleDropdownOptionMenuOpen(e, index, false)} sx={{ color: 'text.secondary' }}>
                              <FontAwesomeIcon icon={faEllipsisVertical} />
                            </IconButton>
                          )}
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Scrollbar>
            <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
              <Button onClick={() => {
                setOpenAddField(false);
                setFieldNameError('');
                setDropdownOptionError('');
              }} variant='outlined'>
                Cancel
              </Button>
              <Button
                onClick={handleAddField}
                variant='contained'
                disabled={!newField.label.trim() || !!fieldNameError || (newField.type === DataTypeEnum.Dropdown && newField.dropdownOptions.length === 0)}
              >
                Add Field
              </Button>
            </Stack>
          </Stack>
        }
      />

      <CustomDrawer
        isOpen={openEditField}
        onClose={() => {
          setOpenEditField(false);
          setEditFieldNameError('');
          setEditDropdownOptionError('');
        }}
        title='Custom Fields'
        subTitle='Edit Field'
        titleColor='text.primary'
        subTitleVariant='subtitle1'
        subTitleColor='text.secondary'
        hideBackDrop={true}
        commentStyle={true}
        selectableBackground={true}
        drawerWidth={'450px'}
        content={
          <Stack gap={2}>
            <Scrollbar
              sx={{
                height: 'calc(100dvh - 206px)',
                overflowX: 'hidden',
              }}
              autoHide={true}
            >
              <Stack spacing={2} sx={{ mt: '2px', px: '2px' }}>
                <Box>
                  <TextField
                    placeholder='Enter field label'
                    label='Field Label'
                    fullWidth
                    value={editCustomField.label}
                    onChange={e => handleEditFieldNameChange(e.target.value)}
                    error={!!editFieldNameError}
                    helperText={editFieldNameError}
                    inputProps={{ maxLength: 40 }}
                  />
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                    {editCustomField.label.length}/40 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl fullWidth variant='filled'>
                    <InputLabel id='select-label'>Field Type</InputLabel>
                    <Select
                      labelId='select-label'
                      placeholder='Select field type'
                      value={editCustomField.type}
                      onChange={e => setEditCustomField({ ...editCustomField, type: parseInt(e.target.value as string) as DataTypeEnum })}
                      displayEmpty
                    >
                      {fieldTypes.map(type => (
                        <MenuItem key={type.value} value={type.value}>
                          <Stack direction='row' alignItems='center' spacing={1}>
                            <FontAwesomeIcon icon={type.icon} />
                            <Typography>{type.label}</Typography>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <FormControlLabel
                  control={
                    <Checkbox checked={editCustomField.required} onChange={e => setEditCustomField({ ...editCustomField, required: e.target.checked })} />
                  }
                  label='Required field'
                />
                <Tooltip title='Enable this to display the field on the Location Summary view.'>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={editCustomField.showInSummary}
                        onChange={e =>
                          setEditCustomField({
                            ...editCustomField,
                            showInSummary: e.target.checked,
                          })
                        }
                      />
                    }
                    label='Show in Summary'
                  />
                </Tooltip>

                {editCustomField.type === DataTypeEnum.Dropdown && (
                  <Box sx={{ mb: 1.5 }}>
                    <Typography variant='subtitle1' sx={{ mb: 1 }}>
                      Dropdown Options
                    </Typography>
                    <Stack spacing={2}>
                      <Stack direction='row' alignItems='flex-start' spacing={1}>
                        <Stack flex={1}>
                          <TextField
                            fullWidth
                            label='Add new option'
                            required
                            placeholder='Add new option'
                            inputProps={{ maxLength: 50 }}
                            value={editDropdownOption}
                            onChange={e => handleEditDropdownOptionChange(e.target.value)}
                            error={!!editDropdownOptionError}
                            helperText={editDropdownOptionError}
                            onKeyPress={e => {
                              if (e.key === 'Enter' && !editDropdownOptionError) {
                                handleAddDropdownOption(true);
                              }
                            }}
                          />
                          <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                            {editDropdownOption.length}/50 characters
                          </Typography>
                        </Stack>

                        <Button
                          sx={{ mt: '8px !important' }}
                          variant='contained'
                          onClick={() => handleAddDropdownOption(true)}
                          disabled={!editDropdownOption.trim() || !!editDropdownOptionError}
                        >
                          Add
                        </Button>
                      </Stack>
                      {editCustomField.dropdownOptions.map((option, index) => (
                        <Stack
                          key={index}
                          direction='row'
                          alignItems='center'
                          spacing={1}
                          onDragOver={editCustomField.dropdownOptions.length > 1 ? e => handleDropdownOptionDragOver(e, index) : undefined}
                          onDragLeave={editCustomField.dropdownOptions.length > 1 ? handleDropdownOptionDragLeave : undefined}
                          onDrop={editCustomField.dropdownOptions.length > 1 ? e => handleDropdownOptionDrop(e, index) : undefined}
                          sx={{
                            opacity: editCustomField.dropdownOptions.length > 1 && draggedDropdownOptionIndex === index ? 0.5 : 1,
                            transform: editCustomField.dropdownOptions.length > 1 && dragOverDropdownOptionIndex === index ? 'scale(1.02)' : 'scale(1)',
                            transition: editCustomField.dropdownOptions.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                            cursor: editCustomField.dropdownOptions.length > 1 ? 'grab' : 'default',
                            '&:active': {
                              cursor: editCustomField.dropdownOptions.length > 1 ? 'grabbing' : 'default',
                            },
                          }}
                        >
                          {editCustomField.dropdownOptions.length > 1 && (
                            <IconButton
                              size='small'
                              draggable
                              onDragStart={e => handleDropdownOptionDragStart(e, index)}
                              sx={{
                                color: 'text.secondary',
                                cursor: 'grab',
                                '&:active': {
                                  cursor: 'grabbing',
                                },
                              }}
                              onMouseDown={e => e.stopPropagation()}
                              onClick={e => e.stopPropagation()}
                            >
                              <FontAwesomeIcon icon={faGripDotsVertical} />
                            </IconButton>
                          )}
                          <TextField
                            fullWidth
                            value={editingDropdownOptionIndex === index ? editingDropdownOptionValue : option}
                            disabled={editingDropdownOptionIndex !== index}
                            onChange={e => {
                              if (editingDropdownOptionIndex === index) {
                                setEditingDropdownOptionValue(e.target.value);
                              } else {
                                const updatedOptions = [...editCustomField.dropdownOptions];
                                updatedOptions[index] = e.target.value;
                                setEditCustomField({
                                  ...editCustomField,
                                  dropdownOptions: updatedOptions,
                                });
                              }
                            }}
                            placeholder='Enter option'
                            sx={{
                              flexGrow: 1,
                              '&.MuiTextField-root .MuiInputBase-root:hover': {
                                borderColor: 'neutral.200',
                              },
                              '& .MuiFormLabel-asterisk': {
                                color: 'error.main',
                              },
                              '& .MuiInputBase-root': {
                                overflow: 'hidden', // Prevent scrollbar from appearing
                              },
                              '& .MuiFilledInput-input': {
                                paddingTop: '16px !important',
                                paddingBottom: '14px !important',
                              },
                            }}
                          />
                          {editingDropdownOptionIndex === index ? (
                            <Stack direction='row' spacing={0.5}>
                              <IconButton
                                size='small'
                                onClick={handleUpdateDropdownOption}
                                disabled={!editingDropdownOptionValue.trim()}
                                sx={{ color: 'success.main' }}
                              >
                                <FontAwesomeIcon icon={faCheck} fontSize={16} />
                              </IconButton>
                              <IconButton size='small' onClick={handleCancelEditDropdownOption} sx={{ color: 'error.main' }}>
                                <FontAwesomeIcon icon={faTimes} fontSize={16} />
                              </IconButton>
                            </Stack>
                          ) : (
                            <IconButton size='small' onClick={e => handleDropdownOptionMenuOpen(e, index, true)} sx={{ color: 'text.secondary' }}>
                              <FontAwesomeIcon icon={faEllipsisVertical} />
                            </IconButton>
                          )}
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Scrollbar>
            <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
              <Button onClick={() => {
                setOpenEditField(false);
                setEditFieldNameError('');
                setEditDropdownOptionError('');
              }} variant='outlined'>
                Cancel
              </Button>
              <Button
                onClick={handleUpdateCustomField}
                variant='contained'
                disabled={!editCustomField.label.trim() || !!editFieldNameError || (editCustomField.type === DataTypeEnum.Dropdown && editCustomField.dropdownOptions.length === 0)}
              >
                Update Field
              </Button>
            </Stack>
          </Stack>
        }
      />

      <Menu
        anchorEl={fieldMenuAnchor}
        open={Boolean(fieldMenuAnchor)}
        onClose={handleFieldMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleFieldMenuEdit}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Field
        </MenuItem>
        <MenuItem onClick={handleCloneField}>
          <FontAwesomeIcon icon={faClone} style={{ marginRight: '8px' }} />
          Clone Field
        </MenuItem>
        <MenuItem onClick={handleFieldMenuDelete} sx={{ color: 'error.main' }}>
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
          Delete Field
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={dropdownOptionMenuAnchor}
        open={Boolean(dropdownOptionMenuAnchor)}
        onClose={handleDropdownOptionMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleEditDropdownOption}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Option
        </MenuItem>
        <MenuItem onClick={handleDeleteDropdownOptionFromMenu} sx={{ color: 'error.main' }}>
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
          Delete Option
        </MenuItem>
      </Menu>
    </>
  );
};
