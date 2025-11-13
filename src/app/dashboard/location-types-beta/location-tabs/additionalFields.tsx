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
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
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
} from '@mui/material';
import { SeverityPill } from 'src/components/severity-pill';
import { useCallback, useState } from 'react';
import {
    faArrowRight,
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
    faMagnifyingGlass,
} from '@fortawesome/pro-light-svg-icons';
import { faGripDotsVertical, faEllipsisVertical } from '@fortawesome/pro-regular-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { EntityCustomFields } from './customFields';
import { useUI } from 'src/lib/hooks/use-ui';
import { HomeOutlined } from '@mui/icons-material';

const coreFields = [
    { id: 0, label: 'ID', type: 'Text', required: true },
    { id: 1, label: 'Address', type: 'Text', required: false },
    { id: 2, label: 'Latitude', type: 'Decimal', required: true },
    { id: 3, label: 'Longitude', type: 'Decimal', required: true },
];

const initialFields = [
    {
        id: 0,
        label: 'Region',
        alias: 'Alias',
        mandatory: true,
        enabled: true,
        showInForm: true,
        type: 'Dropdown',
    },
    {
        id: 1,
        label: 'City',
        alias: 'Alias',
        mandatory: false,
        enabled: false,
        showInForm: false,
        type: 'Dropdown',
    },
    {
        id: 2,
        label: 'State',
        alias: 'Province',
        mandatory: false,
        enabled: false,
        showInForm: false,
        type: 'Dropdown',
    },
    {
        id: 3,
        label: 'Manager',
        alias: 'Owner',
        mandatory: false,
        enabled: true,
        showInForm: true,
        type: 'Dropdown',
    },
    {
        id: 4,
        label: 'Status',
        alias: 'Alias',
        mandatory: true,
        enabled: true,
        showInForm: true,
        type: 'Dropdown',
    },
    {
        id: 5,
        label: 'Location Picture',
        alias: 'Alias',
        mandatory: true,
        enabled: true,
        showInForm: true,
        type: 'Image',
    },
];

const initialChipViews = [
    { id: 1, label: 'Default', value: 'default', isNotSaved: true, isDefault: true },
    { id: 2, label: 'MONOPOLE', value: 'monopole', isNotSaved: true, isDefault: false },
    { id: 3, label: 'ROOFTOP', value: 'rooftop', isNotSaved: false, isDefault: false },
];

