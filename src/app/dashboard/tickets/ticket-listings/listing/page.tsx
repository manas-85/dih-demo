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
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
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
import { ticketsApi } from 'src/app/api/tickets';
import { GetGridFilterOptionsResponse } from '@/types/tickets';
import { ticketTypesApi as ticketTypesAPIInstance } from 'src/app/api/ticket-types';
import { TicketTypeDto } from '@/types/ticket-types';
import { FilterModel } from '@/types/mui-grid-types';
import { faFileLines } from '@fortawesome/pro-thin-svg-icons';
import dayjs from 'dayjs';

const TicketType = [
  {
    id: 0,
    name: 'Maintenance',
  },
  {
    id: 1,
    name: 'Assets',
  },
  {
    id: 2,
    name: 'Travel Expense',
  },
  {
    id: 3,
    name: 'Deployment',
  },
  {
    id: 4,
    name: 'Operations',
  },
  {
    id: 5,
    name: 'Inspection',
  },
];

const maintenanceType = [
  {
    id: 0,
    name: 'Preventive Maintenance',
  },
  {
    id: 1,
    name: 'Corrective Maintenance',
  },
];

const assetsType = [
  {
    id: 0,
    name: 'Asset Decommissioning',
  },
  {
    id: 1,
    name: 'Asset Audit',
  },
];

const travelExpenseType = [
  {
    id: 0,
    name: 'Operational Visit',
  },
];

const deploymentType = [
  {
    id: 0,
    name: 'Site Assessment',
  },
  {
    id: 1,
    name: 'Site Acquisition Report (SAR)',
  },
  {
    id: 2,
    name: 'C&I Acceptance',
  },
  {
    id: 3,
    name: 'PAC',
  },
];

const operationType = [
  {
    id: 0,
    name: 'Backhaul Troubleshooting',
  },
  {
    id: 1,
    name: 'Site Access Management',
  },
  {
    id: 2,
    name: 'Performance Testing',
  },
];

const inspectionType = [
  {
    id: 0,
    name: 'Performance Check',
  },
];

