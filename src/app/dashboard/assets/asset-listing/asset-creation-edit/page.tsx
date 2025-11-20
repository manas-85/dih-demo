'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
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
  Link,
  useTheme,
  Container,
  Typography,
  CircularProgress,
  Snackbar,
  Alert,
  LinearProgress,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileImage, faCirclePlus } from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faTriangleExclamation } from '@fortawesome/pro-solid-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import { FileIcon } from 'src/components/file-icon';
import { FileDropzone } from 'src/components/file-dropzone';
import { Scrollbar } from '@/components/scrollbar';
import { locationsApi } from '@/app/api/locations/index';
import { assetTypesApi } from '@/app/api/assets/asset-types/index';
import { AssetType } from '@/types/asset-types';
import { assetsCreationAPI } from '@/app/api/assets/creation-editing/index';
import { AssetTypeFormConfiguration, ConfiguredField, CreateAssetRequest, FieldResponse, AssetDefaultQuestionsType } from '@/types/assets';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { partDefinitionsApi } from '@/app/api/assets/asset-types/part-definitions/index';
import { PartDefinition } from '@/types/part-definitions';
import { storageApi } from '@/app/api/storage';
import { UploadFileResponse } from '@/types/storage';
import { MediaFile } from '@/types/assets';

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

const Manufacturer = [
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
}

