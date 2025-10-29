'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { paths } from 'src/paths';
import Icon from '@mui/material/Icon';
import CircleIcon from '@mui/icons-material/Circle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Grid from '@mui/material/Unstable_Grid2';
import { LinearProgressProps } from '@mui/material/LinearProgress';
import NextLink from 'next/link';
import { useTheme } from '@mui/material/styles';
import {
  Avatar,
  AvatarGroup,
  Box,
  Breadcrumbs,
  Card,
  CardContent,
  Chip,
  Link,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Divider,
  Typography,
  IconButton,
  LinearProgress,
  SvgIcon,
  Tooltip,
  Autocomplete,
  Checkbox,
  TextField,
  Switch,
  FormControlLabel,
  Button,
  Stepper,
  Step,
  StepButton,
  ToggleButtonGroup,
  ToggleButton,
  MenuItem,
  FormGroup,
  Select,
  styled,
  Badge,
  Menu,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { alpha } from '@mui/system/colorManipulator';
import {
  GridColDef,
  GridDensity,
  GridRowSelectionModel,
  GridFilterModel,
  GridPaginationModel,
  GridColumnGroupingModel,
  DataGridPremiumProps,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridRenderCellParams,
  gridFilteredDescendantCountLookupSelector,
  useGridApiContext,
  useGridSelector,
  GridRenderEditCellParams,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  GridCellParams,
} from '@mui/x-data-grid-premium';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  stringAvatar,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { TaskDetailsDrawer } from 'src/sections/dashboard/tickets/task-details-drawer';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { faChevronDown } from '@fortawesome/pro-regular-svg-icons';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  faPlay,
  faFileImage,
  faAngleDown,
  faNoteSticky,
  faFileLines,
  faVolume,
  faTag,
} from '@fortawesome/pro-light-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  CustomGridTreeDataGroupingCell,
  CompletedCount,
} from 'src/custom-components/custom-grid-tree/customGridTreeDataGroupingCell';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import {
  PMticketsData,
  ADticketsData,
  AAticketsData,
  OVticketsData,
} from '../tickets-tree-data/treeData';
import LightGallery from 'lightgallery/react';
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';

interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

interface Params {
  id: string | number;
  field: string;
}

interface StyledBadgeProps {
  bgColor?: string;
}

interface User {
  id: number;
  name: string;
}

const users: User[] = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Olivia Thomas' },
  { id: 3, name: 'Max Harris' },
  { id: 4, name: 'Simon Moore' },
  { id: 5, name: 'Zoe Jackson' },
];

