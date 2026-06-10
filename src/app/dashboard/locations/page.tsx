'use client';

import {
  Box,
  Card,
  IconButton,
  MenuItem,
  Stack,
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
  GridRowSelectionModel,
  GridPaginationModel,
  GridDensity,
  GridExceljsProcessInput,
  gridClasses,
  GridPrintExportOptions,
  GridFilterModel,
  GridSortModel,
  GridLogicOperator,
  useGridApiRef,
  GRID_CHECKBOX_SELECTION_COL_DEF,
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
  formatExportTimestamp,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView, dataGridStylesDrawerFullpage, dataGridStylesDrawerListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import { blue, green, indigo, purple, success, info, warning, error } from 'src/theme/colors';
import { locationRowsV2 } from 'src/app/dashboard/locations/table-data/locations_v2';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { useLoadingDelay, useDateTimeFormats } from '@/custom-hooks';
//import { LocationsMapBox } from 'src/sections/dashboard/logistics/locations-mapBox';
// Dynamic import for Google Maps - loads only when Map View is active (~300KB saved on initial load)
// Reference: AGENTS.md Section 2.4 - Dynamic Imports for Heavy Components
import dynamic from 'next/dynamic';

const LocationsGoogleMap = dynamic(
  () => import('src/sections/dashboard/logistics/locations-googleMap').then(m => m.LocationsGoogleMap),
  { ssr: false }
);
import useMediaQuery from '@mui/material/useMediaQuery';
//import mapboxgl from 'mapbox-gl';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import CustomGroupButton, { CustomGroupButtonProps } from 'src/custom-components/custom-group-button/custom-group-button';
import { useAuth } from '@/lib/stores/auth-store';
import { DataGridId } from '@/types/dataGridState';
import { usePersistentDataGridState } from '@/lib/hooks/use-persistent-data-grid-state';
import { locationsApi } from '@/app/api/locations';
import { useLocationsGrid, useLocationsFilterOptions, useLocationsGridCache } from '@/lib/hooks/use-locations-grid';
import { useDeleteLocations } from '@/lib/hooks/use-locations-mutations';
import { LOCATION_MESSAGES } from '@/lib/constants/location-messages';
import { downloadFileFromBase64, downloadFileFromBlob, createDownloadProgressTracker } from '@/lib/utils/helpers';
import {
  LocationGridRequest,
  LocationGridResponse,
  LocationGridItem,
  GridFilterOptionsResponse,
  CreateLocationRequest,
  UpdateLocationRequest,
  LocationType,
} from '@/types/location-types';
import { FilterModel } from '@/types/mui-grid-types';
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
  const { showSnackbar } = useUI();
  const { user } = useAuth(); // Get user at component level for Excel export
  const isMounted = useMounted();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const { dateFormat: storedDateFormat } = useDateTimeFormats();
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedRowId, setSelectedRowId] = React.useState<number | null>(null);
  const [selectedLocationCode, setSelectedLocationCode] = React.useState<string | null>(null);
  const [batchDrawerDialogOpen, setBatchDrawerDialogOpen] = React.useState(false);
  const [editDrawerCancelDialogOpen, setEditDrawerCancelDialogOpen] = React.useState(false);
  const [drawerPanelOpen, setDrawerPanelOpen] = React.useState<boolean>(true);
  const [batchDrawerWarning, setBatchDrawerWarning] = React.useState<boolean>(false);
  const [switchView, setSwitchView] = React.useState(false);

  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [base64Image, setBase64Image] = useState<string>('');

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const apiRef = useGridApiRef();

  // TanStack Query - Filter Options (must be first for usePersistentDataGridState)
  const { data: gridFilterOptions } = useLocationsFilterOptions();

  // Pagination state (API uses 1-based pages)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);

  // Note: filterModel is now managed by the persistent grid state hook (gridFilterModel)
  // Keeping local filterModel for backward compatibility with existing code
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
  const [isFiltering, setIsFiltering] = useState<boolean>(false);
  const [pendingFilters, setPendingFilters] = useState<GridFilterModel>({ items: [] });

  // Function to get the correct API field name from gridFilterOptions
  // This must be defined before the hook call since it's used as a converter
  const getApiFieldName = useCallback((columnField: string): string => {
    return getApiFieldNameUtil(gridFilterOptions || null, columnField);
  }, [gridFilterOptions]);

  // Function to convert API field names back to grid column field names
  // This is used when loading persisted state to convert API field names back to grid field names
  const getGridFieldName = useCallback((apiField: string): string => {
    return getGridFieldNameUtil(gridFilterOptions || null, apiField);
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
  } = usePersistentDataGridState(DataGridId.LocationsList, {
    enableTypeFilterPersistence: true,
    typeFilterFieldName: 'LocationTypeId',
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

  // Location Type quick filter (AUG-363 - multi-select support) - use generic typeFilterSelection from hook
  // typeFilterSelection stores filter items, extract IDs for use
  const selectedLocationTypeIds = extractTypeFilterIds(typeFilterSelection);

  // Create a stable string representation for dependency tracking
  const selectedLocationTypeIdsKey = useMemo(() => {
    return createTypeFilterIdsKey(selectedLocationTypeIds);
  }, [selectedLocationTypeIds]);

  // Search query state
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Build query params for TanStack Query with separated filter models
  const queryParams = useMemo(() => {
    // Transform column filter items (from grid)
    const columnFilterItems = gridFilterModel.items
      .filter((item: any) => item.value !== undefined && item.value !== '')
      .map((item: any) => ({
        field: getApiFieldName(item.field),
        operator: item.operator || 'contains',
        value: item.value,
      }));

    // Transform global filter items (type filter selection)
    const globalFilterItems = (typeFilterSelection || [])
      .filter((item: any) => item.value !== undefined && item.value !== '')
      .map((item: any) => ({
        field: getApiFieldName(item.field),
        operator: item.operator || 'isAnyOf',
        value: item.value,
      }));

    return {
      page: currentPage,
      pageSize: pageSize,
      searchQuery: searchQuery || undefined,
      sortModel: sortModel.length > 0
        ? sortModel.map(s => ({ field: s.field, sort: s.sort as 'asc' | 'desc' }))
        : [{ field: 'createdAt', sort: 'desc' as const }],
      // Column filters with AND logic
      filterQuery: columnFilterItems.length > 0
        ? {
            items: columnFilterItems,
            logicOperator: 'and' as const,
          }
        : undefined,
      // Global filters (type selection) with OR logic
      globalFilterQuery: globalFilterItems.length > 0
        ? {
            items: globalFilterItems,
            logicOperator: 'or' as const,
          }
        : undefined,
    };
  }, [currentPage, pageSize, searchQuery, sortModel, gridFilterModel, typeFilterSelection, getApiFieldName]);

  // TanStack Query - Grid data (enabled only when state is loaded and filter options are available)
  const {
    data: locationsQueryData,
    isLoading: isLocationsQueryLoading,
    isFetching: isLocationsFetching,
    error: locationsQueryError,
  } = useLocationsGrid(queryParams, gridFilterOptions, {
    enabled: isStateLoaded && !!gridFilterOptions,
  });

  // Derive state from TanStack Query
  const locationsData = locationsQueryData?.data ?? [];
  const totalCount = locationsQueryData?.totalCount ?? 0;
  const totalPages = locationsQueryData?.totalPages ?? 0;
  // Show loading state during initial load or when enabled but no data yet
  const isLoadingLocations = isLocationsQueryLoading || (!isStateLoaded && !locationsQueryData);
  const hasInitialDataLoaded = !isLocationsQueryLoading && !!locationsQueryData;

  // Cache management hook
  const { invalidateLocationsGrid } = useLocationsGridCache();

  // Delete mutations
  const deleteLocationMutation = useDeleteLocations();

  // Debounced filter change handler - updates filter state (TanStack Query auto-refetches)
  const debouncedFilterChange = useDebouncedCallback((newFilterModel: GridFilterModel) => {
    setFilterModel(newFilterModel);
    // Track the filters that were just applied
    setPendingFilters(newFilterModel);
    // Reset to first page when filters change
    setCurrentPage(1);
  }, 500); // 0.5 second delay to batch filter changes

  // Server-side filtering and sorting handlers
  const onFilterChange = createFilterChangeHandler({
    handleFilterModelChange,
    gridFilterModel: gridFilterModel,
    debouncedFilterChange,
  });

  // Note: getApiFieldName is now defined above, before the hook call

  // Function to get the correct API value from gridFilterOptions
  const getApiValue = useCallback((columnField: string, itemValue: any): any => {
    return getApiValueUtil(gridFilterOptions || null, columnField, itemValue);
  }, [gridFilterOptions]);

  // Convert MUI Grid types to API types
  const convertGridFilterToApiFilter = useCallback((gridFilter: GridFilterModel): FilterModel => {
    return convertGridFilterToApiFilterUtil(gridFilter, getApiFieldName, getApiValue);
  }, [getApiFieldName, getApiValue]);

  // Function to get filterOptions for a column by matching field name
  const getFilterOptions = useCallback((fieldName: string) => {
    return getFilterOptionsUtil(gridFilterOptions || null, fieldName);
  }, [gridFilterOptions]);

  // Function to get column config and create async filter operators if supported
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
        entity: 'locations',
        staticOptions: columnConfig?.filterOptions,
      });
    },
    [getColumnConfig]
  );

  // Memoized callback for toolbar trash button (performance optimization)
  const handleTrashButtonClick = useCallback(() => {
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteLocation = async (locationId: string) => {
    try {
      await deleteLocationMutation.mutateAsync({
        locationIds: [locationId],
      });
      showSnackbar('success', LOCATION_MESSAGES.DELETE_SUCCESS_SINGLE);
      // Clear selection - TanStack Query will auto-refresh via invalidateQueries
      setSelectedRows([]);
      setRowSelectionModel(false);
    } catch (error) {
      showSnackbar('error', LOCATION_MESSAGES.DELETE_ERROR);
    }
  };

  const handleBatchDeleteLocations = async (locationIds: string[]) => {
    if (locationIds.length === 0) {
      showSnackbar('error', LOCATION_MESSAGES.DELETE_NO_SELECTION);
      return;
    }

    try {
      setOpenSnackbar(true);
      setDeleteProgress(0);
      setProgressMessage(LOCATION_MESSAGES.PROGRESS_DELETING);

      const result = await deleteLocationMutation.mutateAsync({
        locationIds,
        onProgress: (progress) => {
          setDeleteProgress(progress.percent);
          setProgressMessage(LOCATION_MESSAGES.PROGRESS_DELETING_COUNT(progress.current, progress.total));
        },
      });

      // Close progress snackbar
      setOpenSnackbar(false);

      // Show appropriate snackbar based on results
      if (result.successCount > 0 && result.errorCount === 0) {
        showSnackbar(
          'success',
          result.successCount === 1
            ? LOCATION_MESSAGES.DELETE_SUCCESS_SINGLE
            : LOCATION_MESSAGES.DELETE_SUCCESS_MULTIPLE(result.successCount)
        );
      } else if (result.successCount > 0 && result.errorCount > 0) {
        showSnackbar('warning', LOCATION_MESSAGES.DELETE_PARTIAL(result.successCount, result.errorCount));
      } else {
        showSnackbar('error', LOCATION_MESSAGES.DELETE_ERROR);
      }

      // Clear selection - TanStack Query will auto-refresh via invalidateQueries
      setSelectedRows([]);
      setRowSelectionModel(false);
    } catch (error) {
      setOpenSnackbar(false);
      showSnackbar('error', LOCATION_MESSAGES.UNEXPECTED_ERROR);
    }
  };

  // Export functionality
  const handleExport = async (format: 'Export' | 'Print' = 'Export') => {
    try {
      // Generate filename with timestamp
      const timestamp = formatExportTimestamp();
      const fileName = `Locations Export - ${timestamp}`;

      // Export based on selected format
      if (format === 'Export') {
        // Prepare export request with current grid state
        const exportRequest = {
          gridRequest: {
            sortModel:
              sortModel.length > 0
                ? sortModel.flatMap(sort =>
                    sort.sort
                      ? [
                          {
                            field: sort.field,
                            sort: sort.sort,
                          },
                        ]
                      : []
                  )
                : [{ field: 'createdAt', sort: 'desc' }],
            filterModel: {
              items: convertGridFilterToApiFilter(filterModel).items,
              LinkOperator: convertGridFilterToApiFilter(filterModel).linkOperator,
            },
          },
          options: {
            selectedColumns: [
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
        };

        // Start the export job
        const exportResponse = await locationsApi.exportLocationsToExcel(exportRequest);
        showSnackbar('info', `Starting export process, estimated time left ${exportResponse.estimatedSeconds} seconds`);

        if (exportResponse.jobId) {
          // Handle async export with job polling
          const response = await pollExportJobStatus(exportResponse.jobId, fileName);
        } else {
          // Handle sync export (direct file download)
          if (exportResponse.fileContents) {
            try {
              downloadFileFromBase64(
                exportResponse.fileContents,
                exportResponse.fileName || fileName,
                exportResponse.contentType || 'application/octet-stream'
              );
              showSnackbar('success', 'Locations list exported successfully');
            } catch (error) {
              console.error('Error downloading file:', error);
              showSnackbar('error', 'Failed to download export file');
            }
          }
        }
      } else if (format === 'Print') {
        apiRef.current.exportDataAsPrint({
          fileName: fileName,
          allColumns: false,
          fields: ['locationCode', 'latitude', 'longitude', 'address', 'stateName', 'cityName', 'regionName', 'ownerName', 'locationTypeName', 'statusName'],
        });
        showSnackbar('success', 'Print preview opened successfully');
      }
    } catch (error) {
      console.error(`Error exporting ${format} file:`, error);
      showSnackbar('error', `Failed to export ${format} file`);
    }
  };

  // Poll export job status and download when complete
  const pollExportJobStatus = async (jobId: string, fileName: string) => {
    const maxAttempts = 60; // 2 minutes max (2 second intervals)
    let attempts = 0;

    const poll = async () => {
      try {
        attempts++;
        const statusResponse = await locationsApi.getExportJobStatus(jobId);

        if (statusResponse.status === 'completed') {
          // Download the completed file
          showSnackbar('info', `Locations list export download started.`);
          
          // Set up periodic progress messages during download
          const progressTracker = createDownloadProgressTracker(showSnackbar);
          progressTracker.start();
          
          try {
            const fileBlob = await locationsApi.downloadExportFile(jobId);
            
            // Stop the progress tracker once download completes
            progressTracker.stop();
            
            try {
              downloadFileFromBlob(fileBlob, fileName);
              showSnackbar('success', 'Locations list exported successfully.');
            } catch (error) {
              console.error('Error downloading file:', error);
              showSnackbar('error', 'Failed to download export file');
            }
          } catch (error) {
            // Stop the progress tracker on error
            progressTracker.stop();
            console.error('Error downloading file:', error);
            showSnackbar('error', 'Failed to download export file');
          }
        } else if (statusResponse.status === 'failed') {
          showSnackbar('error', `Export failed: ${statusResponse.errorMessage || 'Unknown error'}`);
        } else if ((statusResponse.status === 'queued' || statusResponse.status === 'processing') && attempts < maxAttempts) {
          // Update progress and continue polling
          showSnackbar('info', `Export in progress...`);
          setTimeout(poll, 2000); // Poll every 2 seconds
        } else if (attempts >= maxAttempts) {
          showSnackbar('error', 'Export timed out. Please try again.');
        }
      } catch (error) {
        console.error('Error polling export status:', error);
        showSnackbar('error', 'Failed to check export status');
      }
    };

    poll();
  };

  // Memoized callback for export button (performance optimization)
  const handleExportButtonClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setExportAnchorEl(event.currentTarget);
  }, []);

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

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number, locationCode: string) => {
    setAnchorProjectBtn(event.currentTarget);
    setSelectedRowId(rowId);
    setSelectedLocationCode(locationCode);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleEdit = () => {
    localStorage.setItem('isEdit', JSON.stringify(true));
    if (selectedRowId && selectedLocationCode) {
      router.push(`${paths.dashboard.locations.detailspages.index}/${selectedRowId}/${selectedLocationCode}/details`);
    }
  };

  // Memoized close handler for menus (performance optimization)
  const handleClose = useCallback(() => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  }, []);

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
    setSelectedLocationCode(null);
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

  // Memoized callback for custom filter button (performance optimization)
  const onCustomFilterButtonClick = useCallback(() => {
    // setOnFilterClick(true);
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  }, []);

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
  };

  const handleApplyFilters = (filters: any) => {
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

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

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

  // Clear all filters - memoized to prevent recreation on every render (performance optimization)
  const clearFilters = useMemo(() => createClearFiltersHandler({
    setTypeFilterSelection,
    typeFilterFieldName: 'LocationTypeId',
    handleFilterModelChange,
    setPaginationModel,
  }), [setTypeFilterSelection, handleFilterModelChange, setPaginationModel]);

  // Update pagination model when currentPage or pageSize changes
  useEffect(() => {
    setPaginationModel({
      page: currentPage - 1,
      pageSize: pageSize,
    });
  }, [currentPage, pageSize]);

  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(`Select all ${totalCount} rows`);

  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    const hasGridFilters = filterModel.items.length > 0;
    const hasSearchQuery = searchQuery.trim() !== '';
    const hasLocationTypeFilter = selectedLocationTypeIds.length > 0;
    return hasGridFilters || hasSearchQuery || hasLocationTypeFilter;
  }, [filterModel, searchQuery, selectedLocationTypeIds]);

  // Conditional No Rows Overlay - shows appropriate message based on filter state
  const ConditionalNoRowsOverlay = () => {
    if (hasActiveFilters) {
      return <CustomNoResultOverlay />;
    }
    return <CustomNoRowsOverlay />;
  };

  // Derived state for pagination
  const showPagination = totalCount >= 100;
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [exportAnchorEl, setExportAnchorEl] = React.useState<null | HTMLElement>(null);
  const openExportMenu = Boolean(exportAnchorEl);
  const [locationTypes, setLocationTypes] = useState<LocationType[]>([]);

  // Map IDs to names for display and filtering (must be after locationTypes is declared)
  const selectedLocationTypeNames = useMemo(() => {
    return selectedLocationTypeIds
      .map(id => locationTypes.find(type => type.id === id)?.name)
      .filter((name): name is string => name !== undefined);
  }, [selectedLocationTypeIds, locationTypes]);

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

  const fetchLocationTypes = async () => {
    const data = await locationsApi.getAllLocationTypes();
    setLocationTypes(data);
  };

  // Fetch location types on mount (for location type quick filter)
  useEffect(() => {
    fetchLocationTypes();
  }, []);

  // Re-apply field name conversion when gridFilterOptions loads
  // This ensures filters loaded from persisted state are converted to grid field names
  useGridFieldNameConversion(gridFilterOptions || null, gridFilterModel, getGridFieldName, handleFilterModelChange);

  // Note: Type filters are now stored directly in gridFilterModel.items when setTypeFilterSelection is called
  // No need for a separate useEffect to apply them - they're already in the model

  // Fetch locations data when page, pageSize, or sortModel changes
  // Note: filterModel changes are handled separately via debounced onFilterChange callback

  // Handle pagination model changes
  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setPaginationModel(newModel);
    setCurrentPage(newModel.page + 1); // Convert from 0-based to 1-based
    setPageSize(newModel.pageSize);
  };

  const columns: GridColDef[] = [
    {
      field: 'locationCode',
      headerName: 'Location ID',
      minWidth: 120,
      maxWidth: 400,
      hideable: false,
      flex: 0.2,
      display: 'flex',
      type: 'string',
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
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
              <NextLink href={paths.dashboard.locations.detailspages.index + '/' + params.row.id + '/' + params.row.locationCode + '/summary'}>
                {params.value || '--'}
              </NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationTypeName',
      headerName: 'Type',
      minWidth: 140,
      flex: 0.1,
      hideable: false,
      display: 'flex',
      type: 'singleSelect',
      valueOptions: getFilterOptions('locationTypeName'),
      filterOperators: getFilterOperators('locationTypeName'),
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value || '--'}</>,
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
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
      field: 'address',
      headerName: 'Address',
      minWidth: 200,
      flex: 0.2,
      display: 'flex',
      type: 'string',
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value || '--'}</>,
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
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
      field: 'cityName',
      headerName: 'City',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      type: 'singleSelect',
      valueOptions: getFilterOptions('cityName'),
      filterOperators: getFilterOperators('cityName'),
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
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value || '--'}</>,
    },
    {
      field: 'stateName',
      headerName: 'State',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      type: 'singleSelect',
      valueOptions: getFilterOptions('stateName'),
      filterOperators: getFilterOperators('stateName'),
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value || '--'}</>,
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
    {
      field: 'regionName',
      headerName: 'Region',
      minWidth: 120,
      flex: 0.1,
      display: 'flex',
      type: 'singleSelect',
      valueOptions: getFilterOptions('regionName'),
      filterOperators: getFilterOperators('regionName'),
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value || '--'}</>,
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
      field: 'latitude',
      headerName: 'Latitude',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      type: 'number',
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
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value || '--'}</>,
    },
    {
      field: 'longitude',
      headerName: 'Longitude',
      minWidth: 100,
      flex: 0.1,
      editable: false,
      display: 'flex',
      type: 'number',
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value || '--'}</>,
      renderHeader: () => {
        return (
          <>
            {isLoadingLocations ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Longitude
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'managerName',
      headerName: 'Manager',
      minWidth: 140,
      flex: 0.1,
      display: 'flex',
      type: 'singleSelect',
      valueOptions: getFilterOptions('managerName'),
      filterOperators: getFilterOperators('managerName'),
      renderCell: (params: any) => (
        <>
          {isLoadingLocations ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : (
            <>
              {params.value && params.value !== " " ? (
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
                  No manager assigned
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
                Manager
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
      type: 'singleSelect',
      valueOptions: getFilterOptions('statusName'),
      filterOperators: getFilterOperators('statusName'),
      renderCell: (params: any) => <>{isLoadingLocations ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value || '--'}</>,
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
      field: 'createdAt',
      headerName: 'Created Date',
      minWidth: 140,
      flex: 0.1,
      display: 'flex',
      type: 'string',
      renderCell: (params: any) => (
        <>
          {isLoadingLocations ? (
            <Skeleton animation='wave' variant='rounded' width={100} />
          ) : (
            params.value ? formatCustomCompleteDate(params.value, storedDateFormat) : '--'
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
                Created Date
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
                handleProjectBtn(e, params.row.id, params.row.locationCode);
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

  // Memoized callbacks for row selection (performance optimization)
  const allRowSelectionButtonClick = useCallback(() => {
    //  setCheckboxSelectionVisibleOnly(false);
    setSelectedRows(locationsData.map(row => row.id));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  }, [locationsData]);

  const clearAllRowSelectionButton = useCallback(() => {
    // setCheckboxSelectionVisibleOnly(false);
    setSelectedRows([]);
    setAllRowSelectionButtonText(`Select all ${totalCount} rows`);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
    setRowSelectionModel(false);
  }, [totalCount]);

  // Memoized combined handler for toolbar (performance optimization)
  const handleAllRowSelectionButtonClick = useCallback(() => {
    clearAllRowSelection ? clearAllRowSelectionButton() : allRowSelectionButtonClick();
  }, [clearAllRowSelection, clearAllRowSelectionButton, allRowSelectionButtonClick]);

  useEffect(() => {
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
  // Memoized helper to get local date/time for Excel export (performance optimization)
  const getLocalDateTime = useCallback(() => {
    const now = new Date();
    const localDate = now.toLocaleDateString(); // Local date in format: MM/DD/YYYY
    const localTime = now.toLocaleTimeString(); // Local time in format: HH:MM:SS AM/PM
    return `${localDate} ${localTime}`;
  }, []);

  // Memoized Excel pre-process callback (performance optimization)
  const exceljsPreProcess = useCallback(({ workbook, worksheet }: GridExceljsProcessInput) => {
    // Set document meta data
    workbook.creator = 'MUI-X team';
    workbook.created = new Date();

    // Customize default excel properties
    worksheet.properties.defaultRowHeight = 20;

    // Add footer with the current UTC date and time
    // Note: user is from component-level useAuth() call, not inside this callback
    const localDateTime = getLocalDateTime();
    const headerText = `Downloaded by: ${user?.name || 'Unknown'} | ${localDateTime}`;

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
      horizontal: 'center',
      wrapText: true,
    };

    worksheet.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0077C0' }, // Fill color blue
    };
  }, [user, getLocalDateTime]);

  // Memoized Excel post-process callback (performance optimization)
  const exceljsPostProcess = useCallback(({ workbook, worksheet }: GridExceljsProcessInput) => {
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
    worksheet.autoFilter = `${firstHeaderCell}:${lastHeaderCell}`;

    // Add the image if it's loaded
    if (base64Image) {
      const imageId2 = workbook.addImage({
        base64: base64Image.split(',')[1],
        extension: 'png',
      });
      worksheet.addImage(imageId2, {
        tl: { col: 0.85, row: 0.85 },
        ext: { width: 200, height: 30 }, // width and height of the image in points
      });
    }
  }, [base64Image]);

  // Memoized excel options (performance optimization)
  const excelOptions = useMemo(() => ({
    exceljsPreProcess: exceljsPreProcess,
    exceljsPostProcess: exceljsPostProcess,
  }), [exceljsPreProcess, exceljsPostProcess]);

  // Memoized CSV options (performance optimization)
  const csvOptions = useMemo(() => ({
    fileName: 'Locations Export',
    delimiter: ',',
    utf8WithBom: true,
  }), []);

  // Memoized print options (performance optimization)
  const printOptions = useMemo(() => ({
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
  }), []);

  // Search functionality state
  // Memoized search handler (performance optimization)
  const handleSearchSubmitDebounced = useCallback((searchValue: string) => {
    setSearchQuery(searchValue);
    setCurrentPage(1); // reset to default
    // debouncedSearchChange(searchValue);
  }, []);

  // AUG-363: Multi-select logic for Location Type quick filter
  const ALL_LOCATION_TYPES_VALUE = 'All';

  // Memoized filter application callback (performance optimization)
  const applyLocationTypeFilters = useCallback((typeIds: string[]) => {
    // Update type dropdown selection (this will trigger saveState)
    // Type filters are saved separately from gridFilterModel
    // They're combined with gridFilterModel when making API calls via getCombinedFilterModel
    setTypeFilterSelection(typeIds, 'LocationTypeId');
  }, [setTypeFilterSelection]);

  // Helper to determine if all location types are selected (for "All" checkbox visual state)
  const isAllLocationTypesSelected = useMemo(() => {
    return isAllTypesSelected(locationTypes, selectedLocationTypeIds);
  }, [locationTypes, selectedLocationTypeIds]);

  // Memoized type filter handler - prevents recreation on every render (performance optimization)
  const handleLocationTypeFilter = useMemo(() => createTypeFilterHandler({
    setTypeFilterSelection: applyLocationTypeFilters,
    typeFilterFieldName: 'LocationTypeId',
    allTypes: locationTypes,
    selectedTypeIds: selectedLocationTypeIds,
    setCurrentPage,
    allTypesValue: ALL_LOCATION_TYPES_VALUE,
  }), [applyLocationTypeFilters, locationTypes, selectedLocationTypeIds, setCurrentPage]);

  // Memoized callback for Create button click (performance optimization)
  const handleCreateButtonClick = useCallback(() => {
    router.push(paths.dashboard.locations.createLoc);
    handleClose();
  }, [router, handleClose]);

  // Memoized customGroupButtonProps (performance optimization)
  const customGroupButtonProps = useMemo(() => ({
    buttonText: 'Create',
    startIcon: faPlus,
    buttonVariant: 'contained' as const,
    onButtonClick: handleCreateButtonClick,
    menuItems: [
      {
        icon: faLocationPlus,
        title: 'Single Location',
        onClick: handleCreateButtonClick,
      },
      {
        icon: faMapLocationDot,
        title: 'Bulk Locations',
        onClick: handleClose,
      },
    ],
  }), [handleCreateButtonClick, handleClose]);

  // Memoized customChecklistButtonProps (performance optimization)
  const customChecklistButtonProps = useMemo(() => ({
    buttonText: 'Location Type',
    endIcon: faAngleDown,
    buttonColor: 'inherit' as const,
    buttonVariant: 'text' as const,
    // AUG-363: Multi-select dropdown state
    // Display names but use IDs for values
    multiSelectSelectedValues: selectedLocationTypeNames,
    allSelected: isAllLocationTypesSelected,
    menuItems: [
      {
        title: 'All',
        value: ALL_LOCATION_TYPES_VALUE,
        onClick: () => {
          handleLocationTypeFilter(ALL_LOCATION_TYPES_VALUE);
        },
      },
      ...locationTypes.map(type => ({
        title: type.name,
        value: type.name, // Display name for UI
        onClick: () => handleLocationTypeFilter(type.id), // Use ID for persistence
      })),
    ],
  }), [selectedLocationTypeNames, isAllLocationTypesSelected, locationTypes, handleLocationTypeFilter]);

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
          <div style={{ height: tabletSize ? 'calc(100dvh - 212px)' : 'calc(100dvh - 122px)' }}>
            <StyledDataGrid
              apiRef={apiRef}
              rows={customFilteredRows}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: any) => {
                handleDensityChange(newDensity as GridDensity);
              }}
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
              getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
              checkboxSelection
              checkboxSelectionVisibleOnly={showPagination ? checkboxSelectionVisibleOnly : false}
              paginationModel={paginationModel}
              onPaginationModelChange={handlePaginationModelChange}
              rowCount={totalCount}
              sortingMode='server'
              sortModel={sortModel}
              onSortModelChange={handleSortModelChange}
              filterMode='server'
              filterModel={gridFilterModel}
              onFilterModelChange={onFilterChange}
              loading={isLoadingLocations}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              pageSizeOptions={[100, 250, 500]}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'createdAt', sort: 'desc' }] },
                columns: {
                  columnVisibilityModel: columnVisibilityModel,
                },
                pinnedColumns: {
                  left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationCode', 'locationTypeName'],
                  right: ['Actions'],
                },
              }}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={(newModel: any) => {
                // Ensure Location ID and Type are always visible
                const updatedModel = {
                  ...newModel,
                  locationCode: true,
                  locationTypeName: true,
                };
                handleColumnVisibilityModelChange(updatedModel);
              }}
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: CustomNoResultOverlay,
                noResultsOverlay: CustomNoRowsOverlay({
                  text: 'No locations have been created yet. ',
                  description: 'Use the + Create button to create the first location in the system',
                }),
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
                  loadingState: loading || isFiltering,
                  RowSelectionModel: rowSelectionModel,
                  showFilterButton: true,
                  showCustomFilterButton: false,
                  onCustomFilterButtonClick,
                  appliedFilterCount, // Use memoized filter count here
                  isFiltering, // Pass filtering state to toolbar
                  pendingFilters, // Pass pending filters for visual feedback

                  // Search functionality props
                  showSearchBar: true,
                  searchPlaceholder: 'Search',
                  enableRealTimeFiltering: false,
                  onSearchSubmit: handleSearchSubmitDebounced,

                  showCustomGroupButton: true,
                  customGroupButtonProps: customGroupButtonProps,

                  resetFilters: clearFilters,
                  showCustomChecklistButton: true,
                  customChecklistButtonProps: customChecklistButtonProps,

                  onAllRowSelection: allRowSelectionModels,
                  allRowSelectionText: (
                    <>
                      All <strong>{selectedRows?.length}</strong> locations on this page are selected.
                    </>
                  ),
                  allRowSelectionButtonText: allRowSelectionButtonText,
                  allRowSelectionButtonVarint: 'text',
                  allRowSelectionButtonClick: handleAllRowSelectionButtonClick,
                  onTrashButtonClick: handleTrashButtonClick,
                  showExportButton: true,
                  onExportButtonClick: handleExportButtonClick,
                  exportButtonText: 'Export',
                  exportButtonIcon: faDownload,
                  exportAnchorEl: exportAnchorEl,
                  setExportAnchorEl: setExportAnchorEl,
                  openExportMenu: openExportMenu,
                  handleExportMenuClose: handleExportMenuClose,
                  csvOptions: csvOptions,
                  printOptions: printOptions,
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
              localeText={{
                filterPanelColumns: 'Columns',
                filterPanelOperator: 'Operator',
                filterPanelInputLabel: 'Value',
                filterPanelInputPlaceholder: 'Filter value',
                MuiTablePagination: {
                  labelDisplayedRows: ({ from, to, count }: any) =>
                    `${from.toLocaleString()}–${to.toLocaleString()} of ${count !== -1 ? count.toLocaleString() : `more than ${to.toLocaleString()}`}`,
                },
              }}
              rowSelectionModel={selectedRows}
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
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
          </div>
        </Card>
      ) : (
        // Layout for Maps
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
              height: 'calc(100dvh - 192px)',
              mt: 1,
            }}
          >
            <Box sx={{ width: '100%', height: '100%', overflow: 'hidden' }}>
              <Box sx={{ width: '100%', height: '100%' }}>
                {/* <LocationsMapBox locationData={locationData} /> */}
                <LocationsGoogleMap />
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
            <Scrollbar sx={{ maxHeight: batchDrawerWarning ? 'calc(100dvh - 206px)' : 'calc(100dvh - 122px)' }}>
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
                          height: 'calc(100dvh - 122px)',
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
            <div style={{ height: 'calc(100dvh - 115px)' }}>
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
