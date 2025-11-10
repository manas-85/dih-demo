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
  faTriangleExclamation,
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
import { locationData } from 'src/app/dashboard/assets/asset-listing/material-request/table-data/locationSliderData';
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
import { SelectMultipleLocationDrawer } from 'src/app/dashboard/tickets/tickets-select-multi-location-drawer/selectMultiLocationsDrawer';
import { rows } from 'src/app/dashboard/assets/asset-listing/material-request/table-data/material-request';
import AssetsAssignDrawer from 'src/app/dashboard/locations/location-details/[id]/[locationCode]/assets/assets-assign-drawer';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import { bytesToSize } from 'src/lib/utils/bytes-to-size';
import { FileIcon } from 'src/components/file-icon';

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
  },
  {
    id: 1,
    name: 'CT100A',
  },
  {
    id: 2,
    name: 'VA100A',
  },
  {
    id: 3,
    name: 'PA102B',
  },
  {
    id: 4,
    name: 'OH102A',
  },
  {
    id: 5,
    name: 'NY100B',
  },
  {
    id: 6,
    name: 'NY08E',
  },
  {
    id: 7,
    name: 'MI104G',
  },
  {
    id: 8,
    name: 'IN04B',
  },
];

const BOM = [
  {
    id: 0,
    name: 'Bill of Materials',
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

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const AssetAssignDialog = useDialog();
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

  const [drawerOpen, setDraweropen] = useState<boolean>(false);
  const [isSuccessDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);

  const [isDeactivateDialogOpen, setDeactivateDialogOpen] = React.useState(false);

  const [selectedProject, setSelectedProject] = useState<string[]>([]);
  const [multipleLocationDrawer, setMultipleLocationDrawer] = useState<boolean>(false);
  const [selectedBOM, setSelectedBOM] = useState<string[]>([]);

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
  };

  const handleMultipleLocationDrawerClose = () => {
    setMultipleLocationDrawer(false);
  };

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
      field: 'entityType',
      headerName: 'Entity Type',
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
                Entity Type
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
    {
      field: 'locationManager',
      headerName: 'Location Manager',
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
                Location Manager
              </Typography>
            )}
          </>
        );
      },
    },
  ];
  const columns: GridColDef[] = [
    {
      field: 'materialRequestId',
      headerName: 'Material Request ID',
      minWidth: 180,
      flex: 1,
      display: 'flex',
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
              Material Request ID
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
              }}
            >
              <Link
                component={RouterLink}
                href={paths.dashboard.assets.materialRequest.bom.index}
              >
                {params.value}
              </Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'bom',
      headerName: 'BOM',
      minWidth: 150,
      flex: 1,
      display: 'flex',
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
              BOM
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
      field: 'project',
      headerName: 'Project',
      minWidth: 150,
      flex: 1,
      display: 'flex',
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
              Project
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
      field: 'locations',
      headerName: 'Location(s)',
      minWidth: 150,
      flex: 1,
      display: 'flex',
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
              Location(s)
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
      field: 'createdOn',
      headerName: 'Created On',
      minWidth: 200,
      flex: 1,
      display: 'flex',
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
              Created On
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
              width={160}
            />
          ) : (
            <Box>
              {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
              {formatCustomTime(params.row.time, storedTimeFormat)}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'createdBy',
      headerName: 'Created By',
      minWidth: 100,
      flex: 1,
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
                Created By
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
            <Box>
              <Stack
                direction="row"
                gap={0.5}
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
              onClick={(e) => {
                handleProjectBtn(e, params.row.id);
              }}
              disabled={mainGridSelectedRows.length > 1}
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

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);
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

  // Create Drawer Items End

  // Location Drawer Start

  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [selectedLocationRows, setSelectedLocationRows] = React.useState<any>([]);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [showAllRows, setShowAllRows] = React.useState(true);
  const [locationRowsAssign, setLocationRowsAssign] = React.useState(locationData);
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationData.length} rows`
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
    setSelectedRows(locationData.map((row) => row.id));
    setSelectedLocationRows(locationData.map((row) => row.locationId));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setAllRowSelectionButtonText(`Select all ${locationData.length} rows`);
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

  const [isUploadDone, setUploadDone] = useState<boolean>(false);
  const checkLocationData = () => {
    if (selectedRows?.length < 1) {
      setSelectedLocations(false);
    } else {
      setSelectedLocations(true);
    }
  };

  // Location Drawer End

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
    const initialColors = rows.map((row: any, index: number) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    const isHeaderCreateTicket = localStorage.getItem('createAsset') === 'true';

    if (isHeaderCreateTicket) {
      setCreateDrawer(true);
    }

    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Material Request"
          showProjectInfo={false}
          subTitle="Efficiently manage and monitor all asset data within a centralized system"
        />
      );
    }
  }, [isMounted, setComponent]);

  const handleProjectChange = (event: React.SyntheticEvent, newValue: string | null) => {
    const newProject = (newValue ?? '') as string;
    setSelectedProject([newProject]);
  };
  const handleBOMChange = (event: React.SyntheticEvent, newValue: string | null) => {
    const newBOM = (newValue ?? '') as string;
    setSelectedBOM([newBOM]);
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
            height: tabletSize ? 'calc(100vh - 352px)' : 'calc(100vh - 236px)',
            width: '100%',
          }}
        >
          <StyledDataGrid
            rows={rows}
            columns={columns}
            density={density}
            onDensityChange={(newDensity) => setDensity(newDensity)}
            disableVirtualization
            sx={{
              ...dataGridStylesListView,
            }}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              // pinnedColumns: {
              //   // left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
              //   right: ['Actions'],
              // },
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
                showCreateButton: true,
                showFilterButton: false,
                // buttonText: 'Create',
                onCreateButtonClick: () => {
                  createDrawerOpen();
                  handleClose();
                },
                buttonText: 'Create',
                showCustomMenuButton: true,
                showEllipsisMenuButton: false,
                showTrashButton: true,
                onTrashButtonClick: () => {
                  // setDialogOpen(true);
                  setUnarchiveSingleOpen(true);
                },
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
              },
              columnsPanel: {
                sx: {
                  '& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child':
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
            // setDraweropen(true);
            handleClose();
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            console.log('Delete clicked');
            setDialogOpen(true);
          }}
        >
          Delete
        </MenuItem>
      </Menu>
      <CustomDrawer
        isOpen={createDrawer}
        onClose={createDrawerCloseByMistake}
        title={'Material Request'}
        subTitle={'Create Material Request'}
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
                  selectedLocationRows.length > 0 &&
                  selectedLocationRows[0] !== '' &&
                  selectedBOM.length > 0 &&
                  selectedBOM[0] !== ''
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
                      BOM <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id="BOM"
                        className="no-label-autocomplete-field"
                        fullWidth
                        options={BOM.map((type) => type.name).concat(selectedBOM)}
                        onChange={handleBOMChange}
                        value={
                          selectedBOM.length > 0 && selectedBOM[0] !== '' ? selectedBOM[0] : null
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
                            placeholder="BOM"
                            required
                          />
                        )}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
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
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      {' '}
                      Location(s) <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      {!selectedLocations ? (
                        <Button
                          variant="outlined"
                          color="primary"
                          onClick={() => {
                            setMultipleLocationDrawer(true);
                          }}
                          sx={{
                            width: '100%',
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
                              }}
                            >
                              Clear All
                            </Button>
                          </Stack>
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

      <AssetsAssignDrawer
        onClose={AssetAssignDialog.handleClose}
        onUpdate={() => {
          AssetAssignDialog.handleClose();
          showSnackbar('success', 'The asset has been updated successfully.');
        }}
        open={AssetAssignDialog.open}
      />
      {/* ------------------------- Bulk Creation Drawer ------------------------- */}

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Asset(s)'}
        content={'Are you sure you want to delete the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'Asset(s) deleted successfully.');
          setDialogOpen(false);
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
          localStorage.setItem('createAsset', 'false');
        }}
      />
      <CustomDrawer
        isOpen={multipleLocationDrawer}
        onClose={handleMultipleLocationDrawerClose}
        title={'Create Asset'}
        subTitle={'Select Multiple Locations'}
        contentPadding={0}
        drawerWidth={'50vw'}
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
                height: clearSelectionWarning ? 'calc(100vh - 181px)' : 'calc(100vh - 96px)',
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
                onDensityChange={(newDensity) => setDensity(newDensity)}
                pagination={showPaginationLocationAssign}
                cellSelection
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
                    setMainGridSelectedRows(newRowSelectionModel);
                  }
                  checkboxSelectionVisibleOnly &&
                  newRowSelectionModel.length >= paginationModel.pageSize
                    ? setAllRowDrawerSelection(true)
                    : setAllRowDrawerSelection(false);

                  setSelectedRows(newRowSelectionModel);
                  // Map the selected row IDs to their corresponding locationId
                  const selectedLocationsIds = locationData
                    .filter((row) => newRowSelectionModel.includes(row.id))
                    .map((row) => row.locationId);

                  // Update the selected location IDs
                  setSelectedLocationRows(selectedLocationsIds);
                }}
              />
            </div>
          </>
        }
      />
    </>
  );
};

export default Page;
