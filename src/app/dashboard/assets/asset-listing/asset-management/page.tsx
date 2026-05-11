'use client';

import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Autocomplete from '@mui/material/Autocomplete';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import SvgIcon from '@mui/material/SvgIcon';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { styled, useTheme } from '@mui/material/styles';
import React, { useEffect, ElementRef, useState, useCallback, useRef } from 'react';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'next/navigation';
import {
  GridColDef,
  useGridApiRef,
  GridRowSelectionModel,
  GridFilterModel,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridRenderEditCellParams,
  useGridApiContext,
  GridPaginationModel,
  getGridNumericOperators,
  GridFilterOperator,
} from '@mui/x-data-grid-pro';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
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
  faCartFlatbedBoxes,
  faCirclePlus,
  faFileImage,
  faDownload,
  faArrowsRotate,
} from '@fortawesome/pro-light-svg-icons';
import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useLoadingDelay, useDateTimeFormats, useFilterPanel } from '@/custom-hooks';
import useMediaQuery from '@mui/material/useMediaQuery';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { FileDropzone } from 'src/components/file-dropzone';
import CreationEditPage from 'src/app/dashboard/assets/asset-listing/asset-creation-edit/page';
import LightGallery from 'lightgallery/react';

// import styles
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-thumbnail.css';

