import React, { useState, useEffect, useCallback } from 'react';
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
import ListSubheader from '@mui/material/ListSubheader';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputAdornment from '@mui/material/InputAdornment';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { HomeOutlined } from '@mui/icons-material';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import Grid from '@mui/material/Unstable_Grid2';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import { Formik, Form, Field, FieldArray, useFormikContext, useFormik } from 'formik';
import * as Yup from 'yup';
import {
  faPlus,
  faTrash,
  faEdit,
  faCalendar,
  faList,
  faImage,
  faSave,
  faUser,
  faMapMarkerAlt,
  faCalendarClock,
  faInputNumeric,
  faMobileScreen,
  faGripDotsVertical,
  faEnvelope,
  faAsterisk,
  faEllipsisVertical,
  faClone,
  faTimes,
  faCheck,
  faMemoCircleInfo,
  faServer,
  faArrowRight,
  faLock,
  faMagnifyingGlass,
  faText,
  faVideo,
  faFile,
  faTag,
  faBallotCheck,
  faNoteSticky,
  faPhotoFilmMusic,
  faTableList,
} from '@fortawesome/pro-regular-svg-icons';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-light-svg-icons';
import { SvgIcon, Switch, Tooltip, Menu, CardContent, useTheme, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, CircularProgress } from '@mui/material';
import { useRouter } from 'next/navigation';
import { paths } from 'src/paths';
import { useUI } from '@/hooks/use-ui';
import { SeverityPill } from 'src/components/severity-pill';
import { 
  FormConfiguration, 
  CreateFormConfigurationDraftRequest, 
  UpdateFormConfigurationDraftRequest,
  FormSection, 
  FormField, 
  InputConfig,
  DropdownGroup,
  DropdownValue,
  OptionGroup,
  OptionValue
} from '@/types/ticket-type-form-configurations';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { formConfigurationsApi } from '@/app/api/ticket-types/forms';
import { uuidv7 } from 'uuidv7';

// Mapping from form dropdown values to DataTypeEnum
const getDataTypeId = (dropdownSource: string): number => {
  switch (dropdownSource) {
    case 'text':
      return DataTypeEnum.Text;
    case 'number':
      return DataTypeEnum.Decimal;
    case 'date':
      return DataTypeEnum.Date;
    case 'datetime':
      return DataTypeEnum.DateTime;
    case 'dropdown':
      return DataTypeEnum.Dropdown;
    default:
      return DataTypeEnum.Text; // Default fallback
  }
};

// UI state management - using FormField and FormSection directly

const fieldTypes = [
  { value: 'VALUE', label: 'Data Type', icon: faTableList, group: 'other' },
  { value: 'MEDIA', label: 'Media', icon: faPhotoFilmMusic, group: 'other' },
  { value: 'OPTION_CHOICE', label: 'Option Choice', icon: faBallotCheck, group: 'other' },
  { value: 'NOTES', label: 'Notes', icon: faNoteSticky, group: 'other' },
];

// Group the field types
const otherFieldTypes = fieldTypes;

// Additional data structures from additionalFields.tsx
const coreFields = [
  { id: 0, label: 'ID', type: 'Text', required: true },
  { id: 1, label: 'Address', type: 'Text', required: false },
  { id: 2, label: 'Latitude', type: 'Decimal', required: true },
  { id: 3, label: 'Longitude', type: 'Decimal', required: true },
];

// Chip view interface
interface ChipView {
  id: string;
  label: string;
  value: string;
  isNotSaved: boolean;
  isDefault: boolean;
  formConfiguration?: FormConfiguration;
}

// Initial chip views will be populated from form configurations
const getInitialChipViews = (formConfigurations: FormConfiguration[]): ChipView[] => {
  return formConfigurations.map((config, index) => ({
    id: config.id,
    label: config.formName,
    value: config.id,
    isNotSaved: !config.isPublished,
    isDefault: index === 0,
    formConfiguration: config, // Store the full config for reference
  }));
};

// initialSections removed - will be replaced by data from getFormConfiguration

// Validation schemas
const createSectionValidationSchema = (existingNames: string[], currentName?: string) =>
  Yup.object({
    name: Yup.string()
      .required('Section name is required')
      .max(70, 'Section name must be 70 characters or less')
      .min(1, 'Section name must be at least 1 character')
      .test('unique-section-name', 'Section name already exists', (value) => {
        if (!value) return false;
        const normalizedInput = value.trim().toLowerCase();
        const normalizedCurrent = currentName ? currentName.trim().toLowerCase() : undefined;
        return !existingNames.some((n) => {
          const normalizedExisting = (n || '').trim().toLowerCase();
          if (normalizedCurrent && normalizedExisting === normalizedCurrent) return false;
          return normalizedExisting === normalizedInput;
        });
      }),
    isRepeatable: Yup.boolean(),
    showInSummary: Yup.boolean(),
  });

const fieldValidationSchema = Yup.object({
  label: Yup.string()
    .required('Field label is required')
    .max(100, 'Field label must be 100 characters or less')
    .min(1, 'Field label must be at least 1 character'),
  type: Yup.array()
    .of(Yup.mixed<'VALUE' | 'MEDIA' | 'OPTION_CHOICE' | 'NOTES'>()
      .oneOf(['VALUE', 'MEDIA', 'OPTION_CHOICE', 'NOTES']))
    .min(1, 'At least one attribute must be selected')
    .required('Attributes are required'),
  // VALUE (Data Type) validations
  dropdownSource: Yup.string().oneOf(['text', 'number', 'date', 'datetime', 'dropdown']).optional(),
  datatypesSource: Yup.string().oneOf(['custom', 'system']).optional(),
  dropdownOptions: Yup.array()
    .of(Yup.string().trim().min(1))
    .when(['type', 'dropdownSource'] as const, {
      is: (type: unknown, dropdownSource: unknown) =>
        Array.isArray(type) && type.includes('VALUE') && dropdownSource === 'dropdown',
      then: (schema: any) => (schema as Yup.ArraySchema<any, any, any, any>).min(1, 'Add at least one option'),
      otherwise: (schema) => schema.notRequired(),
    }),
  // OPTION_CHOICE validations (allow dynamic group IDs or 'custom')
  optionChoiceSource: Yup.string().optional(),
  optionChoiceOptions: Yup.array()
    .of(Yup.string().trim().min(1))
    .when(['type', 'optionChoiceSource'] as const, {
      is: (type: unknown, optionChoiceSource: unknown) =>
        Array.isArray(type) && (type as string[]).includes('OPTION_CHOICE') && optionChoiceSource === 'custom',
      then: (schema: any) => (schema as Yup.ArraySchema<any, any, any, any>).min(1, 'Add at least one option'),
      otherwise: (schema) => schema.notRequired(),
    }),
  // MEDIA/NOTES flags (kept for completeness)
  mediaSource: Yup.string().oneOf(['gallery', 'camera', 'both']).optional(),
  datatypesRequired: Yup.boolean(),
  mediaRequired: Yup.boolean(),
  optionChoiceRequired: Yup.boolean(),
  notesRequired: Yup.boolean(),
  required: Yup.boolean(),
  showInSummary: Yup.boolean(),
});

const createChipViewValidationSchema = (existingLabels: string[], currentLabel?: string) =>
  Yup.object({
    label: Yup.string()
      .required('Chip name is required')
      .min(1, 'Chip name must be at least 1 character')
      .test('unique-label', 'Form name already exists', (value) => {
        if (!value) return false;
        const normalizedInput = value.trim().toLowerCase();
        const normalizedCurrent = currentLabel ? currentLabel.trim().toLowerCase() : undefined;
        return !existingLabels.some((lbl) => {
          const normalizedExisting = (lbl || '').trim().toLowerCase();
          // Allow keeping the same name while editing the same chip
          if (normalizedCurrent && normalizedExisting === normalizedCurrent) return false;
          return normalizedExisting === normalizedInput;
        });
      }),
    value: Yup.string()
      .min(1, 'Chip value must be at least 1 character')
      .optional(),
  });

// Helper component for Section Form
const SectionForm = ({ 
  isEdit, 
  initialValues, 
  onSubmit, 
  onCancel,
  existingSectionNames,
}: {
  isEdit: boolean;
  initialValues: any;
  onSubmit: (values: any) => void;
  onCancel: () => void;
  existingSectionNames: string[];
}) => {
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={createSectionValidationSchema(existingSectionNames, isEdit ? initialValues?.name : undefined)}
      enableReinitialize={true}
      onSubmit={onSubmit}
    >
      {({ values, errors, touched, handleChange, handleBlur, setFieldValue, isValid, isSubmitting, validateForm }) => (
        <Form>
          <Stack spacing={2}>
            <TextField
              name="name"
              label="Section Name"
              placeholder="Enter section name"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.name && Boolean(errors.name)}
              helperText={touched.name && errors.name ? String(errors.name) : ''}
              inputProps={{ maxLength: 70 }}
              required
            />
            <Typography variant="caption" color="text.secondary">
              {values.name?.length || 0}/70 characters
            </Typography>
            
            <Tooltip title="Enables adding more than one instance of this section when filling the form.">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={values.isRepeatable}
                    onChange={(e) => setFieldValue('isRepeatable', e.target.checked)}
                  />
                }
                label="Repeatable section"
              />
            </Tooltip>
            
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" onClick={onCancel}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="contained" 
                disabled={!values.name?.trim() || !isValid}
              >
                {isEdit ? 'Update' : 'Add'}
              </Button>
            </Stack>
          </Stack>
        </Form>
      )}
    </Formik>
  );
};

// Helper function to convert InputConfig objects back to form values
const createFormValuesFromInputConfigs = (field: FormField): any => {
  const formValues: any = {
    id: field.id,
    label: field.fieldName,
    type: field.inputConfigs.map(config => config.inputTypeGroup),
    required: field.inputConfigs.some(config => config.requirementLevel === 'REQUIRED'),
    showInSummary: false,
    dropdownOptions: [],
    optionChoiceOptions: [],
    source: 'custom',
    dropdownSource: 'text',
    datatypesSource: 'custom',
    systemOption: 'city',
    mediaSource: 'gallery',
    optionChoiceSource: 'custom',
    dropdownRequired: false,
    textRequired: false,
    numberRequired: false,
    dateRequired: false,
    datetimeRequired: false,
    documentRequired: false,
    datatypesRequired: false,
    mediaRequired: false,
    optionChoiceRequired: false,
    notesRequired: false,
  };

  // Extract data from each InputConfig
  field.inputConfigs.forEach(config => {
    const configData = config.configurationJson ? JSON.parse(config.configurationJson) : {};
    
    switch (config.inputTypeGroup) {
      case 'VALUE':
        formValues.datatypesRequired = config.requirementLevel === 'REQUIRED';
        if (configData.dataType) {
          formValues.dropdownSource = configData.dataType;
        }
        // Handle dataTypeId if available
        if (config.dataTypeId) {
          // Map dataTypeId back to dropdownSource for form display
          const dataTypeMapping: { [key: number]: string } = {
            [DataTypeEnum.Text]: 'text',
            [DataTypeEnum.Decimal]: 'number',
            [DataTypeEnum.Date]: 'date',
            [DataTypeEnum.DateTime]: 'datetime',
            [DataTypeEnum.Dropdown]: 'dropdown',
          };
          formValues.dropdownSource = dataTypeMapping[config.dataTypeId] || 'text';
        }
        
        // Extract dropdown options from DropdownGroup
        if (config.dropdownGroup?.values) { 
          formValues.dropdownSource = 'dropdown';
          // Accept API payloads that may use isActive or isDeleted flags
          formValues.dropdownOptions = config.dropdownGroup.values
            .filter((v: any) => (v.isActive ?? true) && (v.isDeleted === undefined || !v.isDeleted))
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((v: any) => v.optionValue ?? v.value ?? v.displayText);
        }
        break;
      case 'MEDIA':
        formValues.mediaRequired = config.requirementLevel === 'REQUIRED';
        if (configData.source) {
          formValues.mediaSource = configData.source;
        }
        break;
      case 'OPTION_CHOICE':
        formValues.optionChoiceRequired = config.requirementLevel === 'REQUIRED';
        if (configData.source) {
          formValues.optionChoiceSource = configData.source;
        }
        
        // Extract option choice options from OptionGroup
        if (config.optionGroup?.values) {
          ;
          if (configData.source === 'predefined' && config.optionGroupId) {
            // Use the predefined option group ID
            formValues.optionChoiceSource = config.optionGroupId;
          } else {
            // Custom option group
            formValues.optionChoiceSource = 'custom';
            formValues.optionChoiceOptions = config.optionGroup.values
              .filter((v: any) => (v.isActive ?? true) && (v.isDeleted === undefined || !v.isDeleted))
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((v: any) => v.optionValue ?? v.value ?? v.displayText);
          }
        }
        break;
      case 'NOTES':
        formValues.notesRequired = config.requirementLevel === 'REQUIRED';
        break;
    }
  });

  return formValues;
};

