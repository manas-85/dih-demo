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
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {paths} from 'src/paths';
import {useRouter} from 'next/navigation';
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
    Table,
    TableBody,
    TableRow,
    TableCell,
} from '@mui/material';
import {SeverityPill} from 'src/components/severity-pill';
import {useCallback, useState, useEffect, useRef, useMemo} from 'react';
import {
    faArrowRight,
    faEdit,
    faCheck,
    faTimes,
    faLock,
    faChevronDown,
    faChevronUp,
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
} from '@fortawesome/pro-light-svg-icons';

import {faMagnifyingGlass} from '@fortawesome/pro-regular-svg-icons';
import {
    faGripDotsVertical,
    faEllipsisVertical,
    faClone,
    faTrash,
    faSquareList,
} from '@fortawesome/pro-regular-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {Scrollbar} from 'src/components/scrollbar';
import {EntityCustomFields} from './customFields';
import {useUI} from 'src/lib/hooks/use-ui';
import {HomeOutlined} from '@mui/icons-material';
import {CustomToolbar} from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
    CustomNoResultOverlay,
    CustomNoRowsOverlay,
    StyledDataGrid,
    convertHexToRGBA,
} from 'src/custom-components/reusable-functions/functions';
import {GridDensity} from '@mui/x-data-grid-premium';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';
import {GridColDef, GridRowSelectionModel} from '@mui/x-data-grid-pro';
import {dataGridStylesDrawerListView} from 'src/custom-components/custom-datagridpro/dataGridStyles';

interface Section {
    id: number;
    name: string;
    fields: any[];
    isSelected: boolean;
    isRepeatable: boolean;
    showInSummary: boolean;
}

interface Field {
    id: number;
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
    dropdownOptions?: string[];
}

const initialCoreFields = [
    {id: 0, label: 'ID', type: 'Text', required: true},
    {id: 1, label: 'Address', type: 'Text', required: false},
];

const initialFields = [
    {
        id: 0,
        label: 'Region',
        alias: 'Alias',
        mandatory: true,
        enabled: true,
        showInForm: false,
        showInSummary: false,
        type: 'Dropdown',
        isSystemField: true,
        sectionId: null as any,
    },
    {
        id: 1,
        label: 'City',
        alias: 'Alias',
        mandatory: false,
        enabled: false,
        showInForm: false,
        showInSummary: false,
        type: 'Dropdown',
        isSystemField: true,
        sectionId: null,
    },
    {
        id: 2,
        label: 'State',
        alias: 'Province',
        mandatory: false,
        enabled: false,
        showInForm: false,
        showInSummary: false,
        type: 'Dropdown',
        isSystemField: true,
        sectionId: null,
    },
    {
        id: 3,
        label: 'Manager',
        alias: 'Owner',
        mandatory: false,
        enabled: true,
        showInForm: false,
        showInSummary: false,
        type: 'Dropdown',
        isSystemField: true,
        sectionId: null,
    },
    {
        id: 4,
        label: 'Status',
        alias: 'Alias',
        mandatory: true,
        enabled: true,
        showInForm: false,
        showInSummary: false,
        type: 'Dropdown',
        isSystemField: true,
        sectionId: null,
    },
    {
        id: 5,
        label: 'Location Picture',
        alias: 'Alias',
        mandatory: true,
        enabled: true,
        showInForm: false,
        showInSummary: false,
        type: 'Image',
        isSystemField: true,
        sectionId: null,
    },
    {
        id: 6,
        label: 'Field 1',
        alias: 'Field 1',
        mandatory: true,
        enabled: true,
        showInForm: true,
        showInSummary: true,
        type: 'Text',
        isPreviewField: true,
        isSystemField: false,
        sectionId: 2,
    },
    {
        id: 7,
        label: 'Field 2',
        alias: 'Field 2',
        mandatory: false,
        enabled: true,
        showInForm: true,
        showInSummary: true,
        type: 'Date',
        isPreviewField: true,
        isSystemField: false,
        sectionId: 2,
    },
];

const initialChipViews = [
    {id: 1, label: 'Default', value: 'default', isNotSaved: true, isDefault: true},
    {id: 2, label: 'MONOPOLE', value: 'monopole', isNotSaved: true, isDefault: false},
    {id: 3, label: 'ROOFTOP', value: 'rooftop', isNotSaved: false, isDefault: false},
    /* { id: 4, label: 'From 1', value: 'f1', isNotSaved: false, isDefault: false },
  { id: 5, label: 'From 2', value: 'f2', isNotSaved: false, isDefault: false },
  { id: 6, label: 'From 3', value: 'f3', isNotSaved: false, isDefault: false },
  { id: 7, label: 'From 4', value: 'f4', isNotSaved: false, isDefault: false },
  { id: 8, label: 'From 5', value: 'f5', isNotSaved: false, isDefault: false },
  { id: 9, label: 'From 6', value: 'f6', isNotSaved: false, isDefault: false },
  { id: 10, label: 'From 7', value: 'f7', isNotSaved: false, isDefault: false },
  { id: 11, label: 'From 8', value: 'f8', isNotSaved: false, isDefault: false },
  { id: 12, label: 'From 9', value: 'f9', isNotSaved: false, isDefault: false }, */
];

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
                label: 'ID',
                type: 'Text',
                required: true,
                showInSummary: false,
            },
            {
                id: 2,
                label: 'Address',
                type: 'Text',
                required: true,
                showInSummary: false,
            },
        ],
    },
    {
        id: 2,
        name: 'Section 1',
        isSelected: false,
        isRepeatable: true,
        showInSummary: true,
        fields: [
            {
                id: 1,
                label: 'Field 1',
                type: 'date',
                required: true,
                showInSummary: false,
            },
        ],
    },
];

const ticketTypeRows: any[] = [
    {id: 0, name: 'Field Testing', type: 'Maintenance', status: 'Active'},
    {id: 1, name: 'Equipment Details', type: 'Assets', status: 'Active'},
    {id: 3, name: 'Field Testing 1', type: 'Assets', status: 'Active'},
    {id: 4, name: 'Section 2', type: 'Travel Expense', status: 'Active'},
];

const createFromOptions = [
    {value: 'createnew', label: 'Create New Form'},
    {value: 'basebandunit', label: 'RAN'},
    {value: 'rectifier', label: 'DAS'},
    {value: 'microwave', label: 'Macro'},
];

const cloneTicketTypeColumns: GridColDef[] = [
    {
        field: 'name',
        headerName: 'Form Name',
        minWidth: 150,
        flex: 0.3,
        display: 'flex',
    },
    {
        field: 'type',
        headerName: 'Ticket Type',
        minWidth: 150,
        flex: 0.3,
        display: 'flex',
    },
    {
        field: 'status',
        headerName: 'Status',
        minWidth: 120,
        flex: 0.2,
        display: 'flex',
        renderCell: (params: any) => (
            <>
                <SeverityPill
                    sx={(theme) => ({
                        color: theme.palette.success.main,
                        backgroundColor:
                            theme.palette.mode === 'dark'
                                ? 'transparent'
                                : convertHexToRGBA(theme.palette.success.main, 0.1),
                        borderColor: theme.palette.success.main,
                        borderStyle: 'solid',
                        borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                    })}
                >
                    {params.value}
                </SeverityPill>
            </>
        ),
    },
];

