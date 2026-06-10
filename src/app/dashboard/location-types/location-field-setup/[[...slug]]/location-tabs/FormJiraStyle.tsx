import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';

import { paths } from 'src/paths';
import { useRouter, useSearchParams } from 'next/navigation';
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
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  InputAdornment,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Skeleton,
} from '@mui/material';
import { useCallback, useState, useEffect, useRef, useMemo } from 'react';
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
  faPlus,
  faText,
  faFile,
  faGlobe,
  faPhone,
} from '@fortawesome/pro-light-svg-icons';

import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
import { faGripDotsVertical, faEllipsisVertical, faClone, faTrash, faSquareList } from '@fortawesome/pro-regular-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { useUI } from 'src/lib/hooks/use-ui';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import {
  CategoryConfigurationDTO,
  LocationTypeCategory,
  ConfigurationPublishResponseDTO,
  DataConfigurationDraftResponse,
  Field as LocationField,
  Section as LocationSection,
  PublishDraftRequest,
  DataType,
  Section,
  Field,
} from '@/types/location-types';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { LocationTypeAPI as APILocationTypeInstance } from '../../../../../api/locations/types/index';
import { HttpStatusCode } from 'axios';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { uuidv7 } from 'uuidv7';

/**
 * Dropdown option structure matching API format
 */
interface DropdownOption {
  id?: string;
  value: string;
  displayText: string;
  sortOrder?: number;
  isActive?: boolean;
}

/**
 * Helper function to check if a field type ID matches a specific DataTypeEnum value
 */
const isFieldType = (fieldTypeId: string | undefined, fieldType: DataTypeEnum): boolean => {
  if (!fieldTypeId) return false;
  // Parse fieldTypeId to integer and compare with enum value
  const parsedId = parseInt(fieldTypeId, 10);
  return !isNaN(parsedId) && parsedId === fieldType;
};

// Single source of truth: map DataTypeEnum -> UI display label
const DATA_TYPE_ENUM_DISPLAY_MAP: { [key in DataTypeEnum]: string } = {
  [DataTypeEnum.Text]: 'Text',
  [DataTypeEnum.Date]: 'Date',
  [DataTypeEnum.DateTime]: 'Date & Time',
  [DataTypeEnum.Dropdown]: 'Dropdown',
  [DataTypeEnum.Image]: 'Image',
  [DataTypeEnum.Document]: 'Document',
  [DataTypeEnum.WholeNumber]: 'Whole Number',
  [DataTypeEnum.Latitude]: 'Latitude',
  [DataTypeEnum.Longitude]: 'Longitude',
  [DataTypeEnum.Email]: 'Email',
  [DataTypeEnum.PhoneNumber]: 'Phone Number',
  [DataTypeEnum.Media]: 'Media',
  [DataTypeEnum.Notes]: 'Notes',
  [DataTypeEnum.Decimal]: 'Decimal Number',
  [DataTypeEnum.BarCode]: 'Bar Code',
};

const getFieldTypeDisplayName = (fieldTypeId: string | undefined): string => {
  if (!fieldTypeId) return DATA_TYPE_ENUM_DISPLAY_MAP[DataTypeEnum.Text];

  // First, try to map using DataTypeEnum (enum id stored as string)
  const parsedId = parseInt(fieldTypeId, 10);
  if (!Number.isNaN(parsedId) && DATA_TYPE_ENUM_DISPLAY_MAP[parsedId as DataTypeEnum]) {
    return DATA_TYPE_ENUM_DISPLAY_MAP[parsedId as DataTypeEnum];
  }

  // No other fallbacks – backend always returns enum-based ids
  return DATA_TYPE_ENUM_DISPLAY_MAP[DataTypeEnum.Text];
};

/**
 * Helper function to get section name (prefer displayName over sectionName, fallback to name for internal use)
 */
const getSectionName = (section: any): string => {
  return section.displayName || section.sectionName || section.name || '';
};

const initialCoreFields: any[] = [];

const initialFields: any[] = [];

const initialSections: Section[] = [];

const createFromOptions = [
  { value: 'createnew', label: 'Create New Form' },
  { value: 'basebandunit', label: 'RAN' },
  { value: 'rectifier', label: 'DAS' },
  { value: 'microwave', label: 'Macro' },
];

interface EntityAdditionalFieldsProps {
  routeParams: string[];
}

/**
 * Maps API Field (LocationField from backend) to component Field format
 *
 * Transforms the complex nested API field structure into a flat component-friendly format.
 *
 * Key transformations:
 * 1. Extracts nested dataType.typeName and maps to simplified type strings
 * 2. Flattens dropdownGroup.values[] array to simple string array of displayText
 * 3. Maps API property names to component property names (e.g., isRequired -> mandatory)
 * 4. Fields in sections (sectionId !== null) are shown in form, standalone fields (sectionId === null) are not
 *
 * @param apiField - The field object from the API (LocationField type)
 * @param sectionId - The section ID this field belongs to, or null for standalone fields
 * @returns Transformed Field object for component consumption
 */
const mapApiFieldToComponentField = (apiField: LocationField, sectionId: number | string | null): any => {
  // Extract dropdown options if available - preserve full object structure
  const dropdownOptions: DropdownOption[] = [];
  let dropdownGroupId: string | undefined = undefined;
  let dropdownGroupIsGlobal: boolean | undefined = undefined;
  if (apiField.dropdownGroup?.values && Array.isArray(apiField.dropdownGroup.values)) {
    // Store the dropdownGroup.id and isGlobal from API for later use when saving back
    dropdownGroupId = apiField.dropdownGroup.id;
    dropdownGroupIsGlobal = apiField.dropdownGroup.isGlobal ?? false; // Extract isGlobal, default to false if not provided
    apiField.dropdownGroup.values.forEach((value, index) => {
      // Only include active values
      if (value.isActive !== false) {
        dropdownOptions.push({
          id: value.id || '',
          value: value.value || '',
          displayText: value.displayText || value.value || '',
          sortOrder: value.sortOrder ?? index,
          isActive: value.isActive ?? true,
        });
      }
    });
  }

  // Map data type id (DataTypeEnum value as string) to component type display label.
  // Backend/UI always persist enum-based ids; no string-based fallbacks.
  const mapDataTypeToType = (_dataTypeName?: string, dataTypeId?: string): string => {
    if (dataTypeId) {
      const numericId = parseInt(dataTypeId, 10);
      if (!Number.isNaN(numericId) && DATA_TYPE_ENUM_DISPLAY_MAP[numericId as DataTypeEnum]) {
        return DATA_TYPE_ENUM_DISPLAY_MAP[numericId as DataTypeEnum];
      }
    }

    // Default to Text if something unexpected comes back
    return DATA_TYPE_ENUM_DISPLAY_MAP[DataTypeEnum.Text];
  };

  // Extract data type name from API field
  // API provides: dataTypeName (string) or dataType object with typeName/displayName
  const dataTypeName = apiField.dataTypeName || apiField.dataType?.typeName || apiField.dataType?.displayName;
  const fieldType = mapDataTypeToType(dataTypeName, apiField.dataType?.id);

  // Map API field properties to component Field interface
  // Property mappings based on API response structure:
  // - API: id -> Component: id
  // - API: displayName/fieldName -> Component: label
  // - API: fieldAlias -> Component: alias
  // - API: isRequired -> Component: mandatory
  // - API: isActive -> Component: isActive (same name)
  // - API: showOnSummaryPage -> Component: showInSummar
  // - API: isSystemDefined/isCore -> Component: isSystemField
  // - API: isConfigurable -> Component: isConfigurable (preserved for UI purposes)
  // - API: sortOrder -> Component: order
  // - API: dataType.id / dataTypeId -> Component: dataTypeId (for round-tripping type correctly)
  // Note: Fields in sections (sectionId !== null) are shown in form, standalone fields (sectionId === null) are not
  return {
    id: apiField.id as string,
    displayName: apiField.displayName || apiField.fieldName || '',
    label: apiField.displayName || apiField.fieldName || '', // Add label for component compatibility
    alias: apiField.fieldAlias || apiField.displayName || apiField.fieldName || '',
    mandatory: apiField.isRequired || false,
    isActive: apiField.isActive !== false, // Default to true if not specified
    showInSummary: apiField.showOnSummaryPage || false,
    type: fieldType,
    // Preserve the original dataType identifier from API so we can send it back exactly
    dataTypeId: (apiField as any).dataTypeId || apiField.dataType?.id || (apiField as any).dataTypeID || null,
    isSystemField: apiField.isSystemDefined || apiField.isCore || false,
    isCore: apiField.isCore || false, // Preserve isCore property
    isSystemDefined: apiField.isSystemDefined || false, // Preserve isSystemDefined property
    isConfigurable: apiField.isConfigurable !== false, // Preserve isConfigurable, default to true if not specified
    sectionId: (sectionId as string) ?? null, // null = standalone field (not in form), non-null = in section (shown in form)
    isPreviewField: sectionId !== null, // Fields in sections are preview fields
    dropdownOptions: dropdownOptions.length > 0 ? dropdownOptions : undefined,
    dropdownGroupId: dropdownGroupId, // Store the original dropdownGroup.id from API
    dropdownGroupIsGlobal: dropdownGroupIsGlobal, // Store the original dropdownGroup.isGlobal from API
    maxDropdownSelections: apiField.maxDropdownSelections ?? null, // Preserve maxDropdownSelections
    defaultFieldId: apiField.defaultFieldId ?? null, // Preserve defaultFieldId
    order: apiField.sortOrder ?? 0, // Use API's sortOrder, fallback to 0 if not provided
  } as any;
};

/**
 * Maps API Section to component Section format
 * Always uses API's section ID - should never fall back to counter for API data
 */
const mapApiSectionToComponentSection = (apiSection: LocationSection): Section => {
  // Always use API's section ID (ULID string) - API sections should always have an id
  if (!apiSection.id) {
    console.warn('API section missing id:', apiSection);
  }
  const sectionId = apiSection.id || uuidv7(); // Use ULID for new sections if API id is missing (shouldn't happen)

  // Map fields in this section
  const mappedFields: Field[] = [];
  if (apiSection.fields && Array.isArray(apiSection.fields)) {
    apiSection.fields.forEach(apiField => {
      // Include all fields regardless of isActive status
      mappedFields.push(mapApiFieldToComponentField(apiField, sectionId));
    });
  }

  return {
    id: sectionId,
    defaultSectionId: apiSection.defaultSectionId,
    displayName: apiSection.displayName || apiSection.sectionName || '',
    sectionName: apiSection.sectionName || '',
    description: apiSection.description || '',
    isActive: apiSection.isActive || false,
    isRepeatable: apiSection.isRepeatable || false,
    repeatLimit: apiSection.repeatLimit || 0,
    sortOrder: apiSection.sortOrder || 0,
    showOnSummaryPage: apiSection.showOnSummaryPage || false,
    isDeleted: apiSection.isDeleted || false,
    isSystemDefined: apiSection.isSystemDefined || apiSection.isSystemSection || false,
    fields: mappedFields,
    isSelected: false,
  };
};

/**
 * Processes API configuration data and maps it to component state
 */
const processApiConfigurationData = (configurationData: CategoryConfigurationDTO): { sections: Section[]; fields: Field[]; coreFields: Field[] } => {
  const sections: Section[] = [];
  const fields: Field[] = [];
  const coreFields: Field[] = [];

  // Find the system-defined section (General section) from API
  let systemDefinedSection: LocationSection | null = null;
  let systemDefinedSectionId: string | null = null;

  // Process API sections
  if (configurationData.sections && Array.isArray(configurationData.sections)) {
    // Sort sections by sortOrder
    const sortedSections = [...configurationData.sections].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    // First, find the system-defined section
    systemDefinedSection = sortedSections.find(section => section.isSystemDefined === true || section.isSystemSection === true) || null;
    if (systemDefinedSection) {
      systemDefinedSectionId = systemDefinedSection.id || null;
    }

    sortedSections.forEach(apiSection => {
      // Include all sections regardless of isActive status

      // Handle system sections (isSystemDefined: true) - this is the General section
      if (apiSection.isSystemDefined || apiSection.isSystemSection) {
        // Map the system-defined section as the General section
        const generalSection = mapApiSectionToComponentSection(apiSection);
        generalSection.isSystemDefined = true;
        generalSection.isSelected = true; // General section is selected by default
        sections.push(generalSection);

        // Process fields in system section
        if (apiSection.fields && Array.isArray(apiSection.fields)) {
          // Sort fields by sortOrder
          const sortedFields = [...apiSection.fields].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

          sortedFields.forEach(apiField => {
            // Include all fields regardless of isActive status
            if (apiField.isCore) {
              // Core fields go to coreFields array and General section
              const coreField = mapApiFieldToComponentField(apiField, (systemDefinedSectionId || generalSection.id) ?? '');
              coreField.sectionId = systemDefinedSectionId || generalSection.id; // Use actual system section ID
              coreFields.push(coreField);
            } else {
              // Non-core fields in system section go to fields array
              // Include all fields in system-defined section regardless of isActive status
              const field = mapApiFieldToComponentField(apiField, (systemDefinedSectionId || generalSection.id) ?? '');
              field.sectionId = systemDefinedSectionId || generalSection.id; // Use actual system section ID
              // isActive property will control the field's active/inactive state
              fields.push(field);
            }
          });
        }
      } else {
        // Handle user-defined sections

        const mappedSection = mapApiSectionToComponentSection(apiSection);
        sections.push(mappedSection);

        // Add fields from this section to the fields array
        mappedSection.fields?.forEach(field => {
          fields.push(field);
        });
      }
    });
  }

  // Process standalone fields (fields not in any section)
  // Note: standaloneFields may not be in the type definition but exists in API response
  const standaloneFields = (configurationData as any).standaloneFields;
  if (standaloneFields && Array.isArray(standaloneFields)) {
    console.log('📌 Processing standaloneFields from API:', standaloneFields);
    // Sort standalone fields by sortOrder
    const sortedStandaloneFields = [...standaloneFields].sort((a: any, b: any) => (a.sortOrder || 0) - (b.sortOrder || 0));

    sortedStandaloneFields.forEach((apiField: any) => {
      // Standalone fields: not in any section AND isActive is always false
      const standaloneField = mapApiFieldToComponentField(apiField, null);
      standaloneField.sectionId = null; // Not associated with any section (not shown in form)
      standaloneField.isActive = false; // isActive is always false for standalone fields
      standaloneField.isStandalone = true; // Mark as standalone (only fields from API's standaloneFields)
      fields.push(standaloneField);
      console.log('✅ Added standalone field to fields array:', standaloneField.label, standaloneField);
    });
    console.log('📊 Total fields after adding standaloneFields:', fields.length);
  } else {
    console.log('⚠️ No standaloneFields found in API response');
  }

  return { sections, fields, coreFields };
};

