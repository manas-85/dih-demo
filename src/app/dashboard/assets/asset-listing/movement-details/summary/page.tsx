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
  styled,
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
  faAngleRight,
  faVanShuttle,
  faBoxOpen,
  faChartMixed,
} from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faClock, faCircle, faComment } from '@fortawesome/pro-solid-svg-icons';
import CircleIcon from '@mui/icons-material/Circle';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-solid-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import CustomGroupButton from 'src/custom-components/custom-group-button/custom-group-button';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { DonutProgress } from '../../asset-management/charts/donut-progress';
import { OVProgress } from '../../asset-management/charts/ov-progress';
import { AAProgress } from '../../asset-management/charts/aa-progress';
import { PMProgress } from '../../asset-management/charts/pm-progress';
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
import { CoinsStacked04 } from '@untitled-ui/icons-react';
import { LinkedTicketsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-tickets-details-drawer';
import { LinkedAssetsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-assets-details-drawer';
import { LinkedMoveRequestDetailsDrawer } from 'src/sections/dashboard/tickets/linked-move-req-details-drawer';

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

const MoveRequestOverview1 = [
  {
    id: 0,
    title: 'Origin Location',
    value: 'FL04A',
  },
  {
    id: 1,
    title: 'Destination Location',
    value: 'GA104D',
  },
  {
    id: 2,
    title: 'Reviewer(s)',
    value: 'David Taylor',
  },
  {
    id: 3,
    title: 'Assignee(s)',
    value: 'Amy Clarkson',
  },
  {
    id: 4,
    title: 'Estimated Arrival',
    value: '02/02/2025',
  },
];

const MoveRequestOverview2 = [
  {
    id: 0,
    title: 'Logistics Provider',
    value: '-',
  },
  {
    id: 1,
    title: 'Planned Date',
    value: '01/30/2025',
  },
  {
    id: 2,
    title: 'In-Transit Duration',
    value: '-',
  },
  {
    id: 3,
    title: 'Reason of Movement',
    value:
      'Older assets are replaced or upgraded with newer equipment to enhance network performance, support higher bandwidth',
  },
];

const MoveRequestTimeline = [
  {
    id: 0,
    title: 'Arrived',
    date: '01/27/2025',
    time: '08:04 PM',
    assignee: 'GR',
    assigneeName: 'Grace Russel',
    ABGcolor: '#F8EDEB',
  },
  {
    id: 1,
    title: 'In-Transit',
    date: '01/26/2025',
    time: '07:04 PM',
    assignee: 'SM',
    assigneeName: 'Simon Moore',
    ABGcolor: '#FFC3A0',
  },
  {
    id: 2,
    title: 'Approved',
    date: '01/25/2025',
    time: '07:04 PM',
    assignee: 'ZJ',
    assigneeName: 'Zoe Jackson',
    ABGcolor: '#BDFFDE',
  },
  {
    id: 3,
    title: 'Awaiting Approval',
    date: '01/22/2025',
    time: '03:04 PM',
    assignee: 'ZJ',
    assigneeName: 'Zoe Jackson',
    ABGcolor: '#D8EBFF',
  },
  {
    id: 4,
    title: 'Move request Created',
    date: '01/20/2025',
    time: '04:00 PM',
    assignee: 'AC',
    assigneeName: 'Amy Clarkson',
    ABGcolor: '#B5EAD7', // Example color for created status
  },
];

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
  const [open, setOpen] = useState(false);

  const handleSearchCommentsChange = (event: ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value.toLowerCase();
    setSearchTermComments(term);
  };

  const clearSearchComments = () => {
    setSearchTermComments('');
  };

  const handleClickMap = () => {
    setOpen(true);
  };

  const handleCloseDrawer = () => {
    setOpen(false);
  };

  const [timelineOpen, setTimelineOpen] = React.useState(false);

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
                    href={paths.dashboard.assets.assetMovement.index}
                    variant="h2"
                  >
                    Move Request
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
                      <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>MR00042</Typography>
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
              maxHeight: 'calc(100dvh - 132px)',
              minHeight: 'calc(100dvh - 132px)',
              overflowX: 'hidden',
            }}
            autoHide={true}
          >
            <Stack gap={2}>
              {/* // --------------------------------------------- Properties ------------------------------------------------ */}
              <Card>
                <Accordion
                  expanded={expandedPanel1 === true}
                  onChange={(event, isExpanded) => {
                    setExpandedPanel1(isExpanded);
                  }}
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
                          <Typography variant="h6">MR00042 - Overview</Typography>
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
                          ></Stack>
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
                      </Stack> */}
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid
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
                            {MoveRequestOverview1.map((item, index) => (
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
                            {MoveRequestOverview2.map((item, index) => (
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
                      {/* <Grid
                        lg={4}
                        md={4}
                        xl={4}
                        sm={4}
                        sx={{ borderLeft: '1px Solid #EFEFEF' }}
                      >
                        {' '}
                        <Table>
                          <TableBody>
                            {AssetsOverview3.map((item, index) => (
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
                      </Grid> */}
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              </Card>

              {/* // --------------------------------------------- Maps View ------------------------------------------------ */}

              <Card>
                <Accordion
                  expanded={expandedPanel2 === true}
                  onChange={(event, isExpanded) => {
                    setExpandedPanel2(isExpanded);
                  }}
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
          <Card sx={{ width: '100%', padding: '0px !important', height: 'calc(100dvh - 132px)' }}>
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
                    sx={{ height: 'calc(100dvh - 216px)', width: '100%' }}
                    justifyContent="flex-start"
                  >
                    {MoveRequestTimeline.map((item, index) => (
                      <TimelineItem
                        item={item}
                        key={index}
                        timelineLength={MoveRequestTimeline.length}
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

      <CustomDrawer
        isOpen={openComments}
        onClose={handleCommentsClose}
        title="Comments"
        subTitle="Comments"
        titleColor="text.primary"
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
                maxHeight: 'calc(100dvh - 266px)',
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

      <TimelineButton
        className={!timelineOpen ? 'hide' : ''}
        onClick={() => setTimelineOpen(!timelineOpen)}
      >
        <Typography variant="h6">Timeline</Typography>
      </TimelineButton>
    </Stack>
  );
};

export default Page;
