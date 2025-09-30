'use client';
import {
    Avatar,
    Badge,
    Box,
    Button,
    Card,
    Chip,
    IconButton,
    Menu,
    MenuItem,
    Stack,
    TextField,
    Skeleton,
    Tooltip,
    styled,
    Select,
    FormControl,
    InputLabel,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
    FilterColumnsArgs,
    GetColumnForNewFilterArgs,
    GridColDef,
    GridDensity,
    GridFilterModel,
    GridLogicOperator
} from '@mui/x-data-grid-pro';
import React, {ElementRef, useCallback, useMemo, useState, useEffect, useRef} from 'react';
import {alpha} from '@mui/system/colorManipulator';
import Grid from '@mui/material/Unstable_Grid2';

import {Scrollbar} from 'src/components/scrollbar';
import {useUI} from 'src/lib/hooks/use-ui';
import {SeverityPill} from 'src/components/severity-pill';
import {paths} from 'src/paths';
import Link from 'next/link';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
    faEllipsisStrokeVertical,
    faArrowsRotate,
    faUsersSlash,
    faUserSlash,
    faTrash,
    faDownload
} from '@fortawesome/pro-light-svg-icons';
import {faUsers, faUser, faPlus} from '@fortawesome/pro-light-svg-icons';
import MuiAccordion, {AccordionProps} from '@mui/material/Accordion';
import MuiAccordionSummary, {AccordionSummaryProps} from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import {useRouter} from 'src/lib/hooks/use-router';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import {useTheme} from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import type {Theme} from '@mui/material/styles/createTheme';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {CustomToolbar} from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {dataGridStylesListView} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
    StyledDataGrid,
    CustomNoResultOverlay,
    CustomNoRowsOverlay,
    convertHexToRGBA,
    formatCustomCompleteDate,
    formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';

// Custom debounce hook for filter operations
const useDebouncedCallback = (callback: Function, delay: number) => {
    const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const callbackRef = useRef(callback);

    // Update callback ref when callback changes
    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    const debouncedCallback = useCallback((...args: any[]) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
            callbackRef.current(...args);
        }, delay);
    }, [delay]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return debouncedCallback;
};

import {Roles} from 'src/providers/auth/jwt/auth-context';
import {useAuth} from 'src/lib/hooks/use-auth';
import {getDynamicData} from 'src/lib/utils/get-dynamic-data';
import {CustomWidgetCard} from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import AdvancedFiltersPanel, {
    AdvancedFiltersPanelRef,
    FilterCategoryMapping,
    QuickFilterType,
    filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import {userApi} from '@/app/api/Users';
import {authApi} from '@/app/api/auth';
import {UserGroupPermissionGuard} from 'src/components/guards/admin-permission-guard';
import {FilterResponseDTO} from '@/types/fiter-shared';
import {UserGridDTO, UserGridResponseDTO, UserStatsWidgetDTO, UserStatus} from '@/types/user';
import dayjs from 'dayjs';
import {GridRenderCellParams} from '@mui/x-data-grid-premium';
import {useAuthStore} from '@/lib/stores/auth-store';
import {dataset} from "@/app/dashboard/user-group/listings/users/data";

const Role = [
    {
        id: 0,
        name: 'Field Operations Manager',
    },
    {
        id: 1,
        name: 'Field Operations Engineer',
    },
    {
        id: 2,
        name: 'Implementation Manager',
    },
    {
        id: 3,
        name: 'Logistics Coordinator',
    },
    {
        id: 4,
        name: 'Inventory Control Manager',
    },
    {
        id: 5,
        name: 'Construction Vendor',
    },
    {
        id: 6,
        name: 'Supply Chain Manager',
    },
    {
        id: 7,
        name: 'Location Manager',
    },
    {
        id: 8,
        name: 'System Admin',
    },
    {
        id: 9,
        name: 'CEO',
    },
    {
        id: 10,
        name: 'COO',
    },
    {
        id: 11,
        name: 'Project Manager',
    },
];

const License = [
    {
        id: 0,
        name: 'Standard',
    },
    {
        id: 1,
        name: 'Premium',
    },
    {
        id: 2,
        name: 'Enterprise',
    },
];

type AppliedFilters = {
    supervisor: string[];
    role: string[];
    license: string[];
    organization: string[];
    status: string[];
    lastLogin: Date | null;
};

interface CustomAccordionProps {
    expanded: boolean;
}

const Accordion = styled((props: AccordionProps) => <MuiAccordion disableGutters elevation={0}
                                                                  square {...props} />)(() => ({
    overflow: 'hidden',
    '&:not(:last-child)': {
        borderBottom: 2,
    },
    '&::before': {
        display: 'none',
    },
}));

const AccordionSummary = styled((props: AccordionSummaryProps & CustomAccordionProps) => (
    <MuiAccordionSummary {...props}>
        <div
            style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                width: '100%',
            }}
        >
            {props.children}
            <ExpandMoreIcon
                sx={{
                    fontSize: '1.5rem',
                    transform: props.expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease',
                    marginLeft: 'auto',
                }}
            />
        </div>
    </MuiAccordionSummary>
))(({theme}) => ({}));

const AccordionDetails = styled(MuiAccordionDetails)(({theme}) => ({
    padding: theme.spacing(2),
    // borderTop: '1px solid rgba(0, 0, 0, .125)',
}));

const findColumnOperators = (fieldName: string, headerName: string) => {

    const allColumnFilters = dataset.columns.find(x => x.headerName.toLowerCase().includes(fieldName.toLowerCase()) || x.field.toLowerCase().includes(headerName.toLowerCase()));
    return allColumnFilters.filterOperators;
};

const findColumnOptions = (fieldName: string, headerName: string) => {
    const allColumnFilters = dataset.columns.find(x => x.headerName.toLowerCase().includes(fieldName.toLowerCase()) || x.field.toLowerCase().includes(headerName.toLowerCase()));
    return allColumnFilters.filterOptions;
};


