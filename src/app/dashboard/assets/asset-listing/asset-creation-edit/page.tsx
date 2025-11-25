'use client';
import { env } from '@/lib/utils/environment';
import React, { useState, useCallback, useRef, useEffect, ChangeEvent } from 'react';
import {
  Button,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Autocomplete,
  TextField,
  Box,
  IconButton,
  Stack,
  List,
  ListItem,
  SvgIcon,
  useTheme,
  Typography,
  CircularProgress,
  LinearProgress,
  Skeleton,
  Switch,
  Backdrop,
  Dialog,
  DialogContent,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileImage } from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faTriangleExclamation } from '@fortawesome/pro-solid-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import { FileIcon } from 'src/components/file-icon';
import { FileDropzone } from 'src/components/file-dropzone';
import { Scrollbar } from '@/components/scrollbar';
import { locationsApi } from '@/app/api/locations';
import { assetTypesApi } from '@/app/api/assets/asset-types';
import { AssetType } from '@/types/asset-types';
import { assetsCreationAPI } from '@/app/api/assets/creation-editing';
import {
  AssetTypeFormConfiguration,
  ConfiguredField,
  CreateAssetRequest,
  FieldResponse,
  AssetDefaultQuestionsType,
  UpdateAssetRequest,
  DetailedFieldResponse,
} from '@/types/assets';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { partDefinitionsApi } from '@/app/api/assets/asset-types/part-definitions';
import { PartDefinition } from '@/types/part-definitions';
import { storageApi } from '@/app/api/storage';
import { UploadFileResponse } from '@/types/storage';
import { MediaFile } from '@/types/assets';
import { useUI } from '@/lib/hooks/use-ui';
import { useAssetFormValidation } from '@/lib/hooks/use-asset-form-validation';
import { ManufacturerAutocomplete } from '@/custom-components/manufacturer-management/ManufacturerAutocomplete';
import { ManufacturerDrawer } from '@/custom-components/manufacturer-management/ManufacturerDrawer';
import type { Manufacturer } from '@/types/manufacturer-management';
import { Link } from '@mui/material';
import { faCirclePlus } from '@fortawesome/pro-light-svg-icons';

// Types
interface FileWithPath extends File {
  path?: string;
}

interface LocationOption {
  id: string;
  name: string;
  address: string;
}

// Mock data

const ManufacturerMockData = [
  { id: 0, name: 'Nokia' },
  { id: 1, name: 'Ericsson' },
  { id: 2, name: 'Perkins' },
  { id: 3, name: 'Eltek' },
  { id: 4, name: 'Excide' },
  { id: 5, name: 'EnerSys' },
];

interface CreationEditPageProps {
  isDrawerOpen?: boolean;
  onDrawerClose?: () => void;
  assetId?: string;
  onAssetCreated?: (assetId: string) => void;
  onAssetUpdated?: (assetId: string) => void;
}

