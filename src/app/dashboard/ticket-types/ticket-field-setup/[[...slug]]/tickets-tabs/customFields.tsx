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
} from '@fortawesome/pro-regular-svg-icons';
import { SvgIcon, Switch, Tooltip, Menu } from '@mui/material';

interface Field {
  id: number;
  label: string;
  type: string;
  required: boolean;
  showInSummary: boolean;
  dropdownOptions?: string[];
}

const fieldTypes = [
  { value: 'alphanumeric', label: 'Alphanumeric Text', icon: faEdit },
  { value: 'date', label: 'Date', icon: faCalendar },
  { value: 'time', label: 'Time', icon: faClock },
  { value: 'dropdown', label: 'Dropdown', icon: faList },
  { value: 'image', label: 'Image', icon: faImage },
  { value: 'user', label: 'User picker', icon: faUser },
  { value: 'location', label: 'Location', icon: faMapMarkerAlt },
  { value: 'number', label: 'WholeNumber', icon: faInputNumeric },
  { value: 'email', label: 'Email', icon: faEnvelope },
  { value: 'phone', label: 'Phone Number', icon: faMobileScreen },
];

const initialFields: Field[] = [
  {
    id: 1,
    label: 'Installation Date',
    type: 'date',
    required: true,
    showInSummary: false,
  },
  {
    id: 2,
    label: 'Equipment Type',
    type: 'dropdown',
    required: true,
    showInSummary: false,
    dropdownOptions: ['Antenna', 'Transmitter', 'Receiver', 'Power Supply'],
  },
];