// Helper function to convert Formik values to InputConfig objects
const createInputConfigsFromValues = (values: any, selectedFormConfiguration?: FormConfiguration): InputConfig[] => {
  const inputConfigs: InputConfig[] = [];
  let sortOrder = 0;

  // VALUE (Data Type) InputConfig
  if (Array.isArray(values.type) && values.type.includes('VALUE')) {
    const valueConfig: InputConfig = {
      id: uuidv7(),
      inputTypeGroup: 'VALUE',
      dataTypeId: getDataTypeId(values.dropdownSource || 'text'),
      requirementLevel: values.datatypesRequired ? 'REQUIRED' : 'OPTIONAL',
      sortOrder: sortOrder++,
    };

    // Add data type specific properties
    if (values.dropdownSource === 'dropdown') {
      // For dropdown, create a DropdownGroup with values
      const dropdownGroup: DropdownGroup = {
        id: uuidv7(),
        groupName: `${values.label || 'Field'} Options`,
        allowMultiSelect: false,
        values: (values.dropdownOptions || []).map((option: string, index: number) => ({
          id: uuidv7(),
          value: option,
          displayText: option,
          sortOrder: index,
          isActive: true,
        })),
      };
      
      valueConfig.dropdownGroup = dropdownGroup;
      valueConfig.configurationJson = JSON.stringify({
        dataType: 'dropdown',
        source: 'custom'
      });
    } else {
      // For other data types, store the type in configurationJson
      valueConfig.configurationJson = JSON.stringify({
        dataType: values.dropdownSource,
        source: 'custom'
      });
    }

    inputConfigs.push(valueConfig);
  }

  // MEDIA InputConfig
  if (Array.isArray(values.type) && values.type.includes('MEDIA')) {
    const mediaConfig: InputConfig = {
      id: uuidv7(),
      inputTypeGroup: 'MEDIA',
      requirementLevel: values.mediaRequired ? 'REQUIRED' : 'OPTIONAL',
      sortOrder: sortOrder++,
      maxFiles: 1, // Default to 1 file
    };

    // Store media source in configurationJson
    mediaConfig.configurationJson = JSON.stringify({
      source: values.mediaSource || 'gallery'
    });

    inputConfigs.push(mediaConfig);
  }

  // OPTION_CHOICE InputConfig
  if (Array.isArray(values.type) && values.type.includes('OPTION_CHOICE')) {
    const optionChoiceConfig: InputConfig = {
      id: uuidv7(),
      inputTypeGroup: 'OPTION_CHOICE',
      requirementLevel: values.optionChoiceRequired ? 'REQUIRED' : 'OPTIONAL',
      sortOrder: sortOrder++,
    };

    // Handle predefined option group or create custom one
    if (values.optionChoiceSource === 'custom' && values.optionChoiceOptions?.length > 0) {
      // Create custom OptionGroup for user-defined options
      const optionGroup: OptionGroup = {
        id: uuidv7(),
        groupName: `${values.label || 'Field'} Options`,
        description: 'User-defined option choices',
        isMultiSelect: false,
        values: values.optionChoiceOptions.map((option: string, index: number) => ({
          id: uuidv7(),
          value: option,
          optionValue: option,
          sortOrder: index,
          isActive: true,
        })),
      };
      
      optionChoiceConfig.optionGroup = optionGroup;
      optionChoiceConfig.configurationJson = JSON.stringify({
        source: 'custom',
        options: values.optionChoiceOptions || []
      });
    } else if (values.optionChoiceSource && values.optionChoiceSource !== 'custom') {
      // Use predefined option group
      const selectedGroup = selectedFormConfiguration?.availableOptionGroups?.find(
        group => group.id === values.optionChoiceSource
      );
      
      if (selectedGroup) {
        optionChoiceConfig.optionGroupId = selectedGroup.id;
        optionChoiceConfig.optionGroup = selectedGroup;
        optionChoiceConfig.configurationJson = JSON.stringify({
          source: 'predefined',
          optionGroupId: selectedGroup.id
        });
      }
    }

    inputConfigs.push(optionChoiceConfig);
  }

  // NOTES InputConfig
  if (Array.isArray(values.type) && values.type.includes('NOTES')) {
    const notesConfig: InputConfig = {
      id: uuidv7(),
      inputTypeGroup: 'NOTES',
      requirementLevel: values.notesRequired ? 'REQUIRED' : 'OPTIONAL',
      sortOrder: sortOrder++,
      maxLength: 1000, // Default max length for notes
    };

    inputConfigs.push(notesConfig);
  }

  return inputConfigs;
};

