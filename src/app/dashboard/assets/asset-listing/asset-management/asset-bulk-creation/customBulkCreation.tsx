'use client';

import React, { useCallback, useEffect, useState, useMemo, useRef, RefObject, FC } from 'react';
import * as Yup from 'yup';
import { useFormik, FormikHelpers } from 'formik';
import { useRouter } from 'next/navigation';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { paths } from 'src/paths';
import NextLink from 'next/link';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { AvatarGroup, Switch, Table, TableBody, TableCell, TableRow } from '@mui/material';
import { locationRows } from 'src/app/dashboard/my-projects/table-data/project-locations';
import {
  bulkUploadRows,
  defaultTicketRows,
} from 'src/app/dashboard/tickets/table-data/ticket-table';
import LinearProgress from '@mui/material/LinearProgress';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {
  Autocomplete,
  Select,
  Menu,
  MenuItem,
  IconButton,
  Box,
  Breadcrumbs,
  Button,
  ButtonProps,
  Card,
  CardContent,
  Chip,
  Link,
  Stack,
  TextField,
  Typography,
  Stepper,
  Step,
  StepButton,
  Divider,
  SvgIcon,
  Skeleton,
  OutlinedInput,
  InputAdornment,
  useMediaQuery,
  FormControlLabel,
  Checkbox,
  useTheme,
  Tooltip,
  Avatar,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import type { Theme } from '@mui/material/styles/createTheme';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMemo,
  faXmark,
  faListCheck,
  faCalendarDays,
  faEllipsisStrokeVertical,
  faAngleDown,
  faPlus,
  faTrash,
  faCircleExclamation,
  faFileArrowUp,
  faFileArrowDown,
  faGears,
} from '@fortawesome/pro-light-svg-icons';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  convertHexToRGBA,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  GridColDef,
  GridDensity,
  GridRowSelectionModel,
  GridFilterModel,
  GridPaginationModel,
  GridColumnGroupingModel,
  DataGridPremiumProps,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  GridRenderCellParams,
  gridFilteredDescendantCountLookupSelector,
  useGridApiContext,
  useGridSelector,
  GridApi,
  GridRowModel,
  GridRowId,
  GridTreeNode,
  useGridApiRef,
} from '@mui/x-data-grid-premium';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { green, success, info, warning, error } from 'src/theme/colors';
import { CustomGridTreeDataGroupingCell } from 'src/custom-components/custom-grid-tree/customGridTreeDataGroupingCell';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { faFlagPennant } from '@fortawesome/pro-solid-svg-icons';
import { SelectMultipleLocationDrawer } from 'src/app/dashboard/tickets/tickets-select-multi-location-drawer/selectMultiLocationsDrawer';
import CustomAssigneeEditComponent from 'src/custom-components/custom-assignee-edit/custom-assignee-edit';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import Popover from '@mui/material/Popover';
import { faCircleCheck } from '@fortawesome/pro-regular-svg-icons';

export interface TaskRow {
  id: number;
  ticket: string;
  streetAddress?: string;
  assigne1?: string[];
  assigne2?: string[];
  assigne3?: string[];
  assigne4?: string[];
  plannedDate?: string;
  comments?: string;
  description?: string;
}
const Project = [
  {
    id: 0,
    name: 'None',
  },
  {
    id: 1,
    name: '5G RAN Deployment',
  },
  {
    id: 2,
    name: 'Capacity Enhancement',
  },
  {
    id: 3,
    name: 'Fiber Deployment',
  },
  {
    id: 4,
    name: 'Power System Upgrade',
  },
  {
    id: 5,
    name: 'Antenna Installation',
  },
  {
    id: 6,
    name: 'Asset Audit',
  },
  {
    id: 7,
    name: 'EV Charger Deployment',
  },
];
const Category = [
  {
    id: 0,
    name: 'Base Band Unit',
  },
  {
    id: 1,
    name: 'GSM',
  },
  {
    id: 2,
    name: 'Generator',
  },
  {
    id: 3,
    name: 'GSM Antenna',
  },
  {
    id: 4,
    name: 'Rectifier',
  },
  {
    id: 5,
    name: 'Microwave',
  },
  {
    id: 6,
    name: 'Remote Radio Unit',
  },
  {
    id: 7,
    name: 'Router',
  },
  {
    id: 8,
    name: 'Pandhandle',
  },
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
  locationType: string[];
  city: string[];
  state: string[];
  region: string[];
  //locationID: string[];
};

interface BulkUpdateDrawerProps {
  onNext?: () => void | any;
  closeDrawer?: () => void | any;
  currentStep?: number;
  formNextEnable?: boolean;
  setUploadDone?: React.Dispatch<React.SetStateAction<boolean>>;
  setImportDone?: React.Dispatch<React.SetStateAction<boolean>>;
  setImportSuccessful?: React.Dispatch<React.SetStateAction<boolean>>;
  isValidateDone?: boolean;
  setReviewDone?: React.Dispatch<React.SetStateAction<boolean>>;
  resetForm?: boolean;
  onUpdateStepper?: (type: string, workflow: string) => void;
  isReviewDone?: boolean;
  isErrorEditable?: boolean;
  setErrorEditable?: (editable: boolean) => void;
  setRowWithErrors?: (errors: TaskRow[]) => void;
}

