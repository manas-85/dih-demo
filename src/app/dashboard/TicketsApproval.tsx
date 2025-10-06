'use client';

import {
    Avatar,
    Badge,
    Box,
    Card,
    IconButton,
    MenuItem,
    Stack,
    SvgIcon,
    Typography,
    styled,
    Link,
    Menu,
    Tooltip,
    AvatarGroup,
    Skeleton,
    useTheme,
    Button,
    Table,
    TableBody,
    TableRow,
    TableCell,
    Autocomplete,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    ToggleButton,
    ToggleButtonGroup,
    Chip,
    Switch,
    FormControlLabel,
    Stepper,
    Step,
    StepButton,
    Radio,
    RadioGroup,
    Divider,
    Tabs,
    Tab,
} from '@mui/material';
import NextLink from 'next/link';
import {DateTimePicker} from '@mui/x-date-pickers/DateTimePicker';
import React, {useEffect, ElementRef, useState, useCallback, useRef} from 'react';
import {UiContextType} from 'src/providers/ui';
import {useMounted} from 'src/lib/hooks/use-mounted';
import {useUI} from 'src/lib/hooks/use-ui';
import {useRouter} from 'src/lib/hooks/use-router';
import {
    GridColDef,
    useGridApiRef,
    GridRowSelectionModel,
    GridDensity,
    GridFilterModel,
    GRID_CHECKBOX_SELECTION_COL_DEF,
    GridRenderEditCellParams,
    GridCellEditStopParams,
    GridCellEditStopReasons,
    MuiEvent,
    useGridApiContext,
    GridPaginationModel,
} from '@mui/x-data-grid-pro';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import Grid from '@mui/material/Unstable_Grid2';
import LinearProgress from '@mui/material/LinearProgress';
import {
    faCircleInfo,
    faEllipsisStrokeVertical,
    faMemoCircleCheck,
    faTrash,
    faAngleDown,
    faXmark,
} from '@fortawesome/pro-light-svg-icons';

import {SeverityPill} from 'src/components/severity-pill';
import {
    getColorByIndex,
    getLighterColorByIndex,
    AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
    CustomNoResultOverlay,
    CustomNoRowsOverlay,
    StyledDataGrid,
    convertHexToRGBA,
    formatCustomCompleteDate,
    formatCustomTime,
    stringAvatar,
    replaceWithAnchorTag,
    CustomNoMediaOverlay,
    CustomNoDocumentOverlay,
    CustomNoVideoOverlay,
} from 'src/custom-components/reusable-functions/functions';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {CustomToolbar} from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type {CustomToolbarProps} from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import {
    approvalsTicketRows,
} from '../dashboard/tickets/table-data/ticket-table';
import {
    dataGridStylesDrawerListView,
    dataGridStylesDrawerMediaView,
    dataGridStylesListView,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';
import useMediaQuery from '@mui/material/useMediaQuery';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import type {File} from 'src/components/file-dropzone';

import {locationRows} from '../dashboard/tickets/table-data/ticket-locations';

import {Scrollbar} from 'src/components/scrollbar';
import {faFlag, faFlagPennant} from '@fortawesome/pro-solid-svg-icons';

import AdvancedFiltersPanel, {
    AdvancedFiltersPanelRef,
    FilterCategoryMapping,
    QuickFilterType,
    filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

import {CustomWidgetCard} from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import {TicketsEdit} from '../dashboard/tickets/tickets-edit-drawer/customTicketsEdit';
import {useMemo} from 'react';
import CustomGroupButton from 'src/custom-components/custom-group-button/custom-group-button';
import {CustomToolbarDrawer} from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import {paths} from 'src/paths';
import LightGallery from 'lightgallery/react';
// import styles
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-thumbnail.css';
// import plugins if you need
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';


import {
    ActivitySummaryRowsData,
    ActivityApprovalsRowsData,
} from '../dashboard/locations/table-data/activitylog-summaryView-row-data';


const rowsApprovalAccepted = [
    {
        id: 0,
        ticketID: 'T00585',
        type: 'Maintenance',
        workflow: 'Preventive Maintenance',
    },
    {
        id: 1,
        ticketID: 'T00587',
        type: 'Travel Expense',
        workflow: 'Operational Visit',
    },
    {
        id: 2,
        ticketID: 'T00119',
        type: 'Operations',
        workflow: 'Backhaul Troubleshooting',
    },
];

type AppliedFilters = {
    approver: string[];
    ticketType: string[];
    approvalCategory: string[];
    requestedBy: string[];
    workflow: string[];
    requestedOn: Date[];
};

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function a11yProps(index: number) {
    return {
        id: `simple-tab-${index}`,
        'aria-controls': `simple-tabpanel-${index}`,
    };
}

function CustomTabPanel(props: TabPanelProps) {
    const {children, value, index, ...other} = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box>
                    <div>{children}</div>
                </Box>
            )}
        </div>
    );
}

const normalizeCategoryName: any = (categoryName: string) => {
    return categoryName
        .replace(/\s+/g, '') // Remove spaces
        .replace(/^./, (str) => str.toLowerCase()); // Make the first character lowercase
};