// Helper component for Field Form
const FieldForm = ({ 
  isEdit, 
  initialValues, 
  onSubmit, 
  onCancel,
  selectedFormConfiguration
}: {
  isEdit: boolean;
  initialValues: any;
  onSubmit: (field: FormField) => void;
  onCancel: () => void;
  selectedFormConfiguration?: FormConfiguration;
}) => {
  const [isDataTypesExpanded, setIsDataTypesExpanded] = useState(true);
  const [isMediaExpanded, setIsMediaExpanded] = useState(true);
  const [isOptionChoiceExpanded, setIsOptionChoiceExpanded] = useState(true);
  const [isNotesExpanded, setIsNotesExpanded] = useState(true);
  const [newDropdownOption, setNewDropdownOption] = useState('');
  const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
  const [newOptionChoiceOption, setNewOptionChoiceOption] = useState('');
  const [editingOptionChoiceOptionIndex, setEditingOptionChoiceOptionIndex] = useState<number | null>(null);
  const [editingOptionChoiceOptionValue, setEditingOptionChoiceOptionValue] = useState('');
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={fieldValidationSchema}
      validateOnMount
      enableReinitialize={true}
      onSubmit={(values) => {
        // Create InputConfig objects from the form values
        const inputConfigs = createInputConfigsFromValues(values, selectedFormConfiguration);
        
        // Create the complete FormField object
        const field: FormField = {
          id: isEdit ? initialValues.id : uuidv7(),
          fieldName: values.label,
          displayName: values.label,
          sortOrder: isEdit ? initialValues.sortOrder : 0, // Will be set by parent component
          inputConfigs: inputConfigs,
        };
        
        // Call the parent onSubmit with the complete FormField
        onSubmit(field);
      }}
    >
      {({ values, errors, touched, handleChange, handleBlur, setFieldValue, isValid, isSubmitting, validateForm }) => (
        <Form>
          <Stack spacing={2}>
            <TextField
              name="label"
              label={isEdit ? "Field Label" : "Field Name"}
              placeholder={isEdit ? "Enter field label" : "Enter Field Name"}
              value={values.label}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.label && Boolean(errors.label)}
              helperText={touched.label && errors.label ? String(errors.label) : ''}
              inputProps={{ maxLength: isEdit ? 40 : 100 }}
              fullWidth
              required
            />
            <Typography variant="caption" color="text.secondary">
              {values.label?.length || 0}/{isEdit ? 40 : 100} characters
            </Typography>

            <FormControl fullWidth variant="filled" error={touched.type && Boolean(errors.type)}>
              <InputLabel id="select-label">Attributes</InputLabel>
              <Select
                labelId="select-label"
                multiple
                value={values.type || []}
                onChange={(e) => {
                  const value = typeof e.target.value === 'string' ? e.target.value.split(',') : (e.target.value as string[]);
                  setFieldValue('type', value);
                  // If VALUE attribute is removed, clear dropdown-related values to enforce validation
                  if (!value.includes('VALUE')) {
                    setFieldValue('dropdownOptions', []);
                  }
                  // Re-validate immediately to update isValid and button state
                  validateForm();
                }}
                displayEmpty
                required
                MenuProps={{
                  PaperProps: {
                    style: {
                      maxHeight: 300,
                      overflow: 'auto',
                    },
                  },
                }}
                renderValue={(selected) => {
                  if (Array.isArray(selected) && selected.length > 0) {
                    return (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {selected.map(val => {
                          const fieldType = fieldTypes.find(t => t.value === val);
                          return (
                            <Chip
                              key={val}
                              label={fieldType?.label || val}
                              size="small"
                              color="primary"
                              variant="outlined"
                              icon={
                                <FontAwesomeIcon
                                  style={{
                                    fontSize: '14px',
                                    marginRight: '0',
                                    marginLeft: '8px',
                                  }}
                                  icon={fieldType?.icon || faText}
                                />
                              }
                            />
                          );
                        })}
                      </Box>
                    );
                  }
                  return selected;
                }}
              >
                {otherFieldTypes.map(type => (
                  <MenuItem key={type.value} value={type.value}>
                    <Checkbox checked={values.type?.indexOf(type.value) > -1} />
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <FontAwesomeIcon icon={type.icon} />
                      <Typography>{type.label}</Typography>
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
              {touched.type && errors.type && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 2 }}>
                  {String(errors.type)}
                </Typography>
              )}
            </FormControl>

            {/* Attribute-specific configurations inside Formik */}
            {Array.isArray(values.type) && values.type.includes('VALUE') && (
              <Card>
                <CardContent sx={{ p: '16px !important' }}>
                  <Stack spacing={2}>
                    <Stack direction="row" alignItems="center" spacing={2} justifyContent="space-between">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexDirection: 'row' }}>
                        <IconButton onClick={() => setIsDataTypesExpanded(!isDataTypesExpanded)}>
                          <SvgIcon sx={{ fontSize: '16px' }}>
                            <FontAwesomeIcon icon={isDataTypesExpanded ? faChevronUp : faChevronDown} />
                          </SvgIcon>
                        </IconButton>
                        <Typography variant="subtitle1">Data Type</Typography>
                      </Box>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={Boolean(values.datatypesRequired)}
                            onChange={(e) => setFieldValue('datatypesRequired', e.target.checked)}
                          />
                        }
                        label="Required"
                      />
                    </Stack>
                    {isDataTypesExpanded && (
                      <>
                        <FormControl fullWidth variant="filled">
                          <InputLabel id="datatypes-label">Field Type</InputLabel>
                          <Select
                            labelId="datatypes-label"
                            label="Field Type"
                            value={values.dropdownSource || 'text'}
                            onChange={(e) => {
                              const v = e.target.value as string;
                              setFieldValue('dropdownSource', v, true);
                              if (v === 'dropdown') {
                                setFieldValue('datatypesSource', 'custom', true);
                                setFieldValue('systemOption', '', true);
                              } else {
                                setFieldValue('datatypesSource', undefined, true);
                                setFieldValue('systemOption', '', true);
                              }
                            }}
                          >
                            <MenuItem value="text">Text</MenuItem>
                            <MenuItem value="number">Decimal</MenuItem>
                            <MenuItem value="date">Date</MenuItem>
                            <MenuItem value="datetime">Date Time</MenuItem>
                            <MenuItem value="dropdown">Dropdown</MenuItem>
                          </Select>
                        </FormControl>
                        {false && values.dropdownSource === 'dropdown' && (
                          /* Temporarily hidden: Source selector (User Defined / System Defined) */
                          <FormControl fullWidth variant="filled">
                            <InputLabel id="dd-source-label">Source</InputLabel>
                            <Select
                              labelId="dd-source-label"
                              label="Source"
                              value={values.datatypesSource || 'custom'}
                              onChange={(e) => setFieldValue('datatypesSource', e.target.value)}
                            >
                              <MenuItem value="custom">User Defined</MenuItem>
                              <MenuItem value="system">System Defined</MenuItem>
                            </Select>
                          </FormControl>
                        )}

                        {false && values.dropdownSource === 'dropdown' && values.datatypesSource === 'system' && (
                          /* Temporarily hidden: System defined option selector */
                          <FormControl fullWidth variant="filled">
                            <InputLabel id="system-options-label">Select Option</InputLabel>
                            <Select
                              labelId="system-options-label"
                              label="Select Option"
                              value={values.systemOption || ''}
                              onChange={(e) => setFieldValue('systemOption', e.target.value)}
                            >
                              <MenuItem value="city">City</MenuItem>
                              <MenuItem value="location">Location</MenuItem>
                              <MenuItem value="region">Region</MenuItem>
                              <MenuItem value="state">State</MenuItem>
                            </Select>
                          </FormControl>
                        )}

                        {values.dropdownSource === 'dropdown' && (
                          <Stack spacing={2}>
                            <Stack direction="row" alignItems="flex-start" spacing={1}>
                              <Stack flex={1}>
                                <TextField
                                  fullWidth
                                  label="Add new option"
                                  placeholder="Add new option"
                                  inputProps={{ maxLength: 50 }}
                                  value={newDropdownOption}
                                  onChange={(e) => setNewDropdownOption(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      if (newDropdownOption.trim()) {
                                        setFieldValue('dropdownOptions', [...(values.dropdownOptions || []), newDropdownOption.trim()]);
                                        setNewDropdownOption('');
                                      }
                                    }
                                  }}
                                />
                                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                                  {(newDropdownOption?.length || 0)}/50 characters
                                </Typography>
                              </Stack>
                              <Button
                                sx={{ mt: '8px !important' }}
                                variant="contained"
                                onClick={() => {
                                  if (!newDropdownOption.trim()) return;
                                  setFieldValue('dropdownOptions', [...(values.dropdownOptions || []), newDropdownOption.trim()]);
                                  setNewDropdownOption('');
                                }}
                                disabled={!newDropdownOption.trim()}
                              >
                                Add
                              </Button>
                            </Stack>

                            {(values.dropdownOptions || []).map((option: string, index: number) => (
                              <Stack key={index} direction="row" alignItems="center" spacing={1}>
                                <TextField
                                  fullWidth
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
                                  value={editingDropdownOptionIndex === index ? editingDropdownOptionValue : option}
                                  disabled={editingDropdownOptionIndex !== index}
                                  onChange={(e) => {
                                    if (editingDropdownOptionIndex === index) {
                                      setEditingDropdownOptionValue(e.target.value);
                                    }
                                  }}
                                />
                                {editingDropdownOptionIndex === index ? (
                                  <Stack direction="row" spacing={0.5}>
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        const updated = [...(values.dropdownOptions || [])];
                                        updated[index] = editingDropdownOptionValue.trim();
                                        setFieldValue('dropdownOptions', updated);
                                        setEditingDropdownOptionIndex(null);
                                        setEditingDropdownOptionValue('');
                                      }}
                                      disabled={!editingDropdownOptionValue.trim()}
                                      sx={{ color: 'success.main' }}
                                    >
                                      <FontAwesomeIcon icon={faCheck} fontSize={16} />
                                    </IconButton>
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        setEditingDropdownOptionIndex(null);
                                        setEditingDropdownOptionValue('');
                                      }}
                                      sx={{ color: 'error.main' }}
                                    >
                                      <FontAwesomeIcon icon={faTimes} fontSize={16} />
                                    </IconButton>
                                  </Stack>
                                ) : (
                                  <Stack direction="row" spacing={0.5}>
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        setEditingDropdownOptionIndex(index);
                                        setEditingDropdownOptionValue(option);
                                      }}
                                      sx={{ color: 'text.secondary' }}
                                    >
                                      <FontAwesomeIcon icon={faEllipsisVertical} fontSize={16} />
                                    </IconButton>
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        const updated = [...(values.dropdownOptions || [])];
                                        updated.splice(index, 1);
                                        setFieldValue('dropdownOptions', updated);
                                      }}
                                      sx={{ color: 'text.secondary' }}
                                    >
                                      <FontAwesomeIcon icon={faTrash} fontSize={16} />
                                    </IconButton>
                                  </Stack>
                                )}
                              </Stack>
                            ))}
                          </Stack>
                        )}
                        
                      </>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            )}

            {Array.isArray(values.type) && values.type.includes('MEDIA') && (
              <Card>
                <CardContent sx={{ p: '16px !important' }}>
                  <Stack spacing={2}>
                    <Stack direction="row" alignItems="center" spacing={2} justifyContent="space-between">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexDirection: 'row' }}>
                        <IconButton onClick={() => setIsMediaExpanded(!isMediaExpanded)}>
                          <SvgIcon sx={{ fontSize: '16px' }}>
                            <FontAwesomeIcon icon={isMediaExpanded ? faChevronUp : faChevronDown} />
                          </SvgIcon>
                        </IconButton>
                        <Typography variant="subtitle1">Media Options</Typography>
                      </Box>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={Boolean(values.mediaRequired)}
                            onChange={(e) => setFieldValue('mediaRequired', e.target.checked)}
                          />
                        }
                        label="Required"
                      />
                    </Stack>
                    {false && isMediaExpanded && (
                      /* Temporarily hidden: Media source selector */
                      <FormControl fullWidth variant="filled">
                        <InputLabel id="media-source-label">Source</InputLabel>
                        <Select
                          labelId="media-source-label"
                          label="Source"
                          value={values.mediaSource || 'gallery'}
                          onChange={(e) => setFieldValue('mediaSource', e.target.value)}
                        >
                          <MenuItem value="gallery">Gallery</MenuItem>
                          <MenuItem value="camera">Camera</MenuItem>
                          <MenuItem value="both">Both</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            )}

            {Array.isArray(values.type) && values.type.includes('OPTION_CHOICE') && (
              <Card>
                <CardContent sx={{ p: '16px !important' }}>
                  <Stack spacing={2}>
                    <Stack direction="row" alignItems="center" spacing={2} justifyContent="space-between">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexDirection: 'row' }}>
                        <IconButton onClick={() => setIsOptionChoiceExpanded(!isOptionChoiceExpanded)}>
                          <SvgIcon sx={{ fontSize: '16px' }}>
                            <FontAwesomeIcon icon={isOptionChoiceExpanded ? faChevronUp : faChevronDown} />
                          </SvgIcon>
                        </IconButton>
                        <Typography variant="subtitle1">Option Choice Options</Typography>
                      </Box>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={Boolean(values.optionChoiceRequired)}
                            onChange={(e) => setFieldValue('optionChoiceRequired', e.target.checked)}
                          />
                        }
                        label="Required"
                      />
                    </Stack>
                    {isOptionChoiceExpanded && (
                      <>
                        <FormControl fullWidth variant="filled">
                          <InputLabel id="option-group">Option Group</InputLabel>
                          <Select
                            labelId="option-group"
                            label="Option Group"
                            value={values.optionChoiceSource || 'custom'}
                            onChange={(e) => setFieldValue('optionChoiceSource', e.target.value)}
                          >
                            {selectedFormConfiguration?.availableOptionGroups?.map((group) => (
                              <MenuItem key={group.id} value={group.id}>
                                {group.groupName}
                              </MenuItem>
                            ))}
                            <MenuItem value="custom">User Defined</MenuItem>
                          </Select>
                        </FormControl>

                        {values.optionChoiceSource === 'custom' && (
                        <Stack spacing={2}>
                          <Stack direction="row" alignItems="flex-start" spacing={1}>
                            <Stack flex={1}>
                              <TextField
                                fullWidth
                                label="Add new option"
                                placeholder="Add new option"
                                inputProps={{ maxLength: 50 }}
                                value={newOptionChoiceOption}
                                onChange={(e) => setNewOptionChoiceOption(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if (newOptionChoiceOption.trim()) {
                                      setFieldValue('optionChoiceOptions', [...(values.optionChoiceOptions || []), newOptionChoiceOption.trim()]);
                                      setNewOptionChoiceOption('');
                                    }
                                  }
                                }}
                              />
                              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                                {(newOptionChoiceOption?.length || 0)}/50 characters
                              </Typography>
                            </Stack>
                            <Button
                              sx={{ mt: '8px !important' }}
                              variant="contained"
                              onClick={() => {
                                if (!newOptionChoiceOption.trim()) return;
                                setFieldValue('optionChoiceOptions', [...(values.optionChoiceOptions || []), newOptionChoiceOption.trim()]);
                                setNewOptionChoiceOption('');
                              }}
                              disabled={!newOptionChoiceOption.trim()}
                            >
                              Add
                            </Button>
                          </Stack>

                          {(values.optionChoiceOptions || []).map((option: string, index: number) => (
                            <Stack key={index} direction="row" alignItems="center" spacing={1}>
                              <TextField
                                fullWidth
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
                                value={editingOptionChoiceOptionIndex === index ? editingOptionChoiceOptionValue : option}
                                disabled={editingOptionChoiceOptionIndex !== index}
                                onChange={(e) => {
                                  if (editingOptionChoiceOptionIndex === index) {
                                    setEditingOptionChoiceOptionValue(e.target.value);
                                  }
                                }}
                              />
                              {editingOptionChoiceOptionIndex === index ? (
                                <Stack direction="row" spacing={0.5}>
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      const updated = [...(values.optionChoiceOptions || [])];
                                      updated[index] = editingOptionChoiceOptionValue.trim();
                                      setFieldValue('optionChoiceOptions', updated);
                                      setEditingOptionChoiceOptionIndex(null);
                                      setEditingOptionChoiceOptionValue('');
                                    }}
                                    disabled={!editingOptionChoiceOptionValue.trim()}
                                    sx={{ color: 'success.main' }}
                                  >
                                    <FontAwesomeIcon icon={faCheck} fontSize={16} />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      setEditingOptionChoiceOptionIndex(null);
                                      setEditingOptionChoiceOptionValue('');
                                    }}
                                    sx={{ color: 'error.main' }}
                                  >
                                    <FontAwesomeIcon icon={faTimes} fontSize={16} />
                                  </IconButton>
                                </Stack>
                              ) : (
                                <Stack direction="row" spacing={0.5}>
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      setEditingOptionChoiceOptionIndex(index);
                                      setEditingOptionChoiceOptionValue(option);
                                    }}
                                    sx={{ color: 'text.secondary' }}
                                  >
                                    <FontAwesomeIcon icon={faEllipsisVertical} fontSize={16} />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      const updated = [...(values.optionChoiceOptions || [])];
                                      updated.splice(index, 1);
                                      setFieldValue('optionChoiceOptions', updated);
                                    }}
                                    sx={{ color: 'text.secondary' }}
                                  >
                                    <FontAwesomeIcon icon={faTrash} fontSize={16} />
                                  </IconButton>
                                </Stack>
                              )}
                            </Stack>
                          ))}
                        </Stack>
                      )}
                    </>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            )}

            {Array.isArray(values.type) && values.type.includes('NOTES') && (
              <Card>
                <CardContent sx={{ p: '16px !important' }}>
                  <Stack spacing={2}>
                    <Stack direction="row" alignItems="center" spacing={2} justifyContent="space-between">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexDirection: 'row' }}>
                        <IconButton onClick={() => setIsNotesExpanded(!isNotesExpanded)} disabled>
                          <SvgIcon sx={{ fontSize: '16px' }}>
                            <FontAwesomeIcon icon={isNotesExpanded ? faChevronUp : faChevronDown} />
                          </SvgIcon>
                        </IconButton>
                        <Typography variant="subtitle1">Notes Options</Typography>
                      </Box>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={Boolean(values.notesRequired)}
                            onChange={(e) => setFieldValue('notesRequired', e.target.checked)}
                          />
                        }
                        label="Required"
                      />
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* Field type specific configurations will be added here */}
            {/* This is a simplified version - the full implementation would include all the field type configurations */}
            
            <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end' sx={{ mt: 2 }}>
            <Button onClick={onCancel} variant='outlined'>
                Cancel
              </Button>
            <Button
              type="submit"
              variant='contained'
              disabled={
                !isValid ||
                isSubmitting ||
                (Array.isArray(values.type) && values.type.includes('VALUE') && values.dropdownSource === 'dropdown' && ((values.dropdownOptions?.length || 0) < 1))
              }
            >
                {isEdit ? 'Update Field' : 'Add Field'}
              </Button>
            </Stack>
          </Stack>
        </Form>
      )}
    </Formik>
  );
};

interface TemplateFieldsMultiProps {
  formConfigurations: FormConfiguration[];
  isLoading: boolean;
  error: string | null;
  ticketTypeId: string;
}

