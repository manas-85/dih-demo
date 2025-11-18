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
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileImage, faCirclePlus } from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faTriangleExclamation } from '@fortawesome/pro-solid-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import { FileIcon } from 'src/components/file-icon';
import { Scrollbar } from '@/components/scrollbar';
import { locationsApi } from '@/app/api/locations/index';
import { LocationDetailResponse } from '@/types/location-types';
import { assetTypesApi } from '@/app/api/assets/asset-types/index';
import { AssetType } from '@/types/asset-types';
import { assetsCreationAPI } from '@/app/api/assets/creation-editing/index';
import { AssetTypeFormConfiguration } from '@/types/assets';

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

const Part = [
  { id: 0, name: 'BBU-4729' },
  { id: 1, name: 'BBU-5252' },
  { id: 2, name: 'BBU-7249' },
  { id: 3, name: 'BBU-9292' },
  { id: 4, name: 'RAU-22527' },
  { id: 5, name: 'RAU-28372' },
  { id: 6, name: 'RAU-29282' },
  { id: 7, name: 'RAU-38373' },
  { id: 8, name: 'RAU-38383' },
  { id: 9, name: 'RAU-39392' },
  { id: 10, name: 'RAU-39393' },
  { id: 11, name: 'RAU-48262' },
  { id: 12, name: 'RAU-48263' },
  { id: 13, name: 'RAU-48272' },
  { id: 14, name: 'RAU-48273' },
  { id: 15, name: 'RAU-48274' },
];

const PartName = [
  { id: 0, name: 'Baseband Unit' },
  { id: 1, name: 'DuroMax' },
  { id: 2, name: 'Baseband 5000' },
  { id: 3, name: 'Radio Unit 25W' },
  { id: 4, name: 'Radio Unit 35W' },
  { id: 5, name: 'Radio Unit 50W' },
  { id: 6, name: 'Radio Unit 60W' },
  { id: 7, name: 'Radio Unit 40GHZ' },
  { id: 8, name: 'Radio Unit 85GHZ' },
];

const Serialized = [
  { id: 0, name: 'Yes' },
  { id: 1, name: 'No' },
  { id: 2, name: 'Auto-generate' },
];

const Manufacturer = [
  { id: 0, name: 'Nokia' },
  { id: 1, name: 'Ericsson' },
  { id: 2, name: 'Perkins' },
  { id: 3, name: 'Eltek' },
  { id: 4, name: 'Excide' },
  { id: 5, name: 'EnerSys' },
];

const AssetLabel = [
  { id: 0, name: '222525' },
  { id: 1, name: '222525' },
  { id: 2, name: '855252' },
  { id: 3, name: '252155' },
  { id: 4, name: '352524' },
  { id: 5, name: '122455' },
  { id: 6, name: '352528' },
  { id: 7, name: '988554' },
  { id: 8, name: '988854' },
  { id: 9, name: '222527' },
  { id: 10, name: '855282' },
  { id: 11, name: '252177' },
  { id: 12, name: '352588' },
  { id: 13, name: '988854' },
  { id: 14, name: '988855' },
  { id: 15, name: '988856' },
  { id: 16, name: '222525' },
];

const Domain = [
  { id: 0, name: 'Access' },
  { id: 1, name: 'Transport' },
  { id: 2, name: 'Support Facilities' },
  { id: 3, name: 'Core' },
  { id: 4, name: 'International' },
];

interface CreationEditPageProps {
  isDrawerOpen?: boolean;
  onDrawerClose?: () => void;
}