// import plugins
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import type { InitDetail } from 'lightgallery/lg-events';
import type { File } from 'src/components/file-dropzone';
import { env } from '@/lib/utils/environment';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { locationRows } from 'src/app/dashboard/tickets/table-data/ticket-locations';
import NextLink from 'next/link';
import { Scrollbar } from 'src/components/scrollbar';
import { faFlag, faFlagPennant } from '@fortawesome/pro-solid-svg-icons';
import { useDialog } from 'src/lib/hooks/use-dialog';
import AdvancedFiltersPanel, {
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { TicketsEdit } from 'src/app/dashboard/tickets/tickets-edit-drawer/customTicketsEdit';
import { useMemo } from 'react';
import LoadingButton from '@mui/lab/LoadingButton';
import { BulkCreationDrawer } from './asset-bulk-creation/customBulkCreation';
import { SelectMultipleLocationDrawer } from 'src/app/dashboard/tickets/tickets-select-multi-location-drawer/selectMultiLocationsDrawer';
import { rows } from 'src/app/dashboard/assets/asset-listing/asset-management/table-data/assets-data';
import AssetsAssignDrawer from 'src/app/dashboard/locations/location-details/[id]/[locationCode]/assets/assets-assign-drawer';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import { bytesToSize } from 'src/lib/utils/bytes-to-size';
import { FileIcon } from 'src/components/file-icon';
import { TaskRow } from './asset-bulk-creation/customBulkCreation';
import { assetsMainApi } from 'src/app/api/assets';
import { assetTypesApi } from 'src/app/api/assets/asset-types';
import { AssetGridItem, GetAssetsGridRequest, GetGridFilterOptionsResponse, FilterModel as AssetFilterModel, SortModel as AssetSortModel } from '@/types/assets';
import { AssetType } from '@/types/asset-types';
import { GridLogicOperator } from '@mui/x-data-grid-pro';
import type { GridRenderCellParams, GridRowClassNameParams } from '@mui/x-data-grid-premium';
import type { GridRowParams } from '@mui/x-data-grid-pro';
import { formatExportTimestamp } from 'src/custom-components/reusable-functions/functions';
import {
  downloadFileFromBase64,
  downloadFileFromBlob,
  createDownloadProgressTracker,
  createPreparingProgressTracker,
} from '@/lib/utils/helpers';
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

// ==========================================
// TYPE DEFINITIONS
// ==========================================

/** File interface with optional path property for file uploads */
interface FileWithPath extends File {
  path?: string;
}

/** Tracks which cells in the data grid have been edited */
interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

/** Parameters for grid cell operations */
interface Params {
  id: string | number;
  field: string;
}

/** Filter state structure for asset filtering */
type AppliedFilters = {
  location: string[];
  serialized: string[];
  status: string[];
  verificationStatus: string[];
  category: string[];
  manufacturer: string[];
  inTransit: string[];
  creationSource: string[];
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/** Normalizes category names by removing spaces and converting to lowercase */
const normalizeCategoryName = (categoryName: string): string => {
  return categoryName
    .replace(/\s+/g, '') // Remove spaces
    .replace(/^./, str => str.toLowerCase()); // Make the first character lowercase
};

/** Escapes unsafe characters for HTML string interpolation */
const escapeHtml = (value: string): string => {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
};

// ==========================================
// MAIN COMPONENT
// ==========================================

/**
 * ============================================
 * ASSET MANAGEMENT PAGE
 * ============================================
 *
 * This page provides comprehensive asset management functionality including
 * grid display, creation, deletion, and filtering.
 *
 * KEY FEATURES:
 * -------------
 * 1. Server-Side Data Grid
 *    - Pagination (100 items per page)
 *    - Sorting (click column headers)
 *    - Filtering (via filter panel)
 *    - Search (triggered on Enter key press)
 *
 * 2. Asset Creation
 *    - Single asset creation via drawer form
 *    - Bulk asset creation via Excel upload
 *    - Form validation and error handling
 *
 * 3. Asset Deletion
 *    - Single asset delete (via row menu)
 *    - Bulk delete (select multiple rows)
 *    - Confirmation dialogs
 *
 * 4. Asset Movement
 *    - Create movement requests
 *    - Track logistics and assignments
 *
 * API INTEGRATION:
 * ----------------
 * - POST /api/v1/assets/grid - Fetch paginated assets
 * - POST /api/v1/assets - Create new asset
 * - DELETE /api/v1/assets/:id - Delete single asset
 * - POST /api/v1/assets/bulk-delete - Delete multiple assets
 *
 * STATE MANAGEMENT:
 * -----------------
 * - Uses local React state for UI and form data
 * - AbortController for request cancellation
 * - Debounced filters (500ms delay) to reduce API calls
 * - Search triggered only on Enter key (not real-time)
 *
 * PERFORMANCE OPTIMIZATIONS:
 * --------------------------
 * - Server-side pagination (only fetch current page)
 * - Debounced filter changes
 * - Request cancellation on unmount/new requests
 * - Memoized filter count calculation
 */
const Page = () => {
  // ========== Hooks ==========
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const AssetAssignDialog = useDialog();
  const apiRef = useGridApiRef();

  // ========== Responsive Breakpoints ==========
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const macSizeDown = useMediaQuery(theme.breakpoints.down(1601));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));

  // ========== Feature Flags & Configuration ==========
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  const loading = useLoadingDelay(1000);
  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();

  // ========== Dialog & Menu States ==========
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const [isDeleteAsset, setDeleteAsset] = useState(false);
  const [selectedAssetIdForDelete, setSelectedAssetIdForDelete] = useState<string | null>(null);
  const [isOpen, setOpen] = useState<boolean>(false);
  const [isBulkDiscardDialogOpen, setBulkDiscardDialogOpen] = useState(false);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [bulkFormReset, setBulkFormReset] = useState<boolean>(false);

  // ========== Grid Configuration States ==========
  const {
    openAdvanceFilters,
    isDocktToLeft,
    advancedFiltersPanelRef,
    filterButtonEl, setFilterButtonEl,
    columnsButtonEl, setColumnsButtonEl,
    isFilterActive, setFilterActive,
    onCustomFilterButtonClick,
    handleCloseAdvanceFilters,
    handleDockChange,
  } = useFilterPanel();
  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null);
  const openExportMenu = Boolean(exportAnchorEl);
  const showPagination = true; // Always show pagination in server-side mode

  // Current filter selections
  const [location, setLocation] = useState<filterHeaderType[]>([]);
  const [serialized, setSerialized] = useState<filterHeaderType[]>([]);
  const [status, setStatus] = useState<filterHeaderType[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<filterHeaderType[]>([]);
  const [category, setCategory] = useState<filterHeaderType[]>([]);
  const [manufacturer, setManufacturer] = useState<filterHeaderType[]>([]);
  const [inTransit, setInTransit] = useState<filterHeaderType[]>([]);
  const [creationSource, setCreationSource] = useState<filterHeaderType[]>([]);

  // Selected dropdown values for multi-select filters
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[];
  }>({
    Location: [],
  });

  // Initial filter values (for reset functionality)
  const [initialLocation, setInitialLocation] = useState<filterHeaderType[]>([]);
  const [initialSerialized, setInitialSerialized] = useState<filterHeaderType[]>([]);
  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);
  const [initialVerificationStatus, setInitialVerificationStatus] = useState<filterHeaderType[]>([]);
  const [initialCategory, setInitialCategory] = useState<filterHeaderType[]>([]);
  const [initialManufacturer, setInitialManufacturer] = useState<filterHeaderType[]>([]);
  const [initialInTransit, setInitialInTransit] = useState<filterHeaderType[]>([]);
  const [initialCreationSource, setInitialCreationSource] = useState<filterHeaderType[]>([]);

  // ========== Dialog States ==========
  const [isSuccessDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
  const [isAssetCreationDrawerOpen, setAssetCreationDrawerOpen] = useState<boolean>(false);
  const [selectedAssetIdForEdit, setSelectedAssetIdForEdit] = useState<string | null>(null);

  // ========== Light Gallery States ==========
  const lightGallery = useRef<any>(null);
  const [selectedAssetIdForGallery, setSelectedAssetIdForGallery] = useState<string | null>(null);
  const onInitLightGallery = useCallback((detail: InitDetail) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);
  const [isCancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);
  const [isProceed, setIsProceed] = useState<boolean>(false); // For move request flow

  const [selectedProject, setSelectedProject] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string[]>([]);
  const [serializedValue, setSerializedValue] = useState(null);
  const [partSelected, setPartSelected] = useState(null);
  const [partNameSelected, setPartNameSelected] = useState(null);
  const [domainNameSelected, setDomainNameSelected] = useState(null);
  const [manufacturerValue, setManufacturerValue] = useState(''); // Default manufacturer
  const [description, setDescription] = useState('');
  const [assetLabel, setAssetLabel] = useState(null);
  const [manufacturerList, setManufacturerList] = useState<any[]>([]);
  const [newManufacturerName, setNewManufacturerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(''); // State for phone number

  const [isMoveRequestSuccessDialogOpen, setMoveRequestSuccessDialogOpen] = useState<boolean>(false);
  const [isMoveRequestCancelDialogOpen, setMoveRequestCancelDialogOpen] = useState<boolean>(false);

  const [selectedMoveRequestForm, setSelectedMoveRequestForm] = useState<string[]>([]);
  const [assigneeCount, setAssigneeCount] = useState<any | null>([]);
  const [reasonForMovement, setReasonForMovement] = useState('');
  const [logisticsProviderList, setLogisticsProviderList] = useState<any[]>([]);
  const [newLogisticsProviderName, setNewLogisticsProviderName] = useState('');
  const [logisticsProviderValue, setLogisticsProviderValue] = useState(''); // Default manufacturer
  const [phoneNumberLogisticsProvider, setPhoneNumberLogisticsProvider] = useState(''); // State for phone number
  const [selectedDate, setSelectedDate] = useState<any>(null);

  // Additional dropdown lists populated from API
  const [partList, setPartList] = useState<any[]>([]);
  const [partNameList, setPartNameList] = useState<any[]>([]);
  const [serializedList, setSerializedList] = useState<any[]>([]);
  // const [domainList, setDomainList] = useState<any[]>([]);
  // const [assetLabelList, setAssetLabelList] = useState<any[]>([]);
  const [categoryList, setCategoryList] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [locationList, setLocationList] = useState<any[]>([]);

  // const isManufacturerEnabled = partSelected && partNameSelected;
  // const isAutoGenerated = serializedValue === 'Auto-generate';
  // const isNo = serializedValue === 'No';
  const maxLength = 500;
  const isAddButtonDisabled = !newManufacturerName.trim() || !phoneNumber.trim();
  const isLogisticsProviderAddButtonDisabled = !newLogisticsProviderName.trim() || !phoneNumberLogisticsProvider.trim();
  const [touchedFields, setTouchedFields] = useState({
    name: false,
    phoneNumber: false,
  }); // Track if fields are touched
  // const partNamefileInputRef = useRef<HTMLInputElement | null>(null);
  // const partNumberfileInputRef = useRef<HTMLInputElement | null>(null);
  // const serialNumberfileInputRef = useRef<HTMLInputElement | null>(null);
  // const [filterCategories, setFilterCategories] = useState<FilterCategoryMapping[]>([]);
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    location: [],
    serialized: [],
    status: [],
    verificationStatus: [],
    category: [],
    manufacturer: [],
    inTransit: [],
    creationSource: [],
  });

  // API-related state variables
  const [assetsData, setAssetsData] = useState<AssetGridItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoadingAssets, setIsLoadingAssets] = useState<boolean>(true);
  const [gridFilterOptions, setGridFilterOptions] = useState<GetGridFilterOptionsResponse | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(100);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);
  const exportPollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPageAliveRef = useRef(true);

  // Asset Types state for quick filter dropdown
  const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
  const [isLoadingAssetTypes, setIsLoadingAssetTypes] = useState<boolean>(true);

  const dynamicEl = useMemo(
    () =>
      assetsData
        .filter((item: AssetGridItem) => item.thumbnailUrl && (!selectedAssetIdForGallery || item.id === selectedAssetIdForGallery))
        .map((item: AssetGridItem) => ({
          src: `${env.api().baseUrl}${item.thumbnailUrl}`,
          thumb: `${env.api().baseUrl}${item.thumbnailUrl}`,
          subHtml: `<div><h4>${escapeHtml(item.partName || 'Asset')}</h4><p>${escapeHtml(item.partNumber || '')}</p></div>`,
          id: item.id,
        })),
    [assetsData, selectedAssetIdForGallery]
  );

  // Setup custom download handler for LightGallery
  useEffect(() => {
    if (lightGallery.current && lightGallery.current.outer) {
      // Get the actual DOM element (outer might be a jQuery object)
      const outerElement = lightGallery.current.outer.get ? lightGallery.current.outer.get(0) : lightGallery.current.outer;
      const downloadButton = outerElement?.querySelector('.lg-download');

      if (downloadButton) {
        const handleDownloadClick = (e: Event) => {
          e.preventDefault();
          e.stopPropagation();

          // Find the asset using selectedAssetIdForGallery or fall back to current index logic
          let asset;
          if (selectedAssetIdForGallery) {
            asset = assetsData.find((asset: AssetGridItem) => asset.id === selectedAssetIdForGallery);
          } else {
            const currentIndex = lightGallery.current.index;
            const filteredAssets = assetsData.filter((asset: AssetGridItem) => asset.thumbnailUrl);
            asset = filteredAssets[currentIndex];
          }

          if (!asset) {
            console.error('Asset not found');
            return;
          }

          const filename = asset.firstImageFileName || asset.firstImageObjectName || asset.partName || 'asset-image';
          const finalFilename = filename.includes('.') ? filename : `${filename}.jpg`;
          const url = `${env.api().baseUrl}${asset.thumbnailUrl}`;

          // Create a temporary anchor element to trigger download
          fetch(url)
            .then(response => response.blob())
            .then(blob => {
              const blobUrl = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = blobUrl;
              link.download = finalFilename;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              window.URL.revokeObjectURL(blobUrl);
            })
            .catch(err => console.error('Download failed:', err));
        };

        downloadButton.addEventListener('click', handleDownloadClick);

        return () => {
          downloadButton.removeEventListener('click', handleDownloadClick);
        };
      }
    }
  }, [assetsData, selectedAssetIdForGallery]);

  useEffect(() => {
    return () => {
      isPageAliveRef.current = false;
      if (exportPollTimeoutRef.current) {
        clearTimeout(exportPollTimeoutRef.current);
      }
    };
  }, []);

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
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue(prevValues => ({
      ...prevValues,
      [categoryName]: newValue, // Update the selectedValue for the specific category
    }));
  };
  // Mapping column header names to corresponding data and state setters
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    Location: {
      name: 'Location',
      items: location,
      onChange: setLocation,
      isExpanded: true,
      selectedDropdownValue: selectedDropdownValue['Location'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Location'), // Use the generic handler
      fieldType: 'dropdown',
    },
    Serialized: {
      name: 'Serialized',
      items: serialized,
      onChange: setSerialized,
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
    // 'Verification Status': {
    //   name: 'Verification Status',
    //   items: verificationStatus,
    //   onChange: setVerificationStatus,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    Type: {
      name: 'Type',
      items: category,
      onChange: setCategory,
      isExpanded: true,
      fieldType: 'text',
    },
    Manufacturer: {
      name: 'Manufacturer',
      items: manufacturer,
      onChange: setManufacturer,
      isExpanded: true,
      fieldType: 'text',
    },
    'In-Transit': {
      name: 'In Transit',
      items: inTransit,
      onChange: setInTransit,
      isExpanded: true,
      fieldType: 'text',
    },
    'Creation Source': {
      name: 'Creation Source',
      items: creationSource,
      onChange: setCreationSource,
      isExpanded: true,
      fieldType: 'text',
    },
  };

  // ==========================================
  // API FUNCTIONS
  // ==========================================

  /**
   * Fetches grid filter options from the API
   * This includes column configurations and available filter operators
   */
  const fetchGridFilterOptions = async () => {
    try {
      const response = await assetsMainApi.getGridFilterOptions();
      console.log('Grid filter options response:', response);
      setGridFilterOptions(response);

      // Helper function to populate dropdown list from column
      const populateDropdownFromColumn = (
        fieldNames: string[],
        setter: (data: Array<{ id: number; name: string; value: string }>) => void
      ) => {
        for (const fieldName of fieldNames) {
          const column = response.columns?.find(col => col.field === fieldName || col.filterField === fieldName);
          if (column?.filterOptions && column.filterOptions.length > 0) {
            const options = column.filterOptions.map((opt, index) => ({
              id: index,
              name: opt.label,
              value: opt.value,
            }));
            setter(options);
            break; // Found it, no need to check other field names
          }
        }
      };

      // Populate dropdown lists from filter options
      if (response.columns) {
        populateDropdownFromColumn(['manufacturer', 'manufacturerName'], setManufacturerList);
        populateDropdownFromColumn(['category', 'assetTypeName'], setCategoryList);
        populateDropdownFromColumn(['partNumber', 'part'], setPartList);
        populateDropdownFromColumn(['partName'], setPartNameList);
        populateDropdownFromColumn(['serialized', 'serializedTypeName'], setSerializedList);
        // Note: users and logistics providers might come from different endpoints
        // For now, initialize with empty arrays - they can be populated from other APIs if needed
      }

      // Helper function to populate filter category items from column filterOptions
      const populateFilterItemsFromColumn = (
        fieldNames: string[],
        setter: React.Dispatch<React.SetStateAction<filterHeaderType[]>>,
        initialSetter?: React.Dispatch<React.SetStateAction<filterHeaderType[]>>
      ) => {
        for (const fieldName of fieldNames) {
          const column = response.columns?.find(
            col => col.field?.toLowerCase() === fieldName.toLowerCase() || col.filterField?.toLowerCase() === fieldName.toLowerCase()
          );
          if (column?.filterOptions && column.filterOptions.length > 0) {
            const items: filterHeaderType[] = column.filterOptions.map((opt, index) => ({
              id: index,
              label: opt.label,
              checked: false,
            }));
            setter(items);
            if (initialSetter) {
              initialSetter(items);
            }
            break; // Found it, no need to check other field names
          }
        }
      };

      // Populate filter category items from API response
      if (response.columns) {
        // Location filter - mapped from LocationCode column
        populateFilterItemsFromColumn(['LocationCode', 'locationCode'], setLocation, setInitialLocation);

        // Status filter - mapped from CurrentStatusName column
        populateFilterItemsFromColumn(['CurrentStatusName', 'currentStatusName'], setStatus, setInitialStatus);

        // Category filter - mapped from AssetTypeName column
        populateFilterItemsFromColumn(['AssetTypeName', 'assetTypeName'], setCategory, setInitialCategory);

        // Serialized filter - mapped from SerializedTypeName column
        populateFilterItemsFromColumn(['SerializedTypeName', 'serializedTypeName'], setSerialized, setInitialSerialized);

        // Manufacturer filter - mapped from ManufacturerName column
        populateFilterItemsFromColumn(['ManufacturerName', 'manufacturerName'], setManufacturer, setInitialManufacturer);
      }
    } catch (error) {
      console.error('Error fetching filter options:', error);
      showSnackbar('error', 'Failed to load filter options');
    }
  };

  /**
   * Fetches all asset types from the API for the quick filter dropdown
   */
  const fetchAssetTypes = async () => {
    try {
      setIsLoadingAssetTypes(true);
      const response = await assetTypesApi.getAllAssetTypes();
      console.log('Asset types response:', response);
      setAssetTypes(response);
    } catch (error) {
      console.error('Error fetching asset types:', error);
      setAssetTypes([]);
    } finally {
      setIsLoadingAssetTypes(false);
    }
  };

  // Mapping from local column field names to API field names
  const localToApiFieldMap: { [key: string]: string } = {
    partName: 'PartName',
    partNumber: 'PartNumber',
    location: 'LocationCode',
    serialNo: 'SerialNumber',
    category: 'AssetTypeName',
    manufacturer: 'ManufacturerName',
    serialized: 'SerializedTypeName',
    assetId: 'AssetId',
    quantity: 'Quantity',
    description: 'Description',
    status: 'CurrentStatusName',
    serialNumber: 'SerialNumber',
    AssetTypeId: 'AssetTypeId',
    createdAt: 'CreatedAt',
    updatedAt: 'UpdatedAt',
  };

  // Helper function to get API field name from column field
  // This must be defined before the hook call since it's used as a converter
  const getApiFieldName = useCallback((columnField: string): string => {
    // First check the local to API mapping
    const mappedField = localToApiFieldMap[columnField];
    if (mappedField) {
      const filterData = gridFilterOptions?.columns?.find(col => col.field === mappedField);
      return filterData?.filterField || mappedField;
    }

    // Fallback to utility function
    return getApiFieldNameUtil(gridFilterOptions, columnField);
  }, [gridFilterOptions]);

  // Function to convert API field names back to grid column field names
  // This is used when loading persisted state to convert API field names back to grid field names
  const getGridFieldName = useCallback((apiField: string): string => {
    // First check reverse mapping
    const reverseMap: { [key: string]: string } = {};
    Object.entries(localToApiFieldMap).forEach(([gridField, apiFieldName]) => {
      reverseMap[apiFieldName] = gridField;
    });

    if (reverseMap[apiField]) {
      return reverseMap[apiField];
    }

    // Fallback to utility function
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
  } = usePersistentDataGridState(DataGridId.AssetsList, {
    enableTypeFilterPersistence: true,
    typeFilterFieldName: 'AssetTypeId',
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

  // Asset Type quick filter (AUG-363 - multi-select support) - use generic typeFilterSelection from hook
  // typeFilterSelection stores filter items, extract IDs for use
  const selectedAssetTypeIds = extractTypeFilterIds(typeFilterSelection);
  
  // Create a stable string representation for dependency tracking
  const selectedAssetTypeIdsKey = useMemo(() => {
    return createTypeFilterIdsKey(selectedAssetTypeIds);
  }, [selectedAssetTypeIds]);

  // Helper function to get filter options for a column (similar to tickets page)
  const getFilterOptions = useCallback((fieldName: string) => {
    return getFilterOptionsUtil(gridFilterOptions, fieldName);
  }, [gridFilterOptions]);

  // Helper function to get API value from filter options
  const getApiValue = useCallback((columnField: string, itemValue: string): string => {
    // First check the local to API mapping
    const mappedField = localToApiFieldMap[columnField];
    const searchField = mappedField || columnField;

    // Use utility function with the mapped field
    return getApiValueUtil(gridFilterOptions, searchField, itemValue);
  }, [gridFilterOptions]);

  // Convert MUI Grid filter to API filter format
  const convertGridFilterToApiFilter = useCallback((gridFilter: GridFilterModel): AssetFilterModel => {
    return convertGridFilterToApiFilterUtil(gridFilter, getApiFieldName, getApiValue) as AssetFilterModel;
  }, [getApiFieldName, getApiValue]);

  // Convert MUI Grid sort model to API sort model format (map local field names to API field names)
  const convertSortModelToApi = (gridSortModel: Array<{ field: string; sort?: string | null }>): AssetSortModel[] => {
    return gridSortModel
      .filter((sortItem): sortItem is { field: string; sort: string } => Boolean(sortItem.sort))
      .map(sortItem => ({
        field: localToApiFieldMap[sortItem.field] || sortItem.field,
        sort: sortItem.sort,
      }));
  };

  /**
   * Fetches assets data from the API with server-side pagination, sorting, and filtering
   *
   * Features:
   * - Cancels pending requests using AbortController
   * - Supports server-side pagination (page/pageSize)
   * - Supports sorting (sortModel)
   * - Supports filtering (filterModel with And/Or operators)
   * - Supports search (searchQuery)
   * - Maps API response to grid format
   *
   * @param request - Contains page, pageSize, sortModel, filterModel, searchQuery
   */
  const fetchAssetsData = async (request: GetAssetsGridRequest) => {
    // Cancel any pending request to avoid race conditions
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller for this request
    const currentController = new AbortController();
    abortControllerRef.current = currentController;

    try {
      setIsLoadingAssets(true);

      // Add global search to request if present
      const requestWithSearch = {
        ...request,
        globalSearch: searchQuery || undefined,
      };

      const response = await assetsMainApi.getAssetsGrid(requestWithSearch);

      // Only update state if this request wasn't cancelled
      if (!currentController.signal.aborted) {
        // Map API response fields to match local interface
        const mappedData = (response.data || []).map(item => ({
          ...item,
          location: item.locationCode,
          serialized: item.serializedTypeName,
          status: item.currentStatusName,
          category: item.assetTypeName,
          manufacturer: item.manufacturerName,
          serialNo: item.serialNumber,
          // Map inTransit based on your business logic - you may need to adjust this
          inTransit: 'No', // Default value - update based on actual API field if available
          creationSource: '', // Update based on actual API field if available
        }));

        setAssetsData(mappedData);
        setTotalCount(response.totalCount || 0);
        setIsLoadingAssets(false);
      }
    } catch (error: unknown) {
      if (!currentController.signal.aborted) {
        console.error('Error fetching assets data:', error);
        showSnackbar('error', 'Failed to load assets');
        setIsLoadingAssets(false);
      }
    }
  };

  // Memoize customFilteredRows to avoid unnecessary recalculations
  // Use only API data - no fallback to static rows to prevent showing dummy data
  const customFilteredRows = useMemo(() => {
    const dataSource = assetsData;

    return dataSource.filter(row => {
      let matches = true;

      if (appliedFilters?.serialized?.length > 0) {
        matches = matches && appliedFilters.serialized.some(type => row.serialized?.includes(type));
      }

      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status.some(status => row.status === status);
      }

      // if (appliedFilters?.verificationStatus?.length > 0) {
      //   matches =
      //     matches && appliedFilters.verificationStatus.some((status) => row.verificationStatus === status);
      // }

      if (appliedFilters?.category?.length > 0) {
        matches = matches && appliedFilters.category.some(category => row.category === category);
      }

      if (appliedFilters?.manufacturer?.length > 0) {
        matches = matches && appliedFilters.manufacturer.some(manufacturer => row.manufacturer === manufacturer);
      }

      if (appliedFilters?.inTransit?.length > 0) {
        matches =
          matches &&
          appliedFilters.inTransit.some(inTransit => {
            if (inTransit === 'No') {
              return row.inTransit === 'No'; // Match 'No' when 'No' is selected
            } else if (inTransit === 'Yes') {
              return row.inTransit !== 'No'; // Match non-'No' when 'Yes' is selected
            }
            return false; // In case of unexpected values, return false
          });
      }

      if (appliedFilters?.creationSource?.length > 0) {
        matches = matches && appliedFilters.creationSource.some(source => row.creationSource === source);
      }

      if (appliedFilters?.location?.length > 0) {
        matches = matches && appliedFilters.location.some(location => row.location === location);
      }

      return matches;
    });
  }, [appliedFilters, assetsData]); // Memoize to avoid recomputation unless assetsData or appliedFilters change

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      location: [],
      serialized: [],
      status: [],
      verificationStatus: [],
      category: [],
      manufacturer: [],
      inTransit: [],
      creationSource: [],
    });

    // Reset filters to their initial state
    setLocation(initialLocation);
    setSerialized(initialSerialized);
    setStatus(initialStatus);
    setVerificationStatus(initialVerificationStatus);
    setCategory(initialCategory);
    setManufacturer(initialManufacturer);
    setInTransit(initialInTransit);
    setCreationSource(initialCreationSource);

    console.log('advancedFiltersPanelRef ', advancedFiltersPanelRef.current);

    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      // Call handleClearAll from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.handleClearAll();
    }
  };

  // Memoize applied filter count to avoid unnecessary re-renders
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

  // ==========================================
  // EVENT HANDLERS
  // ==========================================

  /**
   * Creates a filter model for asset type filtering
   * @param assetTypeId - The asset type ID to filter by
   */
  const getFilterModelForAssetType = (assetTypeId: string): GridFilterModel => {
    return {
      items: [{ field: 'AssetTypeId', operator: 'is', value: assetTypeId }],
      logicOperator: GridLogicOperator.And,
    };
  };

  /**
   * Handles asset type filter selection from the dropdown
   * @param assetTypeId - The selected asset type ID
   */
  // AUG-363: Asset Type multi-select quick filter helpers
  const ALL_ASSET_TYPES_VALUE = 'All';

  // Helper to determine if all asset types are selected (for "All" checkbox visual state)
  const isAllAssetTypesSelected = useMemo(() => {
    return isAllTypesSelected(assetTypes, selectedAssetTypeIds);
  }, [assetTypes, selectedAssetTypeIds]);

  const handleAssetTypeFilter = createTypeFilterHandler({
    setTypeFilterSelection,
    typeFilterFieldName: 'AssetTypeId',
    allTypes: assetTypes || [],
    selectedTypeIds: selectedAssetTypeIds,
    setCurrentPage,
    allTypesValue: ALL_ASSET_TYPES_VALUE,
  });



  /** Closes success dialog after asset creation */
  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false);
  };

  /** Closes cancel/discard confirmation dialogs */
  const handleCancelDialogClose = () => {
    setBulkDiscardDialogOpen(false);
    setCancelDialogOpen(false);
  };

  /** Closes move request success dialog */
  const handleMoveRequestSuccessDialogClose = () => {
    setMoveRequestSuccessDialogOpen(false);
  };

  /** Closes move request cancel dialog */
  const handleMoveRequestCancelDialogClose = () => {
    setMoveRequestCancelDialogOpen(false);
  };


  /**
   * Handles row action button click (three-dot menu)
   * - Sets the anchor element for the menu
   * - Stores the asset ID for delete operations
   * - Stores the asset ID for edit operations
   * - Adds hover class to the row for visual feedback
   */
  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number | string, assetId?: string) => {
    setAnchorProjectBtn(event.currentTarget);
    setSelectedAssetIdForDelete(String(rowId));
    if (assetId) {
      setSelectedAssetIdForEdit(rowId as string);
    }
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  /** Closes the row action menu and removes hover state */
  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  /** Opens a dialog */
  const handleOpen = () => {
    setOpen(true);
  };

  /** Closes a dialog */
  const handleDialogClose = () => {
    setOpen(false);
  };

  /**
   * Handles asset deletion - supports both single and bulk delete
   *
   * Process:
   * 1. Check if multiple rows are selected (bulk delete) or single asset
   * 2. Call appropriate API endpoint
   * 3. Show success message
   * 4. Close dialog and clear selection
   * 5. Refresh the grid with current filters/sort/page
   */
  const handleDeleteAssets = async () => {
    try {
      // Check if it's a bulk delete (multiple selections) or single delete
      if (mainGridSelectedRows.length > 0) {
        // Bulk delete
        const assetIds = mainGridSelectedRows.map(id => String(id));
        await assetsMainApi.bulkDeleteAssets({ assetIds });
        showSnackbar('success', `${assetIds.length} asset(s) deleted successfully.`);

        // Clear selection
        setMainGridSelectedRows([]);
      } else if (selectedAssetIdForDelete) {
        // Single delete
        await assetsMainApi.deleteAsset(selectedAssetIdForDelete);
        showSnackbar('success', 'Asset deleted successfully.');
      }

      // Close dialog and refresh data
      setDeleteAsset(false);
      setSelectedAssetIdForDelete(null);

      // Refresh the grid data with separated filter models
      const { filterModel, globalFilterModel } = createSeparatedFilterModels(
        gridFilterModel,
        typeFilterSelection,
        getApiFieldName,
        getApiValue
      );
      await fetchAssetsData({
        page: currentPage,
        pageSize: pageSize,
        sortModel: convertSortModelToApi(sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }]),
        filterModel,
        globalFilterModel,
      });
    } catch (error) {
      console.error('Error deleting asset(s):', error);
      showSnackbar('error', 'Failed to delete asset(s). Please try again.');
      setDeleteAsset(false);
      setSelectedAssetIdForDelete(null);
    }
  };

  // const moveRequestCreateDrawerClose = () => {
  //   setIsProceed(false);
  // };
  const moveRequestCreateDrawerCloseByMistake = () => {
    setMoveRequestCancelDialogOpen(true);
  };

  // Custom numeric filter operators with proper labels (display label) and values (sent to API)
  const numericFilterOperators: GridFilterOperator[] = getGridNumericOperators().map(operator => {
    const labelMap: Record<string, string> = {
      '=': 'Equals',
      '!=': 'Not equals',
      '>': 'Greater than',
      '>=': 'Greater than or equal',
      '<': 'Less than',
      '<=': 'Less than or equal',
      isEmpty: 'Is empty',
      isNotEmpty: 'Is not empty',
    };
    return {
      ...operator,
      label: labelMap[operator.value] || operator.label,
    };
  });

  // Export functionality
  const handleExport = async (format: 'Export' | 'Print' = 'Export') => {
    try {
      // Generate filename with timestamp
      const timestamp = formatExportTimestamp();
      const fileName = `Asset Register Export - ${timestamp}`;

      // Export based on selected format
      if (format === 'Export') {
        // Check if there are no assets to export
        if (totalCount === 0) {
          showSnackbar('info', 'No assets available to export.');
          return;
        }

        // Mapping from grid field names to API column names (camelCase)
        const gridToApiColumnMap: { [key: string]: string } = {
          partName: 'partName',
          partNumber: 'partNumber',
          location: 'locationCode',
          serialNo: 'serialNumber',
          category: 'assetTypeName',
          status: 'currentStatusName',
          manufacturer: 'manufacturerName',
          serialized: 'serializedTypeName',
          assetId: 'assetId',
          quantity: 'quantity',
          description: 'description',
        };

        // Get visible columns in display order and map to API column names
        const visibleColumns = (apiRef.current?.getVisibleColumns() || [])
          .filter(col => {
            // Filter out internal columns (checkbox, actions, icons, etc.)
            if (col.field === '__check__' || col.field === 'Actions' || col.field === 'icons' || col.field === 'Asset Image' || col.field === 'ticket') {
              return false;
            }
            return true;
          })
          .map(col => {
            // Map grid field name to API column name
            return gridToApiColumnMap[col.field] || col.field;
          })
          .filter(Boolean); // Remove any undefined/null fields

        // Prepare separated filter models (column filters + global filters)
        const { filterModel: baseFilterModel, globalFilterModel } = createSeparatedFilterModels(
          gridFilterModel,
          typeFilterSelection,
          getApiFieldName,
          getApiValue
        );
        let finalFilterModel: AssetFilterModel = {
          items: [...(baseFilterModel.items || [])],
          linkOperator: baseFilterModel.linkOperator || 'And',
        };

        // Add selected row IDs filter if any rows are selected
        if (mainGridSelectedRows && mainGridSelectedRows.length > 0) {
          const selectedRowFilter = {
            field: 'Id',
            operator: 'isAnyOf',
            value: mainGridSelectedRows as string[],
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
        const exportResponse = await assetsMainApi.exportAssetsGrid(exportRequest);

        if (exportResponse.jobId) {
          // Handle async export with job polling
          const response = await pollExportJobStatus(exportResponse.jobId, fileName);
          console.log('🔄 Export response:', response);
        } else {
          // Handle sync export (direct file download)
          if (exportResponse.fileContents) {
            try {
              downloadFileFromBase64(
                exportResponse.fileContents,
                exportResponse.fileName || fileName,
                exportResponse.contentType || 'application/octet-stream'
              );
              showSnackbar('success', 'Asset register exported successfully.');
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
    if (exportPollTimeoutRef.current) {
      clearTimeout(exportPollTimeoutRef.current);
      exportPollTimeoutRef.current = null;
    }

    // Start the preparing progress tracker to show periodic messages during export preparation
    const preparingTracker = createPreparingProgressTracker(
      showSnackbar,
      'Preparing your export… this may take a few seconds.'
    );
    preparingTracker.start();

    const poll = async () => {
      if (!isPageAliveRef.current) {
        preparingTracker.stop();
        return;
      }

      try {
        attempts++;
        const statusResponse = await assetsMainApi.pollExportStatus(jobId);

        if (statusResponse.status === 'completed') {
          if (exportPollTimeoutRef.current) {
            clearTimeout(exportPollTimeoutRef.current);
            exportPollTimeoutRef.current = null;
          }
          // Stop the preparing tracker since export is now complete
          preparingTracker.stop();

          // Download the completed file
          // Set up periodic progress messages during download
          const progressTracker = createDownloadProgressTracker(showSnackbar);
          progressTracker.start();

          try {
            const fileBlob = await assetsMainApi.downloadExportFile(jobId);

            // Stop the progress tracker once download completes
            progressTracker.stop();

            try {
              downloadFileFromBlob(fileBlob, fileName);
              showSnackbar('success', 'Asset register exported successfully.');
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
          if (exportPollTimeoutRef.current) {
            clearTimeout(exportPollTimeoutRef.current);
            exportPollTimeoutRef.current = null;
          }
          // Stop the preparing tracker on failure
          preparingTracker.stop();
          showSnackbar('error', "We couldn't complete the export. Please try again.");
        } else if (
          (statusResponse.status === 'queued' || statusResponse.status === 'processing') &&
          attempts < maxAttempts
        ) {
          // Continue polling - the preparing tracker will show periodic messages
          exportPollTimeoutRef.current = setTimeout(poll, 2000); // Poll every 2 seconds
        } else if (attempts >= maxAttempts) {
          if (exportPollTimeoutRef.current) {
            clearTimeout(exportPollTimeoutRef.current);
            exportPollTimeoutRef.current = null;
          }
          // Stop the preparing tracker on timeout
          preparingTracker.stop();
          showSnackbar('error', "We couldn't complete the export. Please try again.");
        }
      } catch (error) {
        if (exportPollTimeoutRef.current) {
          clearTimeout(exportPollTimeoutRef.current);
          exportPollTimeoutRef.current = null;
        }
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

  const columns: GridColDef[] = useMemo(() => [
    {
      field: 'icons',
      headerName: '',
      width: 50,
      sortable: false,
      hideable: false,
      filterable: false,
      editable: false,
      disableColumnMenu: true,
      disableExport: true, // Exclude from export
      renderCell: params =>
        params.row.inTransit !== 'No' ? (
          <Tooltip title={'In Transit'} placement='bottom' arrow>
            <Box display='flex' alignItems='center' gap={1} mt={3} sx={{ cursor: 'pointer' }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'orange',
                }}
              />
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'green',
                }}
              />
            </Box>
          </Tooltip>
        ) : null,
    },
    {
      field: 'Asset Image',
      headerName: '',
      maxWidth: 60,
      flex: 0.1,
      hideable: false,
      type: 'string',
      editable: false,
      filterable: false,
      disableColumnMenu: true,
      sortable: false,
      align: 'center',
      cellClassName: 'option-cell',
      display: 'flex',
      disableExport: true, // Exclude from export
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={60} height={30} />
          ) : (
            <Box
              display='flex'
              alignItems='center'
              justifyContent='center'
              /* sx={{
                padding: '10px',
              }} */
            >
              <Stack
                sx={{
                  backgroundColor: theme => (theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50'),
                  padding: '5px',
                  borderRadius: '5px',
                  width: '45px',
                  height: '30px',
                  justifyContent: 'center',
                  justifyItems: 'center',
                  cursor: params.row.thumbnailUrl ? 'pointer' : 'default',
                  '&:hover': params.row.thumbnailUrl
                    ? {
                        opacity: 0.8,
                      }
                    : {},
                }}
                onClick={() => {
                  if (params.row.thumbnailUrl) {
                    // Set the selected asset ID to filter the gallery to show only this asset
                    setSelectedAssetIdForGallery(params.row.id);
                    // Open gallery at index 0 since we're only showing one image
                    if (lightGallery.current) {
                      // Small delay to ensure state is updated before opening gallery
                      setTimeout(() => {
                        lightGallery.current.openGallery(0);
                      }, 0);
                    }
                  }
                }}
              >
                <img
                  src={params.row.thumbnailUrl ? `${env.api().baseUrl}${params.row.thumbnailUrl}` : '/assets/assetManagement/mediaFolder/broken-image.png'}
                  style={{ minHeight: '26px', maxWidth: '100%', objectFit: 'contain' }}
                  alt='Asset Image'
                  onError={e => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/assets/assetManagement/mediaFolder/broken-image.png';
                  }}
                />
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'partName',
      headerName: 'Part Name',
      hideable: false,
      width: 200,
      minWidth: 100,
      flex: 0.2,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Part Name
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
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
                component={RouterLink}
                href={
                  params.row.assetId && params.row.partName
                    ? `/dashboard/assets/asset-listing/${params.row.id}/${encodeURIComponent(btoa(params.row.partName))}/asset-details/summary`
                    : paths.dashboard.assets.assetManagement.summary.index
                }
                onClick={e => {
                  // Prevent navigation if assetId or partName is missing
                  if (!params.row.id || !params.row.partName) {
                    e.preventDefault();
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
      ),
    },
    {
      field: 'partNumber',
      headerName: 'Part #',
      hideable: false,
      width: 150,
      minWidth: 100,
      flex: 0.2,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Part #
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
    },
    {
      field: 'location',
      headerName: 'Location',
      width: 180,
      minWidth: 100,
      flex: 0.2,
      hideable: false,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Location
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
    },
    {
      field: 'serialNo',
      headerName: 'Serial #',
      width: 150,
      minWidth: 100,
      hideable: false,
      flex: 0.2,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Serial #
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
    },
    {
      field: 'category',
      headerName: 'Type',
      width: 150,
      minWidth: 100,
      flex: 0.2,
      hideable: false,
      type: 'singleSelect',
      valueOptions: getFilterOptions('AssetTypeName')?.map(opt => ({
        value: opt.value,
        label: opt.label,
      })) || [],
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Type
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      minWidth: 100,
      flex: 0.2,
      hideable: false,
      type: 'singleSelect',
      valueOptions: getFilterOptions('CurrentStatusName')?.map(opt => ({
        value: opt.value,
        label: opt.label,
      })) || [],
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Status
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
    },
    {
      field: 'manufacturer',
      headerName: 'Manufacturer',
      width: 180,
      minWidth: 100,
      flex: 0.2,
      hideable: true,
      type: 'singleSelect',
      valueOptions: getFilterOptions('ManufacturerName')?.map(opt => ({
        value: opt.value,
        label: opt.label,
      })) || [],
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Manufacturer
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
    },
    {
      field: 'serialized',
      headerName: 'Serialized',
      width: 120,
      minWidth: 100,
      flex: 0.2,
      hideable: true,
      type: 'singleSelect',
      valueOptions: getFilterOptions('SerializedTypeName')?.map(opt => ({
        value: opt.value,
        label: opt.label,
      })) || [],
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Serialized
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
    },
    {
      field: 'assetId',
      headerName: 'Asset ID',
      width: 150,
      minWidth: 100,
      flex: 0.2,
      hideable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Asset ID
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
    },
    {
      field: 'quantity',
      headerName: 'Quantity',
      width: 120,
      minWidth: 100,
      flex: 0.2,
      hideable: true,
      type: 'number',
      align: 'left',
      headerAlign: 'left',
      filterOperators: numericFilterOperators,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Quantity
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => (
        <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value !== null && params.value !== undefined ? params.value : '-'}</>
      ),
    },
    {
      field: 'description',
      headerName: 'Description',
      width: 200,
      minWidth: 150,
      flex: 0.3,
      hideable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Description
            </Typography>
          )}
        </>
      ),
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={120} />
          ) : (
            <Tooltip title={params.value || '-'} placement='top' arrow>
              <Box
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  width: '100%',
                }}
              >
                {params.value || '-'}
              </Box>
            </Tooltip>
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
      disableExport: true, // Exclude from export
      renderCell: (params: GridRenderCellParams<AssetGridItem>) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' height={30} width={30} />
          ) : (
            <IconButton
              aria-label='project-menu'
              sx={{ width: '34px' }}
              disabled={mainGridSelectedRows.length > 1}
              onClick={e => {
                handleProjectBtn(e, params.row.id, params.row.assetId);
              }}
            >
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
            </IconButton>
          )}
        </>
      ),
    },
  ], [gridFilterOptions, loading, selectedAssetIdForGallery, lightGallery, setSelectedAssetIdForGallery, getFilterOptions]);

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

  const handleApplyFilters = (filters: AppliedFilters) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
  };

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);

  const [singleLocationSelected, setSingleLocationSelected] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);
  const avatarColorById = useMemo(() => {
    const map = new Map<number | string, string>();
    avatarBackgroundColors.forEach(color => {
      map.set(color.id, color.color);
    });
    return map;
  }, [avatarBackgroundColors]);

  const [createDrawer, setCreateDrawer] = React.useState(false);

  // Function to trigger the asset creation drawer
  const triggerCreateNewAsset = () => {
    setAssetCreationDrawerOpen(true);
  };

  // Handler to close the asset creation drawer
  const handleAssetCreationDrawerClose = useCallback(() => {
    setAssetCreationDrawerOpen(false);
  }, []);

  // Memoized callback for CreationEditPage onDrawerClose to prevent unnecessary re-renders
  const handleCreationEditDrawerClose = useCallback(() => {
    setAssetCreationDrawerOpen(false);
    setSelectedAssetIdForEdit(null);
  }, []);

  // Memoized callback for CreationEditPage onAssetCreated
  const handleAssetCreated = useCallback(() => {
    refreshAssetList();
  }, []);

  // Memoized callback for CreationEditPage onAssetUpdated
  const handleAssetUpdated = useCallback(() => {
    refreshAssetList();
  }, []);

  const [files, setFiles] = useState<File[]>([]);
  const [partNameFiles, setPartNameFiles] = useState<File[]>([]);
  const [partNumberFiles, setPartNumberFiles] = useState<File[]>([]);
  const [serialNumberFiles, setSerialNumberFiles] = useState<File[]>([]);

  // Function to generate avatar initials
  const generateAvatarInitials = (name: string): string => {
    if (Array.isArray(name)) {
      // Handle array of names
      return name
        .map((item: string) => {
          if (Array.isArray(item)) {
            // Handle nested arrays
            return generateAvatarInitials(item); // Recursively call generateAvatarInitials
          } else if (typeof item === 'string') {
            const nameParts = item.split(' ');
            return nameParts.map((part: string) => (part.trim() ? part[0].toUpperCase() : '')).join('');
          }
          return '';
        })
        .join('');
    } else if (typeof name === 'string') {
      // Handle single string name
      const nameParts = name.split(' ');
      return nameParts.map((part: string) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    } else {
      return '';
    }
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

  const [radioValue, setRadioValue] = React.useState('opt1');

  const handleRadioChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRadioValue((event.target as HTMLInputElement).value);
  };

  const resetTheForm = () => {
    setSerializedValue(null);
    setPartSelected(null);
    setSelectedProject([]);
    setSelectedCategory([]);
    setSelectedLocation([]);
    setPartNameSelected(null);
    setDomainNameSelected(null);
    setManufacturerValue('');
    setDescription('');
    setAssetLabel(null);
    setSingleLocationSelected(false);
    setSelectedLocations(false);
    setLocationInputValue('');
    setSelectedLocationRows([]);
    clearSelectionClose();
    setBulkFormReset(true);
    setActiveStep(0);
    setUploadDone(false);
    setImportDone(false);
    // setValidateDone(false);
    setImportSuccessful(false);
  };
  const resetMoveRequestForm = () => {
    setSelectedMoveRequestForm([]);
    setAssigneeCount([]);
    setReasonForMovement('');
    setLogisticsProviderValue('');
    setSelectedLocation([]);
    setSelectedDate(null);
    setFiles([]);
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
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });

  // ==========================================
  // DEBOUNCED SEARCH & FILTER HANDLERS
  // ==========================================

  /**
   * Custom hook for debouncing callbacks
   * - Delays execution of callback by specified delay
   * - Cancels previous pending callbacks when new one is triggered
   * - Cleans up timeout on unmount
   *
   * @param callback - Function to debounce
   * @param delay - Delay in milliseconds
   * @returns Debounced callback function
   */
  const useDebouncedCallback = <TArgs extends unknown[]>(callback: (...args: TArgs) => void | Promise<void>, delay: number) => {
    const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const callbackRef = useRef(callback);

    useEffect(() => {
      callbackRef.current = callback;
    }, [callback]);

    const debouncedCallback = useCallback(
      (...args: TArgs) => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          callbackRef.current(...args);
        }, delay);
      },
      [delay]
    );

    useEffect(() => {
      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, []);

    return debouncedCallback;
  };

  /**
   * Debounced filter change handler
   * - Waits 500ms before applying filter changes
   * - Reduces API calls when user is actively changing filters
   */
  const debouncedFilterChange = useDebouncedCallback(async (newFilterModel: GridFilterModel) => {
    // Create separated filter models: column filters (AND) and global filters (OR)
    const { filterModel, globalFilterModel } = createSeparatedFilterModels(
      newFilterModel,
      typeFilterSelection,
      getApiFieldName,
      getApiValue
    );

    await fetchAssetsData({
      page: 1, // Reset to first page when filters change
      pageSize: pageSize,
      sortModel: convertSortModelToApi(sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }]),
      filterModel,
      globalFilterModel,
    });
  }, 500);

  /**
   * Filter change handler with validation
   * - Updates UI filter model immediately
   * - Validates filter values before applying
   * - Uses deep comparison to detect actual changes
   * - Only triggers API call if filters have meaningful values
   */
  const onFilterChange = createFilterChangeHandler({
    handleFilterModelChange,
    gridFilterModel,
    debouncedFilterChange,
  });

  /**
   * Search submission handler
   * - Triggered when user presses Enter key in search box
   * - Not real-time to avoid excessive API calls
   * - Resets to first page when new search is performed
   */
  const handleSearchSubmitDebounced = (searchValue: string) => {
    setSearchQuery(searchValue);
    setCurrentPage(1);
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
  const renderOption = ({ key, ...props }: React.HTMLAttributes<HTMLLIElement> & { key: string }, option: { id: number | string; name: string }) => (
    <li key={key} {...props}>
      <Stack direction='row' alignItems='center' spacing={1}>
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor: avatarColorById.get(option.id) || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography variant='body2'>{option.name}</Typography>
      </Stack>
    </li>
  );
  const renderOptionForAutoComplete = ({ key, ...props }: React.HTMLAttributes<HTMLLIElement> & { key: string }, id: string) => {
    const colorNum: string = props.id ?? '';
    const lastChar: string = colorNum.substring(colorNum.length - 1);
    const intoNum: number = Number(lastChar);

    return (
      <li key={key} {...props}>
        <Stack direction='row' alignItems='center' spacing={1}>
          <Avatar
            sx={{
              width: 24,
              height: 24,
              backgroundColor: avatarColorById.get(intoNum) || '#FFFFFF',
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

    const handleValueChange = (event: React.SyntheticEvent, newValue: string[]) => {
      const updatedValue = newValue.map((item: string) => item);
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
        value: newValue ? newValue.map((item: string) => item) : '',
      });

      setEditedCells(prev => ({
        ...prev,
        [String(id)]: {
          ...prev[String(id)],
          [field]: true,
        },
      }));
    };

    const uniqueOptions = new Set();

    const flattenedOptions = locationRows.flatMap((row: typeof locationRows[number]) =>
      ((row as unknown as Record<string, string[]>)[field] || []).filter((option: string) => {
        if (!uniqueOptions.has(option)) {
          uniqueOptions.add(option);
          return true;
        }
        return false;
      })
    );
    // const flattenedOptions = rowsAssignment.flatMap((row: typeof locationRows[number]) =>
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
          value={Array.isArray(value) ? value.map((item: string) => item) : []}
          onChange={handleValueChange}
          sx={{ width: '100%' }}
          options={flattenedOptions}
          getOptionLabel={option => option}
          isOptionEqualToValue={(option, value) => option === value}
          renderOption={option => renderOptionForAutoComplete(option, String(id))}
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
                    {selectedValues[field].map((item: string, index: number) => (
                      <Avatar
                        key={index}
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor: avatarColorById.get(index) || '#F9EBB2',
                        }}
                      >
                        {generateAvatarInitials(item)}
                      </Avatar>
                    ))}
                  </AvatarGroup>
                </Stack>
              ) : (
                <Stack direction='row' alignItems='center' gap={1}>
                  {selectedValues[field].map((item: string, index: number) => (
                    <>
                      <Avatar
                        key={index}
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor: avatarColorById.get(index) || '#F9EBB2',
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

  // const handleShowAll = () => {
  //   // Logic to show all rows
  //   setShowAllRows(true);
  //   handleClose(); // Assuming this is to close the menu
  // };

  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [openLogisticsProviderDrawer, setOpenLogisticsProviderDrawer] = React.useState(false);

  // const manufacturerDrawerOpen = () => {
  //   setOpenDrawer(true);
  // };
  // const manufacturerDrawerClose = () => {
  //   setOpenDrawer(false);
  // };

  const logisticsProviderDrawerOpen = () => {
    setOpenLogisticsProviderDrawer(true);
  };
  const logisticsProviderDrawerClose = () => {
    setOpenLogisticsProviderDrawer(false);
  };

  const [steps1, setSteps1] = useState(['Create Template', 'Validate Data']);
  const [isTrimmedType, setTrimmedType] = useState('');

  const [isUploadDone, setUploadDone] = useState<boolean>(false);
  const [isImportDone, setImportDone] = useState<boolean>(false);
  const [isValidateDone, setValidateDone] = useState<boolean>(false);
  const [isReviewDone, setReviewDone] = useState<boolean>(false);
  const [isImportSuccessful, setImportSuccessful] = useState<boolean>(false);
  const [isErrorEditable, setErrorEditable] = useState(false);
  const [rowWithErrors, setRowWithErrors] = useState<TaskRow[]>([]);

  const isNextDisabled = () => {
    if (activeStep === 0 && isUploadDone === false) {
      return true; // Disabled if condition1 is true
    } else if (activeStep === 1 && isImportDone === false) {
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

  // Location Drawer End

  // Render Dynamic Fields ------------------------------------------------ Start

  // const renderDynamicFields = () => {
  //   switch (selectedCategory[0]) {
  //     case 'Base Band Unit':
  //     case 'Generator':
  //       return (
  //         <>
  //           <TableRow>
  //             <TableCell>
  //               Part No. <sup className='required-asterisk'>*</sup>
  //             </TableCell>
  //             <TableCell>
  //               <Box display='flex' alignItems='center'>
  //                 <Autocomplete
  //                   options={partList.map(type => type.name)}
  //                   className='no-label-autocomplete-field'
  //                   onChange={handlePartChange}
  //                   sx={{ flexGrow: 1 }}
  //                   renderInput={params => <TextField {...params} placeholder='Part No.' />}
  //                 />
  //                 {/* Attachment Icon Button */}
  //                 <IconButton onClick={handlePartNumberFileClick} sx={{ ml: 1 }}>
  //                   <FontAwesomeIcon icon={faFileImage} />
  //                 </IconButton>
  //                 {/* Hidden file input */}
  //                 <input
  //                   type='file'
  //                   ref={partNumberfileInputRef}
  //                   // style={{ display: 'none'}}
  //                   style={{
  //                     position: 'absolute',
  //                     top: 0,
  //                     left: 0,
  //                     // width: '100%',
  //                     // height: '100%',
  //                     opacity: 0, // Completely transparent
  //                     cursor: 'pointer', // Match the cursor style
  //                   }}
  //                   accept='image/*, .pdf, .docx, .xls, .csv, .png, .jpg'
  //                   onChange={handlePartNumberFilesDrop}
  //                   // multiple
  //                 />
  //               </Box>
  //               {partNumberFiles.length > 0 && (
  //                 <>
  //                   <Box sx={{ mt: 1 }} display='flex'>
  //                     <List
  //                       sx={{
  //                         display: 'flex',
  //                         flexWrap: 'wrap',
  //                         gap: 1,
  //                         margin: 0, // Remove default margin
  //                         padding: 0,
  //                       }}
  //                     >
  //                       {partNumberFiles.map(file => {
  //                         const extension = file.name.split('.').pop();
  //                         const fileURL = URL.createObjectURL(file);

  //                         return (
  //                           <ListItem
  //                             key={file.path}
  //                             sx={{
  //                               width: 'auto',
  //                               padding: 0,
  //                               position: 'relative',
  //                               // height: '75px',
  //                             }}
  //                           >
  //                             {extension !== 'jpg' && extension !== 'png' && extension !== 'gif' && extension !== 'svg' ? (
  //                               <Box sx={{ p: 1 }}>
  //                                 <FileIcon extension={extension} />
  //                               </Box>
  //                             ) : (
  //                               <Box sx={{ position: 'relative' }}>
  //                                 <img
  //                                   src={fileURL}
  //                                   style={{
  //                                     objectFit: 'fill',
  //                                     width: '80px',
  //                                     height: '80px',
  //                                     borderRadius: '8px',
  //                                     // border: '1px solid #E5E7EB',
  //                                   }}
  //                                 />
  //                                 <IconButton
  //                                   size='small'
  //                                   onClick={() => handlePartNumberFileRemove?.(file)}
  //                                   sx={{
  //                                     position: 'absolute',
  //                                     top: -8,
  //                                     right: -8,
  //                                     backgroundColor: 'background.paper',
  //                                     border: '1px solid',
  //                                     borderColor: 'divider',
  //                                     padding: '4px',
  //                                     '&:hover': {
  //                                       backgroundColor: 'background.paper',
  //                                     },
  //                                   }}
  //                                 >
  //                                   <SvgIcon fontSize='small'>
  //                                     <XIcon />
  //                                   </SvgIcon>
  //                                 </IconButton>
  //                               </Box>
  //                             )}
  //                           </ListItem>
  //                         );
  //                       })}
  //                     </List>
  //                   </Box>
  //                 </>
  //               )}
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>
  //               Part Name <sup className='required-asterisk'>*</sup>
  //             </TableCell>
  //             <TableCell>
  //               <Box display='flex' alignItems='center'>
  //                 <Autocomplete
  //                   options={partNameList.map(type => type.name)}
  //                   className='no-label-autocomplete-field'
  //                   onChange={handlePartNameChange}
  //                   sx={{ flexGrow: 1 }}
  //                   renderInput={params => <TextField {...params} placeholder='Part Name' />}
  //                 />
  //                 <IconButton onClick={handlePartNameFileClick} sx={{ ml: 1 }}>
  //                   <FontAwesomeIcon icon={faFileImage} />
  //                 </IconButton>
  //                 {/* Hidden file input */}
  //                 <input
  //                   type='file'
  //                   ref={partNamefileInputRef}
  //                   style={{
  //                     position: 'absolute',
  //                     top: 0,
  //                     left: 0,
  //                     opacity: 0, // Completely transparent
  //                     cursor: 'pointer',
  //                   }}
  //                   accept='image/*, .pdf, .docx, .xls, .csv, .png, .jpg'
  //                   onChange={handlePartNameFilesDrop}
  //                   // multiple
  //                 />
  //               </Box>
  //               {partNameFiles.length > 0 && (
  //                 <>
  //                   <Box sx={{ mt: 1 }} display='flex'>
  //                     <List
  //                       sx={{
  //                         display: 'flex',
  //                         flexWrap: 'wrap',
  //                         gap: 1,
  //                         margin: 0, // Remove default margin
  //                         padding: 0,
  //                       }}
  //                     >
  //                       {partNameFiles.map(file => {
  //                         const extension = file.name.split('.').pop();
  //                         const fileURL = URL.createObjectURL(file);

  //                         return (
  //                           <ListItem
  //                             key={file.path}
  //                             sx={{
  //                               width: 'auto',
  //                               padding: 0,
  //                               position: 'relative',
  //                               // height: '75px',
  //                             }}
  //                           >
  //                             {extension !== 'jpg' && extension !== 'png' && extension !== 'gif' && extension !== 'svg' ? (
  //                               <Box sx={{ p: 1 }}>
  //                                 <FileIcon extension={extension} />
  //                               </Box>
  //                             ) : (
  //                               <Box sx={{ position: 'relative' }}>
  //                                 <img
  //                                   src={fileURL}
  //                                   style={{
  //                                     objectFit: 'fill',
  //                                     width: '80px',
  //                                     height: '80px',
  //                                     borderRadius: '8px',
  //                                     border: '1px solid #E5E7EB',
  //                                   }}
  //                                 />
  //                                 <IconButton
  //                                   size='small'
  //                                   onClick={() => handlePartNameFileRemove?.(file)}
  //                                   sx={{
  //                                     position: 'absolute',
  //                                     top: -8,
  //                                     right: -8,
  //                                     backgroundColor: 'background.paper',
  //                                     border: '1px solid',
  //                                     borderColor: 'divider',
  //                                     padding: '4px',
  //                                     '&:hover': {
  //                                       backgroundColor: 'background.paper',
  //                                     },
  //                                   }}
  //                                 >
  //                                   <SvgIcon fontSize='small'>
  //                                     <XIcon />
  //                                   </SvgIcon>
  //                                 </IconButton>
  //                               </Box>
  //                             )}
  //                           </ListItem>
  //                         );
  //                       })}
  //                     </List>
  //                   </Box>
  //                 </>
  //               )}
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>
  //               Serialized <sup className='required-asterisk'>*</sup>
  //             </TableCell>
  //             <TableCell>
  //               <Autocomplete
  //                 options={serializedList.map(type => type.name)}
  //                 className='no-label-autocomplete-field'
  //                 onChange={handleSerializedChange} // Update state on selection change
  //                 value={serializedValue}
  //                 renderInput={params => <TextField {...params} placeholder='Serialized' />}
  //               />
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>
  //               Serial No. <sup className='required-asterisk'>*</sup>
  //             </TableCell>
  //             <TableCell>
  //               {isAutoGenerated && (
  //                 <>
  //                   <TextField
  //                     placeholder='Serial No.'
  //                     fullWidth
  //                     disabled={isAutoGenerated} // Disable the field when auto-generated
  //                     value='FFSN0000001163' // Static value when auto-generated
  //                     sx={{
  //                       flexGrow: 1,
  //                       '&.MuiTextField-root .MuiInputBase-root:hover': {
  //                         borderColor: 'neutral.200',
  //                       },
  //                       '& .MuiFormLabel-asterisk': {
  //                         color: 'error.main',
  //                       },
  //                       '& .MuiInputBase-root': {
  //                         overflow: 'hidden', // Prevent scrollbar from appearing
  //                       },
  //                       '& .MuiFilledInput-input': {
  //                         paddingTop: '16px !important',
  //                         paddingBottom: '14px !important',
  //                       },
  //                       mb: 1,
  //                     }}
  //                   />
  //                 </>
  //               )}{' '}
  //               {isNo && (
  //                 <Box
  //                   display='flex'
  //                   gap={2} // Adjust the spacing between the fields
  //                   alignItems='center' // Align items vertically in the center
  //                 >
  //                   {/* Quantity Field */}
  //                   <TextField
  //                     placeholder='Quantity'
  //                     type='number' // Numeric input
  //                     fullWidth
  //                     disabled={false} // Enable the field when "No" is selected
  //                     sx={{
  //                       flexGrow: 1,
  //                       '&.MuiTextField-root .MuiInputBase-root:hover': {
  //                         borderColor: 'neutral.200',
  //                       },
  //                       '& .MuiFormLabel-asterisk': {
  //                         color: 'error.main',
  //                       },
  //                       '& .MuiInputBase-root': {
  //                         overflow: 'hidden', // Prevent scrollbar from appearing
  //                       },
  //                       '& .MuiFilledInput-input': {
  //                         paddingTop: '16px !important',
  //                         paddingBottom: '14px !important',
  //                       },
  //                     }}
  //                   />

  //                   {/* Meter Dropdown */}
  //                   <Autocomplete
  //                     options={['Meters', 'Units']} // Replace with your desired options
  //                     fullWidth
  //                     disableClearable
  //                     className='no-label-autocomplete-field'
  //                     renderInput={params => (
  //                       <TextField
  //                         {...params}
  //                         placeholder='Select Unit'
  //                         sx={{
  //                           '&.MuiTextField-root .MuiInputBase-root': {
  //                             paddingBottom: '6px !important',
  //                           },
  //                         }}
  //                       />
  //                     )}
  //                   />
  //                 </Box>
  //               )}
  //               {!isAutoGenerated && !isNo && (
  //                 <>
  //                   <Box
  //                     display='flex'
  //                     gap={2} // Adjust the spacing between the fields
  //                     alignItems='center' // Align items vertically in the center
  //                   >
  //                     <TextField
  //                       placeholder='Serial #'
  //                       fullWidth
  //                       disabled={!serializedValue} // Enable the field if nothing is selected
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
  //                         '& .MuiFilledInput-input': {
  //                           paddingTop: '16px !important',
  //                           paddingBottom: '14px !important',
  //                         },
  //                       }}
  //                     />
  //                     {/* Attachment Icon Button */}
  //                     <IconButton onClick={handleSerialNumberFileClick}>
  //                       <FontAwesomeIcon icon={faFileImage} />
  //                     </IconButton>
  //                     {/* Hidden file input */}
  //                     <input
  //                       type='file'
  //                       ref={serialNumberfileInputRef}
  //                       style={{
  //                         position: 'absolute',
  //                         top: 0,
  //                         left: 0,
  //                         // width: '100%',
  //                         // height: '100%',
  //                         opacity: 0, // Completely transparent
  //                         cursor: 'pointer',
  //                       }}
  //                       accept='image/*, .pdf, .docx, .xls, .csv, .png, .jpg'
  //                       onChange={handleSerialNumberFilesDrop}
  //                       //multiple
  //                     />
  //                   </Box>
  //                   {serialNumberFiles.length > 0 && (
  //                     <>
  //                       <Box sx={{ mt: 1 }} display='flex'>
  //                         <List
  //                           sx={{
  //                             display: 'flex',
  //                             flexWrap: 'wrap',
  //                             gap: 1,
  //                             margin: 0, // Remove default margin
  //                             padding: 0,
  //                           }}
  //                         >
  //                           {serialNumberFiles.map(file => {
  //                             const extension = file.name.split('.').pop();
  //                             const fileURL = URL.createObjectURL(file);

  //                             return (
  //                               <ListItem
  //                                 key={file.path}
  //                                 sx={{
  //                                   width: 'auto',
  //                                   padding: 0,
  //                                   position: 'relative',
  //                                   // height: '75px',
  //                                 }}
  //                               >
  //                                 {extension !== 'jpg' && extension !== 'png' && extension !== 'gif' && extension !== 'svg' ? (
  //                                   <Box sx={{ p: 1 }}>
  //                                     <FileIcon extension={extension} />
  //                                   </Box>
  //                                 ) : (
  //                                   <Box sx={{ position: 'relative' }}>
  //                                     <img
  //                                       src={fileURL}
  //                                       style={{
  //                                         objectFit: 'fill',
  //                                         width: '80px',
  //                                         height: '80px',
  //                                         borderRadius: '8px',
  //                                         border: '1px solid #E5E7EB',
  //                                       }}
  //                                     />
  //                                     <IconButton
  //                                       size='small'
  //                                       onClick={() => handleSerialNumberFileRemove?.(file)}
  //                                       sx={{
  //                                         position: 'absolute',
  //                                         top: -8,
  //                                         right: -8,
  //                                         backgroundColor: 'background.paper',
  //                                         border: '1px solid',
  //                                         borderColor: 'divider',
  //                                         padding: '4px',
  //                                         '&:hover': {
  //                                           backgroundColor: 'background.paper',
  //                                         },
  //                                       }}
  //                                     >
  //                                       <SvgIcon fontSize='small'>
  //                                         <XIcon />
  //                                       </SvgIcon>
  //                                     </IconButton>
  //                                   </Box>
  //                                 )}
  //                               </ListItem>
  //                             );
  //                           })}
  //                         </List>
  //                       </Box>
  //                     </>
  //                   )}
  //                 </>
  //               )}
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>
  //               Manufacturer <sup className='required-asterisk'>*</sup>
  //             </TableCell>
  //             <TableCell>
  //               <Stack
  //                 direction='row'
  //                 spacing={2} // Adjust spacing as needed
  //                 alignItems='center'
  //                 sx={{
  //                   width: '100%', // Adjust width to fit the content appropriately
  //                 }}
  //               >
  //                 {/* Autocomplete Input */}
  //                 <Autocomplete
  //                   options={manufacturerList.map(type => type.name)}
  //                   className='no-label-autocomplete-field'
  //                   value={manufacturerValue}
  //                   onChange={handleManufacturerChange}
  //                   disabled={!isManufacturerEnabled} // Disable until part & part name is selected
  //                   sx={{ flexGrow: 1 }} // Ensures Autocomplete uses available space
  //                   renderInput={params => (
  //                     <TextField
  //                       {...params}
  //                       placeholder='Manufacturer'
  //                       sx={{ flexGrow: 1 }} // Ensures the text field stretches if needed
  //                     />
  //                   )}
  //                 />

  //                 {/* Link Component */}
  //                 <Link
  //                   color='primary'
  //                   sx={{
  //                     cursor: 'pointer',
  //                     whiteSpace: 'nowrap',
  //                     fontSize: '30px',
  //                   }} // Prevents the link text from wrapping
  //                   onClick={manufacturerDrawerOpen}
  //                 >
  //                   <FontAwesomeIcon icon={faCirclePlus} />
  //                 </Link>
  //               </Stack>
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>Domain</TableCell>
  //             <TableCell>
  //               <Autocomplete
  //                 options={domainList.map(type => type.name)}
  //                 className='no-label-autocomplete-field'
  //                 onChange={handleDomainChange}
  //                 renderInput={params => <TextField {...params} placeholder='Domain' />}
  //               />
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>Description</TableCell>
  //             <TableCell>
  //               <TextField
  //                 fullWidth
  //                 placeholder='Description'
  //                 className='no-label-textarea-field'
  //                 value={description}
  //                 onChange={handleDescriptionChange}
  //                 // inputProps={{
  //                 //   maxLength: isMaxLength,
  //                 // }}
  //                 multiline={true}
  //                 rows={3}
  //                 disabled={!isManufacturerEnabled} // Disable until part & part name is selected
  //                 sx={{
  //                   flexGrow: 1,
  //                   '&.MuiTextField-root .MuiInputBase-root:hover': {
  //                     borderColor: 'neutral.200',
  //                   },
  //                   '& .MuiFormLabel-asterisk': {
  //                     color: 'error.main',
  //                   },
  //                   '& .MuiInputBase-root': {
  //                     overflow: 'hidden', // Prevent scrollbar from appearing
  //                   },
  //                 }}
  //               />
  //               <div
  //                 style={{
  //                   textAlign: 'right',
  //                   margin: '5px 10px -10px auto',
  //                   fontSize: '0.75em',
  //                   fontWeight: 300,
  //                 }}
  //               >
  //                 {' '}
  //                 {`${description.length}/${maxLength}`}
  //               </div>
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>Asset Label(s)</TableCell>
  //             <TableCell>
  //               <Autocomplete
  //                 options={assetLabelList.map(type => type.name)}
  //                 className='no-label-autocomplete-field'
  //                 value={assetLabel}
  //                 onChange={handleAssetLabelChange}
  //                 renderInput={params => <TextField {...params} placeholder='Asset Label(s)' />}
  //               />
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>
  //               <Typography color={'text.primary'}>
  //                 <strong>Other Details</strong>
  //               </Typography>
  //             </TableCell>
  //           </TableRow>
  //           {selectedCategory[0] === 'Base Band Unit' && (
  //             <>
  //               <TableRow>
  //                 <TableCell>Power Consumption</TableCell>
  //                 <TableCell>
  //                   <TextField
  //                     placeholder='Power Consumption'
  //                     fullWidth
  //                     sx={{
  //                       flexGrow: 1,
  //                       '&.MuiTextField-root .MuiInputBase-root:hover': {
  //                         borderColor: 'neutral.200',
  //                       },
  //                       '& .MuiFormLabel-asterisk': {
  //                         color: 'error.main',
  //                       },
  //                       '& .MuiInputBase-root': {
  //                         overflow: 'hidden', // Prevent scrollbar from appearing
  //                       },
  //                       '& .MuiFilledInput-input': {
  //                         paddingTop: '16px !important',
  //                         paddingBottom: '14px !important',
  //                       },
  //                       mb: 1,
  //                     }}
  //                   />
  //                 </TableCell>
  //               </TableRow>
  //               <TableRow>
  //                 <TableCell>Capacity</TableCell>
  //                 <TableCell>
  //                   <TextField
  //                     placeholder='Capacity'
  //                     fullWidth
  //                     sx={{
  //                       flexGrow: 1,
  //                       '&.MuiTextField-root .MuiInputBase-root:hover': {
  //                         borderColor: 'neutral.200',
  //                       },
  //                       '& .MuiFormLabel-asterisk': {
  //                         color: 'error.main',
  //                       },
  //                       '& .MuiInputBase-root': {
  //                         overflow: 'hidden', // Prevent scrollbar from appearing
  //                       },
  //                       '& .MuiFilledInput-input': {
  //                         paddingTop: '16px !important',
  //                         paddingBottom: '14px !important',
  //                       },
  //                       mb: 1,
  //                     }}
  //                   />
  //                 </TableCell>
  //               </TableRow>
  //               <TableRow>
  //                 <TableCell>Current Temperature</TableCell>
  //                 <TableCell>
  //                   <TextField
  //                     placeholder='Current Temperature'
  //                     fullWidth
  //                     sx={{
  //                       flexGrow: 1,
  //                       '&.MuiTextField-root .MuiInputBase-root:hover': {
  //                         borderColor: 'neutral.200',
  //                       },
  //                       '& .MuiFormLabel-asterisk': {
  //                         color: 'error.main',
  //                       },
  //                       '& .MuiInputBase-root': {
  //                         overflow: 'hidden', // Prevent scrollbar from appearing
  //                       },
  //                       '& .MuiFilledInput-input': {
  //                         paddingTop: '16px !important',
  //                         paddingBottom: '14px !important',
  //                       },
  //                       mb: 1,
  //                     }}
  //                   />
  //                 </TableCell>
  //               </TableRow>
  //             </>
  //           )}
  //           {selectedCategory[0] === 'Generator' && (
  //             <>
  //               <TableRow>
  //                 <TableCell>Condition of Generator</TableCell>
  //                 <TableCell>
  //                   <TextField
  //                     placeholder='Condition of Generator'
  //                     fullWidth
  //                     sx={{
  //                       flexGrow: 1,
  //                       '&.MuiTextField-root .MuiInputBase-root:hover': {
  //                         borderColor: 'neutral.200',
  //                       },
  //                       '& .MuiFormLabel-asterisk': {
  //                         color: 'error.main',
  //                       },
  //                       '& .MuiInputBase-root': {
  //                         overflow: 'hidden', // Prevent scrollbar from appearing
  //                       },
  //                       '& .MuiFilledInput-input': {
  //                         paddingTop: '16px !important',
  //                         paddingBottom: '14px !important',
  //                       },
  //                       mb: 1,
  //                     }}
  //                   />
  //                 </TableCell>
  //               </TableRow>
  //               <TableRow>
  //                 <TableCell>Total Running Hours</TableCell>
  //                 <TableCell>
  //                   <TextField
  //                     placeholder='Total Running Hours'
  //                     fullWidth
  //                     sx={{
  //                       flexGrow: 1,
  //                       '&.MuiTextField-root .MuiInputBase-root:hover': {
  //                         borderColor: 'neutral.200',
  //                       },
  //                       '& .MuiFormLabel-asterisk': {
  //                         color: 'error.main',
  //                       },
  //                       '& .MuiInputBase-root': {
  //                         overflow: 'hidden', // Prevent scrollbar from appearing
  //                       },
  //                       '& .MuiFilledInput-input': {
  //                         paddingTop: '16px !important',
  //                         paddingBottom: '14px !important',
  //                       },
  //                       mb: 1,
  //                     }}
  //                   />
  //                 </TableCell>
  //               </TableRow>
  //               <TableRow>
  //                 <TableCell>Generator Capacity</TableCell>
  //                 <TableCell>
  //                   <TextField
  //                     placeholder='Generator Capacity'
  //                     fullWidth
  //                     sx={{
  //                       flexGrow: 1,
  //                       '&.MuiTextField-root .MuiInputBase-root:hover': {
  //                         borderColor: 'neutral.200',
  //                       },
  //                       '& .MuiFormLabel-asterisk': {
  //                         color: 'error.main',
  //                       },
  //                       '& .MuiInputBase-root': {
  //                         overflow: 'hidden', // Prevent scrollbar from appearing
  //                       },
  //                       '& .MuiFilledInput-input': {
  //                         paddingTop: '16px !important',
  //                         paddingBottom: '14px !important',
  //                       },
  //                       mb: 1,
  //                     }}
  //                   />
  //                 </TableCell>
  //               </TableRow>
  //             </>
  //           )}
  //           <TableRow>
  //             <TableCell className='longHeight-Attachmentlabel'>Pictures</TableCell>
  //             <TableCell>
  //               <FileDropzone
  //                 accept={{ 'image/*, document/*': [] }}
  //                 caption='Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB'
  //                 files={files}
  //                 onDrop={handleFilesDrop}
  //                 onRemove={handleFileRemove}
  //                 onRemoveAll={handleFilesRemoveAll}
  //                 onUpload={startCounter}
  //                 uploadDone={isUploadDocumentComplete}
  //               />
  //               {showProgress && (
  //                 <Stack mt={1} gap={0.5} flexDirection={'row'} alignItems={'center'}>
  //                   <Box sx={{ width: '100%', mr: 1 }}>
  //                     <LinearProgress variant='determinate' value={progress} />
  //                   </Box>
  //                   <Box sx={{ minWidth: 35 }}>
  //                     <Typography variant='body2' color='text.secondary'>{`${Math.round(progress)}%`}</Typography>
  //                   </Box>
  //                 </Stack>
  //               )}
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>
  //               <Typography color={'text.primary'}>
  //                 <strong>Linkages</strong>
  //               </Typography>
  //             </TableCell>
  //           </TableRow>
  //           <TableRow>
  //             <TableCell>Link Tasks</TableCell>
  //             <TableCell>
  //               <Switch
  //                 size='medium'
  //                 sx={{
  //                   '&.MuiSwitch-root': {
  //                     // height: '40px !important',
  //                     width: '60px !important',
  //                   },
  //                   '& .MuiSwitch-track': {
  //                     borderRadius: '12px',
  //                   },
  //                   '& .MuiSwitch-thumb': {
  //                     marginBottom: '4px',
  //                     height: '20px',
  //                     width: '20px',
  //                   },
  //                 }}
  //               />
  //             </TableCell>
  //           </TableRow>
  //         </>
  //       );

  //     default:
  //       return null;
  //   }
  // };

  // Render Dynamic Fields ------------------------------------------------ End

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
    const initialColors = rows.map((row, index) => ({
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

    // if (filterTypes.length > 0) {
    //   setFilteredRows(ticketRows.filter((row) => filterTypes.includes(row.type)));
    // } else {
    //   setFilteredRows(ticketRows);
    // }

    const isHeaderCreateAsset = localStorage.getItem('createAsset') === 'true';

    if (isHeaderCreateAsset) {
      setCreateDrawer(true);
    }

    if (isMounted()) {
      setComponent(<NavInfo title='Assets' showProjectInfo={false} subTitle='Efficiently manage and monitor all asset data within a centralized system' />);
    }
  }, [isMounted, setComponent, locationInputValue]);

  useEffect(() => {
    const locationCountMap: { [key: string]: number } = {};
    const serializedCountMap: { [key: string]: number } = {};
    const statusCountMap: { [key: string]: number } = {};
    const verificationStatusCountMap: { [key: string]: number } = {};
    const categoryCountMap: { [key: string]: number } = {};
    const manufacturerCountMap: { [key: string]: number } = {};
    const inTransitCountMap: { [key: string]: number } = {};
    const creationSourceCountMap: { [key: string]: number } = {};

    // Iterate over the rows to count occurrences for each category
    rows.forEach(row => {
      const { location, serialized, status, verificationStatus, category, manufacturer, inTransit, creationSource } = row;

      locationCountMap[location] = (locationCountMap[location] || 0) + 1;
      serializedCountMap[serialized] = (serializedCountMap[serialized] || 0) + 1;
      if (status && status !== '') {
        statusCountMap[status] = (statusCountMap[status] || 0) + 1;
      }

      verificationStatusCountMap[verificationStatus] = (verificationStatusCountMap[verificationStatus] || 0) + 1;
      categoryCountMap[category] = (categoryCountMap[category] || 0) + 1;
      manufacturerCountMap[manufacturer] = (manufacturerCountMap[manufacturer] || 0) + 1;
      // inTransitCountMap[inTransit] = (inTransitCountMap[inTransit] || 0) + 1;
      const transformedInTransit = inTransit === 'No' ? 'No' : inTransit ? 'Yes' : null;
      if (transformedInTransit) {
        inTransitCountMap[transformedInTransit] = (inTransitCountMap[transformedInTransit] || 0) + 1;
      }
      if (creationSource && creationSource !== '') {
        creationSourceCountMap[creationSource] = (creationSourceCountMap[creationSource] || 0) + 1;
      }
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
    setLocation(mapToArray(locationCountMap));
    setStatus(mapToArray(statusCountMap));
    setVerificationStatus(mapToArray(verificationStatusCountMap));
    setCreationSource(mapToArray(creationSourceCountMap));

    setCategory(mapToArray(categoryCountMap));
    setManufacturer(mapToArray(manufacturerCountMap));
    setSerialized(mapToArray(serializedCountMap));
    setInTransit(mapToArray(inTransitCountMap));

    // Store initial states
    setInitialLocation(mapToArray(locationCountMap));
    setInitialStatus(mapToArray(statusCountMap));
    setInitialVerificationStatus(mapToArray(verificationStatusCountMap));
    setInitialCreationSource(mapToArray(creationSourceCountMap));
    setInitialCategory(mapToArray(categoryCountMap));
    setInitialManufacturer(mapToArray(manufacturerCountMap));
    setInitialSerialized(mapToArray(serializedCountMap));
    setInitialInTransit(mapToArray(inTransitCountMap));
  }, []);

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

  // Initialize API data on component mount
  useEffect(() => {
    // Fetch grid filter options on component mount (runs once)
    fetchGridFilterOptions();
    // Fetch asset types for the quick filter dropdown
    fetchAssetTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-apply field name conversion when gridFilterOptions loads
  // This ensures filters loaded from persisted state are converted to grid field names
  useGridFieldNameConversion(gridFilterOptions, gridFilterModel, getGridFieldName, handleFilterModelChange);

  // Initialize data fetching - wait for state to be loaded before fetching
  const initializeData = useCallback(async () => {
    // Don't fetch data until persistent state is loaded
    if (!isStateLoaded || !gridFilterOptions) {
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

      await fetchAssetsData({
        page: currentPage,
        pageSize: pageSize,
        sortModel: convertSortModelToApi(sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }]),
        filterModel,
        globalFilterModel,
      });
    } catch (error) {
      console.error('Error initializing data:', error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize, sortModel, isStateLoaded, selectedAssetTypeIdsKey, searchQuery]); // Include selectedAssetTypeIdsKey to re-fetch when type filter changes

  // Initialize data on component mount and when dependencies change
  // Only fetch data after persistent state is loaded
  useEffect(() => {
    if (!isStateLoaded || !gridFilterOptions) {
      return;
    }

    initializeData();

    // Cleanup: abort any pending requests when dependencies change or component unmounts
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [initializeData, isStateLoaded, gridFilterOptions]); // Wait for isStateLoaded before initializing data

  // Handle pagination model changes
  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setPaginationModel(newModel); // Update the grid's pagination model
    setCurrentPage(newModel.page + 1); // Convert from 0-based to 1-based
    setPageSize(newModel.pageSize);
  };

  /**
   * Clears all filters including asset type filter
   */
  const clearAllFilters = createClearFiltersHandler({
    setTypeFilterSelection,
    typeFilterFieldName: 'AssetTypeId',
    handleFilterModelChange,
    setPaginationModel,
  });

  const handleProjectChange = (event: React.SyntheticEvent, newValue: string | null) => {
    const newProject = (newValue ?? '') as string;
    setSelectedProject([newProject]);

    // Clear the ticketform if it doesn't match the options of the new ticket type
    // const availableForms = getTicketFormOptions(newProject);
    // if (!availableForms.includes(selectedTicketForm[0])) {
    //   setSelectedTicketForm(['']); // Clear ticketform if invalid
    // }
  };
  const getFormattedLocationValue = (locationValue: string): string | null => {
    if (!locationValue || locationValue === '') return null;
    // If already in "name - <em>label</em>" format, return as-is
    if (locationValue.includes(' - <em>') || locationValue.includes(' - ')) return locationValue;
    // Otherwise, find the location and format it
    const location = locationList.find(loc => loc.name === locationValue);
    return location ? `${location.name} - <em>${location.label}</em>` : locationValue;
  };

  const renderLocationOption = (props: React.HTMLAttributes<HTMLLIElement>, option: string) => {
    // Parse the option string to extract name and label
    const match = option.match(/^(.+?)\s*-\s*<em>(.+?)<\/em>$/);
    if (match) {
      const [, name, label] = match;
      return (
        <li {...props}>
          {name} - <em style={{ color: theme.palette.text.secondary, marginLeft: '4px', fontSize: '14px' }}>{label}</em>
        </li>
      );
    }
    // Fallback for options that don't match the format
    return <li {...props}>{option}</li>;
  };

  const handleLocationChange = (event: React.SyntheticEvent, newValue: string | null) => {
    const newLocation = (newValue ?? '') as string;
    setSelectedLocation([newLocation]);
  };

  const handleMoveRequestFormChange = (event: React.SyntheticEvent, newValue: string | null) => {
    const newMoveRequestForm = (newValue ?? '') as string;
    setSelectedMoveRequestForm([newMoveRequestForm]);
  };
  const handleReasonForMovementChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setReasonForMovement(event.target.value.slice(0, maxLength)); // Limit input to maxLength
  };
  const handleLogisticsProviderChange = (event: React.SyntheticEvent, newValue: string | null) => {
    setLogisticsProviderValue(newValue ?? ''); // Track selected part name
  };
  const handleAddLogisticsProvider = () => {
    // Check if the new LogisticsProvider name, identity number, and phone number are not empty
    if (newLogisticsProviderName.trim() && phoneNumberLogisticsProvider.trim()) {
      const newLogisticsProvider = {
        id: logisticsProviderList.length, // Dynamically generate ID
        name: newLogisticsProviderName, // Use the name from input
      };
      setLogisticsProviderList([...logisticsProviderList, newLogisticsProvider]);
      setLogisticsProviderValue(newLogisticsProviderName); // Set the selected value to the new manufacturer name
      setNewLogisticsProviderName(''); // Clear the input field after adding
      setPhoneNumberLogisticsProvider(''); // Clear phone number
    }
    logisticsProviderDrawerClose();
  };

  async function refreshAssetList() {
    // throw new Error('Function not implemented.');
    // Refresh the grid data with separated filter models
    const { filterModel, globalFilterModel } = createSeparatedFilterModels(
      gridFilterModel,
      typeFilterSelection,
      getApiFieldName,
      getApiValue
    );
    await fetchAssetsData({
      page: currentPage,
      pageSize: pageSize,
      sortModel: convertSortModelToApi(sortModel.length > 0 ? [...sortModel] : [{ field: 'createdAt', sort: 'desc' }]),
      filterModel,
      globalFilterModel,
    });
  }

  // Empty state: No asset types configured
  if (!isLoadingAssetTypes && assetTypes.length === 0) {
    return (
      <Card sx={{ height: 'calc(100vh - 126px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ textAlign: 'center', p: 4 }}>
          <FontAwesomeIcon icon={faCartFlatbedBoxes} style={{ fontSize: 64, color: theme.palette.text.secondary, marginBottom: 16 }} />
          <Typography variant='h5' sx={{ mb: 1 }}>
            No asset types configured
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
            You need to create at least one Asset Type before you can create assets.
          </Typography>
          <Button variant='contained' onClick={() => router.push(paths.dashboard.assetTypes.index)}>
            Assets Configuration
          </Button>
        </Box>
      </Card>
    );
  }

  // Empty state: Asset types exist but no assets created yet
  const showNoAssetsEmptyState =
    !isLoadingAssets && !isLoadingAssetTypes && assetTypes.length > 0 && totalCount === 0 && gridFilterModel.items.length === 0 && selectedAssetTypeIds.length === 0 && !searchQuery;

  return (
    <>
      {/* <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      ></Box> */}

      {showNoAssetsEmptyState ? (
        <Card sx={{ height: 'calc(100vh - 126px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <FontAwesomeIcon icon={faCartFlatbedBoxes} style={{ fontSize: 64, color: theme.palette.text.secondary, marginBottom: 16 }} />
            <Typography variant='h5' sx={{ mb: 1 }}>
              No assets have been created yet
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
              Use the + Create button to create the first asset in the system.
            </Typography>
            <Button variant='contained' startIcon={<FontAwesomeIcon icon={faPlus} />} onClick={() => triggerCreateNewAsset()}>
              Create Asset
            </Button>
          </Box>
        </Card>
      ) : (
      <Card>
        <div
          style={{
            height: tabletSize ? 'calc(100vh - 238px)' : 'calc(100vh - 126px)',
            width: '100%',
          }}
        >
          <StyledDataGrid
            apiRef={apiRef}
            rows={customFilteredRows}
            columns={columns}
            disableVirtualization
            sx={{
              ...dataGridStylesListView,
              '& .row-in-transit': {
                backgroundColor: theme.palette.mode === 'dark' ? '#de9e1d' : '#fef8e9', // Darker background in dark mode
                color: theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900', // Darker text in dark mode
                '& .MuiDataGrid-cell--pinnedRight': {
                  backgroundColor: theme.palette.mode === 'dark' ? '#de9e1d' : '#fef8e9 !important', // Match the in-transit background

                    outline: 'transparent',
                  },
                  // // '&:hover': {
                  //   backgroundColor: '#f9f2e2', // Slightly darker on hover
                  // },
                },
                '& .MuiDataGrid-cell--pinnedRight': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '#fff !important',
                  outline: 'transparent',
                },
                // Add these new styles for row hover effects
                '& .MuiDataGrid-row:hover': {
                  // backgroundColor: '#F5F7FF !important',
                  backgroundColor: theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',

                  '& .MuiDataGrid-cell--pinnedRight': {
                    // backgroundColor: '#F5F7FF !important',
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',
                  },
                },
                '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedRight': {
                  // backgroundColor: '#f3f4f6',
                  backgroundColor: theme.palette.mode === 'dark' ? '#0b0f19' : '#f3f4f6', // Darker background in dark mode
                  outline: 'transparent',
                },
              }}
              pagination={showPagination}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                columns: {
                  columnVisibilityModel: {
                    // Default visible columns: Part Name, Part #, Location, Serial #, Status, Type
                    // partName: true (default visible)
                    // partNumber: true (default visible)
                    // location: true (default visible)
                    // serialNo: true (default visible)
                    // status: true (default visible)
                    // category: true (default visible, renamed to Type)

                  // All other columns hidden by default
                  manufacturer: false,
                  serialized: false,
                  assetId: false,
                  quantity: false,
                  description: false,
                  // Status is locked and always visible
                  status: true,
                },
              },
              pinnedColumns: {
                left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'icons', 'Asset Image', 'partName', 'partNumber', 'ticket'],
                right: ['Actions'],
              },
            }}
            getRowClassName={(params: GridRowClassNameParams) => {
              const statusClass = `super-app-theme--${params.row.status}`;
              const inTransitClass = params.row.inTransit !== 'No' ? 'row-in-transit' : ''; // Apply 'light-orange' class if inTransit is not 'No'
              return `${statusClass} ${inTransitClass}`.trim(); // Combine both classes
            }}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            isRowSelectable={(params: GridRowParams<AssetGridItem>) => params.row.inTransit === 'No'}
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
                // Search props
                showSearchBar: true,
                searchPlaceholder: 'Search assets...',
                enableRealTimeFiltering: false,
                onSearchSubmit: handleSearchSubmitDebounced,
                // Filter props
                setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                loadingState: loading,
                RowSelectionModel: rowSelectionModel,
                // onCustomFilterButtonClick,
                showCustomFilterButton: false,
                appliedFilterCount, // Use memoized filter count here
                resetFilters: clearAllFilters,
                //showCreateButton: false,
                showFilterButton: true,
                // buttonText: 'Create',
                showCustomGroupButton: true,
                showCustomMenuButton: true,
                // Asset Type quick filter dropdown
                showCustomChecklistButton: true,
                customChecklistButtonProps: {
                  buttonText: 'Asset Type',
                  endIcon: faAngleDown,
                  buttonColor: 'inherit',
                  buttonVariant: 'text',
                  // AUG-363: Asset Type multi-select dropdown state
                  multiSelectSelectedValues: selectedAssetTypeIds,
                  allSelected: isAllAssetTypesSelected,
                  menuItems: [
                    {
                      title: 'All',
                      value: ALL_ASSET_TYPES_VALUE,
                      onClick: () => {
                        handleAssetTypeFilter(ALL_ASSET_TYPES_VALUE);
                      },
                    },
                    ...assetTypes.map(type => ({
                      title: type.typeName,
                      value: type.id,
                      onClick: () => handleAssetTypeFilter(type.id),
                    })),
                  ],
                },
                // Export options configuration
                excelOptions: {
                  fileName: `Asset Register Export ${new Date().toISOString().split('T')[0]}_${new Date().getTime()}`,
                  sheetName: 'Asset Register',
                },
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
                customGroupButtonProps: {
                  buttonText: 'Create',
                  startIcon: faPlus,
                  buttonVariant: 'contained',
                  onButtonClick: () => {
                    triggerCreateNewAsset();
                  },
                  menuItems: [
                    {
                      icon: faBallotCheck,
                      title: 'Create Asset',
                      onClick: () => {
                        triggerCreateNewAsset();
                      },
                    },
                    {
                      icon: faRectangleVerticalHistory,
                      title: 'Create Bulk Assets',
                      onClick: () => {
                        BulkCreationDrawerOpen();
                        handleClose();
                      },
                    },
                  ],
                },
                showEllipsisMenuButton: true,
                showTrashButton: true,
                onTrashButtonClick: () => {
                  setDeleteAsset(true);
                },
                showEllipsisButton: false,
                menuItems: [
                  {
                    text: 'Delete',
                    onClick: () => {
                      handleClose();
                      setDeleteAsset(true);
                    },
                  },
                ],
              } as unknown as CustomToolbarProps,
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:nth-child(2), & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
                },
              },
              // filterPanel: {
              //   sx: {
              //     // Ensure filter panel headers are visible
              //     '& .MuiDataGrid-filterForm': {
              //       display: 'flex',
              //       flexDirection: 'column',
              //       gap: 1,
              //     },
              //   },
              // },
            }}
            localeText={{
              filterPanelColumns: 'Columns',
              filterPanelOperator: 'Operator',
              filterPanelInputLabel: 'Value',
              filterPanelInputPlaceholder: 'Filter value',
              MuiTablePagination: {
                labelDisplayedRows: ({ from, to, count }: { from: number; to: number; count: number }) =>
                  `${from.toLocaleString()}–${to.toLocaleString()} of ${count !== -1 ? count.toLocaleString() : `more than ${to.toLocaleString()}`}`,
              },
            }}
            loading={isLoadingAssets}
            filterModel={gridFilterModel}
            onFilterModelChange={onFilterChange}
            sortModel={sortModel}
            onSortModelChange={handleSortModelChange}
            density={density}
            onDensityChange={handleDensityChange}
            columnVisibilityModel={columnVisibilityModel}
            onColumnVisibilityModelChange={handleColumnVisibilityModelChange}
            paginationModel={paginationModel}
            onPaginationModelChange={handlePaginationModelChange}
            paginationMode='server'
            sortingMode='server'
            filterMode='server'
            rowCount={totalCount}
            onRowSelectionModelChange={(newRowSelectionModel: GridRowSelectionModel) => {
              {
                newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                setMainGridSelectedRows(newRowSelectionModel);
              }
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
        {/* <MenuItem
          onClick={() => {
            console.log('De-activate clicked');
            setDeactivateDialogOpen(true);
          }}
        >
          De-activate
        </MenuItem> */}
        <MenuItem
          onClick={() => {
            if (selectedAssetIdForEdit) {
              setAssetCreationDrawerOpen(true);
            }
            handleClose();
          }}
        >
          Edit
        </MenuItem>
        {/* <MenuItem
          onClick={() => {
            console.log('Clone clicked');
            handleClose();
          }}
        >
          Clone
        </MenuItem> */}
        <MenuItem
          onClick={() => {
            console.log('Delete clicked');
            setDeleteAsset(true);
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <CustomDrawer
        isOpen={openLogisticsProviderDrawer}
        onClose={logisticsProviderDrawerClose}
        title={'Logistics Provider'}
        subTitle={'Add Logistics Provider'}
        contentPadding={0}
        drawerWidth='50vw'
        actionButton={
          <>
            <Button onClick={logisticsProviderDrawerClose} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button onClick={handleAddLogisticsProvider} variant='contained' disabled={isLogisticsProviderAddButtonDisabled}>
              Add
            </Button>
          </>
        }
        content={
          <Stack spacing={2} sx={{ p: 5 }}>
            <TextField
              label='Name'
              required
              fullWidth
              value={newLogisticsProviderName} // Bind the input value to the state
              onChange={e => {
                setNewLogisticsProviderName(e.target.value);
                setTouchedFields({ ...touchedFields, name: true }); // Mark the field as touched
              }}
              error={touchedFields.name && !newLogisticsProviderName.trim()}
            />
            <TextField label='Identity #' fullWidth />
            <TextField
              label='Phone Number'
              required
              fullWidth
              value={phoneNumberLogisticsProvider}
              onChange={e => {
                setPhoneNumberLogisticsProvider(e.target.value);
                setTouchedFields({ ...touchedFields, phoneNumber: true }); // Mark the field as touched
              }}
              error={touchedFields.phoneNumber && !phoneNumberLogisticsProvider.trim()} // Red border if touched and empty
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <img src='https://flagcdn.com/us.svg' alt='US flag' style={{ width: 20, height: 14 }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField label='Email' fullWidth />
            <TextField label='Address' multiline rows={4} fullWidth helperText='0 / 500' />
          </Stack>
        }
      />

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
        isOpen={isMoveRequestSuccessDialogOpen}
        onClose={handleMoveRequestSuccessDialogClose}
        icon={faCircleCheck}
        iconBackgroundColor='success.main'
        title={'Success'}
        content={'Move Request MR00072 created successfully. Click on the given ID to view the details or review them later'}
        button1Text={'Create Another Request'}
        button2Text={'OK'}
        Button1={() => {
          resetMoveRequestForm();
          // showSnackbar('success', 'The asset has been created successfully.');
          // localStorage.setItem('createAsset', 'false');
        }}
        Button2={() => {
          setIsProceed(false);
          handleMoveRequestSuccessDialogClose();
          resetMoveRequestForm();
          //localStorage.setItem('createAsset', 'false');
        }}
      />
      {/* ------------------------- Bulk Creation Drawer ------------------------- */}

      <CustomDrawer
        isOpen={openBulkCreationDrawer}
        onClose={BulkCreationDrawerClose}
        title={'Assets'}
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
            {activeStep === 1 && isReviewDone && !isValidateDone && (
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
            {/* {activeStep === 1 &&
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
              )}
            {!isImportSuccessful && (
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

            {activeStep === 1 && isImportSuccessful && (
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
                setReviewDone={setReviewDone}
                isValidateDone={isValidateDone}
                setImportSuccessful={setImportSuccessful}
                resetForm={bulkFormReset}
                onNext={handleNext}
                closeDrawer={BulkCreationDrawerClose}
                isReviewDone={isReviewDone}
                isErrorEditable={isErrorEditable}
                setErrorEditable={setErrorEditable}
                setRowWithErrors={setRowWithErrors}
              />
            </Scrollbar>
          </>
        }
      />
      <CustomDialog
        isOpen={isOpen}
        onClose={handleDialogClose}
        icon={faCartFlatbedBoxes}
        iconBackgroundColor='#10b981'
        title={'Move Asset'}
        content={
          <>
            <Stack>
              <Typography variant='subtitle1'>Instructions</Typography>
              <Stack pl={2.3}>
                <List sx={{ listStyleType: 'disc', pt: 0 }}>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    To move assets between locations, the assets selected should be from a single source location
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    A maximum of 100 assets can be moved per single move request
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    Asset attributes, status and state cannot be edited if an asset is &quot;In-Transit&quot; between locations
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    Move request cannot be created for assets already &quot;In-Transit&quot;
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    Move request cannot be created for non-serialized assets
                  </ListItem>
                </List>
              </Stack>
            </Stack>
            <Stack direction='row' alignItems='center' px={0.5}>
              <Checkbox sx={{ margin: '0px !important' }} />
              <Typography variant='body2'>Don&apos;t show this message again</Typography>
            </Stack>
          </>
        }
        button1Text={'Cancel'}
        button2Text={'Proceed'}
        Button1={() => {
          handleDialogClose();
        }}
        Button2={() => {
          setIsProceed(true);
          //router.push(paths.dashboard.locations.locationAssets.createMoveRequest.index);
          handleDialogClose();
        }}
      />
      <CustomDrawer
        isOpen={isProceed}
        onClose={moveRequestCreateDrawerCloseByMistake}
        title={'Move Request'}
        subTitle={'Create Move Request'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button
              onClick={() => {
                setMoveRequestCancelDialogOpen(true);
              }}
              variant='text'
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                // createDrawerClose();
                setMoveRequestSuccessDialogOpen(true);
              }}
              disabled={
                !(
                  selectedMoveRequestForm.length > 0 &&
                  selectedMoveRequestForm[0] !== '' &&
                  selectedLocation.length > 0 &&
                  selectedLocation[0] !== '' &&
                  reasonForMovement.length > 0
                )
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
                      Move Request Form <sup className='required-asterisk'>*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id='Project'
                        className='no-label-autocomplete-field'
                        fullWidth
                        options={['Asset Movement Form']}
                        onChange={handleMoveRequestFormChange}
                        value={selectedMoveRequestForm.length > 0 && selectedMoveRequestForm[0] !== '' ? selectedMoveRequestForm[0] : null}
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
                        renderInput={params => <TextField {...params} fullWidth placeholder='Select Move Request Form' required />}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Assignee(s)</TableCell>
                    <TableCell>
                      <Stack direction='row' gap={2} className='autocompleteStack'>
                        <Stack direction='row' alignItems='center' gap={1}>
                          <Autocomplete
                            className='selectAssigneeAutocomplete'
                            multiple
                            options={usersList}
                            sx={{ width: '100%' }}
                            getOptionLabel={user => user.name}
                            value={assigneeCount}
                            onChange={(event: React.SyntheticEvent, newValue: Array<{ id: number | string; name: string }> | null) => {
                              if (newValue && newValue.length <= 5) {
                                setAssigneeCount(newValue);
                              }
                            }}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            renderOption={renderOption}
                            renderInput={params => (
                              <TextField
                                {...params}
                                placeholder={assigneeCount.length == 0 ? 'Select Assignee' : ''}
                                helperText='Persons responsible for moving asset(s) between locations. Max 5 Assignees'
                              />
                            )}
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
                                            backgroundColor: avatarColorById.get(user.id) || '#FFFFFF',
                                          }}
                                        >
                                          {generateAvatarInitials(user.name)}
                                        </Avatar>
                                      </Tooltip>
                                    ))}
                                  </AvatarGroup>
                                ) : (
                                  value.map((user, index) => (
                                    <>
                                      <Stack mr={2} flexDirection={'row'} alignItems={'center'}>
                                        <Avatar
                                          key={index}
                                          sx={{
                                            width: 24,
                                            height: 24,
                                            marginRight: '6px !important',
                                            backgroundColor: avatarColorById.get(user.id) || '#FFFFFF',
                                          }}
                                        >
                                          {generateAvatarInitials(user.name)}
                                        </Avatar>
                                        {user.name}
                                      </Stack>
                                    </>
                                  ))
                                )}
                              </div>
                            )}
                          />
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Origin Location <sup className='required-asterisk'>*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        placeholder='Origin Location'
                        fullWidth
                        disabled={true}
                        value='FL04A'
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
                  <TableRow>
                    <TableCell>
                      Destination Location <sup className='required-asterisk'>*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id='Location'
                        className='no-label-autocomplete-field'
                        fullWidth
                        options={locationList.map(type => `${type.name} - <em>${type.label}</em>`).concat(selectedLocation)}
                        getOptionLabel={option => {
                          // Extract plain text for filtering and display
                          const match = option.match(/^(.+?)\s*-\s*<em>(.+?)<\/em>$/);
                          //return match ? `${match[1]} - ${match[2]}` : option;
                          return match ? `${match[1]}` : option;
                        }}
                        renderOption={renderLocationOption}
                        onChange={handleLocationChange}
                        value={selectedLocation.length > 0 && selectedLocation[0] !== '' ? getFormattedLocationValue(selectedLocation[0]) : null}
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
                        renderInput={params => <TextField {...params} fullWidth placeholder='Select Location' required />}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Estimated Arrival</TableCell>
                    <TableCell>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          className='no-label-date-field'
                          sx={{ width: '100%' }}
                          slotProps={{ textField: { placeholder: 'Estimated Arrival' } }}
                          value={selectedDate}
                          onChange={newValue => setSelectedDate(newValue)}
                        />
                      </LocalizationProvider>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Logistics Provider</TableCell>
                    <TableCell>
                      <Stack
                        direction='row'
                        spacing={2} // Adjust spacing as needed
                        alignItems='center'
                        sx={{
                          width: '100%', // Adjust width to fit the content appropriately
                        }}
                      >
                        {/* Autocomplete Input */}
                        <Autocomplete
                          options={logisticsProviderList.map(type => type.name)}
                          className='no-label-autocomplete-field'
                          value={logisticsProviderValue}
                          onChange={handleLogisticsProviderChange}
                          sx={{ flexGrow: 1 }} // Ensures Autocomplete uses available space
                          renderInput={params => (
                            <TextField
                              {...params}
                              placeholder='Logistics Provider'
                              sx={{ flexGrow: 1 }} // Ensures the text field stretches if needed
                            />
                          )}
                        />

                        {/* Link Component */}
                        <Link
                          color='primary'
                          sx={{
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            fontSize: '30px',
                          }} // Prevents the link text from wrapping
                          onClick={logisticsProviderDrawerOpen}
                        >
                          <FontAwesomeIcon icon={faCirclePlus} />
                        </Link>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Reason For Movement <sup className='required-asterisk'>*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder='Description'
                        className='no-label-textarea-field'
                        value={reasonForMovement}
                        onChange={handleReasonForMovementChange}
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
                      >
                        {' '}
                        {`${reasonForMovement.length}/${maxLength}`}
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className='longHeight-Attachmentlabel'>Pictures</TableCell>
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
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />
      <CustomDialog
        isOpen={isDeleteAsset}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={'Delete Asset(s)'}
        content={'Are you sure you want to delete the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteAsset(false);
          setSelectedAssetIdForDelete(null);
        }}
        Button2={handleDeleteAssets}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleCancelDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title={'Discard'}
        content={'Are you sure you want to discard this asset creation. All entered information will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          handleCancelDialogClose();
          localStorage.setItem('createAsset', 'false');
        }}
        Button2={() => {
          handleCancelDialogClose();
          setCreateDrawer(false);
          showSnackbar('warning', 'All unsaved changes have been discarded');
          resetTheForm();
          localStorage.setItem('createAsset', 'false');
        }}
      />
      <CustomDialog
        isOpen={isMoveRequestCancelDialogOpen}
        onClose={handleMoveRequestCancelDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title={'Discard'}
        content={'Are you sure you want to discard this move request creation. All entered information will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          handleMoveRequestCancelDialogClose();
        }}
        Button2={() => {
          handleMoveRequestCancelDialogClose();
          setIsProceed(false);
          showSnackbar('warning', 'All unsaved changes have been discarded');
          resetMoveRequestForm();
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
          //setActiveStep(0);
          handleCancelDialogClose();
          BulkCreationDrawerClose();
          showSnackbar('warning', 'All unsaved changes are discarded!');
          //resetTheForm();
        }}
      />

      {/* Asset Creation Drawer */}
      <CreationEditPage
        isDrawerOpen={isAssetCreationDrawerOpen}
        onDrawerClose={handleCreationEditDrawerClose}
        assetId={selectedAssetIdForEdit || undefined}
        onAssetCreated={handleAssetCreated}
        onAssetUpdated={handleAssetUpdated}
      />

      {/* Light Gallery for Asset Images */}
      <LightGallery
        onInit={onInitLightGallery}
        onAfterClose={() => setSelectedAssetIdForGallery(null)}
        addClass='lightGallery-Wrapper'
        dynamic={true}
        plugins={[lgZoom, lgThumbnail]}
        download={true}
        dynamicEl={dynamicEl}
      ></LightGallery>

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