export const BulkCreationDrawer: FC<BulkUpdateDrawerProps> = ({
  onNext,
  closeDrawer,
  currentStep = 0,
  onUpdateStepper,
  setUploadDone,
  setImportSuccessful,
  setImportDone,
  isValidateDone,
  setReviewDone,
  formNextEnable = false,
  resetForm = false,
  isReviewDone,
  isErrorEditable = false,
  setErrorEditable,
  setRowWithErrors,
}) => {
  const loading = useLoadingDelay(1000);
  const router = useRouter();
  const theme = useTheme();
  const isMounted = useMounted();
  const queryRef = useRef<HTMLInputElement | null>(null);
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const [isImportSuccess, setImportSuccess] = useState(false);
  const [hover1, setHover1] = useState(false);
  const [hover2, setHover2] = useState(false);
  const [hover3, setHover3] = useState(false);
  const [isMethod, setMethod] = useState<string>('');

  const [files, setFiles] = useState<File[]>([]);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);
  const [assigneeCount, setAssigneeCount] = React.useState<any | null>(null); // Start with null
  const [progress, setProgress] = React.useState(0);
  const [progressDownload, setProgressDownload] = React.useState(0);
  const [showDownloadProgress, setShowDownloadProgress] = useState(false);
  const [isDownloadRunning, setDownloadRunning] = useState(false);
  const [allFieldsSelected, setAllFieldsSelected] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [isUploadDocumentComplete, setUploadDocumentComplete] = useState<boolean>(false);
  const [bannerState, setBannerState] = useState<boolean>(true);
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const [isDeleteDialog, setDeleteDialog] = useState(false);
  const [isUploadDialog, setUploadDialog] = useState(false);
  const [locationTaskAssign, setLocationTaskAssign] = React.useState<TaskRow[]>(bulkUploadRows);
  const [errorRows, setErrorRows] = React.useState<TaskRow[]>([]);
  const totalRows = locationTaskAssign.length + 42; // Total number of rows (including the 42 additional rows)
  const successfulRows = totalRows - errorRows.length; // Number of successful rows

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const startCounter = () => {
    setProgress(0); // Reset counter if needed
    setShowProgress(true);
    setIsRunning(true);
  };

  const handleBannerStateChange = (state: boolean) => {
    setBannerState(false);
  };

  const startDownloadCounter = () => {
    setProgressDownload(0); // Reset counter if needed
    setShowDownloadProgress(true);
    setDownloadRunning(true);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/assets/Bulk-Asset-Creation-Template.xlsx'; // Specify the file path or URL here
    link.download = 'template-file.xlsx'; // Specify the file name here
    link.click();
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

  const [drawerOpen, setDraweropen] = useState<boolean>(false);
  const [multipleLocationDrawer, setMultipleLocationDrawer] = useState<boolean>(false);
  const [selectedTicketType, setSelectedTicketType] = useState<string[]>([]);
  const [selectedCategoryDownload, setSelectedCategoryDownload] = useState<string[]>([]);
  const [selectedLocationDownload, setSelectedLocationDownload] = useState<string[]>([]);
  const [selectedTicketFormDownload, setSelectedTicketFormDownload] = useState<string[]>([]);
  const [selectedProjectDownload, setSelectedProjectDownload] = useState<string[]>([]);
  const [summaryText, setSummaryText] = useState('');
  const [selectedTicketForm, setSelectedTicketForm] = useState<string[]>([]);
  const [isStartDate, setStartDate] = useState<any>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<string[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<string[]>([]);
  const [singleLocationSelected, setSingleLocationSelected] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');
  const [selectedLocations, setSelectedLocations] = useState(false);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';

  // ---------------------------------------------------------------------------------------------------------------------------

  const [showAllRows, setShowAllRows] = useState<boolean>(true);
  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [locationRowsAssign, setLocationRowsAssign] = React.useState(locationRows);
  const showPaginationLocationAssign = locationRows.length >= 100;
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [],
  });
  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });
  const showPagination = locationTaskAssign.length >= 100; // Determine if pagination should be shown
  const [selectedLocationRows, setSelectedLocationRows] = React.useState<any>([]);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationRows.length} rows`
  );
  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);
  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);

  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);

  const [locationType, setLocationType] = useState<filterHeaderType[]>([]); // Specify the type here
  const [city, setCity] = useState<filterHeaderType[]>([]);
  const [state, setState] = useState<filterHeaderType[]>([]);
  const [region, setRegion] = useState<filterHeaderType[]>([]);
  const [locationID, setLocationId] = useState<filterHeaderType[]>([]);

  const [initialLocationType, setInitialLocationType] = useState<filterHeaderType[]>([]);
  const [initialCity, setInitialCity] = useState<filterHeaderType[]>([]);
  const [initialState, setInitialState] = useState<filterHeaderType[]>([]);
  const [initialRegion, setInitialRegion] = useState<filterHeaderType[]>([]);
  const [initialLocationId, setInitialLocationId] = useState<filterHeaderType[]>([]);
  const { changeMenu, toggleMenu } = useUI();
  const [navMenu, setNavMenu] = useState<Boolean>(false);

  const [onFilterClick, setOnFilterClick] = useState<boolean>(false);
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    State: [], // Initially empty
    City: [], 
  });
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue((prevValues) => ({
      ...prevValues,
      [categoryName]: newValue, // Update the selectedValue for the specific category
    }));
  };
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    // 'Location ID': {
    //   name: 'Location ID',
    //   items: locationID,
    //   onChange: setLocationId,
    //   isExpanded: true,
    // },
    'Location Type': {
      name: 'Location Type',
      items: locationType,
      onChange: setLocationType,
      isExpanded: true,
      fieldType: 'text',
    },
    City: {
      name: 'City',
      items: city,
      onChange: setCity,
      selectedDropdownValue: selectedDropdownValue['City'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('City'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    State: {
      name: 'State',
      items: state,
      onChange: setState,
      selectedDropdownValue: selectedDropdownValue['State'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('State'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    Region: {
      name: 'Region',
      items: region,
      onChange: setRegion,
      isExpanded: true,
      fieldType: 'text',
    },
  };

  const [appliedFilters, setAppliedFilters] = useState({
    // locationID: [],
    locationType: [],
    city: [],
    state: [],
    region: [],
  });

  //   ------------------------------------------------------ Functions ------------------------------------------------

  const getCellClassName = (params: Params) => {
    const { id, field } = params;
    return editedCells[id] && editedCells[id][field] ? 'edited-cell' : '';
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

  const clearSelectionClose = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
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

  const allRowSelectionButtonClick = () => {
    setSelectedRows(locationRows.map((row) => row.id));
    setSelectedLocationRows(locationRows.map((row) => row.locationId));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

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

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
        // Check if any filters are applied
        const hasActiveFilters = Object.values(appliedFilters || {}).some(
          (filter) => Array.isArray(filter) && filter.length > 0
        );
    
        // If no rows are selected and no filters are applied, show all rows
        if (selectedRows.length === 0 && !hasActiveFilters) {
          return locationRowsAssign;
        }
    // Filter the selected rows if showAllRows is false
    const rowsToFilter = showAllRows
      ? locationRowsAssign
      : locationRowsAssign.filter((row) => selectedRows.includes(row.id));

    // Now apply the custom filters to the filtered rows
    const filteredRows = rowsToFilter.filter((row) => {
      let matches = true;

      // if (appliedFilters?.locationID?.length > 0) {
      //   matches =
      //     matches && appliedFilters.locationID.some((locationID) => row.locationId === locationID);
      // }

      if (appliedFilters?.locationType?.length > 0) {
        matches =
          matches &&
          appliedFilters.locationType?.some((locationType) =>
            row.locationType.includes(locationType)
          );
      }

      if (appliedFilters?.city?.length > 0) {
        matches = matches && appliedFilters.city.some((city) => row.city === city);
      }

      if (appliedFilters?.state?.length > 0) {
        matches = matches && appliedFilters?.state.some((state) => row.state.includes(state));
      }

      if (appliedFilters?.region?.length > 0) {
        matches = matches && appliedFilters?.region.some((region) => row.region === region);
      }

      return matches;
    });

    return filteredRows;
  }, [appliedFilters, showAllRows]);

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      //locationID: [],
      locationType: [],
      city: [],
      state: [],
      region: [],
    });
    // Reset filters to their initial state
    setLocationType(initialLocationType);
    setCity(initialCity);
    setState(initialState);
    setRegion(initialRegion);
    setLocationId(initialLocationId);

    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      // Call handleClearAll from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.handleClearAll();
    }
  };

  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach((key) => {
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
    setOnFilterClick(true);
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  };

  const handleCloseAdvanceFilters = () => {
    setOnFilterClick(false);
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
    // Implement your filtering logic here
  };

  //   --------------------------------------------------- Datagrid Columns --------------------------------------------

  const assignLocationColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 120,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Location ID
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
              width={100}
            />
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
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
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
      minWidth: 120,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                City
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
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 120,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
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
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Region
              </Typography>
            )}
          </>
        );
      },
    },
  ];

  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = assignLocationColumns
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

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const locationTypeCountMap: { [key: string]: number } = {};
    const cityCountMap: { [key: string]: number } = {};
    const stateCountMap: { [key: string]: number } = {};
    const regionCountMap: { [key: string]: number } = {};
    const locationIdCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    locationRowsAssign.forEach((location) => {
      const { locationType, city, state, region, locationId } = location;

      // Count projects
      if (locationTypeCountMap[locationType]) {
        locationTypeCountMap[locationType]++;
      } else {
        locationTypeCountMap[locationType] = 1;
      }

      if (cityCountMap[city]) {
        cityCountMap[city]++;
      } else {
        cityCountMap[city] = 1;
      }

      if (stateCountMap[state]) {
        stateCountMap[state]++;
      } else {
        stateCountMap[state] = 1;
      }

      if (regionCountMap[region]) {
        regionCountMap[region]++;
      } else {
        regionCountMap[region] = 1;
      }

      if (locationIdCountMap[locationId]) {
        locationIdCountMap[locationId]++;
      } else {
        locationIdCountMap[locationId] = 1;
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
    const locationTypeArray = mapToArray(locationTypeCountMap);
    const cityArray = mapToArray(cityCountMap);
    const stateTypeArray = mapToArray(stateCountMap);
    const regionArray = mapToArray(regionCountMap);
    const locationIdArray = mapToArray(locationIdCountMap);

    setLocationType(locationTypeArray);
    setCity(cityArray);
    setState(stateTypeArray);
    setRegion(regionArray);
    setLocationId(locationIdArray);

    // Store initial states
    setInitialLocationType(locationTypeArray);
    setInitialCity(cityArray);
    setInitialState(stateTypeArray);
    setInitialRegion(regionArray);
    setInitialLocationId(locationIdArray);
  }, []);

  useEffect(() => {
    const initialColors = defaultTicketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isRunning) {
      const uploadTimer = setInterval(() => {
        setProgress((prevProgress) => {
          if (prevProgress >= 100) {
            showSnackbar('success', 'File uploaded successfully');
            if (setUploadDone) {
              setUploadDone(true);
            }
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
  }, [isRunning]);

  // ---------------------------------------------------------------------------------------------------------------------------

  const handleDrawerClose = () => {
    setDraweropen(false);
  };

  const handleMultipleLocationDrawerClose = () => {
    setMultipleLocationDrawer(false);
  };

  const handleCategoryDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketType = (newValue ?? '') as string;
    setSelectedCategoryDownload([newTicketType]);
  };

  const handleProjectDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newProject = (newValue ?? '') as string;
    setSelectedProjectDownload([newProject]);
    // Clear selectedLocationRows if no project is selected
    if (newValue === null) {
      clearSelectionClose();
      setSelectedLocations(false);
      setSingleLocationSelected(false);
      setLocationInputValue('');
    }
  };
  const handleClearAllChange = () => {
    setSelectedProjectDownload(['']);
    setSelectedCategoryDownload(['']);
    setSelectedTicketFormDownload(['']);
    setSummaryText('');
    clearSelectionClose();
    setSelectedLocations(false);
    setSingleLocationSelected(false);
    setLocationInputValue('');
  };

  const renderEditInputCell: GridColDef['renderCell'] = (params) => {
    // return <CustomEditComponent {...params} />;
    return (
      <CustomAssigneeEditComponent
        {...params} // Pass down all the parameters to the custom edit component
        assignedRows={locationTaskAssign}
        setAssignedRows={setLocationTaskAssign}
        setEditedCells={setEditedCells}
        rowDataset={bulkUploadRows}
        avatarBackgroundColors={avatarBackgroundColors}
      />
    );
  };
  const renderLimitedTags = (params: any) => {
    return (
      <>
        <Box>
          <Stack
            direction="row"
            gap={0.5}
            alignItems="center"
            sx={{
              '& .MuiAvatar-circular.MuiAvatar-colorDefault': {
                width: 24,
                height: 24,
              },
            }}
          >
            {params.value.length > 1 ? (
              <AvatarGroup max={3}>
                {/* Render Avatars for each item in params.value */}
                {params.value.map((item: any, index: number) => (
                  <Tooltip
                    title={item}
                    key={index}
                  >
                    <Avatar
                      sx={{
                        width: 24,
                        height: 24,
                        marginRight: '0 !important',
                        backgroundColor:
                          avatarBackgroundColors.find((color) => color.id === index)?.color ||
                          '#FFFFFF',
                      }}
                    >
                      {generateAvatarInitials(item)}
                    </Avatar>
                  </Tooltip>
                ))}
              </AvatarGroup>
            ) : params.value && params.value.length === 1 ? ( // Check if params.value is truthy and non-empty
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    mr: 1,
                    backgroundColor:
                      avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                      '#FFFFFF',
                  }}
                >
                  {generateAvatarInitials(params.value)}
                </Avatar>
                {params.value}
              </div>
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Please Select
              </Typography>
            )}
          </Stack>
        </Box>
      </>
    );
  };

  const validateDateFormat = (value: string) => {
    const regexMMDDYYYY = /^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/\d{4}$/;
    const regexDDMMYYYY = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
    return regexMMDDYYYY.test(value) || regexDDMMYYYY.test(value);
  };
  const getCellClass = (value: any) => {
    // Check if value is undefined, null, or an empty array
    return !value || (Array.isArray(value) && value.length === 0) ? 'error-cell' : 'filled-cell';
  };

  const getCellClassForRow = (params: any) => {
    const row = params.row;
    const columnField = params.field;
    // Check if the cell's value is empty
    return getCellClass(row[columnField]);
  };

  const getRowsWithErrorCells = (rows: any) => {
    return rows.filter((row: any) =>
      Object.keys(row).some((columnField) => getCellClass(row[columnField]) === 'error-cell')
    );
  };

  useEffect(() => {
    const rowsWithErrorCells = getRowsWithErrorCells(locationTaskAssign);
    setErrorRows(rowsWithErrorCells);
    console.log('locationTaskAssign:', locationTaskAssign);
    console.log('rowsWithErrorCells:', rowsWithErrorCells);
    console.log('errorRows:', errorRows);
  }, [locationTaskAssign]);

  useEffect(() => {
    if (
      selectedProjectDownload[0] !== '' &&
      selectedProjectDownload.length > 0 &&
      selectedCategoryDownload[0] !== '' &&
      selectedCategoryDownload.length > 0
    ) {
      setAllFieldsSelected(false);
    } else {
      setAllFieldsSelected(true);
    }
  }, [selectedCategoryDownload, selectedProjectDownload]);

  useEffect(() => {
    if (isDownloadRunning) {
      const downloadTimer = setInterval(() => {
        setProgressDownload((prevProgress) => {
          if (prevProgress >= 100) {
            showSnackbar('success', 'Template ready for download');
            setShowDownloadProgress(false);
            clearInterval(downloadTimer);
            setDownloadRunning(false);
            handleDownload();
            return prevProgress;
          }
          return prevProgress + 50;
        });
      }, 500);

      return () => clearInterval(downloadTimer);
    }
  }, [isDownloadRunning]);

  useEffect(() => {
    const storedValue = localStorage.getItem('changeMenu');
    setNavMenu(storedValue ? JSON.parse(storedValue) : false);
  }, [navMenu]);

  const updateLocationTaskAssign = (id: number, field: any, value: any) => {
    setLocationTaskAssign((prevRows) => {
      const updatedRows = prevRows.map((row) => (row.id === id ? { ...row, [field]: value } : row));
      const rowsWithErrorCells = getRowsWithErrorCells(updatedRows);
      setErrorRows(rowsWithErrorCells);
      if (setRowWithErrors) {
        setRowWithErrors(rowsWithErrorCells);
      }
      return updatedRows;
    });
  };

  const setLocalStorage = () => {
    localStorage.setItem('changeMenu', JSON.stringify(!navMenu));
    setNavMenu(!navMenu);
  };

  const CustomEditCell = (params: any) => {
    const { id, field, value } = params;

    const handleChange = (event: any) => {
      let newValue = event.target.value;

      //If the field is a date, parse it as a Date object
      if (params.colDef.type === 'date') {
        newValue = event.target.value ? new Date(event.target.value) : null;
        // newValue = new Date(newValue);
      }

      // Update the cell in DataGrid and locationTaskAssign state
      params.api?.setEditCellValue({ id, field, value: newValue }, event);
      updateLocationTaskAssign(id, field, newValue);
    };

    // Conditionally render a date picker or text field based on the column type
    return params.colDef.type === 'date' ? (
      <TextField
        type="date"
        value={value ? value?.toISOString().split('T')[0] : ''} // Format date for input type="date"
        onChange={handleChange}
        variant="outlined"
        size="small"
        fullWidth
      />
    ) : (
      <TextField
        value={value || ''}
        onChange={handleChange}
        variant="outlined"
        size="small"
      />
    );
  };

  const [popoverAnchorEl, setPopoverAnchorEl] = React.useState<HTMLElement | null>(null);

  const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>) => {
    setPopoverAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setPopoverAnchorEl(null);
  };

  const openPopover = Boolean(popoverAnchorEl);

  const ticketsColumns: GridColDef[] = [
    {
      field: 'ticket',
      headerName: 'Location ID',
      minWidth:
        macSize && !laptopSize && !laptopSmallSize
          ? 180
          : laptopSize && !laptopSmallSize
          ? 130
          : laptopSmallSize
          ? 130
          : 235,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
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
                Location ID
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
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'streetAddress',
      headerName: 'Street Address',
      minWidth: macSize ? 180 : 250,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      editable: isErrorEditable ? true : false,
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
                Street Address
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
      renderEditCell: CustomEditCell,
    },
    {
      field: 'plannedDate',
      headerName: 'Planned Date',
      editable: isErrorEditable ? true : false,
      minWidth: 160,
      flex: 0.1,
      display: 'flex',
      // cellClassName: 'error-cell',
      cellClassName: getCellClassForRow,
      type: 'date',
      pastedValueParser: (value, params) => {
        return validateDateFormat(value) ? new Date(value) : params.value;
      },
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Planned Date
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
              width={150}
            />
          ) : (
            <>
              <Tooltip
                title={
                  <>
                    <Typography variant="h6">Missing Data</Typography>
                    <List>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon sx={{ mr: 1 }}>
                          <SvgIcon
                            sx={{
                              fontSize: 14,
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? '#10B981' : '#10B981',
                            }}
                          >
                            <FontAwesomeIcon icon={faCircleCheck} />
                          </SvgIcon>
                        </ListItemIcon>
                        <ListItemText
                          primary={<Typography variant="body2">Single-line item</Typography>}
                        />
                      </ListItem>
                    </List>
                  </>
                }
                placement="right"
                arrow
              >
                <Box
                  sx={{ width: '100%', height: '100%', position: 'relative' }}
                >
                  {formatCustomCompleteDate(params.value, storedDateFormat)}
                  <Box sx={{ position: 'absolute', right: 0, top: '16px' }}>
                    <SvgIcon
                      sx={{
                        fontSize: 14,
                        color: (theme) =>
                          theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900',
                        ml: '4px',
                      }}
                    >
                      <FontAwesomeIcon icon={faCircleExclamation} />
                    </SvgIcon>
                  </Box>
                </Box>
              </Tooltip>
            </>
          )}
        </>
      ),
      renderEditCell: isErrorEditable ? CustomEditCell : undefined,
    },
    {
      field: 'assigne1',
      headerName: 'Assigne 1',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne1: newValue };
      },
    },
    {
      field: 'assigne2',
      headerName: 'Assigne 2',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne2: newValue };
      },
    },
    {
      field: 'assigne3',
      headerName: 'Assigne 3',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne3: newValue };
      },
    },
    {
      field: 'assigne4',
      headerName: 'Assigne 4',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne4: newValue };
      },
    },
    {
      field: 'description',
      headerName: 'Description',
      minWidth: macSize ? 250 : 350,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      editable: isErrorEditable ? true : false,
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
                Description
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
            <Box
              sx={{
                width: '100%',
                textOverflow: 'ellipses',
                overflow: 'hidden',
                whiteSpace: 'no-wrap',
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
      renderEditCell: CustomEditCell,
    },
    {
      field: 'comments',
      headerName: 'Comments',
      minWidth: macSize ? 180 : 250,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      editable: isErrorEditable ? true : false,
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
                Comments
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
      renderEditCell: CustomEditCell,
    },
  ];

  useEffect(() => {
    if (isValidateDone && errorRows.length === 0) {
      if (setImportDone) {
        setImportDone(true);
      }
      // showSnackbar('success', 'Data have been validated successfully');
      setImportSuccess(true);
      if (setImportSuccessful) {
        setImportSuccessful(true);
      }
    }
  }, [isValidateDone, errorRows]);

  return (
    <>
      <Grid container>
        <Grid
          xl={12}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          <Stack
            alignItems="center"
            sx={{ width: '100%', height: '100%' }}
          >
            {currentStep === 0 && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    height: 'calc(100vh - 90px)',
                    marginBottom: '8px !important',
                  }}
                >
                  <Stack
                    /* my={laptopSmallSize ? 8 : 24} */
                    alignItems="center"
                    sx={{ width: '100%', height: '100%' }}
                  >
                    <Grid
                      xl={8}
                      lg={12}
                      sx={{ margin: 'auto' }}
                    >
                      <Stack
                        display="flex"
                        justifyContent="center"
                        gap={5.25}
                        direction="row"
                        alignItems="center"
                        sx={{ minWidth: '70%' }}
                      >
                        <Box
                          sx={{ height: '500px', width: '500px', position: 'relative' }}
                          onMouseEnter={() => setHover2(true)}
                          onMouseLeave={() => setHover2(false)}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              border: hover2 ? '2px solid #6366F1' : 'none',
                              borderRadius: '20px',
                              pointerEvents: 'none',
                            }}
                          />
                          <Card sx={{ height: '100%', width: '100%' }}>
                            <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                              <Stack
                                sx={
                                  {
                                    /* height: '80px',
                                  width: '80px',
                                  backgroundColor: '#6366F1',
                                  borderRadius: '20px', */
                                  }
                                }
                              >
                                <SvgIcon sx={{ fontSize: '60px', color: '#6366F1' }}>
                                  <FontAwesomeIcon icon={faFileArrowDown} />
                                </SvgIcon>
                              </Stack>
                              <Stack
                                my={3}
                                gap={1}
                                sx={{ width: '100%' }}
                              >
                                <Typography variant="h6">Download Template</Typography>
                                <Typography variant="body2">
                                  Select Categories to generate a template. Fill in the sheet and
                                  upload it to create assets in bulk
                                </Typography>
                              </Stack>
                              <Stack spacing={2}>
                                <Autocomplete
                                  fullWidth
                                  options={Project.map((type) => type.name).concat(
                                    selectedProjectDownload
                                  )}
                                  onChange={handleProjectDownloadChange}
                                  value={
                                    selectedProjectDownload.length > 0 &&
                                    selectedProjectDownload[0] !== ''
                                      ? selectedProjectDownload[0]
                                      : null
                                  }
                                  filterSelectedOptions
                                  ChipProps={{
                                    size: 'small',
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      fullWidth
                                      label="Project"
                                      required
                                    />
                                  )}
                                />
                                {!selectedLocations ? (
                                  <Button
                                    variant="outlined"
                                    color="primary"
                                    disabled={
                                      selectedProjectDownload[0] !== '' &&
                                      selectedProjectDownload.length > 0
                                        ? false
                                        : true
                                    }
                                    onClick={() => {
                                      setMultipleLocationDrawer(true);
                                    }}
                                  >
                                    Select Location(s)
                                  </Button>
                                ) : (
                                  <Stack
                                    flexDirection="row"
                                    gap={2}
                                    justifyContent="space-between"
                                    alignItems="center"
                                  >
                                    <Stack
                                      flexDirection="row"
                                      gap={1}
                                    >
                                      {selectedLocationRows.length > 0 &&
                                        selectedLocationRows
                                          .slice(0, 3)
                                          .map((locationId: string, index: number) => (
                                            <Chip
                                              sx={{
                                                backgroundColor: 'primary.light',
                                                color: 'primary.main',
                                                height: '28px',
                                              }}
                                              onClick={() => {
                                                setMultipleLocationDrawer(true);
                                                handleShowSelected();
                                              }}
                                              key={index}
                                              label={locationId}
                                            />
                                          ))}
                                      {selectedLocationRows.length > 3 && (
                                        <Chip
                                          color="primary"
                                          sx={{
                                            height: '28px',
                                          }}
                                          onClick={() => {
                                            setMultipleLocationDrawer(true);
                                            handleShowSelected();
                                          }}
                                          label={'+ ' + (selectedLocationRows.length - 3) + ' more'}
                                        />
                                      )}
                                    </Stack>
                                    <Stack>
                                      <Button
                                        variant="text"
                                        color="primary"
                                        onClick={() => {
                                          clearSelectionClose();
                                          setSelectedLocations(false);
                                          setSingleLocationSelected(false);
                                          setLocationInputValue('');
                                        }}
                                      >
                                        Clear All
                                      </Button>
                                    </Stack>
                                  </Stack>
                                )}
                                <Autocomplete
                                  fullWidth
                                  options={Category.map((type) => type.name).concat(
                                    selectedCategoryDownload
                                  )}
                                  disabled={
                                    selectedLocationRows[0] !== '' &&
                                    selectedLocationRows.length > 0
                                      ? false
                                      : true
                                  }
                                  onChange={handleCategoryDownloadChange}
                                  value={
                                    selectedCategoryDownload.length > 0 &&
                                    selectedCategoryDownload[0] !== ''
                                      ? selectedCategoryDownload[0]
                                      : null
                                  }
                                  filterSelectedOptions
                                  ChipProps={{
                                    size: 'small',
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      label="Categories"
                                      required
                                    />
                                  )}
                                />

                                {showDownloadProgress && (
                                  <LinearProgress
                                    variant="determinate"
                                    value={progressDownload}
                                  />
                                )}

                                <Stack
                                  flexDirection="row"
                                  gap={2}
                                >
                                  <Button
                                    onClick={startDownloadCounter}
                                    variant="contained"
                                    color="primary"
                                    disabled={allFieldsSelected}
                                  >
                                    Download
                                  </Button>
                                  <Button
                                    onClick={handleClearAllChange}
                                    variant="contained"
                                    color="primary"
                                    disabled={
                                      selectedProjectDownload[0] !== '' &&
                                      selectedProjectDownload.length > 0
                                        ? false
                                        : true 
                                    }
                                  >
                                    Clear
                                  </Button>
                                </Stack>
                              </Stack>
                            </CardContent>
                          </Card>
                        </Box>

                        <Box
                          sx={{
                            height: '500px',
                            width: '500px',
                            position: 'relative',
                          }}
                          onMouseEnter={() => setHover1(true)}
                          onMouseLeave={() => setHover1(false)}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              border: hover1 ? '2px solid #6366F1' : 'none',
                              borderRadius: '20px',
                              pointerEvents: 'none',
                            }}
                          />
                          <Card sx={{ height: '100%', width: '100%' }}>
                            <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                              <Stack>
                                <SvgIcon sx={{ fontSize: '60px', color: '#15B79E' }}>
                                  <FontAwesomeIcon icon={faFileArrowUp} />
                                </SvgIcon>
                              </Stack>
                              <Stack
                                my={3}
                                gap={1}
                                sx={{ width: '100%' }}
                              >
                                <Typography variant="h6">Upload Template</Typography>
                                <Typography variant="body2">
                                  To create assets in bulk, upload your prepared template
                                </Typography>
                              </Stack>
                              <Stack>
                                <FileDropzone
                                  accept={{ 'document/*': ['.csv', '.xlsx'] }}
                                  caption="Upload an Excel or CSV file to create assets in bulk"
                                  maxFiles={1}
                                  multiple={false}
                                  files={files}
                                  onDrop={handleFilesDrop}
                                  onRemove={handleFileRemove}
                                  onRemoveAll={handleFilesRemoveAll}
                                  removeAllText="Discard"
                                  onUpload={startCounter}
                                  uploadDone={isUploadDocumentComplete}
                                />
                                {showProgress && (
                                  <Stack
                                    mt={1}
                                    gap={0.5}
                                    flexDirection={'row'}
                                    alignItems={'center'}
                                  >
                                    <Box sx={{ width: '100%', mr: 1 }}>
                                      <LinearProgress
                                        variant="determinate"
                                        value={progress}
                                      />
                                    </Box>
                                    <Box sx={{ minWidth: 35 }}>
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                      >{`${Math.round(progress)}%`}</Typography>
                                    </Box>
                                  </Stack>
                                )}
                              </Stack>
                            </CardContent>
                          </Card>
                        </Box>
                      </Stack>
                    </Grid>
                  </Stack>
                </Box>
              </>
            )}
            {currentStep === 1 && (
              <>
                {!isImportSuccess ? (
                  <Box
                    sx={{
                      width: '100%',
                      marginBottom: '8px !important',
                    }}
                  >
                    <Grid
                      xl={12}
                      lg={12}
                      sx={{ margin: 'auto' }}
                    >
                      <Stack
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        mt={isErrorEditable ? 0 : 2}
                        px={2}
                        sx={{
                          height: '100%',
                        }}
                      >
                        <Stack
                          spacing={2}
                          sx={{ width: '100%' }}
                        >
                          {!isErrorEditable && (
                            <>
                              <Stack
                                flexDirection="row"
                                gap={2}
                              >
                                <Alert
                                  severity="error"
                                  sx={{ flexGrow: 1 }}
                                >
                                  {errorRows.length} rows failed validation. Please fix the errors
                                  and validate again
                                </Alert>
                                <Button
                                  sx={{ minWidth: '98px' }}
                                  onClick={() => {
                                    if (setErrorEditable) {
                                      setErrorEditable(true);
                                    }
                                    if (setReviewDone) {
                                      setReviewDone(true);
                                    }
                                  }}
                                >
                                  Review
                                </Button>
                              </Stack>
                              <Stack
                                flexDirection="row"
                                gap={2}
                              >
                                <Alert
                                  severity="success"
                                  sx={{ flexGrow: 1 }}
                                >
                                  {successfulRows} rows successfully validated and uploaded
                                </Alert>
                                <Button
                                  onClick={() => {
                                    setUploadDialog(true);
                                  }}
                                >
                                  Proceed
                                </Button>
                              </Stack>
                            </>
                          )}
                          <>
                            {!isReviewDone ? (
                              <div
                                style={{
                                  height: isErrorEditable
                                    ? 'calc(100vh - 156px)'
                                    : 'calc(100vh - 246px)',
                                  width: '100%',
                                }}
                              >
                                <StyledDataGrid
                                  className="editableDrawerTables"
                                  //rows={isValidateDone ? errorRows : locationTaskAssign}
                                  rows={locationTaskAssign}
                                  columns={ticketsColumns}
                                  density={density}
                                  onDensityChange={(newDensity) => setDensity(newDensity)}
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
                                        plannedDate: true,
                                      },
                                    },
                                    pinnedColumns: {
                                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
                                    },
                                  }}
                                  // getRowClassName={(params) => {
                                  //   // Highlight rows with errors when validation is shown
                                  //   if (errorRows.some((err) => err.id === params.row.id)) {
                                  //     return 'super-app-theme--error';
                                  //   }
                                  //   return `super-app-theme--${params.row.status}`;
                                  // }}
                                  getRowClassName={(params) =>
                                    `super-app-theme--${params.row.status}`
                                  }
                                  pageSizeOptions={[25, 50, 100]}
                                  checkboxSelection
                                  disableRowSelectionOnClick
                                  disableAggregation
                                  disableRowGrouping
                                  hideFooterRowCount
                                  hideFooter
                                  hideFooterSelectedRowCount
                                  onCellEditStop={(
                                    params: GridCellEditStopParams,
                                    event: MuiEvent
                                  ) => {
                                    if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                                      event.defaultMuiPrevented = true;
                                    }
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
                                      // setFilterButtonEl,
                                      setColumnsButtonEl,
                                      setFilterActive,
                                      loadingState: loading,
                                      RowSelectionModel: rowSelectionModel,
                                      onCustomFilterButtonClick,
                                      showCustomFilterButton: false,
                                      appliedFilterCount, // Use memoized filter count here
                                      resetFilters,
                                      showCreateButton: false,
                                      showFilterButton: false,
                                      showColumnsButton: false,
                                      showDensitySelector: false,
                                      showTrashButton: true,
                                      onTrashButtonClick: () => {
                                        setDeleteDialog(true);
                                      },
                                      showEllipsisMenuButton: false,
                                      showEllipsisButton: false,
                                    },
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
                            ) : (
                              <div
                                style={{
                                  height: isErrorEditable
                                    ? 'calc(100vh - 156px)'
                                    : 'calc(100vh - 246px)',
                                  width: '100%',
                                }}
                              >
                                <StyledDataGrid
                                  className="editableDrawerTables"
                                  //rows={isValidateDone ? errorRows : locationTaskAssign}
                                  rows={locationTaskAssign}
                                  columns={ticketsColumns}
                                  density={density}
                                  onDensityChange={(newDensity) => setDensity(newDensity)}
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
                                        plannedDate: true,
                                      },
                                    },
                                    pinnedColumns: {
                                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
                                    },
                                  }}
                                  getRowClassName={(params) =>
                                    `super-app-theme--${params.row.status}`
                                  }
                                  pageSizeOptions={[25, 50, 100]}
                                  checkboxSelection
                                  disableRowSelectionOnClick
                                  disableAggregation
                                  disableRowGrouping
                                  hideFooterRowCount
                                  hideFooter
                                  hideFooterSelectedRowCount
                                  onCellEditStop={(
                                    params: GridCellEditStopParams,
                                    event: MuiEvent
                                  ) => {
                                    if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                                      event.defaultMuiPrevented = true;
                                    }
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
                                      // setFilterButtonEl,
                                      setColumnsButtonEl,
                                      setFilterActive,
                                      loadingState: loading,
                                      RowSelectionModel: rowSelectionModel,
                                      onCustomFilterButtonClick,
                                      showCustomFilterButton: false,
                                      appliedFilterCount, // Use memoized filter count here
                                      resetFilters,
                                      showCreateButton: false,
                                      showFilterButton: false,
                                      showColumnsButton: false,
                                      showDensitySelector: false,
                                      showTrashButton: true,
                                      onTrashButtonClick: () => {
                                        setDeleteDialog(true);
                                      },
                                      showEllipsisMenuButton: false,
                                      showEllipsisButton: false,
                                    },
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
                            )}
                          </>
                          {/* <div
                            style={{
                              height: isErrorEditable
                                ? 'calc(100vh - 156px)'
                                : 'calc(100vh - 246px)',
                              width: '100%',
                            }}
                          >
                            <StyledDataGrid
                              className="editableDrawerTables"
                              rows={isValidateDone ? errorRows : locationTaskAssign}
                              // rows={locationTaskAssign}
                              columns={ticketsColumns}
                              density={density}
                              onDensityChange={(newDensity) => setDensity(newDensity)}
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
                                    plannedDate: true,
                                  },
                                },
                                pinnedColumns: {
                                  left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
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
                              onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                                if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                                  event.defaultMuiPrevented = true;
                                }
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
                                  // setFilterButtonEl,
                                  setColumnsButtonEl,
                                  setFilterActive,
                                  loadingState: loading,
                                  RowSelectionModel: rowSelectionModel,
                                  onCustomFilterButtonClick,
                                  showCustomFilterButton: false,
                                  appliedFilterCount, // Use memoized filter count here
                                  resetFilters,
                                  showCreateButton: false,
                                  showFilterButton: false,
                                  showColumnsButton: false,
                                  showDensitySelector: false,
                                  showTrashButton: true,
                                  onTrashButtonClick: () => {
                                    setDeleteDialog(true);
                                  },
                                  showEllipsisMenuButton: false,
                                  showEllipsisButton: false,
                                },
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
                          </div> */}
                        </Stack>
                      </Stack>
                    </Grid>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      width: '100%',
                      marginBottom: '8px !important',
                    }}
                  >
                    <Grid
                      xl={12}
                      lg={12}
                      sx={{ margin: 'auto' }}
                    >
                      <Stack
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        mt={2}
                        px={2}
                        sx={{
                          height: 'calc(100vh - 100px)',
                          margin: '0 auto',
                        }}
                      >
                        <Stack
                          sx={{ maxWidth: '450px', textAlign: 'center' }}
                          gap={3}
                          alignItems="center"
                        >
                          <SvgIcon sx={{ fontSize: '60px', color: '#6366F1' }}>
                            <FontAwesomeIcon icon={faGears} />
                          </SvgIcon>
                          {!showProgress ? (
                            <>
                               <Typography variant="h6">File Ready for Bulk Creation</Typography>
                              <Typography variant="body2">
                              The file has been uploaded successfully.
                                <br />
                                Review and confirm by clicking <strong>"Proceed to Bulk Creation"</strong>  to process the available 500 records.
                              </Typography>

                              <Button
                                variant="contained"
                                color="primary"
                                onClick={() => setShowProgress(true)}
                              >
                                Proceed to Bulk Creation
                              </Button>
                            </>
                          ) : (
                            <>
                              <Typography variant="h6">Processing Bulk Creation</Typography>
                              <Box sx={{ width: '100%', mb: 2 }}>
                                <LinearProgress />
                              </Box>
                             <Typography variant="body2">
                                We are processing your bulk creation request.
                                <br />
                                Time Remaining: Approximately 2 minutes
                                <br />
                                Stay updated on the process or return to the tickets list.
                              </Typography>

                              <Stack
                                flexDirection="row"
                                gap={2}
                              >
                                <Button
                                  variant="contained"
                                  color="primary"
                                  onClick={() => {
                                    toggleMenu();
                                    setLocalStorage();
                                    // Route not implemented - batches.index doesn't exist
                                    // router.push(paths.dashboard.batches.index);
                                  }}
                                >
                                  View Batch Process
                                </Button>
                                <Button
                                  variant="contained"
                                  color="primary"
                                  onClick={closeDrawer}
                                >
                                   Go Back to Assets List
                                </Button>
                              </Stack>
                            </>
                          )}
                        </Stack>
                      </Stack>
                    </Grid>
                  </Box>
                )}
              </>
            )}
          </Stack>
        </Grid>
      </Grid>
      <SelectMultipleLocationDrawer
        title="Create Bulk Ticket"
        subTiile="Select Multiple Locations"
        openDrawer={multipleLocationDrawer}
        closeDrawer={handleMultipleLocationDrawerClose}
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
        // drawerWidth={1460}
      />
      <CustomDialog
        isOpen={isDeleteDialog}
        onClose={() => {
          setDeleteDialog(false);
        }}
        icon={faTrash}
        iconBackgroundColor="#ff1100"
        title={'Delete Ticket(s)'}
        content={'Are you sure you want to delete the selected ticket(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteDialog(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Ticket(s) have been deleted successfully');
          setDeleteDialog(false);
        }}
      />

      <CustomDialog
        isOpen={isUploadDialog}
        onClose={() => {
          setUploadDialog(false);
        }}
        icon={faFileArrowDown}
        iconBackgroundColor="#37B7D9"
        title={'Bulk Asset(s) Upload'}
        content={'Are you sure, you want to upload 42 success assets?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setUploadDialog(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Asset(s) have been uploaded successfully');
          setUploadDialog(false);
          setImportSuccess(true);
          if (setImportDone) {
            setImportDone(true);
          }
          if (setImportSuccessful) {
            setImportSuccessful(true);
          }
        }}
      />
      {/* <CustomDrawer
        isOpen={multipleLocationDrawer}
        onClose={handleMultipleLocationDrawerClose}
        title={'Create Asset'}
        subTitle={'Select Multiple Locations'}
        contentPadding={0}
        fullWidthDrawer={true}
        // drawerWidth={1000}
        actionButton={
          <>
            <Button
              onClick={() => {
                handleMultipleLocationDrawerClose();
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleMultipleLocationDrawerClose(), checkLocationData();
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
               <Grid
              container
              // gap="2px"
            >
              <Grid lg={8.6}>
                {clearSelectionWarning && (
                  <Stack
                    direction="row"
                    gap={2}
                    justifyContent="space-between"
                    alignItems="center"
                    padding={2}
                    margin={2}
                    mb={0}
                    sx={{ backgroundColor: 'error.light', borderRadius: 1.5 }}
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
                    height: clearSelectionWarning ? 'calc(100vh - 181px)' : 'calc(100vh - 96px)',
                  }}
                >
                  <StyledDataGrid
                    filterModel={filterModel}
                    onFilterModelChange={(model: any) => setFilterModel(model)}
                    rows={customFilteredRows}
                    // rows={
                    //   showAllRows
                    //     ? locationRowsAssign
                    //     : locationRowsAssign.filter((row) => selectedRows.includes(row.id))
                    // }
                    sx={dataGridStylesListView}
                    columns={assignLocationColumns}
                    density={density}
                    onDensityChange={(newDensity) => setDensity(newDensity)}
                    pagination={showPaginationLocationAssign}
                    cellSelection
                    // className="editableDrawerTables"
                    getCellClassName={getCellClassName}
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
                      pinnedColumns: {
                        // left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
                      },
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
                        showFilterButton: false,
                        showCreateButton: false,
                        RowSelectionModel: rowDrawerSelectionModel,
                        onAllRowSelection: allRowDrawerSelection,
                        onCustomFilterButtonClick,
                        showCustomFilterButton: false,
                        appliedFilterCount, // Use memoized filter count here
                        resetFilters,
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
                        showColumnsButton: false,
                        showDensitySelector: false,
                        showCustomMenuButtonOnClick: true,
                        drawerViewToolbarPadding: false,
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
              </Grid>
              <Grid
                lg={3.4}
                sx={{ display: 'flex', justifyContent: 'center', pt: 1.75 }}
              >
                <AdvancedFiltersPanel
                  ref={advancedFiltersPanelRef}
                  open={openAdvanceFilters}
                  onClose={handleCloseAdvanceFilters}
                  onApplyFilters={handleApplyFilters}
                  filterCategories={filterCategories}
                  onDockChange={handleDockChange}
                  appliedFilters={appliedFilters}
                  isDrawer={true}
                />
              </Grid>
            </Grid>
          </>
        }
      /> */}
    </>
  );
};
