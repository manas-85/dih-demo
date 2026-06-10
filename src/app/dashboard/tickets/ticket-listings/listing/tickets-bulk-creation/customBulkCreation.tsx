'use client';

import React, { useCallback, useEffect, useState, useMemo, useRef, RefObject, FC } from 'react';
import * as Yup from 'yup';
import { useFormik, FormikHelpers } from 'formik';
import { useRouter } from 'src/lib/hooks/use-router';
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
import BannerComponent from 'src/components/bannercomponent/banner-component';
import { SeverityPill } from 'src/components/severity-pill';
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
import { useLoadingDelay, useDateTimeFormats, useGridDensity, useFilterPanel } from '@/custom-hooks';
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
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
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

interface User {
  id: number;
  name: string;
}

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

const locations = [
  { id: 1, name: 'FL04A' },
  { id: 2, name: 'IN01A' },
  { id: 3, name: 'MD102A' },
  { id: 4, name: 'MI100B' },
  { id: 5, name: 'NY01A' },
  { id: 6, name: 'MD100A' },
  { id: 7, name: 'OH103A' },
  { id: 8, name: 'MD02C' },
  { id: 9, name: 'GA103D' },
  { id: 10, name: 'GA104D' },
  { id: 11, name: 'NY01A' },
  { id: 12, name: 'PA103A' },
  { id: 13, name: 'FL04A' },
  { id: 14, name: 'NJ02C' },
  { id: 15, name: 'IN01A' },
  { id: 16, name: 'WV100A' },
  { id: 17, name: 'NY01A' },
  { id: 18, name: 'VA101A' },
  { id: 19, name: 'OH105A' },
  { id: 20, name: 'FL04A' },
  { id: 21, name: 'OH105A' },
  { id: 22, name: 'PA108D' },
  { id: 23, name: 'IN104A' },
  { id: 24, name: 'NJ01C' },
  { id: 25, name: 'VA100A' },
  { id: 26, name: 'IN104A' },
  { id: 27, name: 'GA103D' },
  { id: 28, name: 'GA103D' },
  { id: 29, name: 'PA101B' },
  { id: 30, name: 'IL04A' },
  { id: 31, name: 'OH105A' },
  { id: 32, name: 'OH103A' },
  { id: 33, name: 'PA104A' },
  { id: 34, name: 'PA102B' },
  { id: 35, name: 'MA100A' },
  { id: 36, name: 'WV100A' },
  { id: 37, name: 'PA101B' },
  { id: 38, name: 'IL04A' },
  { id: 39, name: 'IN105F' },
  { id: 40, name: 'VA101A' },
  { id: 41, name: 'PA108D' },
  { id: 42, name: 'GA104D' },
  { id: 43, name: 'NY01A' },
  { id: 44, name: 'PA107A' },
  { id: 45, name: 'MI101H' },
  { id: 46, name: 'MA101A' },
  { id: 47, name: 'GA103D' },
  { id: 48, name: 'MD102A' },
  { id: 49, name: 'IN01A' },
  { id: 50, name: 'VA103A' },
];

const employee = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Mark Cooper' },
  { id: 3, name: 'Simon Moore' },
  { id: 4, name: 'Eva Wilson' },
  { id: 5, name: 'Zoe Jackson' },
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

const users: User[] = [
  { id: 1, name: 'Mark Cooper' },
  { id: 2, name: 'Simon Moore' },
  { id: 3, name: 'Eva Wilson' },
  { id: 4, name: 'Tim Matthews' },
  { id: 5, name: 'Grace Russell' },
];

export const tempRowsMaintenance: MaintenanceRowType[] = [
  {
    id: 0,
    location: ['FL04A', 'IN01A', 'MD102A', 'NY01A', 'OH103A', 'OH105A', 'MD02C'],
    owner: 'Mark Cooper',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 1,
    location: ['OH103A'],
    owner: 'Simon Moore',
    plannedDate: new Date('6/16/2024'),
    priority: 'High',
  },
  {
    id: 2,
    location: ['OH105A', 'MD02C'],
    owner: 'Eva Wilson',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 3,
    location: ['NY01A'],
    owner: 'Tim Matthews',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 4,
    location: ['MD02C'],
    owner: 'Grace Russell',
    plannedDate: new Date('6/16/2024'),
    priority: 'High',
  },
];

export const tempRowsTravelExpense: TravelExpenseRowType[] = [
  {
    id: 0,
    employee: 'Tim Matthews',
    driver: 'Ross Pearson',
    travelFrom: 'Houston',
    travelTo: 'Norfolk',
    date: new Date('6/16/2024'),
  },
  {
    id: 1,
    employee: 'Jason Steward',
    driver: 'Mark Cooper',
    travelFrom: 'Austin',
    travelTo: 'Dallas',
    date: new Date('6/16/2024'),
  },
];

export const tempRowsAssetDecom: AssetDecomRowType[] = [
  {
    id: 0,
    location: 'FL04A',
    assignee: 'Mark Cooper',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 1,
    location: 'OH103A',
    assignee: 'Simon Moore',
    plannedDate: new Date('6/16/2024'),
    priority: 'High',
  },
  {
    id: 2,
    location: 'MD02C',
    assignee: 'Eva Wilson',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 3,
    location: 'NY01A',
    assignee: 'Tim Matthews',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 4,
    location: 'MD02C',
    assignee: 'Grace Russell',
    plannedDate: new Date('6/16/2024'),
    priority: 'High',
  },
];

interface MaintenanceRowType {
  id: number;
  location: string[];
  owner: string;
  plannedDate: Date | string | any;
  priority: string;
}

interface TravelExpenseRowType {
  id: number;
  employee: string;
  driver: string;
  date: Date | string | any;
  travelFrom: string;
  travelTo: string;
}

