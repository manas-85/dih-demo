import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { paths } from 'src/paths';
import { useRouter } from 'next/navigation';
import {
  Checkbox,
  FormControlLabel,
  Switch,
  CardHeader,
  CardContent,
  Divider,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  CircularProgress,
} from '@mui/material';
import { SeverityPill } from 'src/components/severity-pill';
import { useCallback, useState, useEffect } from 'react';
import { Formik, Form, Field, FieldArray } from 'formik';
import {
  faEdit,
  faCheck,
  faTimes,
  faTrash,
  faLock,
  faChevronDown,
  faChevronUp,
  faList,
  faCalendar,
  faClock,
  faImage,
  faUser,
  faMapMarkerAlt,
  faInputNumeric,
  faEnvelope,
  faMobileScreen,
  faFile,
} from '@fortawesome/pro-light-svg-icons';
import { faGripDotsVertical, faEllipsisVertical } from '@fortawesome/pro-regular-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { EntityCustomFields } from './customFields';
import { useUI } from '@/hooks/use-ui';
import { TicketField, TicketTypeFieldBankResponse } from '@/types/ticket-types';
import { ticketTypesApi } from '@/app/api/ticket-types';
import { DataTypeEnum } from '@/types/dataTypeEnum';




interface EntityAdditionalFieldsProps {
  ticketTypeId: string;
}

