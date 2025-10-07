'use client';

import {
  Box,
  Card,
  IconButton,
  MenuItem,
  Stack,
  styled,
  Menu,
  Select,
  InputAdornment,
  Drawer,
  DialogTitle,
  DialogActions,
  Button,
  Skeleton,
  DialogContent,
  Typography,
  TextField,
  Tooltip,
  Avatar,
  AvatarGroup,
  CardContent,
  FormControlLabel,
  Checkbox,
  Link,
  SvgIcon,
  FormGroup,
  OutlinedInput,
  Switch,
  List,
  ListItem,
  useTheme,
  LinearProgress,
  Snackbar,
  SnackbarContent,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import React, { ElementRef, useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'src/lib/hooks/use-router';
import {
  GridColDef,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarQuickFilter,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  GridRowSelectionModel,
  GridPaginationModel,
  GridDensity,
  GridExceljsProcessInput,
  gridClasses,
  GridPrintExportOptions,
  GridFilterModel,
  GridSortModel,
  GridLogicOperator,
} from '@mui/x-data-grid-premium';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faFileExport,
  faLocationPlus,
  faMapLocationDot,
  faMagnifyingGlass,
  faTableColumns,
  faBars,
  faTrash,
  faList,
  faMapLocation,
  faAngleDown,
  faColumns3,
  faTriangleExclamation,
  faClipboardListCheck,
  faFile,
  faFiles,
  faFolder,
  faGrid,
  faXmark,
  faArrowUpFromBracket,
  faDownload,
  faArrowsRotate,
} from '@fortawesome/pro-light-svg-icons';

import { faPlus } from '@fortawesome/pro-regular-svg-icons';
import { paths } from 'src/paths';
import NextLink from 'next/link';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  stringAvatar,
  formatCustomCompleteDate,
  convertHexToRGBA,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView, dataGridStylesDrawerFullpage, dataGridStylesDrawerListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import { blue, green, indigo, purple, success, info, warning, error } from 'src/theme/colors';
import { locationRowsV2 } from 'src/app/dashboard/locations/table-data/locations_v2';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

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
import { projectRows } from 'src/app/dashboard/my-projects/table-data/projects-table';
import { SeverityPill } from 'src/components/severity-pill';
//import { LocationsMapBox } from 'src/sections/dashboard/logistics/locations-mapBox';
import { LocationsGoogleMap } from 'src/sections/dashboard/logistics/locations-googleMap';
import useMediaQuery from '@mui/material/useMediaQuery';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
//import mapboxgl from 'mapbox-gl';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import CustomGroupButton, { CustomGroupButtonProps } from 'src/custom-components/custom-group-button/custom-group-button';
import { useAuth } from '@/lib/stores/auth-store';
import { locationsApi } from '@/app/api/locations';
import {
  LocationGridRequest,
  LocationGridResponse,
  LocationGridItem,
  GridFilterOptionsResponse,
  CreateLocationRequest,
  UpdateLocationRequest,
  FilterModel,
} from '@/types/location-types';

type AppliedFilters = {
  //locationID: string[];
  // latitude: string[];
  // longitude: string[];
  // address: string[];
  state: string[];
  // city: string[];
  region: string[];
  fieldEngineer: string[];
  locationType: string[];
  locationManager: string[];
  siteStatus: string[];
  structureType: string[];
  'structureHeight(ft)': string[];
  towerOwner: string[];
  //towerCoSiteNumber: string[];
  //siteAccessCombo: string[];
  'rF-AntennaPanelCount': string[];
  // utilityAccountNumber: string[];
  // utilityCompanyName: string[];
  // utilityPhone: string[];
};

const selectColumns = [
  {
    id: 1,
    title: 'Location ID',
    defaultChecked: true,
    disabled: true,
  },
  {
    id: 2,
    title: 'Region',
    defaultChecked: true,
    disabled: false,
  },
  {
    id: 3,
    title: 'Latitude',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 4,
    title: 'Location Type',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 5,
    title: 'Address',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 6,
    title: 'Longitude',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 7,
    title: 'City',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 8,
    title: 'Field Engineer',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 9,
    title: 'State',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 10,
    title: 'Location Manager',
    defaultChecked: false,
    disabled: false,
  },
];

const Page = () => {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { showSnackbar } = useUI();
  const isMounted = useMounted();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedRowId, setSelectedRowId] = React.useState<number | null>(null);
  const [batchDrawerDialogOpen, setBatchDrawerDialogOpen] = React.useState(false);
  const [editDrawerCancelDialogOpen, setEditDrawerCancelDialogOpen] = React.useState(false);
  const [drawerPanelOpen, setDrawerPanelOpen] = React.useState<boolean>(true);
  const [batchDrawerWarning, setBatchDrawerWarning] = React.useState<boolean>(false);
  const [switchView, setSwitchView] = React.useState(false);
  const [searchedLocations, setSearchedLocations] = React.useState<mapboxgl.LngLat[]>([]);

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null

  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [openDrawer, setOpenDrawer] = React.useState(false);
  const ExcelJS = require('exceljs'); // Import ExcelJS
  const [base64Image, setBase64Image] = useState<string>('');

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);

  // API State Management
  const [locationsData, setLocationsData] = useState<LocationGridItem[]>([]);
  const [gridFilterOptions, setGridFilterOptions] = useState<GridFilterOptionsResponse | null>(null);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [locationsError, setLocationsError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [isFiltering, setIsFiltering] = useState<boolean>(false);
  const [pendingFilters, setPendingFilters] = useState<GridFilterModel>({ items: [] });

  // API Functions
  const fetchLocationsData = async (request: LocationGridRequest) => {
    try {
      setIsLoadingLocations(true);
      setLocationsError(null);

      const response = await locationsApi.getLocationsGrid(request);
      setLocationsData(response.data);
      setTotalCount(response.totalCount);
      setTotalPages(response.totalPages);
      setCurrentPage(response.page);
      setPageSize(response.pageSize);
    } catch (error) {
      console.error('Error fetching locations:', error);
      setLocationsError('Failed to fetch locations data');
      showSnackbar('error', 'Failed to load locations data');
    } finally {
      setIsLoadingLocations(false);
    }
  };

  // Debounced filter change handler
  const debouncedFilterChange = useDebouncedCallback(async (newFilterModel: GridFilterModel) => {
    try {
      // Load grid data with the new filter model with loading overlay
      await fetchLocationsData({
        page: currentPage,
        pageSize: pageSize,
        sortModel: sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }],
        filterModel: convertGridFilterToApiFilter(newFilterModel),
      });
      // Track the filters that were just applied
      setPendingFilters(newFilterModel);
    } catch (error) {
      // Silently handle filter errors - user will see stale data
      console.error('Filter error:', error);
    }
  }, 1000); // 1 second delay to batch filter changes

  // Server-side filtering and sorting handlers
  const onFilterChange = useCallback(
    (newFilterModel: GridFilterModel) => {
      // Check if filters have actually changed (deep comparison via JSON)
      const hasFiltersChanged = JSON.stringify(newFilterModel) !== JSON.stringify(filterModel);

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

  const handleSortModelChange = (newSortModel: GridSortModel) => {
    setSortModel(newSortModel);
  };

  // Convert MUI Grid types to API types
  const convertGridFilterToApiFilter = (gridFilter: GridFilterModel): FilterModel => {
    return {
      items: gridFilter.items.map(item => ({
        field: item.field,
        operator: item.operator,
        value: item.value || '',
      })),
      linkOperator: (gridFilter.logicOperator === GridLogicOperator.Or ? 'Or' : 'And') as 'And' | 'Or',
    };
  };

  const fetchGridFilterOptions = async () => {
    try {
      const response = await locationsApi.getGridFilterOptions();
      setGridFilterOptions(response);
    } catch (error) {
      console.error('Error fetching filter options:', error);
    }
  };

  const handleDeleteLocation = async (locationId: string) => {
    try {
      debugger;
      setIsLoadingLocations(true);
      await locationsApi.deleteLocation(locationId);
      showSnackbar('success', 'Location deleted successfully');

      // Clear selection and refresh data
      setSelectedRows([]);
      setRowSelectionModel(false);

      // Refresh the data with current filters and pagination
      await fetchLocationsData({
        page: currentPage,
        pageSize: pageSize,
        sortModel: sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }],
        filterModel: convertGridFilterToApiFilter(filterModel),
      });
    } catch (error) {
      console.error('Error deleting location:', error);
      showSnackbar('error', 'Failed to delete location');
    } finally {
      setIsLoadingLocations(false);
    }
  };

  const handleBatchDeleteLocations = async (locationIds: string[]) => {
    if (locationIds.length === 0) {
      showSnackbar('error', 'No locations selected for deletion');
      return;
    }

    try {
      debugger;
      setIsLoadingLocations(true);
      setOpenSnackbar(true);
      setDeleteProgress(0);
      setProgressMessage('Deleting...');

      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];
      const totalLocations = locationIds.length;

      // Delete each location individually with progress tracking
      for (let i = 0; i < locationIds.length; i++) {
        const locationId = locationIds[i];
        try {
          await locationsApi.deleteLocation(locationId);
          successCount++;
        } catch (error: any) {
          errorCount++;
          const errorMessage = error?.message || error?.error || 'Unknown error occurred';
          errors.push(`Location ID ${locationId}: ${errorMessage}`);
          console.error(`Failed to delete location ${locationId}:`, error);
        }

        // Update progress
        const progress = ((i + 1) / totalLocations) * 100;
        setDeleteProgress(progress);
        setProgressMessage(`Deleting... ${i + 1}/${totalLocations}`);
      }

      // Close progress snackbar
      setOpenSnackbar(false);

      // Show appropriate snackbar based on results
      if (successCount > 0 && errorCount === 0) {
        showSnackbar('success', successCount === 1 ? 'Location deleted successfully' : `${successCount} locations deleted successfully`);
      } else if (successCount > 0 && errorCount > 0) {
        showSnackbar('warning', `${successCount} locations deleted successfully, ${errorCount} failed. Check console for details.`);
      } else {
        showSnackbar('error', 'Failed to delete locations. Check console for details.');
      }

      // Clear selection and refresh grid data
      setSelectedRows([]);
      setRowSelectionModel(false);
      await fetchLocationsData({
        page: currentPage,
        pageSize: pageSize,
        sortModel: sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }],
        filterModel: convertGridFilterToApiFilter(filterModel),
      });
    } catch (error) {
      console.error('Error during bulk delete operation:', error);
      setOpenSnackbar(false);
      showSnackbar('error', 'An unexpected error occurred during deletion');
    } finally {
      setIsLoadingLocations(false);
    }
  };

  // Export functionality
  const handleExport = (format: 'CSV' | 'Print') => {
    if (format === 'CSV') {
      // CSV export is handled by the grid's built-in export functionality
      console.log('CSV export triggered');
    } else if (format === 'Print') {
      // Print export is handled by the grid's built-in print functionality
      console.log('Print export triggered');
    }
  };

  const handleExportButtonClick = () => {
    handleExport('CSV');
  };

  // Handle export menu close
  const handleExportMenuClose = () => {
    setExportAnchorEl(null);
  };

  //Define the state for each field
  // const [locationId, setLocationId] = useState<filterHeaderType[]>([]); // Specify the type here
  // const [latitude, setLatitude] = useState<filterHeaderType[]>([]);
  // const [longitude, setLongitude] = useState<filterHeaderType[]>([]);
  // const [address, setAddress] = useState<filterHeaderType[]>([]);
  const [state, setState] = useState<filterHeaderType[]>([]);
  // const [city, setCity] = useState<filterHeaderType[]>([]);
  const [region, setRegion] = useState<filterHeaderType[]>([]);
  const [fieldEngineer, setFieldEngineer] = useState<filterHeaderType[]>([]);
  const [locationType, setLocationType] = useState<filterHeaderType[]>([]);
  const [locationManager, setLocationManager] = useState<filterHeaderType[]>([]);
  const [siteStatus, setSiteStatus] = useState<filterHeaderType[]>([]);
  const [structureType, setStructureType] = useState<filterHeaderType[]>([]);
  const [structureHeight, setStructureHeight] = useState<filterHeaderType[]>([]);
  const [coTowerOwner, setCoTowerOwner] = useState<filterHeaderType[]>([]);
  // const [coAssetSiteNumber, setCoAssetSiteNumber] = useState<filterHeaderType[]>([]);
  // const [siteAccessCombo, setSiteAccessCombo] = useState<filterHeaderType[]>([]);
  const [rfAntennaPanelCount, setRfAntennaPanelCount] = useState<filterHeaderType[]>([]);
  // const [coUtilityCompanyName, setCoUtilityCompanyName] = useState<filterHeaderType[]>([]);
  // const [ndUtilityAccountNumber, setNdUtilityAccountNumber] = useState<filterHeaderType[]>([]);
  // const [ndUtilityPhone, setNdUtilityPhone] = useState<filterHeaderType[]>([]);

  // Define the initial state for each field
  // const [initialLocationId, setInitialLocationId] = useState<filterHeaderType[]>([]);
  // const [initialLatitude, setInitialLatitude] = useState<filterHeaderType[]>([]);
  // const [initialLongitude, setInitialLongitude] = useState<filterHeaderType[]>([]);
  // const [initialAddress, setInitialAddress] = useState<filterHeaderType[]>([]);
  const [initialState, setInitialState] = useState<filterHeaderType[]>([]);
  // const [initialCity, setInitialCity] = useState<filterHeaderType[]>([]);
  const [initialRegion, setInitialRegion] = useState<filterHeaderType[]>([]);
  const [initialFieldEngineer, setInitialFieldEngineer] = useState<filterHeaderType[]>([]);
  const [initialLocationType, setInitialLocationType] = useState<filterHeaderType[]>([]);
  const [initialLocationManager, setInitialLocationManager] = useState<filterHeaderType[]>([]);
  const [initialSiteStatus, setInitialSiteStatus] = useState<filterHeaderType[]>([]);
  const [initialStructureType, setInitialStructureType] = useState<filterHeaderType[]>([]);
  const [initialStructureHeight, setInitialStructureHeight] = useState<filterHeaderType[]>([]);
  const [initialCoTowerOwner, setInitialCoTowerOwner] = useState<filterHeaderType[]>([]);
  // const [initialCoAssetSiteNumber, setInitialCoAssetSiteNumber] = useState<filterHeaderType[]>([]);
  // const [initialSiteAccessCombo, setInitialSiteAccessCombo] = useState<filterHeaderType[]>([]);
  const [initialRfAntennaPanelCount, setInitialRfAntennaPanelCount] = useState<filterHeaderType[]>([]);
  // const [initialCoUtilityCompanyName, setInitialCoUtilityCompanyName] = useState<
  //   filterHeaderType[]
  // >([]);
  // const [initialNdUtilityAccountNumber, setInitialNdUtilityAccountNumber] = useState<
  //   filterHeaderType[]
  // >([]);
  // const [initialNdUtilityPhone, setInitialNdUtilityPhone] = useState<filterHeaderType[]>([]);
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    State: [], // Initially empty
    'Location Manager': [],
    'Field Engineer': [],
  });
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue(prevValues => ({
      ...prevValues,
      [categoryName]: newValue, // Update the selectedValue for the specific category
    }));
  };
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    // 'Location ID': {
    //   name: 'Location ID',
    //   items: locationId,
    //   onChange: setLocationId,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    // Latitude: {
    //   name: 'Latitude',
    //   items: latitude,
    //   onChange: setLatitude,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    // Longitude: {
    //   name: 'Longitude',
    //   items: longitude,
    //   onChange: setLongitude,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    // Address: {
    //   name: 'Address',
    //   items: address,
    //   onChange: setAddress,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    State: {
      name: 'State',
      items: state,
      onChange: setState,
      isExpanded: true,
      selectedDropdownValue: selectedDropdownValue['State'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('State'), // Use the generic handler
      fieldType: 'dropdown',
    },
    // City: {
    //   name: 'City',
    //   items: city,
    //   onChange: setCity,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    Region: {
      name: 'Region',
      items: region,
      onChange: setRegion,
      isExpanded: true,
      fieldType: 'text',
    },
    'Field Engineer': {
      name: 'Field Engineer',
      items: fieldEngineer,
      onChange: setFieldEngineer,
      selectedDropdownValue: selectedDropdownValue['Field Engineer'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Field Engineer'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Location Type': {
      name: 'Location Type',
      items: locationType,
      onChange: setLocationType,
      isExpanded: true,
      fieldType: 'text',
    },
    'Location Manager': {
      name: 'Location Manager',
      items: locationManager,
      onChange: setLocationManager,
      selectedDropdownValue: selectedDropdownValue['Location Manager'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Location Manager'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Site Status': {
      name: 'Site Status',
      items: siteStatus,
      onChange: setSiteStatus,
      isExpanded: true,
      fieldType: 'text',
    },
    'Structure Type': {
      name: 'Structure Type',
      items: structureType,
      onChange: setStructureType,
      isExpanded: true,
      fieldType: 'text',
    },
    'Structure Height (ft)': {
      name: 'Structure Height (ft)',
      items: structureHeight,
      onChange: setStructureHeight,
      isExpanded: true,
      fieldType: 'text',
    },
    'Tower Owner': {
      name: 'Tower Owner',
      items: coTowerOwner,
      onChange: setCoTowerOwner,
      isExpanded: true,
      fieldType: 'text',
    },
    // 'Tower Co Site Number': {
    //   name: 'Tower Co Site Number',
    //   items: coAssetSiteNumber,
    //   onChange: setCoAssetSiteNumber,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    // 'Site Access Combo': {
    //   name: 'Site Access Combo',
    //   items: siteAccessCombo,
    //   onChange: setSiteAccessCombo,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    'RF-Antenna Panel Count': {
      name: 'RF-Antenna Panel Count',
      items: rfAntennaPanelCount,
      onChange: setRfAntennaPanelCount,
      isExpanded: true,
      fieldType: 'text',
    },
    // 'Utility Company Name': {
    //   name: 'Utility Company Name',
    //   items: coUtilityCompanyName,
    //   onChange: setCoUtilityCompanyName,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    // 'Utility Account Number': {
    //   name: 'Utility Account Number',
    //   items: ndUtilityAccountNumber,
    //   onChange: setNdUtilityAccountNumber,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    // 'Utility Phone': {
    //   name: 'Utility Phone',
    //   items: ndUtilityPhone,
    //   onChange: setNdUtilityPhone,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
  };

  const [appliedFilters, setAppliedFilters] = useState({
    // locationID: [],
    // latitude: [],
    // longitude: [],
    // address: [],
    state: [],
    // city: [],
    region: [],
    fieldEngineer: [],
    locationType: [],
    locationManager: [],
    siteStatus: [],
    structureType: [],
    'structureHeight(ft)': [],
    towerOwner: [],
    //towerCoSiteNumber: [],
    //siteAccessCombo: [],
    'rF-AntennaPanelCount': [],
    // utilityCompanyName: [],
    // utilityAccountNumber: [],
    // utilityPhone: [],
  });

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);

    return locationsData.filter(row => {
      let matches = true;

      // Check each filter category dynamically, applying it only if there's a filter applied
      // if (appliedFilters.locationID.length > 0) {
      //   matches = matches && appliedFilters.locationID.some((id) => row.locationId === id);
      // }

      // if (appliedFilters.latitude.length > 0) {
      //   matches = matches && appliedFilters.latitude.some((latitude) => Number(latitude) === row.latitude);
      // }

      // if (appliedFilters.longitude.length > 0) {
      //   matches =
      //   appliedFilters.longitude.some((longitude) => Number(longitude) === row.longitude);
      // }

      // if (appliedFilters.address.length > 0) {
      //   matches = matches && appliedFilters.address.some((address) => row.address === address);
      // }

      if (appliedFilters.state?.length > 0) {
        matches = matches && appliedFilters.state?.some(state => row.stateName === state);
      }

      // if (appliedFilters.city.length > 0) {
      //   matches = matches && appliedFilters.city.some((city) => row.cityName === city);
      // }

      if (appliedFilters.region?.length > 0) {
        matches = matches && appliedFilters.region?.some(region => row.regionName === region);
      }

      if (appliedFilters.fieldEngineer?.length > 0) {
        matches = matches && appliedFilters.fieldEngineer?.some(fieldEngineer => row.ownerName?.includes(fieldEngineer));
      }

      if (appliedFilters.locationType?.length > 0) {
        matches = matches && appliedFilters.locationType?.some(locationType => row.locationTypeName === locationType);
      }

      if (appliedFilters.locationManager?.length > 0) {
        matches = matches && appliedFilters.locationManager?.some(locationManager => row.ownerName?.includes(locationManager));
      }

      if (appliedFilters.siteStatus?.length > 0) {
        matches = matches && appliedFilters.siteStatus?.some(siteStatus => row.statusName === siteStatus);
      }

      // Note: These fields are not available in the API response yet
      // if (appliedFilters.structureType?.length > 0) {
      //   matches = matches && appliedFilters.structureType?.some(structureType => row.structureType === structureType);
      // }

      // if (appliedFilters['structureHeight(ft)']?.length > 0) {
      //   matches = matches && appliedFilters['structureHeight(ft)']?.some(structureHeight => Number(structureHeight) === row.structureHeight);
      // }

      // if (appliedFilters.towerOwner?.length > 0) {
      //   matches = matches && appliedFilters.towerOwner?.some(towerOwner => row.coTowerOwner === towerOwner);
      // }

      // if (appliedFilters['rF-AntennaPanelCount']?.length > 0) {
      //   matches = matches && appliedFilters['rF-AntennaPanelCount']?.some(rfAntennaPanelCount => Number(rfAntennaPanelCount) === row.rfAntennaPanelCount);
      // }

      // if (appliedFilters.utilityCompanyName.length > 0) {
      //   matches =
      //     matches &&
      //     appliedFilters.utilityCompanyName.some(
      //       (utilityCompanyName) => row.coUtilityCompanyName === utilityCompanyName
      //     );
      // }

      // if (appliedFilters.utilityAccountNumber.length > 0) {
      //   matches =
      //     matches &&
      //     appliedFilters.utilityAccountNumber.some(
      //       (utilityAccountNumber) => row.ndUtilityAccountNumber === utilityAccountNumber
      //     );
      // }

      // if (appliedFilters.utilityPhone.length > 0) {
      //   matches =
      //     matches &&
      //     appliedFilters.utilityPhone.some(
      //       (utilityPhone) => row.ndUtilityPhone === utilityPhone
      //     );
      // }

      return matches;
    });
  }, [appliedFilters, locationsData]);

  const [openSnackbar, setOpenSnackbar] = useState(false);

  const [deleteProgress, setDeleteProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');

  useEffect(() => {
    // Load the image and convert it to base64 when the component mounts
    const loadBase64Image = async () => {
      const base64 = await getBase64ImageFromUrl('/assets/augment-logo/augment-logo.svg');
      setBase64Image(base64);
    };
    loadBase64Image();
  }, []);

  useEffect(() => {
    if (openSnackbar) {
      const startTime = Date.now();
      const duration = 3000; // 3 seconds

      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const newProgress = Math.min((elapsed / duration) * 100, 100);
        setDeleteProgress(newProgress);

        if (newProgress >= 100) {
          clearInterval(interval);
          setTimeout(() => setOpenSnackbar(false), 300); // slight delay before closing
        }
      }, 50);

      return () => clearInterval(interval);
    }
  }, [openSnackbar]);

  const userDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const userDrawerClose = () => {
    setOpenDrawer(false);
  };

  const handledrawerPanelClose = () => {
    setDrawerPanelOpen(false);
  };

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    setSelectedRowId(rowId);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleEdit = () => {
    localStorage.setItem('isEdit', JSON.stringify(true));
    router.push(paths.dashboard.locations.details.index);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  const formatDateForInput = (date: any) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (e: any, params: any) => {
    const newDate = new Date(e.target.value);
    params.api.setEditCellValue({ id: params.id, field: params.field, value: newDate });
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDeleteDialogOpen(false);
    setBatchDrawerDialogOpen(false);
    setEditDrawerCancelDialogOpen(false);
    setSelectedRowId(null);
  };

  const resetFilters = () => {
    console.log('reset filters');

    // Reset applied filters (if you have a similar structure for applied filters)
    setAppliedFilters({
      // locationID: [],
      // latitude: [],
      // longitude: [],
      // address: [],
      state: [],
      //city: [],
      region: [],
      fieldEngineer: [],
      locationType: [],
      locationManager: [],
      siteStatus: [],
      structureType: [],
      'structureHeight(ft)': [],
      towerOwner: [],
      // towerCoSiteNumber: [],
      // siteAccessCombo: [],
      'rF-AntennaPanelCount': [],
      // utilityCompanyName: [],
      // utilityAccountNumber: [],
      // utilityPhone: [],
    });

    // Reset individual states to their initial values
    // setLocationId(initialLocationId);
    // setLatitude(initialLatitude);
    // setLongitude(initialLongitude);
    // setAddress(initialAddress);
    setState(initialState);
    // setCity(initialCity);
    setRegion(initialRegion);
    setFieldEngineer(initialFieldEngineer);
    setLocationType(initialLocationType);
    setLocationManager(initialLocationManager);
    setSiteStatus(initialSiteStatus);
    setStructureType(initialStructureType);
    setStructureHeight(initialStructureHeight);
    setCoTowerOwner(initialCoTowerOwner);
    // setCoAssetSiteNumber(initialCoAssetSiteNumber);
    // setSiteAccessCombo(initialSiteAccessCombo);
    setRfAntennaPanelCount(initialRfAntennaPanelCount);
    // setCoUtilityCompanyName(initialCoUtilityCompanyName);
    // setNdUtilityAccountNumber(initialNdUtilityAccountNumber);
    // setNdUtilityPhone(initialNdUtilityPhone);

    // Reset filter model and pending filters
    setFilterModel({ items: [] });
    setPendingFilters({ items: [] });

    // Optionally clear all in the advanced filters panel if needed
    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      advancedFiltersPanelRef.current.handleClearAll(); // Call handleClearAll from AdvancedFiltersPanel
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
    // setOnFilterClick(true);
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  };

  const handleCloseAdvanceFilters = () => {
    //setOnFilterClick(false);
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

  const [openBatchDrawer, setOpenBatchDrawer] = React.useState(false);

  const batchDrawerOpen = () => {
    setOpenBatchDrawer(true);
  };
  const batchDrawerClose = () => {
    setOpenBatchDrawer(false);
  };

  const [openEditDrawer, setOpenEditDrawer] = React.useState(false);

  const editDrawerOpen = () => {
    setOpenEditDrawer(true);
  };
  const editDrawerClose = () => {
    setOpenEditDrawer(false);
  };

  const [openColumnDrawer, setOpenColumnDrawer] = React.useState(false);

  const columnDrawerOpen = () => {
    setOpenColumnDrawer(true);
  };
  const columnDrawerClose = () => {
    setOpenColumnDrawer(false);
  };

  // Array to store latitude, longitude, and id for each location
  const locationData = locationsData.map(location => ({
    id: location.id,
    latitude: location.latitude,
    longitude: location.longitude,
    locationType: location.locationTypeName,
    siteStatus: location.statusName || 'Unknown',
    city: location.cityName || '',
    state: location.stateName || '',
    region: location.regionName || '',
  }));

  const projectColumns: GridColDef[] = [
    {
      field: 'project',
      headerName: 'Title',
      minWidth: 210,
      flex: 0.2,
      display: 'flex',
    },
    {
      field: 'type',
      headerName: 'Type',
      minWidth: 150,
      flex: 0.2,
      display: 'flex',
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 100,
      flex: 0.15,
      display: 'flex',
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.value) {
          case 'Completed':
            color = 'success';
            break;
          case 'In Progress':
            color = 'info';
            break;
          case 'Draft':
            color = 'primary';
            break;
          case 'Not Started':
            color = 'error';
            break;
          default:
            color = 'secondary';
        }

        return (
          <SeverityPill
            sx={theme => ({
              color: theme.palette[color].main,
              backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(theme.palette[color].main, params.row.statusBgOpacity),
              borderColor: theme.palette[color].main,
              borderStyle: 'solid',
              borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
            })}
          >
            {params.value}
          </SeverityPill>
        );
      },
    },
    {
      field: 'owner',
      headerName: 'Owner',
      minWidth: 160,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box>
            {params.value.length > 1 ? (
              <AvatarGroup
                max={4}
                sx={{
                  '& .MuiAvatarGroup-avatar': {
                    height: 20,
                    width: 20,
                  },
                  margin: '12px 6px',
                  display: 'flex',
                  flexDirection: 'row',
                }}
              >
                {params.value.map((user: any, index: number) => {
                  return (
                    <>
                      <Tooltip title={user}>
                        <Avatar
                          sx={{
                            width: '25px',
                            height: '25px',
                            fontSize: '12px',
                            backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                      <Stack direction='row' gap={1} alignItems='center'>
                        <Avatar
                          sx={{
                            width: '25px',
                            height: '25px',
                            fontSize: '12px',
                            backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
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
          </Box>
        </>
      ),
    },
    {
      field: 'startDate',
      headerName: 'Start Date',
      minWidth: 150,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box> {formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
        </>
      ),
    },
  ];

  const columnsDrawer: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {/* <Box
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
          </Box> */}
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={100} />
          ) : (
            <Box
              sx={{
                fontWeight: '500',
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationType',
      headerName: 'Type',
      minWidth: 100,
      flex: 0.1,
      editable: true,
      display: 'flex',
      renderEditCell: params => (
        <Select
          value={params.value}
          onChange={e =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value='Rooftop'>Rooftop</MenuItem>
          <MenuItem value='Greenfield'>Greenfield</MenuItem>
        </Select>
      ),
    },
    {
      field: 'city',
      headerName: 'City',
      minWidth: 100,
      flex: 0.1,
      editable: true,
      display: 'flex',
      renderEditCell: params => (
        <Select
          value={params.value}
          onChange={e =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value='Alum Springs'>Alum Springs</MenuItem>
          <MenuItem value='Amarillo'>Amarillo</MenuItem>
          <MenuItem value='Appleton'>Appleton</MenuItem>
          <MenuItem value='Ardmore'>Ardmore</MenuItem>
          <MenuItem value='Beaumont'>Beaumont</MenuItem>
          <MenuItem value='Bedford'>Bedford</MenuItem>
          <MenuItem value='Bent Mt'>Bent Mt</MenuItem>
          <MenuItem value='Caney'>Caney</MenuItem>
          <MenuItem value='Edmond'>Edmond</MenuItem>
        </Select>
      ),
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 100,
      flex: 0.06,
      editable: true,
      display: 'flex',
      renderEditCell: params => (
        <Select
          value={params.value}
          onChange={e =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value='KY'>KY</MenuItem>
          <MenuItem value='TX'>TX</MenuItem>
          <MenuItem value='WI'>WI</MenuItem>
          <MenuItem value='OK'>OK</MenuItem>
          <MenuItem value='PA'>PA</MenuItem>
          <MenuItem value='DE'>DE</MenuItem>
          <MenuItem value='KS'>KS</MenuItem>
          <MenuItem value='OK'>OK</MenuItem>
          <MenuItem value='AZ'>AZ</MenuItem>
          <MenuItem value='VA'>VA</MenuItem>
        </Select>
      ),
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 160,
      flex: 0.1,
      editable: true,
      display: 'flex',
      renderEditCell: params => (
        <Select
          value={params.value}
          onChange={e =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value='Mountain'>Mountain</MenuItem>
          <MenuItem value='Plains'>Plains</MenuItem>
          <MenuItem value='Northeast'>Northeast</MenuItem>
          <MenuItem value='Mid-Atlantic'>Mid-Atlantic</MenuItem>
          <MenuItem value='South Central'>South Central</MenuItem>
          <MenuItem value='Great Lakes'>Great Lakes</MenuItem>
        </Select>
      ),
    },
    /* {
      field: 'project',
      headerName: 'Project(s)',
      minWidth: 100,
      flex: 0.1,
      renderCell: (params: any) => (
        <>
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
            <NextLink
              href={paths.dashboard.locations.projects.index}
              //onClick={batchDrawerOpen}
            >
              {params.value}
            </NextLink>
          </Box>
        </>
      ),
    }, */
  ];
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [bulkDrawerRowSelectionModel, setBulkDrawerRowSelectionModel] = React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);

  //Select Column Drawer Checkbox

  const [selected, setSelected] = React.useState<readonly number[]>([1, 2, 4, 7]);

  const isSelected = (id: number) => selected.indexOf(id) !== -1;

  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);

  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);

  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);

  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });

  // Update pagination model when currentPage or pageSize changes
  useEffect(() => {
    setPaginationModel({
      page: currentPage - 1, // Grid uses 0-based indexing
      pageSize: pageSize,
    });
  }, [currentPage, pageSize]);

  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(`Select all ${totalCount} rows`);

  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);

  // Derived state for pagination
  const showPagination = totalCount >= 100;
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [exportAnchorEl, setExportAnchorEl] = React.useState<null | HTMLElement>(null);
  const openExportMenu = Boolean(exportAnchorEl);

  const handleSelectAllClick = () => {
    if (selected.length != selectColumns.length) {
      const newSelected = selectColumns.map(n => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([1]);
  };

  const handleClick = (event: React.MouseEvent<unknown>, id: number) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(selected.slice(0, selectedIndex), selected.slice(selectedIndex + 1));
    }
    setSelected(newSelected);
  };

  useEffect(() => {
    // const locationIdCountMap: { [key: string]: number } = {};
    // const latitudeCountMap: { [key: number]: number } = {};
    // const longitudeCountMap: { [key: number]: number } = {};
    // const addressCountMap: { [key: string]: number } = {};
    const stateCountMap: { [key: string]: number } = {};
    // const cityCountMap: { [key: string]: number } = {};
    const regionCountMap: { [key: string]: number } = {};
    const fieldEngineerCountMap: { [key: string]: number } = {};
    const locationTypeCountMap: { [key: string]: number } = {};
    const locationManagerCountMap: { [key: string]: number } = {};
    const siteStatusCountMap: { [key: string]: number } = {};
    const structureTypeCountMap: { [key: string]: number } = {};
    const structureHeightCountMap: { [key: number]: number } = {};
    const coTowerOwnerCountMap: { [key: string]: number } = {};
    // const coAssetSiteNumberCountMap: { [key: string]: number } = {};
    // const siteAccessComboCountMap: { [key: number]: number } = {};
    const rfAntennaPanelCountMap: { [key: number]: number } = {};
    // const coUtilityCompanyNameCountMap: { [key: string]: number } = {};
    // const ndUtilityAccountNumberCountMap: { [key: number]: number } = {};
    // const ndUtilityPhoneCountMap: { [key: string]: number } = {};

    // Iterate over the locationRowsV2 to count occurrences of each field
    locationRowsV2.forEach(row => {
      const {
        // locationId,
        // latitude,
        // longitude,
        // address,
        state,
        // city,
        region,
        fieldEngineer,
        locationType,
        locationManager,
        siteStatus,
        structureType,
        structureHeight,
        coTowerOwner,
        // coAssetSiteNumber,
        // siteAccessCombo,
        rfAntennaPanelCount,
        // coUtilityCompanyName,
        // ndUtilityAccountNumber,
        // ndUtilityPhone,
      } = row;

      // Count occurrences for each field
      // locationIdCountMap[locationId] = (locationIdCountMap[locationId] || 0) + 1;
      // latitudeCountMap[latitude] = (latitudeCountMap[latitude] || 0) + 1;
      // longitudeCountMap[longitude] = (longitudeCountMap[longitude] || 0) + 1;
      // addressCountMap[address] = (addressCountMap[address] || 0) + 1;
      stateCountMap[state] = (stateCountMap[state] || 0) + 1;
      // cityCountMap[city] = (cityCountMap[city] || 0) + 1;
      regionCountMap[region] = (regionCountMap[region] || 0) + 1;

      // Handle arrays like fieldEngineer and locationManager
      fieldEngineer.forEach(engineer => {
        fieldEngineerCountMap[engineer] = (fieldEngineerCountMap[engineer] || 0) + 1;
      });

      locationManager.forEach(manager => {
        locationManagerCountMap[manager] = (locationManagerCountMap[manager] || 0) + 1;
      });

      locationTypeCountMap[locationType] = (locationTypeCountMap[locationType] || 0) + 1;
      siteStatusCountMap[siteStatus] = (siteStatusCountMap[siteStatus] || 0) + 1;
      structureTypeCountMap[structureType] = (structureTypeCountMap[structureType] || 0) + 1;
      structureHeightCountMap[structureHeight] = (structureHeightCountMap[structureHeight] || 0) + 1;
      coTowerOwnerCountMap[coTowerOwner] = (coTowerOwnerCountMap[coTowerOwner] || 0) + 1;
      // coAssetSiteNumberCountMap[coAssetSiteNumber] =
      //   (coAssetSiteNumberCountMap[coAssetSiteNumber] || 0) + 1;
      // siteAccessComboCountMap[siteAccessCombo] =
      //   (siteAccessComboCountMap[siteAccessCombo] || 0) + 1;
      rfAntennaPanelCountMap[rfAntennaPanelCount] = (rfAntennaPanelCountMap[rfAntennaPanelCount] || 0) + 1;
      // coUtilityCompanyNameCountMap[coUtilityCompanyName] =
      //   (coUtilityCompanyNameCountMap[coUtilityCompanyName] || 0) + 1;
      // ndUtilityAccountNumberCountMap[ndUtilityAccountNumber] =
      //   (ndUtilityAccountNumberCountMap[ndUtilityAccountNumber] || 0) + 1;
      // ndUtilityPhoneCountMap[ndUtilityPhone] = (ndUtilityPhoneCountMap[ndUtilityPhone] || 0) + 1;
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

    //     const categoryArray = mapToArray(categoryCountMap);
    // const actionArray = mapToArray(actionCountMap);
    // const performedByArray = mapToArray(performedByCountMap);
    // Convert maps to arrays and update state
    // setLocationId(mapToArray(locationIdCountMap));
    // setLatitude(mapToArray(latitudeCountMap));
    // setLongitude(mapToArray(longitudeCountMap));
    // setAddress(mapToArray(addressCountMap));
    setState(mapToArray(stateCountMap));
    //setCity(mapToArray(cityCountMap));
    setRegion(mapToArray(regionCountMap));
    setFieldEngineer(mapToArray(fieldEngineerCountMap));
    setLocationType(mapToArray(locationTypeCountMap));
    setLocationManager(mapToArray(locationManagerCountMap));
    setSiteStatus(mapToArray(siteStatusCountMap));
    setStructureType(mapToArray(structureTypeCountMap));
    setStructureHeight(mapToArray(structureHeightCountMap));
    setCoTowerOwner(mapToArray(coTowerOwnerCountMap));
    // setCoAssetSiteNumber(mapToArray(coAssetSiteNumberCountMap));
    // setSiteAccessCombo(mapToArray(siteAccessComboCountMap));
    setRfAntennaPanelCount(mapToArray(rfAntennaPanelCountMap));
    // setCoUtilityCompanyName(mapToArray(coUtilityCompanyNameCountMap));
    // setNdUtilityAccountNumber(mapToArray(ndUtilityAccountNumberCountMap));
    // setNdUtilityPhone(mapToArray(ndUtilityPhoneCountMap));

    // Store initial states
    // setInitialLocationId(mapToArray(locationIdCountMap));
    // setInitialLatitude(mapToArray(latitudeCountMap));
    // setInitialLongitude(mapToArray(longitudeCountMap));
    // setInitialAddress(mapToArray(addressCountMap));
    setInitialState(mapToArray(stateCountMap));
    // setInitialCity(mapToArray(cityCountMap));
    setInitialRegion(mapToArray(regionCountMap));
    setInitialFieldEngineer(mapToArray(fieldEngineerCountMap));
    setInitialLocationType(mapToArray(locationTypeCountMap));
    setInitialLocationManager(mapToArray(locationManagerCountMap));
    setInitialSiteStatus(mapToArray(siteStatusCountMap));
    setInitialStructureType(mapToArray(structureTypeCountMap));
    setInitialStructureHeight(mapToArray(structureHeightCountMap));
    setInitialCoTowerOwner(mapToArray(coTowerOwnerCountMap));
    // setInitialCoAssetSiteNumber(mapToArray(coAssetSiteNumberCountMap));
    // setInitialSiteAccessCombo(mapToArray(siteAccessComboCountMap));
    setInitialRfAntennaPanelCount(mapToArray(rfAntennaPanelCountMap));
    // setInitialCoUtilityCompanyName(mapToArray(coUtilityCompanyNameCountMap));
    // setInitialNdUtilityAccountNumber(mapToArray(ndUtilityAccountNumberCountMap));
    // setInitialNdUtilityPhone(mapToArray(ndUtilityPhoneCountMap));
  }, []);

  useEffect(() => {
    const initialColors = locationRowsV2.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (isMounted()) {
      setComponent(<NavInfo title='Locations' showProjectInfo={true} subTitle='Create and manage your location data for comprehensive tracking' />);
    }
  }, [isMounted, setComponent]);

  // Initialize data on component mount
  useEffect(() => {
    const initializeData = async () => {
      try {
        // Fetch initial locations data
        await fetchLocationsData({
          page: 1,
          pageSize: 100,
          sortModel: [{ field: 'createdAt', sort: 'desc' }],
          filterModel: convertGridFilterToApiFilter({ items: [], logicOperator: GridLogicOperator.And }),
        });

        // Fetch filter options
        await fetchGridFilterOptions();
      } catch (error) {
        console.error('Error initializing data:', error);
      }
    };

    initializeData();
  }, []);

  // Fetch locations data when page, pageSize, or sortModel changes
  // Note: filterModel changes are handled separately via debounced onFilterChange callback
  useEffect(() => {
    if (currentPage > 0 && pageSize > 0) {
      fetchLocationsData({
        page: currentPage,
        pageSize: pageSize,
        sortModel: sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }],
        filterModel: convertGridFilterToApiFilter(filterModel),
      });
    }
  }, [currentPage, pageSize, sortModel]);

  // Handle pagination model changes
  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setPaginationModel(newModel);
    setCurrentPage(newModel.page + 1); // Convert from 0-based to 1-based
    setPageSize(newModel.pageSize);
  };

  const columns: GridColDef[] = [
    {
      field: 'locationCode',
      headerName: 'Location Code',
      minWidth: 120,
      maxWidth: 200,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Location Code
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {isLoadingLocations ? (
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
      field: 'latitude',
      headerName: 'Latitude',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Latitude
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
    },
    {
      field: 'longitude',
      headerName: 'Longitude',
      minWidth: 100,
      flex: 0.1,
      editable: false,
      display: 'flex',
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Longitude
              </Typography>
            )}
          </>
        );
      },
      /* renderEditCell: (params) => (
        <>
          <Select
            value={params.value}
            onChange={(e) =>
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              })
            }
            fullWidth
          >
            <MenuItem value="Sydney">Sydney</MenuItem>
            <MenuItem value="San Francisco">San Francisco</MenuItem>
            <MenuItem value="Wolverhampton">Wolverhampton</MenuItem>
          </Select>
        </>
      ), */
    },
    {
      field: 'address',
      headerName: 'Address',
      minWidth: 200,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Address
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'stateName',
      headerName: 'State',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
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
    // editable date field
    /* {
      field: 'date',
      headerName: 'Date',
      type: 'date',
      minWidth: 160,
      flex: 0.5,
      editable: true,
      valueGetter: (params) => new Date(params.row.date), // Convert string to Date object
      renderEditCell: (params) => (
        <TextField
          type="date"
          fullWidth
          value={formatDateForInput(params.value)}
          onChange={(e) => handleDateChange(e, params)}
        />
      ),
    }, */
    {
      field: 'cityName',
      headerName: 'City',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                City
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
    },
    {
      field: 'regionName',
      headerName: 'Region',
      minWidth: 120,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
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
    {
      field: 'ownerName',
      headerName: 'Owner',
      minWidth: 140,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {isLoadingLocations ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : (
            <>
              {params.value ? (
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
              ) : (
                <Typography variant='body2' color='text.secondary'>
                  No owner assigned
                </Typography>
              )}
            </>
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Owner
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'locationTypeName',
      headerName: 'Location Type',
      minWidth: 140,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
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
      field: 'statusName',
      headerName: 'Status',
      minWidth: 160,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Status
              </Typography>
            )}
          </>
        );
      },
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
          {isLoadingLocations ? (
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
  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
    .map(column => {
      const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
      //console.log('category', category);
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

  //   -----------------------------------------------------------------------------------------------------------------

  const allRowSelectionButtonClick = () => {
    //  setCheckboxSelectionVisibleOnly(false);
    setSelectedRows(locationsData.map(row => row.id));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearAllRowSelectionButton = () => {
    // setCheckboxSelectionVisibleOnly(false);
    setSelectedRows([]);
    setAllRowSelectionButtonText(`Select all ${totalCount} rows`);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
    setRowSelectionModel(false);
  };

  useEffect(() => {
    console.log('selectedRows', selectedRows?.length);
    if (showPagination && checkboxSelectionVisibleOnly && selectedRows?.length >= paginationModel.pageSize) {
      setAllRowSelectionModels(true);
    } else {
      setAllRowSelectionModels(false);
    }
  }, [selectedRows, checkboxSelectionVisibleOnly, paginationModel.pageSize, showPagination]);

  const getBase64ImageFromUrl = async (imageUrl: string): Promise<string> => {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };
  const getLocalDateTime = () => {
    const now = new Date();
    const localDate = now.toLocaleDateString(); // Local date in format: MM/DD/YYYY
    const localTime = now.toLocaleTimeString(); // Local time in format: HH:MM:SS AM/PM

    return `${localDate} ${localTime}`;
  };
  const exceljsPreProcess = ({ workbook, worksheet }: GridExceljsProcessInput) => {
    // Set document meta data
    workbook.creator = 'MUI-X team';
    workbook.created = new Date();

    // Customize default excel properties
    worksheet.properties.defaultRowHeight = 20;

    // Add footer with the current UTC date and time
    const { user } = useAuth();
    const currentUser = user;
    const localDateTime = getLocalDateTime();
    const headerText = `Downloaded by: ${currentUser.name} | ${localDateTime}`;

    // Create a custom file header

    worksheet.mergeCells('A1:H2');
    worksheet.getCell('A1').value = headerText;

    worksheet.getCell('A1').border = {
      bottom: { style: 'medium', color: { argb: 'FF007FFF' } },
    };

    worksheet.getCell('A1').font = {
      name: 'Arial Black',
      size: 8,
      color: { argb: 'FFFFFFFF' }, // Set font color to white
    };

    worksheet.getCell('A1').alignment = {
      //vertical: 'top',
      horizontal: 'center',
      wrapText: true,
    };

    worksheet.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0077C0' }, // Fill color blue
    };
  };
  const exceljsPostProcess = ({ workbook, worksheet }: GridExceljsProcessInput) => {
    // Get the header row
    const headerRow = worksheet.getRow(3);

    // Set styles for each cell in the header row
    headerRow.eachCell(cell => {
      cell.font = {
        color: { argb: 'FFFFFFFF' }, // Set font color to white
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF2D5690' }, // Fill color blue
      };
    });

    // Determine the actual last header cell by checking for non-empty cells
    let lastHeaderColumn = 1;
    headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      if (cell.value !== null && cell.value !== undefined && cell.value !== '') {
        lastHeaderColumn = colNumber;
      }
    });

    // Calculate the cell addresses
    const firstHeaderCell = headerRow.getCell(1).address; // e.g., 'A3'
    const lastHeaderCell = headerRow.getCell(lastHeaderColumn).address; // Correct last header cell address (e.g,, 'G3')
    // Enable autofilter on the header row
    // const numberOfColumns = headerRow.cellCount;
    worksheet.autoFilter = `${firstHeaderCell}:${lastHeaderCell}`;

    // Add the image if it's loaded
    if (base64Image) {
      const imageId2 = workbook.addImage({
        base64: base64Image.split(',')[1],
        extension: 'png',
      });
      // worksheet.addImage(imageId2, 'A1:B1');
      worksheet.addImage(imageId2, {
        tl: { col: 0.85, row: 0.85 },
        ext: { width: 200, height: 30 }, // width and height of the image in points
      });
    }

    // Freeze the first column
    // worksheet.views = [
    //   {
    //     state: 'frozen',
    //     xSplit: 1, // Number of columns to freeze
    //   },
    // ];
  };

  const excelOptions = {
    exceljsPreProcess: exceljsPreProcess,
    exceljsPostProcess: exceljsPostProcess,
  };

  const printOptions: GridPrintExportOptions = {
    // hideFooter: true,
    allColumns: true,
    hideToolbar: true,
    //fileName: 'Locations',
    // customHeader: 'Custom Header for Print Export',
  };

  return (
    <>
      <Box
        sx={theme => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      />

      {!switchView ? (
        <Card
          sx={{
            mt: 2,
          }}
        >
          <div style={{ height: tabletSize ? 'calc(100vh - 212px)' : 'calc(100vh - 122px)' }}>
            <StyledDataGrid
              rows={customFilteredRows}
              columns={columns}
              density={density}
              onDensityChange={newDensity => setDensity(newDensity)}
              // sx={dataGridStylesListView}
              sx={{
                ...dataGridStylesListView, // Spread existing styles
                '@media print': {
                  [`& .${gridClasses.columnHeader}`]: {
                    backgroundColor: '#002672',
                    color: '#FFFFFF',
                  },
                },
              }}
              pagination={showPagination}
              paginationMode='server'
              getRowClassName={params => `super-app-theme--${params.row.status}`}
              checkboxSelection
              checkboxSelectionVisibleOnly={showPagination ? checkboxSelectionVisibleOnly : false}
              paginationModel={paginationModel}
              onPaginationModelChange={handlePaginationModelChange}
              rowCount={totalCount}
              sortingMode='server'
              sortModel={sortModel}
              onSortModelChange={handleSortModelChange}
              filterMode='server'
              filterModel={filterModel}
              onFilterModelChange={onFilterChange}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'latitude', sort: 'asc' }] },
                columns: {
                  columnVisibilityModel: {
                    latitude: false,
                    longitude: false,
                    address: false,
                    siteStatus: false,
                    structureType: false,
                    structureHeight: false,
                    coTowerOwner: false,
                    coAssetSiteNumber: false,
                    siteAccessCombo: false,
                    rfAntennaPanelCount: false,
                    coUtilityCompanyName: false,
                    ndUtilityAccountNumber: false,
                    ndUtilityPhone: false,
                  },
                },
              }}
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
                  excelOptions: excelOptions,
                  loadingState: isLoadingLocations || isFiltering,
                  RowSelectionModel: rowSelectionModel,
                  showFilterButton: true,
                  showCustomFilterButton: false,
                  onCustomFilterButtonClick,
                  appliedFilterCount, // Use memoized filter count here
                  resetFilters,
                  isFiltering, // Pass filtering state to toolbar
                  pendingFilters, // Pass pending filters for visual feedback
                  showCustomGroupButton: true,
                  customGroupButtonProps: {
                    buttonText: 'Create',
                    startIcon: faPlus,
                    buttonVariant: 'contained',
                    onButtonClick: () => {
                      router.push(paths.dashboard.locations.createLoc);
                      handleClose();
                    },
                    menuItems: [
                      {
                        icon: faLocationPlus,
                        title: 'Create Location',
                        onClick: () => {
                          router.push(paths.dashboard.locations.createLoc);
                          handleClose();
                        },
                      },
                      {
                        icon: faMapLocationDot,
                        title: 'Create Bulk Locations',
                        onClick: handleClose,
                      },
                    ],
                  },
                  onAllRowSelection: allRowSelectionModels,
                  allRowSelectionText: (
                    <>
                      All <strong>{selectedRows?.length}</strong> locations on this page are selected.
                    </>
                  ),
                  allRowSelectionButtonText: allRowSelectionButtonText,
                  allRowSelectionButtonVarint: 'text',
                  allRowSelectionButtonClick: () => {
                    clearAllRowSelection ? clearAllRowSelectionButton() : allRowSelectionButtonClick();
                  },
                  onTrashButtonClick: () => {
                    setDeleteDialogOpen(true);
                  },
                  showExportButton: true,
                  onExportButtonClick: handleExportButtonClick,
                  exportButtonText: 'Export',
                  exportButtonIcon: faDownload,
                  exportAnchorEl: exportAnchorEl,
                  setExportAnchorEl: setExportAnchorEl,
                  openExportMenu: openExportMenu,
                  handleExportMenuClose: handleExportMenuClose,
                  csvOptions: {
                    fileName: 'Locations Export',
                    delimiter: ',',
                    utf8WithBom: true,
                  },
                  printOptions: {
                    allColumns: false,
                    fields: [
                      'locationCode',
                      'latitude',
                      'longitude',
                      'address',
                      'stateName',
                      'cityName',
                      'regionName',
                      'ownerName',
                      'locationTypeName',
                      'statusName',
                    ],
                  },
                  exportMenuItems: [
                    {
                      label: 'Export',
                      icon: faDownload,
                      onClick: () => {
                        handleExport('CSV');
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
                  showEllipsisButton: false,
                  showEllipsisMenuButton: false,
                  toolbarSwitchView: (
                    <Box sx={{ borderRadius: '12px', overflow: 'hidden', display: 'flex' }}>
                      <Box
                        sx={{
                          backgroundColor: switchView ? 'neutral.300' : 'primary.main',
                          display: 'flex',
                        }}
                      >
                        <IconButton
                          sx={{
                            color: switchView ? 'common.black' : 'common.white',
                            width: '50px',
                          }}
                          onClick={() => {
                            setSwitchView(false);
                          }}
                        >
                          <SvgIcon fontSize='small'>
                            <FontAwesomeIcon icon={faList} />
                          </SvgIcon>
                        </IconButton>
                      </Box>
                      <Box
                        sx={{
                          backgroundColor: switchView ? 'primary.main' : 'neutral.300',
                          display: 'flex',
                        }}
                      >
                        <IconButton
                          sx={{
                            color: switchView ? 'common.white' : 'common.black',
                            width: '50px',
                          }}
                          onClick={() => {
                            setSwitchView(true);
                          }}
                        >
                          <SvgIcon fontSize='small'>
                            <FontAwesomeIcon icon={faMapLocation} />
                          </SvgIcon>
                        </IconButton>
                      </Box>
                    </Box>
                  ),
                  // onRowSelectionModelChange: (newRowSelectionModel: any) => {
                  //   setCheckboxSelectionVisibleOnly(newRowSelectionModel.length === 0);
                  //   setRowSelectionModel(newRowSelectionModel.length > 0);
                  //   if (
                  //     checkboxSelectionVisibleOnly &&
                  //     newRowSelectionModel.length >= paginationModel.pageSize
                  //   ) {
                  //     setAllRowSelectionModels(true);
                  //   }
                  //   setSelectedRows(newRowSelectionModel);
                  // },
                },
                columnsPanel: {
                  sx: {
                    '& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child': {
                      display: 'none',
                    },
                  },
                },
              }}
              rowSelectionModel={selectedRows}
              onRowSelectionModelChange={newRowSelectionModel => {
                if (newRowSelectionModel.length === 0) {
                  setCheckboxSelectionVisibleOnly(true);
                  setRowSelectionModel(false); // Ensure this state is updated
                } else {
                  setRowSelectionModel(true); // Ensure this state is updated
                }
                if (showPagination && checkboxSelectionVisibleOnly && newRowSelectionModel.length >= paginationModel.pageSize) {
                  setAllRowSelectionModels(true);
                }
                setSelectedRows(newRowSelectionModel);
              }}
            />
            {/* <StyledDataGrid
              rows={locationRowsV2}
              columns={columns}
              density={density}
              onDensityChange={(newDensity) => setDensity(newDensity)}
              sx={dataGridStylesListView}
              pagination
              getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
              //pageSizeOptions={[25, 50, 100]}
              checkboxSelection
              checkboxSelectionVisibleOnly={showPagination ? checkboxSelectionVisibleOnly : false}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'latitude', sort: 'asc' }] },
                columns: {
                  columnVisibilityModel: {
                    latitude: false,
                    longitude: false,
                    address: false,
                    siteStatus: false,
                    structureType: false,
                    structureHeight: false,
                    coTowerOwner: false,
                    coAssetSiteNumber: false,
                    siteAccessCombo: false,
                    rfAntennaPanelCount: false,
                    coUtilityCompanyName: false,
                    ndUtilityAccountNumber: false,
                    ndUtilityPhone: false,
                  },
                },
              }}
              slots={{
                toolbar: () => (
                  // setFilterButtonEl,
                  // setColumnsButtonEl,
                  // setFilterActive,
                  <CustomToolbar
                    loadingState={loading}
                    RowSelectionModel={rowSelectionModel}
                    showCustomMenuButton={true}
                    customMenuButtonProps={{
                      buttonText: 'Create',
                      startIcon: faPlus,
                      buttonVariant: 'contained',
                      menuItems: [
                        {
                          icon: faLocationPlus,
                          title: 'Create Location',
                          text: 'Add a location',
                          onClick: () => {
                            router.push(paths.dashboard.locations.createLoc);
                            handleClose();
                          },
                        },
                        {
                          icon: faMapLocationDot,
                          title: 'Create Bulk Locations',
                          text: 'Add bulk location',
                          onClick: handleClose,
                        },
                      ],
                    }}
                    onAllRowSelection={allRowSelectionModels}
                    allRowSelectionText={
                      <>
                        All <strong>{selectedRows?.length} </strong> locations on this page are
                        selected.
                      </>
                    }
                    allRowSelectionButtonText={allRowSelectionButtonText}
                    allRowSelectionButtonVarint="text"
                    allRowSelectionButtonClick={() => {
                      {
                        clearAllRowSelection
                          ? clearAllRowSelectionButton()
                          : allRowSelectionButtonClick();
                      }
                    }}
                    onTrashButtonClick={() => {
                      setDialogOpen(true);
                    }}
                    showEllipsisButton={false}
                    showEllipsisMenuButton={false}
                  />
                ),
                noRowsOverlay: CustomNoRowsOverlay,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={{
                // panel: { anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl },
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
                if (
                  showPagination &&
                  checkboxSelectionVisibleOnly &&
                  newRowSelectionModel.length >= paginationModel.pageSize
                ) {
                  setAllRowSelectionModels(true);
                }
                setSelectedRows(newRowSelectionModel);
              }}
            /> */}
          </div>
        </Card>
      ) : (
        <Card
          sx={{
            mt: 2,
          }}
        >
          <Grid
            container
            spacing={2}
            className='custom-toolbar-container'
            sx={{
              padding: '21px 26px 13px 24px',
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Grid xs={9} md={9} lg={9} xl={9} padding={0}>
              <Stack alignItems={{ xs: 'flex-start', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }} flexWrap='wrap' spacing={2}>
                {/* <CustomMenuButton
                  buttonVariant="contained"
                  buttonText={'Create'}
                  startIcon={faPlus}
                  menuItems={[
                    {
                      icon: faLocationPlus,
                      title: 'Create Location',
                      text: 'Add a location',
                      onClick: () => {
                        router.push(paths.dashboard.locations.createLoc);
                        handleClose();
                      },
                    },
                    {
                      icon: faMapLocationDot,
                      title: 'Create Bulk Locations',
                      text: 'Add bulk locations',
                      onClick: handleClose,
                    },
                  ]}
                /> */}

                <CustomGroupButton
                  buttonVariant='contained'
                  buttonText={'Create'}
                  onButtonClick={() => {
                    router.push(paths.dashboard.locations.createLoc);
                  }}
                  menuItems={[
                    {
                      icon: faLocationPlus,
                      title: 'Create Location',
                      onClick: () => {
                        router.push(paths.dashboard.locations.createLoc);
                        handleClose();
                      },
                    },
                    {
                      icon: faMapLocationDot,
                      title: 'Create Bulk Locations',
                      onClick: handleClose,
                    },
                  ]}
                />
              </Stack>
            </Grid>
            <Grid xs={3} md={3} lg={3} xl={3} padding={0} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Box
                sx={{
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Box
                  sx={{
                    height: '42.13px',
                    borderTopLeftRadius: '12px',
                    borderBottomLeftRadius: '12px',
                    backgroundColor: switchView ? 'neutral.300' : 'primary.main',
                    display: 'flex',
                  }}
                >
                  <IconButton
                    sx={{
                      color: switchView ? 'common.black' : 'common.white',
                      width: '50px',
                      '& .MuiButton-startIcon svg, & .MuiButton-startIcon svg': {
                        fontSize: '18px',
                      },
                    }}
                    onClick={() => {
                      setSwitchView(false);
                    }}
                  >
                    <SvgIcon fontSize='small'>
                      <FontAwesomeIcon icon={faList} />
                    </SvgIcon>
                  </IconButton>
                </Box>
                <Box
                  sx={{
                    height: '42.13px',
                    borderTopRightRadius: '12px',
                    borderBottomRightRadius: '12px',
                    backgroundColor: switchView ? 'primary.main' : 'neutral.300',
                    display: 'flex',
                  }}
                >
                  <IconButton
                    sx={{
                      color: switchView ? 'common.white' : 'common.black',
                      width: '50px',
                      '& .MuiButton-startIcon svg, & .MuiButton-startIcon svg': {
                        fontSize: '18px',
                      },
                    }}
                    onClick={() => {
                      setSwitchView(true);
                    }}
                  >
                    <SvgIcon fontSize='small'>
                      <FontAwesomeIcon icon={faMapLocation} />
                    </SvgIcon>
                  </IconButton>
                </Box>
              </Box>
            </Grid>
          </Grid>

          <Box
            sx={{
              overflow: 'hidden',
              position: 'relative',
              height: 'calc(100vh - 188px)',
              mt: 1,
            }}
          >
            <Box sx={{ width: '100%', height: '100%', overflow: 'hidden' }}>
              <Box sx={{ width: '100%', height: '100%' }}>
                {/* <LocationsMapBox locationData={locationData} /> */}
                <LocationsGoogleMap locationData={locationData} />
              </Box>
            </Box>
          </Box>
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
            handleEdit();
            handleClose();
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            setDialogOpen(true);
            handleClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={'Delete Location'}
        content={
          <>
            <Typography variant='body2'>Are you sure you want to delete the selected location?</Typography>
            <Typography variant='body2'>Note: Deleting this location will remove all the data associated with it, including:</Typography>
            <Stack pl={2.3}>
              <List sx={{ listStyleType: 'disc', pt: 0 }}>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant='body2'>Projects</Typography>
                </ListItem>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant='body2'>Tickets</Typography>
                </ListItem>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant='body2'>Assets</Typography>
                </ListItem>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant='body2'>Media</Typography>
                </ListItem>
              </List>
            </Stack>
            <Typography variant='body2'>
              The location will also not be seen on any dashboards or analytics and neither will it appear in any search or filters across the system
            </Typography>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          setDialogOpen(false);
          debugger;
          // Get the selected location ID from the stored row ID
          if (selectedRowId) {
            handleDeleteLocation(selectedRowId.toString());
          }
        }}
      />

      <CustomDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={'Delete Location(s)'}
        content={
          <>
            <Typography variant='body2'>Are you sure you want to delete the selected location(s)?</Typography>
            <Typography variant='body2'>Note: Deleting these location(s) will remove all the data associated with them, including:</Typography>
            <Stack pl={2.3}>
              <List sx={{ listStyleType: 'disc', pt: 0 }}>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant='body2'>Projects</Typography>
                </ListItem>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant='body2'>Tickets</Typography>
                </ListItem>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant='body2'>Assets</Typography>
                </ListItem>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant='body2'>Media</Typography>
                </ListItem>
              </List>
            </Stack>
            <Typography variant='body2'>
              The location(s) will also not be seen on any dashboards or analytics and neither will they appear in any search or filters across the system
            </Typography>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteDialogOpen(false);
        }}
        Button2={() => {
          debugger;
          setDeleteDialogOpen(false);
          // Get the selected location IDs
          const selectedLocationIds = selectedRows.map(id => id.toString());
          if (selectedLocationIds.length > 0) {
            handleBatchDeleteLocations(selectedLocationIds);
          }
        }}
      />

      <CustomDialog
        isOpen={editDrawerCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='#F79009'
        title={'Unsaved Data'}
        content={'Do you really want to close? All unsaved data will be lost.'}
        button1Text={'Close'}
        button2Text={'Save'}
        Button1={() => {
          showSnackbar('success', '502 records have been successfully updated.');
          setEditDrawerCancelDialogOpen(false);
          editDrawerClose();
        }}
        Button2={() => {
          showSnackbar('success', '520 records have been successfully updated.');
          setEditDrawerCancelDialogOpen(false);
          editDrawerClose();
        }}
      />

      {/* <CustomDrawer
        isOpen={openEditDrawer}
        onClose={editDrawerClose}
        title={'Locations'}
        subTitle={'Bulk Update'}
        contentPadding={'16px 0'}
        content={
          <div style={{ height: '100%' }}>
            <StyledDataGrid
              rows={locationRowsV2}
              columns={columnsDrawer}
              className="editableDrawerTables"
              density={density}
              onDensityChange={(newDensity) => setDensity(newDensity)}
              sx={dataGridStylesDrawerListView}
              pagination
              getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100]}
                            disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              checkboxSelection
              onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                  event.defaultMuiPrevented = true;
                }
              }}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
              }}
              slots={{
                toolbar: () => (
                  <CustomToolbar
                    loadingState={loading}
                    RowSelectionModel={bulkDrawerRowSelectionModel}
                    drawerViewToolbarPadding={true}
                    showCustomMenuButton={false}
                    showEllipsisMenuButton={false}
                    showEllipsisButton={false}
                    showCustomMenuButtonOnClick={false}
                    showTrashButton={false}
                    onSelectSingleButtonText="Batch Update"
                    onSelectSingleButtonIcon={faClipboardListCheck}
                    onSelectSingleButtonClick={() => {
                      batchDrawerOpen();
                    }}
                    onSelectShowExcludeButton={true}
                  />
                ),
                noRowsOverlay: CustomNoRowsOverlay,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={{
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                      display: 'none',
                    },
                  },
                },
              }}
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
                {
                  newRowSelectionModel.length > 0
                    ? setBulkDrawerRowSelectionModel(true)
                    : setBulkDrawerRowSelectionModel(false);
                }
              }}
            />
          </div>
        }
        fullWidthDrawer={true}
        actionButton={
          <>
            <Stack
              alignItems="center"
              direction="row"
              flexWrap="wrap"
              spacing={2}
            >
              <Typography
                variant="caption"
                sx={{ ml: '0 !important' }}
              >
                5 min ago
              </Typography>
              <FormGroup>
                <FormControlLabel
                  sx={{ mr: 0 }}
                  control={<Switch defaultChecked />}
                  label="Autosave"
                />
              </FormGroup>
            </Stack>
            <Button
              onClick={() => {
                setEditDrawerCancelDialogOpen(true);
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                showSnackbar('success', '520 records have been successfully updated.');
                editDrawerClose();
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
      /> */}

      <CustomDrawer
        isOpen={openColumnDrawer}
        onClose={columnDrawerClose}
        title={'Locations'}
        subTitle={'Select Columns'}
        content={
          <Grid container spacing={4}>
            <Grid xl={12} lg={12} sx={{ margin: '0 auto' }}>
              <Card>
                <CardContent
                  sx={{
                    '&.MuiCardContent-root': {
                      padding: '24px ',
                    },
                  }}
                >
                  <Grid container spacing={3}>
                    <Grid xs={12} md={4}>
                      <Stack>
                        <Typography variant='h6'>Locations</Typography>
                        <Typography variant='body2'>Create and manage location details for comprehensive tracking and organization</Typography>
                      </Stack>
                    </Grid>
                    <Grid xs={12} md={8}>
                      <Stack spacing={2}>
                        <Grid container spacing={3}>
                          <Grid lg={10} md={12} xs={12} sx={{ order: { xs: '2', md: '1' } }}>
                            <Stack spacing={2}>
                              <Grid container spacing={2}>
                                {selectColumns.map((item, index) => {
                                  const isItemSelected = isSelected(item.id);
                                  return (
                                    <Grid lg={4} md={6} xs={12} key={index}>
                                      <FormControlLabel
                                        disabled={item.disabled}
                                        control={
                                          <Checkbox
                                            checked={isItemSelected}
                                            onClick={event => handleClick(event, item.id)}
                                            defaultChecked={item.defaultChecked}
                                          />
                                        }
                                        label={item.title}
                                      />
                                    </Grid>
                                  );
                                })}
                              </Grid>
                            </Stack>
                          </Grid>
                          <Grid
                            lg={2}
                            md={12}
                            xs={12}
                            sx={{
                              textAlign: { xs: 'left', md: 'right' },
                              order: { xs: '1', md: '2' },
                            }}
                          >
                            <Link sx={{ cursor: 'pointer' }} onClick={handleSelectAllClick}>
                              {selected.length == selectColumns.length ? 'Unselect All' : 'Select All'}
                            </Link>
                          </Grid>
                        </Grid>
                      </Stack>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        }
        fullWidthDrawer={true}
        actionButton={
          <>
            <Button onClick={columnDrawerClose} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                columnDrawerClose();
                editDrawerOpen();
              }}
              variant='contained'
            >
              Continue
            </Button>
          </>
        }
      />

      <CustomDrawer
        isOpen={openBatchDrawer}
        onClose={batchDrawerClose}
        title={'3 Locations'}
        subTitle={'Batch Update'}
        content={
          <>
            {batchDrawerWarning && (
              <Stack
                direction='row'
                gap={2}
                justifyContent='space-between'
                alignItems='center'
                padding={2}
                mb={2}
                sx={{ backgroundColor: error.light, borderRadius: 1.5 }}
              >
                <Stack>
                  <Typography variant='body1' color='text.primary'>
                    Are you sure you want to discard all the changes?
                  </Typography>
                </Stack>
                <Stack direction='row' gap={2}>
                  <Button
                    onClick={() => {
                      setBatchDrawerWarning(false);
                    }}
                    variant='text'
                    sx={{ color: 'inherit' }}
                    size='small'
                  >
                    No
                  </Button>
                  <Button
                    onClick={() => {
                      showSnackbar('error', 'All changes has been discard');
                      batchDrawerClose();
                    }}
                    variant='contained'
                    color='error'
                    size='small'
                  >
                    Discard
                  </Button>
                </Stack>
              </Stack>
            )}
            <Scrollbar sx={{ maxHeight: batchDrawerWarning ? 'calc(100vh - 206px)' : 'calc(100vh - 122px)' }}>
              <Grid container>
                {drawerPanelOpen && (
                  <Grid lg={4}>
                    <Card
                      sx={{
                        backgroundColor: theme => (theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50'),
                      }}
                    >
                      <CardContent
                        sx={{
                          padding: 2,
                          paddingBottom: '16px !important',
                          height: 'calc(100vh - 122px)',
                        }}
                      >
                        <Stack display='flex' flexDirection='column' justifyContent='space-between' sx={{ height: '100%' }}>
                          <Stack direction='column' spacing={3} sx={{ height: '100%' }}>
                            <Stack
                              sx={{
                                backgroundColor: green.main,
                                width: 80,
                                height: 80,
                                borderRadius: '20px',
                                color: 'common.white',
                              }}
                            >
                              <SvgIcon sx={{ color: 'common.white', fontSize: '50px', margin: 'auto' }}>
                                <FontAwesomeIcon icon={faClipboardListCheck} />
                              </SvgIcon>
                            </Stack>
                            <Stack direction='column' spacing={1}>
                              <Typography variant='h6'>How our smart batch processing work</Typography>
                              <Typography variant='body2' color='text.secondary' mt={1}>
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum
                                dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit
                                amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                              </Typography>
                              <Button variant='outlined' color='primary' size='small' sx={{ width: '105px' }}>
                                Read More
                              </Button>
                            </Stack>
                          </Stack>
                          <Stack direction='column' spacing={1} sx={{ mt: 'auto' }}>
                            <Button
                              variant='outlined'
                              color='primary'
                              startIcon={
                                <SvgIcon>
                                  <FontAwesomeIcon icon={faFile} />
                                </SvgIcon>
                              }
                            >
                              Help Center
                            </Button>
                            <Button
                              variant='outlined'
                              color='error'
                              startIcon={
                                <SvgIcon>
                                  <FontAwesomeIcon icon={faXmark} />
                                </SvgIcon>
                              }
                              onClick={handledrawerPanelClose}
                            >
                              Dismiss
                            </Button>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
                <Grid lg={drawerPanelOpen ? 8 : 12}>
                  <Stack spacing={2} pl={drawerPanelOpen ? 2 : 0} sx={{ width: '100%' }}>
                    <Select value='Rooftop' fullWidth>
                      <MenuItem value='Rooftop'>Rooftop</MenuItem>
                      <MenuItem value='Greenfield'>Greenfield</MenuItem>
                    </Select>
                    <Select value='Amarillo' fullWidth>
                      <MenuItem value='Alum Springs'>Alum Springs</MenuItem>
                      <MenuItem value='Amarillo'>Amarillo</MenuItem>
                      <MenuItem value='Appleton'>Appleton</MenuItem>
                      <MenuItem value='Ardmore'>Ardmore</MenuItem>
                      <MenuItem value='Beaumont'>Beaumont</MenuItem>
                      <MenuItem value='Bedford'>Bedford</MenuItem>
                      <MenuItem value='Bent Mt'>Bent Mt</MenuItem>
                      <MenuItem value='Caney'>Caney</MenuItem>
                      <MenuItem value='Edmond'>Edmond</MenuItem>
                    </Select>
                    <Select value='KY' fullWidth>
                      <MenuItem value='KY'>KY</MenuItem>
                      <MenuItem value='TX'>TX</MenuItem>
                      <MenuItem value='WI'>WI</MenuItem>
                      <MenuItem value='OK'>OK</MenuItem>
                      <MenuItem value='PA'>PA</MenuItem>
                      <MenuItem value='DE'>DE</MenuItem>
                      <MenuItem value='KS'>KS</MenuItem>
                      <MenuItem value='OK'>OK</MenuItem>
                      <MenuItem value='AZ'>AZ</MenuItem>
                      <MenuItem value='VA'>VA</MenuItem>
                    </Select>
                    <Select value='Mountain' fullWidth>
                      <MenuItem value='Mountain'>Mountain</MenuItem>
                      <MenuItem value='Plains'>Plains</MenuItem>
                      <MenuItem value='Northeast'>Northeast</MenuItem>
                      <MenuItem value='Mid-Atlantic'>Mid-Atlantic</MenuItem>
                      <MenuItem value='South Central'>South Central</MenuItem>
                      <MenuItem value='Great Lakes'>Great Lakes</MenuItem>
                    </Select>
                  </Stack>
                </Grid>
              </Grid>
            </Scrollbar>
          </>
        }
        actionButton={
          <>
            <Button
              onClick={() => {
                setBatchDrawerWarning(true);
              }}
              variant='text'
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                showSnackbar('success', '3 Locations has been Updated');
                batchDrawerClose();
              }}
              variant='contained'
            >
              Save
            </Button>
          </>
        }
      />

      {/* <CustomDrawer
        isOpen={openDrawer}
        onClose={userDrawerClose}
        title={'Locations'}
        subTitle={'Projects'}
        contentPadding={'16px 0'}
        content={
          <>
            <div style={{ height: 'calc(100vh - 115px)' }}>
              <StyledDataGrid
                rows={projectRows}
                columns={projectColumns}
                density="standard"
                sx={dataGridStylesDrawerListView}
                pagination
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                }}
                getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                pageSizeOptions={[25, 50, 100]}
                              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
                disableVirtualization
                slots={{
                  toolbar: () => (
                    <CustomToolbarDrawer
                      showCustomMenuButton={false}
                      showEllipsisMenuButton={false}
                      showEllipsisButton={false}
                      showCustomMenuButtonOnClick={false}
                      showTrashButton={false}
                      showColumnsButton={true}
                      showDensitySelector={true}
                      showExportButton={true}
                      showFilterButton={true}
                    />
                  ),
                  noRowsOverlay: CustomNoRowsOverlay,
                  noResultsOverlay: CustomNoResultOverlay,
                }}
              />
            </div>
          </>
        }
        actionButton={
          <>
            <Button
              onClick={userDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
          </>
        }
      /> */}
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        appliedFilters={appliedFilters}
      />
      <CustomDialog
        isOpen={batchDrawerDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={'Delete Location ?'}
        content={'Are you sure you want to delete ALU159 Location?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setBatchDrawerDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'ALU159 Location has been Deleted!');
          setBatchDrawerDialogOpen(false);
        }}
      />

      {/* Progress Snackbar */}
      <Snackbar
        open={openSnackbar}
        onClose={() => setOpenSnackbar(false)}
        autoHideDuration={null}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            backgroundColor: theme.palette.warning.main,
            color: 'white',
          },
        }}
      >
        <SnackbarContent
          message={
            <Box sx={{ width: '100%', minWidth: 200 }}>
              <Typography variant='body1' sx={{ mb: 1, color: 'white' }}>
                Deleting... {Math.round(deleteProgress)}%
              </Typography>
              <LinearProgress
                variant='determinate'
                value={deleteProgress}
                sx={{
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: 'white',
                  },
                  '& .MuiLinearProgress-root': {
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  },
                }}
              />
            </Box>
          }
          action={
            <IconButton size='small' aria-label='close' color='inherit' onClick={() => setOpenSnackbar(false)}>
              <SvgIcon>
                <path d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z' />
              </SvgIcon>
            </IconButton>
          }
        />
      </Snackbar>
    </>
  );
};

export default Page;
