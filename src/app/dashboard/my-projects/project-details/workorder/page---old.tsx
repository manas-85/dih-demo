'use client';

import {
  Box,
  Button,
  ButtonBase,
  Card,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  OutlinedInput,
  Stack,
  SvgIcon,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
  Avatar,
  ButtonProps,
  Skeleton,
  Autocomplete,
  TextField,
  AvatarGroup,
  Stepper,
  Step,
  StepButton,
  ToggleButtonGroup,
  ToggleButton,
  Tooltip,
  Chip,
  Select,
  LinearProgress,
  FormGroup,
  FormControlLabel,
  Switch,
} from '@mui/material';
import NextLink from 'next/link';
import Checkbox from '@mui/material/Checkbox';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { yellow } from '@mui/material/colors';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-project';
import {
  faEllipsisStrokeVertical,
  faMagnifyingGlass,
  faPlus,
  faChevronDown,
  faChevronUp,
  faArrowUpArrowDown,
  faTrash,
  faListDropdown,
  faTableColumns,
  faXmark,
  faChartSimpleHorizontal,
  faObjectsColumn,
  faCalendar,
  faLocationPlus,
  faMapLocationDot,
  faPaste,
  faCopy,
} from '@fortawesome/pro-light-svg-icons';
import { faCheckCircle } from '@fortawesome/pro-solid-svg-icons';
import { faTimes } from '@fortawesome/pro-regular-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { Scrollbar } from 'src/components/scrollbar';
import { SeverityPill } from 'src/components/severity-pill';
import React, { useState, useEffect, ElementRef, useCallback } from 'react';
import { useDialog } from 'src/hooks/use-dialog';
import { TaskDetailsDrawer } from 'src/sections/dashboard/my-projects/task-details-drawer';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { useRouter } from 'src/hooks/use-router';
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
} from '@mui/x-data-grid-premium';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  stringAvatar,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { rows } from 'src/app/dashboard/my-projects/table-data/project-tasks';
import {
  rowsMilestone,
  rowsList,
  rowsAssignment,
  rowsResponses,
  rowsDate,
} from 'src/app/dashboard/my-projects/table-data/projects-tasks-v2';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import TaskBoardView from 'src/sections/dashboard/my-projects/boardview/board-view';
import { projectTasklocationRows } from 'src/app/dashboard/my-projects/table-data/project-task-locations';
import { BulkUpdateDrawer } from '../tasks-bulk-update/customBulkUpdate';
import { faArrowTurnDownRight } from '@fortawesome/pro-regular-svg-icons';
import { format, isAfter, isBefore, addDays } from 'date-fns';
import { gridClasses } from '@mui/x-data-grid-premium';
import CustomAssigneeEditComponent from 'src/custom-components/custom-assignee-edit/custom-assignee-edit';

interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

interface Params {
  id: string | number;
  field: string;
}

type DefaultView = 'taskAssignment' | 'responsesView' | 'dateView' | 'customView';

// Ensure defaultViewOptions has the correct types
const defaultViewOptions: any = {
  taskAssignment: 'Task Assignment',
  responsesView: 'Responses',
  dateView: 'Dates',
  customView: 'Custom',
};