const CreationEditPage = ({ isDrawerOpen, onDrawerClose }: CreationEditPageProps = {}) => {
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
  const [formConfigLoading, setFormConfigLoading] = useState(false);
  const [serializedValue, setSerializedValue] = useState<string | null>(null);
  const [partSelected, setPartSelected] = useState<string | null>(null);
  const [partNameSelected, setPartNameSelected] = useState<string | null>(null);
  const [manufacturerValue, setManufacturerValue] = useState('');
  const [description, setDescription] = useState('');
  const [assetLabel, setAssetLabel] = useState<string | null>(null);
  const [domainNameSelected, setDomainNameSelected] = useState<string | null>(null);
  const [manufacturerList, setManufacturerList] = useState(Manufacturer);

  // File upload states
  const [partNameFiles, setPartNameFiles] = useState<File[]>([]);
  const [partNumberFiles, setPartNumberFiles] = useState<File[]>([]);
  const [serialNumberFiles, setSerialNumberFiles] = useState<File[]>([]);

  // Dialog states
  const [isSuccessDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);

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

  // Fetch form configuration when both location and category are selected
  useEffect(() => {
    const fetchFormConfiguration = async () => {
      if (selectedLocation && selectedAssetTypeId) {
        setFormConfigLoading(true);
        try {
          const config = await assetsCreationAPI.getAssetTypeFormConfiguration(selectedAssetTypeId);
          setFormConfiguration(config);
          console.log('📋 Form configuration loaded:', config);
        } catch (error) {
          console.error('Error fetching form configuration:', error);
          setFormConfiguration(null);
        } finally {
          setFormConfigLoading(false);
        }
      } else {
        setFormConfiguration(null);
      }
    };

    fetchFormConfiguration().then(r => console.table(r));
  }, [selectedLocation, selectedAssetTypeId]);

  // Computed values
  const isManufacturerEnabled = partSelected && partNameSelected;
  const isAutoGenerated = serializedValue === 'Auto-generate';
  const isNo = serializedValue === 'No';
  const maxLength = 500;
  const isAddButtonDisabled = !newManufacturerName.trim() || !phoneNumber.trim();

  // Validation for create button
  const isCreateDisabled = !(
    selectedLocation !== null &&
    selectedCategory !== null &&
    partSelected != null &&
    partNameSelected != null &&
    manufacturerValue !== '' &&
    serializedValue != null
  );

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

  const handleSerializedChange = (event: React.SyntheticEvent, newValue: any) => {
    setSerializedValue(newValue);
  };

  const handlePartChange = (event: React.SyntheticEvent, newValue: any) => {
    setPartSelected(newValue);
  };

  const handlePartNameChange = (event: React.SyntheticEvent, newValue: any) => {
    setPartNameSelected(newValue);
  };

  const handleDomainChange = (event: React.SyntheticEvent, newValue: any) => {
    setDomainNameSelected(newValue);
  };

  const handleManufacturerChange = (event: React.SyntheticEvent, newValue: any) => {
    setManufacturerValue(newValue);
  };

  const handleDescriptionChange = (event: any) => {
    setDescription(event.target.value.slice(0, maxLength));
  };

  const handleAssetLabelChange = (event: React.SyntheticEvent, newValue: any) => {
    setAssetLabel(newValue);
  };

  // File upload handlers
  const handlePartNameFilesDrop = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const filesWithPaths: FileWithPath[] = files.map(file => {
      const enhancedFile = file as FileWithPath;
      enhancedFile.path = `${file.name}`;
      return enhancedFile;
    });
    setPartNameFiles(prevFiles => [...prevFiles, ...filesWithPaths]);
  }, []);

  const handlePartNumberFilesDrop = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const filesWithPaths = files.map(file => {
      return Object.assign(file, {
        path: file.name,
      }) as FileWithPath;
    });
    setPartNumberFiles(prevFiles => [...prevFiles, ...filesWithPaths]);
  }, []);

  const handleSerialNumberFilesDrop = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const filesWithPaths: FileWithPath[] = files.map(file => {
      const enhancedFile = file as FileWithPath;
      enhancedFile.path = `${file.name}`;
      return enhancedFile;
    });
    setSerialNumberFiles(prevFiles => [...prevFiles, ...filesWithPaths]);
  }, []);

  const handlePartNumberFileRemove = useCallback((file: FileWithPath): void => {
    setPartNumberFiles(prevFiles => prevFiles.filter(_file => (_file as FileWithPath).path !== file.path));
  }, []);

  const handlePartNameFileRemove = useCallback((file: FileWithPath): void => {
    setPartNameFiles(prevFiles => prevFiles.filter(_file => (_file as FileWithPath).path !== file.path));
  }, []);

  const handleSerialNumberFileRemove = useCallback((file: FileWithPath): void => {
    setSerialNumberFiles(prevFiles => prevFiles.filter(_file => (_file as FileWithPath).path !== file.path));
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
    setPartNameFiles([]);
    setPartNumberFiles([]);
    setSerialNumberFiles([]);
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

  const handleCreate = () => {
    setSuccessDialogOpen(true);
  };

  const renderLocationOption = (props: React.HTMLAttributes<HTMLLIElement>, option: LocationOption) => {
    return (
      <li {...props}>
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

  // Render dynamic fields based on category
  const renderDynamicFields = () => {
    switch (selectedCategory) {
      case 'Base Band Unit':
      case 'Generator':
        return (
          <>
            <TableRow>
              <TableCell>
                Part No. <sup className='required-asterisk'>*</sup>
              </TableCell>
              <TableCell>
                <Box display='flex' alignItems='center'>
                  <Autocomplete
                    options={Part.map(type => type.name)}
                    className='no-label-autocomplete-field'
                    onChange={handlePartChange}
                    sx={{ flexGrow: 1 }}
                    renderInput={params => <TextField {...params} placeholder='Part No.' />}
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
            <TableRow>
              <TableCell>
                Part Name <sup className='required-asterisk'>*</sup>
              </TableCell>
              <TableCell>
                <Box display='flex' alignItems='center'>
                  <Autocomplete
                    options={PartName.map(type => type.name)}
                    className='no-label-autocomplete-field'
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
            <TableRow>
              <TableCell>
                Serialized <sup className='required-asterisk'>*</sup>
              </TableCell>
              <TableCell>
                <Autocomplete
                  options={Serialized.map(type => type.name)}
                  className='no-label-autocomplete-field'
                  onChange={handleSerializedChange}
                  value={serializedValue}
                  renderInput={params => <TextField {...params} placeholder='Serialized' />}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                Serial No. <sup className='required-asterisk'>*</sup>
              </TableCell>
              <TableCell>
                {isAutoGenerated && (
                  <TextField
                    placeholder='Serial No.'
                    fullWidth
                    disabled={isAutoGenerated}
                    value='FFSN0000001163'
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
                      mb: 1,
                    }}
                  />
                )}
                {isNo && (
                  <Box display='flex' gap={2} alignItems='center'>
                    <TextField
                      placeholder='Quantity'
                      type='number'
                      fullWidth
                      disabled={false}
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
                    <Autocomplete
                      options={['Meters', 'Units']}
                      fullWidth
                      disableClearable
                      className='no-label-autocomplete-field'
                      renderInput={params => (
                        <TextField
                          {...params}
                          placeholder='Select Unit'
                          sx={{
                            '&.MuiTextField-root .MuiInputBase-root': {
                              paddingBottom: '6px !important',
                            },
                          }}
                        />
                      )}
                    />
                  </Box>
                )}
                {!isAutoGenerated && !isNo && (
                  <>
                    <Box display='flex' gap={2} alignItems='center'>
                      <TextField
                        placeholder='Serial #'
                        fullWidth
                        disabled={!serializedValue}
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
                      <IconButton onClick={handleSerialNumberFileClick}>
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
                                        border: '1px solid #E5E7EB',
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
                  </>
                )}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                Manufacturer <sup className='required-asterisk'>*</sup>
              </TableCell>
              <TableCell>
                <Stack direction='row' spacing={2} alignItems='center' sx={{ width: '100%' }}>
                  <Autocomplete
                    options={manufacturerList.map(type => type.name)}
                    className='no-label-autocomplete-field'
                    value={manufacturerValue}
                    onChange={handleManufacturerChange}
                    disabled={!isManufacturerEnabled}
                    sx={{ flexGrow: 1 }}
                    renderInput={params => <TextField {...params} placeholder='Manufacturer' sx={{ flexGrow: 1 }} />}
                  />
                  <Link color='primary' sx={{ cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '30px' }} onClick={manufacturerDrawerOpen}>
                    <FontAwesomeIcon icon={faCirclePlus} />
                  </Link>
                </Stack>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Domain</TableCell>
              <TableCell>
                <Autocomplete
                  options={Domain.map(type => type.name)}
                  className='no-label-autocomplete-field'
                  onChange={handleDomainChange}
                  renderInput={params => <TextField {...params} placeholder='Domain' />}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder='Description'
                  className='no-label-textarea-field'
                  value={description}
                  onChange={handleDescriptionChange}
                  multiline={true}
                  rows={3}
                  disabled={!isManufacturerEnabled}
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
                  }}
                />
                <div
                  style={{
                    textAlign: 'right',
                    margin: '5px 10px -10px auto',
                    fontSize: '0.75em',
                    fontWeight: 300,
                  }}
                >
                  {`${description.length}/${maxLength}`}
                </div>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Asset Label(s)</TableCell>
              <TableCell>
                <Autocomplete
                  options={AssetLabel.map(type => type.name)}
                  className='no-label-autocomplete-field'
                  value={assetLabel}
                  onChange={handleAssetLabelChange}
                  renderInput={params => <TextField {...params} placeholder='Asset Label(s)' />}
                />
              </TableCell>
            </TableRow>
          </>
        );
      default:
        return null;
    }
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
            <Button onClick={handleCreate} disabled={isCreateDisabled} color='primary' variant='contained'>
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
                  {selectedCategory && renderDynamicFields()}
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
        Button1={() => {
          resetTheForm();
          handleSuccessDialogClose();
        }}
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
    </Box>
  );
};

export default CreationEditPage;