export const FormJiraStyle = () => {
    const [fields, setFields] = useState<any[]>(initialFields);
    const [coreFields, setCoreFields] = useState(initialCoreFields);
    const [sections, setSections] = useState<Section[]>(initialSections);
    const [selectedSection, setSelectedSection] = useState<number>(1);
    const [showAddSectionForm, setShowAddSectionForm] = useState(false);
    const [newSectionName, setNewSectionName] = useState('');
    const [newSectionRepeatable, setNewSectionRepeatable] = useState(false);
    const [newSectionShowInSummary, setNewSectionShowInSummary] = useState(false);
    const [editingSectionId, setEditingSectionId] = useState<number | null>(null);
    const [editSectionName, setEditSectionName] = useState('');
    const [editSectionRepeatable, setEditSectionRepeatable] = useState(false);
    const [editSectionShowInSummary, setEditSectionShowInSummary] = useState(false);
    const [sectionMenuAnchor, setSectionMenuAnchor] = useState<null | HTMLElement>(null);
    const [selectedSectionForMenu, setSelectedSectionForMenu] = useState<number | null>(null);
    const [draggedSectionId, setDraggedSectionId] = useState<number | null>(null);
    const [dragOverSectionId, setDragOverSectionId] = useState<number | null>(null);
    const [editingFieldId, setEditingFieldId] = useState<number | null>(null);
    const [tempAlias, setTempAlias] = useState<string>('');
    const [searchValue, setSearchValue] = useState<string>('');
    const [isCoreFieldsExpanded, setIsCoreFieldsExpanded] = useState(true);
    const [isAdditionalFieldsExpanded, setIsAdditionalFieldsExpanded] = useState(false);
    const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
    const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([1])); // Section 1 is expanded by default
    const {showSnackbar} = useUI();
    const router = useRouter();
    const [isSearchFromsOpen, setIsSearchFromsOpen] = useState(false);
    const isLeftPanelOpen: boolean = localStorage.getItem('openDrawer') === 'true';

    const [selectedChipView, setSelectedChipView] = useState<string>('default');
    const [chipViews, setChipViews] = useState(initialChipViews);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [editingChip, setEditingChip] = useState<any>(null);
    const [editingChipName, setEditingChipName] = useState('');
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newChipName, setNewChipName] = useState('');
    const [nextChipId, setNextChipId] = useState(4);
    const [editingChipId, setEditingChipId] = useState<number | null>(null);
    const [openCloneForm, setOpenCloneForm] = useState(false);
    const [searchValueFroms, setSearchValueFroms] = useState<string>('');
    const [typeName, setTypeName] = useState<string>('');
    const [selectedRows, setSelectedRows] = useState<GridRowSelectionModel>([]);
    const [createFromValue, setCreateFromValue] = useState<string>('emptyform');
    const [source, setSource] = useState<string>('gallery');
    const loading = useLoadingDelay(1000);
    const [density, setDensity] = useState<GridDensity>('standard');
    const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
    const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
    const [isFilterActive, setFilterActive] = useState(true);
    const showPaginationProject = ticketTypeRows.length >= 100;

    // Horizontal scroll for chip views
    const chipScrollRef = useRef<HTMLDivElement | null>(null);
    const addButtonStickyRef = useRef<HTMLDivElement | null>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const updateScrollButtons = useCallback(() => {
        const el = chipScrollRef.current;
        if (!el) return;
        const {scrollLeft, scrollWidth, clientWidth} = el;
        const stickyWidth = addButtonStickyRef.current?.offsetWidth ?? 0;
        const effectiveScrollWidth = Math.max(0, scrollWidth - stickyWidth);
        const overflowTolerancePx = 4;
        const hasOverflow = effectiveScrollWidth - clientWidth > overflowTolerancePx;
        setCanScrollLeft(hasOverflow && scrollLeft > overflowTolerancePx);
        setCanScrollRight(
            hasOverflow && scrollLeft + clientWidth < effectiveScrollWidth - overflowTolerancePx
        );
    }, []);
    const scrollChipsLeft = () => {
        if (chipScrollRef.current) {
            chipScrollRef.current.scrollBy({left: -240, behavior: 'smooth'});
        }
    };
    const scrollChipsRight = () => {
        if (chipScrollRef.current) {
            chipScrollRef.current.scrollBy({left: 240, behavior: 'smooth'});
        }
    };

    // Keep arrow button state in sync
    useEffect(() => {
        updateScrollButtons();
    }, [updateScrollButtons, isSearchFromsOpen, chipViews, selectedChipView]);
    useEffect(() => {
        const el = chipScrollRef.current;
        if (!el) return;
        const onScroll = () => updateScrollButtons();
        el.addEventListener('scroll', onScroll, {passive: true} as AddEventListenerOptions);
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
            chipViews.filter((view) =>
                !searchValueFroms
                    ? true
                    : String(view.label).toLowerCase().includes(String(searchValueFroms).toLowerCase())
            ),
        [chipViews, searchValueFroms]
    );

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
    const [draggedCoreFieldId, setDraggedCoreFieldId] = useState<number | null>(null);
    const [dragOverCoreFieldId, setDragOverCoreFieldId] = useState<number | null>(null);
    const [dragOverCoreField, setDragOverCoreField] = useState<any>(null);

    // Drag and drop state for optional fields
    const [draggedFieldId, setDraggedFieldId] = useState<number | null>(null);
    const [dragOverFieldId, setDragOverFieldId] = useState<number | null>(null);

    // Cross-type drag and drop state
    const [draggedItem, setDraggedItem] = useState<{
        type: 'section' | 'coreField' | 'field';
        id: number;
    } | null>(null);
    const [dragOverItem, setDragOverItem] = useState<{
        type: 'section' | 'coreField' | 'field';
        id: number;
    } | null>(null);

    // Create a unified order array that tracks the position of all items
    const [itemOrder, setItemOrder] = useState<Array<{ type: 'coreField' | 'section'; id: number }>>(
        () => {
            const coreFieldOrder = coreFields.map((f) => ({type: 'coreField' as const, id: f.id}));
            const sectionOrder = sections.map((s) => ({type: 'section' as const, id: s.id}));
            return [...coreFieldOrder, ...sectionOrder];
        }
    );

    // Initialize itemOrder only once
    useEffect(() => {
        const coreFieldOrder = coreFields.map((f) => ({type: 'coreField' as const, id: f.id}));
        const sectionOrder = sections.map((s) => ({type: 'section' as const, id: s.id}));
        const newOrder = [...coreFieldOrder, ...sectionOrder];
        setItemOrder(newOrder);
    }, []); // Only run once on mount

    // Initialize order property for fields
    useEffect(() => {
        setFields((prevFields) => {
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
    const [editingFieldIdForDrawer, setEditingFieldIdForDrawer] = useState<number | null>(null);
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
        {value: 'alphanumeric', label: 'Text', icon: faEdit},
        {value: 'date', label: 'Date', icon: faCalendar},
        {value: 'time', label: 'Date-Time', icon: faClock},
        {value: 'dropdown', label: 'Dropdown', icon: faList},
        {value: 'image', label: 'Image', icon: faImage},
        {value: 'user', label: 'User picker', icon: faUser},
        {value: 'location', label: 'Location', icon: faMapMarkerAlt},
        {value: 'number', label: 'Whole Number', icon: faInputNumeric},
        {value: 'email', label: 'Email', icon: faEnvelope},
        {value: 'phone', label: 'Phone Number', icon: faMobileScreen},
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
                setNewField({...newField, dropdownOptions: updatedOptions});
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
        setSelectedNewDropdownOptionForMenu({index, isEdit});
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
            setNewField({...newField, dropdownOptions: updatedOptions});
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
            const newFieldId = Math.max(...fields.map((f) => f.id), 0) + 1;
            const fieldTypeMap: { [key: string]: string } = {
                alphanumeric: 'Text',
                date: 'Date',
                time: 'Date-Time',
                dropdown: 'Dropdown',
                image: 'Image',
                user: 'User',
                location: 'Location',
                number: 'Number',
                email: 'Email',
                phone: 'Phone',
            };

            const newFieldData = {
                id: newFieldId,
                label: newField.label,
                alias: newField.label,
                mandatory: newField.required,
                enabled: false,
                showInForm: false,
                showInSummary: newField.showInSummary,
                type: fieldTypeMap[newField.type] || 'Text',
                dropdownOptions: newField.type === 'dropdown' ? newField.dropdownOptions : [],
                isSystemField: false,
                isPreviewField: false,
                sectionId: newField.showInSummary ? selectedSection : null,
                order: fields.length, // Set order to the current length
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
            setOpenAddField(false);
            showSnackbar('success', 'Field added successfully');
        }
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
        setSelectedDropdownOptionForMenu({index, isEdit});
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
            setEditCustomField({...editCustomField, dropdownOptions: updatedOptions});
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
                setEditCustomField({...editCustomField, dropdownOptions: updatedOptions});
            }
        }
        setDraggedDropdownOptionIndex(null);
        setDragOverDropdownOptionIndex(null);
    };

    // Drag and drop handlers for core fields
    const handleCoreFieldDragStart = (e: React.DragEvent, fieldId: number) => {
        setDraggedCoreFieldId(fieldId);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', `core-field-${fieldId}`);
    };

    const handleCoreFieldDragOver = (e: React.DragEvent, fieldId: number) => {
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

    const handleCoreFieldDrop = (e: React.DragEvent, targetFieldId: number) => {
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

                // Check if trying to move ID or Address fields
                if (draggedField.label === 'ID' || draggedField.label === 'Address') {
                    showSnackbar('error', 'ID and Address fields cannot be moved');
                    setDragOverCoreFieldId(null);
                    setDragOverCoreField(null);
                    return;
                }

                // Get the target field to determine insertion position
                const targetField = fields.find((f) => f.id === targetFieldId);
                if (!targetField) return;

                const generalSection = sections.find((s) => s.id === 1);
                if (generalSection) {
                    // Calculate order after the target field
                    const targetOrder = targetField.order || 0;
                    const newOrder = targetOrder + 0.5;

                    const updatedFields = fields.map((field) => {
                        if (field.id === draggedFieldData.id) {
                            return {
                                ...field,
                                showInForm: true,
                                sectionId: generalSection.id,
                                order: newOrder,
                            };
                        }
                        // Shift fields that come after the insertion point
                        if (
                            field.sectionId === generalSection.id &&
                            field.showInForm &&
                            field.id !== draggedFieldData.id
                        ) {
                            if ((field.order || 0) > targetOrder) {
                                return {...field, order: (field.order || 0) + 1};
                            }
                        }
                        return field;
                    });

                    setFields(updatedFields);
                    showSnackbar('success', `Field added to General section`);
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
                const newCoreFields = [...coreFields];
                const [draggedItem] = newCoreFields.splice(draggedIndex, 1);
                newCoreFields.splice(targetIndex, 0, draggedItem);
                setCoreFields(newCoreFields);
            }
        }
        setDraggedCoreFieldId(null);
        setDragOverCoreFieldId(null);
        setDragOverCoreField(null);
    };

    // Drag and drop handlers for optional fields
    const handleFieldDragStart = (e: React.DragEvent, fieldId: number) => {
        setDraggedFieldId(fieldId);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', `field-${fieldId}`);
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

    // Cross-type drag and drop handlers
    const handleCrossDragStart = (
        e: React.DragEvent,
        type: 'section' | 'coreField' | 'field',
        id: number
    ) => {
        console.log('Drag start:', {type, id});
        setDraggedItem({type, id});
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', `${type}-${id}`);
    };

    const handleCrossDragOver = (
        e: React.DragEvent,
        type: 'section' | 'coreField' | 'field',
        id: number
    ) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        console.log('Drag over:', {type, id, draggedItem});
        setDragOverItem({type, id});
    };

    const handleCrossDragLeave = () => {
        setDragOverItem(null);
    };

    const handleCrossDrop = (
        e: React.DragEvent,
        targetType: 'section' | 'coreField' | 'field',
        targetId: number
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

        console.log('Positions:', {draggedIndex, targetIndex, itemOrder});

        if (draggedIndex !== -1 && targetIndex !== -1) {
            // Create new order by moving the dragged item to the target position
            const newOrder = [...itemOrder];
            const [movedItem] = newOrder.splice(draggedIndex, 1);
            newOrder.splice(targetIndex, 0, movedItem);

            console.log('New order:', newOrder);

            // Update the actual arrays based on the new order
            const newCoreFields = newOrder
                .filter((item) => item.type === 'coreField')
                .map((item) => coreFields.find((f) => f.id === item.id))
                .filter((item): item is NonNullable<typeof item> => item !== undefined);

            const newSections = newOrder
                .filter((item) => item.type === 'section')
                .map((item) => sections.find((s) => s.id === item.id))
                .filter((item): item is NonNullable<typeof item> => item !== undefined);

            // Prevent duplicates by checking if the arrays are actually different
            const coreFieldsChanged = JSON.stringify(newCoreFields) !== JSON.stringify(coreFields);
            const sectionsChanged = JSON.stringify(newSections) !== JSON.stringify(sections);

            console.log('Updated arrays:', {newCoreFields, newSections});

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
            const newSectionId = Math.max(...sections.map((s) => s.id)) + 1;
            const newSection: Section = {
                id: newSectionId,
                name: newSectionName,
                isSelected: true,
                isRepeatable: newSectionRepeatable,
                showInSummary: newSectionShowInSummary,
                fields: [],
            };

            // Update all existing sections to be unselected and add the new section
            const updatedSections = sections.map((section) => ({...section, isSelected: false}));
            setSections([...updatedSections, newSection]);
            setSelectedSection(newSectionId);

            // Add new section to expanded sections
            setExpandedSections((prev) => new Set([...prev, newSectionId]));

            // Update itemOrder to include the new section
            setItemOrder((prevOrder) => [...prevOrder, {type: 'section' as const, id: newSectionId}]);

            setNewSectionName('');
            setNewSectionRepeatable(false);
            setNewSectionShowInSummary(false);
            setShowAddSectionForm(false);
        }
    };

    const handleSelectSection = (sectionId: number) => {
        setSections(sections.map((s) => ({...s, isSelected: s.id === sectionId})));
        setSelectedSection(sectionId);
    };

    const handleEditSection = (sectionId: number) => {
        const section = sections.find((s) => s.id === sectionId);
        if (section) {
            setEditSectionName(section.name);
            setEditSectionRepeatable(section.isRepeatable);
            setEditSectionShowInSummary(section.showInSummary);
            setEditingSectionId(sectionId);
        }
    };

    const handleUpdateSection = () => {
        if (editSectionName.trim() && editingSectionId) {
            const updatedSections = sections.map((section) =>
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
        setFields((prevFields) =>
            prevFields.map((field) => {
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
        setSections(sections.filter((s) => s.id !== sectionId));

        // Update itemOrder to remove the deleted section
        setItemOrder((prevOrder) =>
            prevOrder.filter((item) => !(item.type === 'section' && item.id === sectionId))
        );

        if (selectedSection === sectionId) {
            setSelectedSection(sections.length > 1 ? sections[0].id : 0);
        }

        // Show success message
        showSnackbar('success', 'Section deleted and fields moved back to available fields');
    };

    const handleCloneSection = (sectionId: number) => {
        const sectionToClone = sections.find((s) => s.id === sectionId);
        if (sectionToClone) {
            const newSectionId = Math.max(...sections.map((s) => s.id)) + 1;
            const clonedSection: Section = {
                ...sectionToClone,
                id: newSectionId,
                name: `${sectionToClone.name} (Copy)`,
                isSelected: true,
                fields: sectionToClone.fields.map((field) => ({
                    ...field,
                    id: Math.max(...sectionToClone.fields.map((f) => f.id), 0) + field.id,
                })),
            };

            // Update all existing sections to be unselected and add the cloned section
            const updatedSections = sections.map((section) => ({...section, isSelected: false}));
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
        const section = sections.find((s) => s.id === sectionId);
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
                const draggedField = fields.find((f) => f.id === draggedFieldData.id);
                if (draggedField) {
                    // Check if trying to move ID or Address fields to a different section
                    if (draggedField.label === 'ID' || draggedField.label === 'Address') {
                        showSnackbar('error', 'ID and Address fields cannot be moved to other sections');
                        setDragOverSection(null);
                        return;
                    }

                    // Check if field is already in preview and just moving sections
                    if (draggedField.showInForm && draggedField.sectionId !== targetSectionId) {
                        // Move field to different section
                        const targetSectionFields = fields.filter(
                            (f) => f.showInForm && f.sectionId === targetSectionId
                        );
                        const maxOrder = Math.max(...targetSectionFields.map((f) => f.order || 0), -1);

                        const updatedFields = fields.map((field) => {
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
                        const targetSection = sections.find((s) => s.id === targetSectionId);
                        showSnackbar('success', `Field moved to ${targetSection?.name || 'section'}`);
                        setDragOverSection(null);
                        return;
                    } else if (!draggedField.showInForm) {
                        // Field is from right side, add it to preview in the target section
                        const targetSectionFields = fields.filter(
                            (f) => f.showInForm && f.sectionId === targetSectionId
                        );
                        const maxOrder = Math.max(...targetSectionFields.map((f) => f.order || 0), -1);

                        const updatedFields = fields.map((field) => {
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
                        const targetSection = sections.find((s) => s.id === targetSectionId);
                        showSnackbar('success', `Field added to ${targetSection?.name || 'section'}`);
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
        if (editingFieldIdForDrawer !== null) {
            setFields((prevFields) =>
                prevFields.map((f) =>
                    f.id === editingFieldIdForDrawer
                        ? {
                            ...f,
                            label: editCustomField.label,
                            alias: editCustomField.label,
                            showInForm: f.showInForm,
                            showInSummary: !!editCustomField.showInSummary,
                            mandatory: !!editCustomField.required,
                            dropdownOptions:
                                editCustomField.type === 'dropdown' ? editCustomField.dropdownOptions : [],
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
            setIsEditFromPreviewFields(false); // Set flag for fields panel (left panel)
            handleDDOptionsOpen(selectedField);
        }
        handleFieldMenuClose();
    };

    const handleCloneFieldFromMenu = () => {
        if (selectedField) {
            const newFieldId = Math.max(...fields.map((f) => f.id), 0) + 1;
            const clonedField = {
                ...selectedField,
                id: newFieldId,
                label: `${selectedField.label} (Copy)`,
                alias: `${selectedField.alias} (Copy)`,
                order: fields.length, // Set order to the current length
            };
            setFields([...fields, clonedField]);
            showSnackbar('success', 'Field cloned successfully');
        }
        handleFieldMenuClose();
    };

    const handleDeleteFieldFromMenu = () => {
        if (selectedField) {
            setFields(fields.filter((f) => f.id !== selectedField.id));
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
            const field = fields.find((f) => f.label === selectedPreviewField);
            if (field) {
                setFields(
                    fields.map((f) => (f.id === field.id ? {...f, showInSummary: !f.showInSummary} : f))
                );
                showSnackbar(
                    'success',
                    `Field ${field.showInSummary ? 'hidden from' : 'shown in'} summary`
                );
            }
        }
        handlePreviewFieldMenuClose();
    };

    const handleEditPreviewField = () => {
        if (selectedPreviewField) {
            const field = fields.find((f) => f.label === selectedPreviewField);
            if (field) {
                setIsEditFromPreviewFields(true); // Set flag for preview fields (right panel)
                handleDDOptionsOpen(field);
            }
        }
        handlePreviewFieldMenuClose();
    };

    const handleClonePreviewField = () => {
        if (selectedPreviewField) {
            const field = fields.find((f) => f.label === selectedPreviewField);
            if (field) {
                const newFieldId = Math.max(...fields.map((f) => f.id), 0) + 1;
                const clonedField = {
                    ...field,
                    id: newFieldId,
                    label: `${field.label} (Copy)`,
                    alias: `${field.alias} (Copy)`,
                    order: fields.length, // Set order to the current length
                };
                setFields([...fields, clonedField]);
                showSnackbar('success', 'Field cloned successfully');
            }
        }
        handlePreviewFieldMenuClose();
    };

    const handleDeletePreviewField = () => {
        if (selectedPreviewField) {
            const field = fields.find((f) => f.label === selectedPreviewField);
            if (field) {
                // Instead of removing the field completely, just set showInForm to false
                // This will remove it from preview panel but keep it in right panel (unchecked)
                setFields(fields.map((f) => (f.id === field.id ? {...f, showInForm: false} : f)));
                showSnackbar('success', 'Field removed from preview panel');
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
            showInSummary: !!field?.showInSummary,
            dropdownOptions:
                field?.type === 'Dropdown'
                    ? field?.dropdownOptions || ['Option 1', 'Option 2', 'Option 3']
                    : [],
        });
        setEditingFieldIdForDrawer(field?.id ?? null);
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
            const updatedFields = fields.map((f) => {
                if (f.sectionId === targetField.sectionId && f.showInForm) {
                    // Shift fields that come after the insertion point
                    if ((f.order || 0) > targetOrder) {
                        return {...f, order: (f.order || 0) + 1};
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
            const targetSection = sections.find((s) => s.id === targetField.sectionId);
            showSnackbar('success', `Field added to ${targetSection?.name || 'section'}`);
            setDragOverField(null);
            return;
        }

        // Same-section reorder: move dragged item to just after targetField
        // Get all fields in the section, sorted by order
        const sectionFields = fields
            .filter((f) => f.showInForm && f.sectionId === targetField.sectionId)
            .sort((a, b) => (a.order || 0) - (b.order || 0));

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
            if (field.sectionId === targetField.sectionId && field.showInForm) {
                const newIndex = reorderedFields.findIndex((f: any) => f.id === field.id);
                return {...field, order: newIndex};
            }
            return field;
        });

        setFields(updated);
        showSnackbar('success', 'Field order updated');
        setDragOverField(null);
    };

    const handleFieldToggle = (fieldId: number) => {
        setFields((prevFields) =>
            prevFields.map((field) =>
                field.id === fieldId ? {...field, enabled: !field.enabled} : field
            )
        );
        handleCancelEdit();
    };

    const handleShowInFormToggle = (fieldId: number) => {
        setFields((prevFields: any[]) =>
            prevFields.map((field: any) => {
                if (field.id === fieldId) {
                    // Only add to preview if not already there
                    if (!field.showInForm) {
                        // Always add to the last (newest) non-General section
                        let targetSectionId = field.sectionId;

                        // Find the last non-General section (newest section)
                        const nonGeneralSections = sections.filter((s) => s.name !== 'General');
                        if (nonGeneralSections.length > 0) {
                            // Get the section with the highest ID (newest)
                            const lastSection = nonGeneralSections.reduce((latest, current) =>
                                current.id > latest.id ? current : latest
                            );
                            targetSectionId = lastSection.id;
                        } else {
                            // If no non-General section exists, create a default one
                            const newSectionId = Math.max(...sections.map((s) => s.id), 0) + 1;
                            const defaultSection = {
                                id: newSectionId,
                                name: 'Default Section',
                                isSelected: false,
                                isRepeatable: false,
                                showInSummary: false,
                                fields: [] as any[],
                            };
                            setSections((prev) => [...prev, defaultSection]);
                            targetSectionId = newSectionId;
                        }

                        return {
                            ...field,
                            showInForm: true,
                            sectionId: targetSectionId,
                            // Set order for the field in the target section
                            order:
                                Math.max(
                                    ...prevFields
                                        .filter((f) => f.sectionId === targetSectionId && f.showInForm)
                                        .map((f) => f.order || 0),
                                    -1
                                ) + 1,
                        };
                    }
                }
                return field;
            })
        );
        handleCancelEdit();
    };

    const handleMandatoryToggle = (fieldId: number) => {
        setFields((prevFields) =>
            prevFields.map((field) =>
                field.id === fieldId ? {...field, mandatory: !field.mandatory} : field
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
            prevFields.map((field) => (field.id === fieldId ? {...field, alias: tempAlias} : field))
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

    // Menu state for add new chip options
    const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
    const isMenuOpen = Boolean(menuAnchorEl);

    const handleAddNewChip = useCallback((event: React.MouseEvent<HTMLElement>): void => {
        setMenuAnchorEl(event.currentTarget);
    }, []);

    const handleAddNewMenuClose = useCallback((): void => {
        setMenuAnchorEl(null);
    }, []);

    const handleCreateNew = useCallback((): void => {
        setNewChipName('');
        setIsAddingNew(true);
        handleAddNewMenuClose();
    }, [handleAddNewMenuClose]);

    const handleCloneFromOther = useCallback((): void => {
        console.log('Clone from Other clicked');
        setOpenCloneForm(true);
        handleAddNewMenuClose();
    }, [handleAddNewMenuClose]);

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
                        <Box
                            sx={{
                                mt: '0 !important',
                                py: 2,
                                '&:hover': {'.menu-button': {opacity: 1}},
                            }}
                        >
                            <Stack
                                direction="row"
                                spacing={0}
                                alignItems="center"
                            >
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                    mr={1}
                                >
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
                                            <SvgIcon sx={{fontSize: '16px'}}>
                                                <FontAwesomeIcon icon={faMagnifyingGlass}/>
                                            </SvgIcon>
                                        </IconButton>
                                    </Tooltip>
                                    {/* {isSearchFromsOpen && ( */}
                                    <TextField
                                        value={searchValueFroms}
                                        onChange={(e) => setSearchValueFroms(e.target.value)}
                                        placeholder="Search Forms"
                                        variant="outlined"
                                        size="small"
                                        sx={{
                                            transition: 'all 0.3s ease-in-out',
                                            borderRadius: '20px',
                                            backgroundColor: 'common.white',
                                            '& .MuiInputBase-root': {
                                                borderRadius: '20px',
                                            },
                                            '& .MuiInputBase-input': {
                                                pt: '6px',
                                                pb: '7px',
                                            },
                                            '&.MuiFormControl-root': {
                                                pb: 0,
                                                width: isSearchFromsOpen ? '220px' : '0px',
                                                opacity: isSearchFromsOpen ? 1 : 0,
                                                marginLeft: isSearchFromsOpen ? '8px' : '0px !important',
                                            },
                                        }}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <FontAwesomeIcon
                                                        color="palette.neutral[500]"
                                                        icon={faMagnifyingGlass}
                                                    />
                                                </InputAdornment>
                                            ),
                                            endAdornment: searchValueFroms ? (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setSearchValueFroms('')}
                                                        sx={{
                                                            '&:hover': {
                                                                color: 'primary.main',
                                                            },
                                                        }}
                                                    >
                                                        <SvgIcon sx={{fontSize: '16px'}}>
                                                            <FontAwesomeIcon
                                                                color="palette.neutral[500]"
                                                                size="sm"
                                                                icon={faTimes}
                                                            />
                                                        </SvgIcon>
                                                    </IconButton>
                                                </InputAdornment>
                                            ) : undefined,
                                        }}
                                    />
                                    {/* )} */}
                                </Stack>
                                <Stack
                                    direction="row"
                                    spacing={0}
                                    alignItems="center"
                                    sx={{
                                        maxWidth: isSearchFromsOpen
                                            ? isLeftPanelOpen
                                                ? 'calc(100vw - 664px)'
                                                : 'calc(100vw - 448px)'
                                            : isLeftPanelOpen
                                                ? 'calc(100vw - 436px)'
                                                : 'calc(100vw - 220px)',
                                        transition: 'all 0.3s ease-in-out',
                                        overflowX: 'auto',
                                        overflowY: 'hidden',
                                        height: '37px',
                                        flexWrap: 'nowrap',
                                        '&::-webkit-scrollbar': {display: 'none'},
                                        scrollbarWidth: 'none',
                                    }}
                                    ref={chipScrollRef}
                                >
                                    {filteredChipViews.map((view) => (
                                        <Box
                                            key={view.value}
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        >
                                            {editingChipId === view.id ? (
                                                // Inline editing mode
                                                <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5}}>
                                                    <TextField
                                                        value={editingChipName}
                                                        onChange={(e) => setEditingChipName(e.target.value)}
                                                        variant="outlined"
                                                        size="small"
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
                                                    <IconButton
                                                        size="small"
                                                        onClick={handleSaveEdit}
                                                        sx={{color: 'success.main'}}
                                                    >
                                                        <FontAwesomeIcon
                                                            icon={faCheck}
                                                            fontSize={16}
                                                        />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        onClick={handleCancelEdit}
                                                        sx={{color: 'error.main'}}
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
                                                                <DriveFileRenameOutlineIcon/>
                                                            </Tooltip>
                                                        }
                                                        icon={
                                                            view.isDefault ? (
                                                                <>
                                                                    <Tooltip
                                                                        placement="top-start"
                                                                        title={'Default category'}
                                                                    >
                                                                        <HomeOutlined/>
                                                                    </Tooltip>
                                                                </>
                                                            ) : undefined
                                                        }
                                                        sx={{
                                                            backgroundColor:
                                                                selectedChipView === view.value ? 'primary.main' : 'transparent',
                                                            color: selectedChipView === view.value ? 'white' : 'text.secondary',
                                                            '& .MuiSvgIcon-root': {
                                                                color:
                                                                    selectedChipView === view.value ? 'common.white' : 'grey.500',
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
                                                            },
                                                        }}
                                                    >
                                                        <MoreVertIcon fontSize="small"/>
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
                                            <Typography variant="h6">No categories found</Typography>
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
                                                        onChange={(e) => setNewChipName(e.target.value)}
                                                        variant="outlined"
                                                        size="small"
                                                        placeholder="Enter category name"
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
                                                    <IconButton
                                                        size="small"
                                                        onClick={handleSaveNew}
                                                        disabled={!newChipName.trim()}
                                                        sx={{color: 'success.main'}}
                                                    >
                                                        <FontAwesomeIcon
                                                            icon={faCheck}
                                                            fontSize={16}
                                                        />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        onClick={handleCancelNew}
                                                        sx={{color: 'error.main'}}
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
                                                        },
                                                    }}
                                                    onClick={() => setOpenCloneForm(true)}
                                                >
                                                    <AddIcon/>
                                                </IconButton>
                                            )}
                                        </Stack>
                                    )}
                                </Stack>
                                {filteredChipViews.length > 0 && (canScrollLeft || canScrollRight) && (
                                    <Stack
                                        direction="row"
                                        spacing={1}
                                        alignItems="center"
                                        ml={1}
                                    >
                                        <IconButton
                                            onClick={scrollChipsLeft}
                                            disabled={!canScrollLeft}
                                        >
                                            <SvgIcon sx={{fontSize: '16px'}}>
                                                <FontAwesomeIcon icon={faChevronLeft}/>
                                            </SvgIcon>
                                        </IconButton>
                                        <IconButton
                                            onClick={scrollChipsRight}
                                            disabled={!canScrollRight}
                                        >
                                            <SvgIcon sx={{fontSize: '16px'}}>
                                                <FontAwesomeIcon icon={faChevronRight}/>
                                            </SvgIcon>
                                        </IconButton>
                                    </Stack>
                                )}
                            </Stack>
                        </Box>
                    </Stack>
                </Grid>
            </Grid>

            <Grid
                container
                spacing={2}
            >
                <Grid
                    xs={8}
                    md={8}
                    lg={8}
                    xl={8}
                >
                    <Card>
                        <CardContent sx={{padding: '24px !important'}}>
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
                                            These fields will be filled at the time of location creation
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
                                        height: 'calc(100vh - 344px)',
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
                                            <Card sx={{p: 2, border: '1px solid', borderColor: 'divider', mt: 2}}>
                                                <Stack spacing={2}>
                                                    <TextField
                                                        placeholder="Enter section name"
                                                        label="Section Name"
                                                        required
                                                        value={newSectionName}
                                                        onChange={(e) => setNewSectionName(e.target.value)}
                                                        inputProps={{maxLength: 70}}
                                                    />
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                    >
                                                        {newSectionName.length}/70 characters
                                                    </Typography>
                                                    <FormControlLabel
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
                                                    />
                                                    <Stack
                                                        direction="row"
                                                        spacing={1}
                                                    >
                                                        <Button
                                                            variant="outlined"
                                                            onClick={() => {
                                                                setShowAddSectionForm(false);
                                                                setNewSectionName('');
                                                                setNewSectionRepeatable(false);
                                                                setNewSectionShowInSummary(false);
                                                            }}
                                                        >
                                                            Cancel
                                                        </Button>
                                                        <Button
                                                            variant="contained"
                                                            onClick={handleAddSection}
                                                            disabled={!newSectionName.trim()}
                                                        >
                                                            Add
                                                        </Button>
                                                    </Stack>
                                                </Stack>
                                            </Card>
                                        )}
                                        {sections.map((section) => (
                                            <div key={section.id}>
                                                {editingSectionId === section.id ? (
                                                    <Card sx={{p: 2, border: '1px solid', borderColor: 'divider'}}>
                                                        <Stack spacing={2}>
                                                            <TextField
                                                                placeholder="Enter section name"
                                                                label="Section Name"
                                                                required
                                                                value={editSectionName}
                                                                onChange={(e) => setEditSectionName(e.target.value)}
                                                                inputProps={{maxLength: 70}}
                                                            />
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                            >
                                                                {editSectionName.length}/70 characters
                                                            </Typography>
                                                            <FormControlLabel
                                                                control={
                                                                    <Checkbox
                                                                        disabled={section.id === 1}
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
                                                            />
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
                                                                    disabled={!editSectionName.trim()}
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
                                                            } catch (_) {
                                                            }
                                                            if (!handled) {
                                                                handleCrossDrop(e, 'section', section.id);
                                                            }
                                                        }}
                                                        {...(section.id !== 1 && {
                                                            draggable: true,
                                                            onDragStart: (e: any) => handleCrossDragStart(e, 'section', section.id),
                                                        })}
                                                        sx={{
                                                            px: 2,
                                                            py: 1.25,
                                                            opacity:
                                                                section.id !== 1 &&
                                                                draggedItem?.type === 'section' &&
                                                                draggedItem?.id === section.id
                                                                    ? 0.5
                                                                    : 1,
                                                            transform:
                                                                section.id !== 1 &&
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
                                                            cursor: section.id !== 1 ? 'grab' : draggedItem ? 'copy' : 'default',
                                                            '&:active':
                                                                section.id !== 1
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
                                                                sx={{width: '96%'}}
                                                            >
                                                                <Stack
                                                                    sx={{width: '90%'}}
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
                                                                        {section.name}
                                                                    </Typography>
                                                                    {section.isRepeatable && (
                                                                        <Chip
                                                                            label="Repeatable"
                                                                            size="small"
                                                                            color="info"
                                                                            variant="outlined"
                                                                            sx={{
                                                                                fontSize: '0.75rem',
                                                                                height: '20px',
                                                                                /* color: '#6e0028', */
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
                                                                                /* color: '#6e0028', */
                                                                            }}
                                                                        />
                                                                    )}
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
                                                                    sx={{fontSize: '0.75rem', height: '20px'}}
                                                                />
                                                                <IconButton
                                                                    size="small"
                                                                    className="actions-container"
                                                                    onClick={(e) => handleSectionMenuOpen(e, section.id)}
                                                                    sx={{color: 'text.secondary'}}
                                                                >
                                                                    <FontAwesomeIcon icon={faEllipsisVertical}/>
                                                                </IconButton>
                                                            </Stack>
                                                        </Stack>
                                                    </Card>
                                                )}

                                                {/* Show preview fields for each section */}
                                                {section.id !== 1 && expandedSections.has(section.id) && (
                                                    <Stack
                                                        spacing={1}
                                                        sx={{mt: 1, ml: 6.5}}
                                                    >
                                                        {fields
                                                            .filter(
                                                                (field: any) => field.showInForm && field.sectionId === section.id
                                                            )
                                                            .sort((a: any, b: any) => {
                                                                // Sort by order property, with fallback to id for fields without order
                                                                const orderA = a.order !== undefined ? a.order : a.id;
                                                                const orderB = b.order !== undefined ? b.order : b.id;
                                                                return orderA - orderB;
                                                            })
                                                            .map((field) => {
                                                                const getFieldIcon = (fieldType: string) => {
                                                                    switch (fieldType) {
                                                                        case 'Text':
                                                                        case 'Alphanumeric': // Backward compatibility
                                                                            return faUser;
                                                                        case 'Date':
                                                                            return faCalendar;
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
                                                                        case 'Number':
                                                                            return faInputNumeric;
                                                                        case 'Email':
                                                                            return faEnvelope;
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
                                                                                sx={{maxWidth: 'calc(100% - 146px)'}}
                                                                            >
                                                                                <Stack
                                                                                    direction="row"
                                                                                    alignItems="center"
                                                                                    gap={1}
                                                                                    sx={{width: '100%;'}}
                                                                                >
                                                                                    {/* <IconButton
                                            size="small"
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
                                          </IconButton> */}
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
                                                                                        {field.label}
                                                                                    </Typography>
                                                                                    <Chip
                                                                                        label={field.type}
                                                                                        size="small"
                                                                                        color="primary"
                                                                                        variant="outlined"
                                                                                        sx={{
                                                                                            fontSize: '0.75rem',
                                                                                            height: '20px'
                                                                                        }}
                                                                                    />
                                                                                    {field.showInSummary && (
                                                                                        <Chip
                                                                                            label="Show in Summary"
                                                                                            size="small"
                                                                                            color="info"
                                                                                            variant="outlined"
                                                                                            sx={{
                                                                                                fontSize: '0.75rem',
                                                                                                height: '20px',
                                                                                                /* color: '#6e0028', */
                                                                                            }}
                                                                                        />
                                                                                    )}
                                                                                </Stack>
                                                                            </Stack>
                                                                            <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                gap={1}
                                                                            >
                                                                                <FormControlLabel
                                                                                    control={<Checkbox/>}
                                                                                    label="Required"
                                                                                    sx={{marginRight: 0}}
                                                                                />

                                                                                {/* <FormControlLabel
                                          control={<Switch />}
                                          label="Show in Summary"
                                        /> */}
                                                                                <IconButton
                                                                                    size="small"
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        handlePreviewFieldMenuOpen(e, field.label);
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
                                                                                    <MoreVertIcon fontSize="small"/>
                                                                                </IconButton>
                                                                            </Stack>
                                                                        </Box>
                                                                    </Card>
                                                                );
                                                            })}
                                                    </Stack>
                                                )}

                                                {/* Show individual fields for Core Fields section */}
                                                {section.id === 1 && expandedSections.has(section.id) && (
                                                    <Stack
                                                        spacing={1}
                                                        sx={{mt: 1, ml: 6.5}}
                                                    >
                                                        {/* Show core fields (ID and Address) */}
                                                        {coreFields.map((field) => (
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
                                                                            {/* <IconButton
                                        className="hover-button"
                                        size="small"
                                        draggable
                                        onDragStart={(e) =>
                                          handleCrossDragStart(e, 'coreField', field.id)
                                        }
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
                                      </IconButton> */}
                                                                            <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                gap={1}
                                                                            >
                                                                                <Typography
                                                                                    variant="h6"
                                                                                    sx={{lineHeight: 1}}
                                                                                >
                                                                                    {field.label}
                                                                                </Typography>
                                                                                <Chip
                                                                                    label={field.type}
                                                                                    size="small"
                                                                                    color="primary"
                                                                                    variant="outlined"
                                                                                />
                                                                            </Stack>
                                                                        </Stack>
                                                                        {/* <Stack
                                      direction="row"
                                      alignItems="center"
                                      gap={1}
                                    >
                                      <Chip
                                        label={field.required ? 'Required' : 'Optional'}
                                        size="small"
                                        color={field.required ? 'error' : 'warning'}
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
                                    </Stack> */}

                                                                        <Stack
                                                                            direction="row"
                                                                            alignItems="center"
                                                                            gap={1}
                                                                        >
                                                                            <FormControlLabel
                                                                                disabled={true}
                                                                                control={<Checkbox checked={true}/>}
                                                                                label="Required"
                                                                                sx={{marginRight: 0}}
                                                                            />
                                                                            <IconButton
                                                                                size="small"
                                                                                disabled={true}
                                                                                onClick={(e) => handlePreviewFieldMenuOpen(e, field.label)}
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
                                                                                <MoreVertIcon fontSize="small"/>
                                                                            </IconButton>
                                                                        </Stack>
                                                                    </Stack>
                                                                </Box>
                                                            </Card>
                                                        ))}

                                                        {/* Show fields that have been moved to General section */}
                                                        {fields
                                                            .filter(
                                                                (field: any) => field.showInForm && field.sectionId === section.id
                                                            )
                                                            .sort((a: any, b: any) => {
                                                                // Sort by order property, with fallback to id for fields without order
                                                                const orderA = a.order !== undefined ? a.order : a.id;
                                                                const orderB = b.order !== undefined ? b.order : b.id;
                                                                return orderA - orderB;
                                                            })
                                                            .map((field) => {
                                                                const getFieldIcon = (fieldType: string) => {
                                                                    switch (fieldType) {
                                                                        case 'Text':
                                                                        case 'Alphanumeric': // Backward compatibility
                                                                            return faUser;
                                                                        case 'Date':
                                                                            return faCalendar;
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
                                                                        default:
                                                                            return faUser;
                                                                    }
                                                                };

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
                                                                                sx={{maxWidth: 'calc(100% - 146px)'}}
                                                                            >
                                                                                <Stack
                                                                                    direction="row"
                                                                                    alignItems="center"
                                                                                    gap={1}
                                                                                    sx={{width: '100%;'}}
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
                                                                                        {field.label}
                                                                                    </Typography>
                                                                                    <Chip
                                                                                        label={field.type}
                                                                                        size="small"
                                                                                        color="primary"
                                                                                        variant="outlined"
                                                                                        sx={{
                                                                                            fontSize: '0.75rem',
                                                                                            height: '20px'
                                                                                        }}
                                                                                    />
                                                                                    {field.showInSummary && (
                                                                                        <Chip
                                                                                            label="Show in Summary"
                                                                                            size="small"
                                                                                            color="info"
                                                                                            variant="outlined"
                                                                                            sx={{
                                                                                                fontSize: '0.75rem',
                                                                                                height: '20px'
                                                                                            }}
                                                                                        />
                                                                                    )}
                                                                                </Stack>
                                                                            </Stack>
                                                                            <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                gap={1}
                                                                            >
                                                                                <FormControlLabel
                                                                                    control={<Checkbox/>}
                                                                                    label="Required"
                                                                                    sx={{marginRight: 0}}
                                                                                />
                                                                                <IconButton
                                                                                    size="small"
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        handlePreviewFieldMenuOpen(e, field.label);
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
                                                                                    <MoreVertIcon fontSize="small"/>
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
                        <CardContent sx={{padding: '24px !important'}}>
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
                                        height: 'calc(100vh - 400px)',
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
                                                    field.label.toLowerCase().includes(searchValue.toLowerCase()) &&
                                                    !field.showInForm
                                            ).length === 0 ? (
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        height: 'calc(100vh - 432px)',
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
                                                            field.label.toLowerCase().includes(searchValue.toLowerCase()) &&
                                                            !field.showInForm
                                                    )
                                                    .map((field) => (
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
                                                                } catch (_) {
                                                                }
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
                                                                    sx={{width: '100%'}}
                                                                >
                                                                    <Stack
                                                                        gap={1}
                                                                        direction="row"
                                                                        alignItems="center"
                                                                        sx={{width: 'calc(100% - 174px)'}}
                                                                    >
                                                                        <Stack
                                                                            direction="row"
                                                                            alignItems="center"
                                                                            gap={0}
                                                                            minHeight={'32px'}
                                                                            sx={{maxWidth: 'calc(100% - 44px)'}}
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
                                                                        {field.isSystemField ? (
                                                                            <Chip
                                                                                label="System"
                                                                                size="small"
                                                                                color="primary"
                                                                                variant="outlined"
                                                                                sx={{
                                                                                    fontSize: '0.75rem',
                                                                                    height: '20px'
                                                                                }}
                                                                            />
                                                                        ) : (
                                                                            <Chip
                                                                                label="Custom"
                                                                                size="small"
                                                                                color="info"
                                                                                variant="outlined"
                                                                                sx={{
                                                                                    fontSize: '0.75rem',
                                                                                    height: '20px'
                                                                                }}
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
                                                                            <MoreVertIcon fontSize="small"/>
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
                        style={{marginRight: '8px'}}
                    />
                    Rename
                </MenuItem>
                {chipViews.length > 1 && (
                    <MenuItem
                        onClick={handleDeleteChip}
                        sx={{color: 'error.main'}}
                    >
                        <FontAwesomeIcon
                            icon={faTrash}
                            style={{marginRight: '8px'}}
                        />
                        Delete
                    </MenuItem>
                )}
            </Menu>

            <CustomDrawer
                isOpen={openEditField}
                onClose={() => setOpenEditField(false)}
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
                                height: 'calc(100vh - 206px)',
                                overflowX: 'hidden',
                            }}
                            autoHide={true}
                        >
                            <Stack
                                spacing={2}
                                sx={{mt: '2px', px: '2px'}}
                            >
                                <Box>
                                    <TextField
                                        placeholder="Field Label"
                                        label="Field Label"
                                        fullWidth
                                        value={editCustomField.label}
                                        onChange={(e) =>
                                            setEditCustomField({...editCustomField, label: e.target.value})
                                        }
                                        inputProps={{maxLength: 50}}
                                    />
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{mt: 0.5, display: 'block'}}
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
                                                setEditCustomField({...editCustomField, type: e.target.value as string})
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
                                                        <FontAwesomeIcon icon={type.icon}/>
                                                        <Typography>{type.label}</Typography>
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
                                )}

                                {editCustomField.type === 'dropdown' && (
                                    <Box sx={{mb: 1.5}}>
                                        <Typography
                                            variant="subtitle1"
                                            sx={{mb: 1}}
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
                                                        inputProps={{maxLength: 50}}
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
                                                        sx={{mt: 0.5, display: 'block'}}
                                                    >
                                                        {editDropdownOption.length}/50 characters
                                                    </Typography>
                                                </Stack>

                                                <Button
                                                    sx={{mt: '8px !important'}}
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
                                                            <FontAwesomeIcon icon={faGripDotsVertical}/>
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
                                                                sx={{color: 'success.main'}}
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={faCheck}
                                                                    fontSize={16}
                                                                />
                                                            </IconButton>
                                                            <IconButton
                                                                size="small"
                                                                onClick={handleCancelEditDropdownOption}
                                                                sx={{color: 'error.main'}}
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
                                                            sx={{color: 'text.secondary'}}
                                                        >
                                                            <FontAwesomeIcon icon={faEllipsisVertical}/>
                                                        </IconButton>
                                                    )}
                                                </Stack>
                                            ))}
                                        </Stack>
                                    </Box>
                                )}

                                {editCustomField.type === 'image' && (
                                    <Box>
                                        <FormControl
                                            fullWidth
                                            variant="filled"
                                        >
                                            <InputLabel id="source-label">Source</InputLabel>
                                            <Select
                                                labelId="source-label"
                                                placeholder="Select Source"
                                                value={source}
                                                onChange={(e) => setSource(e.target.value as string)}
                                                displayEmpty
                                            >
                                                <MenuItem value="gallery">Gallery</MenuItem>
                                                <MenuItem value="camera">Camera</MenuItem>
                                                <MenuItem value="both">Both</MenuItem>
                                            </Select>
                                        </FormControl>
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
                                height: 'calc(100vh - 206px)',
                                overflowX: 'hidden',
                            }}
                            autoHide={true}
                        >
                            <Stack
                                spacing={2}
                                sx={{mt: '2px', px: '2px'}}
                            >
                                <Box>
                                    <TextField
                                        placeholder="Field Name"
                                        label="Field Name *"
                                        fullWidth
                                        value={newField.label}
                                        onChange={(e) => setNewField({...newField, label: e.target.value})}
                                        inputProps={{maxLength: 50}}
                                    />
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{mt: 0.5, display: 'block'}}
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
                                            onChange={(e) => setNewField({...newField, type: e.target.value as string})}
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
                                                        <FontAwesomeIcon icon={type.icon}/>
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
                                    <Box sx={{mb: 1.5}}>
                                        <Typography
                                            variant="subtitle1"
                                            sx={{mb: 1}}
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
                                                        inputProps={{maxLength: 50}}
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
                                                        sx={{mt: 0.5, display: 'block'}}
                                                    >
                                                        {newDropdownOption.length}/50 characters
                                                    </Typography>
                                                </Stack>

                                                <Button
                                                    sx={{mt: '8px !important'}}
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
                                                            <FontAwesomeIcon icon={faGripDotsVertical}/>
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
                                                                sx={{color: 'success.main'}}
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={faCheck}
                                                                    fontSize={16}
                                                                />
                                                            </IconButton>
                                                            <IconButton
                                                                size="small"
                                                                onClick={handleCancelEditNewDropdownOption}
                                                                sx={{color: 'error.main'}}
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
                                                            sx={{color: 'text.secondary'}}
                                                        >
                                                            <FontAwesomeIcon icon={faEllipsisVertical}/>
                                                        </IconButton>
                                                    )}
                                                </Stack>
                                            ))}
                                        </Stack>
                                    </Box>
                                )}

                                {newField.type === 'image' && (
                                    <Box>
                                        <FormControl
                                            fullWidth
                                            variant="filled"
                                        >
                                            <InputLabel id="source-label">Source</InputLabel>
                                            <Select
                                                labelId="source-label"
                                                placeholder="Select Source"
                                                value={source}
                                                onChange={(e) => setSource(e.target.value as string)}
                                                displayEmpty
                                            >
                                                <MenuItem value="gallery">Gallery</MenuItem>
                                                <MenuItem value="camera">Camera</MenuItem>
                                                <MenuItem value="both">Both</MenuItem>
                                            </Select>
                                        </FormControl>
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

            <CustomDrawer
                isOpen={openCloneForm}
                onClose={() => {
                    setOpenCloneForm(false);
                    setTypeName('');
                    setSelectedRows([]);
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
                                setSelectedRows([]);
                            }}
                            variant="text"
                            sx={{color: 'inherit'}}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                // Create new chip with the type name
                                const newChip = {
                                    id: nextChipId,
                                    label: typeName,
                                    value: typeName.toLowerCase().replace(/\s+/g, '-'),
                                    isNotSaved: false,
                                    isDefault: false,
                                };
                                setChipViews((prev) => [...prev, newChip]);
                                setNextChipId((prev) => prev + 1);
                                setSelectedChipView(newChip.value);

                                setOpenCloneForm(false);
                                setTypeName('');
                                setSelectedRows([]);
                                showSnackbar('success', 'Ticket Type has been Cloned!');

                                // Scroll to the end to show the newly created chip
                                setTimeout(() => {
                                    if (chipScrollRef.current) {
                                        chipScrollRef.current.scrollTo({
                                            left: chipScrollRef.current.scrollWidth,
                                            behavior: 'smooth',
                                        });
                                    }
                                }, 100);
                            }}
                            color="primary"
                            variant="contained"
                            disabled={!typeName.trim()}
                        >
                            Create
                        </Button>
                    </>
                }
                content={
                    <Scrollbar sx={{maxHeight: 'calc(100vh - 116px)'}}>
                        <Stack p={'2px'}>
                            <Table
                                className="editable-tasks-drawer noRowBorders standardPadding"
                                sx={{
                                    minWidth: 700,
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
                                                onChange={(e) => setCreateFromValue(e.target.value as string)}
                                                fullWidth
                                                sx={{
                                                    '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                                                        borderColor: '#E5E7EB',
                                                    },
                                                }}
                                            >
                                                <MenuItem
                                                    value="emptyform"
                                                    disabled
                                                    sx={{
                                                        color: 'text.secondary',
                                                    }}
                                                >
                                                    Select create from
                                                </MenuItem>
                                                {createFromOptions.map((type) => (
                                                    <MenuItem
                                                        key={type.value}
                                                        value={type.value}
                                                    >
                                                        <Stack
                                                            direction="row"
                                                            alignItems="center"
                                                            spacing={1}
                                                        >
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
                                                Form Name <sup className="required-asterisk">*</sup>
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                type="text"
                                                placeholder="Type Name"
                                                value={typeName}
                                                onChange={(e) => setTypeName(e.target.value)}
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
                    <FontAwesomeIcon
                        icon={faEdit}
                        style={{marginRight: '8px'}}
                    />
                    Edit Option
                </MenuItem>
                <MenuItem
                    onClick={handleDeleteDropdownOption}
                    sx={{color: 'error.main'}}
                >
                    <FontAwesomeIcon
                        icon={faTrash}
                        style={{marginRight: '8px'}}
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
                        style={{marginRight: '8px'}}
                    />
                    Edit Option
                </MenuItem>
                <MenuItem
                    onClick={handleDeleteNewDropdownOption}
                    sx={{color: 'error.main'}}
                >
                    <FontAwesomeIcon
                        icon={faTrash}
                        style={{marginRight: '8px'}}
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
                        style={{marginRight: '8px'}}
                    />
                    Edit Field
                </MenuItem>
                {!selectedField?.isSystemField && (
                    <>
                        <MenuItem onClick={handleCloneFieldFromMenu}>
                            <FontAwesomeIcon
                                icon={faClone}
                                style={{marginRight: '8px'}}
                            />
                            Clone Field
                        </MenuItem>
                        <MenuItem
                            onClick={handleDeleteFieldFromMenu}
                            sx={{color: 'error.main'}}
                        >
                            <FontAwesomeIcon
                                icon={faTrash}
                                style={{marginRight: '8px'}}
                            />
                            Delete Field
                        </MenuItem>
                    </>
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
                    <FontAwesomeIcon
                        icon={faSquareList}
                        style={{marginRight: '8px'}}
                    />
                    {(() => {
                        const field = fields.find((f) => f.label === selectedPreviewField);
                        return field?.showInSummary ? 'Hide from Summary' : 'Show in Summary';
                    })()}
                </MenuItem>
                <MenuItem
                    onClick={handleDeletePreviewField}
                    sx={{color: 'error.main'}}
                >
                    <FontAwesomeIcon
                        icon={faTrash}
                        style={{marginRight: '8px'}}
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
                        style={{marginRight: '8px'}}
                    />
                    Edit Section
                </MenuItem>
                {selectedSectionForMenu &&
                    sections.find((s) => s.id === selectedSectionForMenu)?.name !== 'General' && (
                        <MenuItem onClick={handleSectionMenuClone}>
                            <FontAwesomeIcon
                                icon={faClone}
                                style={{marginRight: '8px'}}
                            />
                            Clone Section
                        </MenuItem>
                    )}
                {selectedSectionForMenu &&
                    sections.find((s) => s.id === selectedSectionForMenu)?.name !== 'General' && (
                        <MenuItem
                            onClick={handleSectionMenuDelete}
                            sx={{color: 'error.main'}}
                        >
                            <FontAwesomeIcon
                                icon={faTrash}
                                style={{marginRight: '8px'}}
                            />
                            Delete Section
                        </MenuItem>
                    )}
            </Menu>
        </>
    );
};