export const EntityAdditionalFields = ({ ticketTypeId }: EntityAdditionalFieldsProps) => {
  const [fieldBankData, setFieldBankData] = useState<TicketTypeFieldBankResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isCoreFieldsExpanded, setIsCoreFieldsExpanded] = useState(false);
  const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
  const { showSnackbar } = useUI();
  const router = useRouter();

  // Edit custom field drawer state (copied from customFields.tsx)
  const [openEditField, setOpenEditField] = useState(false);
  const [editCustomField, setEditCustomField] = useState({
    label: '',
    alias: '',
    type: DataTypeEnum.Text,
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
  });
  const [editDropdownOption, setEditDropdownOption] = useState('');
  const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);
  const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
  const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
  const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(null);

  // Drag and drop state for optional fields
  const [draggedFieldId, setDraggedFieldId] = useState<string | null>(null);
  const [dragOverFieldId, setDragOverFieldId] = useState<string | null>(null);

  // Field menu state
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedField, setSelectedField] = useState<TicketField | null>(null);
  // Track which field is being edited in the drawer
  const [editingFieldIdForDrawer, setEditingFieldIdForDrawer] = useState<string | null>(null);
  const [aliasError, setAliasError] = useState<string>('');
  const [editDropdownOptionError, setEditDropdownOptionError] = useState<string>('');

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

  // Helper function to check if field name/alias is unique
  const isFieldNameUnique = (name: string, allOptionalFields: TicketField[], allCustomFields: TicketField[], currentFieldId?: string): boolean => {
    if (!name.trim()) return true; // Empty names are handled by required validation
    
    const trimmedName = name.trim().toLowerCase();
    
    // Check against optional fields
    const optionalFieldMatch = allOptionalFields.some(field => {
      if (currentFieldId && field.id === currentFieldId) return false; // Exclude current field when editing
      const fieldAlias = field.fieldAlias?.toLowerCase() || '';
      const displayName = field.displayName?.toLowerCase() || '';
      const fieldName = field.fieldName?.toLowerCase() || '';
      return fieldAlias === trimmedName || displayName === trimmedName || fieldName === trimmedName;
    });
    
    if (optionalFieldMatch) return false;
    
    // Check against custom fields
    const customFieldMatch = allCustomFields.some(field => {
      if (currentFieldId && field.id === currentFieldId) return false; // Exclude current field when editing
      const fieldAlias = field.fieldAlias?.toLowerCase() || '';
      const displayName = field.displayName?.toLowerCase() || '';
      const fieldName = field.fieldName?.toLowerCase() || '';
      return fieldAlias === trimmedName || displayName === trimmedName || fieldName === trimmedName;
    });
    
    return !customFieldMatch;
  };

  // Fetch field bank data function
  const fetchFieldBankData = async () => {
    try {
      setLoading(true);
      const data = await ticketTypesApi.getTicketTypeFieldBank(ticketTypeId);
      setFieldBankData(data);
    } catch (error) {
      console.error('Failed to fetch ticket type field bank:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch field bank data on component mount
  useEffect(() => {
    if (ticketTypeId) {
      fetchFieldBankData();
    }
  }, [ticketTypeId]);

  // Use fieldBankData if available, otherwise fallback to hardcoded data
  const coreFieldsData = fieldBankData?.coreFields || [];
  const optionalFieldsData = fieldBankData?.optionalFields || [];
  const customFieldsData = fieldBankData?.customFields || [];

  // Initial form values - ensure they're always arrays
  const initialValues = {
    optionalFields: Array.isArray(optionalFieldsData) ? optionalFieldsData : [],
    customFields: Array.isArray(customFieldsData) ? customFieldsData : [],
  };

  // Show loading state if no fieldBankData is provided
  if (loading || !fieldBankData) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '400px', gap: 2 }}>
        <CircularProgress size={40} />
        <Typography variant="body1" color="text.secondary">
          Loading field bank data...
        </Typography>
      </Box>
    );
  }

  const handleAddDropdownOption = (isEdit: boolean = false) => {
    if (!isEdit) return;
    const option = editDropdownOption;
    if (option.trim()) {
      // Check for duplicates before adding
      if (isDropdownOptionDuplicate(option, editCustomField.dropdownOptions)) {
        setEditDropdownOptionError('This option already exists. Please enter a different value.');
        return;
      }

      setEditCustomField({
        ...editCustomField,
        dropdownOptions: [...editCustomField.dropdownOptions, option.trim()],
      });
      setEditDropdownOption('');
      setEditDropdownOptionError('');
    }
  };

  const handleRemoveDropdownOption = (index: number) => {
    setEditCustomField({
      ...editCustomField,
      dropdownOptions: editCustomField.dropdownOptions.filter((_, i) => i !== index),
    });
  };

  const handleDropdownOptionMenuOpen = (event: React.MouseEvent<HTMLElement>, index: number, isEdit: boolean) => {
    setDropdownOptionMenuAnchor(event.currentTarget);
    setSelectedDropdownOptionForMenu({ index, isEdit });
  };

  const handleDropdownOptionMenuClose = () => {
    setDropdownOptionMenuAnchor(null);
    setSelectedDropdownOptionForMenu(null);
  };

  const handleEditDropdownOption = () => {
    const index = selectedDropdownOptionForMenu?.index ?? null;
    if (index !== null) {
      setEditingDropdownOptionIndex(index);
      setEditingDropdownOptionValue(editCustomField.dropdownOptions[index]);
    }
    handleDropdownOptionMenuClose();
  };

  const handleDeleteDropdownOption = () => {
    const index = selectedDropdownOptionForMenu?.index ?? null;
    if (index !== null) {
      handleRemoveDropdownOption(index);
    }
    handleDropdownOptionMenuClose();
  };

  const handleUpdateDropdownOption = () => {
    const index = editingDropdownOptionIndex;
    if (index !== null && editingDropdownOptionValue.trim()) {
      const updatedOptions = [...editCustomField.dropdownOptions];
      updatedOptions[index] = editingDropdownOptionValue.trim();
      setEditCustomField({ ...editCustomField, dropdownOptions: updatedOptions });
      setEditingDropdownOptionIndex(null);
      setEditingDropdownOptionValue('');
    }
  };

  const handleCancelEditDropdownOption = () => {
    setEditingDropdownOptionIndex(null);
    setEditingDropdownOptionValue('');
  };

  const handleDropdownOptionDragStart = (e: React.DragEvent, index: number) => {
    setDraggedDropdownOptionIndex(index);
    e.dataTransfer.effectAllowed = 'move';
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
    const currentOptions = editCustomField.dropdownOptions;
    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      if (draggedIndex < currentOptions.length && targetIndex < currentOptions.length) {
        const updatedOptions = [...currentOptions];
        const [moved] = updatedOptions.splice(draggedIndex, 1);
        updatedOptions.splice(targetIndex, 0, moved);
        setEditCustomField({ ...editCustomField, dropdownOptions: updatedOptions });
      }
    }
    setDraggedDropdownOptionIndex(null);
    setDragOverDropdownOptionIndex(null);
  };

  // Drag and drop handlers for optional fields list
  const handleFieldDragStart = (e: React.DragEvent, fieldId: string) => {
    setDraggedFieldId(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `opt-field-${fieldId}`);
  };

  const handleFieldDragOver = (e: React.DragEvent, fieldId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverFieldId(fieldId);
  };

  const handleFieldDragLeave = () => {
    setDragOverFieldId(null);
  };

  const handleFieldDrop = (e: React.DragEvent, targetFieldId: string, setFieldValue: any, currentFields: TicketField[]) => {
    e.preventDefault();
    const draggedId = draggedFieldId;
    if (draggedId && draggedId !== targetFieldId) {
      const draggedIndex = currentFields.findIndex(f => f.id === draggedId);
      const targetIndex = currentFields.findIndex(f => f.id === targetFieldId);
      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newFields = [...currentFields];
        const [draggedItem] = newFields.splice(draggedIndex, 1);
        newFields.splice(targetIndex, 0, draggedItem);
        
        // Update sortOrder for all fields based on their new positions
        const updatedFields = newFields.map((field, index) => ({
          ...field,
          sortOrder: index,
        }));
        
        setFieldValue('optionalFields', updatedFields);
      }
    }
    setDraggedFieldId(null);
    setDragOverFieldId(null);
  };

  const handleUpdateCustomField = (setFieldValue: any, currentFields: TicketField[], allCustomFields: TicketField[]) => {
    if (editingFieldIdForDrawer !== null) {
      // Validate uniqueness before updating
      if (!isFieldNameUnique(editCustomField.alias, currentFields, allCustomFields, editingFieldIdForDrawer)) {
        showSnackbar('error', 'Field name already exists. Please choose a different name.');
        return;
      }

      const updatedFields = currentFields.map(f =>
        f.id === editingFieldIdForDrawer
          ? {
              ...f,
              fieldAlias: editCustomField.alias,
              showInSummary: !!editCustomField.showInSummary,
              isRequired: !!editCustomField.required,
            }
          : f
      );
      setFieldValue('optionalFields', updatedFields);
      showSnackbar('success', 'Field updated');
      setOpenEditField(false);
      setEditingFieldIdForDrawer(null);
      setAliasError('');
    }
  };

  // Field menu handlers
  const handleFieldMenuOpen = (event: React.MouseEvent<HTMLElement>, field: TicketField) => {
    setFieldMenuAnchor(event.currentTarget);
    setSelectedField(field);
  };

  const handleFieldMenuClose = () => {
    setFieldMenuAnchor(null);
    setSelectedField(null);
  };

  const handleEditFieldFromMenu = () => {
    if (selectedField) {
      handleDDOptionsOpen(selectedField);
    }
    handleFieldMenuClose();
  };

  const handleDDOptionsOpen = (field: TicketField) => {
    // Set up the edit field data
    setEditCustomField({
      label: field?.displayName || field?.fieldName || '',
      alias: field?.fieldAlias || '',
      type: field?.dataTypeId || DataTypeEnum.Text,
      required: !!field?.isRequired,
      showInSummary: !!field?.showInSummary,
      dropdownOptions: field?.dropdownGroup?.values?.map(v => v.displayText || v.value) || [],
    });
    setEditingFieldIdForDrawer(field?.id ?? null);
    setAliasError(''); // Reset error when opening
    setEditDropdownOptionError(''); // Reset dropdown error when opening
    setOpenEditField(true);
  };

  // Handle alias change with validation
  const handleAliasChange = (value: string, optionalFields: TicketField[], customFields: TicketField[]) => {
    setEditCustomField({ ...editCustomField, alias: value });
    
    // Validate uniqueness in real-time (only if alias is not empty)
    if (value.trim()) {
      if (!isFieldNameUnique(value, optionalFields, customFields, editingFieldIdForDrawer || undefined)) {
        setAliasError('Field name already exists. Please choose a different name.');
      } else {
        setAliasError('');
      }
    } else {
      setAliasError('');
    }
  };

  // Helper function to check if dropdown option is duplicate
  const isDropdownOptionDuplicate = (option: string, existingOptions: string[]): boolean => {
    if (!option.trim()) return false;
    const trimmedOption = option.trim().toLowerCase();
    return existingOptions.some(existing => existing.trim().toLowerCase() === trimmedOption);
  };

  // Handle dropdown option change with validation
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

  const handleFieldToggle = (fieldId: string, setFieldValue: any, currentFields: TicketField[]) => {
    const updatedFields = currentFields.map(field => (field.id === fieldId ? { ...field, isActive: !field.isActive } : field));
    setFieldValue('optionalFields', updatedFields);
  };

  const handleShowInSummaryToggle = (fieldId: string, setFieldValue: any, currentFields: TicketField[]) => {
    const updatedFields = currentFields.map(field => (field.id === fieldId ? { ...field, showInSummary: !field.showInSummary } : field));
  };

  const handleMandatoryToggle = (fieldId: string, setFieldValue: any, currentFields: TicketField[]) => {
    const updatedFields = currentFields.map(field => (field.id === fieldId ? { ...field, isRequired: !field.isRequired } : field));
    setFieldValue('optionalFields', updatedFields);
  };

  // Function to update ticket type field bank
  const updateTicketTypeFieldBank = async (optionalFields: TicketField[], customFields: TicketField[]) => {
    try {

      // Prepare the request payload
      // Note: customFields includes all fields, including deleted ones with isDeleted: true
      // This ensures soft deletion is properly handled on the backend
      const requestPayload = {
        coreFields: coreFieldsData, // Include core fields as required by the API
        optionalFields,
        customFields, // Includes all fields (active and deleted with isDeleted: true)
      };

      // Call the API to update the ticket type field bank
      const response = await ticketTypesApi.updateTicketTypeFieldBank(ticketTypeId, requestPayload);

      return { success: true, response };
    } catch (error) {
      console.error('Failed to update ticket type field bank:', error);
      throw error;
    }
  };

  return (
    <Formik
      key={`${ticketTypeId}-${fieldBankData?.optionalFields?.length || 0}-${fieldBankData?.customFields?.length || 0}`}
      initialValues={initialValues}
      enableReinitialize={true}
      onSubmit={async (values, { setSubmitting, setFieldError }) => {
        try {
          console.log('Form submitted:', values);
          
          // Use the update function
          await updateTicketTypeFieldBank(values.optionalFields, values.customFields);
          
          showSnackbar('success', 'Configuration saved successfully.');
          
          // Refetch data after successful update
          await fetchFieldBankData();
        } catch (error: any) {
          showSnackbar('error', error?.error?.message || 'Failed to save configuration. Please try again.');
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ values, setFieldValue, setFieldTouched, setFieldError, isSubmitting, dirty, isValid }) => {
        // Ensure values are always arrays to prevent filter errors
        const safeOptionalFields = Array.isArray(values.optionalFields) ? values.optionalFields : [];
        const safeCustomFields = Array.isArray(values.customFields) ? values.customFields : [];
        
        return (
        <Form>
          <Scrollbar sx={{ height: 'calc(100dvh - 188px)', marginTop: 2, overflowX: 'hidden' }} autoHide={true}>
        <Grid container spacing={2} rowSpacing={2}>
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Card>
              <CardHeader
                sx={{
                  padding: 3,
                  '& .MuiCardHeader-action': {
                    margin: 0,
                    alignSelf: 'center',
                  },
                }}
                action={
                  <IconButton sx={{ color: 'text.secondary' }} size='small' onClick={() => setIsCoreFieldsExpanded(!isCoreFieldsExpanded)}>
                    <SvgIcon sx={{ fontSize: '16px' }}>
                      <FontAwesomeIcon icon={isCoreFieldsExpanded ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                }
                title='System Fields'
                subheader='Predefined fields that appear on the ticket creation form, with options to enable optional fields and configure their settings as needed'
                titleTypographyProps={{
                  color: 'text.primary',
                  fontWeight: '600',
                  fontSize: '1.25rem',
                  variant: 'h6',
                }}
                subheaderTypographyProps={{
                  color: 'text.secondary',
                  variant: 'h6',
                }}
              ></CardHeader>
              {isCoreFieldsExpanded && <Divider />}

              {isCoreFieldsExpanded && (
                <CardContent sx={{ padding: '24px !important' }}>
                  <Grid container spacing={0}>
                    <Grid xs={12} md={5.7}>
                      <Stack>
                        <Stack direction='row' alignItems='center' justifyContent='space-between'>
                          <Typography
                            variant='h6'
                            sx={{
                              color: 'text.primary',
                              fontWeight: '600',
                              fontSize: '1.25rem',
                            }}
                          >
                            Core Fields
                          </Typography>

                          <SeverityPill color={'primary'} sx={{ ml: 1 }}>
                            {coreFieldsData.length} Fields
                          </SeverityPill>
                        </Stack>

                        <Typography variant='h6' sx={{ color: 'text.secondary', mt: 0.5 }}>
                          Mandatory system fields that cannot be removed or modified
                        </Typography>
                        <Grid container spacing={2} mt={2}>
                          <Grid xs={12} display='grid' gridTemplateColumns='repeat(1, 1fr)' gap={2}>
                            {coreFieldsData.map(field => (
                              <Card
                                sx={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  minHeight: '74px',
                                }}
                                key={field.id}
                              >
                                <Box p={2} display='flex' alignItems='center' flexDirection='row' gap={1.5} height='100%'>
                                  <Stack direction='row' gap={1} alignItems='center' justifyContent='space-between' flex={1}>
                                    <Stack direction='row' alignItems='center' gap={0}>
                                      <Checkbox checked={true} disabled={true} />
                                      <Stack direction='row' alignItems='center' gap={1}>
                                        <Typography variant='h6' sx={{ lineHeight: 1 }}>
                                          {field.displayName || field.fieldName}
                                        </Typography>
                                        {/* <SeverityPill color={'primary'}>{field.dataType?.displayName}</SeverityPill> */}
                                        <Chip label={fieldTypes.find(t => t.value === field.dataTypeId)?.label || 'Text'} size='small' color='primary' variant='outlined' />
                                      </Stack>
                                    </Stack>
                                    <Stack direction='row' alignItems='center' gap={1}>
                                      {/* <SeverityPill color={'primary'}>
                                        {field.required ? 'Required' : 'Optional'}
                                      </SeverityPill> */}

                                      <Chip label={field.isRequired ? 'Required' : 'Optional'} size='small' color='error' variant='outlined' />
                                      <Stack>
                                        <SvgIcon
                                          sx={{
                                            fontSize: 16,
                                            marginTop: '1px',
                                            color: theme => (theme.palette.mode === 'dark' ? 'primary.white' : 'text.secondary'),
                                          }}
                                        >
                                          <FontAwesomeIcon icon={faLock} />
                                        </SvgIcon>
                                      </Stack>
                                    </Stack>
                                  </Stack>
                                </Box>
                              </Card>
                            ))}
                          </Grid>
                        </Grid>
                      </Stack>
                    </Grid>
                    <Grid xs={12} md={0.6}>
                      <Stack
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '100%',
                        }}
                      >
                        <Divider orientation='vertical' />
                      </Stack>
                    </Grid>

                    <Grid xs={12} md={5.7}>
                      <Stack>
                        <Stack direction='row' alignItems='center' justifyContent='space-between'>
                          <Typography
                            variant='h6'
                            sx={{
                              color: 'text.primary',
                              fontWeight: '600',
                              fontSize: '1.25rem',
                            }}
                          >
                            Optional Fields
                          </Typography>

                          <SeverityPill color={'primary'} sx={{ ml: 1 }}>
                            {safeOptionalFields.filter(field => field.isActive).length}/{safeOptionalFields.length} Selected
                          </SeverityPill>
                        </Stack>
                        <Typography variant='h6' sx={{ color: 'text.secondary', mt: 0.5 }}>
                          Additional system-provided fields that can be toggled on or off based on your needs
                        </Typography>
                        <Grid container spacing={2} flex={1} mt={2}>
                          <Grid xs={12} display='grid' gridTemplateColumns='repeat(1, 1fr)' gap={2}>
                            {safeOptionalFields.length > 0 ? safeOptionalFields.map(field => (
                              <Card
                                onDragOver={safeOptionalFields.length > 1 ? e => handleFieldDragOver(e, field.id) : undefined}
                                onDragLeave={safeOptionalFields.length > 1 ? handleFieldDragLeave : undefined}
                                onDrop={safeOptionalFields.length > 1 ? e => handleFieldDrop(e, field.id, setFieldValue, safeOptionalFields) : undefined}
                                sx={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  opacity: safeOptionalFields.length > 1 && draggedFieldId === field.id ? 0.5 : 1,
                                  transform: safeOptionalFields.length > 1 && dragOverFieldId === field.id ? 'scale(1.02)' : 'scale(1)',
                                  transition: safeOptionalFields.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                                  '&:hover': {
                                    '.hover-button': {
                                      opacity: 1,
                                    },
                                  },
                                }}
                                key={field.id}
                              >
                                <Box p={2} display='flex' alignItems='center' flexDirection='row' gap={1.5}>
                                  <Stack direction='row' gap={2} justifyContent='space-between' alignItems='center' flex={1}>
                                    <Stack gap={1} direction='row' alignItems='center'>
                                      <Stack direction='row' alignItems='center' gap={0} minHeight={'32px'}>
                                        {safeOptionalFields.length > 1 && (
                                          <IconButton
                                            className='hover-button'
                                            size='small'
                                            draggable
                                            onDragStart={e => handleFieldDragStart(e, field.id)}
                                            sx={{
                                              color: 'text.secondary',
                                              cursor: 'grab',
                                              opacity: 0,
                                              transition: 'opacity 0.2s ease-in-out',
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
                                        <Stack>
                                          <Checkbox checked={field.isActive} onChange={() => handleFieldToggle(field.id, setFieldValue, safeOptionalFields)} />
                                        </Stack>
                                        <Typography variant='h6' sx={{ lineHeight: 1 }}>
                                          {field.displayName || field.fieldName}
                                        </Typography>
                                        {/* <SvgIcon sx={{ fontSize: 16, color: 'text.secondary' }}>
                                          <FontAwesomeIcon icon={faArrowRight} />
                                        </SvgIcon>
                                        <Typography
                                          variant="h6"
                                          sx={{ lineHeight: 1 }}
                                        >
                                          {field.fieldAlias}
                                        </Typography> */}
                                      </Stack>

                                      <Stack direction='row' alignItems='center' gap={1}>
                                        {/* <SeverityPill color={'primary'}>{field.type}</SeverityPill> */}
                                        <Chip label={fieldTypes.find(t => t.value === field.dataTypeId)?.label || 'Text'} size='small' color='primary' variant='outlined' />
                                      </Stack>
                                    </Stack>
                                    <Stack direction='row' gap={1} alignItems='center'>
                                      <FormControlLabel
                                        sx={{ margin: 0 }}
                                        control={
                                          <Switch disabled={!field.isActive} checked={field.isRequired} onChange={() => handleMandatoryToggle(field.id, setFieldValue, safeOptionalFields)} />
                                        }
                                        label='Required'
                                      />
                                      <IconButton
                                        size='small'
                                        onClick={e => handleFieldMenuOpen(e, field)}
                                        className='hover-button'
                                        sx={{
                                          opacity: 0,
                                          transition: 'opacity 0.3s ease-in-out',
                                          color: 'text.secondary',
                                          '&:hover': {
                                            color: 'primary.main',
                                            backgroundColor: 'primary.50',
                                          },
                                        }}
                                      >
                                        <MoreVertIcon fontSize='small' />
                                      </IconButton>
                                    </Stack>
                                  </Stack>
                                </Box>
                              </Card>
                            )) : (
                              <Grid xs={12}>
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
                                  <Stack direction='column' alignItems='center' gap={2}>
                                    <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                                      <FontAwesomeIcon icon={faList} />
                                    </SvgIcon>
                                    <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                                      No optional fields are available for this ticket type.
                                    </Typography>
                                  </Stack>
                                </Box>
                              </Grid>
                            )}
                          </Grid>
                        </Grid>
                      </Stack>
                    </Grid>
                  </Grid>
                </CardContent>
              )}
            </Card>
          </Grid>

          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Card>
              <CardHeader
                sx={{
                  padding: 3,
                  '& .MuiCardHeader-action': {
                    margin: 0,
                    alignSelf: 'center',
                  },
                }}
                action={
                  <IconButton sx={{ color: 'text.secondary' }} size='small' onClick={() => setIsCustomFieldsExpanded(!isCustomFieldsExpanded)}>
                    <SvgIcon sx={{ fontSize: '16px' }}>
                      <FontAwesomeIcon icon={isCustomFieldsExpanded ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                }
                title='Custom Fields'
                subheader='Create custom fields to organize your data effectively'
                titleTypographyProps={{
                  color: 'text.primary',
                  fontWeight: '600',
                  fontSize: '1.25rem',
                  variant: 'h6',
                }}
                subheaderTypographyProps={{
                  color: 'text.secondary',
                  variant: 'h6',
                }}
              ></CardHeader>
              {isCustomFieldsExpanded && <Divider />}

              {isCustomFieldsExpanded && (
                <CardContent sx={{ padding: '24px !important' }}>
                  <EntityCustomFields 
                    customFieldsData={safeCustomFields} 
                    formikProps={{
                      values,
                      setFieldValue,
                      getFieldProps: (name: string) => ({ name, value: (values as Record<string, unknown>)[name] }),
                      setFieldTouched,
                      setFieldError
                    }}
                  />
                </CardContent>
              )}
            </Card>
          </Grid>
        </Grid>
      </Scrollbar>
      <Grid container spacing={0} mt={'16px !important'}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack
            display={'flex'}
            flexDirection={'row'}
            justifyContent={'flex-end'}
            gap={2}
            sx={{
              position: { xs: 'fixed', sm: 'static' },
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: { xs: 1200, sm: 'auto' },
              bgcolor: { xs: 'background.paper', sm: 'transparent' },
                  boxShadow: { xs: '0 -2px 8px rgba(0,0,0,0.15)', sm: 'none' },
              px: { xs: 2, sm: 0 },
              py: { xs: 1.5, sm: 0 },
              mt: { xs: 0, sm: 2 },
            }}
          >
            <Button
              variant='text'
              color='inherit'
              onClick={() => {
                router.push(paths.dashboard.ticketTypes.index);
              }}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              variant='contained'
              color='primary'
              disabled={!dirty || isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </Stack>
        </Grid>
      </Grid>

      <CustomDrawer
        isOpen={openEditField}
        onClose={() => {
          setOpenEditField(false);
          setAliasError('');
          setEditDropdownOptionError('');
        }}
        title={editCustomField.label || 'Field Label'}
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
                    placeholder='Enter alias'
                    label='Alias'
                    fullWidth
                    value={editCustomField.alias}
                    onChange={e => handleAliasChange(e.target.value, safeOptionalFields, safeCustomFields)}
                    error={!!aliasError}
                    helperText={aliasError}
                    inputProps={{ maxLength: 40 }}
                  />
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                    {editCustomField.alias.length}/40 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl fullWidth variant='filled'>
                    <InputLabel id='select-label'>Field Type</InputLabel>
                    <Select
                      labelId='select-label'
                      placeholder='Select field type'
                      disabled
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
                {/* <FormControlLabel
                  sx={{ margin: 0 }}
                  control={
                    <Switch
                      checked={editCustomField.required}
                      disabled={!editCustomField.showInSummary}
                      onChange={(e) =>
                        setEditCustomField({ ...editCustomField, required: e.target.checked })
                      }
                    />
                  }
                  label="Required"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={editCustomField.showInSummary}
                      onChange={(e) => {
                        const isChecked = e.target.checked;
                        setEditCustomField({
                          ...editCustomField,
                          showInSummary: isChecked,
                          required: isChecked ? editCustomField.required : false,
                        });
                      }}
                    />
                  }
                  label="Show in Form"
                /> */}

                {/* {editCustomField.type === 'dropdown' && (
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
                                overflow: 'hidden',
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
                )} */}
              </Stack>
            </Scrollbar>
            <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
              <Button onClick={() => {
                setOpenEditField(false);
                setAliasError('');
                setEditDropdownOptionError('');
              }} variant='outlined'>
                Cancel
              </Button>
              <Button
                onClick={() => handleUpdateCustomField(setFieldValue, safeOptionalFields, safeCustomFields)}
                variant='contained'
                disabled={!editCustomField.label.trim() || !!aliasError || (editCustomField.type === DataTypeEnum.Dropdown && editCustomField.dropdownOptions.length === 0)}
              >
                Update Field
              </Button>
            </Stack>
          </Stack>
        }
      />

      <Menu
        anchorEl={dropdownOptionMenuAnchor}
        open={Boolean(dropdownOptionMenuAnchor)}
        onClose={handleDropdownOptionMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <MenuItem onClick={handleEditDropdownOption}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Option
        </MenuItem>
        <MenuItem onClick={handleDeleteDropdownOption} sx={{ color: 'error.main' }}>
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
          Delete Option
        </MenuItem>
      </Menu>

      {/* Field menu */}
      <Menu
        anchorEl={fieldMenuAnchor}
        open={Boolean(fieldMenuAnchor)}
        onClose={handleFieldMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
            },
          },
        }}
      >
        <MenuItem onClick={handleEditFieldFromMenu}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Field
        </MenuItem>
      </Menu>
        </Form>
        );
      }}
    </Formik>
  );
};