export const EntityCustomFields = () => {
  const [fields, setFields] = useState<Field[]>(initialFields);
  const [openAddField, setOpenAddField] = useState(false);
  const [openEditField, setOpenEditField] = useState(false);
  const [editingCustomFieldId, setEditingCustomFieldId] = useState<number | null>(null);
  const [newField, setNewField] = useState({
    label: '',
    type: 'alphanumeric',
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
  });
  const [editCustomField, setEditCustomField] = useState({
    label: '',
    type: 'alphanumeric',
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
  });
  const [newDropdownOption, setNewDropdownOption] = useState('');
  const [editDropdownOption, setEditDropdownOption] = useState('');
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedFieldForMenu, setSelectedFieldForMenu] = useState<number | null>(null);
  const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);
  const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
  const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
  const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(null);
  const [openTooltipFieldId, setOpenTooltipFieldId] = useState<number | null>(null);

  // Drag and drop state
  const [draggedFieldId, setDraggedFieldId] = useState<number | null>(null);
  const [dragOverFieldId, setDragOverFieldId] = useState<number | null>(null);

  const handleAddDropdownOption = (isEdit: boolean = false) => {
    const option = isEdit ? editDropdownOption : newDropdownOption;
    if (option.trim()) {
      if (isEdit) {
        setEditCustomField({
          ...editCustomField,
          dropdownOptions: [...editCustomField.dropdownOptions, option.trim()],
        });
        setEditDropdownOption('');
      } else {
        setNewField({
          ...newField,
          dropdownOptions: [...newField.dropdownOptions, option.trim()],
        });
        setNewDropdownOption('');
      }
    }
  };

  const handleRemoveDropdownOption = (index: number, isEdit: boolean = false) => {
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
      const newFieldObj: Field = {
        id: Math.max(...fields.map(f => f.id), 0) + 1,
        ...newField,
      };
      setFields([...fields, newFieldObj]);
      setNewField({
        label: '',
        type: 'alphanumeric',
        required: false,
        showInSummary: false,
        dropdownOptions: [],
      });
      setNewDropdownOption('');
      setOpenAddField(false);
    }
  };

  const handleDeleteField = (fieldId: number) => {
    setFields(fields.filter(f => f.id !== fieldId));
  };

  const handleEditCustomField = (fieldId: number) => {
    const field = fields.find(f => f.id === fieldId);
    if (field) {
      setEditCustomField({
        label: field.label,
        type: field.type,
        required: field.required,
        showInSummary: field.showInSummary,
        dropdownOptions: field.dropdownOptions || [],
      });
      setEditingCustomFieldId(fieldId);
      setOpenEditField(true);
    }
  };

  const handleUpdateCustomField = () => {
    if (editCustomField.label.trim() && editingCustomFieldId) {
      setFields(fields.map(f => (f.id === editingCustomFieldId ? { ...f, ...editCustomField } : f)));
      setOpenEditField(false);
      setEditingCustomFieldId(null);
      setEditCustomField({
        label: '',
        type: 'alphanumeric',
        required: false,
        showInSummary: false,
        dropdownOptions: [],
      });
      setEditDropdownOption('');
    }
  };

  const handleFieldMenuOpen = (event: React.MouseEvent<HTMLElement>, fieldId: number) => {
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
        const newFieldId = Math.max(...fields.map(f => f.id), 0) + 1;
        const clonedField: Field = {
          ...fieldToClone,
          id: newFieldId,
          label: `${fieldToClone.label} (Copy)`,
        };

        setFields([...fields, clonedField]);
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
  const handleFieldDragStart = (e: React.DragEvent, fieldId: number) => {
    setDraggedFieldId(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `field-${fieldId}`);
  };

  const handleFieldDragOver = (e: React.DragEvent, fieldId: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverFieldId(fieldId);
  };

  const handleFieldDragLeave = () => {
    setDragOverFieldId(null);
  };

  const handleFieldDrop = (e: React.DragEvent, targetFieldId: number) => {
    e.preventDefault();
    const draggedId = draggedFieldId;

    if (draggedId && draggedId !== targetFieldId) {
      const draggedIndex = fields.findIndex(f => f.id === draggedId);
      const targetIndex = fields.findIndex(f => f.id === targetFieldId);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newFields = [...fields];
        const [draggedField] = newFields.splice(draggedIndex, 1);
        newFields.splice(targetIndex, 0, draggedField);
        setFields(newFields);
      }
    }

    setDraggedFieldId(null);
    setDragOverFieldId(null);
  };

  const handleOpenTooltipField = (fieldId: number, text: string, maxLength: number) => {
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
            {fields.length > 0 ? (
              <Stack sx={{ gap: 2, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' }}>
                {fields.map(field => (
                  <Card
                    key={field.id}
                    onDragOver={fields.length > 1 ? e => handleFieldDragOver(e, field.id) : undefined}
                    onDragLeave={fields.length > 1 ? handleFieldDragLeave : undefined}
                    onDrop={fields.length > 1 ? e => handleFieldDrop(e, field.id) : undefined}
                    sx={{
                      p: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      opacity: fields.length > 1 && draggedFieldId === field.id ? 0.5 : 1,
                      transform: fields.length > 1 && dragOverFieldId === field.id ? 'scale(1.02)' : 'scale(1)',
                      transition: fields.length > 1 ? 'all 0.2s ease-in-out' : 'none',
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
                        {fields.length > 1 && (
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
                              title={field.label}
                              open={openTooltipFieldId === field.id}
                              onOpen={() => handleOpenTooltipField(field.id, field.label, 120)}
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
                                {field.label}
                              </Typography>
                            </Tooltip>
                          </Stack>

                          <Stack direction='row' alignItems='center' spacing={1}>
                            <Chip label={fieldTypes.find(t => t.value === field.type)?.label || field.type} size='small' color='primary' variant='outlined' />
                            {field.required && <Chip label='Required' size='small' color='error' variant='outlined' />}
                            {field.showInSummary && <Chip label='Show in Summary' size='small' color='success' variant='outlined' />}
                          </Stack>
                        </Stack>
                      </Stack>

                      <IconButton size='small' className='actions-container' onClick={e => handleFieldMenuOpen(e, field.id)} sx={{ color: 'text.secondary' }}>
                        <FontAwesomeIcon icon={faEllipsisVertical} />
                      </IconButton>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            ) : (
              <Stack direction='column' alignItems='center' gap={2}>
                <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                  <FontAwesomeIcon icon={faMemoCircleInfo} />
                </SvgIcon>
                <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                  No fields have been added yet. Add fields to get started.
                </Typography>
              </Stack>
            )}
          </Stack>
        </Stack>
      </Card>

      <CustomDrawer
        isOpen={openAddField}
        onClose={() => setOpenAddField(false)}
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
                height: 'calc(100vh - 206px)',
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
                    onChange={e => setNewField({ ...newField, label: e.target.value })}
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
                      onChange={e => setNewField({ ...newField, type: e.target.value })}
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

                {newField.type === 'dropdown' && (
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
                            onChange={e => setNewDropdownOption(e.target.value)}
                            onKeyPress={e => {
                              if (e.key === 'Enter') {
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
                          disabled={!newDropdownOption.trim()}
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
              <Button onClick={() => setOpenAddField(false)} variant='outlined'>
                Cancel
              </Button>
              <Button
                onClick={handleAddField}
                variant='contained'
                disabled={!newField.label.trim() || (newField.type === 'dropdown' && newField.dropdownOptions.length === 0)}
              >
                Add Field
              </Button>
            </Stack>
          </Stack>
        }
      />

      <CustomDrawer
        isOpen={openEditField}
        onClose={() => setOpenEditField(false)}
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
                height: 'calc(100vh - 206px)',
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
                    onChange={e => setEditCustomField({ ...editCustomField, label: e.target.value })}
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
                      onChange={e => setEditCustomField({ ...editCustomField, type: e.target.value })}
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

                {editCustomField.type === 'dropdown' && (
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
                            onChange={e => setEditDropdownOption(e.target.value)}
                            onKeyPress={e => {
                              if (e.key === 'Enter') {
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
                          disabled={!editDropdownOption.trim()}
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
              <Button onClick={() => setOpenEditField(false)} variant='outlined'>
                Cancel
              </Button>
              <Button
                onClick={handleUpdateCustomField}
                variant='contained'
                disabled={!editCustomField.label.trim() || (editCustomField.type === 'dropdown' && editCustomField.dropdownOptions.length === 0)}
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