const TicketsApproval = () => {
    const theme = useTheme();
    const isMounted = useMounted();
    const {setComponent} = useUI<UiContextType>();
    const router = useRouter();
    const {showSnackbar} = useUI();
    const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
    const loading = useLoadingDelay(1000);
    const [isTableLoading, setTableLoading] = useState<boolean>(false);

    // .... Responsiveness Media Query declaration Starts ....
    const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
    const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
    const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
    const macSize = useMediaQuery(theme.breakpoints.down(1601));
    const macSizeDown = useMediaQuery(theme.breakpoints.down(1601));
    const mobileSize = useMediaQuery(theme.breakpoints.down(500));
    // .... Responsiveness Media Query declaration Ends ....

    // .... Getting Values from Local Storage Starts ....
    const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
    const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM';
    const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
    // .... Getting Values from Local Storage Ends ....

    const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
    const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);
    const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
    const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
    const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
        page: 0,
        pageSize: 100,
    });

    const [isStoredTicketID, setStoredTicketID] = useState<string>('');
    const [isWorkflowType, setWorkflowType] = useState<string>('');
    const [isTicketType, setTicketType] = useState<string>('');
    const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [isBulkSuccessDialogOpen, setBulkSuccessDialogOpen] = useState(false);
    const [isBulkDiscardDialogOpen, setBulkDiscardDialogOpen] = useState(false);
    const [isUnarchiveOpen, setUnarchiveOpen] = useState(false);
    const [isUnarchiveSingleOpen, setUnarchiveSingleOpen] = useState(false);
    const [isArchiveSingleOpen, setArchiveSingleOpen] = useState(false);
    const [isMenuButtonText, setMenuButtonText] = useState<string>('All');
    const openProjectBtn = Boolean(anchorProjectBtn);
    const [bulkFormReset, setBulkFormReset] = useState<boolean>(false);
    const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);
    const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
    const [isFilterActive, setFilterActive] = useState(true);
    const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
    const showPagination = approvalsTicketRows.length >= 100; // Determine if pagination should be shown
    const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
    const [approvalCategory, setApprovalCategory] = useState<filterHeaderType[]>([]); // Specify the type here
    const [status, setStatus] = useState<filterHeaderType[]>([]);
    const [ticketsType, setTicketsType] = useState<filterHeaderType[]>([]);
    const [requestedBy, setRequestedBy] = useState<filterHeaderType[]>([]);
    const [workflow, setWorkflow] = useState<filterHeaderType[]>([]);
    const [approver, setApprover] = useState<filterHeaderType[]>([]);
    const [dateFilters, setDateFilters] = useState<{
        [key: string]: Date | [Date | null, Date | null] | null;
    }>({
        'Requested On': null, // Single date
    });

    const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
        [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
    }>({
        'Approver': [], // Initially empty
        'Requested By': [],
        'Approval Category': [],
        'Workflow': [],
    });
    const [tags, setTags] = useState<filterHeaderType[]>([]); // Tags can be multi-select
    const [initialApprovalCategory, setInitialApprovalCategory] = useState<filterHeaderType[]>([]);
    const [initialTicketsType, setInitialTicketsType] = useState<filterHeaderType[]>([]);
    const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);
    const [initialWorkflow, setInitialWorkflow] = useState<filterHeaderType[]>([]);
    const [initialRequestedBy, setInitialRequestedBy] = useState<filterHeaderType[]>([]);
    const [initialApprover, setInitialApprover] = useState<filterHeaderType[]>([]);
    const [drawerOpen, setDraweropen] = useState<boolean>(false);
    const [isSuccessDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
    const [isCancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);
    const [filterTypes, setFilterTypes] = useState<string[]>([]);
    const [filteredRows, setFilteredRows] = useState(approvalsTicketRows);
    const [activeRows, setActiveRows] = useState(filteredRows);
    const [useCustomFilters, setUseCustomFilters] = useState(false);
    const [isShow, setShow] = useState(true);
    const [isDocktToLeft, setIsDocktToLeft] = useState(false);
    const [buttonLoading, setButtonLoading] = React.useState(false);
    const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
        AvatarBackgroundColor[]
    >([]);
    const [detailDrawer, setDetailDrawer] = React.useState(false);
    const [isTicketDetailDrawer, setTicketDetailDrawer] = React.useState(false);
    const [isAcceptDrawer, setAcceptDrawer] = useState(false);
    const [progress, setProgress] = React.useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [showProgress, setShowProgress] = useState(false);
    const [isUploadDocumentComplete, setUploadDocumentComplete] = useState<boolean>(false);
    const [appliedFilters, setAppliedFilters] = useState({
        approver: [],
        ticketType: [],
        approvalCategory: [],
        requestedBy: [],
        workflow: [],
        requestedOn: [],
    });
    const [value, setValue] = React.useState(0);
    const [selectedChip, setSelectedChip] = React.useState('All');
    const [drawerFilterButtonEl, setDrawerFilterButtonEl] = React.useState<HTMLButtonElement | null>(
        null
    );
    const [isDrawerButton, setDrawerButton] = useState<string>('');
    const [isNextTicket, setNextTicket] = useState<boolean>(false);

    const DocRows1 = [
        {
            id: 1,
            title: 'Fan Unit test',
            galleryImg: '/assets/locationMedia/mediaFolderImages/3.png',
            img: '/assets/icons/icon-jpg.svg',
            type: 'Image',
            uploaded: 'David Taylor',
            field: 'Fan Unit operational test',
            date: new Date('09/16/2024'),
            time: '12:45 PM',
            size: 41,
        },
    ];

    const filteredData =
        selectedChip === 'All' ? DocRows1 : DocRows1.filter((item) => item.type === selectedChip);

    const handleChipClick = (type: any) => {
        setSelectedChip(type);
    };

    const onInit = () => {
        //console.log('lightGallery has been initialized');
    };

    const quickFilterLabels: QuickFilterType[] = [
        {id: 1, value: 'pending', label: 'Pending tickets this week'},
        {id: 2, value: 'overdue', label: 'Overdue tickets'},
        {id: 3, value: 'completed', label: 'Completed tickets'},
    ];

    const handleDateChange =
        (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
            setDateFilters((prevFilters) => ({
                ...prevFilters,
                [categoryName]: date, // Update the date or date range in the filters
            }));
        };

    const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
        setSelectedDropdownValue((prevValues) => ({
            ...prevValues,
            [categoryName]: newValue, // Update the selectedValue for the specific category
        }));
    };

    const categoryMapping: { [key: string]: FilterCategoryMapping } = {
        'Ticket Type': {
            name: 'Ticket Type',
            items: ticketsType,
            onChange: setTicketsType,
            isExpanded: true,
            fieldType: 'text',
        },
        Workflow: {
            name: 'Workflow',
            items: workflow,
            onChange: setWorkflow,
            selectedDropdownValue: selectedDropdownValue['Workflow'], // Use selectedValues state
            setSelectedDropdownValue: handleDropdownValueChange('Workflow'), // Use the generic handler
            isExpanded: true,
            fieldType: 'dropdown',
        },
        'Approval Category': {
            name: 'Approval Category',
            items: approvalCategory,
            onChange: setApprovalCategory,
            selectedDropdownValue: selectedDropdownValue['Approval Category'], // Use selectedValues state
            setSelectedDropdownValue: handleDropdownValueChange('Approval Category'), // Use the generic handler
            isExpanded: true,
            fieldType: 'dropdown',
        },
        'Requested By': {
            name: 'Requested By',
            items: requestedBy,
            onChange: setRequestedBy,
            selectedDropdownValue: selectedDropdownValue['Requested By'], // Use selectedValues state
            setSelectedDropdownValue: handleDropdownValueChange('Requested By'), // Use the generic handler
            isExpanded: true,
            fieldType: 'dropdown',
        },
        'Requested On': {
            name: 'Requested On',
            value: dateFilters['Requested On'], // Use dateFilters for this field
            onChange: handleDateChange('Requested On'), // Use generic date change handler
            fieldType: 'date', // Date field
        },
        'Approver': {
            name: 'Approver',
            items: approver,
            onChange: setApprover,
            selectedDropdownValue: selectedDropdownValue['Approver'], // Use selectedValues state
            setSelectedDropdownValue: handleDropdownValueChange('Approver'), // Use the generic handler
            isExpanded: true,
            fieldType: 'dropdown',
        },
    };

    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    const customFilteredRows = useMemo(() => {
        console.log('appliedFilters', appliedFilters);
        return approvalsTicketRows.filter((row) => {
            let matches = true;


            if (appliedFilters?.ticketType?.length > 0) {
                matches = matches && appliedFilters.ticketType?.some((type) => row.type.includes(type));
            }

            if (appliedFilters?.requestedBy?.length > 0) {
                matches =
                    matches &&
                    appliedFilters.requestedBy?.some((requestedBy) => row.requestedBy.includes(requestedBy));
            }

            if (appliedFilters?.approver?.length > 0) {
                matches =
                    matches &&
                    appliedFilters.approver?.some((approver) => row.approver.includes(approver));
            }

            if (appliedFilters?.workflow?.length > 0) {
                matches =
                    matches && appliedFilters.workflow?.some((workflow) => row.ticketForm === workflow);
            }

            if (appliedFilters?.approvalCategory?.length > 0) {
                matches =
                    matches && appliedFilters.approvalCategory?.some((approvalCategory) => row.approvalCategory === approvalCategory);
            }


            if (Array.isArray(appliedFilters?.requestedOn) && appliedFilters?.requestedOn?.length > 0) {
                const createdDate = new Date(row.requestedOn);
                const selectedDate = new Date(appliedFilters?.requestedOn[0]);

                matches =
                    matches &&
                    createdDate.getFullYear() === selectedDate.getFullYear() &&
                    createdDate.getMonth() === selectedDate.getMonth() &&
                    createdDate.getDate() === selectedDate.getDate();
            }

            return matches;
        });
    }, [appliedFilters]); // Memoize to avoid recomputation unless approvalsTicketRows or appliedFilters change

    const resetFilters = () => {
        console.log('reset filters');
        setAppliedFilters({
            approver: [],
            ticketType: [],
            approvalCategory: [],
            requestedBy: [],
            workflow: [],
            requestedOn: [],
        });
        // Reset filters to their initial state
        setApprover(initialApprover);
        setApprovalCategory(initialApprovalCategory);
        setTicketsType(initialTicketsType);
        setRequestedBy(initialRequestedBy);
        setWorkflow(initialWorkflow);
        setRequestedBy(initialRequestedBy);
        console.log('advancedFiltersPanelRef ', advancedFiltersPanelRef.current);

        if (advancedFiltersPanelRef.current) {
            console.log('clear all clicked');
            // Call handleClearAll from AdvancedFiltersPanel
            advancedFiltersPanelRef.current.handleClearAll();
        }
        preventPanelOpen = true; // Set the flag to prevent panel opening
    };

    const handleDockChange = (isDockedToLeft: boolean) => {
        setIsDocktToLeft(isDockedToLeft);
        console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
    };
    const handleDrawerClose = () => {
        setDraweropen(false);
    };

    const handleCloseAdvanceFilters = () => {
        setOpenAdvanceFilters(false);
        console.log('advancedFiltersPanelRef ', advancedFiltersPanelRef.current);

        if (advancedFiltersPanelRef.current) {
            // Call resetTabValue from AdvancedFiltersPanel
            advancedFiltersPanelRef.current.resetTabValue();
        }
    };

    let preventPanelOpen = false; // Declare flag outside to track the state across clicks

    const onCustomFilterButtonClick = () => {
        // Only open the filter panel if the close button wasn't clicked
        if (!preventPanelOpen) {
            console.log('Custom button clicked');
            setUseCustomFilters(true);
            setOpenAdvanceFilters(true); // Open the advanced filters panel
        }
        preventPanelOpen = false; // Reset the flag after the click
    };
    // This function sets the rows to filteredRows when "All tickets type" is clicked
    const handleAllTicketsClick = () => {
        // setActiveRows(filteredRows); // Set the rows to default filtered rows
        setUseCustomFilters(false);
    };

    const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
        setAnchorProjectBtn(event.currentTarget);
        const currentRow = document.querySelector('[data-id="' + rowId + '"]');
        setTimeout(() => {
            if (currentRow) {
                currentRow.classList.add('Mui-hovered');
            }
        }, 0);
    };

    const ButtonText = () => {
        if (isMenuButtonText === 'All') {
            setMenuButtonText('Completed');
        }
        if (isMenuButtonText === 'Completed') {
            setMenuButtonText('All');
        }
    };

    const handleDialogClose = () => {
        setDialogOpen(false);
        setUnarchiveOpen(false);
        setUnarchiveSingleOpen(false);
        setArchiveSingleOpen(false);
    };

    const handleClose = () => {
        setAnchorProjectBtn(null);
        const hoveredRow = document.querySelectorAll('.Mui-hovered');
        hoveredRow.forEach((row) => {
            row.classList.remove('Mui-hovered');
        });
    };

    const setLocalStorageValues = (params: any) => {
        const ticketForm = params.row.ticketForm;
        const ticketFormsMap: any = {
            'Preventive Maintenance': 'Preventive Maintenance',
            'Corrective Maintenance': 'Corrective Maintenance',
            'Operational Visit': 'Operational Visit',
            'Site Assessment': 'Site Assessment',
            SAR: 'SAR',
            'C&I Acceptance': 'C&I Acceptance',
            PAC: 'PAC',
            'Backhaul Troubleshooting': 'Backhaul Troubleshooting',
            'Site Access Management': 'Site Access Management',
            'Performance Testing': 'Performance Testing',
            'Performance Check': 'Performance Check',
            'Asset Decommissioning': 'Asset Decommissioning',
            'Asset Audit': 'Asset Audit',
        };

        if (ticketFormsMap[ticketForm]) {
            localStorage.setItem('workFlow', ticketFormsMap[ticketForm]);
        }
        localStorage.setItem('Approver', params.value);
        localStorage.setItem('TicketStatus', params.row.status);
    };

    const columnsActivity: GridColDef[] = [
        {
            field: 'title',
            headerName: 'Category',
            minWidth: 80,
            flex: 0.1,
            display: 'flex',
        },
        {
            field: 'action',
            headerName: 'Action',
            minWidth: 140,
            flex: 0.2,
            display: 'flex',
            renderCell: (params: any) => {
                return (
                    <Box
                        sx={{
                            '& a': {
                                color: 'text.primary',
                                textDecoration: 'none',
                                fontWeight: '500',
                                '&:hover': {
                                    textDecoration: 'underline',
                                },
                            },
                        }}
                    >
                        {replaceWithAnchorTag(params.value, params.row.actionLink, params.row.redirectUrl)}
                    </Box>
                );
            },
        },
        {
            field: 'createdBy',
            headerName: 'Perfomed By',
            minWidth: 80,
            flex: 0.14,
            display: 'flex',
            renderCell: (params: any) => (
                <>
                    <Box>
                        <Stack
                            direction="row"
                            gap={0.5}
                            alignItems="center"
                        >
                            <Avatar
                                sx={{
                                    width: '25px',
                                    height: '25px',
                                    fontSize: '12px',
                                    backgroundColor:
                                        avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                                        '#FFFFFF',
                                }}
                                {...stringAvatar(params.value)}
                            />
                            {params.value}
                        </Stack>
                    </Box>
                </>
            ),
        },
        {
            field: 'date',
            headerName: 'Date & Time',
            minWidth: 120,
            flex: 0.2,
            display: 'flex',
            renderCell: (params: any) => (
                <>
                    <Box>
                        {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
                        {formatCustomTime(params.row.time, storedTimeFormat)}
                    </Box>
                </>
            ),
        },
    ];

    const columnsApprovalAccepted: GridColDef[] = [
        {
            field: 'ticketID',
            headerName: 'Ticket ID',
            minWidth: 80,
            flex: 0.1,
            display: 'flex',
            renderCell: (params: any) => (
                <>
                    <Box
                        sx={{
                            '& a': {
                                color: 'text.primary',
                                textDecoration: 'none',
                                fontWeight: '500',
                                maxWidth: '100%',
                                textOverflow: 'ellipsis',
                                overflow: 'hidden',
                                '&:hover': {
                                    textDecoration: 'underline',
                                },
                            },
                            display: 'flex',
                            alignItems: 'center',
                        }}
                    >
                        <Link
                            sx={{cursor: 'pointer'}}
                            onClick={() => {
                                TicketDetailDrawerOpen();
                            }}
                        >
                            {params.value}
                        </Link>
                    </Box>
                </>
            ),
        },
        {
            field: 'type',
            headerName: 'Type',
            minWidth: 80,
            flex: 0.1,
            display: 'flex',
        },
        {
            field: 'workflow',
            headerName: 'Workflow',
            minWidth: 80,
            flex: 0.1,
            display: 'flex',
        },
    ];

    const docColumns: GridColDef[] = [
        {
            field: 'title',
            headerName: 'Title',
            minWidth: 100,
            flex: 0.2,
            display: 'flex',
            renderCell: (params: any) => (
                <>
                    <Box
                        sx={{
                            '& a': {
                                color: 'text.primary',
                                textDecoration: 'none',
                                fontWeight: '500',
                                '&:hover h6': {
                                    textDecoration: 'underline',
                                },
                            },
                        }}
                    >
                        {params.row.type == 'Document' && (
                            <NextLink
                                href={params.row.galleryImg}
                                target="_blank"
                            >
                                <Stack
                                    alignItems="center"
                                    direction="row"
                                    spacing={2}
                                >
                                    <Box sx={{minWidth: '40px', display: 'flex'}}>
                                        <img
                                            style={{maxHeight: '40px'}}
                                            src={params.row.img}
                                        />
                                    </Box>
                                    <div>
                                        <Tooltip title={params.value}>
                                            <Typography
                                                noWrap
                                                variant="subtitle2"
                                            >
                                                {params.value}
                                            </Typography>
                                        </Tooltip>
                                        <Typography
                                            color="text.secondary"
                                            noWrap
                                            variant="body2"
                                        >
                                            {params.row.size} KB
                                        </Typography>
                                    </div>
                                </Stack>
                            </NextLink>
                        )}

                        {(params.row.type == 'Image' || params.row.type == 'Video') && (
                            <LightGallery
                                onInit={onInit}
                                speed={500}
                                plugins={[lgThumbnail, lgZoom]}
                                addClass="lightGallery-Wrapper"
                            >
                                {' '}
                                <a
                                    data-src={params.row.galleryImg}
                                    style={{cursor: 'pointer'}}
                                >
                                    <Stack
                                        alignItems="center"
                                        direction="row"
                                        spacing={2}
                                    >
                                        <Box
                                            sx={{
                                                minWidth: '40px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <Stack
                                                sx={{
                                                    backgroundColor: (theme) =>
                                                        theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                                                    padding: '5px',
                                                    borderRadius: '5px',
                                                    width: '45px',
                                                    height: '30px',
                                                    justifyContent: 'center',
                                                    justifyItems: 'center',
                                                }}
                                            >
                                                <img
                                                    style={{minHeight: '26px'}}
                                                    src={params.row.galleryImg}
                                                    alt="Centered Image"
                                                />
                                            </Stack>
                                        </Box>
                                        <div>
                                            <Tooltip title={params.value}>
                                                <Typography
                                                    noWrap
                                                    variant="subtitle2"
                                                >
                                                    {params.value}
                                                </Typography>
                                            </Tooltip>
                                            <Typography
                                                color="text.secondary"
                                                noWrap
                                                variant="body2"
                                            >
                                                {params.row.size} KB
                                            </Typography>
                                        </div>
                                    </Stack>
                                </a>
                            </LightGallery>
                        )}
                    </Box>
                </>
            ),
        },
        {
            field: 'field',
            headerName: 'Field',
            minWidth: 100,
            flex: 0.2,
            display: 'flex',
            renderCell: (params: any) => {
                const maxTextLength = 60; // Define your maximum length for truncating text

                return (
                    <>
                        {params.value && params.value.length > maxTextLength ? (
                            <Tooltip title={params.value}>
                                <Typography
                                    noWrap
                                    variant="body2"
                                    color="text.primary"
                                    sx={{
                                        cursor: 'pointer',
                                        '&:hover': {
                                            textDecoration: 'underline',
                                        },
                                    }}
                                >
                                    {`${params.value.substring(0, maxTextLength)}...`}
                                </Typography>
                            </Tooltip>
                        ) : (
                            <Typography
                                variant="body2"
                                color="text.primary"
                                sx={{
                                    cursor: 'pointer',
                                    '&:hover': {
                                        textDecoration: 'underline',
                                    },
                                }}
                            >
                                {params.value}
                            </Typography>
                        )}
                    </>
                );
            },
        },
        {
            field: 'uploaded',
            headerName: 'Updated By ',
            minWidth: 100,
            flex: 0.2,
            display: 'flex',
            renderCell: (params: any) => (
                <>
                    <Box>
                        <Stack
                            direction="row"
                            gap={0.5}
                            alignItems="center"
                        >
                            <Avatar
                                sx={{
                                    width: '25px',
                                    height: '25px',
                                    fontSize: '12px',
                                    backgroundColor:
                                        avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                                        '#FFFFFF',
                                }}
                                {...stringAvatar(params.value)}
                            />
                            {params.value}
                        </Stack>
                    </Box>
                </>
            ),
        },
        {
            field: 'date',
            headerName: 'Date & Time',
            minWidth: 120,
            flex: 0.2,
            display: 'flex',
            renderCell: (params: any) => (
                <>
                    <Box>
                        {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
                        {formatCustomTime(params.row.time, storedTimeFormat)}
                    </Box>
                </>
            ),
        },
    ];

    const columns: GridColDef[] = [
        {
            field: 'ticketId',
            headerName: 'Ticket ID',
            minWidth: 140,
            flex: 1,
            display: 'flex',
            renderHeader: () => {
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={180}
                            />
                        ) : (
                            <Typography
                                variant="subtitle2"
                                fontWeight={600}
                            >
                                Ticket ID
                            </Typography>
                        )}
                    </>
                );
            },
            renderCell: (params: any) => (
                <>
                    {loading ? (
                        <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={180}
                        />
                    ) : (
                        <Box
                            sx={{
                                '& a': {
                                    color: 'text.primary',
                                    textDecoration: 'none',
                                    fontWeight: '500',
                                    maxWidth: '100%',
                                    textOverflow: 'ellipsis',
                                    overflow: 'hidden',
                                    '&:hover': {
                                        textDecoration: 'underline',
                                    },
                                },
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <Link
                                sx={{cursor: 'pointer'}}
                                onClick={() => {
                                    setLocalStorageValues(params);
                                    setStoredTicketID(params.value);
                                    setWorkflowType(params.row.ticketForm);
                                    setTicketType(params.row.type);
                                    setNextTicket(false);
                                    detailDrawerOpen();
                                }}
                                onAuxClick={(e) => {
                                    // Handle right-click or middle-click to ensure localStorage is set
                                    if (e.button === 1 || e.button === 2) {
                                        setLocalStorageValues(params);
                                    }
                                }}
                            >
                                {params.value}
                            </Link>
                            <Tooltip
                                title={params.row.description}
                                placement="right"
                            >
                                <SvgIcon
                                    className="descriptionIcon"
                                    sx={{
                                        fontSize: 14,
                                        color: (theme) =>
                                            theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900',
                                        ml: '4px',
                                    }}
                                >
                                    <FontAwesomeIcon icon={faCircleInfo}/>
                                </SvgIcon>
                            </Tooltip>
                        </Box>
                    )}
                </>
            ),
        },
        {
            field: 'type',
            headerName: 'Ticket Type',
            minWidth:
                macSize && !laptopSize && !laptopSmallSize
                    ? 180
                    : laptopSize && !laptopSmallSize
                        ? 140
                        : laptopSmallSize
                            ? 130
                            : 235,
            flex: 1,
            display: 'flex',
            renderCell: (params: any) => {
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={120}
                            />
                        ) : (
                            params.value
                        )}
                    </>
                );
            },
            renderHeader: () => {
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={120}
                            />
                        ) : (
                            <Typography
                                variant="subtitle2"
                                fontWeight={600}
                            >
                                Type
                            </Typography>
                        )}
                    </>
                );
            },
        },
        {
            field: 'ticketForm',
            headerName: 'Workflow',
            minWidth: macSize && !laptopSize ? 250 : laptopSize ? 210 : 250,
            flex: 1,
            display: 'flex',
            renderCell: (params: any) => {
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={120}
                            />
                        ) : (
                            params.value
                        )}
                    </>
                );
            },
            renderHeader: () => {
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={120}
                            />
                        ) : (
                            <Typography
                                variant="subtitle2"
                                fontWeight={600}
                            >
                                Workflow
                            </Typography>
                        )}
                    </>
                );
            },
        },
        {
            field: 'requestedBy',
            headerName: 'Requested By',
            minWidth: macSize && !laptopSize ? 180 : laptopSize ? 140 : 235,
            flex: 1,
            display: 'flex',
            renderHeader: () => {
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={130}
                            />
                        ) : (
                            <Typography
                                variant="subtitle2"
                                fontWeight={600}
                            >
                                Requested By
                            </Typography>
                        )}
                    </>
                );
            },

            renderCell: (params: any) => (
                <>
                    {loading ? (
                        <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={130}
                        />
                    ) : (
                        <>
                            {params.value.length > 1 ? (
                                <AvatarGroup
                                    max={5}
                                    sx={{
                                        '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                        },
                                    }}
                                >
                                    {params.value.map((user: any, index: number) => {
                                        return (
                                            <>
                                                <Tooltip title={user}>
                                                    <Avatar
                                                        className={'Class-' + index}
                                                        sx={{
                                                            width: '25px',
                                                            height: '25px',
                                                            fontSize: '12px',
                                                            backgroundColor:
                                                                avatarBackgroundColors.find((color) => color.id === index)?.color ||
                                                                '#FFFFFF',
                                                        }}
                                                        {...stringAvatar(user)}
                                                    />
                                                </Tooltip>
                                            </>
                                        );
                                    })}
                                </AvatarGroup>
                            ) : (
                                params.value.map((user: any, index: number) => {
                                    return (
                                        <>
                                            <Box>
                                                <Stack
                                                    direction="row"
                                                    gap={1}
                                                    alignItems="center"
                                                >
                                                    <Avatar
                                                        sx={{
                                                            width: '25px',
                                                            height: '25px',
                                                            fontSize: '12px',
                                                            backgroundColor:
                                                                avatarBackgroundColors.find((color) => color.id === params.row.id)
                                                                    ?.color || '#FFFFFF',
                                                        }}
                                                        {...stringAvatar(user)}
                                                    />
                                                    {user}
                                                </Stack>
                                            </Box>
                                        </>
                                    );
                                })
                            )}
                        </>
                    )}
                </>
            ),
        },
        {
            field: 'requestedOn',
            headerName: 'Requested On',
            minWidth:
                macSize && !laptopSize && !laptopSmallSize
                    ? 180
                    : laptopSize && !laptopSmallSize
                        ? 175
                        : laptopSmallSize
                            ? 110
                            : 210,
            flex: 1,
            display: 'flex',
            renderHeader: () => {
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={120}
                            />
                        ) : (
                            <Typography
                                variant="subtitle2"
                                fontWeight={600}
                            >
                                Requested On
                            </Typography>
                        )}
                    </>
                );
            },
            renderCell: (params: any) => (
                <>
                    <Box>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={120}
                            />
                        ) : (
                            formatCustomCompleteDate(params.value, storedDateFormat)
                        )}
                    </Box>
                </>
            ),
        },
        {
            field: 'approvalCategory',
            headerName: 'Approval Category',
            minWidth: macSize && !laptopSize ? 180 : laptopSize ? 180 : 250,
            flex: 1,
            display: 'flex',
            renderHeader: () => {
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={80}
                            />
                        ) : (
                            <Typography
                                variant="subtitle2"
                                fontWeight={600}
                            >
                                Approval Category
                            </Typography>
                        )}
                    </>
                );
            },
            renderCell: (params: any) => (
                <>
                    {loading ? (
                        <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={80}
                        />
                    ) : (
                        params.value
                    )}
                </>
            ),
        },
        {
            field: 'approver',
            headerName: 'Approver',
            minWidth: 180,
            flex: 1,
            display: 'flex',
            renderHeader: () => {
                return (
                    <>
                        {loading ? (
                            <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={130}
                            />
                        ) : (
                            <Typography
                                variant="subtitle2"
                                fontWeight={600}
                            >
                                Approver
                            </Typography>
                        )}
                    </>
                );
            },

            renderCell: (params: any) => (
                <>
                    {loading ? (
                        <Skeleton
                            animation="wave"
                            variant="rounded"
                            width={130}
                        />
                    ) : (
                        <>
                            {params.value.length > 1 ? (
                                <AvatarGroup
                                    max={5}
                                    sx={{
                                        '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                        },
                                    }}
                                >
                                    {params.value.map((user: any, index: number) => {
                                        return (
                                            <>
                                                <Tooltip title={user}>
                                                    <Avatar
                                                        className={'Class-' + index}
                                                        sx={{
                                                            width: '25px',
                                                            height: '25px',
                                                            fontSize: '12px',
                                                            backgroundColor:
                                                                avatarBackgroundColors.find((color) => color.id === index)?.color ||
                                                                '#FFFFFF',
                                                        }}
                                                        {...stringAvatar(user)}
                                                    />
                                                </Tooltip>
                                            </>
                                        );
                                    })}
                                </AvatarGroup>
                            ) : (
                                params.value.map((user: any, index: number) => {
                                    return (
                                        <>
                                            <Box>
                                                <Stack
                                                    direction="row"
                                                    gap={1}
                                                    alignItems="center"
                                                >
                                                    <Avatar
                                                        sx={{
                                                            width: '25px',
                                                            height: '25px',
                                                            fontSize: '12px',
                                                            backgroundColor:
                                                                avatarBackgroundColors.find((color) => color.id === params.row.id)
                                                                    ?.color || '#FFFFFF',
                                                        }}
                                                        {...stringAvatar(user)}
                                                    />
                                                    {user}
                                                </Stack>
                                            </Box>
                                        </>
                                    );
                                })
                            )}
                        </>
                    )}
                </>
            ),
        },
        {
            field: 'Actions',
            filterable: false,
            hideable: false,
            headerName: '',
            type: 'string',
            editable: false,
            disableColumnMenu: true,
            sortable: false,
            maxWidth: 60,
            flex: 0.02,
            align: 'center',
            cellClassName: 'option-cell',
            display: 'flex',
            renderCell: (params: any) => (
                <>
                    {loading ? (
                        <Skeleton
                            animation="wave"
                            variant="rounded"
                            height={30}
                            width={30}
                        />
                    ) : (
                        <IconButton
                            aria-label="project-menu"
                            sx={{width: '34px'}}
                            onClick={(e) => {
                                handleProjectBtn(e, params.row.id);
                            }}
                        >
                            <FontAwesomeIcon
                                icon={faEllipsisStrokeVertical}
                                fontSize="18px"
                            />
                        </IconButton>
                    )}
                </>
            ),
        },
    ];

    // Function to create filterCategories based on columns order
    const filterCategories: FilterCategoryMapping[] = columns
        .map((column) => {
            const category = categoryMapping[column.headerName as keyof typeof categoryMapping];

            if (category) {
                return {
                    name: category.name,
                    items: category.items || [], // For checkbox-based categories
                    value: category.value || null, // For date-based categories
                    onChange: category.onChange,
                    isExpanded: category.isExpanded,
                    selectedDropdownValue: category.selectedDropdownValue || [],
                    setSelectedDropdownValue: category.setSelectedDropdownValue,
                    fieldType: category.fieldType,
                };
            }
            return null; // Skip columns that don't have a matching category
        })
        .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

    const appliedFilterCount = useMemo(() => {
        let count = 0;

        // Create a map of filter categories keyed by their name for quick lookup
        const categoryMap = filterCategories.reduce(
            (acc, curr) => {
                acc[normalizeCategoryName(curr.name)] = curr; // Directly use the category name as the key
                return acc;
            },
            {} as { [key: string]: FilterCategoryMapping }
        );

        Object.keys(appliedFilters).forEach((key) => {
            const filterValue = appliedFilters[key as keyof AppliedFilters];
            const category = categoryMap[key]; // Get the category configuration

            if (!category) return; // Skip if category is not found
            if (Array.isArray(filterValue)) {
                if (
                    category.fieldType === 'dateRange' &&
                    filterValue.length === 2 &&
                    filterValue[0] !== null &&
                    filterValue[1] !== null
                ) {
                    count += 1; // Count date ranges as 1 filter
                } else if (category.fieldType !== 'dateRange' && filterValue.length > 0) {
                    count += filterValue.length; // Count individual items in other arrays (e.g., checkboxes)
                }
            } else if (filterValue && !Array.isArray(filterValue)) {
                // Count single dates or other non-array filters as 1
                count += 1;
            }
        });
        return count;
    }, [appliedFilters]);

    const handleApplyFilters = (filters: any) => {
        console.log('Applied Filters:', filters);
        setAppliedFilters(filters);
    };

    const detailDrawerOpen = () => {
        setDetailDrawer(true);
    };

    const detailDrawerClose = () => {
        setDetailDrawer(false);
        setAcceptDrawer(false);
    };

    const TicketDetailDrawerOpen = () => {
        setTicketDetailDrawer(true);
    };

    const TicketDetailDrawerClose = () => {
        setTicketDetailDrawer(false);
    };

    // Function to generate avatar initials
    const generateAvatarInitials = (name: any): string => {
        if (Array.isArray(name)) {
            // Handle array of names
            return name
                .map((item: any) => {
                    if (Array.isArray(item)) {
                        // Handle nested arrays
                        return generateAvatarInitials(item); // Recursively call generateAvatarInitials
                    } else if (typeof item === 'string') {
                        const nameParts = item.split(' ');
                        return nameParts
                            .map((part: any) => (part.trim() ? part[0].toUpperCase() : ''))
                            .join('');
                    }
                    return '';
                })
                .join('');
        } else if (typeof name === 'string') {
            // Handle single string name
            const nameParts = name.split(' ');
            return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
        } else {
            return '';
        }
    };

    const displayedRows = useCustomFilters ? customFilteredRows : filteredRows;

    const handleFilterChange = (type: string) => {
        setFilterTypes((prev) => {
            const index = prev.indexOf(type);
            if (index > -1) {
                return prev.filter((t) => t !== type);
            } else {
                return [...prev, type];
            }
        });
    };

    useEffect(() => {
        const initialColors = approvalsTicketRows.map((row, index) => ({
            id: row.id,
            color: getColorByIndex(index),
            lighterColor: getLighterColorByIndex(index),
        }));
        setAvatarBackgroundColors(initialColors);

        if (filterTypes.length > 0) {
            setFilteredRows(approvalsTicketRows.filter((row) => filterTypes.includes(row.type)));
        } else {
            setFilteredRows(approvalsTicketRows);
        }
    }, [filterTypes, isStoredTicketID, isWorkflowType, isTicketType]);

    useEffect(() => {
        const approvalCategoryCountMap: { [key: string]: number } = {};
        const ticketsTypeCountMap: { [key: string]: number } = {};
        const requestedByMap: { [key: string]: number } = {};
        const workFlowCountMap: { [key: string]: number } = {};
        const approverCountMap: { [key: string]: number } = {};

        // Iterate over the approvalsTicketRows to count occurrences of both approvalCategory and statuses
        approvalsTicketRows.forEach((tickets) => {
            const {type, requestedBy, ticketForm, approver, approvalCategory} = tickets;

            // Count approvalCategory
            if (approvalCategoryCountMap[approvalCategory]) {
                approvalCategoryCountMap[approvalCategory]++;
            } else {
                approvalCategoryCountMap[approvalCategory] = 1;
            }

            if (ticketsTypeCountMap[type]) {
                ticketsTypeCountMap[type]++;
            } else {
                ticketsTypeCountMap[type] = 1;
            }

            if (workFlowCountMap[ticketForm]) {
                workFlowCountMap[ticketForm]++;
            } else {
                workFlowCountMap[ticketForm] = 1;
            }

            requestedBy.forEach((person) => {
                if (requestedByMap[person]) {
                    requestedByMap[person]++;
                } else {
                    requestedByMap[person] = 1;
                }
            });

            approver.forEach((person) => {
                if (approverCountMap[person]) {
                    approverCountMap[person]++;
                } else {
                    approverCountMap[person] = 1;
                }
            });
        });

        // Helper function to convert count map to array of objects and sort alphabetically
        const mapToArray = (countMap: { [key: string]: number }) =>
            Object.keys(countMap)
                .map((key, index) => ({
                    id: index + 1, // Assign a unique id based on the index
                    label: key,
                    count: countMap[key],
                    checked: false, // Default value for checked
                }))
                .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically by label

        // Convert maps to arrays and update state
        const approvalCategoryArray = mapToArray(approvalCategoryCountMap);
        const ticketsTypeArray = mapToArray(ticketsTypeCountMap);
        const assigneesArray = mapToArray(requestedByMap);
        const workflowArray = mapToArray(workFlowCountMap);
        const approverArray = mapToArray(approverCountMap);

        setApprovalCategory(approvalCategoryArray);
        setTicketsType(ticketsTypeArray);
        setRequestedBy(assigneesArray);
        setWorkflow(workflowArray);
        setApprover(approverArray);

        // Store initial states
        setInitialApprovalCategory(approvalCategoryArray);
        setInitialTicketsType(ticketsTypeArray);
        setInitialRequestedBy(assigneesArray);
        setInitialWorkflow(workflowArray);
        setInitialApprover(approverArray);
    }, []);

    useEffect(() => {
        if (isRunning) {
            const uploadTimer = setInterval(() => {
                setProgress((prevProgress) => {
                    if (prevProgress >= 100) {
                        showSnackbar('success', 'File(s) uploaded successfully');
                        setShowProgress(false);
                        setUploadDocumentComplete(true);
                        clearInterval(uploadTimer);
                        setIsRunning(false);
                        return prevProgress;
                    }
                    return prevProgress + 50;
                });
            }, 500);
            //setIntervalId(uploadTimer);

            return () => clearInterval(uploadTimer);
        }
    }, [isRunning]);

    return (
        <>
            <Stack px={1}>
                <Card>
                    <div
                        style={{
                            height: tabletSize ? 'calc(100vh - 218px)' : 'calc(100vh - 172px)',
                            width: '100%',
                        }}
                    >
                        <StyledDataGrid
                            rows={displayedRows}
                            columns={columns}
                            density={density}
                            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                            disableVirtualization
                            sx={dataGridStylesListView}
                            pagination={showPagination}
                            initialState={{
                                pagination: {
                                    paginationModel: {
                                        pageSize: 100,
                                    },
                                },
                                columns: {
                                    columnVisibilityModel: {
                                        requestedOn: macSize ? false : true,
                                        priority: false,
                                        project: false,
                                        completionDate: false,
                                        plannedDate: false,
                                    },
                                },
                                pinnedColumns: {
                                    left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticketId'],
                                    right: ['Actions'],
                                },
                            }}
                            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                            pageSizeOptions={[25, 50, 100]}
                            checkboxSelection
                            disableRowSelectionOnClick
                            disableAggregation
                            disableRowGrouping
                            hideFooterRowCount
                            hideFooter
                            hideFooterSelectedRowCount
                            slots={{
                                toolbar: CustomToolbar,
                                noRowsOverlay: CustomNoRowsOverlay,
                                noResultsOverlay: CustomNoResultOverlay,
                            }}
                            slotProps={{
                                panel: {
                                    anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                                    ...(isFilterActive === false && {
                                        placement: 'bottom-end',
                                    }),
                                },
                                toolbar: {
                                    setColumnsButtonEl,
                                    setFilterActive,
                                    loadingState: loading,
                                    showApproveButton: true,
                                    approveButtonText: 'Accept',
                                    approveButtonColor: 'success',
                                    onApproveButtonClick: () => {
                                        setDrawerButton('Accept');
                                        setAcceptDrawer(true);
                                        detailDrawerOpen();
                                        console.log('Approved');
                                    },
                                    showRejectButton: true,
                                    rejectButtonText: 'Reject',
                                    rejectButtonColor: 'error',
                                    onRejectButtonClick: () => {
                                        setDrawerButton('Reject');
                                        setAcceptDrawer(true);
                                        detailDrawerOpen();
                                        console.log('Rejected');
                                    },
                                    RowSelectionModel: rowSelectionModel,
                                    onCustomFilterButtonClick,
                                    showCustomFilterButton: true,
                                    appliedFilterCount, // Use memoized filter count here
                                    resetFilters,
                                    showCreateButton: false,
                                    showFilterButton: false,
                                    showCustomChecklistButton: true,
                                    customChecklistButtonProps: {
                                        buttonText: 'Quick Filter',
                                        endIcon: faAngleDown,
                                        buttonColor: 'inherit',
                                        buttonVariant: 'text',
                                        onClick: handleAllTicketsClick,
                                        menuItems: [
                                            {
                                                title: 'Maintenance',
                                                onClick: () => handleFilterChange('Maintenance'),
                                            },
                                            {
                                                title: 'Assets',
                                                onClick: () => handleFilterChange('Assets'),
                                            },
                                            {
                                                title: 'Travel Expense',
                                                onClick: () => handleFilterChange('Travel Expense'),
                                            },
                                            {
                                                title: 'Operations',
                                                onClick: () => handleFilterChange('Operations'),
                                            },
                                            {
                                                title: 'Deployment',
                                                onClick: () => handleFilterChange('Deployment'),
                                            },
                                            {
                                                title: 'Inspection',
                                                onClick: () => handleFilterChange('Inspection'),
                                            },
                                        ],
                                    },
                                    showCustomMenuButton2: false,
                                    customMenuButtonProps2: {
                                        endIcon: faAngleDown,
                                        buttonColor: 'inherit',
                                        buttonText: (
                                            <>
                                                <Stack direction="row">
                                                    <Typography variant="body2">View:&nbsp;</Typography>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{fontWeight: 600}}
                                                    >
                                                        {isMenuButtonText}
                                                    </Typography>
                                                </Stack>
                                            </>
                                        ),
                                        buttonVariant: 'text',
                                        menuItems: [
                                            {
                                                icon: faMemoCircleCheck,
                                                title: isMenuButtonText === 'All' ? 'Completed' : 'All',
                                                text:
                                                    isMenuButtonText === 'All'
                                                        ? 'View completed projects'
                                                        : 'View all projects',
                                                onClick: () => {
                                                    ButtonText();
                                                },
                                            },
                                        ],
                                    },
                                    showEllipsisMenuButton: false,
                                    showTrashButton: true,
                                    onTrashButtonClick: () => {
                                        // setDialogOpen(true);
                                        setUnarchiveSingleOpen(true);
                                    },
                                    showEllipsisButton: false,
                                    onCustomButtonClick: () => {
                                        setDialogOpen(true);
                                    },
                                    onCustomButtonClick1: () => {
                                        setUnarchiveOpen(true);
                                    },
                                    menuItems: [
                                        {
                                            text: 'Delete',
                                            onClick: () => {
                                                handleClose();
                                                setUnarchiveSingleOpen(true);
                                            },
                                        },
                                    ],
                                } as CustomToolbarProps,
                                columnsPanel: {
                                    sx: {
                                        [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                            {
                                                display: 'none',
                                            },
                                    },
                                },
                            }}
                            rowSelectionModel={selectedRows}
                            onRowSelectionModelChange={(newRowSelectionModel: any) => {
                                if (newRowSelectionModel.length === 0) {
                                    setCheckboxSelectionVisibleOnly(true);
                                }
                                {
                                    newRowSelectionModel.length > 0
                                        ? setRowSelectionModel(true)
                                        : setRowSelectionModel(false);
                                }
                                checkboxSelectionVisibleOnly &&
                                newRowSelectionModel.length >= paginationModel.pageSize
                                    ? setAllRowDrawerSelection(true)
                                    : setAllRowDrawerSelection(false);

                                setSelectedRows(newRowSelectionModel);
                            }}
                        />
                    </div>
                </Card>

                <Menu
                    id="project-menu"
                    anchorEl={anchorProjectBtn}
                    open={openProjectBtn}
                    onClose={() => {
                        handleClose();
                    }}
                    MenuListProps={{
                        'aria-labelledby': 'project-menu',
                    }}
                >
                    <MenuItem
                        onClick={() => {
                            setDraweropen(true);
                            handleClose();
                        }}
                    >
                        Edit
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            setArchiveSingleOpen(true);
                            handleClose();
                        }}
                    >
                        Delete
                    </MenuItem>
                </Menu>

                <CustomDialog
                    isOpen={isArchiveSingleOpen}
                    onClose={handleDialogClose}
                    icon={faTrash}
                    iconBackgroundColor="#ff1100"
                    title={'Delete Ticket'}
                    content={'Are you sure you want to delete this ticket?'}
                    button1Text={'No'}
                    button2Text={'Yes'}
                    Button1={() => {
                        setArchiveSingleOpen(false);
                    }}
                    Button2={() => {
                        setArchiveSingleOpen(false);
                    }}
                />

                <CustomDialog
                    isOpen={isUnarchiveSingleOpen}
                    onClose={handleDialogClose}
                    icon={faTrash}
                    iconBackgroundColor="#ff1100"
                    title={'Delete Ticket(s)'}
                    content={'Are you sure you want to delete the selected ticket(s)?'}
                    button1Text={'No'}
                    button2Text={'Yes'}
                    Button1={() => {
                        setUnarchiveSingleOpen(false);
                    }}
                    Button2={() => {
                        setUnarchiveSingleOpen(false);
                    }}
                />

                <CustomDrawer
                    isOpen={detailDrawer}
                    onClose={detailDrawerClose}
                    title={isAcceptDrawer ? 'Tickets' : !isNextTicket ? isStoredTicketID : 'T00877'}
                    subTitle={
                        isAcceptDrawer ? 'Bulk Review' : !isNextTicket ? isTicketType : 'Travel Expense'
                    }
                    drawerWidth={1400}
                    actionButton={
                        <>
                            {!isAcceptDrawer ? (
                                <>
                                    <Button
                                        onClick={() => {
                                            detailDrawerClose();
                                        }}
                                        variant="text"
                                        sx={{color: 'inherit'}}
                                    >
                                        Cancel
                                    </Button>
                                    <CustomGroupButton
                                        buttonText="Reject"
                                        buttonColor="error"
                                        buttonVariant="contained"
                                        onButtonClick={() => {
                                            detailDrawerClose();
                                            showSnackbar('error', 'Ticket rejected successfully	');
                                            console.log('Reject');
                                        }}
                                        menuItems={[
                                            {
                                                title: 'Reject & Proceed to Next',
                                                onClick: () => {
                                                    setTableLoading(true);
                                                    setNextTicket(!isNextTicket);
                                                    setTimeout(() => {
                                                        showSnackbar('error', 'Ticket rejected successfully	');
                                                    }, 2000);
                                                    setTimeout(() => {
                                                        setTableLoading(false);
                                                    }, 1000);
                                                    // detailDrawerClose();
                                                    // console.log('Hello Rejected');
                                                },
                                            },
                                        ]}
                                    />
                                    <CustomGroupButton
                                        buttonText="Accept"
                                        buttonColor="success"
                                        buttonVariant="contained"
                                        onButtonClick={() => {
                                            detailDrawerClose();
                                            showSnackbar('success', 'Ticket approved successfully	');
                                            console.log('Accept');
                                        }}
                                        menuItems={[
                                            {
                                                title: 'Accept & Proceed to Next',
                                                onClick: () => {
                                                    setTableLoading(true);
                                                    setNextTicket(!isNextTicket);
                                                    setTimeout(() => {
                                                        showSnackbar('success', 'Ticket approved successfully	');
                                                    }, 2000);
                                                    setTimeout(() => {
                                                        setTableLoading(false);
                                                    }, 1000);
                                                    // detailDrawerClose();
                                                    // console.log('Hello Rejected');
                                                },
                                            },
                                        ]}
                                    />
                                </>
                            ) : (
                                <>
                                    <Button
                                        onClick={() => {
                                            detailDrawerClose();
                                            setAcceptDrawer(false);
                                        }}
                                        variant="text"
                                        sx={{color: 'inherit'}}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        color={isDrawerButton === 'Accept' ? 'success' : 'error'}
                                        onClick={() => {
                                            setRowSelectionModel(false);
                                            detailDrawerClose();
                                            showSnackbar(
                                                isDrawerButton === 'Accept' ? 'success' : 'error',
                                                isDrawerButton === 'Accept'
                                                    ? 'Selected ticket(s) have been approved!'
                                                    : 'Selected ticket(s) have been rejected!'
                                            );
                                            setAcceptDrawer(false);
                                            setDrawerButton('');
                                            setSelectedRows([]);
                                        }}
                                        variant="contained"
                                    >
                                        {isDrawerButton}
                                    </Button>
                                </>
                            )}
                        </>
                    }
                    content={
                        <Grid
                            container
                            spacing={2}
                            height={'calc(100vh - 104px)'}
                            sx={{marginX: 'auto'}}
                        >
                            <Grid
                                lg={6}
                                xl={6}
                                md={6}
                                xs={6}
                                // sx={{ backgroundColor: 'lightCoral' }}
                            >
                                {!isAcceptDrawer ? (
                                    <>
                                        <Box sx={{borderBottom: 1, borderColor: 'divider', px: 2, ml: '-16px'}}>
                                            <Tabs
                                                value={value}
                                                onChange={handleChange}
                                                aria-label="basic tabs example"
                                            >
                                                <Tab
                                                    label="Summary"
                                                    {...a11yProps(0)}
                                                />
                                                <Tab
                                                    label="Media"
                                                    {...a11yProps(1)}
                                                />
                                                <Tab
                                                    label="Comments"
                                                    {...a11yProps(2)}
                                                />
                                                <Tab
                                                    label="Activity Log"
                                                    {...a11yProps(3)}
                                                />
                                            </Tabs>
                                        </Box>
                                        <CustomTabPanel
                                            value={value}
                                            index={0}
                                        >
                                            <Box sx={{maxHeight: 'calc(100vh - 196px)', mt: '16px'}}>
                                                {!isNextTicket && (
                                                    <Table>
                                                        {isTableLoading ? (
                                                            <Skeleton
                                                                animation="wave"
                                                                variant="rounded"
                                                                sx={{height: '700px'}}
                                                            />
                                                        ) : (
                                                            <TableBody>
                                                                <TableRow
                                                                    sx={{
                                                                        borderBottom: 1,
                                                                        borderColor: 'divider',
                                                                        paddingTop: '24px',
                                                                    }}
                                                                >
                                                                    <TableCell>
                                                                        <Typography
                                                                            variant="body2">Workflow</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">{isWorkflowType}</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Project</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography variant="subtitle2">5G RAN
                                                                            Deployment</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography
                                                                            variant="body2">Location</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">FL04A</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography
                                                                            variant="body2">Assignee(s)</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Stack
                                                                            direction="row"
                                                                            alignItems="center"
                                                                            gap={1}
                                                                        >
                                                                            <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                gap={1}
                                                                            >
                                                                                <Tooltip title={'David Taylor'}>
                                                                                    <Avatar
                                                                                        sx={{
                                                                                            width: '28px',
                                                                                            height: '28px',
                                                                                            backgroundColor: '#A2E5FF',
                                                                                        }}
                                                                                        {...stringAvatar('David Taylor')}
                                                                                    />
                                                                                </Tooltip>
                                                                                <Tooltip title={'Olivia Thomas'}>
                                                                                    <Avatar
                                                                                        sx={{
                                                                                            width: '28px',
                                                                                            height: '28px',
                                                                                            backgroundColor: '#F2D0FF',
                                                                                        }}
                                                                                        {...stringAvatar('Olivia Thomas')}
                                                                                    />
                                                                                </Tooltip>
                                                                            </Stack>
                                                                        </Stack>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography
                                                                            variant="body2">Priority</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">High</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Created
                                                                            Date</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">15/09/2024</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Planned
                                                                            Date</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">16/09/2024</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Completion
                                                                            Date</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">16/09/2024</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Total
                                                                            Duration</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography variant="subtitle2">1d
                                                                            20m</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Completion
                                                                            Time</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography variant="subtitle2">5h
                                                                            40m</Typography>
                                                                    </TableCell>
                                                                </TableRow>

                                                                {/* <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Created Date</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">13/09/2024</Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Created By</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Avatar
                                    sx={{
                                      width: '28px',
                                      height: '28px',
                                      backgroundColor: '#BDFFDE',
                                    }}
                                    {...stringAvatar('Eva Wilson')}
                                  />
                                  <Typography variant="subtitle2">Eva Wilson</Typography>
                                </Stack>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Visit Purpose</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">
                                  Safety site inspection visit - ALU159
                                </Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Employee(s)</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Avatar
                                    sx={{
                                      width: '28px',
                                      height: '28px',
                                      backgroundColor: '#BEDEFF',
                                    }}
                                    {...stringAvatar('David Taylor')}
                                  />
                                  <Typography variant="subtitle2">David Taylor</Typography>
                                </Stack>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Vehicle</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">GHT - 8670 | Ford F150</Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Driver</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Avatar
                                    sx={{
                                      width: '28px',
                                      height: '28px',
                                      backgroundColor: '#F2D0FF',
                                    }}
                                    {...stringAvatar('Ross Pearson')}
                                  />
                                  <Typography variant="subtitle2">Ross Pearson</Typography>
                                </Stack>
                              </TableCell>
                            </TableRow> */}
                                                            </TableBody>
                                                        )}
                                                    </Table>
                                                )}
                                                {isNextTicket && (
                                                    <Table>
                                                        {isTableLoading ? (
                                                            <Skeleton
                                                                animation="wave"
                                                                variant="rounded"
                                                                sx={{height: '700px'}}
                                                            />
                                                        ) : (
                                                            <TableBody>
                                                                <TableRow
                                                                    sx={{
                                                                        borderBottom: 1,
                                                                        borderColor: 'divider',
                                                                        paddingTop: '24px',
                                                                    }}
                                                                >
                                                                    <TableCell>
                                                                        <Typography
                                                                            variant="body2">Workflow</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography variant="subtitle2">Operational
                                                                            Visit</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Project</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography variant="subtitle2">
                                                                            Built to Suit Towers
                                                                        </Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography
                                                                            variant="body2">Location</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">GA01A</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography
                                                                            variant="body2">Assignee(s)</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Stack
                                                                            direction="row"
                                                                            alignItems="center"
                                                                            gap={1}
                                                                        >
                                                                            <Avatar
                                                                                sx={{
                                                                                    width: '28px',
                                                                                    height: '28px',
                                                                                    backgroundColor: '#F2D0FF',
                                                                                }}
                                                                                {...stringAvatar('Sara Miller')}
                                                                            />
                                                                            {/* <Typography variant="subtitle2">Sara Miller</Typography> */}
                                                                        </Stack>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography
                                                                            variant="body2">Priority</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">Medium</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Created
                                                                            Date</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">15/09/2024</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Planned
                                                                            Date</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">16/09/2024</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Completion
                                                                            Date</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography
                                                                            variant="subtitle2">16/09/2024</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Total
                                                                            Duration</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography variant="subtitle2">1d
                                                                            20m</Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                                <TableRow
                                                                    sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                                    <TableCell>
                                                                        <Typography variant="body2">Completion
                                                                            Time</Typography>
                                                                    </TableCell>
                                                                    <TableCell colSpan={2}>
                                                                        <Typography variant="subtitle2">5h
                                                                            40m</Typography>
                                                                    </TableCell>
                                                                </TableRow>

                                                                {/* <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Start Date & Time</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">18/09/2024 - 11:00 AM</Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">End Date & Time</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">224/09/2024 - 2:30 PM</Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Travel From</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">Austin</Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Travel To</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">San Antonio</Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Created Date</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">16/09/2024</Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Created By</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Avatar
                                    sx={{
                                      width: '28px',
                                      height: '28px',
                                      backgroundColor: '#BDFFDE',
                                    }}
                                    {...stringAvatar('Simon Moore')}
                                  />
                                  <Typography variant="subtitle2">Simon Moore</Typography>
                                </Stack>
                              </TableCell>
                            </TableRow> */}
                                                            </TableBody>
                                                        )}
                                                    </Table>
                                                )}
                                            </Box>
                                        </CustomTabPanel>
                                        <CustomTabPanel
                                            value={value}
                                            index={1}
                                        >
                                            <Box sx={{maxHeight: 'calc(100vh - 196px)', mt: '16px'}}>
                                                <Grid container>
                                                    <Grid lg={12}>
                                                        <Stack
                                                            direction="row"
                                                            spacing={1.5}
                                                            mb={2}
                                                        >
                                                            <Chip
                                                                label="All"
                                                                style={{
                                                                    backgroundColor: selectedChip === 'All' ? '#6366F1' : '',
                                                                    color: selectedChip === 'All' ? 'white' : '',
                                                                }}
                                                                onClick={(e) => {
                                                                    handleChipClick('All');
                                                                }}
                                                            />
                                                            <Chip
                                                                label="Documents"
                                                                style={{
                                                                    backgroundColor:
                                                                        selectedChip === 'Form Document' ? '#6366F1' : '',
                                                                    color: selectedChip === 'Form Document' ? 'white' : '',
                                                                }}
                                                                onClick={(e) => {
                                                                    handleChipClick('Form Document');
                                                                }}
                                                            />
                                                            <Chip
                                                                label="Images"
                                                                style={{
                                                                    backgroundColor: selectedChip === 'Image' ? '#6366F1' : '',
                                                                    color: selectedChip === 'Image' ? 'white' : '',
                                                                }}
                                                                onClick={(e) => {
                                                                    handleChipClick('Image');
                                                                }}
                                                            />
                                                            <Chip
                                                                label="Videos"
                                                                style={{
                                                                    backgroundColor: selectedChip === 'Video' ? '#6366F1' : '',
                                                                    color: selectedChip === 'Video' ? 'white' : '',
                                                                }}
                                                                onClick={(e) => {
                                                                    handleChipClick('Video');
                                                                }}
                                                            />
                                                        </Stack>
                                                    </Grid>
                                                </Grid>
                                                <div style={{height: 'calc(100vh - 212px)', margin: '0px'}}>
                                                    <StyledDataGrid
                                                        rows={filteredData}
                                                        columns={docColumns}
                                                        density={density}
                                                        onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                                                        sx={dataGridStylesDrawerMediaView}
                                                        getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                                                        disableRowSelectionOnClick
                                                        disableVirtualization
                                                        checkboxSelection
                                                        slots={{
                                                            toolbar: CustomToolbarDrawer,
                                                            noRowsOverlay:
                                                                selectedChip === 'Video'
                                                                    ? CustomNoVideoOverlay
                                                                    : selectedChip === 'Form Document'
                                                                        ? CustomNoDocumentOverlay
                                                                        : CustomNoMediaOverlay,
                                                        }}
                                                        slotProps={{
                                                            panel: {
                                                                anchorEl: drawerFilterButtonEl,
                                                                placement: 'bottom',
                                                                // ...(isFilterActive === true && {
                                                                //   placement: 'bottom-end',
                                                                // }),
                                                            },
                                                            toolbar: {
                                                                setDrawerFilterButtonEl,
                                                                setFilterActive,
                                                                showViewButton: true,
                                                                showCreateButton: false,
                                                                showColumnsButton: false,
                                                                showDensitySelector: false,
                                                                showExportButton: false,
                                                                showTrashButton: false,
                                                                showDownloadButton: true,
                                                                showEllipsisMenuButton: false,
                                                                showFilterButton: false,
                                                                menuItems: [
                                                                    {
                                                                        text: 'Download All',
                                                                        onClick: () => {
                                                                            console.log('Change Region');
                                                                            handleClose();
                                                                        },
                                                                    },
                                                                ],
                                                                RowSelectionModel: rowSelectionModel,
                                                            } as any,
                                                            columnsPanel: {
                                                                sx: {
                                                                    [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                                                        {
                                                                            display: 'none',
                                                                        },
                                                                },
                                                            },
                                                        }}
                                                        onRowSelectionModelChange={(newRowSelectionModel) => {
                                                            {
                                                                newRowSelectionModel.length > 0
                                                                    ? setRowSelectionModel(true)
                                                                    : setRowSelectionModel(false);
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            </Box>
                                        </CustomTabPanel>
                                        <CustomTabPanel
                                            value={value}
                                            index={2}
                                        >
                                            <Scrollbar
                                                sx={{
                                                    maxHeight: 'calc(100vh - 370px)',
                                                    minHeight: 'calc(100vh - 370px)',
                                                    mt: '16px',
                                                }}
                                            >
                                                <Typography
                                                    variant="subtitle2"
                                                    sx={{
                                                        color: (theme) => theme.palette.grey[500],
                                                        mb: 3,
                                                        textTransform: 'uppercase',
                                                    }}
                                                >
                                                    16/09/2024
                                                </Typography>
                                                <Stack
                                                    alignItems="flex-start"
                                                    direction="row"
                                                    spacing={2}
                                                >
                                                    <Avatar src="">EW</Avatar>
                                                    <Stack
                                                        spacing={1}
                                                        sx={{
                                                            backgroundColor: (theme) =>
                                                                theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                                                            borderRadius: 1,
                                                            flexGrow: 1,
                                                            p: 2,
                                                        }}
                                                    >
                                                        <Stack
                                                            alignItems="center"
                                                            direction="row"
                                                            spacing={1}
                                                        >
                                                            <Link
                                                                color="text.primary"
                                                                href="#"
                                                                variant="subtitle2"
                                                            >
                                                                Eva Wilson
                                                            </Link>
                                                            <Box sx={{flexGrow: 1}}/>
                                                            <Typography
                                                                color="text.secondary"
                                                                variant="caption"
                                                            >
                                                                03:37 PM
                                                            </Typography>
                                                        </Stack>
                                                        <Typography variant="body2">
                                                            Battery Manufacturer information is missing and needs to be
                                                            updated in
                                                            the report. Please ensure that all equipment specifications
                                                            are
                                                            complete.
                                                        </Typography>
                                                    </Stack>
                                                </Stack>
                                                <Typography
                                                    variant="subtitle2"
                                                    sx={{
                                                        color: (theme) => theme.palette.grey[500],
                                                        my: 3,
                                                        textTransform: 'uppercase',
                                                    }}
                                                >
                                                    16/09/2024
                                                </Typography>
                                                <Stack
                                                    alignItems="flex-start"
                                                    direction="row"
                                                    spacing={2}
                                                >
                                                    <Avatar src="">DT</Avatar>
                                                    <Stack
                                                        spacing={1}
                                                        sx={{
                                                            backgroundColor: (theme) =>
                                                                theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                                                            borderRadius: 1,
                                                            flexGrow: 1,
                                                            p: 2,
                                                        }}
                                                    >
                                                        <Stack
                                                            alignItems="center"
                                                            direction="row"
                                                            spacing={1}
                                                        >
                                                            <Link
                                                                color="text.primary"
                                                                href="#"
                                                                variant="subtitle2"
                                                            >
                                                                David Taylor
                                                            </Link>
                                                            <Box sx={{flexGrow: 1}}/>
                                                            <Typography
                                                                color="text.secondary"
                                                                variant="caption"
                                                            >
                                                                02:45 PM
                                                            </Typography>
                                                        </Stack>
                                                        <Typography variant="body2">
                                                            Filter cleaning has been completed, and the status has been
                                                            updated to
                                                            &apos;Corrected&apos;. All components are now functioning as
                                                            expected.
                                                        </Typography>
                                                    </Stack>
                                                </Stack>
                                                <Typography
                                                    variant="subtitle2"
                                                    sx={{
                                                        color: (theme) => theme.palette.grey[500],
                                                        my: 3,
                                                        textTransform: 'uppercase',
                                                    }}
                                                >
                                                    15/09/2024
                                                </Typography>
                                                <Stack
                                                    alignItems="flex-start"
                                                    direction="row"
                                                    spacing={2}
                                                >
                                                    <Avatar src="">EW</Avatar>
                                                    <Stack
                                                        spacing={1}
                                                        sx={{
                                                            backgroundColor: (theme) =>
                                                                theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                                                            borderRadius: 1,
                                                            flexGrow: 1,
                                                            p: 2,
                                                        }}
                                                    >
                                                        <Stack
                                                            alignItems="center"
                                                            direction="row"
                                                            spacing={1}
                                                        >
                                                            <Link
                                                                color="text.primary"
                                                                href="#"
                                                                variant="subtitle2"
                                                            >
                                                                Eva Wilson
                                                            </Link>
                                                            <Box sx={{flexGrow: 1}}/>
                                                            <Typography
                                                                color="text.secondary"
                                                                variant="caption"
                                                            >
                                                                06:58 PM
                                                            </Typography>
                                                        </Stack>
                                                        <Typography variant="body2">
                                                            Ensure the maintenance covers antennas, base stations, and
                                                            the power
                                                            system. Please document all findings and actions taken.
                                                        </Typography>
                                                    </Stack>
                                                </Stack>
                                            </Scrollbar>
                                            <Stack
                                                alignItems="flex-start"
                                                direction="row"
                                                spacing={2}
                                                mt={3}
                                            >
                                                <Avatar
                                                    src=""
                                                    sx={{
                                                        height: 40,
                                                        width: 40,
                                                    }}
                                                >
                                                    DT
                                                </Avatar>
                                                <Stack
                                                    spacing={3}
                                                    sx={{flexGrow: 1}}
                                                >
                                                    <TextField
                                                        fullWidth
                                                        multiline
                                                        placeholder="Type your Comment"
                                                        rows={3}
                                                        variant="outlined"
                                                    />
                                                    <Stack
                                                        alignItems="center"
                                                        direction="row"
                                                        justifyContent="space-between"
                                                        spacing={3}
                                                    >
                                                        <div>
                                                            <Button variant="contained">Send</Button>
                                                        </div>
                                                    </Stack>
                                                </Stack>
                                            </Stack>
                                        </CustomTabPanel>
                                        <CustomTabPanel
                                            value={value}
                                            index={3}
                                        >
                                            <div style={{height: 'calc(100vh - 172px)', margin: '16px 0px  0px -16px'}}>
                                                <StyledDataGrid
                                                    rows={ActivityApprovalsRowsData}
                                                    columns={columnsActivity}
                                                    density={density}
                                                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                                                    sx={dataGridStylesDrawerListView}
                                                    getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                                                    disableRowSelectionOnClick
                                                    disableVirtualization
                                                    slots={{
                                                        toolbar: CustomToolbarDrawer,
                                                    }}
                                                    slotProps={{
                                                        panel: {
                                                            anchorEl: drawerFilterButtonEl,
                                                            placement: 'bottom',
                                                            // ...(isFilterActive === true && {
                                                            //   placement: 'bottom-end',
                                                            // }),
                                                        },
                                                        toolbar: {
                                                            setDrawerFilterButtonEl,
                                                            setFilterActive,
                                                            showViewButton: true,
                                                            showCreateButton: false,
                                                            showColumnsButton: false,
                                                            showFilterButton: false,
                                                            buttonText: 'Create',
                                                        } as any,
                                                        columnsPanel: {
                                                            sx: {
                                                                [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                                                    {
                                                                        display: 'none',
                                                                    },
                                                            },
                                                        },
                                                    }}
                                                />
                                            </div>
                                        </CustomTabPanel>
                                    </>
                                ) : (
                                    <>
                                        <div style={{height: 'calc(100vh - 124px)', margin: '16px 0px  0px -16px'}}>
                                            <StyledDataGrid
                                                rows={rowsApprovalAccepted}
                                                columns={columnsApprovalAccepted}
                                                density={density}
                                                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                                                sx={dataGridStylesDrawerListView}
                                                getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                                                disableRowSelectionOnClick
                                                disableVirtualization
                                                checkboxSelection
                                                slots={{
                                                    toolbar: CustomToolbarDrawer,
                                                }}
                                                slotProps={{
                                                    panel: {
                                                        anchorEl: drawerFilterButtonEl,
                                                        placement: 'bottom',
                                                    },
                                                    toolbar: {
                                                        setDrawerFilterButtonEl,
                                                        setFilterActive,
                                                        showViewButton: true,
                                                        showCreateButton: false,
                                                        showColumnsButton: false,
                                                        buttonText: 'Create',
                                                        showDensitySelector: false,
                                                        showExportButton: false,
                                                        showFilterButton: false,
                                                    } as any,
                                                    columnsPanel: {
                                                        sx: {
                                                            [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                                                {
                                                                    display: 'none',
                                                                },
                                                        },
                                                    },
                                                }}
                                            />
                                        </div>
                                    </>
                                )}
                            </Grid>
                            <Grid
                                lg={6}
                                xl={6}
                                md={6}
                                xs={6}
                                sx={{borderLeft: '1px solid #EFEFEF'}}
                            >
                                <Box sx={{borderBottom: 1, borderColor: 'divider', px: 2, ml: '0px'}}>
                                    <Stack mb={1}>
                                        <Typography sx={{fontSize: '16px', fontWeight: 500}}>Add Comment</Typography>
                                        <Typography variant="body2">
                                            Tag a user, reference a specific question, or add a custom label to your
                                            comment
                                        </Typography>
                                    </Stack>
                                </Box>
                                <Box sx={{p: 2}}>
                                    <Stack
                                        direction="row"
                                        gap={1.5}
                                    >
                                        <Chip
                                            label="# Tags"
                                            style={{
                                                backgroundColor: 'rgba(247, 144, 9, 0.12)',
                                                color: '#B54708',
                                            }}
                                            onClick={(e) => {
                                                handleChipClick('All');
                                            }}
                                        />
                                        <Chip
                                            label="@ Mentions"
                                            style={{
                                                backgroundColor: 'rgba(254, 228, 226, 1)',
                                                color: '#B42318',
                                            }}
                                            onClick={(e) => {
                                                handleChipClick('All');
                                            }}
                                        />
                                        <Chip
                                            label="? Questions"
                                            style={{
                                                backgroundColor: 'rgba(220, 226, 255, 1)',
                                                color: '#6366F1',
                                            }}
                                            onClick={(e) => {
                                                handleChipClick('All');
                                            }}
                                        />
                                    </Stack>
                                </Box>
                                <Box sx={{px: 2}}>
                                    {isDrawerButton !== 'Accept' && isDrawerButton !== 'Reject' && (
                                        <TextField
                                            fullWidth
                                            multiline
                                            label="Comments"
                                            // placeholder="Summary"
                                            rows={26}
                                        />
                                    )}
                                    {isDrawerButton === 'Accept' && (
                                        <Box
                                            sx={{
                                                padding: '10px',
                                                border: '1px solid #ccc',
                                                borderRadius: '12px',
                                                height: 'calc(100vh - 240px)',
                                            }}
                                        >
                                            <Typography>
                                                Verified that the{' '}
                                                <Chip
                                                    label="Battery Test Result"
                                                    sx={{
                                                        backgroundColor: 'rgba(220, 226, 255, 1)',
                                                        color: '#6366F1',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />{' '}
                                                and{' '}
                                                <Chip
                                                    label="Battery Health"
                                                    sx={{
                                                        backgroundColor: 'rgba(247, 144, 9, 0.12)',
                                                        color: '#B54708',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />{' '}
                                                are within acceptable ranges and that the manufacturer&apos;s
                                                documentation
                                                and the{' '}
                                                <Chip
                                                    label="Battery Test Date"
                                                    sx={{
                                                        backgroundColor: 'rgba(220, 226, 255, 1)',
                                                        color: '#6366F1',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />{' '}
                                                aligns with our maintenance schedule. Hence, Approved.
                                            </Typography>
                                        </Box>
                                    )}

                                    {isDrawerButton === 'Reject' && (
                                        <Box
                                            sx={{
                                                padding: '10px',
                                                border: '1px solid #ccc',
                                                borderRadius: '12px',
                                                height: 'calc(100vh - 240px)',
                                            }}
                                        >
                                            <Typography>
                                                <Chip
                                                    label="Battery Test Result"
                                                    sx={{
                                                        backgroundColor: 'rgba(220, 226, 255, 1)',
                                                        color: '#6366F1',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />{' '}
                                                indicate that the{' '}
                                                <Chip
                                                    label="Battery Health"
                                                    sx={{
                                                        backgroundColor: 'rgba(247, 144, 9, 0.12)',
                                                        color: '#B54708',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />{' '}
                                                Battery Health is significantly below acceptable thresholds.
                                                Additionally,
                                                the{' '}
                                                <Chip
                                                    label="Battery Condition"
                                                    sx={{
                                                        backgroundColor: 'rgba(247, 144, 9, 0.12)',
                                                        color: '#B54708',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />{' '}
                                                is poor, showing signs of degradation that compromise its reliability
                                                and
                                                performance. Based on these factors, the battery does not meet the
                                                required
                                                standards for operation. Hence, rejecting the ticket{' '}
                                                <Chip
                                                    label="Alice Spencer"
                                                    sx={{
                                                        backgroundColor: 'rgba(240, 68, 56, 0.2)',
                                                        color: '#f04438',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />
                                                {'  '}
                                                <Chip
                                                    label="Eva Willson"
                                                    sx={{
                                                        backgroundColor: 'rgba(240, 68, 56, 0.2)',
                                                        color: '#f04438',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />
                                                {'  '}
                                                <Chip
                                                    label="Mark Cooper"
                                                    sx={{
                                                        backgroundColor: 'rgba(240, 68, 56, 0.2)',
                                                        color: '#f04438',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />
                                                {'  '}
                                                <Chip
                                                    label="David Taylor"
                                                    sx={{
                                                        backgroundColor: 'rgba(240, 68, 56, 0.2)',
                                                        color: '#f04438',
                                                        fontSize: '12px',
                                                        marginRight: '5px',
                                                    }}
                                                />
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Grid>
                        </Grid>
                    }
                />

                <CustomDrawer
                    isOpen={isTicketDetailDrawer}
                    onClose={TicketDetailDrawerClose}
                    title={'T00585'}
                    subTitle={'Maintenance'}
                    drawerWidth={750}
                    actionButton={
                        <>
                            <SvgIcon
                                fontSize="small"
                                sx={{width: '18px', cursor: 'pointer', color: '#6C737F'}}
                                onClick={() => {
                                    TicketDetailDrawerClose();
                                }}
                            >
                                <FontAwesomeIcon icon={faXmark}/>
                            </SvgIcon>
                        </>
                    }
                    content={
                        <Grid
                            container
                            height={'calc(100vh - 128px)'}
                            sx={{marginX: 'auto'}}
                        >
                            <Grid
                                lg={12}
                                xl={12}
                                md={12}
                                xs={12}
                            >
                                <>
                                    <Box
                                        sx={{borderBottom: 1, borderColor: 'divider', px: 2, ml: '-16px', mt: '-8px'}}
                                    >
                                        <Tabs
                                            value={value}
                                            onChange={handleChange}
                                            aria-label="basic tabs example"
                                        >
                                            <Tab
                                                label="Summary"
                                                {...a11yProps(0)}
                                            />
                                            <Tab
                                                label="Media"
                                                {...a11yProps(1)}
                                            />
                                            <Tab
                                                label="Comments"
                                                {...a11yProps(2)}
                                            />
                                            <Tab
                                                label="Activity Log"
                                                {...a11yProps(3)}
                                            />
                                        </Tabs>
                                    </Box>
                                    <CustomTabPanel
                                        value={value}
                                        index={0}
                                    >
                                        <Box sx={{maxHeight: 'calc(100vh - 196px)', mt: '16px'}}>
                                            <Table>
                                                <TableBody>
                                                    <TableRow
                                                        sx={{
                                                            borderBottom: 1,
                                                            borderColor: 'divider',
                                                            paddingTop: '24px'
                                                        }}
                                                    >
                                                        <TableCell>
                                                            <Typography variant="body2">Workflow</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Typography
                                                                variant="subtitle2">{isWorkflowType}</Typography>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                        <TableCell>
                                                            <Typography variant="body2">Project</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Typography variant="subtitle2">5G RAN
                                                                Deployment</Typography>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                        <TableCell>
                                                            <Typography variant="body2">Location</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Typography variant="subtitle2">FL04A</Typography>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                        <TableCell>
                                                            <Typography variant="body2">Assignee(s)</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Stack
                                                                direction="row"
                                                                alignItems="center"
                                                                gap={1}
                                                            >
                                                                <Stack
                                                                    direction="row"
                                                                    alignItems="center"
                                                                    gap={1}
                                                                >
                                                                    <Tooltip title={'David Taylor'}>
                                                                        <Avatar
                                                                            sx={{
                                                                                width: '28px',
                                                                                height: '28px',
                                                                                backgroundColor: '#A2E5FF',
                                                                            }}
                                                                            {...stringAvatar('David Taylor')}
                                                                        />
                                                                    </Tooltip>
                                                                    <Tooltip title={'Olivia Thomas'}>
                                                                        <Avatar
                                                                            sx={{
                                                                                width: '28px',
                                                                                height: '28px',
                                                                                backgroundColor: '#F2D0FF',
                                                                            }}
                                                                            {...stringAvatar('Olivia Thomas')}
                                                                        />
                                                                    </Tooltip>
                                                                </Stack>
                                                            </Stack>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                        <TableCell>
                                                            <Typography variant="body2">Priority</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Typography variant="subtitle2">High</Typography>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                        <TableCell>
                                                            <Typography variant="body2">Created Date</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Typography variant="subtitle2">15/09/2024</Typography>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                        <TableCell>
                                                            <Typography variant="body2">Planned Date</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Typography variant="subtitle2">16/09/2024</Typography>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                        <TableCell>
                                                            <Typography variant="body2">Completion Date</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Typography variant="subtitle2">16/09/2024</Typography>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                        <TableCell>
                                                            <Typography variant="body2">Total Duration</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Typography variant="subtitle2">1d 20m</Typography>
                                                        </TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{borderBottom: 1, borderColor: 'divider'}}>
                                                        <TableCell>
                                                            <Typography variant="body2">Completion Time</Typography>
                                                        </TableCell>
                                                        <TableCell colSpan={2}>
                                                            <Typography variant="subtitle2">5h 40m</Typography>
                                                        </TableCell>
                                                    </TableRow>

                                                    {/* <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Created Date</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">13/09/2024</Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Created By</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Avatar
                                    sx={{
                                      width: '28px',
                                      height: '28px',
                                      backgroundColor: '#BDFFDE',
                                    }}
                                    {...stringAvatar('Eva Wilson')}
                                  />
                                  <Typography variant="subtitle2">Eva Wilson</Typography>
                                </Stack>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Visit Purpose</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">
                                  Safety site inspection visit - ALU159
                                </Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Employee(s)</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Avatar
                                    sx={{
                                      width: '28px',
                                      height: '28px',
                                      backgroundColor: '#BEDEFF',
                                    }}
                                    {...stringAvatar('David Taylor')}
                                  />
                                  <Typography variant="subtitle2">David Taylor</Typography>
                                </Stack>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Vehicle</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Typography variant="subtitle2">GHT - 8670 | Ford F150</Typography>
                              </TableCell>
                            </TableRow>
                            <TableRow sx={{ borderBottom: 1, borderColor: 'divider' }}>
                              <TableCell>
                                <Typography variant="body2">Driver</Typography>
                              </TableCell>
                              <TableCell colSpan={2}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Avatar
                                    sx={{
                                      width: '28px',
                                      height: '28px',
                                      backgroundColor: '#F2D0FF',
                                    }}
                                    {...stringAvatar('Ross Pearson')}
                                  />
                                  <Typography variant="subtitle2">Ross Pearson</Typography>
                                </Stack>
                              </TableCell>
                            </TableRow> */}
                                                </TableBody>
                                            </Table>
                                        </Box>
                                    </CustomTabPanel>
                                    <CustomTabPanel
                                        value={value}
                                        index={1}
                                    >
                                        <Box sx={{maxHeight: 'calc(100vh - 196px)', mt: '16px'}}>
                                            <Grid container>
                                                <Grid lg={12}>
                                                    <Stack
                                                        direction="row"
                                                        spacing={1.5}
                                                        mb={2}
                                                    >
                                                        <Chip
                                                            label="All"
                                                            style={{
                                                                backgroundColor: selectedChip === 'All' ? '#6366F1' : '',
                                                                color: selectedChip === 'All' ? 'white' : '',
                                                            }}
                                                            onClick={(e) => {
                                                                handleChipClick('All');
                                                            }}
                                                        />
                                                        <Chip
                                                            label="Documents"
                                                            style={{
                                                                backgroundColor: selectedChip === 'Form Document' ? '#6366F1' : '',
                                                                color: selectedChip === 'Form Document' ? 'white' : '',
                                                            }}
                                                            onClick={(e) => {
                                                                handleChipClick('Form Document');
                                                            }}
                                                        />
                                                        <Chip
                                                            label="Images"
                                                            style={{
                                                                backgroundColor: selectedChip === 'Image' ? '#6366F1' : '',
                                                                color: selectedChip === 'Image' ? 'white' : '',
                                                            }}
                                                            onClick={(e) => {
                                                                handleChipClick('Image');
                                                            }}
                                                        />
                                                        <Chip
                                                            label="Videos"
                                                            style={{
                                                                backgroundColor: selectedChip === 'Video' ? '#6366F1' : '',
                                                                color: selectedChip === 'Video' ? 'white' : '',
                                                            }}
                                                            onClick={(e) => {
                                                                handleChipClick('Video');
                                                            }}
                                                        />
                                                    </Stack>
                                                </Grid>
                                            </Grid>
                                            <div style={{height: 'calc(100vh - 212px)', margin: '0px'}}>
                                                <StyledDataGrid
                                                    rows={filteredData}
                                                    columns={docColumns}
                                                    density={density}
                                                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                                                    sx={dataGridStylesDrawerMediaView}
                                                    getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                                                    disableRowSelectionOnClick
                                                    disableVirtualization
                                                    checkboxSelection
                                                    slots={{
                                                        toolbar: CustomToolbarDrawer,
                                                    }}
                                                    slotProps={{
                                                        panel: {
                                                            anchorEl: drawerFilterButtonEl,
                                                            placement: 'bottom',
                                                            // ...(isFilterActive === true && {
                                                            //   placement: 'bottom-end',
                                                            // }),
                                                        },
                                                        toolbar: {
                                                            setDrawerFilterButtonEl,
                                                            setFilterActive,
                                                            showViewButton: true,
                                                            showCreateButton: false,
                                                            showColumnsButton: false,
                                                            showDensitySelector: false,
                                                            showExportButton: false,
                                                            showTrashButton: false,
                                                            showDownloadButton: true,
                                                            showEllipsisMenuButton: false,
                                                            menuItems: [
                                                                {
                                                                    text: 'Download All',
                                                                    onClick: () => {
                                                                        console.log('Change Region');
                                                                        handleClose();
                                                                    },
                                                                },
                                                            ],
                                                            RowSelectionModel: rowSelectionModel,
                                                        } as any,
                                                        columnsPanel: {
                                                            sx: {
                                                                [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                                                    {
                                                                        display: 'none',
                                                                    },
                                                            },
                                                        },
                                                    }}
                                                    onRowSelectionModelChange={(newRowSelectionModel) => {
                                                        {
                                                            newRowSelectionModel.length > 0
                                                                ? setRowSelectionModel(true)
                                                                : setRowSelectionModel(false);
                                                        }
                                                    }}
                                                />
                                            </div>
                                        </Box>
                                    </CustomTabPanel>
                                    <CustomTabPanel
                                        value={value}
                                        index={2}
                                    >
                                        <Scrollbar
                                            sx={{
                                                maxHeight: 'calc(100vh - 370px)',
                                                minHeight: 'calc(100vh - 370px)',
                                                mt: '16px',
                                            }}
                                        >
                                            <Typography
                                                variant="subtitle2"
                                                sx={{
                                                    color: (theme) => theme.palette.grey[500],
                                                    mb: 3,
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                16/09/2024
                                            </Typography>
                                            <Stack
                                                alignItems="flex-start"
                                                direction="row"
                                                spacing={2}
                                            >
                                                <Avatar src="">EW</Avatar>
                                                <Stack
                                                    spacing={1}
                                                    sx={{
                                                        backgroundColor: (theme) =>
                                                            theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                                                        borderRadius: 1,
                                                        flexGrow: 1,
                                                        p: 2,
                                                    }}
                                                >
                                                    <Stack
                                                        alignItems="center"
                                                        direction="row"
                                                        spacing={1}
                                                    >
                                                        <Link
                                                            color="text.primary"
                                                            href="#"
                                                            variant="subtitle2"
                                                        >
                                                            Eva Wilson
                                                        </Link>
                                                        <Box sx={{flexGrow: 1}}/>
                                                        <Typography
                                                            color="text.secondary"
                                                            variant="caption"
                                                        >
                                                            03:37 PM
                                                        </Typography>
                                                    </Stack>
                                                    <Typography variant="body2">
                                                        Battery Manufacturer information is missing and needs to be
                                                        updated in
                                                        the report. Please ensure that all equipment specifications are
                                                        complete.
                                                    </Typography>
                                                </Stack>
                                            </Stack>
                                            <Typography
                                                variant="subtitle2"
                                                sx={{
                                                    color: (theme) => theme.palette.grey[500],
                                                    my: 3,
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                16/09/2024
                                            </Typography>
                                            <Stack
                                                alignItems="flex-start"
                                                direction="row"
                                                spacing={2}
                                            >
                                                <Avatar src="">DT</Avatar>
                                                <Stack
                                                    spacing={1}
                                                    sx={{
                                                        backgroundColor: (theme) =>
                                                            theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                                                        borderRadius: 1,
                                                        flexGrow: 1,
                                                        p: 2,
                                                    }}
                                                >
                                                    <Stack
                                                        alignItems="center"
                                                        direction="row"
                                                        spacing={1}
                                                    >
                                                        <Link
                                                            color="text.primary"
                                                            href="#"
                                                            variant="subtitle2"
                                                        >
                                                            David Taylor
                                                        </Link>
                                                        <Box sx={{flexGrow: 1}}/>
                                                        <Typography
                                                            color="text.secondary"
                                                            variant="caption"
                                                        >
                                                            02:45 PM
                                                        </Typography>
                                                    </Stack>
                                                    <Typography variant="body2">
                                                        Filter cleaning has been completed, and the status has been
                                                        updated to
                                                        &apos;Corrected&apos;. All components are now functioning as
                                                        expected.
                                                    </Typography>
                                                </Stack>
                                            </Stack>
                                            <Typography
                                                variant="subtitle2"
                                                sx={{
                                                    color: (theme) => theme.palette.grey[500],
                                                    my: 3,
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                15/09/2024
                                            </Typography>
                                            <Stack
                                                alignItems="flex-start"
                                                direction="row"
                                                spacing={2}
                                            >
                                                <Avatar src="">EW</Avatar>
                                                <Stack
                                                    spacing={1}
                                                    sx={{
                                                        backgroundColor: (theme) =>
                                                            theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                                                        borderRadius: 1,
                                                        flexGrow: 1,
                                                        p: 2,
                                                    }}
                                                >
                                                    <Stack
                                                        alignItems="center"
                                                        direction="row"
                                                        spacing={1}
                                                    >
                                                        <Link
                                                            color="text.primary"
                                                            href="#"
                                                            variant="subtitle2"
                                                        >
                                                            Eva Wilson
                                                        </Link>
                                                        <Box sx={{flexGrow: 1}}/>
                                                        <Typography
                                                            color="text.secondary"
                                                            variant="caption"
                                                        >
                                                            06:58 PM
                                                        </Typography>
                                                    </Stack>
                                                    <Typography variant="body2">
                                                        Ensure the maintenance covers antennas, base stations, and the
                                                        power
                                                        system. Please document all findings and actions taken.
                                                    </Typography>
                                                </Stack>
                                            </Stack>
                                        </Scrollbar>
                                        <Stack
                                            alignItems="flex-start"
                                            direction="row"
                                            spacing={2}
                                            mt={3}
                                        >
                                            <Avatar
                                                src=""
                                                sx={{
                                                    height: 40,
                                                    width: 40,
                                                }}
                                            >
                                                DT
                                            </Avatar>
                                            <Stack
                                                spacing={3}
                                                sx={{flexGrow: 1}}
                                            >
                                                <TextField
                                                    fullWidth
                                                    multiline
                                                    placeholder="Type your Comment"
                                                    rows={3}
                                                    variant="outlined"
                                                />
                                                <Stack
                                                    alignItems="center"
                                                    direction="row"
                                                    justifyContent="space-between"
                                                    spacing={3}
                                                >
                                                    <div>
                                                        <Button variant="contained">Send</Button>
                                                    </div>
                                                </Stack>
                                            </Stack>
                                        </Stack>
                                    </CustomTabPanel>
                                    <CustomTabPanel
                                        value={value}
                                        index={3}
                                    >
                                        <div style={{height: 'calc(100vh - 172px)', margin: '16px 0px  0px -16px'}}>
                                            <StyledDataGrid
                                                rows={ActivityApprovalsRowsData}
                                                columns={columnsActivity}
                                                density={density}
                                                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                                                sx={dataGridStylesDrawerListView}
                                                getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                                                disableRowSelectionOnClick
                                                disableVirtualization
                                                slots={{
                                                    toolbar: CustomToolbarDrawer,
                                                }}
                                                slotProps={{
                                                    panel: {
                                                        anchorEl: drawerFilterButtonEl,
                                                        placement: 'bottom',
                                                        // ...(isFilterActive === true && {
                                                        //   placement: 'bottom-end',
                                                        // }),
                                                    },
                                                    toolbar: {
                                                        setDrawerFilterButtonEl,
                                                        setFilterActive,
                                                        showViewButton: true,
                                                        showCreateButton: false,
                                                        showColumnsButton: false,
                                                        buttonText: 'Create',
                                                    } as any,
                                                    columnsPanel: {
                                                        sx: {
                                                            [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                                                {
                                                                    display: 'none',
                                                                },
                                                        },
                                                    },
                                                }}
                                            />
                                        </div>
                                    </CustomTabPanel>
                                </>
                            </Grid>
                        </Grid>
                    }
                />

                <AdvancedFiltersPanel
                    ref={advancedFiltersPanelRef}
                    open={openAdvanceFilters}
                    onClose={handleCloseAdvanceFilters}
                    onApplyFilters={handleApplyFilters}
                    filterCategories={filterCategories}
                    onDockChange={handleDockChange}
                    quickFilterLabels={quickFilterLabels}
                    handleDateChange={handleDateChange} // Pass the date change handler
                    appliedFilters={appliedFilters}
                />

                {/* ------------------------- Tickets Edit Drawer ------------------------- */}

                <TicketsEdit
                    title="Tickets"
                    subTiile="T00585"
                    openDrawer={drawerOpen}
                    closeDrawer={handleDrawerClose}
                    drawerWidth={1000}
                />
            </Stack>
        </>
    );
};

export default TicketsApproval;
