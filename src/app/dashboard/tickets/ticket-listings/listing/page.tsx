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
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import React, { useEffect, ElementRef, useState, useCallback, useRef } from 'react';
import { apiClient } from 'src/lib/api/client';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'src/lib/hooks/use-router';
import {
  GridColDef,
  useGridApiRef,
  GridRowSelectionModel,
  GridDensity,
  GridFilterModel,
  GridSortModel,
  GridLogicOperator,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridRenderEditCellParams,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  useGridApiContext,
  GridPaginationModel,
} from '@mui/x-data-grid';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Grid from '@mui/material/Unstable_Grid2';
import LinearProgress from '@mui/material/LinearProgress';
import {
  faCircleInfo,
  faEllipsisStrokeVertical,
  faMemoCircleCheck,
  faPlus,
  faTrash,
  faAngleDown,
  faTimes,
  faBallotCheck,
  faRectangleVerticalHistory,
  faFileCircleQuestion,
  faCircleCheck,
  faTriangleExclamation,
  faListCheck,
  faClock,
  faDownload,
  faArrowsRotate,
} from '@fortawesome/pro-light-svg-icons';

import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  formatCustomCompleteDate,
  formatCustomTime,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { ticketRows, defaultTicketRows } from 'src/app/dashboard/tickets/table-data/ticket-table';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useLoadingDelay, useDateTimeFormats, useFilterPanel } from '@/custom-hooks';
import useMediaQuery from '@mui/material/useMediaQuery';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { locationRows } from 'src/app/dashboard/tickets/table-data/ticket-locations';
import NextLink from 'next/link';
import { Scrollbar } from 'src/components/scrollbar';
import { faFlag, faFlagPennant } from '@fortawesome/pro-solid-svg-icons';

import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { TicketsEdit } from 'src/app/dashboard/tickets/tickets-edit-drawer/customTicketsEdit';
import { useMemo } from 'react';
import LoadingButton from '@mui/lab/LoadingButton';
import { BulkCreationDrawer } from './tickets-bulk-creation/customBulkCreation';
import { SelectMultipleLocationDrawer } from 'src/app/dashboard/tickets/tickets-select-multi-location-drawer/selectMultiLocationsDrawer';
import { TaskRow } from './tickets-bulk-creation/customBulkCreation';
import { TicketCreationDrawer } from './create-ticket/components/TicketCreationDrawer';
import { TicketEditDrawer } from './edit-ticket/components/TicketEditDrawer';
import { ticketsApi } from 'src/app/api/tickets';
import { GetGridFilterOptionsResponse } from '@/types/tickets';
import { ticketTypesApi, ticketTypesApi as ticketTypesAPIInstance } from 'src/app/api/ticket-types';
import { TicketTypeDto } from '@/types/ticket-types';
import { FilterModel } from '@/types/mui-grid-types';
import dayjs from 'dayjs';
import { useAuth } from 'src/lib/stores/auth-store';
import { formatExportTimestamp } from 'src/custom-components/reusable-functions/functions';
import { downloadFileFromBase64, downloadFileFromBlob, createDownloadProgressTracker, createPreparingProgressTracker } from '@/lib/utils/helpers';
import { DataGridId } from '@/types/dataGridState';
import { usePersistentDataGridState } from '@/lib/hooks/use-persistent-data-grid-state';
import {
  getApiFieldName as getApiFieldNameUtil,
  getGridFieldName as getGridFieldNameUtil,
  getApiValue as getApiValueUtil,
  getFilterOptions as getFilterOptionsUtil,
  convertGridFilterToApiFilter as convertGridFilterToApiFilterUtil,
  createSeparatedFilterModels,
  createFilterChangeHandler,
  extractTypeFilterIds,
  createTypeFilterIdsKey,
  isAllTypesSelected,
  createTypeFilterHandler,
  useGridFieldNameConversion,
  createClearFiltersHandler,
} from '@/lib/utils/grid-state-persistence-helpers';
import { createAsyncSearchFilterOperators } from '@/lib/utils/async-filter-operators';



interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

interface Params {
  id: string | number;
  field: string;
}

type AppliedFilters = {
  ticketID: string[];
  ticketType: string[];
  status: string[];
  project: string[];
  createdBy: string[];
  workflow: string[];
  priority: string[];
  'location(s)': string[];
  date: Date | null;
  createdOn: Date[];
  planneddate: Date[];
  completionDate: Date[];
  // createdOn: Date | null;
  // planneddate: Date | null;
  // completionDate: Date | null;
};

const normalizeCategoryName: any = (categoryName: string) => {
  return categoryName
    .replace(/\s+/g, '') // Remove spaces
    .replace(/^./, str => str.toLowerCase()); // Make the first character lowercase
};

