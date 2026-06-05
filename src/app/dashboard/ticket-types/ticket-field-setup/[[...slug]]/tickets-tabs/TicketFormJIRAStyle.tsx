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
  InputAdornment,
  Skeleton,
} from '@mui/material';
import { SeverityPill } from 'src/components/severity-pill';
import { useCallback, useState, useEffect, useRef } from 'react';
import { TicketField, TicketTypeFieldBankResponse, UpdateTicketTypeFieldBankRequest, DropdownGroup } from '@/types/ticket-types';
import { ticketTypesApi } from '@/app/api/ticket-types';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import {
  faArrowRight,
  faEdit,
  faCheck,
  faTimes,
  faLock,
  faChevronDown,
  faChevronUp,
  faChevronRight,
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

import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
import { faGripDotsVertical, faEllipsisVertical, faClone, faTrash, faSquareList } from '@fortawesome/pro-regular-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { EntityCustomFields } from './customFields';
import { useUI } from 'src/lib/hooks/use-ui';
import { uuidv7 } from 'uuidv7';  

interface Section {
  id: number;
  name: string;
  fields: any[];
  isSelected: boolean;
  isRepeatable: boolean;
  showInSummary: boolean;
}

interface DropdownOption {
  id?: string;
  value: string;
  isDeleted?: boolean;
}

interface Field {
  id: string | number; // Support both ULID (string) and legacy numeric IDs
  label: string;
  alias: string;
  mandatory: boolean;
  enabled: boolean;
  showInForm: boolean;
  showInSummary: boolean;
  type: string;
  isSystemField: boolean;
  sectionId?: number | null;
  isPreviewField?: boolean;
  dropdownOptions?: DropdownOption[];
  originalDropdownGroupId?: string; // Store original dropdownGroup.id for API updates
  defaultFieldId?: string; // Store original defaultFieldId
  isDeleted?: boolean;
  isSummaryField?: boolean; // Indicates if this is a Summary/core field that cannot be deleted
  isCore?: boolean; // Alternative flag for core fields
}

const initialCoreFields: any[] = [];

// Helper function to map dataTypeId to type string
const mapDataTypeIdToType = (dataTypeId: number): string => {
  switch (dataTypeId) {
    case DataTypeEnum.Text:
      return 'Text';
    case DataTypeEnum.Date:
      return 'Date';
    case DataTypeEnum.DateTime:
      return 'Date-Time';
    case DataTypeEnum.Dropdown:
      return 'Dropdown';
    case DataTypeEnum.Image:
      return 'Image';
    case DataTypeEnum.Document:
      return 'Document';
    case DataTypeEnum.Decimal:
      return 'Decimal Number';
    case DataTypeEnum.WholeNumber:
      return 'Whole Number';
    case DataTypeEnum.PhoneNumber:
      return 'Phone';
    case DataTypeEnum.Email:
      return 'Email';
    default:
      return 'Text';
  }
};

// Transform field bank data to component field structure
const transformFieldBankDataToFields = (data: TicketTypeFieldBankResponse | null): any[] => {
  if (!data) {
    return [];
  }

  const fields: any[] = [];

  // Helper to create a field object
  const createField = (fieldData: TicketField, isActive: boolean): any => {
    // Use ULID for new field IDs
    const isCore = fieldData.isCore || false;

    // Get dataTypeId - handle both number and string types
    let dataTypeId = fieldData.dataTypeId;
    if (!dataTypeId && fieldData.dataType?.id) {
      const idValue = fieldData.dataType.id;
      dataTypeId = typeof idValue === 'string' ? parseInt(idValue, 10) : idValue;
    }
    dataTypeId = dataTypeId || DataTypeEnum.Text;

    // Extract dropdown options from dropdownGroup if available, converting to DropdownOption objects
    const dropdownOptions: DropdownOption[] =
      fieldData.dropdownGroup?.values?.map(v => ({
        id: v.id,
        value: v.displayText || v.value || '',
        isDeleted: v.isDeleted || false,
      })) || [];
    const originalDropdownGroupId = fieldData.dropdownGroup?.id;

    return {
      id: uuidv7(),
      originalId: fieldData.id, // Keep original UUID for reference
      label: fieldData.displayName || fieldData.fieldName,
      alias: fieldData.fieldAlias || fieldData.displayName || fieldData.fieldName,
      mandatory: fieldData.isRequired || false,
      enabled: fieldData.isActive !== undefined ? fieldData.isActive : isActive,
      showInForm: isActive, // isActive determines if field is shown in preview
      showInSummary: fieldData.showInSummary || false,
      type: mapDataTypeIdToType(dataTypeId),
      isSystemField: fieldData.isSystemDefined || false,
      sectionId: isActive ? 1 : null, // Active fields go to section 1 (General)
      isPreviewField: isActive,
      order: fieldData.sortOrder || 0,
      isSummaryField: isCore, // Mark core fields (like Summary) as summary fields
      dropdownOptions: dropdownOptions,
      originalDropdownGroupId: originalDropdownGroupId, // Preserve original dropdownGroup.id
      defaultFieldId: fieldData.defaultFieldId || '', // Preserve original defaultFieldId
      isDeleted: fieldData.isDeleted || false,
    };
  };

  // Combine all fields from different sources
  // Handle both API structure (coreFields, optionalFields, customFields) and dummy data structure (previewFields, fields)
  let allFields: TicketField[] = [];
  const previewFieldIds = new Set<string>();

  // Check if we have fields in the API structure (coreFields, optionalFields, customFields)
  const hasApiFields =
    (Array.isArray(data.coreFields) && data.coreFields.length > 0) ||
    (Array.isArray(data.optionalFields) && data.optionalFields.length > 0) ||
    (Array.isArray(data.customFields) && data.customFields.length > 0);

  // Check if we have fields in the dummy data structure (previewFields, fields)
  const hasDummyDataFields = (Array.isArray(data.previewFields) && data.previewFields.length > 0) || (Array.isArray(data.fields) && data.fields.length > 0);

  if (hasApiFields) {
    // API structure: combine coreFields, optionalFields, and customFields
    allFields = [...(data.coreFields || []), ...(data.optionalFields || []), ...(data.customFields || [])];

    // Determine preview fields from API structure
    if (data.previewFields && Array.isArray(data.previewFields) && data.previewFields.length > 0) {
      // If previewFields is provided, use those
      data.previewFields.forEach(field => {
        previewFieldIds.add(field.id);
      });
    } else {
      // Otherwise, use isActive property to determine preview fields
      allFields.forEach(field => {
        if (field.isActive) {
          previewFieldIds.add(field.id);
        }
      });
    }
  } else if (hasDummyDataFields) {
    // Dummy data structure: combine previewFields and fields
    // First, add all previewFields (these are active/showInForm)
    if (data.previewFields && Array.isArray(data.previewFields) && data.previewFields.length > 0) {
      data.previewFields.forEach(field => {
        previewFieldIds.add(field.id);
        allFields.push(field);
      });
    }

    // Then, add fields that are not already in previewFields (these are inactive/not showInForm)
    if (data.fields && Array.isArray(data.fields) && data.fields.length > 0) {
      data.fields.forEach(field => {
        if (!previewFieldIds.has(field.id)) {
          allFields.push(field);
        }
      });
    }
  }

  // Transform all fields
  allFields.forEach(field => {
    const isActive = previewFieldIds.has(field.id);
    fields.push(createField(field, isActive));
  });

  // Sort by order
  return fields.sort((a, b) => (a.order || 0) - (b.order || 0));
};

const initialFields: any[] = [];

const initialSections: Section[] = [
  {
    id: 1,
    name: 'General',
    isSelected: true,
    isRepeatable: false,
    showInSummary: false,
    fields: [
      {
        id: 1,
        label: 'Summary',
        type: 'Text',
        required: true,
        showInSummary: false,
      },
    ],
  },
];

interface EntityAdditionalFieldsProps {
  ticketTypeId: string;
}

//   export const EntityAdditionalFields = (/{ ticketTypeId }: EntityAdditionalFieldsProps) => {

export const TicketFormJiraStyle = ({ ticketTypeId }: EntityAdditionalFieldsProps) => {
  const [fieldBankData, setFieldBankData] = useState<TicketTypeFieldBankResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [fields, setFields] = useState<any[]>(initialFields);
  const [savedFields, setSavedFields] = useState<any[]>(initialFields); // Track saved state for comparison
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [coreFields, setCoreFields] = useState(initialCoreFields);
  const [sections, setSections] = useState<Section[]>(initialSections);
  const [selectedSection, setSelectedSection] = useState<number>(1);

  const [editingSectionId, setEditingSectionId] = useState<number | null>(null);
  const [editSectionName, setEditSectionName] = useState('');
  const [editSectionRepeatable, setEditSectionRepeatable] = useState(false);
  const [editSectionShowInSummary, setEditSectionShowInSummary] = useState(false);
  const [sectionMenuAnchor, setSectionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedSectionForMenu, setSelectedSectionForMenu] = useState<number | null>(null);
  const [draggedSectionId, setDraggedSectionId] = useState<number | null>(null);
  const [dragOverSectionId, setDragOverSectionId] = useState<number | null>(null);
  const [editingFieldId, setEditingFieldId] = useState<string | number | null>(null);
  const [tempAlias, setTempAlias] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');

  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([1])); // Section 1 is expanded by default
  const { showSnackbar } = useUI();
  const router = useRouter();

  // Edit custom field drawer state (copied from customFields.tsx)
  const [openEditField, setOpenEditField] = useState(false);
  const [editCustomField, setEditCustomField] = useState<{
    label: string;
    alias: string;
    type: DataTypeEnum;
    required: boolean;
    showInSummary: boolean;
    dropdownOptions: DropdownOption[];
  }>({
    label: '',
    alias: '',
    type: DataTypeEnum.Text,
    required: false,
    showInSummary: false,
    dropdownOptions: [],
  });
  const [initialEditCustomField, setInitialEditCustomField] = useState<{
    label: string;
    alias: string;
    type: DataTypeEnum;
    required: boolean;
    showInSummary: boolean;
    dropdownOptions: DropdownOption[];
  } | null>(null);

  // Add field modal state
  const [openAddField, setOpenAddField] = useState(false);
  const [newField, setNewField] = useState<{
    label: string;
    type: DataTypeEnum;
    required: boolean;
    showInSummary: boolean;
    dropdownOptions: DropdownOption[];
  }>({
    label: '',
    type: DataTypeEnum.Text, // Use DataTypeEnum instead of string
    required: false,
    showInSummary: false,
    dropdownOptions: [],
  });
  const [newDropdownOption, setNewDropdownOption] = useState('');
  const [editDropdownOption, setEditDropdownOption] = useState('');
  const [fieldNameError, setFieldNameError] = useState<string>('');
  const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);

  // Drag and drop state for new field dropdown options
  const [draggedNewDropdownOptionIndex, setDraggedNewDropdownOptionIndex] = useState<number | null>(null);
  const [dragOverNewDropdownOptionIndex, setDragOverNewDropdownOptionIndex] = useState<number | null>(null);
  const [editingNewDropdownOptionIndex, setEditingNewDropdownOptionIndex] = useState<number | null>(null);
  const [editingNewDropdownOptionValue, setEditingNewDropdownOptionValue] = useState('');
  const [newDropdownOptionMenuAnchor, setNewDropdownOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedNewDropdownOptionForMenu, setSelectedNewDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);
  const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
  const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
  const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(null);

  // Core field state removed - Summary field is now in regular fields array

  // Drag and drop state for optional fields
  const [draggedFieldId, setDraggedFieldId] = useState<string | number | null>(null);
  const [dragOverFieldId, setDragOverFieldId] = useState<string | number | null>(null);

  // Cross-type drag and drop state
  const [draggedItem, setDraggedItem] = useState<{
    type: 'section' | 'coreField' | 'field';
    id: string | number;
  } | null>(null);
  const [dragOverItem, setDragOverItem] = useState<{
    type: 'section' | 'coreField' | 'field';
    id: string | number;
  } | null>(null);

  // Create a unified order array that tracks the position of all items
  const [itemOrder, setItemOrder] = useState<Array<{ type: 'coreField' | 'section'; id: number }>>(() => {
    const coreFieldOrder = coreFields.map(f => ({ type: 'coreField' as const, id: f.id }));
    const sectionOrder = sections.map(s => ({ type: 'section' as const, id: s.id }));
    return [...coreFieldOrder, ...sectionOrder];
  });

  // Initialize itemOrder only once
  useEffect(() => {
    const coreFieldOrder = coreFields.map(f => ({ type: 'coreField' as const, id: f.id }));
    const sectionOrder = sections.map(s => ({ type: 'section' as const, id: s.id }));
    const newOrder = [...coreFieldOrder, ...sectionOrder];
    setItemOrder(newOrder);
  }, []); // Only run once on mount

  // Initialize order property for fields
  useEffect(() => {
    setFields(prevFields => {
      return prevFields.map((field, index) => ({
        ...field,
        order: field.order !== undefined ? field.order : index,
      }));
    });
  }, []); // Only run once on mount

  // Field menu state
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedField, setSelectedField] = useState<any>(null);
  // Track which field is being edited in the drawer
  const [editingFieldIdForDrawer, setEditingFieldIdForDrawer] = useState<string | number | null>(null);
  // Track if edit field is opened from preview fields (true) or fields panel (false)
  const [isEditFromPreviewFields, setIsEditFromPreviewFields] = useState<boolean>(false);

  // Preview field menu state
  const [previewFieldMenuAnchor, setPreviewFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedPreviewField, setSelectedPreviewField] = useState<string | null>(null);

  // Drag and drop state for preview fields
  const [draggedField, setDraggedField] = useState<any>(null);
  const [dragOverField, setDragOverField] = useState<any>(null);
  const [dragOverSection, setDragOverSection] = useState<any>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingRightField, setIsDraggingRightField] = useState(false);
  const [dragStartTime, setDragStartTime] = useState<number | null>(null);

  const fieldTypes = [
    { value: DataTypeEnum.Text, label: 'Text', icon: faEdit },
    { value: DataTypeEnum.Date, label: 'Date', icon: faCalendar },
    { value: DataTypeEnum.DateTime, label: 'Date-Time', icon: faClock },
    { value: DataTypeEnum.Dropdown, label: 'Dropdown', icon: faList },
    { value: DataTypeEnum.Image, label: 'Image', icon: faImage },
    { value: DataTypeEnum.Document, label: 'Document', icon: faFile },
    { value: DataTypeEnum.Decimal, label: 'Decimal Number', icon: faInputNumeric },
    { value: DataTypeEnum.WholeNumber, label: 'Whole Number', icon: faInputNumeric },
    { value: DataTypeEnum.PhoneNumber, label: 'Phone Number', icon: faMobileScreen },
    { value: DataTypeEnum.Email, label: 'Email', icon: faEnvelope },
  ];

  // Helper function to map field type string back to dataTypeId
  const mapTypeToDataTypeId = (type: string): number => {
    switch (type) {
      case 'Text':
      case 'Alphanumeric': // Backward compatibility
        return DataTypeEnum.Text;
      case 'Date':
        return DataTypeEnum.Date;
      case 'Date-Time':
      case 'Time': // Backward compatibility
        return DataTypeEnum.DateTime;
      case 'Dropdown':
        return DataTypeEnum.Dropdown;
      case 'Image':
        return DataTypeEnum.Image;
      case 'Document':
        return DataTypeEnum.Document;
      case 'Decimal':
      case 'Decimal Number':
        return DataTypeEnum.Decimal;
      case 'Number':
      case 'Whole Number': // Support both old and new label format
        return DataTypeEnum.WholeNumber;
      case 'Phone':
        return DataTypeEnum.PhoneNumber;
      case 'Email':
        return DataTypeEnum.Email;
      default:
        return DataTypeEnum.Text;
    }
  };

  // Transform component fields back to TicketField format
  const transformFieldsToTicketFields = (componentFields: any[]): TicketField[] => {
    return componentFields.map(field => {
      const dataTypeId = mapTypeToDataTypeId(field.type);

      // Only attach dropdownGroup for Dropdown fields
      const dropdownGroup: DropdownGroup | null =
        dataTypeId === DataTypeEnum.Dropdown
          ? {
              id: field.originalDropdownGroupId || uuidv7(),
              groupName: `${field.label} Options`,
              isGlobal: false,
              allowMultiSelect: false,
              values: (field.dropdownOptions || []).map((option: DropdownOption, index: number) => ({
                id: option.id || uuidv7(),
                value: option.value,
                displayText: option.value,
                sortOrder: index,
                isActive: !option.isDeleted,
                isDeleted: option.isDeleted || false,
              })),
            }
          : null;

      return {
        id: field.originalId || field.id, // Use originalId if available, otherwise use current id
        fieldName: field.label,
        displayName: field.label,
        fieldAlias: field.alias || field.label,
        dataTypeId: dataTypeId,
        dropdownGroup: dropdownGroup,
        isRequired: field.mandatory || false,
        isActive: field.showInForm || false,
        isCore: field.isSummaryField || false,
        isSystemDefined: field.isSystemField || false,
        sortOrder: field.order || 0,
        showInSummary: field.showInSummary || false,
        maxDropdownSelections: dataTypeId === DataTypeEnum.Dropdown ? 1 : 0,
        defaultFieldId: field.defaultFieldId || '',
        isDeleted: field.isDeleted || false,
      };
    });
  };

  // Function to update ticket type field bank
  const handleSave = async () => {
    try {
      setLoading(true);

      // Transform component fields back to TicketField format
      const ticketFields = transformFieldsToTicketFields(fields);

      // Separate fields into previewFields (showInForm: true) and all fields
      const previewFields = ticketFields.filter(field => field.isActive);
      const allFields = ticketFields;

      // Separate into optionalFields and customFields based on isSystemDefined
      const optionalFields = ticketFields.filter(field => field.isSystemDefined && !field.isCore);
      const customFields = ticketFields.filter(field => !field.isSystemDefined && !field.isCore);

      // Prepare the request payload with previewFields and fields
      // Note: The API may accept previewFields and fields as additional properties
      const requestPayload: UpdateTicketTypeFieldBankRequest & { previewFields?: TicketField[]; fields?: TicketField[],coreFields?: TicketField[] } = {
        optionalFields,
        customFields,
        coreFields: allFields.filter(x=>x.isCore==true), // All fields
      };

      // Call the API to update the ticket type field bank
      const response = await ticketTypesApi.updateTicketTypeFieldBank(ticketTypeId, requestPayload);

      showSnackbar('success', 'Configuration saved successfully.');

      // Update saved fields state immediately to disable save button
      setSavedFields(JSON.parse(JSON.stringify(fields))); // Deep copy
      setHasUnsavedChanges(false);

      // Refresh the data to get latest from server
      await fetchFieldBankData();

      return { success: true, response };
    } catch (error) {
      console.error('Failed to update ticket type field bank:', error);
      showSnackbar('error', 'Failed to save configuration. Please try again.');
      throw error;
    } finally {
      setLoading(false);
    }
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

  // Transform and set fields when fieldBankData is loaded
  useEffect(() => {
    if (fieldBankData) {
      const transformedFields = transformFieldBankDataToFields(fieldBankData);
      console.log('Transformed fields:', transformedFields);
      console.log('Field bank data:', fieldBankData);
      setFields(transformedFields);
      setSavedFields(JSON.parse(JSON.stringify(transformedFields))); // Deep copy for comparison
      setHasUnsavedChanges(false);
    }
  }, [fieldBankData]);

  // Compare current fields with saved fields to detect changes
  useEffect(() => {
    if (savedFields.length === 0 && fields.length === 0) {
      setHasUnsavedChanges(false);
      return;
    }

    // Deep comparison of fields
    const fieldsChanged = JSON.stringify(fields) !== JSON.stringify(savedFields);
    setHasUnsavedChanges(fieldsChanged);
  }, [fields, savedFields]);

  const handleAddDropdownOption = (isEdit: boolean = false) => {
    if (!isEdit) return;
    const option = editDropdownOption.trim();
    if (!option) return;

    // Check for duplicate options (case-insensitive), excluding deleted ones
    const existingOptions = (editCustomField.dropdownOptions || []).filter(opt => !opt.isDeleted);
    const existingOption = existingOptions.find(existingOption => existingOption.value.toLowerCase() === option.toLowerCase());

    if (existingOption) {
      showSnackbar('error', 'This dropdown option already exists. Please enter a different value.');
      return;
    }

    // Generate new ID for new option
    setEditCustomField({
      ...editCustomField,
      dropdownOptions: [...editCustomField.dropdownOptions, { id: uuidv7(), value: option, isDeleted: false }],
    });
    setEditDropdownOption('');
  };

  // Add field handlers
  const handleAddNewDropdownOption = () => {
    const option = newDropdownOption.trim();
    if (!option) return;

    // Check for duplicate options (case-insensitive), excluding deleted ones
    const existingOptions = (newField.dropdownOptions || []).filter(opt => !opt.isDeleted);
    const existingOption = existingOptions.find(existingOption => existingOption.value.toLowerCase() === option.toLowerCase());

    if (existingOption) {
      showSnackbar('error', 'This dropdown option already exists. Please enter a different value.');
      return;
    }

    // Generate new ID for new option
    setNewField({
      ...newField,
      dropdownOptions: [...newField.dropdownOptions, { id: uuidv7(), value: option, isDeleted: false }],
    });
    setNewDropdownOption('');
  };

  const handleRemoveNewDropdownOption = (index: number) => {
    const updatedOptions = [...newField.dropdownOptions];
    updatedOptions[index] = { ...updatedOptions[index], isDeleted: true };
    setNewField({
      ...newField,
      dropdownOptions: updatedOptions,
    });
  };

  // Drag and drop handlers for new field dropdown options
  const handleNewDropdownOptionDragStart = (e: React.DragEvent, index: number) => {
    setDraggedNewDropdownOptionIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleNewDropdownOptionDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverNewDropdownOptionIndex(index);
  };

  const handleNewDropdownOptionDragLeave = () => {
    setDragOverNewDropdownOptionIndex(null);
  };

  const handleNewDropdownOptionDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const draggedIndex = draggedNewDropdownOptionIndex;
    const currentOptions = newField.dropdownOptions;
    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      if (draggedIndex < currentOptions.length && targetIndex < currentOptions.length) {
        const updatedOptions = [...currentOptions];
        const [moved] = updatedOptions.splice(draggedIndex, 1);
        updatedOptions.splice(targetIndex, 0, moved);
        setNewField({ ...newField, dropdownOptions: updatedOptions });
      }
    }
    setDraggedNewDropdownOptionIndex(null);
    setDragOverNewDropdownOptionIndex(null);
  };

  // Menu handlers for new field dropdown options
  const handleNewDropdownOptionMenuOpen = (event: React.MouseEvent<HTMLElement>, index: number, isEdit: boolean) => {
    setNewDropdownOptionMenuAnchor(event.currentTarget);
    setSelectedNewDropdownOptionForMenu({ index, isEdit });
  };

  const handleNewDropdownOptionMenuClose = () => {
    setNewDropdownOptionMenuAnchor(null);
    setSelectedNewDropdownOptionForMenu(null);
  };

  const handleEditNewDropdownOption = () => {
    const index = selectedNewDropdownOptionForMenu?.index ?? null;
    if (index !== null) {
      setEditingNewDropdownOptionIndex(index);
      setEditingNewDropdownOptionValue(newField.dropdownOptions[index]?.value || '');
    }
    handleNewDropdownOptionMenuClose();
  };

  const handleDeleteNewDropdownOption = () => {
    const index = selectedNewDropdownOptionForMenu?.index ?? null;
    if (index !== null) {
      handleRemoveNewDropdownOption(index);
    }
    handleNewDropdownOptionMenuClose();
  };

  const handleUpdateNewDropdownOption = () => {
    const index = editingNewDropdownOptionIndex;
    if (index === null || !editingNewDropdownOptionValue.trim()) return;

    const newValue = editingNewDropdownOptionValue.trim();
    const existingOptions = (newField.dropdownOptions || []).filter(opt => !opt.isDeleted);

    // Check for duplicate options (case-insensitive), excluding the current index and deleted ones
    const isDuplicate = existingOptions.some((existingOption, i) => {
      const originalIndex = newField.dropdownOptions.findIndex(opt => opt.value === existingOption.value && !opt.isDeleted);
      return originalIndex !== index && existingOption.value.toLowerCase() === newValue.toLowerCase();
    });

    if (isDuplicate) {
      showSnackbar('error', 'This dropdown option already exists. Please enter a different value.');
      return;
    }

    const updatedOptions = [...newField.dropdownOptions];
    updatedOptions[index] = { ...updatedOptions[index], value: newValue, isDeleted: false };
    setNewField({ ...newField, dropdownOptions: updatedOptions });
    setEditingNewDropdownOptionIndex(null);
    setEditingNewDropdownOptionValue('');
  };

  const handleCancelEditNewDropdownOption = () => {
    setEditingNewDropdownOptionIndex(null);
    setEditingNewDropdownOptionValue('');
  };

  const handleAddField = () => {
    if (!newField.label.trim()) {
      setFieldNameError('Field label is required.');
      return;
    }

    // Check for duplicate label (case-insensitive, excluding deleted fields)
    const trimmedLabel = newField.label.trim();
    const existingFields = fields.filter(f => !f.isDeleted);
    const isDuplicateLabel = existingFields.some(f => f.label.toLowerCase() === trimmedLabel.toLowerCase());

    if (isDuplicateLabel) {
      setFieldNameError('A field with this label already exists. Please use a different label.');
      return;
    }

    // Clear error if validation passes
    setFieldNameError('');

    // Validate dropdown options if type is Dropdown (only count non-deleted options)
    if (newField.type === DataTypeEnum.Dropdown) {
      const activeOptions = (newField.dropdownOptions || []).filter(opt => !opt.isDeleted);
      if (activeOptions.length === 0) {
        showSnackbar('error', 'At least one dropdown option is required for Dropdown fields.');
        return;
      }
    }

    const newFieldId = uuidv7();
    // Find maximum sortOrder from all fields and add 1
    const maxOrder = fields.length > 0 ? Math.max(...fields.map(f => f.order || 0)) : -1;
    const newFieldData = {
      id: newFieldId,
      label: newField.label,
      alias: newField.label,
      mandatory: newField.required,
      enabled: false,
      showInForm: false,
      showInSummary: newField.showInSummary,
      type: mapDataTypeIdToType(newField.type),
      dropdownOptions: newField.type === DataTypeEnum.Dropdown ? newField.dropdownOptions : [],
      isSystemField: false,
      isPreviewField: false,
      sectionId: newField.showInSummary ? selectedSection : null,
      order: maxOrder + 1, // Set order to max + 1
    };

    setFields([...fields, newFieldData]);
    setNewField({
      label: '',
      type: DataTypeEnum.Text,
      required: false,
      showInSummary: false,
      dropdownOptions: [],
    });
    setNewDropdownOption('');
    setFieldNameError('');
    setOpenAddField(false);
    showSnackbar('success', 'Field added successfully');
  };

  const handleCancelAddField = () => {
    setNewField({
      label: '',
      type: DataTypeEnum.Text,
      required: false,
      showInSummary: false,
      dropdownOptions: [],
    });
    setNewDropdownOption('');
    setFieldNameError('');
    setOpenAddField(false);
  };

  const handleRemoveDropdownOption = (index: number) => {
    const updatedOptions = [...editCustomField.dropdownOptions];
    updatedOptions[index] = { ...updatedOptions[index], isDeleted: true };
    setEditCustomField({
      ...editCustomField,
      dropdownOptions: updatedOptions,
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
      setEditingDropdownOptionValue(editCustomField.dropdownOptions[index]?.value || '');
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
    if (index === null || !editingDropdownOptionValue.trim()) return;

    const newValue = editingDropdownOptionValue.trim();
    const existingOptions = (editCustomField.dropdownOptions || []).filter(opt => !opt.isDeleted);

    // Check for duplicate options (case-insensitive), excluding the current index and deleted ones
    const isDuplicate = existingOptions.some((existingOption, i) => {
      const originalIndex = editCustomField.dropdownOptions.findIndex(opt => opt.value === existingOption.value && !opt.isDeleted);
      return originalIndex !== index && existingOption.value.toLowerCase() === newValue.toLowerCase();
    });

    if (isDuplicate) {
      showSnackbar('error', 'This dropdown option already exists. Please enter a different value.');
      return;
    }

    const updatedOptions = [...editCustomField.dropdownOptions];
    updatedOptions[index] = { ...updatedOptions[index], value: newValue, isDeleted: false };
    setEditCustomField({ ...editCustomField, dropdownOptions: updatedOptions });
    setEditingDropdownOptionIndex(null);
    setEditingDropdownOptionValue('');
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

  // Core field handlers removed - Summary field is now in regular fields array

  // Drag and drop handlers for optional fields
  const handleFieldDragStart = (e: React.DragEvent, fieldId: string | number) => {
    setDraggedFieldId(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `field-${fieldId}`);
  };

  const handleFieldDragOver = (e: React.DragEvent, fieldId: string | number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverFieldId(fieldId);
  };

  const handleFieldDragLeave = () => {
    setDragOverFieldId(null);
  };

  const handleFieldDrop = (e: React.DragEvent, targetFieldId: string | number) => {
    e.preventDefault();
    const draggedId = draggedFieldId;
    if (draggedId && draggedId !== targetFieldId) {
      const draggedIndex = fields.findIndex(f => f.id === draggedId);
      const targetIndex = fields.findIndex(f => f.id === targetFieldId);
      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newFields = [...fields];
        const [draggedItem] = newFields.splice(draggedIndex, 1);
        newFields.splice(targetIndex, 0, draggedItem);
        setFields(newFields);
      }
    }
    setDraggedFieldId(null);
    setDragOverFieldId(null);
  };

  // Cross-type drag and drop handlers
  const handleCrossDragStart = (e: React.DragEvent, type: 'section' | 'coreField' | 'field', id: string | number) => {
    console.log('Drag start:', { type, id });
    setDraggedItem({ type, id });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${type}-${id}`);
  };

  const handleCrossDragOver = (e: React.DragEvent, type: 'section' | 'coreField' | 'field', id: string | number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    console.log('Drag over:', { type, id, draggedItem });
    setDragOverItem({ type, id });
  };

  const handleCrossDragLeave = () => {
    setDragOverItem(null);
  };

  const handleCrossDrop = (e: React.DragEvent, targetType: 'section' | 'coreField' | 'field', targetId: string | number) => {
    e.preventDefault();
    const dragged = draggedItem;

    // Check if it's a field being dropped on a section - let handleSectionDrop handle this
    try {
      const draggedFieldData = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (draggedFieldData.id && targetType === 'section') {
        return; // Let handleSectionDrop handle this case - don't prevent default here
      }
    } catch (error) {
      // Not a field drop, continue with cross-drop logic
    }

    if (!dragged || (dragged.type === targetType && dragged.id === targetId)) {
      setDraggedItem(null);
      setDragOverItem(null);
      return;
    }

    // Handle all types of drops (cross-type and same-type)

    // Find the current positions in the order array
    const draggedIndex = itemOrder.findIndex(item => item.type === dragged.type && item.id === dragged.id);
    const targetIndex = itemOrder.findIndex(item => item.type === targetType && item.id === targetId);

    console.log('Positions:', { draggedIndex, targetIndex, itemOrder });

    if (draggedIndex !== -1 && targetIndex !== -1) {
      // Create new order by moving the dragged item to the target position
      const newOrder = [...itemOrder];
      const [movedItem] = newOrder.splice(draggedIndex, 1);
      newOrder.splice(targetIndex, 0, movedItem);

      console.log('New order:', newOrder);

      // Update the actual arrays based on the new order
      const newCoreFields = newOrder
        .filter(item => item.type === 'coreField')
        .map(item => coreFields.find(f => f.id === item.id))
        .filter((item): item is NonNullable<typeof item> => item !== undefined);

      const newSections = newOrder
        .filter(item => item.type === 'section')
        .map(item => sections.find(s => s.id === item.id))
        .filter((item): item is NonNullable<typeof item> => item !== undefined);

      // Prevent duplicates by checking if the arrays are actually different
      const coreFieldsChanged = JSON.stringify(newCoreFields) !== JSON.stringify(coreFields);
      const sectionsChanged = JSON.stringify(newSections) !== JSON.stringify(sections);

      console.log('Updated arrays:', { newCoreFields, newSections });

      // Only update if there are actual changes
      if (coreFieldsChanged) {
        setCoreFields(newCoreFields);
      }
      if (sectionsChanged) {
        setSections(newSections);
      }

      // Update the order to match the new arrangement
      setItemOrder(newOrder);
    } else {
      console.log('Could not find dragged or target item in order');
    }

    setDraggedItem(null);
    setDragOverItem(null);
  };

  // Section handlers (add removed)

  const handleSelectSection = (sectionId: number) => {
    setSections(sections.map(s => ({ ...s, isSelected: s.id === sectionId })));
    setSelectedSection(sectionId);
  };

  const handleEditSection = (sectionId: number) => {
    const section = sections.find(s => s.id === sectionId);
    if (section) {
      setEditSectionName(section.name);
      setEditSectionRepeatable(section.isRepeatable);
      setEditSectionShowInSummary(section.showInSummary);
      setEditingSectionId(sectionId);
    }
  };

  const handleUpdateSection = () => {
    if (editSectionName.trim() && editingSectionId) {
      const updatedSections = sections.map(section =>
        section.id === editingSectionId
          ? {
              ...section,
              name: editSectionName,
              isRepeatable: editSectionRepeatable,
              showInSummary: editSectionShowInSummary,
            }
          : section
      );
      setSections(updatedSections);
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

  const handleDeleteSection = (sectionId: number) => {
    // Move all fields from the deleted section back to the right side
    setFields(prevFields =>
      prevFields.map(field => {
        if (field.sectionId === sectionId && field.showInForm) {
          return {
            ...field,
            showInForm: false,
            sectionId: field.sectionId, // Keep original sectionId for potential future use
          };
        }
        return field;
      })
    );

    // Remove the section
    setSections(sections.filter(s => s.id !== sectionId));

    // Update itemOrder to remove the deleted section
    setItemOrder(prevOrder => prevOrder.filter(item => !(item.type === 'section' && item.id === sectionId)));

    if (selectedSection === sectionId) {
      setSelectedSection(sections.length > 1 ? sections[0].id : 0);
    }

    // Show success message
    showSnackbar('success', 'Section deleted and fields moved back to available fields');
  };

  const handleCloneSection = (sectionId: number) => {
    const sectionToClone = sections.find(s => s.id === sectionId);
    if (sectionToClone) {
      const newSectionId = Math.max(...sections.map(s => s.id)) + 1;
      const clonedSection: Section = {
        ...sectionToClone,
        id: newSectionId,
        name: `${sectionToClone.name} (Copy)`,
        isSelected: true,
        fields: sectionToClone.fields.map(field => ({
          ...field,
          id: uuidv7(), // Generate new ULID for each cloned field
        })),
      };

      // Update all existing sections to be unselected and add the cloned section
      const updatedSections = sections.map(section => ({ ...section, isSelected: false }));
      setSections([...updatedSections, clonedSection]);
      setSelectedSection(newSectionId);
    }
  };

  const handleSectionMenuOpen = (event: React.MouseEvent<HTMLElement>, sectionId: number) => {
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

  const handleSectionMenuClone = () => {
    if (selectedSectionForMenu) {
      handleCloneSection(selectedSectionForMenu);
    }
    handleSectionMenuClose();
  };

  const handleSectionMenuDelete = () => {
    if (selectedSectionForMenu) {
      handleDeleteSection(selectedSectionForMenu);
    }
    handleSectionMenuClose();
  };

  // Generic toggle handler for all sections
  const handleToggleSection = (sectionId: number) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  // Drag and drop handlers for sections
  const handleSectionDragStart = (e: React.DragEvent, sectionId: number) => {
    setDraggedSectionId(sectionId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `section-${sectionId}`);
  };

  const handleSectionDragOver = (e: React.DragEvent, sectionId: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverSectionId(sectionId);

    // Also handle preview field drag over
    const section = sections.find(s => s.id === sectionId);
    if (section) {
      setDragOverSection(section);
    }
  };

  const handleSectionDragLeave = () => {
    setDragOverSectionId(null);
    setDragOverSection(null);
  };

  const handleSectionDrop = (e: React.DragEvent, targetSectionId: number) => {
    e.preventDefault();
    const draggedId = draggedSectionId;

    // Check if it's a field being dropped (either from preview or right side)
    try {
      // Read drag payload from multiple possible MIME types
      let data = e.dataTransfer.getData('application/json');
      if (!data) data = e.dataTransfer.getData('text/plain');
      const draggedFieldData = JSON.parse(data || '{}');
      if (draggedFieldData.id) {
        const draggedField = fields.find(f => f.id === draggedFieldData.id);
        if (draggedField) {
          // Check if trying to move ID or Address fields to a different section
          if (draggedField.label === 'ID' || draggedField.label === 'Address') {
            showSnackbar('error', 'ID and Address fields cannot be moved to other sections');
            setDragOverSection(null);
            setDraggedField(null);
            setDraggedItem(null);
            setIsDragging(false);
            return;
          }

          // Check if field is already in preview and just moving sections
          if (draggedField.showInForm && draggedField.sectionId !== targetSectionId) {
            // Move field to different section
            const targetSectionFields = fields.filter(f => f.showInForm && f.sectionId === targetSectionId);
            const maxOrder = Math.max(...targetSectionFields.map(f => f.order || 0), -1);

            const updatedFields = fields.map(field => {
              if (field.id === draggedFieldData.id) {
                return {
                  ...field,
                  sectionId: targetSectionId,
                  order: maxOrder + 1,
                };
              }
              return field;
            });

            setFields(updatedFields);
            const targetSection = sections.find(s => s.id === targetSectionId);
            showSnackbar('success', `Field moved to ${targetSection?.name || 'section'}`);
            setDragOverSection(null);
            setDraggedField(null);
            setDraggedItem(null);
            setIsDragging(false);
            return;
          } else if (!draggedField.showInForm) {
            // Field is from right side, add it to preview in the target section
            const targetSectionFields = fields.filter(f => f.showInForm && f.sectionId === targetSectionId);
            const maxOrder = Math.max(...targetSectionFields.map(f => f.order || 0), -1);

            const updatedFields = fields.map(field => {
              if (field.id === draggedFieldData.id) {
                return {
                  ...field,
                  showInForm: true,
                  sectionId: targetSectionId,
                  order: maxOrder + 1,
                };
              }
              return field;
            });

            setFields(updatedFields);
            const targetSection = sections.find(s => s.id === targetSectionId);
            showSnackbar('success', `Field added to ${targetSection?.name || 'section'}`);
            setDragOverSection(null);
            setDraggedField(null);
            setDraggedItem(null);
            setIsDragging(false);
            return;
          }
        }
      }
    } catch (error) {
      // Not a field drop, continue with section reordering
    }

    if (draggedId && draggedId !== targetSectionId) {
      const draggedIndex = sections.findIndex(s => s.id === draggedId);
      const targetIndex = sections.findIndex(s => s.id === targetSectionId);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newSections = [...sections];
        const [draggedSection] = newSections.splice(draggedIndex, 1);
        newSections.splice(targetIndex, 0, draggedSection);
        setSections(newSections);
      }
    }

    setDraggedSectionId(null);
    setDragOverSectionId(null);
    setDragOverSection(null);
    setDraggedField(null);
    setDraggedItem(null);
    setIsDragging(false);
  };

  const handleUpdateCustomField = () => {
    if (!editCustomField.label.trim()) {
      showSnackbar('error', 'Field label is required.');
      return;
    }

    // Check for duplicate label (case-insensitive, excluding deleted fields and current field being edited)
    const trimmedLabel = editCustomField.label.trim();
    const existingFields = fields.filter(f => !f.isDeleted && f.id !== editingFieldIdForDrawer);
    const isDuplicateLabel = existingFields.some(f => f.label.toLowerCase() === trimmedLabel.toLowerCase());

    if (isDuplicateLabel) {
      showSnackbar('error', 'A field with this label already exists. Please use a different label.');
      return;
    }

    // Validate dropdown options if type is Dropdown
    if (editCustomField.type === DataTypeEnum.Dropdown) {
      if (!editCustomField.dropdownOptions || editCustomField.dropdownOptions.length === 0) {
        showSnackbar('error', 'At least one dropdown option is required for Dropdown fields.');
        return;
      }
    }

    if (editingFieldIdForDrawer !== null) {
      setFields(prevFields =>
        prevFields.map(f =>
          f.id === editingFieldIdForDrawer
            ? {
                ...f,
                label: editCustomField.label,
                alias: editCustomField.label,
                type: mapDataTypeIdToType(editCustomField.type as number),
                showInForm: f.showInForm,
                showInSummary: !!editCustomField.showInSummary,
                mandatory: !!editCustomField.required,
                dropdownOptions: editCustomField.type === DataTypeEnum.Dropdown ? editCustomField.dropdownOptions : [],
              }
            : f
        )
      );
    }
    showSnackbar('success', 'Field updated');
    setOpenEditField(false);
    setEditingFieldIdForDrawer(null);
    setInitialEditCustomField(null); // Reset initial state
  };

  const handleCloseEditField = () => {
    setOpenEditField(false);
    setInitialEditCustomField(null); // Reset initial state
  };

  // Field menu handlers
  const handleFieldMenuOpen = (event: React.MouseEvent<HTMLElement>, field: any) => {
    setFieldMenuAnchor(event.currentTarget);
    setSelectedField(field);
  };

  const handleFieldMenuClose = () => {
    setFieldMenuAnchor(null);
    setSelectedField(null);
  };

  const handleEditFieldFromMenu = () => {
    if (selectedField) {
      setIsEditFromPreviewFields(false); // Set flag for fields panel (left panel)
      handleDDOptionsOpen(selectedField);
    }
    handleFieldMenuClose();
  };

  const handleCloneFieldFromMenu = () => {
    if (selectedField) {
      const newFieldId = uuidv7();

      // Deep clone dropdown options with new IDs
      const clonedDropdownOptions =
        selectedField.dropdownOptions?.map((option: DropdownOption) => ({
          ...option,
          id: uuidv7(),
        })) || [];

      // Find maximum sortOrder from all fields and add 1
      const maxOrder = fields.length > 0 ? Math.max(...fields.map(f => f.order || 0)) : -1;
      const clonedField = {
        ...selectedField,
        id: newFieldId,
        label: `${selectedField.label} (Copy)`,
        alias: `${selectedField.alias} (Copy)`,
        order: maxOrder + 1, // Set order to max + 1
        dropdownOptions: clonedDropdownOptions,
      };
      setFields([...fields, clonedField]);
      showSnackbar('success', 'Field cloned successfully');
    }
    handleFieldMenuClose();
  };

  const handleDeleteFieldFromMenu = () => {
    if (selectedField) {
      // Check if field is a Summary field (isSummaryField or isCore) - these cannot be deleted
      if (selectedField.isSummaryField || selectedField.isCore) {
        showSnackbar('error', 'Summary field cannot be deleted. It is a required system field.');
        handleFieldMenuClose();
        return;
      }

      setFields(fields.map(f => (f.id === selectedField.id ? { ...f, isDeleted: true } : f)));
      showSnackbar('success', 'Field deleted successfully');
    }
    handleFieldMenuClose();
  };

  // Preview field menu handlers
  const handlePreviewFieldMenuOpen = (event: React.MouseEvent<HTMLElement>, fieldName: string) => {
    event.stopPropagation();
    setPreviewFieldMenuAnchor(event.currentTarget);
    setSelectedPreviewField(fieldName);
  };

  const handlePreviewFieldMenuClose = () => {
    setPreviewFieldMenuAnchor(null);
    setSelectedPreviewField(null);
  };

  const handleToggleShowInSummary = () => {
    if (selectedPreviewField) {
      const field = fields.find(f => f.label === selectedPreviewField);
      if (field) {
        setFields(fields.map(f => (f.id === field.id ? { ...f, showInSummary: !f.showInSummary } : f)));
        showSnackbar('success', `Field ${field.showInSummary ? 'hidden from' : 'shown in'} summary`);
      }
    }
    handlePreviewFieldMenuClose();
  };

  const handleEditPreviewField = () => {
    if (selectedPreviewField) {
      const field = fields.find(f => f.label === selectedPreviewField);
      if (field) {
        setIsEditFromPreviewFields(true); // Set flag for preview fields (right panel)
        handleDDOptionsOpen(field);
      }
    }
    handlePreviewFieldMenuClose();
  };

  const handleClonePreviewField = () => {
    if (selectedPreviewField) {
      const field = fields.find(f => f.label === selectedPreviewField);
      if (field) {
        const newFieldId = uuidv7();

        // Deep clone dropdown options with new IDs
        const clonedDropdownOptions =
          field.dropdownOptions?.map((option: DropdownOption) => ({
            ...option,
            id: uuidv7(),
          })) || [];

        // Find maximum sortOrder from all fields and add 1
        const maxOrder = fields.length > 0 ? Math.max(...fields.map(f => f.order || 0)) : -1;
        const clonedField = {
          ...field,
          id: newFieldId,
          label: `${field.label} (Copy)`,
          alias: `${field.alias} (Copy)`,
          order: maxOrder + 1, // Set order to max + 1
          dropdownOptions: clonedDropdownOptions,
        };
        setFields([...fields, clonedField]);
        showSnackbar('success', 'Field cloned successfully');
      }
    }
    handlePreviewFieldMenuClose();
  };

  const handleDeletePreviewField = () => {
    if (selectedPreviewField) {
      const field = fields.find(f => f.label === selectedPreviewField);
      if (field) {
        // Instead of removing the field completely, just set showInForm to false
        // This will remove it from preview panel but keep it in right panel (unchecked)
        setFields(fields.map(f => (f.id === field.id ? { ...f, showInForm: false } : f)));
        showSnackbar('success', 'Field removed from preview panel');
      }
    }
    handlePreviewFieldMenuClose();
  };

  const handleDeletePreviewFieldById = (fieldId: string | number) => {
    setFields(prev => prev.map(f => (f.id === fieldId ? { ...f, showInForm: false } : f)));
    showSnackbar('success', 'Field removed from preview panel');
  };

  const handleDDOptionsOpen = (field: any) => {
    // Map field type string to DataTypeEnum value for the dropdown
    const getFieldTypeValue = (fieldType: string): number => {
      switch (fieldType) {
        case 'Text':
        case 'Alphanumeric': // Backward compatibility
          return DataTypeEnum.Text;
        case 'Date':
          return DataTypeEnum.Date;
        case 'Date-Time':
        case 'Time': // Backward compatibility
          return DataTypeEnum.DateTime;
        case 'Dropdown':
          return DataTypeEnum.Dropdown;
        case 'Image':
          return DataTypeEnum.Image;
        case 'Document':
          return DataTypeEnum.Document;
      case 'Decimal':
      case 'Decimal Number':
        return DataTypeEnum.Decimal;
      case 'Number':
      case 'Whole Number': // Support both old and new label format
        return DataTypeEnum.WholeNumber;
      case 'Phone':
        return DataTypeEnum.PhoneNumber;
      case 'Email':
        return DataTypeEnum.Email;
      default:
        return DataTypeEnum.Text;
      }
    };

    // Set up the edit field data
    // Convert dropdownOptions to DropdownOption format if they're still strings (backward compatibility)
    let dropdownOptions: DropdownOption[] = [];
    if (field?.type === 'Dropdown' && field?.dropdownOptions) {
      dropdownOptions = field.dropdownOptions.map((opt: any) => (typeof opt === 'string' ? { value: opt, isDeleted: false } : opt));
    }

    const initialFieldData = {
      label: field?.label || '',
      alias: field?.alias || '',
      type: getFieldTypeValue(field?.type),
      required: !!field?.mandatory,
      showInSummary: !!field?.showInSummary,
      dropdownOptions: JSON.parse(JSON.stringify(dropdownOptions)), // Deep copy for comparison
    };
    
    setEditCustomField(initialFieldData);
    setInitialEditCustomField(initialFieldData); // Store initial state for comparison
    setEditingFieldIdForDrawer(field?.id ?? null);
    setOpenEditField(true);
  };

  // Drag and drop handlers for preview fields
  const handlePreviewFieldDragStart = (e: React.DragEvent, field: any) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify(field));
    setDraggedField(field);
    setDraggedItem({ type: 'field', id: field.id });
    setIsDragging(true);
  };

  const handlePreviewFieldDragEnd = () => {
    setDraggedField(null);
    setDragOverField(null);
    setDragOverSection(null);
    setDraggedItem(null);
    setIsDragging(false);
  };

  const handlePreviewFieldDragOver = (e: React.DragEvent, field: any) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverField(field);
  };

  const handlePreviewFieldDragLeave = () => {
    setDragOverField(null);
  };

  const handlePreviewFieldDrop = (e: React.DragEvent, targetField: any) => {
    e.preventDefault();
    // Read drag payload from multiple MIME types
    let data = e.dataTransfer.getData('application/json');
    if (!data) data = e.dataTransfer.getData('text/plain');

    // Handle core field drag data (plain text format) - this shouldn't happen anymore
    if (data && data.startsWith('core-field-')) {
      const coreFieldId = parseInt(data.replace('core-field-', ''));
      const coreField = coreFields.find(f => f.id === coreFieldId);
      if (!coreField) return;

      // For core fields, we don't allow dropping on other fields in preview
      // This should be handled by the core field drop handler instead
      return;
    }

    // Handle regular field drag data (JSON format)
    let draggedFieldData: Partial<Field>;
    try {
      draggedFieldData = JSON.parse(data || '{}');
    } catch (error) {
      // If parsing fails, it might be a different format, so return early
      return;
    }

    // Allow id 0 (Summary). Only bail if id is undefined or null, or self-drop
    if (draggedFieldData?.id === undefined || draggedFieldData?.id === null || draggedFieldData.id === targetField.id) return; // invalid or self

    const draggedField = fields.find(f => f.id === draggedFieldData.id);
    if (!draggedField) return;

    // Protect system fields
    if (draggedField.label === 'ID' || draggedField.label === 'Address') {
      if (draggedField.sectionId !== targetField.sectionId) {
        showSnackbar('error', 'ID and Address fields cannot be moved to other sections');
        return;
      }
    }

    // Calculate the order for the new field (after the target field)
    const targetOrder = targetField.order || 0;
    const newOrder = targetOrder + 0.5; // Insert between target and next field

    // If the dragged field is not yet in preview or is from another section, insert and shift orders
    if (!draggedField.showInForm || draggedField.sectionId !== targetField.sectionId) {
      const updatedFields = fields.map(f => {
        if (f.sectionId === targetField.sectionId && f.showInForm) {
          // Shift fields that come after the insertion point
          if ((f.order || 0) > targetOrder) {
            return { ...f, order: (f.order || 0) + 1 };
          }
        }
        if (f.id === draggedField.id) {
          return {
            ...f,
            showInForm: true,
            sectionId: targetField.sectionId,
            order: newOrder,
          };
        }
        return f;
      });
      setFields(updatedFields);
      const targetSection = sections.find(s => s.id === targetField.sectionId);
      showSnackbar('success', `Field added to ${targetSection?.name || 'section'}`);
      setDragOverField(null);
      setDraggedField(null);
      setDraggedItem(null);
      setIsDragging(false);
      return;
    }

    // Same-section reorder: move dragged item to just after targetField
    // Get all fields in the section, sorted by order
    const sectionFields = fields.filter(f => f.showInForm && f.sectionId === targetField.sectionId).sort((a, b) => (a.order || 0) - (b.order || 0));

    const draggedIndex = sectionFields.findIndex(f => f.id === draggedField.id);
    const targetIndex = sectionFields.findIndex(f => f.id === targetField.id);

    if (draggedIndex === -1 || targetIndex === -1) return;

    // Create new order array by moving the dragged item to the target position
    const reorderedFields = [...sectionFields];
    const [draggedItem] = reorderedFields.splice(draggedIndex, 1);

    // Determine insert index:
    // Inserting at targetIndex yields the desired behavior universally:
    // - Moving DOWN: after removal, target shifts left by 1; inserting at
    //   targetIndex places dragged item AFTER the target.
    // - Moving UP: inserting at targetIndex places dragged item BEFORE the target.
    const insertIndex = targetIndex;

    reorderedFields.splice(insertIndex, 0, draggedItem);

    // Update fields with new order values
    const updated = fields.map(field => {
      if (field.sectionId === targetField.sectionId && field.showInForm) {
        const newIndex = reorderedFields.findIndex((f: any) => f.id === field.id);
        return { ...field, order: newIndex };
      }
      return field;
    });

    setFields(updated);
    showSnackbar('success', 'Field order updated');
    setDragOverField(null);
    setDraggedField(null);
    setDraggedItem(null);
    setIsDragging(false);
  };

  const handleFieldToggle = (fieldId: string | number) => {
    setFields(prevFields => prevFields.map(field => (field.id === fieldId ? { ...field, enabled: !field.enabled } : field)));
    handleCancelEditField();
  };

  const handleShowInFormToggle = (fieldId: string | number) => {
    setFields((prevFields: any[]) =>
      prevFields.map((field: any) => {
        if (field.id === fieldId) {
          // Only add to preview if not already there
          if (!field.showInForm) {
            // Add to General section (where Summary field is)
            const generalSection = sections.find(s => s.id === 1);
            let targetSectionId = generalSection?.id || 1;

            // If no General section exists, create one
            if (!generalSection) {
              const newSectionId = Math.max(...sections.map(s => s.id), 0) + 1;
              const defaultSection = {
                id: newSectionId,
                name: 'General',
                isSelected: false,
                isRepeatable: false,
                showInSummary: false,
                fields: [] as any[],
              };
              setSections(prev => [...prev, defaultSection]);
              targetSectionId = newSectionId;
            }

            return {
              ...field,
              showInForm: true,
              sectionId: targetSectionId,
              // Set order for the field in the target section
              order: Math.max(...prevFields.filter(f => f.sectionId === targetSectionId && f.showInForm).map(f => f.order || 0), -1) + 1,
            };
          }
        }
        return field;
      })
    );
    handleCancelEditField();
  };

  const handleMandatoryToggle = (fieldId: string | number) => {
    setFields(prevFields => prevFields.map(field => (field.id === fieldId ? { ...field, mandatory: !field.mandatory } : field)));
  };

  const handleEditField = (fieldId: string | number) => {
    const field = fields.find(f => f.id === fieldId);
    if (field) {
      setEditingFieldId(fieldId);
      setTempAlias(field.alias || '');
    }
  };

  const handleSaveAlias = (fieldId: string | number) => {
    setFields(prevFields => prevFields.map(field => (field.id === fieldId ? { ...field, alias: tempAlias } : field)));
    setEditingFieldId(null);
    setTempAlias('');
  };

  const handleCancelEditField = () => {
    setEditingFieldId(null);
    setTempAlias('');
  };

  return (
    <>
      <Grid container spacing={2} mt={1}>
        <Grid xs={12} md={8}>
          <Card>
            <CardContent sx={{ padding: '24px !important' }}>
              <Stack>
                <Stack direction='row' alignItems='center' justifyContent='space-between'>
                  <Stack justifyContent='flex-start' alignItems='flex-start' gap={0}>
                    <Typography
                      variant='h6'
                      sx={{
                        color: 'text.primary',
                        fontWeight: '600',
                        fontSize: '1.25rem',
                      }}
                    >
                      Preview
                    </Typography>
                    <Typography
                      variant='subtitle1'
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      These fields will be filled at the time of ticket creation
                    </Typography>
                  </Stack>
                </Stack>
                <Scrollbar
                  sx={{
                    height: { xs: '400px', md: 'calc(100dvh - 290px)' },
                    padding: '16px',
                    marginLeft: '-16px',
                    marginTop: '0 !important',
                    overflowX: 'hidden',
                  }}
                  autoHide={true}
                >
                  <Stack
                    spacing={1}
                    sx={{ mt: 1 }}
                    onDragOver={e => {
                      // Treat the whole preview as a single drop zone (section id: 1)
                      handleSectionDragOver(e, 1);
                    }}
                    onDragLeave={e => {
                      handleSectionDragLeave();
                    }}
                    onDrop={e => {
                      // Route field drops into the core section (id: 1)
                      handleSectionDrop(e, 1);
                    }}
                  >
                    {loading
                      ? // Skeleton loaders for preview fields
                        Array.from({ length: 3 }).map((_, index) => (
                          <Card key={`skeleton-preview-${index}`} sx={{ border: '1px solid', borderColor: 'divider' }}>
                            <Box pr={1} pl={2} py={1.5} display='flex' alignItems='center' flexDirection='row' gap={1.5}>
                              <Stack direction='row' gap={1} alignItems='center' flex={1}>
                                <Skeleton variant='text' width='40%' height={24} />
                                <Skeleton variant='rectangular' width={60} height={20} sx={{ borderRadius: '4px' }} />
                              </Stack>
                              <Stack direction='row' alignItems='center' gap={1}>
                                <Skeleton variant='rectangular' width={100} height={24} />
                                <Skeleton variant='circular' width={32} height={32} />
                              </Stack>
                            </Box>
                          </Card>
                        ))
                      : fields
                          .filter((field: any) => field.showInForm && !field.isDeleted)
                          .sort((a: any, b: any) => {
                            const orderA = a.order ?? 0;
                            const orderB = b.order ?? 0;
                            return orderA - orderB;
                          })
                          .map(field => (
                            <Card
                              key={field.id}
                              draggable
                              onDragStart={e => handlePreviewFieldDragStart(e, field)}
                              onDragEnd={handlePreviewFieldDragEnd}
                              onDragOver={e => handlePreviewFieldDragOver(e, field)}
                              onDragLeave={handlePreviewFieldDragLeave}
                              onDrop={e => handlePreviewFieldDrop(e, field)}
                              sx={theme => ({
                                display: 'flex',
                                flexDirection: 'column',
                                border: dragOverField?.id === field.id ? '2px dashed' : '1px solid',
                                borderColor: dragOverField?.id === field.id ? 'primary.main' : 'divider',
                                opacity: draggedItem?.type === 'field' && draggedItem?.id === field.id ? 0.5 : 1,
                                transition: 'all 0.2s ease-in-out',
                                backgroundColor: field.isSummaryField
                                  ? (theme.palette.mode === 'dark' ? 'neutral.800' : 'grey.50')
                                  : 'background.paper',
                                cursor: 'grab',
                                transform: dragOverField?.id === field.id ? 'scale(1.02)' : 'scale(1)',
                                '&:active': {
                                  cursor: 'grabbing',
                                },
                                '&:hover': {
                                  '.hover-button': {
                                    opacity: 1,
                                  },
                                },
                              })}
                            >
                              <Box pr={1} pl={2} py={0} display='flex' alignItems='center' flexDirection='row' gap={1.5} height='100%'>
                                <Stack direction='row' gap={1} alignItems='center' flex={1} sx={{ maxWidth: 'calc(100% - 146px)' }}>
                                  <Stack direction='row' alignItems='center' gap={1} sx={{ width: '100%;' }}>
                                    <Typography
                                      variant='h6'
                                      sx={{
                                        lineHeight: 1,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        minHeight: '18px',
                                      }}
                                    >
                                      {field.label}
                                    </Typography>
                                    <Chip label={field.type} size='small' color='primary' variant='outlined' sx={{ fontSize: '0.75rem', height: '20px' }} />
                                  </Stack>
                                </Stack>
                                <Stack direction='row' alignItems='center' gap={1}>
                                  <FormControlLabel
                                    control={
                                      <Checkbox
                                        checked={field.mandatory}
                                        disabled={field.isSummaryField}
                                        onChange={e => {
                                          e.stopPropagation();
                                          handleMandatoryToggle(field.id);
                                        }}
                                      />
                                    }
                                    label='Required'
                                    sx={{ marginRight: 0 }}
                                  />
                                 

                                  <IconButton
                                    size='small'
                                    disabled={field.isSummaryField}
                                    onClick={e => {
                                      e.stopPropagation();
                                      handleDeletePreviewFieldById(field.id);
                                    }}
                                    className='hover-button'
                                    sx={{
                                      opacity: 0,
                                      transition: 'opacity 0.3s ease-in-out',
                                      color: 'text.secondary',
                                      '&:hover': {
                                        color: 'primary.main',
                                      },
                                    }}
                                  >
                                    <SvgIcon sx={{ fontSize: '16px' }}>
                                      <FontAwesomeIcon icon={faTrash} />
                                    </SvgIcon>
                                  </IconButton>
                                </Stack>
                              </Box>
                            </Card>
                          ))}
                  </Stack>
                </Scrollbar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} md={4}>
          <Card>
            <CardContent sx={{ padding: '24px !important' }}>
              <Stack>
                <Stack direction='row' alignItems='center' justifyContent='space-between'>
                  <Stack justifyContent='flex-start' alignItems='flex-start' gap={0}>
                    <Typography
                      variant='h6'
                      sx={{
                        color: 'text.primary',
                        fontWeight: '600',
                        fontSize: '1.25rem',
                      }}
                    >
                      Fields
                    </Typography>
                    <Typography
                      variant='subtitle1'
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      Select fields to display
                    </Typography>
                  </Stack>
                  <Button variant='contained' color='primary' onClick={() => setOpenAddField(true)} disabled={loading}>
                    Add Field
                  </Button>
                </Stack>

                <Stack mt={2}>
                  <TextField
                    placeholder='Search fields'
                    fullWidth
                    value={searchValue}
                    size='small'
                    variant='outlined'
                    disabled={loading}
                    onChange={e => setSearchValue(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>
                          <FontAwesomeIcon color='palette.neutral[500]' icon={faMagnifyingGlass} />
                        </InputAdornment>
                      ),
                      endAdornment: searchValue ? (
                        <InputAdornment position='end'>
                          <IconButton onClick={() => setSearchValue('')}>
                            <FontAwesomeIcon color='palette.neutral[500]' size='sm' icon={faTimes} />
                          </IconButton>
                        </InputAdornment>
                      ) : undefined,
                    }}
                  />
                </Stack>

                <Scrollbar
                  sx={{
                    height: { xs: '300px', md: 'calc(100dvh - 346px)' },
                    padding: '16px',
                    marginLeft: '-16px',
                    marginTop: '0 !important',
                    overflowX: 'hidden',
                  }}
                  autoHide={true}
                >
                  <Grid container spacing={2} flex={1}>
                    <Grid xs={12} display='grid' gridTemplateColumns='repeat(1, 1fr)' gap={2}>
                      {loading ? (
                        // Skeleton loaders for fields list
                        Array.from({ length: 5 }).map((_, index) => (
                          <Card
                            key={`skeleton-field-${index}`}
                            sx={{
                              display: 'flex',
                              minHeight: '44px',
                              justifyContent: 'center',
                              flexDirection: 'column',
                              border: '1px solid',
                              borderColor: 'divider',
                            }}
                          >
                            <Box pr={1} pl={2} py={1.5} display='flex' alignItems='center' flexDirection='row' gap={1.5}>
                              <Stack direction='row' gap={2} justifyContent='space-between' alignItems='center' flex={1}>
                                <Stack gap={1} direction='row' alignItems='center' sx={{ width: 'calc(100% - 174px)' }}>
                                  <Skeleton variant='text' width='50%' height={24} />
                                  <Skeleton variant='rectangular' width={60} height={20} sx={{ borderRadius: '4px' }} />
                                </Stack>
                                <Stack direction='row' gap={1} alignItems='center'>
                                  <Skeleton variant='rectangular' width={50} height={20} sx={{ borderRadius: '4px' }} />
                                  <Skeleton variant='circular' width={32} height={32} />
                                </Stack>
                              </Stack>
                            </Box>
                          </Card>
                        ))
                      ) : fields.filter(field => field.label.toLowerCase().includes(searchValue.toLowerCase()) && !field.showInForm && !field.isDeleted)
                          .length === 0 ? (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: { xs: '200px', md: 'calc(100dvh - 378px)' },
                            py: 4,
                            px: 2,
                            textAlign: 'center',
                          }}
                        >
                          <Typography
                            variant='h6'
                            sx={{
                              mb: 1,
                              fontWeight: '600',
                            }}
                          >
                            {searchValue ? 'No matching fields' : 'No fields left'}
                          </Typography>
                          <Typography
                            variant='body2'
                            sx={{
                              color: 'text.disabled',
                            }}
                          >
                            {searchValue ? 'Try a different search term.' : 'Create new fields to add in the form'}
                          </Typography>
                        </Box>
                      ) : (
                        fields
                          .filter(field => field.label.toLowerCase().includes(searchValue.toLowerCase()) && !field.showInForm && !field.isDeleted)
                          .sort((a: any, b: any) => {
                            const orderA = a.order ?? 0;
                            const orderB = b.order ?? 0;
                            return orderA - orderB;
                          })
                          .map(field => (
                            <Card
                              sx={{
                                display: 'flex',
                                minHeight: '44px',
                                justifyContent: 'center',
                                flexDirection: 'column',
                                cursor: 'grab',
                                transition: 'all 0.2s ease-in-out',
                                '&:hover': {
                                  '.hover-button': {
                                    opacity: 1,
                                  },
                                  backgroundColor: 'action.selected',
                                  /* transform: 'scale(1.02)', */
                                },
                                '&:active': {
                                  cursor: 'grabbing',
                                  transform: 'scale(0.98)',
                                },
                              }}
                              key={field.id}
                              draggable
                              onMouseDown={e => {
                                setDragStartTime(Date.now());
                              }}
                              onDragStart={e => {
                                setIsDraggingRightField(true);
                                e.dataTransfer.effectAllowed = 'move';
                                // Write drag payload under multiple MIME types for broader browser support
                                const payload = JSON.stringify(field);
                                e.dataTransfer.setData('text/plain', payload);
                                try {
                                  e.dataTransfer.setData('application/json', payload);
                                } catch (_) {}
                              }}
                              onDragEnd={e => {
                                setIsDraggingRightField(false);
                                setDragStartTime(null);
                              }}
                              onClick={e => {
                                // Only handle click if it's a quick click (not a drag)
                                const now = Date.now();
                                if (!isDraggingRightField && (!dragStartTime || now - dragStartTime < 200)) {
                                  handleShowInFormToggle(field.id);
                                }
                                setDragStartTime(null);
                              }}
                            >
                              <Box pr={1} pl={2} py={0} display='flex' alignItems='center' flexDirection='row' gap={1.5}>
                                <Stack direction='row' gap={2} justifyContent='space-between' alignItems='center' flex={1} sx={{ width: '100%' }}>
                                  <Stack gap={1} direction='row' alignItems='center' sx={{ width: 'calc(100% - 174px)' }}>
                                    <Stack direction='row' alignItems='center' gap={0} minHeight={'32px'} sx={{ maxWidth: 'calc(100% - 44px)' }}>
                                      <Typography
                                        variant='h6'
                                        sx={{
                                          lineHeight: 1,
                                          whiteSpace: 'nowrap',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          minHeight: '18px',
                                        }}
                                      >
                                        {field.label}
                                      </Typography>
                                      {/* <SvgIcon sx={{ fontSize: 16, color: 'text.secondary' }}>
                                          <FontAwesomeIcon icon={faArrowRight} />
                                        </SvgIcon>
                                        <Typography
                                          variant="h6"
                                          sx={{ lineHeight: 1 }}
                                        >
                                          {field.alias}
                                        </Typography> */}
                                    </Stack>

                                    <Stack direction='row' alignItems='center' gap={1}>
                                      {/* <SeverityPill color={'primary'}>{field.type}</SeverityPill> */}
                                      <Chip label={field.type} size='small' color='primary' variant='outlined' />
                                    </Stack>
                                  </Stack>
                                  <Stack direction='row' gap={1} alignItems='center'>
                                    {field.isSystemField ? (
                                      <Chip label='System' size='small' color='primary' variant='outlined' sx={{ fontSize: '0.75rem', height: '20px' }} />
                                    ) : (
                                      <Chip label='Custom' size='small' color='info' variant='outlined' sx={{ fontSize: '0.75rem', height: '20px' }} />
                                    )}
                                    <IconButton
                                      size='small'
                                      onClick={e => {
                                        e.stopPropagation();
                                        handleFieldMenuOpen(e, field);
                                      }}
                                      className='hover-button'
                                      sx={{
                                        opacity: 0,
                                        transition: 'opacity 0.3s ease-in-out',
                                        color: 'text.secondary',
                                        '&:hover': {
                                          color: 'primary.main',
                                        },
                                      }}
                                    >
                                      <MoreVertIcon fontSize='small' />
                                    </IconButton>
                                  </Stack>
                                </Stack>
                              </Box>
                            </Card>
                          ))
                      )}
                    </Grid>
                  </Grid>
                </Scrollbar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={0} mt={'16px !important'}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack
            direction='row'
            justifyContent='flex-end'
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
                router.push(paths.dashboard.configuration.ticket.index);
              }}
            >
              Cancel
            </Button>
            <Button
              variant='contained'
              color='primary'
              onClick={handleSave}
              disabled={loading || !hasUnsavedChanges}
            >
              Save
            </Button>
          </Stack>
        </Grid>
      </Grid>

      <CustomDrawer
        isOpen={openEditField}
        onClose={handleCloseEditField}
        title='Edit Field'
        subTitle='Edit Field'
        titleColor='text.primary'
        subTitleVariant='subtitle1'
        showSubTitle={false}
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
                    placeholder='Field Label'
                    label='Field Label'
                    fullWidth
                    value={editCustomField.label}
                    onChange={e => setEditCustomField({ ...editCustomField, label: e.target.value })}
                    inputProps={{ maxLength: 50 }}
                  />
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                    {editCustomField.label.length}/50 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl fullWidth variant='filled'>
                    <InputLabel id='select-label'>Field Type</InputLabel>
                    <Select
                      labelId='select-label'
                      placeholder='Select field type'
                      value={editCustomField.type}
                      onChange={e => {
                        const value = typeof e.target.value === 'string' ? parseInt(e.target.value, 10) : e.target.value;
                        const newType = value as DataTypeEnum;
                        // Initialize dropdownOptions if type is set to Dropdown and options don't exist
                        const updatedField = {
                          ...editCustomField,
                          type: newType,
                          dropdownOptions: newType === DataTypeEnum.Dropdown ? editCustomField.dropdownOptions || [] : [],
                        };
                        setEditCustomField(updatedField);
                      }}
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

                {/* {isEditFromPreviewFields && (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={editCustomField.showInSummary}
                        onChange={(e) =>
                          setEditCustomField({
                            ...editCustomField,
                            showInSummary: e.target.checked,
                          })
                        }
                      />
                    }
                    label="Show in Summary"
                  />
                )} */}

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
                      {editCustomField.dropdownOptions
                        .map((option, actualIndex) => ({ option, actualIndex }))
                        .filter(({ option }) => !option.isDeleted)
                        .map(({ option, actualIndex }, displayIndex) => {
                          const activeOptionsCount = editCustomField.dropdownOptions.filter(opt => !opt.isDeleted).length;
                          return (
                            <Stack
                              key={actualIndex}
                              direction='row'
                              alignItems='center'
                              spacing={1}
                              onDragOver={activeOptionsCount > 1 ? e => handleDropdownOptionDragOver(e, actualIndex) : undefined}
                              onDragLeave={activeOptionsCount > 1 ? handleDropdownOptionDragLeave : undefined}
                              onDrop={activeOptionsCount > 1 ? e => handleDropdownOptionDrop(e, actualIndex) : undefined}
                              sx={{
                                opacity: activeOptionsCount > 1 && draggedDropdownOptionIndex === actualIndex ? 0.5 : 1,
                                transform: activeOptionsCount > 1 && dragOverDropdownOptionIndex === actualIndex ? 'scale(1.02)' : 'scale(1)',
                                transition: activeOptionsCount > 1 ? 'all 0.2s ease-in-out' : 'none',
                                cursor: activeOptionsCount > 1 ? 'grab' : 'default',
                                '&:active': {
                                  cursor: activeOptionsCount > 1 ? 'grabbing' : 'default',
                                },
                              }}
                            >
                              {activeOptionsCount > 1 && (
                                <IconButton
                                  size='small'
                                  draggable
                                  onDragStart={e => handleDropdownOptionDragStart(e, actualIndex)}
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
                                value={editingDropdownOptionIndex === actualIndex ? editingDropdownOptionValue : option.value}
                                disabled={editingDropdownOptionIndex !== actualIndex}
                                onChange={e => {
                                  if (editingDropdownOptionIndex === actualIndex) {
                                    setEditingDropdownOptionValue(e.target.value);
                                  } else {
                                    const updatedOptions = [...editCustomField.dropdownOptions];
                                    updatedOptions[actualIndex] = { ...updatedOptions[actualIndex], value: e.target.value };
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
                              {editingDropdownOptionIndex === actualIndex ? (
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
                                <IconButton size='small' onClick={e => handleDropdownOptionMenuOpen(e, actualIndex, true)} sx={{ color: 'text.secondary' }}>
                                  <FontAwesomeIcon icon={faEllipsisVertical} />
                                </IconButton>
                              )}
                            </Stack>
                          );
                        })}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Scrollbar>
            <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
              <Button onClick={handleCloseEditField} variant='outlined'>
                Cancel
              </Button>
              <Button
                onClick={handleUpdateCustomField}
                variant='contained'
                disabled={
                  !editCustomField.label.trim() ||
                  (editCustomField.type === DataTypeEnum.Dropdown &&
                    (!editCustomField.dropdownOptions || editCustomField.dropdownOptions.filter(opt => !opt.isDeleted).length === 0)) ||
                  (initialEditCustomField !== null && JSON.stringify(editCustomField) === JSON.stringify(initialEditCustomField))
                }
                sx={{
                  '&:disabled': {
                    backgroundColor: 'grey.300',
                    color: 'grey.600',
                  },
                }}
              >
                Update Field
              </Button>
            </Stack>
          </Stack>
        }
      />

      {/* Add Field Modal */}
      <CustomDrawer
        isOpen={openAddField}
        onClose={() => {
          setOpenAddField(false);
          setFieldNameError('');
        }}
        title='Add Field'
        subTitle='Add Field'
        showSubTitle={false}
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
                    placeholder='Field Name'
                    label='Field Name *'
                    fullWidth
                    value={newField.label}
                    onChange={e => {
                      setNewField({ ...newField, label: e.target.value });
                      // Clear error when user starts typing
                      if (fieldNameError) {
                        setFieldNameError('');
                      }
                    }}
                    error={!!fieldNameError}
                    helperText={fieldNameError}
                    inputProps={{ maxLength: 50 }}
                  />
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                    {newField.label.length}/50 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl fullWidth variant='filled'>
                    <InputLabel id='new-field-type-label'>Field Type</InputLabel>
                    <Select
                      labelId='new-field-type-label'
                      placeholder='Select field type'
                      value={newField.type}
                      onChange={e => {
                        const value = typeof e.target.value === 'string' ? parseInt(e.target.value, 10) : e.target.value;
                        const newType = value as DataTypeEnum;
                        // Initialize dropdownOptions if type is set to Dropdown and options don't exist
                        setNewField({
                          ...newField,
                          type: newType,
                          dropdownOptions: newType === DataTypeEnum.Dropdown ? newField.dropdownOptions || [] : [],
                        });
                      }}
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
                  control={
                    <Checkbox
                      checked={newField.required}
                      onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                    />
                  }
                  label="Required field"
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={newField.showInSummary}
                      onChange={(e) =>
                        setNewField({ ...newField, showInSummary: e.target.checked })
                      }
                    />
                  }
                  label="Show in Summary"
                /> */}

                {newField.type === DataTypeEnum.Dropdown && (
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
                            value={newDropdownOption}
                            onChange={e => setNewDropdownOption(e.target.value)}
                            onKeyPress={e => {
                              if (e.key === 'Enter') {
                                handleAddNewDropdownOption();
                              }
                            }}
                          />
                          <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                            {newDropdownOption.length}/50 characters
                          </Typography>
                        </Stack>

                        <Button sx={{ mt: '8px !important' }} variant='contained' onClick={handleAddNewDropdownOption} disabled={!newDropdownOption.trim()}>
                          Add
                        </Button>
                      </Stack>
                      {newField.dropdownOptions
                        .map((option, actualIndex) => ({ option, actualIndex }))
                        .filter(({ option }) => !option.isDeleted)
                        .map(({ option, actualIndex }, displayIndex) => {
                          const activeOptionsCount = newField.dropdownOptions.filter(opt => !opt.isDeleted).length;
                          return (
                            <Stack
                              key={actualIndex}
                              direction='row'
                              alignItems='center'
                              spacing={1}
                              onDragOver={activeOptionsCount > 1 ? e => handleNewDropdownOptionDragOver(e, actualIndex) : undefined}
                              onDragLeave={activeOptionsCount > 1 ? handleNewDropdownOptionDragLeave : undefined}
                              onDrop={activeOptionsCount > 1 ? e => handleNewDropdownOptionDrop(e, actualIndex) : undefined}
                              sx={{
                                opacity: activeOptionsCount > 1 && draggedNewDropdownOptionIndex === actualIndex ? 0.5 : 1,
                                transform: activeOptionsCount > 1 && dragOverNewDropdownOptionIndex === actualIndex ? 'scale(1.02)' : 'scale(1)',
                                transition: activeOptionsCount > 1 ? 'all 0.2s ease-in-out' : 'none',
                                cursor: activeOptionsCount > 1 ? 'grab' : 'default',
                                '&:active': {
                                  cursor: activeOptionsCount > 1 ? 'grabbing' : 'default',
                                },
                              }}
                            >
                              {activeOptionsCount > 1 && (
                                <IconButton
                                  size='small'
                                  draggable
                                  onDragStart={e => handleNewDropdownOptionDragStart(e, actualIndex)}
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
                                value={editingNewDropdownOptionIndex === actualIndex ? editingNewDropdownOptionValue : option.value}
                                disabled={editingNewDropdownOptionIndex !== actualIndex}
                                onChange={e => {
                                  if (editingNewDropdownOptionIndex === actualIndex) {
                                    setEditingNewDropdownOptionValue(e.target.value);
                                  } else {
                                    const updatedOptions = [...newField.dropdownOptions];
                                    updatedOptions[actualIndex] = { ...updatedOptions[actualIndex], value: e.target.value };
                                    setNewField({
                                      ...newField,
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
                              {editingNewDropdownOptionIndex === actualIndex ? (
                                <Stack direction='row' spacing={0.5}>
                                  <IconButton
                                    size='small'
                                    onClick={handleUpdateNewDropdownOption}
                                    disabled={!editingNewDropdownOptionValue.trim()}
                                    sx={{ color: 'success.main' }}
                                  >
                                    <FontAwesomeIcon icon={faCheck} fontSize={16} />
                                  </IconButton>
                                  <IconButton size='small' onClick={handleCancelEditNewDropdownOption} sx={{ color: 'error.main' }}>
                                    <FontAwesomeIcon icon={faTimes} fontSize={16} />
                                  </IconButton>
                                </Stack>
                              ) : (
                                <IconButton size='small' onClick={e => handleNewDropdownOptionMenuOpen(e, actualIndex, true)} sx={{ color: 'text.secondary' }}>
                                  <FontAwesomeIcon icon={faEllipsisVertical} />
                                </IconButton>
                              )}
                            </Stack>
                          );
                        })}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Scrollbar>
            <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
              <Button onClick={handleCancelAddField} variant='outlined'>
                Cancel
              </Button>
              <Button
                onClick={handleAddField}
                variant='contained'
                disabled={
                  !newField.label.trim() ||
                  (newField.type === DataTypeEnum.Dropdown &&
                    (!newField.dropdownOptions || newField.dropdownOptions.filter(opt => !opt.isDeleted).length === 0))
                }
                sx={{
                  backgroundColor: 'grey.300',
                  color: 'grey.600',
                  '&:not(:disabled)': {
                    backgroundColor: 'primary.main',
                    color: 'white',
                  },
                }}
              >
                Add Field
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

      {/* New field dropdown options menu */}
      <Menu
        anchorEl={newDropdownOptionMenuAnchor}
        open={Boolean(newDropdownOptionMenuAnchor)}
        onClose={handleNewDropdownOptionMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <MenuItem onClick={handleEditNewDropdownOption}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Option
        </MenuItem>
        <MenuItem onClick={handleDeleteNewDropdownOption} sx={{ color: 'error.main' }}>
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
        {!selectedField?.isSystemField &&
          !selectedField?.isSummaryField &&
          !selectedField?.isCore && [
            <MenuItem key='clone' onClick={handleCloneFieldFromMenu}>
              <FontAwesomeIcon icon={faClone} style={{ marginRight: '8px' }} />
              Clone Field
            </MenuItem>,
            <MenuItem key='delete' onClick={handleDeleteFieldFromMenu} sx={{ color: 'error.main' }}>
              <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
              Delete Field
            </MenuItem>,
          ]}
      </Menu>

      {/* Preview Field menu */}
      <Menu
        anchorEl={previewFieldMenuAnchor}
        open={Boolean(previewFieldMenuAnchor)}
        onClose={handlePreviewFieldMenuClose}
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
        {/* <MenuItem onClick={handleToggleShowInSummary}>
          <FontAwesomeIcon
            icon={faSquareList}
            style={{ marginRight: '8px' }}
          />
          {(() => {
            const field = fields.find((f) => f.label === selectedPreviewField);
            return field?.showInSummary ? 'Hide from Summary' : 'Show in Summary';
          })()}
        </MenuItem> */}
        <MenuItem onClick={handleDeletePreviewField} sx={{ color: 'error.main' }}>
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
          Remove Field
        </MenuItem>
      </Menu>

      {/* Section menu */}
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
        {selectedSectionForMenu && sections.find(s => s.id === selectedSectionForMenu)?.id !== 1 && (
          <MenuItem onClick={handleSectionMenuClone}>
            <FontAwesomeIcon icon={faClone} style={{ marginRight: '8px' }} />
            Clone Section
          </MenuItem>
        )}
        {selectedSectionForMenu && sections.find(s => s.id === selectedSectionForMenu)?.id !== 1 && (
          <MenuItem onClick={handleSectionMenuDelete} sx={{ color: 'error.main' }}>
            <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
            Delete Section
          </MenuItem>
        )}
      </Menu>
    </>
  );
};
