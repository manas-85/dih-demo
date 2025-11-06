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

import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { paths } from 'src/paths';
import { useRouter } from 'next/navigation';
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';

import { LocationTypeAPI as APILocationTypeInstance } from '../../../../../api/locations/types/index';
import {
  CardContent,
  CardHeader,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Menu,
  MenuItem,
  Select,
  Skeleton,
  Switch,
  TextField,
  Tooltip,
} from '@mui/material';
import { SeverityPill } from 'src/components/severity-pill';
import React, { useCallback, useEffect, useState, useRef } from 'react';
import {
  faArrowRight,
  faCheck,
  faChevronDown,
  faChevronUp,
  faEdit,
  faGear,
  faLock,
  faPencil,
  faTimes,
  faTrash,
  faTriangleExclamation,
  faGripDotsVertical,
  faEllipsisVertical,
} from '@fortawesome/pro-light-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { EntityCustomFields } from './customFields';
import { useUI } from 'src/lib/hooks/use-ui';
import { HttpStatusCode } from 'axios';
import { DropdownOptionsManager } from '@/components/dropdown-options-manager';
import {
  CategoryConfigurationDTO,
  ConfigurationPublishResponseDTO,
  DataConfigurationDraftResponse,
  Field,
  LocationTypeCategory,
  Section,
} from '@/types/location-types';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { FieldType } from '@/types/field-types';
import { ulid } from 'ulid';

const initialFields = [
  {
    id: 0,
    label: 'Region',
    alias: 'Alias',
    mandatory: true,
    enabled: true,
    type: 'AlphaNumeric',
  },
  {
    id: 1,
    label: 'City',
    alias: 'Alias',
    mandatory: false,
    enabled: false,
    type: 'Dropdown',
  },
  {
    id: 2,
    label: 'State',
    alias: 'Province',
    mandatory: false,
    enabled: false,
    type: 'AlphaNumeric',
  },
  {
    id: 3,
    label: 'Owner',
    alias: 'Manager',
    mandatory: false,
    enabled: true,
    type: 'User picker',
  },
  {
    id: 4,
    label: 'Status',
    alias: 'Alias',
    mandatory: true,
    enabled: true,
    type: 'Dropdown',
  },
  {
    id: 5,
    label: 'Location Picture',
    alias: 'Alias',
    mandatory: true,
    enabled: true,
    type: 'Image',
  },
];

const InitialOptions = [
  {
    id: 0,
    label: 'Option 1',
  },
  {
    id: 1,
    label: 'Option 2',
  },
  {
    id: 2,
    label: 'Option 3',
  },
];

const initialChipViews = [{ id: 1, label: 'Default', value: 'default', isDefault: 'true' }];

interface EntityAdditionalFieldsProps {
  routeParams: string[];
}

