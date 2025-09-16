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
} from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faClock, faCircle, faComment } from '@fortawesome/pro-solid-svg-icons';
import CircleIcon from '@mui/icons-material/Circle';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-solid-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import CustomGroupButton from 'src/custom-components/custom-group-button/custom-group-button';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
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
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {
  faSquareExclamation,
  faMagnifyingGlass,
  faXmark,
  faArrowUp,
} from '@fortawesome/pro-regular-svg-icons';
import { useRouter } from 'src/lib/hooks/use-router';
import {
  maintenanceType,
  linkedAssetDrawerRows,
  linkedMoveRequestDrawerRows,
} from 'src/app/dashboard/tickets/table-data/ticket-table';
import { CoinsStacked04 } from '@untitled-ui/icons-react';
import { LinkedTicketsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-tickets-details-drawer';
import { LinkedAssetsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-assets-details-drawer';
import { LinkedMoveRequestDetailsDrawer } from 'src/sections/dashboard/tickets/linked-move-req-details-drawer';
import { truncate } from 'node:fs';
import GenericAccordion from './GenericAccordion';

interface TableContent {
  label: string;
  value: string | number;
  type?: string;
}

interface AccordionData {
  title: string;
  type?: 'table';
  content?: TableContent[];
  children?: AccordionData[];
}

const accordionData: AccordionData[] = [
  {
    title: 'Site & Structural',
    children: [
      {
        title: 'RAD Center Information',
        type: 'table',
        content: [
          {
            label: 'Elevation',
            value:
              'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
            type: 'paragraph',
          },
          { label: 'Antenna Height (m)', value: 102, type: 'number' },
          { label: 'Azimuth', value: 200, type: 'number' },
          { label: 'Mounting Type', value: 'Lorem ipsum dolor sit amet' },
          { label: 'Coverage Area', value: '200 sqft' },
        ],
      },
      {
        title: 'RFDS',
        type: 'table',
        content: [
          {
            label: 'Compliance Certifications',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'dropdown',
          },
          { label: 'RFDS Document', value: 102, type: 'document' },
          { label: 'Frequency Band', value: 200, type: 'dropdown' },
          { label: 'Installation Date', value: 'Lorem ipsum dolor sit amet', type: 'date' },
        ],
      },
      {
        title: 'Colo App Submission',
        type: 'table',
        content: [
          { label: 'Application ID', value: 'Lorem ipsum dolor sit amet...', type: 'Alphanumeric' },
          { label: 'Applicant Name', value: 102, type: 'Alphanumeric' },
          { label: 'Colo App Submission Date', value: 200, type: 'date' },
        ],
      },
      {
        title: 'Color App Acceptance',
        type: 'table',
        content: [{ label: 'Colo App Acceptance Date', value: 200, type: 'date' }],
      },
      {
        title: 'Structural Analysis',
        type: 'table',
        content: [
          {
            label: 'Structural Analysis Received',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'dropdown',
          },
          { label: 'Analysis Type', value: 102, type: 'dropdown' },
          { label: 'Load Assumptions', value: 200, type: 'paragraph' },
        ],
      },
      {
        title: 'Mod Design',
        type: 'table',
        content: [
          { label: 'Mod ID', value: 'Lorem ipsum dolor sit amet...', type: 'Alphanumeric' },
          { label: 'Mod Name', value: 102, type: 'Alphanumeric' },
          { label: 'Mod Design Completion', value: 200, type: 'date' },
        ],
      },
      {
        title: 'Site Walk',
        type: 'table',
        content: [
          { label: 'Site Walk ID', value: 'Lorem ipsum dolor sit amet...', type: 'Alphanumeric' },
          { label: 'Site Walk Scheduled Date', value: 200, type: 'date' },
          { label: 'Purpose of Site Walk', value: 102, type: 'dropdown' },
          { label: 'Site Walk Issues Identified', value: 102, type: 'Paragraph' },
        ],
      },
      {
        title: 'Stamped/Final CD',
        type: 'table',
        content: [
          { label: 'CD Received Date', value: 200, type: 'date' },
          { label: 'CD Document ID', value: 102, type: 'Alphanumeric' },
        ],
      },
    ],
  },
  {
    title: 'Site & Structural',
    children: [
      {
        title: 'RAD Center Information',
        type: 'table',
        content: [
          { label: 'Elevation', value: 'Lorem ipsum dolor sit amet...', type: 'paragraph' },
          { label: 'Antenna Height (m)', value: 102, type: 'number' },
          { label: 'Azimuth', value: 200, type: 'number' },
          { label: 'Mounting Type', value: 'Lorem ipsum dolor sit amet' },
          { label: 'Coverage Area', value: '200 sqft' },
        ],
      },
      {
        title: 'RFDS',
        type: 'table',
        content: [
          {
            label: 'Compliance Certifications',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'dropdown',
          },
          { label: 'RFDS Document', value: 102, type: 'document' },
          { label: 'Frequency Band', value: 200, type: 'dropdown' },
          { label: 'Installation Date', value: 'Lorem ipsum dolor sit amet', type: 'date' },
        ],
      },
      {
        title: 'Colo App Submission',
        type: 'table',
        content: [
          { label: 'Application ID', value: 'Lorem ipsum dolor sit amet...', type: 'Alphanumeric' },
          { label: 'Applicant Name', value: 102, type: 'Alphanumeric' },
          { label: 'Colo App Submission Date', value: 200, type: 'date' },
        ],
      },
      {
        title: 'Color App Acceptance',
        type: 'table',
        content: [{ label: 'Colo App Acceptance Date', value: 200, type: 'date' }],
      },
      {
        title: 'Structural Analysis',
        type: 'table',
        content: [
          {
            label: 'Structural Analysis Received',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'dropdown',
          },
          { label: 'Analysis Type', value: 102, type: 'dropdown' },
          { label: 'Load Assumptions', value: 200, type: 'paragraph' },
        ],
      },
      {
        title: 'Mod Design',
        type: 'table',
        content: [
          { label: 'Mod ID', value: 'Lorem ipsum dolor sit amet...', type: 'Alphanumeric' },
          { label: 'Mod Name', value: 102, type: 'Alphanumeric' },
          { label: 'Mod Design Completion', value: 200, type: 'date' },
        ],
      },
      {
        title: 'Site Walk',
        type: 'table',
        content: [
          { label: 'Site Walk ID', value: 'Lorem ipsum dolor sit amet...', type: 'Alphanumeric' },
          { label: 'Site Walk Scheduled Date', value: 200, type: 'date' },
          { label: 'Purpose of Site Walk', value: 102, type: 'dropdown' },
          { label: 'Site Walk Issues Identified', value: 102, type: 'Paragraph' },
        ],
      },
      {
        title: 'Stamped/Final CD',
        type: 'table',
        content: [
          { label: 'CD Received Date', value: 200, type: 'date' },
          { label: 'CD Document ID', value: 102, type: 'Alphanumeric' },
        ],
      },
    ],
  },
];

const Page = () => {
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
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

  const [currentTab, setCurrentTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [expandedPanel1, setExpandedPanel1] = useState<boolean>(false);
  const [expandedPanel2, setExpandedPanel2] = useState<boolean>(false);
  const [expandedPanel3, setExpandedPanel3] = useState<boolean>(false);
  const [expandedPanel4, setExpandedPanel4] = useState<boolean>(false);
  const [expandedPanel5, setExpandedPanel5] = useState<boolean>(false);
  const [expandedPanel6, setExpandedPanel6] = useState<boolean>(false);
  const [expandedPanel7, setExpandedPanel7] = useState<boolean>(false);

  // ----------------------------------------------------Handle Functions---------------------------------------------

  const handleExpandAll = () => {
    setExpandedPanel1(true);
    setExpandedPanel2(true);
    setExpandedPanel3(true);
    setExpandedPanel4(true);
    setExpandedPanel5(true);
    setExpandedPanel6(true);
    setExpandedPanel7(true);
  };

  const handleCollapseAll = () => {
    setExpandedPanel1(false);
    setExpandedPanel2(false);
    setExpandedPanel3(false);
    setExpandedPanel4(false);
    setExpandedPanel5(false);
    setExpandedPanel6(false);
    setExpandedPanel7(false);
  };

  const handleClose = () => {
    setAnchorEl(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  // ---------------------------------------------------------------------------------------------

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
                    href={paths.dashboard.templates.project.index}
                    variant="h2"
                  >
                    Project Plan Templates
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    5G Deployement
                  </Link>
                </Breadcrumbs>
                {/* <FavIcon /> */}
              </Stack>
            </>
          }
          showProjectInfo={false}
          subTitle="Deploy cutting-edge 5G RAN technology to enhance network performance"
        />
      );
    }
  }, [isMounted, setComponent]);
  return (
    <>
      <Box
        sx={(theme) => ({
          marginTop: '16px',
        })}
      />
      <Grid
        container
        spacing={2}
        justifyContent="center"
      >
        <Grid
          lg={10}
          md={10}
          xl={10}
          sm={10}
        >
          <Scrollbar
            sx={{
              maxHeight: 'calc(100vh - 135px)',
              minHeight: 'calc(100vh - 135px)',
              overflowX: 'hidden',
            }}
            autoHide={true}
          >
            <Stack gap={2}>
              <Stack
                px={3}
                pb={1}
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ width: '100%' }}
              >
                <Stack>
                  <Typography sx={{ fontWeight: 700, fontSize: '23px' }}>5G Deployement</Typography>
                  <Typography
                    color={'text.secondary'}
                    sx={{ fontWeight: 400, fontSize: '16px' }}
                  >
                    Deploy cutting-edge 5G RAN technology to enhance network performance
                  </Typography>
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
              </Stack>

              {/* <GenericAccordion data={accordionData} /> */}

              {/* // --------------------------------------------- Accordions Site & Structural ------------------------------------------------ */}

              <Accordion
                expanded={expandedPanel1 === true}
                sx={{
                  border: 'none',
                  boxShadow: 'none',
                  '&.Mui-expanded': {
                    margin: '0px',
                  },
                }}
              >
                <AccordionSummary
                  aria-controls="panel1d-content"
                  id="panel1d-header"
                  sx={{
                    cursor: 'default !important',
                    minHeight: '40px',
                    maxHeight: '48px',
                    '&.Mui-expanded': {
                      minHeight: '40px',
                      maxHeight: '48px',
                    },
                  }}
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
                        sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                      >
                        <FontAwesomeIcon
                          icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                        />
                      </SvgIcon>
                    </IconButton>
                    <Typography
                      color={'primary'}
                      variant="subtitle1"
                    >
                      Site & Structural
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <Accordion
                    expanded={expandedPanel1 === true}
                    sx={{
                      border: 'none',
                      boxShadow: 'none',
                      '&.Mui-expanded': {
                        margin: '0px',
                      },
                    }}
                  >
                    <AccordionSummary
                      aria-controls="panel1d-content"
                      id="panel1d-header"
                      sx={{
                        cursor: 'default !important',
                        minHeight: '40px',
                        maxHeight: '48px',
                        '&.Mui-expanded': {
                          minHeight: '40px',
                          maxHeight: '48px',
                        },
                      }}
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
                            sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography
                          color={'primary'}
                          variant="subtitle1"
                        >
                          RAD Center Information
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Stack
                        mt={1}
                        mx={2}
                        pl={2.5}
                      >
                        <Table
                          className="editable-tasks-drawer noRowBorders standardPadding"
                          sx={{
                            minWidth: 700,
                            '& .MuiTableCell-body:first-child': {
                              width: '200px !important',
                              color: 'text.secondary',
                            },
                          }}
                        >
                          <TableBody>
                            <TableRow>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography
                                    color={'black'}
                                    variant="body2"
                                  >
                                    Elevation
                                  </Typography>
                                  <sup
                                    className="required-asterisk"
                                    style={{ color: 'red' }}
                                  >
                                    *
                                  </sup>
                                </Stack>
                              </TableCell>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    disabled={true}
                                    variant="filled"
                                    size="small"
                                    value={
                                      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. '
                                    }
                                    InputProps={{
                                      style: {
                                        fontSize: '1rem',
                                        color: '#000',
                                      },
                                    }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'transparent',
                                      },
                                      '& .MuiFormLabel-asterisk': {
                                        color: 'error.main',
                                      },
                                      '& .MuiInputBase-root': {
                                        overflow: 'hidden',
                                      },
                                      '& .MuiFilledInput-input': {
                                        paddingTop: '0px !important',
                                        paddingBottom: '0px !important',
                                        padding: '0px !important',
                                      },
                                      '& .MuiFilledInput-root': {
                                        padding: '8px 8px !important',
                                      },
                                      '& .MuiInputBase-input::placeholder': {
                                        color: 'success.main',
                                        opacity: 1,
                                      },
                                    }}
                                  />
                                </Stack>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography
                                    color={'black'}
                                    variant="body2"
                                  >
                                    Antenna Height (m)
                                  </Typography>
                                  <sup
                                    className="required-asterisk"
                                    style={{ color: 'red' }}
                                  >
                                    *
                                  </sup>
                                </Stack>
                              </TableCell>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <TextField
                                    fullWidth
                                    disabled={true}
                                    type="number"
                                    variant="filled"
                                    size="small"
                                    value={102}
                                    InputProps={{
                                      style: {
                                        fontSize: '1rem',
                                        color: '#000',
                                      },
                                    }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'transparent',
                                      },
                                      '& .MuiFormLabel-asterisk': {
                                        color: 'error.main',
                                      },
                                      '& .MuiInputBase-root': {
                                        overflow: 'hidden',
                                      },
                                      '& .MuiFilledInput-input': {
                                        paddingTop: '0px !important',
                                        paddingBottom: '0px !important',
                                        padding: '0px !important',
                                      },
                                      '& .MuiFilledInput-root': {
                                        padding: '8px 8px !important',
                                      },
                                      '& .MuiInputBase-input::placeholder': {
                                        color: 'success.main',
                                        opacity: 1,
                                      },
                                    }}
                                  />
                                </Stack>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography
                                    color={'black'}
                                    variant="body2"
                                  >
                                    Azimuth
                                  </Typography>
                                  <sup
                                    className="required-asterisk"
                                    style={{ color: 'red' }}
                                  >
                                    *
                                  </sup>
                                </Stack>
                              </TableCell>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <TextField
                                    fullWidth
                                    disabled={true}
                                    variant="filled"
                                    size="small"
                                    type="number"
                                    value={200}
                                    InputProps={{
                                      style: {
                                        fontSize: '1rem',
                                        color: '#000',
                                      },
                                    }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'transparent',
                                      },
                                      '& .MuiFormLabel-asterisk': {
                                        color: 'error.main',
                                      },
                                      '& .MuiInputBase-root': {
                                        overflow: 'hidden',
                                      },
                                      '& .MuiFilledInput-input': {
                                        paddingTop: '0px !important',
                                        paddingBottom: '0px !important',
                                        padding: '0px !important',
                                      },
                                      '& .MuiFilledInput-root': {
                                        padding: '8px 8px !important',
                                      },
                                      '& .MuiInputBase-input::placeholder': {
                                        color: 'success.main',
                                        opacity: 1,
                                      },
                                    }}
                                  />
                                </Stack>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography
                                    color={'black'}
                                    variant="body2"
                                  >
                                    Mounting Type
                                  </Typography>
                                  <sup
                                    className="required-asterisk"
                                    style={{ color: 'red' }}
                                  >
                                    *
                                  </sup>
                                </Stack>
                              </TableCell>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <TextField
                                    fullWidth
                                    disabled={true}
                                    variant="filled"
                                    size="small"
                                    value={'Lorem ipsum dolor sit amet'}
                                    InputProps={{
                                      style: {
                                        fontSize: '1rem',
                                        color: '#000',
                                      },
                                    }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'transparent',
                                      },
                                      '& .MuiFormLabel-asterisk': {
                                        color: 'error.main',
                                      },
                                      '& .MuiInputBase-root': {
                                        overflow: 'hidden',
                                      },
                                      '& .MuiFilledInput-input': {
                                        paddingTop: '0px !important',
                                        paddingBottom: '0px !important',
                                        padding: '0px !important',
                                      },
                                      '& .MuiFilledInput-root': {
                                        padding: '8px 8px !important',
                                      },
                                      '& .MuiInputBase-input::placeholder': {
                                        color: 'success.main',
                                        opacity: 1,
                                      },
                                    }}
                                  />
                                </Stack>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography
                                    color={'black'}
                                    variant="body2"
                                  >
                                    Coverage Area
                                  </Typography>
                                  <sup
                                    className="required-asterisk"
                                    style={{ color: 'red' }}
                                  >
                                    *
                                  </sup>
                                </Stack>
                              </TableCell>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <TextField
                                    fullWidth
                                    disabled={true}
                                    variant="filled"
                                    size="small"
                                    value={'200 sqft'}
                                    InputProps={{
                                      style: {
                                        fontSize: '1rem',
                                        color: '#000',
                                      },
                                    }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'transparent',
                                      },
                                      '& .MuiFormLabel-asterisk': {
                                        color: 'error.main',
                                      },
                                      '& .MuiInputBase-root': {
                                        overflow: 'hidden',
                                      },
                                      '& .MuiFilledInput-input': {
                                        paddingTop: '0px !important',
                                        paddingBottom: '0px !important',
                                        padding: '0px !important',
                                      },
                                      '& .MuiFilledInput-root': {
                                        padding: '8px 8px !important',
                                      },
                                      '& .MuiInputBase-input::placeholder': {
                                        color: 'success.main',
                                        opacity: 1,
                                      },
                                    }}
                                  />
                                </Stack>
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </Stack>
                    </AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expandedPanel1 === true}
                    sx={{
                      border: 'none',
                      boxShadow: 'none',
                      '&.Mui-expanded': {
                        margin: '0px',
                      },
                    }}
                  >
                    <AccordionSummary
                      aria-controls="panel1d-content"
                      id="panel1d-header"
                      sx={{
                        cursor: 'default !important',
                        minHeight: '40px',
                        maxHeight: '48px',
                        '&.Mui-expanded': {
                          minHeight: '40px',
                          maxHeight: '48px',
                        },
                      }}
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
                            sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography
                          color={'primary'}
                          variant="subtitle1"
                        >
                          RFDS
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails></AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expandedPanel1 === true}
                    sx={{
                      border: 'none',
                      boxShadow: 'none',
                      '&.Mui-expanded': {
                        margin: '0px',
                      },
                    }}
                  >
                    <AccordionSummary
                      aria-controls="panel1d-content"
                      id="panel1d-header"
                      sx={{
                        cursor: 'default !important',
                        minHeight: '40px',
                        maxHeight: '48px',
                        '&.Mui-expanded': {
                          minHeight: '40px',
                          maxHeight: '48px',
                        },
                      }}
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
                            sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography
                          color={'primary'}
                          variant="subtitle1"
                        >
                          Colo App Submission
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails></AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expandedPanel1 === true}
                    sx={{
                      border: 'none',
                      boxShadow: 'none',
                      '&.Mui-expanded': {
                        margin: '0px',
                      },
                    }}
                  >
                    <AccordionSummary
                      aria-controls="panel1d-content"
                      id="panel1d-header"
                      sx={{
                        cursor: 'default !important',
                        minHeight: '40px',
                        maxHeight: '48px',
                        '&.Mui-expanded': {
                          minHeight: '40px',
                          maxHeight: '48px',
                        },
                      }}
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
                            sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography
                          color={'primary'}
                          variant="subtitle1"
                        >
                          Colo App Acceptance
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails></AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expandedPanel1 === true}
                    sx={{
                      border: 'none',
                      boxShadow: 'none',
                      '&.Mui-expanded': {
                        margin: '0px',
                      },
                    }}
                  >
                    <AccordionSummary
                      aria-controls="panel1d-content"
                      id="panel1d-header"
                      sx={{
                        cursor: 'default !important',
                        minHeight: '40px',
                        maxHeight: '48px',
                        '&.Mui-expanded': {
                          minHeight: '40px',
                          maxHeight: '48px',
                        },
                      }}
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
                            sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography
                          color={'primary'}
                          variant="subtitle1"
                        >
                          Structural Analysis
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails></AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expandedPanel1 === true}
                    sx={{
                      border: 'none',
                      boxShadow: 'none',
                      '&.Mui-expanded': {
                        margin: '0px',
                      },
                    }}
                  >
                    <AccordionSummary
                      aria-controls="panel1d-content"
                      id="panel1d-header"
                      sx={{
                        cursor: 'default !important',
                        minHeight: '40px',
                        maxHeight: '48px',
                        '&.Mui-expanded': {
                          minHeight: '40px',
                          maxHeight: '48px',
                        },
                      }}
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
                            sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography
                          color={'primary'}
                          variant="subtitle1"
                        >
                          Mod Design
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails></AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expandedPanel1 === true}
                    sx={{
                      border: 'none',
                      boxShadow: 'none',
                      '&.Mui-expanded': {
                        margin: '0px',
                      },
                    }}
                  >
                    <AccordionSummary
                      aria-controls="panel1d-content"
                      id="panel1d-header"
                      sx={{
                        cursor: 'default !important',
                        minHeight: '40px',
                        maxHeight: '48px',
                        '&.Mui-expanded': {
                          minHeight: '40px',
                          maxHeight: '48px',
                        },
                      }}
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
                            sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography
                          color={'primary'}
                          variant="subtitle1"
                        >
                          Site Walk
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails></AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expandedPanel1 === true}
                    sx={{
                      border: 'none',
                      boxShadow: 'none',
                      '&.Mui-expanded': {
                        margin: '0px',
                      },
                    }}
                  >
                    <AccordionSummary
                      aria-controls="panel1d-content"
                      id="panel1d-header"
                      sx={{
                        cursor: 'default !important',
                        minHeight: '40px',
                        maxHeight: '48px',
                        '&.Mui-expanded': {
                          minHeight: '40px',
                          maxHeight: '48px',
                        },
                      }}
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
                            sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                          >
                            <FontAwesomeIcon
                              icon={expandedPanel1 === true ? faChevronUp : faChevronDown}
                            />
                          </SvgIcon>
                        </IconButton>
                        <Typography
                          color={'primary'}
                          variant="subtitle1"
                        >
                          Stamped/Final CD
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails></AccordionDetails>
                  </Accordion>
                </AccordionDetails>
              </Accordion>

              {/* // --------------------------------------------- Accordions Power ------------------------------------------------ */}

              {/* <Accordion
                expanded={expandedPanel2 === true}
                sx={{
                  border: 'none',
                  boxShadow: 'none',
                  '&.Mui-expanded': {
                    margin: '0px',
                  },
                }}
              >
                <AccordionSummary
                  aria-controls="panel1d-content"
                  id="panel1d-header"
                  sx={{
                    cursor: 'default !important',
                    minHeight: '40px',
                    maxHeight: '48px',
                    '&.Mui-expanded': {
                      minHeight: '40px',
                      maxHeight: '48px',
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={1}
                  >
                    <IconButton
                      onClick={() => {
                        if (expandedPanel2 === true) setExpandedPanel2(false);
                        else if (expandedPanel2 === false) setExpandedPanel2(true);
                      }}
                    >
                      <SvgIcon
                        fontSize="small"
                        sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                      >
                        <FontAwesomeIcon
                          icon={expandedPanel2 === true ? faChevronUp : faChevronDown}
                        />
                      </SvgIcon>
                    </IconButton>
                    <Typography
                      color={'primary'}
                      variant="subtitle1"
                    >
                      Power
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails></AccordionDetails>
              </Accordion> */}

              {/* // --------------------------------------------- Accordions Regulatory ------------------------------------------------ */}

              {/* <Accordion
                expanded={expandedPanel3 === true}
                sx={{
                  border: 'none',
                  boxShadow: 'none',
                  '&.Mui-expanded': {
                    margin: '0px',
                  },
                }}
              >
                <AccordionSummary
                  aria-controls="panel1d-content"
                  id="panel1d-header"
                  sx={{
                    cursor: 'default !important',
                    minHeight: '40px',
                    maxHeight: '48px',
                    '&.Mui-expanded': {
                      minHeight: '40px',
                      maxHeight: '48px',
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={1}
                  >
                    <IconButton
                      onClick={() => {
                        if (expandedPanel3 === true) setExpandedPanel3(false);
                        else if (expandedPanel3 === false) setExpandedPanel3(true);
                      }}
                    >
                      <SvgIcon
                        fontSize="small"
                        sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                      >
                        <FontAwesomeIcon
                          icon={expandedPanel3 === true ? faChevronUp : faChevronDown}
                        />
                      </SvgIcon>
                    </IconButton>
                    <Typography
                      color={'primary'}
                      variant="subtitle1"
                    >
                      Regulatory
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails></AccordionDetails>
              </Accordion> */}

              {/* // --------------------------------------------- Accordions Leasing ------------------------------------------------ */}

              {/* <Accordion
                expanded={expandedPanel4 === true}
                sx={{
                  border: 'none',
                  boxShadow: 'none',
                  '&.Mui-expanded': {
                    margin: '0px',
                  },
                }}
              >
                <AccordionSummary
                  aria-controls="panel1d-content"
                  id="panel1d-header"
                  sx={{
                    cursor: 'default !important',
                    minHeight: '40px',
                    maxHeight: '48px',
                    '&.Mui-expanded': {
                      minHeight: '40px',
                      maxHeight: '48px',
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={1}
                  >
                    <IconButton
                      onClick={() => {
                        if (expandedPanel4 === true) setExpandedPanel4(false);
                        else if (expandedPanel4 === false) setExpandedPanel4(true);
                      }}
                    >
                      <SvgIcon
                        fontSize="small"
                        sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                      >
                        <FontAwesomeIcon
                          icon={expandedPanel4 === true ? faChevronUp : faChevronDown}
                        />
                      </SvgIcon>
                    </IconButton>
                    <Typography
                      color={'primary'}
                      variant="subtitle1"
                    >
                      Leasing
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails></AccordionDetails>
              </Accordion> */}

              {/* // --------------------------------------------- Accordions Zoning & Permits ------------------------------------------------ */}

              {/* <Accordion
                expanded={expandedPanel5 === true}
                sx={{
                  border: 'none',
                  boxShadow: 'none',
                  '&.Mui-expanded': {
                    margin: '0px',
                  },
                }}
              >
                <AccordionSummary
                  aria-controls="panel1d-content"
                  id="panel1d-header"
                  sx={{
                    cursor: 'default !important',
                    minHeight: '40px',
                    maxHeight: '48px',
                    '&.Mui-expanded': {
                      minHeight: '40px',
                      maxHeight: '48px',
                    },
                  }}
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
                        sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                      >
                        <FontAwesomeIcon
                          icon={expandedPanel5 === true ? faChevronUp : faChevronDown}
                        />
                      </SvgIcon>
                    </IconButton>
                    <Typography
                      color={'primary'}
                      variant="subtitle1"
                    >
                      Zoning & Permits
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails></AccordionDetails>
              </Accordion> */}

              {/* // --------------------------------------------- Accordions Equipment ------------------------------------------------ */}

              {/* <Accordion
                expanded={expandedPanel6 === true}
                sx={{
                  border: 'none',
                  boxShadow: 'none',
                  '&.Mui-expanded': {
                    margin: '0px',
                  },
                }}
              >
                <AccordionSummary
                  aria-controls="panel1d-content"
                  id="panel1d-header"
                  sx={{
                    cursor: 'default !important',
                    minHeight: '40px',
                    maxHeight: '48px',
                    '&.Mui-expanded': {
                      minHeight: '40px',
                      maxHeight: '48px',
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={1}
                  >
                    <IconButton
                      onClick={() => {
                        if (expandedPanel6 === true) setExpandedPanel6(false);
                        else if (expandedPanel6 === false) setExpandedPanel6(true);
                      }}
                    >
                      <SvgIcon
                        fontSize="small"
                        sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                      >
                        <FontAwesomeIcon
                          icon={expandedPanel6 === true ? faChevronUp : faChevronDown}
                        />
                      </SvgIcon>
                    </IconButton>
                    <Typography
                      color={'primary'}
                      variant="subtitle1"
                    >
                      Equipment
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails></AccordionDetails>
              </Accordion> */}

              {/* // --------------------------------------------- Accordions Site Acceptance & Closeout ------------------------------------------------ */}

              {/* <Accordion
                expanded={expandedPanel7 === true}
                sx={{
                  border: 'none',
                  boxShadow: 'none',
                  '&.Mui-expanded': {
                    margin: '0px',
                  },
                }}
              >
                <AccordionSummary
                  aria-controls="panel1d-content"
                  id="panel1d-header"
                  sx={{
                    cursor: 'default !important',
                    minHeight: '40px',
                    maxHeight: '48px',
                    '&.Mui-expanded': {
                      minHeight: '40px',
                      maxHeight: '48px',
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={1}
                  >
                    <IconButton
                      onClick={() => {
                        if (expandedPanel7 === true) setExpandedPanel7(false);
                        else if (expandedPanel7 === false) setExpandedPanel7(true);
                      }}
                    >
                      <SvgIcon
                        fontSize="small"
                        sx={{ color: 'primary.main', cursor: 'pointer', width: '18px' }}
                      >
                        <FontAwesomeIcon
                          icon={expandedPanel7 === true ? faChevronUp : faChevronDown}
                        />
                      </SvgIcon>
                    </IconButton>
                    <Typography
                      color={'primary'}
                      variant="subtitle1"
                    >
                      Site Acceptance & Closeout
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails></AccordionDetails>
              </Accordion> */}
            </Stack>
          </Scrollbar>
        </Grid>
      </Grid>
    </>
  );
};

export default Page;