export const TemplateFieldsMulti = ({ 
  formConfigurations, 
  isLoading, 
  error, 
  ticketTypeId 
}: TemplateFieldsMultiProps) => {
  const theme = useTheme();
  const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
  
  // Local state to track all form configurations (prop + newly created ones)
  const [allFormConfigurations, setAllFormConfigurations] = useState<FormConfiguration[]>(formConfigurations || []);
  
  // Update local state when prop changes
  useEffect(() => {
    setAllFormConfigurations(formConfigurations || []);
  }, [formConfigurations]);
  
  const [isEditDataTypesExpanded, setIsEditDataTypesExpanded] = useState(true);
  const [isDataTypesExpanded, setIsDataTypesExpanded] = useState(true);
  const [isEditMediaExpanded, setIsEditMediaExpanded] = useState(true);
  const [isMediaExpanded, setIsMediaExpanded] = useState(true);
  const [isEditOptionChoiceExpanded, setIsEditOptionChoiceExpanded] = useState(true);
  const [isOptionChoiceExpanded, setIsOptionChoiceExpanded] = useState(true);
  const { showSnackbar } = useUI();

  // Helper function to check if a field is required based on its type
  const isFieldRequired = (field: FormField, fieldType: string) => {
    return field.inputConfigs.some(config => config.requirementLevel === 'REQUIRED');
  };

  // Helper function to get the display label for Data Type field
  const getDataTypeLabel = (field: FormField) => {
    // If any input config is a VALUE type, treat it as a Data Type field
    const hasValueConfig = field.inputConfigs.some(config => config.inputTypeGroup === 'VALUE');
    if (hasValueConfig) {
          return 'Data Type';
    }
    return 'Data Type';
  };
  const [sections, setSections] = useState<FormSection[]>([]);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [showAddSectionForm, setShowAddSectionForm] = useState(false);
  const [openAddField, setOpenAddField] = useState(false);
  const [openEditField, setOpenEditField] = useState(false);
  const [editingCustomFieldId, setEditingCustomFieldId] = useState<string | null>(null);
  const [newSectionName, setNewSectionName] = useState('');
  const [newSectionRepeatable, setNewSectionRepeatable] = useState(false);
  const [newSectionShowInSummary, setNewSectionShowInSummary] = useState(false);
  const [hideEmptyState, setHideEmptyState] = useState(true);
  const [newField, setNewField] = useState({
    id: '',
    label: '',
    type: [] as string[],
    required: false,
    textRequired: false,
    numberRequired: false,
    dateRequired: false,
    datetimeRequired: false,
    documentRequired: false,
    datatypesRequired: false,
    dropdownRequired: false,
    mediaRequired: false,
    optionChoiceRequired: false,
    notesRequired: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
    optionChoiceOptions: [] as string[],
    source: 'custom' as string,
    dropdownSource: 'text' as string,
    datatypesSource: 'custom' as string,
    systemOption: 'city' as string,
    mediaSource: 'gallery' as string,
    optionChoiceSource: 'custom' as string,
  });
  const [editCustomField, setEditCustomField] = useState({
    id: '',
    label: '',
    type: [] as string[],
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
    optionChoiceOptions: [] as string[],
    source: 'custom' as string,
    dropdownSource: 'text' as string,
    datatypesSource: 'custom' as string,
    systemOption: 'city' as string,
    mediaSource: 'gallery' as string,
    optionChoiceSource: 'custom' as string,
    dropdownRequired: false,
    textRequired: false,
    numberRequired: false,
    dateRequired: false,
    datetimeRequired: false,
    documentRequired: false,
    datatypesRequired: false,
    mediaRequired: false,
    optionChoiceRequired: false,
    notesRequired: false,
  });
  const [newDropdownOption, setNewDropdownOption] = useState('');
  const [editDropdownOption, setEditDropdownOption] = useState('');
  const [newOptionChoiceOption, setNewOptionChoiceOption] = useState('');
  const [editOptionChoiceOption, setEditOptionChoiceOption] = useState('');
  const [editingOptionChoiceOptionIndex, setEditingOptionChoiceOptionIndex] = useState<number | null>(null);
  const [editingOptionChoiceOptionValue, setEditingOptionChoiceOptionValue] = useState('');
  const [selectedOptionChoiceOptionForMenu, setSelectedOptionChoiceOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);
  const [optionChoiceOptionMenuAnchor, setOptionChoiceOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [draggedOptionChoiceOptionIndex, setDraggedOptionChoiceOptionIndex] = useState<number | null>(null);
  const [dragOverOptionChoiceOptionIndex, setDragOverOptionChoiceOptionIndex] = useState<number | null>(null);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editSectionName, setEditSectionName] = useState('');
  const [editSectionRepeatable, setEditSectionRepeatable] = useState(false);
  const [editSectionShowInSummary, setEditSectionShowInSummary] = useState(false);
  const [sectionMenuAnchor, setSectionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedSectionForMenu, setSelectedSectionForMenu] = useState<string | null>(null);
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedFieldForMenu, setSelectedFieldForMenu] = useState<string | null>(null);
  const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);
  const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
  const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
  const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(null);
  const [openTooltipSectionId, setOpenTooltipSectionId] = useState<string | null>(null);
  const [openTooltipRightPanelId, setOpenTooltipRightPanelId] = useState<string | null>(null);
  const [openTooltipFieldId, setOpenTooltipFieldId] = useState<string | null>(null);
  const router = useRouter();

  const [chipViews, setChipViews] = useState<ChipView[]>(getInitialChipViews(allFormConfigurations));
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [editingChip, setEditingChip] = useState<any>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [nextChipId, setNextChipId] = useState(4);
  const [editingChipId, setEditingChipId] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [sectionDeleteConfirmOpen, setSectionDeleteConfirmOpen] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState<string | null>(null);
  const [selectedFormConfiguration, setSelectedFormConfiguration] = useState<FormConfiguration | null>(null);
  const [isLoadingFormData, setIsLoadingFormData] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [initialFetchAttempted, setInitialFetchAttempted] = useState(false);
  const [formConfigFetchError, setFormConfigFetchError] = useState<string | null>(null);
  const [hasEmptySections, setHasEmptySections] = useState<boolean>(false);

  // Additional state variables from additionalFields.tsx
  const [searchValue, setSearchValue] = useState<string>('');
  const [isCoreFieldsExpanded, setIsCoreFieldsExpanded] = useState(false);
  const [isAdditionalFieldsExpanded, setIsAdditionalFieldsExpanded] = useState(false);
  const [selectedChipView, setSelectedChipView] = useState<string>('default');
  const [editingFieldIdForDrawer, setEditingFieldIdForDrawer] = useState<number | null>(null);

  // Check sections length on mount and when sections change
  useEffect(() => {
    handleCheckSectionsLength();
  }, [sections]);

  // Check for empty sections (sections with no fields)
  const checkEmptySections = useCallback(() => {
    const activeSections = sections.filter(s => !s.isDeleted);
    const hasEmpty = activeSections.some(section => 
      !section.fields || section.fields.filter(f => !f.isDeleted).length === 0
    );
    setHasEmptySections(hasEmpty);
  }, [sections]);

  // Update empty sections check whenever sections change
  useEffect(() => {
    checkEmptySections();
  }, [sections, checkEmptySections]);

  // Helper function to check if a section is empty
  const isSectionEmpty = useCallback((section: FormSection): boolean => {
    return !section.fields || section.fields.filter(f => !f.isDeleted).length === 0;
  }, []);

  // Drag and drop state
  const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null);
  const [draggedFieldId, setDraggedFieldId] = useState<string | null>(null);
  const [dragOverSectionId, setDragOverSectionId] = useState<string | null>(null);
  const [dragOverFieldId, setDragOverFieldId] = useState<string | null>(null);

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

  const handleAddOptionChoiceOption = (isEdit: boolean = false) => {
    const option = isEdit ? editOptionChoiceOption : newOptionChoiceOption;
    if (option.trim()) {
      if (isEdit) {
        setEditCustomField({
          ...editCustomField,
          optionChoiceOptions: [...editCustomField.optionChoiceOptions, option.trim()],
        });
        setEditOptionChoiceOption('');
      } else {
        setNewField({
          ...newField,
          optionChoiceOptions: [...newField.optionChoiceOptions, option.trim()],
        });
        setNewOptionChoiceOption('');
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

  const handleRemoveOptionChoiceOption = (index: number, isEdit: boolean = false) => {
    if (isEdit) {
      setEditCustomField({
        ...editCustomField,
        optionChoiceOptions: editCustomField.optionChoiceOptions.filter((_, i) => i !== index),
      });
    } else {
      setNewField({
        ...newField,
        optionChoiceOptions: newField.optionChoiceOptions.filter((_, i) => i !== index),
      });
    }
  };

  const handleOptionChoiceOptionMenuOpen = (event: React.MouseEvent<HTMLElement>, index: number, isEdit: boolean) => {
    setSelectedOptionChoiceOptionForMenu({ index, isEdit });
    setOptionChoiceOptionMenuAnchor(event.currentTarget);
  };

  const handleOptionChoiceOptionMenuClose = () => {
    setOptionChoiceOptionMenuAnchor(null);
    setSelectedOptionChoiceOptionForMenu(null);
  };

  const handleEditOptionChoiceOption = () => {
    if (selectedOptionChoiceOptionForMenu) {
      const { index, isEdit } = selectedOptionChoiceOptionForMenu;
      const currentOptions = isEdit ? editCustomField.optionChoiceOptions : newField.optionChoiceOptions;
      setEditingOptionChoiceOptionIndex(index);
      setEditingOptionChoiceOptionValue(currentOptions[index]);
    }
    handleOptionChoiceOptionMenuClose();
  };

  const handleUpdateOptionChoiceOption = () => {
    if (editingOptionChoiceOptionIndex !== null) {
      const isEdit = openEditField;
      const index = editingOptionChoiceOptionIndex;

      if (isEdit) {
        const updatedOptions = [...editCustomField.optionChoiceOptions];
        updatedOptions[index] = editingOptionChoiceOptionValue;
        setEditCustomField({ ...editCustomField, optionChoiceOptions: updatedOptions });
      } else {
        const updatedOptions = [...newField.optionChoiceOptions];
        updatedOptions[index] = editingOptionChoiceOptionValue;
        setNewField({ ...newField, optionChoiceOptions: updatedOptions });
      }
      setEditingOptionChoiceOptionIndex(null);
      setEditingOptionChoiceOptionValue('');
    }
  };

  const handleCancelEditOptionChoiceOption = () => {
    setEditingOptionChoiceOptionIndex(null);
    setEditingOptionChoiceOptionValue('');
  };

  const handleOptionChoiceOptionDragStart = (e: React.DragEvent, index: number) => {
    setDraggedOptionChoiceOptionIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleOptionChoiceOptionDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverOptionChoiceOptionIndex(index);
  };

  const handleOptionChoiceOptionDragLeave = () => {
    setDragOverOptionChoiceOptionIndex(null);
  };

  const handleOptionChoiceOptionDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const draggedIndex = draggedOptionChoiceOptionIndex;

    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      const isEdit = openEditField;
      const currentOptions = isEdit ? editCustomField.optionChoiceOptions : newField.optionChoiceOptions;

      if (draggedIndex < currentOptions.length && targetIndex < currentOptions.length) {
        const newOptions = [...currentOptions];
        const [draggedOption] = newOptions.splice(draggedIndex, 1);
        newOptions.splice(targetIndex, 0, draggedOption);

        if (isEdit) {
          setEditCustomField({ ...editCustomField, optionChoiceOptions: newOptions });
        } else {
          setNewField({ ...newField, optionChoiceOptions: newOptions });
        }
      }
    }

    setDraggedOptionChoiceOptionIndex(null);
    setDragOverOptionChoiceOptionIndex(null);
  };

  const handleDeleteOptionChoiceOptionFromMenu = () => {
    if (selectedOptionChoiceOptionForMenu) {
      const { index, isEdit } = selectedOptionChoiceOptionForMenu;
      handleRemoveOptionChoiceOption(index, isEdit);
    }
    handleOptionChoiceOptionMenuClose();
  };

  const handleAddSection = (values: any) => {
      const newSectionId = uuidv7();
      const newSection: FormSection = {
        id: newSectionId,
        sectionName: values.name,
        displayName: values.name,
        isRepeatable: values.isRepeatable,
        sortOrder: sections.filter(s => !s.isDeleted).length,
        fields: [],
      };

      // Add the new section
      const updatedSections = [...sections, newSection];
      setSections(updatedSections);
      formik.setValues({ sections: updatedSections });
      setSelectedSection(newSectionId);

      setNewSectionName('');
      setNewSectionRepeatable(false);
      setNewSectionShowInSummary(false);
  };

  const handleDeleteSection = (sectionId: string) => {
    const sectionToDelete = sections.find(s => s.id === sectionId);
    if (sectionToDelete) {
      setSectionToDelete(sectionId);
      setSectionDeleteConfirmOpen(true);
    }
  };

  const handleConfirmDeleteSection = () => {
    if (sectionToDelete) {
      const sectionName = sections.find(s => s.id === sectionToDelete)?.sectionName || 'Unknown';
      const updatedSections = sections.map(section =>
        section.id === sectionToDelete
          ? { ...section, isDeleted: true }
          : section
      );
      setSections(updatedSections);
      formik.setValues({ sections: updatedSections });
      if (selectedSection === sectionToDelete) {
        // Find the first non-deleted section to select
        const activeSections = updatedSections.filter(s => !s.isDeleted);
        setSelectedSection(activeSections.length > 0 ? activeSections[0].id : null);
      }
      // Check if we need to show empty state after deletion
      handleCheckSectionsLength();
      showSnackbar('success', 'Section deleted successfully.');
    }
    setSectionDeleteConfirmOpen(false);
    setSectionToDelete(null);
  };

  const handleCancelDeleteSection = () => {
    setSectionDeleteConfirmOpen(false);
    setSectionToDelete(null);
  };

  const handleCheckSectionsLength = () => {
    if (sections.filter(s => !s.isDeleted).length === 0) {
      setHideEmptyState(false);
    } else {
      setHideEmptyState(true);
    }
  };

  const handleSelectSection = (sectionId: string) => {
    setSelectedSection(sectionId);
  };

  const handleAddField = (field: FormField) => {
      const updatedSections = sections.map(section => {
        if (section.id === selectedSection) {
          // Set the correct sort order for the new field
          const newFieldWithSortOrder: FormField = {
            ...field,
            sortOrder: section.fields.length,
          };
          return { ...section, fields: [...section.fields, newFieldWithSortOrder] };
        }
        return section;
      });
      setSections(updatedSections);
      formik.setValues({ sections: updatedSections });
      
      // Reset the form state
      setNewField({
        id: '',
        label: '',
        type: [],
        required: false,
        textRequired: false,
        numberRequired: false,
        dateRequired: false,
        datetimeRequired: false,
        documentRequired: false,
        datatypesRequired: false,
        dropdownRequired: false,
        mediaRequired: false,
        optionChoiceRequired: false,
        notesRequired: false,
        showInSummary: false,
        dropdownOptions: [],
        optionChoiceOptions: [],
        source: 'custom',
        dropdownSource: 'text',
        datatypesSource: 'custom',
        systemOption: 'city',
        mediaSource: 'gallery',
        optionChoiceSource: 'custom',
      });
      setNewDropdownOption('');
      setNewOptionChoiceOption('');
      setEditingOptionChoiceOptionIndex(null);
      setEditingOptionChoiceOptionValue('');
      setOpenAddField(false);
  };

  const handleDeleteField = (fieldId: string) => {
    const updatedSections = sections.map(section => {
      if (section.id === selectedSection) {
        return {
          ...section,
          fields: section.fields.map(f => {
            if (f.id !== fieldId) return f;
            return {
              ...f,
              isDeleted: true,
              inputConfigs: Array.isArray(f.inputConfigs)
                ? f.inputConfigs.map(cfg => ({ ...cfg, isDeleted: true }))
                : f.inputConfigs,
            };
          }),
        };
      }
      return section;
    });
    setSections(updatedSections);
    formik.setValues({ sections: updatedSections });
  };

  const handleEditCustomField = (fieldId: string) => {
    const currentSection = selectedSection ? sections.find(s => s.id === selectedSection) : null;
    const field = currentSection?.fields.find(f => f.id === fieldId);
    if (field) {
      // Convert the FormField to form values using the helper function
      const formValues = createFormValuesFromInputConfigs(field);
      setEditCustomField(formValues);
      setEditingCustomFieldId(fieldId);
      setOpenEditField(true);
    }
  };

  const handleUpdateCustomField = (field: FormField) => {
    if (editingCustomFieldId) {
      const updatedSections = sections.map(section => {
        if (section.id === selectedSection) {
          return {
            ...section,
            fields: section.fields.map(f => (f.id === editingCustomFieldId ? field : f)),
          };
        }
        return section;
      });
      setSections(updatedSections);
      formik.setValues({ sections: updatedSections });
      setOpenEditField(false);
      setEditingCustomFieldId(null);
      setEditCustomField({
        id: '',
        label: '',
        type: ['VALUE'],
        required: false,
        showInSummary: false,
        dropdownOptions: [],
        optionChoiceOptions: [],
        source: 'custom',
        dropdownSource: 'text',
        datatypesSource: 'custom',
        systemOption: 'city',
        mediaSource: 'gallery',
        optionChoiceSource: 'custom',
        dropdownRequired: false,
        textRequired: false,
        numberRequired: false,
        dateRequired: false,
        datetimeRequired: false,
        documentRequired: false,
        datatypesRequired: false,
        mediaRequired: false,
        optionChoiceRequired: false,
        notesRequired: false,
      });
      setEditDropdownOption('');
      setEditOptionChoiceOption('');
      setEditingOptionChoiceOptionIndex(null);
      setEditingOptionChoiceOptionValue('');
    }
  };

  const handleEditSection = (sectionId: string) => {
    const section = sections.find(s => s.id === sectionId);
    if (section) {
      setEditSectionName(section.sectionName);
      setEditSectionRepeatable(section.isRepeatable);
      setEditSectionShowInSummary(false);
      setEditingSectionId(sectionId);
    }
  };

  const handleUpdateSection = (values: any) => {
    if (editingSectionId) {
      const updatedSections = sections.map(section =>
        section.id === editingSectionId
          ? {
              ...section,
              sectionName: values.name,
              displayName: values.name, // Update displayName to match sectionName
              isRepeatable: values.isRepeatable,
              showInSummary: values.showInSummary,
            }
          : section
      );
      setSections(updatedSections);
      // Sync with Formik so draft button becomes enabled
      formik.setValues({ sections: updatedSections });
      setEditingSectionId(null);
      setEditSectionName('');
      setEditSectionRepeatable(false);
      setEditSectionShowInSummary(false);
    }
  };

  const handleCancelEditSection = () => {
    setEditingSectionId(null);
    setEditSectionName('');
    setEditSectionRepeatable(false);
    setEditSectionShowInSummary(false);
  };

  const handleSectionMenuOpen = (event: React.MouseEvent<HTMLElement>, sectionId: string) => {
    event.stopPropagation();
    setSectionMenuAnchor(event.currentTarget);
    setSelectedSectionForMenu(sectionId);
  };

  const handleSectionMenuClose = () => {
    setSectionMenuAnchor(null);
    setSelectedSectionForMenu(null);
  };

  const handleSectionMenuEdit = () => {
    if (selectedSectionForMenu) {
      handleEditSection(selectedSectionForMenu);
    }
    handleSectionMenuClose();
  };

  const handleSectionMenuDelete = () => {
    if (selectedSectionForMenu) {
      handleDeleteSection(selectedSectionForMenu);
    }
    handleSectionMenuClose();
  };

  const handleFieldMenuOpen = (event: React.MouseEvent<HTMLElement>, fieldId: string) => {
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

  const handleCloneSection = () => {
    if (selectedSectionForMenu) {
      const sectionToClone = sections.find(s => s.id === selectedSectionForMenu);
      if (sectionToClone) {
        const newSectionId = uuidv7();
        const clonedSection: FormSection = {
          ...sectionToClone,
          id: newSectionId,
          sectionName: `${sectionToClone.sectionName} - Copy`,
          displayName: `${sectionToClone.displayName} - Copy`,
          sortOrder: sections.filter(s => !s.isDeleted).length,
          fields: sectionToClone.fields.map(field => ({
            ...field,
            id: uuidv7(),
            inputConfigs: field.inputConfigs?.map(inputConfig => ({
              ...inputConfig,
              id: uuidv7(),
            })) || [],
          })),
        };

        // Add the cloned section
        const updatedSections = [...sections, clonedSection];
        setSections(updatedSections);
        formik.setValues({ sections: updatedSections });
        setSelectedSection(newSectionId);
        showSnackbar('success', 'Section cloned successfully.');
      }
    }
    handleSectionMenuClose();
  };

  const handleCloneField = () => {
    if (selectedFieldForMenu) {
      const currentSection = selectedSection ? sections.find(s => s.id === selectedSection) : null;
      const fieldToClone = currentSection?.fields.find(f => f.id === selectedFieldForMenu);

      if (currentSection && fieldToClone) {
        const newFieldId = uuidv7();
        const clonedField: FormField = {
          ...fieldToClone,
          id: newFieldId,
          fieldName: `${fieldToClone.fieldName} - Copy`,
          displayName: `${fieldToClone.displayName} - Copy`,
          sortOrder: currentSection.fields.length,
        };

        const updatedSections = sections.map(section => {
          if (section.id === selectedSection) {
            return { ...section, fields: [...section.fields, clonedField] };
          }
          return section;
        });
        setSections(updatedSections);
            formik.setValues({ sections: updatedSections });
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

  // Drag and drop handlers for sections
  const handleSectionDragStart = (e: React.DragEvent, sectionId: string) => {
    setDraggedSectionId(sectionId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `section-${sectionId}`);
  };

  const handleSectionDragOver = (e: React.DragEvent, sectionId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverSectionId(sectionId);
  };

  const handleSectionDragLeave = () => {
    setDragOverSectionId(null);
  };

  const handleSectionDrop = (e: React.DragEvent, targetSectionId: string) => {
    e.preventDefault();
    const draggedId = draggedSectionId;

    if (draggedId && draggedId !== targetSectionId) {
      const draggedIndex = sections.findIndex(s => s.id === draggedId);
      const targetIndex = sections.findIndex(s => s.id === targetSectionId);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newSections = [...sections];
        const [draggedSection] = newSections.splice(draggedIndex, 1);
        newSections.splice(targetIndex, 0, draggedSection);
        
        // Update sortOrder for all sections
        const updatedSections = newSections.map((section, index) => ({
          ...section,
          sortOrder: index
        }));
        
        setSections(updatedSections);
        formik.setValues({ sections: updatedSections });
      }
    }

    setDraggedSectionId(null);
    setDragOverSectionId(null);
  };

  // Drag and drop handlers for fields
  const handleFieldDragStart = (e: React.DragEvent, fieldId: string) => {
    setDraggedFieldId(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `field-${fieldId}`);
  };

  const handleFieldDragOver = (e: React.DragEvent, fieldId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverFieldId(fieldId);
  };

  const handleFieldDragLeave = () => {
    setDragOverFieldId(null);
  };

  const handleFieldDrop = (e: React.DragEvent, targetFieldId: string) => {
    e.preventDefault();
    const draggedId = draggedFieldId;

    if (draggedId && draggedId !== targetFieldId) {
      const currentSection = selectedSection ? sections.find(s => s.id === selectedSection) : null;
      if (currentSection) {
        const draggedIndex = currentSection.fields.findIndex(f => f.id === draggedId);
        const targetIndex = currentSection.fields.findIndex(f => f.id === targetFieldId);

        if (draggedIndex !== -1 && targetIndex !== -1) {
          const updatedSections = sections.map(section => {
            if (section.id === selectedSection) {
              const newFields = [...section.fields];
              const [draggedField] = newFields.splice(draggedIndex, 1);
              newFields.splice(targetIndex, 0, draggedField);
              
              // Update sortOrder for all fields in this section
              const fieldsWithUpdatedSortOrder = newFields.map((field, index) => ({
                ...field,
                sortOrder: index
              }));
              
              return { ...section, fields: fieldsWithUpdatedSortOrder };
            }
            return section;
          });
          setSections(updatedSections);
          formik.setValues({ sections: updatedSections });
        }
      }
    }

    setDraggedFieldId(null);
    setDragOverFieldId(null);
  };

  const handleOpenTooltip = (sectionId: string, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipSectionId(sectionId);
    }
  };

  const handleCloseTooltip = () => {
    setOpenTooltipSectionId(null);
  };

  const handleOpenTooltipRightPanel = (sectionId: string, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipRightPanelId(sectionId);
    }
  };

  const handleCloseTooltipRightPanel = () => {
    setOpenTooltipRightPanelId(null);
  };

  const handleOpenTooltipField = (fieldId: string, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipFieldId(fieldId);
    }
  };

  const handleCloseTooltipField = () => {
    setOpenTooltipFieldId(null);
  };

  // Formik form for managing sections and fields
  const formik = useFormik({
    initialValues: {
      sections: [] as FormSection[],
    },
    enableReinitialize: true,
    onSubmit: async (values) => {
      await handleSave();
    },
  });

  // Auto-save function
  const autoSave = useCallback(async () => {
    if (!selectedFormConfiguration || !formik.dirty || isSaving) {
      return;
    }

    try {
      setIsSaving(true);
      console.log('🔄 Auto-saving form configuration draft...');

      // Use sections from Formik
      const formSections: FormSection[] = formik.values.sections;

      if (draftId) {
        // Update existing draft
        console.log('📝 Updating existing draft:', draftId);
        const updateRequest: UpdateFormConfigurationDraftRequest = {
          jsonData: {
            sections: formSections
          }
        };
        await formConfigurationsApi.updateFormConfigurationDraft(draftId, updateRequest);
        console.log('✅ Draft updated successfully');
      } else {
        // Create new draft
        console.log('📝 Creating new draft');
        const draftRequest: CreateFormConfigurationDraftRequest = {
          jsonData: {
            sections: formSections
          }
        };
        const response = await formConfigurationsApi.createFormConfigurationDraft(selectedFormConfiguration.id, draftRequest);
        setDraftId(response.draftId);
        console.log('✅ Draft created successfully with ID:', response.draftId);
      }
      
      // Reset Formik dirty state
      formik.resetForm({ values: formik.values });
      console.log('✅ Auto-save completed successfully');
    } catch (error) {
      console.error('❌ Auto-save failed:', error);
      showSnackbar('error', `Auto-save failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSaving(false);
    }
  }, [selectedFormConfiguration, formik.dirty, isSaving, showSnackbar, formik, draftId]);

  // Manual save function
  const handleSave = useCallback(async () => {
    if (!selectedFormConfiguration || !formik.dirty || isSaving) {
      return;
    }

    // Check for empty sections before saving
    if (hasEmptySections) {
      showSnackbar('error', 'Cannot save: All sections must have at least one field');
      return;
    }

    try {
      setIsSaving(true);
      console.log('🔄 Saving form configuration draft...');

      // Use sections from Formik
      const formSections: FormSection[] = formik.values.sections;

      if (draftId) {
        // Update existing draft
        console.log('📝 Updating existing draft:', draftId);
        const updateRequest: UpdateFormConfigurationDraftRequest = {
          jsonData: {
            sections: formSections
          }
        };
        await formConfigurationsApi.updateFormConfigurationDraft(draftId, updateRequest);
        showSnackbar('success', 'Form configuration draft updated successfully');
        console.log('✅ Draft updated successfully');
      } else {
        // Create new draft
        console.log('📝 Creating new draft');
        const draftRequest: CreateFormConfigurationDraftRequest = {
          jsonData: {
            sections: formSections
          }
        };
        const response = await formConfigurationsApi.createFormConfigurationDraft(selectedFormConfiguration.id, draftRequest);
        setDraftId(response.draftId);
        showSnackbar('success', 'Form configuration draft created successfully');
        console.log('✅ Draft created successfully with ID:', response.draftId);
      }
      
      // Reset Formik dirty state
      formik.resetForm({ values: formik.values });
      console.log('✅ Save completed successfully');
    } catch (error) {
      console.error('❌ Save failed:', error);
      showSnackbar('error', `Save failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSaving(false);
    }
  }, [selectedFormConfiguration, formik.dirty, isSaving, showSnackbar, formik, draftId, hasEmptySections]);

  // Publish function
  const handlePublish = useCallback(async () => {
    if (!selectedFormConfiguration || isPublishing) {
      return;
    }

    // Check for empty sections before publishing
    if (hasEmptySections) {
      showSnackbar('error', 'Cannot publish: All sections must have at least one field');
      return;
    }

    try {
      setIsPublishing(true);
      console.log('🚀 Publishing form configuration...');

      // Use sections from Formik
      const formSections: FormSection[] = formik.values.sections;

      let currentDraftId = draftId;

      // Always persist latest changes to a draft first
      if (currentDraftId) {
        console.log('📝 Updating existing draft before publish:', currentDraftId);
        const updateRequest: UpdateFormConfigurationDraftRequest = {
          jsonData: {
            sections: formSections,
          },
        };
        await formConfigurationsApi.updateFormConfigurationDraft(currentDraftId, updateRequest);
      } else {
        console.log('📝 No draft exists, creating draft before publish...');
        const draftRequest: CreateFormConfigurationDraftRequest = {
          jsonData: {
            sections: formSections,
          },
        };
        const draftResponse = await formConfigurationsApi.createFormConfigurationDraft(selectedFormConfiguration.id, draftRequest);
        currentDraftId = draftResponse.draftId;
        setDraftId(currentDraftId);
        console.log('✅ Draft created with ID:', currentDraftId);
      }

      // Now publish the draft
      console.log('🚀 Publishing draft:', currentDraftId);
      const publishResponse = await formConfigurationsApi.publishFormConfigurationDraft(currentDraftId);
      
      // Clear the draft ID since it's now published
      setDraftId(null);
      
      // Reset Formik dirty state
      formik.resetForm({ values: formik.values });
      
      showSnackbar('success', `Form configuration published successfully!`);
      console.log('✅ Publish completed successfully:', publishResponse);

      // Mark selected configuration as published in local state so UI updates immediately
      setSelectedFormConfiguration(prev => prev ? { ...prev, isPublished: true } : prev);
      setAllFormConfigurations(prev => prev.map(cfg => cfg.id === selectedFormConfiguration.id ? { ...cfg, isPublished: true } : cfg));
      setChipViews(prev => prev.map(chip =>
        chip.id === selectedFormConfiguration.id
          ? {
              ...chip,
              isNotSaved: false,
              formConfiguration: {
                ...chip.formConfiguration,
                isPublished: true,
              },
            }
          : chip
      ));
    } catch (error) {
      console.error('❌ Publish failed:', error);
      showSnackbar('error', `Publish failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsPublishing(false);
    }
  }, [selectedFormConfiguration, isPublishing, formik, draftId, showSnackbar, hasEmptySections]);

  // Auto-save when changes are detected (with debounce)
  useEffect(() => {
    // Only auto-save if form is dirty, configuration is selected, and not currently loading data
    if (formik.dirty && selectedFormConfiguration && !isLoadingFormData) {
      const timeoutId = setTimeout(() => {
        autoSave();
      }, 10000); // 10 second debounce

      return () => clearTimeout(timeoutId);
    }
  }, [formik.dirty, selectedFormConfiguration, isLoadingFormData, autoSave]);

  // Additional handlers from additionalFields.tsx
  const handleChipViewChange = useCallback(async (value: string): Promise<void> => {
    if (isLoadingFormData) {
      return;
    }
    setSelectedChipView(value);
    
    // Find the chip view to get the form configuration ID
    const selectedChip = chipViews.find(chip => chip.value === value);
    const targetFormId = selectedChip?.id || value; // Fallback to value (ID) if chipViews not yet updated
    if (targetFormId) {
      try {
        console.log('🔄 Fetching form configuration for chip:', selectedChip?.label || value, 'ID:', targetFormId);
        setIsLoadingFormData(true);
        setFormConfigFetchError(null); // Clear any previous errors
        
        // Reset form and draft ID before API call
        formik.resetForm();
        setDraftId(null);
        
        // Fetch the detailed form configuration data
        const formData = await formConfigurationsApi.getFormConfiguration(targetFormId);
        console.log('✅ Form configuration fetched:', formData);
        
        // Set draft ID from API response
        setDraftId(formData.draftId);
        
        // Replace sections with data from API response
        if (formData.sections && Array.isArray(formData.sections)) {
          console.log('🔄 Replacing sections with API data:', formData.sections);
          
          // Filter out deleted sections and fields
          const filteredSections: FormSection[] = formData.sections
            .filter(section => !section.isDeleted)
            .map(section => ({
              ...section,
              fields: section.fields.filter(field => !field.isDeleted)
            }));
          
          // Keep selectedFormConfiguration in sync with filtered sections/fields
          setSelectedFormConfiguration({ ...formData, sections: filteredSections });

          // Update Formik values and reset dirty state (since we're loading, not editing)
          formik.resetForm({ values: { sections: filteredSections } });
          setSections(filteredSections);
          
          // Set the first non-deleted section as selected if sections exist
          if (filteredSections.length > 0) {
            setSelectedSection(filteredSections[0].id);
          }
        }
      } catch (error) {
        console.error('❌ Error fetching form configuration:', error);
        const errorMessage = `Failed to load form configuration: ${error instanceof Error ? error.message : 'Unknown error'}`;
        setFormConfigFetchError(errorMessage);
        showSnackbar('error', errorMessage);
      } finally {
        setIsLoadingFormData(false);
      }
    }
  }, [chipViews, isLoadingFormData, showSnackbar]);

  const handleMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>, chip: any): void => {
    console.log('📋 Menu opened for chip:', chip);
    setAnchorEl(event.currentTarget);
    setEditingChip(chip);
  }, []);

  const handleMenuClose = useCallback((): void => {
    setAnchorEl(null);
    // Only reset states if we're not in edit mode
    if (editingChipId === null) {
      setEditingChip(null);
    }
  }, [editingChipId]);

  const handleEditChip = useCallback((): void => {
    if (editingChip) {
      console.log('Editing chip:', editingChip);
      setEditingChipId(editingChip.id);
      setAnchorEl(null);
    }
  }, [editingChip]);

  const handleDeleteChip = useCallback((): void => {
    console.log('🗑️ Delete chip clicked, editingChip:', editingChip);
    setDeleteConfirmOpen(true);
    // Don't close the menu yet, we need to preserve editingChip
    setAnchorEl(null);
  }, [editingChip]);

  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    console.log('🗑️ Confirm delete called, editingChip:', editingChip);
    if (editingChip) {
      try {
        console.log('🗑️ Calling deleteFormConfiguration API for ID:', editingChip.id);
        // Call the API to delete the form configuration
        await formConfigurationsApi.deleteFormConfiguration(editingChip.id);
        console.log('✅ Form configuration deleted successfully');

        // Update the chip views by removing the deleted chip
      setChipViews(prev => prev.filter(chip => chip.id !== editingChip.id));
        
        // Update the form configurations by removing the deleted one
        setAllFormConfigurations(prev => prev.filter(config => config.id !== editingChip.id));
        
        // If the deleted chip was selected, select and load the next available chip
        const remainingChips = chipViews.filter(chip => chip.id !== editingChip.id);
        const nextChip = remainingChips[0];
        if (selectedChipView === editingChip.value && nextChip) {
          setSelectedChipView(nextChip.value);
          await handleChipViewChange(nextChip.value);
        } else if (remainingChips.length === 0) {
          // Clear current selection and form state if none remain
          setSelectedChipView('');
          setSelectedFormConfiguration(null);
          setSections([]);
          formik.resetForm({ values: { sections: [] } });
        }

        // Show success message
        showSnackbar('success', `Form configuration "${editingChip.label}" deleted successfully`);
      } catch (error) {
        console.error('❌ Error deleting form configuration:', error);
        showSnackbar('error', `Failed to delete form configuration: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
    setDeleteConfirmOpen(false);
    setEditingChip(null);
  }, [editingChip, selectedChipView, chipViews, showSnackbar]);

  const handleCancelDelete = useCallback((): void => {
    setDeleteConfirmOpen(false);
    setEditingChip(null);
  }, []);

  const handleAddNewChip = useCallback((): void => {
    setIsAddingNew(true);
  }, []);

  const handleSaveEdit = useCallback(async (values: any): Promise<void> => {
    if (editingChipId !== null) {
      try {
        // Find the chip being edited
        const chipToEdit = chipViews.find(chip => chip.id === editingChipId);
        if (!chipToEdit) return;

        // Call the API to update the form configuration
        await formConfigurationsApi.updateFormConfiguration(editingChipId, {
          id: editingChipId,
          formName: values.label,
          description: `Form configuration for ${values.label}`,
        });

        // Update the chip views with the new data
      setChipViews(prev =>
        prev.map(chip =>
          chip.id === editingChipId
            ? {
                ...chip,
                  label: values.label,
                  value: values.value,
                  formConfiguration: chip.formConfiguration ? {
                    ...chip.formConfiguration,
                    formName: values.label,
                    description: `Form configuration for ${values.label}`,
                    updatedAt: new Date().toISOString(),
                  } : undefined,
              }
            : chip
        )
      );

      setEditingChipId(null);
      setEditingChip(null);
      setAnchorEl(null);

        // Show success message
        showSnackbar('success', `Form configuration "${values.label}" updated successfully`);
      } catch (error) {
        console.error('❌ Error updating form configuration:', error);
        showSnackbar('error', `Failed to update form configuration: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }, [editingChipId, chipViews, showSnackbar]);

  const handleSaveNew = useCallback(async (values: any): Promise<void> => {
    try {
      // Call the API to create a new form configuration
      const response = await formConfigurationsApi.createFormConfiguration(ticketTypeId, {
        formName: values.label,
        description: `Form configuration for ${values.label}`,
      });

      // Create a new form configuration object
      const newFormConfiguration: FormConfiguration = {
        id: response.formId,
        ticketTypeId: ticketTypeId,
        formName: response.formName,
        description: `Form configuration for ${values.label}`,
        isPublished: response.isPublished,
        version: response.version,
        sections: [],
        availableOptionGroups: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Add the new form configuration to local state
      setAllFormConfigurations(prev => [...prev, newFormConfiguration]);

      // Create a new chip view for the created form configuration
      const newChip: ChipView = {
        id: response.formId,
        label: response.formName,
        value: response.formId,
        isNotSaved: !response.isPublished,
        isDefault: false,
        formConfiguration: newFormConfiguration,
      };

      setChipViews(prev => [...prev, newChip]);
      setIsAddingNew(false);

      // Immediately select and load the newly created form
      setSelectedChipView(newChip.value);
      await handleChipViewChange(newChip.value);

      // Show success message
      showSnackbar('success', `Form configuration "${response.formName}" created successfully`);
    } catch (error) {
      console.error('❌ Error creating form configuration:', error);
      showSnackbar('error', `Failed to create form configuration: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [ticketTypeId, showSnackbar]);

  const handleCancelEdit = useCallback((): void => {
    setEditingChipId(null);
    setEditingChip(null);
    setAnchorEl(null);
  }, []);

  const handleCancelNew = useCallback((): void => {
    setIsAddingNew(false);
  }, []);

  // Update chip views when form configurations change
  useEffect(() => {
    setChipViews(getInitialChipViews(allFormConfigurations));
  }, [allFormConfigurations]);

  // Debug state changes
  useEffect(() => {
    console.log('🔍 State update - chipViews.length:', chipViews.length, 'deleteConfirmOpen:', deleteConfirmOpen, 'editingChip:', editingChip);
  }, [chipViews.length, deleteConfirmOpen, editingChip]);

  // Auto-fetch form configuration for the first chip when chipViews are loaded
  useEffect(() => {
    if (chipViews.length > 0 && !selectedFormConfiguration && !isLoadingFormData && !initialFetchAttempted) {
      const firstChip = chipViews[0];
      if (firstChip && firstChip.formConfiguration) {
        console.log('🔄 Auto-fetching form configuration for first chip:', firstChip.label);
        setInitialFetchAttempted(true);
        handleChipViewChange(firstChip.value);
      }
    }
  }, [chipViews, selectedFormConfiguration, isLoadingFormData, handleChipViewChange, initialFetchAttempted]);

  const currentSection = selectedSection ? sections.find(s => s.id === selectedSection) : null;

  // Handle loading state
  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <Stack spacing={2} alignItems="center">
          <Typography>Loading form configurations...</Typography>
          <CircularProgress size={40} />
        </Stack>
      </Box>
    );
  }

  // Note: Removed the early return for isLoadingFormData to keep chips visible

  // Handle error state
  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <Typography color="error">Error: {error}</Typography>
      </Box>
    );
  }

  return (
    <>
      {/* Chip-style switch buttons */}
      <Grid container spacing={0} mt={'0 !important'}>
        <Grid xl={12} md={12}>
          <Stack direction='row' spacing={2} alignItems='center'>
            {/* <Box
              component="form"
              sx={{ py: 2 }}
            >
              <TextField
                placeholder="Search"
                variant="outlined"
                size="small"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                sx={{
                  width: '100%',
                  borderRadius: '8px',
                  maxWidth: '300px',
                  backgroundColor: 'common.white',
                  '& .MuiInputBase-input': {
                    py: 1.375,
                  },
                  '&.MuiFormControl-root': {
                    pb: 0,
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FontAwesomeIcon
                        icon={faMagnifyingGlass}
                        color="palette.neutral[500]"
                      />
                    </InputAdornment>
                  ),
                  endAdornment: searchValue && (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setSearchValue('')}
                        size="small"
                        sx={{ p: 0.5 }}
                      >
                        <FontAwesomeIcon
                          icon={faTimes}
                          color="palette.neutral[500]"
                          size="sm"
                        />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box> */}
            <Box
              sx={{
                mt: '0 !important',
                py: 2,
                '&:hover': { '.menu-button': { opacity: 1 } },
              }}
            >
              <Stack direction='row' spacing={0} alignItems='center'>
                {chipViews.map(view => (
                  <Box
                    key={view.value}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      /* '&:hover': { '.menu-button': { opacity: 1 } }, */
                    }}
                  >
                    {editingChipId === view.id ? (
                      // Inline editing mode with Formik
                      <Formik
                        initialValues={{
                          label: view.label,
                          value: view.value,
                        }}
                        validationSchema={createChipViewValidationSchema(chipViews.map(c => c.label), view.label)}
                        onSubmit={async (values) => {
                          await handleSaveEdit(values);
                        }}
                      >
                        {({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
                          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <TextField
                              name="label"
                              value={values.label}
                              onChange={handleChange}
                              onBlur={handleBlur}
                          variant='outlined'
                          size='small'
                              error={touched.label && Boolean(errors.label)}
                              helperText={touched.label && errors.label ? String(errors.label) : ''}
                              inputProps={{ maxLength: 50 }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: '20px',
                              height: '36px',
                              backgroundColor: 'white',
                              borderColor: 'grey.300',
                            },
                          }}
                          autoFocus
                        />
                            <IconButton size='small' type="submit" sx={{ color: 'success.main' }}>
                          <FontAwesomeIcon icon={faCheck} fontSize={16} />
                        </IconButton>
                        <IconButton size='small' onClick={handleCancelEdit} sx={{ color: 'error.main' }}>
                          <FontAwesomeIcon icon={faTimes} fontSize={16} />
                        </IconButton>
                      </Box>
                        )}
                      </Formik>
                    ) : (
                      // Normal chip display
                      <>
                        <Chip
                          label={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {view.label}
                              </Typography>
                              {view.formConfiguration && (
                                <SeverityPill 
                                  color={
                                    selectedFormConfiguration && view.id === selectedFormConfiguration.id && draftId
                                      ? 'warning'
                                      : (view.formConfiguration.isPublished ? 'success' : 'warning')
                                  }
                                  sx={{ fontSize: '10px', height: '16px' }}
                                >
                                  {(
                                    selectedFormConfiguration && view.id === selectedFormConfiguration.id && draftId
                                  )
                                    ? 'Draft'
                                    : (view.formConfiguration.isPublished ? 'Published' : 'Draft')}
                                </SeverityPill>
                              )}
                            </Box>
                          }
                          size='small'
                          onClick={() => handleChipViewChange(view.value)}
                          variant={selectedChipView === view.value ? 'filled' : 'outlined'}
                          onDelete={view.isNotSaved ? () => console.log('delete') : undefined}
                          deleteIcon={
                            <Tooltip placement='top-start' title={'Unsaved changes'}>
                              <DriveFileRenameOutlineIcon />
                            </Tooltip>
                          }
                          icon={
                            view.isDefault ? (
                              <>
                                <Tooltip placement='top-start' title={'Default category'}>
                                  <HomeOutlined />
                                </Tooltip>
                              </>
                            ) : undefined
                          }
                          sx={{
                            backgroundColor: selectedChipView === view.value ? 'primary.main' : 'transparent',
                            color: selectedChipView === view.value ? 'white' : 'text.secondary',
                            '& .MuiSvgIcon-root': {
                              color: selectedChipView === view.value ? 'common.white' : 'grey.500',
                              fontSize: '18px',
                              '&.MuiChip-deleteIcon': {
                                color: selectedChipView === view.value ? 'common.white' : 'grey.500',
                                mx: 0,
                              },
                            },
                            '& .SeverityPill': {backgroundColor: selectedChipView === view.value && 'rgba(255,255,255,0.3)', color: selectedChipView === view.value && 'common.white'},
                            borderColor: selectedChipView === view.value ? 'primary.main' : 'grey.300',
                            '&:hover': {
                              backgroundColor: selectedChipView === view.value ? 'primary.dark' : 'grey.100',
                            },
                            '& .MuiChip-deleteIcon': {
                              '&:hover': {
                                color: selectedChipView === view.value ? 'common.white' : 'grey.500',
                              },
                            },
                            fontWeight: selectedChipView === view.value ? 600 : 400,
                            borderRadius: '20px',
                            px: 2,
                            py: 1,
                            height: '36px',
                            textTransform: 'uppercase',
                          }}
                        />

                        <IconButton
                          size='small'
                          onClick={e => handleMenuOpen(e, view)}
                          className='menu-button'
                          sx={{
                            width: '24px',
                            height: '24px',
                            color: 'grey.500',
                            opacity: 0,
                            mx: 0.5,
                            transition: 'opacity 0.3s ease-in-out',
                            '&:hover': {
                              color: 'primary.main',
                              backgroundColor: 'primary.50',
                            },
                          }}
                        >
                          <MoreVertIcon fontSize='small' />
                        </IconButton>
                      </>
                    )}
                  </Box>
                ))}
                {isAddingNew ? (
                  // Inline add new chip mode with Formik
                  <Formik
                    initialValues={{
                      label: '',
                      value: '',
                    }}
                    validationSchema={createChipViewValidationSchema(chipViews.map(c => c.label))}
                    onSubmit={async (values, { setSubmitting }) => {
                      try {
                        const processedValues = {
                          ...values,
                          value: values.value || values.label.toLowerCase().replace(/\s+/g, '-'),
                        };
                        await handleSaveNew(processedValues);
                      } catch (error) {
                        console.error('❌ Error in onSubmit:', error);
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                  >
                    {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isValid }) => (
                      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TextField
                          name="label"
                          value={values.label}
                          onChange={handleChange}
                          onBlur={handleBlur}
                      variant='outlined'
                      size='small'
                      placeholder='Form name'
                          error={touched.label && Boolean(errors.label)}
                          helperText={touched.label && errors.label ? String(errors.label) : ''}
                          inputProps={{ maxLength: 50 }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '20px',
                          height: '36px',
                          backgroundColor: 'white',
                          borderColor: 'grey.300',
                        },
                      }}
                      autoFocus
                    />
                        <IconButton 
                          size='small' 
                          type="submit" 
                          disabled={!values.label.trim() || !isValid} 
                          sx={{ color: 'success.main' }}
                        >
                      <FontAwesomeIcon icon={faCheck} fontSize={16} />
                    </IconButton>
                    <IconButton size='small' onClick={handleCancelNew} sx={{ color: 'error.main' }}>
                      <FontAwesomeIcon icon={faTimes} fontSize={16} />
                    </IconButton>
                  </Box>
                    )}
                  </Formik>
                ) : (
                  // Add new chip button
                  <IconButton
                    sx={{
                      border: '2px dashed',
                      borderColor: 'grey.300',
                      borderRadius: '8px',
                      width: '36px',
                      height: '36px',
                      color: 'grey.500',
                      '&:hover': {
                        borderColor: 'primary.main',
                        color: 'primary.main',
                        backgroundColor: 'primary.50',
                      },
                    }}
                    onClick={handleAddNewChip}
                  >
                    <AddIcon />
                  </IconButton>
                )}
              </Stack>
            </Box>
          </Stack>
        </Grid>
      </Grid>


      <Scrollbar sx={{ height: 'calc(100vh - 240px)', marginTop: '0 !important', overflowX: 'hidden' }} autoHide={true}>
        {isLoadingFormData ? (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: 400,
            position: 'relative'
          }}>
            <Stack spacing={2} alignItems="center">
              <Typography variant="h6" color="text.secondary">Loading form data...</Typography>
              <CircularProgress size={50} />
            </Stack>
          </Box>
        ) : (
        <Grid container spacing={2} rowSpacing={2}>
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            {!allFormConfigurations || allFormConfigurations.length === 0 ? (
              <Card>
                <CardContent sx={{ padding: '24px !important' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                    <Stack spacing={2} alignItems="center">
                      <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                        <FontAwesomeIcon icon={faServer} />
                      </SvgIcon>
                      <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                        No form configurations found
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                        Create your first form configuration using the + button above to get started.
                      </Typography>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            ) : (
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
                title='Custom Sections & Fields'
                subheader='Create custom sections and fields to organize your data effectively'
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
                  {formConfigFetchError ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                      <Stack spacing={2} alignItems="center">
                        <SvgIcon sx={{ fontSize: '4rem', color: 'error.main' }}>
                          <FontAwesomeIcon icon={faServer} />
                        </SvgIcon>
                        <Typography variant="h6" sx={{ color: 'error.main' }}>
                          Call Failed
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                          {formConfigFetchError}
                        </Typography>
                      </Stack>
                    </Box>
                  ) : (
                  <Stack direction='row' gap={2}>
                    {sections.filter(s => !s.isDeleted).length > 0 || hideEmptyState ? (
                      <>
                        <Stack width={'30%'}>
                          <Card sx={{ p: 2, height: 'fit-content' }}>
                            <Stack spacing={2}>
                              <Stack direction='row' spacing={1} alignItems='center' justifyContent='space-between'>
                                <Typography
                                  variant='h6'
                                  sx={{
                                    fontWeight: 600,
                                    fontSize: '1.125rem',
                                  }}
                                >
                                  Sections
                                </Typography>
                                <Button
                                  variant='contained'
                                  startIcon={<FontAwesomeIcon icon={faPlus} />}
                                  onClick={() => setShowAddSectionForm(true)}
                                  sx={{ alignSelf: 'flex-start' }}
                                >
                                  Add Section
                                </Button>
                              </Stack>
                              {showAddSectionForm && (
                                <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                                  <SectionForm
                                    isEdit={false}
                                    initialValues={{
                                      name: newSectionName,
                                      isRepeatable: newSectionRepeatable,
                                      showInSummary: newSectionShowInSummary,
                                    }}
                                    existingSectionNames={sections.filter(s => !s.isDeleted).map(s => s.sectionName)}
                                    onSubmit={(values) => {
                                      handleAddSection(values);
                                      setShowAddSectionForm(false);
                                    }}
                                    onCancel={() => {
                                          setShowAddSectionForm(false);
                                          setNewSectionName('');
                                          setNewSectionRepeatable(false);
                                          setNewSectionShowInSummary(false);
                                          handleCheckSectionsLength();
                                        }}
                                  />
                                </Card>
                              )}
                              <Stack spacing={1}>
                                {sections.filter(section => !section.isDeleted).map(section => (
                                  <div key={section.id}>
                                    {editingSectionId === section.id ? (
                                      <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                                        <SectionForm
                                          isEdit={true}
                                          initialValues={{
                                            name: editSectionName,
                                            isRepeatable: editSectionRepeatable,
                                            showInSummary: editSectionShowInSummary,
                                          }}
                                          existingSectionNames={sections.filter(s => !s.isDeleted).map(s => s.sectionName)}
                                          onSubmit={(values) => {
                                            handleUpdateSection(values);
                                          }}
                                          onCancel={handleCancelEditSection}
                                        />
                                      </Card>
                                    ) : (
                                      <Card
                                        onDragOver={e => handleSectionDragOver(e, section.id)}
                                        onDragLeave={handleSectionDragLeave}
                                        onDrop={e => handleSectionDrop(e, section.id)}
                                        sx={{
                                          p: 2,
                                          border: (() => {
                                            const isEmpty = isSectionEmpty(section);
                                            if (isEmpty) return '2px solid';
                                            if (selectedSection === section.id) return '2px solid';
                                            return '1px solid';
                                          })(),
                                          borderColor: (() => {
                                            const isEmpty = isSectionEmpty(section);
                                            if (isEmpty) return 'error.main';
                                            if (selectedSection === section.id) return 'primary.main';
                                            return 'divider';
                                          })(),
                                          backgroundColor: (() => {
                                            const isEmpty = isSectionEmpty(section);
                                            if (isEmpty) return 'error.lighter';
                                            if (selectedSection === section.id) return 'primary.50';
                                            return 'background.paper';
                                          })(),
                                          opacity: draggedSectionId === section.id ? 0.5 : 1,
                                          transform: dragOverSectionId === section.id ? 'scale(1.02)' : 'scale(1)',
                                          transition: 'all 0.2s ease-in-out',
                                          '& .actions-container': {
                                            opacity: 0,
                                            transition: 'opacity 0.2s ease-in-out',
                                          },
                                          '&:hover': {
                                            backgroundColor: isSectionEmpty(section) ? 'error.lighter' : 'action.hover',
                                            '& .actions-container': {
                                              opacity: 1,
                                            },
                                          },
                                        }}
                                        onClick={() => handleSelectSection(section.id)}
                                      >
                                        <Stack direction='row' justifyContent='space-between' alignItems='center'>
                                          <Stack direction='row' alignItems='center' spacing={1} sx={{ width: '96%' }}>
                                            {sections.filter(s => !s.isDeleted).length > 1 && (
                                              <IconButton
                                                className='actions-container'
                                                size='small'
                                                draggable
                                                onDragStart={e => handleSectionDragStart(e, section.id)}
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
                                            <Stack sx={{ width: '90%' }} spacing={1}>
                                              <Tooltip
                                                title={section.sectionName}
                                                open={openTooltipSectionId === section.id}
                                                onOpen={() => handleOpenTooltip(section.id, section.sectionName, 42)}
                                                onClose={handleCloseTooltip}
                                              >
                                                <Typography
                                                  variant='h6'
                                                  sx={{
                                                    maxWidth: '100%',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                  }}
                                                >
                                                  {section.sectionName}
                                                </Typography>
                                              </Tooltip>
                                              <Stack direction='row' spacing={1} alignItems='center'>
                                                <Typography variant='body2' color='text.secondary'>
                                                  {section.fields.filter(f => !f.isDeleted).length} fields
                                                </Typography>
                                                {section.isRepeatable && (
                                                  <Chip
                                                    label='Repeatable'
                                                    size='small'
                                                    color='info'
                                                    variant='outlined'
                                                    sx={{ fontSize: '0.75rem', height: '20px' }}
                                                  />
                                                )}
                                                {/* {section.showInSummary && (
                                                  <Chip
                                                    label="Show in Summary"
                                                    size="small"
                                                    color="success"
                                                    variant="outlined"
                                                    sx={{ fontSize: '0.75rem', height: '20px' }}
                                                  />
                                                )} */}
                                              </Stack>
                                              {isSectionEmpty(section) && (
                                                <Typography variant='caption' color='error.main' sx={{ mt: 0.5 }}>
                                                  At least one field is required
                                                </Typography>
                                              )}
                                            </Stack>
                                          </Stack>
                                          <IconButton
                                            size='small'
                                            className='actions-container'
                                            onClick={e => handleSectionMenuOpen(e, section.id)}
                                            sx={{ color: 'text.secondary' }}
                                          >
                                            <FontAwesomeIcon icon={faEllipsisVertical} />
                                          </IconButton>
                                        </Stack>
                                      </Card>
                                    )}
                                  </div>
                                ))}
                              </Stack>
                            </Stack>
                          </Card>
                        </Stack>
                        <Stack width={'70%'}>
                          {currentSection ? (
                            <Card sx={{ p: 3 }}>
                              <Stack spacing={3}>
                                <Stack direction='row' justifyContent='space-between' alignItems='center'>
                                  <Stack sx={{ width: 'calc(100% - 140px)' }}>
                                    <Tooltip
                                      title={currentSection.sectionName}
                                      open={openTooltipRightPanelId === currentSection.id}
                                      onOpen={() => handleOpenTooltipRightPanel(currentSection.id, currentSection.sectionName, 100)}
                                      onClose={handleCloseTooltipRightPanel}
                                    >
                                      <Typography
                                        variant='h6'
                                        sx={{
                                          fontWeight: 600,
                                          fontSize: '1.125rem',
                                          width: '100%',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                        }}
                                      >
                                        {currentSection.sectionName}
                                      </Typography>
                                    </Tooltip>
                                  </Stack>
                                  <Button variant='contained' startIcon={<FontAwesomeIcon icon={faPlus} />} onClick={() => setOpenAddField(true)}>
                                    Add Field
                                  </Button>
                                </Stack>

                                <Stack spacing={2}>
                                  {currentSection.fields.filter(f => !f.isDeleted).map(field => (
                                    <Card
                                      key={field.id}
                                      onDragOver={currentSection.fields.filter(f => !f.isDeleted).length > 1 ? e => handleFieldDragOver(e, field.id) : undefined}
                                      onDragLeave={currentSection.fields.filter(f => !f.isDeleted).length > 1 ? handleFieldDragLeave : undefined}
                                      onDrop={currentSection.fields.filter(f => !f.isDeleted).length > 1 ? e => handleFieldDrop(e, field.id) : undefined}
                                      sx={{
                                        p: 2,
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        opacity: currentSection.fields.filter(f => !f.isDeleted).length > 1 && draggedFieldId === field.id ? 0.5 : 1,
                                        transform: currentSection.fields.filter(f => !f.isDeleted).length > 1 && dragOverFieldId === field.id ? 'scale(1.02)' : 'scale(1)',
                                        transition: currentSection.fields.filter(f => !f.isDeleted).length > 1 ? 'all 0.2s ease-in-out' : 'none',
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
                                          {currentSection.fields.filter(f => !f.isDeleted).length > 1 && (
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
                                                title={field.fieldName}
                                                open={openTooltipFieldId === field.id}
                                                onOpen={() => handleOpenTooltipField(field.id, field.fieldName, 120)}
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
                                                  {field.fieldName}
                                                </Typography>
                                              </Tooltip>
                                            </Stack>

                                            <Stack direction='row' alignItems='center' spacing={1}>
                                              {field.inputConfigs.map((config, index) => {
                                                const typeName = config.inputTypeGroup;
                                                const isRequired = config.requirementLevel === 'REQUIRED';
                                                return (
                                                  <Chip
                                                    key={index}
                                                    label={typeName === 'VALUE' ? getDataTypeLabel(field) : fieldTypes.find(ft => ft.value === typeName)?.label || typeName}
                                                    size='small'
                                                    color='primary'
                                                    variant='outlined'
                                                    icon={
                                                      isRequired ? (
                                                        <FontAwesomeIcon
                                                          style={{
                                                            fontSize: '12px',
                                                            marginRight: '8px',
                                                            marginLeft: '0',
                                                            color: theme.palette.error.main,
                                                          }}
                                                          icon={faAsterisk}
                                                        />
                                                      ) : undefined
                                                    }
                                                    sx={{ flexDirection: 'row-reverse' }}
                                                  />
                                                );
                                              })}
                                              {/* {field.required && (
                                                <Chip
                                                  label="Required"
                                                  size="small"
                                                  color="error"
                                                  variant="outlined"
                                                />
                                              )}
                                              {field.showInSummary && (
                                                <Chip
                                                  label="Show in Summary"
                                                  size="small"
                                                  color="success"
                                                  variant="outlined"
                                                />
                                              )} */}
                                            </Stack>
                                          </Stack>
                                        </Stack>

                                        <IconButton
                                          size='small'
                                          className='actions-container'
                                          onClick={e => handleFieldMenuOpen(e, field.id)}
                                          sx={{ color: 'text.secondary' }}
                                        >
                                          <FontAwesomeIcon icon={faEllipsisVertical} />
                                        </IconButton>
                                      </Stack>
                                    </Card>
                                  ))}
                                  {currentSection.fields.filter(f => !f.isDeleted).length === 0 && (
                                    <Stack direction='column' alignItems='center' gap={2}>
                                      <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                                        <FontAwesomeIcon icon={faMemoCircleInfo} />
                                      </SvgIcon>
                                      <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                                        No fields have been added to this section yet. Add fields to get started.
                                      </Typography>
                                    </Stack>
                                  )}
                                </Stack>
                              </Stack>
                            </Card>
                          ) : (
                            <Stack direction='column' alignItems='center' gap={2} justifyContent='center' height='100%'>
                              <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                                <FontAwesomeIcon icon={faServer} />
                              </SvgIcon>
                              <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                                No sections have been created yet. Add a section to get started.
                              </Typography>
                            </Stack>
                          )}
                        </Stack>
                      </>
                    ) : (
                      <Stack justifyContent='center' gap={2} width={'100%'}>
                        <Box display='flex' alignItems='center' flexDirection='column' gap={2}>
                          <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                            <FontAwesomeIcon icon={faServer} />
                          </SvgIcon>
                          <Box display='flex' flexDirection='column' alignItems='center' gap={0.5}>
                            <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: '600', fontSize: '1.25rem' }}>
                              No custom sections created yet.
                            </Typography>
                            <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                              Use the + Add Section button to create your first section.
                            </Typography>
                          </Box>
                        </Box>
                        <Button
                          variant='contained'
                          startIcon={<FontAwesomeIcon icon={faPlus} />}
                          onClick={() => {
                            setShowAddSectionForm(true);
                            setHideEmptyState(true);
                          }}
                          sx={{ alignSelf: 'center' }}
                        >
                          Add Section
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                  )}
                </CardContent>
              )}
            </Card>
            )}
          </Grid>
        </Grid>
        )}
      </Scrollbar>
      <Grid container spacing={0} mt={'16px !important'}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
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
              variant='outlined'
              color='primary'
              onClick={handleSave}
              disabled={!formik.dirty || isSaving || isPublishing || hasEmptySections}
            >
              {isSaving ? <CircularProgress size={20} /> : 'Save Draft'}
            </Button>
            <Button
              variant='contained'
              color='success'
              onClick={handlePublish}
              disabled={!draftId || isSaving || isPublishing || hasEmptySections}
            >
              {isPublishing ? <CircularProgress size={20} /> : 'Publish'}
            </Button>
          </Stack>
        </Grid>
      </Grid>

      <CustomDrawer
        isOpen={openAddField}
        onClose={() => setOpenAddField(false)}
        title={currentSection?.sectionName || ''}
        subTitle='Add Field'
        titleColor='text.primary'
        subTitleVariant='subtitle1'
        subTitleColor='text.secondary'
        hideBackDrop={true}
        commentStyle={true}
        selectableBackground={true}
        drawerWidth={'650px'}
        content={
          <Stack gap={2}>
            <Scrollbar
              sx={{
                height: 'calc(100vh - 206px)',
                overflowX: 'hidden',
              }}
              autoHide={true}
            >
              <Stack spacing={2} sx={{ mt: '2px', px: '2px', pb: 2 }}>
                <FieldForm
                  isEdit={false}
                  initialValues={newField}
                  onSubmit={handleAddField}
                  onCancel={() => setOpenAddField(false)}
                  selectedFormConfiguration={selectedFormConfiguration}
                />

              </Stack>
            </Scrollbar>
            {/* Buttons are now handled within the FieldForm component */}
          </Stack>
        }
      />

      <CustomDrawer
        isOpen={openEditField}
        onClose={() => setOpenEditField(false)}
        title={currentSection?.sectionName || ''}
        subTitle='Edit Field'
        titleColor='text.primary'
        subTitleVariant='subtitle1'
        subTitleColor='text.secondary'
        hideBackDrop={true}
        commentStyle={true}
        selectableBackground={true}
        drawerWidth={'600px'}
        content={
          <Stack gap={2}>
            <Scrollbar
              sx={{
                height: 'calc(100vh - 206px)',
                overflowX: 'hidden',
              }}
              autoHide={true}
            >
              <Stack spacing={2} sx={{ mt: '2px', px: '2px', pb: 2 }}>
                <FieldForm
                  isEdit={true}
                  initialValues={editCustomField}
                  onSubmit={handleUpdateCustomField}
                  onCancel={() => setOpenEditField(false)}
                  selectedFormConfiguration={selectedFormConfiguration}
                />

              </Stack>
            </Scrollbar>
            {/* Buttons are now handled within the FieldForm component */}
          </Stack>
        }
      />

      <Menu
        anchorEl={sectionMenuAnchor}
        open={Boolean(sectionMenuAnchor)}
        onClose={handleSectionMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleSectionMenuEdit}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Section
        </MenuItem>
        <MenuItem onClick={handleCloneSection}>
          <FontAwesomeIcon icon={faClone} style={{ marginRight: '8px' }} />
          Clone Section
        </MenuItem>
        <MenuItem onClick={handleSectionMenuDelete} sx={{ color: 'error.main' }}>
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
          Delete Section
        </MenuItem>
      </Menu>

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

      <Menu
        anchorEl={optionChoiceOptionMenuAnchor}
        open={Boolean(optionChoiceOptionMenuAnchor)}
        onClose={handleOptionChoiceOptionMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleEditOptionChoiceOption}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Option
        </MenuItem>
        <MenuItem onClick={handleDeleteOptionChoiceOptionFromMenu} sx={{ color: 'error.main' }}>
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
          Delete Option
        </MenuItem>
      </Menu>

      {/* Three-dots menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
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
        <MenuItem onClick={handleEditChip}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Rename
        </MenuItem>
          <MenuItem onClick={handleDeleteChip} sx={{ color: 'error.main' }}>
            <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
            Delete
          </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={handleCancelDelete}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Delete Form Configuration
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete the form configuration "{editingChip?.label}"? 
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} color="primary">
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Section Delete Confirmation Dialog */}
      <Dialog
        open={sectionDeleteConfirmOpen}
        onClose={handleCancelDeleteSection}
        aria-labelledby="section-delete-dialog-title"
        aria-describedby="section-delete-dialog-description"
      >
        <DialogTitle id="section-delete-dialog-title">
          Delete Section
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="section-delete-dialog-description">
            Deleting this section will remove all its fields. Continue?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDeleteSection} color="primary">
            Cancel
          </Button>
          <Button onClick={handleConfirmDeleteSection} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
