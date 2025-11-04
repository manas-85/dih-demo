'use client';

import React, { useState, useEffect, useRef, ChangeEvent, useCallback } from 'react';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useTheme } from '@mui/material/styles';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui/ui-context';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { paths } from 'src/paths';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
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
  faCompress,
  faExpand,
  faLocationDot,
} from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faClock, faCircle, faComment } from '@fortawesome/pro-solid-svg-icons';
import CircleIcon from '@mui/icons-material/Circle';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-solid-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import CustomGroupButton from 'src/custom-components/custom-group-button/custom-group-button';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { DonutProgress } from '../../../../charts/donut-progress';
import { OVProgress } from '../../../../charts/ov-progress';
import { AAProgress } from '../../../../charts/aa-progress';
import { PMProgress } from '../../../../charts/pm-progress';
import {
  convertHexToRGBA,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  NoRowsWithMsg,
  StyledDataGrid,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridDensity, GridFilterModel, GridPaginationModel, GridRowSelectionModel, GridValidRowModel } from '@mui/x-data-grid-premium';
import { SeverityPill } from 'src/components/severity-pill';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import { TicketsEdit } from 'src/app/dashboard/tickets/tickets-edit-drawer/customTicketsEdit';
import { PMticketsData, ADticketsData, OVticketsData } from '../tickets-tree-data/treeData';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { faSquareExclamation, faMagnifyingGlass, faXmark, faArrowUp } from '@fortawesome/pro-regular-svg-icons';
import { useRouter } from 'src/lib/hooks/use-router';
import { maintenanceType, linkedAssetDrawerRows, linkedMoveRequestDrawerRows } from 'src/app/dashboard/tickets/table-data/ticket-table';
import { CoinsStacked04 } from '@untitled-ui/icons-react';
import { LinkedTicketsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-tickets-details-drawer';
import { LinkedAssetsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-assets-details-drawer';
import { LinkedMoveRequestDetailsDrawer } from 'src/sections/dashboard/tickets/linked-move-req-details-drawer';
import { useParams } from 'next/navigation';
import { ticketsApi } from 'src/app/api/tickets';
import {
  TicketSummaryResponse,
  TicketTimelineResponse,
  LinkedTicketsResponse,
  TicketSummaryTransition,
  ChangeTicketStatusRequest,
  TicketSummaryProperty,
  StatusChange,
  AssignedLocation,
  GetTicketsGridRequest,
  GetTicketsGridResponse,
  TicketDatum,
} from '@/types/tickets';
import { DefaultFieldIds } from '@/app/dashboard/tickets/ticket-listings/listing/create-ticket/types/ticket-creation.types';
import { googleMapConfig } from '@/config';
import { HttpStatusCode } from 'axios';
import { error } from 'console';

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

/**
 * Custom debounced callback hook
 * @param callback - Function to debounce
 * @param delay - Delay in milliseconds
 */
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

const googleMapsAPIKey = googleMapConfig.apiKey;

const PMproperties1 = [
  {
    id: 0,
    title: 'Ticket Type',
    value: 'Maintenance',
  },
  {
    id: 1,
    title: 'Project',
    value: '5G RAN Deployment',
  },
  {
    id: 2,
    title: 'Location(s)',
    value: 'FL04A',
  },
  {
    id: 3,
    title: 'Assignee(s)',
    value: 'David Taylor',
  },
  {
    id: 4,
    title: 'Priority',
    value: 'High',
  },
];

const PMproperties2 = [
  {
    id: 0,
    title: 'Created Date',
    value: '15/09/2024',
  },
  {
    id: 1,
    title: 'Planned Date',
    value: '16/09/2024',
  },
  {
    id: 2,
    title: 'Completion Date',
    value: '16/09/2024',
  },
  {
    id: 3,
    title: 'Total Duration',
    value: '1d 20m',
  },
  {
    id: 4,
    title: 'Completion Time',
    value: '5h 40m',
  },
];

const PMpropertiesMerged = [
  {
    id: 0,
    title: 'Ticket Type',
    value: 'Maintenance',
  },
  {
    id: 1,
    title: 'Project',
    value: '5G RAN Deployment',
  },
  {
    id: 2,
    title: 'Location(s)',
    value: 'FL04A',
  },
  {
    id: 3,
    title: 'Assignee(s)',
    value: 'David Taylor',
  },
  {
    id: 4,
    title: 'Priority',
    value: 'High',
  },
  {
    id: 5,
    title: 'Created Date',
    value: '15/09/2024',
  },
  {
    id: 6,
    title: 'Planned Date',
    value: '16/09/2024',
  },
  {
    id: 7,
    title: 'Completion Date',
    value: '16/09/2024',
  },
  {
    id: 8,
    title: 'Total Duration',
    value: '1d 20m',
  },
  {
    id: 9,
    title: 'Completion Time',
    value: '5h 40m',
  },
];

// --- PM Timeline -----------------------------------------------------

const PMtimeline = [
  {
    id: 0,
    title: 'Ticket Created',
    date: '15/09/2024',
    time: '06:58 PM',
    assignee: 'EW',
    assigneeName: 'Eva Wilson',
    ABGcolor: '#D8EBFF',
  },
  {
    id: 1,
    title: 'Assigned',
    date: '15/09/2024',
    time: '06:58 PM',
    assignee: 'EW',
    assigneeName: 'Eva Wilson',
    ABGcolor: '#D8EBFF',
  },
  {
    id: 2,
    title: 'Traveling to Location',
    date: '16/09/2024',
    time: '11:58 AM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 3,
    title: 'Arrived at Location',
    date: '16/09/2024',
    time: '12:23 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 4,
    title: 'In Progress',
    date: '16/09/2024',
    time: '12:25 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 5,
    title: 'Completed',
    date: '16/09/2024',
    time: '06:05 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
];

// --------------------------------------------------- Operational Visit -----------------------------------------------------

const OVproperties1 = [
  {
    id: 0,
    title: 'Ticket Type',
    value: 'Travel Expense',
  },
  {
    id: 1,
    title: 'Start Date & Time',
    value: '16/09/2024 - 9:00 AM',
  },
  {
    id: 2,
    title: 'End Date & Time',
    value: '20/09/2024 - 11:45 AM',
  },
  {
    id: 3,
    title: 'Created On',
    value: '13/09/2024',
  },
  {
    id: 4,
    title: 'Created By',
    value: 'Eva Wilson',
  },
  {
    id: 5,
    title: 'Employee(s)',
    value: 'David Taylor',
  },
];

const OVproperties2 = [
  {
    id: 0,
    title: 'Driver',
    value: 'Ross Pearson',
  },
  {
    id: 1,
    title: 'Driver Contact',
    value: '+1 (703) 308-7676',
  },
  {
    id: 2,
    title: 'Vehicle',
    value: 'GHT - 8670 | Ford F150',
  },
  {
    id: 3,
    title: 'Travel From',
    value: 'Houston',
  },
  {
    id: 4,
    title: 'Travel To',
    value: 'Dallas',
  },
  {
    id: 5,
    title: 'Visit Purpose',
    value: 'Visit to AT&T Office for Financial Recon',
  },
];

// --- OV Timeline -----------------------------------------------------

const OVtimeline = [
  {
    id: 0,
    title: 'Ticket Created',
    date: '15/09/2024',
    time: '06:05 PM',
    assignee: 'EW',
    assigneeName: 'Eva Wilson',
    ABGcolor: '#D8EBFF',
  },
  {
    id: 1,
    title: 'Assigned',
    date: '15/09/2024',
    time: '06:05 PM',
    assignee: 'EW',
    assigneeName: 'Eva Wilson',
    ABGcolor: '#D8EBFF',
  },
  {
    id: 2,
    title: 'In Progress',
    date: '16/09/2024',
    time: '12:25 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 3,
    title: 'Completed ',
    date: '16/09/2024',
    time: '12:23 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 4,
    title: 'Approved',
    date: '17/09/2024',
    time: '11:58 AM',
    assignee: 'EW',
    assigneeName: 'Eva Wilson',
    ABGcolor: '#D8EBFF',
  },
];

// ------------------------------------------------  Assets Decommissioning -----------------------------------------------------

const ADproperties1 = [
  {
    id: 0,
    title: 'Ticket Type',
    value: 'Assets',
  },
  {
    id: 1,
    title: 'Location(s)',
    value: 'FL04A, FL05B, FL06C',
  },
  {
    id: 2,
    title: 'Priority',
    value: 'High',
  },
  {
    id: 3,
    title: 'Assignee(s)',
    value: 'David Taylor',
  },
];

const ADproperties2 = [
  {
    id: 0,
    title: 'Created By',
    value: 'Eva Wilson',
  },
  {
    id: 1,
    title: 'Created Date',
    value: '13/09/2024',
  },
  {
    id: 2,
    title: 'Planned Date',
    value: '20/09/2024',
  },
  {
    id: 3,
    title: 'Reason',
    value: 'Decommissioning of non-operational radio units',
  },
];

// --- AD Timeline -----------------------------------------------------

const ADtimeline = [
  {
    id: 0,
    title: 'Draft',
    date: '16/09/2024',
    time: '06:05 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 1,
    title: 'In Progress',
    date: '16/09/2024',
    time: '12:25 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 2,
    title: 'Completed ',
    date: '16/09/2024',
    time: '12:23 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 3,
    title: 'Pending Approval',
    date: '16/09/2024',
    time: '11:58 AM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 4,
    title: 'Approved',
    date: '17/09/2024',
    time: '06:58 PM',
    assignee: 'EW',
    assigneeName: 'Eva Wilson',
    ABGcolor: '#D8EBFF',
  },
  {
    id: 5,
    title: 'Decommissioned',
    date: '17/09/2024',
    time: '07:30 PM',
    assignee: 'EW',
    assigneeName: 'Eva Wilson',
    ABGcolor: '#D8EBFF',
  },
];

// ------------------------------------------------  Assets Audit -----------------------------------------------------

const AAproperties1 = [
  {
    id: 0,
    title: 'Ticket Type',
    value: 'Assets',
  },
  {
    id: 1,
    title: 'Location(s)',
    value: 'FL04A',
  },
  {
    id: 2,
    title: 'Assignee(s)',
    value: 'David Taylor',
  },
  {
    id: 3,
    title: 'Priority',
    value: 'High',
  },
  {
    id: 0,
    title: 'Created By',
    value: 'Olivia Thomas',
  },
];

const AAproperties2 = [
  {
    id: 2,
    title: 'Planned Date',
    value: '12/10/2024',
  },
  {
    id: 1,
    title: 'Created Date',
    value: '05/10/2024',
  },
  {
    id: 2,
    title: 'Total Duration',
    value: '13h 42m',
  },
  {
    id: 3,
    title: 'Completion Date',
    value: '06/10/2024',
  },
  {
    id: 4,
    title: 'Completion Time',
    value: '26h 18m',
  },
];

// --- AA Timeline -----------------------------------------------------

const AAtimeline = [
  {
    id: 0,
    title: 'Ticket Created',
    date: '16/09/2024',
    time: '11:58 AM',
    assignee: 'OT',
    assigneeName: 'Olivia Thomas',
    ABGcolor: '#D8EBFF',
  },
  {
    id: 1,
    title: 'Assigned',
    date: '16/09/2024',
    time: '12:23 PM',
    assignee: 'OT',
    assigneeName: 'Olivia Thomas',
    ABGcolor: '#D8EBFF',
  },
  {
    id: 2,
    title: 'In Progress',
    date: '17/09/2024',
    time: '12:25 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 3,
    title: 'Completed ',
    date: '18/09/2024',
    time: '05:55 PM',
    assignee: 'DT',
    assigneeName: 'David Taylor',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 4,
    title: 'Approved',
    date: '18/09/2024',
    time: '06:05 PM',
    assignee: 'EW',
    assigneeName: 'Eva Wilson',
    ABGcolor: '#D8EBFF',
  },
];

// ---------------------------------------------------------------------------------------------

const linkedAssetsrows = [
  {
    id: 0,
    partName: 'Radio Unit 38GHZ',
    partNumber: 'RAU-48272',
    status: 'Decommissioned',
    statusColor: '#B54708',
    statusBgOpacity: 0.2,
    location: 'FL04A',
    serialNumber: 'SN00652',
  },
  {
    id: 1,
    partName: 'Radio Unit 40GHZ',
    partNumber: 'RAU-48271',
    status: 'Decommissioned',
    statusColor: '#B54708',
    statusBgOpacity: 0.2,
    location: 'FL04A',
    serialNumber: 'SN00651',
  },
  {
    id: 2,
    partName: 'Radio Unit 7GHZ',
    partNumber: 'RAU-84724',
    status: 'Decommissioned',
    statusColor: '#B54708',
    statusBgOpacity: 0.2,
    location: 'FL04A',
    serialNumber: 'SN00650',
  },
  {
    id: 3,
    partName: 'Radio Unit 3GHZ',
    partNumber: 'RAU-84730',
    status: 'Decommissioned',
    statusColor: '#B54708',
    statusBgOpacity: 0.2,
    location: 'FL04A',
    serialNumber: 'SN00649',
  },
];

// const linkedAssetsrowsEmpty: readonly GridValidRowModel[] | undefined = [];

const linkedMoveRequestrows = [
  {
    id: 0,
    requestId: 'MR00042',
    origin: 'FL04A',
    destination: 'Northeast Warehouse',
    status: 'Awaiting Approval',
    statusColor: '#B54708',
    statusBgOpacity: 0.2,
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
      type: string;
      ticketForm: string;
      status: string;
      statusBgOpacity: number;
      priority: string;
      startDate: Date;
      plannedDate: Date;
      owner: string[];
      completionDate: Date | null;
      project: string;
      description: string;
    };

const Page = () => {
  const params = useParams();
  const isMounted = useMounted();

  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const LinkedTicketsDetailsDialog = useDialog();
  const LinkedAssetsDetailsDialog = useDialog();
  const LinkedMoveRequestDetailsDialog = useDialog();
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const router = useRouter();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1368));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

  // ---------------------------------------------------------------------------------------------

  const approvedCount = 0;
  const [isApprovalStatus, setApprovalStatus] = useState<string>('');
  const [approvedTab, setApprovedTab] = useState(0);
  const [tempApprovedTab, setTempApprovedTab] = useState(0);
  const [currentTab, setCurrentTab] = useState(0);
  const [selectedOption, setSelectedOption] = useState('Completed');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openChipMenu = Boolean(anchorEl);
  const [open, setOpen] = useState(false);
  const [openLink, setOpenLink] = useState(false);
  const [linkDrawerText, setLinkDrawerText] = useState<string>('');
  const [expandedPanel1, setExpandedPanel1] = useState<boolean>(true);
  const [expandedPanel2, setExpandedPanel2] = useState<boolean>(true);
  const [rowAssetSelectionModel, setRowAssetSelectionModel] = React.useState<boolean>(false);
  const [expandedPanel3, setExpandedPanel3] = useState<boolean>(true);
  const [expandedPanel4, setExpandedPanel4] = useState<boolean>(true);
  const [rowMoveRequestSelectionModel, setRowMoveRequestSelectionModel] = React.useState<boolean>(false);
  const [expandedPanel5, setExpandedPanel5] = useState<boolean>(false);
  const [rowTicketSelectionModel, setRowTicketSelectionModel] = React.useState<boolean>(false);
  const [selectedLinkedTicketRows, setSelectedLinkedTicketRows] = React.useState<any[]>([]);
  const [unlinkDialogOpen, setUnlinkDialogOpen] = React.useState<boolean>(false);
  const [isUnlinking, setIsUnlinking] = React.useState<boolean>(false);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  const ticketStatus = localStorage.getItem('TicketStatus') || '';
  const [isStatus, setStatus] = React.useState<string>(ticketStatus);
  const [drawerOpen, setDraweropen] = useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = useState<boolean>(false);
  const [isCompactView, setIsCompactView] = useState<boolean>(false);
  const isPath = localStorage.getItem('Path');

  // ------------------------------------------------Linking Drawer UseStates---------------------------------------------

  const [isCommentDrawer, setCommentDrawer] = useState<boolean>(false);

  const commentDrawerOpen = () => {
    setCommentDrawer(true);
  };

  const commentDrawerClose = () => {
    setCommentDrawer(false);
  };

  const [isDrawerButton, setDrawerButton] = useState<string>('');
  const [isOpenDetailsDrawerDrawer, setOpenDetailsDrawerDrawer] = useState<boolean>(false);
  const [drawerRow, setDrawerRow] = useState<DrawerRow[]>(linkedAssetsrows);
  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(`Select all ${drawerRow.length} rows`);
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [],
  });
  const [showAllRows, setShowAllRows] = React.useState(true);
  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });

  const mandatoryError = localStorage.getItem('mandatoryErrorRedirected');
  const [isMandatoryFieldError, setMandatoryFieldError] = useState<boolean>(mandatoryError ? JSON.parse(mandatoryError) : false);

  const ticketID = localStorage.getItem('TicketID') || '';
  const [isTicketID, setTicketID] = useState<string>(ticketID);

  const [currentTicketCode, setCurrentTicketCode] = useState<string>(params?.ticketCode as string);
  const [currentTicketId, setCurrentTicketId] = useState<string>(params?.ticketId as string);
  const [ticketSummary, setTicketSummary] = useState<TicketSummaryResponse | null>(null);

  const [associatedLocationDetail, setAssociatedLocationDetail] = useState<any[] | AssignedLocation[]>(null);

  const [ticketTimeline, setTicketTimeline] = useState<TicketTimelineResponse | null>(null);
  const [linkedTickets, setLinkedTickets] = useState<LinkedTicketsResponse | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState<boolean>(false);
  const [dynamicStatusMenuItems, setDynamicStatusMenuItems] = useState<Array<{ title: string; onClick: () => void }>>([]);

  const workflowType = localStorage.getItem('workFlow') || '';
  const [isWorkflowType, setWorkflowType] = useState<string>(workflowType);

  // -------------------- Link Tickets Drawer State Variables --------------------
  const [drawerTicketsData, setDrawerTicketsData] = useState<TicketDatum[]>([]);
  const [isLoadingDrawerTickets, setIsLoadingDrawerTickets] = useState<boolean>(false);
  const [drawerTicketsError, setDrawerTicketsError] = useState<string | null>(null);
  const [drawerSearchQuery, setDrawerSearchQuery] = useState<string>('');
  const [drawerPaginationModel, setDrawerPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });
  const [drawerTotalCount, setDrawerTotalCount] = useState(0);
  const [isLinking, setIsLinking] = useState<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Persistent selection state - stores actual ticket IDs (not row indices)
   * This persists across pagination, search, and data refreshes
   */
  const [selectedTicketIds, setSelectedTicketIds] = useState<Set<string>>(new Set());

  let locResult: string[] = [];
  const lochasComma = ADproperties1[1].value.indexOf(',') > -1;

  if (lochasComma) {
    locResult = ADproperties1[1].value.split(',');
  }

  const [ChipanchorEl, setChipAnchorEl] = React.useState<null | HTMLElement>(null);
  const openLocMenu = Boolean(ChipanchorEl);
  const handleLocMenuClick = (event: React.MouseEvent<HTMLDivElement>) => {
    setChipAnchorEl(event.currentTarget);
  };
  const handleLocMenuClose = () => {
    setChipAnchorEl(null);
  };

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

  /**
   * Trigger location details detection
   * @param properties - The properties to detect
   */
  const triggerLocationDetailsDetection = (properties: AssignedLocation[]) => {
    if (properties && properties.length) {
      setAssociatedLocationDetail(properties as AssignedLocation[]);
    }
  };

  const transformStatusChangesToTimeline = (statusChanges: StatusChange[]): TimelineItemType[] => {
    if (!statusChanges || statusChanges.length === 0) return [];

    return statusChanges.map((change, index) => {
      const transitionDate = new Date(change.transitionedAt);
      const date = transitionDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const time = transitionDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });

      // Get initials from user name
      const nameParts = change.changedByUserName?.split(' ') || ['U'];
      const initials = nameParts.length > 1 ? `${nameParts[0][0]}${nameParts[1][0]}` : nameParts[0][0];

      // Generate a color based on user name
      const colors = ['#FFE2DD', '#DEEBFF', '#E3FCEF', '#FFF4E6', '#F4F5F7'];
      const colorIndex = change.changedByUserId ? change.changedByUserId.charCodeAt(0) % colors.length : 0;

      return {
        id: index,
        title: change.toStatusName,
        date: date,
        time: time,
        assignee: initials,
        assigneeName: change.changedByUserName || 'Unknown',
        ABGcolor: colors[colorIndex],
      };
    });
  };

  // Refresh ticket data function - reusable for status changes and ticket edits
  const refreshTicketData = async () => {
    if (!currentTicketId) return;

    try {
      // Refresh ticket data after status change or edit
      const [updatedSummary, updatedTimeline] = await Promise.all([
        ticketsApi.getTicketSummary(currentTicketId),
        ticketsApi.getTicketTimeline(currentTicketId),
      ]);

      setTicketSummary(updatedSummary);
      setTicketTimeline(updatedTimeline);
      trigggerStatusMenuItemsCreation(updatedSummary.availableTransitions);
      triggerLocationDetailsDetection(updatedSummary.assignedLocations);
    } catch (error) {
      console.error('Error refreshing ticket data:', error);
      showSnackbar('error', 'Failed to refresh ticket data');
    }
    /**
     * Transform linked tickets API response to DataGrid row format
     * @param linkedTicketsResponse - The linked tickets response from API
     */
    const transformLinkedTicketsToRows = (linkedTicketsResponse: LinkedTicketsResponse | null) => {
      debugger;
      if (!linkedTicketsResponse || !linkedTicketsResponse.linkedTickets || linkedTicketsResponse.linkedTickets.length === 0) {
        return [];
      }

      return linkedTicketsResponse.linkedTickets.map((ticket, index) => ({
        id: index,
        linkId: ticket.linkId, // Include linkId for unlinking
        ticketId: ticket.linkedTicketId,
        ticket: ticket.linkedTicketDisplayId,
        location: '', // Location data not available in linked tickets response
        ticketForm: ticket.formName || 'N/A',
        ticketTypeName: ticket.ticketTypeName,
        status: ticket.currentStatusName,
        statusBgOpacity: 0.2,
        statusColor: ticket.statusColor || '#6366F1',
        summary: ticket.summary,
      }));
    };

    /**
     * Convert selected ticket IDs to row indices for the current page
     * This syncs persistent selection state with DataGrid's row selection model
     * @param tickets - Current page tickets
     * @param selectedIds - Set of selected ticket IDs
     * @returns Array of row indices to select
     */
    const convertTicketIdsToRowIndices = useCallback((tickets: TicketDatum[], selectedIds: Set<string>): number[] => {
      const indices: number[] = [];
      tickets.forEach((ticket, index) => {
        if (ticket.id && selectedIds.has(ticket.id)) {
          indices.push(index);
        }
      });
      return indices;
    }, []);

    /**
     * Convert row indices to ticket IDs for persistence
     * @param tickets - Current page tickets
     * @param rowIndices - Selected row indices from DataGrid
     * @returns Array of ticket IDs
     */
    const convertRowIndicesToTicketIds = useCallback((tickets: TicketDatum[], rowIndices: number[]): string[] => {
      const ticketIds: string[] = [];
      rowIndices.forEach(index => {
        const ticket = tickets[index];
        if (ticket?.id) {
          ticketIds.push(ticket.id);
        }
      });
      return ticketIds;
    }, []);

    /**
     * Transform drawer tickets data (from getTicketsGrid) to DataGrid row format
     * @param tickets - Array of tickets from getTicketsGrid API
     */
    const transformDrawerTicketsToRows = (tickets: TicketDatum[]) => {
      return tickets.map((ticket, index) => {
        // Parse locations JSON string to extract location label
        let locationLabel = '';
        if (ticket.locations) {
          try {
            const locationsArray = JSON.parse(ticket.locations);
            if (Array.isArray(locationsArray) && locationsArray.length > 0) {
              locationLabel = locationsArray[0]?.label || '';
            }
          } catch (error) {
            console.error('Error parsing locations:', error);
            locationLabel = '';
          }
        }

        return {
          id: index,
          ticketId: ticket.id || '',
          ticket: ticket.ticketId || 'N/A',
          location: locationLabel,
          locationId: ticket.locations
            ? (() => {
                try {
                  const locationsArray = JSON.parse(ticket.locations);
                  return Array.isArray(locationsArray) && locationsArray.length > 0 ? locationsArray[0]?.value || '' : '';
                } catch {
                  return '';
                }
              })()
            : '',
          ticketForm: ticket.summary || 'N/A',
          ticketTypeName: ticket.ticketTypeName || 'N/A',
          status: ticket.currentStatusName || 'N/A',
          statusBgOpacity: 0.2,
          statusColor: '#6366F1',
        };
      });
    };

    const handleStatusChange = async (statusId: string, statusName: string) => {
      try {
        const request: ChangeTicketStatusRequest = {
          newStatusId: statusId,
        };

        await ticketsApi.changeTicketStatus(currentTicketId, request);

        showSnackbar('success', `Ticket status changed to ${statusName}`);

        // Refresh ticket data after status change
        await refreshTicketData();
      } catch (error) {
        console.error('Error changing ticket status:', error);
        showSnackbar('error', 'Failed to change ticket status');
      }
    };

    /**
     * Fetch tickets for the linking drawer
     * @param searchQuery - Optional search query
     * @param page - Page number (0-indexed)
     * @param pageSize - Number of items per page
     */
    const fetchDrawerTickets = useCallback(
      async (searchQuery?: string, page?: number, pageSize?: number) => {
        try {
          // Cancel previous request if exists
          if (abortControllerRef.current) {
            abortControllerRef.current.abort();
          }

          // Create new abort controller
          const currentController = new AbortController();
          abortControllerRef.current = currentController;

          setIsLoadingDrawerTickets(true);
          setDrawerTicketsError(null);

          // Use pagination model values if not provided as parameters
          const currentPage = page !== undefined ? page : drawerPaginationModel.page;
          const currentPageSize = pageSize !== undefined ? pageSize : drawerPaginationModel.pageSize;

          // Extract linked ticket display IDs from linkedTickets to exclude them from the results
          const linkedTicketDisplayIds: string[] = linkedTickets?.linkedTickets?.map(ticket => ticket.linkedTicketDisplayId) || [];

          // Build filter model with default filter to exclude already linked tickets and current ticket
          const filterItems = [];

          // Collect all ticket display IDs to exclude (current ticket + already linked tickets)
          const excludedTicketIds: string[] = [];

          // Exclude current ticket from results (using display ID)
          if (currentTicketCode) {
            excludedTicketIds.push(currentTicketCode);
          }

          // Exclude already linked tickets
          if (linkedTicketDisplayIds.length > 0) {
            excludedTicketIds.push(...linkedTicketDisplayIds);
          }

          // Add single filter with all excluded IDs
          if (excludedTicketIds.length > 0) {
            filterItems.push({
              field: 'TicketId',
              operator: 'notIn',
              value: excludedTicketIds,
            });
          }

          // Convert 0-indexed page to 1-indexed for API (API expects 1-based page numbers)
          const apiPage = currentPage + 1;

          const request: GetTicketsGridRequest = {
            globalSearch: searchQuery || undefined,
            filterModel:
              filterItems.length > 0
                ? {
                    items: filterItems,
                    linkOperator: 'And' as const,
                  }
                : undefined,
            page: apiPage,
            pageSize: currentPageSize,
          };

          console.log('🔍 Fetching drawer tickets with:', { searchQuery, page: apiPage, pageSize: currentPageSize, filterModel: request.filterModel });

          const response = await ticketsApi.getTicketsGrid(request);

          // Only update state if this request wasn't cancelled
          if (!currentController.signal.aborted) {
            // Use the data directly since filtering is done server-side
            setDrawerTicketsData(response.data || []);
            // Use totalCount from API response (server-side count)
            setDrawerTotalCount(response.totalCount || 0);
            setIsLoadingDrawerTickets(false);

            console.log('✅ Drawer tickets fetched:', response.data?.length || 0, 'tickets (total:', response.totalCount || 0, ')');
          }
        } catch (error: any) {
          if (error.name !== 'AbortError' && !abortControllerRef.current?.signal.aborted) {
            console.error('Error fetching drawer tickets:', error);
            setDrawerTicketsError(error.message || 'Failed to load tickets');
            setIsLoadingDrawerTickets(false);
            showSnackbar('error', 'Failed to load tickets for linking');
          }
        }
      },
      [currentTicketId, showSnackbar, linkedTickets, drawerPaginationModel]
    );

    /**
     * Debounced search handler for drawer tickets
     */
    const debouncedDrawerSearch = useDebouncedCallback((query: string) => {
      setDrawerSearchQuery(query);
      // Reset to first page when searching
      setDrawerPaginationModel({ page: 0, pageSize: drawerPaginationModel.pageSize });
      fetchDrawerTickets(query, 0, drawerPaginationModel.pageSize);
    }, 400);

    /**
     * Handle pagination model change
     */
    const handleDrawerPaginationChange = useCallback(
      (newModel: GridPaginationModel) => {
        console.log('📄 Pagination changed:', newModel);
        setDrawerPaginationModel(newModel);
        // Fetch new page with current search query
        fetchDrawerTickets(drawerSearchQuery, newModel.page, newModel.pageSize);
      },
      [drawerSearchQuery, fetchDrawerTickets]
    );

    // Helper function to extract error message from error object
    const extractErrorMessage = (error: any): string => {
      const errorData = error?.error || error?.message;

      if (errorData?.errors && Array.isArray(errorData.errors)) {
        return errorData.errors.join(', ');
      }
      if (errorData?.message) {
        return errorData.message;
      }
      if (typeof errorData === 'string') {
        return errorData;
      }
      if (typeof errorData?.error === 'string') {
        return errorData.error;
      }

      return 'Unknown error occurred';
    };

    /**
     * Handle linking selected tickets
     * Uses persistent ticket IDs from selectedTicketIds state
     */
    const handleLinkTickets = async () => {
      if (selectedTicketIds.size === 0) return;

      setIsLinking(true);

      try {
        // Convert Set to Array for bulk operation
        const ticketIdsToLink = Array.from(selectedTicketIds);

        console.log('🔗 Linking tickets:', ticketIdsToLink);

        // Bulk link all selected tickets in a single request
        const response = await ticketsApi.bulkCreateTicketLinks(currentTicketId, {
          linkedTicketIds: ticketIdsToLink,
        });

        // Handle partial success scenarios
        if (response.successfulLinks > 0) {
          if (response.failedLinks > 0) {
            // Partial success - some succeeded, some failed
            const errorMessages = response.errors?.length > 0 ? `: ${response.errors.map(e => e.error).join(', ')}` : '';
            showSnackbar(
              'warning',
              `${response.successfulLinks} ticket(s) linked successfully, ${response.failedLinks} ticket(s) failed to link${errorMessages}`
            );
          } else {
            // All succeeded
            showSnackbar('success', `${response.successfulLinks} ticket(s) linked successfully`);
          }
        } else if (response.failedLinks > 0) {
          // All failed
          const errorMessages = response.errors?.length > 0 ? response.errors.map(e => e.error).join(', ') : 'Failed to link tickets';
          showSnackbar('error', `Failed to link tickets: ${errorMessages}`);
        }

        // Refresh linked tickets data
        try {
          const updatedLinkedTickets = await ticketsApi.getLinkedTickets(currentTicketId);
          setLinkedTickets(updatedLinkedTickets);
        } catch (refreshError) {
          console.info(refreshError);
          const statusCode = refreshError?.status;
          const errorMessage = extractErrorMessage(refreshError);

          if (statusCode == HttpStatusCode.BadRequest) {
            console.log(refreshError);
            showSnackbar('error', errorMessage);
          } else {
            showSnackbar('warning', errorMessage);
          }
          // console.error('Error refreshing linked tickets:', refreshError);
          // Don't show error to user as linking was successful
        }

        // Close drawer and reset state
        setOpenLink(false);
        // Clear persistent selection
        setSelectedTicketIds(new Set());
        clearSelectionClose();
      } catch (error: any) {
        console.error('Error linking tickets:', error);
        showSnackbar('error', error.message || 'Failed to link ticket(s)');
      } finally {
        setIsLinking(false);
      }
    };

    /**
     * Handle unlinking selected linked tickets
     * Opens confirmation dialog before proceeding with deletion
     */
    const handleUnlinkTickets = async () => {
      if (selectedLinkedTicketRows.length === 0) return;

      setIsUnlinking(true);

      try {
        // Extract linkIds from selected rows
        const linkIdsToDelete = selectedLinkedTicketRows.map(row => row.linkId).filter(Boolean);

        if (linkIdsToDelete.length === 0) {
          showSnackbar('error', 'No valid links found to unlink');
          return;
        }

        console.log('🔓 Unlinking tickets:', linkIdsToDelete);

        // Bulk delete all selected links in a single request
        const response = await ticketsApi.bulkDeleteTicketLinks(currentTicketId, {
          linkIds: linkIdsToDelete,
        });

        // Handle partial success scenarios
        if (response.successfulDeletions > 0) {
          if (response.failedDeletions > 0) {
            // Partial success - some succeeded, some failed
            const errorMessages = response.errors?.length > 0 ? `: ${response.errors.map(e => e.error).join(', ')}` : '';
            showSnackbar(
              'warning',
              `${response.successfulDeletions} ticket(s) unlinked successfully, ${response.failedDeletions} ticket(s) failed to unlink${errorMessages}`
            );
          } else {
            // All succeeded
            showSnackbar('success', `${response.successfulDeletions} ticket(s) unlinked successfully`);
          }
        } else if (response.failedDeletions > 0) {
          // All failed
          const errorMessages = response.errors?.length > 0 ? response.errors.map(e => e.error).join(', ') : 'Failed to unlink tickets';
          showSnackbar('error', `Failed to unlink tickets: ${errorMessages}`);
        }

        // Refresh linked tickets data
        try {
          const updatedLinkedTickets = await ticketsApi.getLinkedTickets(currentTicketId);
          setLinkedTickets(updatedLinkedTickets);
        } catch (refreshError) {
          console.info(refreshError);
          const statusCode = refreshError?.status;
          const errorMessage = extractErrorMessage(refreshError);

          if (statusCode == HttpStatusCode.BadRequest) {
            console.log(refreshError);
            showSnackbar('error', errorMessage);
          } else {
            showSnackbar('warning', errorMessage);
          }
        }

        // Close dialog and reset state
        setUnlinkDialogOpen(false);
        setSelectedLinkedTicketRows([]);
        setRowTicketSelectionModel(false);
      } catch (error: any) {
        console.error('Error unlinking tickets:', error);
        const errorMessage = extractErrorMessage(error);
        showSnackbar('error', errorMessage || 'Failed to unlink ticket(s)');
      } finally {
        setIsUnlinking(false);
      }
    };

    function trigggerStatusMenuItemsCreation(availableTransitions: TicketSummaryTransition[]) {
      const menuItems = availableTransitions.map(transition => ({
        title: transition.toStatusName,
        onClick: () => handleStatusChange(transition.toStatusId, transition.toStatusName),
      }));

      setDynamicStatusMenuItems(menuItems);
    }

    // Fetch ticket data on page load
    useEffect(() => {
      const fetchTicketData = async () => {
        if (!currentTicketId) return;

        setIsLoadingSummary(true);

        try {
          // Fetch all three API calls in parallel
          const [summaryData, timelineData, linkedTicketsData] = await Promise.all([
            ticketsApi.getTicketSummary(currentTicketId),
            ticketsApi.getTicketTimeline(currentTicketId),
            ticketsApi.getLinkedTickets(currentTicketId),
          ]);

          setTicketSummary(summaryData);
          setTicketTimeline(timelineData);
          setLinkedTickets(linkedTicketsData);
          trigggerStatusMenuItemsCreation(summaryData.availableTransitions);
          triggerLocationDetailsDetection(summaryData.assignedLocations);
        } catch (error) {
          console.error('Error fetching ticket data:', error);

          showSnackbar('warning', 'Failed to load ticket data');
        } finally {
          setIsLoadingSummary(false);
        }
      };

      fetchTicketData().then(r => console.log(r));
    }, [currentTicketId]);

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
      setSelectedRows(linkedTicketsrows.map(row => row.id));
      setAllRowSelectionButtonText('Undo Selection');
      setClearAllRowSelection(true);
    };

    const clearSelectionOpen = () => {
      setClearSelectionWarning(true);
    };

    const clearSelectionClose = () => {
      setSelectedRows([]);
      setSelectedTicketIds(new Set()); // Clear persistent selection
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

    // -------------------- Effects for Link Tickets Drawer --------------------

    /**
     * Load tickets when the drawer opens
     */
    useEffect(() => {
      if (openLink && linkDrawerText === 'Link Tickets') {
        fetchDrawerTickets();
      }
    }, [openLink, linkDrawerText, fetchDrawerTickets]);

    /**
     * Sync DataGrid row selection with persistent ticket IDs
     * This runs whenever drawer data changes (pagination, search, refresh)
     * Ensures selected rows remain highlighted across page changes
     */
    useEffect(() => {
      if (linkDrawerText === 'Link Tickets' && drawerTicketsData.length > 0) {
        // Convert persistent ticket IDs to row indices for current page
        const rowIndices = convertTicketIdsToRowIndices(drawerTicketsData, selectedTicketIds);

        console.log('🔄 Syncing selection:', {
          persistentIds: Array.from(selectedTicketIds),
          currentPageRows: rowIndices,
        });

        // Update DataGrid row selection model
        setSelectedRows(rowIndices);
      }
    }, [drawerTicketsData, selectedTicketIds, linkDrawerText, convertTicketIdsToRowIndices]);

    /**
     * Cleanup abort controller on unmount
     */
    useEffect(() => {
      return () => {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
      };
    }, []);

    // ----------------------------------------------------Handle Functions---------------------------------------------

    const handleDrawerClose = () => {
      setDraweropen(false);
    };

    const handleCloseLinkDrawer = () => {
      setOpenLink(false);
      setDrawerSearchQuery('');
      setDrawerTicketsData([]);
      setDrawerTicketsError(null);
      setSelectedTicketIds(new Set()); // Clear persistent selection
      clearSelectionClose();
    };

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
      setCurrentTab(newValue);
    };

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
      setAnchorEl(event.currentTarget);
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

    const handleDialogClose = () => {
      setDialogOpen(false);
    };

    const handleClose = () => {
      setAnchorEl(null);
      const hoveredRow = document.querySelectorAll('.Mui-hovered');
      hoveredRow.forEach(row => {
        row.classList.remove('Mui-hovered');
      });
    };

    const handleMenuItemClick = (option: string) => {
      setSelectedOption(option);
      handleClose();
    };

    const handleClickMap = () => {
      setOpen(true);
    };

    const handleCloseMapDialog = () => {
      setOpen(false);
      setOpenLink(false);
    };

    const checkForEmptyMandatoryFields = () => {
      let emptyMandatoryFields = []; // Declare outside the if-else block

      if (isWorkflowType === 'Preventive Maintenance') {
        emptyMandatoryFields = PMticketsData.filter(
          ticket =>
            (ticket.fieldType === 'Email' ||
              ticket.fieldType === 'Dropdown' ||
              ticket.fieldType === 'Alphanumeric' ||
              ticket.fieldType === 'Date-Time' ||
              ticket.fieldType === 'Whole Number' ||
              ticket.fieldType === 'Decimal Number' ||
              ticket.fieldType === 'Assignee Dropdown' ||
              ticket.fieldType === 'Date') &&
            (ticket.value === 'N/A' || ticket.value === '-') &&
            (ticket.valueMandatory === true || ticket.optionChoiceMandatory === true)
        );
      } else if (isWorkflowType === 'Operational Visit') {
        emptyMandatoryFields = OVticketsData.filter(
          ticket =>
            (ticket.fieldType === 'Email' ||
              ticket.fieldType === 'Dropdown' ||
              ticket.fieldType === 'Alphanumeric' ||
              ticket.fieldType === 'Date-Time' ||
              ticket.fieldType === 'Whole Number' ||
              ticket.fieldType === 'Decimal Number' ||
              ticket.fieldType === 'Assignee Dropdown' ||
              ticket.fieldType === 'Date') &&
            (ticket.value === 'N/A' || ticket.value === '-') &&
            ticket.valueMandatory === true
        );
      } else if (isWorkflowType === 'Asset Decommissioning') {
        emptyMandatoryFields = ADticketsData.filter(
          ticket =>
            (ticket.fieldType === 'Email' ||
              ticket.fieldType === 'Dropdown' ||
              ticket.fieldType === 'Alphanumeric' ||
              ticket.fieldType === 'Date-Time' ||
              ticket.fieldType === 'Whole Number' ||
              ticket.fieldType === 'Decimal Number' ||
              ticket.fieldType === 'Assignee Dropdown' ||
              ticket.fieldType === 'Date') &&
            (ticket.value === 'N/A' || ticket.value === '-') &&
            ticket.valueMandatory === true
        );
      }

      // Check if there are any empty mandatory fields
      if (emptyMandatoryFields.length > 0) {
        setDialogOpen(true);
        return false;
      }
      return true;
    };

    // ---------------------------------------------------------------------------------------------

    let statusPillColor: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
    switch (isStatus) {
      case 'Complete':
      case 'Completed':
      case 'Closed':
      case 'Decommissioned':
        statusPillColor = 'success';
        break;
      case 'In Progress':
        statusPillColor = 'primary';
        break;
      case 'To Do':
      case 'Draft':
        statusPillColor = 'warning';
        break;
      case 'Accepted':
      case 'Assigned':
      case 'Approved':
      case 'Arrived at Location':
      case 'Verified':
        statusPillColor = 'info';
        break;
      case 'Reopened':
        statusPillColor = 'error';
        break;
      case 'Traveling to Location':
      case 'Ticket Created':
      case 'Pending Approval':
        statusPillColor = 'secondary';
        break;
      default:
        statusPillColor = 'secondary';
    }

    const linkedAssetsColumns: GridColDef[] = [
      {
        field: 'partName',
        headerName: 'Part Name',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  PART NAME
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={130} />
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
                <Link onClick={LinkedAssetsDetailsDialog.handleOpen}>{params.value}</Link>
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'partNumber',
        headerName: 'Part #',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  PART #
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
      },
      {
        field: 'location',
        headerName: 'Location',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  {'LOCATION'}
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
      },
      {
        field: 'serialNumber',
        headerName: 'Serail #',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  SERIAL #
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
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  STATUS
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
              <SeverityPill
                sx={theme => ({
                  color: params.row.statusColor,
                  backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(params.row.statusColor, params.row.statusBgOpacity),
                  borderColor: params.row.statusColor,
                  borderStyle: 'solid',
                  borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                })}
              >
                {params.value}
              </SeverityPill>
            )}
          </>
        ),
      },
    ];

    const linkedMoveRequestColumns: GridColDef[] = [
      {
        field: 'requestId',
        headerName: 'Request ID',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  REQUEST ID
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={130} />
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
                <Link onClick={LinkedMoveRequestDetailsDialog.handleOpen}>{params.value}</Link>
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'origin',
        headerName: 'Origin',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  ORIGIN
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
      },
      {
        field: 'destination',
        headerName: 'Destination',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  DESTINATION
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
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  STATUS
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
              <SeverityPill
                sx={theme => ({
                  color: params.row.statusColor,
                  backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(params.row.statusColor, params.row.statusBgOpacity),
                  borderColor: params.row.statusColor,
                  borderStyle: 'solid',
                  borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                })}
              >
                {params.value}
              </SeverityPill>
            )}
          </>
        ),
      },
    ];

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
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  TICKET ID
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={130} />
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
                <Link
                  href={`${paths.dashboard.tickets.mainRouteDetail}/${params.row.ticketId}/${params.value}/summary`}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  {params.value}
                </Link>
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
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  {'LOCATION ID'}
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton width={130} />
            ) : params.value ? (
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
                <Link href={`${paths.dashboard.locations.index}/${params.row.locationId || params.value}`} target='_blank' rel='noopener noreferrer'>
                  {params.value}
                </Link>
              </Box>
            ) : (
              <Typography variant='body2' color='text.secondary'>
                N/A
              </Typography>
            )}
          </>
        ),
      },
      {
        field: 'ticketTypeName',
        headerName: 'Ticket Type',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  TICKET TYPE
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value || 'N/A'}</>,
      },
      {
        field: 'ticketForm',
        headerName: 'Ticket Form',
        minWidth: 160,
        flex: 0.5,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  TICKET FORM
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value || 'N/A'}</>,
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
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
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
                      variant='caption'
                      sx={{
                        color: theme.palette.mode === 'dark' ? 'inherit' : theme.palette[statusPillColor].main,
                      }}
                    >
                      {params.value}
                    </Typography>
                  }
                  size='small'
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

    const [drawerColumn, setDrawerColumn] = useState(linkedAssetsColumns);

    const ApprovalTimeline = () => (
      <>
        <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ minWidth: '233px', marginTop: '0px !important' }}>
          <Stack direction='row' spacing={2} alignItems='center'>
            <SvgIcon sx={{ fontSize: '18px', color: approvedTab >= 1 ? 'success.main' : '#6C737F' }}>
              <FontAwesomeIcon icon={approvedTab >= 1 ? faCircleCheck : faCircle} />
            </SvgIcon>
            <Stack justifyContent='flex-start'>
              <Stack direction='row' alignItems='center' gap={1}>
                <Typography variant='body2'>Project Manager</Typography>
                <Chip
                  label={approvedTab >= 1 ? 'Approved' : isApprovalStatus === 'Rejected' && tempApprovedTab === 1 ? 'Rejected' : 'Pending'}
                  size='small'
                  sx={{
                    backgroundColor:
                      approvedTab >= 1
                        ? 'rgba(75, 202, 160, 0.2)'
                        : isApprovalStatus === 'Rejected' && tempApprovedTab === 1
                          ? 'rgba(240,68,56,0.2)'
                          : 'rgba(243,244,246.0.2)',
                    color: approvedTab >= 1 ? 'success.main' : isApprovalStatus === 'Rejected' && tempApprovedTab === 1 ? 'error.main' : 'inherit',
                  }}
                />
              </Stack>
              {approvedTab >= 1 && (
                <Stack direction='row' gap={1} alignItems='center'>
                  <Typography variant='caption' color={'text.secondary'}>
                    6/11/2024
                  </Typography>
                  <Typography variant='caption' color={'text.secondary'}>
                    -
                  </Typography>
                  <Typography variant='caption' color={'text.secondary'}>
                    10:42 AM
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Stack>
          <Tooltip title='Eva Wilson'>
            <Avatar
              sx={{
                marginLeft: '8px',
                width: '32px',
                height: '32px',
                backgroundColor: '#F8FF9D',
              }}
            >
              EW
            </Avatar>
          </Tooltip>
        </Stack>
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
        <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ minWidth: '233px', marginTop: '0px !important' }}>
          <Stack direction='row' spacing={2} alignItems='center'>
            <SvgIcon
              sx={{
                fontSize: '18px',
                color: approvedTab >= 2 ? 'success.main' : approvedTab === 1 ? 'primary.main' : '#6C737F',
              }}
            >
              <FontAwesomeIcon icon={approvedTab >= 2 ? faCircleCheck : approvedTab === 1 ? faClock : faCircle} />
            </SvgIcon>
            <Stack justifyContent='flex-start'>
              <Stack direction='row' alignItems='center' gap={1}>
                <Typography variant='body2'>Director</Typography>
                <Chip
                  label={
                    approvedTab >= 2
                      ? 'Approved'
                      : isApprovalStatus === 'Rejected' && tempApprovedTab === 2
                        ? 'Rejected'
                        : approvedTab === 1 && isApprovalStatus === 'Approved'
                          ? 'Under Review'
                          : 'Pending'
                  }
                  size='small'
                  sx={{
                    backgroundColor:
                      approvedTab >= 2
                        ? 'rgba(75, 202, 160, 0.2)'
                        : isApprovalStatus === 'Rejected' && tempApprovedTab === 2
                          ? 'rgba(240,68,56,0.2)'
                          : approvedTab === 1
                            ? 'rgba(247, 144, 9, 0.12)'
                            : 'rgba(243,244,246.0.2)',
                    color:
                      approvedTab >= 2
                        ? 'success.main'
                        : isApprovalStatus === 'Rejected' && tempApprovedTab === 2
                          ? 'error.main'
                          : approvedTab === 1
                            ? '#B54708'
                            : 'inherit',
                  }}
                />
              </Stack>
              {approvedTab >= 2 && (
                <Stack direction='row' gap={1} alignItems='center'>
                  <Typography variant='caption' color={'text.secondary'}>
                    6/11/2024
                  </Typography>
                  <Typography variant='caption' color={'text.secondary'}>
                    -
                  </Typography>
                  <Typography variant='caption' color={'text.secondary'}>
                    10:42 AM
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Stack>
          <Tooltip title='David Taylor'>
            <Avatar
              sx={{
                marginLeft: '8px',
                width: '32px',
                height: '32px',
                backgroundColor: '#CCFBEF',
              }}
            >
              DT
            </Avatar>
          </Tooltip>
        </Stack>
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
        <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ minWidth: '233px', marginTop: '0px !important' }}>
          <Stack direction='row' spacing={2} alignItems='center'>
            <SvgIcon
              sx={{
                fontSize: '18px',
                color: approvedTab >= 3 ? 'success.main' : approvedTab === 2 ? 'primary.main' : '#6C737F',
              }}
            >
              <FontAwesomeIcon icon={approvedTab >= 3 ? faCircleCheck : approvedTab === 2 ? faClock : faCircle} />
            </SvgIcon>
            <Stack justifyContent='flex-start'>
              <Stack direction='row' alignItems='center' gap={1}>
                <Typography variant='body2'>VP</Typography>
                <Chip
                  label={
                    approvedTab >= 3
                      ? 'Approved'
                      : isApprovalStatus === 'Rejected' && tempApprovedTab === 3
                        ? 'Rejected'
                        : approvedTab === 2 && isApprovalStatus === 'Approved'
                          ? 'Under Review'
                          : 'Pending'
                  }
                  size='small'
                  sx={{
                    backgroundColor:
                      approvedTab >= 3
                        ? 'rgba(75, 202, 160, 0.2)'
                        : isApprovalStatus === 'Rejected' && tempApprovedTab === 3
                          ? 'rgba(240,68,56,0.2)'
                          : approvedTab === 2
                            ? 'rgba(247, 144, 9, 0.12)'
                            : 'rgba(243,244,246.0.2)',
                    color:
                      approvedTab >= 3
                        ? 'success.main'
                        : isApprovalStatus === 'Rejected' && tempApprovedTab === 3
                          ? 'error.main'
                          : approvedTab === 2
                            ? '#B54708'
                            : 'inherit',
                  }}
                />
              </Stack>
              {approvedTab >= 3 && (
                <Stack direction='row' gap={1} alignItems='center'>
                  <Typography variant='caption' color={'text.secondary'}>
                    6/11/2024
                  </Typography>
                  <Typography variant='caption' color={'text.secondary'}>
                    -
                  </Typography>
                  <Typography variant='caption' color={'text.secondary'}>
                    10:42 AM
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Stack>
          <Tooltip title='Eva Wilson'>
            <Avatar
              sx={{
                marginLeft: '8px',
                width: '32px',
                height: '32px',
                backgroundColor: '#F8FF9D ',
              }}
            >
              EW
            </Avatar>
          </Tooltip>
        </Stack>
      </>
    );

    const TimelineItem: React.FC<TimelineItemProps> = ({ item, timelineLength }) => (
      <>
        <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ minWidth: '233px', marginTop: '0px !important' }}>
          <Stack direction='row' spacing={2} alignItems='center'>
            <SvgIcon sx={{ fontSize: '18px', color: 'success.main' }}>
              <FontAwesomeIcon icon={faCircleCheck} />
            </SvgIcon>
            <Stack justifyContent='flex-start'>
              <Typography variant='body2'>{item.title}</Typography>
              <Stack direction='row' gap={1} alignItems='center'>
                <Typography variant='caption' color={'text.secondary'}>
                  {item.date}
                </Typography>
                <Typography variant='caption' color={'text.secondary'}>
                  -
                </Typography>
                <Typography variant='caption' color={'text.secondary'}>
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

    const getFilteredTimeline = (timeline: TimelineItemType[], status: string) => {
      const statusIndex = timeline.findIndex(item => item.title.trim() === status.trim());
      return statusIndex !== -1 ? timeline.slice(0, statusIndex + 1) : [];
    };

    const filteredPMTimeline = getFilteredTimeline(PMtimeline, isStatus);
    const filteredOVTimeline = getFilteredTimeline(OVtimeline, isStatus);
    const filteredADTimeline = getFilteredTimeline(ADtimeline, isStatus);
    const filteredAATimeline = getFilteredTimeline(AAtimeline, isStatus);

    const StatusMenuItems = () => {
      return [
        {
          title: 'To Do',
          onClick: () => setStatus('To Do'),
        },
        {
          title: 'In Progress',
          onClick: () => {
            setStatus('In Progress');
            console.log('isWorkflowType', isWorkflowType);
          },
        },
        {
          title: 'Completed',
          onClick: () => {
            if (checkForEmptyMandatoryFields()) {
              setStatus('Completed');
            }
          },
        },
        {
          title: 'Accepted',
          onClick: () => setStatus('Accepted'),
        },
        {
          title: 'Reopened',
          onClick: () => setStatus('Reopened'),
        },
      ];
    };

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
    useEffect(() => {
      if (isMounted()) {
        setComponent(
          <NavInfo
            title={
              <>
                <Stack direction='row' gap={1} alignItems='center'>
                  <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                    {/*{isPath === 'Project' && (*/}
                    {/*  <Link*/}
                    {/*    color="text.primary"*/}
                    {/*    component={RouterLink}*/}
                    {/*    href={paths.dashboard.myprojects.summary.index}*/}
                    {/*    variant="h2"*/}
                    {/*    onClick={() => {*/}
                    {/*      localStorage.removeItem('Path');*/}
                    {/*    }}*/}
                    {/*  >*/}
                    {/*    5G RAN Deployment*/}
                    {/*  </Link>*/}
                    {/*)}*/}
                    <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.index} variant='h2'>
                      Tickets
                    </Link>
                    <Link
                      color='text.primary'
                      variant='h2'
                      sx={{
                        textDecoration: 'none !important',
                        fontWeight: 500,
                      }}
                    >
                      {isTicketID}
                    </Link>
                  </Breadcrumbs>
                  <FavIcon onEditSuccess={() => { refreshTicketData(); }} />
                </Stack>
              </>
            }
            showProjectInfo={false}
          />
        );
      }
    }, [isMounted, setComponent, drawerColumn, setDrawerColumn, drawerRow, setDrawerRow, isStatus, setStatus, isWorkflowType, isTicketID, ticketStatus]);
    return (
      <Stack>
        <Grid container spacing={2}>
          <Grid
            lg={!laptopSize ? 9.5 : isFeatureEnabled && laptopSmallSize ? 8.5 : 9}
            md={!laptopSize ? 9.5 : isFeatureEnabled && laptopSmallSize ? 8.5 : 9}
            xl={!laptopSize ? 9.5 : isFeatureEnabled && laptopSmallSize ? 8.5 : 9}
            sm={!laptopSize ? 9.5 : isFeatureEnabled && laptopSmallSize ? 8.5 : 9}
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
                      aria-controls='panel1d-content'
                      id='panel1d-header'
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        height: isFeatureEnabled && laptopSize ? '104px' : '70px',
                        pr: 2,
                        cursor: 'default !important',
                      }}
                    >
                      <Stack direction={isFeatureEnabled && laptopSize ? 'column' : 'row'} sx={{ width: '100%' }}>
                        <Stack direction='row' justifyContent='space-between' sx={{ width: '100%' }}>
                          <Stack direction='row' alignItems='center' gap={1}>
                            <IconButton
                              onClick={() => {
                                if (expandedPanel1 === true) setExpandedPanel1(false);
                                else if (expandedPanel1 === false) setExpandedPanel1(true);
                              }}
                            >
                              <SvgIcon fontSize='small' sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}>
                                <FontAwesomeIcon icon={expandedPanel1 === true ? faChevronUp : faChevronDown} />
                              </SvgIcon>
                            </IconButton>
                            {/*<Typography variant="h6">*/}
                            {/*  {isWorkflowType === 'Preventive Maintenance'*/}
                            {/*    ? 'Preventive Maintenance - Properties'*/}
                            {/*    : isWorkflowType === 'Corrective Maintenance'*/}
                            {/*      ? 'Corrective Maintenance - Properties'*/}
                            {/*      : isWorkflowType === 'Asset Decommissioning'*/}
                            {/*        ? 'Asset Decommissioning - Properties'*/}
                            {/*        : isWorkflowType === 'Asset Audit'*/}
                            {/*          ? 'Asset Audit - Properties'*/}
                            {/*          : isWorkflowType === 'Operational Visit'*/}
                            {/*            ? 'Operational Visit - Properties'*/}
                            {/*            : isWorkflowType === 'Site Assessment'*/}
                            {/*              ? 'Site Assessment - Properties'*/}
                            {/*              : isWorkflowType === 'SAR'*/}
                            {/*                ? 'Site Acquisition Report - Properties'*/}
                            {/*                : isWorkflowType === 'C&I Acceptance'*/}
                            {/*                  ? 'C&I Acceptance - Properties'*/}
                            {/*                  : isWorkflowType === 'PAC'*/}
                            {/*                    ? 'PAC - Properties'*/}
                            {/*                    : isWorkflowType === 'Backhaul Troubleshooting'*/}
                            {/*                      ? 'Backhaul Troubleshooting - Properties'*/}
                            {/*                      : isWorkflowType === 'Site Access Management'*/}
                            {/*                        ? 'Site Access Management - Properties'*/}
                            {/*                        : isWorkflowType === 'Performance Testing'*/}
                            {/*                          ? 'Performance Testing - Properties'*/}
                            {/*                          : isWorkflowType === 'Performance Check'*/}
                            {/*                            ? 'Performance Check - Properties'*/}
                            {/*                            : ''}*/}
                            {/*</Typography>*/}

                            <Typography variant='h6'>{ticketSummary?.ticketTypeName}</Typography>
                          </Stack>
                        </Stack>
                        <Stack display='flex' justifyContent='right' direction='row' alignItems='center' gap={2}>
                          <Stack direction='row' gap={1} alignItems='center'>
                            <IconButton
                              onClick={() => {
                                setIsCompactView(!isCompactView);
                              }}
                            >
                              <Tooltip title={isCompactView ? 'Standard view' : 'Compact View'}>
                                <SvgIcon fontSize='small' sx={{ color: 'text.secondary', cursor: 'pointer' }}>
                                  <FontAwesomeIcon icon={isCompactView ? faExpand : faCompress} />
                                </SvgIcon>
                              </Tooltip>
                            </IconButton>
                            {/* <IconButton
                            onClick={() => {
                              setDraweropen(true);
                            }}
                          >
                            <Tooltip title='Edit'>
                              <SvgIcon fontSize='small' sx={{ color: 'text.secondary', cursor: 'pointer' }}>
                                <FontAwesomeIcon icon={faFilePen} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton> */}
                            {/* <IconButton>
                            <Tooltip title='Print'>
                              <SvgIcon fontSize='small' sx={{ color: 'text.secondary', cursor: 'pointer' }}>
                                <FontAwesomeIcon icon={faPrint} />
                              </SvgIcon>
                            </Tooltip>
                          </IconButton> */}
                            <IconButton>
                              <Tooltip title='Export'>
                                <SvgIcon fontSize='small' sx={{ color: 'text.secondary', cursor: 'pointer' }}>
                                  <FontAwesomeIcon icon={faFileExport} />
                                </SvgIcon>
                              </Tooltip>
                            </IconButton>
                          </Stack>
                          <Stack direction='row' gap={2} alignItems='center'>
                            <Stack direction='row' gap={0} alignItems='center'>
                              {(isStatus === 'Completed' || isStatus === 'Approved') && isWorkflowType === 'Operational Visit' ? (
                                <>
                                  <Chip
                                    label={
                                      <Typography
                                        variant='caption'
                                        sx={{
                                          color: theme.palette.mode === 'dark' ? 'inherit' : theme.palette[statusPillColor].main,
                                        }}
                                      >
                                        {isStatus}
                                      </Typography>
                                    }
                                    size='small'
                                    sx={{
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? convertHexToRGBA(theme.palette[statusPillColor].main, 0.3)
                                          : convertHexToRGBA(theme.palette[statusPillColor].main, 0.1),
                                    }}
                                  />
                                </>
                              ) : dynamicStatusMenuItems.length > 0 ? (
                                <CustomMenuButton
                                  buttonText={
                                    <>
                                      <Chip
                                        label={
                                          <Typography
                                            variant='caption'
                                            sx={{
                                              color: theme.palette.mode === 'dark' ? 'inherit' : '#EEE',
                                            }}
                                          >
                                            {ticketSummary?.currentStatus?.statusName}
                                          </Typography>
                                        }
                                        size='small'
                                        sx={{
                                          backgroundColor:
                                            theme.palette.mode === 'dark'
                                              ? convertHexToRGBA(ticketSummary?.currentStatus?.color, 1)
                                              : convertHexToRGBA(ticketSummary?.currentStatus?.color, 1),
                                        }}
                                      />
                                    </>
                                  }
                                  buttonVariant='text'
                                  endIcon={faChevronDown}
                                  menuItems={dynamicStatusMenuItems}
                                />
                              ) : (
                                <Chip
                                  label={
                                    <Typography
                                      variant='caption'
                                      sx={{
                                        color: theme.palette.mode === 'dark' ? 'inherit' : ticketSummary?.currentStatus?.color,
                                      }}
                                    >
                                      {ticketSummary?.currentStatus?.statusName}
                                    </Typography>
                                  }
                                  size='small'
                                  sx={{
                                    backgroundColor:
                                      theme.palette.mode === 'dark'
                                        ? convertHexToRGBA(theme.palette[statusPillColor].main, 0.3)
                                        : convertHexToRGBA(theme.palette[statusPillColor].main, 0.1),
                                  }}
                                />
                              )}
                            </Stack>
                            <CustomMenuButton
                              buttonText='Actions'
                              endIcon={faChevronDown}
                              buttonColor='primary'
                              buttonVariant='outlined'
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
                            {isStatus === 'Completed' && (
                              <>
                                <Stack direction='row' alignItems='center' gap={1}>
                                  <Button
                                    color='error'
                                    variant='contained'
                                    onClick={() => {
                                      setDrawerButton('Reject');
                                      commentDrawerOpen();
                                    }}
                                  >
                                    Reject
                                  </Button>
                                  <Button
                                    color='success'
                                    variant='contained'
                                    onClick={() => {
                                      setDrawerButton('Accept');
                                      commentDrawerOpen();
                                    }}
                                  >
                                    Accept
                                  </Button>
                                </Stack>
                              </>
                            )}
                          </Stack>
                        </Stack>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Stack
                        sx={{
                          display: 'grid',
                          /* gridTemplateColumns: 'repeat(6, 1fr)', */
                          gridTemplateColumns: isCompactView ? '11.66% 21.66% 11.66% 21.66% 11.66% 21.66%' : 'repeat(4, 1fr)',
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
                        {ticketSummary?.properties?.map((item, index) => {
                          // Check if this is the Locations field
                          const isLocationsField = item.defaultFieldId == DefaultFieldIds.Locations;

                          // Check if this is the Assigned To field
                          const isAssignedToField = item.defaultFieldId == DefaultFieldIds.AssignedTo;

                          return (
                            <React.Fragment key={item.fieldTemplateId || index}>
                              <Stack p={1.5} sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                                <Typography variant='body2' color={'text.secondary'}>
                                  {loading ? <Skeleton width={100} /> : item?.displayName}
                                </Typography>
                              </Stack>
                              <Stack p={1.5} direction='row' gap={1} alignItems='center' sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                                {loading ? (
                                  <Skeleton width={100} />
                                ) : isLocationsField ? (
                                  // Render Locations as clickable links
                                  ticketSummary?.assignedLocations && ticketSummary.assignedLocations.length > 0 ? (
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: 0.5,
                                        alignItems: 'center',
                                      }}
                                    >
                                      {ticketSummary.assignedLocations.slice(0, 2).map((location, locIndex) => (
                                        <React.Fragment key={location.locationId || locIndex}>
                                          <Link
                                            href={`${paths.dashboard.locations.detailspages.index}/${location.locationId}/${location.locationCode || location.locationId}/summary`}
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            sx={{
                                              textDecoration: 'underline',
                                              cursor: 'pointer',
                                              fontSize: 12,
                                              fontWeight: 400,
                                              '&:hover': {
                                                textDecoration: 'underline',
                                                color: 'primary.dark',
                                              },
                                            }}
                                          >
                                            {location.locationCode || 'N/A'}
                                          </Link>
                                          {locIndex < Math.min(2, ticketSummary.assignedLocations.length) - 1 && (
                                            <Typography component='span' variant='body2' color='text.secondary'>
                                              ,
                                            </Typography>
                                          )}
                                        </React.Fragment>
                                      ))}
                                      {ticketSummary.assignedLocations.length > 2 && (
                                        <Tooltip
                                          title={
                                            <Box>
                                              {ticketSummary.assignedLocations.slice(2).map((location, index) => (
                                                <Typography key={location.locationId || index} variant='body2' sx={{ mb: 0.5 }}>
                                                  {location.locationCode || 'N/A'}
                                                </Typography>
                                              ))}
                                            </Box>
                                          }
                                        >
                                          <Chip
                                            label={`+${ticketSummary.assignedLocations.length - 2}`}
                                            size='small'
                                            sx={{
                                              height: '20px',
                                              fontSize: '0.75rem',
                                              fontWeight: 500,
                                              cursor: 'pointer',
                                            }}
                                          />
                                        </Tooltip>
                                      )}
                                    </Box>
                                  ) : (
                                    <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 500 }}>
                                      N/A
                                    </Typography>
                                  )
                                ) : isAssignedToField ? (
                                  // Render Assigned Users with Avatar
                                  ticketSummary?.assignedUsers && ticketSummary.assignedUsers.length > 0 ? (
                                    ticketSummary.assignedUsers.length > 1 ? (
                                      <Stack direction='row' spacing={0.25} alignItems='center'>
                                        <AvatarGroup
                                          max={3}
                                          sx={{
                                            '& .MuiAvatarGroup-avatar': {
                                              height: 25,
                                              width: 25,
                                            },
                                          }}
                                        >
                                          {ticketSummary.assignedUsers.slice(0, 3).map((user: any, index: number) => {
                                            const displayName = user?.fullName || user?.name || user?.label || 'Unknown';
                                            return (
                                              <Tooltip title={displayName} key={`${user.userId || displayName}-${index}`}>
                                                <Avatar
                                                  className={'Class-' + index}
                                                  sx={{
                                                    width: '25px',
                                                    marginRight: '2px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                  }}
                                                  {...stringAvatar(displayName)}
                                                />
                                              </Tooltip>
                                            );
                                          })}
                                        </AvatarGroup>
                                        {ticketSummary.assignedUsers.length > 3 && (
                                          <Tooltip
                                            title={ticketSummary.assignedUsers
                                              .slice(3)
                                              .map((user: any) => user?.fullName || user?.name || user?.label || 'Unknown')
                                              .join(', ')}
                                          >
                                            <Avatar
                                              sx={{
                                                width: '25px',
                                                height: '25px',
                                                fontSize: '12px',
                                                ml: '2px',
                                              }}
                                            >
                                              +{ticketSummary.assignedUsers.length - 3}
                                            </Avatar>
                                          </Tooltip>
                                        )}
                                      </Stack>
                                    ) : (
                                      ticketSummary.assignedUsers.map((user: any, index: number) => {
                                        const displayName = user?.fullName || user?.name || user?.label || 'Unknown';
                                        return (
                                          <Box key={`${user.userId || displayName}-${index}`}>
                                            <Stack direction='row' gap={1} alignItems='center'>
                                              <Avatar
                                                sx={{
                                                  width: '25px',
                                                  height: '25px',
                                                  fontSize: '12px',
                                                  marginRight: '2px',
                                                }}
                                                {...stringAvatar(displayName)}
                                              />
                                              <Typography
                                                variant='body2'
                                                sx={{
                                                  fontWeight: 500,
                                                }}
                                                color={'text.primary'}
                                              >
                                                {displayName}
                                              </Typography>
                                            </Stack>
                                          </Box>
                                        );
                                      })
                                    )
                                  ) : (
                                    <Typography variant='body2' color='text.secondary' sx={{ fontWeight: 500 }}>
                                      Unassigned
                                    </Typography>
                                  )
                                ) : (
                                  // Default rendering for other fields
                                  <Typography
                                    variant='body2'
                                    sx={{
                                      fontWeight: 500,
                                      textOverflow: 'ellipsis',
                                      overflow: 'hidden',
                                      whiteSpace: 'nowrap',
                                    }}
                                    color={'text.primary'}
                                  >
                                    {item.formattedValue && item.formattedValue.length > 18 ? (
                                      <Tooltip title={item.formattedValue}>
                                        <span>{item.formattedValue}</span>
                                      </Tooltip>
                                    ) : (
                                      item.formattedValue || '--'
                                    )}
                                  </Typography>
                                )}
                              </Stack>
                            </React.Fragment>
                          );
                        })}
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
                      aria-controls='panel1d-content'
                      id='panel1d-header'
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        height: '70px',
                        pr: 3,
                        cursor: 'default !important',
                      }}
                    >
                      <Stack direction='row' justifyContent='space-between' sx={{ width: '100%' }}>
                        <Stack direction='row' alignItems='center' gap={1}>
                          <IconButton
                            onClick={() => {
                              if (expandedPanel2 === true) setExpandedPanel2(false);
                              else setExpandedPanel2(true);
                            }}
                          >
                            <SvgIcon fontSize='small' sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}>
                              <FontAwesomeIcon icon={expandedPanel2 === true ? faChevronUp : faChevronDown} />
                            </SvgIcon>
                          </IconButton>
                          <Typography variant='h6'>Location Map</Typography>
                        </Stack>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ padding: '16px !important' }}>
                      {associatedLocationDetail && associatedLocationDetail.length > 0 ? (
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
                          {associatedLocationDetail.length > 1 && (
                            <Typography
                              variant='caption'
                              color='text.secondary'
                              sx={{
                                display: 'block',
                                mb: 1,
                                fontStyle: 'italic',
                              }}
                            >
                              Ticket has more than 1 associated locations. Only rendering first associated location on the map.
                            </Typography>
                          )}
                          <iframe
                            src={
                              'https://www.google.com/maps/embed/v1/place?key=' +
                              googleMapsAPIKey +
                              '&zoom=13&q=' +
                              associatedLocationDetail[0]?.latitude +
                              ',' +
                              associatedLocationDetail[0]?.longitude
                            }
                            style={{
                              width: '100%',
                              height: '400px',
                              objectFit: 'cover',
                              display: 'block',
                            }}
                            loading='lazy'
                            frameBorder='0'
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
                      ) : (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: '400px',
                            width: '100%',
                            gap: 2,
                          }}
                        >
                          <SvgIcon
                            sx={{
                              fontSize: 48,
                              color: 'primary.main',
                              opacity: 0.9,
                            }}
                          >
                            <FontAwesomeIcon icon={faLocationDot} />
                          </SvgIcon>
                          <Typography variant='body1' color='text.secondary'>
                            No associated location is available
                          </Typography>
                        </Box>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </Card>

                {/* // --------------------------------------------- Linked Assets ------------------------------------------------ */}
                {isWorkflowType === 'Asset Decommissioning' && (
                  <Card>
                    <Accordion
                      expanded={expandedPanel2 === true}
                      // onChange={handleChange('panel2')}
                      sx={{
                        borderRadius: '10px !important',
                      }}
                    >
                      <AccordionSummary
                        aria-controls='panel1d-content'
                        id='panel1d-header'
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          height: '70px',
                          pr: 3,
                          cursor: 'default !important',
                        }}
                      >
                        <Stack direction='row' justifyContent='space-between' sx={{ width: '100%' }}>
                          <Stack direction='row' alignItems='center' gap={1}>
                            <IconButton
                              onClick={() => {
                                if (expandedPanel2 === true) setExpandedPanel2(false);
                                else setExpandedPanel2(true);
                              }}
                            >
                              <SvgIcon fontSize='small' sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}>
                                <FontAwesomeIcon icon={expandedPanel2 === true ? faChevronUp : faChevronDown} />
                              </SvgIcon>
                            </IconButton>
                            <Typography variant='h6'>Linked Assets</Typography>
                            <Chip
                              label={
                                <Typography
                                  variant='subtitle2'
                                  sx={{
                                    color: theme.palette.mode === 'dark' ? 'inherit' : 'primary.main',
                                  }}
                                >
                                  {linkedAssetsrows.length}
                                </Typography>
                              }
                              size='small'
                              sx={{
                                backgroundColor: theme.palette.mode === 'dark' ? convertHexToRGBA('#6366F1', 0.3) : convertHexToRGBA('#6366F1', 0.2),
                              }}
                            />
                          </Stack>
                          <Stack direction='row' alignItems='center' gap={2}>
                            {expandedPanel2 && (
                              <>
                                {rowAssetSelectionModel && (
                                  <>
                                    <Button
                                      variant='text'
                                      color='inherit'
                                      startIcon={
                                        <SvgIcon fontSize='small' sx={{ width: '16px' }}>
                                          <FontAwesomeIcon icon={faLinkSlash} />
                                        </SvgIcon>
                                      }
                                    >
                                      Unlink
                                    </Button>
                                  </>
                                )}
                              </>
                            )}
                            <Button
                              startIcon={
                                <SvgIcon fontSize='small' sx={{ width: '16px' }}>
                                  <FontAwesomeIcon icon={faPlus} />
                                </SvgIcon>
                              }
                              variant='outlined'
                              onClick={() => {
                                setOpenLink(true);
                                setLinkDrawerText('Link Assets');
                                setDrawerColumn(linkedAssetsColumns);
                                setDrawerRow(linkedAssetDrawerRows);
                              }}
                            >
                              Link Assets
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
                            rows={linkedAssetsrows}
                            columns={linkedAssetsColumns}
                            sx={dataGridStylesListView}
                            density={density}
                            onDensityChange={newDensity => setDensity(newDensity)}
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
                                setRowAssetSelectionModel(true); // Set to true when one or more checkboxes are selected
                              } else {
                                setRowAssetSelectionModel(false); // Set to false when no checkbox is selected
                              }

                              console.log('rowAssetSelectionModel: ', rowAssetSelectionModel);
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
                          setLinkDrawerText('Link Assets');
                          setDrawerColumn(linkedAssetsColumns);
                          setDrawerRow(linkedAssetsrows);
                        }}
                      >
                        Link Assets
                      </Button> */}
                      </AccordionDetails>
                    </Accordion>
                  </Card>
                )}

                {/* {isWorkflowType === 'Operational Visit' && (
                <Card>
                  <Accordion
                    defaultExpanded
                    // onChange={handleChange('panel2')}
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
                          <Typography variant="h6">Linked Assets</Typography>
                          <Chip
                            label={
                              <Typography
                                variant="subtitle2"
                                sx={{
                                  color: theme.palette.mode === 'dark' ? 'inherit' : 'primary.main',
                                }}
                              >
                                {linkedAssetsrowsEmpty.length}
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
                          {expandedPanel2 && (
                            <>
                              {rowAssetSelectionModel && (
                                <>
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
                                </>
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
                              setLinkDrawerText('Link Assets');
                              setDrawerColumn(linkedAssetsColumns);
                              setDrawerRow(linkedAssetDrawerRows);
                            }}
                          >
                            Link Assets
                          </Button>
                        </Stack>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ padding: '0px !important' }}>
                      <div style={{ height: 'calc(100vh - 645px)' }}>
                        <StyledDataGrid
                          rows={linkedAssetsrowsEmpty}
                          columns={linkedAssetsColumns}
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
                          slots={{
                            noRowsOverlay: () => (
                              <NoRowsWithMsg
                                loadingState={loading}
                                noRowsMessage="No Assets Currently Linked to this task"
                              />
                            ),
                            noResultsOverlay: CustomNoResultOverlay,
                          }}
                          onRowSelectionModelChange={(newRowSelectionModel: any) => {
                            if (newRowSelectionModel.length > 0) {
                              setRowAssetSelectionModel(true); // Set to true when one or more checkboxes are selected
                            } else {
                              setRowAssetSelectionModel(false); // Set to false when no checkbox is selected
                            }

                            console.log('rowAssetSelectionModel: ', rowAssetSelectionModel);
                          }}
                        />
                      </div>
                    </AccordionDetails>
                  </Accordion>
                </Card>
              )} */}
                {/* // --------------------------------------------- Linked Move Request ------------------------------------------------ */}
                {isWorkflowType === 'Asset Decommissioning' && (
                  <Card>
                    <Accordion
                      expanded={expandedPanel3 === true}
                      // onChange={handleChange('panel3')}
                      sx={{
                        borderRadius: '10px !important',
                      }}
                    >
                      <AccordionSummary
                        aria-controls='panel1d-content'
                        id='panel1d-header'
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          height: '70px',
                          pr: 3,
                          cursor: 'default !important',
                        }}
                      >
                        <Stack direction='row' justifyContent='space-between' sx={{ width: '100%' }}>
                          <Stack direction='row' alignItems='center' gap={1}>
                            <IconButton
                              onClick={() => {
                                if (expandedPanel3 === true) setExpandedPanel3(false);
                                else setExpandedPanel3(true);
                              }}
                            >
                              <SvgIcon fontSize='small' sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}>
                                <FontAwesomeIcon icon={expandedPanel3 === true ? faChevronUp : faChevronDown} />
                              </SvgIcon>
                            </IconButton>
                            <Typography variant='h6'>Linked Move Requests</Typography>
                            <Chip
                              label={
                                <Typography
                                  variant='subtitle2'
                                  sx={{
                                    color: theme.palette.mode === 'dark' ? 'inherit' : 'primary.main',
                                  }}
                                >
                                  {linkedMoveRequestrows.length}
                                </Typography>
                              }
                              size='small'
                              sx={{
                                backgroundColor: theme.palette.mode === 'dark' ? convertHexToRGBA('#6366F1', 0.3) : convertHexToRGBA('#6366F1', 0.2),
                              }}
                            />
                          </Stack>
                          <Stack direction='row' alignItems='center' gap={2}>
                            {expandedPanel3 && (
                              <>
                                {rowMoveRequestSelectionModel && (
                                  <Button
                                    variant='text'
                                    color='inherit'
                                    startIcon={
                                      <SvgIcon fontSize='small' sx={{ width: '16px' }}>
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
                                <SvgIcon fontSize='small' sx={{ width: '16px' }}>
                                  <FontAwesomeIcon icon={faPlus} />
                                </SvgIcon>
                              }
                              variant='outlined'
                              onClick={() => {
                                setOpenLink(true);
                                setLinkDrawerText('Link Move Requests');
                                setDrawerColumn(linkedMoveRequestColumns);
                                setDrawerRow(linkedMoveRequestDrawerRows);
                              }}
                            >
                              Link Move Requests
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
                            rows={linkedMoveRequestrows}
                            columns={linkedMoveRequestColumns}
                            sx={dataGridStylesListView}
                            density={density}
                            onDensityChange={newDensity => setDensity(newDensity)}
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
                                setRowMoveRequestSelectionModel(true); // Set to true when one or more checkboxes are selected
                              } else {
                                setRowMoveRequestSelectionModel(false); // Set to false when no checkbox is selected
                              }

                              console.log('rowMoveRequestSelectionModel: ', rowMoveRequestSelectionModel);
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
                          setLinkDrawerText('Link Move Requests');
                          setDrawerColumn(linkedMoveRequestColumns);
                          setDrawerRow(linkedMoveRequestrows);
                        }}
                      >
                        Link Move Requests
                      </Button> */}
                      </AccordionDetails>
                    </Accordion>
                  </Card>
                )}
                {/* // --------------------------------------------- Linked Tickets ------------------------------------------------ */}

                <Card>
                  <Accordion
                    expanded={expandedPanel4 === true}
                    // onChange={handleChange('panel4')}
                    sx={{
                      borderRadius: '10px !important',
                    }}
                  >
                    <AccordionSummary
                      aria-controls='panel1d-content'
                      id='panel1d-header'
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        height: '70px',
                        pr: 3,
                        cursor: 'default !important',
                      }}
                    >
                      <Stack direction='row' justifyContent='space-between' sx={{ width: '100%' }}>
                        <Stack direction='row' alignItems='center' gap={1}>
                          <IconButton
                            onClick={() => {
                              if (expandedPanel4 === true) {
                                setExpandedPanel4(false);
                              } else {
                                setExpandedPanel4(true);
                              }
                            }}
                          >
                            <SvgIcon fontSize='small' sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}>
                              <FontAwesomeIcon icon={expandedPanel4 === true ? faChevronUp : faChevronDown} />
                            </SvgIcon>
                          </IconButton>
                          <Typography variant='h6'>Linked Tickets</Typography>
                          <Chip
                            label={
                              <Typography
                                variant='subtitle2'
                                sx={{
                                  color: theme.palette.mode === 'dark' ? 'inherit' : 'primary.main',
                                }}
                              >
                                {linkedTickets?.linkedTickets?.length || 0}
                              </Typography>
                            }
                            size='small'
                            sx={{
                              backgroundColor: theme.palette.mode === 'dark' ? convertHexToRGBA('#6366F1', 0.3) : convertHexToRGBA('#6366F1', 0.2),
                            }}
                          />
                        </Stack>

                        {/* {JSON.stringify(linkedTickets)} */}

                        <Stack direction='row' alignItems='center' gap={2}>
                          {expandedPanel4 && (
                            <>
                              {rowTicketSelectionModel && (
                                <Button
                                  variant='text'
                                  color='inherit'
                                  startIcon={
                                    <SvgIcon fontSize='small' sx={{ width: '16px' }}>
                                      <FontAwesomeIcon icon={faLinkSlash} />
                                    </SvgIcon>
                                  }
                                  onClick={() => setUnlinkDialogOpen(true)}
                                >
                                  Unlink
                                </Button>
                              )}
                            </>
                          )}
                          <Button
                            startIcon={
                              <SvgIcon fontSize='small' sx={{ width: '16px' }}>
                                <FontAwesomeIcon icon={faPlus} />
                              </SvgIcon>
                            }
                            variant='outlined'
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
                      {transformLinkedTicketsToRows(linkedTickets).length === 0 ? (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            minHeight: '200px',
                            padding: 3,
                          }}
                        >
                          <Typography variant='body2' color='text.secondary'>
                            No linked tickets available at this moment.
                          </Typography>
                        </Box>
                      ) : (
                        <div
                          style={{
                            maxHeight: laptopSmallSize ? 'calc(100vh - 435px)' : 'calc(100vh - 0px)',
                          }}
                        >
                          {/* {JSON.stringify(transformLinkedTicketsToRows(linkedTickets))} */}
                          <StyledDataGrid
                            rows={transformLinkedTicketsToRows(linkedTickets)}
                            columns={linkedTicketsColumns}
                            sx={dataGridStylesListView}
                            density={density}
                            onDensityChange={newDensity => setDensity(newDensity)}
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

                                // Store full row data for selected rows (including linkId)
                                const linkedTicketsRows = transformLinkedTicketsToRows(linkedTickets);
                                const selectedRows = newRowSelectionModel.map((rowId: number) => linkedTicketsRows[rowId]).filter(Boolean);
                                setSelectedLinkedTicketRows(selectedRows);

                                console.log('Selected linked ticket rows:', selectedRows);
                              } else {
                                setRowTicketSelectionModel(false); // Set to false when no checkbox is selected
                                setSelectedLinkedTicketRows([]);
                              }

                              console.log('rowTicketSelectionModel: ', rowTicketSelectionModel);
                            }}
                          />
                        </div>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </Card>
              </Stack>
            </Scrollbar>
          </Grid>
          <Grid
            lg={!laptopSize ? 2.5 : isFeatureEnabled && laptopSmallSize ? 3.5 : 3}
            md={!laptopSize ? 2.5 : isFeatureEnabled && laptopSmallSize ? 3.5 : 3}
            xl={!laptopSize ? 2.5 : isFeatureEnabled && laptopSmallSize ? 3.5 : 3}
            sm={!laptopSize ? 2.5 : isFeatureEnabled && laptopSmallSize ? 3.5 : 3}
          >
            <Card sx={{ width: '100%', padding: '0px !important', height: 'calc(100vh - 132px)' }}>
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
                  aria-label='tabs'
                  sx={{
                    '& .Mui-selected .MuiStack-root .MuiAvatar-root': {
                      backgroundColor: 'primary.main',
                      color: 'common.white',
                    },
                  }}
                >
                  <Tab
                    label='Timeline'
                    onClick={() => {
                      setCurrentTab(0);
                    }}
                  />
                  <Tab
                    label='Workflow Progress'
                    onClick={() => {
                      setCurrentTab(1);
                    }}
                  />
                </Tabs>
              </Box>
              <CardContent sx={{ width: '100%', padding: '16px !important' }}>
                {currentTab === 0 && (
                  <>
                    <Stack spacing={1} sx={{ height: 'calc(100vh - 216px)', width: '100%' }} justifyContent='flex-start'>
                      {(isStatus === 'Completed' || isStatus === 'Approved' || (isApprovalStatus === 'Rejected' && isStatus === 'In Progress')) && (
                        <>
                          <Typography mb={1} color='text.secondary' variant='subtitle2'>
                            APPROVAL STATUS
                          </Typography>

                          <ApprovalTimeline />

                          <Divider />

                          <Typography mb={1} color='text.secondary' variant='subtitle2'>
                            TIMELINE
                          </Typography>
                        </>
                      )}

                      {ticketTimeline?.statusChanges && ticketTimeline.statusChanges.length > 0 ? (
                        transformStatusChangesToTimeline(ticketTimeline.statusChanges).map((item, index) => (
                          <TimelineItem item={item} key={item.id} timelineLength={ticketTimeline.statusChanges.length} />
                        ))
                      ) : (
                        <Stack alignItems='center' justifyContent='center' sx={{ py: 4 }}>
                          <Typography variant='body2' color='text.secondary'>
                            No timeline data available
                          </Typography>
                        </Stack>
                      )}
                    </Stack>
                  </>
                )}
                {currentTab === 1 && (
                  <>
                    <Stack spacing={2} sx={{ height: 'calc(100vh - 216px)', width: '100%' }} justifyContent='flex-start'>
                      <Stack spacing={1.5}>
                        <Typography variant='h6'>Overall</Typography>

                        <Stack
                          alignItems='center'
                          justifyContent='center'
                          sx={{
                            height: '150px',
                            overflow: 'hidden',
                          }}
                        >
                          {isWorkflowType === 'Preventive Maintenance' && <PMProgress />}
                        </Stack>
                      </Stack>
                      {isWorkflowType === 'Preventive Maintenance' && (
                        <Stack spacing={2}>
                          <Typography variant='h6'>Section</Typography>
                          <Scrollbar
                            sx={{
                              maxHeight: 'calc(100vh - 450px)',
                              overflowX: 'hidden',
                              my: 2,
                            }}
                            autoHide={true}
                          >
                            <Stack spacing={2}>
                              <Stack spacing={0}>
                                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                                  Cabinet
                                </Link>
                                <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                                  <Stack sx={{ width: '30px' }}>
                                    <Typography variant='body2' color='text.secondary'>
                                      6/12
                                    </Typography>
                                  </Stack>
                                  <Stack sx={{ width: '80%' }}>
                                    <LinearProgress variant='determinate' color='success' value={50} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                                  </Stack>
                                  <Stack>
                                    <Typography variant='body2' color='text.secondary'>
                                      50%
                                    </Typography>
                                  </Stack>
                                </Stack>
                              </Stack>
                              <Stack spacing={0}>
                                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                                  Ground Inspections
                                </Link>
                                <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                                  <Stack sx={{ width: '30px' }}>
                                    <Typography variant='body2' color='text.secondary'>
                                      1/4
                                    </Typography>
                                  </Stack>
                                  <Stack sx={{ width: '80%' }}>
                                    <LinearProgress variant='determinate' color='success' value={25} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                                  </Stack>
                                  <Stack>
                                    <Typography variant='body2' color='text.secondary'>
                                      25%
                                    </Typography>
                                  </Stack>
                                </Stack>
                              </Stack>
                              <Stack spacing={0}>
                                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                                  GPS
                                </Link>
                                <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                                  <Stack sx={{ width: '30px' }}>
                                    <Typography variant='body2' color='text.secondary'>
                                      0/2
                                    </Typography>
                                  </Stack>
                                  <Stack sx={{ width: '80%' }}>
                                    <LinearProgress variant='determinate' color='success' value={0} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                                  </Stack>
                                  <Stack>
                                    <Typography variant='body2' color='text.secondary'>
                                      0%
                                    </Typography>
                                  </Stack>
                                </Stack>
                              </Stack>
                              <Stack spacing={0}>
                                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                                  Backhaul Circuit
                                </Link>
                                <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                                  <Stack sx={{ width: '30px' }}>
                                    <Typography variant='body2' color='text.secondary'>
                                      0/2
                                    </Typography>
                                  </Stack>
                                  <Stack sx={{ width: '80%' }}>
                                    <LinearProgress variant='determinate' color='success' value={0} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                                  </Stack>
                                  <Stack>
                                    <Typography variant='body2' color='text.secondary'>
                                      0%
                                    </Typography>
                                  </Stack>
                                </Stack>
                              </Stack>
                              <Stack spacing={0}>
                                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                                  Antenna / RRH
                                </Link>
                                <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                                  <Stack sx={{ width: '30px' }}>
                                    <Typography variant='body2' color='text.secondary'>
                                      0/2
                                    </Typography>
                                  </Stack>
                                  <Stack sx={{ width: '80%' }}>
                                    <LinearProgress variant='determinate' color='success' value={0} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                                  </Stack>
                                  <Stack>
                                    <Typography variant='body2' color='text.secondary'>
                                      0%
                                    </Typography>
                                  </Stack>
                                </Stack>
                              </Stack>
                              <Stack spacing={0}>
                                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                                  Entire Site
                                </Link>
                                <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                                  <Stack sx={{ width: '30px' }}>
                                    <Typography variant='body2' color='text.secondary'>
                                      0/2
                                    </Typography>
                                  </Stack>
                                  <Stack sx={{ width: '80%' }}>
                                    <LinearProgress variant='determinate' color='success' value={0} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                                  </Stack>
                                  <Stack>
                                    <Typography variant='body2' color='text.secondary'>
                                      0%
                                    </Typography>
                                  </Stack>
                                </Stack>
                              </Stack>
                            </Stack>
                          </Scrollbar>
                        </Stack>
                      )}
                      {isWorkflowType === 'Operational Visit' && (
                        <Stack spacing={2}>
                          <Typography variant='h6'>Section</Typography>
                          <Stack spacing={0}>
                            <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                              Trip Details
                            </Link>
                            <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                              <Stack sx={{ width: '30px' }}>
                                <Typography variant='body2' color='text.secondary'>
                                  3/3
                                </Typography>
                              </Stack>
                              <Stack sx={{ width: '80%' }}>
                                <LinearProgress variant='determinate' color='success' value={100} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                              </Stack>
                              <Stack>
                                <Typography variant='body2' color='text.secondary'>
                                  100%
                                </Typography>
                              </Stack>
                            </Stack>
                          </Stack>
                          <Stack spacing={0}>
                            <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                              Hotel Information
                            </Link>
                            <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                              <Stack sx={{ width: '30px' }}>
                                <Typography variant='body2' color='text.secondary'>
                                  4/4
                                </Typography>
                              </Stack>
                              <Stack sx={{ width: '80%' }}>
                                <LinearProgress variant='determinate' color='success' value={100} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                              </Stack>
                              <Stack>
                                <Typography variant='body2' color='text.secondary'>
                                  100%
                                </Typography>
                              </Stack>
                            </Stack>
                          </Stack>
                          <Stack spacing={0}>
                            <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                              Travel Expenses
                            </Link>
                            <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                              <Stack sx={{ width: '30px' }}>
                                <Typography variant='body2' color='text.secondary'>
                                  3/3
                                </Typography>
                              </Stack>
                              <Stack sx={{ width: '80%' }}>
                                <LinearProgress variant='determinate' color='success' value={100} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                              </Stack>
                              <Stack>
                                <Typography variant='body2' color='text.secondary'>
                                  100%
                                </Typography>
                              </Stack>
                            </Stack>
                          </Stack>
                        </Stack>
                      )}
                      {isWorkflowType === 'Asset Decommissioning' && (
                        <Stack spacing={2}>
                          <Typography variant='h6'>Section</Typography>
                          <Stack spacing={0}>
                            <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                              Decommissioning
                            </Link>
                            <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                              <Stack sx={{ width: '30px' }}>
                                <Typography variant='body2' color='text.secondary'>
                                  7/7
                                </Typography>
                              </Stack>
                              <Stack sx={{ width: '80%' }}>
                                <LinearProgress variant='determinate' color='success' value={100} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                              </Stack>
                              <Stack>
                                <Typography variant='body2' color='text.secondary'>
                                  100%
                                </Typography>
                              </Stack>
                            </Stack>
                          </Stack>
                        </Stack>
                      )}
                      {isWorkflowType === 'Asset Audit' && (
                        <Stack spacing={2}>
                          <Typography variant='h6'>Section</Typography>
                          <Stack spacing={0}>
                            <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                              Pending Verification
                            </Link>
                            <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                              <Stack sx={{ width: '30px' }}>
                                <Typography variant='body2' color='text.secondary'>
                                  11/11
                                </Typography>
                              </Stack>
                              <Stack sx={{ width: '80%' }}>
                                <LinearProgress variant='determinate' color='success' value={100} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                              </Stack>
                              <Stack>
                                <Typography variant='body2' color='text.secondary'>
                                  100%
                                </Typography>
                              </Stack>
                            </Stack>
                          </Stack>
                          <Stack spacing={0}>
                            <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                              Verified
                            </Link>
                            <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                              <Stack sx={{ width: '30px' }}>
                                <Typography variant='body2' color='text.secondary'>
                                  6/6
                                </Typography>
                              </Stack>
                              <Stack sx={{ width: '80%' }}>
                                <LinearProgress variant='determinate' color='success' value={100} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                              </Stack>
                              <Stack>
                                <Typography variant='body2' color='text.secondary'>
                                  100%
                                </Typography>
                              </Stack>
                            </Stack>
                          </Stack>
                          <Stack spacing={0}>
                            <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                              Unverified
                            </Link>
                            <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                              <Stack sx={{ width: '30px' }}>
                                <Typography variant='body2' color='text.secondary'>
                                  4/4
                                </Typography>
                              </Stack>
                              <Stack sx={{ width: '80%' }}>
                                <LinearProgress variant='determinate' color='success' value={100} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                              </Stack>
                              <Stack>
                                <Typography variant='body2' color='text.secondary'>
                                  100%
                                </Typography>
                              </Stack>
                            </Stack>
                          </Stack>
                          <Stack spacing={0}>
                            <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body2'>
                              Newly Created
                            </Link>
                            <Stack gap={1} flexDirection='row' alignItems='center' sx={{ width: '100%' }}>
                              <Stack sx={{ width: '30px' }}>
                                <Typography variant='body2' color='text.secondary'>
                                  1/1
                                </Typography>
                              </Stack>
                              <Stack sx={{ width: '80%' }}>
                                <LinearProgress variant='determinate' color='success' value={100} sx={{ height: 8, width: '100%', borderRadius: 12 }} />
                              </Stack>
                              <Stack>
                                <Typography variant='body2' color='text.secondary'>
                                  100%
                                </Typography>
                              </Stack>
                            </Stack>
                          </Stack>
                        </Stack>
                      )}
                    </Stack>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        <Stack className='floater-comments'>
          <IconButton
            aria-label='Comments'
            size='small'
            onClick={handleCommentsOpen}
            sx={{
              backgroundColor: theme => (theme.palette.mode === 'dark' ? 'primary.main' : 'primary.main'),
              color: 'common.white',
              '&:hover': {
                backgroundColor: theme => (theme.palette.mode === 'dark' ? 'primary.main' : 'primary.main'),
                color: 'common.white',
              },
            }}
          >
            <FontAwesomeIcon icon={faComment} />
          </IconButton>
        </Stack>

        <CustomDrawer
          isOpen={openComments}
          onClose={handleCommentsClose}
          title='Comments'
          subTitle='Comments'
          titleColor='text.primary'
          hideBackDrop={true}
          commentStyle={true}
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
                placeholder='Search'
                startAdornment={
                  <InputAdornment position='start'>
                    <FontAwesomeIcon icon={faMagnifyingGlass} color='palette.neutral[500]' />
                  </InputAdornment>
                }
                endAdornment={
                  <InputAdornment position='end'>
                    {searchTermComments && <FontAwesomeIcon icon={faXmark} style={{ cursor: 'pointer' }} onClick={clearSearchComments} />}
                  </InputAdornment>
                }
                value={searchTermComments}
                onChange={handleSearchCommentsChange}
              />
              <Scrollbar
                sx={{
                  maxHeight: 'calc(100vh - 270px)',
                  overflowX: 'hidden',
                  my: 2,
                }}
                autoHide={true}
              >
                <Stack spacing={2}>
                  <Stack flexDirection='row' gap={1}>
                    <Stack>
                      <Avatar
                        sx={{
                          height: 28,
                          width: 28,
                          backgroundColor: '#FEE4E2',
                        }}
                      >
                        <Typography variant='caption'>MA</Typography>
                      </Avatar>
                    </Stack>
                    <Stack>
                      <Stack flexDirection='row' gap={1}>
                        <Typography variant='body2'>Matthew Anthony</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          40 mins ago
                        </Typography>
                      </Stack>
                      <Stack>
                        <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                  <Stack flexDirection='row' gap={1}>
                    <Stack>
                      <Avatar
                        sx={{
                          height: 28,
                          width: 28,
                          backgroundColor: 'rgba(75, 202, 160, 0.2)',
                        }}
                      >
                        <Typography variant='caption'>MC</Typography>
                      </Avatar>
                    </Stack>
                    <Stack>
                      <Stack flexDirection='row' gap={1}>
                        <Typography variant='body2'>Mark Cooper</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          13 hours ago
                        </Typography>
                      </Stack>
                      <Stack>
                        <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                        <Link href='javascript:void(0);' variant='caption'>
                          1 reply
                        </Link>
                      </Stack>
                    </Stack>
                  </Stack>
                  <Stack flexDirection='row' gap={1}>
                    <Stack>
                      <Avatar
                        sx={{
                          height: 28,
                          width: 28,
                          backgroundColor: '#CFF9FE',
                        }}
                      >
                        <Typography variant='caption'>SM</Typography>
                      </Avatar>
                    </Stack>
                    <Stack>
                      <Stack flexDirection='row' gap={1}>
                        <Typography variant='body2'>Simon Moore</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          1 day ago
                        </Typography>
                      </Stack>
                      <Stack>
                        <Typography variant='caption'>
                          The fan unit is operational. All fans are running smoothly. Temperature and airflow are within normal operating parameters.
                        </Typography>
                        <Link href='javascript:void(0);' variant='caption'>
                          2 reply
                        </Link>
                      </Stack>
                    </Stack>
                  </Stack>
                  <Stack flexDirection='row' gap={1}>
                    <Stack>
                      <Avatar
                        sx={{
                          height: 28,
                          width: 28,
                          backgroundColor: '#FEF0C7',
                        }}
                      >
                        <Typography variant='caption'>EW</Typography>
                      </Avatar>
                    </Stack>
                    <Stack>
                      <Stack flexDirection='row' gap={1}>
                        <Typography variant='body2'>Eva Wilson</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          3 days ago
                        </Typography>
                      </Stack>
                      <Stack>
                        <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                  <Stack flexDirection='row' gap={1}>
                    <Stack>
                      <Avatar
                        sx={{
                          height: 28,
                          width: 28,
                          backgroundColor: '#EBEEFE',
                        }}
                      >
                        <Typography variant='caption'>ZJ</Typography>
                      </Avatar>
                    </Stack>
                    <Stack>
                      <Stack flexDirection='row' gap={1}>
                        <Typography variant='body2'>Zoe Jackson</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          3 days ago
                        </Typography>
                      </Stack>
                      <Stack>
                        <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                  <Stack flexDirection='row' gap={1}>
                    <Stack>
                      <Avatar
                        sx={{
                          height: 28,
                          width: 28,
                          backgroundColor: '#FEE4E2',
                        }}
                      >
                        <Typography variant='caption'>DT</Typography>
                      </Avatar>
                    </Stack>
                    <Stack>
                      <Stack flexDirection='row' gap={1}>
                        <Typography variant='body2'>David Taylor</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          5 days ago
                        </Typography>
                      </Stack>
                      <Stack>
                        <Typography variant='caption'>
                          The fan unit is operational. All fans are running smoothly. Temperature and airflow are within normal operating parameters.
                        </Typography>
                        <Link href='javascript:void(0);' variant='caption'>
                          2 reply
                        </Link>
                      </Stack>
                    </Stack>
                  </Stack>
                  <Stack flexDirection='row' gap={1}>
                    <Stack>
                      <Avatar
                        sx={{
                          height: 28,
                          width: 28,
                          backgroundColor: 'rgba(75, 202, 160, 0.2)',
                        }}
                      >
                        <Typography variant='caption'>MC</Typography>
                      </Avatar>
                    </Stack>
                    <Stack>
                      <Stack flexDirection='row' gap={1}>
                        <Typography variant='body2'>Mark Cooper</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          6 days ago
                        </Typography>
                      </Stack>
                      <Stack>
                        <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                  <Stack flexDirection='row' gap={1}>
                    <Stack>
                      <Avatar
                        sx={{
                          height: 28,
                          width: 28,
                          backgroundColor: '#CFF9FE',
                        }}
                      >
                        <Typography variant='caption'>SM</Typography>
                      </Avatar>
                    </Stack>
                    <Stack>
                      <Stack flexDirection='row' gap={1}>
                        <Typography variant='body2'>Simon Moore</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          10 days ago
                        </Typography>
                      </Stack>
                      <Stack>
                        <Typography variant='caption'>
                          The fan unit is operational. All fans are running smoothly. Temperature and airflow are within normal operating parameters.
                        </Typography>
                        <Link href='javascript:void(0);' variant='caption'>
                          2 reply
                        </Link>
                      </Stack>
                    </Stack>
                  </Stack>
                </Stack>
              </Scrollbar>
              <Stack flexDirection='row' gap={1} alignItems='center'>
                <Avatar
                  sx={{
                    height: 28,
                    width: 28,
                    backgroundColor: '#CCFBEF',
                  }}
                >
                  <Typography variant='caption'>JB</Typography>
                </Avatar>
                <OutlinedInput
                  value={searchCommentsInput}
                  fullWidth
                  inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                  placeholder='Reply'
                  onChange={e => setSearchCommentsInput(e.target.value)}
                  endAdornment={
                    <InputAdornment position='end'>
                      <Button
                        size='small'
                        variant='contained'
                        disabled={searchCommentsInput === ''}
                        sx={{
                          width: '32px',
                          height: '32px',
                          minWidth: '0',
                          borderRadius: '50%',
                        }}
                        color='primary'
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
          isOpen={open}
          onClose={handleCloseMapDialog}
          title='Tickets'
          subTitle={isTicketID}
          contentPadding={0}
          drawerWidth={'70vw'}
          content={
            // <img
            //   style={{
            //     width: '100%',
            //     height: 'calc(100% - 6px)',
            //     objectFit: 'cover',
            //     borderRadius: '12px',
            //     border: 'none',
            //   }}
            //   src="/assets/ticket-map-2.png"
            //   alt="Ticket Map"
            // />
            <iframe
              src='https://maps.google.com/maps?width=100%25&amp;height=600&amp;hl=en&amp;q=4481%20County%20Rd%20suite%20772,%20Linden,%20FL+(My%20Business%20Name)&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=B&amp;output=embed'
              style={{
                width: '100%',
                height: 'calc(100vh - 83px)',
                display: 'block',
                objectFit: 'cover',
                borderRadius: '0',
              }}
              loading='eager'
              frameBorder='0'
            />
          }
        />

        <CustomDrawer
          isOpen={openLink}
          onClose={handleCloseLinkDrawer}
          title={isTicketID}
          subTitle={linkDrawerText}
          contentPadding={0}
          drawerWidth={'50vw'}
          actionButton={
            <Stack direction='row' alignItems='center' gap={2}>
              <Button
                variant='text'
                color='inherit'
                onClick={() => {
                  setOpenLink(false);
                  clearSelectionClose();
                }}
              >
                Cancel
              </Button>
              <Button
                disabled={(linkDrawerText === 'Link Tickets' ? selectedTicketIds.size < 1 : selectedRows?.length < 1) || isLinking}
                variant='contained'
                onClick={() => {
                  if (linkDrawerText === 'Link Tickets') {
                    handleLinkTickets();
                  } else if (linkDrawerText === 'Link Assets') {
                    showSnackbar('success', 'Asset(s) Linked Successfully');
                    clearSelectionClose();
                    setOpenLink(false);
                  } else if (linkDrawerText === 'Link Move Requests') {
                    showSnackbar('success', 'Move Request(s) Linked Successfully');
                    clearSelectionClose();
                    setOpenLink(false);
                  }
                }}
              >
                {isLinking ? 'Linking...' : 'Link'}
              </Button>
            </Stack>
          }
          content={
            <>
              {clearSelectionWarning && (
                <Stack
                  direction='row'
                  gap={2}
                  justifyContent='space-between'
                  alignItems='center'
                  padding={2}
                  margin={2}
                  mb={0}
                  sx={{
                    backgroundColor: theme => (theme.palette.mode === 'dark' ? 'error.dark' : 'error.light'),
                    borderRadius: 1.5,
                  }}
                >
                  <Stack>
                    <Typography variant='body1' color='text.primary'>
                      Are you sure you want to clear the selection?
                    </Typography>
                  </Stack>
                  <Stack direction='row' gap={2}>
                    <Button
                      onClick={() => {
                        setClearSelectionWarning(false);
                      }}
                      variant='text'
                      sx={{ color: 'inherit' }}
                      size='small'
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
                      variant='contained'
                      color='error'
                      size='small'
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
                  loading={isLoadingDrawerTickets}
                  columns={linkDrawerText === 'Link Tickets' ? linkedTicketsColumns : drawerColumn}
                  rows={
                    linkDrawerText === 'Link Tickets'
                      ? showAllRows
                        ? transformDrawerTicketsToRows(drawerTicketsData)
                        : transformDrawerTicketsToRows(drawerTicketsData).filter(row => selectedRows.includes(row.id))
                      : showAllRows
                        ? drawerRow
                        : drawerRow.filter(row => selectedRows.includes(row.id))
                  }
                  sx={dataGridStylesListView}
                  density={density}
                  onDensityChange={newDensity => setDensity(newDensity)}
                  pagination={true}
                  paginationMode='server'
                  rowCount={drawerTotalCount}
                  pageSizeOptions={[100, 250, 500]}
                  paginationModel={drawerPaginationModel}
                  onPaginationModelChange={handleDrawerPaginationChange}
                  checkboxSelection
                  disableRowSelectionOnClick
                  disableAggregation
                  disableRowGrouping
                  disableVirtualization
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
                      loadingState: isLoadingDrawerTickets,
                      showCreateButton: false,
                      RowSelectionModel: rowDrawerSelectionModel,
                      onAllRowSelection: allRowDrawerSelection,

                      allRowSelectionButtonText: allRowSelectionButtonText,
                      allRowSelectionButtonVariant: 'text',
                      allRowSelectionButtonClick: () => {
                        clearAllRowSelection ? clearAllRowSelectionButton() : allRowSelectionButtonClick();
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
                      showSearchBar: linkDrawerText === 'Link Tickets',
                      searchValue: drawerSearchQuery,
                      onSearchChange: (value: string) => {
                        debouncedDrawerSearch(value);
                      },
                      searchPlaceholder: 'Search tickets...',
                      onClickCustomMenuButtonProps: {
                        buttonText: linkDrawerText === 'Link Tickets' ? `${selectedTicketIds.size} Selected` : `${selectedRows?.length} Selected`,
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
                    // Update UI state
                    if (newRowSelectionModel.length === 0) {
                      setCheckboxSelectionVisibleOnly(true);
                    }
                    {
                      newRowSelectionModel.length > 0 ? setRowDrawerSelectionModel(true) : setRowDrawerSelectionModel(false);
                    }
                    checkboxSelectionVisibleOnly && newRowSelectionModel.length >= drawerPaginationModel.pageSize
                      ? setAllRowDrawerSelection(true)
                      : setAllRowDrawerSelection(false);

                    // Update row indices for current page
                    setSelectedRows(newRowSelectionModel);

                    // Update persistent selection with ticket IDs
                    if (linkDrawerText === 'Link Tickets') {
                      const ticketIds = convertRowIndicesToTicketIds(drawerTicketsData, newRowSelectionModel);

                      console.log('✅ Selection changed:', {
                        rowIndices: newRowSelectionModel,
                        ticketIds: ticketIds,
                      });

                      setSelectedTicketIds(new Set(ticketIds));
                    }
                  }}
                />
              </div>
            </>
          }
        />
        <TicketsEdit title='Tickets' subTiile='Preventive Maintenance on FL04A' openDrawer={drawerOpen} closeDrawer={handleDrawerClose} drawerWidth={1000} />
        <CustomDialog
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
          icon={faTriangleExclamation}
          iconBackgroundColor='error.main'
          title={'Error'}
          content={'Please fill in all mandatory fields'}
          button1Text={'Cancel'}
          button2Text={'Go to Form Details'}
          Button1={() => {
            setDialogOpen(false);
          }}
          Button2={() => {
            localStorage.setItem('mandatoryErrorRedirected', JSON.stringify(true));
            router.push(paths.dashboard.tickets.details.index);
            setDialogOpen(false);
          }}
        />

        <CustomDialog
          isOpen={unlinkDialogOpen}
          onClose={() => !isUnlinking && setUnlinkDialogOpen(false)}
          icon={faSquareExclamation}
          iconBackgroundColor='warning.main'
          title={'Unlink Tickets'}
          content={`Are you sure you want to unlink ${selectedLinkedTicketRows.length} selected ticket${selectedLinkedTicketRows.length > 1 ? 's' : ''}?`}
          button1Text={'No'}
          button2Text={isUnlinking ? 'Unlinking...' : 'Yes'}
          button1Disabled={isUnlinking}
          button2Disabled={isUnlinking}
          Button1={() => {
            setUnlinkDialogOpen(false);
          }}
          Button2={handleUnlinkTickets}
        />

        <Menu
          id='basic-menu'
          anchorEl={ChipanchorEl}
          open={openLocMenu}
          onClose={handleLocMenuClose}
          MenuListProps={{
            'aria-labelledby': 'basic-button',
          }}
        >
          {laptopSize
            ? locResult.slice(0).map((item, index) => (
                <MenuItem sx={{ pointerEvents: 'none' }} key={index} onClick={handleLocMenuClose}>
                  {item}
                </MenuItem>
              ))
            : locResult.slice(1).map((item, index) => (
                <MenuItem sx={{ pointerEvents: 'none' }} key={index} onClick={handleLocMenuClose}>
                  {item}
                </MenuItem>
              ))}
        </Menu>
        <CustomDrawer
          isOpen={isCommentDrawer}
          onClose={commentDrawerClose}
          title={'Tickets'}
          subTitle={'Review'}
          drawerWidth={750}
          actionButton={
            <>
              <Button
                onClick={() => {
                  commentDrawerClose();
                }}
                variant='text'
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button
                color={isDrawerButton === 'Accept' ? 'success' : 'error'}
                onClick={() => {
                  if (isDrawerButton === 'Accept') {
                    setApprovalStatus('Approved');
                    setApprovedTab(approvedTab + 1);
                    if (approvedTab >= 2) {
                      setStatus('Approved');
                    }
                  } else if (isDrawerButton === 'Reject') {
                    setApprovalStatus('Rejected');
                    // setApprovedTab(approvedTab + 1);
                    // setTempApprovedTab(tempApprovedTab + 1);
                    setTempApprovedTab(approvedTab + 1);
                    setStatus('In Progress');
                  }
                  commentDrawerClose();
                  setDrawerButton('');
                }}
                variant='contained'
              >
                {isDrawerButton}
              </Button>
            </>
          }
          content={
            <>
              {' '}
              <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, ml: '0px' }}>
                <Stack mb={1}>
                  <Typography sx={{ fontSize: '16px', fontWeight: 500 }}>Add Note</Typography>
                  <Typography variant='body2'>Tag a user, reference a specific question, or add a custom label to your comment</Typography>
                </Stack>
              </Box>
              <Box sx={{ p: 2 }}>
                <Stack gap={2}>
                  <Stack direction='row' gap={1.5}>
                    <Chip
                      label='# Tags'
                      sx={{
                        backgroundColor: 'rgba(247, 144, 9, 0.12)',
                        color: '#B54708',
                      }}
                      // onClick={(e) => {
                      //   handleChipClick('All');
                      // }}
                    />
                    <Chip
                      label='@ Mentions'
                      sx={{
                        backgroundColor: 'rgba(255, 147, 139, 0.2)',
                        color: 'error.main',
                      }}
                      // onClick={(e) => {
                      //   handleChipClick('All');
                      // }}
                    />
                    <Chip
                      label='? Questions'
                      sx={{
                        backgroundColor: 'rgba(107, 131, 255, 0.2)',
                        color: '#6366F1',
                      }}
                      // onClick={(e) => {
                      //   handleChipClick('All');
                      // }}
                    />
                  </Stack>
                  <TextField fullWidth multiline placeholder='Add Note' rows={6} variant='outlined' />
                </Stack>
              </Box>
              <Box px={2} py={1} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
                <Stack>
                  <Typography sx={{ fontSize: '16px', fontWeight: 500 }}>Previous Notes</Typography>
                  <Typography variant='body2'>Tag a user, reference a specific question, or add a custom label to your comment</Typography>
                </Stack>
              </Box>
              <Box px={2} pt={1}>
                <Scrollbar
                  sx={{
                    maxHeight: 'calc(100vh - 500px)',
                    overflowX: 'hidden',
                  }}
                  autoHide={true}
                >
                  <Stack gap={2} pt={3}>
                    <Card
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '12px !important',
                        padding: '16px',
                      }}
                    >
                      <Stack>
                        <Stack direction='row' alignItems='center' justifyContent='space-between'>
                          <Stack direction='row' gap={1} alignItems='center'>
                            <Avatar sx={{ height: '24px', width: '24px', fontSize: '12px' }}>EW</Avatar>
                            <Stack direction='row' gap={0.5} alignItems='center'>
                              <Typography variant='body2'>
                                <strong>Eva Wilson</strong>
                              </Typography>
                              <Typography variant='body2'>-</Typography>
                              <Typography variant='body2'>VP</Typography>
                            </Stack>
                          </Stack>
                          <Chip
                            label={
                              approvedTab >= 3
                                ? 'Approved'
                                : isApprovalStatus === 'Rejected' && tempApprovedTab === 3
                                  ? 'Rejected'
                                  : approvedTab === 2 && isApprovalStatus === 'Approved'
                                    ? 'Under Review'
                                    : 'Pending'
                            }
                            size='small'
                            sx={{
                              backgroundColor:
                                approvedTab >= 3
                                  ? 'rgba(75, 202, 160, 0.2)'
                                  : isApprovalStatus === 'Rejected' && tempApprovedTab === 3
                                    ? 'rgba(240,68,56,0.2)'
                                    : approvedTab === 2
                                      ? 'rgba(247, 144, 9, 0.12)'
                                      : 'rgba(243,244,246.0.2)',
                              color:
                                approvedTab >= 3
                                  ? 'success.main'
                                  : isApprovalStatus === 'Rejected' && tempApprovedTab === 3
                                    ? 'error.main'
                                    : approvedTab === 2
                                      ? '#B54708'
                                      : 'inherit',
                            }}
                          />
                        </Stack>
                        <Typography color={'text.secondary'} variant='caption' sx={{ ml: 4 }}>
                          16/09/2024 - 11:30 AM
                        </Typography>
                      </Stack>
                      <CardContent
                        sx={{
                          marginTop: '4px',
                          backgroundColor: 'divider',
                          width: '95%',
                          marginLeft: '32px',
                          borderRadius: '8px !important',
                          padding: '8px !important',
                        }}
                      >
                        <Typography variant='body2'>
                          All conditions have been verified and comply with operational requirements. No issues were found. Hence, Approved.
                        </Typography>
                      </CardContent>
                    </Card>

                    <Card
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '12px !important',
                        padding: '16px',
                      }}
                    >
                      <Stack>
                        <Stack direction='row' alignItems='center' justifyContent='space-between'>
                          <Stack direction='row' gap={1} alignItems='center'>
                            <Avatar sx={{ height: '24px', width: '24px', fontSize: '12px' }}>DT</Avatar>
                            <Stack direction='row' gap={0.5} alignItems='center'>
                              <Typography variant='body2'>
                                <strong>David Taylor</strong>
                              </Typography>
                              <Typography variant='body2'>-</Typography>
                              <Typography variant='body2'>Director</Typography>
                            </Stack>
                          </Stack>
                          <Chip
                            label={
                              approvedTab >= 2
                                ? 'Approved'
                                : isApprovalStatus === 'Rejected' && tempApprovedTab === 2
                                  ? 'Rejected'
                                  : approvedTab === 1 && isApprovalStatus === 'Approved'
                                    ? 'Under Review'
                                    : 'Pending'
                            }
                            size='small'
                            sx={{
                              backgroundColor:
                                approvedTab >= 2
                                  ? 'rgba(75, 202, 160, 0.2)'
                                  : isApprovalStatus === 'Rejected' && tempApprovedTab === 2
                                    ? 'rgba(240,68,56,0.2)'
                                    : approvedTab === 1
                                      ? 'rgba(247, 144, 9, 0.12)'
                                      : 'rgba(243,244,246.0.2)',
                              color:
                                approvedTab >= 2
                                  ? 'success.main'
                                  : isApprovalStatus === 'Rejected' && tempApprovedTab === 2
                                    ? 'error.main'
                                    : approvedTab === 1
                                      ? '#B54708'
                                      : 'inherit',
                            }}
                          />
                        </Stack>
                        <Typography color={'text.secondary'} variant='caption' sx={{ ml: 4 }}>
                          16/09/2024 - 11:30 AM
                        </Typography>
                      </Stack>
                      <CardContent
                        sx={{
                          marginTop: '4px',
                          backgroundColor: 'divider',
                          width: '95%',
                          marginLeft: '32px',
                          borderRadius: '8px !important',
                          padding: '8px !important',
                        }}
                      >
                        <Typography variant='body2'>
                          The fan unit is very clean and well-maintained, ensuring smooth operation and optimal airflow. Great job keeping it in excellent
                          condition!
                        </Typography>
                      </CardContent>
                    </Card>
                    <Card
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '12px !important',
                        padding: '16px',
                      }}
                    >
                      <Stack>
                        <Stack direction='row' alignItems='center' justifyContent='space-between'>
                          <Stack direction='row' gap={1} alignItems='center'>
                            <Avatar sx={{ height: '24px', width: '24px', fontSize: '12px' }}>EW</Avatar>
                            <Stack direction='row' gap={0.5} alignItems='center'>
                              <Typography variant='body2'>
                                <strong>Eva Wilson</strong>
                              </Typography>
                              <Typography variant='body2'>-</Typography>
                              <Typography variant='body2'>Project Manager</Typography>
                            </Stack>
                          </Stack>
                          <Chip
                            label={approvedTab >= 1 ? 'Approved' : isApprovalStatus === 'Rejected' && tempApprovedTab === 1 ? 'Rejected' : 'Pending'}
                            size='small'
                            sx={{
                              backgroundColor:
                                approvedTab >= 1
                                  ? 'rgba(75, 202, 160, 0.2)'
                                  : isApprovalStatus === 'Rejected' && tempApprovedTab === 1
                                    ? 'rgba(240,68,56,0.2)'
                                    : 'rgba(243,244,246.0.2)',
                              color: approvedTab >= 1 ? 'success.main' : isApprovalStatus === 'Rejected' && tempApprovedTab === 1 ? 'error.main' : 'inherit',
                            }}
                          />
                        </Stack>
                        <Typography color={'text.secondary'} variant='caption' sx={{ ml: 4 }}>
                          16/09/2024 - 11:30 AM
                        </Typography>
                      </Stack>
                      <CardContent
                        sx={{
                          marginTop: '4px',
                          backgroundColor: 'divider',
                          width: '95%',
                          marginLeft: '32px',
                          borderRadius: '8px !important',
                          padding: '8px !important',
                        }}
                      >
                        <Typography variant='body2'>
                          The fan unit is exceptionally clean and well-maintained! It's clear that regular care and attention have been given to ensure it
                          remains free of dust and debris, contributing to optimal airflow and efficiency. Great job keeping it in top-notch condition!
                        </Typography>
                      </CardContent>
                    </Card>
                  </Stack>
                </Scrollbar>
              </Box>
            </>
          }
        />
        <LinkedTicketsDetailsDrawer onClose={LinkedTicketsDetailsDialog.handleClose} open={LinkedTicketsDetailsDialog.open} />
        <LinkedAssetsDetailsDrawer onClose={LinkedAssetsDetailsDialog.handleClose} open={LinkedAssetsDetailsDialog.open} />
        <LinkedMoveRequestDetailsDrawer onClose={LinkedMoveRequestDetailsDialog.handleClose} open={LinkedMoveRequestDetailsDialog.open} />
      </Stack>
    );
  };
};
export default Page;