const CreationEditPage = ({ isDrawerOpen, onDrawerClose, assetId }: CreationEditPageProps = {}) => {
  const theme = useTheme();

  // Drawer state - use prop if provided, otherwise use internal state
  const [internalDrawerOpen, setInternalDrawerOpen] = useState(false);
  const drawerOpen = isDrawerOpen !== undefined ? isDrawerOpen : internalDrawerOpen;

  // Form state variables
  const [selectedLocation, setSelectedLocation] = useState<LocationOption | null>(null);
  const [locationOptions, setLocationOptions] = useState<LocationOption[]>([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');
  const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
  const [assetTypesLoading, setAssetTypesLoading] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedAssetTypeId, setSelectedAssetTypeId] = useState<string | null>(null);

  const [formConfiguration, setFormConfiguration] = useState<AssetTypeFormConfiguration | null>(null);
  const [assetDefinedQuestion, setAssetDefinedQuestion] = useState<CreateAssetRequest>({});
  const [formConfigLoading, setFormConfigLoading] = useState(false);
  const [formFieldValues, setFormFieldValues] = useState<Record<string, any>>({});
  const [serializedValue, setSerializedValue] = useState<string | null>(null);
  const [partSelected, setPartSelected] = useState<string | null>(null);
  const [partNameSelected, setPartNameSelected] = useState<string | null>(null);
  const [manufacturerValue, setManufacturerValue] = useState('');
  const [description, setDescription] = useState('');
  const [assetLabel, setAssetLabel] = useState<string | null>(null);
  const [domainNameSelected, setDomainNameSelected] = useState<string | null>(null);
  const [manufacturerList, setManufacturerList] = useState(Manufacturer);

  // Part definitions state
  const [partDefinitions, setPartDefinitions] = useState<PartDefinition[]>([]);
  const [partDefinitionsLoading, setPartDefinitionsLoading] = useState(false);
  const [filteredPartNameOptions, setFilteredPartNameOptions] = useState<PartDefinition[]>([]);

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

  // Snackbar state for error handling
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string>('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'warning' | 'info'>('error');

  // Manufacturer drawer states
  const [manufacturerDrawer, setManufacturerDrawer] = useState(false);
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

  // Fetch asset types on component mount
  useEffect(() => {
    const fetchAssetTypes = async () => {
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
    };

    fetchAssetTypes();
  }, []);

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

  // Common function to fetch part definitions
  const fetchPartDefinitions = useCallback(async (assetTypeId: string | null) => {
    if (assetTypeId) {
      setPartDefinitionsLoading(true);
      try {
        const definitions = await partDefinitionsApi.getPartDefinitionsByAssetType(assetTypeId, false);
        setPartDefinitions(definitions);
        console.log('📦 Part definitions loaded:', definitions);
      } catch (error) {
        console.error('Error fetching part definitions:', error);
        setPartDefinitions([]);
      } finally {
        setPartDefinitionsLoading(false);
      }
    } else {
      setPartDefinitions([]);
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

            // Fetch part definitions for the asset type
            await fetchPartDefinitions(assetData.assetTypeId);
          }

          // Use fieldResponses directly from API - no need to fetch form configuration or map
          const questionForm = new CreateAssetRequest();
          questionForm.assetTypeId = assetData.assetTypeId;
          questionForm.locationId = assetData.locationId || null;
          questionForm.fieldResponses = assetData.fieldResponses as FieldResponse[];
          setAssetDefinedQuestion(questionForm);

          // Populate individual form field values based on field responses
          assetData.fieldResponses.forEach((fieldResponse: any) => {
            if (fieldResponse.fieldName === AssetDefaultQuestionsType.part_number || fieldResponse.fieldName === 'part_number') {
              setPartSelected(fieldResponse.value);
              setFormFieldValues(prev => ({ ...prev, part_number: fieldResponse.value }));
            } else if (fieldResponse.fieldName === AssetDefaultQuestionsType.part_name || fieldResponse.fieldName === 'part_name') {
              setPartNameSelected(fieldResponse.value);
              setFormFieldValues(prev => ({ ...prev, part_name: fieldResponse.value }));
            } else if (fieldResponse.fieldName === AssetDefaultQuestionsType.serialized || fieldResponse.fieldName === 'serialized') {
              setSerializedValue(fieldResponse.value);
            } else if (fieldResponse.fieldName === AssetDefaultQuestionsType.manufacturer || fieldResponse.fieldName === 'manufacturer') {
              setManufacturerValue(fieldResponse.value || '');
            } else if (fieldResponse.fieldName === AssetDefaultQuestionsType.description || fieldResponse.fieldName === 'description') {
              setDescription(fieldResponse.value || '');
            } else if (fieldResponse.fieldName === 'domain') {
              setDomainNameSelected(fieldResponse.value);
            } else if (fieldResponse.fieldName === 'asset_label') {
              setAssetLabel(fieldResponse.value);
            }
            // Store other field values in formFieldValues
            setFormFieldValues(prev => ({
              ...prev,
              [fieldResponse.fieldName]: fieldResponse.value,
            }));
          });

          console.log('✅ Asset data populated in form');
        } catch (error) {
          console.error('Error fetching asset data:', error);
          setSnackbarMessage('Failed to load asset data for editing');
          setSnackbarSeverity('error');
          setSnackbarOpen(true);
        } finally {
          setFormConfigLoading(false);
        }
      }
    };

    fetchAssetData();
  }, [assetId, drawerOpen]);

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

    var questionForm = new CreateAssetRequest();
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
  const handleOpenDrawer = () => {
    if (onDrawerClose) {
      // If controlled from outside, we can't open it directly
      // This function might not be needed when controlled
    } else {
      setInternalDrawerOpen(true);
    }
  };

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

    if (reason === 'input' && value.trim().length >= 2) {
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
    } else if (value.trim().length < 2) {
      setLocationOptions([]);
    }
  }, []);

  const handleLocationChange = (event: React.SyntheticEvent, newValue: LocationOption | null) => {
    setSelectedLocation(newValue);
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
    setManufacturerValue('');
    setDomainNameSelected(null);
    setDescription('');
    setAssetLabel(null);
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
              if (field.fieldTemplateId === AssetDefaultQuestionsType.description && matchingPart.description) {
                return { ...field, value: matchingPart.description };
              }
              // Update manufacturer field
              if (field.fieldTemplateId === AssetDefaultQuestionsType.manufacturer && matchingPart.manufacturerId && matchingPart.manufacturerName) {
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

    setPartSelected(partNumberValue);
    setFormFieldValues(prev => ({ ...prev, part_number: partNumberValue }));

    // Clear Part Name field when Part Number changes (for both option selected and freeSolo text)
    setPartNameSelected(null);
    setFormFieldValues(prev => ({ ...prev, part_name: null }));

    // Always clear Part Name field value in assetDefinedQuestion when Part Number changes
    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field =>
        field.fieldTemplateId === AssetDefaultQuestionsType.part_number
          ? { ...field, value: partNumberValue }
          : field.fieldTemplateId === AssetDefaultQuestionsType.part_name
            ? { ...field, value: null }
            : field
      );
      return { ...prev, fieldResponses: updatedFieldResponses };
    });

    // Filter part definitions to find matching part numbers and set as part name options
    // Only filter if newValue is a PartDefinition object, not a string
    if (partNumberValue && typeof newValue === 'object' && newValue !== null) {
      const matchingParts = partDefinitions.filter(pd => pd.partNumber === newValue.partNumber);
      setFilteredPartNameOptions(matchingParts);
      console.log('🔍 Filtered part name options based on part number:', matchingParts);
    } else {
      // If it's a custom string value or no value, clear filtered options
      setFilteredPartNameOptions([]);
    }

    // Note: Don't check for description here since Part Name is cleared when Part Number changes
  };

  const handlePartNameChange = (event: React.SyntheticEvent, newValue: PartDefinition | string | null) => {
    // Handle both PartDefinition object and string (when user types custom value)
    const partNameValue = typeof newValue === 'string' ? newValue : newValue?.partName || null;

    setPartNameSelected(partNameValue);
    setFormFieldValues(prev => ({ ...prev, part_name: partNameValue }));

    // Update the field value in assetDefinedQuestion
    if (partNameValue) {
      setAssetDefinedQuestion(prev => {
        const updatedFieldResponses = prev.fieldResponses?.map(field =>
          field.fieldTemplateId === AssetDefaultQuestionsType.part_name ? { ...field, value: partNameValue } : field
        );
        return { ...prev, fieldResponses: updatedFieldResponses };
      });
    }

    // Check if both Part Number and Part Name are set and update description
    updateDescriptionFromPartDefinition(partSelected, partNameValue);
  };

  // File upload handlers
  const handlePartNameFilesDrop = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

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
        const updatedFieldResponses = prev.fieldResponses?.map(field =>
          field.fieldTemplateId === AssetDefaultQuestionsType.part_name
            ? {
                ...field,
                mediaFiles: [...(field.mediaFiles || []), ...mediaFiles],
              }
            : field
        );
        return { ...prev, fieldResponses: updatedFieldResponses };
      });

      console.log('✅ Part name files uploaded successfully');
    } catch (error) {
      console.error('❌ Error uploading part name files:', error);
      // You can add error handling UI here
    } finally {
      setFileUploadLoading(false);
    }
  }, []);

  const handlePartNumberFilesDrop = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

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
        const updatedFieldResponses = prev.fieldResponses?.map(field =>
          field.fieldTemplateId === AssetDefaultQuestionsType.part_number
            ? {
                ...field,
                mediaFiles: [...(field.mediaFiles || []), ...mediaFiles],
              }
            : field
        );
        return { ...prev, fieldResponses: updatedFieldResponses };
      });

      console.log('✅ Part number files uploaded successfully');
    } catch (error) {
      console.error('❌ Error uploading part number files:', error);
      // You can add error handling UI here
    } finally {
      setFileUploadLoading(false);
    }
  }, []);

  const handleSerialNumberFilesDrop = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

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
        const updatedFieldResponses = prev.fieldResponses?.map(field =>
          field.fieldTemplateId === AssetDefaultQuestionsType.serial_number
            ? {
                ...field,
                mediaFiles: [...(field.mediaFiles || []), ...mediaFiles],
              }
            : field
        );
        return { ...prev, fieldResponses: updatedFieldResponses };
      });

      console.log('✅ Serial number files uploaded successfully');
    } catch (error) {
      console.error('❌ Error uploading serial number files:', error);
      // You can add error handling UI here
    } finally {
      setFileUploadLoading(false);
    }
  }, []);

  const handlePartNumberFileRemove = useCallback((file: FileWithPath): void => {
    setPartNumberFiles(prevFiles => {
      const newFiles = prevFiles.filter(_file => (_file as FileWithPath).path !== file.path);
      setFormFieldValues(prev => ({ ...prev, part_number_files: newFiles }));
      return newFiles;
    });
  }, []);

  const handlePartNameFileRemove = useCallback((file: FileWithPath): void => {
    setPartNameFiles(prevFiles => {
      const newFiles = prevFiles.filter(_file => (_file as FileWithPath).path !== file.path);
      setFormFieldValues(prev => ({ ...prev, part_name_files: newFiles }));
      return newFiles;
    });
  }, []);

  const handleSerialNumberFileRemove = useCallback((file: FileWithPath): void => {
    setSerialNumberFiles(prevFiles => {
      const newFiles = prevFiles.filter(_file => (_file as FileWithPath).path !== file.path);
      setFormFieldValues(prev => ({ ...prev, serial_number_files: newFiles }));
      return newFiles;
    });
  }, []);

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
  const manufacturerDrawerOpen = () => {
    setManufacturerDrawer(true);
  };

  const manufacturerDrawerClose = () => {
    setManufacturerDrawer(false);
  };

  const handleAddManufacturer = () => {
    if (newManufacturerName.trim() && phoneNumber.trim()) {
      const newManufacturer = {
        id: manufacturerList.length,
        name: newManufacturerName,
      };
      setManufacturerList([...manufacturerList, newManufacturer]);
      setManufacturerValue(newManufacturerName);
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
    setDomainNameSelected(null);
    setManufacturerValue('');
    setDescription('');
    setAssetLabel(null);
    setFormConfiguration(null);
    setAssetDefinedQuestion({});
    setPartNameFiles([]);
    setPartNumberFiles([]);
    setSerialNumberFiles([]);
    setFormFieldValues({});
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
    try {
      const request = buildCreateAssetRequest();

      console.log('📤 Creating asset with request:', request);

      const response = await assetsCreationAPI.createAsset(request);

      console.log('✅ Asset created successfully:', response);

      // Show success dialog
      setSuccessDialogOpen(true);
    } catch (error: any) {
      console.error('❌ Error creating asset:', error);

      // Extract error message
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to create asset. Please try again.';

      // Show error snackbar
      setSnackbarMessage(errorMessage);
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  // Snackbar close handler
  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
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
          <em style={{ color: theme.palette.text.secondary, marginLeft: '4px', fontSize: '14px' }}>
            {' - '}
            {option.address}
          </em>
        )}
      </li>
    );
  };

  // Handler to update field response values
  const handleFieldValueChange = (fieldTemplateId: string, value: any) => {
    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field => (field.fieldTemplateId === fieldTemplateId ? { ...field, value } : field));
      return { ...prev, fieldResponses: updatedFieldResponses };
    });
  };

  // Handler for file uploads with API integration
  const handleFieldFileChange = async (fieldTemplateId: string, files: File[]) => {
    if (files.length === 0) return;

    setFileUploadLoading(true);
    try {
      const uploadResponses: UploadFileResponse[] = [];

      // Upload each file sequentially
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        try {
          const response = await storageApi.uploadFile(file);
          uploadResponses.push(response);
          console.log(`✅ File uploaded (${i + 1}/${files.length}):`, response);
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

      // Update the field's mediaFiles array
      setAssetDefinedQuestion(prev => {
        const updatedFieldResponses = prev.fieldResponses?.map(field =>
          field.fieldTemplateId === fieldTemplateId
            ? {
                ...field,
                mediaFiles: mediaFiles,
              }
            : field
        );
        return { ...prev, fieldResponses: updatedFieldResponses };
      });

      console.log('✅ All files uploaded successfully');
    } catch (error) {
      console.error('❌ Error uploading files:', error);
      // You can add error handling UI here (e.g., show an error toast)
    } finally {
      setFileUploadLoading(false);
    }
  };

  // Handler for dropdown selections
  const handleFieldDropdownChange = (fieldTemplateId: string, selectedOption: any) => {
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
      setSnackbarMessage('Failed to upload files. Please try again.');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    } finally {
      // Hide progress bar after a delay
      setTimeout(() => {
        setShowProgress(prev => ({ ...prev, [fieldTemplateId]: false }));
        setUploadProgress(prev => ({ ...prev, [fieldTemplateId]: 0 }));
      }, 1000);
    }
  };

  const handleFileRemove = (fieldTemplateId: string, fileToRemove: File) => {
    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field => {
        if (field.fieldTemplateId === fieldTemplateId) {
          const updatedMediaFiles = field.mediaFiles?.filter(f => f.fileName !== fileToRemove.name) || [];
          return { ...field, mediaFiles: updatedMediaFiles };
        }
        return field;
      });
      return { ...prev, fieldResponses: updatedFieldResponses };
    });
  };

  const handleFilesRemoveAll = (fieldTemplateId: string) => {
    setAssetDefinedQuestion(prev => {
      const updatedFieldResponses = prev.fieldResponses?.map(field => (field.fieldTemplateId === fieldTemplateId ? { ...field, mediaFiles: [] } : field));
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
      if (field.fieldTemplateId === AssetDefaultQuestionsType.part_number) {
        return (
          <TableRow key={field.fieldTemplateId}>
            <TableCell>
              {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
            </TableCell>
            <TableCell>
              <Box display='flex' alignItems='center'>
                <Autocomplete
                  options={partDefinitions}
                  freeSolo
                  getOptionLabel={option => (typeof option === 'string' ? option : option.partNumber || '')}
                  isOptionEqualToValue={(option, value) => {
                    if (typeof option === 'string' || typeof value === 'string') {
                      return option === value;
                    }
                    return option.id === value.id;
                  }}
                  className='no-label-autocomplete-field'
                  value={partDefinitions.find(pd => pd.partNumber === field.value) || (field.value ? (field.value as string) : null)}
                  onChange={handlePartChange}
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
                      const fileURL = URL.createObjectURL(fileWithPath);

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
      if (field.fieldTemplateId === AssetDefaultQuestionsType.part_name) {
        return (
          <TableRow key={field.fieldTemplateId}>
            <TableCell>
              {field.displayName} {isRequired && <sup className='required-asterisk'>*</sup>}
            </TableCell>
            <TableCell>
              <Box display='flex' alignItems='center'>
                <Autocomplete
                  options={filteredPartNameOptions}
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
                  value={filteredPartNameOptions.find(pd => pd.partName === field.value) || (field.value ? (field.value as string) : null)}
                  onChange={handlePartNameChange}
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
                      const fileURL = URL.createObjectURL(fileWithPath);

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
      if (field.fieldTemplateId === AssetDefaultQuestionsType.serialized) {
        const selectedSerializedOption = field.initialOptions?.find(opt => opt.value === field.value) || null;
        const serializedLabel = selectedSerializedOption?.label || '';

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
      if (field.fieldTemplateId === AssetDefaultQuestionsType.serial_number) {
        // Find the serialized field to check its value
        const serializedField = assetDefinedQuestion.fieldResponses?.find(f => f.fieldTemplateId === AssetDefaultQuestionsType.serialized);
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
                  className='no-label-textarea-field'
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
                      const fileURL = URL.createObjectURL(fileWithPath);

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
      if (field.fieldTemplateId === AssetDefaultQuestionsType.quantity) {
        // Find the serialized field to check its value
        const serializedField = assetDefinedQuestion.fieldResponses?.find(f => f.fieldTemplateId === AssetDefaultQuestionsType.serialized);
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
                    width: '75%',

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

                <Autocomplete
                  options={['Meters', 'Units']}
                  className='no-label-autocomplete-field'
                  defaultValue='Units'
                  sx={{ width: '25%' }}
                  renderInput={params => <TextField {...params} placeholder='Unit' />}
                />
              </Box>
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
          // Convert MediaFile[] to File[] for FileDropzone
          const fieldFiles: File[] =
            field.mediaFiles?.map(mf => {
              // Create a File-like object from MediaFile
              const file = new File([], mf.fileName, { type: mf.contentType || mf.mediaType });
              Object.defineProperty(file, 'path', { value: mf.fileName });
              return file;
            }) || [];

          // Determine accept type based on dataTypeId
          const acceptType =
            field.dataTypeId === DataTypeEnum.Image
              ? { 'image/*': [] }
              : field.dataTypeId === DataTypeEnum.Document
                ? { 'application/pdf': ['.pdf'], 'application/msword': ['.doc', '.docx'], 'application/vnd.ms-excel': ['.xls', '.xlsx'], 'text/csv': ['.csv'] }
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

  return (
    <Box
      component='main'
      sx={{
        flexGrow: 1,
        py: 8,
      }}
    >
      {/* Main Asset Creation Drawer */}
      <CustomDrawer
        isOpen={drawerOpen}
        onClose={handleCloseByMistake}
        title={'Assets'}
        subTitle={'Create Asset'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button onClick={handleCloseByMistake} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>

            <Button variant='text' sx={{ color: 'inherit' }}>
              Update
            </Button>

            <Button onClick={handleShowData} variant='text' sx={{ color: 'inherit' }}>
              Show Data
            </Button>

            <Button onClick={handleCreate} color='primary' variant='contained'>
              Create
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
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
                  <TableRow>
                    <TableCell>
                      Category <sup className='required-asterisk'>*</sup>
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
                            placeholder='Select Category'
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
                  {selectedLocation && selectedCategory && renderDynamicFields()}
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />

      {/* Manufacturer Drawer */}
      <CustomDrawer
        isOpen={manufacturerDrawer}
        onClose={manufacturerDrawerClose}
        title={'Manufacturer'}
        subTitle={'Add Manufacturer'}
        drawerWidth={'30vw'}
        actionButton={
          <>
            <Button onClick={manufacturerDrawerClose} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button onClick={handleAddManufacturer} disabled={isAddButtonDisabled} color='primary' variant='contained'>
              Add
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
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
                  <TableRow>
                    <TableCell>
                      Name <sup className='required-asterisk'>*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder='Name'
                        value={newManufacturerName}
                        onChange={e => setNewManufacturerName(e.target.value)}
                        onBlur={() => setTouchedFields({ ...touchedFields, name: true })}
                        error={touchedFields.name && !newManufacturerName.trim()}
                        sx={{
                          flexGrow: 1,
                          '& .MuiFilledInput-input': {
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Phone Number <sup className='required-asterisk'>*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder='Phone Number'
                        value={phoneNumber}
                        onChange={e => setPhoneNumber(e.target.value)}
                        onBlur={() => setTouchedFields({ ...touchedFields, phoneNumber: true })}
                        error={touchedFields.phoneNumber && !phoneNumber.trim()}
                        sx={{
                          flexGrow: 1,
                          '& .MuiFilledInput-input': {
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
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
        content={'Are you sure you want to discard this asset creation. All entered information will be lost.'}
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

      {/* Error Snackbar */}
      <Snackbar open={snackbarOpen} autoHideDuration={6000} onClose={handleSnackbarClose} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CreationEditPage;