const StyledBadge = styled(Badge)<StyledBadgeProps>(({ theme, bgColor }) => ({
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

const calculateCompletedCounts = (data: any[]): CompletedCount[] => {
  const result: CompletedCount[] = [];

  // Create a set to store unique parents
  const parentNodes = new Set();
  // Loop through each node and identify the parents
  data.forEach((node) => {
    const parentHierarchy = node.hierarchy[0];
    const subChildParentHierarchy = node.hierarchy[1]?.trim() || ''; // Second-level hierarchy, with default value

    if (
      (parentHierarchy && !parentNodes.has(parentHierarchy)) ||
      !parentNodes.has(subChildParentHierarchy)
    ) {
      // Filter the immediate children of the parent
      const childNodes = data.filter(
        (child) => child.hierarchy[0] === parentHierarchy && child.hierarchy.length > 1
      );

      // Calculate completed count for immediate children
      const completedCount = childNodes.filter((child) => child.status === 'completed').length;

      // Filter the immediate children of the parent
      const immediateChildNodes: any = data.filter(
        (child) =>
          child.hierarchy[1]?.trim() === subChildParentHierarchy && child.hierarchy.length > 2
      );

      // Calculate completed count for immediate children
      const subChildCompletedCount = immediateChildNodes.filter(
        (child: any) => child.status === 'completed'
      ).length;

      // const totalCount = childNodes.length;

      result.push({
        parentHierarchy: parentHierarchy || '', // Ensure valid string value
        subChildParentHierarchy,
        completedCount,
        subChildCompletedCount,
        // totalCount,
      });

      // Mark this parent as processed
      parentNodes.add(parentHierarchy);
      if (subChildParentHierarchy) {
        parentNodes.add(subChildParentHierarchy);
      }
    }
  });

  return result;
};
// const calculateCompletedCounts = (data: any[]): CompletedCount[] => {
//   const result: CompletedCount[] = [];

//   // Create a set to store unique parents
//   const parentNodes = new Set();

//   // Loop through each node and identify the parents
//   data.forEach((node) => {
//     const parentHierarchy = node.hierarchy[0]; // Use the top-level element of the hierarchy as the parent\
//     if (!parentNodes.has(parentHierarchy)) {
//       // If we haven't processed this parent yet, calculate its counts
//       const childNodes = data.filter(
//         (child) => child.hierarchy[0] === parentHierarchy && child.hierarchy.length > 1
//       );
//       const completedCount = childNodes.filter((child) => child.status === 'completed').length;
//       // const totalCount = childNodes.length;

//       // Store the result for this parent
//       result.push({
//         parentHierarchy,
//         completedCount,
//         // totalCount,
//       });

//       // Mark this parent as processed
//       parentNodes.add(parentHierarchy);
//     }
//   });

//   return result;
// };

const defaultViewOptions: any = {
  taskAssignment: 'Task Assignment',
  responsesView: 'Responses',
  dateView: 'Dates',
  customView: 'Custom',
};

const getTreeDataPath: DataGridPremiumProps['getTreeDataPath'] = (row) => row.hierarchy;

const Page = () => {
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // ------------------------------------- Local storage --------------------------------------------------

  const mandatoryError = localStorage.getItem('mandatoryErrorRedirected');
  const [isMandatoryFieldError, setMandatoryFieldError] = useState<boolean>(
    mandatoryError ? JSON.parse(mandatoryError) : false
  );
  const [isMandatoryData, setMandatoryData] = React.useState<boolean>(
    mandatoryError ? JSON.parse(mandatoryError) : false
  );

  useEffect(() => {
    localStorage.setItem('mandatoryErrorRedirected', JSON.stringify(isMandatoryFieldError));
    if (isMandatoryFieldError === true) {
      setMandatoryData(true);
    }
  }, [isMandatoryFieldError]);

  const ticketID = localStorage.getItem('TicketID') || '';
  const [isTicketID, setTicketID] = useState<string>(ticketID);

  const workflowType = localStorage.getItem('workFlow') || '';
  const [isWorkflowType, setWorkflowType] = useState<string>(workflowType);

  useEffect(() => {
    if (isWorkflowType === 'Preventive Maintenance') {
      setWorkflowType('Preventive Maintenance');
    } else if (isWorkflowType === 'Corrective Maintenance') {
      setWorkflowType('Corrective Maintenance');
    } else if (isWorkflowType === 'Operational Visit') {
      setWorkflowType('Operational Visit');
    } else if (isWorkflowType === 'Site Assessment') {
      setWorkflowType('Site Assessment');
    } else if (isWorkflowType === 'SAR') {
      setWorkflowType('SAR');
    } else if (isWorkflowType === 'C&I Acceptance') {
      setWorkflowType('C&I Acceptance');
    } else if (isWorkflowType === 'PAC') {
      setWorkflowType('PAC');
    } else if (isWorkflowType === 'Backhaul Troubleshooting') {
      setWorkflowType('Backhaul Troubleshooting');
    } else if (isWorkflowType === 'Site Access Management') {
      setWorkflowType('Site Access Management');
    } else if (isWorkflowType === 'Performance Testing') {
      setWorkflowType('Performance Testing');
    } else if (isWorkflowType === 'Performance Check') {
      setWorkflowType('Performance Check');
    } else if (isWorkflowType === 'Asset Decommissioning') {
      setWorkflowType('Asset Decommissioning');
    } else if (isWorkflowType === 'Asset Audit') {
      setWorkflowType('Asset Audit');
    }
  }, [isWorkflowType]);

  // ------------------------------------- State Management --------------------------------------------------

  const [selectedOption, setSelectedOption] = useState('Completed');
  const [currentTab, setCurrentTab] = useState(0);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [isNotesSwitch, setNotesSwitch] = React.useState<boolean>(true);
  const [isCommentSwitch, setCommentSwitch] = React.useState<boolean>(false);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  //  const getTreeDataPath: DataGridPremiumProps['getTreeDataPath'] = (row) => row.hierarchy;
  // const [projectTaskAssign, setProjectTaskAssign] = React.useState(rowsAssignment);
  const defaultView = localStorage.getItem('defaultTicketView') || 'milestoneView';
  const initialSelectedView = defaultViewOptions[defaultView];
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null
  const [uploadFileStatus, setUploadFileStatus] = React.useState<boolean>(false);
  const [assigneeCount, setAssigneeCount] = React.useState<any | null>(null); // Start with null

  const [selectedBulkLocation, setSelectedBulkLocation] =
    React.useState<string>(initialSelectedView);
  const [isListView, setListView] = React.useState<boolean>(false);
  const [isBoardView, setBoardView] = React.useState<boolean>(false);
  const [isMilestoneView, setMilestoneView] = React.useState<boolean>(
    isMandatoryData ? false : true
  );
  const [isTaskAssignment, setTaskAssignment] = React.useState<boolean>(
    defaultView === 'taskAssignment'
  );
  const [isResponsesView, setResponsesView] = React.useState<boolean>(
    isMandatoryData ? true : false
  );
  const [toggleButtonOption, setToggleButtonOption] = useState<string | null>(
    defaultView ? null : 'Milestone'
  );
  const [isDateView, setDateView] = React.useState<boolean>(defaultView === 'dateView');
  const [completed, setCompleted] = useState<{
    [k: number]: boolean;
  }>({});
  const [activeStep, setActiveStep] = useState(0);
  const [isCustomView, setCustomView] = React.useState<boolean>(defaultView === 'customView');
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});
  const [open, setOpen] = useState(false);
  const [tabValue, setTabValue] = React.useState(0);
  const [openMediaDrawer, setOpenMediaDrawer] = React.useState<boolean>(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [itineraries, setItineraries] = useState<any[]>([]);
  const [tempOVticketsData, setTempOVticketsData] = useState(OVticketsData);
  const [dynamicItineraries, setDynamicItineraries] = useState<string[]>([]);

  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1368));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

  // Calculate completed child counts
  const completedPMTicketCountsArray = calculateCompletedCounts(PMticketsData);
  const completedOVTicketCountsArray = calculateCompletedCounts(tempOVticketsData);
  const completedADTicketCountsArray = calculateCompletedCounts(ADticketsData);
  const completedAATicketCountsArray = calculateCompletedCounts(AAticketsData);

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const handleClickMap = () => {
    setOpen(true);
  };

  const handleCloseMap = () => {
    setOpen(false);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    console.log('Close Drawer');
    setOpenMediaDrawer(false);
    setAnchorEl(null);
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any) => {
    if (typeof name !== 'string' || !name.trim()) {
      return ''; // Return an empty string if name is undefined or not a string
    }

    const nameParts = name.split(' ');
    return nameParts.map((part: any) => part.trim()[0]?.toUpperCase() || '').join('');
  };

  const openChipMenu = Boolean(anchorEl);

  const handleMenuItemClick = (option: string) => {
    setSelectedOption(option);
    handleClose();
  };

  const handleChange = (event: React.MouseEvent<HTMLElement>, newOption: string) => {
    setToggleButtonOption(newOption);
  };

  const DrawerOpen = () => {
    setOpenDrawer(true);
  };

  const DrawerClose = () => {
    setOpenDrawer(false);
    setOpenMediaDrawer(false);
  };

  const getCellClassName = (params: Params) => {
    const { id, field } = params;
    return editedCells[id] && editedCells[id][field] ? 'edited-cell' : '';
  };

  const handleSetDefaultView = () => {
    if (isTaskAssignment) {
      localStorage.setItem('defaultTicketView', 'taskAssignment');
      showSnackbar('success', 'Task Assignment view has been set as default.');
    } else if (isResponsesView) {
      localStorage.setItem('defaultTicketView', 'responsesView');
      showSnackbar('success', 'Bulk-update view has been set as default.');
    } else if (isDateView) {
      localStorage.setItem('defaultTicketView', 'dateView');
      showSnackbar('success', 'Dates view has been set as default.');
    } else if (isMilestoneView) {
      localStorage.setItem('defaultTicketView', 'listView');
      showSnackbar('success', 'List view has been set as default.');
    } else if (isCustomView) {
      localStorage.setItem('defaultTicketView', 'customView');
      showSnackbar('success', 'Custom view has been set as default.');
    }
  };

  const handleCustomViewClick = (newValue: any) => {
    if (newValue === 'Task Assignment') {
      setTaskAssignment(true);
      setMilestoneView(false);
      setDateView(false);
      setResponsesView(false);
      setListView(false);
      setBoardView(false);
      setToggleButtonOption(null);
    } else if (newValue === 'Responses') {
      setResponsesView(true);
      setTaskAssignment(false);
      setMilestoneView(false);
      setDateView(false);
      setListView(false);
      setBoardView(false);
      setToggleButtonOption(null);
    } else if (newValue === 'Dates') {
      setDateView(true);
      setTaskAssignment(false);
      setMilestoneView(false);
      setResponsesView(false);
      setListView(false);
      setBoardView(false);
      setToggleButtonOption(null);
    } else if (newValue === 'Custom') {
      DrawerOpen();
      setActiveStep(0);
      setCustomView(true);
      setDateView(false);
      setTaskAssignment(false);
      setMilestoneView(false);
      setResponsesView(false);
      setListView(false);
      setBoardView(false);
      setToggleButtonOption(null);
    }

    setSelectedBulkLocation(newValue ?? '');
  };

  // ----------------------------------------------- Light Gallery ------------------------------------------------------
  const lightGallery = useRef<any>(null);
  const [dynamicEl, setDynamicEl] = useState([]);

  // Function to update dynamicEl based on row.media
  const updateDynamicEl = (media: any) => {
    const updatedDynamicEl = media.map((item: any) => ({ src: item, thumb: item }));
    setDynamicEl(updatedDynamicEl);
  };

  const onInit = useCallback((detail: any) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);

  // --------------------------------------------------------------------------------------------------------------------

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

  const renderEditCell = (params: any) => {
    const fieldType = params.row.fieldType; // Assuming fieldType is in the row data

    if (loading) {
      return <Skeleton width={130} />;
    }

    switch (fieldType) {
      case 'AlphaAnumeric':
        return (
          <TextField
            value={params.value}
            onChange={(e) =>
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              })
            }
            fullWidth
          />
        );

      case 'Dropdown':
        return (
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
            <MenuItem value="-">-</MenuItem>
            <MenuItem value="Corrected">Corrected</MenuItem>
            <MenuItem value="Acceptable">Acceptable</MenuItem>
            <MenuItem value="Not Acceptable">Not Acceptable</MenuItem>
          </Select>
        );

      case 'Assignee Dropdown':
        return (
          <Autocomplete
            className="selectAssigneeAutocomplete"
            options={users}
            sx={{ width: '100%' }}
            getOptionLabel={(user) => user.name}
            value={assigneeCount || null}
            onChange={(event: any, newValue: any | null) => {
              setAssigneeCount(newValue);
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: newValue ? newValue.name : '',
              });
            }}
            isOptionEqualToValue={(option, value) => option.id === value?.id}
            renderOption={renderOption}
            renderInput={(params) => (
              <TextField
                {...params}
                InputProps={{
                  ...params.InputProps,
                  startAdornment: assigneeCount ? (
                    <Avatar
                      sx={{
                        width: 24,
                        height: 24,
                        backgroundColor:
                          avatarBackgroundColors.find((color) => color.id === assigneeCount.id)
                            ?.color || '#FFFFFF',
                      }}
                    >
                      {generateAvatarInitials(assigneeCount.name)}
                    </Avatar>
                  ) : null,
                }}
                placeholder="Select Assignee"
              />
            )}
          />
        );

      case 'Date':
        return (
          <DatePicker
            value={params.value ? new Date(params.value) : null}
            onChange={(newValue: any) => {
              if (newValue) {
                // Update the date (value field)
                params.api.setEditCellValue({
                  id: params.id,
                  field: 'value',
                  value: newValue,
                });
              }
            }}
            slots={{ textField: TextField }} // Use slots instead of renderInput
            slotProps={{
              textField: {
                fullWidth: true,
                autoFocus: true, // Ensure focus when editing starts
                placeholder: !params.value ? 'N/A' : '', // Set 'N/A' when no date is selected
              },
            }}
            //open // Ensures the picker opens automatically when editing starts
          />
        );

      case 'Date-Time':
        return (
          <DateTimePicker
            value={params.value ? new Date(params.value) : null}
            onChange={(newValue: any) => {
              if (newValue) {
                // Update the date (value field)
                params.api.setEditCellValue({
                  id: params.id,
                  field: 'value',
                  value: newValue,
                });

                // Extract and update the time field
                const timeString = newValue.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                });
                params.api.setEditCellValue({
                  id: params.id,
                  field: 'time',
                  value: timeString,
                });
              }
            }}
            slots={{ textField: TextField }} // Use slots instead of renderInput
            slotProps={{
              textField: {
                fullWidth: true,
                autoFocus: true, // Ensure focus when editing starts
                placeholder: !params.value ? 'N/A' : '', // Set 'N/A' when no date is selected
              },
            }}
            //open // Ensures the picker opens automatically when editing starts
          />
        );

      case 'Whole Number':
        return (
          <TextField
            type="number"
            value={params.value}
            onChange={(e) =>
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              })
            }
            fullWidth
          />
        );

      case 'Email':
        return (
          <TextField
            type="email"
            value={params.value}
            onChange={(e) =>
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              })
            }
            fullWidth
          />
        );

      case 'Decimal Number': // New case for decimal numbers
        return (
          <TextField
            type="number"
            value={params.value}
            onChange={(e) =>
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              })
            }
            inputProps={{ step: '0.01' }} // Allows decimal values
            fullWidth
          />
        );

      default:
        return (
          <TextField
            value={params.value}
            onChange={(e) =>
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              })
            }
            fullWidth
            autoFocus // Ensure focus when editing starts
          />
        );
    }
  };

  const renderCell = (params: any) => {
    // console.log('params', params);
    const time = params.row.value
      ? new Date(params.row.value).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      : params.row.time; // Fallback to the stored time

    // For "Assignee Dropdown" case
    if (params.row.fieldType === 'Assignee Dropdown' && params.value) {
      return (
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
        >
          <>
            <Avatar
              sx={{
                width: 24,
                height: 24,
                backgroundColor:
                  avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                  '#F9EBB2',
              }}
            >
              {generateAvatarInitials(params.value)}
            </Avatar>
            <Typography
              variant="body2"
              sx={{ fontWeight: 500 }}
            >
              {params.value}
            </Typography>
          </>
        </Stack>
      );
    }

    return (
      <>
        {loading ? (
          <Skeleton width={130} />
        ) : (
          <Typography
            variant="body2"
            color={
              (params.value === '-' || params.value === 'N/A') &&
              params.row.valueMandatory === false
                ? 'text.secondary'
                : (params.value === '-' || params.value === 'N/A') &&
                  params.row.valueMandatory === true &&
                  isMandatoryData === true
                ? 'error.main'
                : 'text.primary'
            }
            sx={{
              fontWeight:
                params.value === '-' || params.value === 'N/A'
                  ? isMandatoryData === true
                    ? 600
                    : 300
                  : 500,
            }}
          >
            {/* Display 'Select Value' if no value is present */}
            {/* Display 'N/A' if no Date | Date-Time type filed value is present */}
            {
              (params.value === '-' || params.value === 'N/A') &&
              params.row.valueMandatory === false
                ? 'Select Value'
                : (params.value === '-' || params.value === 'N/A') &&
                  params.row.valueMandatory === true
                ? 'Select Value *'
                : params.row.fieldType === 'Date' && params.value === 'N/A'
                ? params.value // Show 'N/A' if the field type is 'Date' and the value is 'N/A'
                : params.row.fieldType === 'Date' && params.value
                ? formatCustomCompleteDate(params.value, storedDateFormat) // Format the date if a valid date value is present
                : params.row.fieldType === 'Date-Time' && params.value === 'N/A'
                ? params.value
                : params.row.fieldType === 'Date-Time' && params.value
                ? `${formatCustomCompleteDate(params.value, storedDateFormat)} - ${formatCustomTime(
                    time,
                    storedTimeFormat
                  )}` // Format both date and time for 'Date-Time'
                : params.value // Default case, just return the value
            }
            {/* {params.value === '-'
              ? 'Select Value'
              : params.row.fieldType === 'Date'
              ? formatCustomCompleteDate(params.value, storedDateFormat) // Format date for 'Date' type
              : params.row.fieldType === 'Date-Time'
              ? `${formatCustomCompleteDate(params.value, storedDateFormat)} - ${formatCustomTime(
                  time, // Pass the extracted time for formatting
                  storedTimeFormat
                )}` // Format for 'Date-Time' type
              : params.value} */}
          </Typography>
        )}
      </>
    );
  };

  // ------------------------------------------------------------------------------------------

  const referenceDate = new Date(formatCustomCompleteDate('9/15/2024', storedDateFormat));
  const nextSevenDaysInitial = new Date(referenceDate.getTime() + 7 * 24 * 60 * 60 * 1000);
  const nextSevenDays = new Date(formatCustomCompleteDate(nextSevenDaysInitial, storedDateFormat));
  const isWithinNextSevenDays = (date: Date, referenceDate: Date, nextSevenDays: Date) => {
    return date >= referenceDate && date <= nextSevenDays;
  };

  const referenceThreeDate = new Date(formatCustomCompleteDate('9/19/2024', storedDateFormat));
  const nextThreeDaysInitial = new Date(referenceThreeDate.getTime() + 3 * 24 * 60 * 60 * 1000);
  const nextThreeDays = new Date(formatCustomCompleteDate(nextThreeDaysInitial, storedDateFormat));
  const isWithinNextThreeDays = (date: Date, referenceThreeDate: Date, nextThreeDays: Date) => {
    return date >= referenceThreeDate && date <= nextThreeDays;
  };

  const validateNumeric = (value: string) => !isNaN(Number(value));
  const validateYesNo = (value: string) => ['Yes', 'No'].includes(value);

  const validateDateFormat = (value: string) => {
    const regexMMDDYYYY = /^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/\d{4}$/;
    const regexDDMMYYYY = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
    return regexMMDDYYYY.test(value) || regexDDMMYYYY.test(value);
  };

  const dataGridStylesListView = {
    '& .edited-cell': {
      backgroundColor: '#EDFCF2',
    },
    '& .MuiDataGrid-row:hover .row-hover-icon': {
      opacity: 1, // Show the icon on row hover
    },
  };

  // --------------------------------- Add Itinerary Functionality---------------------------------------------------------

  // Function to add a new itinerary
  const addNewItinerary = (dynamicChildValue: any) => {
    const newId = tempOVticketsData.length; // Get new ID for the itinerary object
    // Create new itinerary children
    const itineraryKey = `${dynamicChildValue}`;

    const newItineraryObject = [
      {
        id: newId + 0,
        hierarchy: ['Itinerary', dynamicChildValue, 'Travel To'], // Dynamic child value
        value: 'New York',
        valueMandatory: false,
        videoCount: 0,
        imageCount: 0,
        documentCount: 0,
        audioCount: 0,
        status: 'completed',
        media: [],
        progress: '100',
        fieldType: 'Alphanumeric',
      },
      {
        id: newId + 1,
        hierarchy: ['Itinerary', dynamicChildValue, 'Travel From'], // Dynamic child value
        value: 'Los Angeles',
        valueMandatory: false,
        videoCount: 0,
        imageCount: 0,
        documentCount: 0,
        audioCount: 0,
        status: 'completed',
        media: [],
        progress: '100',
        fieldType: 'Alphanumeric',
      },
      {
        id: newId + 2,
        hierarchy: ['Itinerary', dynamicChildValue, 'Return Date'], // Dynamic child value
        value: '2024-09-20',
        valueMandatory: false,
        videoCount: 0,
        imageCount: 0,
        documentCount: 0,
        audioCount: 0,
        status: 'completed',
        media: [],
        progress: '100',
        fieldType: 'Date',
      },
    ];

    // Update the itineraries state
    setItineraries((prevItineraries) => [
      ...prevItineraries,
      {
        id: newId, // Single ID for the new itinerary
        hierarchy: [itineraryKey],
        //hierarchy: [`${dynamicChildValue}`], // Add custom ID to parent
        children: newItineraryObject,
      },
    ]);

    showSnackbar('success', 'Itinerary added successfully.');

    // Update tempOVticketsData with the new itinerary
    setTempOVticketsData((prevData) => [...prevData, ...newItineraryObject]);
    setDynamicItineraries((prev) => [...prev, itineraryKey]); // Add to dynamicItineraries
  };
  // Function to handle itinerary cloning
  const cloneItinerary = (groupingKey: any) => {
    const originalItinerary = itineraries.find(
      (itinerary) => itinerary.hierarchy[0] === groupingKey // Ensure groupingKey matches correctly
    );
    console.log('originalItinerary', originalItinerary);
    if (!originalItinerary) return;

    const newItineraryId = tempOVticketsData.length;
    console.log('newItineraryId', newItineraryId);
    const newGroupingKey = `${groupingKey} (Copy)`;

    // Clone the children with new IDs
    const clonedChildren = originalItinerary.children.map((child: any, index: number) => ({
      ...child,
      id: newItineraryId + index,
      hierarchy: child.hierarchy.map(
        (item: any) => (item === groupingKey ? newGroupingKey : item) // Update hierarchy with new groupingKey
      ),
    }));

    setItineraries((prevItineraries) => [
      ...prevItineraries,
      {
        id: newItineraryId,
        hierarchy: [newGroupingKey], // Use the new groupingKey for the clone
        children: clonedChildren,
      },
    ]);

    setTempOVticketsData((prevData) => [...prevData, ...clonedChildren]);
  };
  const deleteItinerary = (groupingKey: any) => {
    setItineraries((prevItineraries) =>
      prevItineraries.filter((itinerary) => itinerary.hierarchy[0] !== groupingKey)
    );

    setTempOVticketsData((prevData) =>
      prevData.filter((item) => !item.hierarchy.includes(groupingKey))
    );

    setDynamicItineraries((prevDynamic) => prevDynamic.filter((key) => key !== groupingKey));

    console.log(`Itinerary with key "${groupingKey}" deleted.`);
  };
  const handleSaveCallback = (updatedItineraries: any[]) => {
    console.log('updatedItineraries', updatedItineraries);
    console.log('TempOVticketsData', tempOVticketsData);

    setTempOVticketsData((prevData) =>
      prevData.map((itinerary) => {
        // Check if there’s a matching updated itinerary containing a child with the same ID as `itinerary`
        const updatedItinerary = updatedItineraries.find((updated) =>
          updated.children.some((child: any) => child.id === itinerary.id)
        );
        if (updatedItinerary) {
          // Find the updated child that matches the current itinerary item
          const updatedChild = updatedItinerary.children.find(
            (child: any) => child.id === itinerary.id
          );
          // Replace the itinerary item with the updated child if a match is found
          return updatedChild ? updatedChild : itinerary;
        }

        // If no match is found, return the original itinerary item
        return itinerary;
      })
    );
  };
  useEffect(() => {
    const updatedDynamicItineraries = itineraries.map((itinerary) => itinerary.hierarchy[0]);
    setDynamicItineraries(updatedDynamicItineraries);
  }, [itineraries]);
  // -------------------------------------------------------------------------------------------------

  const PMgroupingColDef: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Task',
    minWidth: 750,
    flex: 0.3,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
        isTreeWithQuestions={true}
        isCommentSwitch={isCommentSwitch}
        isNotesSwitch={isNotesSwitch}
        setCurrentQuestionIndex={setCurrentQuestionIndex}
        setTabValue={setTabValue}
        setDrawerOpen={setOpenMediaDrawer}
        TaskDetailsDialog={TaskDetailsDialog}
        fontWeight1={500}
        completedCountsArray={completedPMTicketCountsArray}
        isCommentsShow={true}
        lightGallery={lightGallery}
        updateDynamicEl={updateDynamicEl}
      />
    ),
    // renderCell: (params) => <CustomGridTreeDataGroupingCell {...params} />,
  };
  const OVgroupingColDef: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Task',
    minWidth: 750,
    flex: 0.3,
    renderCell: (params) => {
      return (
        <CustomGridTreeDataGroupingCell
          {...params}
          isTreeWithQuestions={true}
          isItinerary={params.formattedValue === 'Itinerary'}
          // isCommentSwitch={isCommentSwitch}
          // isNotesSwitch={isNotesSwitch}
          setCurrentQuestionIndex={setCurrentQuestionIndex}
          setTabValue={setTabValue}
          setDrawerOpen={setOpenMediaDrawer}
          TaskDetailsDialog={TaskDetailsDialog}
          fontWeight1={500}
          completedCountsArray={completedOVTicketCountsArray}
          isCommentsShow={true}
          itineraries={itineraries}
          addNewItinerary={addNewItinerary}
          cloneItinerary={cloneItinerary}
          deleteItinerary={deleteItinerary}
          dynamicItineraries={dynamicItineraries}
          setItineraries={setItineraries}
          handleSaveCallback={handleSaveCallback}
          lightGallery={lightGallery}
          updateDynamicEl={updateDynamicEl}
        />
      );
    },
  };
  const ADgroupingColDef: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Task',
    minWidth: 750,
    flex: 0.3,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
        isTreeWithQuestions={true}
        isCommentSwitch={isCommentSwitch}
        isNotesSwitch={isNotesSwitch}
        setCurrentQuestionIndex={setCurrentQuestionIndex}
        setTabValue={setTabValue}
        setDrawerOpen={setOpenMediaDrawer}
        TaskDetailsDialog={TaskDetailsDialog}
        fontWeight1={500}
        completedCountsArray={completedADTicketCountsArray}
        isCommentsShow={true}
        lightGallery={lightGallery}
        updateDynamicEl={updateDynamicEl}
      />
    ),
  };

  const AAgroupingColDef: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Part Name',
    minWidth: laptopSize ? 530 : 350,
    flex: 0.3,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
        isTreeWithQuestions={true}
        isCommentSwitch={isCommentSwitch}
        isNotesSwitch={isNotesSwitch}
        setCurrentQuestionIndex={setCurrentQuestionIndex}
        setTabValue={setTabValue}
        setDrawerOpen={setOpenMediaDrawer}
        TaskDetailsDialog={TaskDetailsDialog}
        fontWeight1={500}
        completedCountsArray={completedADTicketCountsArray}
        isCommentsShow={true}
        showCheckBox={true}
        lightGallery={lightGallery}
        updateDynamicEl={updateDynamicEl}
      />
    ),
  };

  // --- Preventive Maintenance Default Columns ----------------------------------------

  const PMTreeColumns: GridColDef[] = [
    {
      field: 'value',
      headerName: 'Value',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                VALUE
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'optionChoice',
      headerName: 'Option Choice',
      minWidth: 160,
      flex: 0.1,
      display: 'flex',
      editable: true,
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
                OPTION CHOICE
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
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
          <MenuItem value="-">-</MenuItem>
          <MenuItem value="Corrected">Corrected</MenuItem>
          <MenuItem value="Acceptable">Acceptable</MenuItem>
          <MenuItem value="Not Acceptable">Not Acceptable</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <Typography
              variant="body2"
              color={
                params.value === '-' && params.row.optionChoiceMandatory === false
                  ? 'text.secondary'
                  : params.value === '-' &&
                    params.row.optionChoiceMandatory === true &&
                    isMandatoryData === true
                  ? 'error.main'
                  : 'text.primary'
              }
              sx={{
                fontWeight: params.value === '-' ? (isMandatoryData === true ? 600 : 300) : 500,
              }}
            >
              {params.value === '-' && params.row.optionChoiceMandatory === false
                ? 'Select Option'
                : params.value === '-' && params.row.optionChoiceMandatory === true
                ? 'Select Option *'
                : params.value}
            </Typography>
          )}
        </>
      ),
    },

    {
      field: 'lastUpdated',
      headerName: 'Last Updated',
      minWidth: 140,
      flex: 0.5,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading && isLoading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={130}
            />
          ) : (
            <>
              {Array.isArray(params.value) && params.value.length > 1 ? (
                <AvatarGroup
                  max={3}
                  sx={{
                    '& .MuiAvatarGroup-avatar': {
                      height: 25,
                      width: 25,
                    },
                  }}
                >
                  {params.value.map((user: any, index: number) => (
                    <Tooltip
                      key={index}
                      title={user}
                    >
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor: index == 0 ? '#fff68f' : '#fbd4f2',
                        }}
                        {...stringAvatar(user)}
                      />
                    </Tooltip>
                  ))}
                </AvatarGroup>
              ) : (
                Array.isArray(params.value) &&
                params.value.map((user: any, index: number) => (
                  <Box key={index}>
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
                          backgroundColor: user == 'David Taylor' ? '#fff68f' : '#fbd4f2',
                        }}
                        {...stringAvatar(user)}
                      />
                      {user}
                    </Stack>
                  </Box>
                ))
              )}
            </>
          )}
        </>
      ),
    },
    {
      field: 'tags',
      headerName: 'Tags',
      minWidth: 200,
      flex: 0.5,
      display: 'flex',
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
                TAGS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params) => {
        const tags = params.value;

        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <>
                {Array.isArray(tags) &&
                  tags.slice(0, 2).map((tag: string, index: number) => (
                    <Tooltip
                      key={index}
                      title={tag}
                    >
                      <Chip
                        label={tag}
                        sx={{
                          marginRight: '4px',
                          height: '25px',
                          fontSize: '12px',
                        }}
                      />
                    </Tooltip>
                  ))}
                {Array.isArray(tags) && tags.length > 2 && (
                  <Tooltip
                    title={
                      <Stack>
                        {tags.slice(2).map((tag, index) => (
                          <Typography
                            key={index}
                            variant="body2"
                          >
                            {tag}
                          </Typography>
                        ))}
                      </Stack>
                    }
                  >
                    <Chip
                      label={`+${tags.length - 2}`}
                      sx={{
                        marginRight: '4px',
                        height: '25px',
                        fontSize: '12px',
                      }}
                    />
                  </Tooltip>
                )}
              </>
            )}
          </>
        );
      },
    },
  ];

  // --- Operational Visit Default Columns ----------------------------------------

  const OVTreeColumns: GridColDef[] = [
    {
      field: 'value',
      headerName: 'Value',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                VALUE
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
  ];

  // --- Asset Decommissioning Default Columns ----------------------------------------

  const ADTreeColumns: GridColDef[] = [
    {
      field: 'value',
      headerName: 'Value',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                VALUE
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
  ];

  // --- Asset Audit Default Columns ----------------------------------------

  const AATreeColumns: GridColDef[] = [
    {
      field: 'partNumber',
      headerName: 'Part No.',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                PART#
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'serialNumber',
      headerName: 'Serial No.',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                SERIAL#
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'manufacturer',
      headerName: 'Manufacturer',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                MANUFACTURER
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'treeStatus',
      headerName: 'Status',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                STATUS
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'domain',
      headerName: 'Domain',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                DOMAIN
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
  ];

  const DefaultGroupingColDef = (): DataGridPremiumProps['groupingColDef'] => {
    switch (isWorkflowType) {
      case 'Preventive Maintenance':
        return PMgroupingColDef;
      case 'Operational Visit':
        return OVgroupingColDef;
      case 'Asset Decommissioning':
        return ADgroupingColDef;
      case 'Asset Audit':
        return AAgroupingColDef;
      default:
        return PMgroupingColDef;
    }
  };

  const DefaultTreeColumns = (): GridColDef[] => {
    switch (isWorkflowType) {
      case 'Preventive Maintenance':
        return PMTreeColumns;
      case 'Operational Visit':
        return OVTreeColumns;
      case 'Asset Decommissioning':
        return ADTreeColumns;
      case 'Asset Audit':
        return AATreeColumns;
      default:
        return PMTreeColumns;
    }
  };

  const DefaultTreeRows = () => {
    switch (isWorkflowType) {
      case 'Preventive Maintenance':
        return PMticketsData;
      case 'Operational Visit':
        //   return OVticketsData;
        return tempOVticketsData;
      case 'Asset Decommissioning':
        return ADticketsData;
      case 'Asset Audit':
        return AAticketsData;
      default:
        return PMticketsData;
    }
  };

  // -------------------------------------------- BULK UPDATE -------------------------------------------

  const groupingColDefPMBulkUpdate: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Task',
    minWidth: 400,
    flex: 0.8,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
        isEditableTree={true}
        fontWeight1={500}
        isExpandedAll={isMandatoryFieldError}
      />
    ),
    //renderCell: (params) => <BulkUpdateTreeDataGroupingCell {...params} />,
  };

  const groupingColDefOVBulkUpdate: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Task',
    minWidth: 400,
    flex: 0.8,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
        isEditableTree={true}
        fontWeight1={500}
        isExpandedAll={isMandatoryFieldError}
        isItinerary={params.formattedValue === 'Itinerary'}
        itineraries={itineraries}
        addNewItinerary={addNewItinerary}
      />
    ),
  };

  const groupingColDefADBulkUpdate: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Task',
    minWidth: 400,
    flex: 0.8,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
        isEditableTree={true}
        fontWeight1={500}
        isExpandedAll={isMandatoryFieldError}
      />
    ),
  };

  const groupingColDefAABulkUpdate: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Part Name',
    minWidth: 400,
    flex: 0.8,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
        isEditableTree={true}
        fontWeight1={500}
        isExpandedAll={isMandatoryFieldError}
      />
    ),
  };

  // --- Preventive Maintenance Bulk Update Columns ----------------------------------------

  const PMBulkUpdateColumns: GridColDef[] = [
    {
      field: 'value',
      headerName: 'Value',
      minWidth: 220,
      flex: 0.1,
      display: 'flex',
      editable: true,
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
                VALUE
              </Typography>
            )}
          </>
        );
      },

      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'optionChoice',
      headerName: 'Option Choice',
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      editable: true,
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
                OPTION CHOICE
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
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
          <MenuItem value="-">-</MenuItem>
          <MenuItem value="Corrected">Corrected</MenuItem>
          <MenuItem value="Acceptable">Acceptable</MenuItem>
          <MenuItem value="Not Acceptable">Not Acceptable</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <Typography
              variant="body2"
              color={
                params.value === '-' && params.row.optionChoiceMandatory === false
                  ? 'text.secondary'
                  : params.value === '-' &&
                    params.row.optionChoiceMandatory === true &&
                    isMandatoryData === true
                  ? 'error.main'
                  : 'text.primary'
              }
              sx={{
                fontWeight: params.value === '-' ? (isMandatoryData === true ? 600 : 300) : 500,
              }}
            >
              {params.value === '-' && params.row.optionChoiceMandatory === false
                ? 'Select Option'
                : params.value === '-' && params.row.optionChoiceMandatory === true
                ? 'Select Option *'
                : params.value}
            </Typography>
          )}
        </>
      ),
    },
    {
      field: 'tags',
      headerName: 'Tags',
      minWidth: 240,
      flex: 0.5,
      display: 'flex',
      editable: true,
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
                TAGS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'comments',
      headerName: 'Notes',
      minWidth: 500,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                NOTES
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <>
              <Typography
                variant="body2"
                sx={{
                  maxWidth: '100%',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                }}
              >
                {params.value && params.value.length > 54 ? (
                  <Tooltip title={params.value}>{params.value}</Tooltip>
                ) : (
                  params.value
                )}
              </Typography>
            </>
          )}
        </>
      ),
    },
    {
      field: 'media',
      headerName: 'Media',
      minWidth: 140,
      flex: 0.1,
      display: 'flex',
      editable: false,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                MEDIA
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        const { rowNode, value, row } = params;
        if (rowNode.depth === 0) {
          return null;
        }
        const totalFiles =
          params.row.imageCount +
          params.row.videoCount +
          params.row.documentCount +
          params.row.audioCount;
        return (
          <>
            {loading ? (
              <Skeleton width={80} />
            ) : (
              <>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent={'flex-start'}
                  sx={{
                    width: '100%',
                    cursor: 'pointer',
                    color: 'text.primary',
                    textDecoration: 'none',
                    fontWeight: '500',
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  }}
                  onClick={() => {
                    setTabValue(1);
                    TaskDetailsDialog.handleOpen();
                  }}
                >
                  <Typography variant="body2">
                    {totalFiles === 1 ? '1 File' : totalFiles > 1 ? `${totalFiles} Files` : '-'}
                  </Typography>
                </Stack>
                {/* <Stack
                  direction="row"
                  alignItems="center"
                  gap={1}
                >
                  {params.row.media.slice(0, 1).map((item: any, index: any) => (
                    <Stack
                      key={index}
                      direction="row"
                      onClick={() => handleGalleryOpen(index)}
                      style={{ cursor: 'pointer' }}
                      sx={{
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                        borderRadius: '10px',
                        width: '45px',
                        height: '40px',
                        justifyContent: 'center',
                        justifyItems: 'center',
                      }}
                    >
                      <img
                        src={item}
                        style={{
                          maxHeight: '40px',
                          maxWidth: '45px',
                          borderRadius: '5px',
                          border: 'solid 1px #c9ccd0',
                        }}
                        alt="Centered Image"
                      />
                    </Stack>
                  ))}

                  {params.row.media.length > 1 && (
                    <Stack
                      direction="row"
                      onClick={() => handleGalleryOpen(1)}
                      style={{ cursor: 'pointer' }}
                      alignItems="center"
                      sx={{
                        // backgroundColor: (theme) =>
                        //   theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(${params.row.media[1]})`,
                        backgroundSize: 'cover',
                        backgroundBlendMode: 'darken',
                        backdropFilter: 'blur(20px)',
                        padding: '0px',
                        borderRadius: '5px',
                        border: 'solid 1px #c9ccd0',
                        width: '45px',
                        height: '40px',
                        justifyContent: 'center',
                        justifyItems: 'center',
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ color: 'white' }}
                      >
                        +{params.row.media.length - 1}
                      </Typography>
                    </Stack>
                  )}
                </Stack>
                <LightGallery
                  key={params.row.id} // Key ensures component re-renders if necessary
                  onInit={onInit}
                  addClass="lightGallery-Wrapper"
                  dynamic={true}
                  plugins={[lgZoom, lgThumbnail]}
                  dynamicEl={params.row.media.map((item: any) => ({ src: item, thumb: item }))}
                /> */}
              </>
            )}
          </>
        );
      },
    },
  ];

  // --- Operational Visit Bulk Update Columns ----------------------------------------

  const OVBulkUpdateColumns: GridColDef[] = [
    {
      field: 'value',
      headerName: 'Value',
      minWidth: 220,
      flex: 0.1,
      display: 'flex',
      editable: true,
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
                VALUE
              </Typography>
            )}
          </>
        );
      },

      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'media',
      headerName: 'Media',
      minWidth: 140,
      flex: 0.1,
      display: 'flex',
      editable: false,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                MEDIA
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        const { rowNode, value, row } = params;
        if (rowNode.depth === 0 || rowNode.type === 'group') {
          return null;
        }
        return (
          <>
            {loading ? (
              <Skeleton width={80} />
            ) : (
              <>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent={'flex-start'}
                  sx={{
                    width: '100%',
                    cursor: 'pointer',
                    color: 'text.primary',
                    textDecoration: 'none',
                    fontWeight: '500',
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  }}
                  onClick={() => {
                    setTabValue(1);
                    TaskDetailsDialog.handleOpen();
                  }}
                >
                  <Typography variant="body2">
                    {params.row.imageCount +
                      params.row.videoCount +
                      params.row.documentCount +
                      params.row.audioCount}
                  </Typography>
                </Stack>
              </>
            )}
          </>
        );
      },
    },
  ];

  // --- Asset Decommissioning Bulk Update Columns ----------------------------------------

  const ADBulkUpdateColumns: GridColDef[] = [
    {
      field: 'value',
      headerName: 'Value',
      minWidth: 220,
      flex: 0.1,
      display: 'flex',
      editable: true,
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
                VALUE
              </Typography>
            )}
          </>
        );
      },

      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'comments',
      headerName: 'Notes',
      minWidth: 500,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                NOTES
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <>
              <Typography
                variant="body2"
                sx={{
                  maxWidth: '100%',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                }}
              >
                {params.value && params.value.length > 54 ? (
                  <Tooltip title={params.value}>{params.value}</Tooltip>
                ) : (
                  params.value
                )}
              </Typography>
            </>
          )}
        </>
      ),
    },
    {
      field: 'media',
      headerName: 'Media',
      minWidth: 140,
      flex: 0.1,
      display: 'flex',
      editable: false,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                MEDIA
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        const { rowNode, value, row } = params;
        if (rowNode.depth === 0) {
          return null;
        }
        return (
          <>
            {loading ? (
              <Skeleton width={80} />
            ) : (
              <>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent={'flex-start'}
                  sx={{
                    width: '100%',
                    cursor: 'pointer',
                    color: 'text.primary',
                    textDecoration: 'none',
                    fontWeight: '500',
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  }}
                  onClick={() => {
                    setTabValue(1);
                    TaskDetailsDialog.handleOpen();
                  }}
                >
                  <Typography variant="body2">
                    {params.row.imageCount +
                      params.row.videoCount +
                      params.row.documentCount +
                      params.row.audioCount}
                  </Typography>
                </Stack>
              </>
            )}
          </>
        );
      },
    },
  ];

  // --- Asset Audit Bulk Update Columns ----------------------------------------

  const AABulkUpdateColumns: GridColDef[] = [
    {
      field: 'partNumber',
      headerName: 'Part No.',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                PART#
              </Typography>
            )}
          </>
        );
      },

      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'serialNumber',
      headerName: 'Serial No.',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                SERIAL#
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'manufacturer',
      headerName: 'Manufacturer',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                MANUFACTURER
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'treeStatus',
      headerName: 'Status',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                STATUS
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'domain',
      headerName: 'Domain',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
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
                DOMAIN
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
  ];

  const BulkGroupingColDef = (): DataGridPremiumProps['groupingColDef'] => {
    switch (isWorkflowType) {
      case 'Preventive Maintenance':
        return groupingColDefPMBulkUpdate;
      case 'Operational Visit':
        return groupingColDefOVBulkUpdate;
      case 'Asset Decommissioning':
        return groupingColDefADBulkUpdate;
      case 'Asset Audit':
        return groupingColDefAABulkUpdate;
      default:
        return groupingColDefPMBulkUpdate;
    }
  };

  const BulkTreeRows = () => {
    switch (isWorkflowType) {
      case 'Preventive Maintenance':
        return PMticketsData;
      case 'Operational Visit':
        //  return OVticketsData;
        return tempOVticketsData;
      case 'Asset Decommissioning':
        return ADticketsData;
      case 'Asset Audit':
        return AAticketsData;
      default:
        return PMticketsData;
    }
  };

  const BulkTreeColumns = (): GridColDef[] => {
    switch (isWorkflowType) {
      case 'Preventive Maintenance':
        return PMBulkUpdateColumns;
      case 'Operational Visit':
        return OVBulkUpdateColumns;
      case 'Asset Decommissioning':
        return ADBulkUpdateColumns;
      case 'Asset Audit':
        return AABulkUpdateColumns;
      default:
        return PMBulkUpdateColumns;
    }
  };

  //<Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
  useEffect(() => {
    const initialColors = DefaultTreeRows().map((row: any, index: number) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.tickets.index}
                    variant="h2"
                    onClick={() => {
                      // Remove the item from localStorage before navigating
                      localStorage.removeItem('mandatoryErrorRedirected');
                    }}
                  >
                    Tickets
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 500,
                    }}
                  >
                    {isTicketID}
                  </Link>
                </Breadcrumbs>
                <FavIcon />
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, isCommentSwitch, openMediaDrawer, setOpenMediaDrawer, isTicketID]);

  return (
    <>
      <Stack>
        <Grid
          container
          spacing={2}
        >
          <Grid
            lg={12}
            md={12}
            xl={12}
            sm={12}
          >
            <Card>
              <div style={{ height: 'calc(100vh - 127px)' }}>
                {isMilestoneView && (
                  <StyledDataGrid
                    treeData
                    className="editableDrawerTables"
                    getTreeDataPath={getTreeDataPath}
                    rows={DefaultTreeRows()}
                    columns={DefaultTreeColumns()}
                    groupingColDef={DefaultGroupingColDef()}
                    getRowId={(row: any) => row.id}
                    density={density}
                    onDensityChange={(newDensity) => setDensity(newDensity)}
                    sx={dataGridStylesListView}
                    pagination
                    hideFooter={true}
                    initialState={{
                      pagination: {
                        paginationModel: {
                          pageSize: 100,
                        },
                      },
                      columns: {
                        columnVisibilityModel: {
                          tags: false,
                          lastUpdated: false,
                        },
                      },
                    }}
                    onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                      if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                        event.defaultMuiPrevented = true;
                      }
                    }}
                    isGroupExpandedByDefault={(node: any) => {
                      if (typeof node.groupingKey === 'string') {
                        return node.groupingKey.includes('Itinerary'); // Expand nodes with 'Itinerary' in groupingKey by default
                      }
                      return false;
                    }}
                    disableVirtualization
                    disableColumnFilter
                    disableColumnSelector
                    // getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                    pageSizeOptions={[25, 50, 100]}
                    checkboxSelection={false}
                    disableRowSelectionOnClick
                    disableAggregation
                    disableRowGrouping
                    slots={{
                      toolbar: CustomToolbar,
                      noRowsOverlay: CustomNoRowsOverlay,
                      noResultsOverlay: CustomNoResultOverlay,
                    }}
                    slotProps={{
                      toolbar: {
                        loadingState: loading,
                        showCustomFilterButton: isWorkflowType === 'Asset Audit' ? true : false,
                        showFilterButton: isWorkflowType === 'Asset Audit' ? true : false,
                        showCreateButton: isWorkflowType === 'Asset Audit' ? true : false,
                        showTrashButton: false,
                        buttonText: 'Create',
                        showCustomMenuAutoComplete: false,
                        showEllipsisButton: false,
                        showEllipsisMenuButton: false,
                        showExportButton: true,
                        showEllipsisButtonNoCheck: false,
                        menuItemsNoCheck: [
                          {
                            text: 'Set as default view',
                            onClick: handleSetDefaultView,
                          },
                        ],
                        // toolbarSwitchView: (
                        //   <Stack
                        //     mx={1}
                        //     direction="row"
                        //     alignItems="center"
                        //     spacing={2}
                        //   >
                        //     <CustomMenuButton
                        //       buttonText="Actions"
                        //       endIcon={faAngleDown}
                        //       buttonColor="primary"
                        //       buttonVariant="outlined"
                        //       menuIconColor="action"
                        //       menuItems={[
                        //         {
                        //           title: 'Expand All',

                        //           onClick: () => {
                        //             console.log(isNotesSwitch);
                        //           },
                        //         },
                        //         {
                        //           title: 'Collapse All',
                        //           onClick: handleClose,
                        //         },
                        //       ]}
                        //     />
                        //   </Stack>
                        // ),
                        menuItems: [
                          {
                            text: 'Change Status',
                            onClick: handleClose,
                          },
                          {
                            text: 'Change Due Date',
                            onClick: handleClose,
                          },
                        ],
                        showCustomMenuButton2: isWorkflowType === 'Asset Audit' ? false : true,
                        customMenuButtonProps2: {
                          endIcon: faChevronDown,
                          buttonColor: 'primary',
                          buttonText: 'Default View',
                          buttonVariant: 'outlined',
                          menuItems: [
                            {
                              title: 'Default View',
                              onClick: () => {
                                handleClose();
                                setMilestoneView(true);
                                setResponsesView(false);
                              },
                            },
                            {
                              title: 'Bulk Update',
                              onClick: () => {
                                handleClose();
                                setMilestoneView(false);
                                setResponsesView(true);
                              },
                            },
                          ],
                        },
                        showCustomIconButtons: isWorkflowType === 'Asset Audit' ? false : true,
                        customIconButtons:
                          isWorkflowType !== 'Operational Visit'
                            ? [
                                <Stack
                                  alignItems="center"
                                  direction="row"
                                  flexWrap="wrap"
                                  ml={1}
                                  key={0}
                                >
                                  <FormControlLabel
                                    value="start"
                                    sx={{
                                      '&.MuiFormControlLabel-root': {
                                        marginLeft: 0,
                                        '& .MuiTypography-root': {
                                          fontSize: '14px',
                                          fontWeight: 600,
                                        },
                                      },
                                    }}
                                    control={
                                      <Switch
                                        checked={isCommentSwitch}
                                        onClick={() => {
                                          console.log('Switch Previous value:', isNotesSwitch);
                                          setCommentSwitch(!isCommentSwitch);
                                          console.log('Switch (after setState):', !isNotesSwitch);
                                        }}
                                        size="medium"
                                        sx={{
                                          marginX: '4px',
                                          '&.MuiSwitch-root': {
                                            height: '40px !important',
                                            width: '60px !important',
                                          },
                                          '& .MuiSwitch-track': {
                                            borderRadius: '12px',
                                          },
                                          '& .MuiSwitch-thumb': {
                                            marginLeft: '-4px',
                                            marginBottom: '2px',
                                            height: '20px',
                                            width: '20px',
                                          },
                                        }}
                                        color="primary"
                                      />
                                    }
                                    label={isCommentSwitch ? 'Hide Notes' : 'Show Notes'}
                                    labelPlacement="start"
                                  />
                                </Stack>,
                              ]
                            : [],
                        RowSelectionModel: rowSelectionModel,
                        showDensitySelector: false,
                        showColumnsButton: false,
                      },
                      columnsPanel: {
                        sx: {
                          [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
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
                )}
                {isResponsesView && (
                  <StyledDataGrid
                    treeData
                    getTreeDataPath={getTreeDataPath}
                    groupingColDef={BulkGroupingColDef()}
                    rows={BulkTreeRows()}
                    columns={BulkTreeColumns()}
                    density={density}
                    onDensityChange={(newDensity) => setDensity(newDensity)}
                    className="editableDrawerTables multiple-headers"
                    sx={dataGridStylesListView}
                    pagination
                    hideFooter={true}
                    initialState={{
                      pagination: {
                        paginationModel: {
                          pageSize: 100,
                        },
                      },
                      columns: {
                        columnVisibilityModel: {
                          tags: false,
                        },
                      },
                      pinnedColumns: {
                        left: [(groupingColDefPMBulkUpdate.leafField = 'Task')],
                      },
                    }}
                    disableVirtualization
                    cellSelection
                    pageSizeOptions={[25, 50, 100]}
                    checkboxSelection={false}
                    disableRowSelectionOnClick
                    disableAggregation
                    disableRowGrouping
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
                        anchorEl: filterButtonEl,
                      },
                      toolbar: {
                        setFilterButtonEl,
                        setFilterActive,
                        showFilterButton: false,
                        loadingState: loading,
                        showCreateButton: false,
                        showTrashButton: false,
                        buttonText: 'Create',
                        showCustomMenuAutoComplete: false,
                        showEllipsisMenuButton: false,
                        showEllipsisButton: false,
                        showCustomIconButtons: false,
                        customIconButtons: [
                          <Stack
                            alignItems="center"
                            direction="row"
                            flexWrap="wrap"
                            spacing={2}
                            ml={1}
                            key={0}
                          >
                            <FormControlLabel
                              value="start"
                              sx={{
                                '&.MuiFormControlLabel-root': {
                                  marginLeft: 0,
                                  '& .MuiTypography-root': {
                                    fontSize: '14px',
                                    fontWeight: 600,
                                  },
                                },
                              }}
                              control={
                                <Switch
                                  size="medium"
                                  sx={{
                                    marginX: '4px',
                                    '&.MuiSwitch-root': {
                                      height: '40px !important',
                                      width: '60px !important',
                                    },
                                    '& .MuiSwitch-track': {
                                      borderRadius: '12px',
                                    },
                                    '& .MuiSwitch-thumb': {
                                      marginLeft: '-4px',
                                      marginBottom: '2px',
                                      height: '20px',
                                      width: '20px',
                                    },
                                  }}
                                  defaultChecked
                                />
                              }
                              label="Autosave"
                              labelPlacement="start"
                            />
                            <Typography variant="caption">5 min ago</Typography>
                          </Stack>,
                        ],
                        menuItems: [
                          {
                            text: 'Change Status',
                            onClick: handleClose,
                          },
                          {
                            text: 'Change Due Date',
                            onClick: handleClose,
                          },
                        ],
                        showCustomMenuButton2: true,
                        customMenuButtonProps2: {
                          endIcon: faChevronDown,
                          buttonColor: 'primary',
                          buttonText: 'Bulk Update',
                          buttonVariant: 'outlined',
                          menuItems: [
                            {
                              title: 'Default View',
                              onClick: () => {
                                handleClose();
                                setMilestoneView(true);
                                setResponsesView(false);
                                setToggleButtonOption(null);
                              },
                            },
                            {
                              title: 'Bulk Update',
                              onClick: () => {
                                handleClose();
                                setResponsesView(true);
                                setMilestoneView(false);
                              },
                            },
                          ],
                        },
                        showExportButton: false,
                        showDensitySelector: false,
                        showColumnsButton: true,
                        RowSelectionModel: rowSelectionModel,
                      },
                      columnsPanel: {
                        sx: {
                          [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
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
                )}
              </div>
            </Card>
          </Grid>
        </Grid>
      </Stack>
      <TaskDetailsDrawer
        onClose={TaskDetailsDialog.handleClose}
        open={TaskDetailsDialog.open}
        tabValue={tabValue}
        currentQuestionIndex={currentQuestionIndex}
      />
      <CustomDrawer
        isOpen={openMediaDrawer}
        onClose={handleClose}
        title={
          isWorkflowType === 'Preventive Maintenance'
            ? 'Cabinet'
            : isWorkflowType === 'Operational Visit'
            ? 'Trip Details'
            : isWorkflowType === 'Asset Decommissioning'
            ? 'Decommissioning'
            : 'Tickets Detail'
        }
        subTitle={
          isWorkflowType === 'Preventive Maintenance'
            ? 'Fan Unit operational test'
            : isWorkflowType === 'Operational Visit'
            ? 'Trip Start Mileage (KM)'
            : isWorkflowType === 'Asset Decommissioning'
            ? 'Reason for Decommissioning'
            : 'subTitle'
        }
        contentPadding={1}
        drawerWidth={'30vw'}
        actionButton={
          <Stack
            direction="row"
            alignItems="center"
            gap={1}
          >
            <Button
              variant="text"
              color="inherit"
              onClick={() => {
                handleClose();
                handleFilesRemoveAll();
                setUploadFileStatus(false);
              }}
            >
              {uploadFileStatus ? 'Discard' : 'Cancel'}
            </Button>
            <Button
              disabled={!uploadFileStatus}
              variant="contained"
              onClick={() => {
                handleClose();
                handleFilesRemoveAll();
                setUploadFileStatus(false);
                showSnackbar('success', 'Uploaded file(s) have been saved successfully');
              }}
            >
              Save
            </Button>
          </Stack>
        }
        content={
          <Stack p={1}>
            <FileDropzone
              accept={{ 'image/*, document/*': [] }}
              caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
              files={files}
              onDrop={handleFilesDrop}
              onRemove={handleFileRemove}
              onRemoveAll={handleFilesRemoveAll}
              onUpload={() => {
                setUploadFileStatus(true);
                showSnackbar('success', 'File(s) uploaded successfully');
              }}
            />
          </Stack>
        }
      />
      <LightGallery
        onInit={onInit}
        addClass="lightGallery-Wrapper"
        dynamic={true}
        plugins={[lgZoom, lgThumbnail]}
        dynamicEl={dynamicEl}
      />
    </>
  );
};

export default Page;

{
  /* <Grid
            lg={2.5}
            md={2.5}
            xl={2.5}
            sm={2.5}
          >
            <Card sx={{ width: '100%', padding: '0px !important', height: 'calc(100vh - 127px)' }}>
              <Box
                mt={1}
                mx={1}
                px={1}
                sx={{
                  borderBottom: 1,
                  borderColor: 'divider',
                }}
              >
                <Tabs
                  value={currentTab}
                  onChange={handleTabChange}
                  aria-label="tabs"
                  sx={{
                    '& .Mui-selected .MuiStack-root .MuiAvatar-root': {
                      backgroundColor: 'primary.main',
                      color: 'common.white',
                    },
                  }}
                >
                  <Tab
                    label="Details"
                    onClick={() => {
                      setCurrentTab(0);
                    }}
                  />
                  <Tab
                    label="Timeline"
                    onClick={() => {
                      setCurrentTab(1);
                    }}
                  />
                </Tabs>
              </Box>
              <CardContent sx={{ width: '100%', padding: '16px !important' }}>
                {currentTab === 0 && (
                  <>
                    <Stack
                      spacing={2}
                      display="flex"
                      justifyContent="space-between"
                      sx={{ height: 'calc(100vh - 216px)', width: '100%' }}
                    >
                      <Stack
                        gap={2}
                        flexGrow={1}
                      >
                        <CustomWidgetCard
                          showTitle={false}
                          cardBackgroundColor={
                            theme.palette.mode === 'dark' ? 'neutral.800' : '#F5F7FF'
                          }
                          showOnlyContent={true}
                          content={
                            <Stack
                              padding={2}
                              direction="row"
                              justifyContent="space-between"
                              flexGrow={1}
                              sx={{ width: '100%' }}
                            >
                              <Stack
                                gap={0.5}
                                alignItems="flex-start"
                                sx={{ width: '100%' }}
                              >
                                <Stack
                                  direction="row"
                                  gap={1.5}
                                  alignItems="center"
                                  width={'100%'}
                                >
                                  <Stack
                                    sx={(theme) => ({
                                      border: `1px solid ${alpha(theme.palette.neutral[300], 1)}`,
                                      padding: '6px 10px',
                                      borderRadius: '8px',
                                      cursor: 'pointer',
                                      width: '100%',
                                      transition: 'all 0.3s ease-in-out',
                                      '&:hover': {
                                        borderColor: alpha(theme.palette.neutral[400], 1),
                                      },
                                    })}
                                    display={'flex'}
                                    alignItems={'center'}
                                    flexDirection={'row'}
                                    justifyContent={'space-between'}
                                    gap={1}
                                    onClick={handleClick}
                                  >
                                    <Chip
                                      label={
                                        <Typography
                                          variant="caption"
                                          color="common.white"
                                        >
                                          {selectedOption}
                                        </Typography>
                                      }
                                      size="small"
                                      sx={{
                                        cursor: 'pointer',
                                        backgroundColor:
                                          selectedOption === 'Approve'
                                            ? 'secondary.light'
                                            : selectedOption === 'In Progress'
                                            ? 'warning.main'
                                            : selectedOption === 'Pause'
                                            ? 'info.main'
                                            : selectedOption === 'Completed'
                                            ? 'success.light'
                                            : 'error.main',
                                      }}
                                    />
                                    <SvgIcon
                                      sx={{
                                        color: 'text.secondary',
                                        cursor: 'pointer',
                                        width: '16px',
                                        transform:
                                          anchorEl != null ? 'rotate(180deg)' : 'rotate(0)',
                                      }}
                                      fontSize="small"
                                    >
                                      <FontAwesomeIcon
                                        fontSize={'16px'}
                                        icon={faAngleDown}
                                      />
                                    </SvgIcon>
                                  </Stack>

                                  <Menu
                                    anchorEl={anchorEl}
                                    open={openChipMenu}
                                    onClose={handleClose}
                                    anchorOrigin={{
                                      vertical: 'bottom',
                                      horizontal: 'left',
                                    }}
                                    transformOrigin={{
                                      vertical: 'top',
                                      horizontal: 'left',
                                    }}
                                  >
                                    <MenuItem onClick={() => handleMenuItemClick('Completed')}>
                                      Completed
                                    </MenuItem>
                                    <MenuItem onClick={() => handleMenuItemClick('In Progress')}>
                                      In Progress
                                    </MenuItem>
                                    <MenuItem onClick={() => handleMenuItemClick('Pause')}>
                                      Pause
                                    </MenuItem>
                                    <MenuItem onClick={() => handleMenuItemClick('Approve')}>
                                      Approve
                                    </MenuItem>
                                    <MenuItem onClick={() => handleMenuItemClick('Reject')}>
                                      Reject
                                    </MenuItem>
                                  </Menu>
                                </Stack>
                                <Box sx={{ width: '100%' }}>
                                  <LinearProgressWithLabel value={100} />
                                </Box>
                                <Stack
                                  direction="row"
                                  justifyContent="center"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography
                                    color={'text.secondary'}
                                    sx={{
                                      fontSize: '14px',
                                      fontWeight: 400,
                                      fontStyle: 'normal',
                                    }}
                                  >
                                    Responses
                                  </Typography>
                                  <Stack
                                    direction="row"
                                    justifyContent="center"
                                    alignItems="center"
                                  >
                                    <Typography
                                      color={'success.main'}
                                      sx={{
                                        fontSize: '14px',
                                        fontWeight: 700,
                                        fontStyle: 'normal',
                                      }}
                                    >
                                      22
                                    </Typography>
                                    <Typography
                                      color={'text.primary'}
                                      sx={{
                                        fontSize: '14px',
                                        fontWeight: 700,
                                        fontStyle: 'normal',
                                      }}
                                    >
                                      /22
                                    </Typography>
                                  </Stack>
                                </Stack>
                              </Stack>
                            </Stack>
                          }
                        />
                        <Stack
                          gap={2}
                          alignItems="flex-start"
                        >
                          {properties.map((item, index) => (
                            <Stack
                              key={index}
                              direction="row"
                              alignItems="center"
                              justifyContent="center"
                              gap={0.5}
                            >
                              <Typography
                                variant="body2"
                                color={'text.secondary'}
                              >
                                {item.title}:
                              </Typography>
                              {item.title === 'Assignee(s)' && (
                                <AvatarGroup>
                                  <Tooltip title="David Taylor">
                                    <Avatar
                                      sx={{
                                        width: '24px',
                                        height: '24px',
                                        backgroundColor: '#fff68f',
                                      }}
                                      alt="Mark Cooper"
                                    >
                                      DT
                                    </Avatar>
                                  </Tooltip>
                                  <Tooltip title="Olivia Thomas">
                                    <Avatar
                                      sx={{
                                        marginLeft: '8px',
                                        width: '24px',
                                        height: '24px',
                                        backgroundColor: '#fbd4f2',
                                      }}
                                      alt="Sophia Bailey"
                                    >
                                      OT
                                    </Avatar>
                                  </Tooltip>
                                </AvatarGroup>
                              )}
                              <Typography
                                variant="body2"
                                color={'text.primary'}
                                sx={{ fontWeight: 500 }}
                              >
                                {item.value}
                              </Typography>
                            </Stack>
                          ))}
                        </Stack>
                      </Stack>
                      <Stack
                        justifyContent="flex-end"
                        width="100%"
                        height="80%"
                      >
                        {loading ? (
                          <Skeleton
                            animation="wave"
                            variant="rounded"
                            sx={{ minWidth: 100, minHeight: 198 }}
                          />
                        ) : (
                          <Box
                            sx={{
                              width: '100%',
                              height: '100%',
                              maxHeight: '168px',
                              borderRadius: '12px',
                              cursor: 'pointer',
                              overflow: 'hidden',
                            }}
                            onClick={handleClickMap}
                          >
                            <img
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                pointerEvents: 'none',
                              }}
                              src="/assets/ticket-map-1.png"
                              alt="Ticket Map"
                            />
                          </Box>
                        )}

                        <CustomDrawer
                          isOpen={open}
                          onClose={handleCloseMap}
                          title="Tickets"
                          subTitle=" T00585"
                          contentPadding={1}
                          drawerWidth={'70vw'}
                          content={
                            <img
                              style={{
                                width: '100%',
                                height: 'calc(100% - 6px)',
                                objectFit: 'cover',
                                borderRadius: '12px',
                                border: 'none',
                              }}
                              src="/assets/ticket-map-2.png"
                              alt="Ticket Map"
                            />
                          }
                        />
                      </Stack>
                    </Stack>
                  </>
                )}
                {currentTab === 1 && (
                  <>
                    <Stack
                      spacing={1}
                      sx={{ height: 'calc(100vh - 216px)', width: '100%' }}
                      justifyContent="flex-start"
                    >
                      {timeline.map((item, index) => (
                        <>
                          <Stack
                            key={index}
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            sx={{ minWidth: '233px' }}
                          >
                            <Stack
                              direction="row"
                              spacing={2}
                              alignItems="center"
                            >
                              <Icon sx={{ fontSize: '12px' }}>
                                <CircleIcon
                                  sx={{ fontSize: '12px' }}
                                  color={'primary'}
                                />
                              </Icon>
                              <Stack justifyContent="flex-start">
                                <Typography variant="body2">{item.title}</Typography>
                                <Stack
                                  direction="row"
                                  gap={1}
                                  alignItems="center"
                                >
                                  <Typography
                                    variant="caption"
                                    color={'text.secondary'}
                                  >
                                    {item.date}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    color={'text.secondary'}
                                  >
                                    -
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    color={'text.secondary'}
                                  >
                                    {item.time}
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Stack>
                            <Tooltip title={item.assigneeName}>
                              <Avatar
                                sx={{
                                  marginLeft: '8px',
                                  width: '32px',
                                  height: '32px',
                                  backgroundColor: item.ABGcolor,
                                }}
                              >
                                {item.assignee}
                              </Avatar>
                            </Tooltip>
                          </Stack>
                          {item.id <= 4 && (
                            <Box
                              sx={{
                                marginLeft: '4.5px !important',
                                height: '32px',
                                width: '1px',
                                backgroundColor: 'text.secondary',
                              }}
                            />
                          )}
                        </>
                      ))}
                    </Stack>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid> */
}

// {
//   field: 'documentCount',
//   headerName: 'Document',
//   minWidth: 130,
//   flex: 0.1,
//   display: 'flex',
//   editable: false,
//   pastedValueParser: (value, params) => {
//     return validateNumeric(value) ? Number(value) : params.value;
//   },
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
//             DOCUMENT
//           </Typography>
//         )}
//       </>
//     );
//   },
//   renderCell: (params: any) => (
//     <>
//       {loading ? (
//         <Skeleton width={80} />
//       ) : (
//         <Stack
//           direction="row"
//           alignItems="center"
//           justifyContent={'flex-start'}
//           sx={{
//             width: '100%',
//             cursor: 'pointer',
//             color: 'text.primary',
//             textDecoration: 'none',
//             fontWeight: '500',
//             '&:hover': {
//               textDecoration: 'underline',
//             },
//           }}
//           onClick={() => {
//             setTabValue(1);
//             TaskDetailsDialog.handleOpen();
//           }}
//         >
//           <Typography variant="body2">{params.value}</Typography>
//         </Stack>
//       )}
//     </>
//   ),
// },
// {
//   field: 'audioCount',
//   headerName: 'Audio',
//   minWidth: 100,
//   flex: 0.1,
//   display: 'flex',
//   editable: false,
//   pastedValueParser: (value, params) => {
//     return validateNumeric(value) ? Number(value) : params.value;
//   },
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
//             AUDIO
//           </Typography>
//         )}
//       </>
//     );
//   },
//   renderCell: (params: any) => (
//     <>
//       {loading ? (
//         <Skeleton width={80} />
//       ) : (
//         <Stack
//           direction="row"
//           alignItems="center"
//           justifyContent={'flex-start'}
//           sx={{
//             width: '100%',
//             cursor: 'pointer',
//             color: 'text.primary',
//             textDecoration: 'none',
//             fontWeight: '500',
//             '&:hover': {
//               textDecoration: 'underline',
//             },
//           }}
//           onClick={() => {
//             setTabValue(1);
//             TaskDetailsDialog.handleOpen();
//           }}
//         >
//           <Typography variant="body2">{params.value}</Typography>
//         </Stack>
//       )}
//     </>
//   ),
// },
// {
//   field: 'videoCount',
//   headerName: 'Video',
//   minWidth: 100,
//   flex: 0.1,
//   display: 'flex',
//   editable: false,
//   pastedValueParser: (value, params) => {
//     return validateNumeric(value) ? Number(value) : params.value;
//   },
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
//             VIDEO
//           </Typography>
//         )}
//       </>
//     );
//   },
//   renderCell: (params: any) => (
//     <>
//       {loading ? (
//         <Skeleton width={80} />
//       ) : (
//         <Stack
//           direction="row"
//           alignItems="center"
//           justifyContent={'flex-start'}
//           sx={{
//             width: '100%',
//             cursor: 'pointer',
//             color: 'text.primary',
//             textDecoration: 'none',
//             fontWeight: '500',
//             '&:hover': {
//               textDecoration: 'underline',
//             },
//           }}
//           onClick={() => {
//             setTabValue(1);
//             TaskDetailsDialog.handleOpen();
//           }}
//         >
//           <Typography variant="body2">{params.value}</Typography>
//         </Stack>
//       )}
//     </>
//   ),
// },

// const rowsAssignment = [
//   {
//     id: 0,
//     locationId: 'GA104D',
//     RAD_Center_Information: ['Mark Cooper'],
//     RFDS: ['Ross Pearson', 'Ethan Foster'],
//     Colo_App_Submission: ['Sophia Bailey', 'Nick Garcia'],
//     Structural_Analysis: ['Alice Spencer'],
//     Power_Design: ['James Brooks', 'Shane Butler'],
//     Power_Walk: ['Olivia Thomas'],
//     Power_Installation: ['Mark Cooper', 'Ross Pearson'],
//     Regulatory_Documents: ['Mark Cooper', 'Olivia Thomas'],
//     Leasing_Documents: ['Grace Russell'],
//     Lease_Review: ['Grace Russell'],
//     Lease_Execution: ['James Brooks'],
//   },
//   {
//     id: 1,
//     locationId: 'MI101H',
//     RAD_Center_Information: ['Sophia Bailey'],
//     RFDS: ['Mark Cooper', 'Grace Russell'],
//     Colo_App_Submission: ['Calvin Armstrong'],
//     Structural_Analysis: ['Alice Spencer'],
//     Power_Design: ['Chloe Murphy', 'Alice Spencer'],
//     Power_Walk: ['Eva Wilson'],
//     Power_Installation: ['Sophia Bailey', 'Shane Butler'],
//     Regulatory_Documents: ['Sophia Bailey', 'Eva Wilson'],
//     Leasing_Documents: ['James Brooks', 'Eva Wilson'],
//     Lease_Review: ['James Brooks', 'Nick Garcia'],
//     Lease_Execution: ['Chloe Murphy', 'Ethan Foster'],
//   },
//   {
//     id: 2,
//     locationId: 'GA103D',
//     RAD_Center_Information: ['Ethan Foster'],
//     RFDS: ['Sophia Bailey', 'Calvin Armstrong'],
//     Colo_App_Submission: ['Nora Kennedy'],
//     Structural_Analysis: ['Alice Spencer'],
//     Power_Design: ['Grace Russell', 'Sophia Bailey'],
//     Power_Walk: ['Zoe Jackson'],
//     Power_Installation: ['Ethan Foster', 'Nora Kennedy'],
//     Regulatory_Documents: ['Ethan Foster', 'Simon Moore'],
//     Leasing_Documents: ['Chloe Murphy', 'Simon Moore'],
//     Lease_Review: ['Chloe Murphy', 'Sara Miller'],
//     Lease_Execution: ['Alice Spencer', 'Nora Kennedy'],
//   },
//   {
//     id: 3,
//     locationId: 'SC100B',
//     RAD_Center_Information: ['Grace Russell'],
//     RFDS: ['Ethan Foster', 'Chloe Murphy'],
//     Colo_App_Submission: ['Nora Kennedy', 'Calvin Armstrong'],
//     Structural_Analysis: ['Alice Spencer'],
//     Power_Design: ['Mark Cooper', 'Ross Pearson'],
//     Power_Walk: ['Zoe Jackson'],
//     Power_Installation: ['Grace Russell', 'Alice Spencer'],
//     Regulatory_Documents: ['Grace Russell', 'Zoe Jackson'],
//     Leasing_Documents: ['Alice Spencer', 'Zoe Jackson'],
//     Lease_Review: ['Zoe Jackson'],
//     Lease_Execution: ['Calvin Armstrong', 'Sophia Bailey'],
//   },
//   {
//     id: 4,
//     locationId: 'NJ01C',
//     RAD_Center_Information: ['James Brooks'],
//     RFDS: ['Grace Russell', 'Eva Wilson'],
//     Colo_App_Submission: ['Shane Butler'],
//     Structural_Analysis: ['Alice Spencer'],
//     Power_Design: ['Sophia Bailey', 'Shane Butler'],
//     Power_Walk: ['Nick Garcia'],
//     Power_Installation: ['James Brooks', 'Grace Russell'],
//     Regulatory_Documents: ['James Brooks', 'Nick Garcia'],
//     Leasing_Documents: ['Calvin Armstrong', 'Nick Garcia'],
//     Lease_Review: ['Nick Garcia'],
//     Lease_Execution: ['Zoe Jackson'],
//   },
//   {
//     id: 5,
//     locationId: 'NJ02C',
//     RAD_Center_Information: ['Chloe Murphy'],
//     RFDS: ['James Brooks', 'Shane Butler'],
//     Colo_App_Submission: ['Grace Russell', 'David Taylor'],
//     Structural_Analysis: ['Alice Spencer'],
//     Power_Design: ['Ethan Foster', 'Nora Kennedy'],
//     Power_Walk: ['Sara Miller'],
//     Power_Installation: ['Chloe Murphy', 'Ethan Foster'],
//     Regulatory_Documents: ['Chloe Murphy', 'Sara Miller'],
//     Leasing_Documents: ['Nora Kennedy', 'Sara Miller'],
//     Lease_Review: ['James Brooks'],
//     Lease_Execution: ['Nick Garcia'],
//   },
//   {
//     id: 6,
//     locationId: 'NY01A',
//     RAD_Center_Information: ['Alice Spencer'],
//     RFDS: ['Chloe Murphy', 'Alice Spencer'],
//     Colo_App_Submission: ['James Brooks'],
//     Structural_Analysis: ['Nick Garcia', 'Calvin Armstrong'],
//     Power_Design: ['Grace Russell', 'Alice Spencer'],
//     Power_Walk: ['Jamie Anderson'],
//     Power_Installation: ['Alice Spencer', 'Nora Kennedy'],
//     Regulatory_Documents: ['Alice Spencer', 'Jamie Anderson'],
//     Leasing_Documents: ['Shane Butler', 'Jamie Anderson'],
//     Lease_Review: ['Chloe Murphy'],
//     Lease_Execution: ['Sara Miller'],
//   },
//   {
//     id: 7,
//     locationId: 'MA101A',
//     RAD_Center_Information: ['Calvin Armstrong'],
//     RFDS: ['Alice Spencer'],
//     Colo_App_Submission: ['Chloe Murphy', 'Simon Moore'],
//     Structural_Analysis: ['Eva Wilson'],
//     Power_Design: ['James Brooks', 'Grace Russell'],
//     Power_Walk: ['Max Harris'],
//     Power_Installation: ['Calvin Armstrong', 'Sophia Bailey'],
//     Regulatory_Documents: ['Calvin Armstrong', 'Max Harris'],
//     Leasing_Documents: ['Ross Pearson', 'Max Harris'],
//     Lease_Review: ['Alice Spencer'],
//     Lease_Execution: ['Jamie Anderson'],
//   },
//   {
//     id: 8,
//     locationId: 'MD102A',
//     RAD_Center_Information: ['Nora Kennedy'],
//     RFDS: ['Alice Spencer'],
//     Colo_App_Submission: ['Alice Spencer'],
//     Structural_Analysis: ['Calvin Armstrong', 'Sophia Bailey'],
//     Power_Design: ['Chloe Murphy', 'Ethan Foster'],
//     Power_Walk: ['Amy Clark'],
//     Power_Installation: ['Nora Kennedy', 'Mark Cooper'],
//     Regulatory_Documents: ['Nora Kennedy', 'Amy Clark'],
//     Leasing_Documents: ['Amy Clark'],
//     Lease_Review: ['Alice Spencer'],
//     Lease_Execution: ['Max Harris'],
//   },
//   {
//     id: 9,
//     locationId: 'PA107A',
//     RAD_Center_Information: ['Shane Butler'],
//     RFDS: ['Nora Kennedy', 'Mark Cooper'],
//     Colo_App_Submission: ['Calvin Armstrong'],
//     Structural_Analysis: ['David Taylor'],
//     Power_Design: ['Calvin Armstrong', 'Grace Russell'],
//     Power_Walk: ['David Taylor'],
//     Power_Installation: ['Shane Butler', 'Ethan Foster'],
//     Regulatory_Documents: ['Shane Butler', 'David Taylor'],
//     Leasing_Documents: ['David Taylor'],
//     Lease_Review: ['Grace Russell', 'Zoe Jackson'],
//     Lease_Execution: ['David Taylor'],
//   },
//   {
//     id: 10,
//     locationId: 'IN104A',
//     RAD_Center_Information: ['James Brooks'],
//     RFDS: ['Sophia Bailey', 'Shane Butler'],
//     Colo_App_Submission: ['James Brooks', 'Nick Garcia'],
//     Structural_Analysis: ['Grace Russell', 'Eva Wilson'],
//     Power_Design: ['Sophia Bailey', 'Shane Butler'],
//     Power_Walk: ['Eva Wilson'],
//     Power_Installation: ['Chloe Murphy', 'Ethan Foster'],
//     Regulatory_Documents: ['Ethan Foster', 'Nora Kennedy'],
//     Leasing_Documents: ['Calvin Armstrong', 'Max Harris'],
//     Lease_Review: ['Nora Kennedy'],
//     Lease_Execution: ['Nick Garcia'],
//   },
//   {
//     id: 11,
//     locationId: 'FL04A',
//     RAD_Center_Information: ['Alice Spencer'],
//     RFDS: ['Ethan Foster', 'Nora Kennedy'],
//     Colo_App_Submission: ['Chloe Murphy', 'Sara Miller'],
//     Structural_Analysis: ['James Brooks', 'Shane Butler'],
//     Power_Design: ['Ethan Foster', 'Nora Kennedy'],
//     Power_Walk: ['Simon Moore'],
//     Power_Installation: ['Alice Spencer', 'Nora Kennedy'],
//     Regulatory_Documents: ['Grace Russell', 'Alice Spencer'],
//     Leasing_Documents: ['Nora Kennedy', 'Amy Clark'],
//     Lease_Review: ['Nora Kennedy'],
//     Lease_Execution: ['James Brooks'],
//   },
//   {
//     id: 12,
//     locationId: 'MA100A',
//     RAD_Center_Information: ['Zoe Jackson'],
//     RFDS: ['Grace Russell', 'Alice Spencer'],
//     Colo_App_Submission: ['Alice Spencer', 'Jamie Anderson'],
//     Structural_Analysis: ['Chloe Murphy', 'Alice Spencer'],
//     Power_Design: ['Grace Russell', 'Alice Spencer'],
//     Power_Walk: ['Zoe Jackson'],
//     Power_Installation: ['Calvin Armstrong', 'Sophia Bailey'],
//     Regulatory_Documents: ['James Brooks', 'Grace Russell'],
//     Leasing_Documents: ['Shane Butler', 'David Taylor'],
//     Lease_Review: ['Alice Spencer', 'Jamie Anderson'],
//     Lease_Execution: ['Chloe Murphy'],
//   },
//   {
//     id: 13,
//     locationId: 'MI100B',
//     RAD_Center_Information: ['Nick Garcia'],
//     RFDS: ['James Brooks', 'Grace Russell'],
//     Colo_App_Submission: ['Shane Butler'],
//     Structural_Analysis: ['Alice Spencer'],
//     Power_Design: ['James Brooks', 'Grace Russell'],
//     Power_Walk: ['Nick Garcia'],
//     Power_Installation: ['Calvin Armstrong', 'Max Harris'],
//     Regulatory_Documents: ['Chloe Murphy', 'Ethan Foster'],
//     Leasing_Documents: ['David Taylor'],
//     Lease_Review: ['Calvin Armstrong', 'Max Harris'],
//     Lease_Execution: ['Chloe Murphy'],
//   },
//   {
//     id: 14,
//     locationId: 'PA106D',
//     RAD_Center_Information: ['David Taylor'],
//     RFDS: ['James Brooks'],
//     Colo_App_Submission: ['Shane Butler'],
//     Structural_Analysis: ['Grace Russell', 'Alice Spencer'],
//     Power_Design: ['Nora Kennedy', 'Amy Clark'],
//     Power_Walk: ['Sara Miller'],
//     Power_Installation: ['Nora Kennedy', 'Amy Clark'],
//     Regulatory_Documents: ['Ross Pearson', 'Max Harris'],
//     Leasing_Documents: ['Eva Wilson'],
//     Lease_Review: ['Nora Kennedy', 'Amy Clark'],
//     Lease_Execution: ['Chloe Murphy'],
//   },
// ];

// const properties = [
//   {
//     id: 0,
//     title: 'Location ID',
//     value: 'FL04A',
//   },
//   {
//     id: 1,
//     title: 'Project',
//     value: '5G RAN Deployment',
//   },
//   {
//     id: 2,
//     title: 'Ticket Type',
//     value: 'Maintenance',
//   },
//   {
//     id: 3,
//     title: 'Ticket Form',
//     value: 'Preventive Maintenance',
//   },
//   {
//     id: 4,
//     title: 'Created Date',
//     value: '15/09/2024',
//   },
//   {
//     id: 5,
//     title: 'Planned Date',
//     value: '16/09/2024',
//   },
//   {
//     id: 6,
//     title: 'Completion Date',
//     value: '16/09/2024',
//   },
//   {
//     id: 7,
//     title: 'Total Duration',
//     value: '1d 20m',
//   },
//   {
//     id: 8,
//     title: 'Task Completion Time',
//     value: '5h 40m',
//   },
//   {
//     id: 9,
//     title: 'Assignee(s)',
//     value: '',
//   },
// ];

// const timeline = [
//   {
//     id: 0,
//     title: 'Completed',
//     date: '16/09/2024',
//     time: '06:05 PM',
//     assignee: 'DT',
//     assigneeName: 'David Taylor',
//     ABGcolor: '#F8EDEB',
//   },
//   {
//     id: 1,
//     title: 'In Progress',
//     date: '16/09/2024',
//     time: '12:25 PM',
//     assignee: 'DT',
//     assigneeName: 'David Taylor',
//     ABGcolor: '#FEC89A',
//   },
//   {
//     id: 2,
//     title: 'Arrived at Location',
//     date: '16/09/2024',
//     time: '12:23 PM',
//     assignee: 'DT',
//     assigneeName: 'David Taylor',
//     ABGcolor: '#A9CDD7',
//   },
//   {
//     id: 3,
//     title: 'Traveling to Location',
//     date: '16/09/2024',
//     time: '11:58 AM',
//     assignee: 'DT',
//     assigneeName: 'David Taylor',
//     ABGcolor: '#FEC5BB',
//   },
//   {
//     id: 4,
//     title: 'Assigned',
//     date: '15/09/2024',
//     time: '06:58 PM',
//     assignee: 'EW',
//     assigneeName: 'Eva Wilson',
//     ABGcolor: '#C5DBC4',
//   },
//   {
//     id: 5,
//     title: 'Ticket Created',
//     date: '15/09/2024',
//     time: '06:58 PM',
//     assignee: 'EW',
//     assigneeName: 'Eva Wilson',
//     ABGcolor: '#B0B5ED',
//   },
// ];

// const steps = ['Start Action', 'Select Locations', 'Select Responses'];

// function LinearProgressWithLabel(props: LinearProgressProps & { value: number }) {
//   return (
//     <Box sx={{ display: 'flex', alignItems: 'center' }}>
//       <Box sx={{ width: '100%', mr: 1 }}>
//         <LinearProgress
//           sx={{ paddingY: '4px' }}
//           variant="determinate"
//           {...props}
//         />
//       </Box>
//       <Box sx={{ minWidth: 35 }}>
//         <Typography
//           variant="button"
//           color="text.secondary"
//         >{`${Math.round(props.value)}%`}</Typography>
//       </Box>
//     </Box>
//   );
// }

// const totalSteps = () => {
//   return steps.length;
// };

// const completedSteps = () => {
//   return Object.keys(completed).length;
// };

// const isLastStep = () => {
//   return activeStep === totalSteps() - 1;
// };

// const allStepsCompleted = () => {
//   return completedSteps() === totalSteps();
// };

// const handleNext = () => {
//   const newActiveStep =
//     isLastStep() && !allStepsCompleted()
//       ? steps.findIndex((step, i) => !(i in completed))
//       : activeStep + 1;
//   setActiveStep(newActiveStep);
// };

// const handleStep = (step: number) => () => {
//   setActiveStep(step);
// };