export const EntityAdditionalFields = () => {
    const [fields, setFields] = useState(initialFields);
    const [editingFieldId, setEditingFieldId] = useState<number | null>(null);
    const [tempAlias, setTempAlias] = useState<string>('');
    const [searchValue, setSearchValue] = useState<string>('');
    const [isCoreFieldsExpanded, setIsCoreFieldsExpanded] = useState(false);
    const [isAdditionalFieldsExpanded, setIsAdditionalFieldsExpanded] = useState(false);
    const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
    const { showSnackbar } = useUI();
    const router = useRouter();

    const [selectedChipView, setSelectedChipView] = useState<string>('default');
    const [chipViews, setChipViews] = useState(initialChipViews);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [editingChip, setEditingChip] = useState<any>(null);
    const [editingChipName, setEditingChipName] = useState('');
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newChipName, setNewChipName] = useState('');
    const [nextChipId, setNextChipId] = useState(4);
    const [editingChipId, setEditingChipId] = useState<number | null>(null);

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
    const [editDropdownOption, setEditDropdownOption] = useState('');
    const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(
        null
    );
    const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
        index: number;
        isEdit: boolean;
    } | null>(null);
    const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
    const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
    const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
    const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(
        null
    );

    // Drag and drop state for optional fields
    const [draggedFieldId, setDraggedFieldId] = useState<number | null>(null);
    const [dragOverFieldId, setDragOverFieldId] = useState<number | null>(null);

    // Field menu state
    const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
    const [selectedField, setSelectedField] = useState<any>(null);
    // Track which field is being edited in the drawer
    const [editingFieldIdForDrawer, setEditingFieldIdForDrawer] = useState<number | null>(null);

    const fieldTypes = [
        { value: 'alphanumeric', label: 'Alphanumeric Text', icon: faEdit },
        { value: 'date', label: 'Date', icon: faCalendar },
        { value: 'time', label: 'Time', icon: faClock },
        { value: 'dropdown', label: 'Dropdown', icon: faList },
        { value: 'image', label: 'Image', icon: faImage },
        { value: 'user', label: 'User picker', icon: faUser },
        { value: 'location', label: 'Location', icon: faMapMarkerAlt },
        { value: 'number', label: 'Whole Number', icon: faInputNumeric },
        { value: 'email', label: 'Email', icon: faEnvelope },
        { value: 'phone', label: 'Phone Number', icon: faMobileScreen },
    ];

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

    // Drag and drop handlers for optional fields list
    const handleFieldDragStart = (e: React.DragEvent, fieldId: number) => {
        setDraggedFieldId(fieldId);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', `opt-field-${fieldId}`);
    };

    const handleFieldDragOver = (e: React.DragEvent, fieldId: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOverFieldId(fieldId);
    };

    const handleFieldDragLeave = () => {
        setDragOverFieldId(null);
    };

    const handleFieldDrop = (e: React.DragEvent, targetFieldId: number) => {
        e.preventDefault();
        const draggedId = draggedFieldId;
        if (draggedId && draggedId !== targetFieldId) {
            const draggedIndex = fields.findIndex((f) => f.id === draggedId);
            const targetIndex = fields.findIndex((f) => f.id === targetFieldId);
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

    const handleUpdateCustomField = () => {
        if (editingFieldIdForDrawer !== null) {
            setFields((prevFields) =>
                prevFields.map((f) =>
                    f.id === editingFieldIdForDrawer
                        ? {
                            ...f,
                            alias: editCustomField.alias,
                            showInForm: !!editCustomField.showInSummary,
                            mandatory: !!editCustomField.required,
                        }
                        : f
                )
            );
        }
        showSnackbar('success', 'Field updated');
        setOpenEditField(false);
        setEditingFieldIdForDrawer(null);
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
            handleDDOptionsOpen(selectedField);
        }
        handleFieldMenuClose();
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
                case 'Time':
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
                default:
                    return 'alphanumeric';
            }
        };

        // Set up the edit field data
        setEditCustomField({
            label: field?.label || '',
            alias: field?.alias || '',
            type: getFieldTypeValue(field?.type),
            required: !!field?.mandatory,
            showInSummary: !!field?.showInForm,
            dropdownOptions: field?.type === 'Dropdown' ? ['Option 1', 'Option 2', 'Option 3'] : [],
        });
        setEditingFieldIdForDrawer(field?.id ?? null);
        setOpenEditField(true);
    };

    const handleFieldToggle = (fieldId: number) => {
        setFields((prevFields) =>
            prevFields.map((field) =>
                field.id === fieldId ? { ...field, enabled: !field.enabled } : field
            )
        );
        handleCancelEdit();
    };

    const handleShowInFormToggle = (fieldId: number) => {
        setFields((prevFields) =>
            prevFields.map((field) =>
                field.id === fieldId ? { ...field, showInForm: !field.showInForm } : field
            )
        );
        handleCancelEdit();
    };

    const handleMandatoryToggle = (fieldId: number) => {
        setFields((prevFields) =>
            prevFields.map((field) =>
                field.id === fieldId ? { ...field, mandatory: !field.mandatory } : field
            )
        );
    };

    const handleEditField = (fieldId: number) => {
        const field = fields.find((f) => f.id === fieldId);
        if (field) {
            setEditingFieldId(fieldId);
            setTempAlias(field.alias || '');
        }
    };

    const handleSaveAlias = (fieldId: number) => {
        setFields((prevFields) =>
            prevFields.map((field) => (field.id === fieldId ? { ...field, alias: tempAlias } : field))
        );
        setEditingFieldId(null);
        setTempAlias('');
    };

    const handleCancelEditField = () => {
        setEditingFieldId(null);
        setTempAlias('');
    };

    const handleChipViewChange = useCallback((value: string): void => {
        setSelectedChipView(value);
    }, []);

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
            setEditingChipName(editingChip.label);
            setEditingChipId(editingChip.id);
            setAnchorEl(null);
        }
    }, [editingChip]);

    const handleDeleteChip = useCallback((): void => {
        if (editingChip) {
            setChipViews((prev) => prev.filter((chip) => chip.id !== editingChip.id));
            if (selectedChipView === editingChip.value) {
                setSelectedChipView(chipViews[0]?.value || '');
            }
        }
        handleMenuClose();
    }, [editingChip, selectedChipView, chipViews]);

    const handleAddNewChip = useCallback((): void => {
        setNewChipName('');
        setIsAddingNew(true);
    }, []);

    const handleSaveEdit = useCallback((): void => {
        if (editingChipId !== null) {
            setChipViews((prev) =>
                prev.map((chip) =>
                    chip.id === editingChipId
                        ? {
                            ...chip,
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
        }
    }, [editingChipId, editingChipName]);

    const handleSaveNew = useCallback((): void => {
        if (newChipName.trim()) {
            const newChip = {
                id: nextChipId,
                label: newChipName,
                value: newChipName.toLowerCase().replace(/\s+/g, '-'),
                isNotSaved: false,
                isDefault: false,
            };
            setChipViews((prev) => [...prev, newChip]);
            setNextChipId((prev) => prev + 1);
            setNewChipName('');
            setIsAddingNew(false);
        }
    }, [newChipName, nextChipId]);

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

    return (
        <>
            {/* Chip-style switch buttons */}
            <Grid
                container
                spacing={0}
                mt={'0 !important'}
            >
                <Grid
                    xl={12}
                    md={12}
                >
                    <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                    >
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
                            <Stack
                                direction="row"
                                spacing={0}
                                alignItems="center"
                            >
                                {chipViews.map((view) => (
                                    <Box
                                        key={view.value}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            /* '&:hover': { '.menu-button': { opacity: 1 } }, */
                                        }}
                                    >
                                        {editingChipId === view.id ? (
                                            // Inline editing mode
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <TextField
                                                    value={editingChipName}
                                                    onChange={(e) => setEditingChipName(e.target.value)}
                                                    variant="outlined"
                                                    size="small"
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
                                                    size="small"
                                                    onClick={handleSaveEdit}
                                                    sx={{ color: 'success.main' }}
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faCheck}
                                                        fontSize={16}
                                                    />
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    onClick={handleCancelEdit}
                                                    sx={{ color: 'error.main' }}
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faTimes}
                                                        fontSize={16}
                                                    />
                                                </IconButton>
                                            </Box>
                                        ) : (
                                            // Normal chip display
                                            <>
                                                <Chip
                                                    label={view.label}
                                                    size="small"
                                                    onClick={() => handleChipViewChange(view.value)}
                                                    variant={selectedChipView === view.value ? 'filled' : 'outlined'}
                                                    onDelete={view.isNotSaved ? () => console.log('delete') : undefined}
                                                    deleteIcon={
                                                        <Tooltip
                                                            placement="top-start"
                                                            title={'Unsaved changes'}
                                                        >
                                                            <DriveFileRenameOutlineIcon />
                                                        </Tooltip>
                                                    }
                                                    icon={
                                                        view.isDefault ? (
                                                            <>
                                                                <Tooltip
                                                                    placement="top-start"
                                                                    title={'Default category'}
                                                                >
                                                                    <HomeOutlined />
                                                                </Tooltip>
                                                            </>
                                                        ) : undefined
                                                    }
                                                    sx={{
                                                        backgroundColor:
                                                            selectedChipView === view.value ? 'primary.main' : 'transparent',
                                                        color: selectedChipView === view.value ? 'white' : 'text.secondary',
                                                        '& .MuiSvgIcon-root': {
                                                            color: selectedChipView === view.value ? 'common.white' : 'grey.500',
                                                            fontSize: '18px',
                                                            '&.MuiChip-deleteIcon': {
                                                                color:
                                                                    selectedChipView === view.value ? 'common.white' : 'grey.500',
                                                                mx: 0,
                                                            },
                                                        },
                                                        borderColor:
                                                            selectedChipView === view.value ? 'primary.main' : 'grey.300',
                                                        '&:hover': {
                                                            backgroundColor:
                                                                selectedChipView === view.value ? 'primary.dark' : 'grey.100',
                                                        },
                                                        '& .MuiChip-deleteIcon': {
                                                            '&:hover': {
                                                                color:
                                                                    selectedChipView === view.value ? 'common.white' : 'grey.500',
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
                                                    size="small"
                                                    onClick={(e) => handleMenuOpen(e, view)}
                                                    className="menu-button"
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
                                                    <MoreVertIcon fontSize="small" />
                                                </IconButton>
                                            </>
                                        )}
                                    </Box>
                                ))}
                                {isAddingNew ? (
                                    // Inline add new chip mode
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        <TextField
                                            value={newChipName}
                                            onChange={(e) => setNewChipName(e.target.value)}
                                            variant="outlined"
                                            size="small"
                                            placeholder="Enter category name"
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
                                            size="small"
                                            onClick={handleSaveNew}
                                            disabled={!newChipName.trim()}
                                            sx={{ color: 'success.main' }}
                                        >
                                            <FontAwesomeIcon
                                                icon={faCheck}
                                                fontSize={16}
                                            />
                                        </IconButton>
                                        <IconButton
                                            size="small"
                                            onClick={handleCancelNew}
                                            sx={{ color: 'error.main' }}
                                        >
                                            <FontAwesomeIcon
                                                icon={faTimes}
                                                fontSize={16}
                                            />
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
                    </Stack>
                </Grid>
            </Grid>
            <Scrollbar
                sx={{ height: 'calc(100vh - 248px)', marginTop: '0 !important', overflowX: 'hidden' }}
                autoHide={true}
            >
                <Grid
                    container
                    spacing={2}
                    rowSpacing={2}
                >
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
                                    <IconButton
                                        sx={{ color: 'text.secondary' }}
                                        size="small"
                                        onClick={() => setIsCoreFieldsExpanded(!isCoreFieldsExpanded)}
                                    >
                                        <SvgIcon sx={{ fontSize: '16px' }}>
                                            <FontAwesomeIcon icon={isCoreFieldsExpanded ? faChevronUp : faChevronDown} />
                                        </SvgIcon>
                                    </IconButton>
                                }
                                title="System Fields"
                                subheader="Predefined fields that capture essential location details, with options to enable or customize additional fields as needed"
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
                                    <Grid
                                        container
                                        spacing={0}
                                    >
                                        <Grid
                                            xs={12}
                                            md={5.7}
                                        >
                                            <Stack>
                                                <Stack
                                                    direction="row"
                                                    alignItems="center"
                                                    justifyContent="space-between"
                                                >
                                                    <Typography
                                                        variant="h6"
                                                        sx={{
                                                            color: 'text.primary',
                                                            fontWeight: '600',
                                                            fontSize: '1.25rem',
                                                        }}
                                                    >
                                                        Core Fields
                                                    </Typography>

                                                    <SeverityPill
                                                        color={'primary'}
                                                        sx={{ ml: 1 }}
                                                    >
                                                        {coreFields.length} Fields
                                                    </SeverityPill>
                                                </Stack>

                                                <Typography
                                                    variant="h6"
                                                    sx={{ color: 'text.secondary', mt: 0.5 }}
                                                >
                                                    Mandatory system fields that cannot be removed or modified
                                                </Typography>
                                                <Grid
                                                    container
                                                    spacing={2}
                                                    mt={2}
                                                >
                                                    <Grid
                                                        xs={12}
                                                        display="grid"
                                                        gridTemplateColumns="repeat(1, 1fr)"
                                                        gap={2}
                                                    >
                                                        {coreFields
                                                            .filter((field) =>
                                                                field.label.toLowerCase().includes(searchValue.toLowerCase())
                                                            )
                                                            .map((field) => (
                                                                <Card
                                                                    sx={{
                                                                        display: 'flex',
                                                                        flexDirection: 'column',
                                                                        minHeight: '74px',
                                                                    }}
                                                                    key={field.id}
                                                                >
                                                                    <Box
                                                                        p={2}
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
                                                                                <Checkbox
                                                                                    checked={true}
                                                                                    disabled={true}
                                                                                />
                                                                                <Stack
                                                                                    direction="row"
                                                                                    alignItems="center"
                                                                                    gap={1}
                                                                                >
                                                                                    <Typography
                                                                                        variant="h6"
                                                                                        sx={{ lineHeight: 1 }}
                                                                                    >
                                                                                        {field.label}
                                                                                    </Typography>
                                                                                    {/* <SeverityPill color={'primary'}>{field.type}</SeverityPill> */}
                                                                                    <Chip
                                                                                        label={field.type}
                                                                                        size="small"
                                                                                        color="primary"
                                                                                        variant="outlined"
                                                                                    />
                                                                                </Stack>
                                                                            </Stack>
                                                                            <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                gap={1}
                                                                            >
                                                                                {/* <SeverityPill color={'primary'}>
                                        {field.required ? 'Required' : 'Optional'}
                                      </SeverityPill> */}

                                                                                <Chip
                                                                                    label={field.required ? 'Required' : 'Optional'}
                                                                                    size="small"
                                                                                    color="error"
                                                                                    variant="outlined"
                                                                                />
                                                                                <Stack>
                                                                                    <SvgIcon
                                                                                        sx={{
                                                                                            fontSize: 16,
                                                                                            marginTop: '1px',
                                                                                            color: (theme) =>
                                                                                                theme.palette.mode === 'dark'
                                                                                                    ? 'primary.white'
                                                                                                    : 'text.secondary',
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
                                        <Grid
                                            xs={12}
                                            md={0.6}
                                        >
                                            <Stack
                                                sx={{
                                                    display: 'flex',
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                    height: '100%',
                                                }}
                                            >
                                                <Divider orientation="vertical" />
                                            </Stack>
                                        </Grid>

                                        <Grid
                                            xs={12}
                                            md={5.7}
                                        >
                                            <Stack>
                                                <Stack
                                                    direction="row"
                                                    alignItems="center"
                                                    justifyContent="space-between"
                                                >
                                                    <Typography
                                                        variant="h6"
                                                        sx={{
                                                            color: 'text.primary',
                                                            fontWeight: '600',
                                                            fontSize: '1.25rem',
                                                        }}
                                                    >
                                                        Optional Fields
                                                    </Typography>

                                                    <SeverityPill
                                                        color={'primary'}
                                                        sx={{ ml: 1 }}
                                                    >
                                                        {fields.filter((field) => field.showInForm).length}/{fields.length}{' '}
                                                        Selected
                                                    </SeverityPill>
                                                </Stack>
                                                <Typography
                                                    variant="h6"
                                                    sx={{ color: 'text.secondary', mt: 0.5 }}
                                                >
                                                    Additional system-provided fields that can be toggled on or off based on
                                                    your needs
                                                </Typography>
                                                <Grid
                                                    container
                                                    spacing={2}
                                                    flex={1}
                                                    mt={2}
                                                >
                                                    <Grid
                                                        xs={12}
                                                        display="grid"
                                                        gridTemplateColumns="repeat(1, 1fr)"
                                                        gap={2}
                                                    >
                                                        {fields
                                                            .filter((field) =>
                                                                field.label.toLowerCase().includes(searchValue.toLowerCase())
                                                            )
                                                            .map((field) => (
                                                                <Card
                                                                    onDragOver={
                                                                        fields.length > 1
                                                                            ? (e) => handleFieldDragOver(e, field.id)
                                                                            : undefined
                                                                    }
                                                                    onDragLeave={fields.length > 1 ? handleFieldDragLeave : undefined}
                                                                    onDrop={
                                                                        fields.length > 1
                                                                            ? (e) => handleFieldDrop(e, field.id)
                                                                            : undefined
                                                                    }
                                                                    sx={{
                                                                        display: 'flex',
                                                                        flexDirection: 'column',
                                                                        opacity:
                                                                            fields.length > 1 && draggedFieldId === field.id ? 0.5 : 1,
                                                                        transform:
                                                                            fields.length > 1 && dragOverFieldId === field.id
                                                                                ? 'scale(1.02)'
                                                                                : 'scale(1)',
                                                                        transition: fields.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                                                                        '&:hover': {
                                                                            '.hover-button': {
                                                                                opacity: 1,
                                                                            },
                                                                        },
                                                                    }}
                                                                    key={field.id}
                                                                >
                                                                    <Box
                                                                        p={2}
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
                                                                        >
                                                                            <Stack
                                                                                gap={1}
                                                                                direction="row"
                                                                                alignItems="center"
                                                                            >
                                                                                <Stack
                                                                                    direction="row"
                                                                                    alignItems="center"
                                                                                    gap={0}
                                                                                    minHeight={'32px'}
                                                                                >
                                                                                    {fields.length > 1 && (
                                                                                        <IconButton
                                                                                            className="hover-button"
                                                                                            size="small"
                                                                                            draggable
                                                                                            onDragStart={(e) => handleFieldDragStart(e, field.id)}
                                                                                            sx={{
                                                                                                color: 'text.secondary',
                                                                                                cursor: 'grab',
                                                                                                opacity: 0,
                                                                                                transition: 'opacity 0.2s ease-in-out',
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
                                                                                    <Stack>
                                                                                        <Checkbox
                                                                                            checked={field.showInForm}
                                                                                            onChange={() => handleShowInFormToggle(field.id)}
                                                                                        />
                                                                                    </Stack>
                                                                                    <Typography
                                                                                        variant="h6"
                                                                                        sx={{ lineHeight: 1 }}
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

                                                                                <Stack
                                                                                    direction="row"
                                                                                    alignItems="center"
                                                                                    gap={1}
                                                                                >
                                                                                    {/* <SeverityPill color={'primary'}>{field.type}</SeverityPill> */}
                                                                                    <Chip
                                                                                        label={field.type}
                                                                                        size="small"
                                                                                        color="primary"
                                                                                        variant="outlined"
                                                                                    />
                                                                                </Stack>
                                                                            </Stack>
                                                                            <Stack
                                                                                direction="row"
                                                                                gap={1}
                                                                                alignItems="center"
                                                                            >
                                                                                <FormControlLabel
                                                                                    sx={{ margin: 0 }}
                                                                                    control={
                                                                                        <Switch
                                                                                            disabled={!field.showInForm}
                                                                                            checked={field.mandatory}
                                                                                            onChange={() => handleMandatoryToggle(field.id)}
                                                                                        />
                                                                                    }
                                                                                    label="Required"
                                                                                />
                                                                                <IconButton
                                                                                    size="small"
                                                                                    onClick={(e) => handleFieldMenuOpen(e, field)}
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
                                                            ))}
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
                                    <IconButton
                                        sx={{ color: 'text.secondary' }}
                                        size="small"
                                        onClick={() => setIsCustomFieldsExpanded(!isCustomFieldsExpanded)}
                                    >
                                        <SvgIcon sx={{ fontSize: '16px' }}>
                                            <FontAwesomeIcon
                                                icon={isCustomFieldsExpanded ? faChevronUp : faChevronDown}
                                            />
                                        </SvgIcon>
                                    </IconButton>
                                }
                                title="Custom Sections & Fields"
                                subheader="Create custom sections and fields to organize your data effectively"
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
                                    <EntityCustomFields />
                                </CardContent>
                            )}
                        </Card>
                    </Grid>
                </Grid>
            </Scrollbar>
            <Grid
                container
                spacing={0}
                mt={'16px !important'}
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
                            onClick={() => {
                                router.push(paths.dashboard.templates.location.index);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={() => {
                                showSnackbar('success', 'Configuration saved successfully.');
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
                    <FontAwesomeIcon
                        icon={faEdit}
                        style={{ marginRight: '8px' }}
                    />
                    Rename
                </MenuItem>
                {chipViews.length > 1 && (
                    <MenuItem
                        onClick={handleDeleteChip}
                        sx={{ color: 'error.main' }}
                    >
                        <FontAwesomeIcon
                            icon={faTrash}
                            style={{ marginRight: '8px' }}
                        />
                        Delete
                    </MenuItem>
                )}
            </Menu>

            <CustomDrawer
                isOpen={openEditField}
                onClose={() => setOpenEditField(false)}
                title={editCustomField.label || 'Field Label'}
                subTitle="Edit Field"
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
                                height: 'calc(100vh - 206px)',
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
                                        placeholder="Enter alias"
                                        label="Alias"
                                        fullWidth
                                        value={editCustomField.alias}
                                        onChange={(e) =>
                                            setEditCustomField({ ...editCustomField, alias: e.target.value })
                                        }
                                        inputProps={{ maxLength: 40 }}
                                    />
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ mt: 0.5, display: 'block' }}
                                    >
                                        {editCustomField.alias.length}/40 characters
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
                                onClick={() => setOpenEditField(false)}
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
                                        editCustomField.dropdownOptions.length === 0)
                                }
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
            </Menu>
        </>
    );
};