export const EntityAdditionalFields = ({ routeParams }: EntityAdditionalFieldsProps) => {
  // Print route parameters to console

  const locationTypeId = routeParams[0];
  const locationTypeFieldsetId = routeParams[1];
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(routeParams[2] || '0');
  const [currentDraftId, setCurrentDraftId] = useState<string | null>('');
  const currentDraftIdRef = useRef<string | null>('');
  const categoryConfigurationDataRef = useRef<CategoryConfigurationDTO>(null);

  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [tempAlias, setTempAlias] = useState<string>('');
  const [openDDOptions, setOpenDDOptions] = useState(false);
  const [inputValue, setInputValue] = useState<string | null>(null);
  const [options, setOptions] = useState<any>([]);
  const [selectedFieldLabel, setSelectedFieldLabel] = useState<string | null>(null);
  const [isCoreFieldsExpanded, setIsCoreFieldsExpanded] = useState(true);
  const [isAdditionalFieldsExpanded, setIsAdditionalFieldsExpanded] = useState(true);
  const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
  const { showSnackbar } = useUI();
  const router = useRouter();

  const [selectedChipView, setSelectedChipView] = useState<string>('Default');
  const [chipViews, setChipViews] = useState<Array<LocationTypeCategory>>([]);
  const [categoryConfigurationData, setCategoryConfigurationData] = useState<CategoryConfigurationDTO>(null);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [editingChip, setEditingChip] = useState<any>(null);
  const [editingChipName, setEditingChipName] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newChipName, setNewChipName] = useState('');
  const [editingChipId, setEditingChipId] = useState<string | null>(null);

  // New state variables for processed data
  const [systemDefinedEssentialsFields, setSystemDefinedEssentialsFields] = useState<Field[]>([]);
  const [systemDefinedOpenFields, setSystemDefinedOpenFields] = useState<Field[]>([]);
  const [userDefinedOpenFields, setUserDefinedOpenFields] = useState<Section[]>([]);

  // State to track original data and dirty state
  const [originalSystemDefinedOpenFields, setOriginalSystemDefinedOpenFields] = useState<Field[]>([]);
  const [isSystemDefinedOpenFieldsDirty, setIsSystemDefinedOpenFieldsDirty] = useState<boolean>(false);

  // State to track user-defined sections dirty state
  const [currentUserDefinedSections, setCurrentUserDefinedSections] = useState<Section[]>([]);
  const [isUserDefinedSectionsDirty, setIsUserDefinedSectionsDirty] = useState<boolean>(false);
  const [hasEmptySections, setHasEmptySections] = useState<boolean>(false);

  // Auto-save state
  const [autoSaveTimerRef, setAutoSaveTimerRef] = useState<NodeJS.Timeout | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  // Loading states
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);

  // Conflict dialog state
  const [isConflictDialogOpen, setIsConflictDialogOpen] = useState<boolean>(false);
  const [conflictDialogData, setConflictDialogData] = useState<{
    combined: Section[];
    incomingSnackbarPrompt: boolean;
  } | null>(null);

  // Unsaved changes dialog state
  const [isUnsavedChangesDialogOpen, setIsUnsavedChangesDialogOpen] = useState<boolean>(false);
  const [pendingCategoryChange, setPendingCategoryChange] = useState<LocationTypeCategory | null>(null);

  // Dropdown options management state
  const [selectedFieldForOptions, setSelectedFieldForOptions] = useState<Field | null>(null);

  // Dropdown option menu state
  const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [editingDropdownOption, setEditingDropdownOption] = useState<any>(null);
  const [editingDropdownOptionId, setEditingDropdownOptionId] = useState<string | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState<string>('');

  // Field menu state
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedField, setSelectedField] = useState<any | Field>(null);
  const [editingFieldIdForDrawer, setEditingFieldIdForDrawer] = useState<string | null>(null);
  const [openEditField, setOpenEditField] = useState(false);

  // Edit field drawer state
  const [editCustomField, setEditCustomField] = useState<any>({
    label: '',
    alias: '',
    type: '',
    required: false,
    showInSummary: true,
    dropdownOptions: [],
    isConfigurable: true,
  });

  // Dropdown option editing for edit field drawer
  const [editFieldDropdownOption, setEditFieldDropdownOption] = useState<string>('');
  const [editFieldEditingOptionIndex, setEditFieldEditingOptionIndex] = useState<number | null>(null);
  const [editFieldEditingOptionValue, setEditFieldEditingOptionValue] = useState<string>('');
  const [editFieldDraggedOptionIndex, setEditFieldDraggedOptionIndex] = useState<number | null>(null);
  const [editFieldDragOverOptionIndex, setEditFieldDragOverOptionIndex] = useState<number | null>(null);

  // Edit field dropdown option menu state
  const [editFieldOptionMenuAnchor, setEditFieldOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [editFieldSelectedOptionIndex, setEditFieldSelectedOptionIndex] = useState<number | null>(null);

  // Field types from API
  const [fieldTypes, setFieldTypes] = useState<any[]>([]);

  /**
   * Fetches field/data types from the API
   * @remarks
   * - Calls fetchAllDataTypes to get available field types
   * - Maps the data types to the format needed for the dropdown
   */
  const FetchFieldTypes = useCallback(async (): Promise<void> => {
    try {
      const dataTypes = await APILocationTypeInstance.fetchAllDataTypes();

      if (dataTypes && Array.isArray(dataTypes)) {
        setFieldTypes(dataTypes);
      }
    } catch (error: any) {
      console.error('Failed to fetch field types:', error);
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

      const categories = await APILocationTypeInstance.getCategoryForLocationType(locationTypeId);

      if (categories && Array.isArray(categories)) {
        setChipViews(categories);
        if (selectedCategoryId == '0' || selectedCategoryId == null) {
          setSelectedCategoryId(categories[0].id);
        }
      }
    } catch (error: any) {
      console.error('Failed to fetch categories:', error);
    }
  }, [locationTypeId, selectedCategoryId]);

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
      if (!locationTypeId || locationTypeId === '0' || locationTypeId === '') {
        return;
      }

      if (!selectedCategoryId || selectedCategoryId === '0' || selectedCategoryId === '') {
        return;
      }

      const configurationData = await APILocationTypeInstance.FetchCategoryConfigurationData(selectedCategoryId);
      setCategoryConfigurationData(configurationData);
      categoryConfigurationDataRef.current = configurationData;
      // Process the configuration data
      processSystemDefinedSection(configurationData);
      processUserDefinedSections(configurationData);
      setIsDataLoading(false);
      const draftId = configurationData?.draft?.draftId || '';
      setCurrentDraftId(draftId);
      currentDraftIdRef.current = draftId;
    } catch (error: any) {
      setIsDataLoading(false);
      console.error('Failed to fetch category configuration data:', error);
    }
  }, [locationTypeId, selectedCategoryId]);

  /**
   * Process system-defined section to extract essentials and open fields
   * @param data - Category configuration data
   */
  const processSystemDefinedSection = (data: CategoryConfigurationDTO): void => {
    if (!data?.sections || !Array.isArray(data.sections)) {
      setSystemDefinedEssentialsFields([]);
      setSystemDefinedOpenFields([]);
      setOriginalSystemDefinedOpenFields([]);
      return;
    }

    // Find the system-defined section
    const systemDefinedSection = data.sections.find(section => section.isSystemDefined === true);

    if (!systemDefinedSection?.fields || !Array.isArray(systemDefinedSection.fields)) {
      setSystemDefinedEssentialsFields([]);
      setSystemDefinedOpenFields([]);
      setOriginalSystemDefinedOpenFields([]);
      return;
    }

    // Separate fields based on isRequired and isSystemDefined
    const essentials = systemDefinedSection.fields.filter(field => field.isCore == true && field.isSystemDefined == true);

    const openFields = systemDefinedSection.fields.filter(field => !(field.isCore == true && field.isSystemDefined == true));

    setSystemDefinedEssentialsFields(essentials);
    setSystemDefinedOpenFields(openFields);
    // Store original data for comparison (deep copy)
    setOriginalSystemDefinedOpenFields(JSON.parse(JSON.stringify(openFields)));
  };

  /**
   * Process user-defined sections
   * @param data - Category configuration data
   */
  const processUserDefinedSections = (data: CategoryConfigurationDTO): void => {
    if (!data?.sections || !Array.isArray(data.sections)) {
      setUserDefinedOpenFields([]);
      return;
    }

    // Filter sections where isSystemDefined is false
    const userDefinedSections = data.sections.filter(section => section.isSystemDefined === false);

    setUserDefinedOpenFields(userDefinedSections);
  };

  useEffect(() => {
    // Fetch field types when component mounts
    FetchFieldTypes();
  }, [FetchFieldTypes]);

  useEffect(() => {
    // Only call functions when valid props are available from parent
    if (locationTypeId && locationTypeId !== '0' && locationTypeId !== '') {
      FetchCategoryData();
    } else {
    }
  }, [locationTypeId]);

  /**
   * Fetch configuration data when selectedCategoryId changes
   */
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsDataLoading(true);
        if (!locationTypeId || locationTypeId === '0' || locationTypeId === '') {
          return;
        }

        if (!selectedCategoryId || selectedCategoryId === '0' || selectedCategoryId === '') {
          return;
        }

        const configurationData = await APILocationTypeInstance.FetchCategoryConfigurationData(selectedCategoryId);
        setCategoryConfigurationData(configurationData);
        categoryConfigurationDataRef.current = configurationData;
        processSystemDefinedSection(configurationData);
        processUserDefinedSections(configurationData);
        setIsDataLoading(false);
        const draftId = configurationData?.draft?.draftId || '';
        setCurrentDraftId(draftId);
        currentDraftIdRef.current = draftId;
      } catch (error: any) {
        setIsDataLoading(false);
        console.error('Failed to fetch category configuration data:', error);
      }
    };

    fetchData();
  }, [selectedCategoryId]);

  /**
   * Track changes in systemDefinedOpenFields to determine if data is dirty
   */
  useEffect(() => {
    // Skip comparison if original data is not yet loaded
    if (originalSystemDefinedOpenFields.length === 0 && systemDefinedOpenFields.length === 0) {
      setIsSystemDefinedOpenFieldsDirty(false);
      return;
    }

    // Compare current state with original state
    const isDirty = JSON.stringify(systemDefinedOpenFields) !== JSON.stringify(originalSystemDefinedOpenFields);
    setIsSystemDefinedOpenFieldsDirty(isDirty);
  }, [systemDefinedOpenFields, originalSystemDefinedOpenFields]);

  /**
   * Track overall unsaved changes state
   */
  useEffect(() => {
    const hasChanges = isSystemDefinedOpenFieldsDirty || isUserDefinedSectionsDirty;
    setHasUnsavedChanges(hasChanges);
  }, [isSystemDefinedOpenFieldsDirty, isUserDefinedSectionsDirty]);

  /**
   * Auto-save effect: Triggers draft save every 45 seconds when there are unsaved changes
   */
  useEffect(() => {
    // Clear any existing timer
    if (autoSaveTimerRef) {
      clearTimeout(autoSaveTimerRef);
    }

    // Only set up auto-save if there are unsaved changes
    if (hasUnsavedChanges) {
      const timerId = setTimeout(() => {
        console.log('🔄 Auto-saving draft...');
        triggerDraftChanges();
      }, 30000); // 30 seconds

      setAutoSaveTimerRef(timerId);
    }

    // Cleanup on unmount or when dependencies change
    return () => {
      if (autoSaveTimerRef) {
        clearTimeout(autoSaveTimerRef);
      }
    };
  }, [hasUnsavedChanges, systemDefinedOpenFields, currentUserDefinedSections]);

  const handleDDOptionsClose = () => {
    setOpenDDOptions(false);
    setSelectedFieldForOptions(null);
  };

  const handleFieldToggle = (fieldId: string) => {
    setSystemDefinedOpenFields(prevFields =>
      prevFields.map(field =>
        field.id == fieldId
          ? {
              ...field,
              isActive: !field.isActive,
            }
          : field
      )
    );
    handleCancelEdit();
  };

  const handleMandatoryToggle = (fieldId: string) => {
    setSystemDefinedOpenFields(prevFields =>
      prevFields.map(field =>
        field.id == fieldId
          ? {
              ...field,
              isRequired: !field.isRequired,
            }
          : field
      )
    );
  };

  /**
   *
   * @param field
   */
  const handleManageOptions = (field: Field) => {
    setSelectedFieldForOptions(field);
    setSelectedFieldLabel(field.displayName || field.fieldName || '');
    setOpenDDOptions(true);
    console.table(selectedFieldForOptions);
  };

  /**
   * Handle chip view change with unsaved changes check
   */
  const handleChipViewChange = useCallback(
    async (value: LocationTypeCategory): Promise<void> => {
      // Check if there are unsaved changes
      if (hasUnsavedChanges) {
        // Store the pending category change and show confirmation dialog
        setPendingCategoryChange(value);
        setIsUnsavedChangesDialogOpen(true);
        return;
      }

      // No unsaved changes, proceed with the change
      await clearAllTracks();
      setSelectedChipView(value.name || value.label);
      setSelectedCategoryId(value.id);
    },
    [hasUnsavedChanges]
  );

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
      setEditingChipName(editingChip.label || editingChip.name);
      setEditingChipId(editingChip.id);
      setAnchorEl(null);
    }
  }, [editingChip]);

  const handleDeleteChip = useCallback(async (): Promise<void> => {
    if (editingChip && editingChip.id) {
      try {
        await APILocationTypeInstance.deleteLocationCategory(editingChip.id);

        setChipViews(prev => prev.filter(chip => chip.id !== editingChip.id));

        if (selectedChipView === editingChip.name) {
          const remainingChips = chipViews.filter(chip => chip.id !== editingChip.id);
          setSelectedChipView(remainingChips[0]?.name || '');
          setSelectedCategoryId(remainingChips[0]?.id);
        }

        handleMenuClose();
        showSnackbar('success', 'Category deleted successfully');
      } catch (error: any) {
        const statusCode = error?.status;
        let errorData = error?.error || error?.message;

        if (error.status == HttpStatusCode.BadRequest) {
          console.log(error);
          let errorMessage = 'Bad Request - Invalid data provided';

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
        } else {
          const errorMessage = errorData?.message || error?.message || 'Unknown error occurred';
          showSnackbar('warning', errorMessage);
        }
      }
    }
  }, [editingChip, selectedChipView, chipViews, showSnackbar]);

  const handleAddNewChip = useCallback((): void => {
    setNewChipName('');
    setIsAddingNew(true);
  }, []);

  const handleSaveEdit = useCallback(async (): Promise<void> => {
    if (editingChipId !== null && editingChipName.trim()) {
      try {
        const responseCategory = await APILocationTypeInstance.updateLocationCategory(editingChipId, {
          name: editingChipName,
        });

        if (responseCategory.error) {
          showSnackbar('warning', responseCategory.error.toString());
        } else {
          setChipViews(prev =>
            prev.map(chip =>
              chip.id === editingChipId
                ? {
                    ...chip,
                    name: editingChipName,
                    label: editingChipName,
                    value: editingChipName.toLowerCase().replace(/\s+/g, '-'),
                  }
                : chip
            )
          );

          setEditingChipId(null);
          setEditingChipName('');
          setEditingChip(null);
          setAnchorEl(null);

          showSnackbar('success', 'Category updated successfully');
        }
      } catch (error: any) {
        console.info(error);
        // if (error.status === HttpStatusCode.BadRequest && error.errors) {
        //     const firstErrorKey = Object.keys(error.errors)[0];
        //     if (firstErrorKey) {
        //         showSnackbar('error', firstErrorKey);
        //     }
        // } else {
        //     showSnackbar('error', error.message);
        // }

        const statusCode = error?.status;
        let errorData = error?.error || error?.message;

        if (error.status == HttpStatusCode.BadRequest) {
          console.log(error);
          let errorMessage = 'Bad Request - Invalid data provided';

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
        } else {
          const errorMessage = errorData?.message || error?.message || 'Unknown error occurred';
          showSnackbar('warning', error?.error);
        }
      } finally {
      }
    }
  }, [editingChipId, editingChipName, showSnackbar]);

  /**
   * Saves a new category chip by calling the API and updating the UI
   * @remarks
   * - Calls addCategoryToLocationType with locationTypeId: 0
   * - On 201 success: Uses the returned category ID for the new chip
   * - On 400 error: Displays the first validation error key via snackbar
   */
  const handleSaveNew = useCallback(async (): Promise<void> => {
    if (newChipName.trim()) {
      try {
        const response = await APILocationTypeInstance.addCategoryToLocationType(locationTypeId, {
          name: newChipName,
          description: null,
        });

        const newChip: LocationTypeCategory = {
          id: response.id,
          name: newChipName,
          label: newChipName.toLowerCase().replace(/\s+/g, '-'),
        };

        setChipViews(prev => {
          return [...prev, newChip];
        });

        setNewChipName('');
        setIsAddingNew(false);
      } catch (error: any) {
        const statusCode = error?.status;
        let errorData = error?.error || error?.message;

        if (error.status == HttpStatusCode.BadRequest) {
          console.log(error);
          let errorMessage = 'Bad Request - Invalid data provided';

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
        } else {
          const errorMessage = errorData?.message || error?.message || 'Unknown error occurred';
          showSnackbar('warning', error?.error);
        }
      }
    }
  }, [newChipName, showSnackbar]);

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

  /**
   * Handle sections change from EntityCustomFields component
   * @param sections - Updated sections array
   * @param isDirty - Whether sections have been modified
   */
  const handleSectionsChange = useCallback((sections: Section[], isDirty: boolean, hasEmptySections: boolean): void => {
    setCurrentUserDefinedSections(sections);
    setIsUserDefinedSectionsDirty(isDirty);
    setHasEmptySections(hasEmptySections);
  }, []);

  /**
   *
   * @param combined
   * @param incomingSnackbarPrompt
   */
  const callingConfigurationPatch = async (combined: Section[], incomingSnackbarPrompt: boolean) => {
    const response: DataConfigurationDraftResponse = (await APILocationTypeInstance.updateConfigurationDraft(
      currentDraftIdRef.current,
      selectedCategoryId,
      combined
    )) as DataConfigurationDraftResponse;

    // Show success notification if enabled
    if (incomingSnackbarPrompt) {
      showSnackbar('success', 'Draft have been saved.');
    }

    // Log the draft update for debugging purposes
    console.log('Setting Draft ID from Patch Draft', response?.draftId);

    // Update the current draft ID state with the updated draft ID
    const updatedDraftId = response?.draftId || null;
    setCurrentDraftId(updatedDraftId);
    currentDraftIdRef.current = updatedDraftId;
    setHasUnsavedChanges(false);
    return updatedDraftId;
  };
  /**
   * Saves configuration changes as a draft to the backend API
   *
   * @description
   * This method handles the creation or update of configuration drafts by combining
   * system-defined fields and user-defined sections. It determines whether to create
   * a new draft or update an existing one based on the current draft ID.
   *
   * @param incomingSnackbarPrompt - Optional boolean flag to control snackbar notifications (default: true)
   * @returns Promise<string | null> - Returns the draft ID on success, null on failure
   *
   * @remarks
   * - Combines system-defined open fields with user-defined sections into a single payload
   * - Creates a new draft if no current draft exists, otherwise updates the existing draft
   * - Handles comprehensive error scenarios including BadRequest, Conflict, and generic errors
   * - Updates the currentDraftId state with the response from the API
   * - Provides user feedback through snackbar notifications when enabled
   *
   * @throws {Error} When API calls fail or invalid data is provided
   *
   * @example
   * ```typescript
   * // Save draft with user notification
   * const draftId = await triggerDraftChanges();
   *
   * // Save draft silently (no user notification)
   * const draftId = await triggerDraftChanges(false);
   * ```
   */
  const triggerDraftChanges = useCallback(
    async (incomingSnackbarPrompt: boolean = true): Promise<string | null> => {
      setIsSavingDraft(true);
      let combined: Section[] = [];

      try {
        // Validate all dropdown options in systemDefinedOpenFields before saving
        // const invalidFields: string[] = [];
        // systemDefinedOpenFields.forEach(field => {
        //   if (field.dataType?.id === FieldType.Dropdown && field.dropdownGroup?.values) {
        //     const activeOptions = field.dropdownGroup.values.filter(option => !option.isDeleted);
        //     const invalidOptions = activeOptions.filter(option => {
        //       const value = option.displayText || option.value || '';
        //       return !validateDropdownOption(value);
        //     });

        //     if (invalidOptions.length > 0) {
        //       invalidFields.push(field.displayName || field.fieldName || 'Unknown field');
        //     }
        //   }
        // });

        // if (invalidFields.length > 0) {
        //   showSnackbar(
        //     'error',
        //     `Some dropdown options in the following fields contain special characters: ${invalidFields.join(', ')}. Only alphanumeric characters and spaces are allowed.`
        //   );
        //   setIsSavingDraft(false);
        //   return null;
        // }

        // Use ref to get the latest categoryConfigurationData
        const currentCategoryData = categoryConfigurationDataRef.current;

        // Validate that categoryConfigurationData exists
        if (!currentCategoryData || !currentCategoryData.sections) {
          showSnackbar('error', 'Configuration data not available');
          console.error('triggerDraftChanges: categoryConfigurationData is null or has no sections');
          console.log('Current category data:', currentCategoryData);
          return null;
        }

        // Find the system-defined section from the category configuration data
        const defaultSectionInstance = currentCategoryData.sections.find(x => x.isSystemDefined == true);

        // Validate that system-defined section exists
        if (!defaultSectionInstance) {
          showSnackbar('error', 'System-defined section not found');
          console.error('triggerDraftChanges: No system-defined section found in sections');
          return null;
        }

        // Create a bypass section object that includes the current system-defined open fields
        // This ensures we're saving the most up-to-date field configurations
        let defaultSectionInstanceByPass: Section = {
          fields: systemDefinedOpenFields,
          isSystemDefined: true,
          id: defaultSectionInstance.id,
          sectionName: defaultSectionInstance.sectionName,
          displayName: defaultSectionInstance.displayName,
          defaultSectionId: defaultSectionInstance.id,
          description: defaultSectionInstance.description,
          isDeleted: defaultSectionInstance.isDeleted,
        };

        // Combine user-defined sections with the system-defined section for the complete payload
        combined = [...currentUserDefinedSections, ...[defaultSectionInstanceByPass]];

        // Determine whether to create a new draft or update an existing one
        if (currentDraftIdRef.current == null || currentDraftIdRef.current == '') {
          // Create a new configuration draft
          const responseDraft: DataConfigurationDraftResponse = (await APILocationTypeInstance.createConfigurationDraft(
            locationTypeId,
            selectedCategoryId,
            combined
          )) as DataConfigurationDraftResponse;

          // Show success notification if enabled
          if (incomingSnackbarPrompt) {
            showSnackbar('info', 'Draft have been saved.');
          }

          // Log the draft creation for debugging purposes
          console.log('Setting Draft ID from Create Draft', responseDraft?.draftId);

          // Update the current draft ID state with the newly created draft ID
          const newDraftId = responseDraft?.draftId || null;
          setCurrentDraftId(newDraftId);
          currentDraftIdRef.current = newDraftId;
          setHasUnsavedChanges(false);
          return newDraftId;
        } else {
          // Update the existing configuration draft
          return await callingConfigurationPatch(combined, incomingSnackbarPrompt);
        }
      } catch (error: any) {
        // Extract error information for proper handling
        let errorData = error?.error || error?.message;

        // Handle different types of HTTP errors with appropriate user feedback
        if (error.status == HttpStatusCode.BadRequest) {
          console.log(error);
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

          // Store the data needed for the conflict resolution dialog
          setConflictDialogData({
            combined: combined,
            incomingSnackbarPrompt: incomingSnackbarPrompt,
          });

          // Show conflict resolution dialog instead of snackbar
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
    [
      categoryConfigurationData,
      systemDefinedOpenFields,
      currentUserDefinedSections,
      locationTypeId,
      selectedCategoryId,
      showSnackbar,
      isSystemDefinedOpenFieldsDirty,
      isUserDefinedSectionsDirty,
      originalSystemDefinedOpenFields,
    ]
  );

  async function savePublishChanges(draftId: string | null) {
    console.log('Entering Save Publish Changes');

    if (draftId == null || draftId == '') {
      console.log('No Draft Id Found');
    } else {
      console.log('Draft Id Found', draftId);
      return (await APILocationTypeInstance.publishConfigurationDraft(draftId)) as ConfigurationPublishResponseDTO;
    }
  }

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async function awaitTaskReplay() {
    console.log('Starting...');

    // Wait for 1.5 seconds
    await delay(1500);

    console.log('1.5 seconds passed, continuing...');
    // Rest of your code here
  }

  /**
   * Handle publish changes - save draft and reset all indicators
   */
  const triggerPublishChanges = useCallback(async (): Promise<void> => {
    setIsPublishing(true);

    try {
      // Save the draft first and get the draft ID
      const draftId = await triggerDraftChanges(false);
      await awaitTaskReplay();
      const publishResponse = (await savePublishChanges(draftId)) as ConfigurationPublishResponseDTO;

      if (publishResponse?.status == HttpStatusCode.BadRequest || publishResponse?.error) {
        showSnackbar('error', publishResponse.errors?.field?.join('') || publishResponse.error);
      } else {
        // Reset all dirty state indicators
        setIsSystemDefinedOpenFieldsDirty(false);
        setIsUserDefinedSectionsDirty(false);
        setHasUnsavedChanges(false);

        // Update original state to current state
        setOriginalSystemDefinedOpenFields(JSON.parse(JSON.stringify(systemDefinedOpenFields)));

        showSnackbar('success', 'Configurations published successfully.');
        setCurrentDraftId(null);
        currentDraftIdRef.current = null;
        await clearAllTracks();
        await FetchCategoryConfigurationData();
      }
    } catch (error) {
      let errorData = error?.error || error?.message;

      if (error.status == HttpStatusCode.BadRequest) {
        console.log(error);
        let errorMessage = 'Bad Request - Invalid data provided';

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
        showSnackbar('warning', errorData);
      } else {
        const errorMessage = errorData?.message || errorData?.error || 'Unknown error occurred';
        showSnackbar('error', errorMessage);
      }
    } finally {
      setIsPublishing(false);
    }
  }, [
    isSystemDefinedOpenFieldsDirty,
    isUserDefinedSectionsDirty,
    systemDefinedOpenFields,
    currentUserDefinedSections,
    originalSystemDefinedOpenFields,
    triggerDraftChanges,
    showSnackbar,
  ]);

  async function clearAllTracks() {
    setCurrentDraftId('');
    currentDraftIdRef.current = '';
    setIsSystemDefinedOpenFieldsDirty(false);
    setIsUserDefinedSectionsDirty(false);
    setCategoryConfigurationData(null);
    categoryConfigurationDataRef.current = null;
  }

  /**
   * Handles the Overwrite button click in the conflict dialog
   * Calls the configuration patch API and closes the dialog
   */
  const handleConflictOverwrite = useCallback(async (): Promise<void> => {
    if (conflictDialogData) {
      try {
        // Call the configuration patch to overwrite the existing draft
        await callingConfigurationPatch(conflictDialogData.combined, conflictDialogData.incomingSnackbarPrompt);

        // Close the dialog and clear the stored data
        setIsConflictDialogOpen(false);
        setConflictDialogData(null);
      } catch (error) {
        console.error('Error during conflict overwrite:', error);
        // Close dialog even if there's an error
        setIsConflictDialogOpen(false);
        setConflictDialogData(null);
      }
    }
  }, [conflictDialogData]);

  /**
   * Handles the Dismiss button click in the conflict dialog
   * Closes the dialog and refreshes the configuration data
   */
  const handleConflictDismiss = useCallback(async (): Promise<void> => {
    // Clear all tracks and refresh the configuration data
    await clearAllTracks();
    await FetchCategoryConfigurationData();

    // Close the dialog and clear the stored data
    setIsConflictDialogOpen(false);
    setConflictDialogData(null);
  }, []);

  /**
   * Handles saving changes before switching category
   */
  const handleSaveAndSwitch = useCallback(async (): Promise<void> => {
    if (!pendingCategoryChange) return;

    console.log('🔄 handleSaveAndSwitch: Starting save before switching to', pendingCategoryChange.name);

    try {
      // Save the current changes as draft
      const draftId = await triggerDraftChanges(false);

      console.log('✅ handleSaveAndSwitch: Draft saved with ID:', draftId);

      // Only proceed with switching if save was successful
      if (draftId !== null) {
        // Close the dialog
        setIsUnsavedChangesDialogOpen(false);

        // Now switch to the pending category
        await clearAllTracks();
        setSelectedChipView(pendingCategoryChange.name || pendingCategoryChange.label);
        setSelectedCategoryId(pendingCategoryChange.id);
        setPendingCategoryChange(null);

        showSnackbar('success', 'Changes saved successfully');
      } else {
        // Save failed, just close the dialog but don't switch
        console.error('❌ handleSaveAndSwitch: Save failed, not switching category');
        setIsUnsavedChangesDialogOpen(false);
        setPendingCategoryChange(null);
      }
    } catch (error) {
      console.error('❌ handleSaveAndSwitch: Error saving changes:', error);
      setIsUnsavedChangesDialogOpen(false);
      setPendingCategoryChange(null);
    }
  }, [pendingCategoryChange, triggerDraftChanges, showSnackbar]);

  /**
   * Handles discarding changes and switching category
   */
  const handleDiscardAndSwitch = useCallback(async (): Promise<void> => {
    if (!pendingCategoryChange) return;

    // Close the dialog
    setIsUnsavedChangesDialogOpen(false);

    // Switch to the pending category without saving
    await clearAllTracks();
    setSelectedChipView(pendingCategoryChange.name || pendingCategoryChange.label);
    setSelectedCategoryId(pendingCategoryChange.id);
    setPendingCategoryChange(null);
  }, [pendingCategoryChange]);

  /**
   * Handles canceling the category switch
   */
  const handleCancelSwitch = useCallback((): void => {
    setIsUnsavedChangesDialogOpen(false);
    setPendingCategoryChange(null);
  }, []);

  function handleAddOption() {
    // Validate input is not empty
    if (!inputValue || inputValue.trim() === '') {
      showSnackbar('error', 'Please enter a value.');
      return;
    }

    // Validate alphanumeric and spaces only (reject special characters)
    const alphanumericRegex = /^[a-zA-Z0-9\s]+$/;
    if (!alphanumericRegex.test(inputValue.trim())) {
      showSnackbar('error', 'Only alphanumeric characters and spaces are allowed.');
      return;
    }

    // Check if selectedFieldForOptions has dropdownGroup values
    if (!selectedFieldForOptions?.dropdownGroup?.values) {
      showSnackbar('error', 'Unable to add option. Dropdown configuration not found.');
      return;
    }

    // Check for duplicate (case-insensitive comparison) in a single pass
    const trimmedValue = inputValue.trim();
    const trimmedLower = trimmedValue.toLowerCase();
    let duplicateInActive = false;
    let duplicateInDeleted = false;

    for (const option of selectedFieldForOptions.dropdownGroup.values) {
      const isMatch = option.value?.toLowerCase() === trimmedLower || option.displayText?.toLowerCase() === trimmedLower;

      if (isMatch) {
        if (option.isDeleted) {
          duplicateInDeleted = true;
        } else {
          duplicateInActive = true;
          break; // Exit early if active duplicate found
        }
      }
    }

    if (duplicateInActive) {
      showSnackbar('error', 'This value already exists in the list.');
      return;
    }

    if (duplicateInDeleted) {
      showSnackbar('error', 'This value already exists in previously deleted entries. Please use a different name.');
      return;
    }

    // Add new option to the list using ulid for ID
    const newOption = {
      id: ulid(),
      value: trimmedValue,
      displayText: trimmedValue,
      isActive: true,
      isDeleted: false,
    };

    // Update selectedFieldForOptions with new option
    setSelectedFieldForOptions(prev => ({
      ...prev,
      dropdownGroup: {
        ...prev.dropdownGroup,
        values: [...prev.dropdownGroup.values, newOption],
      },
    }));

    setInputValue('');
    showSnackbar('success', 'Option added successfully.');
  }

  function handleDeleteOption(id: string) {
    // Check if selectedFieldForOptions has dropdownGroup values
    if (!selectedFieldForOptions?.dropdownGroup?.values) {
      showSnackbar('error', 'Unable to delete option. Dropdown configuration not found.');
      return;
    }

    // Count active (non-deleted) options in a single pass without creating a new array
    let activeCount = 0;
    for (const option of selectedFieldForOptions.dropdownGroup.values) {
      if (!option.isDeleted) {
        activeCount++;
        if (activeCount > 1) break; // Early exit once we know there's more than 1
      }
    }

    // Prevent deletion if this is the last active option and the field is enabled
    if (activeCount === 1 && selectedFieldForOptions.isActive) {
      showSnackbar('error', 'Cannot delete the last option. At least one option must exist for an enabled dropdown field.');
      return;
    }

    // Update the option to set isDeleted to true
    setSelectedFieldForOptions(prev => ({
      ...prev,
      dropdownGroup: {
        ...prev.dropdownGroup,
        values: prev.dropdownGroup.values.map(option =>
          option.id === id
            ? {
                ...option,
                isDeleted: true,
              }
            : option
        ),
      },
    }));

    showSnackbar('warning', 'Option deleted successfully.');
  }

  /**
   * Open dropdown option menu
   */
  const handleDropdownOptionMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>, option: any): void => {
    event.stopPropagation();
    setDropdownOptionMenuAnchor(event.currentTarget);
    setEditingDropdownOption(option);
  }, []);

  /**
   * Close dropdown option menu
   */
  const handleDropdownOptionMenuClose = useCallback((): void => {
    setDropdownOptionMenuAnchor(null);
    // Only reset if not in edit mode
    if (!editingDropdownOptionValue && editingDropdownOptionId === null) {
      setEditingDropdownOption(null);
    }
  }, [editingDropdownOptionValue, editingDropdownOptionId]);

  /**
   * Start editing dropdown option
   */
  const handleEditDropdownOption = useCallback((): void => {
    if (editingDropdownOption) {
      setEditingDropdownOptionValue(editingDropdownOption.displayText || editingDropdownOption.value || '');
      setEditingDropdownOptionId(editingDropdownOption.id);
      setDropdownOptionMenuAnchor(null);
    }
  }, [editingDropdownOption]);

  /**
   * Save edited dropdown option
   */
  const handleSaveDropdownOptionEdit = useCallback((): void => {
    if (editingDropdownOptionId !== null && editingDropdownOptionValue.trim()) {
      // Validate input is not empty
      if (!editingDropdownOptionValue || editingDropdownOptionValue.trim() === '') {
        showSnackbar('error', 'Option value cannot be empty.');
        return;
      }

      // Validate alphanumeric and spaces only
      const alphanumericRegex = /^[a-zA-Z0-9\s]+$/;
      if (!alphanumericRegex.test(editingDropdownOptionValue.trim())) {
        showSnackbar('error', 'Only alphanumeric characters and spaces are allowed.');
        return;
      }

      // Check for duplicates (case-insensitive)
      if (!selectedFieldForOptions?.dropdownGroup?.values) {
        showSnackbar('error', 'Unable to update option. Dropdown configuration not found.');
        return;
      }

      const trimmedValue = editingDropdownOptionValue.trim();
      const trimmedLower = trimmedValue.toLowerCase();

      // Check if value already exists (excluding the current option being edited)
      const duplicate = selectedFieldForOptions.dropdownGroup.values.find(
        option =>
          option.id !== editingDropdownOptionId &&
          !option.isDeleted &&
          (option.value?.toLowerCase() === trimmedLower || option.displayText?.toLowerCase() === trimmedLower)
      );

      if (duplicate) {
        showSnackbar('error', 'This value already exists in the list.');
        return;
      }

      // Update the option
      setSelectedFieldForOptions(prev => ({
        ...prev,
        dropdownGroup: {
          ...prev.dropdownGroup,
          values: prev.dropdownGroup.values.map(option =>
            option.id === editingDropdownOptionId
              ? {
                  ...option,
                  value: trimmedValue,
                  displayText: trimmedValue,
                }
              : option
          ),
        },
      }));

      // Clear editing state
      setEditingDropdownOptionId(null);
      setEditingDropdownOptionValue('');
      setEditingDropdownOption(null);
      showSnackbar('success', 'Option updated successfully.');
    }
  }, [editingDropdownOptionId, editingDropdownOptionValue, selectedFieldForOptions, showSnackbar]);

  /**
   * Cancel dropdown option edit
   */
  const handleCancelDropdownOptionEdit = useCallback((): void => {
    setEditingDropdownOptionId(null);
    setEditingDropdownOptionValue('');
    setEditingDropdownOption(null);
    setDropdownOptionMenuAnchor(null);
  }, []);

  /**
   * ============================================================================
   * TESTING STEPS FOR SPECIAL CHARACTER VALIDATION IN DROPDOWN OPTIONS
   * ============================================================================
   *
   * To verify that special characters are properly rejected in dropdown options
   * for system fields, follow these testing steps:
   *
   * TEST SCENARIO 1: Adding New Option via "Manage Options" Drawer
   * ----------------------------------------------------------------------------
   * 1. Navigate to Location Types > Field Setup > Additional Fields tab
   * 2. Find a system-defined optional field with Dropdown type
   * 3. Click the three-dots menu (⋮) on the dropdown field
   * 4. Select "Edit Field" or click "Manage Options" button
   * 5. In the "Add Value" field, try entering:
   *    - Valid: "Option 1", "Test123", "My Option"
   *    - Invalid: "Option@1", "Test#123", "My-Option", "Option$1"
   * 6. Click "Add" button
   * 7. EXPECTED: Invalid entries should show error: "Only alphanumeric characters and spaces are allowed."
   * 8. Valid entries should be added successfully
   *
   * TEST SCENARIO 2: Editing Existing Option via "Manage Options" Drawer
   * ----------------------------------------------------------------------------
   * 1. Open "Manage Options" drawer for a dropdown field
   * 2. Click the three-dots menu (⋮) on an existing option
   * 3. Select "Edit"
   * 4. Try editing the option value to include special characters:
   *    - Invalid: "Option@1", "Test#123", "My-Option"
   * 5. Click the checkmark (✓) to save
   * 6. EXPECTED: Error message should appear: "Only alphanumeric characters and spaces are allowed."
   * 7. Valid edits should save successfully
   *
   * TEST SCENARIO 3: Saving Options via "Manage Options" Drawer
   * ----------------------------------------------------------------------------
   * 1. Open "Manage Options" drawer
   * 2. Add or edit options (some valid, some with special characters)
   * 3. Click "Save Changes" button
   * 4. EXPECTED: If any option contains special characters, error should appear:
   *    "Some dropdown options contain special characters. Only alphanumeric characters and spaces are allowed."
   * 5. Options should NOT be saved to systemDefinedOpenFields
   * 6. Remove invalid options and try again - should save successfully
   *
   * TEST SCENARIO 4: Editing Field via "Edit Field" Drawer
   * ----------------------------------------------------------------------------
   * 1. Click three-dots menu (⋮) on a dropdown field
   * 2. Select "Edit Field"
   * 3. In the "Add value" field, try adding options with special characters:
   *    - Invalid: "Option@1", "Test#123", "My-Option"
   * 4. Click "Add" button
   * 5. EXPECTED: Error should appear: "Only alphanumeric characters and spaces are allowed."
   * 6. Add valid options, then click "Update Field"
   * 7. EXPECTED: If any existing options in the list contain special characters,
   *    error should appear: "Some dropdown options contain special characters..."
   * 8. Field should NOT be updated
   *
   * TEST SCENARIO 5: Saving Draft with Invalid Options
   * ----------------------------------------------------------------------------
   * 1. Add/edit dropdown options (ensure at least one has special characters)
   * 2. Make other changes to fields (toggle, required, etc.)
   * 3. Click "Save as Draft" button
   * 4. EXPECTED: Error message should appear listing field names with invalid options:
   *    "Some dropdown options in the following fields contain special characters: [Field Name].
   *     Only alphanumeric characters and spaces are allowed."
   * 5. Draft should NOT be saved
   * 6. Fix invalid options and try again - should save successfully
   *
   * TEST SCENARIO 6: Publishing with Invalid Options
   * ----------------------------------------------------------------------------
   * 1. Add/edit dropdown options with special characters
   * 2. Click "Publish" button
   * 3. EXPECTED: Since draft save is called first, validation will catch invalid options
   *    and prevent publishing
   * 4. Error message should appear before publish attempt
   *
   * VALIDATION RULES:
   * - Allowed: Letters (a-z, A-Z), Numbers (0-9), Spaces
   * - Rejected: @, #, $, %, &, *, (, ), -, _, +, =, [, ], {, }, |, \, /, <, >, ?, !, etc.
   *
   * VERIFICATION POINTS:
   * - Check browser console for any errors
   * - Verify error messages are user-friendly and clear
   * - Confirm invalid options are NOT saved to systemDefinedOpenFields state
   * - Confirm invalid options are NOT persisted to backend
   * - Verify originalSystemDefinedOpenFields remains unchanged when validation fails
   *
   * ============================================================================
   */

  /**
   * Validate dropdown option value (alphanumeric and spaces only)
   * @param value - The option value to validate
   * @returns true if valid, false otherwise
   */
  const validateDropdownOption = (value: string): boolean => {
    if (!value || value.trim() === '') {
      return false;
    }
    const alphanumericRegex = /^[a-zA-Z0-9\s]+$/;
    return alphanumericRegex.test(value.trim());
  };

  /**
   * Save dropdown option changes back to the main field state
   * Updates the systemDefinedOpenFields with the modified dropdown options
   */
  function triggerOptionUpdate() {
    if (!selectedFieldForOptions) {
      showSnackbar('error', 'No field selected for option update');
      return;
    }

    // Validate all active dropdown options before updating
    const activeOptions = selectedFieldForOptions.dropdownGroup?.values?.filter(option => !option.isDeleted) || [];
    const invalidOptions = activeOptions.filter(option => {
      const value = option.displayText || option.value || '';
      return !validateDropdownOption(value);
    });

    if (invalidOptions.length > 0) {
      showSnackbar('error', 'Some dropdown options contain special characters. Only alphanumeric characters and spaces are allowed.');
      return;
    }

    // Update the systemDefinedOpenFields with the modified dropdown options
    setSystemDefinedOpenFields(prevFields =>
      prevFields.map(field =>
        field.id === selectedFieldForOptions.id
          ? {
              ...field,
              dropdownGroup: selectedFieldForOptions.dropdownGroup,
            }
          : field
      )
    );

    showSnackbar('success', 'Dropdown options updated successfully');
  }

  // State for drag and drop
  const [draggedOptionId, setDraggedOptionId] = useState<string | null>(null);
  const [dragOverOptionId, setDragOverOptionId] = useState<string | null>(null);

  /**
   * Handle drag start event
   * @param e - Drag event
   * @param id - ID of the dragged option
   */
  const handleDropdownOptionDragStart = (e: React.DragEvent, id: string) => {
    setDraggedOptionId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  /**
   * Handle drag over event - determines if drop is allowed
   * @param e - Drag event
   * @param id - ID of the option being dragged over
   */
  const handleDropdownOptionDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    if (draggedOptionId !== id) {
      setDragOverOptionId(id);
    }
  };

  /**
   * Handle drop event - reorder the options and update sortOrder
   * @param e - Drag event
   * @param targetId - ID of the option where the item is dropped
   */
  const handleDropdownOptionDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();

    if (!draggedOptionId || !selectedFieldForOptions?.dropdownGroup?.values) {
      return;
    }

    // Don't do anything if dropped on itself
    if (draggedOptionId === targetId) {
      setDraggedOptionId(null);
      setDragOverOptionId(null);
      return;
    }

    const values = selectedFieldForOptions.dropdownGroup.values;
    const draggedIndex = values.findIndex(opt => opt.id === draggedOptionId);
    const targetIndex = values.findIndex(opt => opt.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) {
      return;
    }

    // Create a new array with reordered items
    const newValues = [...values];
    const [draggedItem] = newValues.splice(draggedIndex, 1);
    newValues.splice(targetIndex, 0, draggedItem);

    // Update sortOrder for all items based on new positions
    const reorderedValues = newValues.map((val, idx) => ({
      ...val,
      sortOrder: idx,
    }));

    // Update the selectedFieldForOptions state
    setSelectedFieldForOptions(prev => ({
      ...prev,
      dropdownGroup: {
        ...prev.dropdownGroup,
        values: reorderedValues,
      },
    }));

    // Clear drag state
    setDraggedOptionId(null);
    setDragOverOptionId(null);
  };

  /**
   * Handle drag leave event - clear visual feedback
   */
  const handleDropdownOptionDragLeave = () => {
    setDragOverOptionId(null);
  };

  /**
   * Handle drag end event - cleanup drag state
   */
  const handleDropdownOptionDragEnd = () => {
    setDraggedOptionId(null);
    setDragOverOptionId(null);
  };

  function handleFieldMenuOpen(event: any, field: Field) {
    setFieldMenuAnchor(event.currentTarget);
    setSelectedField(field);
  }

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

  const handleDDOptionsOpen = (field: Field) => {
    // Extract dropdown options if it's a dropdown field
    const dropdownOptions =
      field.dataType?.id === FieldType.Dropdown ? field.dropdownGroup?.values?.filter(v => !v.isDeleted).map(v => v.displayText || v.value || '') || [] : [];

    setEditCustomField({
      label: field.displayName || field.fieldName || '',
      alias: field.fieldAlias || '',
      type: field.dataType?.id || '',
      required: field.isRequired || false,
      showInSummary: field.isActive || false,
      dropdownOptions: dropdownOptions,
      isConfigurable: field.isConfigurable, // Default to true if undefined
    });

    setEditingFieldIdForDrawer(field?.id ?? null);
    setOpenEditField(true);
  };

  /**
   * Handle adding a dropdown option in edit field drawer
   */
  const handleAddEditFieldDropdownOption = (isEditMode: boolean) => {
    if (!editFieldDropdownOption.trim()) {
      showSnackbar('error', 'Please enter a value.');
      return;
    }

    // Validate alphanumeric and spaces only
    const alphanumericRegex = /^[a-zA-Z0-9\s]+$/;
    if (!alphanumericRegex.test(editFieldDropdownOption.trim())) {
      showSnackbar('error', 'Only alphanumeric characters and spaces are allowed.');
      return;
    }

    // Check for duplicates (case-insensitive)
    const trimmedValue = editFieldDropdownOption.trim();
    const trimmedLower = trimmedValue.toLowerCase();
    const duplicate = editCustomField.dropdownOptions.find((option: string) => option.toLowerCase() === trimmedLower);

    if (duplicate) {
      showSnackbar('error', 'This value already exists in the list.');
      return;
    }

    setEditCustomField({
      ...editCustomField,
      dropdownOptions: [...editCustomField.dropdownOptions, trimmedValue],
    });
    setEditFieldDropdownOption('');
    showSnackbar('success', 'Option added successfully.');
  };

  /**
   * Handle updating a dropdown option in edit field drawer
   */
  const handleUpdateEditFieldDropdownOption = () => {
    if (editFieldEditingOptionIndex === null) return;

    if (!editFieldEditingOptionValue.trim()) {
      showSnackbar('error', 'Option value cannot be empty.');
      return;
    }

    // Validate alphanumeric and spaces only
    const alphanumericRegex = /^[a-zA-Z0-9\s]+$/;
    if (!alphanumericRegex.test(editFieldEditingOptionValue.trim())) {
      showSnackbar('error', 'Only alphanumeric characters and spaces are allowed.');
      return;
    }

    // Check for duplicates (excluding current option)
    const trimmedValue = editFieldEditingOptionValue.trim();
    const trimmedLower = trimmedValue.toLowerCase();
    const duplicate = editCustomField.dropdownOptions.find(
      (option: string, index: number) => index !== editFieldEditingOptionIndex && option.toLowerCase() === trimmedLower
    );

    if (duplicate) {
      showSnackbar('error', 'This value already exists in the list.');
      return;
    }

    const updatedOptions = [...editCustomField.dropdownOptions];
    updatedOptions[editFieldEditingOptionIndex] = trimmedValue;
    setEditCustomField({
      ...editCustomField,
      dropdownOptions: updatedOptions,
    });
    setEditFieldEditingOptionIndex(null);
    setEditFieldEditingOptionValue('');
    showSnackbar('success', 'Option updated successfully.');
  };

  /**
   * Cancel editing dropdown option in edit field drawer
   */
  const handleCancelEditFieldDropdownOption = () => {
    setEditFieldEditingOptionIndex(null);
    setEditFieldEditingOptionValue('');
  };

  /**
   * Handle drag start for dropdown options in edit field drawer
   */
  const handleEditFieldOptionDragStart = (e: React.DragEvent, index: number) => {
    setEditFieldDraggedOptionIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  /**
   * Handle drag over for dropdown options in edit field drawer
   */
  const handleEditFieldOptionDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    if (editFieldDraggedOptionIndex !== index) {
      setEditFieldDragOverOptionIndex(index);
    }
  };

  /**
   * Handle drop for dropdown options in edit field drawer
   */
  const handleEditFieldOptionDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();

    if (editFieldDraggedOptionIndex === null || editFieldDraggedOptionIndex === targetIndex) {
      setEditFieldDraggedOptionIndex(null);
      setEditFieldDragOverOptionIndex(null);
      return;
    }

    const newOptions = [...editCustomField.dropdownOptions];
    const [draggedItem] = newOptions.splice(editFieldDraggedOptionIndex, 1);
    newOptions.splice(targetIndex, 0, draggedItem);

    setEditCustomField({
      ...editCustomField,
      dropdownOptions: newOptions,
    });

    setEditFieldDraggedOptionIndex(null);
    setEditFieldDragOverOptionIndex(null);
  };

  /**
   * Handle drag leave for dropdown options in edit field drawer
   */
  const handleEditFieldOptionDragLeave = () => {
    setEditFieldDragOverOptionIndex(null);
  };

  /**
   * Open edit field dropdown option menu
   */
  const handleEditFieldOptionMenuOpen = (event: React.MouseEvent<HTMLElement>, index: number) => {
    event.stopPropagation();
    setEditFieldOptionMenuAnchor(event.currentTarget);
    setEditFieldSelectedOptionIndex(index);
  };

  /**
   * Close edit field dropdown option menu
   */
  const handleEditFieldOptionMenuClose = () => {
    setEditFieldOptionMenuAnchor(null);
    setEditFieldSelectedOptionIndex(null);
  };

  /**
   * Handle edit option from menu
   */
  const handleEditFieldOptionFromMenu = () => {
    if (editFieldSelectedOptionIndex !== null) {
      setEditFieldEditingOptionIndex(editFieldSelectedOptionIndex);
      setEditFieldEditingOptionValue(editCustomField.dropdownOptions[editFieldSelectedOptionIndex]);
    }
    handleEditFieldOptionMenuClose();
  };

  /**
   * Handle delete option from menu
   */
  const handleDeleteEditFieldOption = () => {
    if (editFieldSelectedOptionIndex === null) return;

    // Check if this is the last active option
    const activeOptionsCount = editCustomField.dropdownOptions.length;

    if (activeOptionsCount === 1) {
      showSnackbar('error', 'Cannot delete the last option. At least one option must exist for a dropdown field.');
      handleEditFieldOptionMenuClose();
      return;
    }

    // Remove the option from the array
    const updatedOptions = editCustomField.dropdownOptions.filter((_: string, index: number) => index !== editFieldSelectedOptionIndex);

    setEditCustomField({
      ...editCustomField,
      dropdownOptions: updatedOptions,
    });

    handleEditFieldOptionMenuClose();
    showSnackbar('success', 'Option deleted successfully.');
  };

  /**
   * Handle updating the custom field
   */
  const handleUpdateCustomField = () => {
    if (!editingFieldIdForDrawer) return;

    // If it's a dropdown field, validate all options before updating
    const currentField = systemDefinedOpenFields.find(field => field.id === editingFieldIdForDrawer);
    if (currentField?.dataType?.id === FieldType.Dropdown && editCustomField.type === FieldType.Dropdown) {
      // Validate all dropdown options
      const invalidOptions = editCustomField.dropdownOptions.filter((option: string) => !validateDropdownOption(option));

      if (invalidOptions.length > 0) {
        showSnackbar('error', 'Some dropdown options contain special characters. Only alphanumeric characters and spaces are allowed.');
        return;
      }
    }

    // Update the field in systemDefinedOpenFields
    setSystemDefinedOpenFields(prevFields =>
      prevFields.map(field => {
        if (field.id === editingFieldIdForDrawer) {
          const updatedField = {
            ...field,
            fieldAlias: editCustomField.alias,
            isRequired: editCustomField.required,
            isActive: editCustomField.showInSummary,
          };

          // If it's a dropdown field, update the dropdown options
          if (field.dataType?.id === FieldType.Dropdown && editCustomField.type === FieldType.Dropdown) {
            // Convert the simple string array back to the full dropdown structure
            const updatedValues = editCustomField.dropdownOptions.map((option: string, index: number) => {
              // Try to find existing option to preserve ID
              const existingOption = field.dropdownGroup?.values?.find(v => v.displayText === option || v.value === option);

              return {
                id: existingOption?.id || ulid(),
                value: option,
                displayText: option,
                isActive: true,
                isDeleted: false,
                sortOrder: index,
              };
            });

            // Mark removed options as deleted
            const deletedOptions =
              field.dropdownGroup?.values
                ?.filter(v => !v.isDeleted && !editCustomField.dropdownOptions.includes(v.displayText || v.value))
                .map(v => ({ ...v, isDeleted: true })) || [];

            updatedField.dropdownGroup = {
              ...field.dropdownGroup,
              values: [...updatedValues, ...deletedOptions],
            };
          }

          return updatedField;
        }
        return field;
      })
    );

    setOpenEditField(false);
    showSnackbar('success', 'Field updated successfully.');
  };

  return (
    <>
      {/* Chip-style switch buttons */}
      <Grid container spacing={0} mt={'0 !important'}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Box sx={{ mt: '0 !important', py: 2, '&:hover': { '.menu-button': { opacity: 1 } } }}>
            <Stack direction='row' spacing={1} alignItems='center'>
              {/* {JSON.stringify(chipViews)} */}
              {chipViews.map(view => (
                <Box
                  key={view?.name}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    /* '&:hover': { '.menu-button': { opacity: 1 } }, */
                  }}
                >
                  {editingChipId === view.id ? (
                    // Inline editing mode
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <TextField
                        value={editingChipName}
                        onChange={e => setEditingChipName(e.target.value)}
                        variant='outlined'
                        size='small'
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
                      <IconButton size='small' onClick={handleSaveEdit} sx={{ color: 'success.main' }}>
                        <FontAwesomeIcon icon={faCheck} fontSize={16} />
                      </IconButton>
                      <IconButton size='small' onClick={handleCancelEdit} sx={{ color: 'error.main' }}>
                        <FontAwesomeIcon icon={faTimes} fontSize={16} />
                      </IconButton>
                    </Box>
                  ) : (
                    // Normal chip display
                    <>
                      <Tooltip
                        title={(() => {
                          const tooltips = [];
                          if (view.isDefault) {
                            tooltips.push('Default category');
                          }
                          if (selectedChipView == view.name && hasUnsavedChanges) {
                            tooltips.push('Unsaved changes');
                          }
                          return tooltips.join(' • ');
                        })()}
                        arrow
                      >
                        <Chip
                          label={view.label || view.name}
                          icon={selectedChipView == view.name && hasUnsavedChanges ? <DriveFileRenameOutlineIcon /> : undefined}
                          size='small'
                          onClick={() => handleChipViewChange(view)}
                          variant={selectedChipView == view.name ? 'filled' : 'outlined'}
                          sx={{
                            backgroundColor: selectedChipView === view.name ? 'primary.main' : 'transparent',
                            color: selectedChipView === view.name ? 'white' : 'text.secondary',
                            borderColor: selectedChipView === view.name ? 'primary.main' : 'grey.300',
                            '&:hover': {
                              backgroundColor: selectedChipView === view.name ? 'primary.dark' : 'grey.100',
                            },
                            fontWeight: selectedChipView === view.name ? 600 : 400,
                            borderRadius: '20px',
                            px: 2,
                            py: 1,
                            height: '36px',
                            textTransform: 'uppercase',
                          }}
                        />
                      </Tooltip>
                      {
                        <IconButton
                          size='small'
                          onClick={e => handleMenuOpen(e, view)}
                          className='menu-button'
                          sx={{
                            width: '24px',
                            height: '24px',
                            color: 'grey.500',
                            opacity: 0,
                            transition: 'opacity 0.3s ease-in-out',
                            '&:hover': {
                              color: 'primary.main',
                              backgroundColor: 'primary.50',
                            },
                          }}
                        >
                          <MoreVertIcon fontSize='small' />
                        </IconButton>
                      }
                    </>
                  )}
                </Box>
              ))}
              {isAddingNew ? (
                // Inline add new chip mode
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <TextField
                    value={newChipName}
                    onChange={e => setNewChipName(e.target.value)}
                    variant='outlined'
                    size='small'
                    placeholder='Enter category name'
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
        </Grid>
      </Grid>
      <Scrollbar sx={{ height: 'calc(100vh - 238px)', marginTop: '0 !important', overflowX: 'hidden' }} autoHide={true}>
        <Grid container spacing={2} rowSpacing={2}>
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            {/*Card for System Fields - Core and Optional Fields Combined*/}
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
                subheader='Predefined fields that capture essential location details, with options to enable or customize additional fields as needed'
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

              {isDataLoading ? (
                <Skeleton width={300} height={30} animation='wave' variant='rounded' />
              ) : (
                <>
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
                                {systemDefinedEssentialsFields.length} Fields
                              </SeverityPill>
                            </Stack>
                            <Typography variant='h6' sx={{ color: 'text.secondary', mt: 0.5 }}>
                              Mandatory system fields that cannot be removed or modified
                            </Typography>
                            <Grid container spacing={2} mt={2}>
                              <Grid xs={12} display='grid' gridTemplateColumns='repeat(1, 1fr)' gap={2}>
                                {systemDefinedEssentialsFields.map(field => (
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
                                              {field.displayName || field.fieldAlias}
                                            </Typography>
                                            <Chip label={field?.dataType?.displayName || 'Text'} size='small' color='primary' variant='outlined' />
                                          </Stack>
                                        </Stack>
                                        <Stack direction='row' alignItems='center' gap={1}>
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
                                {systemDefinedOpenFields.filter(field => field.isActive).length}/{systemDefinedOpenFields.length} Selected
                              </SeverityPill>
                            </Stack>
                            <Typography variant='h6' sx={{ color: 'text.secondary', mt: 0.5 }}>
                              Additional system-provided fields that can be toggled on or off based on your needs
                            </Typography>
                            <Grid container spacing={2} flex={1} mt={2}>
                              <Grid xs={12} display='grid' gridTemplateColumns='repeat(1, 1fr)' gap={2}>
                                {systemDefinedOpenFields && systemDefinedOpenFields.length ? (
                                  <>
                                    {systemDefinedOpenFields.map(field => (
                                      <Card
                                        sx={{
                                          display: 'flex',
                                          flexDirection: 'column',
                                          opacity: field.isActive ? 1 : 0.8,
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
                                            <Stack flexDirection='row' gap={1} alignItems='center'>
                                              <Stack direction='row' alignItems='center' gap={0} minHeight={'32px'}>
                                                <Stack>
                                                  <Checkbox checked={field.isActive} onChange={() => handleFieldToggle(field.id)} />
                                                </Stack>
                                                <Typography variant='h6' sx={{ lineHeight: 1 }}>
                                                  {field.fieldAlias || field.displayName}
                                                </Typography>
                                              </Stack>
                                              <Stack direction='row' alignItems='center' gap={1}>
                                                <Chip label={field?.dataType?.displayName || ''} size='small' color='primary' variant='outlined' />
                                              </Stack>
                                            </Stack>
                                            <Stack direction='row' gap={1} alignItems='center'>
                                              <FormControlLabel
                                                sx={{ margin: 0 }}
                                                control={
                                                  <Switch
                                                    disabled={!field.isActive}
                                                    checked={field.isRequired}
                                                    onChange={() => handleMandatoryToggle(field.id)}
                                                  />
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
                                    ))}
                                  </>
                                ) : (
                                  <>
                                    <Typography variant='h6' sx={{ lineHeight: 1 }}>
                                      Sorry, System-provided optional fields are not available.
                                    </Typography>
                                  </>
                                )}
                              </Grid>
                            </Grid>
                          </Stack>
                        </Grid>
                      </Grid>
                    </CardContent>
                  )}
                </>
              )}
            </Card>
          </Grid>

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

          <CustomDrawer
            isOpen={openDDOptions}
            onClose={handleDDOptionsClose}
            title='Manage Options'
            subTitle={selectedFieldLabel}
            titleColor='text.primary'
            subTitleColor='text.secondary'
            subTitleVariant='body1'
            hideBackDrop={true}
            commentStyle={false}
            selectableBackground={true}
            drawerWidth={'450px'}
            content={
              <Stack gap={2}>
                <Typography variant='body1'>Add Value </Typography>
                <Stack direction='row' gap={1}>
                  <TextField
                    fullWidth
                    placeholder='Option'
                    size='small'
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    inputProps={{ maxLength: 50 }}
                    sx={{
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
                        paddingTop: '8px !important',
                        paddingBottom: '8px !important',
                        fontSize: '16px',
                      },
                    }}
                  />
                  <Button variant='contained' color='primary' size='small' onClick={handleAddOption}>
                    Add
                  </Button>
                </Stack>
                <Scrollbar
                  sx={{
                    height: 'calc(100vh - 296px)',
                    overflowX: 'hidden',
                  }}
                  autoHide={true}
                >
                  <Stack spacing={2}>
                    <List sx={{ gap: 1, display: 'flex', flexDirection: 'column', padding: 0 }}>
                      {(() => {
                        const activeOptions = selectedFieldForOptions?.dropdownGroup?.values?.filter(option => !option.isDeleted) || [];
                        const isDraggable = activeOptions.length > 1;

                        return activeOptions.map(option => {
                          const isBeingDragged = draggedOptionId === option.id;
                          const isDraggedOver = dragOverOptionId === option.id;
                          const isEditing = editingDropdownOptionId === option.id;

                          // If this option is being edited, show inline edit mode
                          if (isEditing) {
                            return (
                              <ListItem
                                key={option.id}
                                sx={{
                                  borderRadius: '8px',
                                  backgroundColor: 'action.hover',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                  padding: 2,
                                }}
                              >
                                <TextField
                                  value={editingDropdownOptionValue}
                                  onChange={e => setEditingDropdownOptionValue(e.target.value)}
                                  variant='outlined'
                                  size='small'
                                  fullWidth
                                  inputProps={{ maxLength: 50 }}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      backgroundColor: 'white',
                                    },
                                  }}
                                  autoFocus
                                />
                                <IconButton size='small' onClick={handleSaveDropdownOptionEdit} sx={{ color: 'success.main' }}>
                                  <FontAwesomeIcon icon={faCheck} fontSize={16} />
                                </IconButton>
                                <IconButton size='small' onClick={handleCancelDropdownOptionEdit} sx={{ color: 'error.main' }}>
                                  <FontAwesomeIcon icon={faTimes} fontSize={16} />
                                </IconButton>
                              </ListItem>
                            );
                          }

                          // Normal display mode with menu
                          return (
                            <ListItem
                              draggable={isDraggable}
                              onDragStart={isDraggable ? e => handleDropdownOptionDragStart(e, option.id) : undefined}
                              onDragOver={isDraggable ? e => handleDropdownOptionDragOver(e, option.id) : undefined}
                              onDragLeave={isDraggable ? handleDropdownOptionDragLeave : undefined}
                              onDrop={isDraggable ? e => handleDropdownOptionDrop(e, option.id) : undefined}
                              onDragEnd={isDraggable ? handleDropdownOptionDragEnd : undefined}
                              key={option.id}
                              sx={{
                                borderRadius: '8px',
                                backgroundColor: isBeingDragged ? 'action.selected' : isDraggedOver ? 'primary.lighter' : 'action.hover',
                                opacity: isBeingDragged ? 0.5 : 1,
                                border: isDraggedOver ? '2px dashed' : '2px solid transparent',
                                borderColor: isDraggedOver ? 'primary.main' : 'transparent',
                                transition: isDraggable ? 'all 0.2s ease-in-out' : 'none',
                                cursor: isDraggable ? 'grab' : 'default',
                                '&:active': {
                                  cursor: isDraggable ? 'grabbing' : 'default',
                                },
                                transform: isDraggedOver ? 'scale(1.02)' : 'scale(1)',
                              }}
                            >
                              <ListItemText primary={option.displayText} />
                              <ListItemSecondaryAction>
                                <Stack direction='row' spacing={0.5}>
                                  <IconButton
                                    size='small'
                                    onClick={e => handleDropdownOptionMenuOpen(e, option)}
                                    sx={{
                                      fontSize: '16px',
                                      '&:hover': { color: 'primary.main' },
                                    }}
                                  >
                                    <MoreVertIcon fontSize='small' />
                                  </IconButton>
                                  <IconButton
                                    edge='end'
                                    aria-label='delete'
                                    sx={{
                                      fontSize: '16px',
                                      '&:hover': { color: 'error.main' },
                                    }}
                                    onClick={() => handleDeleteOption(option.id)}
                                  >
                                    <FontAwesomeIcon icon={faTrash} />
                                  </IconButton>
                                </Stack>
                              </ListItemSecondaryAction>
                            </ListItem>
                          );
                        });
                      })()}
                    </List>
                  </Stack>
                </Scrollbar>
                <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
                  <Button variant='text' color='primary' size='small' onClick={handleDDOptionsClose}>
                    Cancel
                  </Button>
                  <Button
                    variant='contained'
                    color='primary'
                    size='small'
                    onClick={() => {
                      triggerOptionUpdate();
                      handleDDOptionsClose();
                    }}
                  >
                    Save Changes
                  </Button>
                </Stack>
              </Stack>
            }
          />

          {/* Edit Field Drawer */}
          <CustomDrawer
            isOpen={openEditField}
            onClose={() => setOpenEditField(false)}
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
                    height: 'calc(100vh - 206px)',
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
                        onChange={e => setEditCustomField({ ...editCustomField, alias: e.target.value })}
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
                          disabled={true}
                          labelId='select-label'
                          placeholder='Select field type'
                          value={editCustomField.type}
                          onChange={e => setEditCustomField({ ...editCustomField, type: e.target.value as string })}
                          displayEmpty
                        >
                          {fieldTypes.map(type => (
                            <MenuItem key={type.id} value={type.id}>
                              <Typography>{type.displayName || type.typeName}</Typography>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Box>

                    {editCustomField.type === FieldType.Dropdown && (
                      <Box sx={{ mb: 1.5 }}>
                        <Typography variant='subtitle1' sx={{ mb: 1 }}>
                          Dropdown Options
                        </Typography>
                        <Stack spacing={2}>
                          <Stack direction='row' alignItems='flex-start' spacing={1}>
                            <Stack flex={1}>
                              <TextField
                                fullWidth
                                label='Add value'
                                required
                                placeholder='Add value'
                                inputProps={{ maxLength: 50 }}
                                value={editFieldDropdownOption}
                                onChange={e => setEditFieldDropdownOption(e.target.value)}
                                onKeyPress={e => {
                                  if (e.key === 'Enter' && editCustomField.isConfigurable) {
                                    handleAddEditFieldDropdownOption(true);
                                  }
                                }}
                                disabled={!editCustomField.isConfigurable}
                              />
                              <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                                {editCustomField.isConfigurable
                                  ? `${editFieldDropdownOption.length}/50 characters`
                                  : 'Options are not configurable for this field'}
                              </Typography>
                            </Stack>

                            <Button
                              sx={{ mt: '8px !important' }}
                              variant='contained'
                              onClick={() => handleAddEditFieldDropdownOption(true)}
                              disabled={!editFieldDropdownOption.trim() || !editCustomField.isConfigurable}
                            >
                              Add
                            </Button>
                          </Stack>
                          {editCustomField.dropdownOptions.map((option: string, index: number) => {
                            const isDraggable = editCustomField.dropdownOptions.length > 1 && editCustomField.isConfigurable;
                            return (
                              <Stack
                                key={index}
                                direction='row'
                                alignItems='center'
                                spacing={1}
                                onDragOver={isDraggable ? e => handleEditFieldOptionDragOver(e, index) : undefined}
                                onDragLeave={isDraggable ? handleEditFieldOptionDragLeave : undefined}
                                onDrop={isDraggable ? e => handleEditFieldOptionDrop(e, index) : undefined}
                                sx={{
                                  opacity: isDraggable && editFieldDraggedOptionIndex === index ? 0.5 : 1,
                                  transform: isDraggable && editFieldDragOverOptionIndex === index ? 'scale(1.02)' : 'scale(1)',
                                  transition: isDraggable ? 'all 0.2s ease-in-out' : 'none',
                                  cursor: isDraggable ? 'grab' : 'default',
                                  '&:active': {
                                    cursor: isDraggable ? 'grabbing' : 'default',
                                  },
                                }}
                              >
                                {isDraggable && (
                                  <IconButton
                                    size='small'
                                    draggable
                                    onDragStart={e => handleEditFieldOptionDragStart(e, index)}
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
                                  value={editFieldEditingOptionIndex === index ? editFieldEditingOptionValue : option}
                                  disabled={editFieldEditingOptionIndex !== index}
                                  onChange={e => {
                                    if (editFieldEditingOptionIndex === index) {
                                      setEditFieldEditingOptionValue(e.target.value);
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
                                {editFieldEditingOptionIndex === index ? (
                                  <Stack direction='row' spacing={0.5}>
                                    <IconButton
                                      size='small'
                                      onClick={handleUpdateEditFieldDropdownOption}
                                      disabled={!editFieldEditingOptionValue.trim()}
                                      sx={{ color: 'success.main' }}
                                    >
                                      <FontAwesomeIcon icon={faCheck} fontSize={16} />
                                    </IconButton>
                                    <IconButton size='small' onClick={handleCancelEditFieldDropdownOption} sx={{ color: 'error.main' }}>
                                      <FontAwesomeIcon icon={faTimes} fontSize={16} />
                                    </IconButton>
                                  </Stack>
                                ) : (
                                  editCustomField.isConfigurable && (
                                    <IconButton size='small' onClick={e => handleEditFieldOptionMenuOpen(e, index)} sx={{ color: 'text.secondary' }}>
                                      <FontAwesomeIcon icon={faEllipsisVertical} />
                                    </IconButton>
                                  )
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
                  <Button onClick={() => setOpenEditField(false)} variant='outlined'>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUpdateCustomField}
                    variant='contained'
                    disabled={!editCustomField.label.trim() || (editCustomField.type === FieldType.Dropdown && editCustomField.dropdownOptions.length === 0)}
                  >
                    Update Field
                  </Button>
                </Stack>
              </Stack>
            }
          />

          {/* Edit Field Dropdown Option Menu */}
          <Menu
            anchorEl={editFieldOptionMenuAnchor}
            open={Boolean(editFieldOptionMenuAnchor)}
            onClose={handleEditFieldOptionMenuClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            slotProps={{
              paper: {
                sx: {
                  mt: 1,
                },
              },
            }}
          >
            <MenuItem onClick={handleEditFieldOptionFromMenu}>
              <FontAwesomeIcon icon={faPencil} style={{ marginRight: '8px' }} />
              Edit
            </MenuItem>
            <MenuItem onClick={handleDeleteEditFieldOption} sx={{ color: 'error.main' }}>
              <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
              Delete
            </MenuItem>
          </Menu>

          {/*User Defined Fields Rendering*/}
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

              {isDataLoading ? (
                <Skeleton width={300} height={30} animation='wave' variant='rounded' />
              ) : (
                <>
                  {isCustomFieldsExpanded && (
                    <CardContent sx={{ padding: '24px !important' }}>
                      <EntityCustomFields userDefinedOpenFields={userDefinedOpenFields} onSectionsChange={handleSectionsChange} />
                    </CardContent>
                  )}
                </>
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
          {/*Current Draft ID : {JSON.stringify(currentDraftId)}*/}
          {/*<br />*/}
          {/*Current Category ID: {JSON.stringify(selectedCategoryId)}*/}

          <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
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
              id='btn-draft-survey'
              variant='text'
              color='primary'
              disabled={(!isSystemDefinedOpenFieldsDirty && !isUserDefinedSectionsDirty) || isSavingDraft || isPublishing}
              onClick={() => {
                triggerDraftChanges();
                // Handle draft save logic here
              }}
            >
              {isSavingDraft ? 'Saving...' : 'Save as Draft'}
            </Button>

            <Button
              id='btn-publish-survey'
              variant='contained'
              color='primary'
              disabled={(!hasUnsavedChanges && (!currentDraftId || currentDraftId.length === 0)) || isSavingDraft || isPublishing || hasEmptySections}
              onClick={async () => {
                await triggerPublishChanges();
              }}
            >
              {isPublishing ? 'Publishing...' : 'Publish'}
            </Button>
          </Stack>
        </Grid>
      </Grid>

      {/* Three-dots menu for category chips */}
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
          <EditIcon fontSize='small' sx={{ mr: 1 }} />
          Rename
        </MenuItem>
        {chipViews.length > 1 && !editingChip?.isDefault && (
          <MenuItem onClick={handleDeleteChip} sx={{ color: 'error.main' }}>
            <DeleteIcon fontSize='small' sx={{ mr: 1 }} />
            Delete
          </MenuItem>
        )}
      </Menu>

      {/* Three-dots menu for dropdown options */}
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
        slotProps={{
          paper: {
            sx: {
              mt: 1,
            },
          },
        }}
      >
        <MenuItem onClick={handleEditDropdownOption}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit
        </MenuItem>
      </Menu>

      {/* Conflict Resolution Dialog */}
      <Dialog
        open={isConflictDialogOpen}
        onClose={handleConflictDismiss}
        maxWidth='sm'
        fullWidth
        aria-labelledby='conflict-dialog-title'
        aria-describedby='conflict-dialog-description'
      >
        <DialogTitle id='conflict-dialog-title'>Draft Conflict Detected</DialogTitle>
        <DialogContent>
          <Typography variant='body1' id='conflict-dialog-description'>
            Existing draft detected for this category. Proceed to overwrite the previous draft with the current version?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ padding: 2, gap: 1 }}>
          <Button onClick={handleConflictDismiss} variant='outlined' color='inherit'>
            Dismiss Draft
          </Button>
          <Button onClick={handleConflictOverwrite} variant='contained' color='primary' autoFocus>
            Overwrite Draft
          </Button>
        </DialogActions>
      </Dialog>

      {/* Unsaved Changes Dialog */}
      <CustomDialog
        id='unsaved-changes-dialog-title'
        isOpen={isUnsavedChangesDialogOpen}
        onClose={handleCancelSwitch}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title={'Unsaved Changes'}
        content={'You have unsaved changes in the current category. What would you like to do?'}
        button1Text={'Cancel'}
        button2Text={'Discard Changes'}
        button3Text={isSavingDraft ? 'Saving...' : 'Save as Draft'}
        button1Disabled={isSavingDraft}
        button2Disabled={isSavingDraft}
        button3Disabled={isSavingDraft}
        Button1={() => {
          handleCancelSwitch();
        }}
        Button2={async () => {
          handleDiscardAndSwitch();
        }}
        Button3={() => {
          handleSaveAndSwitch();
        }}
      />
    </>
  );
};