const steps = ['Start Action', 'Select Locations', 'Select Responses'];

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const TaskDetailsDialog = useDialog();
  const router = useRouter();
  const theme = useTheme();
  const loading = useLoadingDelay(1000);

  const [toggleButtonLocationOption, setToggleButtonLocationOption] = useState<string | null>(
    'All'
  );

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  // Fetch the default view from localStorage
  const defaultView = localStorage.getItem('defaultView') || 'milestoneView';

  const [isListView, setListView] = React.useState<boolean>(false);
  const [isBoardView, setBoardView] = React.useState<boolean>(false);
  const [isMilestoneView, setMilestoneView] = React.useState<boolean>(
    defaultView === 'milestoneView'
  );
  const [isTaskAssignment, setTaskAssignment] = React.useState<boolean>(
    defaultView === 'taskAssignment'
  );
  const [isResponsesView, setResponsesView] = React.useState<boolean>(
    defaultView === 'responsesView'
  );
  const [toggleButtonOption, setToggleButtonOption] = useState<string | null>(
    defaultView ? null : 'Milestone'
  );
  const [isDateView, setDateView] = React.useState<boolean>(defaultView === 'dateView');
  const [isCustomView, setCustomView] = React.useState<boolean>(defaultView === 'customView');
  const [selectedLocation, setSelectedLocation] = useState<string>('GA104D');
  // Initial selected view based on the default view
  const initialSelectedView = defaultViewOptions[defaultView];
  const [selectedBulkLocation, setSelectedBulkLocation] =
    React.useState<string>(initialSelectedView);
  const [selectAllLocations, SetselectAllLocations] = useState<boolean>(true);

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);

  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState<{
    [k: number]: boolean;
  }>({});

  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  const [openLocationDrawer, setOpenLocationDrawer] = React.useState(false);

  const [selectedLocationDrawerView, setSelectedLocationDrawerView] = useState('All');
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  const showPaginationList = rowsList.length >= 100; // Determine if pagination should be shown
  const showPaginationAssignment = rowsAssignment.length >= 100; // Determine if pagination should be shown
  const showPaginationResponses = rowsResponses.length >= 100; // Determine if pagination should be shown
  const showPaginationRowsDate = rowsDate.length >= 100; // Determine if pagination should be shown

  const { showSnackbar } = useUI();

  const DrawerOpen = () => {
    setOpenDrawer(true);
  };
  const DrawerClose = () => {
    setOpenDrawer(false);
  };

  const LocationDrawerOpen = () => {
    setOpenLocationDrawer(true);
  };
  const LocationDrawerClose = () => {
    setOpenLocationDrawer(false);
  };

  const filteredLocationData =
    selectedLocationDrawerView === 'All'
      ? projectTasklocationRows
      : projectTasklocationRows.filter((item) => item.status === selectedLocationDrawerView);

  const showPaginationFilteredLocationData = filteredLocationData.length >= 100; // Determine if pagination should be shown

  // Function to handle chip click
  const handleChipClick = (status: any) => {
    setSelectedLocationDrawerView(status);
  };

  const totalSteps = () => {
    return steps.length;
  };

  const completedSteps = () => {
    return Object.keys(completed).length;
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
          // find the first step that has been completed
          steps.findIndex((step, i) => !(i in completed))
        : activeStep + 1;
    setActiveStep(newActiveStep);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleStep = (step: number) => () => {
    setActiveStep(step);
  };

  const handleComplete = () => {
    const newCompleted = completed;
    newCompleted[activeStep] = true;
    setCompleted(newCompleted);
    handleNext();
  };

  const handleChange = (event: React.MouseEvent<HTMLElement>, newOption: string) => {
    setToggleButtonOption(newOption);
  };

  const handleLocationChange = (event: React.MouseEvent<HTMLElement>, newOption: string) => {
    setToggleButtonLocationOption(newOption);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const handleSetDefaultView = () => {
    if (isTaskAssignment) {
      localStorage.setItem('defaultView', 'taskAssignment');
      showSnackbar('success', 'Task Assignment view has been set as default.');
    } else if (isResponsesView) {
      localStorage.setItem('defaultView', 'responsesView');
      showSnackbar('success', 'Responses view has been set as default.');
    } else if (isDateView) {
      localStorage.setItem('defaultView', 'dateView');
      showSnackbar('success', 'Dates view has been set as default.');
    } else if (isMilestoneView) {
      localStorage.setItem('defaultView', 'milestoneView');
      showSnackbar('success', 'Milestone view has been set as default.');
    } else if (isCustomView) {
      localStorage.setItem('defaultView', 'customView');
      showSnackbar('success', 'Custom view has been set as default.');
    }
  };

  const getCellClassName = (params: Params) => {
    const { id, field } = params;
    return editedCells[id] && editedCells[id][field] ? 'edited-cell' : '';
  };

  const dataGridStylesListView = {
    '& .edited-cell': {
      backgroundColor: '#EDFCF2',
    },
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
  /* function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  } */

  const treeMilestoneColumns: GridColDef[] = [
    {
      field: 'pTasks',
      headerName: 'Predecessor Task(s)',
      minWidth: 280,
      flex: 0.5,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading && isLoading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <>
              {params.row.PTIcon === 1 && (
                <>
                  <Stack
                    direction="row"
                    gap={1}
                    alignItems="center"
                  >
                    <SvgIcon sx={{ fontSize: '20px', color: 'green' }}>
                      <FontAwesomeIcon icon={faArrowTurnDownRight} />
                    </SvgIcon>
                    <Typography
                      sx={{ color: 'green' }}
                      color="success"
                      variant="body2"
                    >
                      {params.value}
                    </Typography>
                    <SvgIcon
                      color="success"
                      sx={{ fontSize: '16px' }}
                    >
                      <FontAwesomeIcon icon={faCheckCircle} />
                    </SvgIcon>
                  </Stack>
                </>
              )}
              {params.row.PTIcon === 2 && (
                <>
                  <Stack
                    direction="row"
                    gap={1}
                    alignItems="center"
                  >
                    <SvgIcon
                      color="primary"
                      sx={{ fontSize: '20px' }}
                    >
                      <FontAwesomeIcon icon={faArrowTurnDownRight} />
                    </SvgIcon>
                    <Typography variant="body2">{params.value}</Typography>
                  </Stack>
                </>
              )}
            </>
          )}
        </>
      ),
    },
    {
      field: 'progress',
      headerName: 'Progress',
      minWidth: 300,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        // const loading = useLoadingDelay(1000); // Use the custom hook
        return (
          <>
            {loading && isLoading ? (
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
                Progress
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params) => {
        const { rowNode, value, row } = params;
        // Check if the node is a parent and not expanded
        // Only render the progress bar if the depth is greater than 0
        if (rowNode.depth === 0) {
          return null;
        }

        return (
          <>
            {loading && isLoading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                <Box sx={{ width: 'auto' }}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={1}
                    sx={{ cursor: 'pointer' }}
                    onClick={LocationDrawerOpen}
                  >
                    <LinearProgress
                      color="success"
                      variant="determinate"
                      value={value}
                      sx={{ height: 8, borderRadius: 5, width: '150px' }}
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      {value}%
                    </Typography>
                    {row.completedTasks !== row.totalTasks ? (
                      <>
                        <Typography variant="body2">
                          {row.completedTasks}/{row.totalTasks}
                        </Typography>
                      </>
                    ) : (
                      <Typography variant="body2">{params.row.totalTasks}</Typography>
                    )}
                  </Stack>
                </Box>
              </Box>
            )}
          </>
        );
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 150,
      flex: 0.5,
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
          case 'To Do':
            color = 'primary';
            break;
          case 'Pending Approval':
            color = 'warning';
            break;
          case 'Not Started':
            color = 'error';
            break;
          case 'Draft':
            color = 'error';
            break;
          default:
            color = 'primary';
        }

        return (
          <>
            {loading && isLoading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <SeverityPill
                sx={(theme) => ({
                  color: theme.palette[color].main,
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? 'transparent'
                      : convertHexToRGBA(theme.palette[color].main, params.row.statusBgOpacity),
                  borderColor: theme.palette[color].main,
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
      field: 'assignee',
      headerName: 'Assignee(s)',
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
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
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
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === params.row.id)
                              ?.color || '#FFFFFF',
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
      field: 'dueDate',
      headerName: 'Due Date',
      minWidth: 150,
      flex: 0.5,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading && isLoading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={160}
            />
          ) : (
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
  ];

  const treeListColumns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Title',
      minWidth: 250,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Stack
            sx={{
              cursor: selectedLocation === 'All Locations' ? 'default' : 'pointer',
              color: 'text.primary',
              textDecoration: 'none',
              fontWeight: '500',
              '&:hover': {
                textDecoration: selectedLocation === 'All Locations' ? 'none' : 'underline',
              },
            }}
            onClick={() => {
              selectedLocation !== 'All Locations' && TaskDetailsDialog.handleOpen();
            }}
          >
            {params.value}
          </Stack>
        </>
      ),
    },
    {
      field: 'progress',
      headerName: 'Progress',
      minWidth: 300,
      flex: 0.3,
      display: 'flex',
      // renderHeader: () => {
      //   return (
      //     <>
      //       {loading ? (
      //         <Skeleton
      //           animation="wave"
      //           variant="rounded"
      //           width={150}
      //         />
      //       ) : (
      //         <Typography
      //           variant="subtitle2"
      //           fontWeight={600}
      //         >
      //           Progress
      //         </Typography>
      //       )}
      //     </>
      //   );
      // },
      renderCell: (params: any) => {
        return (
          <>
            {/* {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Box
                sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, cursor: 'pointer' }}
                onClick={LocationDrawerOpen}
              >
                {params.row.completedTasks !== params.row.totalTasks ? (
                  <>
                    <Typography
                      variant="body2"
                      mx={1}
                    >
                      {params.row.completedTasks} / {params.row.totalTasks}
                    </Typography>
                  </>
                ) : (
                  <Typography
                    variant="body2"
                    mx={1}
                  >
                    {params.row.totalTasks}
                  </Typography>
                )}
                <Box sx={{ width: '100%' }}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={1}
                  >
                    <LinearProgress
                      color="success"
                      variant="determinate"
                      value={params.value}
                      sx={{ height: 8, borderRadius: 5, width: '150px' }}
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      {params.value}%
                    </Typography>
                  </Stack>
                </Box>
                <Box sx={{ minWidth: 35 }}></Box>
              </Box>
            )} */}
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <Box sx={{ width: 'auto' }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={1}
                  sx={{ cursor: 'pointer' }}
                  onClick={LocationDrawerOpen}
                >
                  <LinearProgress
                    color="success"
                    variant="determinate"
                    value={params.value}
                    sx={{ height: 8, borderRadius: 5, width: '150px' }}
                  />
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {params.value}%
                  </Typography>
                  {params.row.completedTasks !== params.row.totalTasks ? (
                    <>
                      <Typography variant="body2">
                        {params.row.completedTasks}/{params.row.totalTasks}
                      </Typography>
                    </>
                  ) : (
                    <Typography variant="body2">{params.row.totalTasks}</Typography>
                  )}
                </Stack>
              </Box>
              <Box sx={{ minWidth: 35 }}></Box>
            </Box>
          </>
        );
      },
    },
    {
      field: 'pTasks',
      headerName: 'Predecessor Task(s)',
      minWidth: 360,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {params.row.PTIcon === 1 && (
            <>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                <SvgIcon sx={{ fontSize: '20px', color: 'green' }}>
                  <FontAwesomeIcon icon={faArrowTurnDownRight} />
                </SvgIcon>
                <Typography
                  sx={{ color: 'green' }}
                  color="success"
                  variant="body2"
                >
                  {params.value}
                </Typography>
                <SvgIcon
                  color="success"
                  sx={{ fontSize: '16px' }}
                >
                  <FontAwesomeIcon icon={faCheckCircle} />
                </SvgIcon>
              </Stack>
            </>
          )}
          {params.row.PTIcon === 2 && (
            <>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                <SvgIcon
                  color="primary"
                  sx={{ fontSize: '20px' }}
                >
                  <FontAwesomeIcon icon={faArrowTurnDownRight} />
                </SvgIcon>
                <Typography variant="body2">{params.value}</Typography>
              </Stack>
            </>
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 250,
      flex: 0.1,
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
          case 'To Do':
            color = 'primary';
            break;
          case 'Pending Approval':
            color = 'warning';
            break;
          case 'Not Started':
            color = 'error';
            break;
          case 'Draft':
            color = 'error';
            break;
          default:
            color = 'primary';
        }

        return (
          <>
            {/* {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <SeverityPill
                sx={(theme) => ({
                  color: theme.palette[color].main,
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? 'transparent'
                      : convertHexToRGBA(theme.palette[color].main, params.row.statusBgOpacity),
                  borderColor: theme.palette[color].main,
                  borderStyle: 'solid',
                  borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                })}
              >
                {params.value}
              </SeverityPill>
            )} */}
            <SeverityPill
              sx={(theme) => ({
                color: theme.palette[color].main,
                backgroundColor:
                  theme.palette.mode === 'dark'
                    ? 'transparent'
                    : convertHexToRGBA(theme.palette[color].main, params.row.statusBgOpacity),
                borderColor: theme.palette[color].main,
                borderStyle: 'solid',
                borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
              })}
            >
              {params.value}
            </SeverityPill>
          </>
        );
      },
    },
    {
      field: 'assignee',
      headerName: 'Assignee(s)',
      minWidth: 300,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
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
                      backgroundColor:
                        avatarBackgroundColors.find((color) => color.id === index)?.color ||
                        '#FFFFFF',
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
                      backgroundColor:
                        avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                        '#FFFFFF',
                    }}
                    {...stringAvatar(user)}
                  />
                  {user}
                </Stack>
              </Box>
            ))
          )}
        </>
      ),
    },
    {
      field: 'start_A',
      headerName: 'START(A)',
      minWidth: 250,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {/* {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={160}
            />
          ) : (
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
            )} */}
          <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
        </>
      ),
    },
    {
      field: 'dueDate',
      headerName: 'Due Date',
      minWidth: 250,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {/* {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={160}
            />
          ) : (
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )} */}
          <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
        </>
      ),
    },
  ];
  const [columnsTreeMilestone, setColumnsTreeMilestone] = useState(treeMilestoneColumns);
  const [columnsTreeList, setColumnsTreeList] = useState(treeListColumns);

  useEffect(() => {
    if (selectedLocation === 'All Locations') {
      console.log('selectedLocation', selectedLocation);
      //setIsLoading(false);
      setColumnsTreeMilestone(treeMilestoneColumns.filter((col) => col.field !== 'assignee'));
      setColumnsTreeList(
        treeListColumns.filter((col) => !['assignee', 'pTasks'].includes(col.field))
      );

      SetselectAllLocations(true);
    } else {
      //setIsLoading(false);
      setColumnsTreeMilestone(treeMilestoneColumns.filter((col) => col.field !== 'progress'));
      setColumnsTreeList(
        treeListColumns.filter((col) => !['progress', 'start_A'].includes(col.field))
      );
      SetselectAllLocations(false);
    }
  }, [selectedLocation]);

  const groupingColDef: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Title',
    minWidth: 400,
    renderCell: (params) => <CustomGridTreeDataGroupingCell {...params} />,
  };

  const CustomGridTreeDataGroupingCell: React.FC<GridRenderCellParams> = (props) => {
    const { id, field, rowNode, formattedValue } = props;
    const apiRef = useGridApiContext();
    const filteredDescendantCountLookup = useGridSelector(
      apiRef,
      gridFilteredDescendantCountLookupSelector
    );
    const filteredDescendantCount = filteredDescendantCountLookup[rowNode.id] ?? 0;

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (rowNode.type !== 'group') {
        return;
      }
      apiRef.current.setRowChildrenExpansion(id, !rowNode.childrenExpanded);
      apiRef.current.setCellFocus(id, field);
      event.stopPropagation();
    };

    const groupProgress =
      rowNode.type === 'group' ? calculateGroupProgress(apiRef, rowNode.children) : 0;

    return (
      <Box sx={{ ml: rowNode.depth * 6 }}>
        <>
          {rowNode.type === 'group' ? (
            <Stack
              direction="row"
              gap={2}
              alignItems="center"
              mt={1.25}
            >
              <IconButton
                onClick={handleClick}
                tabIndex={-1}
                size="small"
              >
                <ExpandMoreIcon
                  sx={{
                    transform:
                      'childrenExpanded' in rowNode && rowNode.childrenExpanded
                        ? 'rotate(180deg)'
                        : 'none',
                  }}
                />
              </IconButton>
              <Typography
                variant={filteredDescendantCount === 1 ? 'body2' : 'subtitle2'}
                color={filteredDescendantCount === 1 ? 'inherit' : 'primary'}
                sx={{ fontWeight: filteredDescendantCount === 1 ? 500 : 600 }}
              >
                {formattedValue}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                <Box sx={{ width: '100%' }}>
                  <Stack
                    direction="row"
                    alignItems="center"
                  >
                    <LinearProgress
                      color="success"
                      variant="determinate"
                      value={groupProgress}
                      sx={{ height: 8, borderRadius: 5, width: '110px' }}
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      mx={1}
                    >
                      {groupProgress}%
                    </Typography>
                  </Stack>
                </Box>
              </Box>
            </Stack>
          ) : (
            <Stack
              ml={4}
              sx={{
                width: '60%',
                cursor: selectedLocation === 'All Locations' ? 'default' : 'pointer',
                color: 'text.primary',
                textDecoration: 'none',
                fontWeight: '500',
                '&:hover': {
                  textDecoration: selectedLocation === 'All Locations' ? 'none' : 'underline',
                },
              }}
              onClick={() => {
                selectedLocation !== 'All Locations' && TaskDetailsDialog.handleOpen();
              }}
            >
              {formattedValue}
            </Stack>
          )}
        </>
      </Box>
    );
  };

  const calculateGroupProgress = (apiRef: any, children: any[]) => {
    if (!children || children.length === 0) return 0;
    const totalProgress = children.reduce((acc, childId) => {
      const row = apiRef.current.getRow(childId);
      const progressValue = parseFloat(row?.progress);
      return acc + (isNaN(progressValue) ? 0 : progressValue);
    }, 0);
    return Math.round(totalProgress / children.length);
  };

  const handleDateChange = (e: any, params: any) => {
    const newDate = new Date(e.target.value);
    params.api.setEditCellValue({ id: params.id, field: params.field, value: newDate });
  };

  // const formatDateForInput = (date: any) => {
  //   const year = date.getFullYear();
  //   const month = `${date.getMonth() + 1}`.padStart(2, '0');
  //   const day = `${date.getDate()}`.padStart(2, '0');
  //   return `${year}-${month}-${day}`;
  // };

  const getTreeDataPath: DataGridPremiumProps['getTreeDataPath'] = (row) => row.hierarchy;

  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${rowsAssignment.length} rows`
  );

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

  const [projectTaskAssign, setProjectTaskAssign] = React.useState(rowsAssignment);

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

  const renderEditInputCell: GridColDef['renderCell'] = (params) => {
    return (
      <CustomAssigneeEditComponent
        {...params} // Pass down all the parameters to the custom edit component
        assignedRows={projectTaskAssign}
        setAssignedRows={setProjectTaskAssign}
        setEditedCells={setEditedCells}
        rowDataset={rowsAssignment}
        avatarBackgroundColors={avatarBackgroundColors}
      />
    );
  };

  const AssinmentColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 140,
      flex: 0.1,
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
                LOCATION ID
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
              onClick={() => {
                TaskDetailsDialog.handleOpen();
              }}
            >
              <NextLink href="">{params.value}</NextLink>
            </Box>
          )}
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
      field: 'RAD_Center_Information',
      headerName: 'RAD Center Information',
      minWidth: 230,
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
                RAD Center Information
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, RAD_Center_Information: newValue };
      },
    },
    {
      field: 'RFDS',
      headerName: 'RFDS',
      minWidth: 230,
      flex: 0.1,
      editable: true,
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
                RFDS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, RFDS: newValue };
      },
    },
    {
      field: 'Colo_App_Submission',
      headerName: 'Colo App Submission',
      minWidth: 230,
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
                Colo App Submission
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, Colo_App_Submission: newValue };
      },
    },
    {
      field: 'Structural_Analysis',
      headerName: 'Structural Analysis',
      minWidth: 230,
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
                Structural Analysis
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, Structural_Analysis: newValue };
      },
    },
    {
      field: 'Power_Design',
      headerName: 'Power Design',
      minWidth: 230,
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
                Power Design
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, Power_Design: newValue };
      },
    },
    {
      field: 'Power_Walk',
      headerName: 'Power Walk',
      minWidth: 230,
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
                Power Walk
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, Power_Walk: newValue };
      },
    },
    {
      field: 'Power_Installation',
      headerName: 'Power Installation',
      minWidth: 230,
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
                Power Installation
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, Power_Installation: newValue };
      },
    },
    {
      field: 'Regulatory_Documents',
      headerName: 'Regulatory Documents',
      minWidth: 230,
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
                Regulatory Documents
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, Regulatory_Documents: newValue };
      },
    },
    {
      field: 'Leasing_Documents',
      headerName: 'Leasing Documents',
      editable: true,
      minWidth: 230,
      flex: 0.1,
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
                Leasing Documents
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, Leasing_Documents: newValue };
      },
    },
    {
      field: 'Lease_Review',
      headerName: 'Lease Review',
      minWidth: 230,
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
                Lease Review
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, Lease_Review: newValue };
      },
    },
    {
      field: 'Lease_Execution',
      headerName: 'Lease Execution',
      minWidth: 230,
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
                {'Lease Execution'}
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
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
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {/* Render Avatars for each item in params.value */}
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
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
                    </div>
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
                        '#F9EBB2',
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
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, Lease_Execution: newValue };
      },
    },
  ];

  const columnResponsesGroup: GridColumnGroupingModel = [
    {
      groupId: 'group1',
      headerName: 'RAD Center Information ',
      description: '',
      headerClassName: 'top-level-header',
      children: [{ field: 'verifiedRADCenter' }],
    },
    {
      groupId: 'group2',
      headerName: 'Structural Analysis',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [{ field: 'structuralAnalysisReceived' }],
    },
    {
      groupId: 'group3',
      headerName: 'Power Design',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [{ field: 'utilityAppSubmitted' }],
    },
    {
      groupId: 'group4',
      headerName: 'Power Walk',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [{ field: 'powerWalkRequired' }],
    },
    {
      groupId: 'group5',
      headerName: 'Legal Review',
      description: '',
      headerClassName: 'top-level-header',
      children: [{ field: 'leaseReviewed' }],
    },
    {
      groupId: 'group6',
      headerName: 'Lease Execution',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [{ field: 'routedforExecution' }],
    },
    {
      groupId: 'group7',
      headerName: 'Zoning Jurisdiction Requirements',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [{ field: 'typeofZoning' }, { field: 'zoningDuration' }],
    },
    {
      groupId: 'group8',
      headerName: 'Pre-Construction',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [{ field: 'GCBidDate' }, { field: 'GC_WO_Issued' }],
    },
    {
      groupId: 'group9',
      headerName: 'Cost Tracking',
      description: '',
      headerClassName: 'top-level-header last-element',
      children: [{ field: 'cost' }],
    },
  ];

  const ResponsesColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 140,
      flex: 0.1,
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
                LOCATION ID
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
              onClick={() => {
                TaskDetailsDialog.handleOpen();
              }}
            >
              <NextLink href="">{params.value}</NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'verifiedRADCenter',
      headerName: 'Verified RAD Center',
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
                Verified RAD Center
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'structuralAnalysisReceived',
      headerName: 'Structural Analysis Received',
      minWidth: 260,
      flex: 0.1,
      editable: true,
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
                Structural Analysis Received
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
          <MenuItem value="Yes">Yes</MenuItem>
          <MenuItem value="No">No</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'utilityAppSubmitted',
      headerName: 'Utility App Submitted',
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
                Utility App Submitted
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
          <MenuItem value="Yes">Yes</MenuItem>
          <MenuItem value="No">No</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'powerWalkRequired',
      headerName: 'Power Walk Required',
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
                Power Walk Required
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
          <MenuItem value="Yes">Yes</MenuItem>
          <MenuItem value="No">No</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'leaseReviewed',
      headerName: 'Lease Reviewed',
      minWidth: 180,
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
                Lease Reviewed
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
          <MenuItem value="Yes">Yes</MenuItem>
          <MenuItem value="No">No</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'routedforExecution',
      headerName: 'Routed For Execution',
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
                Routed For Execution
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
          <MenuItem value="Yes">Yes</MenuItem>
          <MenuItem value="No">No</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'typeofZoning',
      headerName: 'Type of Zoning',
      minWidth: 180,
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
                Type of Zoning
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'zoningDuration',
      headerName: 'Zoning Duration',
      minWidth: 180,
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
                Zoning Duration
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'GCBidDate',
      headerName: 'GC Bid Date',
      editable: true,
      minWidth: 160,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                GC Bid Date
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'GC_WO_Issued',
      headerName: 'GC WO Issued',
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
                GC WO Issued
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
          <MenuItem value="Yes">Yes</MenuItem>
          <MenuItem value="No">No</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'cost',
      headerName: 'Labour Cost ($)',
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
                {'Labour Cost ($)'}
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
  ];

  const columnDateGroup: GridColumnGroupingModel = [
    {
      groupId: 'group1',
      headerName: 'RAD CENTER INFORMATION ',
      description: '',
      headerClassName: 'top-level-header',
      children: [
        { field: 'RAD_Start_F' },
        { field: 'RAD_Complete_F' },
        { field: 'RAD_Start_A' },
        { field: 'RAD_Complete_A' },
      ],
    },
    {
      groupId: 'group2',
      headerName: 'RFDS',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [
        { field: 'RFDS_Start_F' },
        { field: 'RFDS_Complete_F' },
        { field: 'RFDS_Start_A' },
        { field: 'RFDS_Complete_A' },
      ],
    },
    {
      groupId: 'group3',
      headerName: 'COLO APP SUBMISSION',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [
        { field: 'COLO_Start_F' },
        { field: 'COLO_Complete_F' },
        { field: 'COLO_Start_A' },
        { field: 'COLO_Complete_A' },
      ],
    },
    {
      groupId: 'group4',
      headerName: 'STRUCTURAL ANALYSIS',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [
        { field: 'SA_Start_F' },
        { field: 'SA_Complete_F' },
        { field: 'SA_Start_A' },
        { field: 'SA_Complete_A' },
      ],
    },
    {
      groupId: 'group5',
      headerName: 'POWER DESIGN',
      description: '',
      headerClassName: 'top-level-header',
      children: [
        { field: 'PD_Start_F' },
        { field: 'PD_Complete_F' },
        { field: 'PD_Start_A' },
        { field: 'PD_Complete_A' },
      ],
    },
    {
      groupId: 'group6',
      headerName: 'POWER WALK',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [
        { field: 'PW_Start_F' },
        { field: 'PW_Complete_F' },
        { field: 'PW_Start_A' },
        { field: 'PW_Complete_A' },
      ],
    },
    {
      groupId: 'group7',
      headerName: 'POWER INSTALLATION',
      freeReordering: true,
      headerClassName: 'top-level-header',
      children: [
        { field: 'PI_Start_F' },
        { field: 'PI_Complete_F' },
        { field: 'PI_Start_A' },
        { field: 'PI_Complete_A' },
      ],
    },
    {
      groupId: 'group8',
      headerName: 'REGULATORY DOCUMENTS',
      freeReordering: true,
      headerClassName: 'top-level-header last-element',
      children: [
        { field: 'RD_Start_F' },
        { field: 'RD_Complete_F' },
        { field: 'RD_Start_A' },
        { field: 'RD_Complete_A' },
      ],
    },
  ];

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

  const DateColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 140,
      flex: 0.1,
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
                LOCATION ID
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
              onClick={() => {
                TaskDetailsDialog.handleOpen();
              }}
            >
              <NextLink href="">{params.value}</NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'RAD_Start_F',
      headerName: 'RAD START(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
      // cellClassName: 'editable-Date',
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
                {'START(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
      // renderEditCell: (params: any) => (
      //   <TextField
      //     className="editableDateField"
      //     type="date"
      //     fullWidth
      //     value={formatDateForInput(params.value)}
      //     onChange={(e) => handleDateChange(e, params)}
      //   />
      // ),
    },
    {
      field: 'RAD_Complete_F',
      headerName: 'RAD COMPLETE(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'RAD_Start_A',
      headerName: 'RAD START(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
      cellClassName: 'editable-Date',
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
                {'START(A)'}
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
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.RAD_Start_F < params.row.RAD_Start_A
                    ? '#FDD1CE'
                    : params.row.RAD_Start_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.RAD_Start_F < params.row.RAD_Start_A ? 'error.main' : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'RAD_Complete_A',
      headerName: 'RAD COMPLETE(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
      cellClassName: 'editable-Date',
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
                {'COMPLETE(A)'}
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
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.RAD_Complete_F < params.row.RAD_Complete_A
                    ? '#FDD1CE'
                    : params.row.RAD_Complete_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.RAD_Complete_F < params.row.RAD_Complete_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'RFDS_Start_F',
      headerName: 'RFDS START(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'RFDS_Complete_F',
      headerName: 'RFDS COMPLETE(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'RFDS_Start_A',
      headerName: 'RFDS START(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
      cellClassName: 'editable-Date',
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
                {'START(A)'}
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
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.RFDS_Start_F < params.row.RFDS_Start_A
                    ? '#FDD1CE'
                    : params.row.RFDS_Start_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.RFDS_Start_F < params.row.RFDS_Start_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'RFDS_Complete_A',
      headerName: 'RFDS COMPLETE(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
      cellClassName: 'editable-Date',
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
                {'COMPLETE(A)'}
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
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.RFDS_Complete_F < params.row.RFDS_Complete_A
                    ? '#FDD1CE'
                    : params.row.RFDS_Complete_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.RFDS_Complete_F < params.row.RFDS_Complete_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'COLO_Start_F',
      headerName: 'COLO START(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'COLO_Complete_F',
      headerName: 'COLO COMPLETE(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'COLO_Start_A',
      headerName: 'COLO START(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
      cellClassName: 'editable-Date',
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
                {'START(A)'}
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
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.COLO_Start_F < params.row.COLO_Start_A
                    ? '#FDD1CE'
                    : params.row.COLO_Start_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.COLO_Start_F < params.row.COLO_Start_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'COLO_Complete_A',
      headerName: 'COLO COMPLETE(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.COLO_Complete_F < params.row.COLO_Complete_A
                    ? '#FDD1CE'
                    : params.row.COLO_Complete_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.COLO_Complete_F < params.row.COLO_Complete_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'SA_Start_F',
      headerName: 'SA START(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'SA_Complete_F',
      headerName: 'SA COMPLETE(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'SA_Start_A',
      headerName: 'SA START(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.SA_Start_F < params.row.SA_Start_A
                    ? '#FDD1CE'
                    : params.row.SA_Start_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.SA_Start_F < params.row.SA_Start_A ? 'error.main' : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'SA_Complete_A',
      headerName: 'SA COMPLETE(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
      cellClassName: 'editable-Date',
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
                {'COMPLETE(A)'}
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
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.SA_Complete_F < params.row.SA_Complete_A
                    ? '#FDD1CE'
                    : params.row.SA_Complete_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.SA_Complete_F < params.row.SA_Complete_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'PD_Start_F',
      headerName: 'PD START(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'PD_Complete_F',
      headerName: 'PD COMPLETE(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'PD_Start_A',
      headerName: 'PD START(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.PD_Start_F < params.row.PD_Start_A
                    ? '#FDD1CE'
                    : params.row.PD_Start_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.PD_Start_F < params.row.PD_Start_A ? 'error.main' : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'PD_Complete_A',
      headerName: 'PD COMPLETE(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.PD_Complete_F < params.row.PD_Complete_A
                    ? '#FDD1CE'
                    : params.row.PD_Complete_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.PD_Complete_F < params.row.PD_Complete_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'PW_Start_F',
      headerName: 'PW START(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'PW_Complete_F',
      headerName: 'PW COMPLETE(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'PW_Start_A',
      headerName: 'PW START(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.PW_Start_F < params.row.PW_Start_A
                    ? '#FDD1CE'
                    : params.row.PW_Start_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.PW_Start_F < params.row.PW_Start_A ? 'error.main' : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'PW_Complete_A',
      headerName: 'PW COMPLETE(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.PW_Complete_F < params.row.PW_Complete_A
                    ? '#FDD1CE'
                    : params.row.PW_Complete_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.PW_Complete_F < params.row.PW_Complete_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'PI_Start_F',
      headerName: 'PI START(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'PI_Complete_F',
      headerName: 'PI COMPLETE(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(F)'}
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'PI_Start_A',
      headerName: 'PI START(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.PI_Start_F < params.row.PI_Start_A
                    ? '#FDD1CE'
                    : params.row.PI_Start_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.PI_Start_F < params.row.PI_Start_A ? 'error.main' : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'PI_Complete_A',
      headerName: 'PI COMPLETE(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.PI_Complete_F < params.row.PI_Complete_A
                    ? '#FDD1CE'
                    : params.row.PI_Complete_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.PI_Complete_F < params.row.PI_Complete_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'RD_Start_F',
      headerName: 'RD START(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
      cellClassName: 'editable-Date',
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
                {'START(F)'}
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
            <Box
              px="10px"
              sx={{
                backgroundColor: isWithinNextSevenDays(
                  params.row.RD_Start_F,
                  referenceDate,
                  nextSevenDays
                )
                  ? '#FFFA94'
                  : 'transparent',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color: isWithinNextThreeDays(
                    params.row.RD_Start_F,
                    referenceThreeDate,
                    nextThreeDays
                  )
                    ? 'error.main'
                    : 'inherit',
                  fontWeight: isWithinNextSevenDays(
                    params.row.RD_Start_F,
                    referenceDate,
                    nextSevenDays
                  )
                    ? '600'
                    : '400',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'RD_Complete_F',
      headerName: 'RD COMPLETE(F)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
      cellClassName: 'editable-Date',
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
                {'COMPLETE(F)'}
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
            <Box
              px="10px"
              sx={{
                backgroundColor: isWithinNextSevenDays(
                  params.row.RD_Complete_F,
                  referenceDate,
                  nextSevenDays
                )
                  ? '#FFFA94'
                  : 'transparent',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color: isWithinNextThreeDays(
                    params.row.RD_Complete_F,
                    referenceThreeDate,
                    nextThreeDays
                  )
                    ? 'error.main'
                    : 'inherit',
                  fontWeight: isWithinNextSevenDays(
                    params.row.RD_Complete_F,
                    referenceDate,
                    nextSevenDays
                  )
                    ? '600'
                    : '400',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'RD_Start_A',
      headerName: 'RD START(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'START(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.RD_Start_F < params.row.RD_Start_A
                    ? '#FDD1CE'
                    : params.row.RD_Start_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.RD_Start_F < params.row.RD_Start_A ? 'error.main' : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'RD_Complete_A',
      headerName: 'RD COMPLETE(A)',
      editable: true,
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      type: 'date',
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
                {'COMPLETE(A)'}
              </Typography>
            )}
          </>
        );
      },
      cellClassName: 'editable-Date',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
            />
          ) : (
            <Box
              px="10px"
              sx={{
                backgroundColor:
                  params.row.RD_Complete_F < params.row.RD_Complete_A
                    ? '#FDD1CE'
                    : params.row.RD_Complete_A === null
                    ? '#FDD1CE'
                    : '#AAFBC5',
                height: '100%',
                width: '100%',
              }}
            >
              <Stack
                justifyContent="center"
                sx={{
                  height: '100%',
                  width: '100%',
                  color:
                    params.row.RD_Complete_F < params.row.RD_Complete_A
                      ? 'error.main'
                      : 'success.main',
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
  ];

  const ProjectTaskLocationcolumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 160,
      flex: 0.4,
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
                LOCATION ID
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
              onClick={() => {
                TaskDetailsDialog.handleOpen();
              }}
            >
              <NextLink href="">{params.value}</NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      filterable: false,
      minWidth: 100,
      flex: 0.3,
      display: 'flex',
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
                Status
              </Typography>
            )}
          </>
        );
      },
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
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <SeverityPill
                sx={(theme) => ({
                  color: theme.palette[color].main,
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? 'transparent'
                      : convertHexToRGBA(theme.palette[color].main, 0.2),
                  borderColor: theme.palette[color].main,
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
      field: 'assignee',
      headerName: 'Assignee',
      minWidth: 160,
      flex: 0.4,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={140}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                {'Assignee'}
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
              width={140}
            />
          ) : (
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
                        avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                        '#FFFFFF',
                    }}
                    {...stringAvatar(params.value)}
                  />
                  {params.value}
                </Stack>
              </Box>
            </>
          )}
        </>
      ),
    },
    {
      field: 'locationType',
      headerName: 'Location Type',
      minWidth: 160,
      flex: 0.4,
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
                LOCATION TYPE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
  ];

  useEffect(() => {
    const initialColors = rows.map((row, index) => ({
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
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.myprojects.index}
                    variant="h2"
                  >
                    Projects
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    5G RAN Deployment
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
  }, [isMounted, setComponent, isCustomView]);

  return (
    <>
      <Stack>
        <Box>
          <Card>
            <div style={{ height: 'calc(100vh - 127px)' }}>
              {isMilestoneView && (
                <>
                  Check
                  {/* <StyledDataGrid
                  treeData
                  getTreeDataPath={getTreeDataPath}
                  rows={rowsMilestone}
                  columns={columnsTreeMilestone}
                  groupingColDef={groupingColDef}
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
                    sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
                    pinnedColumns: {
                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
                    },
                  }}
                  disableVirtualization
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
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
                    panel: {
                      anchorEl: filterButtonEl,
                    },
                    toolbar: {
                      setFilterButtonEl,
                      setFilterActive,
                      loadingState: loading,
                      showCreateButton: false,
                      showTrashButton: false,
                      buttonText: 'Create',
                      showCustomMenuAutoComplete: false,
                      showEllipsisButton: false,
                      showEllipsisMenuButton: false,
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
                            title: 'Task Assignment',
                            onClick: () => {
                              handleClose();
                              setTaskAssignment(true);
                              setMilestoneView(false);
                              setDateView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Responses',
                            onClick: () => {
                              handleClose();
                              setResponsesView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setDateView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Dates',
                            onClick: () => {
                              handleClose();
                              setDateView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'divider',
                            onClick: () => console.log('Divider'),
                          },
                          {
                            title: 'Custom',
                            onClick: () => {
                              DrawerOpen();
                              setActiveStep(0);
                              handleClose();
                              setToggleButtonOption(null);
                            },
                          },
                        ],
                      },
                      customMenuButtonPropsAutoComplete: {
                        endIcon: faChevronDown,
                        buttonColor: 'inherit',
                        buttonText: 'Bulk Update',
                        buttonVariant: 'outlined',
                        customComponent: (
                          <Autocomplete
                            options={['Task Assignment', 'Responses', 'Dates', 'Custom']}
                            value={selectedBulkLocation}
                            onChange={(event, newValue) => {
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
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Bulk Update"
                                variant="outlined"
                                size="small"
                                sx={{
                                  width: '180px',
                                  height: '42px',
                                  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                                    paddingTop: '9px',
                                    paddingBottom: '8px',
                                  },
                                }}
                              />
                            )}
                            clearOnEscape
                            disableClearable={!selectedBulkLocation} 
                          />
                        ),
                      },
                      RowSelectionModel: rowSelectionModel,
                      showExportButton: false,
                      showDensitySelector: false,
                      showColumnsButton: false,
                      toolbarSwitchView: (
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                          width="100%"
                        >
                          <Autocomplete
                            id="Locations"
                            options={[
                              'All Locations',
                              ...rowsResponses.map((option) => option.locationId),
                            ]}
                            value={selectedLocation}
                            onChange={(event, newValue) => {
                              setSelectedLocation(newValue || 'All Locations');
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Location"
                                variant="outlined"
                                size="small"
                                sx={{
                                  width: '180px',
                                  height: '42px',
                                  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                                    paddingTop: '9px',
                                    paddingBottom: '8px',
                                  },
                                }}
                              />
                            )}
                          />
                          <ToggleButtonGroup
                            color="primary"
                            value={toggleButtonOption}
                            exclusive
                            onChange={handleChange}
                            aria-label="Platform"
                            sx={{ height: '42px' }}
                          >
                            <ToggleButton
                              sx={{ textTransform: 'none' }}
                              value="Milestone"
                              onClick={() => {
                                setBoardView(false);
                                setDateView(false);
                                setTaskAssignment(false);
                                setMilestoneView(true);
                                setResponsesView(false);
                                setListView(false);
                                setSelectedBulkLocation('');
                              }}
                            >
                              Milestone
                            </ToggleButton>
                            <ToggleButton
                              sx={{ textTransform: 'none' }}
                              value="List"
                              onClick={() => {
                                setBoardView(false);
                                setDateView(false);
                                setTaskAssignment(false);
                                setMilestoneView(false);
                                setResponsesView(false);
                                setListView(true);
                                setSelectedBulkLocation('');
                              }}
                            >
                              List
                            </ToggleButton>
                            <ToggleButton
                              sx={{ textTransform: 'none' }}
                              value="Board"
                              onClick={() => {
                                setBoardView(true);
                                setDateView(false);
                                setTaskAssignment(false);
                                setMilestoneView(false);
                                setResponsesView(false);
                                setListView(false);
                                setSelectedBulkLocation('');
                              }}
                            >
                              Board
                            </ToggleButton>
                          </ToggleButtonGroup>
                        </Stack>
                      ),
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
                /> */}
                </>
              )}
              {isListView && (
                <StyledDataGrid
                  rows={rowsList}
                  // columns={treeListColumns}
                  columns={columnsTreeList}
                  density={density}
                  onDensityChange={(newDensity) => setDensity(newDensity)}
                  sx={dataGridStylesListView}
                  pagination={showPaginationList}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 100,
                      },
                    },
                    sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
                    columns: {
                      columnVisibilityModel: {
                        // progress: false,
                      },
                    },
                    pinnedColumns: {
                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'title'],
                    },
                  }}
                  disableVirtualization
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  pageSizeOptions={[25, 50, 100]}
                  checkboxSelection={false}
                  disableRowSelectionOnClick
                  disableAggregation
                  disableRowGrouping
                  hideFooter={true}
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
                      setColumnsButtonEl,
                      setFilterActive,
                      loadingState: loading,
                      showCreateButton: false,
                      showTrashButton: false,
                      buttonText: 'Create',
                      showCustomMenuAutoComplete: false,
                      showEllipsisButton: false,
                      showEllipsisMenuButton: false,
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
                            title: 'Task Assignment',
                            onClick: () => {
                              handleClose();
                              setTaskAssignment(true);
                              setMilestoneView(false);
                              setDateView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Responses',
                            onClick: () => {
                              handleClose();
                              setResponsesView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setDateView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Dates',
                            onClick: () => {
                              handleClose();
                              setDateView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'divider',
                            onClick: () => {
                              console.log('Divider');
                            },
                          },
                          {
                            title: 'Custom',
                            onClick: () => {
                              DrawerOpen();
                              setActiveStep(0);
                              handleClose();
                              setToggleButtonOption(null);
                            },
                          },
                        ],
                      },
                      customMenuButtonPropsAutoComplete: {
                        endIcon: faChevronDown,
                        buttonColor: 'inherit',
                        buttonText: 'Bulk Update',
                        buttonVariant: 'outlined',
                        customComponent: (
                          <Autocomplete
                            options={['Task Assignment', 'Responses', 'Dates', 'Custom']}
                            value={selectedBulkLocation}
                            onChange={(event, newValue) => {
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
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Bulk Update"
                                variant="outlined"
                                size="small"
                                sx={{
                                  width: '180px',
                                  height: '42px',
                                  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                                    paddingTop: '9px',
                                    paddingBottom: '8px',
                                  },
                                }}
                              />
                            )}
                            clearOnEscape
                            disableClearable={!selectedBulkLocation} // disable clear button when no value is selected
                          />
                        ),
                      },
                      RowSelectionModel: rowSelectionModel,
                      showExportButton: false,
                      showDensitySelector: false,
                      showColumnsButton: false,
                      toolbarSwitchView: (
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                          width="100%"
                        >
                          <Autocomplete
                            id="Locations"
                            options={[
                              'All Locations',
                              ...rowsResponses.map((option) => option.locationId),
                            ]}
                            value={selectedLocation}
                            onChange={(event, newValue) => {
                              setSelectedLocation(newValue || 'All Locations');
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Location"
                                variant="outlined"
                                size="small"
                                sx={{
                                  width: '180px',
                                  height: '42px',
                                  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                                    paddingTop: '9px',
                                    paddingBottom: '8px',
                                  },
                                }}
                              />
                            )}
                          />
                          <ToggleButtonGroup
                            color="primary"
                            value={toggleButtonOption}
                            exclusive
                            onChange={handleChange}
                            aria-label="Platform"
                            sx={{ height: '42px' }}
                          >
                            {/* <ToggleButton
                              sx={{ textTransform: 'none' }}
                              value="Milestone"
                              onClick={() => {
                                setBoardView(false);
                                setDateView(false);
                                setTaskAssignment(false);
                                setMilestoneView(true);
                                setResponsesView(false);
                                setListView(false);
                                setSelectedBulkLocation('');
                              }}
                            >
                              Milestone
                            </ToggleButton> */}
                            <ToggleButton
                              sx={{ textTransform: 'none' }}
                              value="List"
                              onClick={() => {
                                setBoardView(false);
                                setDateView(false);
                                setTaskAssignment(false);
                                setMilestoneView(false);
                                setResponsesView(false);
                                setListView(true);
                                setSelectedBulkLocation('');
                              }}
                            >
                              List
                            </ToggleButton>
                            <ToggleButton
                              sx={{ textTransform: 'none' }}
                              value="Board"
                              onClick={() => {
                                setBoardView(true);
                                setDateView(false);
                                setTaskAssignment(false);
                                setMilestoneView(false);
                                setResponsesView(false);
                                setListView(false);
                                setSelectedBulkLocation('');
                              }}
                            >
                              Board
                            </ToggleButton>
                          </ToggleButtonGroup>
                        </Stack>
                      ),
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
              {isTaskAssignment && (
                <StyledDataGrid
                  rows={projectTaskAssign}
                  columns={AssinmentColumns}
                  // density={density}
                  density="compact"
                  // onDensityChange={(newDensity) => setDensity(newDensity)}
                  sx={dataGridStylesListView}
                  className="editableDrawerTables"
                  pagination={showPaginationAssignment}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 100,
                      },
                    },
                    sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
                    pinnedColumns: {
                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
                    },
                  }}
                  disableVirtualization
                  cellSelection
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  getCellClassName={getCellClassName}
                  pageSizeOptions={[25, 50, 100]}
                  checkboxSelection={true}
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
                      setColumnsButtonEl,
                      setFilterActive,
                      loadingState: loading,
                      showCreateButton: false,
                      showTrashButton: false,
                      buttonText: 'Create',
                      showCustomIconButtons: true,
                      customIconButtons: [
                        <Stack
                          alignItems="center"
                          direction="row"
                          flexWrap="wrap"
                          spacing={2}
                          key={1}
                        >
                          <Typography
                            variant="caption"
                            sx={{ ml: '0 !important' }}
                          >
                            5 min ago
                          </Typography>
                          <FormGroup>
                            <FormControlLabel
                              sx={{
                                mr: 0,
                                '& .MuiTypography-root': { fontSize: '14px', fontWeight: 500 },
                              }}
                              control={<Switch defaultChecked />}
                              label="Autosave"
                            />
                          </FormGroup>
                        </Stack>,
                      ],
                      showCustomMenuAutoComplete: false,
                      showEllipsisMenuButton: false,
                      showEllipsisButton: false,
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
                      showEllipsisButtonNoCheck: true,
                      menuItemsNoCheck: [
                        {
                          text: 'Set as default view',
                          onClick: handleSetDefaultView,
                        },
                      ],
                      showCustomMenuButton2: true,
                      customMenuButtonProps2: {
                        endIcon: faChevronDown,
                        buttonColor: 'primary',
                        buttonText: 'Task Assignment',
                        buttonVariant: 'outlined',
                        menuItems: [
                          {
                            title: 'Task Assignment',
                            onClick: () => {
                              handleClose();
                              setTaskAssignment(true);
                              setMilestoneView(false);
                              setDateView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                            },
                          },
                          {
                            title: 'Responses',
                            onClick: () => {
                              handleClose();
                              setResponsesView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setDateView(false);
                              setListView(false);
                              setBoardView(false);
                            },
                          },
                          {
                            title: 'Dates',
                            onClick: () => {
                              handleClose();
                              setDateView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                            },
                          },
                          {
                            title: 'divider',
                            onClick: () => {
                              console.log('Divider');
                            },
                          },
                          {
                            title: 'Custom',
                            onClick: () => {
                              DrawerOpen();
                              setActiveStep(0);
                              handleClose();
                              setToggleButtonOption(null);
                            },
                          },
                        ],
                      },
                      customMenuButtonPropsAutoComplete: {
                        endIcon: faChevronDown,
                        buttonColor: 'primary',
                        buttonText: 'Task Assignment',
                        buttonVariant: 'outlined',
                        customComponent: (
                          <Autocomplete
                            options={['Task Assignment', 'Responses', 'Dates', 'Custom']}
                            value={selectedBulkLocation}
                            onChange={(event, newValue) => {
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
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Bulk Update"
                                variant="outlined"
                                size="small"
                                sx={{
                                  width: '180px',
                                  height: '42px',
                                  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                                    paddingTop: '9px',
                                    paddingBottom: '8px',
                                  },
                                }}
                              />
                            )}
                            clearOnEscape
                            disableClearable={!selectedBulkLocation} // disable clear button when no value is selected
                          />
                        ),
                      },
                      showExportButton: false,
                      showDensitySelector: false,
                      showColumnsButton: false,
                      toolbarSwitchView: (
                        <ToggleButtonGroup
                          color="primary"
                          value={toggleButtonOption}
                          exclusive
                          onChange={handleChange}
                          aria-label="Platform"
                          sx={{ height: '42px' }}
                        >
                          {/* <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Milestone"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(true);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Milestone
                          </ToggleButton> */}
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="List"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(true);
                              setSelectedBulkLocation('');
                            }}
                          >
                            List
                          </ToggleButton>
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Board"
                            onClick={() => {
                              setBoardView(true);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Board
                          </ToggleButton>
                        </ToggleButtonGroup>
                      ),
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
              {isResponsesView && (
                <StyledDataGrid
                  rows={rowsResponses}
                  columns={ResponsesColumns}
                  columnGroupingModel={columnResponsesGroup}
                  density="compact"
                  // onDensityChange={(newDensity) => setDensity(newDensity)}
                  className="editableDrawerTables multiple-headers"
                  sx={dataGridStylesListView}
                  pagination={showPaginationResponses}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 100,
                      },
                    },
                    sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
                    pinnedColumns: {
                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
                    },
                  }}
                  disableVirtualization
                  cellSelection
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  pageSizeOptions={[25, 50, 100]}
                  checkboxSelection={true}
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
                      loadingState: loading,
                      showCreateButton: false,
                      showTrashButton: false,
                      buttonText: 'Create',
                      showCustomIconButtons: true,
                      customIconButtons: [
                        <Stack
                          alignItems="center"
                          direction="row"
                          flexWrap="wrap"
                          spacing={2}
                          key={1}
                        >
                          <Typography
                            variant="caption"
                            sx={{ ml: '0 !important' }}
                          >
                            5 min ago
                          </Typography>
                          <FormGroup>
                            <FormControlLabel
                              sx={{
                                mr: 0,
                                '& .MuiTypography-root': { fontSize: '14px', fontWeight: 500 },
                              }}
                              control={<Switch defaultChecked />}
                              label="Autosave"
                            />
                          </FormGroup>
                        </Stack>,
                      ],
                      showCustomMenuAutoComplete: false,
                      showEllipsisMenuButton: false,
                      showEllipsisButton: false,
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
                      showEllipsisButtonNoCheck: true,
                      menuItemsNoCheck: [
                        {
                          text: 'Set as default view',
                          onClick: handleSetDefaultView,
                        },
                      ],
                      showCustomMenuButton2: true,
                      customMenuButtonProps2: {
                        endIcon: faChevronDown,
                        buttonColor: 'primary',
                        buttonText: 'Responses',
                        buttonVariant: 'outlined',
                        menuItems: [
                          {
                            title: 'Task Assignment',
                            onClick: () => {
                              handleClose();
                              setTaskAssignment(true);
                              setMilestoneView(false);
                              setDateView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Responses',
                            onClick: () => {
                              handleClose();
                              setResponsesView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setDateView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Dates',
                            onClick: () => {
                              handleClose();
                              setDateView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'divider',
                            onClick: () => {
                              console.log('Divider');
                            },
                          },
                          {
                            title: 'Custom',
                            onClick: () => {
                              DrawerOpen();
                              setActiveStep(0);
                              handleClose();
                              setToggleButtonOption(null);
                            },
                          },
                        ],
                      },
                      customMenuButtonPropsAutoComplete: {
                        endIcon: faChevronDown,
                        buttonColor: 'primary',
                        buttonText: 'Responses',
                        buttonVariant: 'outlined',
                        customComponent: (
                          <Autocomplete
                            options={['Task Assignment', 'Responses', 'Dates', 'Custom']}
                            value={selectedBulkLocation}
                            onChange={(event, newValue) => {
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
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Bulk Update"
                                variant="outlined"
                                size="small"
                                sx={{
                                  width: '180px',
                                  height: '42px',
                                  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                                    paddingTop: '9px',
                                    paddingBottom: '8px',
                                  },
                                }}
                              />
                            )}
                            clearOnEscape
                            disableClearable={!selectedBulkLocation} // disable clear button when no value is selected
                          />
                        ),
                      },
                      showExportButton: false,
                      showDensitySelector: false,
                      showColumnsButton: false,
                      toolbarSwitchView: (
                        <ToggleButtonGroup
                          color="primary"
                          value={toggleButtonOption}
                          exclusive
                          onChange={handleChange}
                          aria-label="Platform"
                          sx={{ height: '42px' }}
                        >
                          {/* <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Milestone"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(true);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Milestone
                          </ToggleButton> */}
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="List"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(true);
                              setSelectedBulkLocation('');
                            }}
                          >
                            List
                          </ToggleButton>
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Board"
                            onClick={() => {
                              setBoardView(true);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Board
                          </ToggleButton>
                        </ToggleButtonGroup>
                      ),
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
              {isDateView && (
                <StyledDataGrid
                  className="editableDrawerTables multiple-headers"
                  rows={rowsDate}
                  columns={DateColumns}
                  columnGroupingModel={columnDateGroup}
                  // density={density}
                  // onDensityChange={(newDensity) => setDensity(newDensity)}
                  density="compact"
                  sx={dataGridStylesListView}
                  pagination={showPaginationRowsDate}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 100,
                      },
                    },
                    sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
                    pinnedColumns: {
                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
                    },
                  }}
                  disableVirtualization
                  cellSelection
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  pageSizeOptions={[25, 50, 100]}
                  checkboxSelection={true}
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
                      loadingState: loading,
                      showCreateButton: false,
                      showTrashButton: false,
                      buttonText: 'Create',
                      showCustomIconButtons: true,
                      customIconButtons: [
                        <Stack
                          alignItems="center"
                          direction="row"
                          flexWrap="wrap"
                          spacing={2}
                          key={1}
                        >
                          <Typography
                            variant="caption"
                            sx={{ ml: '0 !important' }}
                          >
                            5 min ago
                          </Typography>
                          <FormGroup>
                            <FormControlLabel
                              sx={{
                                mr: 0,
                                '& .MuiTypography-root': { fontSize: '14px', fontWeight: 500 },
                              }}
                              control={<Switch defaultChecked />}
                              label="Autosave"
                            />
                          </FormGroup>
                        </Stack>,
                      ],
                      showCustomMenuAutoComplete: false,
                      showEllipsisMenuButton: false,
                      showEllipsisButton: false,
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
                      showEllipsisButtonNoCheck: true,
                      menuItemsNoCheck: [
                        {
                          text: 'Set as default view',
                          onClick: handleSetDefaultView,
                        },
                      ],
                      showCustomMenuButton2: true,
                      customMenuButtonProps2: {
                        endIcon: faChevronDown,
                        buttonColor: 'primary',
                        buttonText: 'Dates',
                        buttonVariant: 'outlined',
                        menuItems: [
                          {
                            title: 'Task Assignment',
                            onClick: () => {
                              handleClose();
                              setTaskAssignment(true);
                              setMilestoneView(false);
                              setDateView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Responses',
                            onClick: () => {
                              handleClose();
                              setResponsesView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setDateView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Dates',
                            onClick: () => {
                              handleClose();
                              setDateView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'divider',
                            onClick: () => {
                              console.log('Divider');
                            },
                          },
                          {
                            title: 'Custom',
                            onClick: () => {
                              DrawerOpen();
                              setActiveStep(0);
                              handleClose();
                              setToggleButtonOption(null);
                            },
                          },
                        ],
                      },
                      customMenuButtonPropsAutoComplete: {
                        endIcon: faChevronDown,
                        buttonColor: 'primary',
                        buttonText: 'Dates',
                        buttonVariant: 'outlined',
                        customComponent: (
                          <Autocomplete
                            options={['Task Assignment', 'Responses', 'Dates', 'Custom']}
                            value={selectedBulkLocation}
                            onChange={(event, newValue) => {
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
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Bulk Update"
                                variant="outlined"
                                size="small"
                                sx={{
                                  width: '180px',
                                  height: '42px',
                                  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                                    paddingTop: '9px',
                                    paddingBottom: '8px',
                                  },
                                }}
                              />
                            )}
                            clearOnEscape
                            disableClearable={!selectedBulkLocation} // disable clear button when no value is selected
                          />
                        ),
                      },
                      showExportButton: false,
                      showDensitySelector: false,
                      showColumnsButton: false,
                      toolbarSwitchView: (
                        <ToggleButtonGroup
                          color="primary"
                          value={toggleButtonOption}
                          exclusive
                          onChange={handleChange}
                          aria-label="Platform"
                          sx={{ height: '42px' }}
                        >
                          {/* <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Milestone"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(true);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Milestone
                          </ToggleButton> */}
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="List"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(true);
                              setSelectedBulkLocation('');
                            }}
                          >
                            List
                          </ToggleButton>
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Board"
                            onClick={() => {
                              setBoardView(true);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Board
                          </ToggleButton>
                        </ToggleButtonGroup>
                      ),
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
              {isBoardView && (
                <>
                  <Grid
                    container
                    spacing={2}
                    sx={{
                      padding: '21px 26px 10px 24px',
                      borderBottom: `1px solid ${theme.palette.divider}`,
                    }}
                  >
                    <Grid
                      xs={9}
                      md={9}
                      lg={9}
                      xl={9}
                      padding={0}
                    >
                      <Stack
                        alignItems={{ xs: 'flex-start', lg: 'center' }}
                        direction={{ xs: 'column', lg: 'row' }}
                        flexWrap="wrap"
                        spacing={2}
                      >
                        {/* <Button
                          variant="contained"
                          sx={{ ml: '1px' }}
                          startIcon={<FontAwesomeIcon icon={faPlus} />}
                          onClick={() => {
                            //router.push(paths.dashboard.locations.tasks.createTask.index);
                          }}
                        >
                          Create
                        </Button> */}
                        <Box
                          component="form"
                          sx={{
                            borderRadius: '8px',
                          }}
                        >
                          <OutlinedInput
                            sx={{
                              width: '100%',
                              maxWidth: '300px',
                              minWidth: '283px',
                            }}
                            defaultValue=""
                            fullWidth
                            inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                            placeholder="Search"
                            startAdornment={
                              <InputAdornment position="start">
                                <FontAwesomeIcon
                                  icon={faMagnifyingGlass}
                                  color="palette.neutral[500]"
                                />
                              </InputAdornment>
                            }
                          />
                        </Box>
                        <CustomMenuButton
                          endIcon={faChevronDown}
                          buttonColor="primary"
                          buttonText="Bulk Update"
                          buttonVariant="outlined"
                          menuItems={[
                            {
                              title: 'Task Assignmennt',
                              onClick: () => {
                                handleClose();
                                setTaskAssignment(true);
                                setMilestoneView(false);
                                setDateView(false);
                                setResponsesView(false);
                                setListView(false);
                                setBoardView(false);
                                setToggleButtonOption(null);
                              },
                            },
                            {
                              title: 'Responses',
                              onClick: () => {
                                handleClose();
                                setResponsesView(true);
                                setTaskAssignment(false);
                                setMilestoneView(false);
                                setDateView(false);
                                setListView(false);
                                setBoardView(false);
                                setToggleButtonOption(null);
                              },
                            },
                            {
                              title: 'Dates',
                              onClick: () => {
                                handleClose();
                                setDateView(true);
                                setTaskAssignment(false);
                                setMilestoneView(false);
                                setResponsesView(false);
                                setListView(false);
                                setBoardView(false);
                                setToggleButtonOption(null);
                              },
                            },
                            {
                              title: 'divider',
                              onClick: () => {
                                console.log('Divider');
                              },
                            },
                            {
                              title: 'Custom',
                              onClick: () => {
                                DrawerOpen();
                                setActiveStep(0);
                                handleClose();
                                setToggleButtonOption(null);
                              },
                            },
                          ]}
                        />
                      </Stack>
                    </Grid>
                    <Grid
                      xs={3}
                      md={3}
                      lg={3}
                      xl={3}
                      padding={0}
                      sx={{ display: 'flex', justifyContent: 'flex-end' }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="flex-end"
                        gap={1}
                        width="100%"
                      >
                        <Autocomplete
                          id="Locations"
                          options={[
                            'All Locations',
                            ...rowsResponses.map((option) => option.locationId),
                          ]}
                          value={selectedLocation}
                          onChange={(event, newValue) => {
                            setSelectedLocation(newValue || 'All Locations');
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Location"
                              variant="outlined"
                              size="small"
                              sx={{
                                width: '180px',
                                height: '42px',
                                '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                                  paddingTop: '9px',
                                  paddingBottom: '8px',
                                },
                              }}
                            />
                          )}
                        />
                        <ToggleButtonGroup
                          color="primary"
                          value={toggleButtonOption}
                          exclusive
                          onChange={handleChange}
                          aria-label="Platform"
                          sx={{ height: '42px' }}
                        >
                          {/* <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Milestone"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(true);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Milestone
                          </ToggleButton> */}
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="List"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(true);
                              setSelectedBulkLocation('');
                            }}
                          >
                            List
                          </ToggleButton>
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Board"
                            onClick={() => {
                              setBoardView(true);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Board
                          </ToggleButton>
                        </ToggleButtonGroup>
                      </Stack>
                    </Grid>
                  </Grid>
                  <Stack mt={2}>
                    <TaskBoardView
                      AllLocations={selectAllLocations}
                      onValueChange={LocationDrawerOpen}
                      onAttachmentClick={TaskDetailsDialog.handleOpen}
                    />
                  </Stack>
                </>
              )}
              {isCustomView && (
                <StyledDataGrid
                  rows={rowsResponses}
                  columns={ResponsesColumns}
                  columnGroupingModel={columnResponsesGroup}
                  // density={density}
                  density="compact"
                  //onDensityChange={(newDensity) => setDensity(newDensity)}
                  className="editableDrawerTables multiple-headers"
                  sx={dataGridStylesListView}
                  pagination={showPaginationResponses}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 100,
                      },
                    },
                    sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
                    pinnedColumns: {
                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
                    },
                  }}
                  disableVirtualization
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  pageSizeOptions={[25, 50, 100]}
                  checkboxSelection={true}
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
                      loadingState: loading,
                      showCreateButton: false,
                      showTrashButton: false,
                      buttonText: 'Create',
                      showCustomIconButtons: true,
                      customIconButtons: [
                        <Stack
                          alignItems="center"
                          direction="row"
                          flexWrap="wrap"
                          spacing={2}
                          key={1}
                        >
                          <Typography
                            variant="caption"
                            sx={{ ml: '0 !important' }}
                          >
                            5 min ago
                          </Typography>
                          <FormGroup>
                            <FormControlLabel
                              sx={{
                                mr: 0,
                                '& .MuiTypography-root': { fontSize: '14px', fontWeight: 500 },
                              }}
                              control={<Switch defaultChecked />}
                              label="Autosave"
                            />
                          </FormGroup>
                        </Stack>,
                      ],

                      showCustomMenuAutoComplete: false,
                      showEllipsisMenuButton: false,
                      showEllipsisButton: false,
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
                      showEllipsisButtonNoCheck: true,
                      menuItemsNoCheck: [
                        {
                          text: 'Set as default view',
                          onClick: handleSetDefaultView,
                        },
                      ],
                      showCustomMenuButton2: true,
                      customMenuButtonProps2: {
                        endIcon: faChevronDown,
                        buttonColor: 'primary',
                        buttonText: 'Custom',
                        buttonVariant: 'outlined',
                        menuItems: [
                          {
                            title: 'Task Assignment',
                            onClick: () => {
                              handleClose();
                              setTaskAssignment(true);
                              setMilestoneView(false);
                              setDateView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Responses',
                            onClick: () => {
                              handleClose();
                              setResponsesView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setDateView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'Dates',
                            onClick: () => {
                              handleClose();
                              setDateView(true);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setBoardView(false);
                              setToggleButtonOption(null);
                            },
                          },
                          {
                            title: 'divider',
                            onClick: () => {
                              console.log('Divider');
                            },
                          },
                          {
                            title: 'Custom',
                            onClick: () => {
                              DrawerOpen();
                              setActiveStep(0);
                              handleClose();
                              setToggleButtonOption(null);
                            },
                          },
                        ],
                      },
                      customMenuButtonPropsAutoComplete: {
                        endIcon: faChevronDown,
                        buttonColor: 'primary',
                        buttonText: 'Custom',
                        buttonVariant: 'outlined',
                        customComponent: (
                          <Autocomplete
                            options={['Task Assignment', 'Responses', 'Dates', 'Custom']}
                            value={selectedBulkLocation}
                            renderOption={(props, option) => (
                              <MenuItem
                                {...props}
                                onClick={() => handleCustomViewClick(option)}
                              >
                                {option}
                              </MenuItem>
                            )}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Bulk Update"
                                variant="outlined"
                                size="small"
                                sx={{
                                  width: '180px',
                                  height: '42px',
                                  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                                    paddingTop: '9px',
                                    paddingBottom: '8px',
                                  },
                                }}
                              />
                            )}
                            clearOnEscape
                            disableClearable={!selectedBulkLocation} // disable clear button when no value is selected
                          />
                        ),
                      },
                      showExportButton: false,
                      showDensitySelector: false,
                      showColumnsButton: false,
                      toolbarSwitchView: (
                        <ToggleButtonGroup
                          color="primary"
                          value={toggleButtonOption}
                          exclusive
                          onChange={handleChange}
                          aria-label="Platform"
                          sx={{ height: '42px' }}
                        >
                          {/* <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Milestone"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(true);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Milestone
                          </ToggleButton> */}
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="List"
                            onClick={() => {
                              setBoardView(false);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(true);
                              setSelectedBulkLocation('');
                            }}
                          >
                            List
                          </ToggleButton>
                          <ToggleButton
                            sx={{ textTransform: 'none' }}
                            value="Board"
                            onClick={() => {
                              setBoardView(true);
                              setDateView(false);
                              setTaskAssignment(false);
                              setMilestoneView(false);
                              setResponsesView(false);
                              setListView(false);
                              setSelectedBulkLocation('');
                            }}
                          >
                            Board
                          </ToggleButton>
                        </ToggleButtonGroup>
                      ),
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
            <MenuItem onClick={handleClose}>Edit</MenuItem>
            <MenuItem onClick={handleClose}>Delete</MenuItem>
          </Menu>
        </Box>
      </Stack>
      <TaskDetailsDrawer
        onClose={TaskDetailsDialog.handleClose}
        open={TaskDetailsDialog.open}
      />

      <CustomDrawer
        isOpen={openDrawer}
        onClose={DrawerClose}
        title={'Tasks'}
        subTitle={'Bulk Update'}
        showComponent={true}
        fullWidthDrawer={true}
        contentPadding={0}
        component={
          <>
            <Stepper
              sx={{ minWidth: '650px' }}
              nonLinear
              activeStep={activeStep}
            >
              {steps.map((label, index) => (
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
        content={
          <>
            <BulkUpdateDrawer
              currentStep={activeStep}
              onNext={() => {
                handleNext();
                console.log(activeStep);
              }}
            />
          </>
        }
        actionButton={
          <>
            <Button
              onClick={() => {
                DrawerClose();
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              disabled={activeStep === 0 ? true : false}
              onClick={() => {
                if (activeStep < 2) {
                  handleNext();
                } else {
                  DrawerClose();
                  setCustomView(true);

                  setDateView(false);
                  setTaskAssignment(false);
                  setMilestoneView(false);
                  setResponsesView(false);
                  setListView(false);
                  setBoardView(false);
                }
              }}
              variant="contained"
            >
              {activeStep !== 2 ? 'Next' : 'Finish'}
            </Button>
          </>
        }
      />

      <CustomDrawer
        isOpen={openLocationDrawer}
        onClose={LocationDrawerClose}
        title={'RAD Center Information'}
        subTitle={'Locations'}
        contentPadding={0}
        actionButton={
          <IconButton onClick={LocationDrawerClose}>
            <FontAwesomeIcon icon={faTimes} />
          </IconButton>
        }
        content={
          <div style={{ height: 'calc(100vh - 84px)' }}>
            <StyledDataGrid
              rows={filteredLocationData}
              columns={ProjectTaskLocationcolumns}
              density={density}
              onDensityChange={(newDensity) => setDensity(newDensity)}
              sx={dataGridStylesListView}
              pagination={showPaginationFilteredLocationData}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
              }}
              getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100]}
              checkboxSelection={false}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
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
                  showCustomMenuButton: false,
                  showEllipsisMenuButton: false,
                  showEllipsisButton: false,
                  showColumnsButton: false,
                  showDensitySelector: false,
                  showExportButton: false,
                  toolbarSwitchView: (
                    <ToggleButtonGroup
                      color="primary"
                      value={toggleButtonLocationOption}
                      exclusive
                      onChange={handleLocationChange}
                      aria-label="Platform"
                      sx={{ height: '42px' }}
                    >
                      <ToggleButton
                        sx={{ textTransform: 'none' }}
                        value="All"
                        onClick={() => {
                          handleChipClick('All');
                        }}
                      >
                        All
                      </ToggleButton>
                      <ToggleButton
                        sx={{ textTransform: 'none' }}
                        value="In Progress"
                        onClick={() => {
                          handleChipClick('In Progress');
                        }}
                      >
                        In Progress
                      </ToggleButton>
                      <ToggleButton
                        sx={{ textTransform: 'none' }}
                        value="Completed"
                        onClick={() => {
                          handleChipClick('Completed');
                        }}
                      >
                        Completed
                      </ToggleButton>
                    </ToggleButtonGroup>
                  ),
                },
              }}
            />
          </div>
        }
      />
    </>
  );
};

export default Page;