interface AssetDecomRowType {
  id: number;
  location: string;
  assignee: string;
  plannedDate: Date | string | any;
  priority: string;
}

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
  // city: string[];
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
  isReviewDone?: boolean;
  setReviewDone?: React.Dispatch<React.SetStateAction<boolean>>;
  resetForm?: boolean;
  onUpdateStepper?: (type: string, workflow: string) => void;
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
  isReviewDone,
  setReviewDone,
  formNextEnable = false,
  resetForm = false,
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
  const [density, setDensity] = useGridDensity();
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
  // const [isErrorEditable, setErrorEditable] = useState(false);
  // const [locationTaskAssign, setLocationTaskAssign] = React.useState(bulkUploadRows);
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
    link.href = '/assets/template-file.xlsx'; // Specify the file path or URL here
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
  const [selectedTicketTypeDownload, setSelectedTicketTypeDownload] = useState<string[]>([]);
  const [selectedTicketFormDownload, setSelectedTicketFormDownload] = useState<string[]>([]);
  const [selectedProjectDownload, setSelectedProjectDownload] = useState<string[]>([]);
  const [summaryText, setSummaryText] = useState('');
  const [selectedTicketForm, setSelectedTicketForm] = useState<string[]>([]);
  const [selectedTravelFrom, setSelectedTravelFrom] = useState<string[]>([]);
  const [isStartDate, setStartDate] = useState<any>(null);
  const [isEndDate, setEndDate] = useState<any>(null);
  const [selectedTravelTo, setSelectedTravelTo] = useState<string[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<string[]>([]);
  const [singleLocationSelected, setSingleLocationSelected] = useState(false);
  const [singleLocationMaintenanceSelected, setSingleLocationMaintenanceSelected] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');
  const [locationMaintenanceInputValue, setLocationMaintenanceInputValue] = useState('');
  const [selectedLocations, setSelectedLocations] = useState(false);
  const [selectedMaintenanceLocations, setSelectedMaintenanceLocations] = useState(false);
  /* const [ticketTypeSelected, setTicketTypeSelected] = useState(false);
  const [ticketFromSelected, setTicketFromSelected] = useState(false);
  const [ticketProjectSelected, setTicketProjectSelected] = useState(false); */

  const { dateFormat: storedDateFormat } = useDateTimeFormats();

  // ---------------------------------------------------------------------------------------------------------------------------

  const [showAllRows, setShowAllRows] = useState<boolean>(true);
  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [selectedMaintenanceRows, setSelectedMaintenanceRows] = React.useState<GridRowSelectionModel>([]);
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
  const [selectedLocationMaintenanceRows, setSelectedLocationMaintenanceRows] = React.useState<any>([]);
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
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(true);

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
    City: [], // Initially empty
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
        matches = matches && appliedFilters.state?.some((state) => row.state.includes(state));
      }

      if (appliedFilters?.region?.length > 0) {
        matches = matches && appliedFilters.region?.some((region) => row.region === region);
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
    // preventPanelOpen = true; // Set the flag to prevent panel opening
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

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li
      key={key}
      {...props}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor:
              avatarBackgroundColors.find((color) => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography>{option.name}</Typography>
      </Stack>
    </li>
  );

  const renderEditInputCellRowsMaintenance: GridColDef['renderCell'] = (params) => {
    return (
      <CustomAssigneeEditComponent
        {...params} // Pass down all the parameters to the custom edit component
        assignedRows={rowsMaintenance}
        setAssignedRows={setRowsMaintenance}
        setEditedCells={setEditedCells}
        rowDataset={tempRowsMaintenance}
        avatarBackgroundColors={avatarBackgroundColors}
        isSingleSelect={true}
      />
    );
  };

  const renderEditInputCellRowsTravelExpense: GridColDef['renderCell'] = (params) => {
    return (
      <CustomAssigneeEditComponent
        {...params} // Pass down all the parameters to the custom edit component
        assignedRows={rowsTravelExpense}
        setAssignedRows={setRowsTravelExpense}
        setEditedCells={setEditedCells}
        rowDataset={tempRowsTravelExpense}
        avatarBackgroundColors={avatarBackgroundColors}
        isSingleSelect={true}
      />
    );
  };

  const renderEditInputCellRowsAssetDecom: GridColDef['renderCell'] = (params) => {
    return (
      <CustomAssigneeEditComponent
        {...params} // Pass down all the parameters to the custom edit component
        assignedRows={rowsAssetDecom}
        setAssignedRows={setRowsAssetDecom}
        setEditedCells={setEditedCells}
        rowDataset={tempRowsAssetDecom}
        avatarBackgroundColors={avatarBackgroundColors}
        isSingleSelect={true}
      />
    );
  };

  // const renderEditCell = (params: any) => {
  //   return (
  //     <Autocomplete
  //       className="selectAssigneeAutocomplete"
  //       options={users}
  //       sx={{ width: '100%' }}
  //       getOptionLabel={(user) => user.name}
  //       value={assigneeCount || null} // Make sure assigneeCount is properly initialized
  //       onChange={(event: any, newValue: User | null) => {
  //         // Use proper typing if possible
  //         setAssigneeCount(newValue); // Update the state for assigneeCount
  //         params.api.setEditCellValue({
  //           id: params.id,
  //           field: params.field,
  //           value: newValue ? newValue.name : '', // Ensure newValue is handled correctly
  //         });
  //       }}
  //       isOptionEqualToValue={(option, value) => option.id === value?.id} // Ensure proper comparison
  //       renderOption={renderOption}
  //       renderInput={(params) => (
  //         <TextField
  //           {...params}
  //           InputProps={{
  //             ...params.InputProps,
  //             startAdornment: assigneeCount ? (
  //               <Avatar
  //                 sx={{
  //                   width: 24,
  //                   height: 24,
  //                   backgroundColor:
  //                     avatarBackgroundColors.find((color) => color.id === assigneeCount.id)
  //                       ?.color || '#FFFFFF', // Fallback to default color
  //                 }}
  //               >
  //                 {generateAvatarInitials(assigneeCount.name)}
  //               </Avatar>
  //             ) : null,
  //           }}
  //           placeholder="Select Assignee"
  //         />
  //       )}
  //     />
  //   );
  // };

  const renderDynamicFields = () => {
    switch (selectedTicketType[0]) {
      case 'Maintenance':
        return (
          <>
            <TableRow>
              <TableCell className="longHeight-Attachmentlabel">Attachments</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption="Upload files (.PDF, .DOCX, .PNG, .JPG, .CSV) – Max size: 10MB"
                  files={files}
                  onDrop={handleFilesDrop}
                  onRemove={handleFileRemove}
                  onRemoveAll={handleFilesRemoveAll}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder="Add Description"
                  className="no-label-textarea-field"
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
                      overflow: 'hidden',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography color={'text.primary'}>
                  <strong>Linkages</strong>
                </Typography>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Link Tickets</TableCell>
              <TableCell>
                <Switch
                  size="medium"
                  sx={{
                    '&.MuiSwitch-root': {
                      // height: '40px !important',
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
          </>
        );

      case 'Assets':
        return (
          <>
            <TableRow>
              <TableCell className="longHeight-Attachmentlabel">Attachments</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption="Upload files (.PDF, .DOCX, .PNG, .JPG, .CSV) – Max size: 10MB"
                  files={files}
                  onDrop={handleFilesDrop}
                  onRemove={handleFileRemove}
                  onRemoveAll={handleFilesRemoveAll}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder="Add Description"
                  className="no-label-textarea-field"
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
                      overflow: 'hidden',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography color={'text.primary'}>
                  <strong>Linkages</strong>
                </Typography>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Link Assets</TableCell>
              <TableCell>
                <Switch
                  size="medium"
                  sx={{
                    '&.MuiSwitch-root': {
                      // height: '40px !important',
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
            <TableRow>
              <TableCell>Link Move Request</TableCell>
              <TableCell>
                <Switch
                  size="medium"
                  sx={{
                    '&.MuiSwitch-root': {
                      // height: '40px !important',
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
          </>
        );

      case 'Travel Expense':
        return (
          <>
            <TableRow>
              <TableCell className="longHeight-Attachmentlabel">Attachments</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption="Upload files (.PDF, .DOCX, .PNG, .JPG, .CSV) – Max size: 10MB"
                  files={files}
                  onDrop={handleFilesDrop}
                  onRemove={handleFileRemove}
                  onRemoveAll={handleFilesRemoveAll}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder="Add Description"
                  className="no-label-textarea-field"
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
                      overflow: 'hidden',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
          </>
        );

      default:
        return null;
    }
  };

  const renderCreateBulkStep = () => {
    switch (selectedTicketType[0]) {
      case 'Maintenance':
        return (
          <>
            <Stack sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ maxHeight: 'calc(100dvh - 142px)', flex: 1, overflow: 'auto' }}>
                <StyledDataGrid
                  className="editableDrawerTables"
                  rows={rowsMaintenance}
                  columns={maintenanceColumns}
                  density={density}
                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                  disableVirtualization
                  sx={dataGridStylesListView}
                  pagination={false}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 100,
                      },
                    },
                    pinnedColumns: {
                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'id', 'location'],
                    },
                  }}
                  getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                  pageSizeOptions={[25, 50, 100]}
                  checkboxSelection={false}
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
                    noRowsOverlay: CustomNoRowsOverlay,
                    noResultsOverlay: CustomNoResultOverlay,
                  }}
                  slotProps={{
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

              {/* Add rows control */}
              <Stack
                direction="row"
                gap={1}
                ml={2}
                alignItems="center"
                sx={{ mt: 1 }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={0.5}
                >
                  <SvgIcon sx={{ fontSize: '14px', color: 'text.secondary' }}>
                    <FontAwesomeIcon icon={faPlus} />
                  </SvgIcon>
                  <Typography
                    color="text.secondary"
                    variant="subtitle2"
                  >
                    Add
                  </Typography>
                </Stack>
                <TextField
                  value={newMaintenanceRowsCount}
                  onChange={(e) => setNewMaintenanceRowsCount(e.target.value)}
                  onKeyPress={handleAddMaintenanceRows}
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
                      paddingTop: '12px !important',
                      paddingBottom: '10px !important',
                    },
                    maxWidth: '56px !important',
                  }}
                />
                <Typography
                  color="text.secondary"
                  variant="subtitle2"
                >
                  {rowsMaintenance.length} / 500 more rows at the bottom.
                </Typography>
              </Stack>
            </Stack>
          </>
        );

      case 'Assets':
        return (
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
                    height: clearSelectionWarning ? 'calc(100dvh - 181px)' : 'calc(100dvh - 96px)',
                  }}
                >
                  <StyledDataGrid
                    // filterModel={filterModel}
                    // onFilterModelChange={(model: any) => setFilterModel(model)}
                    rows={customFilteredRows}
                    // rows={
                    //   showAllRows
                    //     ? customFilteredRows
                    //     : locationRowsAssign.filter((row) => selectedRows.includes(row.id))
                    // }
                    sx={dataGridStylesListView}
                    columns={assignLocationColumns}
                    density={density}
                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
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
                      // pinnedColumns: {
                      //   left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
                      // },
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
                        //  setFilterButtonEl,
                        setColumnsButtonEl,
                        setFilterActive,
                        loadingState: loading,
                        showCreateButton: false,
                        RowSelectionModel: rowDrawerSelectionModel,
                        onAllRowSelection: allRowDrawerSelection,
                        showFilterButton: false,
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
                      } as CustomToolbarProps,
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
        );

      case 'Travel Expense':
        return (
          <>
            <Stack sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ maxHeight: 'calc(100dvh - 142px)', flex: 1, overflow: 'auto' }}>
                <StyledDataGrid
                  className="editableDrawerTables"
                  rows={rowsTravelExpense}
                  columns={travelExpenseColumns}
                  density={density}
                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                  disableVirtualization
                  sx={dataGridStylesListView}
                  pagination={false}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 100,
                      },
                    },
                    pinnedColumns: {
                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'id', 'employee'],
                    },
                  }}
                  getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                  pageSizeOptions={[25, 50, 100]}
                  checkboxSelection={false}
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
                    noRowsOverlay: CustomNoRowsOverlay,
                    noResultsOverlay: CustomNoResultOverlay,
                  }}
                  slotProps={{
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

              {/* Add rows control */}
              <Stack
                direction="row"
                gap={1}
                ml={2}
                alignItems="center"
                sx={{ mt: 1 }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={0.5}
                >
                  <SvgIcon sx={{ fontSize: '14px', color: 'text.secondary' }}>
                    <FontAwesomeIcon icon={faPlus} />
                  </SvgIcon>
                  <Typography
                    color="text.secondary"
                    variant="subtitle2"
                  >
                    Add
                  </Typography>
                </Stack>
                <TextField
                  value={newTravelExpenseRowsCount}
                  onChange={(e) => setNewTravelExpenseRowsCount(e.target.value)}
                  onKeyPress={handleAddTravelExpenseRows}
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
                      paddingTop: '12px !important',
                      paddingBottom: '10px !important',
                    },
                    maxWidth: '56px !important',
                  }}
                />
                <Typography
                  color="text.secondary"
                  variant="subtitle2"
                >
                  {rowsTravelExpense.length} / 500 more rows at the bottom.
                </Typography>
              </Stack>
            </Stack>
          </>
        );

      default:
        return null;
    }
  };

  const getTicketFormOptions = (selectedTicketType: string) => {
    switch (selectedTicketType) {
      case 'Maintenance':
        return maintenanceType.map((type) => type.name);
      case 'Assets':
        return assetsType.map((type) => type.name);
      case 'Travel Expense':
        return travelExpenseType.map((type) => type.name);
      case 'Deployment':
        return deploymentType.map((type) => type.name);
      case 'Operations':
        return operationType.map((type) => type.name);
      case 'Inspection':
        return inspectionType.map((type) => type.name);
      default:
        return [];
    }
  };

  const formNextStep: boolean = selectedTicketForm.length > 0;

  // const handleTicketTypeChange = (_: React.SyntheticEvent, newValue: string | null) => {
  //   const newTicketType = (newValue ?? '') as string;
  //   setSelectedTicketType([newTicketType]);

  //   // Clear the ticketform if it doesn't match the options of the new ticket type
  //   const availableForms = getTicketFormOptions(newTicketType);
  //   if (!availableForms.includes(selectedTicketForm[0])) {
  //     setSelectedTicketForm(['']); // Clear ticketform if invalid
  //   }
  // };

  const handleTicketTypeChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketType = (newValue ?? '') as string;
    setSelectedTicketType([newTicketType]);

    // If the Ticket Form (Workflow) is already selected, trigger stepper update
    if (selectedTicketForm[0]) {
      onUpdateStepper?.(newTicketType, selectedTicketForm[0]); // Using optional chaining
    }
  };

  const handleTicketFormChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketForm = (newValue ?? '') as string;
    setSelectedTicketForm([newTicketForm]);

    // Trigger stepper update based on selected type and form
    if (selectedTicketType[0]) {
      onUpdateStepper?.(selectedTicketType[0], newTicketForm); // Using optional chaining
    }
  };

  const handleTicketTypeDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketType = (newValue ?? '') as string;
    setSelectedTicketTypeDownload([newTicketType]);
  };

  const handleTicketFormDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketForm = (newValue ?? '') as string;
    setSelectedTicketFormDownload([newTicketForm]);
  };

  const handleProjectDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newProject = (newValue ?? '') as string;
    setSelectedProjectDownload([newProject]);
  };

  const handleClearAllChange = () => {
    setSelectedProjectDownload(['']);
    setSelectedTicketTypeDownload(['']);
    setSelectedTicketFormDownload(['']);
    setSummaryText('');
    clearSelectionClose();
    setSelectedLocations(false);
    setSingleLocationSelected(false);
    setLocationInputValue('');
  };

  // ------- Data grid Rows -------

  const [rowsMaintenance, setRowsMaintenance] = useState<MaintenanceRowType[]>(tempRowsMaintenance);

  const [newMaintenanceRowsCount, setNewMaintenanceRowsCount] = useState<number | string>(
    500 - rowsMaintenance.length
  );

  const handleAddMaintenanceRows = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter') {
      const numberOfRows = Number(newMaintenanceRowsCount);

      if (isNaN(numberOfRows) || numberOfRows <= 0) {
        return;
      }

      const newMaintenanceRows = Array.from({ length: numberOfRows }, (_, index) => ({
        id: rowsMaintenance.length + index,
        location: ['Select Location'],
        owner: '',
        plannedDate: '',
        priority: '',
      }));

      setRowsMaintenance((prevRows) => [...prevRows, ...newMaintenanceRows]);

      setNewMaintenanceRowsCount(500 - (rowsMaintenance.length + numberOfRows));
    }
  };

  // ---------------------------------------------------- Travel Expense -------------------------------------------

  const [rowsTravelExpense, setRowsTravelExpense] =
    useState<TravelExpenseRowType[]>(tempRowsTravelExpense);

  const [newTravelExpenseRowsCount, setNewTravelExpenseRowsCount] = useState<number | string>(
    500 - rowsTravelExpense.length
  );

  const handleAddTravelExpenseRows = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter') {
      const numberOfRows = Number(newTravelExpenseRowsCount);

      if (isNaN(numberOfRows) || numberOfRows <= 0) {
        return;
      }

      const newTravelExpenseRows = Array.from({ length: numberOfRows }, (_, index) => ({
        id: rowsTravelExpense.length + index,
        employee: '',
        driver: '',
        date: '',
        travelFrom: 'Select City',
        travelTo: 'Select City',
      }));

      setRowsTravelExpense((prevRows) => [...prevRows, ...newTravelExpenseRows]);

      setNewTravelExpenseRowsCount(500 - (rowsTravelExpense.length + numberOfRows));
    }
  };

  // ---------------------------------------------------- Asset Decommissioning -------------------------------------------

  const [rowsAssetDecom, setRowsAssetDecom] = useState<AssetDecomRowType[]>(tempRowsAssetDecom);

  const [newAssetDecomRowsCount, setNewAssetDecomRowsCount] = useState<number | string>(
    500 - rowsAssetDecom.length
  );

  const handleAddAssetDecomRows = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter') {
      const numberOfRows = Number(newAssetDecomRowsCount);

      if (isNaN(numberOfRows) || numberOfRows <= 0) {
        return;
      }

      const newAssetDecomRows = Array.from({ length: numberOfRows }, (_, index) => ({
        id: rowsAssetDecom.length + index,
        location: 'Select Location',
        assignee: '',
        plannedDate: '',
        priority: '',
      }));

      setRowsAssetDecom((prevRows) => [...prevRows, ...newAssetDecomRows]);

      setNewAssetDecomRowsCount(500 - (rowsAssetDecom.length + numberOfRows));
    }
  };

  // ------- Data grid Columns -------

  const maintenanceColumns: GridColDef[] = [
    {
      field: 'id',
      headerName: '',
      maxWidth: 50,
      flex: 0.3,
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={50}
            />
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="center"
              sx={{ height: '100%' }}
            >
              <Typography variant="subtitle2">{params.value + 1}.</Typography>
            </Stack>
          )}
        </>
      ),
    },
    {
      field: 'location',
      headerName: 'Location(s)',
      minWidth: 440,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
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
              {'Location(s) *'}
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              sx={{ height: '100%' }}
            >
              {params.value.length === 0 || params.value[0] === 'Select Location' ? (
                <Chip
                  onClick={() => {
                    setDraweropen(true);
                    console.log('click');
                  }}
                  variant="outlined"
                  label="Select Location"
                  sx={{
                    color: 'primary.main',
                    borderColor: 'primary.main',
                    cursor: 'pointer',
                  }}
                />
              ) : (
                <>
                  {params.value.slice(0, 4).map((location: string, index: number) => (
                    <Chip
                      key={index}
                      label={location}
                      onClick={() => {
                        setDraweropen(true);
                        console.log('click');
                      }}
                      sx={{
                        marginRight: '8px',
                        color: 'primary.main',
                        backgroundColor: '#DCE2FF',
                      }}
                    />
                  ))}
                  {params.value.length > 3 && (
                    <Tooltip title={params.value.slice(4).join(', ')}>
                      <Chip
                        variant="outlined"
                        onClick={() => {
                          setDraweropen(true);
                          console.log('click');
                        }}
                        label={`+${params.value.length - 4} more`}
                        sx={{
                          marginRight: '8px',
                          color: 'primary.main',
                          borderColor: 'primary.main',
                          cursor: 'pointer',
                        }}
                      />
                    </Tooltip>
                  )}
                </>
              )}
            </Stack>
          )}
        </>
      ),
    },
    {
      field: 'owner',
      headerName: 'Assignee',
      minWidth: 440,
      flex: 0.5,
      display: 'flex',
      editable: true,
      renderHeader: () => (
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
              Assignee
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={130}
            />
          ) : params.value.length > 1 ? (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    mr: 1,
                    backgroundColor:
                      avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                      '#F9EBB2',
                  }}
                >
                  {generateAvatarInitials(params.value)}
                </Avatar>
                {params.value}
              </Stack>
            </Box>
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
            >
              Select Assignee
            </Typography>
          )}
        </>
      ),
      renderEditCell: renderEditInputCellRowsMaintenance,
    },
    {
      field: 'plannedDate',
      headerName: 'Planned date',
      minWidth: 440,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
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
              Planned date
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={120}
            />
          ) : params.value ? (
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              sx={{ height: '100%' }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select Planned Date
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: (params) => (
        <DatePicker
          value={params.value ? new Date(params.value) : null}
          onChange={(newValue: any) => {
            if (newValue) {
              // Update the date (value field)
              params.api.setEditCellValue({
                id: params.id,
                field: 'plannedDate',
                value: newValue,
              });
            }
          }}
          slots={{ textField: TextField }} // Use slots instead of renderInput
          slotProps={{
            textField: {
              fullWidth: true,
              autoFocus: true, // Ensure focus when editing starts
            },
          }}
          //open // Ensures the picker opens automatically when editing starts
        />
      ),
    },
    {
      field: 'priority',
      headerName: 'Priority',
      minWidth: 440,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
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
              Priority
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success' = 'secondary';
        switch (params.value) {
          case 'Critical':
            color = 'error';
            break;
          case 'High':
            color = 'warning';
            break;
          case 'Medium':
            color = 'primary';
            break;
          case 'Low':
            color = 'info';
            break;
          default:
            color = 'secondary';
        }

        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : params.value ? (
              <Stack
                alignItems="center"
                gap={2}
                direction="row"
                sx={{ height: '100%' }}
              >
                <SvgIcon
                  fontSize="small"
                  sx={{ color: theme.palette[color].main, width: '14px' }}
                >
                  <FontAwesomeIcon icon={faFlagPennant} />
                </SvgIcon>
                <Typography
                  sx={{ color: 'text.primary' }}
                  variant="body2"
                >
                  {params.value}
                </Typography>
              </Stack>
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select Priority
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value || ''}
          onChange={(e) => {
            const newValue = e.target.value;
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {['Critical', 'High', 'Medium', 'Low'].map((priority) => (
            <MenuItem
              key={priority}
              value={priority}
            >
              {priority}
            </MenuItem>
          ))}
        </Select>
      ),
    },
  ];

  const travelExpenseColumns: GridColDef[] = [
    {
      field: 'id',
      headerName: '',
      maxWidth: 50,
      flex: 0.3,
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={50}
            />
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="center"
              sx={{ height: '100%' }}
            >
              <Typography variant="subtitle2">{params.value + 1}.</Typography>
            </Stack>
          )}
        </>
      ),
    },
    {
      field: 'employee',
      headerName: 'Employee',
      minWidth: 365,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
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
              {'EMPLOYEE *'}
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={130}
            />
          ) : params.value ? (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    mr: 1,
                    backgroundColor:
                      avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                      '#F9EBB2',
                  }}
                >
                  {generateAvatarInitials(params.value)}
                </Avatar>
                <Typography
                  variant={params.value === 'Select Employee' ? 'body2' : 'subtitle2'}
                  color={params.value === 'Select Employee' ? 'text.secondary' : 'text.primary'}
                >
                  {params.value}
                </Typography>
              </Stack>
            </Box>
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              sx={{ height: '100%' }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select Employee
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: renderEditInputCellRowsTravelExpense,
    },
    {
      field: 'driver',
      headerName: 'Driver',
      minWidth: 360,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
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
              {'DRIIVER *'}
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={130}
            />
          ) : params.value ? (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    mr: 1,
                    backgroundColor:
                      avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                      '#F9EBB2',
                  }}
                >
                  {generateAvatarInitials(params.value)}
                </Avatar>
                {params.value}
              </Stack>
            </Box>
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              sx={{ height: '100%' }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select Driver
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: renderEditInputCellRowsTravelExpense,
    },
    {
      field: 'travelFrom',
      headerName: 'Travel From',
      minWidth: 360,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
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
              TRAVEL FROM *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        return (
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
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value || ''}
          onChange={(e) => {
            const newValue = e.target.value;
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {travelFrom.map((location) => (
            <MenuItem
              key={location.id}
              value={location.name}
            >
              {location.name}
            </MenuItem>
          ))}
        </Select>
      ),
    },
    {
      field: 'travelTo',
      headerName: 'Travel To',
      minWidth: 360,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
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
              TRAVEL To *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        return (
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
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value || ''}
          onChange={(e) => {
            const newValue = e.target.value;
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {travelTo.map((location) => (
            <MenuItem
              key={location.id}
              value={location.name}
            >
              {location.name}
            </MenuItem>
          ))}
        </Select>
      ),
    },
    {
      field: 'date',
      headerName: 'Date',
      minWidth: 360,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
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
              Date *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={120}
            />
          ) : params.value ? (
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              sx={{ height: '100%' }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select Date
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: (params) => (
        <DatePicker
          value={params.value ? new Date(params.value) : null}
          onChange={(newValue: any) => {
            if (newValue) {
              // Update the date (value field)
              params.api.setEditCellValue({
                id: params.id,
                field: 'date',
                value: newValue,
              });
            }
          }}
          slots={{ textField: TextField }} // Use slots instead of renderInput
          slotProps={{
            textField: {
              fullWidth: true,
              autoFocus: true, // Ensure focus when editing starts
            },
          }}
          //open // Ensures the picker opens automatically when editing starts
        />
      ),
    },
  ];

  const assetDecomColumns: GridColDef[] = [
    {
      field: 'id',
      headerName: '',
      maxWidth: 50,
      flex: 0.3,
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={50}
            />
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="center"
              sx={{ height: '100%' }}
            >
              <Typography variant="subtitle2">{params.value + 1}.</Typography>
            </Stack>
          )}
        </>
      ),
    },
    {
      field: 'location',
      headerName: 'Location',
      minWidth: 400,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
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
              {'Location *'}
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              sx={{ height: '100%' }}
            >
              <Typography
                variant={params.value === 'Select Location' ? 'body2' : 'subtitle2'}
                color={params.value === 'Select Location' ? 'text.secondary' : 'text.primary'}
              >
                {params.value}
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: (params) => (
        <Select
          value={params.value || ''}
          onChange={(e) => {
            const newValue = e.target.value;
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {locations.map((location) => (
            <MenuItem
              key={location.id}
              value={location.name}
            >
              {location.name}
            </MenuItem>
          ))}
        </Select>
      ),
    },
    {
      field: 'assignee',
      headerName: 'Assignee',
      minWidth: 255,
      flex: 0.5,
      display: 'flex',
      editable: true,
      renderHeader: () => (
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
              Assignee
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={130}
            />
          ) : params.value ? (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    mr: 1,
                    backgroundColor:
                      avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                      '#F9EBB2',
                  }}
                >
                  {generateAvatarInitials(params.value)}
                </Avatar>
                {params.value}
              </Stack>
            </Box>
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              sx={{ height: '100%' }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select Assignee
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: renderEditInputCellRowsAssetDecom,
    },
    {
      field: 'plannedDate',
      headerName: 'Planned date',
      minWidth: 200,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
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
              Planned date
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={120}
            />
          ) : params.value ? (
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              sx={{ height: '100%' }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select Planned Date
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: (params) => (
        <DatePicker
          value={params.value ? new Date(params.value) : null}
          onChange={(newValue: any) => {
            if (newValue) {
              // Update the date (value field)
              params.api.setEditCellValue({
                id: params.id,
                field: 'plannedDate',
                value: newValue,
              });
            }
          }}
          slots={{ textField: TextField }} // Use slots instead of renderInput
          slotProps={{
            textField: {
              fullWidth: true,
              autoFocus: true, // Ensure focus when editing starts
            },
          }}
          //open // Ensures the picker opens automatically when editing starts
        />
      ),
    },
    {
      field: 'priority',
      headerName: 'Priority',
      minWidth: 200,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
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
              Priority
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.value) {
          case 'Critical':
            color = 'error';
            break;
          case 'High':
            color = 'warning';
            break;
          case 'Medium':
            color = 'primary';
            break;
          case 'Low':
            color = 'info';
            break;
          default:
            color = 'secondary';
        }

        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : params.value ? (
              <Stack
                alignItems="center"
                gap={2}
                direction="row"
                sx={{ height: '100%' }}
              >
                <SvgIcon
                  fontSize="small"
                  sx={{ color: theme.palette[color].main, width: '14px' }}
                >
                  <FontAwesomeIcon icon={faFlagPennant} />
                </SvgIcon>
                <Typography
                  sx={{ color: 'text.primary' }}
                  variant="body2"
                >
                  {params.value}
                </Typography>
              </Stack>
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select Priority
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value || ''}
          onChange={(e) => {
            const newValue = e.target.value;
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {['Critical', 'High', 'Medium', 'Low'].map((priority) => (
            <MenuItem
              key={priority}
              value={priority}
            >
              {priority}
            </MenuItem>
          ))}
        </Select>
      ),
    },
  ];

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
    if (setRowWithErrors) {
      setRowWithErrors(rowsWithErrorCells);
    }
    console.log('locationTaskAssign:', locationTaskAssign);
    console.log('rowsWithErrorCells:', rowsWithErrorCells);
    //  console.log('errorRows:', errorRows);
  }, [locationTaskAssign]);

  useEffect(() => {
    if (
      /* selectedTicketTypeDownload[0] !== '' &&
      selectedTicketTypeDownload.length > 0 &&
      selectedTicketFormDownload[0] !== '' &&
      selectedTicketFormDownload.length > 0 &&
      selectedProjectDownload[0] !== '' &&
      selectedProjectDownload.length > 0 &&
      selectedLocations */

      selectedTicketTypeDownload[0] !== '' &&
      selectedTicketTypeDownload.length > 0 &&
      selectedTicketFormDownload[0] !== '' &&
      selectedTicketFormDownload.length > 0
    ) {
      setAllFieldsSelected(false);
    } else {
      setAllFieldsSelected(true);
    }
  }, [selectedTicketTypeDownload, selectedTicketFormDownload, selectedProjectDownload]);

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
                  /* onMouseEnter={handlePopoverOpen}
                onMouseLeave={handlePopoverClose} */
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
              {/* <Popover
                open={openPopover}
                anchorEl={popoverAnchorEl}
                onClose={handlePopoverClose}
                disableRestoreFocus
                anchorOrigin={{
                  vertical: 'center',
                  horizontal: 'right',
                }}
                transformOrigin={{
                  vertical: 'center',
                  horizontal: 'left',
                }}
              >
                Missing data
              </Popover> */}
            </>
          )}
        </>
      ),
      renderEditCell: isErrorEditable ? CustomEditCell : undefined,
      // renderEditCell: CustomEditCell,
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
    const initialColors = rowsMaintenance.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isValidateDone && errorRows.length === 0) {
      setImportSuccess(true);
      if (setImportDone) {
        setImportDone(true);
      }
      // showSnackbar('success', 'Data have been validated successfully');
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
                    height: 'calc(100dvh - 200px)',
                    marginBottom: '8px !important',
                  }}
                >
                  <Stack
                    my={laptopSmallSize ? 8 : 24}
                    alignItems="center"
                    sx={{ width: '100%' }}
                  >
                    <Grid
                      xl={8}
                      lg={12}
                      sx={{ margin: 'auto' }}
                    >
                      <Stack
                        display="flex"
                        justifyContent="center"
                        gap={7}
                        direction="row"
                        alignItems="center"
                        sx={{ minWidth: '70%' }}
                      >
                        <Box
                          sx={{ height: '330px', width: '300px', position: 'relative' }}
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
                                sx={{
                                  height: '80px',
                                  width: '80px',
                                  backgroundColor: '#6366F1',
                                  borderRadius: '20px',
                                }}
                              >
                                <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                                  <FontAwesomeIcon icon={faListCheck} />
                                </SvgIcon>
                              </Stack>
                              <Stack
                                my={3}
                                gap={1}
                                sx={{ width: '100%', height: '98px' }}
                              >
                                <Typography variant="h6">Bulk Upload</Typography>
                                <Typography variant="body2">
                                  Upload an Excel file to create tickets in bulk
                                </Typography>
                              </Stack>
                              {hover2 && (
                                <Button
                                  variant="contained"
                                  sx={{ transition: 'opacity 0.3s', opacity: hover2 ? 1 : 0 }}
                                  onClick={() => {
                                    if (onNext) {
                                      onNext();
                                      setMethod('Bulk Upload');
                                      onUpdateStepper?.('Bulk Upload', 'CSV');
                                    }
                                  }}
                                >
                                  Continue
                                </Button>
                              )}
                            </CardContent>
                          </Card>
                        </Box>

                        <Box
                          sx={{
                            height: '330px',
                            width: '300px',
                            position: 'relative',
                            cursor: 'pointer',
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
                              <Stack
                                sx={{
                                  height: '80px',
                                  width: '80px',
                                  backgroundColor: '#15B79E',
                                  borderRadius: '20px',
                                }}
                              >
                                <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                                  <FontAwesomeIcon icon={faMemo} />
                                </SvgIcon>
                              </Stack>
                              <Stack
                                my={3}
                                gap={1}
                                sx={{ width: '100%', height: '98px' }}
                              >
                                <Typography variant="h6">Step-by-Step Guide</Typography>
                                <Typography variant="body2">
                                  Follow a simple, step-by-step process to create bulk tickets in
                                  the system
                                </Typography>
                              </Stack>
                              {hover1 && (
                                <Button
                                  variant="contained"
                                  sx={{ transition: 'opacity 0.3s', opacity: hover1 ? 1 : 0 }}
                                  onClick={() => {
                                    if (onNext) {
                                      onNext();
                                      setMethod('Step-by-Step Guide');
                                      onUpdateStepper?.('', '');
                                    }
                                    if (resetForm) {
                                      setSelectedTicketForm(['']);
                                      setSelectedTicketType(['']);
                                    }
                                  }}
                                >
                                  Continue
                                </Button>
                              )}
                            </CardContent>
                          </Card>
                        </Box>
                      </Stack>
                    </Grid>
                  </Stack>
                </Box>
              </>
            )}
            {currentStep === 1 && isMethod === 'Step-by-Step Guide' && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    marginBottom: '8px !important',
                  }}
                >
                  <Grid
                    xl={8}
                    lg={12}
                    sx={{ margin: 'auto' }}
                  >
                    <Stack
                      display="flex"
                      justifyContent="center"
                      alignItems="center"
                      mt={2}
                      sx={{
                        maxWidth: '1250px',
                        height: '100%',
                        // backgroundColor: 'lightCoral',
                      }}
                    >
                      <Table
                        className="editable-tasks-drawer noRowBorders standardPadding"
                        sx={{
                          minWidth: { xs: 'auto', sm: 700 },
                          '& .MuiTableCell-body:first-child': {
                            width: { xs: 'auto', sm: '226px' },
                            color: 'text.secondary',
                          },
                        }}
                      >
                        <TableBody>
                          <TableRow>
                            <TableCell>
                              Type <sup className="required-asterisk">*</sup>
                            </TableCell>
                            <TableCell>
                              <Autocomplete
                                id="TicketType"
                                className="no-label-autocomplete-field"
                                fullWidth
                                options={TicketType.map((type) => type.name).concat(
                                  selectedTicketType
                                )}
                                // onChange={(_, newValue) => {
                                //   setSelectedTicketType([(newValue ?? '') as string]);
                                // }}
                                // value={selectedTicketType[0]}
                                onChange={handleTicketTypeChange}
                                value={
                                  selectedTicketType.length > 0 && selectedTicketType[0] !== ''
                                    ? selectedTicketType[0]
                                    : null
                                }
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
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    placeholder="Select Type"
                                  />
                                )}
                              />
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>
                              Form <sup className="required-asterisk">*</sup>
                            </TableCell>
                            <TableCell>
                              <Autocomplete
                                id="ticketform"
                                className="no-label-autocomplete-field"
                                options={getTicketFormOptions(selectedTicketType[0])}
                                // onChange={(_, newValue) => {
                                //   setSelectedTicketForm([(newValue ?? '') as string]);
                                //   localStorage.setItem('formNextStep', formNextStep.toString());
                                // }}
                                onChange={handleTicketFormChange}
                                value={
                                  selectedTicketForm.length > 0 && selectedTicketForm[0] !== ''
                                    ? selectedTicketForm[0]
                                    : null
                                }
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
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    placeholder="Select Form"
                                  />
                                )}
                              />
                            </TableCell>
                          </TableRow>
                          {selectedTicketForm.length > 0 &&
                            selectedTicketForm[0] !== '' &&
                            renderDynamicFields()}
                        </TableBody>
                      </Table>
                    </Stack>
                  </Grid>
                </Box>
              </>
            )}
            {currentStep === 2 && isMethod === 'Step-by-Step Guide' && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    height: '100%',
                    // paddingBottom: '8px !important',
                    // backgroundColor: 'lightCoral',
                  }}
                >
                  {selectedTicketForm.length > 0 &&
                    selectedTicketForm[0] !== '' &&
                    renderCreateBulkStep()}
                </Box>
              </>
            )}
            {currentStep === 3 && isMethod === 'Step-by-Step Guide' && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    height: '100%',
                  }}
                >
                  <Stack sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ maxHeight: 'calc(100dvh - 142px)', flex: 1, overflow: 'auto' }}>
                      <StyledDataGrid
                        className="editableDrawerTables"
                        rows={rowsAssetDecom}
                        columns={assetDecomColumns}
                        density={density}
                        onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                        disableVirtualization
                        sx={dataGridStylesListView}
                        pagination={false}
                        initialState={{
                          pagination: {
                            paginationModel: {
                              pageSize: 100,
                            },
                          },
                          pinnedColumns: {
                            left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'id', 'location'],
                          },
                        }}
                        getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                        pageSizeOptions={[25, 50, 100]}
                        checkboxSelection={false}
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
                          noRowsOverlay: CustomNoRowsOverlay,
                          noResultsOverlay: CustomNoResultOverlay,
                        }}
                        slotProps={{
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

                    {/* Add rows control */}
                    <Stack
                      direction="row"
                      gap={1}
                      ml={2}
                      alignItems="center"
                      sx={{ mt: 1 }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={0.5}
                      >
                        <SvgIcon sx={{ fontSize: '14px', color: 'text.secondary' }}>
                          <FontAwesomeIcon icon={faPlus} />
                        </SvgIcon>
                        <Typography
                          color="text.secondary"
                          variant="subtitle2"
                        >
                          Add
                        </Typography>
                      </Stack>
                      <TextField
                        value={newAssetDecomRowsCount}
                        // placeholder={`${newAssetDecomRowsCount}`}
                        onChange={(e) => setNewAssetDecomRowsCount(e.target.value)}
                        onKeyPress={handleAddAssetDecomRows}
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
                            paddingTop: '12px !important',
                            paddingBottom: '10px !important',
                          },
                          maxWidth: '56px !important',
                        }}
                      />
                      <Typography
                        color="text.secondary"
                        variant="subtitle2"
                      >
                        {rowsAssetDecom.length} / 500 more rows at the bottom.
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>
              </>
            )}
            {currentStep === 1 && isMethod === 'Bulk Upload' && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    height: 'calc(100dvh - 90px)',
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
                          sx={{ height: { xs: '300px', sm: '500px' }, width: { xs: '100%', sm: '500px' }, maxWidth: '100%', position: 'relative' }}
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
                                  Select Ticket Type and Form to generate a template. Fill in the
                                  sheet and upload it to create tickets in bulk
                                </Typography>
                              </Stack>
                              <Stack spacing={2}>
                                <Autocomplete
                                  fullWidth
                                  options={TicketType.map((type) => type.name).concat(
                                    selectedTicketTypeDownload
                                  )}
                                  onChange={handleTicketTypeDownloadChange}
                                  value={
                                    selectedTicketTypeDownload.length > 0 &&
                                    selectedTicketTypeDownload[0] !== ''
                                      ? selectedTicketTypeDownload[0]
                                      : null
                                  }
                                  filterSelectedOptions
                                  ChipProps={{
                                    size: 'small',
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      label="Ticket Type"
                                      required
                                    />
                                  )}
                                />

                                <Autocomplete
                                  fullWidth
                                  disabled={
                                    selectedTicketTypeDownload[0] !== '' &&
                                    selectedTicketTypeDownload.length > 0
                                      ? false
                                      : true
                                  }
                                  options={deploymentType
                                    .map((type) => type.name)
                                    .concat(selectedTicketFormDownload)}
                                  onChange={handleTicketFormDownloadChange}
                                  value={
                                    selectedTicketFormDownload.length > 0 &&
                                    selectedTicketFormDownload[0] !== ''
                                      ? selectedTicketFormDownload[0]
                                      : null
                                  }
                                  filterSelectedOptions
                                  ChipProps={{
                                    size: 'small',
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      label="Ticket Form"
                                      required
                                    />
                                  )}
                                />

                                {/* <TextField
                                  label="Summary"
                                  value={summaryText}
                                  onChange={(e) => setSummaryText(e.target.value)}
                                  fullWidth
                                  disabled={
                                    selectedTicketFormDownload[0] !== '' &&
                                    selectedTicketFormDownload.length > 0
                                      ? false
                                      : true
                                  }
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
                                    
                                  }}
                                /> */}

                                {/* <Autocomplete
                                  fullWidth
                                  disabled={
                                    selectedTicketFormDownload[0] !== '' &&
                                    selectedTicketFormDownload.length > 0
                                      ? false
                                      : true
                                  }
                                  options={operationType
                                    .map((type) => type.name)
                                    .concat(selectedProjectDownload)}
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
                                      label="Project"
                                    />
                                  )}
                                /> */}

                                {/* {!selectedLocations ? (
                                  <Button
                                    variant="outlined"
                                    color="primary"
                                    disabled={
                                      selectedTicketFormDownload[0] !== '' &&
                                      selectedTicketFormDownload.length > 0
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
                                )} */}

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
                                      selectedTicketTypeDownload[0] !== '' &&
                                      selectedTicketTypeDownload.length > 0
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
                            height: { xs: '300px', sm: '500px' },
                            width: { xs: '100%', sm: '500px' },
                            maxWidth: '100%',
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
                              <Stack
                                sx={
                                  {
                                    /* height: '80px',
                                  width: '80px',
                                  backgroundColor: '#15B79E',
                                  borderRadius: '20px', */
                                  }
                                }
                              >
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
                                  To create tickets in bulk, upload your prepared template
                                </Typography>
                              </Stack>
                              <Stack>
                                <FileDropzone
                                  accept={{ 'document/*': ['.csv', '.xlsx'] }}
                                  caption="Upload an Excel or CSV file to create tickets in bulk"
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
            {currentStep === 2 && isMethod === 'Bulk Upload' && (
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
                                    ? 'calc(100dvh - 156px)'
                                    : 'calc(100dvh - 246px)',
                                  width: '100%',
                                }}
                              >
                                <StyledDataGrid
                                  className="editableDrawerTables"
                                  //rows={isValidateDone ? errorRows : locationTaskAssign}
                                  rows={locationTaskAssign}
                                  columns={ticketsColumns}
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
                                  getRowClassName={(params: any) =>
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
                                  onRowSelectionModelChange={(newRowSelectionModel: any) => {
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
                                    ? 'calc(100dvh - 156px)'
                                    : 'calc(100dvh - 246px)',
                                  width: '100%',
                                }}
                              >
                                <StyledDataGrid
                                  className="editableDrawerTables"
                                  //rows={isValidateDone ? errorRows : locationTaskAssign}
                                  rows={locationTaskAssign}
                                  columns={ticketsColumns}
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
                                  getRowClassName={(params: any) =>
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
                                  onRowSelectionModelChange={(newRowSelectionModel: any) => {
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
                                ? 'calc(100dvh - 156px)'
                                : 'calc(100dvh - 246px)',
                              width: '100%',
                            }}
                          >
                            <StyledDataGrid
                              className="editableDrawerTables"
                              //rows={isValidateDone ? errorRows : locationTaskAssign}
                              rows={locationTaskAssign}
                              columns={ticketsColumns}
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
                                    plannedDate: true,
                                  },
                                },
                                pinnedColumns: {
                                  left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
                                },
                              }}
                              getRowClassName={(params) => {
                                // Highlight rows with errors when validation is shown
                                if (
                                  errorRows.some((err) => err.id === params.row.id)
                                ) {
                                  return 'super-app-theme--error';
                                }
                                return `super-app-theme--${params.row.status}`;
                              }}
                              // getRowClassName={(params) => `super-app-theme--${params.row.status}`}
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
                          height: 'calc(100dvh - 100px)',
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
                                Review and confirm by clicking{' '}
                                <strong>"Proceed to Bulk Creation"</strong> to process the available
                                500 records.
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
                                  }}
                                  // Route not implemented - batches.index doesn't exist
                                  // href={paths.dashboard.batches.index}
                                >
                                  View Batch Process
                                </Button>
                                <Button
                                  variant="contained"
                                  color="primary"
                                  onClick={closeDrawer}
                                >
                                  Go Back to Tickets List
                                </Button>
                              </Stack>
                            </>
                          )}
                          {/* <Typography variant="h6">CSV Upload Successful</Typography>
                          <Typography variant="body2">
                            Your CSV file has been successfully uploaded, and the bulk update
                            process has started.
                            <br />
                            Total Records Processed: 500
                          </Typography>

                          <Typography variant="body2">
                            Please note that processing may take a few moments.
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
                              }}
                              href={paths.dashboard.batches.index}
                            >
                              View Batch Process
                            </Button>
                            <Button
                              variant="contained"
                              color="primary"
                              onClick={closeDrawer}
                            >
                              Go Back to Tickets List
                            </Button>
                          </Stack> */}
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
        openDrawer={drawerOpen}
        closeDrawer={handleDrawerClose}
        fullWidthDrawer={true}
        selectedLocationRows={selectedLocationMaintenanceRows}
        setSelectedLocationRows={setSelectedLocationMaintenanceRows}
        selectedLocations={selectedMaintenanceLocations}
        setSelectedLocations={setSelectedMaintenanceLocations}
        singleLocationSelected={singleLocationMaintenanceSelected}
        setSingleLocationSelected={setSingleLocationMaintenanceSelected}
        locationInputValue={locationMaintenanceInputValue}
        setLocationInputValue={setLocationMaintenanceInputValue}
        selectedRows={selectedMaintenanceRows}
        setSelectedRows={setSelectedMaintenanceRows}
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
        title={'Bulk Ticket(s) Upload'}
        content={'Are you sure, you want to upload 42 success tickets?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setUploadDialog(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Ticket(s) have been uploaded successfully');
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
        title={'Create Ticket ad'}
        subTitle={'Select Multiple Locations'}
        contentPadding={0}
        drawerWidth={1000}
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
                height: clearSelectionWarning ? 'calc(100dvh - 181px)' : 'calc(100dvh - 96px)',
              }}
            >
              <StyledDataGrid
                filterModel={filterModel}
                onFilterModelChange={(model: any) => setFilterModel(model)}
                rows={
                  showAllRows
                    ? locationRowsAssign
                    : locationRowsAssign.filter((row) => selectedRows.includes(row.id))
                }
                sx={dataGridStylesListView}
                columns={assignLocationColumns}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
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
                  // columns: {
                  //   columnVisibilityModel: {
                  //     assignee: false,
                  //     plannedDate: false,
                  //     priority: false,
                  //   },
                  // },
                  // sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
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
          </>
        }
      /> */}
    </>
  );
};