// Custom debounced callback hook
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

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const { user } = useAuth();
  const theme = useTheme();
  // const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef1>(null);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const apiRef = useGridApiRef();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const macSizeDown = useMediaQuery(theme.breakpoints.down(1601));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  const loading = useLoadingDelay(1000);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [isBulkSuccessDialogOpen, setBulkSuccessDialogOpen] = useState(false);
  const [isBulkDiscardDialogOpen, setBulkDiscardDialogOpen] = useState(false);
  const [isUnarchiveOpen, setUnarchiveOpen] = useState(false);
  const [isUnarchiveSingleOpen, setUnarchiveSingleOpen] = useState(false);
  const [isArchiveSingleOpen, setArchiveSingleOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ticketsToDelete, setTicketsToDelete] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [isMenuButtonText, setMenuButtonText] = useState<string>('All');
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [bulkFormReset, setBulkFormReset] = useState<boolean>(false);
  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();

  // Density is now managed by usePersistentDataGridState hook

  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);

  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null);
  const openExportMenu = Boolean(exportAnchorEl);
  const showPagination = ticketRows.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [projects, setProjects] = useState<filterHeaderType[]>([]); // Specify the type here
  const [status, setStatus] = useState<filterHeaderType[]>([]);
  const [ticketsType, setTicketsType] = useState<filterHeaderType[]>([]);
  const [createdBy, setCreatedBy] = useState<filterHeaderType[]>([]);
  const [workflow, setWorkflow] = useState<filterHeaderType[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<filterHeaderType[]>([]);
  const [location, setLocation] = useState<filterHeaderType[]>([]);
  const [ticketID, setTicketID] = useState<filterHeaderType[]>([]);

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Created On': null, // Single date
    'Planned date': [null, null], // Date range
    'Completion Date': null, // Single date
  });

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    'Location(s)': [], // Initially empty
    'Created By': [],
    Project: [],
  });

  const [initialProjects, setInitialProjects] = useState<filterHeaderType[]>([]);
  const [initialTicketsType, setInitialTicketsType] = useState<filterHeaderType[]>([]);
  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);
  const [initialAssignees, setInitialAssignees] = useState<filterHeaderType[]>([]);
  const [initialWorkflow, setInitialWorkflow] = useState<filterHeaderType[]>([]);
  const [initialPriorityFilter, setInitialPriorityFilter] = useState<filterHeaderType[]>([]);
  const [initialLocation, setInitialLocation] = useState<filterHeaderType[]>([]);
  const [initialTicketId, setInitialTicketId] = useState<filterHeaderType[]>([]);
  const [isDescriptionValue, setDescriptionValue] = useState<string>('');
  const [isMaxLength, setMaxLength] = useState<number>(500);

  const [drawerOpen, setDraweropen] = useState<boolean>(false);
  const [editDrawerOpen, setEditDrawerOpen] = useState<boolean>(false);
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [editingTicketNumber, setEditingTicketNumber] = useState<string | null>(null);
  const [isSuccessDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);

  const [filterTypes, setFilterTypes] = useState<string[]>([]);
  const [filteredRows, setFilteredRows] = useState(ticketRows);

  const [activeRows, setActiveRows] = useState(filteredRows); // Default to filteredRows initially
  const [useCustomFilters, setUseCustomFilters] = useState(false); // Default to using default filters (filteredRows)

  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [buttonLoading, setButtonLoading] = React.useState(false);
  // const [filterCategories, setFilterCategories] = useState<FilterCategoryMapping[]>([]);
  const [gridFilterOptions, setGridFilterOptions] = useState<GetGridFilterOptionsResponse | null>(null);
  const [ticketTypes, setTicketTypes] = useState<TicketTypeDto[]>(null);
  const [isLoadingTicketTypes, setIsLoadingTicketTypes] = useState<boolean>(true);

  // Server-side state variables
  const [ticketsData, setTicketsData] = useState<any[]>([]);
  // Start with loading true - will be set to false after first data fetch completes
  const [isLoadingTickets, setIsLoadingTickets] = useState<boolean>(true);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);

  const [appliedFilters, setAppliedFilters] = useState({
    ticketID: [],
    ticketType: [],
    status: [],
    project: [],
    createdBy: [],
    workflow: [],
    priority: [],
    'location(s)': [],
    date: null,
    createdOn: [],
    planneddate: [],
    completionDate: [],
  });

  const quickFilterLabels: QuickFilterType[] = [
    { id: 1, value: 'pending', label: 'Pending Tickets' },
    { id: 2, value: 'overdue', label: 'Overdue Tickets' },
    { id: 3, value: 'completed', label: 'Closed Tickets' },
  ];

  const getDrawerOpenWidth = (macSize: boolean, laptopSize: boolean, laptopSmallSize: boolean): number => {
    if (macSize && !laptopSize) {
      return 190;
    } else if (laptopSize && !laptopSmallSize) {
      return 190;
    } else if (laptopSmallSize) {
      return 190;
    } else {
      return 214;
    }
  };

  const getDrawerCloseWidth = (macSize: boolean, laptopSize: boolean, laptopSmallSize: boolean): number => {
    if (macSize && !laptopSize) {
      return 210;
    } else if (laptopSize && !laptopSmallSize) {
      return 200;
    } else if (laptopSmallSize) {
      return 200;
    } else {
      return 245;
    }
  };

  const drawerOpenResponsiveWidth = getDrawerOpenWidth(macSize, laptopSize, laptopSmallSize);
  const drawerCloseResponsiveWidth = getDrawerCloseWidth(macSize, laptopSize, laptopSmallSize);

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

  // Mapping column header names to corresponding data and state setters
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    // 'Ticket ID': {
    //   name: 'Ticket ID',
    //   items: ticketID,
    //   onChange: setTicketID,
    //   isExpanded: true,
    //   fieldType: 'text', // Add field type
    // },
    'Location(s)': {
      name: 'Location(s)',
      items: location,
      onChange: setLocation,
      isExpanded: true,
      selectedDropdownValue: selectedDropdownValue['Location(s)'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Location(s)'), // Use the generic handler
      fieldType: 'dropdown',
    },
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
      isExpanded: true,
      fieldType: 'text',
    },
    Priority: {
      name: 'Priority',
      items: priorityFilter,
      onChange: setPriorityFilter,
      isExpanded: true,
      fieldType: 'text',
    },
    Status: {
      name: 'Status',
      items: status,
      onChange: setStatus,
      isExpanded: true,
      fieldType: 'text',
    },
    Project: {
      name: 'Project',
      items: projects,
      onChange: setProjects,
      selectedDropdownValue: selectedDropdownValue['Project'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Project'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Created By': {
      name: 'Created By',
      items: createdBy,
      onChange: setCreatedBy,
      selectedDropdownValue: selectedDropdownValue['Created By'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Created By'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Created On': {
      name: 'Created On',
      value: dateFilters['Created On'], // Use dateFilters for this field
      onChange: handleDateChange('Created On'), // Use generic date change handler
      fieldType: 'date', // Date field
    },
    'Planned date': {
      name: 'Planned date',
      value: dateFilters['Planned date'], // Use dateFilters for this field
      onChange: handleDateChange('Planned date'), // Use generic date change handler
      fieldType: 'dateRange', // Date field
    },
    'Completion Date': {
      name: 'Completion Date',
      value: dateFilters['Completion Date'], // Use dateFilters for this field
      onChange: handleDateChange('Completion Date'), // Use generic date change handler
      fieldType: 'date', // Date field
    },
  };

  // Memoize customFilteredRows to avoid unnecessary recalculations
  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return ticketRows.filter(row => {
      let matches = true;

      // if (appliedFilters?.ticketID?.length > 0) {
      //   matches = matches && appliedFilters.ticketID.some((ticketID) => row.ticket === ticketID);
      // }

      if (appliedFilters?.ticketType?.length > 0) {
        matches = matches && appliedFilters.ticketType?.some(type => row.type.includes(type));
      }

      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status?.some(status => row.status === status);
      }

      if (appliedFilters?.createdBy?.length > 0) {
        matches = matches && appliedFilters.createdBy?.some(createdBy => row.owner.includes(createdBy));
      }

      if (appliedFilters?.workflow?.length > 0) {
        matches = matches && appliedFilters.workflow?.some(workflow => row.ticketForm === workflow);
      }

      if (appliedFilters?.priority?.length > 0) {
        matches = matches && appliedFilters.priority?.some(priority => row.priority === priority);
      }

      if (appliedFilters?.project?.length > 0) {
        matches = matches && appliedFilters.project?.some(project => row.project === project);
      }

      if (appliedFilters?.['location(s)']?.length > 0) {
        matches = matches && appliedFilters['location(s)']?.some(location => row.location === location);
      }

      if (Array.isArray(appliedFilters?.createdOn) && appliedFilters?.createdOn?.length > 0) {
        const createdDate = new Date(row?.startDate);
        const selectedDate = new Date(appliedFilters?.createdOn[0]);

        matches =
          matches &&
          createdDate.getFullYear() === selectedDate.getFullYear() &&
          createdDate.getMonth() === selectedDate.getMonth() &&
          createdDate.getDate() === selectedDate.getDate();
      }

      if (appliedFilters?.planneddate?.length > 0 && appliedFilters?.planneddate[0] && appliedFilters?.planneddate[1]) {
        const createdDate = new Date(row?.plannedDate);
        const startDate = new Date(appliedFilters?.planneddate[0]);
        const endDate = new Date(appliedFilters?.planneddate[1]);

        matches =
          matches &&
          createdDate >= startDate && // Check if createdDate is after or equal to startDate
          createdDate <= endDate; // Check if createdDate is before or equal to endDate
      }

      if (Array.isArray(appliedFilters?.completionDate) && appliedFilters?.completionDate?.length > 0) {
        const createdDate = new Date(row?.completionDate);
        const selectedDate = new Date(appliedFilters?.completionDate[0]);
        matches =
          matches &&
          createdDate.getFullYear() === selectedDate.getFullYear() &&
          createdDate.getMonth() === selectedDate.getMonth() &&
          createdDate.getDate() === selectedDate.getDate();
      }

      return matches;
    });
  }, [appliedFilters, ticketRows]); // Memoize to avoid recomputation unless ticketRows or appliedFilters change

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      ticketID: [],
      ticketType: [],
      status: [],
      project: [],
      createdBy: [],
      workflow: [],
      priority: [],
      'location(s)': [],
      date: null,
      createdOn: [],
      planneddate: [],
      completionDate: [],
    });
    // Reset filters to their initial state
    setTicketID(initialTicketId);
    setProjects(initialProjects);
    setStatus(initialStatus);
    setTicketsType(initialTicketsType);
    setCreatedBy(initialAssignees);
    setWorkflow(initialWorkflow);
    setPriorityFilter(initialPriorityFilter);
    setLocation(initialLocation);
    console.log('advancedFiltersPanelRef ', advancedFiltersPanelRef.current);

    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      // Call handleClearAll from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.handleClearAll();
    }
    preventPanelOpen = true; // Set the flag to prevent panel opening
  };
  // Memoize applied filter count to avoid unnecessary re-renders
  // const appliedFilterCount = useMemo(() => {
  //   let count = 0;

  //   Object.keys(appliedFilters).forEach((key) => {
  //     const filterValue = appliedFilters[key as keyof AppliedFilters];

  //     if (Array.isArray(filterValue) && filterValue.length > 0) {
  //       count += filterValue.length; // Count each individual filter in the array
  //     } else if (filterValue && !Array.isArray(filterValue)) {
  //       count += 1; // Count date or other non-array filters as 1
  //     }
  //   });

  //   return count;
  // }, [appliedFilters]); // Only recalculate the filter count when appliedFilters change

  const handleDockChange = (isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
    console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
  };
  const handleDrawerClose = () => {
    setDraweropen(false);
  };

  const handleSuccessDialogClose = () => {
    setBulkSuccessDialogOpen(false);
    setSuccessDialogOpen(false);
  };

  // Search functionality handler
  const handleSearchSubmitDebounced = (searchValue: string) => {
    setSearchQuery(searchValue);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleCancelDialogClose = () => {
    setBulkDiscardDialogOpen(false);
    setCancelDialogOpen(false);
  };

  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
    console.log('advancedFiltersPanelRef ', advancedFiltersPanelRef.current);

    if (advancedFiltersPanelRef.current) {
      // Call resetTabValue from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const fetchGridFilterOptions = async () => {
    try {
      const response = await ticketsApi.getGridFilterOptions();
      console.log('response', response);
      setGridFilterOptions(response);
    } catch (error) {
      console.error('Error fetching filter options:', error);
    }
  };

  // Function to get filterOptions for a column by matching field name
  const getFilterOptions = useCallback((fieldName: string) => {
    return getFilterOptionsUtil(gridFilterOptions, fieldName);
  }, [gridFilterOptions]);

  // Function to get column config for async filter operators
  const getColumnConfig = useCallback(
    (fieldName: string) => {
      return gridFilterOptions?.columns?.find(col => col.field?.toLowerCase() === fieldName.toLowerCase());
    },
    [gridFilterOptions]
  );

  // Function to get filter operators for a column (async search if supported, default otherwise)
  const getFilterOperators = useCallback(
    (fieldName: string) => {
      const columnConfig = getColumnConfig(fieldName);
      return createAsyncSearchFilterOperators({
        columnConfig,
        entity: 'tickets',
        staticOptions: columnConfig?.filterOptions,
      });
    },
    [getColumnConfig]
  );

  // Fetch all ticket types to check if any exist
  const fetchTicketTypes = async () => {
    try {
      setIsLoadingTicketTypes(true);
      const response = await ticketTypesAPIInstance.getAllTicketTypes();
      console.log('Ticket types response:', response);
      setTicketTypes(response);
    } catch (error) {
      console.error('Error fetching ticket types:', error);
      setTicketTypes([]);
    } finally {
      setIsLoadingTicketTypes(false);
    }
  };

  // Helper function to get API field name from grid filter options
  const getApiFieldName = useCallback((columnField: string): string => {
    return getApiFieldNameUtil(gridFilterOptions, columnField);
  }, [gridFilterOptions]);

  // Function to convert API field names back to grid column field names
  // This is used when loading persisted state to convert API field names back to grid field names
  const getGridFieldName = useCallback((apiField: string): string => {
    return getGridFieldNameUtil(gridFilterOptions, apiField);
  }, [gridFilterOptions]);

  // Generic persistent grid state (sort, filter, density, column visibility)
  const {
    sortModel,
    filterModel: gridFilterModel,
    density,
    columnVisibilityModel,
    typeFilterSelection,
    isStateLoaded,
    getCombinedFilterModel,
    handleSortModelChange,
    handleFilterModelChange,
    handleDensityChange,
    handleColumnVisibilityModelChange,
    setTypeFilterSelection,
  } = usePersistentDataGridState(DataGridId.TicketsList, {
    enableTypeFilterPersistence: true,
    typeFilterFieldName: 'TicketTypeId',
    // Use the same field name converter as API calls to ensure consistency
    fieldNameConverter: getApiFieldName,
    // Convert API field names back to grid column field names when loading persisted state
    fieldNameReverseConverter: getGridFieldName,
    // Wait for gridFilterOptions to load before fetching persisted state
    // This ensures field name conversion can happen immediately when state is loaded
    isReadyToLoad: () => {
      return !!gridFilterOptions?.columns;
    },
  });

  // Ticket Type quick filter (AUG-363 - multi-select support) - use generic typeFilterSelection from hook
  // typeFilterSelection stores filter items, extract IDs for use
  const selectedTicketTypeIds = extractTypeFilterIds(typeFilterSelection);
  
  // Create a stable string representation for dependency tracking
  const selectedTicketTypeIdsKey = useMemo(() => {
    return createTypeFilterIdsKey(selectedTicketTypeIds);
  }, [selectedTicketTypeIds]);

  // Helper function to get API value from grid filter options
  const getApiValue = useCallback((columnField: string, itemValue: any): any => {
    return getApiValueUtil(gridFilterOptions, columnField, itemValue);
  }, [gridFilterOptions]);

  // Convert MUI Grid filter to API filter format
  const convertGridFilterToApiFilter = useCallback((gridFilter: GridFilterModel): FilterModel => {
    return convertGridFilterToApiFilterUtil(gridFilter, getApiFieldName, getApiValue);
  }, [getApiFieldName, getApiValue]);

  // Fetch tickets data from API
  const fetchTicketsData = async (request: any) => {
    // Cancel any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new AbortController for this request
    const currentController = new AbortController();
    abortControllerRef.current = currentController;

    try {
      setIsLoadingTickets(true);
      setTicketsError(null);

      // Add globalSearch to the request if searchQuery exists
      const requestWithSearch = {
        ...request,
        globalSearch: searchQuery || undefined,
      };

      const response = await ticketsApi.getTicketsGrid(requestWithSearch);

      // Only update state if this request wasn't cancelled
      if (!currentController.signal.aborted) {
        setTicketsData(response.data || []);
        setTotalCount(response.totalCount || 0);
        setTotalPages(response.totalPages || 0);
        setCurrentPage(response.page || 1);
        setPageSize(response.pageSize || 100);

        const initialColors = response.data.map((row, index) => ({
          id: row.id,
          color: getColorByIndex(index),
          lighterColor: getLighterColorByIndex(index),
        }));
        setAvatarBackgroundColors(initialColors);
        setIsLoadingTickets(false);
      }
    } catch (error: any) {
      // Don't show error or update loading state if request was cancelled
      if (error?.isCancelled || error?.status === 0 || error?.message === 'Request was cancelled') {
        console.log('Request cancelled - newer request initiated');
        return;
      }

      // Only update error state if this request wasn't cancelled
      if (!currentController.signal.aborted) {
        console.error('Error fetching tickets:', error);
        // setTicketsError('Failed to fetch tickets data');
        // showSnackbar('error', 'Failed to load tickets data');
        setIsLoadingTickets(false);
      }
    }
  };

  // Debounced filter change handler - triggers API call when filters are actually applied
  const debouncedFilterChange = useDebouncedCallback(async (newFilterModel: GridFilterModel) => {
    // Create separated filter models: column filters (AND) and global filters (OR)
    const { filterModel, globalFilterModel } = createSeparatedFilterModels(
      newFilterModel,
      typeFilterSelection,
      getApiFieldName,
      getApiValue
    );

    await fetchTicketsData({
      page: 1, // Reset to first page when filters change
      pageSize: pageSize,
      globalSearch: searchQuery,
      sortModel: sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }],
      filterModel,
      globalFilterModel,
    });
  }, 500); // 0.5 second delay to batch filter changes

  // Server-side filtering handler
  const onFilterChange = createFilterChangeHandler({
    handleFilterModelChange,
    gridFilterModel,
    debouncedFilterChange,
  });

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
    setSelectedRowId(rowId.toString());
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
    setDeleteDialogOpen(false);
  };

  // Handle single ticket delete
  const handleSingleDelete = (ticketId: string) => {
    setTicketsToDelete([ticketId]);
    setDeleteDialogOpen(true);
  };

  // Handle bulk ticket delete
  const handleBulkDelete = () => {
    if (selectedRows.length === 0) {
      showSnackbar('warning', 'Please select tickets to delete');
      return;
    }
    setTicketsToDelete(selectedRows as string[]);
    setDeleteDialogOpen(true);
  };

  // Execute delete operation
  const executeDelete = async () => {
    if (ticketsToDelete.length === 0) return;

    try {
      setIsDeleting(true);

      let response;
      const isPlural = ticketsToDelete.length > 1;

      if (ticketsToDelete.length === 1) {
        // Single ticket deletion
        response = await ticketsApi.deleteTicket(ticketsToDelete[0]);
      } else {
        // Multiple tickets deletion
        response = await ticketsApi.bulkDeleteTickets({
          ticketIds: ticketsToDelete,
        });
      }

      if (response) {
        showSnackbar('success', `Ticket${isPlural ? 's' : ''} deleted successfully.`);

        // Clear selection and close dialog
        setSelectedRows([]);
        setRowSelectionModel(false);
        setDeleteDialogOpen(false);
        setTicketsToDelete([]);

        // Refetch the grid data with separated filter models
        const { filterModel, globalFilterModel } = createSeparatedFilterModels(
          gridFilterModel,
          typeFilterSelection,
          getApiFieldName,
          getApiValue
        );
        await fetchTicketsData({
          page: currentPage,
          pageSize: pageSize,
          sortModel: sortModel,
          filterModel,
          globalFilterModel,
          globalSearch: searchQuery,
        });
      } else {
        showSnackbar('error', `Failed to delete ticket${isPlural ? 's' : ''}`);
      }
    } catch (error: any) {
      console.error('Error deleting tickets:', error);
      const isPlural = ticketsToDelete.length > 1;
      const responseMessage = error?.error?.message || (typeof error?.error === 'string' ? error.error : null) || error?.message;
      showSnackbar('error', responseMessage || `Failed to delete ticket${isPlural ? 's' : ''}. Please try again.`);
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  // Export functionality
  const handleExport = async (format: 'Export' | 'Print' = 'Export') => {
    try {
      // Generate filename with timestamp
      const timestamp = formatExportTimestamp();
      const fileName = `Tickets List Export - ${timestamp}`;

      // Export based on selected format
      if (format === 'Export') {
        // Check if there are no tickets to export
        if (totalCount === 0) {
          showSnackbar('info', 'No tickets available to export.');
          return;
        }

        // Get visible columns in display order
        const visibleColumns = (apiRef.current?.getVisibleColumns() || [])
          .filter(col => {
            // Filter out internal columns (checkbox, actions, icons, etc.)
            if (col.field === '__check__' || col.field === 'Actions' || col.field === 'icons') {
              return false;
            }
            return true;
          })
          .map(col => col.field)
          .filter(Boolean); // Remove any undefined/null fields

        // Prepare separated filter models (column filters + global filters)
        const { filterModel: baseFilterModel, globalFilterModel } = createSeparatedFilterModels(
          gridFilterModel,
          typeFilterSelection,
          getApiFieldName,
          getApiValue
        );
        let finalFilterModel: any = {
          items: [...(baseFilterModel.items || [])],
          linkOperator: baseFilterModel.linkOperator || 'And',
        };

        // Add selected row IDs filter if any rows are selected
        if (selectedRows && selectedRows.length > 0) {
          const selectedRowFilter = {
            field: 'Id',
            operator: 'isAnyOf',
            value: selectedRows as string[],
          };
          finalFilterModel.items.push(selectedRowFilter);
        }

        // Prepare export request with current grid state
        const exportRequest = {
          gridRequest: {
            sortModel:
              sortModel.length > 0
                ? sortModel.map(sort => ({
                    field: sort.field,
                    sort: sort.sort,
                  }))
                : [{ field: 'createdAt', sort: 'desc' }],
            filterModel: finalFilterModel,
            globalFilterModel: globalFilterModel,
            globalSearch: searchQuery || undefined, // Add global search query from search bar
          },
          options: {
            selectedColumns: visibleColumns.length > 0 ? visibleColumns : undefined, // Send visible columns in display order, or undefined for all
          },
        };

        // Start the export job
        const exportResponse = await ticketsApi.exportTicketsGrid(exportRequest);

        if (exportResponse.jobId) {
          // Handle async export with job polling
          const response = await pollExportJobStatus(exportResponse.jobId, fileName);
          console.log('🔄 Export response:', response);
        } else {
          // Handle sync export (direct file download)
          if (exportResponse.fileContents) {
            try {
              downloadFileFromBase64(exportResponse.fileContents, exportResponse.fileName || fileName, exportResponse.contentType);
              showSnackbar('success', 'Your export is ready and has been downloaded.');
            } catch (error) {
              console.error('Error downloading file:', error);
              showSnackbar('error', "We couldn't complete the export. Please try again.");
            }
          }
        }
      } else if (format === 'Print') {
        apiRef.current.exportDataAsPrint({
          fileName: fileName,
          allColumns: false,
        });
        showSnackbar('success', 'Print preview opened successfully');
      }
    } catch (error) {
      console.error(`Error exporting ${format} file:`, error);
      showSnackbar('error', "We couldn't complete the export. Please try again.");
    }
  };

  // Poll export job status and download when complete
  const pollExportJobStatus = async (jobId: string, fileName: string) => {
    const maxAttempts = 60; // 2 minutes max (2 second intervals)
    let attempts = 0;

    // Start the preparing progress tracker to show periodic messages during export preparation
    const preparingTracker = createPreparingProgressTracker(showSnackbar);
    preparingTracker.start();

    const poll = async () => {
      try {
        attempts++;
        const statusResponse = await ticketsApi.pollExportStatus(jobId);

        if (statusResponse.status === 'completed') {
          // Stop the preparing tracker since export is now complete
          preparingTracker.stop();
          
          // Download the completed file
          // Set up periodic progress messages during download
          const progressTracker = createDownloadProgressTracker(showSnackbar);
          progressTracker.start();
          
          try {
            const fileBlob = await ticketsApi.downloadExportFile(jobId);
            
            // Stop the progress tracker once download completes
            progressTracker.stop();
            
            try {
              downloadFileFromBlob(fileBlob, fileName);
              showSnackbar('success', 'Your export is ready and has been downloaded.');
            } catch (error) {
              console.error('Error downloading file:', error);
              showSnackbar('error', "We couldn't complete the export. Please try again.");
            }
          } catch (error) {
            // Stop the progress tracker on error
            progressTracker.stop();
            console.error('Error downloading file:', error);
            showSnackbar('error', "We couldn't complete the export. Please try again.");
          }
        } else if (statusResponse.status === 'failed') {
          // Stop the preparing tracker on failure
          preparingTracker.stop();
          showSnackbar('error', "We couldn't complete the export. Please try again.");
        } else if ((statusResponse.status === 'queued' || statusResponse.status === 'processing') && attempts < maxAttempts) {
          // Continue polling - the preparing tracker will show periodic messages
          setTimeout(poll, 2000); // Poll every 2 seconds
        } else if (attempts >= maxAttempts) {
          // Stop the preparing tracker on timeout
          preparingTracker.stop();
          showSnackbar('error', "We couldn't complete the export. Please try again.");
        }
      } catch (error) {
        // Stop the preparing tracker on error
        preparingTracker.stop();
        console.error('Error polling export status:', error);
        showSnackbar('error', "We couldn't complete the export. Please try again.");
      }
    };

    poll();
  };

  const handleExportButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setExportAnchorEl(event.currentTarget);
  };

  // Handle export menu close
  const handleExportMenuClose = () => {
    setExportAnchorEl(null);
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
    localStorage.setItem('TicketID', params.value);
    localStorage.setItem('TicketStatus', params.row.status);
  };

  const columns: GridColDef[] = [
    {
      field: 'ticketId',
      headerName: 'Ticket ID',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'string',
      display: 'flex',
      hideable: false, // Ticket ID cannot be hidden
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Ticket ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Box
                sx={{
                  '& a': {
                    color: 'text.primary',
                    textDecoration: 'none',
                    fontWeight: '500',
                    minWidth: '100%',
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
                  href={paths.dashboard.tickets.mainRouteDetail + '/' + params.row.id + '/' + encodeURIComponent(params.row.ticketId) + '/' + 'summary'}
                  onClick={() => {
                    setLocalStorageValues(params);
                  }}
                  onAuxClick={e => {
                    // Handle right-click or middle-click to ensure localStorage is set
                    if (e.button === 1 || e.button === 2) {
                      setLocalStorageValues(params);
                    }
                  }}
                >
                  {params.value}
                </Link>
                <Tooltip title={params.row.description} placement='right'>
                  <SvgIcon
                    className='descriptionIcon'
                    sx={{
                      fontSize: 14,
                      color: theme => (theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900'),
                      ml: '4px',
                    }}
                  >
                    <FontAwesomeIcon icon={faCircleInfo} />
                  </SvgIcon>
                </Tooltip>
              </Box>
            )}
          </>
        );
      },
    },
    {
      field: 'ticketTypeName',
      headerName: 'Type',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'singleSelect',
      display: 'flex',
      valueOptions: getFilterOptions('ticketTypeName'),
      renderCell: (params: any) => {
        return <>{loading ? <Skeleton animation='wave' variant='rounded' width={120} /> : params.value}</>;
      },
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={120} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Type
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'formName',
      headerName: 'Form',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      display: 'flex',
      type: 'string',
      renderCell: (params: any) => {
        return <>{loading ? <Skeleton animation='wave' variant='rounded' width={120} /> : params.value}</>;
      },
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={120} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Form
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'locations',
      headerName: 'Location',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'singleSelect',
      valueOptions: getFilterOptions('locations'),
      filterOperators: getFilterOperators('locations'),
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Location
              </Typography>
            )}
          </>
        );
      },

      renderCell: (params: any) => {
        const items = Array.isArray(JSON.parse(params?.value)) ? JSON.parse(params?.value) : [];
        if (loading) {
          return <Skeleton animation='wave' variant='rounded' width={150} />;
        }
        if (!items.length) {
          return null;
        }
        const first = items[0];
        const remaining = items.length - 1;
        const remainingLabels =
          remaining > 0
            ? items
                .slice(1)
                .map((x: any) => x?.label)
                .filter(Boolean)
            : [];
        return (
          <Stack direction='row' gap={0.5} alignItems='center'>
            <NextLink
              title={first?.label}
              key={first?.value}
              href={`/dashboard/locations/location-details/${first?.value}/${encodeURIComponent(first?.label)}/summary`}
              target='_blank'
              rel='noopener noreferrer'
              passHref
              style={{ textDecoration: 'none' }}
            >
              <Typography variant='body2' color='text.primary' sx={{ textDecoration: 'none !important', cursor: 'pointer' }}>
                {(first?.label || '').length > 15 ? `${(first?.label || '').slice(0, 15)}...` : first?.label || ''}
              </Typography>
            </NextLink>
            {remaining > 0 && (
              <Tooltip title={remainingLabels.join(', ')} placement='top' arrow>
                <Chip
                  label={`+${remaining}`}
                  size='small'
                  variant='outlined'
                  sx={{ height: 20, borderRadius: 1.5, fontSize: 12, px: 0.5, cursor: 'pointer' }}
                />
              </Tooltip>
            )}
          </Stack>
        );
      },
    },
    {
      field: 'currentStatusName',
      headerName: 'Status',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'singleSelect',
      valueOptions: getFilterOptions('currentStatusName'),
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Status
              </Typography>
            )}
          </>
        );
      },

      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <SeverityPill
                sx={theme => ({
                  color: params.row.statusColor,
                  backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(params.row.statusColor || '#1269BA', 0.2),
                  borderColor: convertHexToRGBA(params.row.statusColor || '#1269BA', 0.2),
                  borderStyle: 'solid',
                  borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                })}
              >
                {params.value}
              </SeverityPill>
            )}
          </>
        );
      },
    },
    {
      field: 'priorityName',
      headerName: 'Priority',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'singleSelect',
      valueOptions: getFilterOptions('priorityName'),
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Priority
              </Typography>
            )}
          </>
        );
      },

      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.row.ticketPriorityId) {
          case 1:
            color = 'info';
            break;
          case 2:
            color = 'primary';
            break;
          case 3:
            color = 'warning';
            break;
          case 4:
            color = 'error';
            break;
          default:
            color = 'secondary';
        }

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Stack alignItems='center' gap={2} direction='row'>
                <SvgIcon fontSize='small' sx={{ color: theme.palette[color].main, width: '14px' }}>
                  <FontAwesomeIcon icon={faFlagPennant} />
                </SvgIcon>
                <Typography
                  sx={theme => ({
                    color: 'text.primary',
                    textTransform: 'capitalize',
                  })}
                  variant='body2'
                >
                  {params.value || '--'}
                </Typography>
              </Stack>
            )}
          </>
        );
      },
    },
    {
      field: 'assignees',
      headerName: 'Assignee',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'singleSelect',
      filterOperators: getFilterOperators('assignees'),
      display: 'flex',
      renderCell: (params: any) => {
        const items = (() => {
          try {
            const parsed = JSON.parse(params?.value);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return Array.isArray(params?.value) ? params.value : [];
          }
        })();
        if (loading) {
          return <Skeleton animation='wave' variant='rounded' width={130} />;
        }
        if (!items.length) return null;
        return items.length > 1 ? (
          <AvatarGroup
            max={5}
            sx={{
              '& .MuiAvatarGroup-avatar': {
                height: 25,
                width: 25,
              },
            }}
          >
            {items.map((user: any, index: number) => {
              const displayName = typeof user === 'string' ? user : user?.label || user?.name || user?.fullName || '';
              return (
                <Tooltip title={displayName} key={`${displayName}-${index}`}>
                  <Avatar
                    className={'Class-' + index}
                    sx={{
                      width: '25px',
                      marginRight: '2px',
                      height: '25px',
                      fontSize: '12px',
                      backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
                    }}
                    {...stringAvatar(displayName)}
                  />
                </Tooltip>
              );
            })}
          </AvatarGroup>
        ) : (
          items.map((user: any, index: number) => {
            const displayName = typeof user === 'string' ? user : user?.label || user?.name || user?.fullName || '';
            return (
              <Box key={`${displayName}-${index}`}>
                <Stack direction='row' gap={1} alignItems='center'>
                  <Avatar
                    sx={{
                      width: '25px',
                      height: '25px',
                      fontSize: '12px',
                      backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
                    }}
                    {...stringAvatar(displayName)}
                  />
                  {displayName}
                </Stack>
              </Box>
            );
          })
        );
      },
    },
    {
      field: 'createdByUserName',
      headerName: 'Created By',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={130} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Created By
              </Typography>
            )}
          </>
        );
      },

      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : (
            <>
              {params.value.length > 1 ? (
                <>
                  {/*return (*/}
                  <>
                    <Box>
                      <Stack direction='row' gap={1} alignItems='center'>
                        <Avatar
                          sx={{
                            width: '25px',
                            height: '25px',
                            fontSize: '12px',
                            backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
                          }}
                          {...stringAvatar(params.value)}
                        />
                        {params.value}
                      </Stack>
                    </Box>
                  </>
                  {/*);*/}
                </>
              ) : (
                <></>
              )}
            </>
          )}
        </>
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Created On',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'dateTime',
      display: 'flex',
      valueGetter: (value: any) => (value ? new Date(value) : null),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={120} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Created On
              </Typography>
            )}
          </>
        );
      },
      renderCell: params => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={150} />
          ) : (
            <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
              {' '}
              {params?.value && dayjs(params.value).isValid() ? dayjs(params.value).format('YYYY-MMM-DD h:mm A') : '--'}
            </Box>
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
      align: 'center',
      cellClassName: 'option-cell',
      flex: 1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' height={30} width={30} />
          ) : (
            <IconButton
              aria-label='project-menu'
              sx={{ width: '34px' }}
              onClick={e => {
                handleProjectBtn(e, params.row.id);
              }}
            >
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
            </IconButton>
          )}
        </>
      ),
    },
  ];

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
    .map(column => {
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

  // Memoize applied filter count to avoid unnecessary re-renders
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

    Object.keys(appliedFilters).forEach(key => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];
      const category = categoryMap[key]; // Get the category configuration

      if (!category) return; // Skip if category is not found
      if (Array.isArray(filterValue)) {
        if (category.fieldType === 'dateRange' && filterValue.length === 2 && filterValue[0] !== null && filterValue[1] !== null) {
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

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);

  const [createDrawer, setCreateDrawer] = React.useState(false);
  const resetTicketCreationFormRef = React.useRef<(() => void) | null>(null);

  const createDrawerOpen = React.useCallback(() => {
    setCreateDrawer(true);
  }, []);

  const createDrawerCloseByMistake = React.useCallback(() => {
    setCancelDialogOpen(true);
  }, []);

  // Create Drawer Items Start

  const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
      padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
      padding: theme.spacing(1),
    },
  }));

  // const [locationList, setLocationList] = useState([
  //   'FL04A',
  //   'IN01A',
  //   'MD102A',
  //   'NY01A',
  //   'OH103A',
  //   'OH105A',
  //   'MD02C',
  //   'MD100A',
  //   'GA103D',
  //   'MI100B',
  //   'GA104D',
  //   'PA103A',
  //   'NJ02C',
  //   'WV100A',
  //   'VA101A',
  //   'PA108D',
  //   'IN104A',
  //   'NJ01C',
  //   'VA100A',
  //   'PA101B',
  //   'IL04A',
  //   'PA104A',
  //   'PA102B',
  //   'MA100A',
  //   'MI101H',
  //   'IN105F',
  //   'VA103A',
  // ]);
  const [locationsOptions, setLocationsOptions] = useState<string[]>([]);
  const [locationsLoading, setLocationsLoading] = useState<boolean>(false);

  // const users = [
  //   { id: 1, name: 'David Taylor' },
  //   { id: 2, name: 'Mark Cooper' },
  //   { id: 3, name: 'Simon Moore' },
  //   { id: 4, name: 'Eva Wilson' },
  //   { id: 5, name: 'Zoe Jackson' },
  //   { id: 6, name: 'Grace Russell' },
  //   { id: 7, name: 'Jamie Anderson' },
  //   { id: 8, name: 'Max Harris' },
  //   { id: 9, name: 'Sophia Bailey' },
  //   { id: 10, name: 'Olivia Thomas' },
  //   { id: 11, name: 'James Brooks' },
  // ];
  const [assigneesOptions, setAssigneesOptions] = useState<{ id: string; name: string }[]>([]);
  const [assigneesLoading, setAssigneesLoading] = useState<boolean>(false);

  // const employee = [
  //   { id: 1, name: 'David Taylor' },
  //   { id: 2, name: 'Mark Cooper' },
  //   { id: 3, name: 'Simon Moore' },
  //   { id: 4, name: 'Eva Wilson' },
  //   { id: 5, name: 'Zoe Jackson' },
  // ];

  const vehicles = [
    { id: 1, regNo: 'GHT430', vehicle: 'Sedan', status: 'Occupied' },
    { id: 2, regNo: 'HRS782', vehicle: 'Sedan', status: 'Occupied' },
    { id: 3, regNo: 'GKS586', vehicle: 'Hilux', status: 'Available' },
    { id: 4, regNo: 'FDA805', vehicle: 'Ford', status: 'Available' },
    { id: 5, regNo: 'HKS682', vehicle: 'Sedan', status: 'Occupied' },
    { id: 6, regNo: 'GIT468', vehicle: 'Hilux', status: 'Occupied' },
    { id: 7, regNo: 'VAH985', vehicle: 'Sedan', status: 'Occupied' },
  ];

  const drivers = [
    { id: 1, name: 'Ross Pearson', contact: '+1 (757) 555-1234', status: 'Occupied' },
    { id: 2, name: 'Jason Stewart', contact: '+1 (214) 555-5678', status: 'Occupied' },
    { id: 3, name: 'Aaron Johnson', contact: '+1 (757) 555-9876', status: 'Available' },
    { id: 4, name: 'Derek Adams', contact: '+1 (210) 555-4321', status: 'Available' },
    { id: 5, name: 'Daniel Martinez', contact: '+1 (512) 555-2468', status: 'Occupied' },
  ];

  const travelFrom = [
    { id: 1, name: 'Houston' },
    { id: 2, name: 'Austin' },
    { id: 3, name: 'Arlington' },
    { id: 4, name: 'Chesapeake' },
    { id: 5, name: 'Richmond' },
  ];

  const travelTo = [
    { id: 1, name: 'Norfolk' },
    { id: 2, name: 'Dallas' },
    { id: 3, name: 'Hampton' },
    { id: 4, name: 'San Antonio' },
    { id: 5, name: 'Austin' },
  ];

  const [recurrenceList, setRecurrenceList] = useState(['None', 'Daily', 'Weekly', 'Monthly', 'Custom']);

  const [selectedTicketType, setSelectedTicketType] = useState<string[]>([]);
  const [selectedTicketForm, setSelectedTicketForm] = useState<string[]>([]);
  const [selectedTravelFrom, setSelectedTravelFrom] = useState<string[]>([]);
  const [isStartDate, setStartDate] = useState<any>(null);
  const [isEndDate, setEndDate] = useState<any>(null);
  const [selectedTravelTo, setSelectedTravelTo] = useState<string[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<string[]>([]);
  const [singleLocationSelected, setSingleLocationSelected] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');
  const [assigneeCount, setAssigneeCount] = useState<any | null>([]);
  const [employeeCount, setEmployeeCount] = useState<any | null>([]);
  const [recurrenceInputValue, setRecurrenceInputValue] = useState('');
  const [openBootstrapDialog, setOpenBootstrapDialog] = useState(false);
  const [weekToggled, setWeekToggled] = useState('10');
  const [files, setFiles] = useState<File[]>([]);

  const [priority, setPriority] = useState('');
  const [priorities, setPriorities] = useState<string[]>([]);
  const [prioritiesLoading, setPrioritiesLoading] = useState<boolean>(false);

  const handlePriority = (event: React.MouseEvent<HTMLElement>, newPriority: string) => {
    setPriority(newPriority);
  };

  // moved below selectedTicketTypeId declaration

  // Ticket Types and Workflows from API
  // const [ticketTypes, setTicketTypes] = useState<{ id: string; name: string }[]>([]);
  const [ticketTypesApi, setTicketTypesApi] = useState<string[]>([]);
  const [ticketTypesLoading, setTicketTypesLoading] = useState<boolean>(false);
  // AUG-363: Ticket Type quick filter multi-select - now managed by usePersistentDataGridState hook
  const [workflowOptions, setWorkflowOptions] = useState<string[]>([]);
  const [workflowLoading, setWorkflowLoading] = useState<boolean>(false);
  const [ticketTypeConfiguration, setTicketTypeConfiguration] = useState<any>(null);
  const [configurationLoading, setConfigurationLoading] = useState<boolean>(false);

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
            return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
          }
          return '';
        })
        .join('');
    } else if (typeof name === 'string') {
      // Handle single string name
      const nameParts = name?.split(' ');
      return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    } else {
      return '';
    }
  };

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li key={key} {...props}>
      <Stack direction='row' alignItems='center' spacing={1}>
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor: avatarBackgroundColors.find(color => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography variant='body2'>{option.name}</Typography>
      </Stack>
    </li>
  );

  const bootstrapDialogOpen = () => {
    setOpenBootstrapDialog(true);
  };
  const bootstrapDialogClose = () => {
    setOpenBootstrapDialog(false);
  };

  const checkRecurrenceData = () => {
    setRecurrenceInputValue('Daily from 16/09/2024 to 10/10/2024, 2 occurrences');
  };

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles(prevFiles => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles(prevFiles => prevFiles.filter(_file => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
    setUploadDocumentComplete(false);
  }, []);

  const handleWeekChange = (event: SelectChangeEvent) => {
    setWeekToggled(event.target.value as string);
  };

  const [radioValue, setRadioValue] = React.useState('opt1');

  const handleRadioChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRadioValue((event.target as HTMLInputElement).value);
  };

  const resetTheForm = () => {
    // Reset local page state
    setPriority('');
    setAssigneeCount([]);
    setEmployeeCount([]);
    setLocationInputValue('');
    setRecurrenceInputValue('');
    setSelectedTicketForm(['']);
    setSelectedTicketType(['']);
    setSingleLocationSelected(false);
    setSelectedLocations(false);
    setLocationInputValue('');
    setSelectedLocationRows([]);
    clearSelectionClose();
    setBulkFormReset(true);
    setSelectedVehicle([]);
    setStartDate(null);
    setEndDate(null);
    setSelectedTravelFrom([]);
    setSelectedTravelTo([]);
    handleStepperUpdate('', '');
    setImportSuccessful(false);

    // Reset the ticket creation form state (managed by useTicketCreation hook)
    if (resetTicketCreationFormRef.current) {
      resetTicketCreationFormRef.current();
    }
  };

  const loadingButtonTimer = () => {
    setButtonLoading(true);
    setTimeout(() => {
      setButtonLoading(false);
      resetTheForm();
    }, 2000);
  };

  // Create Drawer Items End

  // Location Drawer Start

  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [selectedLocationRows, setSelectedLocationRows] = React.useState<any>([]);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [showAllRows, setShowAllRows] = React.useState(true);
  const [locationRowsAssign, setLocationRowsAssign] = React.useState(locationRows);
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(`Select all ${locationRows.length} rows`);
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});
  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);
  const [selectedLocations, setSelectedLocations] = useState(false);
  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);
  const showPaginationLocationAssign = locationRowsAssign.length >= 100; // Determine if pagination should be shown

  const createDrawerClose = React.useCallback(() => {
    const hasLocationAndAssignee = locationInputValue !== '' && assigneeCount.length > 0 && priority !== '';
    const hasEmployeeAndTravel = employeeCount.length > 0 && selectedTravelFrom.length > 0 && selectedTravelTo.length > 0;
    const hasSelectedLocations = !!selectedLocations; // Convert selectedLocations to a boolean

    if (hasLocationAndAssignee || hasEmployeeAndTravel || hasSelectedLocations) {
      setCreateDrawer(false);
    }
  }, [locationInputValue, assigneeCount, priority, employeeCount, selectedTravelFrom, selectedTravelTo, selectedLocations]);
  // const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
  //   items: [
  //     // {
  //     //   id: 1,
  //     //   field: 'locationType',
  //     //   operator: 'contains',
  //     //   value: 'Greenfield',
  //     // },
  //   ],
  // });
  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });
  const getCellClassName = (params: Params) => {
    const { id, field } = params;
    return editedCells[id] && editedCells[id][field] ? 'edited-cell' : '';
  };

  const clearSelectionClose = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const allRowSelectionButtonClick = () => {
    setSelectedRows(locationRows.map(row => row.id));
    setSelectedLocationRows(locationRows.map(row => row.locationId));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setAllRowSelectionButtonText(`Select all ${locationRows.length} rows`);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
  };

  const renderOptionForAutoComplete = ({ key, ...props }: any, id: any) => {
    const colorNum: string = props.id;
    const lastChar: any = colorNum.substring(colorNum.length - 1);
    const intoNum: any = Number(lastChar);

    return (
      <li key={key} {...props}>
        <Stack direction='row' alignItems='center' spacing={1}>
          <Avatar
            sx={{
              width: 24,
              height: 24,
              backgroundColor: avatarBackgroundColors.find(color => color.id === intoNum)?.color || '#FFFFFF',
            }}
          >
            {generateAvatarInitials(key)}
          </Avatar>
          <Typography variant='body2'>{key}</Typography>
        </Stack>
      </li>
    );
  };

  function CustomEditComponent(props: GridRenderEditCellParams) {
    const { id, value, field, row } = props;
    const apiRef = useGridApiContext();

    const [selectedValues, setSelectedValues] = React.useState<any>(row);

    const handleValueChange = (event: any, newValue: any) => {
      const updatedValue = newValue.map((item: any) => item);
      console.log('updatedValue', updatedValue);

      row[field] = updatedValue;
      console.log('row', row);
      const updatedRowAssign = locationRowsAssign.map(item => {
        if (item.id === id) {
          return row; // Replace the object with the updated row where id matches
        } else {
          return item; // Keep the other objects unchanged
        }
      });

      setLocationRowsAssign(updatedRowAssign);
      setSelectedValues(row);
      apiRef.current.setEditCellValue({
        id,
        field,
        value: newValue ? newValue.map((item: any) => item) : '',
      });

      setEditedCells(prev => ({
        ...prev,
        [id as string]: {
          ...prev[id as string],
          [field]: true,
        },
      }));
    };

    const uniqueOptions = new Set();

    const flattenedOptions = locationRows.flatMap((row: any) =>
      row[field].filter((option: string) => {
        if (!uniqueOptions.has(option)) {
          uniqueOptions.add(option);
          return true;
        }
        return false;
      })
    );
    // const flattenedOptions = rowsAssignment.flatMap((row: any) =>
    //   row[field].filter((option: string) => {
    //     if (!uniqueOptions.has(option)) {
    //       uniqueOptions.add(option);
    //       return true;
    //     }
    //     return false;
    //   })
    // );

    return (
      <>
        <Autocomplete
          className='editableDrawerAutocomplete'
          multiple
          value={Array.isArray(value) ? value.map((item: any) => item) : []}
          onChange={handleValueChange}
          sx={{ width: '100%' }}
          options={flattenedOptions}
          getOptionLabel={option => option}
          isOptionEqualToValue={(option, value) => option === value}
          renderOption={option => renderOptionForAutoComplete(option, id)}
          renderInput={params => <TextField {...params} variant='standard' />}
          renderTags={(value, getTagProps) => (
            <div style={{ display: 'flex', alignItems: 'center' }} className='avatarContainer'>
              {selectedValues[field].length > 1 ? (
                <Stack
                  direction='row'
                  gap={0.5}
                  alignItems='center'
                  sx={{
                    '& .MuiAvatar-circular.MuiAvatar-colorDefault': {
                      width: 24,
                      height: 24,
                      marginLeft: 0,
                    },
                  }}
                >
                  <AvatarGroup max={3}>
                    {selectedValues[field].map((item: any, index: number) => (
                      <Avatar
                        key={index}
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#F9EBB2',
                        }}
                      >
                        {generateAvatarInitials(item)}
                      </Avatar>
                    ))}
                  </AvatarGroup>
                </Stack>
              ) : (
                <Stack direction='row' alignItems='center' gap={1}>
                  {selectedValues[field].map((item: any, index: number) => (
                    <>
                      <Avatar
                        key={index}
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#F9EBB2',
                        }}
                      >
                        {generateAvatarInitials(item)}
                      </Avatar>
                      {item}
                    </>
                  ))}
                </Stack>
              )}
            </div>
          )}
        />
      </>
    );
  }

  const renderEditInputCell: GridColDef['renderCell'] = params => {
    return <CustomEditComponent {...params} />;
  };

  const validateDateFormat = (value: string) => {
    const regexMMDDYYYY = /^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/\d{4}$/;
    const regexDDMMYYYY = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
    return regexMMDDYYYY.test(value) || regexDDMMYYYY.test(value);
  };

  // Inside your CustomToolbar component
  const handleShowSelected = () => {
    // Logic to show only selected rows
    handleFilterModelChange({ items: [] });
    setShowAllRows(false);
    handleClose(); // Assuming this is to close the menu
  };

  const handleShowAll = () => {
    // Logic to show all rows
    setShowAllRows(true);
    handleClose(); // Assuming this is to close the menu
  };

  const [openDrawer, setOpenDrawer] = React.useState(false);

  const locationDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const locationDrawerClose = () => {
    setOpenDrawer(false);
  };

  const [steps1, setSteps1] = useState(['Select Method', 'Select Workflow', 'Create Bulk Tickets']);
  const [isTrimmedType, setTrimmedType] = useState('');

  const handleStepperUpdate = (type: string, workflow: string) => {
    console.log('Type:', type);
    console.log('Workflow:', workflow);

    // Trim strings to avoid issues with extra spaces
    const trimmedType = type.trim();
    const trimmedWorkflow = workflow.trim();

    // Add 'Select Location(s)' step only when Asset and Asset Decommissioning are selected
    if (trimmedType === 'Assets' && trimmedWorkflow === 'Asset Decommissioning') {
      console.log('Helloo Stepper');
      setSteps1(['Select Method', 'Select Workflow', 'Select Location(s)', 'Create Bulk Tickets']);
    } else if (trimmedType === 'Bulk Upload' && trimmedWorkflow === 'CSV') {
      setSteps1(['Select Method', 'Create Template', 'Validate Data']);
    } else {
      // Reset to the original steps if not selected
      setSteps1(['Select Method', 'Select Workflow', 'Create Bulk Tickets']);
    }
    setTrimmedType(trimmedType);
  };

  const [isUploadDone, setUploadDone] = useState<boolean>(false);
  const [isImportDone, setImportDone] = useState<boolean>(false);
  const [isValidateDone, setValidateDone] = useState<boolean>(false);
  const [isReviewDone, setReviewDone] = useState<boolean>(false);
  const [isImportSuccessful, setImportSuccessful] = useState<boolean>(false);
  const [isErrorEditable, setErrorEditable] = useState(false);
  const [rowWithErrors, setRowWithErrors] = useState<TaskRow[]>([]);

  const isNextDisabled = () => {
    if (activeStep === 0) {
      return true; // Disabled if condition1 is true
    } else if (activeStep === 1 && isTrimmedType === 'Bulk Upload' && isUploadDone === false) {
      return true; // Enabled if condition2 is true
    } else if (activeStep === 2 && isTrimmedType === 'Bulk Upload' && isImportDone === false) {
      return true; // Enabled if condition2 is true
    } else {
      return false; // Default disabled state
    }
  };

  const steps2 = ['Start Action', 'Select Locations', 'Select Responses'];
  const steps3 = ['Start Action', 'Select Locations', 'Select Responses'];

  const storedFormNextStep = localStorage.getItem('formNextStep');
  const formNextStep = storedFormNextStep === 'true';

  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState<{
    [k: number]: boolean;
  }>({});

  const totalSteps = () => {
    return steps1.length;
  };

  const completedSteps = () => {
    return Object.keys(completed).length;
  };

  const handleStep = (step: number) => () => {
    setActiveStep(step);
  };

  const isLastStep = () => {
    return activeStep === totalSteps() - 1;
  };

  const allStepsCompleted = () => {
    return completedSteps() === totalSteps();
  };

  const handleNext = () => {
    const newActiveStep =
      isLastStep() && !allStepsCompleted()
        ? // It's the last step, but not all steps have been completed,
          // find the first step that has not been completed
          steps1.findIndex((step, i) => !(i in completed))
        : activeStep + 1;

    // Set the new active step and reset bulkFormReset
    setActiveStep(newActiveStep);
    setBulkFormReset(false); // Ensure you reset bulkFormReset after setting the active step

    console.log('bulkFormReset', bulkFormReset);
  };

  const [openBulkCreationDrawer, setOpenBulkCreationDrawer] = React.useState(false);

  const BulkCreationDrawerOpen = () => {
    setOpenBulkCreationDrawer(true);
  };
  const BulkCreationDrawerClose = () => {
    setOpenBulkCreationDrawer(false);
    resetTheForm();
    //setBulkDiscardDialogOpen(true);
  };

  const checkLocationData = () => {
    if (selectedRows?.length < 1) {
      setSelectedLocations(false);
    } else {
      setSelectedLocations(true);
      setSingleLocationSelected(false);
      setLocationInputValue('');
      console.log('Show Loc ' + selectedLocationRows);
    }
  };

  const assignLocationColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 120,
      maxWidth: 160,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Location ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={100} />
          ) : (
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
              <NextLink href={paths.dashboard.locations.summary.index}>{params.value}</NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationType',
      headerName: 'Location Type',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Location Type
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'city',
      headerName: 'City',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                City
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                State
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 120,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Region
              </Typography>
            )}
          </>
        );
      },
    },
    // {
    //   field: 'assignee',
    //   headerName: 'Assignee(s)',
    //   minWidth: 230,
    //   flex: 0.1,
    //   // editable: true,
    //   display: 'flex',
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             Assignee(s)
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => (
    //     <>
    //       <Box>
    //         <Stack
    //           direction="row"
    //           gap={0.5}
    //           alignItems="center"
    //           sx={{
    //             '& .MuiAvatar-circular.MuiAvatar-colorDefault': {
    //               width: 24,
    //               height: 24,
    //               marginLeft: 0,
    //             },
    //           }}
    //         >
    //           {params.value.length > 1 ? (
    //             <AvatarGroup max={3}>
    //               {params.value.map((item: any, index: number) => (
    //                 <div
    //                   key={index}
    //                   style={{ display: 'flex', alignItems: 'center' }}
    //                 >
    //                   <Avatar
    //                     sx={{
    //                       width: 24,
    //                       height: 24,
    //                       marginRight: '0 !important',
    //                       backgroundColor:
    //                         avatarBackgroundColors.find((color) => color.id === index)?.color ||
    //                         '#FFFFFF',
    //                     }}
    //                   >
    //                     {generateAvatarInitials(item)}
    //                   </Avatar>
    //                 </div>
    //               ))}
    //             </AvatarGroup>
    //           ) : params.value && params.value.length === 1 ? ( // Check if params.value is truthy and non-empty
    //             <div style={{ display: 'flex', alignItems: 'center' }}>
    //               <Avatar
    //                 sx={{
    //                   width: 24,
    //                   height: 24,
    //                   mr: 1,
    //                   backgroundColor:
    //                     avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
    //                     '#F9EBB2',
    //                 }}
    //               >
    //                 {generateAvatarInitials(params.value)}
    //               </Avatar>
    //               {params.value}
    //             </div>
    //           ) : (
    //             <Typography
    //               variant="body2"
    //               color="text.secondary"
    //             >
    //               Please Select
    //             </Typography>
    //           )}
    //         </Stack>
    //       </Box>
    //     </>
    //   ),
    //   renderEditCell: renderEditInputCell,
    //   valueSetter: (value, row) => {
    //     console.log(value);
    //     let newValue = value;
    //     if (typeof value === 'string') {
    //       newValue = value.split(',');
    //     }
    //     return { ...row, assignee: newValue };
    //   },
    // },
    // {
    //   field: 'plannedDate',
    //   headerName: 'Planned Date',
    //   minWidth: 120,
    //   flex: 0.1,
    //   display: 'flex',
    //   // editable: true,
    //   type: 'date',
    //   pastedValueParser: (value, params) => {
    //     return validateDateFormat(value) ? new Date(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={100}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             Planned Date
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => {
    //     const isEdited = editedCells[params.id]?.plannedDate;
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Box
    //             sx={{
    //               display: 'flex',
    //               alignItems: 'center',
    //               width: '100%',
    //               height: '100%',
    //               backgroundColor: isEdited ? '#EDFCF2' : 'inherit', // Light green if edited
    //             }}
    //           >
    //             {formatCustomCompleteDate(params.value, storedDateFormat)}
    //           </Box>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: (params) => (
    //     <TextField
    //       type="date"
    //       sx={{ '& .MuiInputBase-input': { paddingTop: '16px', paddingBottom: '16px' } }}
    //       value={params.value ? formatCustomCompleteDate(params.value, storedDateFormat) : ''}
    //       onChange={(e) => {
    //         const newValue = e.target.value ? new Date(e.target.value) : null;
    //         params.row[params.field] = newValue;

    //         const updatedRowAssign = locationRowsAssign.map((item) => {
    //           if (item.id === params.id) {
    //             return params.row; // Replace the object with the updated row where id matches
    //           } else {
    //             return item; // Keep the other objects unchanged
    //           }
    //         });

    //         setLocationRowsAssign(updatedRowAssign);

    //         params.api.setEditCellValue(
    //           {
    //             id: params.id,
    //             field: params.field,
    //             value: newValue,
    //           },
    //           e
    //         );

    //         // Track the edited state
    //         setEditedCells((prev) => ({
    //           ...prev,
    //           [params.id as string]: {
    //             ...prev[params.id as string],
    //             [params.field]: true,
    //           },
    //         }));

    //         params.api.stopCellEditMode({ id: params.id, field: params.field }); // Close the editor after selecting
    //       }}
    //       fullWidth
    //     />
    //   ),
    // },
    // {
    //   field: 'priority',
    //   headerName: 'Priority',
    //   minWidth: 120,
    //   flex: 0.1,
    //   // editable: true,
    //   renderCell: (params: any) => {
    //     let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
    //     switch (params.value) {
    //       case 'High':
    //         color = 'warning';
    //         break;
    //       case 'Medium':
    //         color = 'primary';
    //         break;
    //       case 'Low':
    //         color = 'info';
    //         break;
    //       case 'Critical':
    //         color = 'error';
    //         break;
    //       default:
    //         color = 'secondary';
    //     }

    //     return (
    //       <Box
    //         sx={{
    //           padding: '4px',
    //           borderRadius: '4px',
    //           lineHeight: '44px',
    //         }}
    //       >
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={80}
    //           />
    //         ) : (
    //           <SeverityPill
    //             sx={(theme) => ({
    //               color: theme.palette[color].main,
    //               backgroundColor:
    //                 theme.palette.mode === 'dark'
    //                   ? 'transparent'
    //                   : convertHexToRGBA(theme.palette[color].main, 0.2),
    //               borderColor: theme.palette[color].main,
    //               borderStyle: 'solid',
    //               borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
    //             })}
    //           >
    //             {params.value}
    //           </SeverityPill>
    //         )}
    //       </Box>
    //     );
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={100}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             Priority
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: (params) => (
    //     <Select
    //       value={params.value}
    //       sx={{ '& .MuiTypography-root': { fontSize: '14px' } }}
    //       onChange={(e) => {
    //         const newValue = e.target.value;
    //         params.row[params.field] = newValue;

    //         const updatedRowAssign = locationRowsAssign.map((item) => {
    //           if (item.id === params.id) {
    //             return params.row; // Replace the object with the updated row where id matches
    //           } else {
    //             return item; // Keep the other objects unchanged
    //           }
    //         });

    //         setLocationRowsAssign(updatedRowAssign);

    //         params.api.setEditCellValue(
    //           {
    //             id: params.id,
    //             field: params.field,
    //             value: newValue,
    //           },
    //           e
    //         );

    //         // Track the edited state
    //         setEditedCells((prev) => ({
    //           ...prev,
    //           [params.id as string]: {
    //             ...prev[params.id as string],
    //             [params.field]: true,
    //           },
    //         }));

    //         params.api.stopCellEditMode({ id: params.id, field: params.field }); // Close the editor after selecting
    //         // Apply a temporary style to indicate that the cell was edited
    //         const cell = params.api.getCellElement(params.id, params.field);
    //         if (cell) {
    //           cell.style.backgroundColor = '#EDFCF2'; // Light green to indicate edit
    //         }
    //       }}
    //       renderValue={(selected) => <Typography>{selected}</Typography>}
    //       fullWidth
    //     >
    //       {['Critical', 'High', 'Medium', 'Low'].map((priority) => (
    //         <MenuItem
    //           key={priority}
    //           value={priority}
    //         >
    //           <Typography sx={{ fontSize: '14px' }}>{priority}</Typography>
    //         </MenuItem>
    //       ))}
    //     </Select>
    //   ),
    // },
  ];

  const handleFilterChange = (type: string) => {
    setFilterTypes(prev => {
      const index = prev.indexOf(type);
      if (index > -1) {
        return prev.filter(t => t !== type);
      } else {
        return [...prev, type];
      }
    });
  };

  const [progress, setProgress] = React.useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [isUploadDocumentComplete, setUploadDocumentComplete] = useState<boolean>(false);

  useEffect(() => {
    const initialColors = ticketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (locationInputValue != '') {
      setSingleLocationSelected(true);
    } else {
      setSingleLocationSelected(false);
    }

    if (filterTypes.length > 0) {
      setFilteredRows(ticketRows.filter(row => filterTypes.includes(row.type)));
    } else {
      setFilteredRows(ticketRows);
    }

    const isHeaderCreateTicket = localStorage.getItem('createTicket') === 'true';

    if (isHeaderCreateTicket) {
      setCreateDrawer(true);
    }

    if (isMounted()) {
      setComponent(<NavInfo title='Tickets' showProjectInfo={false} subTitle='Efficiently manage and monitor all ticket data within a centralized system' />);
    }
  }, [isMounted, setComponent, locationInputValue, filterTypes]);

  useEffect(() => {
    const projectCountMap: { [key: string]: number } = {};
    const statusCountMap: { [key: string]: number } = {};
    const ticketsTypeCountMap: { [key: string]: number } = {};
    const ownerCountMap: { [key: string]: number } = {};
    const workFlowCountMap: { [key: string]: number } = {};
    const priorityCountMap: { [key: string]: number } = {};
    const locationsCountMap: { [key: string]: number } = {};
    const ticketIdCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    ticketRows.forEach(tickets => {
      const { project, status, type, owner, ticketForm, priority, location, ticket } = tickets;

      // Count projects
      if (projectCountMap[project]) {
        projectCountMap[project]++;
      } else {
        projectCountMap[project] = 1;
      }

      if (statusCountMap[status]) {
        statusCountMap[status]++;
      } else {
        statusCountMap[status] = 1;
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

      if (priorityCountMap[priority]) {
        priorityCountMap[priority]++;
      } else {
        priorityCountMap[priority] = 1;
      }

      if (locationsCountMap[location]) {
        locationsCountMap[location]++;
      } else {
        locationsCountMap[location] = 1;
      }

      if (ticketIdCountMap[ticket]) {
        ticketIdCountMap[ticket]++;
      } else {
        ticketIdCountMap[ticket] = 1;
      }

      // Count owners (iterate through the owner array)
      owner.forEach(person => {
        if (ownerCountMap[person]) {
          ownerCountMap[person]++;
        } else {
          ownerCountMap[person] = 1;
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
    const projectsArray = mapToArray(projectCountMap);
    const statusArray = mapToArray(statusCountMap);
    const ticketsTypeArray = mapToArray(ticketsTypeCountMap);
    const assigneesArray = mapToArray(ownerCountMap);
    const workflowArray = mapToArray(workFlowCountMap);
    const priorityFilterArray = mapToArray(priorityCountMap);
    const locationArray = mapToArray(locationsCountMap);
    const ticketIdArray = mapToArray(ticketIdCountMap);

    setProjects(projectsArray);
    setStatus(statusArray);
    setTicketsType(ticketsTypeArray);
    setCreatedBy(assigneesArray);
    setWorkflow(workflowArray);
    setPriorityFilter(priorityFilterArray);
    setLocation(locationArray);
    setTicketID(ticketIdArray);

    // Store initial states
    setInitialProjects(projectsArray);
    setInitialStatus(statusArray);
    setInitialTicketsType(ticketsTypeArray);
    setInitialAssignees(assigneesArray);
    setInitialWorkflow(workflowArray);
    setInitialPriorityFilter(priorityFilterArray);
    setInitialLocation(locationArray);
    setInitialTicketId(ticketIdArray);

    // Fetch grid filter options and ticket types on component mount (runs once)
    fetchGridFilterOptions();
    fetchTicketTypes().then(r => {});
  }, []);

  // Initialize tickets data function
  const initializeData = useCallback(async () => {
    // Don't fetch data until persistent state is loaded
    if (!isStateLoaded) {
      return;
    }

    try {
      // Create separated filter models: column filters (AND) and global filters (OR)
      const { filterModel, globalFilterModel } = createSeparatedFilterModels(
        gridFilterModel,
        typeFilterSelection,
        getApiFieldName,
        getApiValue
      );

      await fetchTicketsData({
        page: currentPage,
        pageSize: pageSize,
        globalSearch: searchQuery,
        sortModel: sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }],
        filterModel,
        globalFilterModel,
      });
    } catch (error) {
      console.error('Error initializing tickets data:', error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize, searchQuery, sortModel, isStateLoaded, selectedTicketTypeIdsKey]); // Include selectedTicketTypeIdsKey to re-fetch when type filter changes

  // Fetch tickets data when page, pageSize, sortModel, or filterModel changes
  // Only fetch data after persistent state is loaded
  useEffect(() => {
    // Only fetch if ticket types have been loaded and state is loaded
    if (!isLoadingTicketTypes && ticketTypes?.length > 0 && isStateLoaded) {
      initializeData();
    }

    // Cleanup: abort any pending requests when dependencies change or component unmounts
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [initializeData, isLoadingTicketTypes, ticketTypes?.length, isStateLoaded]);

  // Re-apply field name conversion when gridFilterOptions loads
  // This ensures filters loaded from persisted state are converted to grid field names
  useGridFieldNameConversion(gridFilterOptions, gridFilterModel, getGridFieldName, handleFilterModelChange);

  // Handle pagination model changes
  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setCurrentPage(newModel.page + 1); // Convert from 0-based to 1-based
    setPageSize(newModel.pageSize);
  };

  // Update pagination model when currentPage or pageSize changes (for MUI DataGrid)
  useEffect(() => {
    setPaginationModel({
      page: currentPage - 1,
      pageSize: pageSize,
    });
  }, [currentPage, pageSize]);

  useEffect(() => {
    if (isRunning) {
      const uploadTimer = setInterval(() => {
        setProgress(prevProgress => {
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

      return () => clearInterval(uploadTimer);
    }
  }, [isRunning, isUploadDone, isImportDone, isValidateDone, isReviewDone]);

  // Custom hook for ticket validation logic
  const useTicketValidation = () => {
    const isFormValid = React.useMemo(() => {
      const selectedForm = selectedTicketForm[0];

      if (!selectedForm) return false;

      switch (selectedForm) {
        case 'Preventive Maintenance':
        case 'Asset Decommissioning':
          return locationInputValue !== '' && assigneeCount.length > 0 && priority !== '';

        case 'Operational Visit':
          return (
            selectedVehicle.length > 0 &&
            employeeCount.length > 0 &&
            isStartDate != null &&
            isEndDate != null &&
            selectedTravelFrom.length > 0 &&
            selectedTravelTo.length > 0
          );

        case 'Asset Audit':
          return locationInputValue !== '' && assigneeCount.length > 0;

        default:
          return !selectedLocations;
      }
    }, [
      selectedTicketForm,
      locationInputValue,
      assigneeCount,
      priority,
      selectedVehicle,
      employeeCount,
      isStartDate,
      isEndDate,
      selectedTravelFrom,
      selectedTravelTo,
      selectedLocations,
    ]);

    return { isFormValid };
  };

  const { isFormValid } = useTicketValidation();

  /**
   * Clear all filters
   */
  const clearFilters = createClearFiltersHandler({
    setTypeFilterSelection,
    typeFilterFieldName: 'TicketTypeId',
    handleFilterModelChange,
    setPaginationModel,
  });

  // AUG-363: Ticket Type multi-select quick filter helpers
  const ALL_TICKET_TYPES_VALUE = 'All';

  // Helper to determine if all ticket types are selected (for "All" checkbox visual state)
  const isAllTicketTypesSelected = useMemo(() => {
    return isAllTypesSelected(ticketTypes, selectedTicketTypeIds);
  }, [ticketTypes, selectedTicketTypeIds]);

  const handleTicketTypeFilter = createTypeFilterHandler({
    setTypeFilterSelection,
    typeFilterFieldName: 'TicketTypeId',
    allTypes: ticketTypes || [],
    selectedTypeIds: selectedTicketTypeIds,
    setCurrentPage,
    allTypesValue: ALL_TICKET_TYPES_VALUE,
  });

  return (
    <>
      {/* <Stack pb={2}>
       <Grid container columnSpacing={2} rowSpacing={0}>
          <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title='Not Started'
              amount='08'
              avatarIcon={faListCheck}
              showAvatarLeft={true}
              cardHeight='88px'
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showCardContent={false}
            />
          </Grid>

          <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faClock}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showTitleAndValue={true}
              showCardContent={false}
              title='In Progress'
              showAmount={true}
              amount='11'
              cardHeight='88px'
            />
          </Grid>

          <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faFileCircleQuestion}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showTitleAndValue={true}
              showCardContent={false}
              title='Pending Review'
              showAmount={true}
              amount='10'
              cardHeight='88px'
            />
          </Grid>

          <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faCircleCheck}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              showTitleAndValue={true}
              showCardContent={false}
              title='Closed'
              showAmount={true}
              amount='12'
              cardHeight='88px'
            />
          </Grid>
        </Grid>
      </Stack> */}
      {/* Show loading state while fetching ticket types */}
      {isLoadingTicketTypes ? (
        <Card>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: tabletSize ? 'calc(100vh - 242px)' : 'calc(100vh - 126px)',
            }}
          >
            <LinearProgress sx={{ width: '200px' }} />
          </Box>
        </Card>
      ) : ticketTypes?.length === 0 && isLoadingTickets == false ? (
        // Empty state when no ticket types exist
        <Card>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: tabletSize ? 'calc(100vh - 242px)' : 'calc(100vh - 126px)',
              textAlign: 'center',
              padding: 4,
            }}
          >
            <SvgIcon
              sx={{
                fontSize: 80,
                color: 'text.secondary',
                mb: 2,
              }}
            >
              <FontAwesomeIcon icon={faFileCircleQuestion} />
            </SvgIcon>
            <Typography variant='h5' sx={{ mb: 1, fontWeight: 600 }}>
              No ticket types configured
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 3, maxWidth: 500 }}>
              You need to create at least one Ticket Type before you can create tickets.
            </Typography>
            <Button
              variant='contained'
              color='primary'
              onClick={() => {
                // Navigate to Configuration > Create Type
                router.push(paths.dashboard.ticketTypes.index);
              }}
            >
              Tickets Configuration
            </Button>
          </Box>
        </Card>
      ) : ticketTypes?.length > 0 &&
        !isLoadingTickets &&
        ticketsData?.length === 0 &&
        !searchQuery &&
        gridFilterModel.items.length === 0 &&
        selectedTicketTypeIds.length === 0 &&
        isLoadingTickets == false ? (
        // Empty state when ticket types exist but no tickets have been created (and no active filters/search)
        <Card>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: tabletSize ? 'calc(100vh - 242px)' : 'calc(100vh - 126px)',
              textAlign: 'center',
              padding: 4,
            }}
          >
            <SvgIcon
              sx={{
                fontSize: 80,
                color: 'text.secondary',
                mb: 2,
              }}
            >
              {/*<FontAwesomeIcon icon={faFileLines} />*/}
            </SvgIcon>
            <Typography variant='h5' sx={{ mb: 1, fontWeight: 600 }}>
              No tickets have been created yet
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 3, maxWidth: 500 }}>
              Use the <strong>+ Create</strong> button to create the first ticket in the system.
            </Typography>
            <Button
              variant='contained'
              color='success'
              startIcon={<FontAwesomeIcon icon={faPlus} />}
              onClick={() => {
                createDrawerOpen();
              }}
            >
              Create Ticket
            </Button>
          </Box>
        </Card>
      ) : (
        // Normal grid view when tickets exist
        <Card>
          <div
            style={{
              height: tabletSize ? 'calc(100vh - 242px)' : 'calc(100vh - 126px)',
              width: '100%',
            }}
          >
            <StyledDataGrid
              apiRef={apiRef}
              rows={ticketsData}
              columns={columns}
              density={density}
              onDensityChange={handleDensityChange}
              disableVirtualization
              sx={{
                ...dataGridStylesListView,
                '& .MuiDataGrid-cell--pinnedRight': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '#fff !important',
                  outline: 'transparent',
                },
                // Add these new styles for row hover effects
                '& .MuiDataGrid-row:hover': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',

                  '& .MuiDataGrid-cell--pinnedRight': {
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',
                  },
                },
                '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedRight': {
                  // backgroundColor: '#f3f4f6',
                  backgroundColor: theme.palette.mode === 'dark' ? '#0b0f19' : '#f3f4f6', // Darker background in dark mode
                  outline: 'transparent',
                },
              }}
              // Server-side modes
              paginationMode='server'
              paginationModel={paginationModel}
              onPaginationModelChange={handlePaginationModelChange}
              rowCount={totalCount}
              sortingMode='server'
              sortModel={sortModel}
              onSortModelChange={handleSortModelChange}
              filterMode='server'
              filterModel={gridFilterModel}
              onFilterModelChange={onFilterChange}
              columnVisibilityModel={Object.keys(columnVisibilityModel).length ? columnVisibilityModel : undefined}
              onColumnVisibilityModelChange={(newModel) => {
                // Ensure Ticket ID is always visible
                const updatedModel = {
                  ...newModel,
                  ticketId: true,
                };
                handleColumnVisibilityModelChange(updatedModel);
              }}
              loading={isLoadingTickets}
              pagination
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                columns: {
                  columnVisibilityModel: {
                    // Default visible columns: ticketId, ticketTypeName, statusCategoryName, currentStatusName, createdByUserName, createdAt
                    // Hide other optional columns by default
                    location: false,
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
              getRowClassName={params => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[100, 250, 500]}
              checkboxSelection
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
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
                  setFilterButtonEl,
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: loading,
                  RowSelectionModel: rowSelectionModel,
                  showCustomFilterButton: false,
                  showCreateButton: false,
                  showFilterButton: true,
                  // Excel export options (visible columns + filtered/sorted data by default)
                  excelOptions: {
                    fileName: `Tickets List Export ${formatExportTimestamp()}.xlsx`,
                    sheetName: 'Ticket',
                  },
                  showTrashButton: true,
                  onTrashButtonClick: handleBulkDelete,
                  showExportButton: true,
                  onExportButtonClick: handleExportButtonClick,
                  exportButtonText: 'Export',
                  exportButtonIcon: faDownload,
                  exportAnchorEl: exportAnchorEl,
                  setExportAnchorEl: setExportAnchorEl,
                  openExportMenu: openExportMenu,
                  handleExportMenuClose: handleExportMenuClose,
                  exportMenuItems: [
                    {
                      label: 'Export',
                      icon: faDownload,
                      onClick: () => {
                        handleExport('Export');
                        handleExportMenuClose();
                      },
                    },
                    {
                      label: 'Print',
                      icon: faArrowsRotate,
                      onClick: () => {
                        handleExport('Print');
                        handleExportMenuClose();
                      },
                    },
                  ],
                  // Search functionality props
                  showSearchBar: true,
                  searchPlaceholder: 'Search tickets...',
                  enableRealTimeFiltering: false,
                  onSearchSubmit: handleSearchSubmitDebounced,
                  buttonText: 'Create',
                  onCreateButtonClick: () => {
                    //router.push(paths.dashboard.tickets.createTicket.index);
                    createDrawerOpen();
                  },
                  showCustomMenuButton: false,
                  customMenuButtonProps: {
                    buttonText: 'Create',
                    startIcon: faPlus,
                    menuIconSizeLG: 20,
                    buttonVariant: 'contained',
                    menuItems: [
                      {
                        icon: faBallotCheck,
                        title: 'Create Ticket',
                        onClick: () => {
                          createDrawerOpen();
                          handleClose();
                        },
                      },
                      {
                        icon: faRectangleVerticalHistory,
                        title: 'Create Bulk Ticket',
                        onClick: () => {
                          BulkCreationDrawerOpen();
                          handleClose();
                        },
                      },
                    ],
                  },
                  showCustomGroupButton: true,
                  customGroupButtonProps: {
                    buttonText: 'Create',
                    startIcon: faPlus,
                    buttonVariant: 'contained',
                    onButtonClick: () => {
                      createDrawerOpen();
                    },
                    menuItems: [
                      {
                        icon: faBallotCheck,
                        title: 'Single Ticket',
                        onClick: () => {
                          createDrawerOpen();
                          handleClose();
                        },
                      },
                      {
                        icon: faRectangleVerticalHistory,
                        title: 'Bulk Tickets',
                        onClick: () => {
                          BulkCreationDrawerOpen();
                          handleClose();
                        },
                      },
                    ],
                  },
                  resetFilters: clearFilters,
                  showCustomChecklistButton: true,
                  customChecklistButtonProps: {
                    buttonText: 'Ticket Type',
                    endIcon: faAngleDown,
                    buttonColor: 'inherit',
                    buttonVariant: 'text',
                    // AUG-363: Ticket Type multi-select dropdown state
                    multiSelectSelectedValues: selectedTicketTypeIds,
                    allSelected: isAllTicketTypesSelected,
                    menuItems: [
                      {
                        title: 'All',
                        value: ALL_TICKET_TYPES_VALUE,
                        onClick: () => {
                          handleTicketTypeFilter(ALL_TICKET_TYPES_VALUE);
                        },
                      },
                      ...ticketTypes.map(type => ({
                        title: type.name || type.typeName,
                        value: type.id,
                        onClick: () => handleTicketTypeFilter(type.id),
                      })),
                    ],
                  },
                  showCustomMenuButton2: false,
                  customMenuButtonProps2: {
                    endIcon: faAngleDown,
                    buttonColor: 'inherit',
                    buttonText: (
                      <>
                        <Stack direction='row'>
                          <Typography variant='body2'>View:&nbsp;</Typography>
                          <Typography variant='body2' sx={{ fontWeight: 600 }}>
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
                        text: isMenuButtonText === 'All' ? 'View completed projects' : 'View all projects',
                        onClick: () => {
                          ButtonText();
                        },
                      },
                    ],
                  },
                  showEllipsisMenuButton: false,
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
                } as unknown as CustomToolbarProps,
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                      display: 'none',
                    },
                  },
                },
              }}
              localeText={{
                filterPanelColumns: 'Columns',
                filterPanelOperator: 'Operator',
                filterPanelInputLabel: 'Value',
                filterPanelInputPlaceholder: 'Filter value',
                MuiTablePagination: {
                  labelDisplayedRows: ({ from, to, count }) =>
                    `${from.toLocaleString()}–${to.toLocaleString()} of ${count !== -1 ? count.toLocaleString() : `more than ${to.toLocaleString()}`}`,
                },
              }}
              onRowSelectionModelChange={newRowSelectionModel => {
                setSelectedRows(newRowSelectionModel);
                newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
              }}
            />
          </div>
        </Card>
      )}
      <Menu
        id='project-menu'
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
            if (selectedRowId) {
              console.log('🔍 Edit clicked - selectedRowId:', selectedRowId);
              console.log('📊 Current ticketsData:', ticketsData);

              // Find the ticket in ticketsData
              const selectedTicket = ticketsData.find(
                (ticket: any) =>
                  String(ticket.id) === selectedRowId ||
                  String(ticket.ulid) === selectedRowId ||
                  String(ticket.guid) === selectedRowId ||
                  String(ticket.ticketId) === selectedRowId
              );

              console.log('🎫 Found ticket:', selectedTicket);

              if (selectedTicket) {
                // Get the database ID (could be id, ulid, or guid)
                const ticketDbId = selectedTicket.id || selectedTicket.ulid || selectedTicket.guid || selectedRowId;
                // Get the display ticket number (could be ticketId, ticketNumber, number, etc.)
                const ticketNumber = selectedTicket.ticketId || selectedTicket.ticketNumber || selectedTicket.number || ticketDbId;

                console.log('💾 Setting edit drawer with ID:', ticketDbId, 'Number:', ticketNumber);

                // Set state and open drawer
                setEditingTicketId(String(ticketDbId));
                setEditingTicketNumber(String(ticketNumber));
                setEditDrawerOpen(true);
              } else {
                console.warn('⚠️ Ticket not found in ticketsData, using selectedRowId as fallback');
                // Fallback: use selectedRowId directly
                setEditingTicketId(selectedRowId);
                setEditingTicketNumber(selectedRowId);
                setEditDrawerOpen(true);
              }
            } else {
              console.error('❌ No selectedRowId available');
            }
            handleClose();
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (selectedRowId) {
              handleSingleDelete(selectedRowId);
            }
            handleClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <CustomDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#ff1100'
        title={ticketsToDelete.length > 1 ? 'Delete Tickets' : 'Delete Ticket'}
        content={ticketsToDelete.length > 1 ? 'Are you sure you want to delete the selected tickets?' : 'Are you sure you want to delete the selected ticket?'}
        button1Text={'Cancel'}
        button2Text={'Delete'}
        Button1={() => {
          setDeleteDialogOpen(false);
          setTicketsToDelete([]);
        }}
        Button2={() => {
          executeDelete();
        }}
        button2Disabled={isDeleting}
      />

      <CustomDialog
        isOpen={isUnarchiveSingleOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#ff1100'
        title={'Delete Ticket(s)'}
        content={'Are you sure you want to delete the selected ticket(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setUnarchiveSingleOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Ticket(s) have been deleted successfully');
          setUnarchiveSingleOpen(false);
        }}
      />
      {createDrawer && (
        <TicketCreationDrawer
          key='create-ticket-drawer'
          isOpen={createDrawer}
          onClose={() => setCreateDrawer(false)}
          onCloseByMistake={createDrawerCloseByMistake}
          onSuccess={() => {
            setCreateDrawer(false);
            // Refresh the tickets data with separated filter models
            const { filterModel, globalFilterModel } = createSeparatedFilterModels(
              gridFilterModel,
              typeFilterSelection,
              getApiFieldName,
              getApiValue
            );
            fetchTicketsData({
              page: paginationModel.page + 1,
              pageSize: paginationModel.pageSize,
              sortModel: sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }],
              filterModel,
              globalFilterModel,
              globalSearch: searchQuery,
            });
          }}
          showSnackbar={showSnackbar}
          onResetFormRef={resetFn => {
            resetTicketCreationFormRef.current = resetFn;
          }}
        />
      )}
      <SelectMultipleLocationDrawer
        title='Create Ticket'
        subTiile='Select Multiple Locations'
        openDrawer={openDrawer}
        closeDrawer={locationDrawerClose}
        drawerWidth={1000}
        fullWidthDrawer={true}
        selectedLocationRows={selectedLocationRows}
        setSelectedLocationRows={setSelectedLocationRows}
        selectedLocations={selectedLocations}
        setSelectedLocations={setSelectedLocations}
        singleLocationSelected={singleLocationSelected}
        setSingleLocationSelected={setSingleLocationSelected}
        locationInputValue={locationInputValue}
        setLocationInputValue={setLocationInputValue}
        selectedRows={selectedRows}
        setSelectedRows={setSelectedRows}
      />
      <BootstrapDialog
        onClose={bootstrapDialogClose}
        aria-labelledby='customized-dialog-title'
        open={openBootstrapDialog}
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
          },
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2 }} id='customized-dialog-title'>
          Set Recurrence
        </DialogTitle>
        <IconButton
          aria-label='close'
          onClick={bootstrapDialogClose}
          sx={{
            position: 'absolute',
            right: 9,
            top: 9,
            color: theme => theme.palette.grey[500],
          }}
        >
          <FontAwesomeIcon icon={faTimes} fontSize={'18px'} />
        </IconButton>
        <DialogContent dividers>
          <Table
            className='editable-dialog-table noRowBorders'
            sx={{
              minWidth: 500,
              '& .MuiTableCell-body:first-child': {
                width: '120px',
                color: 'text.secondary',
              },
            }}
          >
            <TableBody>
              <TableRow>
                <TableCell>
                  Start Date <sup className='required-asterisk'>*</sup>
                </TableCell>
                <TableCell>
                  <DatePicker
                    className='StyledDatePicker'
                    format='dd/MM/yyyy'
                    slotProps={{ textField: { size: 'small' } }}
                    sx={{
                      width: '100%',
                    }}
                  />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Repeat Every</TableCell>
                <TableCell>
                  <Stack gap={2} flexDirection='row' alignItems='center'>
                    <Stack sx={{ width: '30%' }}>
                      <TextField hiddenLabel fullWidth type='number' defaultValue={1} InputProps={{ inputProps: { min: 1, max: 31 } }} size='small' />
                    </Stack>
                    <Stack sx={{ width: '90%' }}>
                      <Select value={weekToggled} fullWidth onChange={handleWeekChange} size='small'>
                        <MenuItem value={10}>Day</MenuItem>
                        <MenuItem value={20}>Week</MenuItem>
                        <MenuItem value={30}>Month</MenuItem>
                      </Select>
                    </Stack>
                  </Stack>
                </TableCell>
              </TableRow>
              {weekToggled == '20' ? (
                <TableRow>
                  <TableCell></TableCell>
                  <TableCell>
                    <Stack className='weekDays-selector' gap={2} flexDirection={'row'}>
                      <input type='checkbox' id='weekday-mon' className='weekday' />
                      <label htmlFor='weekday-mon'>M</label>
                      <input type='checkbox' id='weekday-tue' className='weekday' />
                      <label htmlFor='weekday-tue'>T</label>
                      <input type='checkbox' id='weekday-wed' className='weekday' />
                      <label htmlFor='weekday-wed'>W</label>
                      <input type='checkbox' id='weekday-thu' className='weekday' />
                      <label htmlFor='weekday-thu'>T</label>
                      <input type='checkbox' id='weekday-fri' className='weekday' />
                      <label htmlFor='weekday-fri'>F</label>
                      <input type='checkbox' id='weekday-sat' className='weekday' />
                      <label htmlFor='weekday-sat'>S</label>
                      <input type='checkbox' id='weekday-sun' className='weekday' />
                      <label htmlFor='weekday-sun'>S</label>
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : weekToggled == '30' ? (
                <TableRow>
                  <TableCell></TableCell>
                  <TableCell>
                    <RadioGroup value={radioValue} onChange={handleRadioChange}>
                      <Stack gap={2} mb={2} flexDirection='row' alignItems='center'>
                        <Stack sx={{ width: '30%' }}>
                          <FormControlLabel value='opt1' control={<Radio size='small' />} label={<Typography variant='body2'>On Day</Typography>} />
                        </Stack>
                        <Stack sx={{ width: '90%' }}>
                          <TextField
                            hiddenLabel
                            fullWidth
                            disabled={radioValue !== 'opt1'}
                            type='number'
                            defaultValue={1}
                            InputProps={{ inputProps: { min: 1, max: 31 } }}
                            size='small'
                          />
                        </Stack>
                      </Stack>
                      <Stack gap={2} flexDirection='row' alignItems='center'>
                        <Stack sx={{ width: '30%' }}>
                          <FormControlLabel value='opt2' control={<Radio size='small' />} label={<Typography variant='body2'>On The</Typography>} />
                        </Stack>
                        <Stack sx={{ width: '43%' }}>
                          <Select fullWidth size='small' defaultValue={10} disabled={radioValue !== 'opt2'}>
                            <MenuItem value={10}>Frist</MenuItem>
                            <MenuItem value={20}>Second</MenuItem>
                            <MenuItem value={30}>Third</MenuItem>
                            <MenuItem value={40}>Fourth</MenuItem>
                            <MenuItem value={50}>Last</MenuItem>
                          </Select>
                        </Stack>
                        <Stack sx={{ width: '43%' }}>
                          <Select fullWidth size='small' defaultValue={20} disabled={radioValue !== 'opt2'}>
                            <MenuItem value={10}>Sunday</MenuItem>
                            <MenuItem value={20}>Monday</MenuItem>
                            <MenuItem value={30}>Tuesday</MenuItem>
                            <MenuItem value={40}>Wednesday</MenuItem>
                            <MenuItem value={50}>Thursday</MenuItem>
                            <MenuItem value={60}>Friday</MenuItem>
                            <MenuItem value={70}>Saturday</MenuItem>
                          </Select>
                        </Stack>
                      </Stack>
                    </RadioGroup>
                  </TableCell>
                </TableRow>
              ) : (
                <></>
              )}
              <TableRow>
                <TableCell>
                  End Date <sup className='required-asterisk'>*</sup>
                </TableCell>
                <TableCell>
                  <DatePicker
                    className='StyledDatePicker'
                    format='dd/MM/yyyy'
                    slotProps={{ textField: { size: 'small' } }}
                    sx={{
                      width: '100%',
                    }}
                  />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell></TableCell>
                {/* <TableCell>Occurs every day starting 30/07/2024</TableCell> */}
              </TableRow>
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <>
            <Button onClick={bootstrapDialogClose} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                bootstrapDialogClose();
                checkRecurrenceData();
              }}
              variant='contained'
            >
              Save
            </Button>
          </>
        </DialogActions>
      </BootstrapDialog>
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        //  setFilterCategories={setFilterCategories}
        onDockChange={handleDockChange}
        quickFilterLabels={quickFilterLabels}
        handleDateChange={handleDateChange} // Pass the date change handler
        appliedFilters={appliedFilters}
        //isDocktToLeft={isDockedToLeft}
      />
      <CustomDialog
        isOpen={isSuccessDialogOpen}
        onClose={handleSuccessDialogClose}
        icon={faCircleCheck}
        iconBackgroundColor='success.main'
        title={'Success'}
        content={'The ticket has been successfully created.'}
        button1Text={'Create Another Ticket'}
        button2Text={'OK'}
        Button1={() => {
          resetTheForm();
          showSnackbar('success', 'The ticket has been created successfully.');
          setDialogOpen(false);
          localStorage.setItem('createTicket', 'false');
        }}
        Button2={() => {
          setDialogOpen(false);
          handleSuccessDialogClose();
          setCreateDrawer(false);
          resetTheForm();
          localStorage.setItem('createTicket', 'false');
        }}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleCancelDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title={'Discard'}
        content={'Are you sure you want to discard this ticket creation. All entered information will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          handleCancelDialogClose();
          localStorage.setItem('createTicket', 'false');
        }}
        Button2={() => {
          handleCancelDialogClose();
          setCreateDrawer(false);
          showSnackbar('warning', 'All unsaved changes have been discarded');
          resetTheForm();
          localStorage.setItem('createTicket', 'false');
        }}
      />

      {/* ------------------------- Bulk Creation Drawer ------------------------- */}

      <CustomDrawer
        isOpen={openBulkCreationDrawer}
        onClose={BulkCreationDrawerClose}
        title={'Tickets'}
        subTitle={'Bulk Creation'}
        showComponent={true}
        fullWidthDrawer={true}
        contentPadding={0}
        component={
          <>
            <Stepper sx={{ minWidth: '750px' }} nonLinear activeStep={activeStep}>
              {steps1.map((label, index) => (
                <Step key={label} completed={completed[index]}>
                  <StepButton color='inherit' onClick={handleStep(index)}>
                    {label}
                  </StepButton>
                </Step>
              ))}
            </Stepper>
          </>
        }
        actionButton={
          <>
            {!isImportSuccessful && !isReviewDone && (
              <Button
                onClick={() => {
                  setBulkDiscardDialogOpen(true);
                }}
                variant='text'
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
            )}
            {isReviewDone && !isValidateDone && (
              <Button
                onClick={() => {
                  // setValidateDone(true);
                  setErrorEditable(false); // Reset error editable state
                  setReviewDone(false);
                }}
                variant='text'
                sx={{ color: 'inherit' }}
              >
                Back
              </Button>
            )}
            {/* {activeStep === 2 &&
              isTrimmedType === 'Bulk Upload' &&
              isValidateDone === false &&
              // isImportDone === false &&
              isReviewDone === true && (
                <Button
                  variant="contained"
                  onClick={() => {
                    setValidateDone(true);
                  }}
                >
                  Validate
                </Button>
              )} */}
            {activeStep === 2 && isTrimmedType === 'Bulk Upload' && isReviewDone && !isValidateDone && (
              <Button
                variant='contained'
                onClick={() => {
                  if (rowWithErrors.length === 0) {
                    setValidateDone(true);
                    setReviewDone(true);
                  } else {
                    setErrorEditable(false); // Reset error editable state
                    setReviewDone(false);
                  }
                }}
              >
                Validate
              </Button>
            )}
            {!isImportSuccessful && !isReviewDone && activeStep !== steps1.length - 1 && (
              <Button
                disabled={isNextDisabled()}
                onClick={() => {
                  handleNext();
                }}
                variant='contained'
              >
                Next
              </Button>
            )}
            {/* {!isImportSuccessful && !isReviewDone && (
              <Button
                disabled={isNextDisabled()}
                onClick={() => {
                  if (activeStep < steps1.length - 1) {
                    handleNext();
                  } else {
                    setBulkSuccessDialogOpen(true);
                  }
                }}
                variant="contained"
              >
                {activeStep !== steps1.length - 1 ? 'Next' : 'Finish'}
              </Button>
            )} */}

            {activeStep === 2 && isTrimmedType === 'Bulk Upload' && isImportSuccessful && (
              <Button onClick={BulkCreationDrawerClose} variant='text' sx={{ color: 'inherit' }}>
                Close
              </Button>
            )}
          </>
        }
        content={
          <>
            <Scrollbar sx={{ maxHeight: 'calc(100vh - 90px)' }}>
              <BulkCreationDrawer
                currentStep={activeStep}
                setUploadDone={setUploadDone}
                setImportDone={setImportDone}
                isReviewDone={isReviewDone}
                setReviewDone={setReviewDone}
                isValidateDone={isValidateDone}
                setImportSuccessful={setImportSuccessful}
                resetForm={bulkFormReset}
                onNext={handleNext}
                closeDrawer={BulkCreationDrawerClose}
                onUpdateStepper={handleStepperUpdate} // Pass the callback function
                isErrorEditable={isErrorEditable}
                setErrorEditable={setErrorEditable}
                setRowWithErrors={setRowWithErrors}
              />
            </Scrollbar>
          </>
        }
      />

      <CustomDialog
        isOpen={isBulkSuccessDialogOpen}
        onClose={handleSuccessDialogClose}
        icon={faCircleCheck}
        iconBackgroundColor='success.main'
        title={'Success'}
        content={'Batch created successfully'}
        button1Text={'Create Another Batch'}
        button2Text={'Back to Listing'}
        Button1={() => {
          setActiveStep(0);
          showSnackbar('success', 'Batch created successfully');
          setDialogOpen(false);
          resetTheForm();
        }}
        Button2={() => {
          setActiveStep(0);
          setBulkSuccessDialogOpen(false);
          handleSuccessDialogClose();
          BulkCreationDrawerClose();
          resetTheForm();
        }}
      />

      <CustomDialog
        isOpen={isBulkDiscardDialogOpen}
        onClose={handleCancelDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title={'Discard'}
        content={'Are you sure you want to discard this bulk creation. All the information will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          handleCancelDialogClose();
        }}
        Button2={() => {
          setActiveStep(0);
          handleCancelDialogClose();
          BulkCreationDrawerClose();
          showSnackbar('warning', 'All unsaved changes are discarded!');
          resetTheForm();
        }}
      />

      {/* ------------------------- Tickets Edit Drawer ------------------------- */}

      {editDrawerOpen && (
        <TicketEditDrawer
          key={`edit-ticket-drawer-${editingTicketId || 'new'}`}
          isOpen={editDrawerOpen}
          onClose={() => {
            setEditDrawerOpen(false);
            setEditingTicketId(null);
            setEditingTicketNumber(null);
          }}
          onCloseByMistake={() => {
            setEditDrawerOpen(false);
            setEditingTicketId(null);
            setEditingTicketNumber(null);
          }}
          onSuccess={() => {
            // Refresh tickets data after successful update with separated filter models
            const { filterModel, globalFilterModel } = createSeparatedFilterModels(
              gridFilterModel,
              typeFilterSelection,
              getApiFieldName,
              getApiValue
            );
            const request = {
              page: currentPage,
              pageSize: pageSize,
              filterModel,
              globalFilterModel,
              sortModel: sortModel,
              globalSearch: searchQuery,
            };
            fetchTicketsData(request);
          }}
          ticketId={editingTicketId}
          ticketNumber={editingTicketNumber || undefined}
          showSnackbar={showSnackbar}
        />
      )}

      {/* Legacy TicketsEdit - can be removed if no longer needed */}
      <TicketsEdit title='Tickets' subTiile='T00585' openDrawer={drawerOpen} closeDrawer={handleDrawerClose} drawerWidth={1000} />

      {/* Export Options Menu */}
      <Menu
        id='export-options-menu'
        anchorEl={exportAnchorEl}
        open={openExportMenu}
        onClose={handleExportMenuClose}
        MenuListProps={{
          'aria-labelledby': 'export-options-menu',
        }}
      >
        <MenuItem
          onClick={() => {
            handleExport('Export');
            handleExportMenuClose();
          }}
        >
          <FontAwesomeIcon icon={faDownload} style={{ marginRight: '8px' }} />
          Export
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleExport('Print');
            handleExportMenuClose();
          }}
        >
          <FontAwesomeIcon icon={faArrowsRotate} style={{ marginRight: '8px' }} />
          Print
        </MenuItem>
      </Menu>
    </>
  );
};

export default Page;
