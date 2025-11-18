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
  InputAdornment,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import React, { useEffect, ElementRef, useState, useCallback, useRef } from 'react';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'next/navigation';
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
  faBoxes,
  faLaptopCode,
  faTriangleExclamation,
  faArrowRotateLeft,
  faWrench,
  faWarehouseFull,
  faCheckToSlot,
  faTruckFast,
  faWineGlassCrack,
  faClock,
  faChevronDown,
  faCartFlatbedBoxes,
  faDoNotEnter,
  faCirclePlus,
  faFileImage,
  faListCheck,
} from '@fortawesome/pro-light-svg-icons';
import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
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
} from 'src/custom-components/reusable-functions/functions';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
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
import { useDialog } from 'src/lib/hooks/use-dialog';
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
import { BulkCreationDrawer } from './asset-bulk-creation/customBulkCreation';
import { SelectMultipleLocationDrawer } from 'src/app/dashboard/tickets/tickets-select-multi-location-drawer/selectMultiLocationsDrawer';
import { rows } from 'src/app/dashboard/assets/asset-listing/asset-management/table-data/assets-data';
import AssetsAssignDrawer from 'src/app/dashboard/locations/location-details/[id]/[locationCode]/assets/assets-assign-drawer';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import { bytesToSize } from 'src/lib/utils/bytes-to-size';
import { FileIcon } from 'src/components/file-icon';
import { TaskRow } from './asset-bulk-creation/customBulkCreation';