const CreationEditPage = ({ isDrawerOpen, onDrawerClose, assetId, onAssetCreated, onAssetUpdated }: CreationEditPageProps = {}) => {
  const theme = useTheme();
  const { showSnackbar } = useUI();

  // Constants
  const MAX_FILE_SIZE_MB = 10;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024; // 10MB in bytes

  // Drawer state - use prop if provided, otherwise use internal state
  const [internalDrawerOpen, setInternalDrawerOpen] = useState(false);
  const drawerOpen = isDrawerOpen !== undefined ? isDrawerOpen : internalDrawerOpen;

  // Form state variables
  const [selectedLocation, setSelectedLocation] = useState<LocationOption | null>(null);
  const [allowTicketLinking, setAllowTicketLinking] = useState(false);
  const [locationOptions, setLocationOptions] = useState<LocationOption[]>([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');
  const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
  const [assetTypesLoading, setAssetTypesLoading] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedAssetTypeId, setSelectedAssetTypeId] = useState<string | null>(null);

  const [formConfiguration, setFormConfiguration] = useState<AssetTypeFormConfiguration | null>(null);
  const [assetDefinedQuestion, setAssetDefinedQuestion] = useState<CreateAssetRequest>(new CreateAssetRequest());
  const [formConfigLoading, setFormConfigLoading] = useState(false);
  const [formFieldValues, setFormFieldValues] = useState<Record<string, any>>({});
  // Store original field responses for dirty field tracking (edit mode only)
  const [originalFieldResponses, setOriginalFieldResponses] = useState<FieldResponse[]>([]);
  // Track which fields have been modified (by fieldTemplateId)
  const [dirtyFields, setDirtyFields] = useState<Set<string>>(new Set());
  // Track if location has changed
  const [isLocationDirty, setIsLocationDirty] = useState(false);
  // Store original location for comparison
  const [originalLocationId, setOriginalLocationId] = useState<string | null>(null);
  const [serializedValue, setSerializedValue] = useState<string | null>(null);
  const [partSelected, setPartSelected] = useState<string | null>(null);
  const [partNameSelected, setPartNameSelected] = useState<string | null>(null);
  const [partNameInputValue, setPartNameInputValue] = useState('');
  const [manufacturerValue, setManufacturerValue] = useState<string | null>(null);
  const [manufacturerInputValue, setManufacturerInputValue] = useState('');
  const [description, setDescription] = useState('');
  const [assetLabel, setAssetLabel] = useState<string | null>(null);
  const [domainNameSelected, setDomainNameSelected] = useState<string | null>(null);
  const [manufacturerList, setManufacturerList] = useState(ManufacturerMockData);

  // Part definitions state
  const [partDefinitions, setPartDefinitions] = useState<PartDefinition[]>([]);
  const [partDefinitionsLoading, setPartDefinitionsLoading] = useState(false);
  const [filteredPartNameOptions, setFilteredPartNameOptions] = useState<PartDefinition[]>([]);
  const [filteredPartNumberOptions, setFilteredPartNumberOptions] = useState<PartDefinition[]>([]);

  // File upload states
  const [partNameFiles, setPartNameFiles] = useState<File[]>([]);
  const [partNumberFiles, setPartNumberFiles] = useState<File[]>([]);
  const [serialNumberFiles, setSerialNumberFiles] = useState<File[]>([]);
  const [fileUploadLoading, setFileUploadLoading] = useState(false);

  // Generic file upload state for Document/Media/Image fields
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [showProgress, setShowProgress] = useState<Record<string, boolean>>({});
  const [uploadComplete, setUploadComplete] = useState<Record<string, boolean>>({});

  // Dialog states
  const [isSuccessDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Manufacturer drawer states
  const [manufacturerDrawer, setManufacturerDrawer] = useState(false);
  const [manufacturerDrawerFieldId, setManufacturerDrawerFieldId] = useState<string | null>(null);
  const [newManufacturerName, setNewManufacturerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [touchedFields, setTouchedFields] = useState({
    name: false,
    phoneNumber: false,
  });

  // Refs for file inputs
  const partNamefileInputRef = useRef<HTMLInputElement | null>(null);
  const partNumberfileInputRef = useRef<HTMLInputElement | null>(null);
  const serialNumberfileInputRef = useRef<HTMLInputElement | null>(null);
  const previousDrawerOpenRef = useRef<boolean>(false);

  // Form validation hook
  const { isDirty, isValid } = useAssetFormValidation({
    assetDefinedQuestion,
    selectedLocation,
    selectedCategory,
    formConfiguration,
    assetId,
  });

  // Fetch asset types when drawer opens
  useEffect(() => {
    const fetchAssetTypes = async () => {
      // Only fetch when drawer transitions from closed to open
      if (drawerOpen && !previousDrawerOpenRef.current) {
        setAssetTypesLoading(true);
        try {
          const types = await assetTypesApi.getAllAssetTypes();
          setAssetTypes(types);
        } catch (error) {
          console.error('Error fetching asset types:', error);
          setAssetTypes([]);
        } finally {
          setAssetTypesLoading(false);
        }
      }
    };

    fetchAssetTypes();
  }, [drawerOpen]);

  // Fetch top 10 locations when drawer opens (only for create mode, not edit)
  useEffect(() => {
    const fetchInitialLocations = async () => {
      // Skip initial fetch when editing (assetId is provided)
      if (assetId) {
        previousDrawerOpenRef.current = drawerOpen;
        return;
      }

      // Only fetch when drawer transitions from closed to open
      if (drawerOpen && !previousDrawerOpenRef.current) {
        setLocationLoading(true);
        try {
          debugger;
          const response = await locationsApi.FetchLocationBySearch();
          if (response && Array.isArray(response)) {
            const mappedLocations: LocationOption[] = response
              .filter((loc: any) => loc && loc.locationId)
              .map((loc: any) => ({
                id: loc.locationId || '',
                name: loc.name || '',
                address: loc.address || '',
              }));
            setLocationOptions(mappedLocations);
          }
        } catch (error) {
          console.error('Error fetching initial locations:', error);
          setLocationOptions([]);
        } finally {
          setLocationLoading(false);
        }
      }

      // Update ref to track current drawer state (update in the last effect)
      previousDrawerOpenRef.current = drawerOpen;
    };

    fetchInitialLocations();
  }, [drawerOpen, assetId]);

  // Fetch form configuration when both location and category are selected (only for create mode, not edit)
  useEffect(() => {
    const fetchFormConfiguration = async () => {
      // Skip form configuration fetch when editing (assetId is provided)
      if (assetId) {
        return;
      }

      if (selectedLocation && selectedAssetTypeId) {
        setFormConfigLoading(true);
        try {
          const config = await assetsCreationAPI.getAssetTypeFormConfiguration(selectedAssetTypeId);
          setFormConfiguration(config);
          console.log('📋 Form configuration loaded:', config);
          populateDataForm(config.configuredFields);
        } catch (error) {
          console.error('Error fetching form configuration:', error);
          setFormConfiguration(null);
        } finally {
          setFormConfigLoading(false);
          console.table(assetDefinedQuestion);
        }
      } else {
        setFormConfiguration(null);
      }
    };

    fetchFormConfiguration().then(r => console.table(r));
  }, [selectedLocation, selectedAssetTypeId, assetId]);

  // Common function to fetch part definitions - returns definitions for immediate use
  const fetchPartDefinitions = useCallback(async (assetTypeId: string | null): Promise<PartDefinition[]> => {
    if (assetTypeId) {
      setPartDefinitionsLoading(true);
      try {
        const definitions = await partDefinitionsApi.getPartDefinitionsByAssetType(assetTypeId, false);
        setPartDefinitions(definitions);
        console.log('📦 Part definitions loaded:', definitions);
        return definitions;
      } catch (error) {
        console.error('Error fetching part definitions:', error);
        setPartDefinitions([]);
        return [];
      } finally {
        setPartDefinitionsLoading(false);
      }
    } else {
      setPartDefinitions([]);
      return [];
    }
  }, []);

  // Fetch part definitions when asset type is selected
  useEffect(() => {
    fetchPartDefinitions(selectedAssetTypeId);
  }, [selectedAssetTypeId, fetchPartDefinitions]);

  // Fetch asset data when editing (assetId is provided and drawer is open)
  useEffect(() => {
    const fetchAssetData = async () => {
      if (assetId && drawerOpen) {
        try {
          console.log('🔄 Fetching asset data for editing:', assetId);
          setFormConfigLoading(true);

          // Fetch asset details
          const assetData = await assetsCreationAPI.getAsset(assetId);
          console.log('📋 Asset data loaded:', assetData);

          // Set location from locationId
          if (assetData.locationId) {
            const locationOption: LocationOption = {
              id: assetData.locationId,
              name: assetData.locationCode || '',
              address: '',
            };
            setSelectedLocation(locationOption);
            setLocationOptions([locationOption]);
          }

          // Set asset type and category from API response
          if (assetData.assetTypeId) {
            setSelectedAssetTypeId(assetData.assetTypeId);
            setSelectedCategory(assetData.assetTypeName);

            // Fetch part definitions for the asset type and store for immediate use
            const loadedPartDefinitions = await fetchPartDefinitions(assetData.assetTypeId);

            debugger;
            // Fetch form configuration to get configuredFields with initialOptions
            const config = await assetsCreationAPI.getAssetTypeFormConfiguration(assetData.assetTypeId);
            setFormConfiguration(config);
            console.log('📋 Form configuration loaded:', config);

            // Create form structure from configuredFields (like populateDataForm does)
            const questionForm = new CreateAssetRequest();
            questionForm.assetTypeId = assetData.assetTypeId;
            questionForm.locationId = assetData.locationId || null;
            questionForm.fieldResponses = mapperConfigurationFields(config.configuredFields);
            debugger;

            // Now merge values from assetData.fieldResponses into the form structure
            // Match by comparing fieldTemplateId from assetData with fieldTemplateId (which is mapped from id) in configuredFields
            if (questionForm.fieldResponses && assetData.fieldResponses) {
              questionForm.fieldResponses = questionForm.fieldResponses.map(field => {
                // Find matching field response from assetData by comparing fieldTemplateId
                const matchingAssetField = assetData.fieldResponses.find((assetField: any) => assetField.fieldTemplateId === field.fieldTemplateId);

                if (matchingAssetField) {
                  // Extract value - for dropdowns, use dropdownSelections[0].value if value is null
                  let fieldValue = matchingAssetField.value;
                  if (fieldValue === null || fieldValue === undefined) {
                    if (matchingAssetField.dropdownSelections && matchingAssetField.dropdownSelections.length > 0) {
                      fieldValue = matchingAssetField.dropdownSelections[0].value;
                    }
                  }

                  if (matchingAssetField && matchingAssetField.mediaFiles) {
                    matchingAssetField.mediaFiles.forEach(x => (x.fileUrl = env.api().baseUrl + x.fileUrl));
                  }

                  // Return updated field with value, mediaFiles, and dropdownSelections from assetData
                  return {
                    ...field,
                    value: fieldValue,
                    defaultFieldId: matchingAssetField.defaultFieldId,
                    mediaFiles: matchingAssetField.mediaFiles || [],
                    dropdownSelections: matchingAssetField.dropdownSelections || [],
                  };
                }

                return field;
              });
            }

            // Set the merged form data
            setAssetDefinedQuestion(questionForm);

            // Store original field responses for dirty field comparison (deep copy)
            if (questionForm.fieldResponses) {
              setOriginalFieldResponses(JSON.parse(JSON.stringify(questionForm.fieldResponses)));
            }

            // Store original location for comparison
            setOriginalLocationId(assetData.locationId || null);

            // Populate individual form field values based on field responses (for UI state)
            assetData.fieldResponses.forEach((fieldResponse: DetailedFieldResponse) => {
              // Extract value - for dropdowns, use dropdownSelections[0].value if value is null
              let fieldValue = fieldResponse.value;
              if (fieldValue === null || fieldValue === undefined) {
                if (fieldResponse.dropdownSelections && fieldResponse.dropdownSelections.length > 0) {
                  fieldValue = fieldResponse.dropdownSelections[0].value;
                }
              }

              if (fieldResponse.defaultFieldId === AssetDefaultQuestionsType.part_number || fieldResponse.fieldName === 'part_number') {
                setPartSelected(fieldValue);
                setFormFieldValues(prev => ({ ...prev, part_number: fieldValue }));

                // Filter part name options based on loaded Part Number (for edit mode)
                // Use loadedPartDefinitions directly since state may not be updated yet
                if (fieldValue && loadedPartDefinitions.length > 0) {
                  const matchingParts = loadedPartDefinitions.filter(pd => pd.partNumber === fieldValue);
                  setFilteredPartNameOptions(matchingParts);
                  console.log('🔍 Filtered part name options for edit mode:', matchingParts);
                  // Clear filtered Part Number options when Part Number is loaded (Part Number takes precedence)
                  setFilteredPartNumberOptions([]);
                }

                // Convert mediaFiles to File objects for Part Number field, filtering out deleted files
                if (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0) {
                  const partNumberFilesFromAPI = fieldResponse.mediaFiles
                    .filter((mf: MediaFile) => !mf.isDeleted) // Filter out deleted files
                    .map((mf: MediaFile) => {
                      const file = new File([], mf.fileName, { type: mf.contentType || mf.mediaType });
                      Object.defineProperty(file, 'path', { value: mf.fileName });
                      Object.defineProperty(file, 'existingUrl', { value: mf.fileUrl || mf.objectPath || '' });
                      if (mf.fileSizeBytes || mf.fileSize) {
                        Object.defineProperty(file, 'size', { value: mf.fileSizeBytes || mf.fileSize || 0 });
                      }
                      return file;
                    });
                  setPartNumberFiles(partNumberFilesFromAPI);
                }
              } else if (fieldResponse.defaultFieldId === AssetDefaultQuestionsType.part_name || fieldResponse.fieldName === 'part_name') {
                setPartNameSelected(fieldValue);
                setPartNameInputValue(fieldValue || '');
                setFormFieldValues(prev => ({ ...prev, part_name: fieldValue }));

                // Filter part number options based on loaded Part Name (for edit mode)
                // Only filter if Part Number is not already selected (Part Number takes precedence)
                // Use loadedPartDefinitions directly since state may not be updated yet
                if (fieldValue && loadedPartDefinitions.length > 0) {
                  // Check if Part Number is already set (it would be set earlier in the loop)
                  const partNumberField = assetData.fieldResponses.find(
                    (fr: DetailedFieldResponse) => fr.defaultFieldId === AssetDefaultQuestionsType.part_number || fr.fieldName === 'part_number'
                  );
                  const partNumberValue = partNumberField?.value || null;

                  // Only filter Part Number options if Part Number is not already selected
                  if (!partNumberValue) {
                    const matchingParts = loadedPartDefinitions.filter(pd => pd.partName === fieldValue);
                    setFilteredPartNumberOptions(matchingParts);
                    console.log('🔍 Filtered part number options for edit mode (Part Name loaded first):', matchingParts);
                  }
                }

                // Convert mediaFiles to File objects for Part Name field, filtering out deleted files
                if (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0) {
                  const partNameFilesFromAPI = fieldResponse.mediaFiles
                    .filter((mf: MediaFile) => !mf.isDeleted) // Filter out deleted files
                    .map((mf: MediaFile) => {
                      const file = new File([], mf.fileName, { type: mf.contentType || mf.mediaType });
                      Object.defineProperty(file, 'path', { value: mf.fileName });
                      Object.defineProperty(file, 'existingUrl', { value: mf.fileUrl || mf.objectPath || '' });
                      if (mf.fileSizeBytes || mf.fileSize) {
                        Object.defineProperty(file, 'size', { value: mf.fileSizeBytes || mf.fileSize || 0 });
                      }
                      return file;
                    });
                  setPartNameFiles(partNameFilesFromAPI);
                }
              } else if (fieldResponse.defaultFieldId === AssetDefaultQuestionsType.serialized || fieldResponse.fieldName === 'serialized') {
                // For serialized, use the label from dropdownSelections if available
                const serializedLabel = fieldResponse.dropdownSelections?.[0]?.label || fieldValue;
                setSerializedValue(serializedLabel);
              } else if (fieldResponse.defaultFieldId === AssetDefaultQuestionsType.serial_number || fieldResponse.fieldName === 'serial_number') {
                // Convert mediaFiles to File objects for Serial Number field, filtering out deleted files
                if (fieldResponse.mediaFiles && fieldResponse.mediaFiles.length > 0) {
                  const serialNumberFilesFromAPI = fieldResponse.mediaFiles
                    .filter((mf: MediaFile) => !mf.isDeleted) // Filter out deleted files
                    .map((mf: MediaFile) => {
                      const file = new File([], mf.fileName, { type: mf.contentType || mf.mediaType });
                      Object.defineProperty(file, 'path', { value: mf.fileName });
                      Object.defineProperty(file, 'existingUrl', { value: mf.fileUrl || mf.objectPath || '' });
                      if (mf.fileSizeBytes || mf.fileSize) {
                        Object.defineProperty(file, 'size', { value: mf.fileSizeBytes || mf.fileSize || 0 });
                      }
                      return file;
                    });
                  setSerialNumberFiles(serialNumberFilesFromAPI);
                }
              } else if (fieldResponse.defaultFieldId === AssetDefaultQuestionsType.manufacturer || fieldResponse.fieldName === 'manufacturer') {
                // For manufacturer, use the label from dropdownSelections if available
                const manufacturerLabel = fieldResponse.dropdownSelections?.[0]?.label || fieldValue || '';
                setManufacturerValue(manufacturerLabel);
                setManufacturerInputValue(manufacturerLabel);
              } else if (fieldResponse.defaultFieldId === AssetDefaultQuestionsType.description || fieldResponse.fieldName === 'description') {
                setDescription(fieldValue || '');
              } else if (fieldResponse.fieldName === 'domain') {
                setDomainNameSelected(fieldValue);
              } else if (fieldResponse.fieldName === 'asset_label') {
                setAssetLabel(fieldValue);
              }
              // Store other field values in formFieldValues
              setFormFieldValues(prev => ({
                ...prev,
                [fieldResponse.fieldName]: fieldValue,
              }));
            });

            setAllowTicketLinking(assetData.allowTicketLinking || false);
          }

          console.log('✅ Asset data populated in form');
        } catch (error) {
          console.error('Error fetching asset data:', error);
          showSnackbar('error', 'Failed to load asset data for editing');
        } finally {
          setFormConfigLoading(false);
        }
      }
    };

    fetchAssetData().then(r => console.log(r));
  }, [assetId, drawerOpen, fetchPartDefinitions]);

  /**
   *
   * @param configuredFields
   * @returns
   */
  function mapperConfigurationFields(configuredFields: ConfiguredField[]): FieldResponse[] {
    // Map ConfiguredField[] to FieldResponse[]
    return configuredFields.map(field => ({
      id: field.id,
      isRequired: field.isRequired,
      fieldName: field.fieldName,
      displayName: field.displayName,
      fieldAlias: field.fieldAlias,
      dataTypeId: field.dataTypeId,
      defaultFieldId: field.defaultFieldId,
      dataTypeName: field.dataTypeName,
      fieldTemplateId: field.id, // Map id to fieldTemplateId (required)
      value: null, // Initialize empty, will be populated by user input
      initialOptions: field.initialOptions || null,
      dropdownSelections: [], // Initialize empty array for dropdown values
      mediaFiles: [], // Initialize empty array for file uploads
    }));
  }

  /**
   *
   * @param configuredFields
   */
  function populateDataForm(configuredFields: ConfiguredField[]) {
    console.log('🔧 populateDataForm called');
    console.log('📋 configuredFields:', configuredFields);
    console.log('📋 configuredFields length:', configuredFields?.length);

    let questionForm = new CreateAssetRequest();
    questionForm.assetTypeId = selectedCategory;
    questionForm.locationId = selectedLocation?.id || null;
    //questionForm.fieldResponses=configuredFields;
    questionForm.fieldResponses = mapperConfigurationFields(configuredFields);

    console.log('✅ questionForm created:', questionForm);
    console.log('📝 fieldResponses:', questionForm.fieldResponses);
    console.log('📊 fieldResponses length:', questionForm.fieldResponses?.length);

    setAssetDefinedQuestion(questionForm);
  }

  // Computed values
  const isAddButtonDisabled = !newManufacturerName.trim() || !phoneNumber.trim();

  // Validation for create button

  // Handlers
  const handleCloseDrawer = () => {
    if (onDrawerClose) {
      onDrawerClose();
    } else {
      setInternalDrawerOpen(false);
    }
  };

  // Location search handler with debouncing
  const handleLocationInputChange = useCallback(async (event: React.SyntheticEvent, value: string, reason: string) => {
    setLocationInputValue(value);

    if (reason === 'input') {
      if (value.trim().length >= 2) {
        // User is typing - fetch with search query
        setLocationLoading(true);
        try {
          const response = await locationsApi.FetchLocationBySearch(value.trim());
          if (response && Array.isArray(response)) {
            const mappedLocations: LocationOption[] = response
              .filter((loc: any) => loc && loc.locationId)
              .map((loc: any) => ({
                id: loc.locationId || '',
                name: loc.name || '',
                address: loc.address || '',
              }));
            setLocationOptions(mappedLocations);
          }
        } catch (error) {
          console.error('Error fetching locations:', error);
          setLocationOptions([]);
        } finally {
          setLocationLoading(false);
        }
      } else if (value.trim().length === 0) {
        // User cleared the input - fetch top 10 locations again
        setLocationLoading(true);
        try {
          const response = await locationsApi.FetchLocationBySearch();
          if (response && Array.isArray(response)) {
            const mappedLocations: LocationOption[] = response
              .filter((loc: any) => loc && loc.locationId)
              .map((loc: any) => ({
                id: loc.locationId || '',
                name: loc.name || '',
                address: loc.address || '',
              }));
            setLocationOptions(mappedLocations);
          }
        } catch (error) {
          console.error('Error fetching locations:', error);
          setLocationOptions([]);
        } finally {
          setLocationLoading(false);
        }
      } else {
        // Input length is 1 - clear options
        setLocationOptions([]);
      }
    }
  }, []);

  const handleLocationChange = (event: React.SyntheticEvent, newValue: LocationOption | null) => {
    setSelectedLocation(newValue);

    // Track if location has changed in edit mode
    if (assetId) {
      const newLocationId = newValue?.id || null;
      setIsLocationDirty(newLocationId !== originalLocationId);
    }
  };

  const handleCategoryChange = (event: React.SyntheticEvent, newValue: string | null) => {
    setSelectedCategory(newValue);

    // Find the asset type ID from the selected type name
    const selectedType = assetTypes.find(type => type.typeName === newValue);
    setSelectedAssetTypeId(selectedType?.id || null);

    // Reset form fields when category changes
    setSerializedValue(null);
    setPartSelected(null);
    setPartNameSelected(null);
    setManufacturerValue(null);
    setDomainNameSelected(null);
    setDescription('');
    setAssetLabel(null);
    // Clear filtered options when category changes
    setFilteredPartNameOptions([]);
    setFilteredPartNumberOptions([]);
  };

  // Helper function to check if Part Number and Part Name match a part definition and set description & manufacturer
  const updateDescriptionFromPartDefinition = useCallback(
    (partNumber: string | null, partName: string | null) => {
      if (partNumber && partName) {
        // Find matching part definition where both partNumber and partName match
        const matchingPart = partDefinitions.find(pd => pd.partNumber === partNumber && pd.partName === partName);

        if (matchingPart) {
          setAssetDefinedQuestion(prev => {
            const updatedFieldResponses = prev.fieldResponses?.map(field => {
              // Update description field
              if (field.defaultFieldId === AssetDefaultQuestionsType.description && matchingPart.description) {
                return { ...field, value: matchingPart.description };
              }
              // Update manufacturer field
              if (field.defaultFieldId === AssetDefaultQuestionsType.manufacturer && matchingPart.manufacturerId && matchingPart.manufacturerName) {
                return {
                  ...field,
                  value: matchingPart.manufacturerId.toString(),
                  dropdownSelections: [
                    {
                      value: matchingPart.manufacturerId.toString(),
                      label: matchingPart.manufacturerName,
                    },
                  ],
                };
              }
              return field;
            });
            return { ...prev, fieldResponses: updatedFieldResponses };
          });

          // Update description state if available
          if (matchingPart.description) {
            setDescription(matchingPart.description);
            setFormFieldValues(prev => ({ ...prev, description: matchingPart.description }));
            console.log('📝 Description updated from part definition:', matchingPart.description);
          }

          // Update manufacturer state if available
          if (matchingPart.manufacturerId && matchingPart.manufacturerName) {
            setManufacturerValue(matchingPart.manufacturerName);
            setManufacturerInputValue(matchingPart.manufacturerName);
            setFormFieldValues(prev => ({ ...prev, manufacturer: matchingPart.manufacturerId?.toString() }));
            console.log('🏭 Manufacturer updated from part definition:', matchingPart.manufacturerName);
          }
        }
      }
    },
    [partDefinitions]
  );

  const handlePartChange = (event: React.SyntheticEvent, newValue: PartDefinition | string | null) => {
    // Handle both PartDefinition object and string (when user types custom value with freeSolo)
    const partNumberValue = typeof newValue === 'string' ? newValue : newValue?.partNumber || null;
    const isPartDefinitionObject = typeof newValue === 'object' && newValue !== null;

    setPartSelected(partNumberValue);
    setFormFieldValues(prev => ({ ...prev, part_number: partNumberValue }));

    // Only clear Part Name when:
    // 1. Part Number is cleared (null)
    // 2. Part Number is selected from dropdown (PartDefinition object) - to allow filtering
    // Preserve Part Name when Part Number is a custom typed string value
    if (!partNumberValue || isPartDefinitionObject) {
      // Clear Part Name field when Part Number is cleared or selected from dropdown
      setPartNameSelected(null);
      setPartNameInputValue('');
      setManufacturerValue(null);
      setManufacturerInputValue('');
      setDescription('');
      setFormFieldValues(prev => ({ ...prev, part_name: null, manufacturer: null, description: null }));
    } else {
      // For custom Part Number strings, only clear Manufacturer and Description
      setManufacturerValue(null);
      setManufacturerInputValue('');
      setDescription('');
      setFormFieldValues(prev => ({ ...prev, manufacturer: null, description: null }));
    }

    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field => {
        if (field.defaultFieldId === AssetDefaultQuestionsType.part_number) {
          // Mark part_number as dirty in edit mode
          if (assetId) markFieldAsDirty(field.fieldTemplateId);
          return { ...field, value: partNumberValue || '' }; // Use empty string instead of null for freeSolo values
        }
        if (field.defaultFieldId === AssetDefaultQuestionsType.part_name) {
          // Mark part_name as dirty in edit mode
          if (assetId) markFieldAsDirty(field.fieldTemplateId);
          // Only clear Part Name when Part Number is cleared or selected from dropdown
          // Preserve Part Name when Part Number is a custom typed string
          if (!partNumberValue || isPartDefinitionObject) {
            return { ...field, value: null };
          }
          // Keep existing Part Name value when Part Number is a custom string
          return field;
        }
        if (field.defaultFieldId === AssetDefaultQuestionsType.manufacturer) {
          // Mark manufacturer as dirty in edit mode
          if (assetId) markFieldAsDirty(field.fieldTemplateId);
          return { ...field, value: null, dropdownSelections: [] };
        }
        if (field.defaultFieldId === AssetDefaultQuestionsType.description) {
          // Mark description as dirty in edit mode
          if (assetId) markFieldAsDirty(field.fieldTemplateId);
          return { ...field, value: null };
        }
        return field;
      });
      return { ...prev, fieldResponses: updatedFieldResponses };
    });

    // Filter part definitions to find matching part numbers and set as part name options
    // Only filter if newValue is a PartDefinition object, not a string
    if (partNumberValue && typeof newValue === 'object' && newValue !== null) {
      const matchingParts = partDefinitions.filter(pd => pd.partNumber === newValue.partNumber);
      setFilteredPartNameOptions(matchingParts);
      console.log('🔍 Filtered part name options based on part number:', matchingParts);

      // Clear filtered Part Number options when Part Number is selected (since Part Number takes precedence)
      setFilteredPartNumberOptions([]);

      // If there's exactly one Part Name option, automatically set it
      if (matchingParts.length === 1) {
        const singlePartName = matchingParts[0].partName;
        setPartNameSelected(singlePartName);
        setPartNameInputValue(singlePartName || '');
        setFormFieldValues(prev => ({ ...prev, part_name: singlePartName }));

        // Update the Part Name field value in assetDefinedQuestion
        setAssetDefinedQuestion(prev => {
          const updatedFieldResponses = prev.fieldResponses?.map(field =>
            field.defaultFieldId === AssetDefaultQuestionsType.part_name ? { ...field, value: singlePartName || '' } : field
          );
          return { ...prev, fieldResponses: updatedFieldResponses };
        });

        // Check if Part Number and Part Name match and update Description & Manufacturer
        updateDescriptionFromPartDefinition(partNumberValue, singlePartName);
        console.log('✅ Auto-selected Part Name:', singlePartName);
      }
    } else {
      // If it's a custom string value or no value (including when Part Number is cleared), clear filtered options
      setFilteredPartNameOptions([]);
      // Also clear filtered Part Number options when Part Number is cleared
      setFilteredPartNumberOptions([]);

      // When Part Number is cleared (null/empty), explicitly ensure Part Name field.value is cleared
      // This is a safety check to ensure field.value is definitely cleared, even if the first update didn't work
      if (!partNumberValue) {
        // Force clear Part Name field.value by updating assetDefinedQuestion again
        setAssetDefinedQuestion(prev => {
          if (!prev.fieldResponses) return prev;

          const updatedFieldResponses = prev.fieldResponses.map(field => {
            if (field.defaultFieldId === AssetDefaultQuestionsType.part_name) {
              // Explicitly set to null to ensure it's cleared
              return { ...field, value: null };
            }
            return field;
          });

          return { ...prev, fieldResponses: updatedFieldResponses };
        });
      }
    }
  };

  // Handle input change for freeSolo to capture custom typed values
  const handlePartInputChange = (event: React.SyntheticEvent, newInputValue: string, reason: string) => {
    // Skip programmatic resets triggered when value/inputValue props change (e.g., during initial load)
    if (reason === 'reset') {
      return;
    }

    // If input is cleared manually, trigger the change handler with null to clear dependent fields
    if (newInputValue === '') {
      handlePartChange(event, null);
      return;
    }

    // Check if the typed value matches a part definition
    const matchingPart = partDefinitions.find(pd => pd.partNumber === newInputValue);

    if (matchingPart) {
      // If it matches, use the PartDefinition object to trigger filtering and auto-selection logic
      // This ensures Part Name options are filtered and auto-selected if there's only one
      handlePartChange(event, matchingPart);
      return;
    }

    // This is a custom value (doesn't match any part definition), update it immediately
    if (newInputValue) {
      setPartSelected(newInputValue);
      // Preserve Part Name if it's already set (especially if it's a custom value)
      // Only clear Manufacturer and Description when typing a custom Part Number
      setFormFieldValues(prev => ({ ...prev, part_number: newInputValue, manufacturer: null, description: null }));

      // Only clear Manufacturer and Description when typing a custom Part Number
      // Preserve Part Name if it was already set
      setManufacturerValue(null);
      setManufacturerInputValue('');
      setDescription('');

      setAssetDefinedQuestion(prev => {
        const updatedFieldResponses = prev.fieldResponses?.map(field => {
          if (field.defaultFieldId === AssetDefaultQuestionsType.part_number) {
            return { ...field, value: newInputValue };
          }
          // Don't clear Part Name when typing custom Part Number - preserve existing Part Name
          // Only clear Manufacturer and Description
          if (field.defaultFieldId === AssetDefaultQuestionsType.manufacturer) {
            return { ...field, value: null, dropdownSelections: [] };
          }
          if (field.defaultFieldId === AssetDefaultQuestionsType.description) {
            return { ...field, value: null };
          }
          return field;
        });
        return { ...prev, fieldResponses: updatedFieldResponses };
      });
      // Clear filtered options for custom Part Numbers
      setFilteredPartNameOptions([]);
      setFilteredPartNumberOptions([]);
    }
  };

  const handlePartNameChange = (event: React.SyntheticEvent, newValue: PartDefinition | string | null) => {
    // Handle both PartDefinition object and string (when user types custom value)
    const partNameValue = typeof newValue === 'string' ? newValue : newValue?.partName || null;

    setPartNameSelected(partNameValue);
    setPartNameInputValue(partNameValue || '');

    // If Part Name is cleared, also clear Part Number, Manufacturer and Description
    if (!partNameValue) {
      // Clear Part Number when Part Name is cleared
      setPartSelected(null);
      setManufacturerValue(null);
      setManufacturerInputValue('');
      setDescription('');
      setFormFieldValues(prev => ({ ...prev, part_name: null, part_number: null, manufacturer: null, description: null }));
      // Clear filtered Part Number options when Part Name is cleared
      setFilteredPartNumberOptions([]);
    } else {
      setFormFieldValues(prev => ({ ...prev, part_name: partNameValue }));

      // Filter Part Number options based on selected Part Name (only if Part Number is not already selected)
      // This enables bidirectional filtering when Part Name is selected first
      if (!partSelected) {
        const matchingParts = partDefinitions.filter(pd => pd.partName === partNameValue);
        setFilteredPartNumberOptions(matchingParts);
        console.log('🔍 Filtered part number options based on part name:', matchingParts);

        // If there's exactly one Part Number option, automatically set it
        if (matchingParts.length === 1) {
          const singlePartNumber = matchingParts[0].partNumber;
          setPartSelected(singlePartNumber);
          setFormFieldValues(prev => ({ ...prev, part_number: singlePartNumber }));

          // Update the Part Number field value in assetDefinedQuestion
          setAssetDefinedQuestion(prev => {
            const updatedFieldResponses = prev.fieldResponses?.map(field =>
              field.defaultFieldId === AssetDefaultQuestionsType.part_number ? { ...field, value: singlePartNumber || '' } : field
            );
            return { ...prev, fieldResponses: updatedFieldResponses };
          });

          // Check if Part Number and Part Name match and update Description & Manufacturer
          updateDescriptionFromPartDefinition(singlePartNumber, partNameValue);
          console.log('✅ Auto-selected Part Number:', singlePartNumber);
        }
      } else {
        // If Part Number is already selected, clear filtered Part Number options (Part Number takes precedence)
        setFilteredPartNumberOptions([]);
      }
    }

    // Update the field value in assetDefinedQuestion (always update, even if null/empty)
    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field => {
        if (field.defaultFieldId === AssetDefaultQuestionsType.part_name) {
          // Use null when clearing, otherwise use the value
          return { ...field, value: partNameValue };
        }
        // When Part Name is cleared, explicitly clear Part Number, Manufacturer and Description fields
        if (!partNameValue) {
          if (field.defaultFieldId === AssetDefaultQuestionsType.part_number) {
            // Mark part_number as dirty in edit mode
            if (assetId) markFieldAsDirty(field.fieldTemplateId);
            return { ...field, value: null };
          }
          if (field.defaultFieldId === AssetDefaultQuestionsType.manufacturer) {
            return { ...field, value: null, dropdownSelections: [] };
          }
          if (field.defaultFieldId === AssetDefaultQuestionsType.description) {
            return { ...field, value: null };
          }
        }
        return field;
      });
      return { ...prev, fieldResponses: updatedFieldResponses };
    });

    // Check if both Part Number and Part Name are set and update description
    updateDescriptionFromPartDefinition(partSelected, partNameValue);
  };

  // Handle input change for freeSolo to capture custom typed values for Part Name
  const handlePartNameInputChange = (event: React.SyntheticEvent, newInputValue: string, reason: string) => {
    // Ignore programmatic resets to prevent wiping pre-filled descriptions while loading
    if (reason === 'reset') {
      return;
    }

    // If input is cleared manually, trigger the change handler with null to clear dependent fields
    if (newInputValue === '') {
      handlePartNameChange(event, null);
      return;
    }

    // Only update if it's a custom typed value (not matching any option)
    const matchingPart = filteredPartNameOptions.find(pd => pd.partName === newInputValue);
    if (!matchingPart && newInputValue) {
      // This is a custom value, update it immediately
      setPartNameSelected(newInputValue);
      setPartNameInputValue(newInputValue);
      setFormFieldValues(prev => ({ ...prev, part_name: newInputValue }));

      // Clear Manufacturer and Description when typing a custom Part Name (before checking for match)
      setManufacturerValue(null);
      setManufacturerInputValue('');
      setDescription('');

      // Filter Part Number options based on typed Part Name (only if Part Number is not already selected)
      if (!partSelected) {
        const matchingParts = partDefinitions.filter(pd => pd.partName === newInputValue);
        setFilteredPartNumberOptions(matchingParts);
        console.log('🔍 Filtered part number options based on custom part name:', matchingParts);

        // If there's exactly one Part Number option, automatically set it
        if (matchingParts.length === 1) {
          const singlePartNumber = matchingParts[0].partNumber;
          setPartSelected(singlePartNumber);
          setFormFieldValues(prev => ({ ...prev, part_number: singlePartNumber }));

          // Update the Part Number field value in assetDefinedQuestion
          setAssetDefinedQuestion(prev => {
            const updatedFieldResponses = prev.fieldResponses?.map(field =>
              field.defaultFieldId === AssetDefaultQuestionsType.part_number ? { ...field, value: singlePartNumber || '' } : field
            );
            return { ...prev, fieldResponses: updatedFieldResponses };
          });

          // Check if Part Number and Part Name match and update Description & Manufacturer
          updateDescriptionFromPartDefinition(singlePartNumber, newInputValue);
          console.log('✅ Auto-selected Part Number from custom Part Name:', singlePartNumber);
        }
      } else {
        // If Part Number is already selected, clear filtered Part Number options
        setFilteredPartNumberOptions([]);
      }

      setAssetDefinedQuestion(prev => {
        const updatedFieldResponses = prev.fieldResponses?.map(field => {
          if (field.defaultFieldId === AssetDefaultQuestionsType.part_name) {
            return { ...field, value: newInputValue };
          }
          // Clear Manufacturer and Description for custom Part Name values
          if (field.defaultFieldId === AssetDefaultQuestionsType.manufacturer) {
            return { ...field, value: null, dropdownSelections: [] };
          }
          if (field.defaultFieldId === AssetDefaultQuestionsType.description) {
            return { ...field, value: null };
          }
          return field;
        });
        return { ...prev, fieldResponses: updatedFieldResponses };
      });

      // Check if this custom Part Name + Part Number combination matches a part definition
      // This allows auto-population of Description and Manufacturer even for custom values
      if (partSelected) {
        updateDescriptionFromPartDefinition(partSelected, newInputValue);
      }
    }
  };

  // Helper function to mark a field as dirty (for edit mode)
  const markFieldAsDirty = useCallback(
    (fieldTemplateId: string) => {
      if (assetId) {
        // Only track dirty fields in edit mode
        setDirtyFields(prev => new Set(prev).add(fieldTemplateId));
      }
    },
    [assetId]
  );

  // File upload handlers
  const handlePartNameFilesDrop = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);
      if (files.length === 0) return;

      // Validate file sizes before upload
      const oversizedFiles = files.filter(file => file.size > MAX_FILE_SIZE_BYTES);
      if (oversizedFiles.length > 0) {
        const fileNames = oversizedFiles.map(f => f.name).join(', ');
        showSnackbar('error', `File size exceeds ${MAX_FILE_SIZE_MB}MB limit: ${fileNames}`);
        return;
      }

      setFileUploadLoading(true);
      try {
        const uploadResponses: UploadFileResponse[] = [];

        // Upload each file sequentially
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          try {
            const response = await storageApi.uploadFile(file);
            uploadResponses.push(response);
            console.log(`✅ Part name file uploaded (${i + 1}/${files.length}):`, response);
          } catch (error) {
            console.error(`❌ Error uploading file ${file.name}:`, error);
            throw error;
          }
        }

        // Map upload responses to MediaFile format
        const mediaFiles: MediaFile[] = uploadResponses.map(response => ({
          fileName: response.fileName,
          fileUrl: response.objectPath,
          mediaType: response.contentType,
          fileSize: response.fileSizeBytes,
          objectName: response.objectName,
          objectPath: response.objectPath,
          extension: response.fileName.split('.').pop(),
          version: response.version,
          fileSizeBytes: response.fileSizeBytes,
          contentType: response.contentType,
          uploadedAt: new Date(response.uploadedAt),
        }));

        // Update part name files state (for display purposes)
        const filesWithPaths: FileWithPath[] = files.map(file => {
          const enhancedFile = file as FileWithPath;
          enhancedFile.path = `${file.name}`;
          return enhancedFile;
        });
        setPartNameFiles(prevFiles => [...prevFiles, ...filesWithPaths]);

        // Update the field's mediaFiles in assetDefinedQuestion
        setAssetDefinedQuestion(prev => {
          const updatedFieldResponses = prev.fieldResponses?.map(field => {
            if (field.defaultFieldId === AssetDefaultQuestionsType.part_name) {
              // Mark field as dirty in edit mode
              if (assetId) markFieldAsDirty(field.fieldTemplateId);
              return {
                ...field,
                mediaFiles: [...(field.mediaFiles || []), ...mediaFiles],
              };
            }
            return field;
          });
          return { ...prev, fieldResponses: updatedFieldResponses };
        });

        console.log('✅ Part name files uploaded successfully');
      } catch (error) {
        console.error('❌ Error uploading part name files:', error);
        // You can add error handling UI here
      } finally {
        setFileUploadLoading(false);
      }
    },
    [assetId, markFieldAsDirty, showSnackbar]
  );

  const handlePartNumberFilesDrop = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);
      if (files.length === 0) return;

      // Validate file sizes before upload
      const oversizedFiles = files.filter(file => file.size > MAX_FILE_SIZE_BYTES);
      if (oversizedFiles.length > 0) {
        const fileNames = oversizedFiles.map(f => f.name).join(', ');
        showSnackbar('error', `File size exceeds ${MAX_FILE_SIZE_MB}MB limit: ${fileNames}`);
        return;
      }

      setFileUploadLoading(true);
      try {
        const uploadResponses: UploadFileResponse[] = [];

        // Upload each file sequentially
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          try {
            const response = await storageApi.uploadFile(file);
            uploadResponses.push(response);
            console.log(`✅ Part number file uploaded (${i + 1}/${files.length}):`, response);
          } catch (error) {
            console.error(`❌ Error uploading file ${file.name}:`, error);
            throw error;
          }
        }

        // Map upload responses to MediaFile format
        const mediaFiles: MediaFile[] = uploadResponses.map(response => ({
          fileName: response.fileName,
          fileUrl: response.objectPath,
          mediaType: response.contentType,
          fileSize: response.fileSizeBytes,
          objectName: response.objectName,
          objectPath: response.objectPath,
          extension: response.fileName.split('.').pop(),
          version: response.version,
          fileSizeBytes: response.fileSizeBytes,
          contentType: response.contentType,
          uploadedAt: new Date(response.uploadedAt),
        }));

        // Update part number files state (for display purposes)
        const filesWithPaths = files.map(file => {
          return Object.assign(file, {
            path: file.name,
          }) as FileWithPath;
        });
        setPartNumberFiles(prevFiles => [...prevFiles, ...filesWithPaths]);

        // Update the field's mediaFiles in assetDefinedQuestion
        setAssetDefinedQuestion(prev => {
          const updatedFieldResponses = prev.fieldResponses?.map(field => {
            if (field.defaultFieldId === AssetDefaultQuestionsType.part_number) {
              // Mark field as dirty in edit mode
              if (assetId) markFieldAsDirty(field.fieldTemplateId);
              return {
                ...field,
                mediaFiles: [...(field.mediaFiles || []), ...mediaFiles],
              };
            }
            return field;
          });
          return { ...prev, fieldResponses: updatedFieldResponses };
        });

        console.log('✅ Part number files uploaded successfully');
      } catch (error) {
        console.error('❌ Error uploading part number files:', error);
        // You can add error handling UI here
      } finally {
        setFileUploadLoading(false);
      }
    },
    [assetId, markFieldAsDirty, showSnackbar]
  );

  const handleSerialNumberFilesDrop = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);
      if (files.length === 0) return;

      // Validate file sizes before upload
      const oversizedFiles = files.filter(file => file.size > MAX_FILE_SIZE_BYTES);
      if (oversizedFiles.length > 0) {
        const fileNames = oversizedFiles.map(f => f.name).join(', ');
        showSnackbar('error', `File size exceeds ${MAX_FILE_SIZE_MB}MB limit: ${fileNames}`);
        return;
      }

      setFileUploadLoading(true);
      try {
        const uploadResponses: UploadFileResponse[] = [];

        // Upload each file sequentially
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          try {
            const response = await storageApi.uploadFile(file);
            uploadResponses.push(response);
            console.log(`✅ Serial number file uploaded (${i + 1}/${files.length}):`, response);
          } catch (error) {
            console.error(`❌ Error uploading file ${file.name}:`, error);
            throw error;
          }
        }

        // Map upload responses to MediaFile format
        const mediaFiles: MediaFile[] = uploadResponses.map(response => ({
          fileName: response.fileName,
          fileUrl: response.objectPath,
          mediaType: response.contentType,
          fileSize: response.fileSizeBytes,
          objectName: response.objectName,
          objectPath: response.objectPath,
          extension: response.fileName.split('.').pop(),
          version: response.version,
          fileSizeBytes: response.fileSizeBytes,
          contentType: response.contentType,
          uploadedAt: new Date(response.uploadedAt),
        }));

        // Update serial number files state (for display purposes)
        const filesWithPaths: FileWithPath[] = files.map(file => {
          const enhancedFile = file as FileWithPath;
          enhancedFile.path = `${file.name}`;
          return enhancedFile;
        });
        setSerialNumberFiles(prevFiles => [...prevFiles, ...filesWithPaths]);

        // Update the field's mediaFiles in assetDefinedQuestion
        setAssetDefinedQuestion(prev => {
          const updatedFieldResponses = prev.fieldResponses?.map(field => {
            if (field.defaultFieldId === AssetDefaultQuestionsType.serial_number) {
              // Mark field as dirty in edit mode
              if (assetId) markFieldAsDirty(field.fieldTemplateId);
              return {
                ...field,
                mediaFiles: [...(field.mediaFiles || []), ...mediaFiles],
              };
            }
            return field;
          });
          return { ...prev, fieldResponses: updatedFieldResponses };
        });

        console.log('✅ Serial number files uploaded successfully');
      } catch (error) {
        console.error('❌ Error uploading serial number files:', error);
        // You can add error handling UI here
      } finally {
        setFileUploadLoading(false);
      }
    },
    [assetId, markFieldAsDirty, showSnackbar]
  );

  const handlePartNumberFileRemove = useCallback(
    (file: FileWithPath): void => {
      // Update local state
      setPartNumberFiles(prevFiles => {
        const newFiles = prevFiles.filter(_file => (_file as FileWithPath).path !== file.path);
        setFormFieldValues(prev => ({ ...prev, part_number_files: newFiles }));
        return newFiles;
      });
      // Mark file as deleted in assetDefinedQuestion
      setAssetDefinedQuestion(prev => {
        const updatedFieldResponses = prev.fieldResponses?.map(field => {
          if (field.defaultFieldId === AssetDefaultQuestionsType.part_number) {
            // Mark field as dirty in edit mode
            if (assetId) markFieldAsDirty(field.fieldTemplateId);
            const updatedMediaFiles =
              field.mediaFiles?.map(f =>
                f.fileName === file.name
                  ? {
                      ...f,
                      isDeleted: true,
                    }
                  : f
              ) || [];
            return { ...field, mediaFiles: updatedMediaFiles };
          }
          return field;
        });
        return { ...prev, fieldResponses: updatedFieldResponses };
      });
    },
    [assetId, markFieldAsDirty]
  );

  const handlePartNameFileRemove = useCallback(
    (file: FileWithPath): void => {
      // Update local state
      setPartNameFiles(prevFiles => {
        const newFiles = prevFiles.filter(_file => (_file as FileWithPath).path !== file.path);
        setFormFieldValues(prev => ({ ...prev, part_name_files: newFiles }));
        return newFiles;
      });
      // Mark file as deleted in assetDefinedQuestion
      setAssetDefinedQuestion(prev => {
        const updatedFieldResponses = prev.fieldResponses?.map(field => {
          if (field.defaultFieldId === AssetDefaultQuestionsType.part_name) {
            // Mark field as dirty in edit mode
            if (assetId) markFieldAsDirty(field.fieldTemplateId);
            const updatedMediaFiles =
              field.mediaFiles?.map(f =>
                f.fileName === file.name
                  ? {
                      ...f,
                      isDeleted: true,
                    }
                  : f
              ) || [];
            return { ...field, mediaFiles: updatedMediaFiles };
          }
          return field;
        });
        return { ...prev, fieldResponses: updatedFieldResponses };
      });
    },
    [assetId, markFieldAsDirty]
  );

  const handleSerialNumberFileRemove = useCallback(
    (file: FileWithPath): void => {
      // Update local state
      setSerialNumberFiles(prevFiles => {
        const newFiles = prevFiles.filter(_file => (_file as FileWithPath).path !== file.path);
        setFormFieldValues(prev => ({ ...prev, serial_number_files: newFiles }));
        return newFiles;
      });
      // Mark file as deleted in assetDefinedQuestion
      setAssetDefinedQuestion(prev => {
        const updatedFieldResponses = prev.fieldResponses?.map(field => {
          if (field.defaultFieldId === AssetDefaultQuestionsType.serial_number) {
            // Mark field as dirty in edit mode
            if (assetId) markFieldAsDirty(field.fieldTemplateId);
            const updatedMediaFiles =
              field.mediaFiles?.map(f =>
                f.fileName === file.name
                  ? {
                      ...f,
                      isDeleted: true,
                    }
                  : f
              ) || [];
            return { ...field, mediaFiles: updatedMediaFiles };
          }
          return field;
        });
        return { ...prev, fieldResponses: updatedFieldResponses };
      });
    },
    [assetId, markFieldAsDirty]
  );

  const handlePartNameFileClick = () => {
    partNamefileInputRef.current?.click();
  };

  const handlePartNumberFileClick = () => {
    partNumberfileInputRef.current?.click();
  };

  const handleSerialNumberFileClick = () => {
    serialNumberfileInputRef.current?.click();
  };

  // Manufacturer drawer handlers
  // const manufacturerDrawerOpen = () => {
  //   setManufacturerDrawer(true);
  // };

  const manufacturerDrawerClose = () => {
    setManufacturerDrawer(false);
    setManufacturerDrawerFieldId(null);
  };

  // Handler for when a manufacturer is created from the drawer
  const handleManufacturerCreated = useCallback(
    (manufacturer: Manufacturer) => {
      if (!manufacturerDrawerFieldId || !assetDefinedQuestion.fieldResponses) {
        manufacturerDrawerClose();
        return;
      }

      // Optimized: Find field index in single pass - O(n)
      const fieldIndex = assetDefinedQuestion.fieldResponses.findIndex(f => f.fieldTemplateId === manufacturerDrawerFieldId);

      if (fieldIndex === -1) {
        manufacturerDrawerClose();
        return;
      }

      const manufacturerField = assetDefinedQuestion.fieldResponses[fieldIndex];

      // Optimized: Find matching option - O(m) where m is options count
      const matchingOption = manufacturerField.initialOptions?.find(opt => opt.label === manufacturer.manufacturerName);

      if (matchingOption) {
        // Update the field with the selected option
        handleFieldDropdownChange(manufacturerDrawerFieldId, matchingOption);
      } else {
        // Optimized: Update only the specific field using index instead of mapping all fields - O(1) update
        const newOption = {
          value: manufacturer.id.toString(),
          label: manufacturer.manufacturerName,
        };

        setAssetDefinedQuestion(prev => {
          if (!prev.fieldResponses) return prev;

          // Create new array with updated field at specific index
          const updatedFieldResponses = [...prev.fieldResponses];
          updatedFieldResponses[fieldIndex] = {
            ...manufacturerField,
            value: manufacturer.id.toString(),
            dropdownSelections: [newOption],
            initialOptions: [...(manufacturerField.initialOptions || []), newOption],
          };

          return { ...prev, fieldResponses: updatedFieldResponses };
        });
      }

      // Update local state
      setManufacturerValue(manufacturer.manufacturerName);
      setManufacturerInputValue(manufacturer.manufacturerName);
      manufacturerDrawerClose();
    },
    // Note: handleFieldDropdownChange and manufacturerDrawerClose are stable (use setState only)
    // so they don't need to be in dependencies
    [manufacturerDrawerFieldId, assetDefinedQuestion.fieldResponses]
  );

  const handleAddManufacturer = () => {
    if (newManufacturerName.trim() && phoneNumber.trim()) {
      const newManufacturer = {
        id: manufacturerList.length,
        name: newManufacturerName,
      };
      setManufacturerList([...manufacturerList, newManufacturer]);
      setManufacturerValue(newManufacturerName);
      setManufacturerInputValue(newManufacturerName);
      setNewManufacturerName('');
      setPhoneNumber('');
    }
    manufacturerDrawerClose();
  };

  // Reset form
  const resetTheForm = () => {
    setSerializedValue(null);
    setPartSelected(null);
    setSelectedCategory(null);
    setSelectedAssetTypeId(null);
    setSelectedLocation(null);
    setLocationOptions([]);
    setLocationInputValue('');
    setPartNameSelected(null);
    setPartNameInputValue('');
    setDomainNameSelected(null);
    setManufacturerValue(null);
    setManufacturerInputValue('');
    setDescription('');
    setAssetLabel(null);
    setFormConfiguration(null);
    setAssetDefinedQuestion({});
    setPartNameFiles([]);
    setPartNumberFiles([]);
    setSerialNumberFiles([]);
    setFormFieldValues({});
    setAssetDefinedQuestion({});
    setFormFieldValues({});
    // Clear filtered options
    setFilteredPartNameOptions([]);
    setFilteredPartNumberOptions([]);
    // Reset dirty field tracking
    setOriginalFieldResponses([]);
    setDirtyFields(new Set());
    setIsLocationDirty(false);
    setOriginalLocationId(null);
  };

  // Dialog handlers
  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false);
  };

  const handleCancelDialogClose = () => {
    setCancelDialogOpen(false);
  };

  const handleCloseByMistake = () => {
    setCancelDialogOpen(true);
  };

  // Build CreateAssetRequest from form configuration and user inputs
  const buildCreateAssetRequest = (): CreateAssetRequest => {
    const request = new CreateAssetRequest();
    request.assetTypeId = selectedAssetTypeId;
    request.locationId = selectedLocation?.id || null;
    request.fieldResponses = assetDefinedQuestion.fieldResponses;
    request.allowTicketLinking = allowTicketLinking;

    return request;
  };

  const handleShowData = () => {
    console.log('📊 === Current Form Data ===');
    console.log('📦 Asset Defined Question:', assetDefinedQuestion);
    console.log('🏢 Location:', selectedLocation);
    console.log('📁 Category:', selectedCategory);
    console.log('🆔 Asset Type ID:', selectedAssetTypeId);
    console.log('📋 Form Configuration:', formConfiguration);
    console.log('📝 Field Responses:', assetDefinedQuestion.fieldResponses);
    console.table(assetDefinedQuestion.fieldResponses);

    // Also log the built request
    const request = buildCreateAssetRequest();
    console.log('🚀 Built Create Asset Request:', request);
    console.table(request.fieldResponses);
  };

  const handleCreate = async () => {
    setIsSaving(true);
    try {
      const request = buildCreateAssetRequest();

      console.log('📤 Creating asset with request:', request);

      const response = await assetsCreationAPI.createAsset(request);

      console.log('✅ Asset created successfully:', response);

      // Show success dialog
      setSuccessDialogOpen(true);

      // Call parent callback if provided
      if (onAssetCreated && response?.assetId) {
        onAssetCreated(response.assetId);
      }
    } catch (error: any) {
      console.error('❌ Error creating asset:', error);

      // Extract error message
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to create asset. Please try again.';

      // Show error snackbar
      showSnackbar('error', errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // Build UpdateAssetRequest from form configuration and user inputs
  // Only includes fields that have been modified (dirty fields)
  const buildUpdateAssetRequest = (): UpdateAssetRequest => {
    debugger;
    // Filter fieldResponses to only include dirty fields
    const allFieldResponses = assetDefinedQuestion.fieldResponses || [];
    const dirtyFieldResponses = allFieldResponses.filter(field => dirtyFields.has(field.fieldTemplateId));

    console.log('📝 Dirty fields:', Array.from(dirtyFields));
    console.log(
      '📤 Sending only dirty field responses:',
      dirtyFieldResponses.map(f => ({
        fieldTemplateId: f.fieldTemplateId,
        fieldName: f.fieldName,
        value: f.value,
      }))
    );

    const request: UpdateAssetRequest = {
      fieldResponses: dirtyFieldResponses,
      allowTicketLinking: allowTicketLinking,
      assetTypeId: assetDefinedQuestion.assetTypeId || selectedAssetTypeId || undefined,
      // Only include locationId if it has changed
      locationId: isLocationDirty ? selectedLocation?.id || null : undefined,
    };

    return request;
  };

  const handleUpdate = async () => {
    if (!assetId) {
      console.error('❌ Asset ID is required for update');
      showSnackbar('error', 'Asset ID is missing. Cannot update asset.');
      return;
    }

    setIsSaving(true);
    try {
      const request = buildUpdateAssetRequest();

      console.log('📤 Updating asset with request:', request);
      console.log('🆔 Asset ID:', assetId);

      const response = await assetsCreationAPI.updateAsset(assetId, request);

      console.log('✅ Asset updated successfully:', response);

      // Show success snackbar
      showSnackbar('success', 'Asset updated successfully');

      // Call parent callback if provided
      if (onAssetUpdated) {
        onAssetUpdated(assetId);
      }

      // Reset the form and close drawer after a short delay to show the success message
      setTimeout(() => {
        handleCloseDrawer();
        resetTheForm();
      }, 250);
    } catch (error: any) {
      console.error('❌ Error updating asset:', error);

      // Extract error message
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update asset. Please try again.';

      // Show error snackbar
      showSnackbar('error', errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // Re-initiate form by fetching configuration again
  const reInitiateForm = async () => {
    if (selectedLocation && selectedAssetTypeId) {
      setFormConfigLoading(true);
      try {
        const config = await assetsCreationAPI.getAssetTypeFormConfiguration(selectedAssetTypeId);
        setFormConfiguration(config);
        console.log('📋 Form configuration reloaded:', config);
        populateDataForm(config.configuredFields);
      } catch (error) {
        console.error('Error re-fetching form configuration:', error);
        setFormConfiguration(null);
      } finally {
        setFormConfigLoading(false);
      }
    }
  };

  // Handler for "Create Another Asset" button
  const handleCreateAnotherAsset = async () => {
    resetTheForm();
    handleSuccessDialogClose();
    await reInitiateForm();
  };

  const renderLocationOption = (props: React.HTMLAttributes<HTMLLIElement>, option: LocationOption) => {
    const { key, ...otherProps } = props as any;
    return (
      <li key={key} {...otherProps}>
        {option.name}
        {option.address && (
          <em
            style={{
              color: theme.palette.text.secondary,
              marginLeft: '4px',
              fontSize: '14px',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              overflow: 'hidden',
            }}
          >
            {' - '}
            {option.address}
          </em>
        )}
      </li>
    );
  };

  // Handler to update field response values
  const handleFieldValueChange = (fieldTemplateId: string, value: any) => {
    // Mark field as dirty in edit mode
    markFieldAsDirty(fieldTemplateId);

    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field =>
        field.fieldTemplateId === fieldTemplateId
          ? {
              ...field,
              value,
            }
          : field
      );
      return { ...prev, fieldResponses: updatedFieldResponses };
    });
  };

  // Handler for file uploads with API integration
  // const handleFieldFileChange = async (fieldTemplateId: string, files: File[]) => {
  //   if (files.length === 0) return;
  //
  //   setFileUploadLoading(true);
  //   try {
  //     const uploadResponses: UploadFileResponse[] = [];
  //
  //     // Upload each file sequentially
  //     for (let i = 0; i < files.length; i++) {
  //       const file = files[i];
  //       try {
  //         const response = await storageApi.uploadFile(file);
  //         uploadResponses.push(response);
  //         console.log(`✅ File uploaded (${i + 1}/${files.length}):`, response);
  //       } catch (error) {
  //         console.error(`❌ Error uploading file ${file.name}:`, error);
  //         throw error;
  //       }
  //     }
  //
  //     // Map upload responses to MediaFile format
  //     const mediaFiles: MediaFile[] = uploadResponses.map(response => ({
  //       fileName: response.fileName,
  //       fileUrl: response.objectPath,
  //       mediaType: response.contentType,
  //       fileSize: response.fileSizeBytes,
  //       objectName: response.objectName,
  //       objectPath: response.objectPath,
  //       extension: response.fileName.split('.').pop(),
  //       version: response.version,
  //       fileSizeBytes: response.fileSizeBytes,
  //       contentType: response.contentType,
  //       uploadedAt: new Date(response.uploadedAt),
  //     }));
  //
  //     // Update the field's mediaFiles array
  //     setAssetDefinedQuestion(prev => {
  //       const updatedFieldResponses = prev.fieldResponses?.map(field =>
  //         field.fieldTemplateId === fieldTemplateId
  //           ? {
  //               ...field,
  //               mediaFiles: mediaFiles,
  //             }
  //           : field
  //       );
  //       return { ...prev, fieldResponses: updatedFieldResponses };
  //     });
  //
  //     console.log('✅ All files uploaded successfully');
  //   } catch (error) {
  //     console.error('❌ Error uploading files:', error);
  //     // You can add error handling UI here (e.g., show an error toast)
  //   } finally {
  //     setFileUploadLoading(false);
  //   }
  // };

  // Handler for dropdown selections
  const handleFieldDropdownChange = (fieldTemplateId: string, selectedOption: any) => {
    // Mark field as dirty in edit mode
    markFieldAsDirty(fieldTemplateId);

    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field =>
        field.fieldTemplateId === fieldTemplateId
          ? {
              ...field,
              value: selectedOption ? selectedOption.value : null, // Store the ID in value
              dropdownSelections: selectedOption
                ? [
                    {
                      value: selectedOption.value, // ID of the option
                      label: selectedOption.label, // Display text of the option
                    },
                  ]
                : [],
            }
          : field
      );
      return { ...prev, fieldResponses: updatedFieldResponses };
    });
  };

  // Helper functions for FileDropzone
  const handleFilesDrop = async (fieldTemplateId: string, acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    // Validate file sizes before upload
    const oversizedFiles = acceptedFiles.filter(file => file.size > MAX_FILE_SIZE_BYTES);
    if (oversizedFiles.length > 0) {
      const fileNames = oversizedFiles.map(f => f.name).join(', ');
      showSnackbar('error', `File size exceeds ${MAX_FILE_SIZE_MB}MB limit: ${fileNames}`);
      return;
    }

    // Mark field as dirty in edit mode
    markFieldAsDirty(fieldTemplateId);

    // Show progress bar
    setShowProgress(prev => ({ ...prev, [fieldTemplateId]: true }));
    setUploadProgress(prev => ({ ...prev, [fieldTemplateId]: 0 }));
    setUploadComplete(prev => ({ ...prev, [fieldTemplateId]: false }));

    try {
      const uploadResponses: UploadFileResponse[] = [];

      // Upload each file sequentially with progress tracking
      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];
        try {
          const response = await storageApi.uploadFile(file);
          uploadResponses.push(response);

          // Update progress
          const progress = Math.round(((i + 1) / acceptedFiles.length) * 100);
          setUploadProgress(prev => ({ ...prev, [fieldTemplateId]: progress }));

          console.log(`✅ File uploaded (${i + 1}/${acceptedFiles.length}):`, response);
        } catch (error) {
          console.error(`❌ Error uploading file ${file.name}:`, error);
          throw error;
        }
      }

      // Map upload responses to MediaFile format
      // Include a temporary blob URL for preview
      const mediaFiles: MediaFile[] = uploadResponses.map((response, index) => ({
        fileName: response.fileName,
        fileUrl: response.objectPath,
        mediaType: response.contentType,
        fileSize: response.fileSizeBytes,
        objectName: response.objectName,
        objectPath: response.objectPath,
        extension: response.fileName.split('.').pop(),
        version: response.version,
        fileSizeBytes: response.fileSizeBytes,
        contentType: response.contentType,
        uploadedAt: new Date(response.uploadedAt),
        // Store a temporary blob URL for immediate preview
        tempBlobUrl: URL.createObjectURL(acceptedFiles[index]),
      }));

      // Update the field's mediaFiles array
      setAssetDefinedQuestion(prev => {
        const updatedFieldResponses = prev.fieldResponses?.map(field =>
          field.fieldTemplateId === fieldTemplateId
            ? {
                ...field,
                mediaFiles: [...(field.mediaFiles || []), ...mediaFiles],
              }
            : field
        );
        return { ...prev, fieldResponses: updatedFieldResponses };
      });

      // Mark upload as complete
      setUploadComplete(prev => ({ ...prev, [fieldTemplateId]: true }));

      console.log('✅ All files uploaded successfully');
    } catch (error) {
      console.error('❌ Error uploading files:', error);
      showSnackbar('error', 'Failed to upload files. Please try again.');
    } finally {
      // Hide progress bar after a delay
      setTimeout(() => {
        setShowProgress(prev => ({ ...prev, [fieldTemplateId]: false }));
        setUploadProgress(prev => ({ ...prev, [fieldTemplateId]: 0 }));
      }, 1000);
    }
  };

  const handleFileRemove = (fieldTemplateId: string, fileToRemove: File) => {
    // Mark field as dirty in edit mode
    markFieldAsDirty(fieldTemplateId);

    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field => {
        if (field.fieldTemplateId === fieldTemplateId) {
          // Mark the file as deleted instead of removing it
          const updatedMediaFiles =
            field.mediaFiles?.map(f =>
              f.fileName === fileToRemove.name
                ? {
                    ...f,
                    isDeleted: true,
                  }
                : f
            ) || [];
          return { ...field, mediaFiles: updatedMediaFiles };
        }
        return field;
      });
      return { ...prev, fieldResponses: updatedFieldResponses };
    });
  };

  const handleFilesRemoveAll = (fieldTemplateId: string) => {
    // Mark field as dirty in edit mode
    markFieldAsDirty(fieldTemplateId);

    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field => {
        if (field.fieldTemplateId === fieldTemplateId) {
          // Mark all files as deleted instead of removing them
          const updatedMediaFiles = field.mediaFiles?.map(f => ({ ...f, isDeleted: true })) || [];
          return { ...field, mediaFiles: updatedMediaFiles };
        }
        return field;
      });
      return { ...prev, fieldResponses: updatedFieldResponses };
    });
  };

  const startUploadCounter = (fieldTemplateId: string) => {
    // This is called when "Upload" button is clicked in FileDropzone
    // The actual upload happens in handleFilesDrop
    console.log(`Starting upload for field: ${fieldTemplateId}`);
  };

  // Render dynamic fields based on assetDefinedQuestion
  const renderDynamicFields = () => {
    debugger;
    console.log('🎨 renderDynamicFields called');
    console.log('📦 assetDefinedQuestion:', assetDefinedQuestion);
    console.log('📋 fieldResponses:', assetDefinedQuestion.fieldResponses);
    console.log('📊 fieldResponses length:', assetDefinedQuestion.fieldResponses?.length);

    if (!assetDefinedQuestion.fieldResponses || assetDefinedQuestion.fieldResponses.length === 0) {
      console.log('⚠️ No fieldResponses - returning null');
      return null;
    }

    console.log('✅ Rendering', assetDefinedQuestion.fieldResponses.length, 'fields');

    return assetDefinedQuestion.fieldResponses.map(field => {
      const isRequired = field.isRequired || false;

      // ===== SPECIALIZED CUSTOM FIELD TYPES =====
      // Check for specific fieldTemplateId first, before generic dataTypeId

      // Part Number Field - Special autocomplete with file upload
      if (field.defaultFieldId === AssetDefaultQuestionsType.part_number) {
        return (
          <TableRow key={field.fieldTemplateId}>
            <TableCell>
              {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
            </TableCell>
            <TableCell>
              <Box display='flex' alignItems='center'>
                <Autocomplete
                  options={
                    // Use filtered Part Number options if Part Name is selected first and Part Number is not selected
                    // Otherwise use all part definitions
                    filteredPartNumberOptions.length > 0 && !partSelected ? filteredPartNumberOptions : partDefinitions
                  }
                  freeSolo
                  getOptionLabel={option => (typeof option === 'string' ? option : option.partNumber || '')}
                  isOptionEqualToValue={(option, value) => {
                    if (typeof option === 'string' || typeof value === 'string') {
                      return option === value;
                    }
                    return option.id === value.id;
                  }}
                  className='no-label-autocomplete-field'
                  value={
                    // Check both filtered and all part definitions for value matching
                    (filteredPartNumberOptions.length > 0 && !partSelected ? filteredPartNumberOptions : partDefinitions).find(
                      pd => pd.partNumber === (partSelected || field.value)
                    ) || (partSelected || field.value ? ((partSelected || field.value) as string) : null)
                  }
                  onChange={handlePartChange}
                  onInputChange={(event, newInputValue, reason) => handlePartInputChange(event, newInputValue, reason)}
                  loading={partDefinitionsLoading}
                  sx={{ flexGrow: 1 }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      placeholder='Part No.'
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {partDefinitionsLoading ? <CircularProgress color='inherit' size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />
                <IconButton onClick={handlePartNumberFileClick} sx={{ ml: 1 }}>
                  <FontAwesomeIcon icon={faFileImage} />
                </IconButton>
                <input
                  type='file'
                  ref={partNumberfileInputRef}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    opacity: 0,
                    cursor: 'pointer',
                  }}
                  accept='image/*, .pdf, .docx, .xls, .csv, .png, .jpg'
                  onChange={handlePartNumberFilesDrop}
                />
              </Box>
              {partNumberFiles.length > 0 && (
                <Box sx={{ mt: 1 }} display='flex'>
                  <List
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                      margin: 0,
                      padding: 0,
                    }}
                  >
                    {partNumberFiles.map(file => {
                      const fileWithPath = file as FileWithPath;
                      const extension = fileWithPath.name.split('.').pop();
                      // Handle existing files that already have a URL (from API)
                      const fileURL = (fileWithPath as any).existingUrl || URL.createObjectURL(fileWithPath);

                      return (
                        <ListItem
                          key={fileWithPath.path}
                          sx={{
                            width: 'auto',
                            padding: 0,
                            position: 'relative',
                          }}
                        >
                          {extension !== 'jpg' && extension !== 'png' && extension !== 'jpeg' && extension !== 'gif' && extension !== 'svg' ? (
                            <Box sx={{ p: 1 }}>
                              <FileIcon extension={extension} />
                            </Box>
                          ) : (
                            <Box sx={{ position: 'relative' }}>
                              <img
                                src={fileURL}
                                style={{
                                  objectFit: 'cover',
                                  width: '80px',
                                  height: '80px',
                                  borderRadius: '8px',
                                }}
                              />
                              <IconButton
                                size='small'
                                onClick={() => handlePartNumberFileRemove?.(file)}
                                sx={{
                                  position: 'absolute',
                                  top: -8,
                                  right: -8,
                                  backgroundColor: 'background.paper',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  padding: '4px',
                                  '&:hover': {
                                    backgroundColor: 'background.paper',
                                  },
                                }}
                              >
                                <SvgIcon fontSize='small'>
                                  <XIcon />
                                </SvgIcon>
                              </IconButton>
                            </Box>
                          )}
                        </ListItem>
                      );
                    })}
                  </List>
                </Box>
              )}
            </TableCell>
          </TableRow>
        );
      }

      // Part Name Field - Special autocomplete with file upload
      if (field.defaultFieldId === AssetDefaultQuestionsType.part_name) {
        return (
          <TableRow key={field.fieldTemplateId}>
            <TableCell>
              {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
            </TableCell>
            <TableCell>
              <Box display='flex' alignItems='center'>
                <Autocomplete
                  options={
                    // Use filtered Part Name options if Part Number is selected
                    // Otherwise use all part definitions
                    filteredPartNameOptions.length > 0 && partSelected ? filteredPartNameOptions : partDefinitions
                  }
                  getOptionLabel={option => (typeof option === 'string' ? option : option.partName || '')}
                  isOptionEqualToValue={(option, value) => {
                    if (typeof option === 'string' && typeof value === 'string') {
                      return option === value;
                    }
                    if (typeof option === 'object' && typeof value === 'object') {
                      return option.id === value.id;
                    }
                    return false;
                  }}
                  freeSolo
                  className='no-label-autocomplete-field'
                  value={
                    partNameSelected !== null
                      ? // Check both filtered and all part definitions for value matching
                        (filteredPartNameOptions.length > 0 && partSelected ? filteredPartNameOptions : partDefinitions).find(
                          pd => pd.partName === partNameSelected
                        ) || partNameSelected
                      : field.value
                        ? (filteredPartNameOptions.length > 0 && partSelected ? filteredPartNameOptions : partDefinitions).find(
                            pd => pd.partName === field.value
                          ) || field.value
                        : null
                  }
                  inputValue={partNameInputValue}
                  onChange={handlePartNameChange}
                  onInputChange={(event, newInputValue, reason) => {
                    // Always update the input value for display
                    setPartNameInputValue(newInputValue);
                    // Call the original handler for business logic
                    handlePartNameInputChange(event, newInputValue, reason);
                  }}
                  sx={{ flexGrow: 1 }}
                  renderInput={params => <TextField {...params} placeholder='Part Name' />}
                />
                <IconButton onClick={handlePartNameFileClick} sx={{ ml: 1 }}>
                  <FontAwesomeIcon icon={faFileImage} />
                </IconButton>
                <input
                  type='file'
                  ref={partNamefileInputRef}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    opacity: 0,
                    cursor: 'pointer',
                  }}
                  accept='image/*, .pdf, .docx, .xls, .csv, .png, .jpg'
                  onChange={handlePartNameFilesDrop}
                />
              </Box>
              {partNameFiles.length > 0 && (
                <Box sx={{ mt: 1 }} display='flex'>
                  <List
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                      margin: 0,
                      padding: 0,
                    }}
                  >
                    {partNameFiles.map(file => {
                      const fileWithPath = file as FileWithPath;
                      const extension = fileWithPath.name.split('.').pop();
                      // Handle existing files that already have a URL (from API)
                      const fileURL = (fileWithPath as any).existingUrl || URL.createObjectURL(fileWithPath);

                      return (
                        <ListItem
                          key={fileWithPath.path}
                          sx={{
                            width: 'auto',
                            padding: 0,
                            position: 'relative',
                          }}
                        >
                          {extension !== 'jpg' && extension !== 'png' && extension !== 'gif' && extension !== 'svg' ? (
                            <Box sx={{ p: 1 }}>
                              <FileIcon extension={extension} />
                            </Box>
                          ) : (
                            <Box sx={{ position: 'relative' }}>
                              <img
                                src={fileURL}
                                style={{
                                  objectFit: 'cover',
                                  width: '80px',
                                  height: '80px',
                                  borderRadius: '8px',
                                  border: '1px solid #E5E7EB',
                                }}
                              />
                              <IconButton
                                size='small'
                                onClick={() => handlePartNameFileRemove?.(file)}
                                sx={{
                                  position: 'absolute',
                                  top: -8,
                                  right: -8,
                                  backgroundColor: 'background.paper',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  padding: '4px',
                                  '&:hover': {
                                    backgroundColor: 'background.paper',
                                  },
                                }}
                              >
                                <SvgIcon fontSize='small'>
                                  <XIcon />
                                </SvgIcon>
                              </IconButton>
                            </Box>
                          )}
                        </ListItem>
                      );
                    })}
                  </List>
                </Box>
              )}
            </TableCell>
          </TableRow>
        );
      }

      // Serialized Field - Dropdown with conditional logic
      if (field.defaultFieldId === AssetDefaultQuestionsType.serialized) {
        const selectedSerializedOption = field.initialOptions?.find(opt => opt.value === field.value) || null;
        // const serializedLabel = selectedSerializedOption?.label || '';

        return (
          <TableRow key={field.fieldTemplateId}>
            <TableCell>
              {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
            </TableCell>
            <TableCell>
              <Autocomplete
                options={field.initialOptions || []}
                getOptionLabel={option => (typeof option === 'string' ? option : option.label || option.value || '')}
                isOptionEqualToValue={(option, value) => option.value === value.value}
                className='no-label-autocomplete-field'
                value={selectedSerializedOption}
                onChange={(event, newValue) => {
                  // Update the serialized field value
                  handleFieldDropdownChange(field.fieldTemplateId, newValue);

                  // Also update the old state for backward compatibility
                  setSerializedValue(newValue?.label || null);
                }}
                renderInput={params => <TextField {...params} placeholder={field.displayName || ''} />}
              />
            </TableCell>
          </TableRow>
        );
      }

      // Serial Number Field - Only show if Serialized = "Yes"
      if (field.defaultFieldId === AssetDefaultQuestionsType.serial_number) {
        // Find the serialized field to check its value
        const serializedField = assetDefinedQuestion.fieldResponses?.find(f => f.defaultFieldId === AssetDefaultQuestionsType.serialized);
        const serializedOption = serializedField?.initialOptions?.find(opt => opt.value === serializedField.value);
        const serializedLabel = serializedOption?.label || '';

        // Only render if Serialized is "Yes"
        if (serializedLabel !== 'Yes') {
          return null;
        }

        return (
          <TableRow key={field.fieldTemplateId}>
            <TableCell>
              {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
            </TableCell>
            <TableCell>
              <Box display='flex' alignItems='center'>
                <TextField
                  fullWidth
                  placeholder={field.displayName || ''}
                  value={field.value || ''}
                  onChange={e => handleFieldValueChange(field.fieldTemplateId, e.target.value)}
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

                <IconButton onClick={handleSerialNumberFileClick} sx={{ ml: 1 }}>
                  <FontAwesomeIcon icon={faFileImage} />
                </IconButton>
                <input
                  type='file'
                  ref={serialNumberfileInputRef}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    opacity: 0,
                    cursor: 'pointer',
                  }}
                  accept='image/*, .pdf, .docx, .xls, .csv, .png, .jpg'
                  onChange={handleSerialNumberFilesDrop}
                />
              </Box>
              {serialNumberFiles.length > 0 && (
                <Box sx={{ mt: 1 }} display='flex'>
                  <List
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                      margin: 0,
                      padding: 0,
                    }}
                  >
                    {serialNumberFiles.map(file => {
                      const fileWithPath = file as FileWithPath;
                      const extension = fileWithPath.name.split('.').pop();
                      // Handle existing files that already have a URL (from API)
                      const fileURL = (fileWithPath as any).existingUrl || URL.createObjectURL(fileWithPath);

                      return (
                        <ListItem
                          key={fileWithPath.path}
                          sx={{
                            width: 'auto',
                            padding: 0,
                            position: 'relative',
                          }}
                        >
                          {extension !== 'jpg' && extension !== 'png' && extension !== 'gif' && extension !== 'svg' ? (
                            <Box sx={{ p: 1 }}>
                              <FileIcon extension={extension} />
                            </Box>
                          ) : (
                            <Box sx={{ position: 'relative' }}>
                              <img
                                src={fileURL}
                                style={{
                                  objectFit: 'fill',
                                  width: '80px',
                                  height: '80px',
                                  borderRadius: '8px',
                                }}
                              />
                              <IconButton
                                size='small'
                                onClick={() => handleSerialNumberFileRemove?.(file)}
                                sx={{
                                  position: 'absolute',
                                  top: -8,
                                  right: -8,
                                  backgroundColor: 'background.paper',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  padding: '4px',
                                  '&:hover': {
                                    backgroundColor: 'background.paper',
                                  },
                                }}
                              >
                                <SvgIcon fontSize='small'>
                                  <XIcon />
                                </SvgIcon>
                              </IconButton>
                            </Box>
                          )}
                        </ListItem>
                      );
                    })}
                  </List>
                </Box>
              )}
            </TableCell>
          </TableRow>
        );
      }

      // Quantity Field - Only show if Serialized = "No"
      if (field.defaultFieldId === AssetDefaultQuestionsType.quantity) {
        // Find the serialized field to check its value
        const serializedField = assetDefinedQuestion.fieldResponses?.find(f => f.defaultFieldId === AssetDefaultQuestionsType.serialized);
        const serializedOption = serializedField?.initialOptions?.find(opt => opt.value === serializedField.value);
        const serializedLabel = serializedOption?.label || '';

        // Only render if Serialized is "No"
        if (serializedLabel !== 'No') {
          return null;
        }

        return (
          <TableRow key={field.fieldTemplateId}>
            <TableCell>
              {field.displayName} <sup className='required-asterisk'>*</sup>
            </TableCell>
            <TableCell>
              <Box display='flex' alignItems='center' gap={1}>
                <TextField
                  type='number'
                  placeholder={field.displayName || ''}
                  value={field.value || ''}
                  onChange={e => handleFieldValueChange(field.fieldTemplateId, e.target.value)}
                  inputProps={{
                    step: '1',
                    min: '0',
                  }}
                  sx={{
                    width: '100%',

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
                      paddingTop: '17px !important',
                      paddingBottom: '16px !important',
                    },
                  }}
                />

                {/* <Autocomplete
                  options={['Meters', 'Units']}
                  className='no-label-autocomplete-field'
                  defaultValue='Units'
                  sx={{ width: '25%' }}
                  renderInput={params => <TextField {...params} placeholder='Unit' />}
                /> */}
              </Box>
            </TableCell>
          </TableRow>
        );
      }

      // Manufacturer Field - Special autocomplete with add button
      if (field.defaultFieldId === AssetDefaultQuestionsType.manufacturer) {
        // Convert initialOptions to manufacturer names array
        const manufacturerOptions = field.initialOptions?.map(opt => opt.label || opt.value || '') || [];
        // Get current selected manufacturer name - prioritize manufacturerValue state (even if null means cleared)
        // Only fallback to field values if manufacturerValue has never been set (initial load in edit mode)
        const selectedManufacturerName = manufacturerValue !== null ? manufacturerValue : field.dropdownSelections?.[0]?.label || field.value || null;

        // Get the input value - use manufacturerInputValue if it has been set, otherwise derive from selectedManufacturerName
        const currentInputValue = manufacturerInputValue || selectedManufacturerName || '';

        return (
          <TableRow key={field.fieldTemplateId}>
            <TableCell>
              {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
            </TableCell>
            <TableCell>
              <Stack direction='row' spacing={2} alignItems='center' sx={{ width: '100%' }}>
                <Autocomplete
                  options={manufacturerOptions}
                  className='no-label-autocomplete-field'
                  value={selectedManufacturerName || null}
                  inputValue={currentInputValue}
                  onChange={(event, newValue) => {
                    const selectedOption = field.initialOptions?.find(opt => opt.label === newValue || opt.value === newValue);
                    if (selectedOption) {
                      handleFieldDropdownChange(field.fieldTemplateId, selectedOption);
                      setManufacturerValue(selectedOption.label || selectedOption.value || null);
                      setManufacturerInputValue(selectedOption.label || selectedOption.value || '');
                    } else {
                      // Handle free text input or clearing
                      handleFieldValueChange(field.fieldTemplateId, newValue || null);
                      setManufacturerValue(newValue || null);
                      setManufacturerInputValue(newValue || '');
                    }
                  }}
                  onInputChange={(event, newInputValue, reason) => {
                    setManufacturerInputValue(newInputValue);
                  }}
                  sx={{ flexGrow: 1 }}
                  renderInput={params => <TextField {...params} placeholder={field.displayName || 'Manufacturer'} />}
                />
                <Link
                  color='primary'
                  sx={{
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    fontSize: '30px',
                  }}
                  onClick={() => {
                    setManufacturerDrawerFieldId(field.fieldTemplateId);
                    setManufacturerDrawer(true);
                  }}
                >
                  <FontAwesomeIcon icon={faCirclePlus} />
                </Link>
              </Stack>
            </TableCell>
          </TableRow>
        );
      }

      // ===== GENERIC FIELD TYPES =====
      // Render based on dataTypeId
      switch (field.dataTypeId) {
        // Text or Notes (single-line or multi-line text)
        case DataTypeEnum.Text:
        case DataTypeEnum.Notes:
          return (
            <TableRow key={field.fieldTemplateId}>
              <TableCell>
                {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
              </TableCell>
              <TableCell>
                <TextField
                  placeholder={field.displayName || ''}
                  fullWidth
                  onChange={e => handleFieldValueChange(field.fieldTemplateId, e.target.value)}
                  multiline={field.dataTypeId === DataTypeEnum.Notes}
                  rows={field.dataTypeId === DataTypeEnum.Notes ? 3 : 1}
                  value={field.value || ''} // Static value when auto-generated
                  sx={{
                    flexGrow: 1,
                    height: '72px',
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
          );

        // WholeNumber or Decimal (numeric fields)
        case DataTypeEnum.WholeNumber:
        case DataTypeEnum.Decimal:
          return (
            <TableRow key={field.fieldTemplateId}>
              <TableCell>
                {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
              </TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type='number'
                  placeholder={field.displayName || ''}
                  value={field.value || ''}
                  onChange={e => handleFieldValueChange(field.fieldTemplateId, e.target.value)}
                  inputProps={{
                    step: field.dataTypeId === DataTypeEnum.Decimal ? '0.01' : '1',
                  }}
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

        // PhoneNumber
        case DataTypeEnum.PhoneNumber:
          return (
            <TableRow key={field.fieldTemplateId}>
              <TableCell>
                {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
              </TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type='tel'
                  placeholder={field.displayName || ''}
                  value={field.value || ''}
                  onChange={e => handleFieldValueChange(field.fieldTemplateId, e.target.value)}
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

        // Date
        case DataTypeEnum.Date:
          return (
            <TableRow key={field.fieldTemplateId}>
              <TableCell>
                {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
              </TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type='date'
                  placeholder={field.displayName || ''}
                  value={field.value || ''}
                  onChange={e => handleFieldValueChange(field.fieldTemplateId, e.target.value)}
                  InputLabelProps={{
                    shrink: true,
                  }}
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

        // DateTime
        case DataTypeEnum.DateTime:
          return (
            <TableRow key={field.fieldTemplateId}>
              <TableCell>
                {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
              </TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  type='datetime-local'
                  placeholder={field.displayName || ''}
                  value={field.value || ''}
                  onChange={e => handleFieldValueChange(field.fieldTemplateId, e.target.value)}
                  InputLabelProps={{
                    shrink: true,
                  }}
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

        // Dropdown
        case DataTypeEnum.Dropdown:
          const selectedDropdownOption = field.initialOptions?.find(opt => opt.value === field.value) || null;
          return (
            <TableRow key={field.fieldTemplateId}>
              <TableCell>
                {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
              </TableCell>
              <TableCell>
                <Autocomplete
                  options={field.initialOptions || []}
                  getOptionLabel={option => (typeof option === 'string' ? option : option.label || option.value || '')}
                  isOptionEqualToValue={(option, value) => option.value === value.value}
                  className='no-label-autocomplete-field'
                  value={selectedDropdownOption}
                  onChange={(event, newValue) => handleFieldDropdownChange(field.fieldTemplateId, newValue)}
                  renderInput={params => <TextField {...params} placeholder={field.displayName || ''} />}
                />
              </TableCell>
            </TableRow>
          );

        // Document or Media (file uploads)
        case DataTypeEnum.Document:
        case DataTypeEnum.Media:
        case DataTypeEnum.Image:
          // Convert MediaFile[] to File[] for FileDropzone, filtering out deleted files
          const fieldFiles: File[] =
            field.mediaFiles
              ?.filter(mf => !mf.isDeleted) // Filter out deleted files
              ?.map(mf => {
                // Create a File-like object from MediaFile
                const file = new File([], mf.fileName, { type: mf.contentType || mf.mediaType });
                Object.defineProperty(file, 'path', { value: mf.fileName });
                // Add existingUrl so FileDropzone can display existing files from API
                // Prioritize tempBlobUrl (for newly uploaded files) over fileUrl/objectPath (for existing files from API)
                const existingUrl = (mf as any).tempBlobUrl || mf.fileUrl || mf.objectPath || '';
                Object.defineProperty(file, 'existingUrl', { value: existingUrl });
                // Preserve file size if available
                if (mf.fileSizeBytes || mf.fileSize) {
                  Object.defineProperty(file, 'size', { value: mf.fileSizeBytes || mf.fileSize || 0 });
                }
                return file;
              }) || [];

          // Determine accept type based on dataTypeId
          const acceptType =
            field.dataTypeId === DataTypeEnum.Image
              ? { 'image/*': [] }
              : field.dataTypeId === DataTypeEnum.Document
                ? {
                    'application/pdf': ['.pdf'],
                    'application/msword': ['.doc', '.docx'],
                    'application/vnd.ms-excel': ['.xls', '.xlsx'],
                    'text/csv': ['.csv'],
                  }
                : { 'image/*': [], 'video/*': [], 'audio/*': [] };

          const caption =
            field.dataTypeId === DataTypeEnum.Image
              ? 'Upload images (PNG, JPG, GIF, SVG) – Max size: 10MB'
              : field.dataTypeId === DataTypeEnum.Document
                ? 'Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB'
                : 'Upload media files (Images, Videos, Audio) – Max size: 10MB';

          return (
            <TableRow key={field.fieldTemplateId}>
              <TableCell>
                {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
              </TableCell>
              <TableCell>
                <FileDropzone
                  accept={acceptType}
                  caption={caption}
                  files={fieldFiles}
                  onDrop={acceptedFiles => handleFilesDrop(field.fieldTemplateId, acceptedFiles)}
                  onRemove={file => handleFileRemove(field.fieldTemplateId, file)}
                  onRemoveAll={() => handleFilesRemoveAll(field.fieldTemplateId)}
                  onUpload={() => startUploadCounter(field.fieldTemplateId)}
                  uploadDone={uploadComplete[field.fieldTemplateId] || false}
                />
                {showProgress[field.fieldTemplateId] && (
                  <Stack mt={1} gap={0.5} flexDirection={'row'} alignItems={'center'}>
                    <Box sx={{ width: '100%', mr: 1 }}>
                      <LinearProgress variant='determinate' value={uploadProgress[field.fieldTemplateId] || 0} />
                    </Box>
                    <Box sx={{ minWidth: 35 }}>
                      <Typography variant='body2' color='text.secondary'>{`${Math.round(uploadProgress[field.fieldTemplateId] || 0)}%`}</Typography>
                    </Box>
                  </Stack>
                )}
              </TableCell>
            </TableRow>
          );

        default:
          return null;
      }
    });
  };

  function handleChangeLinkages(event: ChangeEvent<HTMLInputElement> | any, checked: boolean): void {
    setAllowTicketLinking(event.target.checked);
  }

  // Check if any file upload is in progress
  const isUploadInProgress = fileUploadLoading || Object.values(showProgress).some(isUploading => isUploading === true);

  return (
    <Box
      component='main'
      sx={{
        flexGrow: 1,
        /* py: 8, */
      }}
    >
      {/* Main Asset Creation Drawer */}
      <CustomDrawer
        isOpen={drawerOpen}
        onClose={handleCloseByMistake}
        title={'Assets'}
        subTitle={assetId ? 'Edit Asset' : 'Create Asset'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button onClick={handleCloseByMistake} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>

            {assetId && (
              <Button onClick={handleUpdate} color='primary' variant='contained' disabled={isUploadInProgress}>
                Update
              </Button>
            )}

            {/* <Button onClick={handleShowData} variant='text' sx={{ color: 'inherit' }}>
              Show Data
            </Button> */}

            {!assetId && (
              <Button onClick={handleCreate} color='primary' variant='contained' disabled={isUploadInProgress}>
                Create
              </Button>
            )}
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)', pr: 1.5 }}>
            <Stack mt={1}>
              <Table
                className='editable-tasks-drawer noRowBorders standardPadding'
                sx={{
                  minWidth: 700,
                  '& .MuiTableCell-body:first-child': {
                    width: '226px',
                    color: 'text.secondary',
                  },
                }}
              >
                <TableBody>
                  {/* Location Field - Show skeleton in edit mode while loading */}
                  {assetId && formConfigLoading ? (
                    <TableRow>
                      <TableCell>
                        <Skeleton variant='text' width='60%' height={24} />
                      </TableCell>
                      <TableCell>
                        <Skeleton variant='rectangular' width='100%' height={56} sx={{ borderRadius: '4px' }} />
                      </TableCell>
                    </TableRow>
                  ) : (
                    <TableRow>
                      <TableCell>
                        Location <sup className='required-asterisk'>*</sup>
                      </TableCell>
                      <TableCell>
                        <Autocomplete
                          id='Location'
                          className='no-label-autocomplete-field'
                          fullWidth
                          options={locationOptions}
                          getOptionLabel={option => (typeof option === 'object' && option?.name ? option.name : '')}
                          isOptionEqualToValue={(option, value) => option.id === value.id}
                          renderOption={renderLocationOption}
                          onChange={handleLocationChange}
                          /* blurOnSelect={false}
                          disableCloseOnSelect={true}
                          onBlurCapture={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }} */
                          onInputChange={handleLocationInputChange}
                          inputValue={locationInputValue}
                          value={selectedLocation}
                          loading={locationLoading}
                          disabled={selectedLocation !== null && selectedCategory !== null}
                          filterSelectedOptions
                          noOptionsText={locationInputValue.length < 2 ? 'Type at least 2 characters to search' : 'No locations found'}
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={params => (
                            <TextField
                              {...params}
                              fullWidth
                              placeholder='Select Location'
                              required
                              InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                  <>
                                    {locationLoading ? <CircularProgress color='inherit' size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                  </>
                                ),
                              }}
                            />
                          )}
                        />
                      </TableCell>
                    </TableRow>
                  )}
                  {/* Category Field - Show skeleton in edit mode while loading */}
                  {assetId && formConfigLoading ? (
                    <TableRow>
                      <TableCell>
                        <Skeleton variant='text' width='60%' height={24} />
                      </TableCell>
                      <TableCell>
                        <Skeleton variant='rectangular' width='100%' height={56} sx={{ borderRadius: '4px' }} />
                      </TableCell>
                    </TableRow>
                  ) : (
                    <TableRow>
                      <TableCell>
                        Type <sup className='required-asterisk'>*</sup>
                      </TableCell>
                      <TableCell>
                        <Autocomplete
                          id='category'
                          className='no-label-autocomplete-field'
                          fullWidth
                          options={assetTypes.map(type => type.typeName)}
                          onChange={handleCategoryChange}
                          value={selectedCategory}
                          loading={assetTypesLoading}
                          disabled={selectedLocation !== null && selectedCategory !== null}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={params => (
                            <TextField
                              {...params}
                              fullWidth
                              placeholder='Select Type'
                              required
                              InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                  <>
                                    {assetTypesLoading ? <CircularProgress color='inherit' size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                  </>
                                ),
                              }}
                            />
                          )}
                        />
                      </TableCell>
                    </TableRow>
                  )}
                  {selectedLocation && selectedCategory && (
                    <>
                      {formConfigLoading
                        ? // Skeleton loaders for form fields
                          Array.from({ length: 7 }).map((_, index) => (
                            <TableRow key={`skeleton-field-${index}`}>
                              <TableCell>
                                <Skeleton variant='text' width='60%' height={24} />
                              </TableCell>
                              <TableCell>
                                <Skeleton variant='rectangular' width='100%' height={56} sx={{ borderRadius: '4px' }} />
                              </TableCell>
                            </TableRow>
                          ))
                        : renderDynamicFields()}
                    </>
                  )}

                  {selectedLocation && selectedCategory && (
                    <>
                      {formConfigLoading ? (
                        // Skeleton loaders for form fields
                        Array.from({ length: 1 }).map((_, index) => (
                          <TableRow key={`skeleton-field-${index}`}>
                            <TableCell>
                              <Skeleton variant='text' width='60%' height={24} />
                            </TableCell>
                            <TableCell>
                              <Skeleton variant='rectangular' width='100%' height={56} sx={{ borderRadius: '4px' }} />
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <>
                          <TableRow>
                            <TableCell>
                              <Typography color={'text.primary'}>
                                <strong>Linkages</strong>
                              </Typography>
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell>Link Tickets</TableCell>
                            <TableCell>
                              <Switch
                                size='medium'
                                checked={allowTicketLinking}
                                onChange={handleChangeLinkages}
                                inputProps={{ 'aria-label': 'controlled' }}
                                sx={{
                                  '&.MuiSwitch-root': {
                                    // height: '40px !important',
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
                        </>
                      )}
                    </>
                  )}
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />

      {/* Manufacturer Drawer */}
      <ManufacturerDrawer isOpen={manufacturerDrawer} onClose={manufacturerDrawerClose} onManufacturerCreated={handleManufacturerCreated} drawerWidth='50vw' />

      {/* Success Dialog */}
      <CustomDialog
        isOpen={isSuccessDialogOpen}
        onClose={handleSuccessDialogClose}
        icon={faCircleCheck}
        iconBackgroundColor='success.main'
        title={'Success'}
        content={'The asset has been successfully created.'}
        button1Text={'Create Another Asset'}
        button2Text={'OK'}
        Button1={handleCreateAnotherAsset}
        Button2={() => {
          handleCloseDrawer();
          handleSuccessDialogClose();
          resetTheForm();
        }}
      />

      {/* Cancel Dialog */}
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleCancelDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title={'Discard'}
        content={'Are you sure you want to discard this asset draft? All entered information will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          handleCancelDialogClose();
        }}
        Button2={() => {
          handleCancelDialogClose();
          handleCloseDrawer();
          resetTheForm();
        }}
      />

      {/* Saving Dialog */}
      <Dialog
        open={isSaving}
        PaperProps={{
          sx: {
            borderRadius: '12px',
            minWidth: '300px',
          },
        }}
      >
        <DialogContent>
          <Stack direction='row' spacing={2} alignItems='center' sx={{ py: 2, px: 1 }}>
            <CircularProgress size={40} />
            <Typography variant='h6' sx={{ fontWeight: 500 }}>
              Saving...
            </Typography>
          </Stack>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default CreationEditPage;
