'use client';

import React, { useEffect, useState, ElementRef, useCallback, useRef, useMemo } from 'react';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import {
  Box,
  Button,
  Stack,
  Typography,
  Card,
  CardContent,
  SvgIcon,
  Skeleton,
  Avatar,
  RadioGroup,
  FormControlLabel,
  Radio,
  Theme,
  Drawer,
  Slide,
  DialogTitle,
  DialogActions,
  Divider,
  DialogContent,
  Link,
  Menu,
  MenuItem,
  Tooltip,
  AvatarGroup,
  Select,
  IconButton,
  FormGroup,
  Switch,
  Autocomplete,
  TextField,
  Checkbox,
  Popper,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faCheckCircle,
  faCircleInfo,
  faChevronLeft,
  faArrowLeft,
  faChevronRight,
  faChevronDown,
  faFile,
  faTrash,
  faClipboardListCheck,
  faAngleDown,
  faTriangleExclamation,
  faColumns3,
  faTableColumns,
  faXmark,
  faTowerObservation,
  faListCheck,
  faFileArrowUp,
  faArrowDownToLine,
} from '@fortawesome/pro-light-svg-icons';
import { faCheckCircle as check } from '@fortawesome/pro-solid-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import NextLink from 'next/link';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  stringAvatar,
  formatCustomCompleteDate,
} from 'src/custom-components/reusable-functions/functions';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import {
  dataGridStylesDrawerListView,
  dataGridStylesListView,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { locationRowsV2 } from 'src/app/dashboard/locations/table-data/locations_v2';
import {
  GridColDef,
  GridFilterModel,
  GridDensity,
  GridRowSelectionModel,
  GridPaginationModel,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  useGridApiContext,
  GridRenderEditCellParams,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  GridCellModesModel,
  GridCellModes,
  GridCellParams,
} from '@mui/x-data-grid-premium';
import { locationTaskAssignRows } from 'src/app/dashboard/locations/table-data/locations-task-assign';
import { locationRows } from 'src/app/dashboard/locations/table-data/locations';
import { projectRows } from 'src/app/dashboard/my-projects/table-data/projects-table';
import { colorRows } from 'src/app/dashboard/my-projects/table-data/color-table';
import { taskMilestoneRows } from 'src/app/dashboard/my-projects/create-project/use-template/project-completion/taskMilestone';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import Grid from '@mui/material/Unstable_Grid2';
import { useRouter } from 'src/hooks/use-router';
import { paths } from 'src/paths';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { green, success, info, warning, error } from 'src/theme/colors';
import LinearProgress from '@mui/material/LinearProgress';

import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import CustomAssigneeEditComponent from 'src/custom-components/custom-assignee-edit/custom-assignee-edit';
import { AddLocationGrid } from 'src/custom-components/custom-add-location/addLocation-grid';
import { CloneLocationGrid } from 'src/custom-components/custom-clone-location/cloneLocation-grid';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

interface ProjectCompletionProps {
  onSaveButtonClick?: () => void;
  onDiscardButtonClick?: () => void;
  onSkipButtonClick?: () => void;
}

interface Option {
  index: number;
  value: string;
  title: string;
  description: string;
}

interface SelectedOptionDetail {
  optionSet: 'locations' | 'tasks' | 'documents';
  index: number;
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
  city: string[];
  state: string[];
  region: string[];
};

const optionsProjectLocations: Option[] = [
  {
    index: 1,
    value: 'addLocations',
    title: 'Add Locations',
    description: 'Select and add locations to the project',
  },
  {
    index: 2,
    value: 'cloneLocation',
    title: 'Clone Locations',
    description: 'Clone locations from another project into this project',
  },
  {
    index: 3,
    value: 'bulkLocations',
    title: 'Bulk Locations',
    description: 'Prepare and upload the template to add bulk locations to the project',
  },
];

const optionsAssignTasks: Option[] = [
  {
    index: 1,
    value: 'taskAssignment',
    title: 'Assign Tasks',
    description: 'Select and assign tasks to team members',
  },
  {
    index: 2,
    value: 'uploadCSV',
    title: 'Upload CSV',
    description: 'Assign tasks in bulk by uploading a CSV file',
  },
];

const optionsUploadDocuments: Option[] = [
  {
    index: 1,
    value: 'uploadFolder',
    title: 'Upload Folder',
    description: 'Upload folders containing one or multiple files',
  },
  {
    index: 2,
    value: 'uploadFile',
    title: 'Upload File',
    description: 'Upload one or multiple files',
  },
];

const cloneFeatures = [
  { title: 'Task' },
  { title: 'Work Order' },
  { title: 'Assignee' },
  { title: 'Media' },
];

const ProjectCompletion: React.FC<ProjectCompletionProps> = ({
  onSaveButtonClick,
  onDiscardButtonClick,
  onSkipButtonClick,
}) => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const router = useRouter();
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [isRightPanelOpen, setRightPanelOpen] = useState<boolean>(false);
  // const [isSwitch, setSwitch] = useState<boolean>(false);
  const [isSwitch, setSwitch] = useState<boolean>(localStorage.getItem('Switch') === 'true');
  const [isSummary, setSummary] = useState<boolean>(false);
  const [selectedLocationOption, setSelectedLocationOption] = useState<string | null>(null);
  const [selectedTaskOption, setSelectedTaskOption] = useState<string | null>(null);
  const [selectedDocumentOption, setSelectedDocumentOption] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [prevStep, setPrevStep] = useState<number>(0);
  const [selectedDetails, setSelectedDetails] = useState<SelectedOptionDetail | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [files, setFiles] = React.useState<File[]>([]);
  const [activeDrawerStep, setActiveDrawerStep] = useState(0);
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const anchorOptions = React.useRef<ElementRef<'button'>>(null);
  const [openOptions, setOpenOptions] = React.useState(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [isProjectLocationComplete, setProjectLocationComplete] = useState<boolean>(false);
  const [isTaskComplete, setTaskComplete] = useState<boolean>(false);
  const [isUploadDocumentComplete, setUploadDocumentComplete] = useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = React.useState<boolean>(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState<boolean>(false);
  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const [batchDrawerWarning, setBatchDrawerWarning] = React.useState<boolean>(false);
  const [drawerPanelOpen, setDrawerPanelOpen] = React.useState<boolean>(true);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);

  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);

  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);

  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });

  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationRowsV2.length} rows`
  );

  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = locationRowsV2.length >= 100; // Determine if pagination should be shown
  const showPaginationProject = projectRows.length >= 100; // Determine if pagination should be shown
  const showPaginationMileStone = taskMilestoneRows.length >= 100; // Determine if pagination should be shown

  const [drawerColumnsButtonEl, setDrawerColumnsButtonEl] = React.useState<HTMLElement | null>(
    null
  );
  const [drawerFilterButtonEl, setDrawerFilterButtonEl] = React.useState<HTMLButtonElement | null>(
    null
  );

  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [showAllRows, setShowAllRows] = React.useState(true);
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});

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
  const [openAdvanceFilters, setOpenAdvanceFilters] = useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);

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
    }, // No isExpanded for date fields
  };

  const [appliedFilters, setAppliedFilters] = useState({
    locationType: [],
    city: [],
    state: [],
    region: [],
  });
  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);

    // Now apply the custom filters to the filtered rows
    const filteredRows = locationTaskAssignRows.filter((row) => {
      let matches = true;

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
  }, [appliedFilters]);
  /* const [cellModesModel, setCellModesModel] = React.useState<GridCellModesModel>({});

  const handleCellClick = React.useCallback((params: GridCellParams) => {
    setCellModesModel((prevModel) => {
      return {
        // Revert the mode of the other cells from other rows
        ...Object.keys(prevModel).reduce(
          (acc, id) => ({
            ...acc,
            [id]: Object.keys(prevModel[id]).reduce(
              (acc2, field) => ({
                ...acc2,
                [field]: { mode: GridCellModes.View },
              }),
              {}
            ),
          }),
          {}
        ),
        [params.id]: {
          // Revert the mode of other cells in the same row
          ...Object.keys(prevModel[params.id] || {}).reduce(
            (acc, field) => ({ ...acc, [field]: { mode: GridCellModes.View } }),
            {}
          ),
          [params.field]: { mode: GridCellModes.Edit },
        },
      };
    });
  }, []);

  const handleCellModesModelChange = React.useCallback((newModel) => {
    setCellModesModel(newModel);
  }, []); */

  const loading = useLoadingDelay(1000);
  const [locationTaskAssign, setLocationTaskAssign] = React.useState(locationTaskAssignRows);
  const showPaginationTaskAssign = locationTaskAssign.length >= 100; // Determine if pagination should be shown

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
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
    // Implement your filtering logic here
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
  const getCellClassName = (params: Params) => {
    const { id, field } = params;
    return editedCells[id] && editedCells[id][field] ? 'edited-cell' : '';
  };

  const dataGridStylesDrawerListView = {
    '& .edited-cell': {
      backgroundColor: '#EDFCF2',
    },
  };
  const renderOption = ({ key, ...props }: any, assignTaskOnClickColumns: any) => (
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
              avatarBackgroundColors.find((color) => color.id === assignTaskOnClickColumns.id)
                ?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(assignTaskOnClickColumns.radCenter)}
        </Avatar>
        <Typography>{assignTaskOnClickColumns.radCenter}</Typography>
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
          <Typography sx={{ whiteSpace: 'nowrap' }}>{key}</Typography>
        </Stack>
      </li>
    );
  };

  const [openBatchDrawer, setOpenBatchDrawer] = React.useState(false);

  const batchDrawerOpen = () => {
    setOpenBatchDrawer(true);
  };
  const batchDrawerClose = () => {
    setOpenBatchDrawer(false);
  };

  const [openCloneFromDrawer, setOpenCloneFromDrawer] = React.useState(false);

  const CloneFromDrawerOpen = () => {
    setOpenCloneFromDrawer(true);
  };
  const CloneFromDrawerClose = () => {
    setOpenCloneFromDrawer(false);
  };

  const [openCloneToDrawer, setOpenCloneToDrawer] = React.useState(false);

  const CloneToDrawerOpen = () => {
    setOpenCloneToDrawer(true);
  };
  const CloneToDrawerClose = () => {
    setOpenCloneToDrawer(false);
  };

  const handledrawerPanelClose = () => {
    setDrawerPanelOpen(false);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const handleNext = (): void => {
    setPrevStep(activeStep); // Set the current step as previous before changing
    setActiveStep((prevActiveStep) => (prevActiveStep < 2 ? prevActiveStep + 1 : 3));
  };

  const handleBack = (): void => {
    setPrevStep(activeStep); // Set the current step as previous before changing
    setActiveStep((prevActiveStep) => (prevActiveStep > 0 ? prevActiveStep - 1 : 0));
  };

  const handleRightPanelClose = () => {
    setRightPanelOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  const handleFilesDrop = React.useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = React.useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = React.useCallback((): void => {
    setFiles([]);
  }, []);

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCancelDialogOpen(false);
  };

  const handleDiscardButtonClick = () => {
    localStorage.setItem('Switch', 'true');
    setSwitch(true);
    if (onDiscardButtonClick) onDiscardButtonClick();
  };

  const handleSaveButtonClick = () => {
    console.log('save button click');
    localStorage.setItem('Switch', 'true');
    setSwitch(true);
    if (onSaveButtonClick) onSaveButtonClick();
  };

  const handleSkipButtonClick = () => {
    localStorage.setItem('Summary', 'false');
    localStorage.setItem('Switch', 'false');
    setSwitch(false);
    if (onSkipButtonClick) onSkipButtonClick();
  };

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };
  const clearSelectionClose = () => {
    setSelectedRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const [progress, setProgress] = React.useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [intervalId, setIntervalId] = useState(null);

  useEffect(() => {
    if (isRunning) {
      const uploadTimer = setInterval(() => {
        setProgress((prevProgress) => {
          if (prevProgress >= 100) {
            showSnackbar('success', 'File(s) uploaded successfully');
            setUploadDocumentComplete(true);
            clearInterval(uploadTimer);
            setIsRunning(false);
            return prevProgress;
          }
          return prevProgress + 10;
        });
      }, 500);
      //setIntervalId(uploadTimer);

      return () => clearInterval(uploadTimer);
    }
  }, [isRunning]);

  const startCounter = () => {
    setProgress(0); // Reset counter if needed
    setShowProgress(true);
    setIsRunning(true);
  };

  const getStepContent = (step: number): JSX.Element => {
    switch (step) {
      case 0:
        return (
          <Stack>
            {' '}
            <Box ml={7}>
              {isProjectLocationComplete === false && (
                <>
                  <RadioGroup
                    value={selectedLocationOption}
                    onChange={(event) => setSelectedLocationOption(event.target.value)}
                  >
                    <Stack gap={2}>
                      {optionsProjectLocations.map((option) => (
                        <>
                          {loading ? (
                            <Skeleton
                              height={82}
                              width={520}
                            />
                          ) : (
                            <Card
                              key={option.value}
                              sx={{
                                alignItems: 'center',
                                cursor: 'pointer',
                                display: 'flex',
                                backgroundColor:
                                  selectedLocationOption === option.value
                                    ? 'primary.alpha12'
                                    : 'background.paper',
                                boxShadow: (theme: Theme) =>
                                  selectedLocationOption === option.value
                                    ? `${theme.palette.primary.main} 0 0 0 1px`
                                    : '',
                              }}
                              onClick={() => {
                                setSelectedLocationOption(option.value);
                                setSelectedDetails({
                                  optionSet: 'locations',
                                  index: option.index,
                                });
                                setDrawerOpen(true);
                              }}
                              variant="outlined"
                            >
                              <CardContent
                                sx={{
                                  paddingLeft: 2,
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  '&.MuiCardContent-root': {
                                    paddingTop: '16px',
                                    paddingBottom: '16px !important',
                                  },
                                }}
                              >
                                <FormControlLabel
                                  sx={{ margin: 'auto 0' }}
                                  value={option.value}
                                  control={<Radio />}
                                  label={
                                    <Stack
                                      ml={2}
                                      gap={0}
                                    >
                                      <Typography variant="subtitle1">{option.title}</Typography>
                                      <Typography variant="body2">{option.description}</Typography>
                                    </Stack>
                                  }
                                />
                              </CardContent>
                            </Card>
                          )}
                        </>
                      ))}
                    </Stack>
                  </RadioGroup>
                </>
              )}
              {isProjectLocationComplete === true && (
                <>
                  <Card
                    sx={{
                      alignItems: 'center',
                      display: 'flex',
                    }}
                    variant="outlined"
                  >
                    <CardContent
                      sx={{
                        width: '100%',
                        paddingLeft: 2,
                        alignItems: 'center',
                        '&.MuiCardContent-root': {
                          paddingTop: '16px',
                          paddingBottom: '16px !important',
                        },
                      }}
                    >
                      <Stack
                        display="flex"
                        flexDirection="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Stack
                          direction="row"
                          gap={2}
                          alignItems="center"
                        >
                          <SvgIcon
                            color="success"
                            sx={{ fontSize: '36px' }}
                          >
                            <FontAwesomeIcon icon={check} />
                          </SvgIcon>
                          <Stack>
                            <Typography variant="subtitle1">
                              15 locations have been added to this project
                            </Typography>
                            {/* <Typography variant="body2">
                              Lorem ipsum dolor sit amet consectetur adipisicing elit.
                            </Typography> */}
                          </Stack>
                        </Stack>
                        <IconButton
                          onClick={() => {
                            setProjectLocationComplete(false);
                            setSelectedLocationOption(null);
                          }}
                        >
                          <SvgIcon
                            color="inherit"
                            sx={{ fontSize: '20px' }}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </SvgIcon>
                        </IconButton>
                      </Stack>
                    </CardContent>
                  </Card>
                </>
              )}
              <Stack
                sx={{ marginTop: 2 }}
                direction="row"
                width="100%"
                justifyContent="flex-end"
              >
                <Stack
                  gap={2}
                  direction="row"
                  alignItems="center"
                >
                  {/* {loading ? (
                    <Skeleton
                      height={60}
                      width={125}
                    />
                  ) : (
                    <>
                      {isProjectLocationComplete && (
                        <Button
                          variant="text"
                          color="inherit"
                          startIcon={
                            <SvgIcon>
                              <FontAwesomeIcon icon={faXmark} />
                            </SvgIcon>
                          }
                          onClick={() => {
                            setProjectLocationComplete(false);
                          }}
                        >
                          Discard
                        </Button>
                      )}
                    </>
                  )} */}

                  {loading ? (
                    <Skeleton
                      height={60}
                      width={125}
                    />
                  ) : (
                    <Button
                      // disabled={!isProjectLocationComplete}
                      variant="contained"
                      endIcon={
                        <SvgIcon>
                          <FontAwesomeIcon icon={faChevronRight} />
                        </SvgIcon>
                      }
                      onClick={handleNext}
                    >
                      {isProjectLocationComplete ? 'Continue' : 'Skip'}
                    </Button>
                  )}
                </Stack>
              </Stack>
            </Box>
          </Stack>
        );
      case 1:
        return (
          <Stack>
            {' '}
            <Box ml={7}>
              {isTaskComplete === false && (
                <>
                  <RadioGroup
                    value={selectedTaskOption}
                    onChange={(event) => setSelectedTaskOption(event.target.value)}
                  >
                    <Stack gap={2}>
                      {optionsAssignTasks.map((option) => (
                        <Card
                          key={option.value}
                          sx={{
                            alignItems: 'center',
                            cursor: 'pointer',
                            display: 'flex',
                            backgroundColor:
                              selectedTaskOption === option.value
                                ? 'primary.alpha12'
                                : 'background.paper',
                            boxShadow: (theme: Theme) =>
                              selectedTaskOption === option.value
                                ? `${theme.palette.primary.main} 0 0 0 1px`
                                : '',
                          }}
                          onClick={() => {
                            setSelectedTaskOption(option.value);
                            setSelectedDetails({
                              optionSet: 'tasks',
                              index: option.index,
                            });
                            setDrawerOpen(true);
                          }}
                          variant="outlined"
                        >
                          <CardContent
                            sx={{
                              paddingLeft: 2,
                              justifyContent: 'center',
                              alignItems: 'center',
                              '&.MuiCardContent-root': {
                                paddingTop: '16px',
                                paddingBottom: '16px !important',
                              },
                            }}
                          >
                            <FormControlLabel
                              sx={{ margin: 'auto 0' }}
                              value={option.value}
                              control={<Radio />}
                              label={
                                <Stack
                                  ml={2}
                                  gap={0}
                                >
                                  <Typography variant="subtitle1">{option.title}</Typography>
                                  <Typography variant="body2">{option.description}</Typography>
                                </Stack>
                              }
                            />
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  </RadioGroup>
                </>
              )}
              {isTaskComplete === true && (
                <>
                  <Card
                    sx={{
                      alignItems: 'center',
                      display: 'flex',
                    }}
                    variant="outlined"
                  >
                    <CardContent
                      sx={{
                        width: '100%',
                        paddingLeft: 2,
                        alignItems: 'center',
                        '&.MuiCardContent-root': {
                          paddingTop: '16px',
                          paddingBottom: '16px !important',
                        },
                      }}
                    >
                      <Stack
                        display="flex"
                        flexDirection="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Stack
                          direction="row"
                          gap={2}
                          alignItems="center"
                        >
                          <SvgIcon
                            color="success"
                            sx={{ fontSize: '36px' }}
                          >
                            <FontAwesomeIcon icon={check} />
                          </SvgIcon>
                          <Stack>
                            <Typography variant="subtitle1">
                              21 users have been assigned to the tasks
                            </Typography>
                            {/* <Typography variant="body2">
                              Lorem ipsum dolor sit amet consectetur adipisicing elit.
                            </Typography> */}
                          </Stack>
                        </Stack>
                        <IconButton
                          onClick={() => {
                            setTaskComplete(false);
                            setSelectedTaskOption(null);
                          }}
                        >
                          <SvgIcon
                            color="inherit"
                            sx={{ fontSize: '20px' }}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </SvgIcon>
                        </IconButton>
                      </Stack>
                    </CardContent>
                  </Card>
                </>
              )}
              <Stack
                gap={2}
                sx={{ marginTop: 2 }}
                direction="row"
                width="100%"
                /* justifyContent="space-between" */
                justifyContent="flex-end"
                alignItems="center"
              >
                {/* <Button
                  variant="outlined"
                  endIcon={
                    <SvgIcon>
                      <FontAwesomeIcon icon={faArrowDownToLine} />
                    </SvgIcon>
                  }
                  onClick={() => {
                    console.log('Download Template');
                  }}
                >
                  Download Template
                </Button> */}
                <Stack
                  gap={2}
                  direction="row"
                  alignItems="center"
                >
                  {/* {isTaskComplete && (
                    <Button
                      variant="text"
                      color="inherit"
                      startIcon={
                        <SvgIcon>
                          <FontAwesomeIcon icon={faXmark} />
                        </SvgIcon>
                      }
                      onClick={() => {
                        setTaskComplete(false);
                      }}
                    >
                      Discard
                    </Button>
                  )} */}
                  <Button
                    // disabled={!isTaskComplete}
                    variant="contained"
                    endIcon={
                      <SvgIcon>
                        <FontAwesomeIcon icon={faChevronRight} />
                      </SvgIcon>
                    }
                    onClick={handleNext}
                  >
                    {isTaskComplete ? 'Continue' : 'Skip'}
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </Stack>
        );
      case 2:
        return (
          <Stack>
            {' '}
            <Box ml={7}>
              {isUploadDocumentComplete === false && (
                <>
                  {/* <RadioGroup
                    value={selectedDocumentOption}
                    onChange={(event) => setSelectedDocumentOption(event.target.value)}
                  >
                    <Stack gap={2}>
                      {optionsUploadDocuments.map((option) => (
                        <Card
                          key={option.value}
                          sx={{
                            alignItems: 'center',
                            cursor: 'pointer',
                            display: 'flex',
                            backgroundColor:
                              selectedDocumentOption === option.value
                                ? 'primary.alpha12'
                                : 'background.paper',
                            boxShadow: (theme: Theme) =>
                              selectedDocumentOption === option.value
                                ? `${theme.palette.primary.main} 0 0 0 1px`
                                : '',
                          }}
                          onClick={() => {
                            setSelectedDocumentOption(option.value);
                            setSelectedDetails({
                              optionSet: 'documents',
                              index: option.index,
                            });
                            setDrawerOpen(true);
                          }}
                          variant="outlined"
                        >
                          <CardContent
                            sx={{
                              paddingLeft: 2,
                              justifyContent: 'center',
                              alignItems: 'center',
                              '&.MuiCardContent-root': {
                                paddingTop: '16px',
                                paddingBottom: '16px !important',
                              },
                            }}
                          >
                            <FormControlLabel
                              sx={{ margin: 'auto 0' }}
                              value={option.value}
                              control={<Radio />}
                              label={
                                <Stack
                                  ml={2}
                                  gap={0}
                                >
                                  <Typography variant="subtitle1">{option.title}</Typography>
                                  <Typography variant="body2">{option.description}</Typography>
                                </Stack>
                              }
                            />
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  </RadioGroup> */}
                  <Stack gap={2}>
                    <FileDropzone
                      accept={{ 'image/*, document/*': [] }}
                      caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
                      files={files}
                      onDrop={handleFilesDrop}
                      onRemove={handleFileRemove}
                      onRemoveAll={handleFilesRemoveAll}
                      onUpload={startCounter}
                      uploadDone={isUploadDocumentComplete}
                    />
                    {showProgress && (
                      <Stack gap={0.5}>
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
                </>
              )}
              {isUploadDocumentComplete === true && (
                <>
                  <Card
                    sx={{
                      alignItems: 'center',
                      display: 'flex',
                    }}
                    variant="outlined"
                  >
                    <CardContent
                      sx={{
                        width: '100%',
                        paddingLeft: 2,
                        alignItems: 'center',
                        '&.MuiCardContent-root': {
                          paddingTop: '16px',
                          paddingBottom: '16px !important',
                        },
                      }}
                    >
                      <Stack
                        display="flex"
                        flexDirection="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Stack
                          direction="row"
                          gap={2}
                          alignItems="center"
                        >
                          <SvgIcon
                            color="success"
                            sx={{ fontSize: '36px' }}
                          >
                            <FontAwesomeIcon icon={check} />
                          </SvgIcon>
                          <Stack>
                            <Typography variant="subtitle1">
                              5 documents have been added to the project
                            </Typography>
                            {/* <Typography variant="body2">
                              Lorem ipsum dolor sit amet consectetur adipisicing elit.
                            </Typography> */}
                          </Stack>
                        </Stack>
                        <IconButton
                          onClick={() => {
                            setUploadDocumentComplete(false);
                            setSelectedDocumentOption(null);
                            setShowProgress(false);
                          }}
                        >
                          <SvgIcon
                            color="inherit"
                            sx={{ fontSize: '20px' }}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </SvgIcon>
                        </IconButton>
                      </Stack>
                    </CardContent>
                  </Card>
                </>
              )}
              {/* <Stack
                gap={2}
                sx={{ marginTop: 2 }}
                direction="row"
                width="100%"
                justifyContent="flex-end"
                alignItems="center"
              >
                {(isProjectLocationComplete || isTaskComplete || isUploadDocumentComplete) && (
                  <Button
                    variant="text"
                    color="inherit"
                    startIcon={
                      <SvgIcon>
                        <FontAwesomeIcon icon={faXmark} />
                      </SvgIcon>
                    }
                    onClick={() => {
                      setProjectLocationComplete(false);
                      setSelectedLocationOption(null);
                      setTaskComplete(false);
                      setSelectedTaskOption(null);
                      setUploadDocumentComplete(false);
                      setSelectedDocumentOption(null);
                    }}
                  >
                    Discard
                  </Button>
                )}
                <Button
                  variant="contained"
                  color={
                    isProjectLocationComplete && isTaskComplete && isUploadDocumentComplete
                      ? 'success'
                      : 'primary'
                  }
                  endIcon={
                    <SvgIcon>
                      <FontAwesomeIcon
                        icon={
                          isProjectLocationComplete || isTaskComplete || isUploadDocumentComplete
                            ? faCheckCircle
                            : faChevronRight
                        }
                      />
                    </SvgIcon>
                  }
                  onClick={() => {
                    if (isProjectLocationComplete || isTaskComplete || isUploadDocumentComplete) {
                      handleSaveButtonClick();
                      showSnackbar('success', 'Project Created Successfully!');
                      router.push(paths.dashboard.myprojects.summary.index);
                      console.log('Finish button');
                    } else {
                      setDialogOpen(true);
                    }
                  }}
                >
                  {isProjectLocationComplete && isTaskComplete && isUploadDocumentComplete
                    ? 'Finish'
                    : 'Skip'}
                </Button>
              </Stack> */}
            </Box>
          </Stack>
        );
      default:
        return <Stack>Unknown Step</Stack>;
    }
  };

  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  const assignLocationColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 120,
      maxWidth: 200,
      flex: 0.2,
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
      minWidth: 200,
      flex: 0.1,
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
      minWidth: 100,
      flex: 0.1,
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
      minWidth: 100,
      flex: 0.1,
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
      flex: 0.1,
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
  //---------------------------------------------------------------------------------------------------------------//
  const cloneLocationColumns: GridColDef[] = [
    {
      field: 'project',
      headerName: 'Title',
      minWidth: 210,
      flex: 0.4,
      display: 'flex',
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
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {params.value}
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
        </>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
    },
    {
      field: 'location',
      headerName: 'Locations',
      minWidth: 120,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box
            sx={{
              flexGrow: 1,
              textAlign: 'center',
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
            {params.value}
          </Box>
        </>
      ),
    },
    {
      field: 'owner',
      headerName: 'Owner',
      minWidth: 160,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={130}
            />
          ) : (
            <>
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={5}
                  sx={{
                    '& .MuiAvatarGroup-avatar': {
                      height: 25,
                      width: 25,
                    },
                  }}
                >
                  {params.value.map((user: any, index: number) => {
                    console.log(avatarBackgroundColors);
                    return (
                      <>
                        <Tooltip title={user}>
                          <Avatar
                            className={'Class-' + index}
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === index)?.color ||
                                '#FFFFFF',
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
                        <Stack
                          direction="row"
                          gap={1}
                          alignItems="center"
                        >
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === params.row.id)
                                  ?.color || '#FFFFFF',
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
            </>
          )}
        </>
      ),
    },
  ];
  //---------------------------------------------------------------------------------------------------------------//

  const renderEditInputCell: GridColDef['renderCell'] = (params) => {
    // return <CustomEditComponent {...params} />;
    return (
      <CustomAssigneeEditComponent
        {...params} // Pass down all the parameters to the custom edit component
        assignedRows={locationTaskAssign}
        setAssignedRows={setLocationTaskAssign}
        setEditedCells={setEditedCells}
        rowDataset={locationTaskAssignRows}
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
  const assignTaskColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box
            sx={{
              cursor: 'pointer',
              fontWeight: '500',
              '& a': {
                color: 'text.primary',
                textDecoration: 'none',
                fontWeight: '500',
                '&:hover': {
                  textDecoration: 'underline',
                },
              },
            }}
            onClick={() => {
              //setActiveDrawerStep(1);
              //setSelectedLocationId(params.value as string);
            }}
          >
            {params.value}
          </Box>
        </>
      ),
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, locationId: newValue };
      },
    },
    {
      field: 'radCenter',
      headerName: 'RAD Center Information ',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, radCenter: newValue };
      },
    },
    {
      field: 'rfds',
      headerName: 'RFDS',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, rfds: newValue };
      },
    },
    {
      field: 'coloApp',
      headerName: 'Colo App Submission',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, coloApp: newValue };
      },
    },
    {
      field: 'structuralAnalysis',
      headerName: 'Structural Analysis',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, structuralAnalysis: newValue };
      },
    },
    {
      field: 'powerDesign',
      headerName: 'Power Design',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, powerDesign: newValue };
      },
    },
    {
      field: 'powerWalk',
      headerName: 'Power Walk',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, powerWalk: newValue };
      },
    },
    {
      field: 'powerInstallation',
      headerName: 'Power Installation',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, powerInstallation: newValue };
      },
    },
    {
      field: 'regulatoryDocuments',
      headerName: 'Regulatory Documents',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, regulatoryDocuments: newValue };
      },
    },
    {
      field: 'leasingDocuments',
      headerName: 'Leasing Documents',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, leasingDocuments: newValue };
      },
    },
    {
      field: 'leaseReview',
      headerName: 'Lease Review',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, leaseReview: newValue };
      },
    },
    {
      field: 'leaseExecution',
      headerName: 'Lease Execution',
      minWidth: 250,
      flex: 0.2,
      editable: true,
      display: 'flex',
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, leaseExecution: newValue };
      },
    },
    { field: 'locationType', headerName: 'Location Type' },
    { field: 'city', headerName: 'City' },
    { field: 'state', headerName: 'State' },
    { field: 'region', headerName: 'Region' },
  ];
  //---------------------------------------------------------------------------------------------------------------//
  const assignTaskOnClickColumns: GridColDef[] = [
    {
      field: 'milestones',
      headerName: 'Milestones',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <b>{params.value}</b>
        </>
      ),
    },
    {
      field: 'tasks',
      headerName: 'Tasks',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
    },
    {
      field: 'assignee',
      headerName: 'Assignee',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
    },
    {
      field: 'startforecastdate',
      headerName: 'Start Forecast Date',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
        </>
      ),
    },
    {
      field: 'completeforecastdate',
      headerName: 'Complete Forecast Date',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
        </>
      ),
    },
    {
      field: 'startactualdate',
      headerName: 'Start Actual Date',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
        </>
      ),
    },
    {
      field: 'completeactualdate',
      headerName: 'Complete Actual Date',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
        </>
      ),
    },
  ];
  //---------------------------------------------------------------------------------------------------------------//
  const cloneFromColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 200,
      flex: 0.2,
      display: 'flex',
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 200,
      flex: 0.2,
      display: 'flex',
    },
  ];
  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = assignTaskColumns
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

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    locationTaskAssignRows.forEach((row) => {
      const { locationType, city, state, region } = row;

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

    setLocationType(locationTypeArray);
    setCity(cityArray);
    setState(stateTypeArray);
    setRegion(regionArray);

    // Store initial states
    setInitialLocationType(locationTypeArray);
    setInitialCity(cityArray);
    setInitialState(stateTypeArray);
    setInitialRegion(regionArray);
  }, []);

  useEffect(() => {
    const storedSwitchMode = localStorage.getItem('Switch') === 'true';
    setSwitch(storedSwitchMode);
    const initialColors = colorRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (isMounted()) {
      setComponent(
        <NavInfo
          title="5G RAN Deployment"
          showProjectInfo={true}
          subTitle="Deploying 5G RAN technology to boost network speed, capacity, and connectivity for enhanced user experience"
        />
      );
    }
  }, [isMounted, setComponent, setSwitch, isSwitch]);

  const allRowSelectionButtonClick = () => {
    setSelectedRows(locationRowsV2.map((row) => row.id));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    setAllRowSelectionButtonText(`Select all ${locationRowsV2.length} rows`);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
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

  useEffect(() => {
    console.log('selectedRows', selectedRows?.length);
    if (checkboxSelectionVisibleOnly && selectedRows?.length >= paginationModel.pageSize) {
      setAllRowSelectionModels(true);
    } else {
      setAllRowSelectionModels(false);
    }
  }, [selectedRows, checkboxSelectionVisibleOnly, paginationModel.pageSize]);

  return (
    <>
      {/* {isSwitch && (
        <Box
          sx={(theme) => ({
            borderBottom: '1px solid',
            borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
            paddingTop: '8px',
            backdropFilter: 'blur(6px)',
            backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
            position: 'sticky',
            top: '72px',
            zIndex: (theme) => theme.zIndex.appBar,
          })}
        />
      )} */}
      <Grid
        container
        mt={0}
      >
        {!mobileSize && !tabletSize && (
          <>
            {!isRightPanelOpen && (
              <Grid lg={macSize ? 4 : 3}>
                <Card sx={{ position: 'sticky', top: '105px' }}>
                  <CardContent
                    sx={{
                      padding: 2,
                      paddingBottom: '16px !important',
                      height: 'calc(100vh - 122px)',
                    }}
                  >
                    <Stack
                      display="flex"
                      flexDirection="column"
                      justifyContent="space-between"
                      sx={{ height: '100%' }}
                    >
                      <Stack
                        direction="column"
                        spacing={3}
                        sx={{ height: '100%' }}
                      >
                        <Box
                          sx={{
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                            borderRadius: '15px',
                          }}
                        >
                          <Stack
                            justifyContent="center"
                            sx={{
                              width: '100%',
                              height: '100%',
                              margin: '0 auto',
                              px: 2,
                              py: loading ? 0 : 2,
                            }}
                          >
                            {loading ? (
                              <Skeleton
                                height={200}
                                sx={{
                                  padding: '0px !important',
                                  margin: '0px !important',
                                  transformOrigin: '0 50%',
                                }}
                              />
                            ) : (
                              <img
                                src="/assets/project-module/5g-deployment.jpg"
                                alt="Project"
                              />
                            )}
                          </Stack>
                        </Box>

                        <Stack
                          direction="column"
                          spacing={1}
                        >
                          <Typography variant="h6">
                            {loading ? <Skeleton height={30} /> : 'Project Locations'}
                          </Typography>
                          <Scrollbar sx={{ maxHeight: laptopSize ? '100px' : '160px' }}>
                            {loading ? (
                              <Skeleton height={laptopSize ? '100px' : '160px'} />
                            ) : (
                              <Stack spacing={1}>
                                <Typography variant="caption">
                                  There are two options for adding locations to the project:
                                  <br />
                                  Manual Location Selection: Click on the specified option to select
                                  locations individually
                                  <br />
                                  Bulk Upload: Download the provided Excel template, fill it with
                                  the necessary location details, and upload the completed file
                                  <br />
                                  If any errors occur during the upload, download the
                                  &apos;Analyze&apos; file to identify and correct the issues. A
                                  confirmation message will be received once the upload is
                                  successful.
                                </Typography>
                              </Stack>
                            )}
                          </Scrollbar>
                          {loading ? (
                            <Skeleton
                              height={50}
                              width={105}
                            />
                          ) : (
                            <Button
                              variant="outlined"
                              color="primary"
                              size="small"
                              sx={{ width: '105px' }}
                            >
                              Read More
                            </Button>
                          )}
                        </Stack>
                      </Stack>
                      <Stack
                        direction={laptopSize ? 'row' : 'column'}
                        justifyContent={laptopSize ? 'space-between' : 'flex-start'}
                        spacing={1}
                        sx={{ mt: 'auto' }}
                      >
                        {loading ? (
                          <Skeleton
                            height={60}
                            width={laptopSize ? '50%' : '100%'}
                          />
                        ) : (
                          <Button
                            href="https://help.getfieldforce.com/"
                            target="_blank"
                            variant="outlined"
                            color="primary"
                            sx={{ width: laptopSize ? '50%' : '100%' }}
                            startIcon={
                              <SvgIcon>
                                <FontAwesomeIcon icon={faFile} />
                              </SvgIcon>
                            }
                          >
                            Help Center
                          </Button>
                        )}
                        {loading ? (
                          <Skeleton
                            height={60}
                            width={laptopSize ? '50%' : '100%'}
                          />
                        ) : (
                          <Button
                            variant="outlined"
                            color="error"
                            startIcon={
                              <SvgIcon>
                                <FontAwesomeIcon icon={faXmark} />
                              </SvgIcon>
                            }
                            onClick={handleRightPanelClose}
                            sx={{ width: laptopSize ? '50%' : '100%' }}
                          >
                            Dismiss
                          </Button>
                        )}
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </>
        )}
        <Grid
          lg={isRightPanelOpen ? 11 : laptopSize ? 7 : 8}
          md={11.5}
          xs={11}
          justifyContent="space-between"
          display="flex"
          flexDirection="column"
          sx={{ mx: isRightPanelOpen ? 'auto' : '0px', mb: '-16px !important' }}
        >
          <Box
            py={2}
            pl={isRightPanelOpen ? 1 : 4}
          >
            <Stack gap={0.5}>
              <Typography variant="h6">
                {' '}
                {loading ? (
                  <Skeleton
                    height={40}
                    width={250}
                  />
                ) : (
                  'Project Creation'
                )}
              </Typography>
              <Typography variant="caption">
                {loading ? (
                  <Skeleton
                    height={20}
                    width={500}
                  />
                ) : (
                  'Follow the steps below to complete the project creation'
                )}
              </Typography>
            </Stack>
            <Stack
              direction="column"
              justifyContent="space-between"
              height="auto"
            >
              <Stack sx={{ minHeight: 'calc(100vh - 272px)' }}>
                <Box>
                  <Stack
                    className="SliderLine"
                    gap={2}
                    // sx={{ borderLeft: 'solid 1px black' }}
                  >
                    <Stack
                      mt={4}
                      direction="row"
                      gap={2}
                      alignItems="center"
                    >
                      {loading ? (
                        <Skeleton
                          height={70}
                          width={40}
                        />
                      ) : (
                        <Avatar
                          sx={{
                            backgroundColor: isProjectLocationComplete ? '#17b365' : 'primary.main',
                            borderRadius: '10px',
                            fontSize: '18px',
                            color: 'white',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setActiveStep(0);
                          }}
                        >
                          {activeStep > 0 ? (
                            <>
                              {isProjectLocationComplete ? (
                                <SvgIcon sx={{ fontSize: 18 }}>
                                  <FontAwesomeIcon icon={faCheck} />
                                </SvgIcon>
                              ) : (
                                <SvgIcon sx={{ fontSize: 18 }}>
                                  <FontAwesomeIcon icon={faTowerObservation} />
                                </SvgIcon>
                              )}
                            </>
                          ) : (
                            <>
                              <SvgIcon sx={{ fontSize: 18 }}>
                                <FontAwesomeIcon icon={faTowerObservation} />
                              </SvgIcon>
                            </>
                          )}
                        </Avatar>
                      )}
                      <Stack gap={0.5}>
                        <Typography variant="h6">
                          {loading ? (
                            <Skeleton
                              height={40}
                              width={150}
                            />
                          ) : (
                            'Locations'
                          )}
                        </Typography>
                        <Typography variant="caption">
                          {loading ? (
                            <Skeleton
                              height={20}
                              width={500}
                            />
                          ) : (
                            'Add single or bulk locations to the project'
                          )}
                        </Typography>
                      </Stack>
                    </Stack>
                    <Slide
                      direction="up"
                      in={activeStep === 0}
                      mountOnEnter
                      unmountOnExit
                      key={activeStep}
                      timeout={{
                        enter: 0,
                        exit: 0,
                      }}
                    >
                      <Box zIndex={1}>{getStepContent(0)}</Box>
                    </Slide>
                  </Stack>
                </Box>
                <Box>
                  <Stack
                    className="SliderLine"
                    gap={2}
                  >
                    <Stack
                      mt={4}
                      direction="row"
                      gap={2}
                      alignItems="center"
                    >
                      {loading ? (
                        <Skeleton
                          height={70}
                          width={40}
                        />
                      ) : (
                        <Avatar
                          sx={{
                            backgroundColor: isTaskComplete ? '#17b365' : 'primary.main',
                            borderRadius: '10px',
                            fontSize: '18px',
                            color: 'white',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setActiveStep(1);
                          }}
                        >
                          {activeStep > 1 ? (
                            <>
                              {isTaskComplete ? (
                                <SvgIcon sx={{ fontSize: 18 }}>
                                  <FontAwesomeIcon icon={faCheck} />
                                </SvgIcon>
                              ) : (
                                <SvgIcon sx={{ fontSize: 18 }}>
                                  <FontAwesomeIcon icon={faListCheck} />
                                </SvgIcon>
                              )}
                            </>
                          ) : (
                            <SvgIcon sx={{ fontSize: 18 }}>
                              <FontAwesomeIcon icon={faListCheck} />
                            </SvgIcon>
                          )}
                        </Avatar>
                      )}
                      <Stack gap={0.5}>
                        <Typography variant="h6">
                          {loading ? (
                            <Skeleton
                              height={40}
                              width={150}
                            />
                          ) : (
                            'Tasks'
                          )}
                        </Typography>
                        <Typography variant="caption">
                          {loading ? (
                            <Skeleton
                              height={20}
                              width={500}
                            />
                          ) : (
                            'Assign tasks to one or multiple users'
                          )}
                        </Typography>
                      </Stack>
                    </Stack>
                    <Slide
                      direction="up"
                      in={activeStep === 1}
                      mountOnEnter
                      unmountOnExit
                      key={activeStep}
                      timeout={{
                        enter: 0,
                        exit: 0,
                      }}
                    >
                      {getStepContent(1)}
                    </Slide>
                  </Stack>
                </Box>
                <Box>
                  <Stack gap={2}>
                    <Stack
                      mt={4}
                      direction="row"
                      gap={2}
                      alignItems="center"
                    >
                      {loading ? (
                        <Skeleton
                          height={70}
                          width={40}
                        />
                      ) : (
                        <Avatar
                          sx={{
                            backgroundColor: isUploadDocumentComplete ? '#17b365' : 'primary.main',
                            borderRadius: '10px',
                            fontSize: '18px',
                            color: 'white',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setActiveStep(2);
                          }}
                        >
                          {activeStep > 2 ? (
                            <>
                              {isUploadDocumentComplete ? (
                                <SvgIcon sx={{ fontSize: 18 }}>
                                  <FontAwesomeIcon icon={faCheck} />
                                </SvgIcon>
                              ) : (
                                <SvgIcon sx={{ fontSize: 18 }}>
                                  <FontAwesomeIcon icon={faFileArrowUp} />
                                </SvgIcon>
                              )}
                            </>
                          ) : (
                            <SvgIcon sx={{ fontSize: 18 }}>
                              <FontAwesomeIcon icon={faFileArrowUp} />
                            </SvgIcon>
                          )}
                        </Avatar>
                      )}
                      <Stack gap={0.5}>
                        <Typography variant="h6">
                          {loading ? (
                            <Skeleton
                              height={40}
                              width={150}
                            />
                          ) : (
                            'Documents'
                          )}
                        </Typography>
                        <Typography variant="caption">
                          {loading ? (
                            <Skeleton
                              height={20}
                              width={500}
                            />
                          ) : (
                            'Upload supporting documents related to the project'
                          )}
                        </Typography>
                      </Stack>
                    </Stack>
                    <Slide
                      direction="up"
                      in={activeStep === 2}
                      mountOnEnter
                      unmountOnExit
                      key={activeStep}
                      timeout={{
                        enter: 0,
                        exit: 0,
                      }}
                    >
                      {getStepContent(2)}
                    </Slide>
                  </Stack>
                </Box>
              </Stack>
            </Stack>
          </Box>
          {/* Sticky2 */}
          <Stack
            flexDirection="row"
            justifyContent="flex-end"
            ml={isRightPanelOpen ? 1 : 4}
            sx={{
              position: 'sticky',
              bottom: '0',
              pb: 4,
              pt: 2,
              backgroundColor: (theme) => theme.palette.background.default,
              zIndex: 1,
            }}
          >
            <Stack
              flexDirection={'row'}
              spacing={2}
            >
              {isSwitch && (
                <>
                  {isProjectLocationComplete && isTaskComplete && isUploadDocumentComplete ? (
                    <Button
                      variant="contained"
                      color={'success'}
                      endIcon={
                        <SvgIcon>
                          <FontAwesomeIcon icon={faCheckCircle} />
                        </SvgIcon>
                      }
                      onClick={() => {
                        handleSaveButtonClick();
                        showSnackbar('success', 'Project Created Successfully!');
                        router.push(paths.dashboard.myprojects.summary.index);
                        console.log('Finish button');
                      }}
                    >
                      Finish
                    </Button>
                  ) : (
                    <>
                      {loading ? (
                        <Skeleton
                          height={60}
                          width={200}
                        />
                      ) : (
                        <Button
                          variant="outlined"
                          onClick={() => {
                            if (
                              isProjectLocationComplete &&
                              isTaskComplete &&
                              isUploadDocumentComplete
                            ) {
                              //handleSaveButtonClick();
                              showSnackbar('success', 'Project Created Successfully!');
                              router.push(paths.dashboard.myprojects.summary.index);
                            } else {
                              setDialogOpen(true);
                              //handleSkipButtonClick();
                            }
                          }}
                        >
                          Skip project configuration
                        </Button>
                      )}
                    </>
                  )}
                </>
              )}
            </Stack>
            {/* <Stack
              direction="row"
              gap={1}
            >
              {loading ? (
                <Skeleton
                  height={60}
                  width={84}
                />
              ) : (
                <Button
                  color="inherit"
                  variant="text"
                  onClick={() => {
                    setCancelDialogOpen(true);
                  }}
                >
                  Discard
                </Button>
              )}
              {loading ? (
                <Skeleton
                  height={60}
                  width={73}
                />
              ) : (
                <Button
                  variant="contained"
                  onClick={() => {
                    handleSaveButtonClick();
                    showSnackbar('success', 'Project Created Successfully!');
                    router.push(paths.dashboard.myprojects.summary.index);
                  }}
                >
                  Save
                </Button>
              )}
            </Stack> */}
          </Stack>
        </Grid>
      </Grid>

      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#F79009"
        title={'Unsaved Data'}
        content={'Do you really want to cancel? All unsaved data will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setCancelDialogOpen(false);
        }}
        Button2={() => {
          router.push(paths.dashboard.myprojects.summary.index);
          showSnackbar('error', 'Project Creation Failed!');
          handleDiscardButtonClick();
          setCancelDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#F79009"
        title={'Skip Project Configuration'}
        content={
          'Are you sure you want to skip project configuration? All unsaved data will be lost.		'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          handleSkipButtonClick();
          //localStorage.setItem('Summary', 'false');
          //localStorage.setItem('Switch', 'false');
          router.push(paths.dashboard.myprojects.summary.index);
          setDialogOpen(false);
        }}
      />

      <Drawer
        anchor="right"
        open={isDrawerOpen}
        onClose={() => {
          handleDrawerClose();
          setActiveDrawerStep(0);
        }}
        PaperProps={{
          sx: {
            overflowY: 'hidden',
            maxWidth: '100%',
            width:
              selectedDetails &&
              selectedDetails.optionSet === 'locations' &&
              (selectedDetails.index === 1 || selectedDetails.index === 2)
                ? 'calc(100vw - 60px)' // Drawer width for add location
                : selectedDetails &&
                  selectedDetails.optionSet === 'tasks' &&
                  selectedDetails.index === 1
                ? '97vw'
                : (selectedDetails &&
                    selectedDetails.optionSet === 'locations' &&
                    selectedDetails.index === 3) ||
                  (selectedDetails &&
                    selectedDetails.optionSet === 'tasks' &&
                    selectedDetails.index === 2) ||
                  (selectedDetails &&
                    selectedDetails.optionSet === 'documents' &&
                    selectedDetails.index === 1) ||
                  (selectedDetails &&
                    selectedDetails.optionSet === 'documents' &&
                    selectedDetails.index === 2)
                ? tabletSize && !mobileSize
                  ? '60vw'
                  : mobileSize
                  ? '100vw'
                  : '35vw'
                : tabletSize && !mobileSize
                ? '97vw'
                : mobileSize
                ? '100vw'
                : '50vw',
            borderTopLeftRadius: { xs: 0, lg: 20 },
            borderBottomLeftRadius: { xs: 0, lg: 20 },
          },
        }}
      >
        {selectedDetails && (
          <>
            {selectedDetails.optionSet === 'locations' && selectedDetails.index === 1 && (
              <>
                <Stack>
                  <Stack
                    direction="row"
                    gap={2}
                    justifyContent="space-between"
                    alignItems="center"
                    py={2}
                    px={2}
                    position="sticky"
                    top={0}
                    zIndex={1}
                  >
                    <DialogTitle
                      id="customized-dialog-title"
                      sx={{
                        padding: 0,
                        mt: 0.75,
                        maxWidth: { xs: 160, lg: 'none' },
                        lineHeight: { xs: 1.3, lg: 1.2 },
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body1"
                          color="text.secondary"
                        >
                          5G RAN Deployment
                        </Typography>
                        <Typography
                          variant="subtitle1"
                          color="text.primary"
                        >
                          Add Locations
                        </Typography>
                      </Box>
                    </DialogTitle>
                    <DialogActions sx={{ padding: 0 }}>
                      <Stack
                        direction="row"
                        spacing={2}
                      >
                        <Button
                          onClick={() => {
                            handleDrawerClose();
                          }}
                          variant="text"
                          sx={{ color: 'inherit' }}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => {
                            showSnackbar('success', 'Location(s) added successfully');
                            setProjectLocationComplete(true);
                            handleDrawerClose();
                          }}
                          disabled={selectedRows.length >= 1 ? false : true}
                          variant="contained"
                        >
                          Add
                        </Button>
                      </Stack>
                    </DialogActions>
                  </Stack>
                  <Divider />
                  <DialogContent
                    // dividers
                    sx={{ pt: 0, pb: 1.5, px: 0 }}
                  >
                    <>
                      <AddLocationGrid
                        rows={locationRowsV2}
                        columns={assignLocationColumns}
                        selectedRows={selectedRows}
                        setSelectedRows={setSelectedRows}
                        rowDrawerSelectionModel={rowDrawerSelectionModel}
                        setRowDrawerSelectionModel={setRowDrawerSelectionModel}
                        allRowDrawerSelection={allRowDrawerSelection}
                        setAllRowDrawerSelection={setAllRowDrawerSelection}
                        clearAllRowSelectionButton={clearAllRowSelectionButton}
                        allRowSelectionButtonClick={allRowSelectionButtonClick}
                        filterButtonEl={filterButtonEl}
                        columnsButtonEl={columnsButtonEl}
                        isFilterActive={isFilterActive}
                        setFilterActive={setFilterActive}
                        setFilterButtonEl={setFilterButtonEl}
                        setColumnsButtonEl={setColumnsButtonEl}
                        paginationModel={paginationModel}
                        setPaginationModel={setPaginationModel}
                        handleShowSelected={handleShowSelected}
                        handleShowAll={handleShowAll}
                        clearSelectionOpen={clearSelectionOpen}
                        loading={false}
                        showAllRows={showAllRows}
                        dataGridStylesDrawerListView={dataGridStylesListView}
                        density={density}
                        setDensity={setDensity}
                        filterModel={filterModel}
                        setFilterModel={setFilterModel}
                        checkboxSelectionVisibleOnly={checkboxSelectionVisibleOnly}
                        setCheckboxSelectionVisibleOnly={setCheckboxSelectionVisibleOnly}
                        allRowSelectionButtonText={allRowSelectionButtonText}
                        clearAllRowSelection={clearAllRowSelection}
                        showExportButton={true}
                        clearSelectionWarning={clearSelectionWarning}
                        setClearSelectionWarning={setClearSelectionWarning}
                        clearSelectionClose={clearSelectionClose}
                      />
                    </>
                  </DialogContent>
                </Stack>
              </>
            )}
            {selectedDetails.optionSet === 'locations' && selectedDetails.index === 2 && (
              <>
                <Stack>
                  <Stack
                    direction="row"
                    gap={2}
                    justifyContent="space-between"
                    alignItems="center"
                    py={2}
                    px={2}
                  >
                    <DialogTitle
                      id="customized-dialog-title"
                      sx={{
                        padding: 0,
                        mt: 0.75,
                        maxWidth: { xs: 160, lg: 'none' },
                        lineHeight: { xs: 1.3, lg: 1.2 },
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body1"
                          color="text.secondary"
                        >
                          5G RAN Deployment
                        </Typography>
                        <Typography
                          variant="subtitle1"
                          color="text.primary"
                        >
                          Clone Locations
                        </Typography>
                      </Box>
                    </DialogTitle>
                    <DialogActions sx={{ padding: 0 }}>
                      <Stack
                        direction="row"
                        spacing={2}
                      >
                        <Button
                          onClick={() => {
                            handleDrawerClose();
                          }}
                          variant="text"
                          sx={{ color: 'inherit' }}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => {
                            showSnackbar('success', 'Location(s) cloned successfully');
                            setProjectLocationComplete(true);
                            handleDrawerClose();
                          }}
                          variant="contained"
                        >
                          Save
                        </Button>
                      </Stack>
                    </DialogActions>
                  </Stack>
                  <Divider />
                  <DialogContent
                    // dividers
                    sx={{ bp: 0, pt: 1, px: 0 }}
                  >
                    {/* <div style={{ height: 'calc(100vh - 120px)' }}> */}
                    <CloneLocationGrid
                      rows={projectRows}
                      columns={cloneLocationColumns}
                      filterButtonEl={filterButtonEl}
                      columnsButtonEl={columnsButtonEl}
                      isFilterActive={isFilterActive}
                      setFilterActive={setFilterActive}
                      setFilterButtonEl={setFilterButtonEl}
                      setColumnsButtonEl={setColumnsButtonEl}
                      loading={false}
                      dataGridStylesDrawerListView={dataGridStylesDrawerListView}
                      density={density}
                      setDensity={setDensity}
                    />
                    {/* </div> */}
                  </DialogContent>
                </Stack>
              </>
            )}
            {selectedDetails.optionSet === 'locations' && selectedDetails.index === 3 && (
              <>
                <Stack>
                  <Stack
                    direction="row"
                    gap={2}
                    justifyContent="space-between"
                    alignItems="center"
                    py={2}
                    px={2}
                  >
                    <DialogTitle
                      id="customized-dialog-title"
                      sx={{
                        padding: 0,
                        mt: 0.75,
                        maxWidth: { xs: 160, lg: 'none' },
                        lineHeight: { xs: 1.3, lg: 1.2 },
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body1"
                          color="text.secondary"
                        >
                          5G RAN Deployment
                        </Typography>
                        <Typography
                          variant="subtitle1"
                          color="text.primary"
                        >
                          Bulk Upload
                        </Typography>
                      </Box>
                    </DialogTitle>
                    <DialogActions sx={{ padding: 0 }}>
                      <Stack
                        direction="row"
                        spacing={2}
                      >
                        <Button
                          onClick={() => {
                            handleDrawerClose();
                          }}
                          variant="text"
                          sx={{ color: 'inherit' }}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => {
                            showSnackbar('success', 'Bulk locations added successfully');
                            setProjectLocationComplete(true);
                            handleDrawerClose();
                          }}
                          variant="contained"
                        >
                          Save
                        </Button>
                      </Stack>
                    </DialogActions>
                  </Stack>
                  <Divider />
                  <DialogContent sx={{ p: 2 }}>
                    <Stack gap={2}>
                      <FileDropzone
                        accept={{ 'image/*, document/*': [] }}
                        caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
                        files={files}
                        onDrop={handleFilesDrop}
                        onRemove={handleFileRemove}
                        onRemoveAll={handleFilesRemoveAll}
                      />
                      <Stack gap={0.5}>
                        <Typography variant="h6">Download Template File</Typography>
                        <Typography variant="body2">
                          Fill in the sheet and upload it to add locations in bulk.
                        </Typography>
                      </Stack>
                    </Stack>
                    <Button
                      variant="outlined"
                      sx={{ mt: 2 }}
                    >
                      Download New Template
                    </Button>
                  </DialogContent>
                </Stack>
              </>
            )}
            {selectedDetails.optionSet === 'tasks' && selectedDetails.index === 1 && (
              <>
                {activeDrawerStep === 0 && (
                  <Stack>
                    <Stack
                      direction="row"
                      gap={2}
                      justifyContent="space-between"
                      alignItems="center"
                      py={2}
                      px={2}
                    >
                      <DialogTitle
                        id="customized-dialog-title"
                        sx={{
                          padding: 0,
                          maxWidth: { xs: 160, lg: 'none' },
                          lineHeight: { xs: 1.3, lg: 1.2 },
                        }}
                      >
                        <Box>
                          <Typography
                            variant="body1"
                            color="text.secondary"
                          >
                            5G RAN Deployment
                          </Typography>
                          <Typography
                            variant="subtitle1"
                            color="text.primary"
                          >
                            {/* {locationTaskAssignRows.length} Locations in 5G RAN Deployment */}
                            Assign Tasks
                          </Typography>
                        </Box>
                      </DialogTitle>
                      <DialogActions sx={{ padding: 0 }}>
                        <Stack
                          direction="row"
                          spacing={2}
                        >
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
                              handleDrawerClose();
                              setActiveDrawerStep(0);
                            }}
                            variant="text"
                            sx={{ color: 'inherit' }}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={() => {
                              showSnackbar('success', 'Task(s) assigned successfully');
                              setTaskComplete(true);
                              setEditedCells({});
                              handleDrawerClose();
                            }}
                            variant="contained"
                          >
                            Save
                          </Button>
                        </Stack>
                      </DialogActions>
                    </Stack>
                    <Divider />
                    <DialogContent sx={{ py: 2, px: 0 }}>
                      <div style={{ height: 'calc(100vh - 115px)' }}>
                        <StyledDataGrid
                          rows={customFilteredRows}
                          columns={assignTaskColumns}
                          density={density}
                          className="editableDrawerTables"
                          onDensityChange={(newDensity) => setDensity(newDensity)}
                          sx={dataGridStylesDrawerListView}
                          pagination={showPaginationTaskAssign}
                          ignoreValueFormatterDuringExport
                          cellSelection
                          // onCellEditCommit={handleCellEditCommit}
                          /* cellModesModel={cellModesModel}
                          experimentalFeatures={{ newEditingApi: true }}
                          onCellModesModelChange={handleCellModesModelChange}
                          onCellClick={handleCellClick} */
                          getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                          getCellClassName={getCellClassName}
                          pageSizeOptions={[25, 50, 100]}
                          checkboxSelection
                          checkboxSelectionVisibleOnly={checkboxSelectionVisibleOnly}
                          paginationModel={paginationModel}
                          onPaginationModelChange={setPaginationModel}
                          disableRowSelectionOnClick
                          disableAggregation
                          disableRowGrouping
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
                            columns: {
                              columnVisibilityModel: {
                                locationType: false,
                                city: false,
                                state: false,
                                region: false,
                              },
                            },
                            sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
                            pinnedColumns: {
                              left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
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
                              loadingState: loading,
                              drawerViewToolbarPadding: true,
                              showEllipsisMenuButton: false,
                              RowSelectionModel: rowSelectionModel,
                              //onSelectSingleButtonText="Batch Update"
                              onSelectSingleButtonIcon: faClipboardListCheck,
                              showExportButton: false,
                              showTrashButton: false,
                              showEllipsisButton: false,
                              showFilterButton: false,
                              onCustomFilterButtonClick,
                              showCustomFilterButton: true,
                              appliedFilterCount, // Use memoized filter count here
                              resetFilters,
                              onSelectSingleButtonClick: () => {
                                batchDrawerOpen();
                              },
                              showCustomMenuButtonOnClick: true,
                              onClickCustomMenuButtonProps: {
                                buttonText: 'Clone',
                                buttonVariant: 'text',
                                buttonColor: 'inherit',
                                endIcon: faAngleDown,
                                menuItems: [
                                  {
                                    title: 'Clone From',

                                    onClick: () => {
                                      handleClose();
                                      CloneFromDrawerOpen();
                                    },
                                  },
                                  {
                                    title: 'Clone To',

                                    onClick: () => {
                                      handleClose();
                                      CloneToDrawerOpen();
                                    },
                                    disabled: selectedRows?.length > 1, // Disable if more than one row is selected
                                  },
                                ],
                              },
                              onAllRowSelection: allRowSelectionModels,
                              allRowSelectionText: (
                                <>
                                  All <strong>{selectedRows?.length} </strong> locations on this
                                  page are selected.
                                </>
                              ),
                              allRowSelectionButtonText: allRowSelectionButtonText,
                              allRowSelectionButtonVarint: 'text',
                              allRowSelectionButtonClick: () => {
                                {
                                  clearAllRowSelection
                                    ? clearAllRowSelectionButton()
                                    : allRowSelectionButtonClick();
                                }
                              },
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
                                ? setRowSelectionModel(true)
                                : setRowSelectionModel(false);
                            }
                            if (
                              checkboxSelectionVisibleOnly &&
                              newRowSelectionModel.length >= paginationModel.pageSize
                            ) {
                              setAllRowSelectionModels(true);
                            }
                            setSelectedRows(newRowSelectionModel);
                          }}
                        />
                      </div>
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
                    </DialogContent>
                  </Stack>
                )}
                {activeDrawerStep === 1 && (
                  <Stack>
                    <Stack
                      direction="row"
                      gap={2}
                      justifyContent="space-between"
                      alignItems="center"
                      py={2}
                      px={3}
                    >
                      <DialogTitle
                        id="customized-dialog-title"
                        sx={{
                          padding: 0,
                          maxWidth: { xs: 160, lg: 'none' },
                          lineHeight: { xs: 1.3, lg: 1.2 },
                        }}
                      >
                        <Stack
                          gap={1}
                          direction="row"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <IconButton
                            onClick={() => {
                              setActiveDrawerStep(0);
                            }}
                          >
                            <SvgIcon sx={{ fontSize: '20px' }}>
                              <FontAwesomeIcon icon={faArrowLeft} />
                            </SvgIcon>
                          </IconButton>
                          {selectedLocationId}
                          <IconButton
                            ref={anchorOptions}
                            onClick={() => {
                              setOpenOptions((x) => !x);
                            }}
                          >
                            <SvgIcon sx={{ fontSize: '16px' }}>
                              <FontAwesomeIcon icon={faChevronDown} />
                            </SvgIcon>
                          </IconButton>
                          <Menu
                            anchorEl={anchorOptions.current}
                            open={openOptions}
                            onClose={() => setOpenOptions(false)}
                            PaperProps={{
                              style: {
                                maxHeight: 200, // Set a maximum height
                              },
                            }}
                          >
                            {locationTaskAssignRows.map((row) => (
                              <MenuItem
                                key={row.locationId}
                                onClick={() => {
                                  setSelectedLocationId(row.locationId);
                                  setOpenOptions(false);
                                }}
                              >
                                {row.locationId}
                                <Divider />
                              </MenuItem>
                            ))}
                          </Menu>
                        </Stack>
                      </DialogTitle>
                      <DialogActions sx={{ padding: 0 }}>
                        <Stack
                          direction="row"
                          spacing={2}
                        >
                          <Button
                            onClick={() => {
                              handleDrawerClose();
                              setActiveDrawerStep(0);
                            }}
                            variant="text"
                            sx={{ color: 'inherit' }}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={() => {
                              showSnackbar('success', 'Tasks Assigned Successfully');
                              setActiveDrawerStep(0);
                              setTaskComplete(true);
                              handleDrawerClose();
                            }}
                            variant="contained"
                          >
                            Save
                          </Button>
                        </Stack>
                      </DialogActions>
                    </Stack>
                    <Divider />
                    <DialogContent
                      // dividers
                      sx={{ py: 2, px: 0 }}
                    >
                      <div style={{ height: 'calc(100vh - 120px)' }}>
                        <StyledDataGrid
                          rows={taskMilestoneRows}
                          columns={assignTaskOnClickColumns}
                          density={density}
                          onDensityChange={(newDensity) => setDensity(newDensity)}
                          sx={dataGridStylesDrawerListView}
                          pagination={showPaginationMileStone}
                          getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                          pageSizeOptions={[25, 50, 100]}
                          disableRowSelectionOnClick
                          disableAggregation
                          disableRowGrouping
                          checkboxSelection={false}
                          initialState={{
                            pagination: {
                              paginationModel: {
                                pageSize: 100,
                              },
                            },
                            sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
                          }}
                          slots={{
                            toolbar: CustomToolbarDrawer,
                            noRowsOverlay: CustomNoRowsOverlay,
                            noResultsOverlay: CustomNoResultOverlay,
                          }}
                          slotProps={{
                            panel: {
                              anchorEl: isFilterActive
                                ? drawerFilterButtonEl
                                : drawerColumnsButtonEl,
                              placement: 'bottom',
                              ...(isFilterActive === false && {
                                placement: 'bottom-end',
                              }),
                            },
                            toolbar: {
                              setDrawerFilterButtonEl,
                              setDrawerColumnsButtonEl,
                              setFilterActive,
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
                          // slots={{
                          //   toolbar: () => <CustomToolbarDrawer />,
                          //   noRowsOverlay: CustomNoRowsOverlay,
                          //   noResultsOverlay: CustomNoResultOverlay,
                          // }}
                          // slotProps={{
                          //   columnsPanel: {
                          //     sx: {
                          //       [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                          //         {
                          //           display: 'none',
                          //         },
                          //     },
                          //   },
                          // }}
                        />
                      </div>
                    </DialogContent>
                  </Stack>
                )}
              </>
            )}
            {selectedDetails.optionSet === 'tasks' && selectedDetails.index === 2 && (
              <>
                <Stack>
                  <Stack
                    direction="row"
                    gap={2}
                    justifyContent="space-between"
                    alignItems="center"
                    py={2}
                    px={2}
                  >
                    <DialogTitle
                      id="customized-dialog-title"
                      sx={{
                        padding: 0,
                        mt: 0.75,
                        maxWidth: { xs: 160, lg: 'none' },
                        lineHeight: { xs: 1.3, lg: 1.2 },
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body1"
                          color="text.secondary"
                        >
                          5G RAN Deployment
                        </Typography>
                        <Typography
                          variant="subtitle1"
                          color="text.primary"
                        >
                          Upload CSV
                        </Typography>
                      </Box>
                    </DialogTitle>
                    <DialogActions sx={{ padding: 0 }}>
                      <Stack
                        direction="row"
                        spacing={2}
                      >
                        <Button
                          onClick={() => {
                            handleDrawerClose();
                          }}
                          variant="text"
                          sx={{ color: 'inherit' }}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => {
                            showSnackbar('success', 'Bulk task(s) assigned successfully');
                            setTaskComplete(true);
                            handleDrawerClose();
                          }}
                          variant="contained"
                        >
                          Save
                        </Button>
                      </Stack>
                    </DialogActions>
                  </Stack>
                  <Divider />
                  <DialogContent sx={{ p: 2 }}>
                    <Stack gap={2}>
                      <FileDropzone
                        accept={{ 'image/*, document/*': [] }}
                        caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
                        files={files}
                        onDrop={handleFilesDrop}
                        onRemove={handleFileRemove}
                        onRemoveAll={handleFilesRemoveAll}
                      />
                      <Stack gap={0.5}>
                        <Typography variant="h6">Download Template File</Typography>
                        <Typography variant="body2">
                          Fill in the sheet and upload it to assign tasks in bulk
                        </Typography>
                      </Stack>
                    </Stack>
                    <Button
                      variant="outlined"
                      sx={{ mt: 2 }}
                    >
                      Download New Template
                    </Button>
                  </DialogContent>
                </Stack>
              </>
            )}
            {selectedDetails.optionSet === 'documents' && selectedDetails.index === 1 && (
              <>
                <Stack>
                  <Stack
                    direction="row"
                    gap={2}
                    justifyContent="space-between"
                    alignItems="center"
                    py={2}
                    px={2}
                  >
                    <DialogTitle
                      id="customized-dialog-title"
                      sx={{
                        padding: 0,
                        mt: 0.75,
                        maxWidth: { xs: 160, lg: 'none' },
                        lineHeight: { xs: 1.3, lg: 1.2 },
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body1"
                          color="text.secondary"
                        >
                          Projects
                        </Typography>
                        <Typography
                          variant="subtitle1"
                          color="text.primary"
                        >
                          Upload Folder
                        </Typography>
                      </Box>
                    </DialogTitle>
                    <DialogActions sx={{ padding: 0 }}>
                      <Stack
                        direction="row"
                        spacing={2}
                      >
                        <Button
                          onClick={() => {
                            handleDrawerClose();
                          }}
                          variant="text"
                          sx={{ color: 'inherit' }}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => {
                            showSnackbar('success', 'Folder Uploaded Successfully');
                            setUploadDocumentComplete(true);
                            handleDrawerClose();
                          }}
                          variant="contained"
                        >
                          Save
                        </Button>
                      </Stack>
                    </DialogActions>
                  </Stack>
                  <Divider />
                  <DialogContent sx={{ p: 2 }}>
                    <Stack gap={2}>
                      <FileDropzone
                        accept={{ 'image/*, document/*': [] }}
                        caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
                        files={files}
                        onDrop={handleFilesDrop}
                        onRemove={handleFileRemove}
                        onRemoveAll={handleFilesRemoveAll}
                      />
                      <Stack gap={0.5}>
                        <Typography variant="h6">Download Template File</Typography>
                        <Typography variant="body2">
                          Fill in the sheet and upload it to add locations in bulk.
                        </Typography>
                      </Stack>
                    </Stack>
                    <Button
                      variant="outlined"
                      sx={{ mt: 2 }}
                    >
                      Download New Template
                    </Button>
                  </DialogContent>
                </Stack>
              </>
            )}
            {selectedDetails.optionSet === 'documents' && selectedDetails.index === 2 && (
              <>
                <Stack>
                  <Stack
                    direction="row"
                    gap={2}
                    justifyContent="space-between"
                    alignItems="center"
                    py={2}
                    px={2}
                  >
                    <DialogTitle
                      id="customized-dialog-title"
                      sx={{
                        padding: 0,
                        mt: 0.75,
                        maxWidth: { xs: 160, lg: 'none' },
                        lineHeight: { xs: 1.3, lg: 1.2 },
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body1"
                          color="text.secondary"
                        >
                          5G RAN Deployment
                        </Typography>
                        <Typography
                          variant="subtitle1"
                          color="text.primary"
                        >
                          Upload File
                        </Typography>
                      </Box>
                    </DialogTitle>
                    <DialogActions sx={{ padding: 0 }}>
                      <Stack
                        direction="row"
                        spacing={2}
                      >
                        <Button
                          onClick={() => {
                            handleDrawerClose();
                          }}
                          variant="text"
                          sx={{ color: 'inherit' }}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => {
                            showSnackbar('success', 'File Uploaded Successfully');
                            setUploadDocumentComplete(true);
                            handleDrawerClose();
                          }}
                          variant="contained"
                        >
                          Save
                        </Button>
                      </Stack>
                    </DialogActions>
                  </Stack>
                  <Divider />
                  <DialogContent sx={{ p: 2 }}>
                    <Stack gap={2}>
                      <FileDropzone
                        accept={{ 'image/*, document/*': [] }}
                        caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
                        files={files}
                        onDrop={handleFilesDrop}
                        onRemove={handleFileRemove}
                        onRemoveAll={handleFilesRemoveAll}
                      />
                      <Stack gap={0.5}>
                        <Typography variant="h6">Download Template File</Typography>
                        <Typography variant="body2">
                          Fill in the sheet and upload it to add locations in bulk.
                        </Typography>
                      </Stack>
                    </Stack>
                    <Button
                      variant="outlined"
                      sx={{ mt: 2 }}
                    >
                      Download New Template
                    </Button>
                  </DialogContent>
                </Stack>
              </>
            )}
          </>
        )}
      </Drawer>

      <CustomDrawer
        isOpen={openBatchDrawer}
        onClose={batchDrawerClose}
        title={'3 Locations'}
        subTitle={'Batch Update'}
        content={
          <>
            {batchDrawerWarning && (
              <Stack
                direction="row"
                gap={2}
                justifyContent="space-between"
                alignItems="center"
                padding={2}
                mb={2}
                sx={{ backgroundColor: error.light, borderRadius: 1.5 }}
              >
                <Stack>
                  <Typography
                    variant="body1"
                    color="text.primary"
                  >
                    Are you sure you want to discard all the changes?
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  gap={2}
                >
                  <Button
                    onClick={() => {
                      setBatchDrawerWarning(false);
                    }}
                    variant="text"
                    sx={{ color: 'inherit' }}
                    size="small"
                  >
                    No
                  </Button>
                  <Button
                    onClick={() => {
                      showSnackbar('error', 'All changes has been discard');
                      batchDrawerClose();
                    }}
                    variant="contained"
                    color="error"
                    size="small"
                  >
                    Discard
                  </Button>
                </Stack>
              </Stack>
            )}
            <Scrollbar
              sx={{ maxHeight: batchDrawerWarning ? 'calc(100vh - 206px)' : 'calc(100vh - 122px)' }}
            >
              <Grid container>
                {drawerPanelOpen && (
                  <Grid lg={4}>
                    <Card
                      sx={{
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                      }}
                    >
                      <CardContent
                        sx={{
                          padding: 2,
                          paddingBottom: '16px !important',
                          height: 'calc(100vh - 122px)',
                        }}
                      >
                        <Stack
                          display="flex"
                          flexDirection="column"
                          justifyContent="space-between"
                          sx={{ height: '100%' }}
                        >
                          <Stack
                            direction="column"
                            spacing={3}
                            sx={{ height: '100%' }}
                          >
                            <Stack
                              sx={{
                                backgroundColor: green.main,
                                width: 80,
                                height: 80,
                                borderRadius: '20px',
                                color: 'common.white',
                              }}
                            >
                              <SvgIcon
                                sx={{ color: 'common.white', fontSize: '50px', margin: 'auto' }}
                              >
                                <FontAwesomeIcon icon={faClipboardListCheck} />
                              </SvgIcon>
                            </Stack>
                            <Stack
                              direction="column"
                              spacing={1}
                            >
                              <Typography variant="h6">
                                How our smart batch processing work
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                mt={1}
                              >
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum
                                dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit
                                amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet,
                                consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur
                                adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing
                                elit.
                              </Typography>
                              <Button
                                variant="outlined"
                                color="primary"
                                size="small"
                                sx={{ width: '105px' }}
                                href="https://help.getfieldforce.com/"
                                target="_blank"
                              >
                                Read More
                              </Button>
                            </Stack>
                          </Stack>
                          <Stack
                            direction="column"
                            spacing={1}
                            sx={{ mt: 'auto' }}
                          >
                            <Button
                              variant="outlined"
                              color="primary"
                              startIcon={
                                <SvgIcon>
                                  <FontAwesomeIcon icon={faFile} />
                                </SvgIcon>
                              }
                            >
                              Help Center
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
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
                  <Stack
                    spacing={2}
                    pl={drawerPanelOpen ? 2 : 0}
                    sx={{ width: '100%' }}
                  >
                    <Select
                      value="Rooftop"
                      fullWidth
                    >
                      <MenuItem value="Rooftop">Rooftop</MenuItem>
                      <MenuItem value="Greenfield">Greenfield</MenuItem>
                    </Select>
                    <Select
                      value="Amarillo"
                      fullWidth
                    >
                      <MenuItem value="Alum Springs">Alum Springs</MenuItem>
                      <MenuItem value="Amarillo">Amarillo</MenuItem>
                      <MenuItem value="Appleton">Appleton</MenuItem>
                      <MenuItem value="Ardmore">Ardmore</MenuItem>
                      <MenuItem value="Beaumont">Beaumont</MenuItem>
                      <MenuItem value="Bedford">Bedford</MenuItem>
                      <MenuItem value="Bent Mt">Bent Mt</MenuItem>
                      <MenuItem value="Caney">Caney</MenuItem>
                      <MenuItem value="Edmond">Edmond</MenuItem>
                    </Select>
                    <Select
                      value="KY"
                      fullWidth
                    >
                      <MenuItem value="KY">KY</MenuItem>
                      <MenuItem value="TX">TX</MenuItem>
                      <MenuItem value="WI">WI</MenuItem>
                      <MenuItem value="OK">OK</MenuItem>
                      <MenuItem value="PA">PA</MenuItem>
                      <MenuItem value="DE">DE</MenuItem>
                      <MenuItem value="KS">KS</MenuItem>
                      <MenuItem value="OK">OK</MenuItem>
                      <MenuItem value="AZ">AZ</MenuItem>
                      <MenuItem value="VA">VA</MenuItem>
                    </Select>
                    <Select
                      value="Mountain"
                      fullWidth
                    >
                      <MenuItem value="Mountain">Mountain</MenuItem>
                      <MenuItem value="Plains">Plains</MenuItem>
                      <MenuItem value="Northeast">Northeast</MenuItem>
                      <MenuItem value="Mid-Atlantic">Mid-Atlantic</MenuItem>
                      <MenuItem value="South Central">South Central</MenuItem>
                      <MenuItem value="Great Lakes">Great Lakes</MenuItem>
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
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                showSnackbar('success', '3 Locations has been Updated');
                batchDrawerClose();
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
      />

      <CustomDrawer
        isOpen={openCloneFromDrawer}
        onClose={CloneFromDrawerClose}
        title={'Assign Task'}
        subTitle={'Clone From'}
        actionButton={
          <>
            <Button
              onClick={() => {
                CloneFromDrawerClose();
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                showSnackbar('success', 'Assignment cloned successfully');
                CloneFromDrawerClose();
              }}
              variant="contained"
            >
              Clone
            </Button>
          </>
        }
        content={
          <>
            <Typography variant="subtitle1">Select Features</Typography>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              Select features to clone on this location
            </Typography>

            <Autocomplete
              multiple
              options={cloneFeatures}
              disableCloseOnSelect
              getOptionLabel={(option) => option.title}
              renderOption={(props, option, { selected }) => (
                <li {...props}>
                  <Checkbox
                    style={{ marginRight: 8 }}
                    checked={selected}
                  />
                  {option.title}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Features"
                />
              )}
              sx={{
                my: 2,
              }}
            />

            <Typography variant="subtitle1">Select Location</Typography>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              Select any location to clone
            </Typography>

            <div style={{ height: 'calc(100vh - 300px)', paddingTop: '16px', margin: '0 -16px' }}>
              <StyledDataGrid
                rows={locationRowsV2}
                columns={cloneFromColumns}
                density="standard"
                sx={dataGridStylesDrawerListView}
                pagination={showPagination}
                getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                pageSizeOptions={[25, 50, 100]}
                checkboxSelection
                disableMultipleRowSelection
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
                }}
                slots={{
                  toolbar: CustomToolbarDrawer,
                  noRowsOverlay: CustomNoRowsOverlay,
                  noResultsOverlay: CustomNoResultOverlay,
                }}
                slotProps={{
                  panel: {
                    anchorEl: drawerFilterButtonEl,
                  },
                  toolbar: {
                    setDrawerFilterButtonEl,
                    setFilterActive,
                    loadingState: loading,
                    showColumnsButton: false,
                    showDensitySelector: false,
                    showExportButton: false,
                    drawerViewToolbarPadding: true,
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
                // slots={{
                //   toolbar: () => (
                //     <CustomToolbar
                //       loadingState={loading}
                //       showColumnsButton={false}
                //       showDensitySelector={false}
                //       showExportButton={false}
                //       drawerViewToolbarPadding={true}
                //     />
                //   ),
                //   noRowsOverlay: CustomNoRowsOverlay,
                //   noResultsOverlay: CustomNoResultOverlay,
                // }}
                // slotProps={{
                //   columnsPanel: {
                //     sx: {
                //       [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                //         {
                //           display: 'none',
                //         },
                //     },
                //   },
                // }}
              />
            </div>
          </>
        }
      />

      <CustomDrawer
        isOpen={openCloneToDrawer}
        onClose={CloneToDrawerClose}
        title={'Assign Task'}
        subTitle={'Clone To'}
        actionButton={
          <>
            <Button
              onClick={() => {
                CloneToDrawerClose();
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                showSnackbar('success', 'Assignment cloned successfully');
                CloneToDrawerClose();
              }}
              variant="contained"
            >
              Clone
            </Button>
          </>
        }
        content={
          <>
            <Typography variant="subtitle1">Select Features</Typography>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              Select features to clone on this location
            </Typography>

            <Autocomplete
              multiple
              options={cloneFeatures}
              disableCloseOnSelect
              getOptionLabel={(option) => option.title}
              renderOption={(props, option, { selected }) => (
                <li {...props}>
                  <Checkbox
                    style={{ marginRight: 8 }}
                    checked={selected}
                  />
                  {option.title}
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Features"
                />
              )}
              sx={{
                my: 2,
              }}
            />

            <Typography variant="subtitle1">Select Location</Typography>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              Select any location to clone
            </Typography>

            <div style={{ height: 'calc(100vh - 300px)', paddingTop: '16px', margin: '0 -16px' }}>
              <StyledDataGrid
                rows={locationRowsV2}
                columns={cloneFromColumns}
                density="standard"
                sx={dataGridStylesDrawerListView}
                disableRowSelectionOnClick
                disableAggregation
                disableRowGrouping
                checkboxSelection
                pagination={showPagination}
                getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                pageSizeOptions={[25, 50, 100]}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
                }}
                slots={{
                  toolbar: CustomToolbarDrawer,
                  noRowsOverlay: CustomNoRowsOverlay,
                  noResultsOverlay: CustomNoResultOverlay,
                }}
                slotProps={{
                  panel: {
                    anchorEl: drawerFilterButtonEl,
                  },
                  toolbar: {
                    setDrawerFilterButtonEl,
                    setFilterActive,
                    loadingState: loading,
                    showColumnsButton: false,
                    showDensitySelector: false,
                    showExportButton: false,
                    drawerViewToolbarPadding: true,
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
                // slots={{
                //   toolbar: () => (
                //     <CustomToolbar
                //       loadingState={loading}
                //       showColumnsButton={false}
                //       showDensitySelector={false}
                //       showExportButton={false}
                //       drawerViewToolbarPadding={true}
                //     />
                //   ),
                //   noRowsOverlay: CustomNoRowsOverlay,
                //   noResultsOverlay: CustomNoResultOverlay,
                // }}
                // slotProps={{
                //   columnsPanel: {
                //     sx: {
                //       [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                //         {
                //           display: 'none',
                //         },
                //     },
                //   },
                // }}
              />
            </div>
          </>
        }
      />
    </>
  );
};

export default ProjectCompletion;