interface FileWithPath extends File {
  path?: string;
}
const Project = [
  {
    id: 0,
    name: '5G RAN Deployment',
  },
  {
    id: 1,
    name: 'Capacity Enhancement',
  },
  {
    id: 2,
    name: 'Fiber Deployment',
  },
  {
    id: 3,
    name: 'Power System Upgrade',
  },
  {
    id: 4,
    name: 'Antenna Installation',
  },
  {
    id: 5,
    name: 'Asset Audit',
  },
  {
    id: 6,
    name: 'EV Charger Deployment',
  },
];
const Location = [
  {
    id: 0,
    name: 'MD100A',
    label: 'Location',
  },
  {
    id: 1,
    name: 'CT100A',
    label: 'Location',
  },
  {
    id: 2,
    name: 'VA100A',
    label: 'Location',
  },
  {
    id: 3,
    name: 'PA102B',
    label: 'Warehouse',
  },
  {
    id: 4,
    name: 'OH102A',
    label: 'Warehouse',
  },
  {
    id: 5,
    name: 'NY100B',
    label: 'Warehouse',
  },
  {
    id: 6,
    name: 'NY08E',
    label: 'Warehouse',
  },
  {
    id: 7,
    name: 'MI104G',
    label: 'Warehouse',
  },
  {
    id: 8,
    name: 'IN04B',
    label: 'Warehouse',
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
const Part = [
  {
    id: 0,
    name: 'BBU-4729',
  },
  {
    id: 1,
    name: 'BBU-5252',
  },
  {
    id: 2,
    name: 'GEN-47293',
  },
  {
    id: 3,
    name: 'PN-8375',
  },
  {
    id: 4,
    name: 'GEN-7447',
  },
  {
    id: 5,
    name: 'MM-38372',
  },
  {
    id: 6,
    name: 'NP-37362',
  },
  {
    id: 7,
    name: 'REC-4726',
  },
  {
    id: 8,
    name: 'RAU-48272',
  },
  {
    id: 9,
    name: 'BBU-5854',
  },
  {
    id: 10,
    name: 'GEN-41415',
  },
  {
    id: 11,
    name: 'PN-8744',
  },
  {
    id: 12,
    name: 'GEN-7488',
  },
  {
    id: 13,
    name: 'RAU-48272',
  },
  {
    id: 14,
    name: 'RAU-48273',
  },
  {
    id: 15,
    name: 'RAU-48274',
  },
];

const PartName = [
  {
    id: 0,
    name: 'Baseband Unit',
  },
  {
    id: 1,
    name: 'DuroMax',
  },
  {
    id: 2,
    name: 'RF Antenna',
  },
  {
    id: 3,
    name: 'Modem Unit',
  },
  {
    id: 4,
    name: 'NPU 2C',
  },
  {
    id: 5,
    name: 'Eltek Rectifier',
  },
  {
    id: 6,
    name: 'Radio Unit 38GHZ',
  },
  {
    id: 7,
    name: 'Radio Unit 40GHZ',
  },
  {
    id: 8,
    name: 'Radio Unit 85GHZ',
  },
];
const Serialized = [
  {
    id: 0,
    name: 'Yes',
  },
  {
    id: 1,
    name: 'No',
  },
  {
    id: 2,
    name: 'Auto-generate',
  },
];
const Manufacturer = [
  {
    id: 0,
    name: 'Nokia',
  },
  {
    id: 1,
    name: 'Ericsson',
  },
  {
    id: 2,
    name: 'Perkins',
  },
  {
    id: 3,
    name: 'Eltek',
  },
  {
    id: 4,
    name: 'Excide',
  },
  {
    id: 5,
    name: 'EnerSys',
  },
];

const AssetLabel = [
  {
    id: 0,
    name: '222525',
  },
  {
    id: 1,
    name: '222525',
  },
  {
    id: 2,
    name: '855252',
  },
  {
    id: 3,
    name: '252155',
  },
  {
    id: 4,
    name: '352524',
  },
  {
    id: 5,
    name: '122455',
  },
  {
    id: 6,
    name: '352528',
  },
  {
    id: 7,
    name: '988554',
  },
  {
    id: 8,
    name: '988854',
  },
  {
    id: 9,
    name: '222527',
  },
  {
    id: 10,
    name: '855282',
  },
  {
    id: 11,
    name: '252177',
  },
  {
    id: 12,
    name: '352588',
  },
  {
    id: 13,
    name: '988854',
  },
  {
    id: 14,
    name: '988855',
  },
  {
    id: 15,
    name: '988856',
  },
  {
    id: 16,
    name: '222525',
  },
];
const Domain = [
  {
    id: 0,
    name: 'Access',
  },
  {
    id: 1,
    name: 'Transport',
  },
  {
    id: 2,
    name: 'Support Facilities',
  },
  {
    id: 3,
    name: 'Core',
  },
  {
    id: 4,
    name: 'International',
  },
];
const users = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Mark Cooper' },
  { id: 3, name: 'Simon Moore' },
  { id: 4, name: 'Eva Wilson' },
  { id: 5, name: 'Zoe Jackson' },
  { id: 6, name: 'Grace Russell' },
  { id: 7, name: 'Jamie Anderson' },
  { id: 8, name: 'Max Harris' },
  { id: 9, name: 'Sophia Bailey' },
  { id: 10, name: 'Olivia Thomas' },
  { id: 11, name: 'James Brooks' },
];
const LogisticsProvider = [
  {
    id: 0,
    name: 'FEDEX',
  },
  {
    id: 1,
    name: 'DHL',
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
  location: string[];
  serialized: string[];
  status: string[];
  verificationStatus: string[];
  category: string[];
  manufacturer: string[];
  inTransit: string[];
  creationSource: string[];
};

const normalizeCategoryName: any = (categoryName: string) => {
  return categoryName
    .replace(/\s+/g, '') // Remove spaces
    .replace(/^./, (str) => str.toLowerCase()); // Make the first character lowercase
};

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const AssetAssignDialog = useDialog();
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
  const [isDeleteAsset, setDeleteAsset] = useState(false);
  const [isOpen, setOpen] = useState<boolean>(false);
  const [isBulkSuccessDialogOpen, setBulkSuccessDialogOpen] = useState(false);
  const [isBulkDiscardDialogOpen, setBulkDiscardDialogOpen] = useState(false);
  const [isUnarchiveOpen, setUnarchiveOpen] = useState(false);
  const [isUnarchiveSingleOpen, setUnarchiveSingleOpen] = useState(false);
  const [isArchiveSingleOpen, setArchiveSingleOpen] = useState(false);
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
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [location, setLocation] = useState<filterHeaderType[]>([]);
  const [serialized, setSerialized] = useState<filterHeaderType[]>([]);
  const [status, setStatus] = useState<filterHeaderType[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<filterHeaderType[]>([]);
  const [category, setCategory] = useState<filterHeaderType[]>([]);
  const [manufacturer, setManufacturer] = useState<filterHeaderType[]>([]);
  const [inTransit, setInTransit] = useState<filterHeaderType[]>([]);
  const [creationSource, setCreationSource] = useState<filterHeaderType[]>([]);

  const [isProceed, setIsProceed] = useState<boolean>(false);

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    Location: [], // Initially empty
  });

  const [initialLocation, setInitialLocation] = useState<filterHeaderType[]>([]);
  const [initialSerialized, setInitialSerialized] = useState<filterHeaderType[]>([]);
  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);
  const [initialVerificationStatus, setInitialVerificationStatus] = useState<filterHeaderType[]>(
    []
  );
  const [initialCategory, setInitialCategory] = useState<filterHeaderType[]>([]);
  const [initialManufacturer, setInitialManufacturer] = useState<filterHeaderType[]>([]);
  const [initialInTransit, setInitialInTransit] = useState<filterHeaderType[]>([]);
  const [initialCreationSource, setInitialCreationSource] = useState<filterHeaderType[]>([]);
  const [isMaxLength, setMaxLength] = useState<number>(500);

  const [drawerOpen, setDraweropen] = useState<boolean>(false);
  const [isSuccessDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);

  const [isDeactivateDialogOpen, setDeactivateDialogOpen] = React.useState(false);

  const [isShow, setShow] = useState(true);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [buttonLoading, setButtonLoading] = React.useState(false);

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
  const [manufacturerList, setManufacturerList] = useState(Manufacturer);
  const [newManufacturerName, setNewManufacturerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(''); // State for phone number

  const [isMoveRequestSuccessDialogOpen, setMoveRequestSuccessDialogOpen] =
    useState<boolean>(false);
  const [isMoveRequestCancelDialogOpen, setMoveRequestCancelDialogOpen] = useState<boolean>(false);

  const [selectedMoveRequestForm, setSelectedMoveRequestForm] = useState<string[]>([]);
  const [assigneeCount, setAssigneeCount] = useState<any | null>([]);
  const [reasonForMovement, setReasonForMovement] = useState('');
  const [logisticsProviderList, setLogisticsProviderList] = useState(LogisticsProvider);
  const [newLogisticsProviderName, setNewLogisticsProviderName] = useState('');
  const [logisticsProviderValue, setLogisticsProviderValue] = useState(''); // Default manufacturer
  const [phoneNumberLogisticsProvider, setPhoneNumberLogisticsProvider] = useState(''); // State for phone number
  const [selectedDate, setSelectedDate] = useState<any>(null);

  const isManufacturerEnabled = partSelected && partNameSelected;
  const isAutoGenerated = serializedValue === 'Auto-generate';
  const isNo = serializedValue === 'No';
  const maxLength = 500;
  const isAddButtonDisabled = !newManufacturerName.trim() || !phoneNumber.trim();
  const isLogisticsProviderAddButtonDisabled =
    !newLogisticsProviderName.trim() || !phoneNumberLogisticsProvider.trim();
  const [touchedFields, setTouchedFields] = useState({
    name: false,
    phoneNumber: false,
  }); // Track if fields are touched
  const partNamefileInputRef = useRef<HTMLInputElement | null>(null);
  const partNumberfileInputRef = useRef<HTMLInputElement | null>(null);
  const serialNumberfileInputRef = useRef<HTMLInputElement | null>(null);
  // const [filterCategories, setFilterCategories] = useState<FilterCategoryMapping[]>([]);
  const [appliedFilters, setAppliedFilters] = useState({
    location: [],
    serialized: [],
    status: [],
    verificationStatus: [],
    category: [],
    manufacturer: [],
    inTransit: [],
    creationSource: [],
  });

  const getDrawerOpenWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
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

  const getDrawerCloseWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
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
    setSelectedDropdownValue((prevValues) => ({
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
    Category: {
      name: 'Category',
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

  // Memoize customFilteredRows to avoid unnecessary recalculations
  const customFilteredRows = useMemo(() => {
    return rows.filter((row) => {
      let matches = true;

      if (appliedFilters?.serialized?.length > 0) {
        matches =
          matches && appliedFilters.serialized.some((type) => row.serialized.includes(type));
      }

      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status.some((status) => row.status === status);
      }

      // if (appliedFilters?.verificationStatus?.length > 0) {
      //   matches =
      //     matches && appliedFilters.verificationStatus.some((status) => row.verificationStatus === status);
      // }

      if (appliedFilters?.category?.length > 0) {
        matches = matches && appliedFilters.category.some((category) => row.category === category);
      }

      if (appliedFilters?.manufacturer?.length > 0) {
        matches =
          matches &&
          appliedFilters.manufacturer.some((manufacturer) => row.manufacturer === manufacturer);
      }

      if (appliedFilters?.inTransit?.length > 0) {
        matches =
          matches &&
          appliedFilters.inTransit.some((inTransit) => {
            if (inTransit === 'No') {
              return row.inTransit === 'No'; // Match 'No' when 'No' is selected
            } else if (inTransit === 'Yes') {
              return row.inTransit !== 'No'; // Match non-'No' when 'Yes' is selected
            }
            return false; // In case of unexpected values, return false
          });
      }

      if (appliedFilters?.creationSource?.length > 0) {
        matches =
          matches && appliedFilters.creationSource.some((source) => row.creationSource === source);
      }

      if (appliedFilters?.location?.length > 0) {
        matches = matches && appliedFilters.location.some((location) => row.location === location);
      }

      return matches;
    });
  }, [appliedFilters]); // Memoize to avoid recomputation unless rows or appliedFilters change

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

  const handleCancelDialogClose = () => {
    setBulkDiscardDialogOpen(false);
    setCancelDialogOpen(false);
  };

  const handleMoveRequestSuccessDialogClose = () => {
    setMoveRequestSuccessDialogOpen(false);
  };
  const handleMoveRequestCancelDialogClose = () => {
    setMoveRequestCancelDialogOpen(false);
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
    console.log('Custom button clicked');
    // setOnFilterClick(true);
    setOpenAdvanceFilters(true); // Open the advanced filters panel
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

  // const handleDialogClose = () => {
  //   setDialogOpen(false);
  //   setUnarchiveOpen(false);
  //   setUnarchiveSingleOpen(false);
  //   setArchiveSingleOpen(false);
  // };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const handleOpen = () => {
    setOpen(true);
  };

  const handleDialogClose = () => {
    setOpen(false);
    // setDeleteAsset(false);
  };

  // const moveRequestCreateDrawerClose = () => {
  //   setIsProceed(false);
  // };
  const moveRequestCreateDrawerCloseByMistake = () => {
    setMoveRequestCancelDialogOpen(true);
  };

  const columns: GridColDef[] = [
    {
      field: 'icons',
      headerName: '',
      width: 50,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) =>
        params.row.inTransit !== 'No' ? (
          <Tooltip
            title={'In Transit'}
            placement="bottom"
            arrow
          >
            <Box
              display="flex"
              alignItems="center"
              gap={1}
              mt={3}
              sx={{ cursor: 'pointer' }}
            >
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
      field: 'img',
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
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={60}
              height={30}
            />
          ) : (
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              /* sx={{
                padding: '10px',
              }} */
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
                  src={params.row.img}
                  style={{ minHeight: '26px' }}
                  alt="Centered Image"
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
      minWidth: 100,
      flex: 0.2,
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
              Part Name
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
                href={paths.dashboard.assets.assetManagement.summary.index}
                onClick={() => {
                  // setLocalStorageValues(params);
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
      headerName: 'PART No.',
      hideable: false,
      minWidth: 100,
      flex: 0.2,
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
              Part No.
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'location',
      headerName: 'Location',
      minWidth: 100,
      flex: 0.2,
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
              Location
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'serialNo',
      headerName: 'Serial No.',
      minWidth: 100,
      hideable: false,
      flex: 0.2,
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
              Serial No.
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'category',
      headerName: 'Category',
      minWidth: 100,
      flex: 0.2,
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
              Category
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'manufacturer',
      headerName: 'Manufacturer',
      minWidth: 100,
      flex: 0.2,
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
              Manufacturer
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'domain',
      headerName: 'Domain',
      minWidth: 100,
      flex: 0.2,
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
              Domain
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'serialized',
      headerName: 'Serialized',
      minWidth: 100,
      flex: 0.2,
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
              Serialized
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'assetId',
      headerName: 'Asset ID',
      minWidth: 100,
      flex: 0.2,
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
              Asset ID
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'quantity',
      headerName: 'Quantity',
      minWidth: 100,
      flex: 0.2,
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
              Quantity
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 100,
      flex: 0.2,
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
              Status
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'verificationStatus',
      headerName: 'Verification Status',
      minWidth: 100,
      flex: 0.2,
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
              Verification Status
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'faultyDate',
      headerName: 'Faulty Date',
      minWidth: 100,
      flex: 0.2,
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
              Faulty Date
            </Typography>
          )}
        </>
      ),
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
      field: 'repairedDate',
      headerName: 'Repaired Date',
      minWidth: 100,
      flex: 0.2,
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
              Repaired Date
            </Typography>
          )}
        </>
      ),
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
      field: 'lastLocation',
      headerName: 'Last Location',
      minWidth: 100,
      flex: 0.2,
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
              Last Location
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'lastLocationManager',
      headerName: 'Last Location Manager',
      minWidth: 100,
      flex: 0.2,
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
              Last Location Manager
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'inTransit',
      headerName: 'In-Transit',
      minWidth: 100,
      flex: 0.2,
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
              In-Transit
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'labels',
      headerName: 'Label(s)',
      minWidth: 100,
      flex: 0.2,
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
              Labels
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'creationSource',
      headerName: 'Creation Source',
      minWidth: 100,
      flex: 0.2,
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
              Creation Source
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
            params.value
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
            <Skeleton
              animation="wave"
              variant="rounded"
              height={30}
              width={30}
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              disabled={mainGridSelectedRows.length > 1}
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

  const handleApplyFilters = (filters: any) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
  };

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);

  const [isActivateDialogOpen, setActivateDialogOpen] = React.useState(false);
  const [isInventoryDialogOpen, setInventoryDialogOpen] = React.useState(false);
  const [isDeployedDialogOpen, setDeployedDialogOpen] = React.useState(false);
  const [isReturnDialogOpen, setReturnDialogOpen] = React.useState(false);
  const [isFaultDialogOpen, setFaultDialogOpen] = React.useState(false);
  const [isDismantledDialogOpen, setDismantledDialogOpen] = React.useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = React.useState(false);

  const menuData = [
    {
      label: 'Activate',
      onClick: () => {
        console.log('Activate clicked');
        setActivateDialogOpen(true);
      },
    },
    {
      label: 'De-activate',
      onClick: () => {
        console.log('De-activate clicked');
        setDeactivateDialogOpen(true);
      },
    },
    {
      label: 'Status',
      subMenu: [
        {
          label: 'Inventory',
          onClick: () => {
            console.log('Inventory clicked');
            setInventoryDialogOpen(true);
          },
        },
        {
          label: 'Deployed',
          onClick: () => {
            console.log('Deployed clicked');
            setDeployedDialogOpen(true);
          },
        },
        {
          label: 'Returns',
          onClick: () => {
            console.log('Returns clicked');
            setReturnDialogOpen(true);
          },
        },
        {
          label: 'Faulty',
          onClick: () => {
            console.log('Faulty clicked');
            setFaultDialogOpen(true);
          },
        },
        {
          label: 'Dismantled',
          onClick: () => {
            console.log('Dismantled clicked');
            setDismantledDialogOpen(true);
          },
        },
      ],
    },
    {
      label: 'Edit',
      onClick: () => {
        console.log('Edit clicked');
      },
    },
    {
      label: 'Delete',
      onClick: () => {
        console.log('Delete clicked');
        setDeleteAsset(true);
      },
    },
  ];

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const [createDrawer, setCreateDrawer] = React.useState(false);

  const createDrawerOpen = () => {
    setCreateDrawer(true);
  };

  const createDrawerCloseByMistake = () => {
    setCancelDialogOpen(true);
  };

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
  const [files, setFiles] = useState<File[]>([]);
  const [partNameFiles, setPartNameFiles] = useState<File[]>([]);
  const [partNumberFiles, setPartNumberFiles] = useState<File[]>([]);
  const [serialNumberFiles, setSerialNumberFiles] = useState<File[]>([]);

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

  const handlePartNameFilesDrop = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    // Ensure files is an array
    const files = Array.from(event.target.files || []);
    // Create enhanced files with paths
    const filesWithPaths: FileWithPath[] = files.map((file) => {
      const enhancedFile = file as FileWithPath;
      // Create a fake path using filename - you can modify this format
      enhancedFile.path = `${file.name}`;
      return enhancedFile;
    });
    setPartNameFiles((prevFiles) => [...prevFiles, ...filesWithPaths]);
  }, []);

  const handlePartNumberFilesDrop = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    // Ensure files is an array
    const files = Array.from(event.target.files || []);

    // Create enhanced files with paths
    const filesWithPaths = files.map((file) => {
      // Create a new object that combines File properties with our custom path
      return Object.assign(file, {
        path: file.name, // or whatever path format you want
      }) as FileWithPath;
    });

    setPartNumberFiles((prevFiles) => [...prevFiles, ...filesWithPaths]);
  }, []);

  const handleSerialNumberFilesDrop = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    // Ensure files is an array
    const files = Array.from(event.target.files || []);
    // Create enhanced files with paths
    const filesWithPaths: FileWithPath[] = files.map((file) => {
      const enhancedFile = file as FileWithPath;
      // Create a fake path using filename - you can modify this format
      enhancedFile.path = `${file.name}`;
      return enhancedFile;
    });
    setSerialNumberFiles((prevFiles) => [...prevFiles, ...filesWithPaths]);
  }, []);

  const handlePartNumberFileRemove = useCallback((file: FileWithPath): void => {
    setPartNumberFiles((prevFiles) =>
      prevFiles.filter((_file) => (_file as FileWithPath).path !== file.path)
    );
  }, []);

  const handlePartNameFileRemove = useCallback((file: File): void => {
    setPartNameFiles((prevFiles) =>
      prevFiles.filter((_file) => (_file as FileWithPath).path !== file.path)
    );
  }, []);

  const handleSerialNumberFileRemove = useCallback((file: File): void => {
    setSerialNumberFiles((prevFiles) =>
      prevFiles.filter((_file) => (_file as FileWithPath).path !== file.path)
    );
  }, []);

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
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
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationRows.length} rows`
  );
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});
  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);
  const [selectedLocations, setSelectedLocations] = useState(false);
  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);
  const showPaginationLocationAssign = locationRowsAssign.length >= 100; // Determine if pagination should be shown
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [
      // {
      //   id: 1,
      //   field: 'locationType',
      //   operator: 'contains',
      //   value: 'Greenfield',
      // },
    ],
  });
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });

  const clearSelectionClose = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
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

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setAllRowSelectionButtonText(`Select all ${locationRows.length} rows`);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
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
        <Typography variant="body2">{option.name}</Typography>
      </Stack>
    </li>
  );
  const renderOptionForAutoComplete = ({ key, ...props }: any, id: any) => {
    const colorNum: string = props.id;
    const lastChar: any = colorNum.substring(colorNum.length - 1);
    const intoNum: any = Number(lastChar);

    return (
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
                avatarBackgroundColors.find((color) => color.id === intoNum)?.color || '#FFFFFF',
            }}
          >
            {generateAvatarInitials(key)}
          </Avatar>
          <Typography variant="body2">{key}</Typography>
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
      const updatedRowAssign = locationRowsAssign.map((item) => {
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

      setEditedCells((prev) => ({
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
          className="editableDrawerAutocomplete"
          multiple
          value={Array.isArray(value) ? value.map((item: any) => item) : []}
          onChange={handleValueChange}
          sx={{ width: '100%' }}
          options={flattenedOptions}
          getOptionLabel={(option) => option}
          isOptionEqualToValue={(option, value) => option === value}
          renderOption={(option) => renderOptionForAutoComplete(option, id)}
          renderInput={(params) => (
            <TextField
              {...params}
              variant="standard"
            />
          )}
          renderTags={(value, getTagProps) => (
            <div
              style={{ display: 'flex', alignItems: 'center' }}
              className="avatarContainer"
            >
              {selectedValues[field].length > 1 ? (
                <Stack
                  direction="row"
                  gap={0.5}
                  alignItems="center"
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
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#F9EBB2',
                        }}
                      >
                        {generateAvatarInitials(item)}
                      </Avatar>
                    ))}
                  </AvatarGroup>
                </Stack>
              ) : (
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={1}
                >
                  {selectedValues[field].map((item: any, index: number) => (
                    <>
                      <Avatar
                        key={index}
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#F9EBB2',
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

  const renderEditInputCell: GridColDef['renderCell'] = (params) => {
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
  const [openLogisticsProviderDrawer, setOpenLogisticsProviderDrawer] = React.useState(false);

  const manufacturerDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const manufacturerDrawerClose = () => {
    setOpenDrawer(false);
  };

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

  const renderDynamicFields = () => {
    switch (selectedCategory[0]) {
      case 'Base Band Unit':
      case 'Generator':
        return (
          <>
            <TableRow>
              <TableCell>
                Part No. <sup className="required-asterisk">*</sup>
              </TableCell>
              <TableCell>
                <Box
                  display="flex"
                  alignItems="center"
                >
                  <Autocomplete
                    options={Part.map((type) => type.name)}
                    className="no-label-autocomplete-field"
                    onChange={handlePartChange}
                    sx={{ flexGrow: 1 }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Part No."
                      />
                    )}
                  />
                  {/* Attachment Icon Button */}
                  <IconButton
                    onClick={handlePartNumberFileClick}
                    sx={{ ml: 1 }}
                  >
                    <FontAwesomeIcon icon={faFileImage} />
                  </IconButton>
                  {/* Hidden file input */}
                  <input
                    type="file"
                    ref={partNumberfileInputRef}
                    // style={{ display: 'none'}}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      // width: '100%',
                      // height: '100%',
                      opacity: 0, // Completely transparent
                      cursor: 'pointer', // Match the cursor style
                    }}
                    accept="image/*, .pdf, .docx, .xls, .csv, .png, .jpg"
                    onChange={handlePartNumberFilesDrop}
                    // multiple
                  />
                </Box>
                {partNumberFiles.length > 0 && (
                  <>
                    <Box
                      sx={{ mt: 1 }}
                      display="flex"
                    >
                      <List
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 1,
                          margin: 0, // Remove default margin
                          padding: 0,
                        }}
                      >
                        {partNumberFiles.map((file) => {
                          const extension = file.name.split('.').pop();
                          const fileURL = URL.createObjectURL(file);

                          return (
                            <ListItem
                              key={file.path}
                              sx={{
                                width: 'auto',
                                padding: 0,
                                position: 'relative',
                                // height: '75px',
                              }}
                            >
                              {extension !== 'jpg' &&
                              extension !== 'png' &&
                              extension !== 'gif' &&
                              extension !== 'svg' ? (
                                <Box sx={{ p: 1 }}>
                                  <FileIcon extension={extension} />
                                </Box>
                              ) : (
                                <Box sx={{ position: 'relative' }}>
                                  <img
                                    src={fileURL}
                                    style={{
                                      objectFit: 'fill',
                                      width: '80px',
                                      height: '80px',
                                      borderRadius: '8px',
                                      // border: '1px solid #E5E7EB',
                                    }}
                                  />
                                  <IconButton
                                    size="small"
                                    onClick={() => handlePartNumberFileRemove?.(file)}
                                    sx={{
                                      position: 'absolute',
                                      top: -8,
                                      right: -8,
                                      backgroundColor: 'background.paper',
                                      border: '1px solid',
                                      borderColor: 'divider',
                                      padding: '4px',
                                      '&:hover': {
                                        backgroundColor: 'background.paper',
                                      },
                                    }}
                                  >
                                    <SvgIcon fontSize="small">
                                      <XIcon />
                                    </SvgIcon>
                                  </IconButton>
                                </Box>
                              )}
                            </ListItem>
                          );
                        })}
                      </List>
                    </Box>
                  </>
                )}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                Part Name <sup className="required-asterisk">*</sup>
              </TableCell>
              <TableCell>
                <Box
                  display="flex"
                  alignItems="center"
                >
                  <Autocomplete
                    options={PartName.map((type) => type.name)}
                    className="no-label-autocomplete-field"
                    onChange={handlePartNameChange}
                    sx={{ flexGrow: 1 }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Part Name"
                      />
                    )}
                  />
                  <IconButton
                    onClick={handlePartNameFileClick}
                    sx={{ ml: 1 }}
                  >
                    <FontAwesomeIcon icon={faFileImage} />
                  </IconButton>
                  {/* Hidden file input */}
                  <input
                    type="file"
                    ref={partNamefileInputRef}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      opacity: 0, // Completely transparent
                      cursor: 'pointer',
                    }}
                    accept="image/*, .pdf, .docx, .xls, .csv, .png, .jpg"
                    onChange={handlePartNameFilesDrop}
                    // multiple
                  />
                </Box>
                {partNameFiles.length > 0 && (
                  <>
                    <Box
                      sx={{ mt: 1 }}
                      display="flex"
                    >
                      <List
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 1,
                          margin: 0, // Remove default margin
                          padding: 0,
                        }}
                      >
                        {partNameFiles.map((file) => {
                          const extension = file.name.split('.').pop();
                          const fileURL = URL.createObjectURL(file);

                          return (
                            <ListItem
                              key={file.path}
                              sx={{
                                width: 'auto',
                                padding: 0,
                                position: 'relative',
                                // height: '75px',
                              }}
                            >
                              {extension !== 'jpg' &&
                              extension !== 'png' &&
                              extension !== 'gif' &&
                              extension !== 'svg' ? (
                                <Box sx={{ p: 1 }}>
                                  <FileIcon extension={extension} />
                                </Box>
                              ) : (
                                <Box sx={{ position: 'relative' }}>
                                  <img
                                    src={fileURL}
                                    style={{
                                      objectFit: 'fill',
                                      width: '80px',
                                      height: '80px',
                                      borderRadius: '8px',
                                      border: '1px solid #E5E7EB',
                                    }}
                                  />
                                  <IconButton
                                    size="small"
                                    onClick={() => handlePartNameFileRemove?.(file)}
                                    sx={{
                                      position: 'absolute',
                                      top: -8,
                                      right: -8,
                                      backgroundColor: 'background.paper',
                                      border: '1px solid',
                                      borderColor: 'divider',
                                      padding: '4px',
                                      '&:hover': {
                                        backgroundColor: 'background.paper',
                                      },
                                    }}
                                  >
                                    <SvgIcon fontSize="small">
                                      <XIcon />
                                    </SvgIcon>
                                  </IconButton>
                                </Box>
                              )}
                            </ListItem>
                          );
                        })}
                      </List>
                    </Box>
                  </>
                )}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                Serialized <sup className="required-asterisk">*</sup>
              </TableCell>
              <TableCell>
                <Autocomplete
                  options={Serialized.map((type) => type.name)}
                  className="no-label-autocomplete-field"
                  onChange={handleSerializedChange} // Update state on selection change
                  value={serializedValue}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Serialized"
                    />
                  )}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                Serial No. <sup className="required-asterisk">*</sup>
              </TableCell>
              <TableCell>
                {isAutoGenerated && (
                  <>
                    <TextField
                      placeholder="Serial No."
                      fullWidth
                      disabled={isAutoGenerated} // Disable the field when auto-generated
                      value="FFSN0000001163" // Static value when auto-generated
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
                  </>
                )}{' '}
                {isNo && (
                  <Box
                    display="flex"
                    gap={2} // Adjust the spacing between the fields
                    alignItems="center" // Align items vertically in the center
                  >
                    {/* Quantity Field */}
                    <TextField
                      placeholder="Quantity"
                      type="number" // Numeric input
                      fullWidth
                      disabled={false} // Enable the field when "No" is selected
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
                      }}
                    />

                    {/* Meter Dropdown */}
                    <Autocomplete
                      options={['Meters', 'Units']} // Replace with your desired options
                      fullWidth
                      disableClearable
                      className="no-label-autocomplete-field"
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Select Unit"
                          sx={{
                            '&.MuiTextField-root .MuiInputBase-root': {
                              paddingBottom: '6px !important',
                            },
                          }}
                        />
                      )}
                    />
                  </Box>
                )}
                {!isAutoGenerated && !isNo && (
                  <>
                    <Box
                      display="flex"
                      gap={2} // Adjust the spacing between the fields
                      alignItems="center" // Align items vertically in the center
                    >
                      <TextField
                        placeholder="Serial #"
                        fullWidth
                        disabled={!serializedValue} // Enable the field if nothing is selected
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
                        }}
                      />
                      {/* Attachment Icon Button */}
                      <IconButton onClick={handleSerialNumberFileClick}>
                        <FontAwesomeIcon icon={faFileImage} />
                      </IconButton>
                      {/* Hidden file input */}
                      <input
                        type="file"
                        ref={serialNumberfileInputRef}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          // width: '100%',
                          // height: '100%',
                          opacity: 0, // Completely transparent
                          cursor: 'pointer',
                        }}
                        accept="image/*, .pdf, .docx, .xls, .csv, .png, .jpg"
                        onChange={handleSerialNumberFilesDrop}
                        //multiple
                      />
                    </Box>
                    {serialNumberFiles.length > 0 && (
                      <>
                        <Box
                          sx={{ mt: 1 }}
                          display="flex"
                        >
                          <List
                            sx={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 1,
                              margin: 0, // Remove default margin
                              padding: 0,
                            }}
                          >
                            {serialNumberFiles.map((file) => {
                              const extension = file.name.split('.').pop();
                              const fileURL = URL.createObjectURL(file);

                              return (
                                <ListItem
                                  key={file.path}
                                  sx={{
                                    width: 'auto',
                                    padding: 0,
                                    position: 'relative',
                                    // height: '75px',
                                  }}
                                >
                                  {extension !== 'jpg' &&
                                  extension !== 'png' &&
                                  extension !== 'gif' &&
                                  extension !== 'svg' ? (
                                    <Box sx={{ p: 1 }}>
                                      <FileIcon extension={extension} />
                                    </Box>
                                  ) : (
                                    <Box sx={{ position: 'relative' }}>
                                      <img
                                        src={fileURL}
                                        style={{
                                          objectFit: 'fill',
                                          width: '80px',
                                          height: '80px',
                                          borderRadius: '8px',
                                          border: '1px solid #E5E7EB',
                                        }}
                                      />
                                      <IconButton
                                        size="small"
                                        onClick={() => handleSerialNumberFileRemove?.(file)}
                                        sx={{
                                          position: 'absolute',
                                          top: -8,
                                          right: -8,
                                          backgroundColor: 'background.paper',
                                          border: '1px solid',
                                          borderColor: 'divider',
                                          padding: '4px',
                                          '&:hover': {
                                            backgroundColor: 'background.paper',
                                          },
                                        }}
                                      >
                                        <SvgIcon fontSize="small">
                                          <XIcon />
                                        </SvgIcon>
                                      </IconButton>
                                    </Box>
                                  )}
                                </ListItem>
                              );
                            })}
                          </List>
                        </Box>
                      </>
                    )}
                  </>
                )}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                Manufacturer <sup className="required-asterisk">*</sup>
              </TableCell>
              <TableCell>
                <Stack
                  direction="row"
                  spacing={2} // Adjust spacing as needed
                  alignItems="center"
                  sx={{
                    width: '100%', // Adjust width to fit the content appropriately
                  }}
                >
                  {/* Autocomplete Input */}
                  <Autocomplete
                    options={manufacturerList.map((type) => type.name)}
                    className="no-label-autocomplete-field"
                    value={manufacturerValue}
                    onChange={handleManufacturerChange}
                    disabled={!isManufacturerEnabled} // Disable until part & part name is selected
                    sx={{ flexGrow: 1 }} // Ensures Autocomplete uses available space
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Manufacturer"
                        sx={{ flexGrow: 1 }} // Ensures the text field stretches if needed
                      />
                    )}
                  />

                  {/* Link Component */}
                  <Link
                    color="primary"
                    sx={{ cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '30px' }} // Prevents the link text from wrapping
                    onClick={manufacturerDrawerOpen}
                  >
                    <FontAwesomeIcon icon={faCirclePlus} />
                  </Link>
                </Stack>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Domain</TableCell>
              <TableCell>
                <Autocomplete
                  options={Domain.map((type) => type.name)}
                  className="no-label-autocomplete-field"
                  onChange={handleDomainChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Domain"
                    />
                  )}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder="Description"
                  className="no-label-textarea-field"
                  value={description}
                  onChange={handleDescriptionChange}
                  // inputProps={{
                  //   maxLength: isMaxLength,
                  // }}
                  multiline={true}
                  rows={3}
                  disabled={!isManufacturerEnabled} // Disable until part & part name is selected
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
                  {`${description.length}/${maxLength}`}
                </div>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Asset Label(s)</TableCell>
              <TableCell>
                <Autocomplete
                  options={AssetLabel.map((type) => type.name)}
                  className="no-label-autocomplete-field"
                  value={assetLabel}
                  onChange={handleAssetLabelChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Asset Label(s)"
                    />
                  )}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography color={'text.primary'}>
                  <strong>Other Details</strong>
                </Typography>
              </TableCell>
            </TableRow>
            {selectedCategory[0] === 'Base Band Unit' && (
              <>
                <TableRow>
                  <TableCell>Power Consumption</TableCell>
                  <TableCell>
                    <TextField
                      placeholder="Power Consumption"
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
                  <TableCell>Capacity</TableCell>
                  <TableCell>
                    <TextField
                      placeholder="Capacity"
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
                  <TableCell>Current Temperature</TableCell>
                  <TableCell>
                    <TextField
                      placeholder="Current Temperature"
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
              </>
            )}
            {selectedCategory[0] === 'Generator' && (
              <>
                <TableRow>
                  <TableCell>Condition of Generator</TableCell>
                  <TableCell>
                    <TextField
                      placeholder="Condition of Generator"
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
                  <TableCell>Total Running Hours</TableCell>
                  <TableCell>
                    <TextField
                      placeholder="Total Running Hours"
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
                  <TableCell>Generator Capacity</TableCell>
                  <TableCell>
                    <TextField
                      placeholder="Generator Capacity"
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
              </>
            )}
            <TableRow>
              <TableCell className="longHeight-Attachmentlabel">Pictures</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption="Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB"
                  files={files}
                  onDrop={handleFilesDrop}
                  onRemove={handleFileRemove}
                  onRemoveAll={handleFilesRemoveAll}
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
              <TableCell>Link Tasks</TableCell>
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

      default:
        return null;
    }
  };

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
      setComponent(
        <NavInfo
          title="Assets"
          showProjectInfo={false}
          subTitle="Efficiently manage and monitor all asset data within a centralized system"
        />
      );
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
    rows.forEach((row) => {
      const {
        location,
        serialized,
        status,
        verificationStatus,
        category,
        manufacturer,
        inTransit,
        creationSource,
      } = row;

      locationCountMap[location] = (locationCountMap[location] || 0) + 1;
      serializedCountMap[serialized] = (serializedCountMap[serialized] || 0) + 1;
      if (status && status !== '') {
        statusCountMap[status] = (statusCountMap[status] || 0) + 1;
      }

      verificationStatusCountMap[verificationStatus] =
        (verificationStatusCountMap[verificationStatus] || 0) + 1;
      categoryCountMap[category] = (categoryCountMap[category] || 0) + 1;
      manufacturerCountMap[manufacturer] = (manufacturerCountMap[manufacturer] || 0) + 1;
      // inTransitCountMap[inTransit] = (inTransitCountMap[inTransit] || 0) + 1;
      const transformedInTransit = inTransit === 'No' ? 'No' : inTransit ? 'Yes' : null;
      if (transformedInTransit) {
        inTransitCountMap[transformedInTransit] =
          (inTransitCountMap[transformedInTransit] || 0) + 1;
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
  }, [isRunning, isUploadDone, isImportDone, isValidateDone, isReviewDone]);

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
    const location = Location.find((loc) => loc.name === locationValue);
    return location ? `${location.name} - <em>${location.label}</em>` : locationValue;
  };

  const renderLocationOption = (props: React.HTMLAttributes<HTMLLIElement>, option: string) => {
    // Parse the option string to extract name and label
    const match = option.match(/^(.+?)\s*-\s*<em>(.+?)<\/em>$/);
    if (match) {
      const [, name, label] = match;
      return (
        <li {...props}>
          {name} -{' '}
          <em style={{ color: theme.palette.text.secondary, marginLeft: '4px', fontSize: '14px' }}>
            {label}
          </em>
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
  const handleCategoryChange = (event: React.SyntheticEvent, newValue: string | null) => {
    const newCategory = (newValue ?? '') as string;
    setSelectedCategory([newCategory]);
    setSerializedValue(null);
    setPartSelected(null);
    setPartNameSelected(null);
    setManufacturerValue('');
    setDomainNameSelected(null);
    setDescription('');
    setAssetLabel(null);
  };
  const handleSerializedChange = (event: React.SyntheticEvent, newValue: any) => {
    setSerializedValue(newValue); // Track selected value from Autocomplete
  };
  const handlePartChange = (event: React.SyntheticEvent, newValue: any) => {
    setPartSelected(newValue); // Track selected part
  };

  const handlePartNameChange = (event: React.SyntheticEvent, newValue: any) => {
    setPartNameSelected(newValue); // Track selected part name
  };
  const handleDomainChange = (event: React.SyntheticEvent, newValue: any) => {
    setDomainNameSelected(newValue); // Track selected part name
  };
  const handleManufacturerChange = (event: React.SyntheticEvent, newValue: any) => {
    setManufacturerValue(newValue); // Track selected part name
  };
  const handleDescriptionChange = (event: any) => {
    setDescription(event.target.value.slice(0, maxLength)); // Limit input to maxLength
  };
  const handleAssetLabelChange = (event: React.SyntheticEvent, newValue: any) => {
    setAssetLabel(newValue);
  };
  const handleAddManufacturer = () => {
    // Check if the new manufacturer name, identity number, and phone number are not empty
    if (newManufacturerName.trim() && phoneNumber.trim()) {
      const newManufacturer = {
        id: manufacturerList.length, // Dynamically generate ID
        name: newManufacturerName, // Use the name from input
      };
      setManufacturerList([...manufacturerList, newManufacturer]); // Add new manufacturer to list
      setManufacturerValue(newManufacturerName); // Set the selected value to the new manufacturer name
      setNewManufacturerName(''); // Clear the input field after adding
      setPhoneNumber(''); // Clear phone number
    }
    manufacturerDrawerClose();
  };
  const handlePartNameFileClick = () => {
    partNamefileInputRef.current?.click();
  };
  const handlePartNumberFileClick = () => {
    partNumberfileInputRef.current?.click();
  };
  const handleSerialNumberFileClick = () => {
    serialNumberfileInputRef.current?.click();
  };
  const handleMoveRequestFormChange = (event: React.SyntheticEvent, newValue: string | null) => {
    const newMoveRequestForm = (newValue ?? '') as string;
    setSelectedMoveRequestForm([newMoveRequestForm]);
  };
  const handleReasonForMovementChange = (event: any) => {
    setReasonForMovement(event.target.value.slice(0, maxLength)); // Limit input to maxLength
  };
  const handleLogisticsProviderChange = (event: React.SyntheticEvent, newValue: any) => {
    setLogisticsProviderValue(newValue); // Track selected part name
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
  return (
    <>
      {/* <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      ></Box> */}
      <Stack
        pb={2}
        //  mt={2}
      >
        <Grid
          container
          columnSpacing={2}
          rowSpacing={0}
        >
          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title="Warehouse"
              amount="08"
              avatarIcon={faWarehouseFull}
              showAvatarLeft={true}
              cardHeight="88px"
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showCardContent={false}
            />
          </Grid>

          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faWineGlassCrack}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Damaged"
              showAmount={true}
              amount="11"
              cardHeight="88px"
            />
          </Grid>

          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faTruckFast}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Assets in Transit"
              showAmount={true}
              amount="10"
              cardHeight="88px"
            />
          </Grid>

          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faCheckToSlot}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Deployed"
              showAmount={true}
              amount="12"
              cardHeight="88px"
            />
          </Grid>
        </Grid>
      </Stack>
      <Card>
        {/* <div
          style={{
            height: tabletSize ? 'calc(100vh - 338px)' : 'calc(100vh - 222px)',
            width: '100%',
          }}
        > */}
        <div
          style={{
            height: tabletSize ? 'calc(100vh - 348px)' : 'calc(100vh - 236px)',
            width: '100%',
          }}
        >
          <StyledDataGrid
            rows={customFilteredRows}
            columns={columns}
            density={density}
            onDensityChange={(newDensity) => setDensity(newDensity)}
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
                backgroundColor:
                  theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',

                '& .MuiDataGrid-cell--pinnedRight': {
                  // backgroundColor: '#F5F7FF !important',
                  backgroundColor:
                    theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',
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
                  quantity: false,
                  status: false,
                  creationSource: false,
                  verificationStatus: false,
                  faultyDate: false,
                  repairedDate: false,
                  category: false,
                  manufacturer: false,
                  domain: false,
                  serialized: false,
                  lastLocation: false,
                  lastLocationManager: false,
                  assetId: false,
                  inTransit: false,
                  labels: false,
                },
              },
              pinnedColumns: {
                left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
                right: ['Actions'],
              },
            }}
            getRowClassName={(params) => {
              const statusClass = `super-app-theme--${params.row.status}`;
              const inTransitClass = params.row.inTransit !== 'No' ? 'row-in-transit' : ''; // Apply 'light-orange' class if inTransit is not 'No'
              return `${statusClass} ${inTransitClass}`.trim(); // Combine both classes
            }}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            isRowSelectable={(params) => params.row.inTransit === 'No'}
            disableRowSelectionOnClick
            onRowClick={(params) => {
              const assetId = params.row.assetId;
              const assetName = params.row.partName;
              if (assetId && assetName) {
                router.push(
                  `/dashboard/assets/asset-listing/${assetId}/${encodeURIComponent(assetName)}/asset-details/summary`
                );
              }
            }}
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
                // setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                loadingState: loading,
                RowSelectionModel: rowSelectionModel,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                //showCreateButton: false,
                showFilterButton: false,
                // buttonText: 'Create',
                showCustomGroupButton: true,
                showCustomMenuButton: true,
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
                      title: 'Create Asset',
                      onClick: () => {
                        createDrawerOpen();
                        handleClose();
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
                customMenuButtonProps: {
                  buttonText: 'Asset Movement',
                  disabledButton: !rowSelectionModel,
                  endIcon: faChevronDown,
                  buttonVariant: 'outlined',
                  buttonColor: 'primary',
                  menuItems: [
                    {
                      icon: faCartFlatbedBoxes,
                      title: 'Create New Request',
                      text: 'Create a request to relocate an asset',
                      onClick: () => {
                        handleOpen();
                      },
                    },
                    {
                      icon: faListCheck,
                      title: 'Update to Existing',
                      text: 'Modify an existing asset relocation request',
                      onClick: () => {
                        AssetAssignDialog.handleOpen();
                      },
                    },
                  ],
                },

                // showCustomChecklistButton: true,
                // customMenuButtonProps2: {
                //   endIcon: faAngleDown,
                //   buttonColor: 'inherit',
                //   buttonText: (
                //     <>
                //       <Stack direction="row">
                //         <Typography variant="body2">View:&nbsp;</Typography>
                //         <Typography
                //           variant="body2"
                //           sx={{ fontWeight: 600 }}
                //         >
                //           {isMenuButtonText}
                //         </Typography>
                //       </Stack>
                //     </>
                //   ),
                //   buttonVariant: 'text',
                //   menuItems: [
                //     {
                //       icon: faMemoCircleCheck,
                //       title: isMenuButtonText === 'All' ? 'Completed' : 'All',
                //       text:
                //         isMenuButtonText === 'All'
                //           ? 'View completed projects'
                //           : 'View all projects',
                //       onClick: () => {
                //         ButtonText();
                //       },
                //     },
                //   ],
                // },
                showEllipsisMenuButton: true,
                showTrashButton: true,
                onTrashButtonClick: () => {
                  // setDialogOpen(true);
                  setDeleteAsset(true);
                },
                showEllipsisButton: false,
                menuButton1: () => {
                  setActivateDialogOpen(true);
                },
                menuButton2: () => {
                  setDeactivateDialogOpen(true);
                },
                menuButton3: () => {
                  setInventoryDialogOpen(true);
                },
                menuButton4: () => {
                  setDeployedDialogOpen(true);
                },
                menuButton5: () => {
                  setReturnDialogOpen(true);
                },
                menuButton6: () => {
                  setFaultDialogOpen(true);
                },
                menuButton7: () => {
                  setDismantledDialogOpen(true);
                },
                menuButton8: () => {
                  setDeleteAsset(true);
                },
                onCustomButtonClick: () => {
                  setDialogOpen(true);
                },
                menuItems: [
                  {
                    text: 'Delete',
                    onClick: () => {
                      handleClose();
                      setDeleteAsset(true);
                    },
                  },
                ],
              },
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:nth-child(2), & .MuiDataGrid-columnsManagement > label:last-child`]:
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
                setMainGridSelectedRows(newRowSelectionModel);
              }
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
            console.log('De-activate clicked');
            setDeactivateDialogOpen(true);
          }}
        >
          De-activate
        </MenuItem>
        <MenuItem
          onClick={() => {
            // setDraweropen(true);
            handleClose();
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            console.log('Clone clicked');
            handleClose();
          }}
        >
          Clone
        </MenuItem>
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
        isOpen={createDrawer}
        onClose={createDrawerCloseByMistake}
        title={'Assets'}
        subTitle={'Create Asset'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button
              onClick={() => {
                setCancelDialogOpen(true);
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                // createDrawerClose();
                setSuccessDialogOpen(true);
              }}
              disabled={
                !(
                  selectedLocation.length > 0 &&
                  selectedLocation[0] !== '' &&
                  selectedCategory.length > 0 &&
                  selectedCategory[0] !== '' &&
                  partSelected != null &&
                  partNameSelected != null &&
                  manufacturerValue !== '' &&
                  serializedValue != null
                )
              }
              color="primary"
              variant="contained"
            >
              Create
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
            <Stack mt={1}>
              <Table
                className="editable-tasks-drawer noRowBorders standardPadding"
                sx={{
                  minWidth: 700,
                  '& .MuiTableCell-body:first-child': {
                    width: '226px',
                    color: 'text.secondary',
                  },
                }}
              >
                <TableBody>
                  {/* <TableRow>
                    <TableCell>Project</TableCell>
                    <TableCell>
                      <Autocomplete
                        id="Project"
                        className="no-label-autocomplete-field"
                        fullWidth
                        options={Project.map((type) => type.name).concat(selectedProject)}
                        onChange={handleProjectChange}
                        value={
                          selectedProject.length > 0 && selectedProject[0] !== ''
                            ? selectedProject[0]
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
                            fullWidth
                            placeholder="Select Project"
                            required
                          />
                        )}
                      />
                    </TableCell>
                  </TableRow> */}
                  <TableRow>
                    <TableCell>
                      Location <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id="Location"
                        className="no-label-autocomplete-field"
                        fullWidth
                        options={Location.map(
                          (type) => `${type.name} - <em>${type.label}</em>`
                        ).concat(selectedLocation)}
                        getOptionLabel={(option) => {
                          // Extract plain text for filtering and display
                          const match = option.match(/^(.+?)\s*-\s*<em>(.+?)<\/em>$/);
                          //return match ? `${match[1]} - ${match[2]}` : option;
                          return match ? `${match[1]}` : option;
                        }}
                        renderOption={renderLocationOption}
                        // onChange={(_, newValue) => {
                        //   setSelectedTicketType([(newValue ?? '') as string]);
                        // }}
                        // value={selectedTicketType[0]}
                        onChange={handleLocationChange}
                        value={
                          selectedLocation.length > 0 && selectedLocation[0] !== ''
                            ? getFormattedLocationValue(selectedLocation[0])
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
                            fullWidth
                            placeholder="Select Location"
                            required
                          />
                        )}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Category <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id="category"
                        className="no-label-autocomplete-field"
                        fullWidth
                        options={Category.map((type) => type.name).concat(selectedCategory)}
                        onChange={handleCategoryChange}
                        value={
                          selectedCategory.length > 0 && selectedCategory[0] !== ''
                            ? selectedCategory[0]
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
                            fullWidth
                            placeholder="Select Category"
                            required
                          />
                        )}
                      />
                    </TableCell>
                  </TableRow>
                  {/* Render dynamic fields based on selected category */}
                  {selectedCategory.length > 0 &&
                    selectedCategory[0] !== '' &&
                    renderDynamicFields()}
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />
      <CustomDrawer
        isOpen={openDrawer}
        onClose={manufacturerDrawerClose}
        title={'Manufacturer'}
        subTitle={'Add Manufacturer'}
        contentPadding={0}
        drawerWidth="50vw"
        actionButton={
          <>
            <Button
              onClick={manufacturerDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddManufacturer}
              variant="contained"
              disabled={isAddButtonDisabled}
            >
              Add
            </Button>
          </>
        }
        content={
          <Stack
            spacing={2}
            sx={{ p: 5 }}
          >
            <TextField
              label="Name"
              required
              fullWidth
              value={newManufacturerName} // Bind the input value to the state
              onChange={(e) => {
                setNewManufacturerName(e.target.value);
                setTouchedFields({ ...touchedFields, name: true }); // Mark the field as touched
              }}
              error={touchedFields.name && !newManufacturerName.trim()}
            />
            <TextField
              label="Identity #"
              fullWidth
            />
            <TextField
              label="Phone Number"
              required
              fullWidth
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                setTouchedFields({ ...touchedFields, phoneNumber: true }); // Mark the field as touched
              }}
              error={touchedFields.phoneNumber && !phoneNumber.trim()} // Red border if touched and empty
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img
                      src="https://flagcdn.com/us.svg"
                      alt="US flag"
                      style={{ width: 20, height: 14 }}
                    />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Email"
              fullWidth
            />
            <TextField
              label="Address"
              multiline
              rows={4}
              fullWidth
              helperText="0 / 500"
            />
          </Stack>
        }
      />
      <CustomDrawer
        isOpen={openLogisticsProviderDrawer}
        onClose={logisticsProviderDrawerClose}
        title={'Logistics Provider'}
        subTitle={'Add Logistics Provider'}
        contentPadding={0}
        drawerWidth="50vw"
        actionButton={
          <>
            <Button
              onClick={logisticsProviderDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddLogisticsProvider}
              variant="contained"
              disabled={isLogisticsProviderAddButtonDisabled}
            >
              Add
            </Button>
          </>
        }
        content={
          <Stack
            spacing={2}
            sx={{ p: 5 }}
          >
            <TextField
              label="Name"
              required
              fullWidth
              value={newLogisticsProviderName} // Bind the input value to the state
              onChange={(e) => {
                setNewLogisticsProviderName(e.target.value);
                setTouchedFields({ ...touchedFields, name: true }); // Mark the field as touched
              }}
              error={touchedFields.name && !newLogisticsProviderName.trim()}
            />
            <TextField
              label="Identity #"
              fullWidth
            />
            <TextField
              label="Phone Number"
              required
              fullWidth
              value={phoneNumberLogisticsProvider}
              onChange={(e) => {
                setPhoneNumberLogisticsProvider(e.target.value);
                setTouchedFields({ ...touchedFields, phoneNumber: true }); // Mark the field as touched
              }}
              error={touchedFields.phoneNumber && !phoneNumberLogisticsProvider.trim()} // Red border if touched and empty
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img
                      src="https://flagcdn.com/us.svg"
                      alt="US flag"
                      style={{ width: 20, height: 14 }}
                    />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Email"
              fullWidth
            />
            <TextField
              label="Address"
              multiline
              rows={4}
              fullWidth
              helperText="0 / 500"
            />
          </Stack>
        }
      />

      <AssetsAssignDrawer
        onClose={AssetAssignDialog.handleClose}
        onUpdate={() => {
          AssetAssignDialog.handleClose();
          showSnackbar('success', 'The asset has been updated successfully.');
        }}
        open={AssetAssignDialog.open}
        title="Assets"
      />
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
        isOpen={isSuccessDialogOpen}
        onClose={handleSuccessDialogClose}
        icon={faCircleCheck}
        iconBackgroundColor="success.main"
        title={'Success'}
        content={'The asset has been successfully created.'}
        button1Text={'Create Another Asset'}
        button2Text={'OK'}
        Button1={() => {
          resetTheForm();
          // showSnackbar('success', 'The asset has been created successfully.');
          localStorage.setItem('createAsset', 'false');
        }}
        Button2={() => {
          setCreateDrawer(false);
          handleSuccessDialogClose();
          resetTheForm();
          localStorage.setItem('createAsset', 'false');
        }}
      />
      <CustomDialog
        isOpen={isMoveRequestSuccessDialogOpen}
        onClose={handleMoveRequestSuccessDialogClose}
        icon={faCircleCheck}
        iconBackgroundColor="success.main"
        title={'Success'}
        content={
          'Move Request MR00072 created successfully. Click on the given ID to view the details or review them later'
        }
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
            <Stepper
              sx={{ minWidth: '750px' }}
              nonLinear
              activeStep={activeStep}
            >
              {steps1.map((label, index) => (
                <Step
                  key={label}
                  completed={completed[index]}
                >
                  <StepButton
                    color="inherit"
                    onClick={handleStep(index)}
                  >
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
                variant="text"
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
                variant="text"
                sx={{ color: 'inherit' }}
              >
                Back
              </Button>
            )}
            {activeStep === 1 && isReviewDone && !isValidateDone && (
              <Button
                variant="contained"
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
                variant="contained"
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
              <Button
                onClick={BulkCreationDrawerClose}
                variant="text"
                sx={{ color: 'inherit' }}
              >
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
        iconBackgroundColor="#10b981"
        title={'Move Asset'}
        content={
          <>
            <Stack>
              <Typography variant="subtitle1">Instructions</Typography>
              <Stack pl={2.3}>
                <List sx={{ listStyleType: 'disc', pt: 0 }}>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    To move assets between locations, the assets selected should be from a single
                    source location
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    A maximum of 100 assets can be moved per single move request
                  </ListItem>
                  <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                    Asset attributes, status and state cannot be edited if an asset is
                    &quot;In-Transit&quot; between locations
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
            <Stack
              direction="row"
              alignItems="center"
              px={0.5}
            >
              <Checkbox sx={{ margin: '0px !important' }} />
              <Typography variant="body2">Don&apos;t show this message again</Typography>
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
              variant="text"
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
              color="primary"
              variant="contained"
            >
              Create
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
            <Stack>
              <Table
                className="editable-tasks-drawer noRowBorders standardPadding"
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
                      Move Request Form <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id="Project"
                        className="no-label-autocomplete-field"
                        fullWidth
                        options={['Asset Movement Form']}
                        onChange={handleMoveRequestFormChange}
                        value={
                          selectedMoveRequestForm.length > 0 && selectedMoveRequestForm[0] !== ''
                            ? selectedMoveRequestForm[0]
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
                            fullWidth
                            placeholder="Select Move Request Form"
                            required
                          />
                        )}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Assignee(s)</TableCell>
                    <TableCell>
                      <Stack
                        direction="row"
                        gap={2}
                        className="autocompleteStack"
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Autocomplete
                            className="selectAssigneeAutocomplete"
                            multiple
                            options={users}
                            sx={{ width: '100%' }}
                            getOptionLabel={(user) => user.name}
                            value={assigneeCount}
                            onChange={(event: any, newValue: any | null) => {
                              if (newValue.length <= 5) {
                                setAssigneeCount(newValue);
                              }
                            }}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            renderOption={renderOption}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                placeholder={assigneeCount.length == 0 ? 'Select Assignee' : ''}
                                helperText="Persons responsible for moving asset(s) between locations. Max 5 Assignees"
                              />
                            )}
                            renderTags={(value, getTagProps) => (
                              <div
                                style={{ display: 'flex', alignItems: 'center' }}
                                className="avatarContainer"
                              >
                                {assigneeCount.length > 3 ? (
                                  <AvatarGroup max={6}>
                                    {value.map((user, index) => (
                                      <Tooltip
                                        title={user.name}
                                        key={index}
                                      >
                                        <Avatar
                                          key={index}
                                          sx={{
                                            width: 24,
                                            height: 24,
                                            marginRight: '0 !important',
                                            backgroundColor:
                                              avatarBackgroundColors.find(
                                                (color) => color.id === user.id
                                              )?.color || '#FFFFFF',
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
                                      <Stack
                                        mr={2}
                                        flexDirection={'row'}
                                        alignItems={'center'}
                                      >
                                        <Avatar
                                          key={index}
                                          sx={{
                                            width: 24,
                                            height: 24,
                                            marginRight: '6px !important',
                                            backgroundColor:
                                              avatarBackgroundColors.find(
                                                (color) => color.id === user.id
                                              )?.color || '#FFFFFF',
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
                      Origin Location <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        placeholder="Origin Location"
                        fullWidth
                        disabled={true}
                        value="FL04A"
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
                      Destination Location <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id="Location"
                        className="no-label-autocomplete-field"
                        fullWidth
                        options={Location.map(
                          (type) => `${type.name} - <em>${type.label}</em>`
                        ).concat(selectedLocation)}
                        getOptionLabel={(option) => {
                          // Extract plain text for filtering and display
                          const match = option.match(/^(.+?)\s*-\s*<em>(.+?)<\/em>$/);
                          //return match ? `${match[1]} - ${match[2]}` : option;
                          return match ? `${match[1]}` : option;
                        }}
                        renderOption={renderLocationOption}
                        onChange={handleLocationChange}
                        value={
                          selectedLocation.length > 0 && selectedLocation[0] !== ''
                            ? getFormattedLocationValue(selectedLocation[0])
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
                            fullWidth
                            placeholder="Select Location"
                            required
                          />
                        )}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Estimated Arrival</TableCell>
                    <TableCell>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          className="no-label-date-field"
                          sx={{ width: '100%' }}
                          slotProps={{ textField: { placeholder: 'Estimated Arrival' } }}
                          value={selectedDate}
                          onChange={(newValue) => setSelectedDate(newValue)}
                        />
                      </LocalizationProvider>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Logistics Provider</TableCell>
                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={2} // Adjust spacing as needed
                        alignItems="center"
                        sx={{
                          width: '100%', // Adjust width to fit the content appropriately
                        }}
                      >
                        {/* Autocomplete Input */}
                        <Autocomplete
                          options={logisticsProviderList.map((type) => type.name)}
                          className="no-label-autocomplete-field"
                          value={logisticsProviderValue}
                          onChange={handleLogisticsProviderChange}
                          sx={{ flexGrow: 1 }} // Ensures Autocomplete uses available space
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              placeholder="Logistics Provider"
                              sx={{ flexGrow: 1 }} // Ensures the text field stretches if needed
                            />
                          )}
                        />

                        {/* Link Component */}
                        <Link
                          color="primary"
                          sx={{ cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '30px' }} // Prevents the link text from wrapping
                          onClick={logisticsProviderDrawerOpen}
                        >
                          <FontAwesomeIcon icon={faCirclePlus} />
                        </Link>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Reason For Movement <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder="Description"
                        className="no-label-textarea-field"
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
                    <TableCell className="longHeight-Attachmentlabel">Pictures</TableCell>
                    <TableCell>
                      <FileDropzone
                        accept={{ 'image/*, document/*': [] }}
                        caption="Upload files (PDF, DOCX, XLS, CSV, PNG, JPG) – Max size: 10MB"
                        files={files}
                        onDrop={handleFilesDrop}
                        onRemove={handleFileRemove}
                        onRemoveAll={handleFilesRemoveAll}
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
        iconBackgroundColor="#FF1100"
        title={'Delete Asset(s)'}
        content={'Are you sure you want to delete the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteAsset(false);
        }}
        Button2={() => {
          showSnackbar('error', 'Asset(s) deleted successfully.');
          setDeleteAsset(false);
        }}
      />
      <CustomDialog
        isOpen={isDeactivateDialogOpen}
        onClose={handleDialogClose}
        icon={faDoNotEnter}
        iconBackgroundColor="#F79009"
        title={'Deactivate Asset(s)'}
        content={'Are you sure you want to deactivate the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeactivateDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Asset(s) deactivated successfully.');
          setDeactivateDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isActivateDialogOpen}
        onClose={handleDialogClose}
        icon={faCircleCheck}
        iconBackgroundColor="success.main"
        title={'Activate Asset(s)'}
        content={'Are you sure you want to activate the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setActivateDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Asset(s) activated successfully.');
          setActivateDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isInventoryDialogOpen}
        onClose={handleDialogClose}
        icon={faBoxes}
        iconBackgroundColor="#FFA726"
        title={'Confirm Status Change'}
        content={
          'Are you sure you want to change the status to Inventory for the selected asset(s)?'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setInventoryDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Inventory successfully.');
          setInventoryDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isDeployedDialogOpen}
        onClose={handleDialogClose}
        icon={faLaptopCode}
        iconBackgroundColor="#0288D1"
        title={'Confirm Status Change'}
        content={
          'Are you sure you want to change the status to Deployed for the selected asset(s)?'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeployedDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Deployed successfully.');
          setDeployedDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isReturnDialogOpen}
        onClose={handleDialogClose}
        icon={faArrowRotateLeft}
        iconBackgroundColor="#FFC107"
        title={'Confirm Status Change'}
        content={'Are you sure you want to change the status to Returns for the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setReturnDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Returns successfully.');
          setReturnDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isFaultDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#F44336"
        title={'Confirm Status Change'}
        content={'Are you sure you want to change the status to Faulty for the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setFaultDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Faulty successfully.');
          setFaultDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isDismantledDialogOpen}
        onClose={handleDialogClose}
        icon={faWrench}
        iconBackgroundColor="#8E44AD"
        title={'Confirm Status Change'}
        content={
          'Are you sure you want to change the status to Dismantled for the selected asset(s)?'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDismantledDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Status updated to Dismantled successfully.');
          setDismantledDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleCancelDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="warning.main"
        title={'Discard'}
        content={
          'Are you sure you want to discard this asset creation. All entered information will be lost.'
        }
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
        iconBackgroundColor="warning.main"
        title={'Discard'}
        content={
          'Are you sure you want to discard this move request creation. All entered information will be lost.'
        }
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
        iconBackgroundColor="warning.main"
        title={'Discard'}
        content={
          'Are you sure you want to discard this bulk creation. All the information will be lost.'
        }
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
    </>
  );
};

export default Page;