export const FormJiraStyle = ({ routeParams }: EntityAdditionalFieldsProps) => {
  const locationTypeId = routeParams[0];
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read category ID from URL search params, fallback to routeParams[2] or '0'
  const categoryIdFromUrl = searchParams.get('categoryId') || routeParams[2] || '0';
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(categoryIdFromUrl);

  const [currentDraftId, setCurrentDraftId] = useState<string | null>('');
  const currentDraftIdRef = useRef<string | null>('');
  const categoryConfigurationDataRef = useRef<CategoryConfigurationDTO>(null);
  const isFetchingCategoriesRef = useRef<boolean>(false);

  const [fields, setFields] = useState<any[]>(initialFields);
  const [coreFields, setCoreFields] = useState<any[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedSection, setSelectedSection] = useState<number | string>(1);
  const [showAddSectionForm, setShowAddSectionForm] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [newSectionRepeatable, setNewSectionRepeatable] = useState(false);
  const [newSectionShowInSummary, setNewSectionShowInSummary] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<number | string | null>(null);
  const [editSectionName, setEditSectionName] = useState('');
  const [editSectionRepeatable, setEditSectionRepeatable] = useState(false);
  const [editSectionShowInSummary, setEditSectionShowInSummary] = useState(false);
  const [sectionMenuAnchor, setSectionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedSectionForMenu, setSelectedSectionForMenu] = useState<number | string | null>(null);
  const [draggedSectionId, setDraggedSectionId] = useState<number | string | null>(null);
  const [searchValue, setSearchValue] = useState<string>('');

  const [expandedSections, setExpandedSections] = useState<Set<number | string>>(new Set([1])); // Section 1 is expanded by default
  const { showSnackbar } = useUI();
  const [isSearchFromsOpen, setIsSearchFromsOpen] = useState(false);
  const isLeftPanelOpen: boolean = localStorage.getItem('openDrawer') === 'true';

  const [selectedChipView, setSelectedChipView] = useState<string>('');
  //   const [chipViews, setChipViews] = useState(initialChipViews);
  const [chipViews, setChipViews] = useState<Array<LocationTypeCategory>>([]);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [editingChip, setEditingChip] = useState<any>(null);
  const [editingChipName, setEditingChipName] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newChipName, setNewChipName] = useState('');
  const [nextChipId, setNextChipId] = useState(4);
  const [editingChipId, setEditingChipId] = useState<number | null>(null);
  const [openCloneForm, setOpenCloneForm] = useState(false);

  // Category configuration data state
  const [categoryConfigurationData, setCategoryConfigurationData] = useState<CategoryConfigurationDTO | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(false);

  // Track original/loaded state to compare against for unsaved changes
  const originalFieldsRef = useRef<any[]>([]);
  const originalSectionsRef = useRef<Section[]>([]);
  const isInitialLoadRef = useRef<boolean>(true);

  // Auto-save and draft management state
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [autoSaveTimerRef, setAutoSaveTimerRef] = useState<NodeJS.Timeout | null>(null);

  // Conflict dialog state
  const [isConflictDialogOpen, setIsConflictDialogOpen] = useState<boolean>(false);

  // Unsaved changes dialog state
  const [isUnsavedChangesDialogOpen, setIsUnsavedChangesDialogOpen] = useState<boolean>(false);
  const [pendingCategoryChange, setPendingCategoryChange] = useState<LocationTypeCategory | null>(null);
  const [searchValueFroms, setSearchValueFroms] = useState<string>('');
  const [typeName, setTypeName] = useState<string>('');
  const [createFromValue, setCreateFromValue] = useState<string>('emptyform');
  const [source, setSource] = useState<string>('gallery');

  // Track sections with validation errors (empty sections)
  const [emptySectionIds, setEmptySectionIds] = useState<Set<string | number>>(new Set());

  // Horizontal scroll for chip views
  const chipScrollRef = useRef<HTMLDivElement | null>(null);
  const addButtonStickyRef = useRef<HTMLDivElement | null>(null);
  const previousChipCountRef = useRef<number>(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const updateScrollButtons = useCallback(() => {
    const el = chipScrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const stickyWidth = addButtonStickyRef.current?.offsetWidth ?? 0;
    const effectiveScrollWidth = Math.max(0, scrollWidth - stickyWidth);
    const overflowTolerancePx = 4;
    const hasOverflow = effectiveScrollWidth - clientWidth > overflowTolerancePx;
    setCanScrollLeft(hasOverflow && scrollLeft > overflowTolerancePx);
    setCanScrollRight(hasOverflow && scrollLeft + clientWidth < effectiveScrollWidth - overflowTolerancePx);
  }, []);
  const scrollChipsToEnd = useCallback(() => {
    if (chipScrollRef.current) {
      const scrollWidth = chipScrollRef.current.scrollWidth;
      const clientWidth = chipScrollRef.current.clientWidth;
      chipScrollRef.current.scrollTo({
        left: scrollWidth - clientWidth,
        behavior: 'smooth',
      });
    }
  }, []);

  const scrollChipsLeft = useCallback(() => {
    if (chipScrollRef.current) {
      // Scroll by 80% of container width to show approximately 3 pills
      const scrollAmount = chipScrollRef.current.clientWidth * 0.8;
      chipScrollRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    }
  }, []);

  const scrollChipsRight = useCallback(() => {
    if (chipScrollRef.current) {
      // Scroll by 80% of container width to show approximately 3 pills
      const scrollAmount = chipScrollRef.current.clientWidth * 0.8;
      chipScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  }, []);

  // Keep arrow button state in sync
  useEffect(() => {
    updateScrollButtons();
  }, [updateScrollButtons, isSearchFromsOpen, chipViews, selectedChipView]);
  useEffect(() => {
    const el = chipScrollRef.current;
    if (!el) return;
    const onScroll = () => updateScrollButtons();
    el.addEventListener('scroll', onScroll, { passive: true } as AddEventListenerOptions);
    window.addEventListener('resize', updateScrollButtons);
    // initial
    updateScrollButtons();
    return () => {
      el.removeEventListener('scroll', onScroll as EventListener);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [updateScrollButtons]);

  const filteredChipViews = useMemo(
    () =>
      chipViews.filter(view =>
        !searchValueFroms
          ? true
          : String(view.name || view.label || '')
              .toLowerCase()
              .includes(String(searchValueFroms).toLowerCase())
      ),
    [chipViews, searchValueFroms]
  );

  // Auto-scroll when 4th pill is available (count-based check)
  useEffect(() => {
    const currentCount = chipViews.length;
    const previousCount = previousChipCountRef.current;

    // Only scroll when transitioning from 3 to 4 pills
    if (previousCount === 3 && currentCount === 4 && chipScrollRef.current) {
      // Small delay to ensure DOM is updated
      setTimeout(() => {
        scrollChipsToEnd();
      }, 100);
    }

    // Update previous count
    previousChipCountRef.current = currentCount;
  }, [chipViews.length, scrollChipsToEnd]);

  /**
   * Memoized available fields for the right panel (Fields panel)
   * Filters standalone fields (sectionId === null AND isActive === false) that match search
   * Also includes fields with isDeleted: true (these should appear in standalone fields card)
   * This avoids duplicate filtering on every render
   */
  const availableFields = useMemo(() => {
    return fields.filter(field => {
      // Check if field matches search (case-insensitive)
      const matchesSearch = !searchValue || (field.label && field.label.toLowerCase().includes(searchValue.toLowerCase()));

      // Field is standalone if: not in any section AND isActive is false
      const isStandalone = (field.sectionId === null || field.sectionId === undefined) && field.isActive === false;

      // Also include fields with isDeleted: true (these should appear in standalone fields card)
      const isDeleted = (field as any).isDeleted === true;

      return matchesSearch && (isStandalone || isDeleted);
    });
  }, [fields, searchValue]);

  // Edit custom field drawer state (copied from customFields.tsx)
  const [openEditField, setOpenEditField] = useState(false);
  const [editCustomField, setEditCustomField] = useState({
    id: '',
    label: '',
    alias: '',
    type: '',
    required: false,
    showInSummary: false,
    dropdownOptions: [] as DropdownOption[],
  });

  const [newField, setNewField] = useState<{
    label: string;
    type: string | null;
    id: string;
    required: boolean;
    showInSummary: boolean;
    dropdownOptions: DropdownOption[];
  }>({
    label: '',
    type: null,
    id: '',
    required: false,
    showInSummary: false,
    dropdownOptions: [],
  });

  // Add field modal state
  const [openAddField, setOpenAddField] = useState(false);

  const [newDropdownOption, setNewDropdownOption] = useState('');
  const [newDropdownOptionError, setNewDropdownOptionError] = useState<string>('');
  const [editDropdownOption, setEditDropdownOption] = useState('');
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
  const [fieldTypes, setFieldTypes] = useState<DataType[]>([]);

  // Drag and drop state for core fields

  // Drag and drop state for optional fields

  // Cross-type drag and drop state
  const [draggedItem, setDraggedItem] = useState<{
    type: 'section' | 'coreField' | 'field';
    id: number | string;
  } | null>(null);
  const [dragOverItem, setDragOverItem] = useState<{
    type: 'section' | 'coreField' | 'field';
    id: number | string;
  } | null>(null);

  // Create a unified order array that tracks the position of all items
  const [itemOrder, setItemOrder] = useState<Array<{ type: 'coreField' | 'section'; id: number | string }>>(() => {
    const coreFieldOrder = coreFields.map(f => ({ type: 'coreField' as const, id: f.id }));
    const sectionOrder = sections.filter(s => !s.isDeleted).map(s => ({ type: 'section' as const, id: s.id ?? '' }));
    return [...coreFieldOrder, ...sectionOrder];
  });

  // Initialize itemOrder only once
  useEffect(() => {
    const coreFieldOrder = coreFields.map(f => ({ type: 'coreField' as const, id: f.id }));
    const sectionOrder = sections.filter(s => !s.isDeleted).map(s => ({ type: 'section' as const, id: s.id ?? '' }));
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

  // Set first field type as default when Add Field modal opens
  useEffect(() => {
    if (openAddField && fieldTypes.length > 0 && !newField.type) {
      const firstFieldTypeId = fieldTypes[0]?.id;
      if (firstFieldTypeId) {
        setNewField(prev => ({ ...prev, type: firstFieldTypeId }));
      }
    }
  }, [openAddField, fieldTypes]);

  // Field menu state
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedField, setSelectedField] = useState<any>(null);
  // Track which field is being edited in the drawer
  // Can be number (for generated fields) or string (for API fields with ULID)
  const [editingFieldIdForDrawer, setEditingFieldIdForDrawer] = useState<number | string | null>(null);
  // Track if edit field is opened from preview fields (true) or fields panel (false)
  const [isEditFromPreviewFields, setIsEditFromPreviewFields] = useState<boolean>(false);

  // Preview field menu state
  const [previewFieldMenuAnchor, setPreviewFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedPreviewField, setSelectedPreviewField] = useState<string | null>(null);

  // Drag and drop state for preview fields
  const [dragOverField, setDragOverField] = useState<any>(null);
  const [dragOverSection, setDragOverSection] = useState<any>(null);
  const [isDraggingRightField, setIsDraggingRightField] = useState(false);
  const [dragStartTime, setDragStartTime] = useState<number | null>(null);

  // Field types from API

  /**
   * Fetches field/data types from the API
   * @remarks
   * - Calls fetchAllDataTypes to get available field types
   * - Maps the data types to the format needed for the dropdown (value, label, icon)
   */
  const FetchFieldTypes = useCallback(async (): Promise<void> => {
    try {
      const dataTypes = await APILocationTypeInstance.fetchAllDataTypes();

      if (dataTypes && Array.isArray(dataTypes)) {
        // Icon mapping for field types
        const iconMap: { [key: string]: any } = {
          alphanumeric: faText,
          text: faText,
          date: faCalendar,
          datetime: faClock,
          time: faClock,
          dropdown: faList,
          image: faImage,
          picture: faImage,
          user: faUser,
          location: faMapMarkerAlt,
          latitude: faGlobe,
          longitude: faGlobe,
          number: faInputNumeric,
          email: faEnvelope,
          phone: faPhone,
          phonenumber: faPhone,
          document: faFile,
        };

        // Map API data types to component format
        const mappedFieldTypes = dataTypes.map((type: any) => {
          const typeName = type.typeName?.toLowerCase() || '';
          const icon = iconMap[typeName] || type.icon || faEdit; // Use existing icon if available, otherwise fallback

          // Normalize display label so the dropdown uses the same wording as the pills
          // Prefer our enum-based display map when the id matches a DataTypeEnum value
          let displayLabel: string = type.displayName || type.typeName || '';
          const numericId = parseInt(String(type.id), 10);
          if (!Number.isNaN(numericId) && DATA_TYPE_ENUM_DISPLAY_MAP[numericId as DataTypeEnum]) {
            displayLabel = DATA_TYPE_ENUM_DISPLAY_MAP[numericId as DataTypeEnum];
          }

          return {
            id: type.id,
            value: type.typeName || '',
            label: displayLabel,
            displayName: displayLabel,
            icon: icon,
            ...type, // Preserve other properties from API
          };
        });

        setFieldTypes(mappedFieldTypes);
      }
    } catch (error: any) {
      console.error('Failed to fetch field types:', error);
      // On error, set empty array to prevent rendering issues
      setFieldTypes([]);
    }
  }, []);

  /**
   * Fetches category data from the API when the component mounts
   * @remarks
   * - Calls getCategoryForLocationType with locationTypeId: 0
   * - On 200 success: Maps the returned categories to chip view format and updates state
   * - Includes error handling and null checks to prevent runtime errors
   */
  const FetchCategoryData = useCallback(async (): Promise<void> => {
    try {
      // Only proceed if locationTypeId is valid
      if (!locationTypeId || locationTypeId === '0' || locationTypeId === '') {
        return;
      }

      // Prevent duplicate calls
      if (isFetchingCategoriesRef.current) {
        return;
      }
      isFetchingCategoriesRef.current = true;

      const categories = await APILocationTypeInstance.getCategoryForLocationType(locationTypeId);

      if (categories && Array.isArray(categories)) {
        setChipViews(categories);
        if (categories.length > 0) {
          // Get category ID from URL first, then fallback to selectedCategoryId state
          const categoryIdFromUrl = searchParams.get('categoryId');
          // Use current selectedCategoryId from state, but prefer URL if available
          const categoryIdToUse = categoryIdFromUrl || selectedCategoryId;

          if (categoryIdToUse && categoryIdToUse !== '0' && categoryIdToUse !== null) {
            // Category ID exists in URL or state, find and set the corresponding chip view name
            const currentCategory = categories.find(cat => cat.id === categoryIdToUse);
            if (currentCategory) {
              // Only update if different to avoid unnecessary re-renders
              setSelectedCategoryId(prev => (prev !== categoryIdToUse ? categoryIdToUse : prev));
              setSelectedChipView(currentCategory.label || currentCategory.name || '');
              // Update URL if not already set
              if (!categoryIdFromUrl) {
                const currentSearchParams = new URLSearchParams(searchParams.toString());
                currentSearchParams.set('categoryId', categoryIdToUse);
                router.replace(`?${currentSearchParams.toString()}`, { scroll: false });
              }
            } else {
              // Category ID from URL doesn't exist, use first category and update URL
              if (categoryIdFromUrl && categoryIdFromUrl !== '0') {
                showSnackbar('warning', `Category with ID "${categoryIdFromUrl}" not found. Selected first available category.`);
              }
              const firstCategory = categories[0];
              setSelectedCategoryId(prev => (prev !== firstCategory?.id ? (firstCategory?.id ?? prev) : prev));
              setSelectedChipView(firstCategory?.label || firstCategory?.name || '');
              const currentSearchParams = new URLSearchParams(searchParams.toString());
              currentSearchParams.set('categoryId', firstCategory?.id || '');
              router.replace(`?${currentSearchParams.toString()}`, { scroll: false });
            }
          } else {
            // No category selected, use first one and update URL
            const firstCategory = categories[0];
            setSelectedCategoryId(prev => (prev !== firstCategory?.id ? (firstCategory?.id ?? prev) : prev));
            setSelectedChipView(firstCategory?.label || firstCategory?.name || '');
            const currentSearchParams = new URLSearchParams(searchParams.toString());
            currentSearchParams.set('categoryId', firstCategory?.id || '');
            router.replace(`?${currentSearchParams.toString()}`, { scroll: false });
          }
        }
      }
    } catch (error: any) {
      console.error('Failed to fetch categories:', error);
    } finally {
      isFetchingCategoriesRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationTypeId, searchParams, router, showSnackbar]);

  /**
   * Fetches category configuration data from the API
   * @remarks
   * - Calls FetchCategoryConfigurationData with the selected category ID
   * - On success: Saves the configuration data to state
   * - Includes error handling to prevent runtime errors
   */
  const FetchCategoryConfigurationData = useCallback(async (): Promise<void> => {
    try {
      setIsDataLoading(true);
      // Only proceed if both locationTypeId and selectedCategoryId are valid
      if (
        !locationTypeId ||
        locationTypeId === '0' ||
        locationTypeId === '' ||
        !selectedCategoryId ||
        selectedCategoryId === '0' ||
        selectedCategoryId === ''
      ) {
        setIsDataLoading(false);
        return;
      }

      const configurationData = await APILocationTypeInstance.FetchCategoryConfigurationData(selectedCategoryId);

      if (configurationData) {
        setCategoryConfigurationData(configurationData);
        categoryConfigurationDataRef.current = configurationData;

        // Set the current draft ID if available
        if (configurationData.draft?.draftId) {
          setCurrentDraftId(configurationData.draft.draftId);
          currentDraftIdRef.current = configurationData.draft.draftId;
        } else {
          setCurrentDraftId('');
          currentDraftIdRef.current = '';
        }

        // Process and map API data to component state
        const { sections: mappedSections, fields: mappedFields, coreFields: mappedCoreFields } = processApiConfigurationData(configurationData);

        // Update state with real API data
        // Always update sections (even if empty, to clear previous data)
        setSections(mappedSections.length > 0 ? mappedSections : initialSections);
        // Set system-defined section as selected if it exists, otherwise first section
        if (mappedSections.length > 0) {
          const systemDefinedSection = mappedSections.find(s => s.isSystemDefined === true);
          setSelectedSection(systemDefinedSection ? (systemDefinedSection.id ?? '') : (mappedSections[0].id ?? ''));
        }

        // Update fields (use mapped fields if available, otherwise keep initial)
        setFields(mappedFields.length > 0 ? mappedFields : (initialFields as Field[]));

        // Update core fields (use mapped core fields if available, otherwise keep initial)
        // Ensure all core fields have sectionId explicitly set for type compatibility
        const coreFieldsToSet: Field[] =
          mappedCoreFields.length > 0 ? mappedCoreFields.map(f => ({ ...f, sectionId: f.sectionId ?? null })) : initialCoreFields;
        setCoreFields(coreFieldsToSet as any);

        // Expand sections that have fields
        const sectionsWithFields = new Set<number | string>();
        // Find and expand the system-defined section (General) if it has core fields or fields
        const systemDefinedSection = mappedSections.find(s => s.isSystemDefined === true);
        if (systemDefinedSection) {
          if (mappedCoreFields.length > 0 || mappedFields.some(f => f.sectionId === systemDefinedSection.id)) {
            sectionsWithFields.add(systemDefinedSection.id ?? '');
          }
        }
        // Expand other sections that have fields
        mappedSections.forEach(section => {
          const hasFields = mappedFields.some(f => f.sectionId === section.id);
          if (hasFields) {
            sectionsWithFields.add(section.id ?? '');
          }
        });
        if (sectionsWithFields.size > 0) {
          setExpandedSections(sectionsWithFields);
        }

        // Store original state for comparison
        originalFieldsRef.current = JSON.parse(JSON.stringify(mappedFields));
        originalSectionsRef.current = JSON.parse(JSON.stringify(mappedSections));
        isInitialLoadRef.current = true;

        // Reset unsaved changes flag after loading data
        setHasUnsavedChanges(false);

        // Mark initial load as complete after a brief delay to ensure state is settled
        setTimeout(() => {
          isInitialLoadRef.current = false;
        }, 200);

        console.log('Category configuration data loaded and mapped:', {
          configurationData,
          mappedSections,
          mappedFields,
          mappedCoreFields,
        });
      }
    } catch (error: any) {
      console.error('Failed to fetch category configuration:', error);
      showSnackbar('error', 'Failed to load category configuration');
    } finally {
      setIsDataLoading(false);
    }
  }, [locationTypeId, selectedCategoryId, showSnackbar]);

  /**
   * Handle chip view change with unsaved changes check
   */
  const handleChipViewChange = useCallback(
    (value: LocationTypeCategory): void => {
      // Check if there are unsaved changes
      if (hasUnsavedChanges) {
        // Store the pending category change
        setPendingCategoryChange(value);
        // Show unsaved changes dialog
        setIsUnsavedChangesDialogOpen(true);
        return;
      }

      // No unsaved changes, proceed with category change
      // Reset draft state immediately to prevent showing stale draft icon
      setCurrentDraftId('');
      currentDraftIdRef.current = '';
      setHasUnsavedChanges(false);

      // Update URL with category ID
      const currentSearchParams = new URLSearchParams(searchParams.toString());
      currentSearchParams.set('categoryId', value.id || '');
      router.replace(`?${currentSearchParams.toString()}`, { scroll: false });

      // Just update the selected category ID - the useEffect will handle loading configuration
      setSelectedCategoryId(value.id ?? null);
      setSelectedChipView(value.label || value.name || '');
      // FetchCategoryConfigurationData will be called automatically by useEffect when selectedCategoryId changes
    },
    [hasUnsavedChanges, router, searchParams]
  );

  /**
   * Handle saving draft changes using the new updateDraftWithConfiguration API
   */
  const triggerDraftChanges = useCallback(
    async (incomingSnackbarPrompt: boolean = true): Promise<string | null> => {
      setIsSavingDraft(true);

      try {
        // If no draft ID exists, we need to create one first using the old API
        // Then we'll update it with the new API
        let draftId = currentDraftIdRef.current;

        // Prepare the data in PublishDraftRequest format
        // Combine coreFields and fields to include all fields when saving
        const allFields = [...coreFields, ...fields];

        const draftRequest: PublishDraftRequest = {
          sections: sections.map((section, sectionIdx) => ({
            id: section.id ? section.id.toString() : null,
            defaultSectionId: section.defaultSectionId ? section.defaultSectionId.toString() : undefined,
            sectionName: section.sectionName || section.displayName || '',
            displayName: section.displayName || section.sectionName || '',
            isActive: section.isActive !== false, // Use section.isActive instead of hardcoded true
            isSystemDefined: section.isSystemDefined || false,
            isRepeatable: section.isRepeatable || false,
            // If section is repeatable, set repeatLimit: use existing value if > 0, otherwise default to 1
            // If not repeatable, explicitly set to 0 (not undefined)
            repeatLimit: section.isRepeatable ? (section.repeatLimit && section.repeatLimit > 0 ? section.repeatLimit : 1) : 0,
            sortOrder: section.sortOrder ?? sectionIdx, // Use section.sortOrder instead of array index
            showOnSummaryPage: section.showOnSummaryPage || false,
            isDeleted: section.isDeleted || false, // Include isDeleted flag
            fields: allFields
              .filter(field => field.sectionId === section.id)
              .map((field, fieldIdx) => ({
                id: field.id ? field.id.toString() : null,
                fieldName: field.label,
                displayName: field.label,
                fieldAlias: field.alias ?? null, // Use null instead of falling back to field.label
                // Use the original dataTypeId from the field (enum value persisted from UI/backend)
                dataTypeId: (field as any).dataTypeId ?? null,
                dropdownGroupId: (field as any).dropdownGroupId ? (field as any).dropdownGroupId.toString() : null, // Add dropdownGroupId at field level
                isRequired: field.mandatory || false,
                isActive: field.isActive !== false, // Use field.isActive instead of || true
                sortOrder: field.order ?? fieldIdx, // Use field.order instead of array index
                showOnSummaryPage: field.showInSummary || false,
                maxDropdownSelections: (field as any).maxDropdownSelections ?? null, // Add maxDropdownSelections
                defaultFieldId: (field as any).defaultFieldId ?? null, // Add defaultFieldId
                isDeleted: (field as any).isDeleted || false, // Include isDeleted flag
                // Conditionally include isCore only when truthy
                ...((field as any).isCore ? { isCore: true } : {}),
                // Conditionally include isSystemDefined only when truthy
                ...((field as any).isSystemDefined ? { isSystemDefined: true } : {}),
                // Conditionally include dropdownGroup only when dropdown options exist
                ...(field.dropdownOptions && field.dropdownOptions.length > 0
                  ? {
                      dropdownGroup: {
                        groupName: `${field.label}_options`,
                        isGlobal: (field as any).dropdownGroupIsGlobal ?? false, // Use stored isGlobal value from API, default to false
                        allowMultiSelect: false,
                        id: (field as any).dropdownGroupId ? (field as any).dropdownGroupId.toString() : null,
                        values: field.dropdownOptions || [],
                      },
                    }
                  : {}),
              })),
          })),
          standaloneFields: fields
            .filter(field => {
              // Standalone fields: sectionId === null AND isActive === false
              // OR fields with isDeleted: true (these should also appear in standaloneFields with isDeleted: false)
              const isStandalone = (field.sectionId === null || field.sectionId === undefined) && field.isActive === false;
              const isDeleted = (field as any).isDeleted === true;
              return isStandalone || isDeleted;
            })
            .map((field, fieldIdx) => ({
              id: field.id ? field.id.toString() : null,
              fieldName: field.label,
              displayName: field.label,
              fieldAlias: field.alias ?? null, // Use null instead of falling back to field.label
              // Use the original dataTypeId from the field (enum value persisted from UI/backend)
              dataTypeId: (field as any).dataTypeId ?? null,
              dropdownGroupId: (field as any).dropdownGroupId ? (field as any).dropdownGroupId.toString() : null, // Add dropdownGroupId at field level
              isRequired: field.mandatory || false,
              isActive: false, // Standalone fields must always be false
              sortOrder: field.order ?? fieldIdx, // Use field.order instead of array index
              showOnSummaryPage: field.showInSummary || false,
              maxDropdownSelections: (field as any).maxDropdownSelections ?? null, // Add maxDropdownSelections
              defaultFieldId: (field as any).defaultFieldId ?? null, // Add defaultFieldId
              // If field has isDeleted: true, set it to false in standaloneFields
              // Otherwise use the field's isDeleted value
              isDeleted: (field as any).isDeleted === true ? false : (field as any).isDeleted || false,
              // Conditionally include isCore only when truthy
              ...((field as any).isCore ? { isCore: true } : {}),
              // Conditionally include isSystemDefined only when truthy
              ...((field as any).isSystemDefined ? { isSystemDefined: true } : {}),
              // Conditionally include dropdownGroup only when dropdown options exist
              ...(field.dropdownOptions && field.dropdownOptions.length > 0
                ? {
                    dropdownGroup: {
                      groupName: `${field.label}_options`,
                      isGlobal: (field as any).dropdownGroupIsGlobal ?? false, // Use stored isGlobal value from API, default to false
                      allowMultiSelect: false,
                      id: (field as any).dropdownGroupId ? (field as any).dropdownGroupId.toString() : null,
                      values: field.dropdownOptions || [],
                    },
                  }
                : {}),
            })),
        };

        if (!draftId || draftId === '') {
          const initialDraft = await APILocationTypeInstance.createConfigurationDraft(locationTypeId, selectedCategoryId ?? undefined, draftRequest);
          draftId = initialDraft?.draftId || null;
          if (!draftId) {
            throw new Error('Failed to create draft');
          }
        }

        // Update the draft with the new API
        const response: DataConfigurationDraftResponse = await APILocationTypeInstance.updateConfigurationDraft(
          draftId,
          selectedCategoryId ?? undefined,
          draftRequest
        );

        // Show success notification if enabled
        if (incomingSnackbarPrompt) {
          showSnackbar('info', 'Draft has been saved.');
        }

        // Update the current draft ID state with the updated draft ID
        const updatedDraftId = response?.draftId || draftId;
        setCurrentDraftId(updatedDraftId);
        currentDraftIdRef.current = updatedDraftId;

        // Update original refs to current state after successful save
        originalFieldsRef.current = JSON.parse(JSON.stringify(fields));
        originalSectionsRef.current = JSON.parse(JSON.stringify(sections));
        setHasUnsavedChanges(false);
        return updatedDraftId;
      } catch (error: any) {
        // Extract error information for proper handling
        let errorData = error?.error || error?.message;

        // Handle different types of HTTP errors with appropriate user feedback
        if (error.status == HttpStatusCode.BadRequest) {
          let errorMessage = 'Bad Request - Invalid data provided';

          // Parse different error message formats from the API response
          if (errorData?.errors && Array.isArray(errorData.errors)) {
            errorMessage = errorData.errors.join(', ');
          } else if (errorData?.message) {
            errorMessage = errorData.message;
          } else if (typeof errorData === 'string') {
            errorMessage = errorData;
          } else if (typeof errorData?.error === 'string') {
            errorMessage = errorData.error;
          }

          showSnackbar('error', errorMessage);
        } else if (error.status == HttpStatusCode.Conflict) {
          const temporaryDraftId = errorData?.data?.draftId;
          setCurrentDraftId(temporaryDraftId);
          currentDraftIdRef.current = temporaryDraftId;

          // Show conflict resolution dialog
          setIsConflictDialogOpen(true);
        } else {
          // Handle any other unexpected errors
          const errorMessage = errorData?.message || 'Unknown error occurred';
          showSnackbar('warning', errorMessage);
        }
        return null;
      } finally {
        setIsSavingDraft(false);
      }
    },
    [locationTypeId, selectedCategoryId, sections, fields, coreFields, showSnackbar]
  );

  /**
   * Validation function to check if configuration is valid before saving
   * Returns { isValid: boolean, errorMessage?: string }
   */
  const validateConfiguration = useCallback((): { isValid: boolean; errorMessage?: string } => {
    // Filter out deleted sections for validation
    const activeSections = sections.filter(section => !section.isDeleted);

    // Check if all sections have names
    const sectionsWithoutNames = activeSections.filter(section => {
      const name = getSectionName(section);
      return !name || name.trim() === '';
    });
    if (sectionsWithoutNames.length > 0) {
      return { isValid: false, errorMessage: 'All sections must have a name.' };
    }

    // Check if all non-system-defined sections have at least one field
    // System-defined section (General) is allowed to be empty
    const nonSystemDefinedSections = activeSections.filter(section => section.isSystemDefined !== true);
    for (const section of nonSystemDefinedSections) {
      // Fields in section have sectionId === section.id (sectionId !== null means field is in form)
      const sectionFields = fields.filter(field => field.sectionId === section.id);
      if (sectionFields.length === 0) {
        // return { isValid: false, errorMessage: `Section "${getSectionName(section)}" must have at least one field before saving.` };
        return {
          isValid: false,
          errorMessage: 'One or more sections do not contain any fields. Please add at least one field or remove the empty section(s) before publishing',
        };
      }
    }

    // Check if all fields have labels
    const fieldsWithoutLabels = fields.filter(field => !field.label || field.label.trim() === '');
    if (fieldsWithoutLabels.length > 0) {
      return { isValid: false, errorMessage: 'All fields must have a name.' };
    }

    // Check if dropdown fields have at least one option
    const dropdownFieldsWithoutOptions = fields.filter(field => field.type === 'Dropdown' && (!field.dropdownOptions || field.dropdownOptions.length === 0));
    if (dropdownFieldsWithoutOptions.length > 0) {
      return { isValid: false, errorMessage: 'All dropdown fields must have at least one option.' };
    }

    return { isValid: true };
  }, [sections, fields]);

  /**
   * Handle publishing the draft using the new publishDraftWithConfiguration API
   */
  const handlePublishDraft = useCallback(async (): Promise<void> => {
    try {
      setIsPublishing(true);

      // Validate configuration before publishing
      const validation = validateConfiguration();
      if (!validation.isValid) {
        // Find and highlight empty sections
        const activeSections = sections.filter(section => !section.isDeleted);
        const nonSystemDefinedSections = activeSections.filter(section => section.isSystemDefined !== true);
        const emptySections = new Set<string | number>();

        for (const section of nonSystemDefinedSections) {
          const sectionFields = fields.filter(field => field.sectionId === section.id);
          if (sectionFields.length === 0) {
            emptySections.add(section.id ?? '');
          }
        }

        setEmptySectionIds(emptySections);
        showSnackbar('error', validation.errorMessage || 'Validation failed');

        // Expand empty sections to make them visible
        if (emptySections.size > 0) {
          setExpandedSections(prev => new Set([...prev, ...Array.from(emptySections)]));
        }

        setIsPublishing(false);
        return;
      }

      // Clear empty section highlights if validation passes
      setEmptySectionIds(new Set());

      // Create or update the draft if needed (even if there are no unsaved changes)
      let draftIdToPublish = currentDraftIdRef.current;
      if (!draftIdToPublish || hasUnsavedChanges) {
        draftIdToPublish = await triggerDraftChanges(false);
      }

      if (!draftIdToPublish) {
        showSnackbar('warning', 'Failed to create draft. Please try again.');
        setIsPublishing(false);
        return;
      }

      // Publish the draft with the new API
      const publishResponse: ConfigurationPublishResponseDTO = await APILocationTypeInstance.publishConfigurationDraft(draftIdToPublish);

      if (publishResponse) {
        showSnackbar('success', `Configuration published successfully. Version ${publishResponse.newVersion || 'N/A'}`);

        // Clear auto-save timer to prevent unwanted save draft calls
        if (autoSaveTimerRef) {
          clearTimeout(autoSaveTimerRef);
          setAutoSaveTimerRef(null);
        }

        setCurrentDraftId('');
        currentDraftIdRef.current = '';
        setHasUnsavedChanges(false);
        // Refresh both category data (to update draft status) and configuration data
        await Promise.all([FetchCategoryData(), FetchCategoryConfigurationData()]);
      }
    } catch (error: any) {
      console.error('Failed to publish draft:', error);
      const errorMessage = error?.error?.message || error?.error?.error || error?.message || error?.error || 'Failed to publish configuration';
      showSnackbar('error', errorMessage);
    } finally {
      setIsPublishing(false);
    }
  }, [
    hasUnsavedChanges,
    triggerDraftChanges,
    showSnackbar,
    FetchCategoryData,
    FetchCategoryConfigurationData,
    selectedCategoryId,
    sections,
    fields,
    autoSaveTimerRef,
    validateConfiguration,
  ]);

  /**
   * Handle category update
   */
  const handleUpdateCategory = useCallback(
    async (categoryId: string, name: string): Promise<void> => {
      try {
        await APILocationTypeInstance.updateLocationCategory(categoryId, {
          name: name,
        });

        showSnackbar('success', 'Category updated successfully');
        await FetchCategoryData();
      } catch (error: any) {
        console.error('Failed to update category:', error);
        showSnackbar('error', 'Failed to update category');
      }
    },
    [FetchCategoryData, showSnackbar]
  );

  /**
   * Handle category deletion
   */
  const handleDeleteCategory = useCallback(
    async (categoryId: string): Promise<void> => {
      try {
        await APILocationTypeInstance.deleteLocationCategory(categoryId);
        showSnackbar('success', 'Category deleted successfully');

        // If the deleted category was selected, switch to another category
        if (selectedCategoryId === categoryId) {
          const remainingCategories = chipViews.filter(c => c.id !== categoryId);
          if (remainingCategories.length > 0) {
            setSelectedCategoryId(remainingCategories[0].id ?? null);
          }
        }

        await FetchCategoryData();
      } catch (error: any) {
        console.error('Failed to delete category:', error);
        showSnackbar('error', 'Failed to delete category');
      }
    },
    [selectedCategoryId, chipViews, FetchCategoryData, showSnackbar]
  );

  /**
   * Handle adding a new category
   */
  const handleAddCategory = useCallback(
    async (name: string): Promise<void> => {
      try {
        const response = await APILocationTypeInstance.addCategoryToLocationType(locationTypeId, {
          name: name,
          description: undefined,
        });

        if (response) {
          showSnackbar('success', 'Category added successfully');
          await FetchCategoryData();

          // Select the newly created category
          if (response.id) {
            // Update URL with new category ID
            const currentSearchParams = new URLSearchParams(searchParams.toString());
            currentSearchParams.set('categoryId', response.id);
            router.replace(`?${currentSearchParams.toString()}`, { scroll: false });

            setSelectedCategoryId(response.id);
          }
        }
      } catch (error: any) {
        console.error('Failed to add category:', error);

        // Handle validation errors
        if (error.status === HttpStatusCode.BadRequest && error.error?.errors) {
          const firstErrorKey = Object.keys(error.error.errors)[0];
          showSnackbar('error', firstErrorKey || 'Failed to add category');
        } else {
          showSnackbar('error', 'Duplicate category already exists.');
        }
      }
    },
    [locationTypeId, FetchCategoryData, showSnackbar, router, searchParams]
  );

  // Fetch field types on component mount
  useEffect(() => {
    FetchFieldTypes();
  }, [FetchFieldTypes]);

  // Fetch category data on component mount
  useEffect(() => {
    FetchCategoryData();
  }, [FetchCategoryData]);

  // Read category ID from URL on mount/refresh and restore selection
  // Only run when URL changes, not when selectedCategoryId or chipViews change
  useEffect(() => {
    const categoryIdFromUrl = searchParams.get('categoryId');
    if (categoryIdFromUrl && categoryIdFromUrl !== '0') {
      // Category ID exists in URL, check if it's different from current selection
      // Find and set the corresponding chip view name if categories are loaded
      if (chipViews.length > 0) {
        const currentCategory = chipViews.find(cat => cat.id === categoryIdFromUrl);
        if (currentCategory) {
          // Only update if different to avoid unnecessary re-renders
          setSelectedCategoryId(prev => (prev !== categoryIdFromUrl ? categoryIdFromUrl : prev));
          setSelectedChipView(currentCategory.label || currentCategory.name || '');
        } else {
          // Category from URL not found in available categories
          showSnackbar('warning', `Category with ID "${categoryIdFromUrl}" not found. Selected first available category.`);
          // Select first category if URL category doesn't exist
          const firstCategory = chipViews[0];
          if (firstCategory) {
            setSelectedCategoryId(prev => (prev !== firstCategory.id ? (firstCategory.id ?? prev) : prev));
            setSelectedChipView(firstCategory.label || firstCategory.name || '');
            // Update URL with first category
            const currentSearchParams = new URLSearchParams(searchParams.toString());
            currentSearchParams.set('categoryId', firstCategory.id || '');
            router.replace(`?${currentSearchParams.toString()}`, { scroll: false });
          }
        }
      }
      // If categories not loaded yet, FetchCategoryData will handle it
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]); // Only run when URL params change

  // Initialize previous chip count ref
  useEffect(() => {
    previousChipCountRef.current = chipViews.length;
  }, []);

  // Fetch category configuration when category changes
  useEffect(() => {
    if (selectedCategoryId && selectedCategoryId !== '0') {
      FetchCategoryConfigurationData();
    }
  }, [selectedCategoryId, FetchCategoryConfigurationData]);

  // Track changes in fields and sections to mark as dirty
  useEffect(() => {
    // Skip while data is actively loading
    if (isDataLoading || !categoryConfigurationData) {
      return;
    }

    const fieldsChanged = JSON.stringify(fields) !== JSON.stringify(originalFieldsRef.current);
    const sectionsChanged = JSON.stringify(sections) !== JSON.stringify(originalSectionsRef.current);

    setHasUnsavedChanges(fieldsChanged || sectionsChanged);
  }, [fields, sections, categoryConfigurationData, isDataLoading]);

  // Auto-save functionality
  useEffect(() => {
    if (hasUnsavedChanges) {
      // Clear existing timer
      if (autoSaveTimerRef) {
        clearTimeout(autoSaveTimerRef);
      }

      // Set new auto-save timer (20 seconds)
      const timer = setTimeout(() => {
        triggerDraftChanges(false);
      }, 20000);

      setAutoSaveTimerRef(timer);
    }

    // Cleanup on unmount
    return () => {
      if (autoSaveTimerRef) {
        clearTimeout(autoSaveTimerRef);
      }
    };
  }, [hasUnsavedChanges, triggerDraftChanges]);

  const handleAddDropdownOption = (isEdit: boolean = false) => {
    if (!isEdit) return;
    const optionText = editDropdownOption.trim();
    if (optionText) {
      // Check for duplicate options (case-insensitive) - compare displayText
      const isDuplicate = (editCustomField.dropdownOptions || []).some(
        existingOption => existingOption?.displayText?.toLowerCase() === optionText.toLowerCase()
      );

      if (isDuplicate) {
        showSnackbar('error', 'This option already exists. Duplicate options are not allowed.');
        return;
      }

      // Create new dropdown option object
      const newOption: DropdownOption = {
        id: uuidv7(), // Generate new ULID for the dropdown option
        value: optionText,
        displayText: optionText,
        sortOrder: editCustomField.dropdownOptions.length,
        isActive: true,
      };

      setEditCustomField({
        ...editCustomField,
        dropdownOptions: [...editCustomField.dropdownOptions, newOption],
      });
      setEditDropdownOption('');
    }
  };

  // Validation function to check for special characters in dropdown options
  const validateDropdownOption = (value: string): { isValid: boolean; error: string } => {
    // Allow only alphanumeric characters and spaces
    // Regex: ^[a-zA-Z0-9\s]*$ - allows letters, numbers, and spaces only
    const specialCharRegex = /[^a-zA-Z0-9\s]/;
    if (specialCharRegex.test(value)) {
      return {
        isValid: false,
        error: 'Special characters are not allowed. Only letters, numbers, and spaces are permitted.',
      };
    }
    return { isValid: true, error: '' };
  };

  // Add field handlers
  const handleAddNewDropdownOption = () => {
    const optionText = newDropdownOption.trim();
    if (optionText) {
      // Validate for special characters
      const validation = validateDropdownOption(optionText);
      if (!validation.isValid) {
        setNewDropdownOptionError(validation.error);
        showSnackbar('error', validation.error);
        return;
      }

      // Clear any previous error
      setNewDropdownOptionError('');

      // Check for duplicate options (case-insensitive) - compare displayText
      const isDuplicate = (newField.dropdownOptions || []).some(existingOption => existingOption?.displayText?.toLowerCase() === optionText.toLowerCase());

      if (isDuplicate) {
        showSnackbar('error', 'This option already exists. Duplicate options are not allowed.');
        return;
      }

      // Create new dropdown option object
      const newOption: DropdownOption = {
        id: uuidv7(), // Generate new ULID for the dropdown option
        value: optionText,
        displayText: optionText,
        sortOrder: newField.dropdownOptions.length,
        isActive: true,
      };

      setNewField({
        ...newField,
        dropdownOptions: [...newField.dropdownOptions, newOption],
      });
      setNewDropdownOption('');
      setNewDropdownOptionError('');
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
        // Update sortOrder for all options
        const reorderedOptions = updatedOptions.map((opt, idx) => ({
          ...opt,
          sortOrder: idx,
        }));
        setNewField({ ...newField, dropdownOptions: reorderedOptions });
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
    if (index !== null && newField.dropdownOptions[index]) {
      setEditingNewDropdownOptionIndex(index);
      setEditingNewDropdownOptionValue(newField.dropdownOptions[index].displayText || '');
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
      const newDisplayText = editingNewDropdownOptionValue.trim();

      // Validate for special characters
      const validation = validateDropdownOption(newDisplayText);
      if (!validation.isValid) {
        showSnackbar('error', validation.error);
        return;
      }

      // Check for duplicate options (case-insensitive), excluding the current index
      const isDuplicate = (newField.dropdownOptions || []).some(
        (existingOption, idx) => idx !== index && existingOption?.displayText?.toLowerCase() === newDisplayText.toLowerCase()
      );

      if (isDuplicate) {
        showSnackbar('error', 'This option already exists. Duplicate options are not allowed.');
        return;
      }

      const updatedOptions = [...newField.dropdownOptions];
      if (updatedOptions[index]) {
        updatedOptions[index] = {
          ...updatedOptions[index],
          displayText: newDisplayText,
          value: newDisplayText, // Update value as well
        };
      }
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
    if (newField.label.trim()) {
      // Check if field type is dropdown using DataTypeEnum
      const isDropdownType = isFieldType(newField.type ?? undefined, DataTypeEnum.Dropdown);

      // Validate dropdown fields must have at least one option
      if (isDropdownType && (!newField.dropdownOptions || newField.dropdownOptions.length === 0)) {
        showSnackbar('error', 'Dropdown fields must have at least one option.');
        return;
      }

      // Generate ULID for new field
      const newFieldId = uuidv7();

      // Map field type ID to display name using DataTypeEnum
      const fieldTypeDisplayName = getFieldTypeDisplayName(newField.type ?? undefined);

      // Generate new dropdownGroupId if field has dropdown options
      const dropdownOptions = isDropdownType ? newField.dropdownOptions || [] : [];
      const newDropdownGroupId = dropdownOptions && dropdownOptions.length > 0 ? uuidv7() : undefined;

      const newFieldData = {
        id: newFieldId,
        label: newField.label,
        alias: newField.label,
        mandatory: newField.required,
        isActive: false, // Newly created fields are always inactive (standalone)
        showInSummary: newField.showInSummary,
        type: fieldTypeDisplayName,
        // Persist the selected data type ULID so we can round-trip it to the API
        dataTypeId: newField.type,
        dropdownOptions: dropdownOptions,
        dropdownGroupId: newDropdownGroupId, // Generate new dropdownGroupId for dropdown fields
        dropdownGroupIsGlobal: false, // New fields default to non-global dropdown groups
        isSystemField: false,
        isPreviewField: false,
        sectionId: null as any, // Newly created fields are standalone (not in any section initially)
        isStandalone: true, // Mark newly created fields as standalone
        order: fields.length, // Use counter for order/sortOrder
      };

      setFields([...fields, newFieldData]);
      setNewField({
        id: '',
        label: '',
        type: null,
        required: false,
        showInSummary: false,
        dropdownOptions: [],
      });
      setNewDropdownOption('');
      setOpenAddField(false);
      showSnackbar('success', 'Field added successfully');
    }
  };

  const handleCancelAddField = () => {
    setNewField({
      id: '',
      label: '',
      type: null,
      required: false,
      showInSummary: false,
      dropdownOptions: [],
    });
    setNewDropdownOption('');
    setNewDropdownOptionError('');
    setOpenAddField(false);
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
    if (index !== null && editCustomField.dropdownOptions[index]) {
      setEditingDropdownOptionIndex(index);
      setEditingDropdownOptionValue(editCustomField.dropdownOptions[index].displayText || '');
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
      const newDisplayText = editingDropdownOptionValue.trim();

      // Check for duplicate options (case-insensitive), excluding the current index
      const isDuplicate = (editCustomField.dropdownOptions || []).some(
        (existingOption, idx) => idx !== index && existingOption?.displayText?.toLowerCase() === newDisplayText.toLowerCase()
      );

      if (isDuplicate) {
        showSnackbar('error', 'This option already exists. Duplicate options are not allowed.');
        return;
      }

      const updatedOptions = [...editCustomField.dropdownOptions];
      if (updatedOptions[index]) {
        updatedOptions[index] = {
          ...updatedOptions[index],
          displayText: newDisplayText,
          value: newDisplayText, // Update value as well
        };
      }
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
        // Update sortOrder for all options
        const reorderedOptions = updatedOptions.map((opt, idx) => ({
          ...opt,
          sortOrder: idx,
        }));
        setEditCustomField({ ...editCustomField, dropdownOptions: reorderedOptions });
      }
    }
    setDraggedDropdownOptionIndex(null);
    setDragOverDropdownOptionIndex(null);
  };

  // Cross-type drag and drop handlers
  const handleCrossDragStart = (e: React.DragEvent, type: 'section' | 'coreField' | 'field', id: number | string) => {
    console.log('Drag start:', { type, id });
    setDraggedItem({ type, id });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${type}-${id}`);
  };

  const handleCrossDragOver = (e: React.DragEvent, type: 'section' | 'coreField' | 'field', id: number | string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    console.log('Drag over:', { type, id, draggedItem });
    setDragOverItem({ type, id });
  };

  const handleCrossDragLeave = () => {
    setDragOverItem(null);
  };

  const handleCrossDrop = (e: React.DragEvent, targetType: 'section' | 'coreField' | 'field', targetId: number | string) => {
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

  // Section handlers
  const handleAddSection = () => {
    if (newSectionName.trim()) {
      // Generate ULID for new section
      const newSectionId = uuidv7();
      const newSection: Section = {
        id: newSectionId,

        displayName: newSectionName, // API property
        sectionName: newSectionName, // API property fallback
        isSelected: true,
        isRepeatable: newSectionRepeatable,
        repeatLimit: newSectionRepeatable ? 1 : undefined, // Set repeatLimit to 1 if repeatable, otherwise undefined
        showOnSummaryPage: newSectionShowInSummary,
        fields: [],
      };

      // Update all existing sections to be unselected and add the new section
      const updatedSections = sections.map(section => ({ ...section, isSelected: false }));
      setSections([...updatedSections, newSection]);
      setSelectedSection(newSectionId);

      // Add new section to expanded sections
      setExpandedSections(prev => new Set([...prev, newSectionId]));

      // Update itemOrder to include the new section
      setItemOrder(prevOrder => [...prevOrder, { type: 'section' as const, id: newSectionId }]);

      setNewSectionName('');
      setNewSectionRepeatable(false);
      setNewSectionShowInSummary(false);
      setShowAddSectionForm(false);

      // Clear any empty section error states since we're adding a new section
      setEmptySectionIds(new Set());
    }
  };

  const handleSelectSection = (sectionId: number | string) => {
    setSections(sections.map(s => ({ ...s, isSelected: s.id === sectionId && !s.isDeleted })));
    setSelectedSection(sectionId);
  };

  const handleEditSection = (sectionId: number | string) => {
    const section = sections.find(s => s.id === sectionId);
    if (section) {
      setEditSectionName(getSectionName(section));
      setEditSectionRepeatable(section.isRepeatable ?? false);
      setEditSectionShowInSummary(section.showOnSummaryPage ?? false);
      setEditingSectionId(sectionId);
    }
  };

  const handleUpdateSection = () => {
    if (editSectionName.trim() && editingSectionId) {
      const updatedSections = sections.map(section =>
        section.id === editingSectionId
          ? {
              ...section,
              name: editSectionName, // Internal component property
              displayName: editSectionName, // API property
              sectionName: editSectionName, // API property fallback
              isRepeatable: editSectionRepeatable,
              // If making section repeatable, set repeatLimit to 1 if not already set or use existing value
              repeatLimit: editSectionRepeatable ? (section.repeatLimit && section.repeatLimit > 0 ? section.repeatLimit : 1) : undefined,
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

  const handleDeleteSection = (sectionId: number | string) => {
    // Find the section to check if it's system-defined
    const sectionToDelete = sections.find(s => s.id === sectionId);

    // Prevent deletion of system-defined sections (e.g., General section)
    if (sectionToDelete?.isSystemDefined === true) {
      showSnackbar('error', 'Cannot delete system-defined section. The General section cannot be removed.');
      return;
    }

    // Move all fields from the deleted section back to standalone (right side)
    setFields(prevFields =>
      prevFields.map(field => {
        if (field.sectionId === sectionId) {
          // Store if field was originally standalone or newly created
          const wasStandalone = field.isStandalone === true;
          return {
            ...field,
            isActive: false, // Make inactive (standalone requirement)
            sectionId: null, // Remove from section (standalone requirement - not in form)
            isStandalone: wasStandalone || true, // Mark as standalone if it was originally standalone or newly created
          };
        }
        return field;
      })
    );

    // Mark the section as deleted instead of removing it
    setSections(prevSections => {
      const updatedSections = prevSections.map(section => (section.id === sectionId ? { ...section, isDeleted: true } : section));

      // Select another section if the deleted one was selected
      if (selectedSection === sectionId) {
        const activeSections = updatedSections.filter(s => !s.isDeleted);
        if (activeSections.length > 0) {
          setSelectedSection(activeSections[0].id ?? '');
        }
      }

      return updatedSections;
    });

    // Update itemOrder to remove the deleted section
    setItemOrder(prevOrder => prevOrder.filter(item => !(item.type === 'section' && item.id === (sectionId ?? ''))));

    // Remove from empty section errors if it was marked as empty
    if (emptySectionIds.has(sectionId)) {
      setEmptySectionIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(sectionId);
        return newSet;
      });
    }

    // Show success message
    showSnackbar('success', 'Section deleted and fields moved back to available fields');
  };

  const handleCloneSection = (sectionId: number | string) => {
    const sectionToClone = sections.find(s => s.id === sectionId);
    if (sectionToClone) {
      // Generate ULID for cloned section
      const newSectionId = uuidv7();
      const sectionName = getSectionName(sectionToClone);

      // Find all fields that belong to the original section
      const fieldsToClone = fields.filter(field => field.sectionId === sectionId);

      // Clone the fields with new IDs and link them to the new section
      const clonedFields = fieldsToClone.map(field => {
        // Deep clone dropdown options if they exist, with new ULIDs for each option
        const clonedDropdownOptions = field.dropdownOptions
          ? field.dropdownOptions.map((option: any) => ({
              ...option,
              id: uuidv7(), // Generate new ULID for each cloned dropdown option
              // Keep value, displayText, sortOrder, and isActive as they are
            }))
          : undefined;

        // Generate new dropdownGroupId if field has dropdown options
        const newDropdownGroupId = clonedDropdownOptions && clonedDropdownOptions.length > 0 ? uuidv7() : undefined;

        return {
          ...field,
          id: uuidv7(), // Generate new ULID for each cloned field
          sectionId: newSectionId, // Link cloned field to new section
          label: `${field.label} (Copy)`, // Append "(Copy)" to field label
          alias: `${field.alias || field.label} (Copy)`, // Append "(Copy)" to field alias
          dropdownOptions: clonedDropdownOptions, // Use cloned dropdown options with new IDs
          dropdownGroupId: newDropdownGroupId, // Generate new dropdownGroupId for cloned dropdownGroup
          dropdownGroupIsGlobal: false, // New dropdown group defaults to non-global
        };
      });

      // Add cloned fields to the fields state array
      setFields(prevFields => [...prevFields, ...clonedFields]);

      // Clone the section
      const clonedSection: Section = {
        ...sectionToClone,
        id: newSectionId,
        displayName: `${sectionName} (Copy)`, // API property
        sectionName: `${sectionName} (Copy)`, // API property fallback
        isSelected: true,
        isSystemDefined: false, // Cloned sections should never be system-defined
        fields: clonedFields, // Reference to cloned fields
      };

      // Update all existing sections to be unselected and add the cloned section
      const updatedSections = sections.map(section => ({ ...section, isSelected: false }));
      setSections([...updatedSections, clonedSection]);
      setSelectedSection(newSectionId);

      // Expand the cloned section to show its fields
      setExpandedSections(prev => new Set([...prev, newSectionId]));

      showSnackbar('success', 'Section cloned successfully');
    }
  };

  const handleSectionMenuOpen = (event: React.MouseEvent<HTMLElement>, sectionId: number | string) => {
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
  const handleToggleSection = (sectionId: number | string) => {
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
  const handleSectionDragStart = (e: React.DragEvent, sectionId: number | string) => {
    setDraggedSectionId(sectionId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `section-${sectionId}`);
  };

  const handleSectionDragOver = (e: React.DragEvent, sectionId: number | string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    // Also handle preview field drag over
    const section = sections.find(s => s.id === sectionId);
    if (section) {
      setDragOverSection(section);
    }
  };

  const handleSectionDragLeave = () => {
    setDragOverSection(null);
  };

  const handleSectionDrop = (e: React.DragEvent, targetSectionId: number | string) => {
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
            return;
          }

          // Check if field is already in preview (sectionId !== null) and just moving sections
          if (draggedField.sectionId !== null && draggedField.sectionId !== targetSectionId) {
            // Move field to different section
            const targetSectionFields = fields.filter(f => f.sectionId === targetSectionId);
            const maxOrder = Math.max(...targetSectionFields.map(f => f.order || 0), -1);

            const updatedFields = fields.map(field => {
              if (field.id === draggedFieldData.id) {
                return {
                  ...field,
                  isActive: true, // Field is active when in a section (no longer standalone)
                  sectionId: targetSectionId, // Field now belongs to a section (still in form)
                  isStandalone: false, // No longer standalone when moved to a section
                  order: maxOrder + 1,
                };
              }
              return field;
            });

            setFields(updatedFields);
            // Clear error state when field is moved to empty section
            if (emptySectionIds.has(targetSectionId)) {
              setEmptySectionIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(targetSectionId);
                return newSet;
              });
            }
            const targetSection = sections.find(s => s.id === targetSectionId);
            showSnackbar('success', `Field moved to ${targetSection?.displayName || 'section'}`);
            setDragOverSection(null);
            return;
          } else if (draggedField.sectionId === null) {
            // Field is from right side (standalone), add it to preview in the target section
            // Mark field as active when moved from standalone to a section
            const targetSectionFields = fields.filter(f => f.sectionId === targetSectionId);
            const maxOrder = Math.max(...targetSectionFields.map(f => f.order || 0), -1);

            const updatedFields = fields.map(field => {
              if (field.id === draggedFieldData.id) {
                return {
                  ...field,
                  isActive: true, // Mark field as active when added to a section (no longer standalone)
                  sectionId: targetSectionId, // Field now belongs to a section (in form)
                  isStandalone: false, // No longer standalone when moved to a section
                  order: maxOrder + 1,
                };
              }
              return field;
            });

            setFields(updatedFields);
            const targetSection = sections.find(s => s.id === targetSectionId);
            showSnackbar('success', `Field added to ${targetSection?.displayName || 'section'}`);
            setDragOverSection(null);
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
    setDragOverSection(null);
  };

  const handleUpdateCustomField = () => {
    if (editingFieldIdForDrawer !== null) {
      // Check if field type is dropdown using DataTypeEnum
      const isDropdown = isFieldType(editCustomField.type, DataTypeEnum.Dropdown);

      // Validate dropdown fields must have at least one option
      if (isDropdown && (!editCustomField.dropdownOptions || editCustomField.dropdownOptions.length === 0)) {
        showSnackbar('error', 'Dropdown fields must have at least one option.');
        return;
      }

      // Map field type ID to display name using DataTypeEnum
      const fieldTypeDisplayName = getFieldTypeDisplayName(editCustomField.type);

      setFields(prevFields =>
        prevFields.map(f =>
          f.id === editingFieldIdForDrawer
            ? {
                ...f,
                label: editCustomField.label,
                alias: editCustomField.label,
                type: fieldTypeDisplayName, // Update field type display name
                // Persist the selected data type ULID on the field so we can round-trip it
                dataTypeId: editCustomField.type,
                showInSummary: !!editCustomField.showInSummary,
                mandatory: !!editCustomField.required,
                dropdownOptions: isDropdown ? editCustomField.dropdownOptions : [],
              }
            : f
        )
      );
    }
    showSnackbar('success', 'Field updated');
    setOpenEditField(false);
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
      // Get the latest field from state to ensure we have the most up-to-date data including dropdownOptions
      const latestField = fields.find(f => f.id === selectedField.id) || selectedField;
      handleDDOptionsOpen(latestField);
    }
    handleFieldMenuClose();
  };

  const handleCloneFieldFromMenu = () => {
    if (selectedField) {
      // Generate ULID for cloned field (not using counter/index)
      const newFieldId = uuidv7();
      // Deep clone dropdown options if they exist, with new ULIDs for each option
      const clonedDropdownOptions = selectedField.dropdownOptions
        ? selectedField.dropdownOptions.map((option: any) => ({
            ...option,
            id: uuidv7(), // Generate new ULID for each cloned dropdown option
            // Keep value, displayText, sortOrder, and isActive as they are
          }))
        : undefined;

      // Generate new dropdownGroupId if field has dropdown options
      const newDropdownGroupId = clonedDropdownOptions && clonedDropdownOptions.length > 0 ? uuidv7() : undefined;

      const clonedField = {
        ...selectedField,
        id: newFieldId,
        label: `${selectedField.label} (Copy)`,
        alias: `${selectedField.alias} (Copy)`,
        order: fields.length, // Set order to the current length
        dropdownOptions: clonedDropdownOptions, // Use cloned dropdown options with new IDs
        dropdownGroupId: newDropdownGroupId, // Generate new dropdownGroupId for cloned dropdownGroup
        dropdownGroupIsGlobal: false, // New dropdown group defaults to non-global
      };
      setFields([...fields, clonedField]);
      showSnackbar('success', 'Field cloned successfully');
    }
    handleFieldMenuClose();
  };

  const handleDeleteFieldFromMenu = () => {
    if (selectedField) {
      setFields(fields.filter(f => f.id !== selectedField.id));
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

  const handleDeletePreviewField = () => {
    if (selectedPreviewField) {
      const field = fields.find(f => f.label === selectedPreviewField);
      if (field) {
        // Keep the original sectionId so the field stays in sections.fields with isDeleted: true
        // Set isActive to false to remove it from preview panel UI
        // Set isDeleted to true so it will be sent with isDeleted: true in sections.fields
        // The field will also be added to standaloneFields with isDeleted: false in the save call
        setFields(fields.map(f => (f.id === field.id ? { ...f, isActive: false, isDeleted: true } : f)));
        showSnackbar('success', 'Field removed from preview panel');
      }
    }
    handlePreviewFieldMenuClose();
  };

  const handleDDOptionsOpen = (field: Field) => {
    // Map field type display name (e.g., 'Dropdown', 'Alphanumeric') to fieldTypes array
    // field.type contains display names like 'Dropdown', 'Alphanumeric', etc.
    const fieldTypeDisplayName = (field as any)?.type || '';

    // Find the matching field type in fieldTypes array by comparing:
    // 1. field.type (display name like 'Dropdown') with fieldTypes.label or fieldTypes.value
    // 2. Or map display name to typeName and find by typeName
    const getFieldTypeNameFromDisplay = (displayName: string) => {
      const typeMap: { [key: string]: string } = {
        Dropdown: 'dropdown',
        Alphanumeric: 'alphanumeric',
        Image: 'image',
        Date: 'date',
        Time: 'time',
        User: 'user',
        Location: 'location',
        Number: 'number',
        Email: 'email',
        Phone: 'phone',
      };
      return typeMap[displayName] || displayName.toLowerCase();
    };

    // Try to find field type by matching label/value first, then by typeName
    const foundFieldType = fieldTypes.find(
      x =>
        x.label?.toLowerCase() === fieldTypeDisplayName.toLowerCase() ||
        x.value?.toLowerCase() === fieldTypeDisplayName.toLowerCase() ||
        x.typeName?.toLowerCase() === getFieldTypeNameFromDisplay(fieldTypeDisplayName).toLowerCase() ||
        x.displayName?.toLowerCase() === fieldTypeDisplayName.toLowerCase()
    );

    // Check if field type is dropdown using DataTypeEnum
    const isDropdown = foundFieldType ? isFieldType(foundFieldType.id, DataTypeEnum.Dropdown) : false;
    // Extract dropdownOptions - handle undefined, null, and array cases
    // dropdownOptions can be undefined (from API mapping) or an array
    const fieldDropdownOptions = (field as any)?.dropdownOptions;
    const dropdownOptions =
      isDropdown && fieldDropdownOptions !== undefined && fieldDropdownOptions !== null
        ? Array.isArray(fieldDropdownOptions)
          ? fieldDropdownOptions
          : []
        : [];

    // Use foundFieldType.id if found, otherwise try to find a default alphanumeric type (Text from enum)
    const defaultAlphanumericType = fieldTypes.find(x => isFieldType(x.id, DataTypeEnum.Text));
    const fieldTypeId = foundFieldType?.id || defaultAlphanumericType?.id || '';

    setEditCustomField({
      id: ((field as any)?.id as unknown as string) || '',
      label: (field as any)?.label || (field as any)?.displayName || '',
      alias: (field as any)?.alias || '',
      type: fieldTypeId, // Use the field type ID instead of typeName
      required: !!(field as any)?.mandatory,
      showInSummary: !!(field as any)?.showInSummary,
      dropdownOptions: dropdownOptions,
    });
    setEditingFieldIdForDrawer(field?.id ?? null);
    setOpenEditField(true);
  };

  // Drag and drop handlers for preview fields
  const handlePreviewFieldDragStart = (e: React.DragEvent, field: any) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify(field));
  };

  const handlePreviewFieldDragEnd = () => {
    setDragOverField(null);
    setDragOverSection(null);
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

    const draggedField = fields.find(f => f.id === draggedFieldData.id);
    if (!draggedField) return;

    // Protect system fields
    if (draggedField.label === 'ID' || draggedField.label === 'Address') {
      if (draggedField.sectionId !== targetField.sectionId) {
        showSnackbar('error', 'ID and Address fields cannot be moved to other sections');
        return;
      }
    }

    // If the dragged field is not yet in preview (sectionId === null) or is from another section
    // Use clean integer ordering by re-indexing all fields in the target section
    if (draggedField.sectionId === null || draggedField.sectionId !== targetField.sectionId) {
      // Get all fields currently in the target section, sorted by order
      const targetSectionFields = fields.filter(f => f.sectionId === targetField.sectionId).sort((a, b) => (a.order || 0) - (b.order || 0));

      // Find the index of the target field in the sorted array
      const targetIndex = targetSectionFields.findIndex(f => f.id === targetField.id);

      // Insert the dragged field after the target field
      const insertIndex = targetIndex + 1;

      // Create the new ordered array with the dragged field inserted
      const reorderedSectionFields = [...targetSectionFields];
      reorderedSectionFields.splice(insertIndex, 0, {
        ...draggedField,
        isActive: true,
        sectionId: targetField.sectionId,
        isStandalone: false,
      });

      // Update all fields with clean integer ordering
      const updatedFields = fields.map(field => {
        // For the dragged field, update its properties and order
        if (field.id === draggedField.id) {
          const newOrder = reorderedSectionFields.findIndex(f => f.id === field.id);
          return {
            ...field,
            isActive: true, // Field is active when added to a section (no longer standalone)
            sectionId: targetField.sectionId, // Field now belongs to a section (in form)
            isStandalone: false, // No longer standalone when moved to a section
            order: newOrder,
          };
        }
        // For other fields in the target section, re-index with clean integers
        if (field.sectionId === targetField.sectionId) {
          const newOrder = reorderedSectionFields.findIndex(f => f.id === field.id);
          return { ...field, order: newOrder };
        }
        return field;
      });

      setFields(updatedFields);
      // Clear error state when field is added to empty section
      if (emptySectionIds.has(targetField.sectionId)) {
        setEmptySectionIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(targetField.sectionId);
          return newSet;
        });
      }
      const targetSection = sections.find(s => s.id === targetField.sectionId);
      showSnackbar('success', `Field added to ${targetSection?.displayName || 'section'}`);
      setDragOverField(null);
      return;
    }

    // Same-section reorder: move dragged item to the position of targetField (insert before target)
    // Get all fields in the section, sorted by order
    const sectionFields = fields
      .filter(f => f.sectionId === targetField.sectionId)
      .sort((a, b) => {
        const orderA = a.order !== undefined ? a.order : 0;
        const orderB = b.order !== undefined ? b.order : 0;
        return orderA - orderB;
      });

    const draggedIndex = sectionFields.findIndex(f => f.id === draggedField.id);
    const targetIndex = sectionFields.findIndex(f => f.id === targetField.id);

    if (draggedIndex === -1 || targetIndex === -1) return;

    // Calculate the new order value for the dragged field
    const targetOrder = targetField.order !== undefined ? targetField.order : targetIndex;
    let newOrder: number;

    if (draggedIndex < targetIndex) {
      // Dragging DOWN: moving from lower index to higher index
      // Place it AFTER the target (since we're moving down, we want it to appear after)
      // Find the next field after target (skip the dragged field if it's the next one)
      let nextFieldIndex = targetIndex + 1;
      // Skip the dragged field if it's right after the target
      if (nextFieldIndex === draggedIndex && nextFieldIndex < sectionFields.length) {
        nextFieldIndex++;
      }

      if (nextFieldIndex < sectionFields.length) {
        // There's a field after the target - place dragged field between target and next
        const nextField = sectionFields[nextFieldIndex];
        const nextOrder = nextField.order !== undefined ? nextField.order : nextFieldIndex;
        // Use a value between target and next (closer to target to place after it)
        newOrder = targetOrder + (nextOrder - targetOrder) / 2;
      } else {
        // Target is last (or dragged field was the last) - place dragged field after it
        newOrder = targetOrder + 1;
      }
    } else {
      // Dragging UP: moving from higher index to lower index
      // Place it BEFORE the target (since we're moving up, we want it to appear before)
      // Find the previous field before target (skip the dragged field if it's the previous one)
      let previousFieldIndex = targetIndex - 1;
      // Skip the dragged field if it's right before the target
      if (previousFieldIndex === draggedIndex && previousFieldIndex >= 0) {
        previousFieldIndex--;
      }

      if (previousFieldIndex >= 0) {
        // There's a field before the target - place dragged field between previous and target
        const previousField = sectionFields[previousFieldIndex];
        const previousOrder = previousField.order !== undefined ? previousField.order : previousFieldIndex;
        // Use a value between previous and target (closer to target to place before it)
        newOrder = previousOrder + (targetOrder - previousOrder) / 2;
      } else {
        // Target is first (or dragged field was the first) - place dragged field before it
        newOrder = targetOrder - 1;
      }
    }

    // Only update the dragged field's order, leave all other fields unchanged
    const updated = fields.map(field => {
      if (field.id === draggedField.id) {
        return { ...field, order: newOrder };
      }
      // Keep all other fields unchanged
      return field;
    });

    setFields(updated);
    showSnackbar('success', 'Field order updated');
    setDragOverField(null);
  };

  const handleShowInFormToggle = (fieldId: number) => {
    setFields((prevFields: any[]) =>
      prevFields.map((field: any) => {
        if (field.id === fieldId) {
          // Only add to preview if not already there (sectionId === null means standalone)
          if (field.sectionId === null) {
            // Always add to the last (newest) non-General section
            let targetSectionId = field.sectionId;

            // Find the last non-General section (newest section) - exclude deleted sections
            const nonGeneralSections = sections.filter(s => s.isSystemDefined !== true && !s.isDeleted);
            if (nonGeneralSections.length > 0) {
              // Get the section with the highest ID (newest)
              const lastSection = nonGeneralSections.reduce((latest, current) => (String(current.id ?? '') > String(latest.id ?? '') ? current : latest));
              targetSectionId = lastSection.id;
            } else {
              // If no non-General section exists, create a default one
              // Generate ULID for new default section
              const newSectionId = uuidv7();
              const defaultSection = {
                id: newSectionId,
                name: 'Default Section',
                isSelected: false,
                isRepeatable: false,
                showInSummary: false,
                fields: [] as any[],
              };
              setSections(prev => [...prev, defaultSection]);
              targetSectionId = newSectionId;
            }

            // Clear error state when field is added to empty section
            if (emptySectionIds.has(targetSectionId)) {
              setEmptySectionIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(targetSectionId);
                return newSet;
              });
            }

            return {
              ...field,
              isActive: true, // Field is active when added to a section (no longer standalone)
              sectionId: targetSectionId, // Field now belongs to a section (in form)
              isStandalone: false, // No longer standalone when moved to a section
              // Set order for the field in the target section
              order: Math.max(...prevFields.filter(f => f.sectionId === targetSectionId).map(f => f.order || 0), -1) + 1,
            };
          }
        }
        return field;
      })
    );
    handleCancelEdit();
  };

  // Toggle required flag for a field in-place
  const handleMandatoryToggle = (fieldId: string | number) => {
    setFields(prevFields => prevFields.map(field => (field.id === fieldId ? { ...field, mandatory: !field.mandatory } : field)));
  };

  const handleMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>, chip: any): void => {
    setAnchorEl(event.currentTarget);
    setEditingChip(chip);
  }, []);

  const handleMenuClose = useCallback((): void => {
    setAnchorEl(null);
    // Only reset states if we're not in edit mode
    if (!editingChipName && editingChipId === null) {
      setEditingChip(null);
    }
  }, [editingChipName, editingChipId]);

  const handleEditChip = useCallback((): void => {
    if (editingChip) {
      console.log('Editing chip:', editingChip);
      // Use the same fallback logic as the display: label || name
      setEditingChipName(editingChip.label || editingChip.name || '');
      setEditingChipId(editingChip.id);
      setAnchorEl(null);
    }
  }, [editingChip]);

  const handleDeleteChip = useCallback(async (): Promise<void> => {
    if (editingChip) {
      await handleDeleteCategory(editingChip.id);
    }
    handleMenuClose();
  }, [editingChip, handleDeleteCategory]);

  const handleSaveEdit = useCallback(async (): Promise<void> => {
    if (editingChipId !== null && editingChipName.trim()) {
      await handleUpdateCategory(editingChipId.toString(), editingChipName);
      setEditingChipId(null);
      setEditingChipName('');
      setEditingChip(null);
      setAnchorEl(null);
    }
  }, [editingChipId, editingChipName, handleUpdateCategory]);

  const handleSaveNew = useCallback(async (): Promise<void> => {
    if (newChipName.trim()) {
      await handleAddCategory(newChipName);
      setNewChipName('');
      setIsAddingNew(false);

      // Auto-scroll when 4th pill is available (count-based check)
      setTimeout(() => {
        if (chipViews.length + 1 >= 4) {
          scrollChipsToEnd();
        }
      }, 150);
    }
  }, [newChipName, handleAddCategory, scrollChipsToEnd, chipViews.length]);

  const handleCancelEdit = useCallback((): void => {
    setEditingChipId(null);
    setEditingChipName('');
    setEditingChip(null);
    setAnchorEl(null);
  }, []);

  const handleCancelNew = useCallback((): void => {
    setNewChipName('');
    setIsAddingNew(false);
  }, []);

  const handleAddNewChip = useCallback((): void => {
    setNewChipName('');
    setIsAddingNew(true);
  }, []);

  return (
    <>
      {/* Chip-style switch buttons */}

      <Grid container spacing={0} mt={'0 !important'}>
        <Grid xl={12} md={12}>
          <Stack direction='row' spacing={2} alignItems='center'>
            <Box
              sx={{
                mt: '0 !important',
                py: 2,
                '&:hover': { '.menu-button': { opacity: 1 } },
              }}
            >
              <Stack direction='row' spacing={0} alignItems='center'>
                <Stack direction='row' spacing={1} alignItems='center' mr={1}>
                  <Tooltip title={isSearchFromsOpen ? 'Close Search' : 'Search Forms'}>
                    <IconButton
                      onClick={() => {
                        if (isSearchFromsOpen) {
                          setSearchValueFroms('');
                          setIsSearchFromsOpen(false);
                        } else {
                          setIsSearchFromsOpen(true);
                        }
                      }}
                      sx={{
                        transition: 'all 0.3s ease-in-out',
                        backgroundColor: isSearchFromsOpen ? 'primary.main' : 'transparent',
                        color: isSearchFromsOpen ? 'white' : 'text.secondary',
                        '&:hover': {
                          backgroundColor: isSearchFromsOpen ? 'primary.dark' : 'transparent',
                          color: isSearchFromsOpen ? 'white' : 'primary.main',
                        },
                      }}
                    >
                      <SvgIcon sx={{ fontSize: '16px' }}>
                        <FontAwesomeIcon icon={faMagnifyingGlass} />
                      </SvgIcon>
                    </IconButton>
                  </Tooltip>
                  {/* {isSearchFromsOpen && ( */}
                  <TextField
                    value={searchValueFroms}
                    onChange={e => setSearchValueFroms(e.target.value)}
                    placeholder='Search Forms'
                    variant='outlined'
                    size='small'
                    sx={{
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      borderRadius: '20px',
                      backgroundColor: 'common.white',
                      transform: isSearchFromsOpen ? 'translateX(0)' : 'translateX(-10px)',
                      '& .MuiInputBase-root': {
                        borderRadius: '20px',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      },
                      '& .MuiInputBase-input': {
                        pt: '6px',
                        pb: '7px',
                        transition: 'opacity 0.3s ease-in-out',
                      },
                      '&.MuiFormControl-root': {
                        pb: 0,
                        width: isSearchFromsOpen ? '220px' : '0px',
                        opacity: isSearchFromsOpen ? 1 : 0,
                        marginLeft: isSearchFromsOpen ? '8px' : '0px !important',
                        overflow: 'hidden',
                        pointerEvents: isSearchFromsOpen ? 'auto' : 'none',
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>
                          <FontAwesomeIcon color='palette.neutral[500]' icon={faMagnifyingGlass} />
                        </InputAdornment>
                      ),
                      endAdornment: searchValueFroms ? (
                        <InputAdornment position='end'>
                          <IconButton
                            onClick={() => setSearchValueFroms('')}
                            sx={{
                              '&:hover': {
                                color: 'primary.main',
                              },
                            }}
                          >
                            <SvgIcon sx={{ fontSize: '16px' }}>
                              <FontAwesomeIcon color='palette.neutral[500]' size='sm' icon={faTimes} />
                            </SvgIcon>
                          </IconButton>
                        </InputAdornment>
                      ) : undefined,
                    }}
                  />
                  {/* )} */}
                </Stack>
                <Stack
                  direction='row'
                  spacing={0}
                  alignItems='center'
                  sx={{
                    width: isSearchFromsOpen
                      ? isLeftPanelOpen
                        ? 'calc(100vw - 664px)'
                        : 'calc(100vw - 448px)'
                      : isLeftPanelOpen
                        ? 'calc(100vw - 436px)'
                        : 'calc(100vw - 220px)',
                    maxWidth: isSearchFromsOpen
                      ? isLeftPanelOpen
                        ? 'calc(100vw - 664px)'
                        : 'calc(100vw - 448px)'
                      : isLeftPanelOpen
                        ? 'calc(100vw - 436px)'
                        : 'calc(100vw - 220px)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    overflowX: filteredChipViews.length > 3 ? 'auto' : 'hidden',
                    overflowY: 'hidden',
                    height: '37px',
                    flexWrap: 'nowrap',
                    scrollBehavior: 'smooth',
                    scrollSnapType: 'x proximity',
                    '&::-webkit-scrollbar': { display: 'none' },
                    scrollbarWidth: 'none',
                    // Smooth scrolling for pills
                    '& > *': {
                      scrollSnapAlign: 'start',
                      minWidth: 'fit-content',
                      flexShrink: 0,
                      transition: 'transform 0.2s ease-out, opacity 0.2s ease-out',
                    },
                  }}
                  ref={chipScrollRef}
                >
                  {filteredChipViews.map((view, index) => (
                    <Box
                      key={view.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        animation: 'slideIn 0.3s ease-out',
                        animationDelay: `${index * 0.05}s`,
                        animationFillMode: 'both',
                        '@keyframes slideIn': {
                          from: {
                            opacity: 0,
                            transform: 'translateX(-10px)',
                          },
                          to: {
                            opacity: 1,
                            transform: 'translateX(0)',
                          },
                        },
                      }}
                    >
                      {editingChipId !== null && editingChipId.toString() === view.id ? (
                        // Inline editing mode
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <TextField
                            value={editingChipName}
                            onChange={e => setEditingChipName(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter' && editingChipName.trim()) {
                                e.preventDefault();
                                handleSaveEdit();
                              } else if (e.key === 'Escape') {
                                e.preventDefault();
                                handleCancelEdit();
                              }
                            }}
                            variant='outlined'
                            size='small'
                            sx={{
                              width: '250px',
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '20px',
                                height: '36px',
                                backgroundColor: 'white',
                                borderColor: 'grey.300',
                              },
                            }}
                            autoFocus
                          />
                          <IconButton size='small' onClick={handleSaveEdit} disabled={!editingChipName.trim()} sx={{ color: 'success.main' }}>
                            <FontAwesomeIcon icon={faCheck} fontSize={16} />
                          </IconButton>
                          <IconButton size='small' onClick={handleCancelEdit} sx={{ color: 'error.main' }}>
                            <FontAwesomeIcon icon={faTimes} fontSize={16} />
                          </IconButton>
                        </Box>
                      ) : (
                        // Normal chip display
                        <>
                          <Chip
                            label={
                              <Stack direction='row' alignItems='center' spacing={0.5}>
                                <Typography variant='body2' sx={{ fontWeight: 500 }}>
                                  {view.label || view.name}
                                </Typography>
                                {view.id &&
                                  /**
                                   * Show Draft / Published icon based on:
                                   * 1. Category-level draft metadata returned from the categories API (view.draft) - primary source
                                   * 2. For selected category only: Use currentDraftId / hasUnsavedChanges only when data is loaded (not loading)
                                   */
                                  (() => {
                                    const hasCategoryDraft =
                                      !!(view as any).draft && !!(((view as any).draft?.hasChanges as boolean) || (view as any).draft?.draftId);
                                    // Only check hasUnsavedChanges/currentDraftId for the selected category when data is loaded
                                    const isSelectedCategory = view.id === selectedCategoryId;
                                    const canUseLocalDraftState = isSelectedCategory && !isDataLoading;
                                    const hasLocalDraft = canUseLocalDraftState && (hasUnsavedChanges || !!currentDraftId);

                                    // Prioritize category draft metadata, fallback to local state only when appropriate
                                    const isDraft = hasCategoryDraft || hasLocalDraft;

                                    return isDraft ? (
                                      <Tooltip placement='top-start' title='Draft'>
                                        <DescriptionOutlinedIcon
                                          sx={{
                                            fontSize: 16,
                                            color: selectedChipView === (view.label || view.name) ? 'common.white' : 'warning.main',
                                          }}
                                        />
                                      </Tooltip>
                                    ) : (
                                      <Tooltip placement='top-start' title='Published'>
                                        <Box
                                          sx={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            color: 'success.main',
                                            '& .MuiSvgIcon-root': {
                                              color: 'success.main',
                                            },
                                          }}
                                        >
                                          <CheckCircleIcon
                                            className='published-status-icon'
                                            sx={{
                                              fontSize: 16,
                                              // Always show published as green, regardless of pill selection state
                                              color: 'success.main',
                                            }}
                                          />
                                        </Box>
                                      </Tooltip>
                                    );
                                  })()}
                              </Stack>
                            }
                            size='small'
                            onClick={() => handleChipViewChange(view)}
                            variant={selectedChipView === (view.label || view.name) ? 'filled' : 'outlined'}
                            icon={
                              view.isDefault ? (
                                <Tooltip placement='top-start' title={'Default category'}>
                                  <HomeOutlined />
                                </Tooltip>
                              ) : undefined
                            }
                            sx={{
                              backgroundColor: selectedChipView === (view.label || view.name) ? 'primary.main' : 'transparent',
                              color: selectedChipView === (view.label || view.name) ? 'white' : 'text.secondary',
                              '& .MuiSvgIcon-root': {
                                color: selectedChipView === (view.label || view.name) ? 'common.white' : 'grey.500',
                                fontSize: '18px',
                                '&.MuiChip-deleteIcon': {
                                  color: selectedChipView === (view.label || view.name) ? 'common.white' : 'grey.500',
                                  mx: 0,
                                },
                              },
                              // Specific override for published icon to always be green - higher specificity
                              '& .MuiSvgIcon-root.published-status-icon': {
                                color: 'success.main',
                              },
                              '& .published-status-icon.MuiSvgIcon-root': {
                                color: 'success.main',
                              },
                              borderColor: selectedChipView === (view.label || view.name) ? 'primary.main' : 'grey.300',
                              '&:hover': {
                                backgroundColor: selectedChipView === (view.label || view.name) ? 'primary.dark' : 'grey.100',
                              },
                              '& .MuiChip-deleteIcon': {
                                '&:hover': {
                                  color: selectedChipView === (view.label || view.name) ? 'common.white' : 'grey.500',
                                },
                              },
                              fontWeight: selectedChipView === (view.label || view.name) ? 600 : 400,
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
                              },
                            }}
                          >
                            <MoreVertIcon fontSize='small' />
                          </IconButton>
                        </>
                      )}
                    </Box>
                  ))}
                  {searchValueFroms && filteredChipViews.length === 0 && (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100%',
                      }}
                    >
                      <Typography variant='h6'>No categories found</Typography>
                    </Box>
                  )}
                  {!searchValueFroms && (
                    <Stack
                      sx={{
                        position: 'sticky',
                        right: 0,
                        zIndex: 1000,
                        backgroundColor: 'background.default',
                      }}
                      ref={addButtonStickyRef}
                    >
                      {isAddingNew ? (
                        // Inline add new chip mode
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                          }}
                        >
                          <TextField
                            value={newChipName}
                            onChange={e => setNewChipName(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter' && newChipName.trim()) {
                                e.preventDefault();
                                handleSaveNew();
                              } else if (e.key === 'Escape') {
                                e.preventDefault();
                                handleCancelNew();
                              }
                            }}
                            variant='outlined'
                            size='small'
                            placeholder='Enter category name'
                            sx={{
                              width: '250px',
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '20px',
                                height: '36px',
                                backgroundColor: 'white',
                                borderColor: 'grey.300',
                              },
                            }}
                            autoFocus
                          />
                          <IconButton size='small' onClick={handleSaveNew} disabled={!newChipName.trim()} sx={{ color: 'success.main' }}>
                            <FontAwesomeIcon icon={faCheck} fontSize={16} />
                          </IconButton>
                          <IconButton size='small' onClick={handleCancelNew} sx={{ color: 'error.main' }}>
                            <FontAwesomeIcon icon={faTimes} fontSize={16} />
                          </IconButton>
                        </Box>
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
                            },
                          }}
                          onClick={handleAddNewChip}
                        >
                          <AddIcon />
                        </IconButton>
                      )}
                    </Stack>
                  )}
                </Stack>
                {filteredChipViews.length > 3 && (canScrollLeft || canScrollRight) && (
                  <Stack direction='row' spacing={1} alignItems='center' ml={1}>
                    <IconButton onClick={scrollChipsLeft} disabled={!canScrollLeft}>
                      <SvgIcon sx={{ fontSize: '16px' }}>
                        <FontAwesomeIcon icon={faChevronLeft} />
                      </SvgIcon>
                    </IconButton>
                    <IconButton onClick={scrollChipsRight} disabled={!canScrollRight}>
                      <SvgIcon sx={{ fontSize: '16px' }}>
                        <FontAwesomeIcon icon={faChevronRight} />
                      </SvgIcon>
                    </IconButton>
                  </Stack>
                )}
              </Stack>
            </Box>
          </Stack>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid xs={12} md={8} lg={8} xl={8}>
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
                      These fields will be filled at the time of location creation
                    </Typography>
                  </Stack>

                  <Stack direction='row' spacing={1}>
                    <Button variant='contained' color='primary' onClick={() => setShowAddSectionForm(true)}>
                      Add Section
                    </Button>
                  </Stack>
                </Stack>
                <Scrollbar
                  sx={{
                    height: { xs: '100%', md: 'calc(100dvh - 344px)' },
                    padding: '16px',
                    marginLeft: '-16px',
                    marginTop: '0 !important',
                    overflowX: 'hidden',
                  }}
                  autoHide={true}
                >
                  {isDataLoading ? (
                    <Stack spacing={2} mt={2}>
                      {[...Array(3)].map((_, index) => (
                        <Card key={index} sx={{ p: 2 }}>
                          <Stack spacing={2}>
                            <Skeleton variant='text' width='40%' height={32} />
                            <Skeleton variant='rectangular' width='100%' height={120} />
                            <Skeleton variant='text' width='60%' height={24} />
                            <Skeleton variant='text' width='80%' height={24} />
                          </Stack>
                        </Card>
                      ))}
                    </Stack>
                  ) : sections.length === 0 && !showAddSectionForm ? (
                    // Empty form builder state
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: '400px',
                        py: 6,
                        px: 4,
                        textAlign: 'center',
                        animation: 'fadeIn 0.5s ease-in',
                        '@keyframes fadeIn': {
                          from: {
                            opacity: 0,
                            transform: 'translateY(20px)',
                          },
                          to: {
                            opacity: 1,
                            transform: 'translateY(0)',
                          },
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 120,
                          height: 120,
                          borderRadius: '50%',
                          backgroundColor: 'primary.50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mb: 3,
                          animation: 'pulse 2s ease-in-out infinite',
                          '@keyframes pulse': {
                            '0%, 100%': {
                              transform: 'scale(1)',
                              opacity: 1,
                            },
                            '50%': {
                              transform: 'scale(1.05)',
                              opacity: 0.9,
                            },
                          },
                        }}
                      >
                        <SvgIcon sx={{ fontSize: 60, color: 'primary.main' }}>
                          <FontAwesomeIcon icon={faPlus} />
                        </SvgIcon>
                      </Box>
                      <Typography
                        variant='h5'
                        sx={{
                          fontWeight: 600,
                          color: 'text.primary',
                          mb: 1,
                        }}
                      >
                        Start Building Your Form
                      </Typography>
                      <Typography
                        variant='body1'
                        sx={{
                          color: 'text.secondary',
                          mb: 4,
                          maxWidth: '500px',
                        }}
                      >
                        Create sections and add fields to build a custom form for your location type. Get started by adding your first section.
                      </Typography>
                      <Button
                        variant='contained'
                        color='primary'
                        size='large'
                        startIcon={<AddIcon />}
                        onClick={() => setShowAddSectionForm(true)}
                        sx={{
                          px: 4,
                          py: 1.5,
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontSize: '1rem',
                          fontWeight: 600,
                          boxShadow: 2,
                          '&:hover': {
                            boxShadow: 4,
                            transform: 'translateY(-2px)',
                            transition: 'all 0.2s ease-in-out',
                          },
                        }}
                      >
                        Add Your First Section
                      </Button>
                    </Box>
                  ) : (
                    <Stack spacing={2}>
                      {/* Add Section Form */}
                      {showAddSectionForm && (
                        <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider', mt: 2 }}>
                          <Stack spacing={2}>
                            <TextField
                              placeholder='Enter section name'
                              label='Section Name'
                              required
                              value={newSectionName}
                              onChange={e => setNewSectionName(e.target.value)}
                              inputProps={{ maxLength: 50 }}
                            />
                            <Typography variant='caption' color='text.secondary'>
                              {newSectionName.length}/50 characters
                            </Typography>
                            <FormControlLabel
                              control={<Checkbox checked={newSectionRepeatable} onChange={e => setNewSectionRepeatable(e.target.checked)} />}
                              label='Repeatable section'
                            />
                            <FormControlLabel
                              disabled={!newSectionRepeatable}
                              control={<Switch checked={newSectionShowInSummary} onChange={e => setNewSectionShowInSummary(e.target.checked)} />}
                              label='Show in Summary'
                            />
                            <Stack direction='row' spacing={1}>
                              <Button
                                variant='outlined'
                                onClick={() => {
                                  setShowAddSectionForm(false);
                                  setNewSectionName('');
                                  setNewSectionRepeatable(false);
                                  setNewSectionShowInSummary(false);
                                }}
                              >
                                Cancel
                              </Button>
                              <Button variant='contained' onClick={handleAddSection} disabled={!newSectionName.trim()}>
                                Add
                              </Button>
                            </Stack>
                          </Stack>
                        </Card>
                      )}
                      {sections
                        .filter(section => !section.isDeleted) // Filter out deleted sections
                        .map(section => {
                          // Compute section fields for rendering
                          // Exclude fields with isDeleted: true from preview panel
                          const sectionFields = fields
                            .filter((field: any) => field.sectionId === section.id && !(field as any).isDeleted)
                            .sort((a: any, b: any) => {
                              const orderA = a.order !== undefined ? a.order : a.id;
                              const orderB = b.order !== undefined ? b.order : b.id;
                              return orderA - orderB;
                            });
                          const isEmptySection = sectionFields.length === 0 && emptySectionIds.has(section.id ?? '');

                          return (
                            <div key={section.id}>
                              {editingSectionId === section.id ? (
                                <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                                  <Stack spacing={2}>
                                    <TextField
                                      placeholder='Enter section name'
                                      label='Section Name'
                                      required
                                      value={editSectionName}
                                      onChange={e => setEditSectionName(e.target.value)}
                                      inputProps={{ maxLength: 50 }}
                                    />
                                    <Typography variant='caption' color='text.secondary'>
                                      {editSectionName.length}/50 characters
                                    </Typography>
                                    <FormControlLabel
                                      control={
                                        <Checkbox
                                          disabled={section.isSystemDefined === true}
                                          checked={editSectionRepeatable}
                                          onChange={e => setEditSectionRepeatable(e.target.checked)}
                                        />
                                      }
                                      label='Repeatable section'
                                    />
                                    <FormControlLabel
                                      disabled={!editSectionRepeatable}
                                      control={<Switch checked={editSectionShowInSummary} onChange={e => setEditSectionShowInSummary(e.target.checked)} />}
                                      label='Show in Summary'
                                    />
                                    <Stack direction='row' spacing={1}>
                                      <Button variant='outlined' onClick={handleCancelEditSection}>
                                        Cancel
                                      </Button>
                                      <Button variant='contained' onClick={handleUpdateSection} disabled={!editSectionName.trim()}>
                                        Update
                                      </Button>
                                    </Stack>
                                  </Stack>
                                </Card>
                              ) : (
                                <Card
                                  onDragOver={e => {
                                    handleCrossDragOver(e, 'section', section.id ?? '');
                                    handleSectionDragOver(e, section.id ?? '');
                                  }}
                                  onDragLeave={e => {
                                    handleCrossDragLeave();
                                    handleSectionDragLeave();
                                  }}
                                  onDrop={e => {
                                    // Prefer handling field drops directly (supports multiple MIME types)
                                    let handled = false;
                                    try {
                                      let data = e.dataTransfer.getData('application/json');
                                      if (!data) data = e.dataTransfer.getData('text/plain');
                                      const draggedFieldData = JSON.parse(data || '{}');
                                      if (draggedFieldData && draggedFieldData.id) {
                                        handleSectionDrop(e, section.id ?? '');
                                        handled = true;
                                        // Clear error state when field is added
                                        if (emptySectionIds.has(section.id ?? '')) {
                                          setEmptySectionIds(prev => {
                                            const newSet = new Set(prev);
                                            newSet.delete(section.id ?? '');
                                            return newSet;
                                          });
                                        }
                                      }
                                    } catch (_) {}
                                    if (!handled) {
                                      handleCrossDrop(e, 'section', section.id ?? '');
                                    }
                                  }}
                                  {...(section.isSystemDefined !== true && {
                                    draggable: true,
                                    onDragStart: (e: any) => handleCrossDragStart(e, 'section', section.id ?? ''),
                                  })}
                                  sx={{
                                    px: 2,
                                    py: 1.25,
                                    opacity: section.isSystemDefined !== true && draggedItem?.type === 'section' && draggedItem?.id === section.id ? 0.5 : 1,
                                    transform:
                                      section.isSystemDefined !== true && dragOverItem?.type === 'section' && dragOverItem?.id === section.id
                                        ? 'scale(1.02)'
                                        : 'scale(1)',
                                    border: emptySectionIds.has(section.id ?? '')
                                      ? '2px solid'
                                      : dragOverSection?.id === section.id
                                        ? '2px dashed'
                                        : '1px solid',
                                    borderColor: emptySectionIds.has(section.id ?? '')
                                      ? 'error.main'
                                      : dragOverSection?.id === section.id
                                        ? 'primary.main'
                                        : 'divider',
                                    backgroundColor: emptySectionIds.has(section.id ?? '')
                                      ? 'error.50'
                                      : dragOverSection?.id === section.id
                                        ? 'primary.50'
                                        : 'background.paper',
                                    transition: 'all 0.2s ease-in-out',
                                    cursor: section.isSystemDefined !== true ? 'grab' : draggedItem ? 'copy' : 'default',
                                    '&:active':
                                      section.isSystemDefined !== true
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
                                  onClick={() => handleSelectSection(section.id ?? '')}
                                >
                                  <Stack direction='row' justifyContent='space-between' alignItems='center'>
                                    <Stack direction='row' alignItems='center' spacing={1} sx={{ width: '96%' }}>
                                      <Stack sx={{ width: '90%' }} spacing={1} direction='row' alignItems='center'>
                                        <IconButton size='small' onClick={() => handleToggleSection(section.id ?? '')}>
                                          <FontAwesomeIcon icon={!expandedSections.has(section.id ?? '') ? faChevronRight : faChevronDown} />
                                        </IconButton>
                                        <Typography
                                          variant='h6'
                                          sx={{
                                            fontWeight: 600,
                                          }}
                                        >
                                          {getSectionName(section)}
                                        </Typography>
                                        {section.isRepeatable && (
                                          <Chip
                                            label='Repeatable'
                                            size='small'
                                            color='info'
                                            variant='outlined'
                                            sx={{
                                              fontSize: '0.75rem',
                                              height: '20px',
                                              /* color: '#6e0028', */
                                            }}
                                          />
                                        )}
                                        {section.showOnSummaryPage && (
                                          <Chip
                                            label='Show in Summary'
                                            size='small'
                                            color='info'
                                            variant='outlined'
                                            sx={{
                                              fontSize: '0.75rem',
                                              height: '20px',
                                              /* color: '#6e0028', */
                                            }}
                                          />
                                        )}
                                      </Stack>
                                    </Stack>
                                    <Stack direction='row' alignItems='center' gap={1}>
                                      <Chip label='Section' size='small' color='warning' variant='outlined' sx={{ fontSize: '0.75rem', height: '20px' }} />
                                      <IconButton
                                        size='small'
                                        className='actions-container'
                                        onClick={e => handleSectionMenuOpen(e, section.id ?? '')}
                                        sx={{ color: 'text.secondary' }}
                                      >
                                        <FontAwesomeIcon icon={faEllipsisVertical} />
                                      </IconButton>
                                    </Stack>
                                  </Stack>
                                </Card>
                              )}

                              {/* Show preview fields for each section */}
                              {section.isSystemDefined !== true && expandedSections.has(section.id ?? '') && sectionFields.length > 0 && (
                                <Stack spacing={1} sx={{ mt: 1, ml: 6.5 }}>
                                  {sectionFields.map((field: any) => (
                                    <Card
                                      key={field.id}
                                      draggable
                                      onDragStart={e => handlePreviewFieldDragStart(e, field)}
                                      onDragEnd={handlePreviewFieldDragEnd}
                                      onDragOver={e => handlePreviewFieldDragOver(e, field)}
                                      onDragLeave={handlePreviewFieldDragLeave}
                                      onDrop={e => handlePreviewFieldDrop(e, field)}
                                      sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        border: dragOverField?.id === field.id ? '2px dashed' : '1px solid',
                                        borderColor: dragOverField?.id === field.id ? 'primary.main' : 'divider',
                                        opacity: 1,
                                        transition: 'all 0.2s ease-in-out',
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
                                      }}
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
                                            <Chip
                                              label={field.type}
                                              size='small'
                                              color='primary'
                                              variant='outlined'
                                              sx={{
                                                fontSize: '0.75rem',
                                                height: '20px',
                                              }}
                                            />
                                            {field.showInSummary && (
                                              <Chip
                                                label='Show in Summary'
                                                size='small'
                                                color='info'
                                                variant='outlined'
                                                sx={{
                                                  fontSize: '0.75rem',
                                                  height: '20px',
                                                  /* color: '#6e0028', */
                                                }}
                                              />
                                            )}
                                          </Stack>
                                        </Stack>
                                        <Stack direction='row' alignItems='center' gap={1}>
                                          <FormControlLabel control={<Checkbox />} label='Required' sx={{ marginRight: 0 }} />

                                          {/* <FormControlLabel
                                          control={<Switch />}
                                          label="Show in Summary"
                                        /> */}
                                          <IconButton
                                            size='small'
                                            onClick={e => {
                                              e.stopPropagation();
                                              handlePreviewFieldMenuOpen(e, field.label);
                                            }}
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
                                      </Box>
                                    </Card>
                                  ))}
                                </Stack>
                              )}

                              {/* Show individual fields for Core Fields section (system-defined section) */}
                              {section.isSystemDefined === true && expandedSections.has(section.id ?? '') && (
                                <Stack spacing={1} sx={{ mt: 1, ml: 6.5 }}>
                                  {/* Show core fields (ID and Address) and other fields in General section */}
                                  {/* Combine coreFields and fields that belong to this section */}
                                  {/* Exclude fields with isDeleted: true from preview panel */}
                                  {[...coreFields, ...fields]
                                    .filter((field: any) => field.sectionId === section.id && !(field as any).isDeleted)
                                    .sort((a: any, b: any) => {
                                      // Sort by order property, with fallback to id for fields without order
                                      const orderA = a.order !== undefined ? a.order : a.id;
                                      const orderB = b.order !== undefined ? b.order : b.id;
                                      return orderA - orderB;
                                    })
                                    .map(field => {
                                      // Check if field should be disabled (isCore is true and isConfigurable is false)
                                      const isDisabled = field.isCore === true && field.isConfigurable === false;

                                      return (
                                        <Card
                                          key={field.id}
                                          draggable={!isDisabled}
                                          onDragStart={isDisabled ? undefined : e => handlePreviewFieldDragStart(e, field)}
                                          onDragOver={isDisabled ? undefined : e => handlePreviewFieldDragOver(e, field)}
                                          onDragLeave={isDisabled ? undefined : handlePreviewFieldDragLeave}
                                          onDrop={isDisabled ? undefined : e => handlePreviewFieldDrop(e, field)}
                                          sx={theme => ({
                                            display: 'flex',
                                            flexDirection: 'column',
                                            backgroundColor: isDisabled ? (theme.palette.mode === 'dark' ? 'neutral.900' : 'grey.50') : 'background.paper',
                                            border: dragOverField?.id === field.id ? '2px dashed' : '1px solid',
                                            borderColor: dragOverField?.id === field.id ? 'primary.main' : isDisabled ? 'grey.300' : 'divider',
                                            opacity: isDisabled ? 0.6 : draggedItem?.type === 'field' && draggedItem?.id === field.id ? 0.5 : 1,
                                            transform: dragOverField?.id === field.id ? 'scale(1.02)' : 'scale(1)',
                                            transition: 'all 0.2s ease-in-out',
                                            cursor: isDisabled ? 'not-allowed' : 'grab',
                                            '&:active': {
                                              cursor: isDisabled ? 'not-allowed' : 'grabbing',
                                            },
                                            '&:hover': {
                                              '.hover-button': {
                                                opacity: isDisabled ? 0 : 1,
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
                                                    color: isDisabled ? 'text.disabled' : 'text.primary',
                                                  }}
                                                >
                                                  {field.label}
                                                </Typography>
                                                <Chip
                                                  label={field.type}
                                                  size='small'
                                                  color='primary'
                                                  variant='outlined'
                                                  sx={{
                                                    fontSize: '0.75rem',
                                                    height: '20px',
                                                    opacity: isDisabled ? 0.6 : 1,
                                                    borderColor: isDisabled ? 'grey.400' : undefined,
                                                    color: isDisabled ? 'text.disabled' : undefined,
                                                  }}
                                                />
                                                {field.showInSummary && (
                                                  <Chip
                                                    label='Show in Summary'
                                                    size='small'
                                                    color='info'
                                                    variant='outlined'
                                                    sx={{
                                                      fontSize: '0.75rem',
                                                      height: '20px',
                                                      opacity: isDisabled ? 0.6 : 1,
                                                    }}
                                                  />
                                                )}
                                              </Stack>
                                            </Stack>
                                            <Stack direction='row' alignItems='center' gap={1}>
                                              <FormControlLabel
                                                control={
                                                  <Checkbox
                                                    disabled={isDisabled}
                                                    checked={field.mandatory || false}
                                                    onChange={() => handleMandatoryToggle(field.id)}
                                                  />
                                                }
                                                label='Required'
                                                sx={{
                                                  marginRight: 0,
                                                  '& .MuiFormControlLabel-label': {
                                                    color: isDisabled ? 'text.disabled' : 'text.primary',
                                                  },
                                                }}
                                              />
                                              {/* Hide menu button if section is system-defined and field is not configurable */}
                                              {
                                                <IconButton
                                                  size='small'
                                                  disabled={isDisabled}
                                                  onClick={e => {
                                                    e.stopPropagation();
                                                    if (!isDisabled) {
                                                      handlePreviewFieldMenuOpen(e, field.label);
                                                    }
                                                  }}
                                                  className='hover-button'
                                                  sx={{
                                                    opacity: isDisabled ? 0 : 0,
                                                    transition: 'opacity 0.3s ease-in-out',
                                                    color: 'text.secondary',
                                                    '&:hover': {
                                                      color: 'primary.main',
                                                      backgroundColor: 'primary.50',
                                                    },
                                                    '&.Mui-disabled': {
                                                      opacity: 0,
                                                    },
                                                  }}
                                                >
                                                  <MoreVertIcon fontSize='small' />
                                                </IconButton>
                                              }
                                            </Stack>
                                          </Box>
                                        </Card>
                                      );
                                    })}
                                </Stack>
                              )}
                            </div>
                          );
                        })}
                    </Stack>
                  )}
                </Scrollbar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} md={4} lg={4} xl={4}>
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
                  <Button variant='contained' color='primary' onClick={() => setOpenAddField(true)}>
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
                    height: { xs: '100%', md: 'calc(100dvh - 400px)' },
                    padding: '16px',
                    marginLeft: '-16px',
                    marginTop: '0 !important',
                    overflowX: 'hidden',
                  }}
                  autoHide={true}
                >
                  {isDataLoading ? (
                    <Stack spacing={2} mt={2}>
                      {[...Array(6)].map((_, index) => (
                        <Card key={index} sx={{ p: 2 }}>
                          <Stack direction='row' spacing={2} alignItems='center'>
                            <Skeleton variant='circular' width={40} height={40} />
                            <Stack flex={1} spacing={1}>
                              <Skeleton variant='text' width='70%' height={20} />
                              <Skeleton variant='text' width='50%' height={16} />
                            </Stack>
                          </Stack>
                        </Card>
                      ))}
                    </Stack>
                  ) : (
                    <Grid container spacing={2} flex={1}>
                      <Grid xs={12} display='grid' gridTemplateColumns='repeat(1, 1fr)' gap={2}>
                        {availableFields.length === 0 ? (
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
                          availableFields.map(field => (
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
                                    </Stack>

                                    <Stack direction='row' alignItems='center' gap={1}>
                                      <Chip label={field.type} size='small' color='primary' variant='outlined' />
                                    </Stack>
                                  </Stack>
                                  <Stack direction='row' gap={1} alignItems='center'>
                                    {field.isSystemField ? (
                                      <Chip
                                        label='System'
                                        size='small'
                                        color='primary'
                                        variant='outlined'
                                        sx={{
                                          fontSize: '0.75rem',
                                          height: '20px',
                                        }}
                                      />
                                    ) : (
                                      <Chip
                                        label='Custom'
                                        size='small'
                                        color='info'
                                        variant='outlined'
                                        sx={{
                                          fontSize: '0.75rem',
                                          height: '20px',
                                        }}
                                      />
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
                          ))
                        )}
                      </Grid>
                    </Grid>
                  )}
                </Scrollbar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {
        <Grid container spacing={0} mt={'16px !important'}>
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2} direction='row'>
              <Button
                variant='text'
                color='inherit'
                onClick={() => {
                  router.push(paths.dashboard.configuration.location.index);
                }}
              >
                Cancel
              </Button>

              <Button
                variant='outlined'
                color='primary'
                onClick={() => {
                  triggerDraftChanges(true);
                }}
                disabled={!hasUnsavedChanges || isSavingDraft || isPublishing || emptySectionIds.size > 0}
              >
                {isSavingDraft ? 'Saving...' : 'Save Draft'}
              </Button>
              <Button
                variant='contained'
                color='success'
                onClick={handlePublishDraft}
                disabled={!currentDraftId || isSavingDraft || isPublishing || emptySectionIds.size > 0}
              >
                {isPublishing ? 'Publishing...' : 'Publish'}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      }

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
        {chipViews.length > 1 && (
          <MenuItem onClick={handleDeleteChip} sx={{ color: 'error.main' }}>
            <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
            Delete
          </MenuItem>
        )}
      </Menu>

      <CustomDrawer
        isOpen={openEditField}
        onClose={() => setOpenEditField(false)}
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
                        const newTypeId = e.target.value as string;
                        // Check if field type is dropdown using DataTypeEnum
                        const isDropdownType = isFieldType(newTypeId, DataTypeEnum.Dropdown);
                        // Initialize dropdownOptions array if switching to dropdown type and it doesn't exist
                        const updatedDropdownOptions =
                          isDropdownType && !editCustomField.dropdownOptions
                            ? []
                            : !isDropdownType
                              ? [] // Clear dropdownOptions if switching away from dropdown
                              : editCustomField.dropdownOptions || [];

                        setEditCustomField({
                          ...editCustomField,
                          id: editCustomField.id,
                          type: newTypeId,
                          dropdownOptions: updatedDropdownOptions,
                        });
                      }}
                      displayEmpty
                    >
                      {fieldTypes.map(type => (
                        <MenuItem key={type.id} value={type.id}>
                          <Stack direction='row' alignItems='center' spacing={1}>
                            <FontAwesomeIcon icon={type.icon as IconProp} />
                            <Typography>{type.displayName || type.label}</Typography>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                {isEditFromPreviewFields && (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={editCustomField.showInSummary}
                        onChange={e =>
                          setEditCustomField({
                            ...editCustomField,
                            id: editCustomField.id,
                            showInSummary: e.target.checked,
                          })
                        }
                      />
                    }
                    label='Show in Summary'
                  />
                )}

                {isFieldType(editCustomField.type, DataTypeEnum.Dropdown) && (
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
                      <Box pr={1.25} display='flex' flexDirection='column' gap={2}>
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
                              autoFocus
                              value={editingDropdownOptionIndex === index ? editingDropdownOptionValue : option.displayText || ''}
                              disabled={editingDropdownOptionIndex !== index}
                              onKeyDown={e => {
                                if (editingDropdownOptionIndex === index) {
                                  if (e.key === 'Enter' && editingDropdownOptionValue.trim()) {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleUpdateDropdownOption();
                                  } else if (e.key === 'Escape') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleCancelEditDropdownOption();
                                  }
                                }
                              }}
                              onChange={e => {
                                if (editingDropdownOptionIndex === index) {
                                  setEditingDropdownOptionValue(e.target.value);
                                } else {
                                  const newValue = e.target.value.trim();
                                  // Check for duplicate options (case-insensitive), excluding the current index
                                  if (newValue) {
                                    const isDuplicate = (editCustomField.dropdownOptions || []).some(
                                      (existingOption, idx) => idx !== index && existingOption?.displayText?.toLowerCase() === newValue.toLowerCase()
                                    );

                                    if (isDuplicate) {
                                      showSnackbar('error', 'This option already exists. Duplicate options are not allowed.');
                                      return;
                                    }
                                  }

                                  const updatedOptions = [...editCustomField.dropdownOptions];
                                  if (updatedOptions[index]) {
                                    updatedOptions[index] = {
                                      ...updatedOptions[index],
                                      displayText: e.target.value,
                                      value: e.target.value,
                                    };
                                  }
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
                      </Box>
                    </Stack>
                  </Box>
                )}

                {editCustomField.type === 'image' && (
                  <Box>
                    <FormControl fullWidth variant='filled'>
                      <InputLabel id='source-label'>Source</InputLabel>
                      <Select
                        labelId='source-label'
                        placeholder='Select Source'
                        value={source}
                        onChange={e => setSource(e.target.value as string)}
                        displayEmpty
                      >
                        <MenuItem value='gallery'>Gallery</MenuItem>
                        <MenuItem value='camera'>Camera</MenuItem>
                        <MenuItem value='both'>Both</MenuItem>
                      </Select>
                    </FormControl>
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
                disabled={
                  !editCustomField.label.trim() ||
                  (isFieldType(editCustomField.type, DataTypeEnum.Dropdown) &&
                    (!editCustomField.dropdownOptions || editCustomField.dropdownOptions.length === 0))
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
          setNewField({
            id: '',
            label: '',
            type: null,
            required: false,
            showInSummary: false,
            dropdownOptions: [],
          });
          setNewDropdownOption('');
          setNewDropdownOptionError('');
          setOpenAddField(false);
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
                    onChange={e => setNewField({ ...newField, label: e.target.value })}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && newField.label.trim() && newField.type) {
                        // Check if dropdown field has at least one option
                        const isDropdownType = isFieldType(newField.type, DataTypeEnum.Dropdown);
                        if (isDropdownType && (!newField.dropdownOptions || newField.dropdownOptions.length === 0)) {
                          return; // Don't submit if dropdown field has no options
                        }
                        e.preventDefault();
                        handleAddField();
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        handleCancelAddField();
                      }
                    }}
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
                        const newTypeId = e.target.value as string;
                        // Check if field type is dropdown using DataTypeEnum
                        const isDropdownType = isFieldType(newTypeId, DataTypeEnum.Dropdown);
                        // Initialize dropdownOptions array if switching to dropdown type and it doesn't exist
                        const updatedDropdownOptions =
                          isDropdownType && !newField.dropdownOptions
                            ? []
                            : !isDropdownType
                              ? [] // Clear dropdownOptions if switching away from dropdown
                              : newField.dropdownOptions || [];
                        setNewField({ ...newField, type: newTypeId, dropdownOptions: updatedDropdownOptions });
                      }}
                      displayEmpty
                    >
                      {fieldTypes.map(type => (
                        <MenuItem key={type.id} value={type.id}>
                          <Stack direction='row' alignItems='center' spacing={1}>
                            <FontAwesomeIcon icon={type.icon as IconProp} />
                            <Typography>{type.label}</Typography>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                {isFieldType(newField.type ?? undefined, DataTypeEnum.Dropdown) && (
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
                            error={!!newDropdownOptionError}
                            helperText={newDropdownOptionError || `${newDropdownOption.length}/50 characters`}
                            onChange={e => {
                              const value = e.target.value;
                              setNewDropdownOption(value);

                              // Validate for special characters
                              if (value.trim()) {
                                const validation = validateDropdownOption(value);
                                if (!validation.isValid) {
                                  setNewDropdownOptionError(validation.error);
                                } else {
                                  setNewDropdownOptionError('');
                                }
                              } else {
                                setNewDropdownOptionError('');
                              }
                            }}
                            onKeyPress={e => {
                              if (e.key === 'Enter' && newDropdownOption.trim() && !newDropdownOptionError) {
                                handleAddNewDropdownOption();
                              }
                            }}
                          />
                        </Stack>

                        <Button
                          sx={{ mt: '8px !important' }}
                          variant='contained'
                          onClick={handleAddNewDropdownOption}
                          disabled={!newDropdownOption.trim() || !!newDropdownOptionError}
                        >
                          Add
                        </Button>
                      </Stack>
                      <Box pr={1.25} display='flex' flexDirection='column' gap={2}>
                        {newField.dropdownOptions.map((option, index) => (
                          <Stack
                            key={index}
                            direction='row'
                            alignItems='center'
                            spacing={1}
                            onDragOver={newField.dropdownOptions.length > 1 ? e => handleNewDropdownOptionDragOver(e, index) : undefined}
                            onDragLeave={newField.dropdownOptions.length > 1 ? handleNewDropdownOptionDragLeave : undefined}
                            onDrop={newField.dropdownOptions.length > 1 ? e => handleNewDropdownOptionDrop(e, index) : undefined}
                            sx={{
                              opacity: newField.dropdownOptions.length > 1 && draggedNewDropdownOptionIndex === index ? 0.5 : 1,
                              transform: newField.dropdownOptions.length > 1 && dragOverNewDropdownOptionIndex === index ? 'scale(1.02)' : 'scale(1)',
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
                                onDragStart={e => handleNewDropdownOptionDragStart(e, index)}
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
                              autoFocus
                              fullWidth
                              value={editingNewDropdownOptionIndex === index ? editingNewDropdownOptionValue : option.displayText || ''}
                              disabled={editingNewDropdownOptionIndex !== index}
                              onKeyDown={e => {
                                if (editingNewDropdownOptionIndex === index) {
                                  if (e.key === 'Enter' && editingNewDropdownOptionValue.trim()) {
                                    // Validate before allowing submission
                                    const validation = validateDropdownOption(editingNewDropdownOptionValue.trim());
                                    if (!validation.isValid) {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      showSnackbar('error', validation.error);
                                      return;
                                    }
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleUpdateNewDropdownOption();
                                  } else if (e.key === 'Escape') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleCancelEditNewDropdownOption();
                                  }
                                }
                              }}
                              onChange={e => {
                                if (editingNewDropdownOptionIndex === index) {
                                  const value = e.target.value;
                                  setEditingNewDropdownOptionValue(value);

                                  // Validate for special characters in real-time
                                  if (value.trim()) {
                                    const validation = validateDropdownOption(value);
                                    if (!validation.isValid) {
                                      // Show error but allow typing to continue
                                      // Error will be shown when user tries to save
                                    }
                                  }
                                } else {
                                  const newValue = e.target.value.trim();

                                  // Validate for special characters
                                  if (newValue) {
                                    const validation = validateDropdownOption(newValue);
                                    if (!validation.isValid) {
                                      showSnackbar('error', validation.error);
                                      return;
                                    }

                                    // Check for duplicate options (case-insensitive), excluding the current index
                                    const isDuplicate = (newField.dropdownOptions || []).some(
                                      (existingOption, idx) => idx !== index && existingOption?.displayText?.toLowerCase() === newValue.toLowerCase()
                                    );

                                    if (isDuplicate) {
                                      showSnackbar('error', 'This option already exists. Duplicate options are not allowed.');
                                      return;
                                    }
                                  }

                                  const updatedOptions = [...newField.dropdownOptions];
                                  if (updatedOptions[index]) {
                                    updatedOptions[index] = {
                                      ...updatedOptions[index],
                                      displayText: e.target.value,
                                      value: e.target.value,
                                    };
                                  }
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
                            {editingNewDropdownOptionIndex === index ? (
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
                              <IconButton size='small' onClick={e => handleNewDropdownOptionMenuOpen(e, index, true)} sx={{ color: 'text.secondary' }}>
                                <FontAwesomeIcon icon={faEllipsisVertical} />
                              </IconButton>
                            )}
                          </Stack>
                        ))}
                      </Box>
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
                disabled={!newField.label.trim() || (isFieldType(newField.type ?? undefined, DataTypeEnum.Dropdown) && newField.dropdownOptions.length === 0)}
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

      <CustomDrawer
        isOpen={openCloneForm}
        onClose={() => {
          setOpenCloneForm(false);
          setTypeName('');
        }}
        title={'Location'}
        subTitle={'Create Type'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button
              onClick={() => {
                setOpenCloneForm(false);
                setTypeName('');
              }}
              variant='text'
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                // Create new chip with the type name
                const newChip: LocationTypeCategory = {
                  id: nextChipId.toString(),
                  label: typeName,
                  name: typeName,
                  isDefault: false,
                };
                const newChipCount = chipViews.length + 1;
                setChipViews(prev => [...prev, newChip]);
                setNextChipId(prev => prev + 1);
                setSelectedChipView(newChip.label || newChip.name || '');

                setOpenCloneForm(false);
                setTypeName('');
                showSnackbar('success', 'Ticket Type has been Cloned!');

                // Auto-scroll when 4th pill is available (count-based check)
                setTimeout(() => {
                  if (newChipCount >= 4) {
                    scrollChipsToEnd();
                  }
                }, 150);
              }}
              color='primary'
              variant='contained'
              disabled={!typeName.trim()}
            >
              Create
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
            <Stack p={'2px'}>
              <Table
                className='editable-tasks-drawer noRowBorders standardPadding'
                sx={{
                  minWidth: { xs: 'auto', sm: 700 },
                  '& .MuiTableCell-body:first-child': {
                    width: '160px',
                    color: 'text.secondary',
                  },
                }}
              >
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <Typography>Create From</Typography>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={createFromValue}
                        onChange={e => setCreateFromValue(e.target.value as string)}
                        fullWidth
                        sx={{
                          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#E5E7EB',
                          },
                        }}
                      >
                        <MenuItem
                          value='emptyform'
                          disabled
                          sx={{
                            color: 'text.secondary',
                          }}
                        >
                          Select create from
                        </MenuItem>
                        {createFromOptions.map(type => (
                          <MenuItem key={type.value} value={type.value}>
                            <Stack direction='row' alignItems='center' spacing={1}>
                              <Typography>{type.label}</Typography>
                            </Stack>
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <Typography>
                        Form Name <sup className='required-asterisk'>*</sup>
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <TextField
                        type='text'
                        placeholder='Type Name'
                        value={typeName}
                        onChange={e => setTypeName(e.target.value)}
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
                            overflow: 'hidden', // Prevent scrollbar from appearing
                          },
                          '& .MuiFilledInput-input': {
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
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
        {!selectedField?.isSystemField && (
          <MenuItem onClick={handleCloneFieldFromMenu}>
            <FontAwesomeIcon icon={faClone} style={{ marginRight: '8px' }} />
            Clone Field
          </MenuItem>
        )}
        {!selectedField?.isSystemField && (
          <MenuItem onClick={handleDeleteFieldFromMenu} sx={{ color: 'error.main' }}>
            <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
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
        <MenuItem onClick={handleToggleShowInSummary}>
          <FontAwesomeIcon icon={faSquareList} style={{ marginRight: '8px' }} />
          {(() => {
            const field = fields.find(f => f.label === selectedPreviewField);
            return field?.showInSummary ? 'Hide from Summary' : 'Show in Summary';
          })()}
        </MenuItem>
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
        {selectedSectionForMenu && sections.find(s => s.id === selectedSectionForMenu)?.isSystemDefined !== true && (
          <MenuItem onClick={handleSectionMenuClone}>
            <FontAwesomeIcon icon={faClone} style={{ marginRight: '8px' }} />
            Clone Section
          </MenuItem>
        )}
        {selectedSectionForMenu && sections.find(s => s.id === selectedSectionForMenu)?.isSystemDefined !== true && (
          <MenuItem onClick={handleSectionMenuDelete} sx={{ color: 'error.main' }}>
            <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
            Delete Section
          </MenuItem>
        )}
      </Menu>

      {/* Conflict Resolution Dialog */}
      <CustomDialog
        isOpen={isConflictDialogOpen}
        onClose={() => setIsConflictDialogOpen(false)}
        title='Configuration Conflict Detected'
        content='The configuration has been modified by another user. Your changes have been saved as a new draft. Please review and publish when ready.'
        button1Text='OK'
        Button1={() => setIsConflictDialogOpen(false)}
      />

      {/* Unsaved Changes Dialog */}
      <CustomDialog
        isOpen={isUnsavedChangesDialogOpen}
        onClose={() => {
          setIsUnsavedChangesDialogOpen(false);
          setPendingCategoryChange(null);
        }}
        title='Unsaved Changes'
        content='You have unsaved changes. Do you want to save them before switching categories?'
        button1Text='Discard Changes'
        Button1={() => {
          setIsUnsavedChangesDialogOpen(false);
          if (pendingCategoryChange) {
            // Update URL with category ID
            const currentSearchParams = new URLSearchParams(searchParams.toString());
            currentSearchParams.set('categoryId', pendingCategoryChange.id || '');
            router.replace(`?${currentSearchParams.toString()}`, { scroll: false });

            setSelectedCategoryId(pendingCategoryChange.id ?? null);
            setSelectedChipView(pendingCategoryChange.label || pendingCategoryChange.name || '');
            setPendingCategoryChange(null);
            setHasUnsavedChanges(false);
            // FetchCategoryConfigurationData will be called automatically by useEffect when selectedCategoryId changes
          }
        }}
        button2Text='Save & Continue'
        Button2={async () => {
          const saved = await triggerDraftChanges(true);
          setIsUnsavedChangesDialogOpen(false);
          if (saved && pendingCategoryChange) {
            // Update URL with category ID
            const currentSearchParams = new URLSearchParams(searchParams.toString());
            currentSearchParams.set('categoryId', pendingCategoryChange.id || '');
            router.replace(`?${currentSearchParams.toString()}`, { scroll: false });

            setSelectedCategoryId(pendingCategoryChange.id ?? null);
            setSelectedChipView(pendingCategoryChange.label || pendingCategoryChange.name || '');
            setPendingCategoryChange(null);
            // FetchCategoryConfigurationData will be called automatically by useEffect when selectedCategoryId changes
          }
        }}
      />
    </>
  );
};
