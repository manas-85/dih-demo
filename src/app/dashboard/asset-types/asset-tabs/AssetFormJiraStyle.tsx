import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { paths } from 'src/paths';
import { useRouter } from 'next/navigation';
import {
  Checkbox,
  FormControlLabel,
  Switch,
  CardContent,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  FormControl,
  InputLabel,
  Select,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import { useState, useEffect, useRef } from 'react';
import {
  faEdit,
  faCheck,
  faTimes,
  faChevronDown,
  faChevronRight,
  faChevronLeft,
  faList,
  faCalendar,
  faClock,
  faImage,
  faUser,
  faMapMarkerAlt,
  faInputNumeric,
  faEnvelope,
  faMobileScreen,
} from '@fortawesome/pro-light-svg-icons';

import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
import {
  faGripDotsVertical,
  faEllipsisVertical,
  faClone,
  faTrash,
  faSquareList,
} from '@fortawesome/pro-regular-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { useUI } from 'src/lib/hooks/use-ui';
import { assetTypeConfigurationApi } from '@/app/api/assets/asset-types/forms';
import {
  AssetTypeConfigurationResponse,
  AssetTypeConfigurationSection,
  AssetTypeConfigurationField,
  UpdateAssetTypeConfigurationRequest,
} from '@/types/asset-type-configuration';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { uuidv7 } from 'uuidv7';

const fieldTypes = [
  { value: 'alphanumeric', label: 'Text', icon: faEdit },
  { value: 'number', label: 'Whole Number', icon: faInputNumeric },
  { value: 'dropdown', label: 'Dropdown', icon: faList },
  { value: 'date', label: 'Date', icon: faCalendar },
  { value: 'time', label: 'Date-Time', icon: faClock },
  { value: 'document', label: 'Document', icon: faImage },
  { value: 'media', label: 'Media', icon: faImage },
  { value: 'notes', label: 'Notes', icon:  faEdit}
];

interface FormJiraStyleProps {
  assetTypeId: string;
}

export const FormJiraStyle = ({ assetTypeId }: FormJiraStyleProps) => {
  const [fields, setFields] = useState<AssetTypeConfigurationField[]>([]);
  const [sections, setSections] = useState<AssetTypeConfigurationSection[]>([]);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [showAddSectionForm, setShowAddSectionForm] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [newSectionRepeatable, setNewSectionRepeatable] = useState(false);
  const [newSectionShowInSummary, setNewSectionShowInSummary] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editSectionName, setEditSectionName] = useState('');
  const [editSectionRepeatable, setEditSectionRepeatable] = useState(false);
  const [editSectionShowInSummary, setEditSectionShowInSummary] = useState(false);
  const [sectionMenuAnchor, setSectionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedSectionForMenu, setSelectedSectionForMenu] = useState<string | null>(null);
  const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null);
  const [dragOverSectionId, setDragOverSectionId] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState<string>('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const { showSnackbar } = useUI();
  const router = useRouter();
  
  // Validation error states
  const [sectionNameError, setSectionNameError] = useState<string>('');
  const [editSectionNameError, setEditSectionNameError] = useState<string>('');
  const [fieldNameError, setFieldNameError] = useState<string>('');
  const [editFieldNameError, setEditFieldNameError] = useState<string>('');

  // Store initial state for change detection
  const initialSectionsRef = useRef<AssetTypeConfigurationSection[]>([]);
  const initialFieldsRef = useRef<AssetTypeConfigurationField[]>([]);

  // Helper function to get field type name from DataTypeEnum
  const getFieldTypeName = (dataTypeId: number): string => {
    switch (dataTypeId) {
      case DataTypeEnum.Text:
        return 'Text';
      case DataTypeEnum.Date:
        return 'Date';
      case DataTypeEnum.DateTime:
        return 'DateTime';
      case DataTypeEnum.Dropdown:
        return 'Dropdown';
      case DataTypeEnum.Image:
        return 'Image';
      case DataTypeEnum.Document:
        return 'Document';
      case DataTypeEnum.Decimal:
        return 'Decimal';
      case DataTypeEnum.PhoneNumber:
        return 'PhoneNumber';
      case DataTypeEnum.WholeNumber:
        return 'WholeNumber';
      case DataTypeEnum.Media:
        return 'Media';
      case DataTypeEnum.Notes:
        return 'Notes';
      default:
        return 'Text';
    }
  };

  // Helper function to get DataTypeEnum from field type name
  const getDataTypeId = (typeName: string): number => {
    switch (typeName.toLowerCase()) {
      case 'text':
      case 'alphanumeric':
        return DataTypeEnum.Text;
      case 'date':
        return DataTypeEnum.Date;
      case 'datetime':
      case 'time':
        return DataTypeEnum.DateTime;
      case 'dropdown':
        return DataTypeEnum.Dropdown;
      case 'image':
        return DataTypeEnum.Image;
      case 'document':
        return DataTypeEnum.Document;
      case 'decimal':
      case 'number':
        return DataTypeEnum.Decimal;
      case 'phonenumber':
      case 'phone':
        return DataTypeEnum.PhoneNumber;
      case 'wholenumber':
        return DataTypeEnum.WholeNumber;
      case 'media':
        return DataTypeEnum.Media;
      case 'notes':
        return DataTypeEnum.Notes;
      default:
        return DataTypeEnum.Text;
    }
  };

  // Get core fields from fields array (with null check)
  const coreFields = (fields || []).filter((field) => field.isCore);

  // Helper function to normalize state for comparison (removes temp IDs, normalizes structure)
  const normalizeForComparison = (
    sections: AssetTypeConfigurationSection[],
    fields: AssetTypeConfigurationField[]
  ) => {
    // Normalize sections: filter out deleted sections, sort by sortOrder
    const normalizedSections = sections
      .filter((section) => !section.isDeleted) // Filter out deleted sections
      .map((section) => ({
        ...section,
        id: section.id, // Keep UUID as-is
        fields: [] as any[], // Remove fields array for section comparison
      }))
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    // Normalize fields: filter out deleted fields, normalize sectionId
    const normalizedFields = fields
      .filter((field) => !field.isDeleted) // Filter out deleted fields
      .map((field) => ({
        ...field,
        id: field.id, // Keep UUID as-is
        sectionId: field.sectionId || null,
        // Normalize dropdown values
        dropdownGroup: field.dropdownGroup
          ? {
              ...field.dropdownGroup,
              id: field.dropdownGroup.id || null,
              values: (field.dropdownGroup.values || [])
                .filter((val) => !val.isDeleted) // Filter out deleted dropdown values
                .map((val) => ({
                  ...val,
                  id: val.id || null,
                }))
                .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
            }
          : null,
      }))
      .sort((a, b) => {
        // Sort by sectionId first, then sortOrder
        const sectionCompare = (a.sectionId || '').localeCompare(b.sectionId || '');
        if (sectionCompare !== 0) return sectionCompare;
        return (a.sortOrder || 0) - (b.sortOrder || 0);
      });

    return { sections: normalizedSections, fields: normalizedFields };
  };

  // Handle cancel - revert to last saved state
  const handleCancel = () => {
    if (initialSectionsRef.current.length === 0) {
      // If no initial state, just navigate away
      router.push(paths.dashboard.templates.location.index);
      return;
    }

    // Revert sections and fields to initial state
    setSections(JSON.parse(JSON.stringify(initialSectionsRef.current)));
    setFields(JSON.parse(JSON.stringify(initialFieldsRef.current)));

    // Reset expanded sections to default
    const defaultSection = initialSectionsRef.current.find((s) => s.isDefault);
    if (defaultSection) {
      setExpandedSections(new Set([defaultSection.id]));
      setSelectedSection(defaultSection.id);
    } else if (initialSectionsRef.current.length > 0) {
      setExpandedSections(new Set([initialSectionsRef.current[0].id]));
      setSelectedSection(initialSectionsRef.current[0].id);
    }

    // Close any open forms/modals
    setShowAddSectionForm(false);
    setNewSectionName('');
    setEditingSectionId(null);
    setOpenEditField(false);
    setOpenAddField(false);
  };

  // Check if there are changes compared to initial state
  const hasChanges = () => {
    if (isLoading || initialSectionsRef.current.length === 0) return false;

    const currentNormalized = normalizeForComparison(sections, fields);
    const initialNormalized = normalizeForComparison(initialSectionsRef.current, initialFieldsRef.current);

    // Compare sections
    if (currentNormalized.sections.length !== initialNormalized.sections.length) return true;

    for (let i = 0; i < currentNormalized.sections.length; i++) {
      const current = currentNormalized.sections[i];
      const initial = initialNormalized.sections[i];
      
      if (
        current.sectionName !== initial.sectionName ||
        current.description !== initial.description ||
        current.sortOrder !== initial.sortOrder ||
        current.isActive !== initial.isActive ||
        current.isDefault !== initial.isDefault
      ) {
        return true;
      }
    }

    // Compare fields - match by ID when possible
    if (currentNormalized.fields.length !== initialNormalized.fields.length) return true;

    // Create maps for easier lookup
    const initialFieldsMap = new Map();
    initialNormalized.fields.forEach((field) => {
      if (field.id) {
        initialFieldsMap.set(field.id, field);
      }
    });

    const currentFieldsMap = new Map();
    currentNormalized.fields.forEach((field) => {
      if (field.id) {
        currentFieldsMap.set(field.id, field);
      }
    });

    // Check for new fields (fields with UUIDs that don't exist in initial state)
    // All fields now have UUIDs, so we check if a UUID exists in initial state
    const currentNewFields = currentNormalized.fields.filter((f) => f.id && !initialFieldsMap.has(f.id));
    const initialNewFields = initialNormalized.fields.filter((f) => f.id && !currentFieldsMap.has(f.id));
    if (currentNewFields.length !== initialNewFields.length) return true;

    // Compare existing fields by ID
    for (const [id, current] of currentFieldsMap.entries()) {
      const initial = initialFieldsMap.get(id);
      if (!initial) {
        // Field is new (UUID doesn't exist in initial state)
        return true;
      }

      // Compare properties
      if (
        current.fieldName !== initial.fieldName ||
        current.displayName !== initial.displayName ||
        current.fieldAlias !== initial.fieldAlias ||
        current.dataTypeId !== initial.dataTypeId ||
        current.isRequired !== initial.isRequired ||
        current.isActive !== initial.isActive ||
        current.showInSummary !== initial.showInSummary ||
        current.sectionId !== initial.sectionId ||
        current.sortOrder !== initial.sortOrder
      ) {
        return true;
      }

      // Compare dropdown groups
      if (current.dropdownGroup || initial.dropdownGroup) {
        if (!current.dropdownGroup || !initial.dropdownGroup) return true;
        if (current.dropdownGroup.groupName !== initial.dropdownGroup.groupName) return true;
        if (current.dropdownGroup.allowMultiSelect !== initial.dropdownGroup.allowMultiSelect) return true;
        
        const currentValues = current.dropdownGroup.values || [];
        const initialValues = initial.dropdownGroup.values || [];
        if (currentValues.length !== initialValues.length) return true;
        
        for (let j = 0; j < currentValues.length; j++) {
          const cv = currentValues[j];
          const iv = initialValues[j];
          if (cv.value !== iv.value || cv.displayText !== iv.displayText) return true;
        }
      }
    }

    // Check if any initial fields were deleted
    for (const [id] of initialFieldsMap.entries()) {
      if (!currentFieldsMap.has(id)) {
        return true;
      }
    }

    // Compare new fields (those with UUIDs not in initial state) by properties
    // Since UUIDs are unique, if counts differ, there's a change
    if (currentNewFields.length !== initialNewFields.length) {
      return true;
    }

    return false;
  };

  // Helper function to fetch and process configuration
  const fetchConfiguration = async (showLoading: boolean = true) => {
    if (!assetTypeId) return;

    try {
      if (showLoading) {
        setIsLoading(true);
      }
      const response = await assetTypeConfigurationApi.getAssetTypeConfiguration(assetTypeId);
      
      // Extract sections
      const sectionsArray = response?.sections || [];
      setSections(sectionsArray);
      
      // Extract all fields from sections and combine with unassigned fields
      const allFields: AssetTypeConfigurationField[] = [];
      
      // Get fields from each section
      sectionsArray.forEach((section) => {
        if (section.fields && Array.isArray(section.fields)) {
          section.fields.forEach((field) => {
            // Ensure sectionId is set correctly
            allFields.push({
              ...field,
              sectionId: field.sectionId || section.id,
            });
          });
        }
      });
      
      // Add unassigned custom fields (handle both camelCase and PascalCase)
      // TypeScript type uses UnassignedCustomFields, but API may return unassignedCustomFields
      const unassignedFields = (response as any)?.UnassignedCustomFields || (response as any)?.unassignedCustomFields || [];
      unassignedFields.forEach((field: any) => {
        // Unassigned fields should have empty sectionId
        allFields.push({
          ...field,
          sectionId: field.sectionId || '',
        });
      });
      
      setFields(allFields);
      
      // Store initial state for change detection
      initialSectionsRef.current = JSON.parse(JSON.stringify(sectionsArray));
      initialFieldsRef.current = JSON.parse(JSON.stringify(allFields));
      
      // Set expanded sections (default section expanded by default)
      const defaultSection = sectionsArray.find((s) => s.isDefault);
      if (defaultSection) {
        setExpandedSections(new Set([defaultSection.id]));
        setSelectedSection(defaultSection.id);
      }
    } catch (error) {
      console.error('Error fetching asset type configuration:', error);
      showSnackbar('error', 'Failed to load asset type configuration');
      // Set empty arrays on error to prevent filter errors
      setFields([]);
      setSections([]);
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
    }
  };

  // Fetch configuration on mount
  useEffect(() => {
    fetchConfiguration();
  }, [assetTypeId, showSnackbar]);

  // Handle save
  const handleSave = async () => {
    if (!assetTypeId) return;

    try {
      setIsSaving(true);
      
      // Ensure sections and fields are arrays
      const safeSections = Array.isArray(sections) ? sections : [];
      const safeFields = Array.isArray(fields) ? fields : [];
      
      // Build request directly from state
      const apiSections = safeSections.map((section, index) => {
        // Get all fields assigned to this section, sorted by sortOrder
        const sectionFields = safeFields
          .filter((field) => field.sectionId === section.id)
          .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

        // Normalize sortOrder to whole numbers (0, 1, 2, 3, ...)
        const apiFields = sectionFields.map((field, fieldIndex) => ({
          // Set id to null if field is new (isNew: true), otherwise send UUID as-is
          id: (field as any).isNew ? null : field.id,
          defaultFieldId: field.defaultFieldId || null,
          fieldName: field.fieldName,
          displayName: field.displayName,
          fieldAlias: field.fieldAlias || null,
          dataTypeId: field.dataTypeId,
          dropdownGroupId: field.dropdownGroup?.id || null,
          dropdownGroup: field.dropdownGroup
            ? {
                ...field.dropdownGroup,
                // Preserve IDs for dropdown values - if ID exists in original, keep it, otherwise null
                values: field.dropdownGroup.values?.map((val) => ({
                  id: val.id || null, // Preserve existing ID or null for new values
                  value: val.value,
                  displayText: val.displayText,
                  sortOrder: val.sortOrder,
                })) || [],
              }
            : null,
          maxDropdownSelections: field.maxDropdownSelections || null,
          isRequired: field.isRequired,
          isActive: field.isActive,
          showInSummary: field.showInSummary,
          sortOrder: fieldIndex, // Normalize to sequential whole numbers
          isDeleted: field.isDeleted || false,
        }));

        return {
          // Set id to null if section is new (isNew: true), otherwise send UUID as-is
          id: (section as any).isNew ? null : section.id,
          isDefault: section.isDefault || false,
          sectionName: section.sectionName,
          description: section.description || null,
          sortOrder: section.sortOrder !== undefined ? section.sortOrder : index,
          isActive: section.isActive,
          isDeleted: section.isDeleted || false,
          fields: apiFields,
        };
      });

      // Separate unassigned fields (these will be sent as UnassignedCustomFields)
      // Unassigned fields are those that have sectionId as null or empty string
      const unassignedFields = safeFields.filter(
        (field) => !field.sectionId || field.sectionId === null || field.sectionId === ''
      );

      // Format unassigned fields for the API request
      // Note: UnassignedCustomFields expects AssetTypeConfigurationField[] format
      // which includes all field properties
      const formattedUnassignedFields = unassignedFields.map((field, index) => ({
        // Set id to null if field is new (isNew: true), otherwise send UUID as-is
        id: (field as any).isNew ? null : field.id,
        fieldName: field.fieldName,
        displayName: field.displayName,
        fieldAlias: field.fieldAlias || null,
        dataTypeId: field.dataTypeId,
        dropdownGroup: field.dropdownGroup
          ? {
              ...field.dropdownGroup,
              // Preserve IDs for dropdown values - if ID exists in original, keep it, otherwise null
              values: field.dropdownGroup.values?.map((val) => ({
                id: val.id || null, // Preserve existing ID or null for new values
                value: val.value,
                displayText: val.displayText,
                sortOrder: val.sortOrder, 
                isDeleted: val.isDeleted || false,
                })) || [],
              isDeleted: field.dropdownGroup?.isDeleted || false,
            }
          : null,
        isRequired: field.isRequired,
        isActive: field.isActive,
        isCore: field.isCore,
        isSystemDefined: field.isSystemDefined,
        sortOrder: field.sortOrder !== undefined ? field.sortOrder : index,
        showInSummary: field.showInSummary,
        maxDropdownSelections: field.maxDropdownSelections || null,
        defaultFieldId: field.defaultFieldId || null,
        sectionId: null as any, // Unassigned fields should have null sectionId
        isDeleted: field.isDeleted || false,
      }));

      const request: UpdateAssetTypeConfigurationRequest = {
        sections: apiSections,
        UnassignedCustomFields: formattedUnassignedFields,
      };

      await assetTypeConfigurationApi.updateAssetTypeConfiguration(assetTypeId, request);

      // Re-fetch configuration after successful save
      // This will also update the initial state refs inside fetchConfiguration
      await fetchConfiguration(false); // Don't show loading spinner on refetch
      showSnackbar('success', 'Configuration saved successfully.');
    } catch (error: any) {
      console.error('Error saving asset type configuration:', error);

      // Check if it's a 409 conflict error and display the backend message
      if (error?.status === 409) {
        // Extract error message from nested error object or use fallback
        const errorMessage = error?.error?.error || error?.error || error?.message || 'Configuration conflict occurred';
        showSnackbar('error', errorMessage);
      } else {
        showSnackbar('error', 'Failed to save configuration');
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Edit custom field drawer state (copied from customFields.tsx)
  const [openEditField, setOpenEditField] = useState(false);
  const [editCustomField, setEditCustomField] = useState({
    label: '',
    alias: '',
    type: 'alphanumeric',
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
  });

  // Add field modal state
  const [openAddField, setOpenAddField] = useState(false);
  const [newField, setNewField] = useState({
    label: '',
    type: 'alphanumeric',
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
  });
  const [newDropdownOption, setNewDropdownOption] = useState('');
  const [editDropdownOption, setEditDropdownOption] = useState('');
  const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(
    null
  );
  const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);

  // Drag and drop state for new field dropdown options
  const [draggedNewDropdownOptionIndex, setDraggedNewDropdownOptionIndex] = useState<number | null>(
    null
  );
  const [dragOverNewDropdownOptionIndex, setDragOverNewDropdownOptionIndex] = useState<
    number | null
  >(null);
  const [editingNewDropdownOptionIndex, setEditingNewDropdownOptionIndex] = useState<number | null>(
    null
  );
  const [editingNewDropdownOptionValue, setEditingNewDropdownOptionValue] = useState('');
  const [newDropdownOptionMenuAnchor, setNewDropdownOptionMenuAnchor] =
    useState<null | HTMLElement>(null);
  const [selectedNewDropdownOptionForMenu, setSelectedNewDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);
  const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
  const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
  const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(
    null
  );

  // Drag and drop state for core fields
  const [draggedCoreFieldId, setDraggedCoreFieldId] = useState<string | null>(null);
  const [dragOverCoreFieldId, setDragOverCoreFieldId] = useState<string | null>(null);
  const [dragOverCoreField, setDragOverCoreField] = useState<AssetTypeConfigurationField | null>(null);

  // Cross-type drag and drop state
  const [draggedItem, setDraggedItem] = useState<{
    type: 'section' | 'coreField' | 'field';
    id: string;
  } | null>(null);
  const [dragOverItem, setDragOverItem] = useState<{
    type: 'section' | 'coreField' | 'field';
    id: string;
  } | null>(null);

  // Create a unified order array that tracks the position of all items
  const [itemOrder, setItemOrder] = useState<Array<{ type: 'coreField' | 'section'; id: string }>>(
    () => {
      const coreFieldOrder = (coreFields || []).map((f) => ({ type: 'coreField' as const, id: f.id }));
      const sectionOrder = (sections || []).map((s) => ({ type: 'section' as const, id: s.id }));
      return [...coreFieldOrder, ...sectionOrder];
    }
  );

  // Use ref to track previous order to prevent infinite loops
  const prevOrderRef = useRef<string>('');

  // Initialize itemOrder when fields or sections change
  useEffect(() => {
    // Compute coreFields inside useEffect to avoid dependency issues
    const currentCoreFields = (fields || []).filter((field) => field.isCore);
    const coreFieldOrder = currentCoreFields.map((f) => ({ type: 'coreField' as const, id: f.id }));
    const sectionOrder = (sections || []).map((s) => ({ type: 'section' as const, id: s.id }));
    const newOrder = [...coreFieldOrder, ...sectionOrder];
    
    // Only update if the order actually changed (prevent infinite loops)
    const newOrderString = JSON.stringify(newOrder);
    
    if (prevOrderRef.current !== newOrderString) {
      prevOrderRef.current = newOrderString;
      setItemOrder(newOrder);
    }
  }, [fields, sections]); // Only depend on fields and sections, not coreFields

  // Field menu state
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedField, setSelectedField] = useState<AssetTypeConfigurationField | null>(null);
  // Track which field is being edited in the drawer
  const [editingFieldIdForDrawer, setEditingFieldIdForDrawer] = useState<string | null>(null);
  // Track if edit field is opened from preview fields (true) or fields panel (false)
  const [isEditFromPreviewFields, setIsEditFromPreviewFields] = useState<boolean>(false);

  // Preview field menu state
  const [previewFieldMenuAnchor, setPreviewFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedPreviewField, setSelectedPreviewField] = useState<string | null>(null);

  // Drag and drop state for preview fields
  const [draggedField, setDraggedField] = useState<AssetTypeConfigurationField | null>(null);
  const [dragOverField, setDragOverField] = useState<AssetTypeConfigurationField | null>(null);
  const [dragOverSection, setDragOverSection] = useState<AssetTypeConfigurationSection | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingRightField, setIsDraggingRightField] = useState(false);
  const [dragStartTime, setDragStartTime] = useState<number | null>(null);

  const handleAddDropdownOption = (isEdit: boolean = false) => {
    if (!isEdit) return;
    const option = editDropdownOption;
    if (option.trim()) {
      setEditCustomField({
        ...editCustomField,
        dropdownOptions: [...editCustomField.dropdownOptions, option.trim()],
      });
      setEditDropdownOption('');
    }
  };

  // Add field handlers
  const handleAddNewDropdownOption = () => {
    const option = newDropdownOption;
    if (option.trim()) {
      setNewField({
        ...newField,
        dropdownOptions: [...newField.dropdownOptions, option.trim()],
      });
      setNewDropdownOption('');
    }
  };

  const handleRemoveNewDropdownOption = (index: number) => {
    setNewField({
      ...newField,
      dropdownOptions: newField.dropdownOptions.filter((_, i) => i !== index),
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
  const handleNewDropdownOptionMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    index: number,
    isEdit: boolean
  ) => {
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
      setEditingNewDropdownOptionValue(newField.dropdownOptions[index]);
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
    if (index !== null && editingNewDropdownOptionValue.trim()) {
      const updatedOptions = [...newField.dropdownOptions];
      updatedOptions[index] = editingNewDropdownOptionValue.trim();
      setNewField({ ...newField, dropdownOptions: updatedOptions });
      setEditingNewDropdownOptionIndex(null);
      setEditingNewDropdownOptionValue('');
    }
  };

  const handleCancelEditNewDropdownOption = () => {
    setEditingNewDropdownOptionIndex(null);
    setEditingNewDropdownOptionValue('');
  };

  const handleAddField = () => {
    if (!newField.label.trim()) {
      return;
    }
    
    // Note: New fields are unassigned (sectionId: null) initially, so no validation needed
    // Validation will happen when field is assigned to a section
    const dataTypeId = getDataTypeId(newField.type);
    const maxSortOrder = fields.length > 0 
      ? Math.max(...fields.map((f) => f.sortOrder || 0))
      : -1;

    const newFieldData: AssetTypeConfigurationField & { isNew?: boolean } = {
      id: uuidv7(), // Generate UUIDv7 for new field
      fieldName: newField.label,
      displayName: newField.label,
      fieldAlias: newField.label,
      dataTypeId: dataTypeId,
      isDeleted: false,
      dropdownGroup: newField.type === 'dropdown' && newField.dropdownOptions.length > 0
        ? {
            id: null,
            groupName: `${newField.label} Options`,
            allowMultiSelect: false,
            values: newField.dropdownOptions.map((opt, idx) => ({
              id: null as any,
              value: opt,
              displayText: opt,
              sortOrder: idx,
              isDeleted: false,
            })),
            isDeleted: false,
          }
        : null,
      isRequired: newField.required,
      isActive: true,
      isCore: false,
      isSystemDefined: false,
      sortOrder: maxSortOrder + 1,
      showInSummary: newField.showInSummary,
      maxDropdownSelections: null,
      defaultFieldId: null,
      sectionId: null, // New fields should be unassigned initially
      isNew: true, // Mark as new
    };

    setFields([...fields, newFieldData]);
    setNewField({
      label: '',
      type: 'alphanumeric',
      required: false,
      showInSummary: false,
      dropdownOptions: [],
    });
    setNewDropdownOption('');
    setFieldNameError('');
    setOpenAddField(false);
  };

  const handleCancelAddField = () => {
    setNewField({
      label: '',
      type: 'alphanumeric',
      required: false,
      showInSummary: false,
      dropdownOptions: [],
    });
    setNewDropdownOption('');
    setFieldNameError('');
    setOpenAddField(false);
  };

  const handleRemoveDropdownOption = (index: number) => {
    setEditCustomField({
      ...editCustomField,
      dropdownOptions: editCustomField.dropdownOptions.filter((_, i) => i !== index),
    });
  };

  const handleDropdownOptionMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    index: number,
    isEdit: boolean
  ) => {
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

  // Drag and drop handlers for core fields

  const handleCoreFieldDragOver = (e: React.DragEvent, fieldId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCoreFieldId(fieldId);

    // Also set the field object for cross-section drops
    const field = coreFields.find((f) => f.id === fieldId);
    if (field) {
      setDragOverCoreField(field);
    }
  };

  const handleCoreFieldDragLeave = () => {
    setDragOverCoreFieldId(null);
    setDragOverCoreField(null);
  };

  const handleCoreFieldDrop = (e: React.DragEvent, targetFieldId: string) => {
    e.preventDefault();

    // Check if it's a field drop (from right side or other section)
    try {
      // Read drag payload from multiple MIME types
      let data = e.dataTransfer.getData('application/json');
      if (!data) data = e.dataTransfer.getData('text/plain');
      const draggedFieldData = JSON.parse(data || '{}');

      if (draggedFieldData.id) {
        const draggedField = fields.find((f) => f.id === draggedFieldData.id);
        if (!draggedField) return;

        const generalSection = sections.find((s) => s.isDefault);
        if (generalSection) {
          // Validate field name before moving to General section or assigning unassigned field
          // Only validate if field is not already in General section
          if (draggedField.sectionId !== generalSection.id) {
            const error = validateFieldNameInSection(draggedField.displayName, generalSection.id, draggedField.id);
            if (error) {
              showSnackbar('error', error);
              setDragOverCoreFieldId(null);
              setDragOverCoreField(null);
              return;
            }
          }

          // Determine a reasonable insertion order inside General.
          // We don't have a matching entry in `fields` for core fields, so we
          // append after the last existing General field while keeping order stable.
          const generalSectionFields = fields
            .filter((f) => f.sectionId === generalSection.id)
            .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
          const lastOrder = generalSectionFields.length
            ? generalSectionFields[generalSectionFields.length - 1].sortOrder || 0
            : -1;
          const newOrder = lastOrder + 1;

          const updatedFields = fields.map((field) => {
            if (field.id === draggedFieldData.id) {
              return {
                ...field,
                sectionId: generalSection.id,
                sortOrder: newOrder,
              };
            }
            return field;
          });

          setFields(updatedFields);
        }

        setDragOverCoreFieldId(null);
        setDragOverCoreField(null);
        return;
      }
    } catch (error) {
      // Not a field drop, continue with core field reordering
    }

    // Handle core field reordering within General section
    const draggedId = draggedCoreFieldId;
    if (draggedId && draggedId !== targetFieldId) {
      const draggedIndex = coreFields.findIndex((f) => f.id === draggedId);
      const targetIndex = coreFields.findIndex((f) => f.id === targetFieldId);
      if (draggedIndex !== -1 && targetIndex !== -1) {
        // Reorder fields by updating their sortOrder
        const reorderedFields = [...fields];
        const draggedField = reorderedFields.find((f) => f.id === draggedId && f.isCore);
        const targetField = reorderedFields.find((f) => f.id === targetFieldId && f.isCore);
        if (draggedField && targetField) {
          const tempOrder = draggedField.sortOrder;
          draggedField.sortOrder = targetField.sortOrder;
          targetField.sortOrder = tempOrder;
          setFields(reorderedFields);
        }
      }
    }
    setDraggedCoreFieldId(null);
    setDragOverCoreFieldId(null);
    setDragOverCoreField(null);
  };


  // Cross-type drag and drop handlers
  const handleCrossDragStart = (
    e: React.DragEvent,
    type: 'section' | 'coreField' | 'field',
    id: string
  ) => {
    console.log('Drag start:', { type, id });
    setDraggedItem({ type, id });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${type}-${id}`);
  };

  const handleCrossDragOver = (
    e: React.DragEvent,
    type: 'section' | 'coreField' | 'field',
    id: string
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    console.log('Drag over:', { type, id, draggedItem });
    setDragOverItem({ type, id });
  };

  const handleCrossDragLeave = () => {
    setDragOverItem(null);
  };

  const handleCrossDrop = (
    e: React.DragEvent,
    targetType: 'section' | 'coreField' | 'field',
    targetId: string
  ) => {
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
    const draggedIndex = itemOrder.findIndex(
      (item) => item.type === dragged.type && item.id === dragged.id
    );
    const targetIndex = itemOrder.findIndex(
      (item) => item.type === targetType && item.id === targetId
    );

    console.log('Positions:', { draggedIndex, targetIndex, itemOrder });

    if (draggedIndex !== -1 && targetIndex !== -1) {
      // Create new order by moving the dragged item to the target position
      const newOrder = [...itemOrder];
      const [movedItem] = newOrder.splice(draggedIndex, 1);
      newOrder.splice(targetIndex, 0, movedItem);

      console.log('New order:', newOrder);

      // Update the actual arrays based on the new order
      // For core fields, update their sortOrder in the fields array
      const coreFieldItems = newOrder.filter((item) => item.type === 'coreField');
      const updatedFields = [...fields];
      coreFieldItems.forEach((item, index) => {
        const field = updatedFields.find((f) => f.id === item.id && f.isCore);
        if (field) {
          field.sortOrder = index;
        }
      });
      setFields(updatedFields);

      // For sections, reorder them
      const newSections = newOrder
        .filter((item) => item.type === 'section')
        .map((item) => sections.find((s) => s.id === item.id))
        .filter((item): item is NonNullable<typeof item> => item !== undefined);

      const sectionsChanged = JSON.stringify(newSections) !== JSON.stringify(sections);

      console.log('Updated arrays:', { newSections });

      // Only update if there are actual changes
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

  // Validation helper functions
  const validateSectionName = (sectionName: string, excludeSectionId?: string | null): string => {
    if (!sectionName.trim()) {
      return '';
    }
    const normalizedInput = sectionName.trim().toLowerCase();
    const duplicate = sections.find((s) => {
      if (s.isDeleted) return false;
      if (excludeSectionId && s.id === excludeSectionId) return false;
      return s.sectionName.trim().toLowerCase() === normalizedInput;
    });
    return duplicate ? 'Section name already exists' : '';
  };

  const validateFieldNameInSection = (fieldName: string, sectionId: string | null, excludeFieldId?: string | null): string => {
    if (!fieldName.trim()) {
      return '';
    }
    if (!sectionId) {
      return ''; // No validation for unassigned fields
    }
    const normalizedInput = fieldName.trim().toLowerCase();
    const duplicate = fields.find((f) => {
      if (f.isDeleted) return false;
      if (f.sectionId !== sectionId) return false;
      if (excludeFieldId && f.id === excludeFieldId) return false;
      return f.displayName.trim().toLowerCase() === normalizedInput;
    });
    return duplicate ? 'Duplicate field detected. Remove or rename it.' : '';
  };

  // Section handlers
  const handleAddSection = () => {
    const error = validateSectionName(newSectionName);
    if (error) {
      setSectionNameError(error);
      return;
    }
    
    if (newSectionName.trim()) {
      const maxSortOrder = sections.length > 0
        ? Math.max(...sections.map((s) => s.sortOrder || 0))
        : -1;

      // Generate UUIDv7 for the new section
      const newSectionId = uuidv7();

      const newSection: AssetTypeConfigurationSection & { isNew?: boolean } = {
        id: newSectionId,
        sectionName: newSectionName,
        description: null,
        sortOrder: maxSortOrder + 1,
        isActive: true,
        isDefault: false,
        isSystemDefined: false,
        fields: [],
        isDeleted: false,
        isNew: true, // Mark as new
      };

      setSections([...sections, newSection]);
      setSelectedSection(null);

      // Add new section to expanded sections using the UUID
      setExpandedSections((prev) => new Set([...prev, newSectionId]));

      setNewSectionName('');
      setSectionNameError('');
      setNewSectionRepeatable(false);
      setNewSectionShowInSummary(false);
      setShowAddSectionForm(false);
    }
  };

  const handleSelectSection = (sectionId: string) => {
    setSelectedSection(sectionId);
  };

  const handleEditSection = (sectionId: string) => {
    const section = sections.find((s) => s.id === sectionId);
    if (section) {
      setEditSectionName(section.sectionName);
      setEditSectionRepeatable(false); // Not in API type
      setEditSectionShowInSummary(false); // Not in API type
      setEditingSectionId(sectionId);
    }
  };

  const handleUpdateSection = () => {
    if (!editSectionName.trim() || !editingSectionId) {
      return;
    }
    
    const error = validateSectionName(editSectionName, editingSectionId);
    if (error) {
      setEditSectionNameError(error);
      return;
    }
    
    const updatedSections = sections.map((section) =>
      section.id === editingSectionId
        ? {
            ...section,
            sectionName: editSectionName,
          }
        : section
    );
    setSections(updatedSections);
    setEditingSectionId(null);
    setEditSectionName('');
    setEditSectionNameError('');
    setEditSectionRepeatable(false);
    setEditSectionShowInSummary(false);
  };

  const handleCancelEditSection = () => {
    setEditingSectionId(null);
    setEditSectionName('');
    setEditSectionNameError('');
    setEditSectionRepeatable(false);
    setEditSectionShowInSummary(false);
  };

  const handleDeleteSection = (sectionId: string) => {
    // Check if this is a new section (not yet saved to backend)
    const sectionToDelete = sections.find((s) => s.id === sectionId);
    const isNewSection = (sectionToDelete as any)?.isNew;

    if (isNewSection) {
      // If it's a new section (never saved), remove it completely
      setSections(sections.filter((s) => s.id !== sectionId));

      // Move all fields from the deleted section back to unassigned (null sectionId)
      setFields((prevFields) =>
        prevFields.map((field) => {
          if (field.sectionId === sectionId) {
            return {
              ...field,
              sectionId: null, // Unassign from section
            };
          }
          return field;
        })
      );

      // Update itemOrder to remove the deleted section
      setItemOrder((prevOrder) =>
        prevOrder.filter((item) => !(item.type === 'section' && item.id === sectionId))
      );
    } else {
      // If it's an existing section, mark it as deleted
      setSections((prevSections) =>
        prevSections.map((section) =>
          section.id === sectionId
            ? { ...section, isDeleted: true }
            : section
        )
      );

      // Mark all fields in this section as deleted too
      setFields((prevFields) =>
        prevFields.map((field) => {
          if (field.sectionId === sectionId) {
            return {
              ...field,
              isDeleted: true,
            };
          }
          return field;
        })
      );

      // Update itemOrder to remove the deleted section from UI
      setItemOrder((prevOrder) =>
        prevOrder.filter((item) => !(item.type === 'section' && item.id === sectionId))
      );
    }

    if (selectedSection === sectionId) {
      setSelectedSection(sections.length > 1 ? sections[0]?.id || null : null);
    }

    // Show success message
    // showSnackbar('success', 'Section deleted and fields moved back to available fields');
  };

  const handleCloneSection = (sectionId: string) => {
    const sectionToClone = sections.find((s) => s.id === sectionId);
    if (sectionToClone) {
      const maxSortOrder = sections.length > 0
        ? Math.max(...sections.map((s) => s.sortOrder || 0))
        : -1;

      const clonedSection: AssetTypeConfigurationSection & { isNew?: boolean } = {
        ...sectionToClone,
        id: uuidv7(), // Generate UUIDv7 for cloned section
        sectionName: `${sectionToClone.sectionName} (Copy)`,
        sortOrder: maxSortOrder + 1,
        isDefault: false,
        isNew: true, // Mark as new
      };

      // Clone fields that belong to this section
      const sectionFields = fields.filter((f) => f.sectionId === sectionId);
      const clonedFields = sectionFields.map((field) => ({
        ...field,
        id: uuidv7(), // Generate UUIDv7 for cloned field
        sectionId: clonedSection.id, // Assign to the cloned section
        isNew: true, // Mark as new
      }));

      setSections([...sections, clonedSection]);
      setFields([...fields, ...clonedFields]);
      setSelectedSection(null); // Will be set after backend assigns ID
    }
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
  const handleToggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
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

  const handleSectionDragOver = (e: React.DragEvent, sectionId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverSectionId(sectionId);

    // Also handle preview field drag over
    const section = sections.find((s) => s.id === sectionId);
    if (section) {
      setDragOverSection(section);
    }
  };

  const handleSectionDragLeave = () => {
    setDragOverSectionId(null);
    setDragOverSection(null);
  };

  const handleSectionDrop = (e: React.DragEvent, targetSectionId: string) => {
    e.preventDefault();
    const draggedId = draggedSectionId;

    // Check if it's a field being dropped (either from preview or right side)
    try {
      // Read drag payload from multiple possible MIME types
      let data = e.dataTransfer.getData('application/json');
      if (!data) data = e.dataTransfer.getData('text/plain');
      const draggedFieldData = JSON.parse(data || '{}');
      if (draggedFieldData.id) {
        const draggedField = fields.find((f) => f.id === draggedFieldData.id);
        if (draggedField) {
          // Check if field is already assigned to a section and just moving sections
          if (draggedField.sectionId && draggedField.sectionId !== targetSectionId) {
            // Validate field name before moving to new section
            const error = validateFieldNameInSection(draggedField.displayName, targetSectionId, draggedField.id);
            if (error) {
              showSnackbar('error', error);
              setDragOverSection(null);
              return;
            }
            
            // Move field to different section and normalize sortOrder
            const targetSectionFields = fields
              .filter((f) => f.sectionId === targetSectionId && f.id !== draggedField.id)
              .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

            // Add to end of target section with normalized sortOrder
            const newSortOrder = targetSectionFields.length;

            // Re-normalize all fields in target section
            const updatedFields = fields.map((field) => {
              if (field.id === draggedFieldData.id) {
                return {
                  ...field,
                  sectionId: targetSectionId,
                  sortOrder: newSortOrder,
                };
              }
              if (field.sectionId === targetSectionId) {
                // Keep existing normalized order for other fields
                const currentIndex = targetSectionFields.findIndex((tf) => tf.id === field.id);
                return { ...field, sortOrder: currentIndex >= 0 ? currentIndex : field.sortOrder || 0 };
              }
              return field;
            });

            setFields(updatedFields);
            // const targetSection = sections.find((s) => s.id === targetSectionId);
            // showSnackbar('success', `Field moved to ${targetSection?.sectionName || 'section'}`);
            setDragOverSection(null);
            return;
          } else if (!draggedField.sectionId || draggedField.sectionId === '' || draggedField.sectionId === null) {
            // Validate field name before assigning to section
            const error = validateFieldNameInSection(draggedField.displayName, targetSectionId, draggedField.id);
            if (error) {
              showSnackbar('error', error);
              setDragOverSection(null);
              return;
            }
            
            // Field is unassigned, add it to the target section and normalize sortOrder
            const targetSectionFields = fields
              .filter((f) => f.sectionId === targetSectionId)
              .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

            // Add to end of target section with normalized sortOrder
            const newSortOrder = targetSectionFields.length;

            const updatedFields = fields.map((field) => {
              if (field.id === draggedFieldData.id) {
                return {
                  ...field,
                  sectionId: targetSectionId,
                  sortOrder: newSortOrder,
                };
              }
              return field;
            });

            setFields(updatedFields);
            const targetSection = sections.find((s) => s.id === targetSectionId);
            // showSnackbar('success', `Field added to ${targetSection?.sectionName || 'section'}`);
            setDragOverSection(null);
            return;
          }
        }
      }
    } catch (error) {
      // Not a field drop, continue with section reordering
    }

    if (draggedId && draggedId !== targetSectionId) {
      const draggedIndex = sections.findIndex((s) => s.id === draggedId);
      const targetIndex = sections.findIndex((s) => s.id === targetSectionId);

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
  };

  const handleUpdateCustomField = () => {
    if (editingFieldIdForDrawer === null) {
      showSnackbar('error', 'No field selected for editing');
      return;
    }

    // Find the field to ensure it exists
    const fieldToUpdate = fields.find((f) => f.id === editingFieldIdForDrawer);
    if (!fieldToUpdate) {
      showSnackbar('error', 'Field not found');
      setOpenEditField(false);
      setEditingFieldIdForDrawer(null);
      return;
    }

    // Validate field name for duplicates in the same section
    const error = validateFieldNameInSection(editCustomField.label, fieldToUpdate.sectionId, editingFieldIdForDrawer);
    if (error) {
      setEditFieldNameError(error);
      return;
    }

    setFields((prevFields) =>
      prevFields.map((f) =>
        f.id === editingFieldIdForDrawer
          ? {
              ...f,
              fieldName: editCustomField.label,
              displayName: editCustomField.label,
              fieldAlias: editCustomField.label,
              isRequired: !!editCustomField.required, 
              isDeleted: false,
              showInSummary: !!editCustomField.showInSummary,
              dataTypeId: getDataTypeId(editCustomField.type),
              dropdownGroup: editCustomField.type === 'dropdown' && editCustomField.dropdownOptions.length > 0
                ? {
                    id: f.dropdownGroup?.id || null,
                    groupName: f.dropdownGroup?.groupName || `${editCustomField.label} Options`,
                    allowMultiSelect: f.dropdownGroup?.allowMultiSelect || false,
                    values: editCustomField.dropdownOptions.map((opt, idx) => {
                      // Try to find existing value by matching displayText or value
                      const existingValue = f.dropdownGroup?.values?.find(
                        (v) => v.displayText === opt || v.value === opt
                      );
                      // Preserve existing ID if found, otherwise null for new values
                      return {
                        id: existingValue?.id || null,
                        value: opt,
                        displayText: opt,
                        sortOrder: idx,
                        isDeleted: false,
                      };
                    }),
                    isDeleted: false,
                  }
                : f.dropdownGroup,
            }
          : f
      )
    );
    // showSnackbar('success', 'Field updated');
    setOpenEditField(false);
    setEditingFieldIdForDrawer(null);
    setEditFieldNameError('');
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
      const maxSortOrder = fields.length > 0
        ? Math.max(...fields.map((f) => f.sortOrder || 0))
        : -1;

      const clonedField: AssetTypeConfigurationField & { isNew?: boolean } = {
        ...selectedField,
        id: uuidv7(), // Generate UUIDv7 for cloned field
        fieldName: `${selectedField.displayName} (Copy)`,
        displayName: `${selectedField.displayName} (Copy)`,
        fieldAlias: selectedField.fieldAlias ? `${selectedField.fieldAlias} (Copy)` : null,
        sortOrder: maxSortOrder + 1,
        isNew: true, // Mark as new
      };
      setFields([...fields, clonedField]);
      // showSnackbar('success', 'Field cloned successfully');
    }
    handleFieldMenuClose();
  };

  const handleDeleteFieldFromMenu = () => {
    if (selectedField) {
      // Check if this is a new field (not yet saved to backend)
      const isNewField = (selectedField as any)?.isNew;

      if (isNewField) {
        // If it's a new field (never saved), remove it completely
        setFields(fields.filter((f) => f.id !== selectedField.id));
      } else {
        // If it's an existing field, mark it as deleted
        setFields((prevFields) =>
          prevFields.map((field) =>
            field.id === selectedField.id
              ? { ...field, isDeleted: true }
              : field
          )
        );
      }
      // showSnackbar('success', 'Field deleted successfully');
    }
    handleFieldMenuClose();
  };

  // Preview field menu handlers
  const handlePreviewFieldMenuOpen = (event: React.MouseEvent<HTMLElement>, fieldId: string) => {
    event.stopPropagation();
    setPreviewFieldMenuAnchor(event.currentTarget);
    setSelectedPreviewField(fieldId);
  };

  const handlePreviewFieldMenuClose = () => {
    setPreviewFieldMenuAnchor(null);
    setSelectedPreviewField(null);
  };


  const handleDeletePreviewField = () => {
    if (selectedPreviewField) {
      const field = fields.find((f) => f.id === selectedPreviewField);
      if (field) {
        // Instead of removing the field completely, just unassign it from section
        // This will remove it from preview panel but keep it in right panel (unchecked)
        setFields(fields.map((f) => (f.id === field.id ? { ...f, sectionId: null } : f)));
        // showSnackbar('success', 'Field removed from preview panel');
      }
    }
    handlePreviewFieldMenuClose();
  };

  const handleDDOptionsOpen = (field: any) => {
    // Map field type to the correct dropdown value
    const getFieldTypeValue = (fieldType: string) => {
      switch (fieldType) {
        case 'Dropdown':
          return 'dropdown';
        case 'Image':
          return 'image';
        case 'Date':
          return 'date';
        case 'Date-Time':
        case 'Time': // Backward compatibility
          return 'time';
        case 'User':
          return 'user';
        case 'Location':
          return 'location';
        case 'Number':
          return 'number';
        case 'Email':
          return 'email';
        case 'Phone':
          return 'phone';
        case 'Notes':
          return 'notes';
        default:
          return 'alphanumeric';
      }
    };

    // Set up the edit field data
    const fieldTypeName = field ? getFieldTypeName(field.dataTypeId) : '';
    setEditCustomField({
      label: field?.displayName || '',
      alias: field?.fieldAlias || '',
      type: getFieldTypeValue(fieldTypeName),
      required: !!field?.isRequired,
      showInSummary: !!field?.showInSummary,
      dropdownOptions:
        field?.dropdownGroup?.values?.map((v: any) => v.displayText || v.value) || [],
    });
    setEditingFieldIdForDrawer(field?.id ?? null);
    setEditFieldNameError(''); // Clear error when opening edit drawer
    setOpenEditField(true);
  };

  // Drag and drop handlers for preview fields
  const handlePreviewFieldDragStart = (e: React.DragEvent, field: any) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify(field));
    setDraggedField(field);
    setIsDragging(true);
  };

  const handlePreviewFieldDragEnd = () => {
    setDraggedField(null);
    setDragOverField(null);
    setDragOverSection(null);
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
    const draggedFieldData = JSON.parse(data || '{}');

    if (!draggedFieldData?.id || draggedFieldData.id === targetField.id) return; // invalid or self

    const draggedField = fields.find((f) => f.id === draggedFieldData.id);
    if (!draggedField) return;

    // If the dragged field is not yet assigned or is from another section, insert and normalize orders
    if (!draggedField.sectionId || draggedField.sectionId === '' || draggedField.sectionId !== targetField.sectionId) {
      // Validate field name before moving to new section or assigning unassigned field
      const error = validateFieldNameInSection(draggedField.displayName, targetField.sectionId, draggedField.id);
      if (error) {
        showSnackbar('error', error);
        setDragOverField(null);
        return;
      }

      // Get all fields in the target section (excluding the dragged field)
      const targetSectionFields = fields
        .filter((f) => f.sectionId === targetField.sectionId && f.id !== draggedField.id)
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      
      // Find the target field's index in the sorted list
      const targetIndex = targetSectionFields.findIndex((f) => f.id === targetField.id);
      
      // Insert the dragged field at the position after the target
      const insertIndex = targetIndex + 1;
      
      // Re-normalize all sortOrder values in the target section to whole numbers
      const updatedFields = fields.map((f) => {
        if (f.id === draggedField.id) {
          // Assign the dragged field to the target section with normalized sortOrder
          return {
            ...f,
            sectionId: targetField.sectionId,
            sortOrder: insertIndex,
          };
        }
        if (f.sectionId === targetField.sectionId) {
          // Re-normalize existing fields in the target section
          const currentIndex = targetSectionFields.findIndex((tf) => tf.id === f.id);
          if (currentIndex === -1) return f;
          
          // Adjust index if it comes after the insertion point
          const newIndex = currentIndex >= insertIndex ? currentIndex + 1 : currentIndex;
          return { ...f, sortOrder: newIndex };
        }
        return f;
      });
      
      setFields(updatedFields);
      const targetSection = sections.find((s) => s.id === targetField.sectionId);
      // showSnackbar('success', `Field added to ${targetSection?.sectionName || 'section'}`);
      setDragOverField(null);
      return;
    }

    // Same-section reorder: move dragged item to just after targetField
    // Get all fields in the section, sorted by sortOrder
    const sectionFields = fields
      .filter((f) => f.sectionId === targetField.sectionId)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    const draggedIndex = sectionFields.findIndex((f) => f.id === draggedField.id);
    const targetIndex = sectionFields.findIndex((f) => f.id === targetField.id);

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
    const updated = fields.map((field) => {
      if (field.sectionId === targetField.sectionId) {
        const newIndex = reorderedFields.findIndex((f: any) => f.id === field.id);
        return { ...field, sortOrder: newIndex };
      }
      return field;
    });

    setFields(updated);
    // showSnackbar('success', 'Field order updated');
    setDragOverField(null);
  };


  const handleShowInFormToggle = (fieldId: string) => {
    const fieldToAssign = fields.find((f) => f.id === fieldId);
    if (!fieldToAssign) return;

    // Only assign to section if not already assigned
    if (!fieldToAssign.sectionId || fieldToAssign.sectionId === '') {
      // Always add to the last (newest) non-default section
      let targetSectionId: string | null = null;

      // Find the last non-default section (newest section)
      const nonDefaultSections = sections.filter((s) => !s.isDefault);
      if (nonDefaultSections.length > 0) {
        // Get the section with the highest sortOrder (newest)
        const lastSection = nonDefaultSections.reduce((latest, current) =>
          (current.sortOrder || 0) > (latest.sortOrder || 0) ? current : latest
        );
        targetSectionId = lastSection.id;
      } else {
        // If no non-default section exists, use the default section
        const defaultSection = sections.find((s) => s.isDefault);
        targetSectionId = defaultSection?.id || null;
      }

      if (targetSectionId) {
        // Validate field name before assigning to section
        const error = validateFieldNameInSection(fieldToAssign.displayName, targetSectionId, fieldToAssign.id);
        if (error) {
          showSnackbar('error', error);
          return;
        }

        const targetSectionFields = fields.filter((f) => f.sectionId === targetSectionId);
        const maxSortOrder = targetSectionFields.length > 0
          ? Math.max(...targetSectionFields.map((f) => f.sortOrder || 0))
          : -1;

        setFields((prevFields) =>
          prevFields.map((field) => {
            if (field.id === fieldId) {
              return {
                ...field,
                sectionId: targetSectionId,
                sortOrder: maxSortOrder + 1,
              };
            }
            return field;
          })
        );
      }
    }
  };


  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <Stack
          spacing={2}
          alignItems="center"
        >
          <CircularProgress />
          <Typography variant="body1">Loading configuration...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <>
      {/* <FormPills /> */}

      <Grid
        container
        spacing={2}
        pt={2}
        marginLeft={1}
        marginRight={1}
      >
        <Grid
          xs={8}
          md={8}
          lg={8}
          xl={8}
        >
          <Card>
            <CardContent sx={{ padding: '24px !important' }}>
              <Stack>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Stack
                    justifyContent="flex-start"
                    alignItems="flex-start"
                    gap={0}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        color: 'text.primary',
                        fontWeight: '600',
                        fontSize: '1.25rem',
                      }}
                    >
                      Preview
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      These fields will be filled at the time to asset creation
                    </Typography>
                  </Stack>

                  <Button
                    variant="contained"
                    color="primary"
                    onClick={() => setShowAddSectionForm(true)}
                  >
                    Add Section
                  </Button>
                </Stack>
                <Scrollbar
                  sx={{
                    height: 'calc(100dvh - 284px)',
                    padding: '16px',
                    marginLeft: '-16px',
                    marginTop: '0 !important',
                    overflowX: 'hidden',
                  }}
                  autoHide={true}
                >
                  <Stack spacing={2}>
                    {/* Add Section Form */}
                    {showAddSectionForm && (
                      <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider', mt: 2 }}>
                        <Stack spacing={2}>
                          <TextField
                            placeholder="Enter section name"
                            label="Section Name"
                            required
                            value={newSectionName}
                            onChange={(e) => {
                              setNewSectionName(e.target.value);
                              const error = validateSectionName(e.target.value);
                              setSectionNameError(error);
                            }}
                            error={!!sectionNameError}
                            helperText={sectionNameError}
                            inputProps={{ maxLength: 70 }}
                          />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            {newSectionName.length}/70 characters
                          </Typography>
                          {/* <FormControlLabel
                            control={
                              <Checkbox
                                checked={newSectionRepeatable}
                                onChange={(e) => setNewSectionRepeatable(e.target.checked)}
                              />
                            }
                            label="Repeatable section"
                          />
                          <FormControlLabel
                            disabled={!newSectionRepeatable}
                            control={
                              <Switch
                                checked={newSectionShowInSummary}
                                onChange={(e) => setNewSectionShowInSummary(e.target.checked)}
                              />
                            }
                            label="Show in Summary"
                          /> */}
                          <Stack
                            direction="row"
                            spacing={1}
                          >
                            <Button
                              variant="outlined"
                              onClick={() => {
                                setShowAddSectionForm(false);
                                setNewSectionName('');
                                setSectionNameError('');
                                setNewSectionRepeatable(false);
                                setNewSectionShowInSummary(false);
                              }}
                            >
                              Cancel
                            </Button>
                            <Button
                              variant="contained"
                              onClick={handleAddSection}
                              disabled={!newSectionName.trim() || !!sectionNameError}
                            >
                              Add
                            </Button>
                          </Stack>
                        </Stack>
                      </Card>
                    )}
                    {sections.filter((section) => !section.isDeleted).map((section, sectionIndex) => (
                      <div key={section.id}>
                        {editingSectionId === section.id ? (
                          <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Stack spacing={2}>
                              <TextField
                                placeholder="Enter section name"
                                label="Section Name"
                                required
                                value={editSectionName}
                                onChange={(e) => {
                                  setEditSectionName(e.target.value);
                                  const error = validateSectionName(e.target.value, editingSectionId);
                                  setEditSectionNameError(error);
                                }}
                                error={!!editSectionNameError}
                                helperText={editSectionNameError}
                                inputProps={{ maxLength: 70 }}
                              />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {editSectionName.length}/70 characters
                              </Typography>
                              {/* <FormControlLabel
                                control={
                                  <Checkbox
                                    disabled={section.isDefault}
                                    checked={editSectionRepeatable}
                                    onChange={(e) => setEditSectionRepeatable(e.target.checked)}
                                  />
                                }
                                label="Repeatable section"
                              />
                              <FormControlLabel
                                disabled={!editSectionRepeatable}
                                control={
                                  <Switch
                                    checked={editSectionShowInSummary}
                                    onChange={(e) => setEditSectionShowInSummary(e.target.checked)}
                                  />
                                }
                                label="Show in Summary"
                              /> */}
                              <Stack
                                direction="row"
                                spacing={1}
                              >
                                <Button
                                  variant="outlined"
                                  onClick={handleCancelEditSection}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  variant="contained"
                                  onClick={handleUpdateSection}
                                  disabled={!editSectionName.trim() || !!editSectionNameError}
                                >
                                  Update
                                </Button>
                              </Stack>
                            </Stack>
                          </Card>
                        ) : (
                          <Card
                            onDragOver={(e) => {
                              handleCrossDragOver(e, 'section', section.id);
                              handleSectionDragOver(e, section.id);
                            }}
                            onDragLeave={(e) => {
                              handleCrossDragLeave();
                              handleSectionDragLeave();
                            }}
                            onDrop={(e) => {
                              // Prefer handling field drops directly (supports multiple MIME types)
                              let handled = false;
                              try {
                                let data = e.dataTransfer.getData('application/json');
                                if (!data) data = e.dataTransfer.getData('text/plain');
                                const draggedFieldData = JSON.parse(data || '{}');
                                if (draggedFieldData && draggedFieldData.id) {
                                  handleSectionDrop(e, section.id);
                                  handled = true;
                                }
                              } catch (_) {}
                              if (!handled) {
                                handleCrossDrop(e, 'section', section.id);
                              }
                            }}
                            {...(!section.isDefault && {
                              draggable: true,
                              onDragStart: (e: any) => handleCrossDragStart(e, 'section', section.id),
                            })}
                            sx={{
                              px: 2,
                              py: 1.25,
                              opacity:
                                !section.isDefault &&
                                draggedItem?.type === 'section' &&
                                draggedItem?.id === section.id
                                  ? 0.5
                                  : 1,
                              transform:
                                !section.isDefault &&
                                dragOverItem?.type === 'section' &&
                                dragOverItem?.id === section.id
                                  ? 'scale(1.02)'
                                  : 'scale(1)',
                              border:
                                dragOverSection?.id === section.id ? '2px dashed' : '1px solid',
                              borderColor:
                                dragOverSection?.id === section.id ? 'primary.main' : 'divider',
                              backgroundColor:
                                dragOverSection?.id === section.id
                                  ? 'primary.50'
                                  : 'background.paper',
                              transition: 'all 0.2s ease-in-out',
                              cursor: !section.isDefault ? 'grab' : draggedItem ? 'copy' : 'default',
                              '&:active':
                                !section.isDefault
                                  ? {
                                      cursor: 'grabbing',
                                    }
                                  : {},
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
                            onClick={() => handleSelectSection(section.id)}
                          >
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                            >
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={1}
                                sx={{ width: '96%' }}
                              >
                                <Stack
                                  sx={{ width: '90%' }}
                                  spacing={1}
                                  direction="row"
                                  alignItems="center"
                                >
                                  <IconButton
                                    size="small"
                                    onClick={() => handleToggleSection(section.id)}
                                  >
                                    <FontAwesomeIcon
                                      icon={
                                        !expandedSections.has(section.id)
                                          ? faChevronRight
                                          : faChevronDown
                                      }
                                    />
                                  </IconButton>
                                  <Typography
                                    variant="h6"
                                    sx={{
                                      fontWeight: 600,
                                    }}
                                  >
                                    {section.sectionName}
                                  </Typography>
                                  {/* {section.isRepeatable && (
                                    <Chip
                                      label="Repeatable"
                                      size="small"
                                      color="info"
                                      variant="outlined"
                                      sx={{
                                        fontSize: '0.75rem',
                                        height: '20px',
                                      }}
                                    />
                                  )}
                                  {section.showInSummary && (
                                    <Chip
                                      label="Show in Summary"
                                      size="small"
                                      color="info"
                                      variant="outlined"
                                      sx={{
                                        fontSize: '0.75rem',
                                        height: '20px',
                                      }}
                                    />
                                  )} */}
                                </Stack>
                              </Stack>
                              <Stack
                                direction="row"
                                alignItems="center"
                                gap={1}
                              >
                                <Chip
                                  label="Section"
                                  size="small"
                                  color="warning"
                                  variant="outlined"
                                  sx={{ fontSize: '0.75rem', height: '20px' }}
                                />
                                <IconButton
                                  size="small"
                                  className="actions-container"
                                  onClick={(e) => handleSectionMenuOpen(e, section.id)}
                                  sx={{ color: 'text.secondary' }}
                                >
                                  <FontAwesomeIcon icon={faEllipsisVertical} />
                                </IconButton>
                              </Stack>
                            </Stack>
                          </Card>
                        )}

                        {/* Show preview fields for each section */}
                        {!section.isDefault && expandedSections.has(section.id) && (
                          <Stack
                            spacing={1}
                            sx={{ mt: 1, ml: 6.5 }}
                          >
                            {fields
                              .filter(
                                (field) => field.sectionId === section.id && !field.isDeleted
                              )
                              .sort((a, b) => {
                                // Sort by sortOrder property
                                const orderA = a.sortOrder !== undefined ? a.sortOrder : 0;
                                const orderB = b.sortOrder !== undefined ? b.sortOrder : 0;
                                return orderA - orderB;
                              })
                              .map((field, index) => {
                                const fieldTypeName = getFieldTypeName(field.dataTypeId);
                                const getFieldIcon = (fieldType: string) => {
                                  switch (fieldType) {
                                    case 'Text':
                                    case 'Alphanumeric':
                                      return faUser;
                                    case 'Date':
                                      return faCalendar;
                                    case 'DateTime':
                                    case 'Date-Time':
                                    case 'Time': // Backward compatibility
                                      return faClock;
                                    case 'Dropdown':
                                      return faList;
                                    case 'Image':
                                      return faImage;
                                    case 'User':
                                      return faUser;
                                    case 'Location':
                                      return faMapMarkerAlt;
                                    case 'Decimal':
                                    case 'WholeNumber':
                                    case 'Number':
                                      return faInputNumeric;
                                    case 'Email':
                                      return faEnvelope;
                                    case 'PhoneNumber':
                                    case 'Phone':
                                      return faMobileScreen;
                                    default:
                                      return faUser;
                                  }
                                };

                                return (
                                  <Card
                                    key={field.id}
                                    draggable
                                    onDragStart={(e) => handlePreviewFieldDragStart(e, field)}
                                    onDragEnd={handlePreviewFieldDragEnd}
                                    onDragOver={(e) => handlePreviewFieldDragOver(e, field)}
                                    onDragLeave={handlePreviewFieldDragLeave}
                                    onDrop={(e) => handlePreviewFieldDrop(e, field)}
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      border:
                                        dragOverField?.id === field.id ? '2px dashed' : '1px solid',
                                      borderColor:
                                        dragOverField?.id === field.id ? 'primary.main' : 'divider',
                                      opacity: 1,
                                      transition: 'all 0.2s ease-in-out',
                                      cursor: 'grab',
                                      transform:
                                        dragOverField?.id === field.id ? 'scale(1.02)' : 'scale(1)',
                                      '&:active': {
                                        cursor: 'grabbing',
                                      },
                                      '&:hover': {
                                        '.hover-button': {
                                          opacity: 1,
                                        },
                                      },
                                    }}
                                  >
                                    <Box
                                      pr={1}
                                      pl={2}
                                      py={0}
                                      display="flex"
                                      alignItems="center"
                                      flexDirection="row"
                                      gap={1.5}
                                      height="100%"
                                    >
                                      <Stack
                                        direction="row"
                                        gap={1}
                                        alignItems="center"
                                        flex={1}
                                        sx={{ maxWidth: 'calc(100% - 146px)' }}
                                      >
                                        <Stack
                                          direction="row"
                                          alignItems="center"
                                          gap={1}
                                          sx={{ width: '100%;' }}
                                        >
                                          <Typography
                                            variant="h6"
                                            sx={{
                                              lineHeight: 1,
                                              whiteSpace: 'nowrap',
                                              overflow: 'hidden',
                                              textOverflow: 'ellipsis',
                                              minHeight: '18px',
                                            }}
                                          >
                                            {field.displayName}
                                          </Typography>
                                          <Chip
                                            label={fieldTypeName}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                            sx={{ '& .MuiChip-label': { mt:'-2px' } }}
                                          />
                                        </Stack>
                                      </Stack>
                                      <Stack
                                        direction="row"
                                        alignItems="center"
                                        gap={1}
                                      >
                                        <FormControlLabel
                                          control={
                                            <Checkbox
                                              checked={field.isRequired}
                                              onChange={(e) => {
                                                e.stopPropagation();
                                                setFields((prevFields) =>
                                                  prevFields.map((f) =>
                                                    f.id === field.id
                                                      ? { ...f, isRequired: e.target.checked }
                                                      : f
                                                  )
                                                );
                                              }}
                                            />
                                          }
                                          label="Required"
                                          sx={{ marginRight: 0 }}
                                        />
                                        <IconButton
                                          size="small"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handlePreviewFieldMenuOpen(e, field.id);
                                          }}
                                          className="hover-button"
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
                                          <MoreVertIcon fontSize="small" />
                                        </IconButton>
                                      </Stack>
                                    </Box>
                                  </Card>
                                );
                              })}
                          </Stack>
                        )}

                        {/* Show individual fields for Core Fields section */}
                        {section.isDefault && expandedSections.has(section.id) && (
                          <Stack
                            spacing={1}
                            sx={{ mt: 1, ml: 6.5 }}
                          >
                            {/* Show core fields (ID and Address) */}
                            {coreFields.map((field, index) => {
                              const fieldTypeName = getFieldTypeName(field.dataTypeId);
                              return (
                                <Card
                                  key={field.id}
                                  onDragOver={(e) => handleCoreFieldDragOver(e, field.id)}
                                  onDragLeave={handleCoreFieldDragLeave}
                                  onDrop={(e) => handleCoreFieldDrop(e, field.id)}
                                  sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    backgroundColor: 'grey.50',
                                    border:
                                      dragOverCoreField?.id === field.id ? '2px dashed' : '1px solid',
                                    borderColor:
                                      dragOverCoreField?.id === field.id ? 'primary.main' : 'divider',
                                    opacity:
                                      draggedItem?.type === 'coreField' &&
                                      draggedItem?.id === field.id
                                        ? 0.5
                                        : 1,
                                    transform:
                                      dragOverCoreField?.id === field.id ? 'scale(1.02)' : 'scale(1)',
                                    transition: 'all 0.2s ease-in-out',
                                    '&:hover': {
                                      '.hover-button': {
                                        opacity: 1,
                                      },
                                    },
                                  }}
                                >
                                  <Box
                                    pr={1}
                                    pl={2}
                                    py={0}
                                    display="flex"
                                    alignItems="center"
                                    flexDirection="row"
                                    gap={1.5}
                                    height="100%"
                                  >
                                    <Stack
                                      direction="row"
                                      gap={1}
                                      alignItems="center"
                                      justifyContent="space-between"
                                      flex={1}
                                    >
                                      <Stack
                                        direction="row"
                                        alignItems="center"
                                        gap={0}
                                      >
                                        <Stack
                                          direction="row"
                                          alignItems="center"
                                          gap={1}
                                        >
                                          <Typography
                                            variant="h6"
                                            sx={{ lineHeight: 1 }}
                                          >
                                            {field.displayName}
                                          </Typography>
                                          <Chip
                                            label={fieldTypeName}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                            sx={{ '& .MuiChip-label': { mt:'-2px' } }}
                                          />
                                        </Stack>
                                      </Stack>

                                      <Stack
                                        direction="row"
                                        alignItems="center"
                                        gap={1}
                                      >
                                        <FormControlLabel
                                          disabled={true}
                                          control={<Checkbox checked={field.isRequired} />}
                                          label="Required"
                                          sx={{ marginRight: 0 }}
                                        />
                                        <IconButton
                                          size="small"
                                          disabled={true}
                                          onClick={(e) => handlePreviewFieldMenuOpen(e, field.displayName)}
                                          className="hover-button"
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
                                          <MoreVertIcon fontSize="small" />
                                        </IconButton>
                                      </Stack>
                                    </Stack>
                                  </Box>
                                </Card>
                              );
                            })}

                            {/* Show fields that have been moved to General section */}
                            {fields
                              .filter(
                                (field) => field.sectionId === section.id && !field.isCore
                              )
                              .sort((a, b) => {
                                // Sort by sortOrder property
                                const orderA = a.sortOrder !== undefined ? a.sortOrder : 0;
                                const orderB = b.sortOrder !== undefined ? b.sortOrder : 0;
                                return orderA - orderB;
                              })
                              .map((field, index) => {
                                const fieldTypeName = getFieldTypeName(field.dataTypeId);
                                return (
                                  <Card
                                    key={field.id}
                                    draggable
                                    onDragStart={(e) => handlePreviewFieldDragStart(e, field)}
                                    onDragOver={(e) => handlePreviewFieldDragOver(e, field)}
                                    onDragLeave={handlePreviewFieldDragLeave}
                                    onDrop={(e) => handlePreviewFieldDrop(e, field)}
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      backgroundColor: 'background.paper',
                                      border:
                                        dragOverField?.id === field.id ? '2px dashed' : '1px solid',
                                      borderColor:
                                        dragOverField?.id === field.id ? 'primary.main' : 'divider',
                                      opacity:
                                        draggedItem?.type === 'field' &&
                                        draggedItem?.id === field.id
                                          ? 0.5
                                          : 1,
                                      transform:
                                        dragOverField?.id === field.id ? 'scale(1.02)' : 'scale(1)',
                                      transition: 'all 0.2s ease-in-out',
                                      cursor: 'grab',
                                      '&:active': {
                                        cursor: 'grabbing',
                                      },
                                      '&:hover': {
                                        '.hover-button': {
                                          opacity: 1,
                                        },
                                      },
                                    }}
                                  >
                                    <Box
                                      pr={1}
                                      pl={2}
                                      py={0}
                                      display="flex"
                                      alignItems="center"
                                      flexDirection="row"
                                      gap={1.5}
                                      height="100%"
                                    >
                                      <Stack
                                        direction="row"
                                        gap={1}
                                        alignItems="center"
                                        flex={1}
                                        sx={{ maxWidth: 'calc(100% - 146px)' }}
                                      >
                                        <Stack
                                          direction="row"
                                          alignItems="center"
                                          gap={1}
                                          sx={{ width: '100%;' }}
                                        >
                                          <Typography
                                            variant="h6"
                                            sx={{
                                              lineHeight: 1,
                                              whiteSpace: 'nowrap',
                                              overflow: 'hidden',
                                              textOverflow: 'ellipsis',
                                              minHeight: '18px',
                                            }}
                                          >
                                            {field.displayName}
                                          </Typography>
                                          <Chip
                                            label={fieldTypeName}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                            sx={{ '& .MuiChip-label': { mt:'-2px' } }}
                                          />
                                        </Stack>
                                      </Stack>
                                      <Stack
                                        direction="row"
                                        alignItems="center"
                                        gap={1}
                                      >
                                        <FormControlLabel
                                          control={
                                            <Checkbox
                                              checked={field.isRequired}
                                              onChange={(e) => {
                                                e.stopPropagation();
                                                setFields((prevFields) =>
                                                  prevFields.map((f) =>
                                                    f.id === field.id
                                                      ? { ...f, isRequired: e.target.checked }
                                                      : f
                                                  )
                                                );
                                              }}
                                            />
                                          }
                                          label="Required"
                                          sx={{ marginRight: 0 }}
                                        />
                                        <IconButton
                                          size="small"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handlePreviewFieldMenuOpen(e, field.id);
                                          }}
                                          className="hover-button"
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
                                          <MoreVertIcon fontSize="small" />
                                        </IconButton>
                                      </Stack>
                                    </Box>
                                  </Card>
                                );
                              })}
                          </Stack>
                        )}
                      </div>
                    ))}
                  </Stack>
                </Scrollbar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid
          xs={4}
          md={4}
          lg={4}
          xl={4}
        >
          <Card>
            <CardContent sx={{ padding: '24px !important' }}>
              <Stack>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Stack
                    justifyContent="flex-start"
                    alignItems="flex-start"
                    gap={0}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        color: 'text.primary',
                        fontWeight: '600',
                        fontSize: '1.25rem',
                      }}
                    >
                      Fields
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      Select fields to display
                    </Typography>
                  </Stack>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={() => setOpenAddField(true)}
                  >
                    Add Field
                  </Button>
                </Stack>

                <Stack mt={2}>
                  <TextField
                    placeholder="Search fields"
                    fullWidth
                    value={searchValue}
                    size="small"
                    variant="outlined"
                    onChange={(e) => setSearchValue(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <FontAwesomeIcon
                            color="palette.neutral[500]"
                            icon={faMagnifyingGlass}
                          />
                        </InputAdornment>
                      ),
                      endAdornment: searchValue ? (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setSearchValue('')}>
                            <FontAwesomeIcon
                              color="palette.neutral[500]"
                              size="sm"
                              icon={faTimes}
                            />
                          </IconButton>
                        </InputAdornment>
                      ) : undefined,
                    }}
                  />
                </Stack>

                <Scrollbar
                  sx={{
                    height: 'calc(100dvh - 340px)',
                    padding: '16px',
                    marginLeft: '-16px',
                    marginTop: '0 !important',
                    overflowX: 'hidden',
                  }}
                  autoHide={true}
                >
                  <Grid
                    container
                    spacing={2}
                    flex={1}
                  >
                    <Grid
                      xs={12}
                      display="grid"
                      gridTemplateColumns="repeat(1, 1fr)"
                      gap={2}
                    >
                      {fields.filter(
                        (field) =>
                          field.displayName.toLowerCase().includes(searchValue.toLowerCase()) &&
                          (!field.sectionId || field.sectionId === '' || field.sectionId === null)
                      ).length === 0 ? (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: 'calc(100dvh - 432px)',
                            py: 4,
                            px: 2,
                            textAlign: 'center',
                          }}
                        >
                          <Typography
                            variant="h6"
                            sx={{
                              mb: 1,
                              fontWeight: '600',
                            }}
                          >
                            {searchValue ? 'No matching fields' : 'No fields left'}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              color: 'text.disabled',
                            }}
                          >
                            {searchValue
                              ? 'Try a different search term.'
                              : 'Create new fields to add in the form'}
                          </Typography>
                        </Box>
                      ) : (
                        fields
                          .filter(
                            (field) =>
                              field.displayName.toLowerCase().includes(searchValue.toLowerCase()) &&
                              (!field.sectionId || field.sectionId === '' || field.sectionId === null) &&
                              !field.isDeleted
                          )
                          .map((field, index) => {
                            const fieldTypeName = getFieldTypeName(field.dataTypeId);
                            return (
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
                              onMouseDown={(e) => {
                                setDragStartTime(Date.now());
                              }}
                              onDragStart={(e) => {
                                setIsDraggingRightField(true);
                                e.dataTransfer.effectAllowed = 'move';
                                // Write drag payload under multiple MIME types for broader browser support
                                const payload = JSON.stringify(field);
                                e.dataTransfer.setData('text/plain', payload);
                                try {
                                  e.dataTransfer.setData('application/json', payload);
                                } catch (_) {}
                              }}
                              onDragEnd={(e) => {
                                setIsDraggingRightField(false);
                                setDragStartTime(null);
                              }}
                              onClick={(e) => {
                                // Only handle click if it's a quick click (not a drag)
                                const now = Date.now();
                                if (
                                  !isDraggingRightField &&
                                  (!dragStartTime || now - dragStartTime < 200)
                                ) {
                                  handleShowInFormToggle(field.id);
                                }
                                setDragStartTime(null);
                              }}
                            >
                              <Box
                                pr={1}
                                pl={2}
                                py={0}
                                display="flex"
                                alignItems="center"
                                flexDirection="row"
                                gap={1.5}
                              >
                                <Stack
                                  direction="row"
                                  gap={2}
                                  justifyContent="space-between"
                                  alignItems="center"
                                  flex={1}
                                  sx={{ width: '100%' }}
                                >
                                  <Stack
                                    gap={1}
                                    direction="row"
                                    alignItems="center"
                                    sx={{ width: 'calc(100% - 174px)' }}
                                  >
                                    <Stack
                                      direction="row"
                                      alignItems="center"
                                      gap={0}
                                      minHeight={'32px'}
                                      sx={{ maxWidth: 'calc(100% - 44px)' }}
                                    >
                                      <Typography
                                        variant="h6"
                                        sx={{
                                          lineHeight: 1,
                                          whiteSpace: 'nowrap',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          minHeight: '18px',
                                        }}
                                      >
                                        {field.displayName}
                                      </Typography>
                                    </Stack>

                                    <Stack
                                      direction="row"
                                      alignItems="center"
                                      gap={1}
                                    >
                                      <Chip
                                        label={fieldTypeName}
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                        sx={{ '& .MuiChip-label': { mt:'-2px' } }}
                                      />
                                    </Stack>
                                  </Stack>
                                  <Stack
                                    direction="row"
                                    gap={1}
                                    alignItems="center"
                                  >
                                    {field.isSystemDefined ? (
                                      <Chip
                                        label="System"
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                        sx={{ fontSize: '0.75rem', height: '20px' }}
                                      />
                                    ) : (
                                      <Chip
                                        label="Custom"
                                        size="small"
                                        color="info"
                                        variant="outlined"
                                        sx={{ fontSize: '0.75rem', height: '20px' }}
                                      />
                                    )}
                                    <IconButton
                                      size="small"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleFieldMenuOpen(e, field);
                                      }}
                                      className="hover-button"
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
                                      <MoreVertIcon fontSize="small" />
                                    </IconButton>
                                  </Stack>
                                </Stack>
                              </Box>
                            </Card>
                            );
                          })
                      )}
                    </Grid>
                  </Grid>
                </Scrollbar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid
        container
        spacing={0}
        mt={'16px !important'}
        marginRight={2}
      >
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
          >
            <Button
              variant="text"
              color="inherit"
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSave}
              disabled={isSaving || isLoading || !hasChanges()}
            >
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </Stack>
        </Grid>
      </Grid>

      <CustomDrawer
        isOpen={openEditField}
        onClose={() => {
          setOpenEditField(false);
          setEditFieldNameError('');
          setEditingFieldIdForDrawer(null);
        }}
        title="Edit Field"
        subTitle="Edit Field"
        titleColor="text.primary"
        subTitleVariant="subtitle1"
        showSubTitle={false}
        subTitleColor="text.secondary"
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
              <Stack
                spacing={2}
                sx={{ mt: '2px', px: '2px' }}
              >
                <Box>
                  <TextField
                    placeholder="Field Label"
                    label="Field Label"
                    fullWidth
                    value={editCustomField.label}
                    onChange={(e) => {
                      setEditCustomField({ ...editCustomField, label: e.target.value });
                      // Validate field name in real-time
                      if (editingFieldIdForDrawer) {
                        const fieldToUpdate = fields.find((f) => f.id === editingFieldIdForDrawer);
                        if (fieldToUpdate) {
                          const error = validateFieldNameInSection(e.target.value, fieldToUpdate.sectionId, editingFieldIdForDrawer);
                          setEditFieldNameError(error);
                        }
                      }
                    }}
                    error={!!editFieldNameError}
                    helperText={editFieldNameError}
                    inputProps={{ maxLength: 50 }}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.5, display: 'block' }}
                  >
                    {editCustomField.label.length}/50 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl
                    fullWidth
                    variant="filled"
                  >
                    <InputLabel id="select-label">Field Type</InputLabel>
                    <Select
                      labelId="select-label"
                      placeholder="Select field type"
                      value={editCustomField.type}
                      onChange={(e) =>
                        setEditCustomField({ ...editCustomField, type: e.target.value as string })
                      }
                      displayEmpty
                    >
                      {fieldTypes.map((type) => (
                        <MenuItem
                          key={type.value}
                          value={type.value}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                          >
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

                {editCustomField.type === 'dropdown' && (
                  <Box sx={{ mb: 1.5 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ mb: 1 }}
                    >
                      Dropdown Options
                    </Typography>
                    <Stack spacing={2}>
                      <Stack
                        direction="row"
                        alignItems="flex-start"
                        spacing={1}
                      >
                        <Stack flex={1}>
                          <TextField
                            fullWidth
                            label="Add new option"
                            required
                            placeholder="Add new option"
                            inputProps={{ maxLength: 50 }}
                            value={editDropdownOption}
                            onChange={(e) => setEditDropdownOption(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                handleAddDropdownOption(true);
                              }
                            }}
                          />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mt: 0.5, display: 'block' }}
                          >
                            {editDropdownOption.length}/50 characters
                          </Typography>
                        </Stack>

                        <Button
                          sx={{ mt: '8px !important' }}
                          variant="contained"
                          onClick={() => handleAddDropdownOption(true)}
                          disabled={!editDropdownOption.trim()}
                        >
                          Add
                        </Button>
                      </Stack>
                      {editCustomField.dropdownOptions.map((option, index) => (
                        <Stack
                          key={index}
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          onDragOver={
                            editCustomField.dropdownOptions.length > 1
                              ? (e) => handleDropdownOptionDragOver(e, index)
                              : undefined
                          }
                          onDragLeave={
                            editCustomField.dropdownOptions.length > 1
                              ? handleDropdownOptionDragLeave
                              : undefined
                          }
                          onDrop={
                            editCustomField.dropdownOptions.length > 1
                              ? (e) => handleDropdownOptionDrop(e, index)
                              : undefined
                          }
                          sx={{
                            opacity:
                              editCustomField.dropdownOptions.length > 1 &&
                              draggedDropdownOptionIndex === index
                                ? 0.5
                                : 1,
                            transform:
                              editCustomField.dropdownOptions.length > 1 &&
                              dragOverDropdownOptionIndex === index
                                ? 'scale(1.02)'
                                : 'scale(1)',
                            transition:
                              editCustomField.dropdownOptions.length > 1
                                ? 'all 0.2s ease-in-out'
                                : 'none',
                            cursor: editCustomField.dropdownOptions.length > 1 ? 'grab' : 'default',
                            '&:active': {
                              cursor:
                                editCustomField.dropdownOptions.length > 1 ? 'grabbing' : 'default',
                            },
                          }}
                        >
                          {editCustomField.dropdownOptions.length > 1 && (
                            <IconButton
                              size="small"
                              draggable
                              onDragStart={(e) => handleDropdownOptionDragStart(e, index)}
                              sx={{
                                color: 'text.secondary',
                                cursor: 'grab',
                                '&:active': {
                                  cursor: 'grabbing',
                                },
                              }}
                              onMouseDown={(e) => e.stopPropagation()}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <FontAwesomeIcon icon={faGripDotsVertical} />
                            </IconButton>
                          )}
                          <TextField
                            fullWidth
                            value={
                              editingDropdownOptionIndex === index
                                ? editingDropdownOptionValue
                                : option
                            }
                            disabled={editingDropdownOptionIndex !== index}
                            onChange={(e) => {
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
                            placeholder="Enter option"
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
                            <Stack
                              direction="row"
                              spacing={0.5}
                            >
                              <IconButton
                                size="small"
                                onClick={handleUpdateDropdownOption}
                                disabled={!editingDropdownOptionValue.trim()}
                                sx={{ color: 'success.main' }}
                              >
                                <FontAwesomeIcon
                                  icon={faCheck}
                                  fontSize={16}
                                />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={handleCancelEditDropdownOption}
                                sx={{ color: 'error.main' }}
                              >
                                <FontAwesomeIcon
                                  icon={faTimes}
                                  fontSize={16}
                                />
                              </IconButton>
                            </Stack>
                          ) : (
                            <IconButton
                              size="small"
                              onClick={(e) => handleDropdownOptionMenuOpen(e, index, true)}
                              sx={{ color: 'text.secondary' }}
                            >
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
            <Stack
              flexDirection="row"
              gap={1}
              alignItems="center"
              justifyContent="flex-end"
            >
              <Button
                onClick={() => {
                  setOpenEditField(false);
                  setEditFieldNameError('');
                  setEditingFieldIdForDrawer(null);
                }}
                variant="outlined"
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdateCustomField}
                variant="contained"
                disabled={
                  !editCustomField.label.trim() ||
                  (editCustomField.type === 'dropdown' &&
                    editCustomField.dropdownOptions.length === 0) ||
                  !!editFieldNameError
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
        onClose={() => setOpenAddField(false)}
        title="Add Field"
        subTitle="Add Field"
        showSubTitle={false}
        titleColor="text.primary"
        subTitleVariant="subtitle1"
        subTitleColor="text.secondary"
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
              <Stack
                spacing={2}
                sx={{ mt: '2px', px: '2px' }}
              >
                <Box>
                  <TextField
                    placeholder="Field Name"
                    label="Field Name *"
                    fullWidth
                    value={newField.label}
                    onChange={(e) => {
                      setNewField({ ...newField, label: e.target.value });
                      // Note: New fields are unassigned initially, validation happens when assigned to section
                      setFieldNameError('');
                    }}
                    error={!!fieldNameError}
                    helperText={fieldNameError}
                    inputProps={{ maxLength: 50 }}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.5, display: 'block' }}
                  >
                    {newField.label.length}/50 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl
                    fullWidth
                    variant="filled"
                  >
                    <InputLabel id="new-field-type-label">Field Type</InputLabel>
                    <Select
                      labelId="new-field-type-label"
                      placeholder="Select field type"
                      value={newField.type}
                      onChange={(e) => setNewField({ ...newField, type: e.target.value as string })}
                      displayEmpty
                    >
                      {fieldTypes.map((type) => (
                        <MenuItem
                          key={type.value}
                          value={type.value}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                          >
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

                {newField.type === 'dropdown' && (
                  <Box sx={{ mb: 1.5 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ mb: 1 }}
                    >
                      Dropdown Options
                    </Typography>
                    <Stack spacing={2}>
                      <Stack
                        direction="row"
                        alignItems="flex-start"
                        spacing={1}
                      >
                        <Stack flex={1}>
                          <TextField
                            fullWidth
                            label="Add new option"
                            required
                            placeholder="Add new option"
                            inputProps={{ maxLength: 50 }}
                            value={newDropdownOption}
                            onChange={(e) => setNewDropdownOption(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                handleAddNewDropdownOption();
                              }
                            }}
                          />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mt: 0.5, display: 'block' }}
                          >
                            {newDropdownOption.length}/50 characters
                          </Typography>
                        </Stack>

                        <Button
                          sx={{ mt: '8px !important' }}
                          variant="contained"
                          onClick={handleAddNewDropdownOption}
                          disabled={!newDropdownOption.trim()}
                        >
                          Add
                        </Button>
                      </Stack>
                      {newField.dropdownOptions.map((option, index) => (
                        <Stack
                          key={index}
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          onDragOver={
                            newField.dropdownOptions.length > 1
                              ? (e) => handleNewDropdownOptionDragOver(e, index)
                              : undefined
                          }
                          onDragLeave={
                            newField.dropdownOptions.length > 1
                              ? handleNewDropdownOptionDragLeave
                              : undefined
                          }
                          onDrop={
                            newField.dropdownOptions.length > 1
                              ? (e) => handleNewDropdownOptionDrop(e, index)
                              : undefined
                          }
                          sx={{
                            opacity:
                              newField.dropdownOptions.length > 1 &&
                              draggedNewDropdownOptionIndex === index
                                ? 0.5
                                : 1,
                            transform:
                              newField.dropdownOptions.length > 1 &&
                              dragOverNewDropdownOptionIndex === index
                                ? 'scale(1.02)'
                                : 'scale(1)',
                            transition:
                              newField.dropdownOptions.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                            cursor: newField.dropdownOptions.length > 1 ? 'grab' : 'default',
                            '&:active': {
                              cursor: newField.dropdownOptions.length > 1 ? 'grabbing' : 'default',
                            },
                          }}
                        >
                          {newField.dropdownOptions.length > 1 && (
                            <IconButton
                              size="small"
                              draggable
                              onDragStart={(e) => handleNewDropdownOptionDragStart(e, index)}
                              sx={{
                                color: 'text.secondary',
                                cursor: 'grab',
                                '&:active': {
                                  cursor: 'grabbing',
                                },
                              }}
                              onMouseDown={(e) => e.stopPropagation()}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <FontAwesomeIcon icon={faGripDotsVertical} />
                            </IconButton>
                          )}
                          <TextField
                            fullWidth
                            value={
                              editingNewDropdownOptionIndex === index
                                ? editingNewDropdownOptionValue
                                : option
                            }
                            disabled={editingNewDropdownOptionIndex !== index}
                            onChange={(e) => {
                              if (editingNewDropdownOptionIndex === index) {
                                setEditingNewDropdownOptionValue(e.target.value);
                              } else {
                                const updatedOptions = [...newField.dropdownOptions];
                                updatedOptions[index] = e.target.value;
                                setNewField({
                                  ...newField,
                                  dropdownOptions: updatedOptions,
                                });
                              }
                            }}
                            placeholder="Enter option"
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
                          {editingNewDropdownOptionIndex === index ? (
                            <Stack
                              direction="row"
                              spacing={0.5}
                            >
                              <IconButton
                                size="small"
                                onClick={handleUpdateNewDropdownOption}
                                disabled={!editingNewDropdownOptionValue.trim()}
                                sx={{ color: 'success.main' }}
                              >
                                <FontAwesomeIcon
                                  icon={faCheck}
                                  fontSize={16}
                                />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={handleCancelEditNewDropdownOption}
                                sx={{ color: 'error.main' }}
                              >
                                <FontAwesomeIcon
                                  icon={faTimes}
                                  fontSize={16}
                                />
                              </IconButton>
                            </Stack>
                          ) : (
                            <IconButton
                              size="small"
                              onClick={(e) => handleNewDropdownOptionMenuOpen(e, index, true)}
                              sx={{ color: 'text.secondary' }}
                            >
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
            <Stack
              flexDirection="row"
              gap={1}
              alignItems="center"
              justifyContent="flex-end"
            >
              <Button
                onClick={handleCancelAddField}
                variant="outlined"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddField}
                variant="contained"
                disabled={
                  !newField.label.trim() ||
                  (newField.type === 'dropdown' && newField.dropdownOptions.length === 0)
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
          <FontAwesomeIcon
            icon={faEdit}
            style={{ marginRight: '8px' }}
          />
          Edit Option
        </MenuItem>
        <MenuItem
          onClick={handleDeleteDropdownOption}
          sx={{ color: 'error.main' }}
        >
          <FontAwesomeIcon
            icon={faTrash}
            style={{ marginRight: '8px' }}
          />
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
          <FontAwesomeIcon
            icon={faEdit}
            style={{ marginRight: '8px' }}
          />
          Edit Option
        </MenuItem>
        <MenuItem
          onClick={handleDeleteNewDropdownOption}
          sx={{ color: 'error.main' }}
        >
          <FontAwesomeIcon
            icon={faTrash}
            style={{ marginRight: '8px' }}
          />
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
          <FontAwesomeIcon
            icon={faEdit}
            style={{ marginRight: '8px' }}
          />
          Edit Field
        </MenuItem>
        {!selectedField?.isSystemDefined && (
          <MenuItem onClick={handleCloneFieldFromMenu}>
            <FontAwesomeIcon
              icon={faClone}
              style={{ marginRight: '8px' }}
            />
            Clone Field
          </MenuItem>
        )}
        {!selectedField?.isSystemDefined && (
          <MenuItem
            onClick={handleDeleteFieldFromMenu}
            sx={{ color: 'error.main' }}
          >
            <FontAwesomeIcon
              icon={faTrash}
              style={{ marginRight: '8px' }}
            />
            Delete Field
          </MenuItem>
        )}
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
        <MenuItem
          onClick={() => {
            if (selectedPreviewField) {
              const field = fields.find((f) => f.id === selectedPreviewField);
              if (field) {
                setIsEditFromPreviewFields(true);
                handleDDOptionsOpen(field);
              }
            }
            handlePreviewFieldMenuClose();
          }}
        >
          <FontAwesomeIcon
            icon={faEdit}
            style={{ marginRight: '8px' }}
          />
          Edit Field
        </MenuItem>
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
        <MenuItem
          onClick={handleDeletePreviewField}
          sx={{ color: 'error.main' }}
        >
          <FontAwesomeIcon
            icon={faTrash}
            style={{ marginRight: '8px' }}
          />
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
          <FontAwesomeIcon
            icon={faEdit}
            style={{ marginRight: '8px' }}
          />
          Edit Section
        </MenuItem>
        {selectedSectionForMenu &&
          !sections.find((s) => s.id === selectedSectionForMenu)?.isDefault && (
            <MenuItem onClick={handleSectionMenuClone}>
              <FontAwesomeIcon
                icon={faClone}
                style={{ marginRight: '8px' }}
              />
              Clone Section
            </MenuItem>
          )}
        {selectedSectionForMenu &&
          !sections.find((s) => s.id === selectedSectionForMenu)?.isDefault && (
            <MenuItem
              onClick={handleSectionMenuDelete}
              sx={{ color: 'error.main' }}
            >
              <FontAwesomeIcon
                icon={faTrash}
                style={{ marginRight: '8px' }}
              />
              Delete Section
            </MenuItem>
          )}
      </Menu>
    </>
  );
};
