import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';

import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {paths} from 'src/paths';
import {useRouter} from 'next/navigation';
import {LocationTypeAPI as APILocationTypeInstance} from '../../../../../api/locations/types/index';
import {
    Checkbox,
    FormControlLabel,
    Switch,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    CardHeader,
    CardContent,
    Divider,
    Chip,
    IconButton,
    Menu,
    MenuItem,
    TextField,
} from '@mui/material';
import {SeverityPill} from 'src/components/severity-pill';
import {useCallback, useState, useEffect} from 'react';
import {
    faArrowRight,
    faEdit,
    faCheck,
    faTimes,
    faGear,
    faTrash,
    faLock,
    faChevronDown,
    faChevronUp
} from '@fortawesome/pro-light-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {Scrollbar} from 'src/components/scrollbar';
import {EntityCustomFields} from './customFields';
import {useUI} from 'src/lib/hooks/use-ui';
import {HttpStatusCode} from 'axios';
import {CategoryConfigurationDTO, LocationTypeCategory, Field, Section} from '@/types/location-types';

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

const initialChipViews = [{id: 1, label: 'Default', value: 'default', isDefault: 'true'}];

interface EntityAdditionalFieldsProps {
    routeParams: string[];
}

export const EntityAdditionalFields = ({routeParams}: EntityAdditionalFieldsProps) => {
    // Print route parameters to console
    console.log('Route Parameters in EntityAdditionalFields:', routeParams);

    const locationTypeId = routeParams[0];
    const locationTypeFieldsetId = routeParams[1];
    console.log('Location Type ID:', locationTypeId);
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(routeParams[2] || '0');

    const [fields, setFields] = useState(initialFields);
    const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
    const [tempAlias, setTempAlias] = useState<string>('');
    const [openDDOptions, setOpenDDOptions] = useState(false);
    const [selectedFieldLable, setSelectedFieldLable] = useState<string | null>(null);
    const [inputValue, setInputValue] = useState<string>('');
    const [options, setOptions] = useState(InitialOptions);
    const [isCoreFieldsExpanded, setIsCoreFieldsExpanded] = useState(true);
    const [isAdditionalFieldsExpanded, setIsAdditionalFieldsExpanded] = useState(true);
    const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
    const {showSnackbar} = useUI();
    const router = useRouter();

    const [selectedChipView, setSelectedChipView] = useState<string>('Default');
    const [chipViews, setChipViews] = useState<Array<LocationTypeCategory>>([]);
    const [categoryConfigurationData, setCategoryConfigurationData] = useState<CategoryConfigurationDTO>(null);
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
                console.log('Skipping FetchCategoryData: Invalid locationTypeId:', locationTypeId);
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
            // Only proceed if both locationTypeId and selectedCategoryId are valid
            if (!locationTypeId || locationTypeId === '0' || locationTypeId === '') {
                console.log('Skipping FetchCategoryConfigurationData: Invalid locationTypeId:', locationTypeId);
                return;
            }

            if (!selectedCategoryId || selectedCategoryId === '0' || selectedCategoryId === '') {
                console.log('Skipping FetchCategoryConfigurationData: Invalid selectedCategoryId:', selectedCategoryId);
                return;
            }

            const configurationData = await APILocationTypeInstance.FetchCategoryConfigurationData(selectedCategoryId);
            setCategoryConfigurationData(configurationData);

            // Process the configuration data
            processSystemDefinedSection(configurationData);
            processUserDefinedSections(configurationData);
        } catch (error: any) {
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
        const essentials = systemDefinedSection.fields.filter(field => field.isRequired == true && field.isSystemDefined == true);

        const openFields = systemDefinedSection.fields.filter(field => !(field.isRequired == true && field.isSystemDefined == true));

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
        // Only call functions when valid props are available from parent
        if (locationTypeId && locationTypeId !== '0' && locationTypeId !== '') {
            FetchCategoryData().then(() => {
                // After FetchCategoryData completes, call FetchCategoryConfigurationData
                FetchCategoryConfigurationData().then(r => console.log(r));
            });
        } else {
            console.log('Skipping API calls: Invalid or missing locationTypeId:', locationTypeId);
        }
    }, [locationTypeId, FetchCategoryData, FetchCategoryConfigurationData]);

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

    const handleDDOptionsClose = () => {
        setOpenDDOptions(false);
    };
    const handleDDOptionsOpen = (fieldLable: string) => {
        setSelectedFieldLable(fieldLable);
        setOpenDDOptions(true);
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

    const handleEditField = (fieldId: string) => {
        const field = systemDefinedOpenFields.find(f => f.id == fieldId);
        if (field) {
            setEditingFieldId(fieldId);
            setTempAlias(field.fieldAlias || '');
        }
    };

    const handleSaveAlias = (fieldId: string) => {
        setSystemDefinedOpenFields(prevFields =>
            prevFields.map(field =>
                field.id == fieldId
                    ? {
                        ...field,
                        fieldAlias: tempAlias,
                    }
                    : field
            )
        );
        setEditingFieldId(null);
        setTempAlias('');
    };

    const handleCancelEditField = () => {
        setEditingFieldId(null);
        setTempAlias('');
    };
    const handleManageOptions = (id: string) => {
        console.log(id);
    };

    const handleDeleteOption = (id: number) => {
        setOptions(options.filter(option => option.id !== id));
    };

    const handleAddOption = () => {
        setOptions([...options, {id: options.length, label: inputValue}]);
        setInputValue('');
    };

    const handleChipViewChange = useCallback((value: LocationTypeCategory): void => {
        setSelectedChipView(value.name || value.label);
        setSelectedCategoryId(value.id);
        // FetchCategoryConfigurationData().then(r => console.log(r));
    }, []);

    const handleMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>, chip: any): void => {
        debugger;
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
        debugger;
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
                }

                handleMenuClose();
                showSnackbar('success', 'Category deleted successfully');
            } catch (error: any) {
                if (error.statusCode === HttpStatusCode.BadRequest && error.errors) {
                    const firstErrorKey = Object.keys(error.errors)[0];
                    if (firstErrorKey) {
                        showSnackbar('error', firstErrorKey);
                    }
                } else {
                    showSnackbar('error', 'Failed to delete category');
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
                await APILocationTypeInstance.updateLocationCategory(editingChipId, {
                    name: editingChipName,
                });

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
            } catch (error: any) {
                if (error.statusCode === HttpStatusCode.BadRequest && error.errors) {
                    const firstErrorKey = Object.keys(error.errors)[0];
                    if (firstErrorKey) {
                        showSnackbar('error', firstErrorKey);
                    }
                } else {
                    showSnackbar('error', 'Failed to update category');
                }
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
                if (error.statusCode === HttpStatusCode.BadRequest && error.errors) {
                    const firstErrorKey = Object.keys(error.errors)[0];
                    if (firstErrorKey) {
                        showSnackbar('error', firstErrorKey);
                    }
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
    const handleSectionsChange = useCallback((sections: Section[], isDirty: boolean): void => {
        setCurrentUserDefinedSections(sections);
        setIsUserDefinedSectionsDirty(isDirty);
    }, []);

    /**
     * Handle draft changes - print dirty states and changed data
     */
    const triggerDraftChanges = useCallback((): void => {
        console.log('=== DRAFT CHANGES TRIGGERED ===');
        console.log('isSystemDefinedOpenFieldsDirty:', isSystemDefinedOpenFieldsDirty);
        console.log('isUserDefinedSectionsDirty:', isUserDefinedSectionsDirty);

        console.log('\n--- System Defined Open Fields (Current State) ---');
        console.log('systemDefinedOpenFields:', JSON.stringify(systemDefinedOpenFields, null, 2));

        console.log('\n--- User Defined Sections (Current State) ---');
        console.log('currentUserDefinedSections:', JSON.stringify(currentUserDefinedSections, null, 2));

        console.log('\n--- Original System Defined Open Fields ---');
        console.log('originalSystemDefinedOpenFields:', JSON.stringify(originalSystemDefinedOpenFields, null, 2));

        console.log('=== END DRAFT CHANGES ===');
    }, [
        isSystemDefinedOpenFieldsDirty,
        isUserDefinedSectionsDirty,
        systemDefinedOpenFields,
        currentUserDefinedSections,
        originalSystemDefinedOpenFields,
    ]);

    /**
     * Handle save changes - print dirty states and changed data
     */
    const triggerSaveChanges = useCallback((): void => {
        console.log('=== SAVE CHANGES TRIGGERED ===');
        console.log('isSystemDefinedOpenFieldsDirty:', isSystemDefinedOpenFieldsDirty);
        console.log('isUserDefinedSectionsDirty:', isUserDefinedSectionsDirty);

        console.log('\n--- System Defined Open Fields (Current State) ---');
        console.log('systemDefinedOpenFields:', JSON.stringify(systemDefinedOpenFields, null, 2));

        console.log('\n--- User Defined Sections (Current State) ---');
        console.log('currentUserDefinedSections:', JSON.stringify(currentUserDefinedSections, null, 2));

        console.log('\n--- Original System Defined Open Fields ---');
        console.log('originalSystemDefinedOpenFields:', JSON.stringify(originalSystemDefinedOpenFields, null, 2));

        console.log('=== END SAVE CHANGES ===');

        showSnackbar('success', 'Configuration saved successfully.');
    }, [
        isSystemDefinedOpenFieldsDirty,
        isUserDefinedSectionsDirty,
        systemDefinedOpenFields,
        currentUserDefinedSections,
        originalSystemDefinedOpenFields,
        showSnackbar,
    ]);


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
                    <Box sx={{mt: '0 !important', py: 2, '&:hover': {'.menu-button': {opacity: 1}}}}>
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
                                        <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5}}>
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
                                            <IconButton size='small' onClick={handleSaveEdit}
                                                        sx={{color: 'success.main'}}>
                                                <FontAwesomeIcon icon={faCheck} fontSize={16}/>
                                            </IconButton>
                                            <IconButton size='small' onClick={handleCancelEdit}
                                                        sx={{color: 'error.main'}}>
                                                <FontAwesomeIcon icon={faTimes} fontSize={16}/>
                                            </IconButton>
                                        </Box>
                                    ) : (
                                        // Normal chip display
                                        <>
                                            <Chip
                                                label={view.label || view.name}
                                                size='small'
                                                onClick={() => handleChipViewChange(view)}
                                                variant={selectedChipView === view.name ? 'filled' : 'outlined'}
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
                                                    <MoreVertIcon fontSize='small'/>
                                                </IconButton>
                                            }
                                        </>
                                    )}
                                </Box>
                            ))}
                            {isAddingNew ? (
                                // Inline add new chip mode
                                <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5}}>
                                    <TextField
                                        value={newChipName}
                                        onChange={e => setNewChipName(e.target.value)}
                                        variant='outlined'
                                        size='small'
                                        placeholder='Enter category name'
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
                                    <IconButton size='small' onClick={handleSaveNew} disabled={!newChipName.trim()}
                                                sx={{color: 'success.main'}}>
                                        <FontAwesomeIcon icon={faCheck} fontSize={16}/>
                                    </IconButton>
                                    <IconButton size='small' onClick={handleCancelNew} sx={{color: 'error.main'}}>
                                        <FontAwesomeIcon icon={faTimes} fontSize={16}/>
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
                                    <AddIcon/>
                                </IconButton>
                            )}
                        </Stack>
                    </Box>
                </Grid>
            </Grid>
            <Scrollbar sx={{height: 'calc(100vh - 238px)', marginTop: '0 !important', overflowX: 'hidden'}}
                       autoHide={true}>
                <Grid container spacing={2} rowSpacing={2}>
                    <Grid
                        xl={12}
                        md={12}
                        sx={{
                            margin: '0 auto',
                        }}
                    >
                        {/*Card for the Core Fields*/}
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
                                    <IconButton sx={{color: 'text.secondary'}} size='small'
                                                onClick={() => setIsCoreFieldsExpanded(!isCoreFieldsExpanded)}>
                                        <SvgIcon sx={{fontSize: '16px'}}>
                                            <FontAwesomeIcon icon={isCoreFieldsExpanded ? faChevronUp : faChevronDown}/>
                                        </SvgIcon>
                                    </IconButton>
                                }
                                title='Core Fields'
                                subheader='Mandatory system fields that cannot be removed or modified'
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
                            {isCoreFieldsExpanded && <Divider/>}

                            {isCoreFieldsExpanded && systemDefinedEssentialsFields && (
                                <CardContent sx={{padding: '24px !important'}}>
                                    <Stack>
                                        <Grid container spacing={2}>
                                            <Grid xs={12} display='grid' gridTemplateColumns='repeat(2, 1fr)' gap={2}>
                                                {systemDefinedEssentialsFields.map(field => (
                                                    <Card
                                                        sx={{
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            minHeight: '80px',
                                                        }}
                                                        key={field.id}
                                                    >
                                                        <Box p={2} display='flex' alignItems='center'
                                                             flexDirection='row' gap={1.5} height='100%'>
                                                            <Stack>
                                                                <SvgIcon
                                                                    sx={{
                                                                        fontSize: 16,
                                                                        marginTop: '1px',
                                                                        color: theme => (theme.palette.mode === 'dark' ? 'primary.white' : 'text.secondary'),
                                                                    }}
                                                                >
                                                                    <FontAwesomeIcon icon={faLock}/>
                                                                </SvgIcon>
                                                            </Stack>
                                                            <Stack>
                                                                <Typography variant='h6' sx={{lineHeight: 1}}>
                                                                    {field.displayName || field.fieldAlias}
                                                                </Typography>
                                                            </Stack>
                                                        </Box>
                                                    </Card>
                                                ))}
                                            </Grid>
                                        </Grid>
                                    </Stack>
                                </CardContent>
                            )}
                        </Card>
                    </Grid>

                    {/*System Defined Fields with Non-Required Fields*/}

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
                                    <IconButton sx={{color: 'text.secondary'}} size='small'
                                                onClick={() => setIsAdditionalFieldsExpanded(!isAdditionalFieldsExpanded)}>
                                        <SvgIcon sx={{fontSize: '16px'}}>
                                            <FontAwesomeIcon
                                                icon={isAdditionalFieldsExpanded ? faChevronUp : faChevronDown}/>
                                        </SvgIcon>
                                    </IconButton>
                                }
                                title='Optional Fields'
                                subheader='Additional system-provided fields that can be toggled on or off based on your needs'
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

                            {isAdditionalFieldsExpanded && <Divider/>}

                            {isAdditionalFieldsExpanded && (
                                <CardContent sx={{padding: '24px !important'}}>
                                    <Stack>
                                        <Grid container spacing={2} flex={1}>
                                            {systemDefinedOpenFields && systemDefinedOpenFields.length ? (
                                                <>
                                                    <Grid xs={12} display='grid' gridTemplateColumns='repeat(2, 1fr)'
                                                          gap={2}>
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
                                                                <Box p={2} display='flex' alignItems='center'
                                                                     flexDirection='row' gap={1.5}>
                                                                    <Stack direction='row' gap={2}
                                                                           justifyContent='space-between'
                                                                           alignItems='center' flex={1}>
                                                                        <Stack flexDirection='row' gap={1}
                                                                               alignItems='center'>
                                                                            <Stack>
                                                                                <Checkbox checked={field.isActive}
                                                                                          onChange={() => handleFieldToggle(field.id)}/>
                                                                            </Stack>
                                                                            <Stack gap={1}>
                                                                                <Stack direction='row'
                                                                                       alignItems='center' gap={1}
                                                                                       minHeight={'32px'}>
                                                                                    <Typography variant='h6'
                                                                                                sx={{lineHeight: 1}}>
                                                                                        {field.displayName || field.fieldName}
                                                                                    </Typography>
                                                                                    <SvgIcon
                                                                                        sx={{
                                                                                            fontSize: 16,
                                                                                            color: 'text.secondary',
                                                                                        }}
                                                                                    >
                                                                                        <FontAwesomeIcon
                                                                                            icon={faArrowRight}/>
                                                                                    </SvgIcon>
                                                                                    {editingFieldId == field.id ? (
                                                                                        <>
                                                                                            <TextField
                                                                                                value={tempAlias}
                                                                                                onChange={e => setTempAlias(e.target.value)}
                                                                                                size='small'
                                                                                                inputProps={{
                                                                                                    maxLength: 20,
                                                                                                }}
                                                                                                sx={{
                                                                                                    width: '20ch',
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
                                                                                                        paddingTop: '6px !important',
                                                                                                        paddingBottom: '6px !important',
                                                                                                        fontSize: '16px',
                                                                                                    },
                                                                                                }}
                                                                                            />
                                                                                            <IconButton
                                                                                                sx={{color: 'success.main'}}
                                                                                                onClick={() => handleSaveAlias(field.id)}>
                                                                                                <FontAwesomeIcon
                                                                                                    icon={faCheck}
                                                                                                    fontSize={16}/>
                                                                                            </IconButton>
                                                                                            <IconButton
                                                                                                sx={{color: 'error.main'}}
                                                                                                onClick={handleCancelEditField}>
                                                                                                <FontAwesomeIcon
                                                                                                    icon={faTimes}
                                                                                                    fontSize={16}/>
                                                                                            </IconButton>
                                                                                        </>
                                                                                    ) : (
                                                                                        <>
                                                                                            <Typography variant='h6'
                                                                                                        sx={{lineHeight: 1}}>
                                                                                                {field.fieldAlias || ''}
                                                                                            </Typography>
                                                                                            {field.isActive && (
                                                                                                <IconButton
                                                                                                    onClick={() => handleEditField(field.id)}
                                                                                                    className='hover-button'
                                                                                                    sx={{
                                                                                                        opacity: 0,
                                                                                                        transition: 'opacity 0.3s ease-in-out',
                                                                                                        color: 'text.secondary',
                                                                                                    }}
                                                                                                >
                                                                                                    <FontAwesomeIcon
                                                                                                        icon={faEdit}
                                                                                                        fontSize={16}/>
                                                                                                </IconButton>
                                                                                            )}
                                                                                        </>
                                                                                    )}
                                                                                </Stack>

                                                                                <Stack direction='row'
                                                                                       alignItems='center' gap={1}>
                                                                                    <SeverityPill
                                                                                        color={'primary'}>{field?.dataType?.displayName || ''}</SeverityPill>
                                                                                    {field.dataType.typeName == 'Dropdown' && field.isActive && (
                                                                                        <Box
                                                                                            className='hover-button'
                                                                                            sx={{
                                                                                                opacity: 0,
                                                                                                transition: 'opacity 0.3s ease-in-out',
                                                                                            }}
                                                                                        >
                                                                                            <IconButton
                                                                                                sx={{color: 'text.secondary'}}
                                                                                                size='small'
                                                                                                disabled={!field.isActive}
                                                                                                onClick={() => handleDDOptionsOpen(field.fieldName || field.fieldAlias)}
                                                                                            >
                                                                                                <SvgIcon
                                                                                                    sx={{fontSize: '16px'}}>
                                                                                                    <FontAwesomeIcon
                                                                                                        icon={faGear}/>
                                                                                                </SvgIcon>
                                                                                            </IconButton>
                                                                                        </Box>
                                                                                    )}
                                                                                </Stack>
                                                                            </Stack>
                                                                        </Stack>
                                                                        <Stack direction='row' gap={1}>
                                                                            <FormControlLabel
                                                                                sx={{margin: 0}}
                                                                                control={
                                                                                    <Switch disabled={!field.isActive}
                                                                                            checked={field.isRequired}
                                                                                            onChange={() => handleMandatoryToggle(field.id)}/>
                                                                                }
                                                                                label='Required'
                                                                            />
                                                                        </Stack>
                                                                    </Stack>
                                                                </Box>
                                                            </Card>
                                                        ))}
                                                    </Grid>
                                                </>
                                            ) : (
                                                <>
                                                    <Typography variant='h6' sx={{lineHeight: 1}}>
                                                        Sorry , System-provided optional fields are not available.
                                                    </Typography>
                                                </>
                                            )}
                                        </Grid>
                                    </Stack>
                                </CardContent>
                            )}
                        </Card>
                    </Grid>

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
                                    <IconButton sx={{color: 'text.secondary'}} size='small'
                                                onClick={() => setIsCustomFieldsExpanded(!isCustomFieldsExpanded)}>
                                        <SvgIcon sx={{fontSize: '16px'}}>
                                            <FontAwesomeIcon
                                                icon={isCustomFieldsExpanded ? faChevronUp : faChevronDown}/>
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
                            {isCustomFieldsExpanded && <Divider/>}

                            {isCustomFieldsExpanded && (
                                <CardContent sx={{padding: '24px !important'}}>
                                    <EntityCustomFields userDefinedOpenFields={userDefinedOpenFields}
                                                        onSectionsChange={handleSectionsChange}/>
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
                            id="btn-draft-survey"
                            variant='text'
                            color='primary'
                            disabled={!isSystemDefinedOpenFieldsDirty && !isUserDefinedSectionsDirty}
                            onClick={() => {
                                triggerDraftChanges()
                                // Handle draft save logic here
                            }}
                        >
                            Draft
                        </Button>

                        <Button
                            id="btn-save-survey"
                            variant='contained'
                            color='primary'
                            disabled={!isSystemDefinedOpenFieldsDirty && !isUserDefinedSectionsDirty}
                            onClick={() => {
                                triggerSaveChanges()
                            }}
                        >
                            Save
                        </Button>
                    </Stack>
                </Grid>
            </Grid>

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
                    <EditIcon fontSize='small' sx={{mr: 1}}/>
                    Rename
                </MenuItem>
                {chipViews.length > 1 && !editingChip?.isDefault && (
                    <MenuItem onClick={handleDeleteChip} sx={{color: 'error.main'}}>
                        <DeleteIcon fontSize='small' sx={{mr: 1}}/>
                        Delete
                    </MenuItem>
                )}
            </Menu>

            <CustomDrawer
                isOpen={openDDOptions}
                onClose={handleDDOptionsClose}
                title='Manage Options'
                subTitle={selectedFieldLable || ''}
                titleColor='text.primary'
                subTitleColor='text.secondary'
                subTitleVariant='body1'
                hideBackDrop={true}
                commentStyle={true}
                selectableBackground={true}
                drawerWidth={'350px'}
                content={
                    <Stack gap={2}>
                        <Typography variant='body1'>Add New Option</Typography>
                        <Stack direction='row' gap={1}>
                            <TextField
                                fullWidth
                                placeholder='Option'
                                size='small'
                                value={inputValue}
                                onChange={e => setInputValue(e.target.value)}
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
                                <List sx={{gap: 1, display: 'flex', flexDirection: 'column', padding: 0}}>
                                    {options.map(option => (
                                        <ListItem
                                            key={option.id}
                                            sx={{
                                                borderRadius: '8px',
                                                backgroundColor: 'action.hover',
                                            }}
                                        >
                                            <ListItemText primary={option.label}/>
                                            <ListItemSecondaryAction>
                                                <IconButton
                                                    edge='end'
                                                    aria-label='delete'
                                                    sx={{fontSize: '16px', '&:hover': {color: 'error.main'}}}
                                                    onClick={() => handleDeleteOption(option.id)}
                                                >
                                                    <FontAwesomeIcon icon={faTrash}/>
                                                </IconButton>
                                            </ListItemSecondaryAction>
                                        </ListItem>
                                    ))}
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
                                    handleDDOptionsClose();
                                    showSnackbar('success', 'Option added successfully');
                                }}
                            >
                                Add Option
                            </Button>
                        </Stack>
                    </Stack>
                }
            />
        </>
    );
};
