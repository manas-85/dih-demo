'use client';

import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useTheme } from '@mui/material/styles';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { paths } from 'src/paths';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  styled,
  Avatar,
  AvatarGroup,
  Box,
  Breadcrumbs,
  Card,
  CardContent,
  Chip,
  Icon,
  IconButton,
  LinearProgress,
  LinearProgressProps,
  Link,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  SvgIcon,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Divider,
  Button,
  OutlinedInput,
  InputAdornment,
} from '@mui/material';
import { Scrollbar } from 'src/components/scrollbar';
import Grid from '@mui/material/Unstable_Grid2';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleDown,
  faFileExport,
  faTriangleExclamation,
  faPrint,
  faTimer,
  faBallotCheck,
  faPlus,
  faLinkSlash,
  faHandshake,
  faCheck,
  faClipboardList,
  faFilePen,
  faVanShuttle,
  faBoxOpen,
  faChartMixed,
  faAngleRight,
  faCompress,
  faExpand,
} from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faClock, faCircle, faComment } from '@fortawesome/pro-solid-svg-icons';
import CircleIcon from '@mui/icons-material/Circle';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-solid-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import CustomGroupButton from 'src/custom-components/custom-group-button/custom-group-button';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { DonutProgress } from '../../../../asset-management/charts/donut-progress';
import { OVProgress } from '../../../../asset-management/charts/ov-progress';
import { AAProgress } from '../../../../asset-management/charts/aa-progress';
import { PMProgress } from '../../../../asset-management/charts/pm-progress';
import {
  convertHexToRGBA,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  NoRowsWithMsg,
  StyledDataGrid,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  GridColDef,
  GridDensity,
  GridFilterModel,
  GridPaginationModel,
  GridRowSelectionModel,
  GridValidRowModel,
} from '@mui/x-data-grid-premium';
import { SeverityPill } from 'src/components/severity-pill';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import { TicketsEdit } from 'src/app/dashboard/tickets/tickets-edit-drawer/customTicketsEdit';
import { PMticketsData, ADticketsData, OVticketsData } from '../tickets-tree-data/treeData';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {
  faSquareExclamation,
  faMagnifyingGlass,
  faXmark,
  faArrowUp,
} from '@fortawesome/pro-regular-svg-icons';
import { useRouter } from 'next/navigation';
import {
  maintenanceType,
  linkedAssetDrawerRows,
  linkedMoveRequestDrawerRows,
} from 'src/app/dashboard/tickets/table-data/ticket-table';
import { LinkedTicketsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-tickets-details-drawer';

type TimelineItemType = {
  id: number;
  title: string;
  date: string;
  time: string;
  assignee: string;
  assigneeName: string;
  ABGcolor: string;
};

type TimelineItemProps = {
  item: TimelineItemType;
  timelineLength: number;
};

// --------------------------------------------------- Preventive Maintenance -----------------------------------------------------

const AssetsOverview1 = [
  {
    id: 0,
    title: 'Asset Created',
    value: '1/20/2025 - 12:48 PM',
  },
  {
    id: 1,
    title: 'Last Activated',
    value: '1/20/2025 - 12:53 PM',
  },
  {
    id: 2,
    title: 'Last Deactivated',
    value: '1/20/2025 - 12:48 PM',
  },
  {
    id: 3,
    title: 'Project',
    value: 'None',
  },
  {
    id: 4,
    title: 'Location(s)',
    value: 'FL04A',
  },
  {
    id: 5,
    title: 'Category',
    value: 'Base Band Unit',
  },
];

const AssetsOverview2 = [
  {
    id: 0,
    title: 'Serialized',
    value: 'Yes',
  },
  {
    id: 1,
    title: 'Serial #',
    value: 'SN00023',
  },
  {
    id: 2,
    title: 'Manufacturer',
    value: 'Nokia',
  },
  {
    id: 3,
    title: 'Asset Label(s)',
    value: '-',
  },
  {
    id: 4,
    title: 'Description',
    value:
      'This asset is a Nokia Baseband Unit, identified by its part number BBU-4729 and serial number SN00023, used for managing signal processing in telecommunication networks',
  },
];

const AssetsOverview3 = [];

const PMpropertiesMerged = [
  {
    id: 0,
    title: 'Installed Leg',
    value: 'Left',
  },
  {
    id: 1,
    title: 'Height',
    value: '10',
  },
  {
    id: 2,
    title: 'Dimensions (m)',
    value: '10x44',
  },
  {
    id: 3,
    title: 'Observation',
    value: 'None',
  },
  {
    id: 4,
    title: 'Link Capacity',
    value: '40',
  },
];

const AssetsOverviewProperties = [
  {
    id: 0,
    title: 'Asset Created',
    value: '1/20/2025 - 12:48 PM',
  },
  {
    id: 1,
    title: 'Last Activated',
    value: '1/20/2025 - 12:53 PM',
  },
  {
    id: 2,
    title: 'Last Deactivated',
    value: '1/20/2025 - 12:48 PM',
  },
  {
    id: 3,
    title: 'Project',
    value: 'None',
  },
  {
    id: 4,
    title: 'Location(s)',
    value: 'FL04A',
  },
  {
    id: 5,
    title: 'Category',
    value: 'Base Band Unit',
  },
  {
    id: 6,
    title: 'Serialized',
    value: 'Yes',
  },
  {
    id: 7,
    title: 'Serial #',
    value: 'SN00023',
  },
  {
    id: 8,
    title: 'Manufacturer',
    value: 'Nokia',
  },
  {
    id: 9,
    title: 'Asset Label(s)',
    value: '-',
  },
  {
    id: 10,
    title: 'Description',
    value:
      'This asset is a Nokia Baseband Unit, identified by its part number BBU-4729 and serial number SN00023, used for managing signal processing in telecommunication networks',
  },
];

// --- PM Timeline -----------------------------------------------------

const AssetsTimeline = [
  {
    id: 0,
    title: 'Inventory',
    date: '10/01/2025',
    time: '02:00 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 1,
    title: 'Deployed',
    date: '12/01/2025',
    time: '01:00 PM',
    assignee: 'ZJ',
    assigneeName: 'Zoe Jackson',
    ABGcolor: '#FFC3A0',
  },
  {
    id: 2,
    title: 'Faulty',
    date: '15/01/2025',
    time: '08:05 PM',
    assignee: 'JB',
    assigneeName: 'James Brooks',
    ABGcolor: '#BDFFDE',
  },
  {
    id: 3,
    title: 'Dismantled',
    date: '16/01/2025',
    time: '09:66 AM',
    assignee: 'GR',
    assigneeName: 'Grace Russell',
    ABGcolor: '#D8EBFF',
  },
];

const linkedTicketsrows = [
  {
    id: 0,
    ticket: 'T00186',
    location: 'MD02C',
    ticketForm: 'Preventive Maintenance',
    status: 'Completed',
    statusBgOpacity: 0.2,
  },
  {
    id: 1,
    ticket: 'T00608',
    location: 'PA107A',
    ticketForm: 'Preventive Maintenance',
    status: 'To Do',
    statusBgOpacity: 0.2,
  },
  {
    id: 2,
    ticket: 'T00483',
    location: 'MD102A',
    ticketForm: 'Preventive Maintenance',
    status: 'In Progress',
    statusBgOpacity: 0.2,
  },
];

type DrawerRow =
  | {
      id: number;
      partName: string;
      partNumber: string;
      status: string;
      statusColor: string;
      statusBgOpacity: number;
      location: string;
      serialNumber: string;
    }
  | {
      id: number;
      requestId: string;
      origin: string;
      destination: string;
      status: string;
      statusColor: string;
      statusBgOpacity: number;
    }
  | {
      id: number;
      ticket: string;
      location: string;
      ticketForm: string;
      status: string;
      statusBgOpacity: number;
      type?: string;
      priority?: string;
      startDate?: Date;
      plannedDate?: Date;
      owner?: string[];
      completionDate?: Date | null;
      project?: string;
      description?: string;
    };

const TimelineButton = styled('div')(({ theme }) => ({
  position: 'fixed',
  top: '220px',
  right: '-28px',
  padding: '4px 8px',
  borderRadius: '0 0 8px 8px',
  borderColor: theme.palette.primary.main,
  borderWidth: '1px',
  borderStyle: 'solid',
  backgroundColor: theme.palette.common.white,
  zIndex: 1000,
  rotate: '90deg',
  transition: 'all 0.3s ease-in-out',
  transformOrigin: 'center center',
  color: theme.palette.primary.main,
  cursor: 'pointer',
  '&:hover': {
    boxShadow: '0 0 5px 2px rgba(0, 0, 0, 0.2)',
  },
  '&.hide': {
    right: '-60px',
  },
}));

const Page = () => {
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const LinkedTicketsDetailsDialog = useDialog();
  const LinkedAssetsDetailsDialog = useDialog();
  const LinkedMoveRequestDetailsDialog = useDialog();
  const { showSnackbar, setShowAssetDetailsToggle } = useUI();
  const theme = useTheme();
  const router = useRouter();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1368));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

  // ---------------------------------------------------------------------------------------------

  const [currentTab, setCurrentTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [expandedPanel1, setExpandedPanel1] = useState<boolean>(true);
  const [expandedPanel2, setExpandedPanel2] = useState<boolean>(false);
  const [expandedPanel3, setExpandedPanel3] = useState<boolean>(false);
  const [expandedPanel4, setExpandedPanel4] = useState<boolean>(false);
  const [expandedPanel5, setExpandedPanel5] = useState<boolean>(false);
  const [open, setOpen] = useState(false);
  const [openLink, setOpenLink] = useState(false);
  const [linkDrawerText, setLinkDrawerText] = useState<string>('');
  const [rowTicketSelectionModel, setRowTicketSelectionModel] = React.useState<boolean>(false);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  // ------------------------------------------------Linking Drawer UseStates---------------------------------------------

  const ticketID = localStorage.getItem('TicketID') || '';
  const [isTicketID, setTicketID] = useState<string>(ticketID);

  const workflowType = localStorage.getItem('workFlow') || '';
  const [isWorkflowType, setWorkflowType] = useState<string>(workflowType);

  let locResult: string[] = [];

  const [ChipanchorEl, setChipAnchorEl] = React.useState<null | HTMLElement>(null);
  const handleLocMenuClick = (event: React.MouseEvent<HTMLDivElement>) => {
    setChipAnchorEl(event.currentTarget);
  };
  // ----------------------------------------------------Handle Functions---------------------------------------------

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleExpandAll = () => {
    setExpandedPanel1(true);
    setExpandedPanel2(true);
    setExpandedPanel3(true);
    setExpandedPanel4(true);
    setExpandedPanel5(true);
  };

  const handleCollapseAll = () => {
    setExpandedPanel1(false);
    setExpandedPanel2(false);
    setExpandedPanel3(false);
    setExpandedPanel4(false);
    setExpandedPanel5(false);
  };

  const handleClose = () => {
    setAnchorEl(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const handleClickMap = () => {
    setOpen(true);
  };

  const handleCloseDrawer = () => {
    setOpen(false);
    setOpenLink(false);
  };

  // ---------------------------------------------------------------------------------------------

  const TimelineItem: React.FC<TimelineItemProps> = ({ item, timelineLength }) => (
    <>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ minWidth: '233px', marginTop: '0px !important' }}
      >
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
        >
          <SvgIcon sx={{ fontSize: '18px', color: 'success.main' }}>
            <FontAwesomeIcon icon={faCircleCheck} />
          </SvgIcon>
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
      {item.id < timelineLength - 1 && (
        <Box
          sx={{
            marginLeft: '8px !important',
            marginTop: '0px !important',
            marginBottom: '0px !important',
            height: '16px',
            width: '1px',
            backgroundColor: 'neutral.300',
          }}
        />
      )}
    </>
  );

  const queryRef = useRef<HTMLInputElement | null>(null);

  const [openComments, setOpenComments] = React.useState(false);
  const handleCommentsClose = () => {
    setOpenComments(false);
  };
  const handleCommentsOpen = () => {
    setOpenComments(true);
  };

  const [searchTermComments, setSearchTermComments] = useState('');

  const [searchCommentsInput, setSearchCommentsInput] = useState<string>('');

  const handleSearchCommentsChange = (event: ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value.toLowerCase();
    setSearchTermComments(term);
  };

  const clearSearchComments = () => {
    setSearchTermComments('');
  };

  // ---------------------------------------------------------------------------------------------

  let statusPillColor: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';

  const linkedTicketsColumns: GridColDef[] = [
    {
      field: 'ticket',
      headerName: 'Ticket ID',
      minWidth: 160,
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
                TICKET ID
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
              width={130}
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
                    cursor: 'pointer',
                  },
                },
              }}
            >
              <Link onClick={LinkedTicketsDetailsDialog.handleOpen}>{params.value}</Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'location',
      headerName: 'Location ID',
      minWidth: 160,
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
                {'LOCATION ID'}
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'ticketForm',
      headerName: 'Workflow',
      minWidth: 160,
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
                WORKFLOW
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 160,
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
                STATUS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        switch (params.value) {
          case 'Complete':
            statusPillColor = 'success';
            break;
          case 'Completed':
            statusPillColor = 'success';
            break;
          case 'In Progress':
            statusPillColor = 'primary';
            break;
          case 'To Do':
            statusPillColor = 'warning';
            break;
          case 'Accepted':
            statusPillColor = 'info';
            break;
          case 'Reopened':
            statusPillColor = 'error';
            break;
          default:
            statusPillColor = 'secondary';
        }
        return (
          <>
            {loading ? (
              <Skeleton width={130} />
            ) : (
              <Chip
                label={
                  <Typography
                    variant="caption"
                    sx={{
                      color:
                        theme.palette.mode === 'dark'
                          ? 'inherit'
                          : theme.palette[statusPillColor].main,
                    }}
                  >
                    {params.value}
                  </Typography>
                }
                size="small"
                sx={{
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? convertHexToRGBA(theme.palette[statusPillColor].main, 0.3)
                      : convertHexToRGBA(theme.palette[statusPillColor].main, 0.1),
                }}
              />
            )}
          </>
        );
      },
    },
  ];
  const [isCompactView, setIsCompactView] = useState<boolean>(false);
  const [isOverviewCompactView, setIsOverviewCompactView] = useState<boolean>(false);

  const [drawerColumn, setDrawerColumn] = useState(linkedTicketsColumns);
  const [drawerRow, setDrawerRow] = useState<DrawerRow[]>(
    () => linkedTicketsrows as unknown as DrawerRow[]
  );
  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${drawerRow.length} rows`
  );
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [],
  });
  const [showAllRows, setShowAllRows] = React.useState(true);
  const [timelineOpen, setTimelineOpen] = React.useState(false);
  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });

  // ------------------------------------------------Linking Drawer Functions---------------------------------------------

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    setAllRowSelectionButtonText(`Select all ${drawerRow.length} rows`);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
  };

  const allRowSelectionButtonClick = () => {
    setSelectedRows(linkedTicketsrows.map((row) => row.id));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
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

  const handleShowSelected = () => {
    setFilterModel({ items: [] });
    setShowAllRows(false);
    handleClose();
  };

  const handleShowAll = () => {
    setShowAllRows(true);
    handleClose();
  };

  // ---------------------------------------------------------------------------------------------
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.assets.assetManagement.index}
                    variant="h2"
                  >
                    Assets
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyItems="center"
                      alignItems="center"
                      gap={2}
                    >
                      <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>
                        Baseband Unit -48 VDC
                      </Typography>
                    </Stack>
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
  }, [isMounted, setComponent, isTicketID]);

  // Enable/disable the toggle button in the top navigation
  useEffect(() => {
    // Enable the toggle button when this page loads
    setShowAssetDetailsToggle(true);

    // Disable it when leaving the page
    return () => {
      setShowAssetDetailsToggle(false);
    };
  }, [setShowAssetDetailsToggle]);

  // Listen for collapse/expand all events from top navigation
  useEffect(() => {
    const handleTogglePanels = (event: Event) => {
      const customEvent = event as CustomEvent<{ collapsed: boolean }>;
      if (customEvent.detail.collapsed) {
        setExpandedPanel1(false);
        setExpandedPanel2(false);
        setExpandedPanel3(false);
        setExpandedPanel4(false);
        setExpandedPanel5(false);
      } else {
        setExpandedPanel1(true);
        setExpandedPanel2(true);
        setExpandedPanel3(true);
        setExpandedPanel4(true);
        setExpandedPanel5(true);
      }
    };

    window.addEventListener('toggleAssetPanels', handleTogglePanels);
    return () => {
      window.removeEventListener('toggleAssetPanels', handleTogglePanels);
    };
  }, []);

  // Notify top navigation about panel state changes
  useEffect(() => {
    const hasAnyExpanded =
      expandedPanel1 || expandedPanel2 || expandedPanel3 || expandedPanel4 || expandedPanel5;

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('assetPanelsStateChange', {
          detail: { hasAnyExpanded },
        })
      );
    }
  }, [expandedPanel1, expandedPanel2, expandedPanel3, expandedPanel4, expandedPanel5]);

  return (
    <Stack>
      <Grid
        container
        spacing={2}
      >
        <Grid
          lg={timelineOpen ? 12 : !laptopSize ? 9.5 : isFeatureEnabled && laptopSmallSize ? 8.5 : 9}
          md={timelineOpen ? 12 : !laptopSize ? 9.5 : isFeatureEnabled && laptopSmallSize ? 8.5 : 9}
          xl={timelineOpen ? 12 : !laptopSize ? 9.5 : isFeatureEnabled && laptopSmallSize ? 8.5 : 9}
          sm={timelineOpen ? 12 : !laptopSize ? 9.5 : isFeatureEnabled && laptopSmallSize ? 8.5 : 9}
          sx={{ transition: 'all 0.3s ease-in-out' }}
        >
          <Scrollbar
            sx={{
              maxHeight: 'calc(100vh - 132px)',
              minHeight: 'calc(100vh - 132px)',
              overflowX: 'hidden',
            }}
            autoHide={true}
          >
            <Stack gap={2}>
              {/* // --------------------------------------------- Properties ------------------------------------------------ */}
              <Card>
                <Accordion
                  expanded={expandedPanel1 === true}
                  // onChange={handleChange('panel1')}
                  sx={{
                    borderRadius: '10px !important',
                  }}
                >
                  <AccordionSummary
                    aria-controls="panel1d-content"
                    id="panel1d-header"
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      height: isFeatureEnabled && laptopSize ? '104px' : '70px',
                      pr: 2,
                      cursor: 'default !important',
                    }}
                  >
                    <Stack
                      direction={isFeatureEnabled && laptopSize ? 'column' : 'row'}
                      sx={{ width: '100%' }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ width: '100%' }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <IconButton
                            onClick={() => {
                              if (expandedPanel1 === true) setExpandedPanel1(false);
                              else if (expandedPanel1 === false) setExpandedPanel1(true);
                            }}
                          >
                            <SvgIcon
                              fontSize="small"
                              sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}
                            >
                              <FontAwesomeIcon
                                icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                              />
                            </SvgIcon>
                          </IconButton>
                          <Typography variant="h6">Overview</Typography>
                        </Stack>
                        <Stack>
                          <Chip
                            label="Section"
                            size="small"
                            color="warning"
                            variant="outlined"
                            sx={{ fontSize: '0.875rem', height: '20px' }}
                          />
                        </Stack>
                      </Stack>
                      {/* <Stack
                        display="flex"
                        justifyContent="right"
                        direction="row"
                        alignItems="center"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          gap={1}
                          alignItems="center"
                        >
                          <IconButton
                            onClick={() => {
                              setIsCompactView(!isCompactView);
                            }}
                          >
                            <Tooltip title={isCompactView ? 'Standard view' : 'Compact View'}>
                              <SvgIcon
                                fontSize="small"
                                sx={{ color: 'text.secondary', cursor: 'pointer' }}
                              >
                                <FontAwesomeIcon icon={isCompactView ? faExpand : faCompress} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton>
                          <IconButton>
                            <Tooltip title="Edit">
                              <SvgIcon
                                fontSize="small"
                                sx={{ color: 'text.secondary', cursor: 'pointer' }}
                              >
                                <FontAwesomeIcon icon={faFilePen} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton>
                          <IconButton>
                            <Tooltip title="Print">
                              <SvgIcon
                                fontSize="small"
                                sx={{ color: 'text.secondary', cursor: 'pointer' }}
                              >
                                <FontAwesomeIcon icon={faPrint} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton>
                          <IconButton>
                            <Tooltip title="Export">
                              <SvgIcon
                                fontSize="small"
                                sx={{ color: 'text.secondary', cursor: 'pointer' }}
                              >
                                <FontAwesomeIcon icon={faFileExport} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton>
                        </Stack>
                        <Stack
                          direction="row"
                          gap={2}
                          alignItems="center"
                        >
                          <Stack
                            direction="row"
                            gap={0}
                            alignItems="center"
                          >
                            <CustomMenuButton
                              buttonText="Actions"
                              endIcon={faChevronDown}
                              buttonColor="primary"
                              buttonVariant="outlined"
                              menuItems={[
                                {
                                  title: 'Expand all',
                                  onClick: () => {
                                    handleClose();
                                    handleExpandAll();
                                  },
                                },
                                {
                                  title: 'Collapse all',
                                  onClick: () => {
                                    handleClose();
                                    handleCollapseAll();
                                  },
                                },
                              ]}
                            />
                          </Stack>
                        </Stack>
                      </Stack> */}
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Stack
                      direction="row"
                      gap={2}
                    >
                      <Stack width="20%">
                        <Stack
                          height="100%"
                          width="100%"
                          justifyContent="center"
                          borderRadius="20px"
                          overflow="hidden"
                        >
                          <img
                            src="/assets/assetManagement/mediaFolder/asset-details.jpg"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </Stack>
                      </Stack>
                      <Stack
                        sx={{
                          display: 'grid',
                          width: '80%',
                          /* gridTemplateColumns: 'repeat(6, 1fr)', */
                          gridTemplateColumns: isCompactView
                            ? '11.66% 21.66% 11.66% 21.66% 11.66% 21.66%'
                            : 'repeat(4, 1fr)',
                          '& .MuiStack-root': {
                            '&:nth-of-type(2n)': {
                              position: 'relative',
                              '&::before': {
                                content: '""',
                                position: 'absolute',
                                backgroundColor: 'white',
                                width: '20px',
                                height: 'calc(100% + 1px)',
                                zIndex: 1,
                                right: 0,
                                top: 0,
                              },

                              '&::after': {
                                content: '""',
                                position: 'absolute',
                                backgroundColor: theme.palette.divider,
                                width: '1px',
                                height: 'calc(100% + 1px)',
                                zIndex: 1,
                                right: '9px',
                                top: 0,
                              },
                            },
                            [isCompactView ? '&:nth-child(6n)' : '&:nth-child(4n)']: {
                              '&::before': {
                                display: 'none',
                              },

                              '&::after': {
                                display: 'none',
                              },
                            },
                            '&:last-child': {
                              '&::after': {
                                display: 'none',
                              },
                            },
                          },
                        }}
                      >
                        {AssetsOverviewProperties.map((item, index) => (
                          <>
                            <Stack
                              p={1.5}
                              sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
                            >
                              <Typography
                                variant="body2"
                                color={'text.secondary'}
                              >
                                {loading ? <Skeleton width={100} /> : item.title}
                              </Typography>
                            </Stack>
                            <Stack
                              p={1.5}
                              direction="row"
                              gap={1}
                              alignItems="center"
                              sx={{
                                borderBottom: `1px solid ${theme.palette.divider}`,
                                ...(item.title === 'Description' && {
                                  gridColumn: isCompactView ? 'span 5' : 'span 3',
                                }),
                              }}
                            >
                              {(item.title === 'Created By' ||
                                item.title === 'Assignee(s)' ||
                                item.title === 'Driver' ||
                                item.title === 'Employee(s)') && (
                                <Avatar
                                  sx={{
                                    width: '28px',
                                    height: '28px',
                                    backgroundColor: '#FFE2DD',
                                  }}
                                  {...stringAvatar(item.value)}
                                />
                              )}
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 500,
                                  maxWidth:
                                    item.title === 'Description'
                                      ? '100%'
                                      : isWorkflowType === 'Operational Visit'
                                      ? '30ch'
                                      : '18ch',
                                  textOverflow: item.title === 'Description' ? 'clip' : 'ellipsis',
                                  overflow: item.title === 'Description' ? 'auto' : 'hidden',
                                  whiteSpace: item.title === 'Description' ? 'wrap' : 'nowrap',
                                }}
                                color={'text.primary'}
                              >
                                {loading ? (
                                  <Skeleton width={100} />
                                ) : (
                                  <>
                                    {item.value.length > 18 && item.title !== 'Description' ? (
                                      <Tooltip title={item.value}>
                                        <span>{item.value}</span>
                                      </Tooltip>
                                    ) : (
                                      <Tooltip title={item.value}>
                                        <span>{item.value}</span>
                                      </Tooltip>
                                    )}
                                  </>
                                )}
                              </Typography>
                            </Stack>
                          </>
                        ))}
                      </Stack>
                    </Stack>
                    {/* <Grid
                      container
                      spacing={2}
                      py={1}
                    >
                      <Grid
                        lg={6}
                        md={6}
                        xl={6}
                        sm={6}
                      >
                        {' '}
                        <Table>
                          <TableBody>
                            {AssetsOverview1.map((item, index) => (
                              <TableRow key={index}>
                                <Stack direction="row">
                                  <Stack sx={{ width: '100%' }}>
                                    <TableCell>
                                      <Typography
                                        variant="body2"
                                        color={'text.secondary'}
                                      >
                                        {loading ? <Skeleton width={200} /> : item.title}
                                      </Typography>
                                    </TableCell>
                                  </Stack>
                                  <Stack sx={{ width: '100%' }}>
                                    <TableCell>
                                      <Stack
                                        direction="row"
                                        gap={1}
                                        alignItems="center"
                                      >
                                        {(item.title === 'Created By' ||
                                          item.title === 'Assignee(s)' ||
                                          item.title === 'Driver' ||
                                          item.title === 'Employee(s)') && (
                                          <>
                                            {!macSize && (
                                              <Avatar
                                                sx={{
                                                  width: '28px',
                                                  height: '28px',
                                                  backgroundColor: '#BDFFDE',
                                                }}
                                                {...stringAvatar(item.value)}
                                              />
                                            )}
                                          </>
                                        )}

                                        {isWorkflowType === 'Asset Decommissioning' &&
                                        item.title === 'Location(s)' ? (
                                          <>
                                            {loading ? (
                                              <Skeleton width={100} />
                                            ) : (
                                              <Stack
                                                flexDirection="row"
                                                gap={1}
                                              >
                                                {!laptopSize && (
                                                  <>
                                                    {locResult.slice(0, 1).map((item, index) => (
                                                      <Chip
                                                        sx={{
                                                          backgroundColor: 'primary.light',
                                                          color: 'primary.main',
                                                          height: '28px',
                                                          marginTop: '-3px',
                                                          marginBottom: '-3px',
                                                        }}
                                                        key={index}
                                                        label={item}
                                                      />
                                                    ))}
                                                  </>
                                                )}
                                                {locResult.length > 1 && (
                                                  <Chip
                                                    sx={{
                                                      height: '28px',
                                                      marginTop: '-3px',
                                                      marginBottom: '-3px',
                                                      border: '1px solid',
                                                      borderColor: 'primary.main',
                                                      color: 'primary.main',
                                                      backgroundColor: 'transparent !important',
                                                    }}
                                                    label={
                                                      !laptopSize
                                                        ? '+ ' + (locResult.length - 1) + ' more'
                                                        : locResult.length + ' locations'
                                                    }
                                                    onClick={(e) => {
                                                      handleLocMenuClick(e);
                                                    }}
                                                  />
                                                )}
                                              </Stack>
                                            )}
                                          </>
                                        ) : (
                                          <>
                                            {loading ? (
                                              <Skeleton width={100} />
                                            ) : (
                                              <Typography
                                                variant="body2"
                                                color="text.primary"
                                                sx={{ fontWeight: 500 }}
                                              >
                                                {item.value}
                                              </Typography>
                                            )}
                                          </>
                                        )}
                                      </Stack>
                                    </TableCell>
                                  </Stack>
                                </Stack>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </Grid>
                      <Grid
                        lg={6}
                        md={6}
                        xl={6}
                        sm={6}
                        sx={{ borderLeft: '1px Solid #EFEFEF' }}
                      >
                        {' '}
                        <Table>
                          <TableBody>
                            {AssetsOverview2.map((item, index) => (
                              <>
                                {item.title !== 'Visit Purpose' && item.title !== 'Reason' && (
                                  <TableRow key={index}>
                                    <Stack direction="row">
                                      <Stack
                                        sx={{
                                          width:
                                            isWorkflowType === 'Asset Decommissioning'
                                              ? '80%'
                                              : '100%',
                                        }}
                                      >
                                        <TableCell>
                                          <Typography
                                            variant="body2"
                                            color={'text.secondary'}
                                          >
                                            {loading ? <Skeleton width={200} /> : item.title}
                                          </Typography>
                                        </TableCell>
                                      </Stack>
                                      <Stack sx={{ width: '100%' }}>
                                        <TableCell>
                                          <Stack
                                            direction="row"
                                            gap={1}
                                            alignItems="center"
                                          >
                                            {(item.title === 'Created By' ||
                                              item.title === 'Assignee(s)' ||
                                              item.title === 'Driver' ||
                                              item.title === 'Employee(s)') && (
                                              <Avatar
                                                sx={{
                                                  width: '28px',
                                                  height: '28px',
                                                  backgroundColor: '#FFE2DD',
                                                }}
                                                {...stringAvatar(item.value)}
                                              />
                                            )}
                                            <Typography
                                              variant="body2"
                                              sx={{
                                                fontWeight: 500,
                                                maxWidth:
                                                  isWorkflowType === 'Operational Visit'
                                                    ? '30ch'
                                                    : '18ch',
                                                textOverflow: 'ellipsis',
                                                overflow: 'hidden',
                                                whiteSpace: 'nowrap',
                                              }}
                                              color={'text.primary'}
                                            >
                                              {loading ? (
                                                <Skeleton width={100} />
                                              ) : (
                                                <>
                                                  {item.value.length > 18 ? (
                                                    <Tooltip title={item.value}>
                                                      <span>{item.value}</span>
                                                    </Tooltip>
                                                  ) : (
                                                    item.value
                                                  )}
                                                </>
                                              )}
                                            </Typography>
                                          </Stack>
                                        </TableCell>
                                      </Stack>
                                    </Stack>
                                  </TableRow>
                                )}
                              </>
                            ))}
                          </TableBody>
                        </Table>
                      </Grid>
                    </Grid> */}
                  </AccordionDetails>
                </Accordion>
              </Card>

              {/* // --------------------------------------------- Custom Section ------------------------------------------------ */}

              <Card>
                <Accordion
                  expanded={expandedPanel5 === true}
                  // onChange={handleChange('panel1')}
                  sx={{
                    borderRadius: '10px !important',
                  }}
                >
                  <AccordionSummary
                    aria-controls="panel1d-content"
                    id="panel1d-header"
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      height: isFeatureEnabled && laptopSize ? '104px' : '70px',
                      pr: 2,
                      cursor: 'default !important',
                    }}
                  >
                    <Stack
                      direction={isFeatureEnabled && laptopSize ? 'column' : 'row'}
                      sx={{ width: '100%' }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ width: '100%' }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <IconButton
                            onClick={() => {
                              if (expandedPanel5 === true) setExpandedPanel5(false);
                              else if (expandedPanel5 === false) setExpandedPanel5(true);
                            }}
                          >
                            <SvgIcon
                              fontSize="small"
                              sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}
                            >
                              <FontAwesomeIcon
                                icon={expandedPanel5 === true ? faChevronUp : faChevronDown}
                              />
                            </SvgIcon>
                          </IconButton>
                          <Typography variant="h6">Tower Properties</Typography>
                        </Stack>
                        <Stack>
                          <Chip
                            label="Section"
                            size="small"
                            color="warning"
                            variant="outlined"
                            sx={{ fontSize: '0.875rem', height: '20px' }}
                          />
                        </Stack>
                      </Stack>
                      <Stack
                        display="flex"
                        justifyContent="right"
                        direction="row"
                        alignItems="center"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          gap={1}
                          alignItems="center"
                        >
                          {/* <IconButton
                            onClick={() => {
                              setIsCompactView(!isCompactView);
                            }}
                          >
                            <Tooltip title={isCompactView ? 'Standard view' : 'Compact View'}>
                              <SvgIcon
                                fontSize="small"
                                sx={{ color: 'text.secondary', cursor: 'pointer' }}
                              >
                                <FontAwesomeIcon icon={isCompactView ? faExpand : faCompress} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton>
                          <IconButton>
                            <Tooltip title="Edit">
                              <SvgIcon
                                fontSize="small"
                                sx={{ color: 'text.secondary', cursor: 'pointer' }}
                              >
                                <FontAwesomeIcon icon={faFilePen} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton>
                          <IconButton>
                            <Tooltip title="Print">
                              <SvgIcon
                                fontSize="small"
                                sx={{ color: 'text.secondary', cursor: 'pointer' }}
                              >
                                <FontAwesomeIcon icon={faPrint} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton>
                          <IconButton>
                            <Tooltip title="Export">
                              <SvgIcon
                                fontSize="small"
                                sx={{ color: 'text.secondary', cursor: 'pointer' }}
                              >
                                <FontAwesomeIcon icon={faFileExport} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton> */}
                        </Stack>
                        {/* <Stack
                          direction="row"
                          gap={2}
                          alignItems="center"
                        >
                          <CustomMenuButton
                            buttonText="Actions"
                            endIcon={faChevronDown}
                            buttonColor="primary"
                            buttonVariant="outlined"
                            menuItems={[
                              {
                                title: 'Expand all',
                                onClick: () => {
                                  handleClose();
                                  handleExpandAll();
                                },
                              },
                              {
                                title: 'Collapse all',
                                onClick: () => {
                                  handleClose();
                                  handleCollapseAll();
                                },
                              },
                            ]}
                          />
                        </Stack> */}
                      </Stack>
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Stack
                      sx={{
                        display: 'grid',
                        /* gridTemplateColumns: 'repeat(6, 1fr)', */
                        gridTemplateColumns: isCompactView
                          ? '11.66% 21.66% 11.66% 21.66% 11.66% 21.66%'
                          : 'repeat(4, 1fr)',
                        '& .MuiStack-root': {
                          '&:nth-of-type(2n)': {
                            position: 'relative',
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              backgroundColor: 'white',
                              width: '20px',
                              height: 'calc(100% + 1px)',
                              zIndex: 1,
                              right: 0,
                              top: 0,
                            },

                            '&::after': {
                              content: '""',
                              position: 'absolute',
                              backgroundColor: theme.palette.divider,
                              width: '1px',
                              height: 'calc(100% + 1px)',
                              zIndex: 1,
                              right: '9px',
                              top: 0,
                            },
                          },
                          [isCompactView ? '&:nth-child(6n)' : '&:nth-child(4n)']: {
                            '&::before': {
                              display: 'none',
                            },

                            '&::after': {
                              display: 'none',
                            },
                          },
                          '&:last-child': {
                            '&::after': {
                              display: 'none',
                            },
                          },
                        },
                      }}
                    >
                      {PMpropertiesMerged.map((item, index) => (
                        <>
                          <Stack
                            p={1.5}
                            sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
                          >
                            <Typography
                              variant="body2"
                              color={'text.secondary'}
                            >
                              {loading ? <Skeleton width={100} /> : item.title}
                            </Typography>
                          </Stack>
                          <Stack
                            p={1.5}
                            direction="row"
                            gap={1}
                            alignItems="center"
                            sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
                          >
                            {(item.title === 'Created By' ||
                              item.title === 'Assignee(s)' ||
                              item.title === 'Driver' ||
                              item.title === 'Employee(s)') && (
                              <Avatar
                                sx={{
                                  width: '28px',
                                  height: '28px',
                                  backgroundColor: '#FFE2DD',
                                }}
                                {...stringAvatar(item.value)}
                              />
                            )}
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 500,
                                maxWidth: isWorkflowType === 'Operational Visit' ? '30ch' : '18ch',
                                textOverflow: 'ellipsis',
                                overflow: 'hidden',
                                whiteSpace: 'nowrap',
                              }}
                              color={'text.primary'}
                            >
                              {loading ? (
                                <Skeleton width={100} />
                              ) : (
                                <>
                                  {item.value.length > 18 ? (
                                    <Tooltip title={item.value}>
                                      <span>{item.value}</span>
                                    </Tooltip>
                                  ) : (
                                    item.value
                                  )}
                                </>
                              )}
                            </Typography>
                          </Stack>
                        </>
                      ))}
                    </Stack>
                  </AccordionDetails>
                </Accordion>
              </Card>

              {/* // --------------------------------------------- Maps View ------------------------------------------------ */}

              <Card>
                <Accordion
                  expanded={expandedPanel2 === true}
                  sx={{
                    borderRadius: '10px !important',
                  }}
                >
                  <AccordionSummary
                    aria-controls="panel1d-content"
                    id="panel1d-header"
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      height: '70px',
                      pr: 3,
                      cursor: 'default !important',
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      sx={{ width: '100%' }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={1}
                      >
                        <IconButton
                          onClick={() => {
                            if (expandedPanel2 === true) setExpandedPanel2(false);
                            else setExpandedPanel2(true);
                          }}
                        >
                          <SvgIcon
                            fontSize="small"
                            sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel2 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography variant="h6">Map</Typography>
                      </Stack>
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails sx={{ padding: '16px !important' }}>
                    <Box
                      sx={{
                        position: 'relative',
                        width: '100%',
                        height: '100%',
                        cursor: 'pointer',
                        overflow: 'hidden',
                      }}
                      onClick={handleClickMap}
                    >
                      <iframe
                        src="https://maps.google.com/maps?width=100%25&amp;height=600&amp;hl=en&amp;q=4481%20County%20Rd%20suite%20772,%20Linden,%20FL+(My%20Business%20Name)&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=B&amp;output=embed"
                        style={{
                          width: '100%',
                          height: '400px',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                        loading="eager"
                        frameBorder="0"
                      />
                      {/* <Box
                        sx={{
                          position: 'absolute',
                          top: 10,
                          left: 10,
                          width: '116px',
                          height: '26px',
                          zIndex: 1,
                          cursor: 'pointer',
                        }}
                      /> */}
                    </Box>
                  </AccordionDetails>
                </Accordion>
              </Card>

              {/* // --------------------------------------------- Linked Tickets ------------------------------------------------ */}
              <Card>
                <Accordion
                  expanded={expandedPanel4 === true}
                  sx={{
                    borderRadius: '10px !important',
                  }}
                >
                  <AccordionSummary
                    aria-controls="panel1d-content"
                    id="panel1d-header"
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      height: '70px',
                      pr: 3,
                      cursor: 'default !important',
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      sx={{ width: '100%' }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={1}
                      >
                        <IconButton
                          onClick={() => {
                            if (expandedPanel4 === true) {
                              setExpandedPanel4(false);
                            } else {
                              setExpandedPanel4(true);
                            }
                          }}
                        >
                          <SvgIcon
                            fontSize="small"
                            sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel4 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography variant="h6">Linked Tickets</Typography>
                        <Chip
                          label={
                            <Typography
                              variant="subtitle2"
                              sx={{
                                color: theme.palette.mode === 'dark' ? 'inherit' : 'primary.main',
                              }}
                            >
                              {linkedTicketsrows.length}
                            </Typography>
                          }
                          size="small"
                          sx={{
                            backgroundColor:
                              theme.palette.mode === 'dark'
                                ? convertHexToRGBA('#6366F1', 0.3)
                                : convertHexToRGBA('#6366F1', 0.2),
                          }}
                        />
                      </Stack>

                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={2}
                      >
                        {expandedPanel4 && (
                          <>
                            {rowTicketSelectionModel && (
                              <Button
                                variant="text"
                                color="inherit"
                                startIcon={
                                  <SvgIcon
                                    fontSize="small"
                                    sx={{ width: '16px' }}
                                  >
                                    <FontAwesomeIcon icon={faLinkSlash} />
                                  </SvgIcon>
                                }
                              >
                                Unlink
                              </Button>
                            )}
                          </>
                        )}
                        <Button
                          startIcon={
                            <SvgIcon
                              fontSize="small"
                              sx={{ width: '16px' }}
                            >
                              <FontAwesomeIcon icon={faPlus} />
                            </SvgIcon>
                          }
                          variant="outlined"
                          onClick={() => {
                            setOpenLink(true);
                            setLinkDrawerText('Link Tickets');
                            setDrawerColumn(linkedTicketsColumns);
                            setDrawerRow(maintenanceType);
                          }}
                        >
                          Link Tickets
                        </Button>
                      </Stack>
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails sx={{ padding: '0px !important' }}>
                    <div
                      style={{
                        maxHeight: laptopSmallSize ? 'calc(100vh - 435px)' : 'calc(100vh - 645px)',
                      }}
                    >
                      <StyledDataGrid
                        rows={linkedTicketsrows}
                        columns={linkedTicketsColumns}
                        sx={dataGridStylesListView}
                        density={density}
                        onDensityChange={(newDensity) => setDensity(newDensity)}
                        pagination={false}
                        initialState={{
                          pagination: {
                            paginationModel: {
                              pageSize: 100,
                            },
                          },
                        }}
                        pageSizeOptions={[25, 50, 100]}
                        checkboxSelection
                        disableRowSelectionOnClick
                        disableAggregation
                        disableRowGrouping
                        disableVirtualization
                        hideFooterRowCount
                        hideFooter
                        hideFooterSelectedRowCount
                        onRowSelectionModelChange={(newRowSelectionModel: any) => {
                          if (newRowSelectionModel.length > 0) {
                            setRowTicketSelectionModel(true); // Set to true when one or more checkboxes are selected
                          } else {
                            setRowTicketSelectionModel(false); // Set to false when no checkbox is selected
                          }

                          console.log('rowTicketSelectionModel: ', rowTicketSelectionModel);
                        }}
                      />
                    </div>
                    {/* <Button
                      startIcon={
                        <SvgIcon
                          fontSize="small"
                          sx={{ width: '16px' }}
                        >
                          <FontAwesomeIcon icon={faPlus} />
                        </SvgIcon>
                      }
                      variant="text"
                      size="small"
                      sx={{ color: 'text.secondary', margin: '8px 8px' }}
                      onClick={() => {
                        setOpenLink(true);
                        setLinkDrawerText('Link Tickets');
                        setDrawerColumn(linkedTicketsColumns);
                        setDrawerRow(linkedTicketsrows);
                      }}
                    >
                      Link Tickets
                    </Button> */}
                  </AccordionDetails>
                </Accordion>
              </Card>
            </Stack>
          </Scrollbar>
        </Grid>
        <Grid
          sx={{
            transition: 'all 0.3s ease-in-out',
            padding: timelineOpen ? '0px' : '8px',
            overflow: timelineOpen ? 'hidden' : 'auto',
          }}
          lg={timelineOpen ? 0 : !laptopSize ? 2.5 : isFeatureEnabled && laptopSmallSize ? 3.5 : 3}
          md={timelineOpen ? 0 : !laptopSize ? 2.5 : isFeatureEnabled && laptopSmallSize ? 3.5 : 3}
          xl={timelineOpen ? 0 : !laptopSize ? 2.5 : isFeatureEnabled && laptopSmallSize ? 3.5 : 3}
          sm={timelineOpen ? 0 : !laptopSize ? 2.5 : isFeatureEnabled && laptopSmallSize ? 3.5 : 3}
        >
          <Card sx={{ width: '100%', padding: '0px !important', height: 'calc(100vh - 132px)' }}>
            <Box
              mt={1}
              mx={1}
              px={1}
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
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
                  label="Timeline"
                  onClick={() => {
                    setCurrentTab(0);
                  }}
                />
              </Tabs>
              <Tooltip title="Hide Timeline">
                <IconButton
                  onClick={() => setTimelineOpen(!timelineOpen)}
                  sx={{ height: '32px' }}
                >
                  <SvgIcon sx={{ fontSize: '16px' }}>
                    <FontAwesomeIcon icon={faAngleRight} />
                  </SvgIcon>
                </IconButton>
              </Tooltip>
            </Box>
            <CardContent sx={{ width: '100%', padding: '16px !important' }}>
              {currentTab === 0 && (
                <>
                  <Stack
                    spacing={1}
                    sx={{ height: 'calc(100vh - 216px)', width: '100%' }}
                    justifyContent="flex-start"
                  >
                    {AssetsTimeline.map((item, index) => (
                      <TimelineItem
                        item={item}
                        key={index}
                        timelineLength={AssetsTimeline.length}
                      />
                    ))}
                  </Stack>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Stack className="floater-comments">
        <IconButton
          aria-label="Comments"
          size="small"
          onClick={handleCommentsOpen}
          sx={{
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'primary.main' : 'primary.main',
            color: 'common.white',
            '&:hover': {
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark' ? 'primary.main' : 'primary.main',
              color: 'common.white',
            },
          }}
        >
          <FontAwesomeIcon icon={faComment} />
        </IconButton>
      </Stack>

      <TimelineButton
        className={!timelineOpen ? 'hide' : ''}
        onClick={() => setTimelineOpen(!timelineOpen)}
      >
        <Typography variant="h6">Timeline</Typography>
      </TimelineButton>

      <CustomDrawer
        isOpen={openComments}
        onClose={handleCommentsClose}
        title="Comments"
        subTitle="Comments"
        titleColor="text.primary"
        hideBackDrop={true}
        commentStyle={true}
        showSubTitle={false}
        selectableBackground={true}
        drawerWidth={'350px'}
        content={
          <Stack>
            <OutlinedInput
              sx={{
                width: '100%',
                maxWidth: '100%',
                minWidth: '285px',
              }}
              fullWidth
              inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
              placeholder="Search"
              startAdornment={
                <InputAdornment position="start">
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    color="palette.neutral[500]"
                  />
                </InputAdornment>
              }
              endAdornment={
                <InputAdornment position="end">
                  {searchTermComments && (
                    <FontAwesomeIcon
                      icon={faXmark}
                      style={{ cursor: 'pointer' }}
                      onClick={clearSearchComments}
                    />
                  )}
                </InputAdornment>
              }
              value={searchTermComments}
              onChange={handleSearchCommentsChange}
            />
            <Scrollbar
              sx={{
                maxHeight: 'calc(100vh - 256px)',
                overflowX: 'hidden',
                my: 2,
              }}
              autoHide={true}
            >
              <Stack spacing={2}>
                <Stack
                  flexDirection="row"
                  gap={1}
                >
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#FEE4E2',
                      }}
                    >
                      <Typography variant="caption">MA</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack
                      flexDirection="row"
                      gap={1}
                    >
                      <Typography variant="body2">Matthew Anthony</Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        40 mins ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant="caption">
                        The fan unit is operational. All fans are running smoothly.
                      </Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack
                  flexDirection="row"
                  gap={1}
                >
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: 'rgba(75, 202, 160, 0.2)',
                      }}
                    >
                      <Typography variant="caption">MC</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack
                      flexDirection="row"
                      gap={1}
                    >
                      <Typography variant="body2">Mark Cooper</Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        13 hours ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant="caption">
                        The fan unit is operational. All fans are running smoothly.
                      </Typography>
                      <Link
                        href="javascript:void(0);"
                        variant="caption"
                      >
                        1 reply
                      </Link>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack
                  flexDirection="row"
                  gap={1}
                >
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#CFF9FE',
                      }}
                    >
                      <Typography variant="caption">SM</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack
                      flexDirection="row"
                      gap={1}
                    >
                      <Typography variant="body2">Simon Moore</Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        1 day ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant="caption">
                        The fan unit is operational. All fans are running smoothly. Temperature and
                        airflow are within normal operating parameters.
                      </Typography>
                      <Link
                        href="javascript:void(0);"
                        variant="caption"
                      >
                        2 reply
                      </Link>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack
                  flexDirection="row"
                  gap={1}
                >
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#FEF0C7',
                      }}
                    >
                      <Typography variant="caption">EW</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack
                      flexDirection="row"
                      gap={1}
                    >
                      <Typography variant="body2">Eva Wilson</Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        3 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant="caption">
                        The fan unit is operational. All fans are running smoothly.
                      </Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack
                  flexDirection="row"
                  gap={1}
                >
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#EBEEFE',
                      }}
                    >
                      <Typography variant="caption">ZJ</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack
                      flexDirection="row"
                      gap={1}
                    >
                      <Typography variant="body2">Zoe Jackson</Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        3 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant="caption">
                        The fan unit is operational. All fans are running smoothly.
                      </Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack
                  flexDirection="row"
                  gap={1}
                >
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#FEE4E2',
                      }}
                    >
                      <Typography variant="caption">DT</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack
                      flexDirection="row"
                      gap={1}
                    >
                      <Typography variant="body2">David Taylor</Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        5 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant="caption">
                        The fan unit is operational. All fans are running smoothly. Temperature and
                        airflow are within normal operating parameters.
                      </Typography>
                      <Link
                        href="javascript:void(0);"
                        variant="caption"
                      >
                        2 reply
                      </Link>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack
                  flexDirection="row"
                  gap={1}
                >
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: 'rgba(75, 202, 160, 0.2)',
                      }}
                    >
                      <Typography variant="caption">MC</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack
                      flexDirection="row"
                      gap={1}
                    >
                      <Typography variant="body2">Mark Cooper</Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        6 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant="caption">
                        The fan unit is operational. All fans are running smoothly.
                      </Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack
                  flexDirection="row"
                  gap={1}
                >
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#CFF9FE',
                      }}
                    >
                      <Typography variant="caption">SM</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack
                      flexDirection="row"
                      gap={1}
                    >
                      <Typography variant="body2">Simon Moore</Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        10 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant="caption">
                        The fan unit is operational. All fans are running smoothly. Temperature and
                        airflow are within normal operating parameters.
                      </Typography>
                      <Link
                        href="javascript:void(0);"
                        variant="caption"
                      >
                        2 reply
                      </Link>
                    </Stack>
                  </Stack>
                </Stack>
              </Stack>
            </Scrollbar>
            <Stack
              flexDirection="row"
              gap={1}
              alignItems="center"
            >
              <Avatar
                sx={{
                  height: 28,
                  width: 28,
                  backgroundColor: '#CCFBEF',
                }}
              >
                <Typography variant="caption">JB</Typography>
              </Avatar>
              <OutlinedInput
                value={searchCommentsInput}
                fullWidth
                inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                placeholder="Reply"
                onChange={(e) => setSearchCommentsInput(e.target.value)}
                endAdornment={
                  <InputAdornment position="end">
                    <Button
                      size="small"
                      variant="contained"
                      disabled={searchCommentsInput === ''}
                      sx={{
                        width: '32px',
                        height: '32px',
                        minWidth: '0',
                        borderRadius: '50%',
                      }}
                      color="primary"
                    >
                      <FontAwesomeIcon icon={faArrowUp} />
                    </Button>
                  </InputAdornment>
                }
              />
            </Stack>
          </Stack>
        }
      />

      <CustomDrawer
        isOpen={openLink}
        onClose={handleCloseDrawer}
        title={'Baseband Unit -48 VDC'}
        subTitle={linkDrawerText}
        contentPadding={0}
        drawerWidth={'50vw'}
        actionButton={
          <Stack
            direction="row"
            alignItems="center"
            gap={2}
          >
            <Button
              variant="text"
              color="inherit"
              onClick={() => {
                setOpenLink(false);
                clearSelectionClose();
              }}
            >
              Cancel
            </Button>
            <Button
              disabled={selectedRows?.length < 1}
              variant="contained"
              onClick={() => {
                if (linkDrawerText === 'Link Tickets')
                  showSnackbar('success', 'Ticket(s) Linked Successfully');
                else if (linkDrawerText === 'Link Assets')
                  showSnackbar('success', 'Asset(s) Linked Successfully');
                else if (linkDrawerText === 'Link Move Requests')
                  showSnackbar('success', 'Move Request(s) Linked Successfully');
                clearSelectionClose();
                setOpenLink(false);
              }}
            >
              Link
            </Button>
          </Stack>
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
                sx={{
                  backgroundColor: (theme) =>
                    theme.palette.mode === 'dark' ? 'error.dark' : 'error.light',
                  borderRadius: 1.5,
                }}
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
                        showSnackbar('error', 'All link(s) have been cleared');
                      } else {
                        showSnackbar('error', 'Selected link has been cleared');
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
                height: clearSelectionWarning ? 'calc(100vh - 178px)' : 'calc(100vh - 94px)',
              }}
            >
              <StyledDataGrid
                // rows={linkedTicketsrows}
                columns={drawerColumn}
                rows={
                  showAllRows ? drawerRow : drawerRow.filter((row) => selectedRows.includes(row.id))
                }
                sx={dataGridStylesListView}
                density={density}
                onDensityChange={(newDensity) => setDensity(newDensity)}
                pagination={true}
                pageSizeOptions={[25, 50, 100]}
                checkboxSelection
                disableRowSelectionOnClick
                disableAggregation
                disableRowGrouping
                disableVirtualization
                // hideFooterRowCount
                // hideFooter
                // hideFooterSelectedRowCount
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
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
                    drawerViewToolbarPadding: false,
                    showColumnsButton: false,
                    showDensitySelector: false,
                    showCustomMenuButtonOnClick: true,
                    showFilterButton: false,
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
                  newRowSelectionModel.length > 0
                    ? setRowDrawerSelectionModel(true)
                    : setRowDrawerSelectionModel(false);
                  checkboxSelectionVisibleOnly &&
                  newRowSelectionModel.length >= paginationModel.pageSize
                    ? setAllRowDrawerSelection(true)
                    : setAllRowDrawerSelection(false);

                  setSelectedRows(newRowSelectionModel);
                }}
              />
            </div>
          </>
        }
      />

      <LinkedTicketsDetailsDrawer
        onClose={LinkedTicketsDetailsDialog.handleClose}
        open={LinkedTicketsDetailsDialog.open}
      />
    </Stack>
  );
};

export default Page;