const projectsList = [
  { label: '5G RAN Deployment' },
  { label: 'Capacity Enhancement' },
  { label: 'Asset Audit' },
  { label: 'Fiber Deployment' },
  { label: 'EV Charger Deployment' },
  { label: 'Power System Upgrade' },
  { label: 'Antenna Installation' },
];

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
  const theme = useTheme();
  // const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef1>(null);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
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
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);

  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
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
  const [ticketTypes, setTicketTypes] = useState<TicketTypeDto[]>([]);
  const [isLoadingTicketTypes, setIsLoadingTicketTypes] = useState<boolean>(true);

  // Server-side state variables
  const [ticketsData, setTicketsData] = useState<any[]>([]);
  const [isLoadingTickets, setIsLoadingTickets] = useState<boolean>(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
  const [filterModelApi, setFilterModelApi] = useState<GridFilterModel>({ items: [] });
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
  const getFilterOptions = (fieldName: string) => {
    const filterData = gridFilterOptions?.columns?.find(
      col => col.field?.toLowerCase() === fieldName.toLowerCase() || col.filterField?.toLowerCase() === fieldName.toLowerCase()
    );
    return filterData?.filterOptions;
  };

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
  const getApiFieldName = (columnField: string): string => {
    const filterData = gridFilterOptions?.columns?.find(
      col => col.field?.toLowerCase() === columnField.toLowerCase() || col.filterField?.toLowerCase() === columnField.toLowerCase()
    );
    return filterData?.filterField || ''; // Fallback to original field name if not found
  };

  // Helper function to get API value from grid filter options
  const getApiValue = (columnField: string, itemValue: any): any => {
    const filterData = gridFilterOptions?.columns?.find(
      col => col.field?.toLowerCase() === columnField.toLowerCase() || col.filterField?.toLowerCase() === columnField.toLowerCase()
    );

    // Find the matching filter option value
    const matchingOption = filterData?.filterOptions?.find(option => option.value === itemValue || option.label === itemValue);

    return matchingOption?.value || itemValue || '';
  };

  // Convert MUI Grid filter to API filter format
  const convertGridFilterToApiFilter = (gridFilter: GridFilterModel): FilterModel => {
    return {
      items: gridFilter.items.map(item => ({
        field: getApiFieldName(item.field),
        operator: item.operator,
        value: getApiValue(item.field, item.value),
      })),
      linkOperator: (gridFilter.logicOperator === GridLogicOperator.Or ? 'Or' : 'And') as 'And' | 'Or',
    };
  };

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
        setTicketsError('Failed to fetch tickets data');
        showSnackbar('error', 'Failed to load tickets data');
        setIsLoadingTickets(false);
      }
    }
  };

  // Debounced filter change handler
  const debouncedFilterChange = useDebouncedCallback(async (newFilterModel: GridFilterModel) => {
    setFilterModel(newFilterModel);
  }, 500); // 0.5 second delay to batch filter changes

  // Server-side filtering handler
  const onFilterChange = useCallback(
    (newFilterModel: GridFilterModel) => {
      setFilterModelApi(newFilterModel);
      if (newFilterModel.items.every(item => item.value !== undefined && item.value !== null && item.value !== '')) {
        // Check if filters have actually changed (deep comparison via JSON)
        const hasFiltersChanged = JSON.stringify(newFilterModel) !== JSON.stringify(filterModel);

        // Check if any filter has a meaningful value
        const hasFilterValues = newFilterModel.items.some(item => item.value !== undefined && item.value !== null && item.value !== '');

        // Apply filters if changed and have values
        if (hasFiltersChanged && hasFilterValues) {
          debouncedFilterChange(newFilterModel);
        }
        // Clear filters if changed, no values now, but had values before
        else if (hasFiltersChanged && !hasFilterValues && filterModel.items.length > 0) {
          debouncedFilterChange(newFilterModel);
        }
      }
    },
    [debouncedFilterChange, filterModel]
  );

  // Server-side sorting handler
  const handleSortModelChange = useCallback((newSortModel: GridSortModel) => {
    setSortModel(newSortModel);
  }, []);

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

        // Refetch the grid data
        await fetchTicketsData({
          page: currentPage,
          pageSize: pageSize,
          sortModel: sortModel,
          filterModel: filterModelApi,
          searchQuery: searchQuery,
        });
      } else {
        showSnackbar('error', `Failed to delete ticket${isPlural ? 's' : ''}`);
      }
    } catch (error: any) {
      console.error('Error deleting tickets:', error);
      const isPlural = ticketsToDelete.length > 1;
      showSnackbar('error', `Failed to delete ticket${isPlural ? 's' : ''}. Please try again.`);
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

  const getTicketFormOptions = (selectedTicketType: string) => {
    switch (selectedTicketType) {
      case 'Maintenance':
        return maintenanceType.map(type => type.name);
      case 'Assets':
        return assetsType.map(type => type.name);
      case 'Travel Expense':
        return travelExpenseType.map(type => type.name);
      case 'Deployment':
        return deploymentType.map(type => type.name);
      case 'Operations':
        return operationType.map(type => type.name);
      case 'Inspection':
        return inspectionType.map(type => type.name);
      default:
        return [];
    }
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
      renderCell: (params: any) => (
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
                href={paths.dashboard.tickets.summary.index}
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
              {/* <Link
                component={RouterLink}
                href={paths.dashboard.tickets.summary.index}
                onClick={() => {
                  if (params.row.ticketForm === 'Preventive Maintenance') {
                    localStorage.setItem('workFlow', 'Preventive Maintenance');
                  } else if (params.row.ticketForm === 'Corrective Maintenance') {
                    localStorage.setItem('workFlow', 'Corrective Maintenance');
                  } else if (params.row.ticketForm === 'Operational Visit') {
                    localStorage.setItem('workFlow', 'Operational Visit');
                  } else if (params.row.ticketForm === 'Site Assessment') {
                    localStorage.setItem('workFlow', 'Site Assessment');
                  } else if (params.row.ticketForm === 'SAR') {
                    localStorage.setItem('workFlow', 'SAR');
                  } else if (params.row.ticketForm === 'C&I Acceptance') {
                    localStorage.setItem('workFlow', 'C&I Acceptance');
                  } else if (params.row.ticketForm === 'PAC') {
                    localStorage.setItem('workFlow', 'PAC');
                  } else if (params.row.ticketForm === 'Backhaul Troubleshooting') {
                    localStorage.setItem('workFlow', 'Backhaul Troubleshooting');
                  } else if (params.row.ticketForm === 'Site Access Management') {
                    localStorage.setItem('workFlow', 'Site Access Management');
                  } else if (params.row.ticketForm === 'Performance Testing') {
                    localStorage.setItem('workFlow', 'Performance Testing');
                  } else if (params.row.ticketForm === 'Performance Check') {
                    localStorage.setItem('workFlow', 'Performance Check');
                  } else if (params.row.ticketForm === 'Asset Decommissioning') {
                    localStorage.setItem('workFlow', 'Asset Decommissioning');
                  } else if (params.row.ticketForm === 'Asset Audit') {
                    localStorage.setItem('workFlow', 'Asset Audit');
                  }
                  localStorage.setItem('TicketID', params.value);
                  localStorage.setItem('TicketStatus', params.row.status);
                }}
              >
                {params.value}
              </Link> */}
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
      ),
    },
    {
      field: 'ticketTypeName',
      headerName: 'Type',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      display: 'flex',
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
      field: 'currentStatusName',
      headerName: 'Status',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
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
              <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                {' '}
                {params?.value}{' '}
              </Box>
            )}
          </>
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

      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={130} /> : <>{params.row.createdByUserName}</>}</>,
    },
    {
      field: 'createdAt',
      headerName: 'Created On',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      display: 'flex',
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
  const fetchAssignees = useCallback(async (search: string) => {
    try {
      setAssigneesLoading(true);
      const { data } = await apiClient.get(`/api/v1/tickets/assignees`, {
        params: { search: search || undefined, skip: 0, take: 10 },
      });
      const items = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data?.result)
              ? data.result
              : [];
      const normalized = items
        .map((u: any) => ({
          id: u?.id ?? u?.userId ?? u?.ulid ?? u?.guid ?? '',
          name: u?.fullName ?? u?.name ?? u?.displayName ?? u?.email ?? '',
        }))
        .filter((x: any) => x.id && x.name);
      setAssigneesOptions(normalized);
    } finally {
      setAssigneesLoading(false);
    }
  }, []);

  const fetchLocations = useCallback(async (search: string) => {
    try {
      setLocationsLoading(true);
      const { data } = await apiClient.get(`/api/v1/tickets/locations`, {
        params: { search: search || undefined, skip: 0, take: 10 },
      });
      const items = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data?.result)
              ? data.result
              : [];
      const names = items
        .map((l: any) => l?.name ?? l?.displayName ?? l?.locationId ?? l?.code ?? '')
        .filter((n: any) => typeof n === 'string' && n.length > 0);
      setLocationsOptions(names);
    } finally {
      setLocationsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignees('');
    fetchLocations('');
  }, [fetchAssignees, fetchLocations]);

  useEffect(() => {
    setPrioritiesLoading(true);
    apiClient
      .get(`/api/v1/tickets/priorities`)
      .then(({ data }) => {
        const items = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.items)
              ? data.items
              : Array.isArray(data?.result)
                ? data.result
                : [];
        const names = items
          .map((p: any) => p?.name ?? p?.priorityName ?? (typeof p === 'string' ? p : ''))
          .filter((n: any) => typeof n === 'string' && n.length > 0);
        const finalNames = names.length > 0 ? names : ['Low', 'Medium', 'High', 'Critical'];
        setPriorities(finalNames);
        if (!priority && finalNames.length > 0) {
          setPriority(finalNames[0]);
        }
      })
      .catch(() => {})
      .finally(() => setPrioritiesLoading(false));
  }, []);

  const handlePriority = (event: React.MouseEvent<HTMLElement>, newPriority: string) => {
    setPriority(newPriority);
  };

  // moved below selectedTicketTypeId declaration

  // Ticket Types and Workflows from API
  // const [ticketTypes, setTicketTypes] = useState<{ id: string; name: string }[]>([]);
  const [ticketTypesApi, setTicketTypesApi] = useState<string[]>([]);
  const [ticketTypesLoading, setTicketTypesLoading] = useState<boolean>(false);
  const [selectedTicketTypeId, setSelectedTicketTypeId] = useState<string>('');
  const [workflowOptions, setWorkflowOptions] = useState<string[]>([]);
  const [workflowLoading, setWorkflowLoading] = useState<boolean>(false);
  const [ticketTypeConfiguration, setTicketTypeConfiguration] = useState<any>(null);
  const [configurationLoading, setConfigurationLoading] = useState<boolean>(false);

  const handleCreateTicket = React.useCallback(async () => {
    try {
      setButtonLoading(true);

      const body: any = {
        ticketTypeId: selectedTicketTypeId || undefined,
        formConfigurationId: undefined,
        summary: isDescriptionValue || '',
        plannedDate: isStartDate ? new Date(isStartDate).toISOString() : null,
        allowTicketLinking: false,
        fieldResponses: [],
        assigneeIds: Array.isArray(assigneeCount) ? assigneeCount.map((u: any) => u.id).filter(Boolean) : [],
        locationIds: Array.isArray(selectedLocationRows) ? selectedLocationRows.filter(Boolean) : [],
        mediaFiles: [],
      };

      await apiClient.post(`/api/v1/tickets`, body);
      setSuccessDialogOpen(true);
    } catch (err) {
      showSnackbar('error', 'Failed to create ticket');
    } finally {
      setButtonLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setTicketTypesLoading(true);
    apiClient
      .get(`/api/v1/tickets/types`, {
        signal: controller.signal,
        timeout: 15000,
      })
      .then(({ data }) => {
        const items = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.items)
              ? data.items
              : Array.isArray(data?.result)
                ? data.result
                : [];
        const normalized = items
          .map((i: any) => ({
            id: i?.id ?? i?.ticketTypeId ?? i?.ulid ?? i?.guid ?? '',
            name: i?.name ?? i?.typeName ?? i?.displayName ?? '',
          }))
          .filter((x: any) => x.id && x.name);
        setTicketTypes(normalized);
        setTicketTypesApi(normalized.map((x: any) => x.name));
      })
      .catch(() => {})
      .finally(() => setTicketTypesLoading(false));
    return () => controller.abort();
  }, []);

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
      const nameParts = name.split(' ');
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
    setFilterModel({ items: [] });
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

  // Location Drawer End

  // Helper: Priority rendering
  const mapPriorityColor = (name: string): 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success' => {
    const n = (name || '').toLowerCase();
    if (n === 'critical') return 'error';
    if (n === 'high') return 'warning';
    if (n === 'medium') return 'primary';
    if (n === 'low') return 'info';
    return 'secondary';
  };

  const renderPrioritySelector = () => (
    <TableRow>
      <TableCell>
        Priority <sup className='required-asterisk'>*</sup>
      </TableCell>
      <TableCell>
        <ToggleButtonGroup value={priority} exclusive onChange={handlePriority} aria-label='Priority' sx={{ height: '42px' }}>
          {(priorities.length === 0 ? ['Low', 'Medium', 'High', 'Critical'] : priorities).map(p => (
            <ToggleButton key={p} color={mapPriorityColor(p)} sx={{ textTransform: 'none' }} value={p}>
              {p}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </TableCell>
    </TableRow>
  );

  // Render Dynamic Fields ------------------------------------------------ Start

  const renderDynamicFields = () => {
    if (!ticketTypeConfiguration || !ticketTypeConfiguration.configuredFields) {
      return null;
    }

    return (
      <>
        {ticketTypeConfiguration.configuredFields.map((field: any) => {
          const fieldKey = `field_${field.id}`;

          // Special handling for field names first
          if (field.displayName.toLowerCase().includes('attachment') || field.displayName.toLowerCase().includes('file')) {
            return (
              <TableRow key={fieldKey}>
                <TableCell className='longHeight-Attachmentlabel'>
                  {field.displayName}
                  {field.isRequired && <sup className='required-asterisk'>*</sup>}
                </TableCell>
                <TableCell>
                  <FileDropzone
                    accept={{ 'image/*, document/*': [] }}
                    caption='Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB'
                    files={files}
                    onDrop={handleFilesDrop}
                    onRemove={handleFileRemove}
                    onRemoveAll={handleFilesRemoveAll}
                    onUpload={startCounter}
                    uploadDone={isUploadDocumentComplete}
                  />
                  {showProgress && (
                    <Stack mt={1} gap={0.5} flexDirection={'row'} alignItems={'center'}>
                      <Box sx={{ width: '100%', mr: 1 }}>
                        <LinearProgress variant='determinate' value={progress} />
                      </Box>
                      <Box sx={{ minWidth: 35 }}>
                        <Typography variant='body2' color='text.secondary'>{`${Math.round(progress)}%`}</Typography>
                      </Box>
                    </Stack>
                  )}
                </TableCell>
              </TableRow>
            );
          }

          if (field.displayName.toLowerCase().includes('summary') || field.displayName.toLowerCase().includes('description')) {
            return (
              <TableRow key={fieldKey}>
                <TableCell>
                  {field.displayName}
                  {field.isRequired && <sup className='required-asterisk'>*</sup>}
                </TableCell>
                <TableCell>
                  <TextField
                    fullWidth
                    placeholder={`Add ${field.displayName}`}
                    className='no-label-textarea-field'
                    value={isDescriptionValue}
                    onChange={e => {
                      setDescriptionValue(e.target.value);
                    }}
                    inputProps={{
                      maxLength: isMaxLength,
                    }}
                    multiline={true}
                    rows={3}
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
                    }}
                  />
                  <div
                    style={{
                      textAlign: 'right',
                      margin: '5px 10px -10px auto',
                      fontSize: '0.75em',
                      fontWeight: 300,
                    }}
                  >{`${isDescriptionValue.length}/${isMaxLength}`}</div>
                </TableCell>
              </TableRow>
            );
          }

          // Render based on data type
          switch (field.dataTypeName.toLowerCase()) {
            case 'text':
            case 'textarea':
              return (
                <TableRow key={fieldKey}>
                  <TableCell>
                    {field.displayName}
                    {field.isRequired && <sup className='required-asterisk'>*</sup>}
                  </TableCell>
                  <TableCell>
                    <TextField
                      placeholder={field.displayName}
                      fullWidth
                      multiline={field.dataTypeName.toLowerCase() === 'textarea'}
                      rows={field.dataTypeName.toLowerCase() === 'textarea' ? 3 : 1}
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

            case 'dropdown':
              // Special handling for Priority, Location, and Assignee fields
              if (field.displayName.toLowerCase().includes('priority')) {
                return (
                  <TableRow key={fieldKey}>
                    <TableCell>
                      {field.displayName}
                      {field.isRequired && <sup className='required-asterisk'>*</sup>}
                    </TableCell>
                    <TableCell>
                      <ToggleButtonGroup value={priority} exclusive onChange={handlePriority} aria-label='Priority' sx={{ height: '42px' }}>
                        {(priorities.length === 0 ? ['Low', 'Medium', 'High', 'Critical'] : priorities).map(p => (
                          <ToggleButton key={p} color={mapPriorityColor(p)} sx={{ textTransform: 'none' }} value={p}>
                            {p}
                          </ToggleButton>
                        ))}
                      </ToggleButtonGroup>
                    </TableCell>
                  </TableRow>
                );
              }

              if (field.displayName.toLowerCase().includes('location')) {
                return (
                  <TableRow key={fieldKey}>
                    <TableCell>
                      {field.displayName}
                      {field.isRequired && <sup className='required-asterisk'>*</sup>}
                    </TableCell>
                    <TableCell>
                      <Stack flexDirection='row' gap={2} alignItems='center' justifyContent='space-between'>
                        <Stack sx={{ width: '100%' }}>
                          <Autocomplete
                            className='no-label-autocomplete-field'
                            value={locationInputValue}
                            options={locationsOptions}
                            loading={locationsLoading}
                            onInputChange={(event, newInputValue) => {
                              setLocationInputValue(newInputValue);
                              fetchLocations(newInputValue);
                            }}
                            renderInput={params => <TextField {...params} placeholder='Select Location' required={field.isRequired} />}
                          />
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              }

              if (
                field.displayName.toLowerCase().includes('assignee') ||
                field.displayName.toLowerCase().includes('assigned to') ||
                field.displayName.toLowerCase().includes('user')
              ) {
                return (
                  <TableRow key={fieldKey}>
                    <TableCell>
                      {field.displayName}
                      {field.isRequired && <sup className='required-asterisk'>*</sup>}
                    </TableCell>
                    <TableCell>
                      <Stack direction='row' gap={2} className='autocompleteStack'>
                        <Stack direction='row' alignItems='center' gap={1}>
                          <Autocomplete
                            className='selectAssigneeAutocomplete'
                            multiple
                            options={assigneesOptions}
                            loading={assigneesLoading}
                            sx={{ width: '100%' }}
                            getOptionLabel={user => user.name}
                            value={assigneeCount}
                            onChange={(event: any, newValue: any | null) => {
                              setAssigneeCount(newValue);
                            }}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            renderOption={renderOption}
                            renderInput={params => <TextField {...params} placeholder={assigneeCount.length == 0 ? 'Select Assignee' : ''} />}
                            renderTags={(value, getTagProps) => (
                              <div style={{ display: 'flex', alignItems: 'center' }} className='avatarContainer'>
                                {assigneeCount.length > 3 ? (
                                  <AvatarGroup max={6}>
                                    {value.map((user, index) => (
                                      <Tooltip title={user.name} key={index}>
                                        <Avatar
                                          key={index}
                                          sx={{
                                            width: 24,
                                            height: 24,
                                            marginRight: '0 !important',
                                            backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
                                          }}
                                        >
                                          {generateAvatarInitials(user.name)}
                                        </Avatar>
                                      </Tooltip>
                                    ))}
                                  </AvatarGroup>
                                ) : (
                                  value.map((user, index) => (
                                    <Stack mr={2} flexDirection={'row'} alignItems={'center'} key={index}>
                                      <Avatar
                                        sx={{
                                          width: 24,
                                          height: 24,
                                          marginRight: '6px !important',
                                          backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
                                        }}
                                      >
                                        {generateAvatarInitials(user.name)}
                                      </Avatar>
                                      {user.name}
                                    </Stack>
                                  ))
                                )}
                              </div>
                            )}
                          />
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              }

              // Default dropdown for other fields
              return (
                <TableRow key={fieldKey}>
                  <TableCell>
                    {field.displayName}
                    {field.isRequired && <sup className='required-asterisk'>*</sup>}
                  </TableCell>
                  <TableCell>
                    <Autocomplete
                      className='no-label-autocomplete-field'
                      fullWidth
                      options={[]} // Will be populated based on dropdownGroupId
                      renderInput={params => <TextField {...params} placeholder={`Select ${field.displayName}`} required={field.isRequired} />}
                      sx={{
                        '& .MuiFilledInput-root': {
                          pt: 1,
                          pb: 0,
                        },
                        '& .MuiInputBase-input': { marginTop: '8px' },
                      }}
                    />
                  </TableCell>
                </TableRow>
              );

            case 'multiselect':
              return (
                <TableRow key={fieldKey}>
                  <TableCell>
                    {field.displayName}
                    {field.isRequired && <sup className='required-asterisk'>*</sup>}
                  </TableCell>
                  <TableCell>
                    <Autocomplete
                      className='no-label-autocomplete-field'
                      fullWidth
                      multiple
                      options={[]} // Will be populated based on dropdownGroupId
                      renderInput={params => <TextField {...params} placeholder={`Select ${field.displayName}`} required={field.isRequired} />}
                      sx={{
                        '& .MuiFilledInput-root': {
                          pt: 1,
                          pb: 0,
                        },
                        '& .MuiInputBase-input': { marginTop: '8px' },
                      }}
                    />
                  </TableCell>
                </TableRow>
              );

            case 'date':
              return (
                <TableRow key={fieldKey}>
                  <TableCell>
                    {field.displayName}
                    {field.isRequired && <sup className='required-asterisk'>*</sup>}
                  </TableCell>
                  <TableCell>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        className='no-label-date-field'
                        sx={{ width: '100%' }}
                        slotProps={{ textField: { placeholder: `Select ${field.displayName}` } }}
                      />
                    </LocalizationProvider>
                  </TableCell>
                </TableRow>
              );

            case 'datetime':
              return (
                <TableRow key={fieldKey}>
                  <TableCell>
                    {field.displayName}
                    {field.isRequired && <sup className='required-asterisk'>*</sup>}
                  </TableCell>
                  <TableCell>
                    <DateTimePicker
                      sx={{ width: '100%' }}
                      className='no-label-date-field'
                      slotProps={{ textField: { placeholder: `Select ${field.displayName}` } }}
                    />
                  </TableCell>
                </TableRow>
              );

            case 'number':
              return (
                <TableRow key={fieldKey}>
                  <TableCell>
                    {field.displayName}
                    {field.isRequired && <sup className='required-asterisk'>*</sup>}
                  </TableCell>
                  <TableCell>
                    <TextField
                      type='number'
                      placeholder={field.displayName}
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

            case 'boolean':
              return (
                <TableRow key={fieldKey}>
                  <TableCell>{field.displayName}</TableCell>
                  <TableCell>
                    <Switch
                      size='medium'
                      sx={{
                        '&.MuiSwitch-root': {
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
              );

            case 'file':
            case 'attachment':
              return (
                <TableRow key={fieldKey}>
                  <TableCell className='longHeight-Attachmentlabel'>
                    {field.displayName}
                    {field.isRequired && <sup className='required-asterisk'>*</sup>}
                  </TableCell>
                  <TableCell>
                    <FileDropzone
                      accept={{ 'image/*, document/*': [] }}
                      caption='Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB'
                      files={files}
                      onDrop={handleFilesDrop}
                      onRemove={handleFileRemove}
                      onRemoveAll={handleFilesRemoveAll}
                      onUpload={startCounter}
                      uploadDone={isUploadDocumentComplete}
                    />
                    {showProgress && (
                      <Stack mt={1} gap={0.5} flexDirection={'row'} alignItems={'center'}>
                        <Box sx={{ width: '100%', mr: 1 }}>
                          <LinearProgress variant='determinate' value={progress} />
                        </Box>
                        <Box sx={{ minWidth: 35 }}>
                          <Typography variant='body2' color='text.secondary'>{`${Math.round(progress)}%`}</Typography>
                        </Box>
                      </Stack>
                    )}
                  </TableCell>
                </TableRow>
              );

            default:
              return (
                <TableRow key={fieldKey}>
                  <TableCell>
                    {field.displayName}
                    {field.isRequired && <sup className='required-asterisk'>*</sup>}
                  </TableCell>
                  <TableCell>
                    <TextField
                      placeholder={field.displayName}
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
          }
        })}
      </>
    );

    // switch (selectedTicketType[0]) {
    //   case 'Maintenance':
    //     return (
    //       <>
    //         {selectedTicketForm[0] === 'Preventive Maintenance' && (
    //           <>
    //             <TableRow>
    //               <TableCell>Project</TableCell>
    //               <TableCell>
    //                 <Autocomplete
    //                   options={projectsList}
    //                   className='no-label-autocomplete-field'
    //                   renderInput={params => <TextField {...params} placeholder='Select Project' />}
    //                 />
    //               </TableCell>
    //             </TableRow>
    //             {!selectedLocations ? (
    //               <TableRow>
    //                 <TableCell>
    //                   Location(s) <sup className='required-asterisk'>*</sup>
    //                 </TableCell>
    //                 <TableCell>
    //                   <Stack flexDirection='row' gap={2} alignItems='center' justifyContent='space-between'>
    //                     <Stack
    //                       sx={{
    //                         width: '100%',
    //                       }}
    //                     >
    //                       <Autocomplete
    //                         className='no-label-autocomplete-field'
    //                         value={locationInputValue}
    //                         options={locationsOptions}
    //                         loading={locationsLoading}
    //                         onInputChange={(event, newInputValue) => {
    //                           setLocationInputValue(newInputValue);
    //                           fetchLocations(newInputValue);
    //                         }}
    //                         renderInput={params => <TextField {...params} placeholder='Select Single Location' required />}
    //                       />
    //                     </Stack>
    //                     <Stack
    //                       sx={{
    //                         width: '300px',
    //                       }}
    //                     >
    //                       <Link color='primary' sx={{ cursor: 'pointer' }} onClick={locationDrawerOpen}>
    //                         Select Multiple Locations
    //                       </Link>
    //                     </Stack>
    //                   </Stack>
    //                 </TableCell>
    //               </TableRow>
    //             ) : (
    //               <TableRow>
    //                 <TableCell>
    //                   Location(s) <sup className='required-asterisk'>*</sup>
    //                 </TableCell>
    //                 <TableCell>
    //                   <Stack flexDirection='row' gap={2} justifyContent='space-between' alignItems='center'>
    //                     <Stack flexDirection='row' gap={1}>
    //                       {selectedLocationRows.length > 0 &&
    //                         selectedLocationRows.slice(0, 6).map((locationId: string, index: number) => (
    //                           <Chip
    //                             sx={{
    //                               backgroundColor: 'primary.light',
    //                               color: 'primary.main',
    //                               height: '28px',
    //                             }}
    //                             onClick={() => {
    //                               locationDrawerOpen();
    //                               handleShowSelected();
    //                             }}
    //                             key={index}
    //                             label={locationId}
    //                           />
    //                         ))}
    //                       {selectedLocationRows.length > 6 && (
    //                         <Chip
    //                           color='primary'
    //                           sx={{
    //                             height: '28px',
    //                           }}
    //                           onClick={() => {
    //                             locationDrawerOpen();
    //                             handleShowSelected();
    //                           }}
    //                           label={'+ ' + (selectedLocationRows.length - 6) + ' more'}
    //                         />
    //                       )}
    //                     </Stack>
    //                     <Stack>
    //                       <Button
    //                         variant='text'
    //                         color='primary'
    //                         onClick={() => {
    //                           clearSelectionClose();
    //                           setSelectedLocations(false);
    //                           setSingleLocationSelected(false);
    //                           setLocationInputValue('');
    //                         }}
    //                       >
    //                         Clear All
    //                       </Button>
    //                     </Stack>
    //                   </Stack>
    //                 </TableCell>
    //               </TableRow>
    //             )}
    //             {singleLocationSelected && (
    //               <>
    //                 <TableRow>
    //                   <TableCell>
    //                     Assignee(s) <sup className='required-asterisk'>*</sup>
    //                   </TableCell>
    //                   <TableCell>
    //                     <Stack direction='row' gap={2} className='autocompleteStack'>
    //                       <Stack direction='row' alignItems='center' gap={1}>
    //                         <Autocomplete
    //                           className='selectAssigneeAutocomplete'
    //                           multiple
    //                           options={assigneesOptions}
    //                           loading={assigneesLoading}
    //                           sx={{ width: '100%' }}
    //                           getOptionLabel={user => user.name}
    //                           value={assigneeCount}
    //                           onChange={(event: any, newValue: any | null) => {
    //                             setAssigneeCount(newValue);
    //                           }}
    //                           //defaultValue={[users[1], users[2]]}
    //                           isOptionEqualToValue={(option, value) => option.id === value.id}
    //                           renderOption={renderOption}
    //                           renderInput={params => <TextField {...params} placeholder={assigneeCount.length == 0 ? 'Select Assignee' : ''} />}
    //                           renderTags={(value, getTagProps) => (
    //                             <div style={{ display: 'flex', alignItems: 'center' }} className='avatarContainer'>
    //                               {assigneeCount.length > 3 ? (
    //                                 <AvatarGroup max={6}>
    //                                   {value.map((user, index) => (
    //                                     <Tooltip title={user.name} key={index}>
    //                                       <Avatar
    //                                         key={index}
    //                                         sx={{
    //                                           width: 24,
    //                                           height: 24,
    //                                           marginRight: '0 !important',
    //                                           backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                         }}
    //                                       >
    //                                         {generateAvatarInitials(user.name)}
    //                                       </Avatar>
    //                                     </Tooltip>
    //                                   ))}
    //                                 </AvatarGroup>
    //                               ) : (
    //                                 value.map((user, index) => (
    //                                   <>
    //                                     <Stack mr={2} flexDirection={'row'} alignItems={'center'}>
    //                                       <Avatar
    //                                         key={index}
    //                                         sx={{
    //                                           width: 24,
    //                                           height: 24,
    //                                           marginRight: '6px !important',
    //                                           backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                         }}
    //                                       >
    //                                         {generateAvatarInitials(user.name)}
    //                                       </Avatar>
    //                                       {user.name}
    //                                     </Stack>
    //                                   </>
    //                                 ))
    //                               )}
    //                             </div>
    //                           )}
    //                         />
    //                       </Stack>
    //                     </Stack>
    //                   </TableCell>
    //                 </TableRow>
    //                 <TableRow>
    //                   <TableCell>Planned Date</TableCell>
    //                   <TableCell>
    //                     <LocalizationProvider dateAdapter={AdapterDayjs}>
    //                       <DatePicker className='no-label-date-field' sx={{ width: '100%' }} slotProps={{ textField: { placeholder: 'Set Planned Date' } }} />
    //                     </LocalizationProvider>
    //                   </TableCell>
    //                 </TableRow>
    //                 {renderPrioritySelector()}
    //                 <TableRow>
    //                   <TableCell className='longHeight-Attachmentlabel'>Attachments</TableCell>
    //                   <TableCell>
    //                     <FileDropzone
    //                       accept={{ 'image/*, document/*': [] }}
    //                       caption='Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB'
    //                       files={files}
    //                       onDrop={handleFilesDrop}
    //                       onRemove={handleFileRemove}
    //                       onRemoveAll={handleFilesRemoveAll}
    //                       onUpload={startCounter}
    //                       uploadDone={isUploadDocumentComplete}
    //                     />
    //                     {showProgress && (
    //                       <Stack mt={1} gap={0.5} flexDirection={'row'} alignItems={'center'}>
    //                         <Box sx={{ width: '100%', mr: 1 }}>
    //                           <LinearProgress variant='determinate' value={progress} />
    //                         </Box>
    //                         <Box sx={{ minWidth: 35 }}>
    //                           <Typography variant='body2' color='text.secondary'>{`${Math.round(progress)}%`}</Typography>
    //                         </Box>
    //                       </Stack>
    //                     )}
    //                   </TableCell>
    //                 </TableRow>
    //                 <TableRow>
    //                   <TableCell>Description</TableCell>
    //                   <TableCell>
    //                     <TextField
    //                       fullWidth
    //                       placeholder='Add Description'
    //                       className='no-label-textarea-field'
    //                       value={isDescriptionValue}
    //                       onChange={e => {
    //                         setDescriptionValue(e.target.value);
    //                       }}
    //                       inputProps={{
    //                         maxLength: isMaxLength,
    //                       }}
    //                       multiline={true}
    //                       rows={3}
    //                       sx={{
    //                         flexGrow: 1,
    //                         '&.MuiTextField-root .MuiInputBase-root:hover': {
    //                           borderColor: 'neutral.200',
    //                         },
    //                         '& .MuiFormLabel-asterisk': {
    //                           color: 'error.main',
    //                         },
    //                         '& .MuiInputBase-root': {
    //                           overflow: 'hidden', // Prevent scrollbar from appearing
    //                         },
    //                       }}
    //                     />
    //                     <div
    //                       style={{
    //                         textAlign: 'right',
    //                         margin: '5px 10px -10px auto',
    //                         fontSize: '0.75em',
    //                         fontWeight: 300,
    //                       }}
    //                     >{`${isDescriptionValue.length}/${isMaxLength}`}</div>
    //                   </TableCell>
    //                 </TableRow>
    //                 <TableRow>
    //                   <TableCell>Recurrence</TableCell>
    //                   <TableCell>
    //                     <Autocomplete
    //                       className='no-label-autocomplete-field'
    //                       value={recurrenceInputValue}
    //                       options={recurrenceList}
    //                       onInputChange={(event, newInputValue) => {
    //                         setRecurrenceInputValue(newInputValue);
    //                         if (newInputValue === 'Custom') {
    //                           bootstrapDialogOpen();
    //                           setWeekToggled('10');
    //                         } else if (newInputValue === 'Weekly') {
    //                           bootstrapDialogOpen();
    //                           setWeekToggled('20');
    //                         } else if (newInputValue === 'Daily') {
    //                           bootstrapDialogOpen();
    //                           setWeekToggled('10');
    //                         } else if (newInputValue === 'Monthly') {
    //                           bootstrapDialogOpen();
    //                           setWeekToggled('30');
    //                         }
    //                       }}
    //                       renderInput={params => (
    //                         <TextField
    //                           {...params}
    //                           placeholder='Set Recurrence'
    //                           //helperText="Recurrence applies only to single ticket creation"
    //                         />
    //                       )}
    //                     />
    //                   </TableCell>
    //                 </TableRow>
    //               </>
    //             )}
    //             {selectedLocations && (
    //               <>
    //                 <TableRow>
    //                   <TableCell>
    //                     Assignee(s) <sup className='required-asterisk'>*</sup>
    //                   </TableCell>
    //                   <TableCell>
    //                     <Stack direction='row' gap={2} className='autocompleteStack'>
    //                       <Stack direction='row' alignItems='center' gap={1}>
    //                         <Autocomplete
    //                           className='selectAssigneeAutocomplete'
    //                           multiple
    //                           options={assigneesOptions}
    //                           loading={assigneesLoading}
    //                           sx={{ width: '100%' }}
    //                           getOptionLabel={user => user.name}
    //                           value={assigneeCount}
    //                           onChange={(event: any, newValue: any | null) => {
    //                             setAssigneeCount(newValue);
    //                           }}
    //                           //defaultValue={[users[1], users[2]]}
    //                           isOptionEqualToValue={(option, value) => option.id === value.id}
    //                           renderOption={renderOption}
    //                           renderInput={params => <TextField {...params} placeholder={assigneeCount.length == 0 ? 'Select Assignee' : ''} />}
    //                           renderTags={(value, getTagProps) => (
    //                             <div style={{ display: 'flex', alignItems: 'center' }} className='avatarContainer'>
    //                               {assigneeCount.length > 3 ? (
    //                                 <AvatarGroup max={6}>
    //                                   {value.map((user, index) => (
    //                                     <Tooltip title={user.name} key={index}>
    //                                       <Avatar
    //                                         key={index}
    //                                         sx={{
    //                                           width: 24,
    //                                           height: 24,
    //                                           marginRight: '0 !important',
    //                                           backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                         }}
    //                                       >
    //                                         {generateAvatarInitials(user.name)}
    //                                       </Avatar>
    //                                     </Tooltip>
    //                                   ))}
    //                                 </AvatarGroup>
    //                               ) : (
    //                                 value.map((user, index) => (
    //                                   <>
    //                                     <Stack mr={2} flexDirection={'row'} alignItems={'center'}>
    //                                       <Avatar
    //                                         key={index}
    //                                         sx={{
    //                                           width: 24,
    //                                           height: 24,
    //                                           marginRight: '6px !important',
    //                                           backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                         }}
    //                                       >
    //                                         {generateAvatarInitials(user.name)}
    //                                       </Avatar>
    //                                       {user.name}
    //                                     </Stack>
    //                                   </>
    //                                 ))
    //                               )}
    //                             </div>
    //                           )}
    //                         />
    //                       </Stack>
    //                     </Stack>
    //                   </TableCell>
    //                 </TableRow>
    //                 <TableRow>
    //                   <TableCell>Planned Date</TableCell>
    //                   <TableCell>
    //                     <LocalizationProvider dateAdapter={AdapterDayjs}>
    //                       <DatePicker className='no-label-date-field' sx={{ width: '100%' }} slotProps={{ textField: { placeholder: 'Set Planned Date' } }} />
    //                     </LocalizationProvider>
    //                   </TableCell>
    //                 </TableRow>
    //                 {renderPrioritySelector()}
    //                 <TableRow>
    //                   <TableCell className='longHeight-Attachmentlabel'>Attachments</TableCell>
    //                   <TableCell>
    //                     <FileDropzone
    //                       accept={{ 'image/*, document/*': [] }}
    //                       caption='Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB'
    //                       files={files}
    //                       onDrop={handleFilesDrop}
    //                       onRemove={handleFileRemove}
    //                       onRemoveAll={handleFilesRemoveAll}
    //                     />
    //                   </TableCell>
    //                 </TableRow>
    //                 <TableRow>
    //                   <TableCell>Description</TableCell>
    //                   <TableCell>
    //                     <TextField
    //                       fullWidth
    //                       label='Add details'
    //                       multiline={true}
    //                       rows={3}
    //                       sx={{
    //                         flexGrow: 1,
    //                         '&.MuiTextField-root .MuiInputBase-root:hover': {
    //                           borderColor: 'neutral.200',
    //                         },
    //                         '& .MuiFormLabel-asterisk': {
    //                           color: 'error.main',
    //                         },
    //                         '& .MuiInputBase-root': {
    //                           overflow: 'hidden', // Prevent scrollbar from appearing
    //                         },
    //                       }}
    //                     />
    //                   </TableCell>
    //                 </TableRow>
    //               </>
    //             )}
    //             {/* Add more specific fields for "Maintenance" */}
    //           </>
    //         )}
    //       </>
    //     );

    //   case 'Assets':
    //     return (
    //       <>
    //         {selectedTicketForm[0] === 'Asset Decommissioning' && (
    //           <>
    //             <TableRow>
    //               <TableCell>Reason</TableCell>
    //               <TableCell>
    //                 <TextField
    //                   placeholder='Reason For Decommissioning'
    //                   fullWidth
    //                   sx={{
    //                     flexGrow: 1,
    //                     '&.MuiTextField-root .MuiInputBase-root:hover': {
    //                       borderColor: 'neutral.200',
    //                     },
    //                     '& .MuiFormLabel-asterisk': {
    //                       color: 'error.main',
    //                     },
    //                     '& .MuiInputBase-root': {
    //                       overflow: 'hidden', // Prevent scrollbar from appearing
    //                     },
    //                     '& .MuiFilledInput-input': {
    //                       paddingTop: '16px !important',
    //                       paddingBottom: '14px !important',
    //                     },
    //                   }}
    //                 />
    //               </TableCell>
    //             </TableRow>
    //             <TableRow>
    //               <TableCell>
    //                 Location <sup className='required-asterisk'>*</sup>
    //               </TableCell>
    //               <TableCell>
    //                 <Stack flexDirection='row' gap={2} alignItems='center' justifyContent='space-between'>
    //                   <Stack
    //                     sx={{
    //                       width: '100%',
    //                     }}
    //                   >
    //                     <Autocomplete
    //                       className='no-label-autocomplete-field'
    //                       value={locationInputValue}
    //                       options={locationsOptions}
    //                       loading={locationsLoading}
    //                       onInputChange={(event, newInputValue) => {
    //                         setLocationInputValue(newInputValue);
    //                         fetchLocations(newInputValue);
    //                       }}
    //                       renderInput={params => <TextField {...params} placeholder='Select Location' required />}
    //                     />
    //                   </Stack>
    //                 </Stack>
    //               </TableCell>
    //             </TableRow>
    //             {renderPrioritySelector()}
    //             <TableRow>
    //               <TableCell>Planned Date</TableCell>
    //               <TableCell>
    //                 <LocalizationProvider dateAdapter={AdapterDayjs}>
    //                   <DatePicker className='no-label-date-field' sx={{ width: '100%' }} slotProps={{ textField: { placeholder: 'Set Planned Date' } }} />
    //                 </LocalizationProvider>
    //               </TableCell>
    //             </TableRow>
    //             <TableRow>
    //               <TableCell>
    //                 Assignee(s) <sup className='required-asterisk'>*</sup>
    //               </TableCell>
    //               <TableCell>
    //                 <Stack direction='row' gap={2} className='autocompleteStack'>
    //                   <Stack direction='row' alignItems='center' gap={1}>
    //                     <Autocomplete
    //                       className='selectAssigneeAutocomplete'
    //                       multiple
    //                       options={assigneesOptions}
    //                       loading={assigneesLoading}
    //                       sx={{ width: '100%' }}
    //                       getOptionLabel={user => user.name}
    //                       value={assigneeCount}
    //                       onChange={(event: any, newValue: any | null) => {
    //                         setAssigneeCount(newValue);
    //                       }}
    //                       //defaultValue={[users[1], users[2]]}
    //                       isOptionEqualToValue={(option, value) => option.id === value.id}
    //                       renderOption={renderOption}
    //                       renderInput={params => <TextField {...params} placeholder={assigneeCount.length == 0 ? 'Select Assignee' : ''} />}
    //                       renderTags={(value, getTagProps) => (
    //                         <div style={{ display: 'flex', alignItems: 'center' }} className='avatarContainer'>
    //                           {assigneeCount.length > 3 ? (
    //                             <AvatarGroup max={6}>
    //                               {value.map((user, index) => (
    //                                 <Tooltip title={user.name} key={index}>
    //                                   <Avatar
    //                                     key={index}
    //                                     sx={{
    //                                       width: 24,
    //                                       height: 24,
    //                                       marginRight: '0 !important',
    //                                       backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                     }}
    //                                   >
    //                                     {generateAvatarInitials(user.name)}
    //                                   </Avatar>
    //                                 </Tooltip>
    //                               ))}
    //                             </AvatarGroup>
    //                           ) : (
    //                             value.map((user, index) => (
    //                               <>
    //                                 <Stack mr={2} flexDirection={'row'} alignItems={'center'}>
    //                                   <Avatar
    //                                     key={index}
    //                                     sx={{
    //                                       width: 24,
    //                                       height: 24,
    //                                       marginRight: '6px !important',
    //                                       backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                     }}
    //                                   >
    //                                     {generateAvatarInitials(user.name)}
    //                                   </Avatar>
    //                                   {user.name}
    //                                 </Stack>
    //                               </>
    //                             ))
    //                           )}
    //                         </div>
    //                       )}
    //                     />
    //                   </Stack>
    //                 </Stack>
    //               </TableCell>
    //             </TableRow>
    //             <TableRow>
    //               <TableCell className='longHeight-Attachmentlabel'>Attachments</TableCell>
    //               <TableCell>
    //                 <FileDropzone
    //                   accept={{ 'image/*, document/*': [] }}
    //                   caption='Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB'
    //                   files={files}
    //                   onDrop={handleFilesDrop}
    //                   onRemove={handleFileRemove}
    //                   onRemoveAll={handleFilesRemoveAll}
    //                 />
    //               </TableCell>
    //             </TableRow>
    //             <TableRow>
    //               <TableCell>
    //                 <Typography color={'text.primary'}>
    //                   <strong>Linkages</strong>
    //                 </Typography>
    //               </TableCell>
    //             </TableRow>
    //             <TableRow>
    //               <TableCell>Link Assets</TableCell>
    //               <TableCell>
    //                 <Switch
    //                   size='medium'
    //                   sx={{
    //                     '&.MuiSwitch-root': {
    //                       // height: '40px !important',
    //                       width: '60px !important',
    //                     },
    //                     '& .MuiSwitch-track': {
    //                       borderRadius: '12px',
    //                     },
    //                     '& .MuiSwitch-thumb': {
    //                       marginBottom: '4px',
    //                       height: '20px',
    //                       width: '20px',
    //                     },
    //                   }}
    //                 />
    //               </TableCell>
    //             </TableRow>
    //             <TableRow>
    //               <TableCell>Link Move Requests</TableCell>
    //               <TableCell>
    //                 <Switch
    //                   size='medium'
    //                   sx={{
    //                     '&.MuiSwitch-root': {
    //                       // height: '40px !important',
    //                       width: '60px !important',
    //                     },
    //                     '& .MuiSwitch-track': {
    //                       borderRadius: '12px',
    //                     },
    //                     '& .MuiSwitch-thumb': {
    //                       marginBottom: '4px',
    //                       height: '20px',
    //                       width: '20px',
    //                     },
    //                   }}
    //                 />
    //               </TableCell>
    //             </TableRow>
    //           </>
    //         )}
    //         {selectedTicketForm[0] === 'Asset Audit' && (
    //           <>
    //             <TableRow>
    //               <TableCell>
    //                 Location <sup className='required-asterisk'>*</sup>
    //               </TableCell>
    //               <TableCell>
    //                 <Stack flexDirection='row' gap={2} alignItems='center' justifyContent='space-between'>
    //                   <Stack
    //                     sx={{
    //                       width: '100%',
    //                     }}
    //                   >
    //                     <Autocomplete
    //                       className='no-label-autocomplete-field'
    //                       value={locationInputValue}
    //                       options={locationsOptions}
    //                       loading={locationsLoading}
    //                       onInputChange={(event, newInputValue) => {
    //                         setLocationInputValue(newInputValue);
    //                         fetchLocations(newInputValue);
    //                       }}
    //                       renderInput={params => <TextField {...params} placeholder='Select Location' required />}
    //                     />
    //                   </Stack>
    //                 </Stack>
    //               </TableCell>
    //             </TableRow>
    //             <TableRow>
    //               <TableCell>
    //                 Assignee(s) <sup className='required-asterisk'>*</sup>
    //               </TableCell>
    //               <TableCell>
    //                 <Stack direction='row' gap={2} className='autocompleteStack'>
    //                   <Stack direction='row' alignItems='center' gap={1}>
    //                     <Autocomplete
    //                       className='selectAssigneeAutocomplete'
    //                       multiple
    //                       options={assigneesOptions}
    //                       loading={assigneesLoading}
    //                       sx={{ width: '100%' }}
    //                       getOptionLabel={user => user.name}
    //                       value={assigneeCount}
    //                       onChange={(event: any, newValue: any | null) => {
    //                         setAssigneeCount(newValue);
    //                       }}
    //                       //defaultValue={[users[1], users[2]]}
    //                       isOptionEqualToValue={(option, value) => option.id === value.id}
    //                       renderOption={renderOption}
    //                       renderInput={params => <TextField {...params} placeholder={assigneeCount.length == 0 ? 'Select Assignee' : ''} />}
    //                       renderTags={(value, getTagProps) => (
    //                         <div style={{ display: 'flex', alignItems: 'center' }} className='avatarContainer'>
    //                           {assigneeCount.length > 3 ? (
    //                             <AvatarGroup max={6}>
    //                               {value.map((user, index) => (
    //                                 <Tooltip title={user.name} key={index}>
    //                                   <Avatar
    //                                     key={index}
    //                                     sx={{
    //                                       width: 24,
    //                                       height: 24,
    //                                       marginRight: '0 !important',
    //                                       backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                     }}
    //                                   >
    //                                     {generateAvatarInitials(user.name)}
    //                                   </Avatar>
    //                                 </Tooltip>
    //                               ))}
    //                             </AvatarGroup>
    //                           ) : (
    //                             value.map((user, index) => (
    //                               <>
    //                                 <Stack mr={2} flexDirection={'row'} alignItems={'center'}>
    //                                   <Avatar
    //                                     key={index}
    //                                     sx={{
    //                                       width: 24,
    //                                       height: 24,
    //                                       marginRight: '6px !important',
    //                                       backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                     }}
    //                                   >
    //                                     {generateAvatarInitials(user.name)}
    //                                   </Avatar>
    //                                   {user.name}
    //                                 </Stack>
    //                               </>
    //                             ))
    //                           )}
    //                         </div>
    //                       )}
    //                     />
    //                   </Stack>
    //                 </Stack>
    //               </TableCell>
    //             </TableRow>
    //             <TableRow>
    //               <TableCell>Planned Date</TableCell>
    //               <TableCell>
    //                 <LocalizationProvider dateAdapter={AdapterDayjs}>
    //                   <DatePicker className='no-label-date-field' sx={{ width: '100%' }} slotProps={{ textField: { placeholder: 'Set Planned Date' } }} />
    //                 </LocalizationProvider>
    //               </TableCell>
    //             </TableRow>
    //             <TableRow>
    //               <TableCell>Description</TableCell>
    //               <TableCell>
    //                 <TextField
    //                   fullWidth
    //                   placeholder='Add Description'
    //                   className='no-label-textarea-field'
    //                   multiline={true}
    //                   rows={3}
    //                   sx={{
    //                     flexGrow: 1,
    //                     '&.MuiTextField-root .MuiInputBase-root:hover': {
    //                       borderColor: 'neutral.200',
    //                     },
    //                     '& .MuiFormLabel-asterisk': {
    //                       color: 'error.main',
    //                     },
    //                     '& .MuiInputBase-root': {
    //                       overflow: 'hidden', // Prevent scrollbar from appearing
    //                     },
    //                   }}
    //                 />
    //               </TableCell>
    //             </TableRow>
    //           </>
    //         )}
    //       </>
    //     );

    //   case 'Travel Expense':
    //     return (
    //       <>
    //         <TableRow>
    //           <TableCell>Visit Purpose</TableCell>
    //           <TableCell>
    //             <TextField
    //               placeholder='Visit Purpose'
    //               fullWidth
    //               sx={{
    //                 flexGrow: 1,
    //                 '&.MuiTextField-root .MuiInputBase-root:hover': {
    //                   borderColor: 'neutral.200',
    //                 },
    //                 '& .MuiFormLabel-asterisk': {
    //                   color: 'error.main',
    //                 },
    //                 '& .MuiInputBase-root': {
    //                   overflow: 'hidden', // Prevent scrollbar from appearing
    //                 },
    //                 '& .MuiFilledInput-input': {
    //                   paddingTop: '16px !important',
    //                   paddingBottom: '14px !important',
    //                 },
    //               }}
    //             />
    //           </TableCell>
    //         </TableRow>
    //         <TableRow>
    //           <TableCell>
    //             Employee(s) <sup className='required-asterisk'>*</sup>
    //           </TableCell>
    //           <TableCell>
    //             <Stack direction='row' gap={2} className='autocompleteStack'>
    //               <Stack direction='row' alignItems='center' gap={1}>
    //                 <Autocomplete
    //                   className='selectAssigneeAutocomplete'
    //                   multiple
    //                   options={assigneesOptions}
    //                   loading={assigneesLoading}
    //                   sx={{ width: '100%' }}
    //                   getOptionLabel={user => user.name}
    //                   value={employeeCount}
    //                   onChange={(event: any, newValue: any | null) => {
    //                     setEmployeeCount(newValue);
    //                   }}
    //                   //defaultValue={[users[1], users[2]]}
    //                   isOptionEqualToValue={(option, value) => option.id === value.id}
    //                   renderOption={renderOption}
    //                   renderInput={params => <TextField {...params} placeholder={employeeCount.length == 0 ? 'Select Employee(s)' : ''} />}
    //                   renderTags={(value, getTagProps) => (
    //                     <div style={{ display: 'flex', alignItems: 'center' }} className='avatarContainer'>
    //                       {employeeCount.length > 3 ? (
    //                         <AvatarGroup max={6}>
    //                           {value.map((user, index) => (
    //                             <Tooltip title={user.name} key={index}>
    //                               <Avatar
    //                                 key={index}
    //                                 sx={{
    //                                   width: 24,
    //                                   height: 24,
    //                                   marginRight: '0 !important',
    //                                   backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                 }}
    //                               >
    //                                 {generateAvatarInitials(user.name)}
    //                               </Avatar>
    //                             </Tooltip>
    //                           ))}
    //                         </AvatarGroup>
    //                       ) : (
    //                         value.map((user, index) => (
    //                           <>
    //                             <Stack mr={2} flexDirection={'row'} alignItems={'center'}>
    //                               <Avatar
    //                                 key={index}
    //                                 sx={{
    //                                   width: 24,
    //                                   height: 24,
    //                                   marginRight: '6px !important',
    //                                   backgroundColor: avatarBackgroundColors.find(color => color.id === user.id)?.color || '#FFFFFF',
    //                                 }}
    //                               >
    //                                 {generateAvatarInitials(user.name)}
    //                               </Avatar>
    //                               {user.name}
    //                             </Stack>
    //                           </>
    //                         ))
    //                       )}
    //                     </div>
    //                   )}
    //                 />
    //               </Stack>
    //             </Stack>
    //           </TableCell>
    //         </TableRow>
    //         <TableRow>
    //           <TableCell>
    //             Vehicle <sup className='required-asterisk'>*</sup>
    //           </TableCell>
    //           <TableCell>
    //             <Autocomplete
    //               id='vehicles'
    //               className='no-label-autocomplete-field'
    //               fullWidth
    //               options={vehicles.map(vehicle => `${vehicle.regNo} | ${vehicle.vehicle} | ${vehicle.status}`)}
    //               onChange={(_, newValue) => {
    //                 setSelectedVehicle([(newValue ?? '') as string]);
    //               }}
    //               value={selectedVehicle.length > 0 && selectedVehicle[0] !== '' ? selectedVehicle[0] : null}
    //               filterSelectedOptions
    //               sx={{
    //                 '& .MuiFilledInput-root': {
    //                   pt: 1,
    //                   pb: 0,
    //                 },
    //                 '& .MuiInputBase-input': { marginTop: '8px' },
    //               }}
    //               ChipProps={{
    //                 size: 'small',
    //               }}
    //               renderInput={params => <TextField {...params} fullWidth placeholder='Select Vehicle' required />}
    //             />
    //           </TableCell>
    //         </TableRow>
    //         <TableRow>
    //           <TableCell>Driver</TableCell>
    //           <TableCell>
    //             <Autocomplete
    //               id='ticketform'
    //               className='no-label-autocomplete-field'
    //               fullWidth
    //               options={drivers.map(driver => `${driver.name} | ${driver.contact} | ${driver.status}`)}
    //               onChange={(_, newValue) => {
    //                 setSelectedDriver([(newValue ?? '') as string]);
    //               }}
    //               // value={selectedTicketForm[0]}
    //               value={selectedDriver.length > 0 && selectedDriver[0] !== '' ? selectedDriver[0] : null}
    //               filterSelectedOptions
    //               sx={{
    //                 '& .MuiFilledInput-root': {
    //                   pt: 1,
    //                   pb: 0,
    //                 },
    //                 '& .MuiInputBase-input': { marginTop: '8px' },
    //               }}
    //               ChipProps={{
    //                 size: 'small',
    //               }}
    //               renderInput={params => <TextField {...params} fullWidth placeholder='Select Driver' required />}
    //             />
    //           </TableCell>
    //         </TableRow>
    //         <TableRow>
    //           <TableCell>
    //             Start Date & Time <sup className='required-asterisk'>*</sup>
    //           </TableCell>
    //           <TableCell>
    //             <DateTimePicker
    //               sx={{ width: '100%' }}
    //               className='no-label-date-field'
    //               value={isStartDate}
    //               onChange={(newValue: any) => {
    //                 if (newValue) {
    //                   setStartDate(newValue);
    //                 }
    //               }}
    //               slotProps={{ textField: { placeholder: 'Start Date & Time' } }}
    //             />
    //           </TableCell>
    //         </TableRow>
    //         <TableRow>
    //           <TableCell>
    //             End Date & Time <sup className='required-asterisk'>*</sup>
    //           </TableCell>
    //           <TableCell>
    //             <DateTimePicker
    //               sx={{ width: '100%' }}
    //               className='no-label-date-field'
    //               value={isEndDate}
    //               onChange={(newValue: any) => {
    //                 if (newValue) {
    //                   setEndDate(newValue);
    //                 }
    //               }}
    //               slotProps={{ textField: { placeholder: 'End Date & Time' } }}
    //             />
    //           </TableCell>
    //         </TableRow>
    //         <TableRow>
    //           <TableCell>
    //             Travel From <sup className='required-asterisk'>*</sup>
    //           </TableCell>
    //           <TableCell>
    //             <Autocomplete
    //               id='ticketform'
    //               className='no-label-autocomplete-field'
    //               fullWidth
    //               options={travelFrom.map(type => type.name).concat(selectedTravelFrom)}
    //               onChange={(_, newValue) => {
    //                 setSelectedTravelFrom([(newValue ?? '') as string]);
    //               }}
    //               // value={selectedTicketForm[0]}
    //               value={selectedTravelFrom.length > 0 && selectedTravelFrom[0] !== '' ? selectedTravelFrom[0] : null}
    //               filterSelectedOptions
    //               sx={{
    //                 '& .MuiFilledInput-root': {
    //                   pt: 1,
    //                   pb: 0,
    //                 },
    //                 '& .MuiInputBase-input': { marginTop: '8px' },
    //               }}
    //               ChipProps={{
    //                 size: 'small',
    //               }}
    //               renderInput={params => <TextField {...params} fullWidth placeholder='Select Location' required />}
    //             />
    //           </TableCell>
    //         </TableRow>
    //         <TableRow>
    //           <TableCell>
    //             Travel To <sup className='required-asterisk'>*</sup>
    //           </TableCell>
    //           <TableCell>
    //             <Autocomplete
    //               id='ticketform'
    //               className='no-label-autocomplete-field'
    //               fullWidth
    //               options={travelTo.map(type => type.name).concat(selectedTravelTo)}
    //               onChange={(_, newValue) => {
    //                 setSelectedTravelTo([(newValue ?? '') as string]);
    //               }}
    //               // value={selectedTicketForm[0]}
    //               value={selectedTravelTo.length > 0 && selectedTravelTo[0] !== '' ? selectedTravelTo[0] : null}
    //               filterSelectedOptions
    //               sx={{
    //                 '& .MuiFilledInput-root': {
    //                   pt: 1,
    //                   pb: 0,
    //                 },
    //                 '& .MuiInputBase-input': { marginTop: '8px' },
    //               }}
    //               ChipProps={{
    //                 size: 'small',
    //               }}
    //               renderInput={params => <TextField {...params} fullWidth placeholder='Select Location' required />}
    //             />
    //           </TableCell>
    //         </TableRow>
    //         {/* <TableRow>
    //           <TableCell>Attachments</TableCell>
    //           <TableCell>
    //             <FileDropzone
    //               accept={{ 'image/*, document/*': [] }}
    //               caption="Upload files (PDF, DOCX, PNG, JPG) – Max size: 10MB"
    //               files={files}
    //               onDrop={handleFilesDrop}
    //               onRemove={handleFileRemove}
    //               onRemoveAll={handleFilesRemoveAll}
    //             />
    //           </TableCell>
    //         </TableRow> */}
    //       </>
    //     );
    //   default:
    //     return null;
    // }
  };

  // Render Dynamic Fields ------------------------------------------------ End

  const displayedRows = useCustomFilters ? customFilteredRows : filteredRows;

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
  const [intervalId, setIntervalId] = useState(null);
  const [isUploadDocumentComplete, setUploadDocumentComplete] = useState<boolean>(false);

  const startCounter = () => {
    setProgress(0); // Reset counter if needed
    setShowProgress(true);
    setIsRunning(true);
  };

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
    fetchTicketTypes();
  }, []);

  // Initialize tickets data function
  const initializeData = async () => {
    try {
      await fetchTicketsData({
        page: currentPage,
        pageSize: pageSize,
        sortModel: sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }],
        filterModel: convertGridFilterToApiFilter(filterModel),
        globalSearch: searchQuery,
      });
    } catch (error) {
      console.error('Error initializing tickets data:', error);
    }
  };

  // Fetch tickets data when page, pageSize, sortModel, or filterModel changes
  useEffect(() => {
    // Only fetch if ticket types have been loaded
    if (!isLoadingTicketTypes && ticketTypes.length > 0) {
      initializeData();
    }

    // Cleanup: abort any pending requests when dependencies change or component unmounts
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [currentPage, pageSize, sortModel, filterModel, searchQuery, isLoadingTicketTypes, ticketTypes.length]);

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
      //setIntervalId(uploadTimer);

      return () => clearInterval(uploadTimer);
    }
  }, [isRunning, isUploadDone, isImportDone, isValidateDone, isReviewDone]);

  const handleTicketTypeChange = React.useCallback(
    (_: React.SyntheticEvent, newValue: string | null) => {
      const newTicketType = (newValue ?? '') as string;
      setSelectedTicketType([newTicketType]);

      const type = ticketTypes.find(t => t.typeName === newTicketType);
      const typeId = type?.id || '';
      setSelectedTicketTypeId(typeId);
      setSelectedTicketForm(['']);
      setWorkflowOptions([]);

      if (!typeId) return;
      setWorkflowLoading(true);
      setConfigurationLoading(true);
      apiClient
        .get(`/api/v1/tickets/types/${typeId}/configuration`)
        .then(({ data }) => {
          const config = data?.data || data;
          setTicketTypeConfiguration(config);

          const workflows = (config?.availableWorkflows || config?.AvailableWorkflows || []) as any[];
          const names = workflows
            .filter(w => w && (w.isPublished === true || typeof w.isPublished === 'undefined'))
            .map(w => w.formName || w.name || w.displayName || w.FormName)
            .filter((n: any) => typeof n === 'string' && n.length > 0);
          setWorkflowOptions(names);
        })
        .catch(() => {})
        .finally(() => {
          setWorkflowLoading(false);
          setConfigurationLoading(false);
        });
    },
    [ticketTypes]
  );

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
          return selectedLocations ? false : true;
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

  return (
    <>
      <Stack pb={2}>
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
      </Stack>
      {/* Show loading state while fetching ticket types */}
      {isLoadingTicketTypes ? (
        <Card>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: tabletSize ? 'calc(100vh - 348px)' : 'calc(100vh - 232px)',
            }}
          >
            <LinearProgress sx={{ width: '200px' }} />
          </Box>
        </Card>
      ) : ticketTypes.length === 0 ? (
        // Empty state when no ticket types exist
        <Card>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: tabletSize ? 'calc(100vh - 348px)' : 'calc(100vh - 232px)',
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
      ) : ticketTypes.length > 0 && !isLoadingTickets && ticketsData.length === 0 ? (
        // Empty state when ticket types exist but no tickets have been created
        <Card>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: tabletSize ? 'calc(100vh - 348px)' : 'calc(100vh - 232px)',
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
              height: tabletSize ? 'calc(100vh - 348px)' : 'calc(100vh - 232px)',
              width: '100%',
            }}
          >
            <StyledDataGrid
              rows={ticketsData}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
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
              filterModel={filterModelApi}
              onFilterModelChange={onFilterChange}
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
                  showTrashButton: true,
                  onTrashButtonClick: handleBulkDelete,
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
                } as CustomToolbarProps,
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                      display: 'none',
                    },
                  },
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
            setDraweropen(true);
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
      <CustomDrawer
        isOpen={createDrawer}
        onClose={createDrawerCloseByMistake}
        title={'Tickets'}
        subTitle={'Create Ticket'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button
              onClick={() => {
                setCancelDialogOpen(true);
              }}
              variant='text'
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            {/* <LoadingButton
              loading={buttonLoading}
              loadingPosition="center"
              onClick={() => {
                loadingButtonTimer();
                showSnackbar('success', 'The ticket has been successfully created.');
              }}
              variant="outlined"
              disabled={
                ((selectedTicketForm[0] === 'Preventive Maintenance' ||
                  selectedTicketForm[0] === 'Asset Decommissioning') &&
                  locationInputValue != '' &&
                  assigneeCount.length > 0 &&
                  priority != '') ||
                (selectedTicketForm[0] === 'Operational Visit' &&
                  selectedVehicle.length > 0 &&
                  employeeCount.length > 0 &&
                  isStartDate != null &&
                  isEndDate != null &&
                  selectedTravelFrom.length > 0 &&
                  selectedTravelTo.length > 0) ||
                (selectedTicketForm[0] === 'Asset Audit' &&
                  locationInputValue != '' &&
                  assigneeCount.length > 0) ||
                selectedLocations
                  ? false
                  : true
              }
            >
              Save and Create another
            </LoadingButton> */}
            <Button
              onClick={() => {
                // createDrawerClose();
                setSuccessDialogOpen(true);
              }}
              disabled={
                ((selectedTicketForm[0] === 'Preventive Maintenance' || selectedTicketForm[0] === 'Asset Decommissioning') &&
                  locationInputValue != '' &&
                  assigneeCount.length > 0 &&
                  priority != '') ||
                (selectedTicketForm[0] === 'Operational Visit' &&
                  selectedVehicle.length > 0 &&
                  employeeCount.length > 0 &&
                  isStartDate != null &&
                  isEndDate != null &&
                  selectedTravelFrom.length > 0 &&
                  selectedTravelTo.length > 0) ||
                (selectedTicketForm[0] === 'Asset Audit' && locationInputValue != '' && assigneeCount.length > 0) ||
                selectedLocations
                  ? false
                  : true
              }
              color='primary'
              variant='contained'
            >
              Create
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
            <Stack>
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
                      Type <sup className='required-asterisk'>*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id='TicketType'
                        className='no-label-autocomplete-field'
                        fullWidth
                        // options={TicketType.map((type) => type.name).concat(selectedTicketType)}
                        // onChange={(_, newValue) => {
                        //   setSelectedTicketType([(newValue ?? '') as string]);
                        // }}
                        // value={selectedTicketType[0]}
                        onChange={handleTicketTypeChange}
                        options={ticketTypesApi.concat(selectedTicketType)}
                        loading={ticketTypesLoading}
                        value={selectedTicketType.length > 0 && selectedTicketType[0] !== '' ? selectedTicketType[0] : null}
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
                        renderInput={params => <TextField {...params} fullWidth placeholder='Select Type' required />}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Workflow
                      <sup className='required-asterisk'>*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id='ticketform'
                        className='no-label-autocomplete-field'
                        fullWidth
                        disabled={selectedTicketType.length <= 0 || selectedTicketType[0] == ''}
                        // options={getTicketFormOptions(selectedTicketType[0])}
                        options={workflowOptions}
                        onChange={(_, newValue) => {
                          setSelectedTicketForm([(newValue ?? '') as string]);
                        }}
                        value={selectedTicketForm.length > 0 && selectedTicketForm[0] !== '' ? selectedTicketForm[0] : null}
                        loading={workflowLoading}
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
                        renderInput={params => <TextField {...params} fullWidth placeholder='Select Workflow' required />}
                      />
                    </TableCell>
                  </TableRow>
                  {/* Render dynamic fields based on selected ticket type */}
                  {selectedTicketType[0] !== '' && renderDynamicFields()}
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />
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
      {/* <CustomDrawer
        isOpen={openDrawer}
        onClose={locationDrawerClose}
        title={'Create Ticket'}
        subTitle={'Select Multiple Locations'}
        contentPadding={0}
        drawerWidth={'50vw'}
       // drawerWidth={1000}
        actionButton={
          <>
            <Button
              onClick={() => {
                locationDrawerClose();
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                locationDrawerClose(), checkLocationData();
                //showSnackbar('success', 'Details configured successfully');
              }}
              variant="contained"
            >
              Continue
            </Button>
          </>
        }
        content={
          <>
            {clearSelectionWarning && (
              <Stack
                direction="row"
                gap={2}
                justifyContent="space-between"
                alignItems="center"
                padding={2}
                margin={2}
                mb={0}
                sx={{
                  backgroundColor: (theme) =>
                    theme.palette.mode === 'dark' ? 'error.dark' : 'error.light',
                  borderRadius: 1.5,
                }}
              >
                <Stack>
                  <Typography
                    variant="body1"
                    color="text.primary"
                  >
                    Are you sure you want to clear the selection?
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  gap={2}
                >
                  <Button
                    onClick={() => {
                      setClearSelectionWarning(false);
                    }}
                    variant="text"
                    sx={{ color: 'inherit' }}
                    size="small"
                  >
                    No
                  </Button>
                  <Button
                    onClick={() => {
                      if (selectedRows.length > 1) {
                        showSnackbar('error', 'All selection(s) have been cleared');
                      } else {
                        showSnackbar('error', 'Selected location has been cleared');
                      }
                      clearSelectionClose();
                    }}
                    variant="contained"
                    color="error"
                    size="small"
                  >
                    Clear
                  </Button>
                </Stack>
              </Stack>
            )}
            <div
              style={{
                height: clearSelectionWarning ? 'calc(100vh - 178px)' : 'calc(100vh - 94px)',
              }}
            >
              <StyledDataGrid
                columns={assignLocationColumns}
                rows={
                  showAllRows
                    ? locationRowsAssign
                    : locationRowsAssign.filter((row) => selectedRows.includes(row.id))
                }
                sx={dataGridStylesListView}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                pagination={showPaginationLocationAssign}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  // columns: {
                  //   columnVisibilityModel: {
                  //     assignee: false,
                  //     plannedDate: false,
                  //     priority: false,
                  //   },
                  // },
                  // sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
                }}
                filterModel={filterModel}
                onFilterModelChange={(model: any) => setFilterModel(model)}
                cellSelection
                // className="editableDrawerTables"
                getCellClassName={getCellClassName}
                onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                  if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                    event.defaultMuiPrevented = true;
                  }
                }}
                getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                checkboxSelection
                checkboxSelectionVisibleOnly={checkboxSelectionVisibleOnly}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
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
                    placement: 'bottom',
                    ...(isFilterActive === false && {
                      placement: 'bottom-end',
                    }),
                  },
                  toolbar: {
                    setFilterButtonEl,
                    setColumnsButtonEl,
                    setFilterActive,
                    loadingState: loading,
                    showCreateButton: false,
                    RowSelectionModel: rowDrawerSelectionModel,
                    onAllRowSelection: allRowDrawerSelection,
                    allRowSelectionText: (
                      <>
                        All <strong>{selectedRows?.length}</strong> locations on this page are
                        selected.
                      </>
                    ),
                    allRowSelectionButtonText: allRowSelectionButtonText,
                    allRowSelectionButtonVariant: 'text',
                    allRowSelectionButtonClick: () => {
                      clearAllRowSelection
                        ? clearAllRowSelectionButton()
                        : allRowSelectionButtonClick();
                    },
                    showTrashButton: false,
                    showEllipsisMenuButton: false,
                    showEllipsisButton: false,
                    showExportButton: false,
                    drawerViewToolbarPadding: false,
                    showColumnsButton: false,
                    showDensitySelector: false,
                    showCustomMenuButtonOnClick: true,
                    onClickCustomMenuButtonProps: {
                      buttonText: `${selectedRows?.length} Selected`,
                      endIcon: faAngleDown,
                      buttonColor: 'inherit',
                      buttonVariant: 'text',
                      menuItems: [
                        {
                          title: 'Show Selected',
                          onClick: handleShowSelected,
                        },
                        {
                          title: 'Show All',
                          onClick: handleShowAll,
                        },
                      ],
                    },
                    onSelectSingleButtonText: 'Clear Selection',
                    onSelectSingleButtonClick: clearSelectionOpen,
                    onSelectSingleButtonVariant: 'text',
                    onSelectSingleButtonColor: 'primary',
                  },
                  columnsPanel: {
                    sx: {
                      [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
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
                      ? setRowDrawerSelectionModel(true)
                      : setRowDrawerSelectionModel(false);
                  }
                  checkboxSelectionVisibleOnly &&
                  newRowSelectionModel.length >= paginationModel.pageSize
                    ? setAllRowDrawerSelection(true)
                    : setAllRowDrawerSelection(false);

                  setSelectedRows(newRowSelectionModel);
                  // Map the selected row IDs to their corresponding locationId
                  const selectedLocationsIds = locationRows
                    .filter((row) => newRowSelectionModel.includes(row.id))
                    .map((row) => row.locationId);

                  // Update the selected location IDs
                  setSelectedLocationRows(selectedLocationsIds);
                }}
              />
            </div>
          </>
        }
      /> */}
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

      <TicketsEdit title='Tickets' subTiile='T00585' openDrawer={drawerOpen} closeDrawer={handleDrawerClose} drawerWidth={1000} />
    </>
  );
};

export default Page;