const Page = () => {
    const router = useRouter();
    const loading = useLoadingDelay(1000);
    const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
    const {showSnackbar} = useUI();
    const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
    const [isDeleteIndividualDialogOpen, setDeleteIndividualDialogOpen] = React.useState(false);
    const [isRestoreDialogOpen, setRestoreDialogOpen] = React.useState(false);
    const [isDisableDialogOpen, setDisableDialogOpen] = React.useState(false);
    const [isDeactivateDialogOpen, setDeactivateDialogOpen] = React.useState(false);
    const [isReactivateDialogOpen, setReactivateDialogOpen] = React.useState(false);
    const [isResendActivationDialogOpen, setResendActivationDialogOpen] = React.useState(false);
    const [isPasswordResetDialogOpen, setPasswordResetDialogOpen] = React.useState(false);
    const [Filteropen, setFilteropen] = useState<boolean>(false);
    const [isUnlockDialogOpen, setUnlockDialogOpen] = React.useState(false);
    const [filterOptions, setFilterOptions] = useState<FilterResponseDTO>();
    const [showFilterPanel, setShowFilterPanel] = useState<boolean>(false);



    // Date filter state
    const [dateFilter, setDateFilter] = useState<{
        startDate: string;
        endDate: string;
        selectedRange: string;
    }>({
        startDate: '',
        endDate: '',
        selectedRange: 'today',
    });

    const [paginationModel, setPaginationModel] = React.useState({
        page: 0,
        pageSize: 100,
    });
    
    const [filters,setFilters]=useState<{
        startDate: string;
        endDate: string;
        selectedRange: string;
    }>({
        startDate: '',
        endDate: '',
        selectedRange: 'today',
    });

    const [queryOptions, setQueryOptions] = React.useState({});

    const [sortModel, setSortModel] = React.useState([]);

    const [allUsersList, setAllUsersList] = useState<UserGridDTO[]>([]);
    const [rowCount, setRowCount] = useState(0);
    const [userCountData, setUserCountData] = useState<UserStatsWidgetDTO>(null);

    const [isDataLoading, setIsDataLoading] = useState<boolean>(false);

    // Debounced filtering states
    const [filterModel, setFilterModel] = useState<GridFilterModel>({items: []});
    const [isFiltering, setIsFiltering] = useState<boolean>(false);
    const [pendingFilters, setPendingFilters] = useState<GridFilterModel>({items: []});

    const [openDrawer, setOpenDrawer] = React.useState(false);
    const [expanded, setExpanded] = React.useState<string | false>(false);
    const {role} = useAuth();
    const isManager = useMemo(() => role === Roles.MANAGER, [role]);

    const [isRowLevelAction, setRowLevelAction] = React.useState<boolean>(false);

    const storedGridDensity = (localStorage.getItem('gridDensity') || 'comfortable').toLowerCase(); // Default to 'standard' if null
    const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

    const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
    const [isFilterActive, setFilterActive] = React.useState(false);

    const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
    const showPagination = true; // Determine if pagination should be shown

    interface StyledBadgeProps {
        bgColor?: string;
    }

    const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
    const [isDocktToLeft, setIsDocktToLeft] = useState(false);
    const [supervisor, setSupervisor] = useState<filterHeaderType[]>([]);
    const [roles, setRoles] = useState<filterHeaderType[]>([]);
    const [license, setLicense] = useState<filterHeaderType[]>([]);
    const [organization, setOrganization] = useState<filterHeaderType[]>([]);
    const [status, setStatus] = useState<filterHeaderType[]>([]);

    const [dateFilters, setDateFilters] = useState<{
        [key: string]: Date | [Date | null, Date | null] | null;
    }>({
        'Last Login': null,
    });

    const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
        [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
    }>({
        Role: [], // Initially empty
        Supervisor: [],
    });

    const [initialSupervisor, setInitialSupervisor] = useState<filterHeaderType[]>([]);
    const [initialRoles, setInitialRoles] = useState<filterHeaderType[]>([]);
    const [initialLicense, setInitialLicense] = useState<filterHeaderType[]>([]);
    const [initialOrganization, setInitialOrganization] = useState<filterHeaderType[]>([]);
    const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);

    const [appliedFilters, setAppliedFilters] = useState({
        supervisor: [],
        role: [],
        license: [],
        organization: [],
        status: [],
        lastLogin: null,
    });

    // Search functionality state
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [enableRealTimeSearch, setEnableRealTimeSearch] = useState<boolean>(false);

    // Widget card click handlers


    const toggleFilterPanel = () => {
        setShowFilterPanel(prev => !prev);
    };

    const handleWidgetClick = (data: any) => {
        console.log('Widget clicked:', data);
        
        debugger;
        
        // If no filter data is provided (like for Total Users), clear all filters
        if (!data.filter || data.filter.length === 0) {
            setFilterModel({ items: [] });
            setQueryOptions({});
            // Reload data with no filters
            loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel, {});
            return;
        }
        
        // Convert the filter data to the format expected by the grid
        const filterItems = data.filter.map((filterItem: any) => ({
            field: filterItem.field,
            operator: filterItem.operator,
            value: filterItem.id
        }));
        
        // Create the new filter model
        const newFilterModel = {
            items: filterItems,
            logicOperator: 'and' as GridLogicOperator
        };
        
        // Apply the filter
        //setFilterModel(newFilterModel);
        
        // Convert filter to query options format for the API
        const queryOptions = {};
        data.filter.forEach((filterItem: any) => {
            queryOptions[filterItem.field] = filterItem.id;
        });
        
        setQueryOptions(newFilterModel);
        
        // Reload data with the new filter
        loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel);
    };



    const handleDateFilterChange = (field: 'startDate' | 'endDate', value: string) => {
        setDateFilter(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    // Handle date range selection
    const handleDateRangeChange = (range: string) => {
        setDateFilter(prev => ({
            ...prev,
            selectedRange: range,
        }));

        if (range !== 'custom') {
            const dateRange = getDateRange(range);
            setDateFilter(prev => ({
                ...prev,
                startDate: dateRange.startDate,
                endDate: dateRange.endDate,
            }));
        }
    };

    // Get predefined date ranges
    const getDateRange = (range: string) => {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const last7Days = new Date(today);
        last7Days.setDate(today.getDate() - 7);

        const last14Days = new Date(today);
        last14Days.setDate(today.getDate() - 14);

        const last30Days = new Date(today);
        last30Days.setDate(today.getDate() - 30);

        switch (range) {
            case 'today':
                return {
                    startDate: today.toISOString().split('T')[0],
                    endDate: today.toISOString().split('T')[0],
                };
            case 'yesterday':
                return {
                    startDate: yesterday.toISOString().split('T')[0],
                    endDate: yesterday.toISOString().split('T')[0],
                };
            case 'last7Days':
                return {
                    startDate: last7Days.toISOString().split('T')[0],
                    endDate: today.toISOString().split('T')[0],
                };
            case 'last14Days':
                return {
                    startDate: last14Days.toISOString().split('T')[0],
                    endDate: today.toISOString().split('T')[0],
                };
            case 'last30Days':
                return {
                    startDate: last30Days.toISOString().split('T')[0],
                    endDate: today.toISOString().split('T')[0],
                };
            default:
                return {
                    startDate: '',
                    endDate: '',
                };
        }
    };

    // Apply date filter
    const applyDateFilter = async () => {
        debugger;
        let startDateISO: string | undefined;
        let endDateISO: string | undefined;

        if (dateFilter.selectedRange === 'custom') {
            // For custom range, use the manually entered dates
            startDateISO = dateFilter.startDate ? new Date(dateFilter.startDate + 'T00:00:00.000Z').toISOString() : undefined;
            endDateISO = dateFilter.endDate ? new Date(dateFilter.endDate + 'T23:59:59.999Z').toISOString() : undefined;
        } else {
            // For predefined ranges, use the calculated dates
            const dateRange = getDateRange(dateFilter.selectedRange);
            startDateISO = dateRange.startDate ? new Date(dateRange.startDate + 'T00:00:00.000Z').toISOString() : undefined;
            endDateISO = dateRange.endDate ? new Date(dateRange.endDate + 'T23:59:59.999Z').toISOString() : undefined;
        }

        const updatedFilters = {
            ...filters,
            startDate: startDateISO,
            endDate: endDateISO,
            pageNumber: 1, // Reset to first page
        };
         setFilters(updatedFilters);
         
         const passingFilter={
             "items": [
                 {
                     "field": "lastLoginAt",
                     "operator": "onOrAfter",
                     "value": endDateISO
                 }
             ],
             "linkOperator": "And"
         }

        await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel, passingFilter);

        // setPaginationModel(prev => ({ ...prev, page: 0 }));
        // fetchAuditHistory(updatedFilters);
    };

    // This function updates the specific date filter in the state
    const handleDateChange = (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
        setDateFilters(prevFilters => ({
            ...prevFilters,
            [categoryName]: date, // Update the date or date range in the filters
        }));
    };
    const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
        setSelectedDropdownValue(prevValues => ({
            ...prevValues,
            [categoryName]: newValue, // Update the selectedValue for the specific category
        }));
    };

    // Search handler function
    const handleSearchSubmit = (searchValue: string) => {
        console.log('Search submitted:', searchValue);
        setSearchQuery(searchValue);

        // Reset pagination to first page when searching
        setPaginationModel(prev => ({
            ...prev,
            page: 0,
        }));

        // Trigger data reload with search query
        // The search will be handled in the loadGridData function
    };

    // Function to toggle search mode
    const toggleSearchMode = () => {
        setEnableRealTimeSearch(prev => !prev);
        // Clear search when switching modes
        setSearchQuery('');
    };

    // Debounced filter change handler
    const debouncedFilterChange = useDebouncedCallback(async (newFilterModel: GridFilterModel) => {
        debugger;
        try {
            await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel, newFilterModel);
            setPendingFilters(newFilterModel);
        } catch (error) {
            // console.error('Filter error:', error);
        }
    }, 1000); // 500ms delay for filters

    // Debounced search change handler
    const debouncedSearchChange = useDebouncedCallback(async (query: string) => {
        debugger;
        setIsFiltering(true);
        try {
            await loadGridData(paginationModel.page, paginationModel.pageSize, query, sortModel, filterModel);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setIsFiltering(false);
        }
    }, 300); // 300ms delay for search

    // Filter change handler
    const onFilterChange = useCallback((newFilterModel: GridFilterModel) => {
        // Only trigger if filters have actually changed
        const hasFiltersChanged = JSON.stringify(newFilterModel) !== JSON.stringify(filterModel);

        setFilterModel(newFilterModel);

        if (hasFiltersChanged) {
            debouncedFilterChange(newFilterModel);
        }
    }, [debouncedFilterChange, filterModel]);

    // Enhanced search handler with debouncing
    const handleSearchSubmitDebounced = (searchValue: string) => {
        setSearchQuery(searchValue);
        debouncedSearchChange(searchValue);

        // Reset pagination to first page when searching
        setPaginationModel(prev => ({
            ...prev,
            page: 0,
        }));
    };
    // Mapping column header names to corresponding data and state setters
    // const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    //     Supervisor: {
    //         name: 'Supervisor',
    //         items: supervisor,
    //         onChange: setSupervisor,
    //         selectedDropdownValue: selectedDropdownValue['Supervisor'], // Use selectedValues state
    //         setSelectedDropdownValue: handleDropdownValueChange('Supervisor'), // Use the generic handler
    //         isExpanded: true,
    //         fieldType: 'dropdown', // Add field type
    //     },
    //     Role: {
    //         name: 'Role',
    //         items: roles,
    //         onChange: setRoles,
    //         isExpanded: true,
    //         selectedDropdownValue: selectedDropdownValue['Role'], // Use selectedValues state
    //         setSelectedDropdownValue: handleDropdownValueChange('Role'), // Use the generic handler
    //         fieldType: 'dropdown',
    //     },
    //     License: {
    //         name: 'license',
    //         items: license,
    //         onChange: setLicense,
    //         isExpanded: true,
    //         fieldType: 'text',
    //     },
    //     Organization: {
    //         name: 'Organization',
    //         items: organization,
    //         onChange: setOrganization,
    //         isExpanded: true,
    //         fieldType: 'text',
    //     },
    //     Status: {
    //         name: 'Status',
    //         items: status,
    //         onChange: setStatus,
    //         isExpanded: true,
    //         fieldType: 'text',
    //     },
    //     'Last Login': {
    //         name: 'Last Login',
    //         value: dateFilters['Last Login'], // Use dateFilters for this field
    //         onChange: handleDateChange('Last Login'), // Use generic date change handler
    //         fieldType: 'dateTime', // Date field
    //     },
    // };

    // Memoize customFilteredRows to avoid unnecessary recalculations
    // const customFilteredRows = useMemo(() => {
    //
    //     return allUsersList.filter((row) => {
    //         let matches = true;
    //
    //         if (appliedFilters?.supervisor?.length > 0) {
    //             matches =
    //                 matches && appliedFilters.supervisor?.some((supervisor) => row.supervisor === supervisor);
    //         }
    //
    //         if (appliedFilters?.role?.length > 0) {
    //             matches = matches && appliedFilters.role?.some((roles) => row.role === roles);
    //         }
    //
    //         if (appliedFilters?.license?.length > 0) {
    //             matches = matches && appliedFilters.license?.some((license) => row.license === license);
    //         }
    //
    //         if (appliedFilters?.organization?.length > 0) {
    //             matches =
    //                 matches &&
    //                 appliedFilters.organization?.some((organization) => row.organization === organization);
    //         }
    //
    //         if (appliedFilters?.status?.length > 0) {
    //             matches = matches && appliedFilters.status?.some((status) => row.status === status);
    //         }
    //
    //         if (appliedFilters?.lastLogin) {
    //             const rowDate = row?.login;
    //             // Split the rowDate into date and time parts
    //             const [datePart, timePart] = rowDate.split('|').map((part) => part.trim());
    //
    //             const timeString = String(timePart); // Ensure it's a string
    //
    //             // If you need the time in 24-hour format
    //             const time24 = formatCustomTime(timeString, 'HH:mm'); // Assuming formatCustomTime handles the conversion to 24-hour format
    //             // Convert time24 into hours and minutes
    //             const [hours, minutes] = time24.split(':').map(Number); // Extract hours and minutes as numbers
    //
    //             // Create a Date object for the row's date
    //             const combinedRowDateTime = new Date(datePart); // Use the datePart as base
    //             combinedRowDateTime.setHours(hours, minutes, 0, 0); // Set hours, minutes, and seconds
    //
    //             // Parse the selected date and time from filters
    //             const selectedDateTime = new Date(appliedFilters?.lastLogin);
    //
    //             // if (!isNaN(combinedRowDateTime.getTime()) && !isNaN(selectedDateTime.getTime())) {
    //             if (!isNaN(selectedDateTime.getTime())) {
    //                 // Compare the date and time parts
    //                 matches = matches &&
    //                     combinedRowDateTime.getFullYear() === selectedDateTime.getFullYear() &&
    //                     combinedRowDateTime.getMonth() === selectedDateTime.getMonth() &&
    //                     combinedRowDateTime.getDate() === selectedDateTime.getDate() &&
    //                     combinedRowDateTime.getHours() === selectedDateTime.getHours() &&
    //                     combinedRowDateTime.getMinutes() === selectedDateTime.getMinutes();
    //
    //
    //             } else {
    //                 console.error('Invalid DateTime:', {
    //                     selectedDateTime: appliedFilters?.lastLogin,
    //                 });
    //             }
    //         }
    //         return matches;
    //     });
    // }, [appliedFilters]);

    const handleDialogClose = () => {
        setDeleteDialogOpen(false);
        setDeleteIndividualDialogOpen(false);
        setRestoreDialogOpen(false);
        setDisableDialogOpen(false);
        setDeactivateDialogOpen(false);
        setReactivateDialogOpen(false);
        setResendActivationDialogOpen(false);
        setPasswordResetDialogOpen(false);
        setTimeout(() => {
            setRowLevelAction(false);
        }, 1000);
    };

    const resetFilters = () => {
        console.log('reset filters');
        setAppliedFilters({
            supervisor: [],
            role: [],
            license: [],
            organization: [],
            status: [],
            lastLogin: null,
        });
        setSupervisor(initialSupervisor);
        setRoles(initialRoles);
        setLicense(initialLicense);
        setOrganization(initialOrganization);
        setStatus(initialStatus);

        // Reset debounced filter states
        setFilterModel({items: []});
        setPendingFilters({items: []});
        setSearchQuery('');

        if (advancedFiltersPanelRef.current) {
            console.log('clear all clicked');
            // Call handleClearAll from AdvancedFiltersPanel
            advancedFiltersPanelRef.current.handleClearAll();
        }
    };

    const clearDateFilter = async () => {
        setDateFilter({
            startDate: '',
            endDate: '',
            selectedRange: 'today',
        });
        const updatedFilters = {
            ...filters,
            startDate: undefined,
            endDate: undefined,
            pageNumber: 1, // Reset to first page
        };
        setFilters(updatedFilters);


        const passingFilter = {
            "items": [],
            "linkOperator": "And"
        }

        await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel, passingFilter);

        // setPaginationModel(prev => ({ ...prev, page: 0 }));
        // fetchAuditHistory(updatedFilters);
        // Don't hide the panel when clearing - let user decide
    };

    const appliedFilterCount = useMemo(() => {
        let count = 0;

        Object.keys(appliedFilters).forEach(key => {
            const filterValue = appliedFilters[key as keyof AppliedFilters];

            if (Array.isArray(filterValue) && filterValue.length > 0) {
                count += filterValue.length; // Count each individual filter in the array
            } else if (filterValue && !Array.isArray(filterValue)) {
                count += 1; // Count date or other non-array filters as 1
            }
        });
        return count;
    }, [appliedFilters]);

    const onCustomFilterButtonClick = () => {
        console.log('Custom button clicked');
        toggleFilterPanel();
        setOpenAdvanceFilters(true); // Open the advanced filters panel
    };

    const handleCloseAdvanceFilters = () => {
        setOpenAdvanceFilters(false);
        if (advancedFiltersPanelRef.current) {
            // Call resetTabValue from AdvancedFiltersPanel
            advancedFiltersPanelRef.current.resetTabValue();
        }
    };

    const handleDockChange = (isDockedToLeft: boolean) => {
        setIsDocktToLeft(isDockedToLeft);
        console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
    };

    const handleApplyFilters = (filters: any) => {
        console.log('Applied Filters:', filters);
        setAppliedFilters(filters);
    };

    // Export functionality
    const handleExport = async () => {
        try {
            await userApi.logUserExport('CSV');
        } catch (error) {
            console.error('Error logging export or downloading file:', error);
        }
    };

    const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
    const [selectedRowIds, setSelectedRowIds] = React.useState<string[]>([]);

    const [anchorActiveBtn, setAnchorActiveBtn] = React.useState<null | HTMLElement>(null);
    const openActiveBtn = Boolean(anchorActiveBtn);

    const [anchorDisabledBtn, setAnchorDisabledBtn] = React.useState<null | HTMLElement>(null);
    const openDisabledBtn = Boolean(anchorDisabledBtn);

    const [anchorPendingBtn, setAnchorPendingBtn] = React.useState<null | HTMLElement>(null);
    const openPendingBtn = Boolean(anchorPendingBtn);

    const handleActiveBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
        setAnchorActiveBtn(event.currentTarget);
        const currentRow = document.querySelector('[data-id="' + rowId + '"]');
        setTimeout(() => {
            if (currentRow) {
                currentRow.classList.add('Mui-hovered');
            }
        }, 0);
    };
    const handleDisabledBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
        setAnchorDisabledBtn(event.currentTarget);
        const currentRow = document.querySelector('[data-id="' + rowId + '"]');
        setTimeout(() => {
            if (currentRow) {
                currentRow.classList.add('Mui-hovered');
            }
        }, 0);
    };
    const handlePendingBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
        setAnchorPendingBtn(event.currentTarget);
        const currentRow = document.querySelector('[data-id="' + rowId + '"]');
        setTimeout(() => {
            if (currentRow) {
                currentRow.classList.add('Mui-hovered');
            }
        }, 0);
    };

    const handleClose = () => {
        setAnchorActiveBtn(null);
        setAnchorDisabledBtn(null);
        setAnchorPendingBtn(null);
        const hoveredRow = document.querySelectorAll('.Mui-hovered');
        hoveredRow.forEach(row => {
            row.classList.remove('Mui-hovered');
        });
    };

    const StyledBadge = styled(Badge)<StyledBadgeProps>(({theme, bgColor}) => ({
        '& .MuiBadge-badge': {
            backgroundColor: bgColor || theme.palette.primary.main,
            color: bgColor || theme.palette.primary.contrastText,
            boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
        },
        '@keyframes ripple': {
            '0%': {
                transform: 'scale(.8)',
                opacity: 1,
            },
            '100%': {
                transform: 'scale(2.4)',
                opacity: 0,
            },
        },
    }));

    const handleChange = (panel: string) => (event: React.SyntheticEvent, newExpanded: boolean) => {
        setExpanded(newExpanded ? panel : false);
    };

    const userDrawerOpen = () => {
        setOpenDrawer(true);
    };
    const userDrawerClose = () => {
        setOpenDrawer(false);
    };

    // const managerColumns: GridColDef[] = [
    //     {
    //         field: 'name',
    //         headerName: 'Name',
    //         minWidth: 150,
    //         flex: 0.2,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             NAME
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         animation="wave"
    //                         variant="rounded"
    //                         width={150}
    //                     />
    //                 ) : (
    //                     <Tooltip title={params.value}>
    //                         <Box
    //                             sx={{
    //                                 '& a': {
    //                                     color: 'text.primary',
    //                                     textDecoration: 'none',
    //                                     fontWeight: '500',
    //                                     '&:hover': {
    //                                         textDecoration: 'underline',
    //                                     },
    //                                 },
    //                             }}
    //                         >
    //                             {/*<Link href={paths.dashboard.users.userDetails.index}>{params.value}</Link>*/}
    //                             <span>{{params.row.}}</span>
    //                         </Box>
    //                     </Tooltip>
    //                 )}
    //             </>
    //         ),
    //     },
    //     {
    //         field: 'id',
    //         headerName: 'Employee ID',
    //         editable: false,
    //         minWidth: 100,
    //         flex: 0.2,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={170}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             EMPLOYEE ID
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         animation="wave"
    //                         variant="rounded"
    //                         width={150}
    //                     />
    //                 ) : (
    //                     <Tooltip title={params.value}>
    //                         <span className="table-cell-trucate">{params.value}</span>
    //                     </Tooltip>
    //                 )}
    //             </>
    //         ),
    //     },
    //     {
    //         field: 'supervisor',
    //         headerName: 'Supervisor',
    //         type: 'string',
    //         editable: false,
    //         minWidth: 140,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             SUPERVISOR
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
    //     },
    //     {
    //         field: 'role',
    //         headerName: 'Role',
    //         sortable: false,
    //         minWidth: 90,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             ROLE
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
    //     },
    //     {
    //         field: 'license',
    //         headerName: 'License',
    //         type: 'string',
    //         editable: false,
    //         minWidth: 100,
    //         flex: 0.2,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             LICENSE
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
    //     },
    //     {
    //         field: 'organization',
    //         headerName: 'Organization',
    //         type: 'string',
    //         editable: false,
    //         minWidth: 140,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             ORGANIZATION
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
    //     },
    //     {
    //         field: 'status',
    //         headerName: 'Status',
    //         type: 'string',
    //         editable: false,
    //         minWidth: 160,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             STATUS
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton width={130}/>
    //                 ) : (
    //                     <SeverityPill
    //                         sx={(theme) => ({
    //                             color: params.row.statusColor,
    //                             backgroundColor:
    //                                 theme.palette.mode === 'dark'
    //                                     ? 'transparent'
    //                                     : alpha(params.row.statusColor, params.row.statusBgOpacity),
    //                             borderColor: params.row.statusColor,
    //                             borderStyle: 'solid',
    //                             borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
    //                         })}
    //                     >
    //                         {params.value}
    //                     </SeverityPill>
    //                 )}
    //             </>
    //         ),
    //     },
    //     {
    //         field: 'login',
    //         headerName: 'Last Login',
    //         type: 'string',
    //         editable: false,
    //         minWidth: 160,
    //         flex: 0.4,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             LAST LOGIN
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton width={130}/>
    //                 ) : (
    //                     <Tooltip title={params.value}>
    //                         <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{params.value}</span>
    //                     </Tooltip>
    //                 )}
    //             </>
    //         ),
    //     },
    //     {
    //         field: 'Actions',
    //         filterable: false,
    //         headerName: '',
    //         hideable: false,
    //         type: 'string',
    //         editable: false,
    //         disableColumnMenu: true,
    //         sortable: false,
    //         minWidth: 60,
    //         flex: 0.1,
    //         align: 'center',
    //         cellClassName: 'option-cell',
    //         display: 'flex',
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         width={30}
    //                         height={30}
    //                         animation="wave"
    //                         variant="rounded"
    //                     />
    //                 ) : (
    //                     <IconButton
    //                         aria-label="project-menu"
    //                         sx={{width: '34px'}}
    //                         onClick={(e) => {
    //                             if (params.row.status === 'Active') {
    //                                 handleActiveBtn(e, params.row.index);
    //                             } else if (params.row.status === 'Disabled') {
    //                                 handleDisabledBtn(e, params.row.index);
    //                             } else if (params.row.status === 'Pending Activation') {
    //                                 handlePendingBtn(e, params.row.index);
    //                             }
    //                         }}
    //                     >
    //                         <FontAwesomeIcon
    //                             icon={faEllipsisStrokeVertical}
    //                             fontSize="18px"
    //                         />
    //                     </IconButton>
    //                 )}
    //             </>
    //         ),
    //     },
    // ];

    // const technicianColumns: GridColDef[] = [
    //     {
    //         field: 'name',
    //         headerName: 'Name',
    //         minWidth: 150,
    //         flex: 0.2,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={170}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             NAME
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         animation="wave"
    //                         variant="rounded"
    //                         width={130}
    //                     />
    //                 ) : (
    //                     <Tooltip title={params.value}>
    //                         <Box
    //                             sx={{
    //                                 '& a': {
    //                                     color: 'text.primary',
    //                                     textDecoration: 'none',
    //                                     fontWeight: '500',
    //                                     '&:hover': {
    //                                         textDecoration: 'underline',
    //                                     },
    //                                 },
    //                             }}
    //                         >
    //                             <Link href={paths.dashboard.users.userDetails.index}>{params.value}</Link>
    //                         </Box>
    //                     </Tooltip>
    //                 )}
    //             </>
    //         ),
    //     },
    //     {
    //         field: 'supervisor',
    //         headerName: 'Supervisor',
    //         type: 'string',
    //         editable: false,
    //         minWidth: 140,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             SUPERVISOR
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
    //     },
    //     {
    //         field: 'role',
    //         headerName: 'Role',
    //         sortable: false,
    //         minWidth: 90,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             ROLE
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
    //     },
    //     {
    //         field: 'organization',
    //         headerName: 'Organization',
    //         type: 'string',
    //         editable: false,
    //         minWidth: 140,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             ORGANIZATION
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
    //     },
    //     {
    //         field: 'status',
    //         headerName: 'Status',
    //         type: 'string',
    //         editable: false,
    //         minWidth: 160,
    //         flex: 0.3,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             STATUS
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton width={130}/>
    //                 ) : (
    //                     <SeverityPill
    //                         sx={(theme) => ({
    //                             color: params.row.statusColor,
    //                             backgroundColor:
    //                                 theme.palette.mode === 'dark'
    //                                     ? 'transparent'
    //                                     : alpha(params.row.statusColor, params.row.statusBgOpacity),
    //                             borderColor: params.row.statusColor,
    //                             borderStyle: 'solid',
    //                             borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
    //                         })}
    //                     >
    //                         {params.value}
    //                     </SeverityPill>
    //                 )}
    //             </>
    //         ),
    //     },
    //     {
    //         field: 'login',
    //         headerName: 'Last Login',
    //         type: 'string',
    //         editable: false,
    //         minWidth: 160,
    //         flex: 0.4,
    //         display: 'flex',
    //         renderHeader: () => {
    //             return (
    //                 <>
    //                     {loading ? (
    //                         <Skeleton
    //                             animation="wave"
    //                             variant="rounded"
    //                             width={150}
    //                         />
    //                     ) : (
    //                         <Typography
    //                             variant="subtitle2"
    //                             fontWeight={600}
    //                         >
    //                             LAST LOGIN
    //                         </Typography>
    //                     )}
    //                 </>
    //             );
    //         },
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton width={130}/>
    //                 ) : (
    //                     <Tooltip title={params.value}>
    //                         <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{params.value}</span>
    //                     </Tooltip>
    //                 )}
    //             </>
    //         ),
    //     },
    //     {
    //         field: 'Actions',
    //         filterable: false,
    //         headerName: '',
    //         hideable: false,
    //         type: 'string',
    //         editable: false,
    //         disableColumnMenu: true,
    //         sortable: false,
    //         minWidth: 60,
    //         flex: 0.1,
    //         align: 'center',
    //         cellClassName: 'option-cell',
    //         display: 'flex',
    //         renderCell: (params: any) => (
    //             <>
    //                 {loading ? (
    //                     <Skeleton
    //                         width={30}
    //                         height={30}
    //                         animation="wave"
    //                         variant="rounded"
    //                     />
    //                 ) : (
    //                     <IconButton
    //                         aria-label="project-menu"
    //                         sx={{width: '34px'}}
    //                         onClick={(e) => {
    //                             if (params.row.status === 'Active') {
    //                                 handleActiveBtn(e, params.row.index);
    //                             } else if (params.row.status === 'Disabled') {
    //                                 handleDisabledBtn(e, params.row.index);
    //                             } else if (params.row.status === 'Pending Activation') {
    //                                 handlePendingBtn(e, params.row.index);
    //                             }
    //                         }}
    //                     >
    //                         <FontAwesomeIcon
    //                             icon={faEllipsisStrokeVertical}
    //                             fontSize="18px"
    //                         />
    //                     </IconButton>
    //                 )}
    //             </>
    //         ),
    //     },
    // ];
    //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

    const filterColumns = ({field, columns, currentFilters}: FilterColumnsArgs) => {
        // Allow multiple filters on the same column by removing the restriction
        // that prevents already filtered fields from being used again
        return columns
            .filter((colDef) => colDef.filterable)
            .map((column) => column.field);
    };

    const getColumnForNewFilter = ({
                                       currentFilters,
                                       columns,
                                   }: GetColumnForNewFilterArgs) => {
        // Allow multiple filters on the same column by removing the restriction
        // that prevents already filtered fields from being used again
        const columnForNewFilter = columns
            .filter((colDef) => colDef.filterable && colDef.filterOperators?.length)
            .find((colDef) => colDef.filterOperators?.length);
        return columnForNewFilter?.field ?? null;
    };


    const columns: GridColDef[] = [
        {

            field: 'fullName',
            flex: 1,
            headerName: 'Name',
            hideable: false,
            sortable: true,
            minWidth: 150,
            renderCell: (params: any) => (
                <>
                    {isDataLoading ? (
                        <Skeleton width={30} height={30} animation='wave' variant='rounded'/>
                    ) : (
                        <Box sx={{py: 1}}>
                            <Typography
                                variant='body1'
                                sx={{
                                    fontWeight: 500,
                                    textOverflow: 'ellipsis',
                                    overflow: 'hidden',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {`${params?.row?.fullName || '--'} `}
                            </Typography>
                            <Typography
                                variant='subtitle2'
                                color='text.secondary'
                                sx={{mt: 0.5, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap'}}
                            >
                                {params?.row?.email}
                            </Typography>
                        </Box>
                    )}
                </>
            ),
            type: 'string',
        },
        {
            field: 'role',
            headerName: 'Role',
            type: 'string',
            flex: 1,
            display: 'flex',
            minWidth: 150,
            hideable: false,
            sortable: true,
            renderCell: params => (
                <>
                    {isDataLoading ? (
                        <Skeleton width={30} height={30} animation='wave' variant='rounded'/>
                    ) : (
                        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                            {' '}
                            {params?.value || '--'}
                        </Box>
                    )}
                </>
            ),
        },
        {
            sortable: true,
            field: 'status',
            headerName: 'Status',
            flex: 1,
            display: 'flex',
            hideable: false,
            minWidth: 150,
            type: 'singleSelect',
            renderCell: (params: any) => {
                let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
                switch (params.value) {
                    case 'Active':
                        color = 'success';
                        break;
                    case 'In Progress':
                        color = 'primary';
                        break;
                    case 'Pending Activation':
                        color = 'warning';
                        break;
                    case 'Deactivated':
                        color = 'info';
                        break;
                    case 'Disabled':
                        color = 'error';
                        break;
                    case 'Locked':
                        color = 'error';
                        break;
                    default:
                        color = 'secondary';
                }

                return (
                    <>
                        {loading ? (
                            <Skeleton animation='wave' variant='rounded' width={80}/>
                        ) : (
                            <>
                                {params?.value ? (
                                    <SeverityPill
                                        sx={theme => ({
                                            color: theme.palette[color].main,
                                            backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(theme.palette[color].main, 0.2),
                                            borderColor: theme.palette[color].main,
                                            borderStyle: 'solid',
                                            borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                        })}
                                    >
                                        {params?.value}
                                    </SeverityPill>
                                ) : (
                                    <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                                        {' '}
                                        {params?.value || '--'}
                                    </Box>
                                )}
                            </>
                        )}
                    </>
                );
            },
        },
        {
            field: 'lastLoginAt',
            headerName: 'Last Active',
            flex: 1,
            sortable: true,
            display: 'flex',
            hideable: false,
            minWidth: 150,
            type: 'dateTime',
            valueGetter: (params) => {
                // Transform string value to Date object for MUI X dateTime column type
                if (!params) return null;
                const date = new Date(params);
                return isNaN(date.getTime()) ? null : date;
            },
            renderCell: params => (
                <>
                    {isDataLoading ? (
                        <Skeleton width={30} height={30} animation='wave' variant='rounded'/>
                    ) : (
                        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                            {' '}
                            {params?.value && dayjs(params.value).isValid() ? dayjs(params.value).format('YYYY-MMM-DD h:mm A') : '--'}{' '}
                        </Box>
                    )}
                </>
            ),
        },
        {
            field: 'jobTitle',
            headerName: 'Job Title',
            flex: 1,
            display: 'flex',
            hideable: true,
            minWidth: 150,
            type: 'string',
            sortable: true,

            renderCell: params => (
                <>
                    {isDataLoading ? (
                        <Skeleton width={30} height={30} animation='wave' variant='rounded'/>
                    ) : (
                        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                            {' '}
                            {params?.value || '--'}
                        </Box>
                    )}
                </>
            ),
        },
        {
            field: 'team',
            headerName: 'Team',
            flex: 1,
            display: 'flex',
            sortable: true,
            hideable: true,
            minWidth: 150,
            type: 'string',

            renderCell: params => (
                <>
                    {isDataLoading ? (
                        <Skeleton width={30} height={30} animation='wave' variant='rounded'/>
                    ) : (
                        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                            {' '}
                            {params?.value || '--'}
                        </Box>
                    )}
                </>
            ),
        },
        {
            field: 'createdAt',
            headerName: 'Created Date',
            flex: 1,
            display: 'flex',
            hideable: true,
            minWidth: 150,
            sortable: true,
            type: 'dateTime',
            valueGetter: (params) => {
                // Transform string value to Date object for MUI X dateTime column type
                if (!params) return null;
                const date = new Date(params);
                return isNaN(date.getTime()) ? null : date;
            },
            renderCell: params => (
                <>
                    {isDataLoading ? (
                        <Skeleton width={30} height={30} animation='wave' variant='rounded'/>
                    ) : (
                        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                            {' '}
                            {params?.value && dayjs(params.value).isValid() ? dayjs(params.value).format('YYYY-MMM-DD h:mm A') : '--'}{' '}
                        </Box>
                    )}
                </>
            ),
        },
        {
            field: 'actions',
            headerName: '',
            flex: 0.1,
            display: 'flex',
            hideable: false,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            minWidth: 60,
            align: 'center',
            renderCell: (params: any) => {
                const user = params.row;
                const statusId = user.statusId;

                // Get available actions based on user status
                const getAvailableActions = () => {
                    const actions = [];

                    // Resend Activation Email - only for Pending Activation
                    if (statusId === UserStatus.PendingActivation) {
                        actions.push({
                            label: 'Resend Activation Email',
                            onClick: () => {
                                setSelectedRowIds([user.id]);
                                setResendActivationDialogOpen(true);
                            },
                        });
                    }

                    // Deactivate - only for Active users
                    if (statusId === UserStatus.Active) {
                        actions.push({
                            label: 'Deactivate',
                            onClick: () => {
                                setSelectedRowIds([user.id]);
                                setDeactivateDialogOpen(true);
                            },
                        });
                    }

                    // Reactivate - only for Disabled users
                    if (statusId === UserStatus.Disabled) {
                        actions.push({
                            label: 'Reactivate',
                            onClick: () => {
                                setSelectedRowIds([user.id]);
                                setReactivateDialogOpen(true);
                            },
                        });
                    }

                    actions.push({
                        label: 'Edit',
                        onClick: () => {
                            router.push(`${paths.dashboard.users.userDetails.index}?userId=${user.id}`);
                        },
                    });

                    // Unlock - only for Locked users
                    if (statusId === UserStatus.Locked) {
                        actions.push({
                            label: 'Unlock',
                            onClick: () => {
                                setSelectedRowIds([user.id]);
                                setUnlockDialogOpen(true);
                            },
                        });
                    }

                    // Reset Password - for Active and Pending Activation users (System Admins only)
                    if ((statusId === UserStatus.Active || statusId === UserStatus.PendingActivation) && user.isSystemAdmin === 'true') {
                        actions.push({
                            label: 'Reset Password',
                            onClick: () => {
                                setSelectedRowIds([user.id]);
                                setPasswordResetDialogOpen(true);
                            },
                        });
                    }

                    return actions;
                };

                const availableActions = getAvailableActions();

                if (availableActions.length === 0) {
                    return null;
                }

                return (
                    <>
                        {isDataLoading ? (
                            <Skeleton width={30} height={30} animation='wave' variant='rounded'/>
                        ) : (
                            <IconButton
                                aria-label='user-actions'
                                sx={{
                                    width: '34px',
                                    opacity: 0,
                                    transition: 'opacity 0.2s ease-in-out',
                                    '&:hover': {
                                        opacity: 1,
                                    },
                                    '.MuiDataGrid-row:hover &': {
                                        opacity: 1,
                                    },
                                }}
                                onClick={e => {
                                    setAnchorActiveBtn(e.currentTarget);
                                    setSelectedRowIds([user.id]);
                                }}
                            >
                                <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px'/>
                            </IconButton>
                        )}
                    </>
                );
            },
        },
    ];
    // Function to create filterCategories based on columns order
    // const filterCategories: FilterCategoryMapping[] = (isManager ? managerColumns : technicianColumns)
    //     .map((column) => {
    //         const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
    //         if (category) {
    //             return {
    //                 name: category.name,
    //                 items: category.items || [], // For checkbox-based categories
    //                 value: category.value || null, // For date-based categories
    //                 onChange: category.onChange,
    //                 isExpanded: category.isExpanded,
    //                 selectedDropdownValue: category.selectedDropdownValue || [],
    //                 setSelectedDropdownValue: category.setSelectedDropdownValue,
    //                 fieldType: category.fieldType,
    //             };
    //         }
    //         return null; // Skip columns that don't have a matching category
    //     })
    //     .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

    //   ----------------------------------------------------------------------------------------------------------------

    // Function to fetch user grid data
    const fetchUserGridData = async (incomingParams?: any) => {
        try {
            setIsDataLoading(true);
            const response = await userApi.GetUserGridData(incomingParams);
            console.log('User grid data response:', response);
            // Handle the response data here if needed
            return response;
        } catch (error) {
            //console.error('Error fetching user grid data:', error);
            throw error;
        } finally {
            setIsDataLoading(false);
        }
    };

    /**
     *
     * @param page
     * @param pageSize
     * @param incomingsearchQuery
     * @param incomingSortModel
     */
    const loadGridData = async (page: number, pageSize: number, incomingsearchQuery?: string, incomingSortModel?: any[], incomingQueryOptions?: any) => {
        // Include search query and sort parameters
        const params = {
            page: page,
            pageSize: pageSize,
            filterQuery: incomingQueryOptions || queryOptions || undefined,
            searchQuery: incomingsearchQuery || searchQuery || undefined, // Only include if search query exists
            sortModel: incomingSortModel || sortModel, // Include sort model if provided
        };
        var resultSet = (await fetchUserGridData(params)) as UserGridResponseDTO;
        resultSet.data.forEach(x => {
            x.firstName = x.firstName + ' ' + x.lastName;
            if (x.statusId === undefined || x.statusId === null || x.statusId === 0) {
                if (x.status === 'Pending Activation') {
                    x.statusId = 1;
                } else if (x.status === 'Active') {
                    x.statusId = 2;
                } else if (x.status === 'Disabled') {
                    x.statusId = 3;
                }
            }
        });
        const totalRows = resultSet.totalCount;
        const totalPages = resultSet.totalPages;
        setRowCount(totalRows);
        setAllUsersList(resultSet.data);
    };

    // Function to delete selected users
    const handleDeleteUsers = async () => {
        if (selectedRowIds.length === 0) {
            showSnackbar('error', 'No users selected for deletion');
            return;
        }

        try {
            setIsDataLoading(true);
            let successCount = 0;
            let errorCount = 0;
            const errors: string[] = [];

            // Delete each user individually
            for (const userId of selectedRowIds) {
                try {
                    await userApi.DeleteUserIndividual(userId);
                    successCount++;
                } catch (error: any) {
                    errorCount++;
                    const errorMessage = error?.message || error?.error || 'Unknown error occurred';
                    errors.push(`User ID ${userId}: ${errorMessage}`);
                    console.error(`Failed to delete user ${userId}:`, error);
                }
            }

            // Show appropriate snackbar based on results
            if (successCount > 0 && errorCount === 0) {
                showSnackbar('success', successCount === 1 ? 'User deleted successfully' : `${successCount} users deleted successfully`);
            } else if (successCount > 0 && errorCount > 0) {
                showSnackbar('warning', `${successCount} users deleted successfully, ${errorCount} failed. Check console for details.`);
            } else {
                showSnackbar('error', 'Failed to delete users. Check console for details.');
            }

            // Clear selection and refresh grid data
            setSelectedRowIds([]);
            setRowSelectionModel(false);
            await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel);
        } catch (error) {
            console.error('Error during bulk delete operation:', error);
            showSnackbar('error', 'An unexpected error occurred during deletion');
        } finally {
            setIsDataLoading(false);
        }
    }

    // Function to unlock users
    const handleUnlockUsers = async () => {
        if (selectedRowIds.length === 0) {
            showSnackbar('error', 'No users selected for unlocking');
            return;
        }

        try {
            setIsDataLoading(true);
            let successCount = 0;
            let errorCount = 0;

            // Unlock each user individually
            for (const userId of selectedRowIds) {
                try {
                    await userApi.unlockUser(userId);
                    successCount++;
                } catch (error: any) {
                    errorCount++;
                    console.error(`Failed to unlock user ${userId}:`, error);
                }
            }

            // Show appropriate snackbar based on results
            if (successCount > 0 && errorCount === 0) {
                showSnackbar('success', successCount === 1 ? 'User has been unlocked' : `${successCount} users have been unlocked`);
            } else if (successCount > 0 && errorCount > 0) {
                showSnackbar('warning', `${successCount} users unlocked successfully, ${errorCount} failed.`);
            } else {
                showSnackbar('error', 'Failed to unlock users. Please try again later.');
            }

            // Clear selection and refresh grid data
            setSelectedRowIds([]);
            setRowSelectionModel(false);
            await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel);
        } catch (error) {
            console.error('Error during unlock operation:', error);
            showSnackbar('error', 'Failed to unlock users. Please try again later.');
        } finally {
            setIsDataLoading(false);
        }
    };

    // Function to resend activation email
    const handleResendActivationEmail = async () => {
        if (selectedRowIds.length === 0) {
            showSnackbar('error', 'No users selected for resending activation email');
            return;
        }

        try {
            setIsDataLoading(true);
            let successCount = 0;
            let errorCount = 0;

            // Resend activation email for each user individually
            for (const userId of selectedRowIds) {
                try {
                    await userApi.resendActivationEmail(userId);
                    successCount++;
                } catch (error: any) {
                    errorCount++;
                    console.error(`Failed to resend activation email for user ${userId}:`, error);
                }
            }

            // Show appropriate snackbar based on results
            if (successCount > 0 && errorCount === 0) {
                showSnackbar(
                    'success',
                    successCount === 1 ? 'Activation email resent successfully' : `${successCount} activation emails resent successfully`
                );
            } else if (successCount > 0 && errorCount > 0) {
                showSnackbar('warning', `${successCount} activation emails resent successfully, ${errorCount} failed.`);
            } else {
                showSnackbar('error', 'Unable to resend activation email. Please try again later.');
            }

            // Clear selection and refresh grid data
            setSelectedRowIds([]);
            setRowSelectionModel(false);
            await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel);
        } catch (error) {
            console.error('Error during resend activation email operation:', error);
            showSnackbar('error', 'Unable to resend activation email. Please try again later.');
        } finally {
            setIsDataLoading(false);
        }
    };

    // Function to delete individual user
    const handleDeleteIndividualUser = async () => {
        if (selectedRowIds.length === 0) {
            showSnackbar('error', 'No user selected for deletion');
            return;
        }

        const userId = selectedRowIds[0];
        const selectedUser = allUsersList.find(user => user.id === userId);
        const userName = selectedUser ? `${selectedUser.fullName}` : 'User';

        try {
            setIsDataLoading(true);
            await userApi.DeleteUserIndividual(userId);
            showSnackbar('success', `${userName} deleted successfully`);

            // Clear selection and refresh grid data
            setSelectedRowIds([]);
            setRowSelectionModel(false);
            await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel);
        } catch (error: any) {
            console.error('Error deleting user:', error);
            const errorMessage = error?.message || error?.error || 'Unknown error occurred';
            showSnackbar('error', `Failed to delete ${userName}: ${errorMessage}`);
        } finally {
            setIsDataLoading(false);
        }
    };

    // Function to deactivate users
    const handleDeactivateUsers = async () => {
        if (selectedRowIds.length === 0) {
            showSnackbar('error', 'No users selected for deactivation');
            return;
        }

        try {
            setIsDataLoading(true);
            let successCount = 0;
            let errorCount = 0;

            // Deactivate each user individually
            for (const userId of selectedRowIds) {
                try {
                    await userApi.deactivateUser(userId);
                    successCount++;
                } catch (error: any) {
                    errorCount++;
                    console.error(`Failed to deactivate user ${userId}:`, error);
                }
            }

            // Show appropriate snackbar based on results
            if (successCount > 0 && errorCount === 0) {
                showSnackbar('success', successCount === 1 ? 'User has been deactivated' : `${successCount} users have been deactivated`);
            } else if (successCount > 0 && errorCount > 0) {
                showSnackbar('warning', `${successCount} users deactivated successfully, ${errorCount} failed.`);
            } else {
                showSnackbar('error', 'Failed to deactivate users. Please try again later.');
            }

            // Clear selection and refresh grid data
            setSelectedRowIds([]);
            setRowSelectionModel(false);
            await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel);
        } catch (error) {
            console.error('Error during deactivate operation:', error);
            showSnackbar('error', 'Failed to deactivate users. Please try again later.');
        } finally {
            setIsDataLoading(false);
        }
    };

    // Function to reactivate users
    const handleReactivateUsers = async () => {
        if (selectedRowIds.length === 0) {
            showSnackbar('error', 'No users selected for reactivation');
            return;
        }

        try {
            setIsDataLoading(true);
            let successCount = 0;
            let errorCount = 0;

            // Reactivate each user individually
            for (const userId of selectedRowIds) {
                try {
                    await userApi.reactivateUser(userId);
                    successCount++;
                } catch (error: any) {
                    errorCount++;
                    console.error(`Failed to reactivate user ${userId}:`, error);
                }
            }

            // Show appropriate snackbar based on results
            if (successCount > 0 && errorCount === 0) {
                showSnackbar('success', successCount === 1 ? 'User has been reactivated' : `${successCount} users have been reactivated`);
            } else if (successCount > 0 && errorCount > 0) {
                showSnackbar('warning', `${successCount} users reactivated successfully, ${errorCount} failed.`);
            } else {
                showSnackbar('error', 'Failed to reactivate users. Please try again later.');
            }

            // Clear selection and refresh grid data
            setSelectedRowIds([]);
            setRowSelectionModel(false);
            await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel);
        } catch (error) {
            console.error('Error during reactivate operation:', error);
            showSnackbar('error', 'Failed to reactivate users. Please try again later.');
        } finally {
            setIsDataLoading(false);
        }
    };

    // Function to reset user passwords
    const handleResetUserPasswords = async () => {
        if (selectedRowIds.length === 0) {
            showSnackbar('error', 'No users selected for password reset');
            return;
        }

        try {
            setIsDataLoading(true);
            let successCount = 0;
            let errorCount = 0;

            // Reset password for each user individually
            for (const userId of selectedRowIds) {
                try {
                    // Find the user to get their email
                    const user = allUsersList.find(u => u.id === userId);
                    if (!user || !user.email) {
                        console.error(`User not found or email missing for user ${userId}`);
                        errorCount++;
                        continue;
                    }

                    const authStore = useAuthStore.getState();
                    const {token, user: authUser} = authStore;
                    await authApi.forgetPassword(user.email, authUser.tenantId);
                    successCount++;
                } catch (error: any) {
                    errorCount++;
                    console.error(`Failed to reset password for user ${userId}:`, error);
                }
            }

            // Show appropriate snackbar based on results
            if (successCount > 0 && errorCount === 0) {
                showSnackbar(
                    'success',
                    successCount === 1 ? 'Password reset email sent successfully' : `${successCount} password reset emails sent successfully`
                );
            } else if (successCount > 0 && errorCount > 0) {
                showSnackbar('warning', `${successCount} password reset emails sent successfully, ${errorCount} failed.`);
            } else {
                showSnackbar('error', 'Failed to send password reset emails. Please try again later.');
            }

            // Clear selection and refresh grid data
            setSelectedRowIds([]);
            setRowSelectionModel(false);
            await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel);
        } catch (error) {
            console.error('Error during password reset operation:', error);
            showSnackbar('error', 'Failed to send password reset emails. Please try again later.');
        } finally {
            setIsDataLoading(false);
        }
    };

    useEffect(() => {
        debugger;
        setTimeout(() => {
            loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel, queryOptions);
        }, 10); // Wait 0.01 second after initial load
    }, [paginationModel.page, paginationModel.pageSize, searchQuery, sortModel, queryOptions]);

    // Handle pagination model change
    const handlePaginationModelChange = newPaginationModel => {
        // If page size changed, reset page to 0
        if (newPaginationModel.pageSize !== paginationModel.pageSize) {
            setPaginationModel({
                page: 0,
                pageSize: newPaginationModel.pageSize,
            });
        } else {
            setPaginationModel(newPaginationModel);
        }

        // setPaginationModel(newPaginationModel);
    };

    // Handle sort model change
    const handleSortModelChange = (newSortModel: React.SetStateAction<any[]>) => {
        debugger;
        setSortModel(newSortModel);
        // Reset to first page when sorting changes
        setPaginationModel(prev => ({
            ...prev,
            page: 0,
        }));
    };


    // const onFilterChange = (newFilterApplied: React.SetStateAction<any[]>) => {
    //     setQueryOptions(newFilterApplied);
    // };

    // Add ref to track if data has been fetched
    const hasFetchedData = useRef(false);

    // Network call to get filter options before grid renders
    useEffect(() => {
        // Prevent double execution in development mode
        if (hasFetchedData.current) {
            return;
        }

        const fetchFilterOptions = async () => {
            try {
                hasFetchedData.current = true;
                setIsDataLoading(true);

                const response: FilterResponseDTO = (await userApi.GetFilterOptions()) as FilterResponseDTO;
                // setFilterOptions(dataset as any);

                console.log('Filter options response:', response);

                // Call GetUserCount API
                try {
                    const userCountResponse = await userApi.GetUserCount();
                    console.log('User count response:', userCountResponse);
                    setUserCountData(userCountResponse);
                } catch (userCountError) {
                    console.error('Error fetching user count:', userCountError);
                }

                // After filter options are successfully fetched, call GetUserGridData
                const userResponse = (await fetchUserGridData()) as UserGridResponseDTO;
                userResponse.data.forEach(x => {
                    x.firstName = x.firstName + ' ' + x.lastName;
                });
                const totalRows = userResponse.totalCount;
                const totalPages = userResponse.totalPages;
                setAllUsersList(userResponse.data);

                return response;
            } catch (error) {
                console.error('Error fetching filter options:', error);
                hasFetchedData.current = false; // Reset on error to allow retry
                setIsDataLoading(false); // Reset loading state on error
                return null;
            }
        };

        fetchFilterOptions().then(r => console.log(r));
    }, []);

    useEffect(() => {
        // const supervisorCountMap: { [key: string]: number } = {};
        // const rolesCountMap: { [key: string]: number } = {};
        // const licenseCountMap: { [key: string]: number } = {};
        // const organizationCountMap: { [key: string]: number } = {};
        // const statusCountMap: { [key: string]: number } = {};
        //
        // // Iterate over the ticketRows to count occurrences of both projects and statuses
        // rows.forEach((userRows) => {
        //     const {supervisor, role, license, organization, status} = userRows;
        //
        //     // Count projects
        //     if (supervisor) {
        //         supervisorCountMap[supervisor] = (supervisorCountMap[supervisor] || 0) + 1;
        //     }
        //
        //     rolesCountMap[role] = (rolesCountMap[role] || 0) + 1;
        //
        //     licenseCountMap[license] = (licenseCountMap[license] || 0) + 1;
        //     organizationCountMap[organization] = (organizationCountMap[organization] || 0) + 1;
        //     statusCountMap[status] = (statusCountMap[status] || 0) + 1;
        // });
        //
        // // Helper function to convert count map to array of objects and sort alphabetically
        // const mapToArray = (countMap: { [key: string]: number }) =>
        //     Object.keys(countMap)
        //         .map((key, index) => ({
        //             id: index + 1, // Assign a unique id based on the index
        //             label: key,
        //             count: countMap[key],
        //             checked: false, // Default value for checked
        //         }))
        //         .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically by label
        //
        // setSupervisor(mapToArray(supervisorCountMap));
        // setRoles(mapToArray(rolesCountMap));
        // setLicense(mapToArray(licenseCountMap));
        // setOrganization(mapToArray(organizationCountMap));
        // setStatus(mapToArray(statusCountMap));
        //
        // // Store initial states
        // setInitialSupervisor(mapToArray(supervisorCountMap));
        // setInitialRoles(mapToArray(rolesCountMap));
        // setInitialLicense(mapToArray(licenseCountMap));
        // setInitialOrganization(mapToArray(organizationCountMap));
        // setInitialStatus(mapToArray(statusCountMap));
    }, []);
    //const columns = useMemo(() => getDynamicData(role, managerColumns, technicianColumns), [role]);
    const theme = useTheme();
    const macUp = useMediaQuery((theme: Theme) => theme.breakpoints.down(1400));
    const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
    const smallLaptopSize = useMediaQuery(theme.breakpoints.down(1367));
    const macSize = useMediaQuery(theme.breakpoints.down(1601));
    const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
    return (
        <UserGroupPermissionGuard>
            <Stack pb={2}>
                <Grid
                    container
                    disableEqualOverflow
                    spacing={2}
                >
                     <Grid
                         xs={12}
                         md={6}
                         lg={3}
                     >
                         <CustomWidgetCard
                             onClick={() => handleWidgetClick({
                                 type: 'total',
                                 count: userCountData?.totalUsers,
                                 data: userCountData,
                                 filter: [] // Empty filter to show all users
                             })}
                             widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                             showTitleAndValue={true}
                             showAmount={true}
                             title="Total Users"
                             amount={userCountData?.totalUsers?.toLocaleString()}
                             avatarIcon={faUsers}
                             showAvatarLeft={true}
                             cardHeight="88px"
                             avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                             avatarIconHeight={30}
                             avatarIconWidth={30}
                             iconColor="primary.main"
                             showCardContent={false}
                         />
                     </Grid>
                    {isManager && (
                        <Grid
                            xs={12}
                            md={6}
                            lg={3}
                        >
                         <CustomWidgetCard
                             widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                             showTitleAndValue={true}
                             showAmount={true}
                             title="Active"
                             amount={userCountData?.activeCount?.toLocaleString()}
                             avatarIcon={faUser}
                             showAvatarLeft={true}
                             cardHeight="88px"
                             avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                             avatarIconHeight={30}
                             avatarIconWidth={30}
                             iconColor="primary.main"
                             showBadge={true}
                             badgeColor="#2ED61E"
                             showCardContent={false}
                             onClick={() => handleWidgetClick({
                                 type: 'active',
                                 count: userCountData?.activeCount,
                                 data: userCountData,
                                 filter:[{
                                     'field':'statusId',
                                     'operator':'is',
                                     'id':'Active'
                                 }]
                             })}
                         />
                        </Grid>
                    )}
                    <Grid
                        xs={12}
                        md={6}
                        lg={3}
                    >
                         <CustomWidgetCard
                             widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                             showTitleAndValue={true}
                             showAmount={true}
                             title="Pending"
                             amount={userCountData?.pendingActivationCount?.toLocaleString()}
                             avatarIcon={faUser}
                             showAvatarLeft={true}
                             cardHeight="88px"
                             avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                             avatarIconHeight={30}
                             avatarIconWidth={30}
                             iconColor="primary.main"
                             showBadge={true}
                             badgeColor="red"
                             showCardContent={false}
                             onClick={() => handleWidgetClick({
                                 type: 'pending',
                                 count: userCountData?.pendingActivationCount,
                                 data: userCountData,
                                 filter:[{
                                     'field':'statusId',
                                     'operator':'is',
                                     'id':'ActivationPending'
                                 }]
                             })}
                         />
                    </Grid>
                    <Grid
                        xs={12}
                        md={6}
                        lg={3}
                    >
                         <CustomWidgetCard
                             widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                             showTitleAndValue={true}
                             showAmount={true}
                             cardBackgroundColor={(theme) =>
                                 theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.main'
                             }
                             titleColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.200' : 'white')}
                             title="Deactive"
                             amountColor="white"
                             amount={userCountData?.deactivatedCount?.toLocaleString()}
                             avatarIcon={faUser}
                             showAvatarLeft={true}
                             cardHeight="88px"
                             avatarColor={(theme) =>
                                 theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.main'
                             }
                             avatarIconHeight={30}
                             avatarIconWidth={30}
                             iconColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.200' : 'neutral.100')}
                             showCardContent={false}
                             onClick={() => handleWidgetClick({
                                 type: 'deactive',
                                 count: userCountData?.deactivatedCount,
                                 data: userCountData,
                                 filter:[{
                                     'field':'statusId',
                                     'operator':'is',
                                     'id':'Deactivated'
                                 }]
                             })}
                         />
                    </Grid>
                </Grid>
            </Stack>
            <Card
                sx={{
                    minHeight: 'calc(100vh - 240px)',
                }}
            >
                {/* Custom Toolbar with Date Filter */}
                {showFilterPanel && (
                    <Box
                        sx={{
                            p: 2,
                            borderBottom: 1,
                            borderColor: 'divider',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            flexWrap: 'wrap',
                        }}
                    >
                        {/* Date Range Dropdown */}
                        <FormControl sx={{ minWidth: 150 }}>
                            <InputLabel>Date Range</InputLabel>
                            <Select
                                value={dateFilter.selectedRange}
                                label='Date Range'
                                onChange={e => handleDateRangeChange(e.target.value)}
                                size='small'
                            >
                                <MenuItem value='today'>Today</MenuItem>
                                <MenuItem value='yesterday'>Yesterday</MenuItem>
                                <MenuItem value='last7Days'>Last 7 days</MenuItem>
                                <MenuItem value='last14Days'>Last 14 days</MenuItem>
                                <MenuItem value='last30Days'>Last 30 days</MenuItem>
                                {/*<MenuItem value='custom'>Custom date range</MenuItem>*/}
                            </Select>
                        </FormControl>

                        {/* Custom Date Fields - Only show when custom is selected */}
                        {dateFilter.selectedRange === 'custom' && (
                            <>
                                <TextField
                                    label='Start Date'
                                    type='date'
                                    value={dateFilter.startDate}
                                    onChange={e => handleDateFilterChange('startDate', e.target.value)}
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    size='small'
                                    sx={{ minWidth: 150 }}
                                />
                                <TextField
                                    label='End Date'
                                    type='date'
                                    value={dateFilter.endDate}
                                    onChange={e => handleDateFilterChange('endDate', e.target.value)}
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    size='small'
                                    sx={{ minWidth: 150 }}
                                />
                            </>
                        )}

                        {/* Action Buttons */}
                        <Button variant='contained' onClick={applyDateFilter} disabled={loading} size='small' sx={{ minWidth: 100 }}>
                            Apply Filter
                        </Button>
                        <Button variant='outlined' onClick={clearDateFilter} disabled={loading} size='small' sx={{ minWidth: 100 }}>
                            Clear
                        </Button>

                        {/* Active Filters Display */}
                        {(filters.startDate || filters.endDate) && (
                            <Typography variant='body2' color='text.secondary' sx={{ ml: 'auto' }}>
                                Active: {filters.startDate && new Date(filters.startDate).toLocaleDateString()}
                                {filters.endDate && ` - ${new Date(filters.endDate).toLocaleDateString()}`}
                            </Typography>
                        )}
                    </Box>
                )}
                <div style={{height: 'calc(100vh - 136px)'}}>
                    <StyledDataGrid
                        rows={allUsersList}
                        columns={columns} //columns || []
                        density={density}
                        onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                        sx={dataGridStylesListView}

                        pagination={showPagination}
                        paginationMode='server'
                        paginationModel={paginationModel}
                        onPaginationModelChange={handlePaginationModelChange}


                        sortingMode='server'
                        sortModel={sortModel}
                        onSortModelChange={handleSortModelChange}


                        filterMode="server"
                        filterModel={filterModel}
                        onFilterModelChange={onFilterChange}


                        loading={isDataLoading || isFiltering}
                        rowCount={rowCount}
                        getRowClassName={params => `super-app-theme--${params.row.status}`}
                        pageSizeOptions={[100, 250, 500]}
                        checkboxSelection
                        disableRowSelectionOnClick
                        disableAggregation
                        getRowHeight={() => 'auto'}
                        disableRowGrouping
                        slots={{
                            toolbar: CustomToolbar,
                            noRowsOverlay: CustomNoRowsOverlay,
                            noResultsOverlay: CustomNoResultOverlay,
                        }}
                        slotProps={{

                            filterPanel: {
                                filterFormProps: {
                                    filterColumns,
                                },
                                getColumnForNewFilter,
                            },

                            logicOperators: [GridLogicOperator.And, GridLogicOperator.Or],
                            filterFormProps: {

                                // Customize inputs by passing props
                                logicOperatorInputProps: {
                                    variant: 'outlined',
                                    size: 'small',
                                },
                                columnInputProps: {
                                    variant: 'outlined',
                                    size: 'small',
                                    sx: {mt: 'auto'},
                                },
                                operatorInputProps: {
                                    variant: 'outlined',
                                    size: 'small',
                                    sx: {mt: 'auto'},
                                },
                                valueInputProps: {
                                    InputComponentProps: {
                                        variant: 'outlined',
                                        size: 'small',
                                    },
                                },
                                deleteIconProps: {
                                    sx: {
                                        '& .MuiSvgIcon-root': {color: '#d32f2f'},
                                    },
                                },
                            },
                            panel: {
                                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                                placement: 'bottom-end',
                                ...(isFilterActive === false && {
                                    placement: 'bottom-end',
                                }),
                            },
                            toolbar: {
                                setColumnsButtonEl,
                                loadingState: isDataLoading || loading || isFiltering,
                                showCustomMenuButton: true,
                                showFilterButton: true,
                                onCustomFilterButtonClick,
                                showCustomFilterButton: true,
                                appliedFilterCount: filters.startDate || filters.endDate ? 1 : 0,
                                resetFilters: clearDateFilter,
                                isFiltering, // Pass filtering state to toolbar
                                pendingFilters, // Pass pending filters for visual feedback
                                showInviteButton: false,
                                inviteButtonText: 'Invite',
                                inviteButtonIcon: faUser,
                                onInviteButtonClick: userDrawerOpen,
                                // Search functionality props
                                showSearchBar: true,
                                searchPlaceholder: 'Search name or email address',
                                enableRealTimeFiltering: enableRealTimeSearch,
                                onSearchSubmit: handleSearchSubmitDebounced,
                                customMenuButtonProps: {
                                    buttonText: 'Create',
                                    startIcon: faPlus,
                                    buttonVariant: 'contained',
                                    menuItems: [
                                        {
                                            icon: faUser,
                                            title: 'Single User',
                                            text: 'Set up a single user account',
                                            onClick: () => {
                                                router.push(paths.dashboard.users.createUser.index);
                                                handleClose();
                                            },
                                        },
                                        {
                                            icon: faUsers,
                                            title: 'Bulk User',
                                            text: 'Set up accounts for multiple users',
                                            onClick: () => {
                                                router.push(paths.dashboard.users.bulkUsers.index);
                                                handleClose();
                                            },
                                        },
                                    ],
                                },
                                RowSelectionModel: rowSelectionModel,
                                showEllipsisButton: false,
                                menuItems: [
                                    {
                                        text: 'Deactivate',
                                        onClick: () => {
                                            handleClose();
                                            setDeactivateDialogOpen(true);
                                        },
                                    },
                                    {
                                        text: 'Reactivate',
                                        onClick: () => {
                                            handleClose();
                                            setReactivateDialogOpen(true);
                                        },
                                    },
                                    {
                                        text: 'Resend Activation Email',
                                        onClick: () => {
                                            handleClose();
                                            setResendActivationDialogOpen(true);
                                        },
                                    },
                                    {
                                        text: 'Reset Password',
                                        onClick: () => {
                                            handleClose();
                                            setPasswordResetDialogOpen(true);
                                        },
                                    },
                                ],
                                showEllipsisMenuButton: false,
                                showTrashButton: true,
                                onTrashButtonClick: () => {
                                    setDeleteDialogOpen(true);
                                },
                                showExportButton: true,
                                onExportButtonClick: handleExport,
                                exportButtonText: 'Export',
                                exportButtonIcon: faDownload,
                                // Filter panel configuration from dataset

                            } as any,
                            columnsPanel: {
                                sx: {
                                    [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                                        display: 'none',
                                    },
                                },
                            },
                        }}
                        onRowSelectionModelChange={(newRowSelectionModel: string | any[]) => {
                            setSelectedRowIds(newRowSelectionModel as string[]);
                            setRowSelectionModel(newRowSelectionModel.length > 0);
                        }}
                    />
                </div>
            </Card>
            {/*<Menu*/}
            {/*    id='user-actions-menu'*/}
            {/*    anchorEl={anchorActiveBtn}*/}
            {/*    open={openActiveBtn}*/}
            {/*    onClose={() => {*/}
            {/*        handleClose();*/}
            {/*    }}*/}
            {/*    MenuListProps={{*/}
            {/*        'aria-labelledby': 'user-actions-menu',*/}
            {/*    }}*/}
            {/*>*/}
            {/*    {selectedRowIds.length > 0 &&*/}
            {/*        (() => {*/}
            {/*            const selectedUser = allUsersList.find(user => user.id === selectedRowIds[0]);*/}
            {/*            if (!selectedUser) return null;*/}
            
            {/*            const statusId = selectedUser.statusId;*/}
            {/*            const menuItems = [];*/}
            
            {/*            // Edit - available for all users (first option)*/}
            {/*            menuItems.push(*/}
            {/*                <MenuItem*/}
            {/*                    key='edit'*/}
            {/*                    onClick={() => {*/}
            {/*                        router.push(`${paths.dashboard.users.userDetails.index}?userId=${selectedUser.id}`);*/}
            {/*                        handleClose();*/}
            {/*                    }}*/}
            {/*                >*/}
            {/*                    Edit*/}
            {/*                </MenuItem>*/}
            {/*            );*/}
            
            {/*            // Resend Activation Email - only for Pending Activation*/}
            {/*            if (statusId === UserStatus.PendingActivation) {*/}
            {/*                menuItems.push(*/}
            {/*                    <MenuItem*/}
            {/*                        key='resend-activation'*/}
            {/*                        onClick={() => {*/}
            {/*                            setResendActivationDialogOpen(true);*/}
            {/*                            handleClose();*/}
            {/*                        }}*/}
            {/*                    >*/}
            {/*                        Resend Activation Email*/}
            {/*                    </MenuItem>*/}
            {/*                );*/}
            {/*            }*/}
            
            {/*            // Deactivate - only for Active users*/}
            {/*            if (statusId === UserStatus.Active) {*/}
            {/*                menuItems.push(*/}
            {/*                    <MenuItem*/}
            {/*                        key='deactivate'*/}
            {/*                        onClick={() => {*/}
            {/*                            setDeactivateDialogOpen(true);*/}
            {/*                            handleClose();*/}
            {/*                        }}*/}
            {/*                    >*/}
            {/*                        Deactivate*/}
            {/*                    </MenuItem>*/}
            {/*                );*/}
            {/*            }*/}
            
            {/*            // Reactivate - only for Disabled users*/}
            {/*            if (statusId === UserStatus.Disabled) {*/}
            {/*                menuItems.push(*/}
            {/*                    <MenuItem*/}
            {/*                        key='reactivate'*/}
            {/*                        onClick={() => {*/}
            {/*                            setReactivateDialogOpen(true);*/}
            {/*                            handleClose();*/}
            {/*                        }}*/}
            {/*                    >*/}
            {/*                        Reactivate*/}
            {/*                    </MenuItem>*/}
            {/*                );*/}
            {/*            }*/}
            
            {/*            // Reset Password - for Active and Pending Activation users (System Admins only)*/}
            {/*            if ((statusId === UserStatus.Active || statusId === UserStatus.PendingActivation) && selectedUser.isSystemAdmin === 'true') {*/}
            {/*                menuItems.push(*/}
            {/*                    <MenuItem*/}
            {/*                        key='reset-password'*/}
            {/*                        onClick={() => {*/}
            {/*                            setPasswordResetDialogOpen(true);*/}
            {/*                            handleClose();*/}
            {/*                        }}*/}
            {/*                    >*/}
            {/*                        Reset Password*/}
            {/*                    </MenuItem>*/}
            {/*                );*/}
            {/*            }*/}
            
            {/*            // Delete - available for all users (last option)*/}
            {/*            menuItems.push(*/}
            {/*                <MenuItem*/}
            {/*                    key='delete'*/}
            {/*                    onClick={() => {*/}
            {/*                        setDeleteIndividualDialogOpen(true);*/}
            {/*                        handleClose();*/}
            {/*                    }}*/}
            {/*                    sx={{color: 'error.main'}}*/}
            {/*                >*/}
            {/*                    Delete*/}
            {/*                </MenuItem>*/}
            {/*            );*/}
            
            {/*            return menuItems;*/}
            {/*        })()}*/}
            {/*</Menu>*/}

            <Menu
                id='user-actions-menu'
                anchorEl={anchorActiveBtn}
                open={openActiveBtn}
                onClose={() => {
                    handleClose();
                }}
                MenuListProps={{
                    'aria-labelledby': 'user-actions-menu',
                }}
            >
                {selectedRowIds.length > 0 &&
                    (() => {
                        const selectedUser = allUsersList.find(user => user.id === selectedRowIds[0]);
                        if (!selectedUser) return null;

                        const statusId = selectedUser.statusId;
                        const menuItems = [];

                        // For locked users, show Edit, Unlock and Delete options
                        if (statusId === UserStatus.Locked) {
                            // Edit - available for locked users
                            menuItems.push(
                                <MenuItem
                                    key='edit'
                                    onClick={() => {
                                        router.push(`${paths.dashboard.users.userDetails.index}?userId=${selectedUser.id}`);
                                        handleClose();
                                    }}
                                >
                                    Edit
                                </MenuItem>
                            );

                            // Unlock - only for Locked users
                            menuItems.push(
                                <MenuItem
                                    key='unlock'
                                    onClick={() => {
                                        setUnlockDialogOpen(true);
                                        handleClose();
                                    }}
                                >
                                    Unlock
                                </MenuItem>
                            );

                            // Delete - for locked users with black color
                            menuItems.push(
                                <MenuItem
                                    key='delete'
                                    onClick={() => {
                                        setDeleteIndividualDialogOpen(true);
                                        handleClose();
                                    }}
                                    sx={{ color: 'black' }}
                                >
                                    Delete
                                </MenuItem>
                            );
                        } else {
                            // For non-locked users, show all other options
                            // Edit - available for all users (first option)
                            menuItems.push(
                                <MenuItem
                                    key='edit'
                                    onClick={() => {
                                        router.push(`${paths.dashboard.users.userDetails.index}?userId=${selectedUser.id}`);
                                        handleClose();
                                    }}
                                >
                                    Edit
                                </MenuItem>
                            );

                            // Resend Activation Email - only for Pending Activation
                            if (statusId === UserStatus.PendingActivation) {
                                menuItems.push(
                                    <MenuItem
                                        key='resend-activation'
                                        onClick={() => {
                                            setResendActivationDialogOpen(true);
                                            handleClose();
                                        }}
                                    >
                                        Resend Activation Email
                                    </MenuItem>
                                );
                            }

                            // Deactivate - only for Active users
                            if (statusId === UserStatus.Active) {
                                menuItems.push(
                                    <MenuItem
                                        key='deactivate'
                                        onClick={() => {
                                            setDeactivateDialogOpen(true);
                                            handleClose();
                                        }}
                                    >
                                        Deactivate
                                    </MenuItem>
                                );
                            }

                            // Reactivate - only for Disabled users
                            if (statusId === UserStatus.Disabled) {
                                menuItems.push(
                                    <MenuItem
                                        key='reactivate'
                                        onClick={() => {
                                            setReactivateDialogOpen(true);
                                            handleClose();
                                        }}
                                    >
                                        Reactivate
                                    </MenuItem>
                                );
                            }

                            // Reset Password - for Active and Pending Activation users (System Admins only)
                            if ((statusId === UserStatus.Active || statusId === UserStatus.PendingActivation) && selectedUser.isSystemAdmin === 'true') {
                                menuItems.push(
                                    <MenuItem
                                        key='reset-password'
                                        onClick={() => {
                                            setPasswordResetDialogOpen(true);
                                            handleClose();
                                        }}
                                    >
                                        Reset Password
                                    </MenuItem>
                                );
                            }

                            // Delete - available for all users (last option)
                            menuItems.push(
                                <MenuItem
                                    key='delete'
                                    onClick={() => {
                                        setDeleteIndividualDialogOpen(true);
                                        handleClose();
                                    }}
                                    sx={{ color: 'error.main' }}
                                >
                                    Delete
                                </MenuItem>
                            );
                        }

                        return menuItems;
                    })()}
            </Menu>

            <Menu
                id='project-menu'
                anchorEl={anchorDisabledBtn}
                open={openDisabledBtn}
                onClose={() => {
                    handleClose();
                }}
                MenuListProps={{
                    'aria-labelledby': 'project-menu',
                }}
            >
                <MenuItem
                    onClick={() => {
                        setRowLevelAction(true);
                        setRestoreDialogOpen(true);
                        handleClose();
                    }}
                >
                    Restore
                </MenuItem>
                <MenuItem
                    onClick={() => {
                        setRowLevelAction(true);
                        setDeleteDialogOpen(true);
                        handleClose();
                    }}
                >
                    Delete
                </MenuItem>
            </Menu>

            <Menu
                id='project-menu'
                anchorEl={anchorPendingBtn}
                open={openPendingBtn}
                onClose={() => {
                    handleClose();
                }}
                MenuListProps={{
                    'aria-labelledby': 'project-menu',
                }}
            >
                <MenuItem
                    onClick={() => {
                        handleClose();
                        const selectedUser = allUsersList.find(user => user.id === selectedRowIds[0]);
                        if (selectedUser) {
                            router.push(`${paths.dashboard.users.userDetails.index}?userId=${selectedUser.id}`);
                        }
                    }}
                >
                    Edit
                </MenuItem>
                <MenuItem
                    onClick={() => {
                        setRowLevelAction(true);
                        setDisableDialogOpen(true);
                        handleClose();
                    }}
                >
                    Disable
                </MenuItem>
                <MenuItem
                    onClick={() => {
                        setRowLevelAction(true);
                        setDeleteDialogOpen(true);
                        handleClose();
                    }}
                >
                    Delete
                </MenuItem>
                <MenuItem
                    onClick={() => {
                        handleClose();
                        showSnackbar('success', 'Activation email resent successfully');
                    }}
                >
                    Resend Activation Email
                </MenuItem>
            </Menu>

            <CustomDrawer
                isOpen={openDrawer}
                onClose={userDrawerClose}
                title={'Users & Groups'}
                subTitle={'Invite User(s)'}
                drawerWidth={600}
                actionButton={
                    <>
                        <Button onClick={userDrawerClose} variant='text' sx={{color: 'inherit'}}>
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                userDrawerClose(), showSnackbar('success', 'Invite(s) sent successfully');
                            }}
                            variant='contained'
                        >
                            Send
                        </Button>
                    </>
                }
                content={
                    <Scrollbar sx={{maxHeight: 'calc(100vh - 116px)'}}>
                        <Box component='form' sx={{flexGrow: 1, height: 'auto'}}>
                            <Typography variant='subtitle1' mb={1}>
                                Choose Role
                            </Typography>
                            <Typography variant='body2' color='text.secondary' mb={1.5}>
                                Select a role for the user(s)
                            </Typography>
                            <Stack gap={3} mb={3}>
                                <TextField sx={{width: '100%', fontWeight: 500, fontSize: 20}} select label='Role'
                                           variant='filled'>
                                    {Role.map(option => (
                                        <MenuItem key={option.id} value={option.id}>
                                            {option.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                                <Accordion
                                    expanded={expanded === 'panel1'}
                                    onChange={handleChange('panel1')}
                                    sx={{
                                        borderRadius: '10px !important',
                                    }}
                                >
                                    <AccordionSummary aria-controls='panel1d-content' id='panel1d-header'
                                                      expanded={expanded === 'panel1'}>
                                        <Typography>View Permissions</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Stack gap={2}>
                                            <Stack
                                                gap={1.5}
                                                sx={theme => ({
                                                    flexWrap: 'wrap',
                                                    '& > .MuiChip-root': {
                                                        width: '180px',
                                                        transition: 'background-color 0.3s ease',
                                                        border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                        '&:hover': {
                                                            backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : 'rgba(0, 0, 0, 0.1)',
                                                        },
                                                    },
                                                })}
                                            >
                                                <Typography variant='h6'>Projects</Typography>
                                                <Stack
                                                    gap={1}
                                                    direction='row'
                                                    sx={theme => ({
                                                        flexWrap: 'wrap',
                                                        '& > .MuiChip-root': {
                                                            width: 'auto',
                                                            transition: 'background-color 0.3s ease',
                                                            border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                            '&:hover': {
                                                                backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : 'rgba(0, 0, 0, 0.1)',
                                                            },
                                                        },
                                                    })}
                                                >
                                                    <Chip label='Manage Projects'/>
                                                    <Chip label='View Projects'/>
                                                    <Chip label='Configure Projects'/>
                                                </Stack>
                                            </Stack>
                                            <Stack gap={1.5}>
                                                <Typography variant='h6'>Locations</Typography>
                                                <Stack
                                                    gap={1}
                                                    direction='row'
                                                    sx={theme => ({
                                                        flexWrap: 'wrap',
                                                        '& > .MuiChip-root': {
                                                            width: 'auto',
                                                            transition: 'background-color 0.3s ease',
                                                            border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                            '&:hover': {
                                                                backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : 'rgba(0, 0, 0, 0.1)',
                                                            },
                                                        },
                                                    })}
                                                >
                                                    <Chip label='Manage Locations'/>
                                                    <Chip label='View Locations'/>
                                                    <Chip label='Configure Locations'/>
                                                </Stack>
                                            </Stack>
                                            <Stack gap={1.5}>
                                                <Typography variant='h6'>Tickets</Typography>
                                                <Stack
                                                    gap={1}
                                                    direction='row'
                                                    sx={theme => ({
                                                        flexWrap: 'wrap',
                                                        '& > .MuiChip-root': {
                                                            width: 'auto',
                                                            transition: 'background-color 0.3s ease',
                                                            border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                            '&:hover': {
                                                                backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : 'rgba(0, 0, 0, 0.1)',
                                                            },
                                                        },
                                                    })}
                                                >
                                                    <Chip label='Manage Tickets'/>
                                                    <Chip label='View Tickets'/>
                                                    <Chip label='Configure Tickets'/>
                                                </Stack>
                                            </Stack>
                                            <Stack gap={1.5}>
                                                <Typography variant='h6'>Users</Typography>
                                                <Stack
                                                    gap={1}
                                                    direction='row'
                                                    sx={theme => ({
                                                        flexWrap: 'wrap',
                                                        '& > .MuiChip-root': {
                                                            width: 'auto',
                                                            border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                            '&:hover': {
                                                                backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : 'rgba(0, 0, 0, 0.1)',
                                                            },
                                                        },
                                                    })}
                                                >
                                                    <Chip label='Manage Users'/>
                                                    <Chip label='View Users'/>
                                                    <Chip label='Configure Users'/>
                                                </Stack>
                                            </Stack>
                                        </Stack>
                                    </AccordionDetails>
                                </Accordion>
                            </Stack>
                            <Typography variant='subtitle1' mb={1}>
                                Choose License
                            </Typography>
                            <Typography variant='body2' color='text.secondary' mb={1.5}>
                                Select a License for team members that you are about to invite
                            </Typography>
                            <Stack gap={3} mb={3}>
                                <TextField sx={{width: '100%', fontWeight: 500, fontSize: 20}} select label='License'
                                           variant='filled'>
                                    {License.map(option => (
                                        <MenuItem key={option.id} value={option.id}>
                                            {option.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Stack>
                            <Stack gap={2}>
                                <Stack>
                                    <Typography variant='subtitle1' mb={1}>
                                        Send Invites
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary' mb={0.5}>
                                        Email invitations will be sent to the users. Once accepted, they will gain
                                        access to the selected role.
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary' mb={1.5}>
                                        <strong>Note: </strong>Separate multiple email addresses with commas.
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        label='Email'
                                        placeholder='name@email.com'
                                        name='sendInvites'
                                        multiline
                                        rows={3}
                                        sx={{
                                            mb: 3,
                                        }}
                                    />
                                </Stack>
                                <Stack>
                                    <Typography variant='subtitle1' mb={1}>
                                        Invitation Message
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary' mb={1.5}>
                                        Enter an invitation message to be sent to the users
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        label='Message'
                                        placeholder='Type your invitation message here'
                                        name='inviteMessage'
                                        multiline
                                        rows={3}
                                        sx={{
                                            mb: 3,
                                        }}
                                    />
                                </Stack>
                            </Stack>
                        </Box>
                    </Scrollbar>
                }
            />
            <CustomDialog
                id='dialog-deletion'
                isOpen={isDeleteDialogOpen}
                onClose={handleDialogClose}
                icon={faTrash}
                iconBackgroundColor='error.main'
                title={isRowLevelAction ? 'Delete User' : 'Delete User(s)'}
                content={isRowLevelAction ? 'Are you sure you want to delete this user?' : 'Are you sure you want to delete the selected user(s)?'}
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setDeleteDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
                Button2={async () => {
                    setDeleteDialogOpen(false);
                    await handleDeleteUsers();
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
            />
            <CustomDialog
                isOpen={isDisableDialogOpen}
                onClose={handleDialogClose}
                icon={isRowLevelAction ? faUserSlash : faUsersSlash}
                iconBackgroundColor='warning.main'
                title={isRowLevelAction ? 'Disable User' : 'Disable User(s)'}
                content={
                    <>
                        <Stack gap={1} alignItems='center'>
                            <Typography variant='body2'>
                                {isRowLevelAction
                                    ? 'Are you sure you want to disable this user?'
                                    : 'Are you sure you want to disable the selected user(s)?'}
                            </Typography>
                            {!isRowLevelAction && (
                                <Typography variant='body2'>
                                    <strong>Note:</strong> {'Only active user(s) will be disabled.'}
                                </Typography>
                            )}
                        </Stack>
                    </>
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setDisableDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
                Button2={() => {
                    showSnackbar('success', isRowLevelAction ? 'User disabled successfully' : 'User(s) disabled successfully');
                    setDisableDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
            />
            <CustomDialog
                isOpen={isRestoreDialogOpen}
                onClose={handleDialogClose}
                icon={faArrowsRotate}
                iconBackgroundColor='info.main'
                title={isRowLevelAction ? 'Restore User' : 'Restore User(s)'}
                content={
                    <>
                        <Stack gap={1} alignItems='center'>
                            <Typography variant='body2'>
                                {isRowLevelAction
                                    ? 'Are you sure you want to restore this user?'
                                    : 'Are you sure you want to restore the selected user(s)?'}
                            </Typography>
                            {!isRowLevelAction && (
                                <Typography variant='body2'>
                                    <strong>Note:</strong> {'Only disabled user(s) will be restored.'}
                                </Typography>
                            )}
                        </Stack>
                    </>
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setRestoreDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
                Button2={() => {
                    showSnackbar('success', isRowLevelAction ? 'User restored successfully' : 'User(s) restored successfully');
                    setRestoreDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
            />
            <CustomDialog
                isOpen={isDeactivateDialogOpen}
                onClose={handleDialogClose}
                icon={faUserSlash}
                iconBackgroundColor='warning.main'
                title={isRowLevelAction ? 'Deactivate User' : 'Deactivate User(s)'}
                content={
                    <>
                        <Stack gap={1} alignItems='center'>
                            <Typography variant='body2'>
                                {isRowLevelAction
                                    ? 'Are you sure you want to deactivate this user?'
                                    : 'Are you sure you want to deactivate the selected user(s)?'}
                            </Typography>
                            {!isRowLevelAction && (
                                <Typography variant='body2'>
                                    <strong>Note:</strong> {'Only active user(s) will be deactivated.'}
                                </Typography>
                            )}
                        </Stack>
                    </>
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setDeactivateDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
                Button2={async () => {
                    setDeactivateDialogOpen(false);
                    await handleDeactivateUsers();
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
            />
            <CustomDialog
                isOpen={isReactivateDialogOpen}
                onClose={handleDialogClose}
                icon={faArrowsRotate}
                iconBackgroundColor='success.main'
                title={isRowLevelAction ? 'Reactivate User' : 'Reactivate User(s)'}
                content={
                    <>
                        <Stack gap={1} alignItems='center'>
                            <Typography variant='body2'>
                                {isRowLevelAction
                                    ? 'Are you sure you want to reactivate this user?'
                                    : 'Are you sure you want to reactivate the selected user(s)?'}
                            </Typography>
                            {!isRowLevelAction && (
                                <Typography variant='body2'>
                                    <strong>Note:</strong> {'Only deactivated user(s) will be reactivated.'}
                                </Typography>
                            )}
                        </Stack>
                    </>
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setReactivateDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
                Button2={async () => {
                    setReactivateDialogOpen(false);
                    await handleReactivateUsers();
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
            />
            <CustomDialog
                isOpen={isResendActivationDialogOpen}
                onClose={handleDialogClose}
                icon={faArrowsRotate}
                iconBackgroundColor='info.main'
                title={isRowLevelAction ? 'Resend Activation Email' : 'Resend Activation Email(s)'}
                content={
                    <>
                        <Stack gap={1} alignItems='center'>
                            <Typography variant='body2'>
                                {isRowLevelAction
                                    ? 'Are you sure you want to resend the activation email to this user?'
                                    : 'Are you sure you want to resend activation emails to the selected user(s)?'}
                            </Typography>
                            {!isRowLevelAction && (
                                <Typography variant='body2'>
                                    <strong>Note:</strong> {'Only users with pending activation will receive emails.'}
                                </Typography>
                            )}
                        </Stack>
                    </>
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setResendActivationDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
                Button2={async () => {
                    setResendActivationDialogOpen(false);
                    await handleResendActivationEmail();
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
            />
            <CustomDialog
                isOpen={isPasswordResetDialogOpen}
                onClose={handleDialogClose}
                icon={faArrowsRotate}
                iconBackgroundColor='primary.main'
                title={isRowLevelAction ? 'Reset Password' : 'Reset Password(s)'}
                content={
                    <>
                        <Stack gap={1} alignItems='center'>
                            <Typography variant='body2'>
                                {isRowLevelAction
                                    ? 'Are you sure you want to send a password reset email to this user?'
                                    : 'Are you sure you want to send password reset emails to the selected user(s)?'}
                            </Typography>
                            {!isRowLevelAction && (
                                <Typography variant='body2'>
                                    <strong>Note:</strong> {'Only active and pending activation users will receive emails.'}
                                </Typography>
                            )}
                        </Stack>
                    </>
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setPasswordResetDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
                Button2={async () => {
                    setPasswordResetDialogOpen(false);
                    await handleResetUserPasswords();
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
            />



            <CustomDialog
                isOpen={isUnlockDialogOpen}
                onClose={handleDialogClose}
                icon={faArrowsRotate}
                iconBackgroundColor='success.main'
                title={isRowLevelAction ? 'Unlock User' : 'Unlock User(s)'}
                content={
                    <>
                        <Stack gap={1} alignItems='center'>
                            <Typography variant='body2'>
                                {isRowLevelAction ? 'Are you sure you want to unlock this user?' : 'Are you sure you want to unlock the selected user(s)?'}
                            </Typography>
                        </Stack>
                    </>
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setUnlockDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
                Button2={async () => {
                    setUnlockDialogOpen(false);
                    await handleUnlockUsers();
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
            />
            
            
            
            <CustomDialog
                isOpen={isDeleteIndividualDialogOpen}
                onClose={handleDialogClose}
                icon={faTrash}
                iconBackgroundColor='error.main'
                title='Delete User'
                content={
                    <>
                        <Stack gap={1} alignItems='center'>
                            <Typography variant='body2'>Are you sure you want to delete the selected user?</Typography>
                            {selectedRowIds.length > 0 &&
                                (() => {
                                    const selectedUser = allUsersList.find(user => user.id === selectedRowIds[0]);
                                    return selectedUser ? (
                                        <Typography variant='body2' sx={{fontWeight: 'bold'}}>
                                            {selectedUser.firstName} {selectedUser.lastName} ({selectedUser.email})
                                        </Typography>
                                    ) : null;
                                })()}
                        </Stack>
                    </>
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setDeleteIndividualDialogOpen(false);
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
                Button2={async () => {
                    setDeleteIndividualDialogOpen(false);
                    await handleDeleteIndividualUser();
                    setTimeout(() => {
                        setRowLevelAction(false);
                    }, 1000);
                }}
            />
            {/* Use the AdvancedFiltersPanel component */}
        </UserGroupPermissionGuard>
    );
};
export default Page;
