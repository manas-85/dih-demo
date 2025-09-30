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
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
    FilterColumnsArgs,
    GetColumnForNewFilterArgs,
    GridColDef,
    GridDensity,
    GridFilterModel,
    GridLogicOperator,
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

    const debouncedCallback = useCallback(
        (...args: any[]) => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(() => {
                callbackRef.current(...args);
            }, delay);
        },
        [delay]
    );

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
import {dataset} from '@/app/dashboard/user-group/listings/users/data';
import {deepClone} from "@/utils/helpers";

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
    const allColumnFilters = dataset.columns.find(
        x => x.headerName.toLowerCase().includes(fieldName.toLowerCase()) || x.field.toLowerCase().includes(headerName.toLowerCase())
    );
    return allColumnFilters.filterOperators;
};

const findColumnOptions = (fieldName: string, headerName: string) => {
    const allColumnFilters = dataset.columns.find(
        x => x.headerName.toLowerCase().includes(fieldName.toLowerCase()) || x.field.toLowerCase().includes(headerName.toLowerCase())
    );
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

    const [paginationModel, setPaginationModel] = React.useState({
        page: 0,
        pageSize: 100,
    });

    /**
     * FILTER MANAGEMENT STATE
     * Manages the filter query options that are sent to the backend API
     * This object is populated from the filterModel and passed as 'filterQuery' parameter
     */
    const [queryOptions, setQueryOptions] = React.useState({});

    /**
     * SORT MANAGEMENT STATE
     * Stores the current sort configuration for the data grid
     * Format: [{ field: 'columnName', sort: 'asc' | 'desc' }]
     */
    const [sortModel, setSortModel] = React.useState([]);

    /**
     * DATA GRID STATE
     * Core state for managing grid data and metadata
     */
    const [allUsersList, setAllUsersList] = useState<UserGridDTO[]>([]); // Grid row data
    const [rowCount, setRowCount] = useState(0); // Total count for pagination
    const [userCountData, setUserCountData] = useState<UserStatsWidgetDTO>(null); // Widget statistics
    const [isDataLoading, setIsDataLoading] = useState<boolean>(false); // Loading indicator

    /**
     * FILTER STATE MANAGEMENT (Debounced)
     *
     * filterModel: The active filter configuration applied to the grid
     *   - Updated immediately when user interacts with filters
     *   - Structure: { items: [{ field, operator, value, id }] }
     *
     * pendingFilters: Tracks filters that have been sent to API but not yet confirmed
     *   - Used to prevent duplicate API calls during debounce period
     *
     * isFiltering: Loading state specifically for filter operations
     *   - Shows user feedback while filter data is being fetched
     */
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

    /**
     * WIDGET CLICK HANDLER
     *
     * Purpose: Applies filters when user clicks on dashboard widget cards (e.g., Active Users, Disabled Users)
     *
     * Flow:
     * 1. If widget has no filter (Total Users widget) → Clear all filters and reload
     * 2. If widget has filter data:
     *    a) Transform widget filter format to GridFilterModel format
     *    b) Create queryOptions object for API
     *    c) Update queryOptions state (triggers useEffect → loadGridData)
     *
     * Widget Filter Format (input):
     *   { filter: [{ field: 'statusId', operator: 'equals', id: 2 }] }
     *
     * GridFilterModel Format (for grid):
     *   { items: [{ field: 'statusId', operator: 'equals', value: 2 }], logicOperator: 'and' }
     *
     * Note: This uses queryOptions state (not filterModel) because widget filters
     * are independent from the grid's filter panel
     *
     * @param data - Widget data containing filter configuration
     */
    const handleWidgetClick = (data: any) => {
        debugger;
        console.log('Widget clicked:', data);

        // Scenario 1: Widget without filter (e.g., "Total Users") → Clear all filters
        if (!data.filter || data.filter.length === 0) {
            setFilterModel({items: []});
            setQueryOptions({});
            // Reload data with no filters
            loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel, {});
            return;
        }

        // Scenario 2: Widget with filter (e.g., "Active Users") → Apply filter
        // Transform widget filter format to grid filter format
        const filterItems = data.filter.map((filterItem: any) => ({
            field: filterItem.field,
            operator: filterItem.operator,
            value: filterItem.id, // Note: 'id' from widget becomes 'value' for grid
        }));

        // Create the filter model with AND logic (all conditions must match)
        const newFilterModel = {
            items: filterItems,
            logicOperator: 'and' as GridLogicOperator,
        };

        // Update queryOptions state with the new filter model
        // This triggers the useEffect which reloads grid data
        setQueryOptions(newFilterModel);

        // Note: No need to manually call loadGridData here
        // The useEffect with queryOptions dependency will handle it
        // loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel);
    };

    // This function updates the specific date filter in the state

    // Search handler function


    // Function to toggle search mode


    /**
     * DEBOUNCED FILTER CHANGE HANDLER
     *
     * Purpose: Delays API calls while user is actively adjusting filters
     * - Waits 1000ms (1 second) after last filter change before triggering API call
     * - Prevents excessive API requests during rapid filter adjustments
     * - Updates pendingFilters to track which filters have been sent to API
     *
     * @param newFilterModel - The updated filter configuration from the grid
     */
    const debouncedFilterChange = useDebouncedCallback(async (newFilterModel: GridFilterModel) => {
        try {
            // Load grid data with the new filter model
            await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery, sortModel, newFilterModel);
            // Track the filters that were just applied
            setPendingFilters(newFilterModel);
        } catch (error) {
            // Silently handle filter errors - user will see stale data
            // console.error('Filter error:', error);
        }
    }, 1500); // 1 second delay to batch filter changes

    /**
     * DEBOUNCED SEARCH CHANGE HANDLER
     *
     * Purpose: Delays API calls while user is typing in search box
     * - Waits 300ms after last keystroke before triggering API call
     * - Shows loading indicator during search operation
     * - Preserves existing filter and sort states
     *
     * @param query - The search string entered by the user
     */
    const debouncedSearchChange = useDebouncedCallback(async (query: string) => {
        setIsFiltering(true);
        try {
            // Load grid data with search query while maintaining filters and sorting
            await loadGridData(paginationModel.page, paginationModel.pageSize, query, sortModel, filterModel);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setIsFiltering(false);
        }
    }, 500); // 300ms delay - shorter than filter delay for better search responsiveness

    /**
     * FILTER CHANGE HANDLER
     *
     * Purpose: Handles filter changes from the DataGrid filter panel
     *
     * Flow:
     * 1. Compares new filter model with current to detect actual changes
     * 2. Updates filterModel state immediately for UI responsiveness
     * 3. Validates if filter has meaningful values (not just empty panel opened)
     * 4. Triggers debounced API call only when:
     *    a) Filters changed AND have values (user applied filter)
     *    b) Filters changed AND no values BUT previous had values (user cleared filters)
     *
     * This prevents unnecessary API calls when:
     * - User just opens the filter panel without entering values
     * - Filter panel interactions that don't result in value changes
     *
     * @param newFilterModel - The updated filter configuration from DataGrid
     */
    const onFilterChange = useCallback(
        (newFilterModel: GridFilterModel) => {
            debugger;
            // Check if filters have actually changed (deep comparison via JSON)
            const hasFiltersChanged = JSON.stringify(newFilterModel) !== JSON.stringify(filterModel);

            debugger;
            // console.log(filterOptions);

            // if (filterOptions && newFilterModel) {
            //     newFilterModel.items.forEach((filterItem: any) => {
            //         if (filterItem) {
            //             let filterItemName = filterItem?.field;
            //             let filterField = filterOptions.columns.find(x => x.field?.toLowerCase() == filterItemName?.toLowerCase()).filterField;
            //             if (filterItem == filterField) {
            //
            //             } else {
            //                 filterItem.field = filterField;
            //             }
            //         }
            //     });
            // }


            // Update state immediately for UI responsiveness
            setFilterModel(newFilterModel);

            // Check if any filter has a meaningful value (not undefined, null, or empty string)
            const hasFilterValues = newFilterModel.items.some(item => item.value !== undefined && item.value !== null && item.value !== '');

            // Scenario 1: Filters changed and have values → Apply filters
            if (hasFiltersChanged && hasFilterValues) {
                debouncedFilterChange(newFilterModel);
            }
            // Scenario 2: Filters changed, no values now, but had values before → Clear filters
            else if (hasFiltersChanged && !hasFilterValues && filterModel.items.length > 0) {
                debouncedFilterChange(newFilterModel);
            }
            // Scenario 3: No meaningful change → Do nothing (prevents empty panel API calls)
        },
        [debouncedFilterChange, filterModel]
    );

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

    /**
     * RESET FILTERS FUNCTION
     *
     * Purpose: Clears all active filters and returns grid to unfiltered state
     *
     * Resets:
     * 1. appliedFilters: Custom advanced filter state
     * 2. Individual filter states: supervisor, roles, license, organization, status
     * 3. Grid filter panel: filterModel and pendingFilters
     * 4. Search query
     * 5. Advanced filters panel UI state
     *
     * Note: After resetting state, the useEffect dependency on queryOptions
     * will trigger loadGridData to reload unfiltered data
     *
     * Used by: Clear filters button, reset actions
     */
    const resetFilters = () => {
        console.log('reset filters');

        // Reset advanced filter state
        setAppliedFilters({
            supervisor: [],
            role: [],
            license: [],
            organization: [],
            status: [],
            lastLogin: null,
        });

        // Reset individual filter selections to their initial values
        setSupervisor(initialSupervisor);
        setRoles(initialRoles);
        setLicense(initialLicense);
        setOrganization(initialOrganization);
        setStatus(initialStatus);

        // Reset grid filter panel states
        setFilterModel({items: []}); // Clear active filters
        setPendingFilters({items: []}); // Clear pending filters
        setSearchQuery(''); // Clear search

        // Reset advanced filters panel UI if it exists
        if (advancedFiltersPanelRef.current) {
            console.log('clear all clicked');
            advancedFiltersPanelRef.current.handleClearAll();
        }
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

    const filterColumns = ({field, columns, currentFilters}: FilterColumnsArgs) => {
        // Allow multiple filters on the same column by removing the restriction
        // that prevents already filtered fields from being used again
        return columns.filter(colDef => colDef?.filterable).map(column => column.field);
    };

    const getColumnForNewFilter = ({currentFilters, columns}: GetColumnForNewFilterArgs) => {
        // Allow multiple filters on the same column by removing the restriction
        // that prevents already filtered fields from being used again
        const columnForNewFilter = columns
            .filter(colDef => colDef?.filterable && colDef?.filterOperators?.length)
            .find(colDef => colDef?.filterOperators?.length);
        return columnForNewFilter?.field ?? null;
    };

    // Function to get filterOperators for a column by matching field name
    const getFilterOperators = (fieldName: string) => {
        const filterData = dataset.columns.find(
            col => col.field?.toLowerCase() === fieldName.toLowerCase() || col.filterField?.toLowerCase() === fieldName.toLowerCase()
        );
        return filterData?.filterOperators;
    };

    // Function to get filterOptions for a column by matching field name
    const getFilterOptions = (fieldName: string) => {
        const filterData = dataset.columns.find(
            col => col.field?.toLowerCase() === fieldName.toLowerCase() || col.filterField?.toLowerCase() === fieldName.toLowerCase()
        );
        return filterData?.filterOptions;
    };

    const columns: GridColDef[] = [
        {
            field: 'fullName ',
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
            valueOptions: getFilterOptions('status'),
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

            valueGetter: params => {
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

            valueGetter: params => {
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
        // Hidden filterable columns - never visible but available in filters and column menu
        {
            field: 'email',
            filterable: true,
            headerName: 'Email',
            hideable: false,
            sortable: true,
            type: 'string',
        },
        {
            field: 'phoneNo',
            filterable: true,
            headerName: 'Phone Number',
            hideable: false,
            sortable: true,
            type: 'string',
        },
        {
            field: 'updatedAt',
            filterable: true,
            headerName: 'Updated At',
            hideable: false,
            sortable: true,
            type: 'dateTime',
            valueGetter: params => {
                if (!params) return null;
                const date = new Date(params);
                return isNaN(date.getTime()) ? null : date;
            },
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

    /**
     * FETCH USER GRID DATA (API Call)
     *
     * Purpose: Low-level API call wrapper for fetching user grid data
     * - Manages loading state
     * - Calls backend API with provided parameters
     * - Handles errors and propagates them to caller
     *
     * @param incomingParams - Object containing: page, pageSize, filterQuery, searchQuery, sortModel
     * @returns Promise<UserGridResponseDTO> - Grid data with rows and metadata
     */
    const fetchUserGridData = async (incomingParams?: any ) => {
        try {
            setIsDataLoading(true);
            var passingParams=deepClone(incomingParams);
            if (filterOptions && passingParams.filterQuery) {
                passingParams.filterQuery?.items?.forEach((filterItem: any) => {
                    if (filterItem) {
                        let filterItemName = filterItem?.field.trim();
                        let filterField = filterOptions?.columns?.find(x => x.field?.toLowerCase() == filterItemName?.toLowerCase())?.filterField;
                        if (filterItemName == filterField) {
                        } else {
                            filterItem.field = filterField;
                        }
                        if(filterItem.value==undefined || filterItem.value == null || filterItem.value == "") {
                            filterItem.value = "";
                        }
                    }
                });
            }
            debugger;
            
            const response = await userApi.GetUserGridData(passingParams);
            console.log('User grid data response:', response);
            return response;
        } catch (error) {
            // Log errors for debugging
            //console.error('Error fetching user grid data:', error);
            throw error;
        } finally {
            setIsDataLoading(false);
        }
    };

    /**
     * LOAD GRID DATA (Main Data Loading Function)
     *
     * Purpose: Orchestrates data fetching with all filters, search, sort, and pagination
     *
     * Parameters Priority:
     * - Uses incoming parameters if provided (for explicit updates)
     * - Falls back to state values if not provided (for maintaining current state)
     *
     * Data Flow:
     * 1. Builds params object with all grid configurations
     * 2. Calls API via fetchUserGridData
     * 3. Transforms response data:
     *    - Combines firstName and lastName into single field
     *    - Normalizes status IDs for consistency
     * 4. Updates grid state with new data and row count
     *
     * @param page - Current page number (0-indexed)
     * @param pageSize - Number of rows per page
     * @param incomingsearchQuery - Search text (optional, uses state if not provided)
     * @param incomingSortModel - Sort configuration (optional, uses state if not provided)
     * @param incomingQueryOptions - Filter model (optional, uses state if not provided)
     */
    const loadGridData = async (
        page: number,
        pageSize: number,
        incomingsearchQuery?: string,
        incomingSortModel?: any[],
        incomingQueryOptions?: any
    ) => {
        // Build API parameters - prioritize incoming params, fallback to state
        const params = {
            page: page,
            pageSize: pageSize,
            filterQuery: incomingQueryOptions || queryOptions || undefined, // Filter model passed as filterQuery
            searchQuery: incomingsearchQuery || searchQuery || undefined, // Search text
            sortModel: incomingSortModel || sortModel, // Sort configuration
        };

       
        

        // Fetch data from API
        let resultSet = (await fetchUserGridData(params, filterOptions)) as UserGridResponseDTO;

        // Transform response data for grid consumption
        resultSet.data.forEach(x => {
            // Combine first and last name into single display field
            x.firstName = x.firstName + ' ' + x.lastName;

            // Normalize status IDs for consistent filtering/sorting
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

        // Update grid state with fetched data
        const totalRows = resultSet.totalCount;
        const totalPages = resultSet.totalPages;
        setRowCount(totalRows); // For pagination
        setAllUsersList(resultSet.data); // Grid rows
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
    };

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

    /**
     * GRID DATA SYNCHRONIZATION EFFECT
     *
     * Purpose: Automatically reloads grid data when any of the dependencies change
     *
     * Triggers on changes to:
     * - paginationModel.page: User navigates to different page
     * - paginationModel.pageSize: User changes rows per page
     * - searchQuery: User searches for specific text
     * - sortModel: User sorts by column
     * - queryOptions: Filter state changes (from widget clicks or other sources)
     *
     * Note: 10ms delay prevents race conditions during component initialization
     *
     * IMPORTANT: filterModel changes are NOT in dependencies because:
     * - Filters are handled separately via debounced onFilterChange callback
     * - This prevents duplicate API calls for the same filter action
     * - queryOptions is used here for widget-based filtering, not grid filter panel
     */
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
        setSortModel(newSortModel);
        setPaginationModel(prev => ({
            ...prev,
            page: 0,
        }));
    };

    const hasFetchedData = useRef(false);

    useEffect(() => {
        if (hasFetchedData.current) {
            return;
        }

        const fetchFilterOptions = async () => {
            try {
                hasFetchedData.current = true;
                setIsDataLoading(true);

                const response: FilterResponseDTO = (await userApi.GetFilterOptions()) as FilterResponseDTO;
                setFilterOptions(response);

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
                <Grid container disableEqualOverflow spacing={2}>
                    <Grid xs={12} md={6} lg={3}>
                        <CustomWidgetCard
                            onClick={() =>
                                handleWidgetClick({
                                    type: 'total',
                                    count: userCountData?.totalUsers,
                                    data: userCountData,
                                    filter: [], // Empty filter to show all users
                                })
                            }
                            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                            showTitleAndValue={true}
                            showAmount={true}
                            title='Total Users'
                            amount={userCountData?.totalUsers?.toLocaleString()}
                            avatarIcon={faUsers}
                            showAvatarLeft={true}
                            cardHeight='88px'
                            avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                            avatarIconHeight={30}
                            avatarIconWidth={30}
                            iconColor='primary.main'
                            showCardContent={false}
                        />
                    </Grid>
                    {isManager && (
                        <Grid xs={12} md={6} lg={3}>
                            <CustomWidgetCard
                                widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                                showTitleAndValue={true}
                                showAmount={true}
                                title='Active'
                                amount={userCountData?.activeCount?.toLocaleString()}
                                avatarIcon={faUser}
                                showAvatarLeft={true}
                                cardHeight='88px'
                                avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                                avatarIconHeight={30}
                                avatarIconWidth={30}
                                iconColor='primary.main'
                                showBadge={true}
                                badgeColor='#2ED61E'
                                showCardContent={false}
                                onClick={() =>
                                    handleWidgetClick({
                                        type: 'active',
                                        count: userCountData?.activeCount,
                                        data: userCountData,
                                        filter: [
                                            {
                                                field: 'status',
                                                operator: 'is',
                                                id: 'Active',
                                            },
                                        ],
                                    })
                                }
                            />
                        </Grid>
                    )}
                    <Grid xs={12} md={6} lg={3}>
                        <CustomWidgetCard
                            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                            showTitleAndValue={true}
                            showAmount={true}
                            title='Pending'
                            amount={userCountData?.pendingActivationCount?.toLocaleString()}
                            avatarIcon={faUser}
                            showAvatarLeft={true}
                            cardHeight='88px'
                            avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
                            avatarIconHeight={30}
                            avatarIconWidth={30}
                            iconColor='primary.main'
                            showBadge={true}
                            badgeColor='red'
                            showCardContent={false}
                            onClick={() =>
                                handleWidgetClick({
                                    type: 'pending',
                                    count: userCountData?.pendingActivationCount,
                                    data: userCountData,
                                    filter: [
                                        {
                                            field: 'status',
                                            operator: 'is',
                                            id: 'ActivationPending',
                                        },
                                    ],
                                })
                            }
                        />
                    </Grid>
                    <Grid xs={12} md={6} lg={3}>
                        <CustomWidgetCard
                            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
                            showTitleAndValue={true}
                            showAmount={true}
                            cardBackgroundColor={theme => (theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.main')}
                            titleColor={theme => (theme.palette.mode === 'dark' ? 'neutral.200' : 'white')}
                            title='Deactive'
                            amountColor='white'
                            amount={userCountData?.deactivatedCount?.toLocaleString()}
                            avatarIcon={faUser}
                            showAvatarLeft={true}
                            cardHeight='88px'
                            avatarColor={theme => (theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.main')}
                            avatarIconHeight={30}
                            avatarIconWidth={30}
                            iconColor={theme => (theme.palette.mode === 'dark' ? 'neutral.200' : 'neutral.100')}
                            showCardContent={false}
                            onClick={() =>
                                handleWidgetClick({
                                    type: 'deactive',
                                    count: userCountData?.deactivatedCount,
                                    data: userCountData,
                                    filter: [
                                        {
                                            field: 'status',
                                            operator: 'is',
                                            id: 'Deactivated',
                                        },
                                    ],
                                })
                            }
                        />
                    </Grid>
                </Grid>
            </Stack>
            <Card
                sx={{
                    minHeight: 'calc(100vh - 240px)',
                }}
            >
                {/* <Box
          sx={{
            py: 2,
            px: 2,
          }}
        >
          <UserFilterBar
            placeHolderText="Search Users"
            openDrawer={userDrawerOpen}
          /> 
        </Box> */}
                <div style={{height: 'calc(100vh - 136px)'}}>
                    <StyledDataGrid
                        rows={allUsersList}
                        columns={columns} //columns || []
                        density={density}
                        onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                        sx={dataGridStylesListView}
                        initialState={{
                            columns: {
                                columnVisibilityModel: {
                                    email: false,
                                    phoneNo: false,
                                    updatedAt: false,
                                },
                            },
                        }}
                        pagination={showPagination}
                        paginationMode='server'
                        paginationModel={paginationModel}
                        onPaginationModelChange={handlePaginationModelChange}


                        sortingMode='server'
                        sortModel={sortModel}
                        onSortModelChange={handleSortModelChange}


                        filterMode='server'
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
                                showFilterButton: false,
                                onCustomFilterButtonClick,
                                showCustomFilterButton: false,
                                appliedFilterCount, // Use memoized filter count here
                                resetFilters,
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
                                    sx={{color: 'black'}}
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
                                    sx={{color: 'error.main'}}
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
