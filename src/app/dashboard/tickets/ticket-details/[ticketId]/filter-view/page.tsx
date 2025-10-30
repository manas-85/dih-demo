'use client';

import {
  Box,
  Button,
  Card,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  styled,
  Menu,
  InputAdornment,
  Avatar,
  Skeleton,
  Typography,
  Backdrop,
  Slide,
  CardContent,
  Tabs,
  Tab,
  OutlinedInput,
  CardActions,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  Chip,
  TextField,
  Autocomplete,
} from '@mui/material';
import React, { ElementRef, useEffect, useState, useRef } from 'react';
import { useRouter } from 'src/lib/hooks/use-router';
import {
  DataGridPro,
  GridColDef,
  gridClasses,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarQuickFilter,
  GridDensity,
} from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faXmark,
  faMagnifyingGlass,
  faAngleDown,
  faThumbTack,
  faEllipsisVertical,
  faAnglesDown,
  faArrowRight,
} from '@fortawesome/pro-regular-svg-icons';
import NextLink from 'next/link';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  formatCustomCompleteDate,
  formatCustomTime,
  replaceWithAnchorTag,
  StyledDataGrid,
  stringAvatar,
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { rows } from 'src/app/dashboard/tickets/table-data/activity-log';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import BannerComponent from 'src/components/bannercomponent/banner-component';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Scrollbar } from 'src/components/scrollbar';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { DatePicker } from '@mui/x-date-pickers';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateRangePicker } from '@mui/x-date-pickers-pro/DateRangePicker';
import { SingleInputDateRangeField } from '@mui/x-date-pickers-pro/SingleInputDateRangeField';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import Calendar from '@mui/icons-material/Event';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function FiltersTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ px: 0, py: 2 }}>{children}</Box>}
    </div>
  );
}

function filterTabsIndex(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

interface Tag {
  id: number;
  name: string;
}

const tagsList: Tag[] = [
  { id: 1, name: 'Filter Option 1' },
  { id: 2, name: 'RRH Power' },
  { id: 3, name: 'Leasing Options' },
  { id: 4, name: 'Active Alarms' },
  { id: 5, name: 'Sensor Issue' },
  { id: 6, name: 'Wiring Issue' },
];

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown
  const [value, setValue] = useState<Tag[]>([]);

  const [isFilterMenuInputValue, setFilterMenuInputValue] = React.useState<string | null>('');
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilterMenuInputValue(event.target.value);
  };

  const handleIconClick = () => {
    if (isFilterMenuInputValue && isFilterMenuInputValue.trim() !== '') {
      showSnackbar('success', 'Filter saved successfully');
    }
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

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Category',
      minWidth: 100,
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
                Category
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
            <Box onClick={handleOpenAdvanceFilters}>{params.value}</Box>
          )}
        </>
      ),
    },
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 200,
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
                Action
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={300}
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
                {replaceWithAnchorTag(params.value, params.row.actionLink, params.row.redirectUrl)}
              </Box>
            )}
          </>
        );
      },
    },
    {
      field: 'createdBy',
      headerName: 'Perfomed By',
      minWidth: 100,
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
                Perfomed By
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
      field: 'date',
      headerName: 'Date & Time',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={160}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Date & Time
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
    /* {
      field: 'Options',
      hideable: false,
      filterable: false,
      headerName: '',
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      minWidth: 60,
      flex: 0.1,
      align: 'right',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={30}
              height={30}
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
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
    }, */
  ];

  const [storedBannerState, setStoredBannerState] = useState<boolean>(false);
  const [bannerState, setBannerState] = useState<boolean>(false);

  const handleBannerStateChange = (state: boolean) => {
    setBannerState(state);
  };

  // Advance Filter Start

  const [openAdvanceFilters, setOpenAdvanceFilters] = useState(false);
  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
  };
  const handleOpenAdvanceFilters = () => {
    setOpenAdvanceFilters(true);
  };

  const [initialFilterTabvalue, setInitialFilterTabvalue] = useState(0);

  const handleFilterTabsChange = (event: React.SyntheticEvent, newValue: number) => {
    setInitialFilterTabvalue(newValue);
  };

  const queryRef = useRef<HTMLInputElement | null>(null);

  const [searchTerm, setSearchTerm] = useState('');

  const [selectedQuickFilter, setSelectedQuickFilter] = useState('');

  const handleQuickFilterChange = (event: any) => {
    setSelectedQuickFilter(event.target.value);
  };

  const [projects, setProjects] = useState([
    { id: 1, label: '5G RAN Deployment', count: 25, checked: false },
    { id: 2, label: 'Capacity Enhancement', count: 17, checked: false },
    { id: 3, label: 'Asset Audit', count: 55, checked: false },
    { id: 4, label: 'Fiber Deployment', count: 87, checked: false },
    { id: 5, label: 'EV Charger Deployment', count: 15, checked: false },
    { id: 6, label: 'Project 1', count: 0, checked: false },
    { id: 7, label: 'Project 2', count: 5, checked: false },
    { id: 8, label: 'Project 3', count: 10, checked: false },
    { id: 9, label: 'Project 4', count: 36, checked: false },
  ]);

  const [filteredProjects, setFilteredProjects] = useState(projects);
  const [masterProjectChecked, setMasterProjectChecked] = useState(false);
  const [indeterminateProject, setIndeterminateProject] = useState(false);

  const [ticketsType, setTicketsType] = useState([
    { id: 1, label: '5G RAN Deployment', count: 25, checked: false },
    { id: 2, label: 'Capacity Enhancement', count: 17, checked: false },
    { id: 3, label: 'Asset Audit', count: 55, checked: false },
    { id: 4, label: 'Fiber Deployment', count: 87, checked: false },
    { id: 5, label: 'EV Charger Deployment', count: 15, checked: false },
    { id: 6, label: 'Ticket 1', count: 0, checked: false },
    { id: 7, label: 'Ticket 2', count: 5, checked: false },
    { id: 8, label: 'Ticket 3', count: 10, checked: false },
    { id: 9, label: 'Ticket 4', count: 36, checked: false },
  ]);

  const [filteredTickets, setFilteredTickets] = useState(ticketsType);
  const [masterTicketChecked, setMasterTicketChecked] = useState(false);
  const [indeterminateTicket, setIndeterminateTicket] = useState(false);

  const [status, setStatus] = useState([
    { id: 1, label: '5G RAN Deployment', count: 25, checked: false },
    { id: 2, label: 'Capacity Enhancement', count: 17, checked: false },
    { id: 3, label: 'Asset Audit', count: 55, checked: false },
    { id: 4, label: 'Fiber Deployment', count: 87, checked: false },
    { id: 5, label: 'EV Charger Deployment', count: 15, checked: false },
    { id: 6, label: 'Status 1', count: 0, checked: false },
    { id: 7, label: 'Status 2', count: 5, checked: false },
    { id: 8, label: 'Status 3', count: 10, checked: false },
    { id: 9, label: 'Status 4', count: 36, checked: false },
  ]);

  const [filteredStatus, setFilteredStatus] = useState(status);
  const [masterStatusChecked, setMasterStatusChecked] = useState(false);
  const [indeterminateStatus, setIndeterminateStatus] = useState(false);

  const [assignees, setAssignees] = useState([
    { id: 1, label: '5G RAN Deployment', count: 25, checked: false },
    { id: 2, label: 'Capacity Enhancement', count: 17, checked: false },
    { id: 3, label: 'Asset Audit', count: 55, checked: false },
    { id: 4, label: 'Fiber Deployment', count: 87, checked: false },
    { id: 5, label: 'EV Charger Deployment', count: 15, checked: false },
    { id: 6, label: 'Assignee 1', count: 0, checked: false },
    { id: 7, label: 'Assignee 2', count: 5, checked: false },
    { id: 8, label: 'Assignee 3', count: 10, checked: false },
    { id: 9, label: 'Assignee 4', count: 36, checked: false },
  ]);

  const [filteredAssignee, setFilteredAssignee] = useState(assignees);
  const [masterAssigneeChecked, setMasterAssigneeChecked] = useState(false);
  const [indeterminateAssignee, setIndeterminateAssignee] = useState(false);

  const [isShowMore, setShowMore] = useState(true);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = event.target.value.toLowerCase();
    setSearchTerm(searchTerm);

    // Filter the projects based on the search term
    setFilteredProjects(
      projects.filter((project) => project.label.toLowerCase().includes(searchTerm))
    );
    setFilteredTickets(
      ticketsType.filter((ticket) => ticket.label.toLowerCase().includes(searchTerm))
    );
    setFilteredStatus(status.filter((status) => status.label.toLowerCase().includes(searchTerm)));
    setFilteredAssignee(
      assignees.filter((assignee) => assignee.label.toLowerCase().includes(searchTerm))
    );
  };

  // Handle master checkbox change
  const handleProjectMasterChange = (event: any) => {
    const checked = event.target.checked;
    setMasterProjectChecked(checked);
    setIndeterminateProject(false);
    setProjects(projects.map((item) => ({ ...item, checked })));
  };

  const handleTicketMasterChange = (event: any) => {
    const checked = event.target.checked;
    setMasterTicketChecked(checked);
    setIndeterminateTicket(false);
    setTicketsType(ticketsType.map((item) => ({ ...item, checked })));
  };

  const handleStatusMasterChange = (event: any) => {
    const checked = event.target.checked;
    setMasterStatusChecked(checked);
    setIndeterminateStatus(false);
    setStatus(status.map((item) => ({ ...item, checked })));
  };

  const handleAssigneeMasterChange = (event: any) => {
    const checked = event.target.checked;
    setMasterAssigneeChecked(checked);
    setIndeterminateAssignee(false);
    setAssignees(assignees.map((item) => ({ ...item, checked })));
  };

  // Handle individual checkbox change

  const handleProjectChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;

    // Update the main projects list
    const updatedItems = projects.map((project) =>
      project.id === id ? { ...project, checked } : project
    );

    // Update both the projects and filteredProjects states
    setProjects(updatedItems);
    setFilteredProjects(
      updatedItems.filter((project) =>
        project.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  };

  const handleTicketsChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;

    // Update the main projects list
    const updatedItems = ticketsType.map((tickets) =>
      tickets.id === id ? { ...tickets, checked } : tickets
    );

    // Update both the projects and filteredProjects states
    setTicketsType(updatedItems);
    setFilteredTickets(
      updatedItems.filter((tickets) =>
        tickets.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  };

  const handleStatusChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;

    // Update the main projects list
    const updatedItems = status.map((statusItem) =>
      statusItem.id === id ? { ...statusItem, checked } : statusItem
    );

    // Update both the projects and filteredProjects states
    setStatus(updatedItems);
    setFilteredStatus(
      updatedItems.filter((status) => status.label.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  const handleAssigneeChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;

    // Update the main projects list
    const updatedItems = assignees.map((assignee) =>
      assignee.id === id ? { ...assignee, checked } : assignee
    );

    // Update both the projects and filteredProjects states
    setAssignees(updatedItems);
    setFilteredAssignee(
      updatedItems.filter((assignee) =>
        assignee.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  };

  const handleSeeMoreClick = (event: any) => {
    const elem = event.target.parentNode.previousElementSibling;
    const currentHeight = elem.style.maxHeight;

    if (currentHeight === '228px' || currentHeight === '') {
      elem.style.maxHeight = 'none';
    } else {
      elem.style.maxHeight = '228px';
    }
    setShowMore(!isShowMore);
  };

  const [isProjectAccordionExpanded, setProjectAccordionExpanded] = useState(true);
  const [isTicketAccordionExpanded, setTicketAccordionExpanded] = useState(true);
  const [isStatusAccordionExpanded, setStatusAccordionExpanded] = useState(true);
  const [isAssigneeAccordionExpanded, setAssigneeAccordionExpanded] = useState(true);

  // This will toggle the accordion manually
  const handleProjectAccordionToggle = (
    event: React.SyntheticEvent,
    isProjectExpanded: boolean
  ) => {
    setProjectAccordionExpanded(isProjectExpanded);
  };
  const handleTicketAccordionToggle = (event: React.SyntheticEvent, isTicketExpanded: boolean) => {
    setTicketAccordionExpanded(isTicketExpanded);
  };
  const handleStatusAccordionToggle = (event: React.SyntheticEvent, isStatusExpanded: boolean) => {
    setStatusAccordionExpanded(isStatusExpanded);
  };
  const handleAssigneeAccordionToggle = (
    event: React.SyntheticEvent,
    isAssigneeExpanded: boolean
  ) => {
    setAssigneeAccordionExpanded(isAssigneeExpanded);
  };

  // Advance Filter End

  useEffect(() => {
    const initialColors = rows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    const storedState = localStorage.getItem('Banner') === 'true';
    setStoredBannerState(storedState);
    setBannerState(storedState);

    const allProjectChecked = projects.every((item) => item.checked);
    const someProjectChecked = projects.some((item) => item.checked);

    setMasterProjectChecked(allProjectChecked);
    setIndeterminateProject(someProjectChecked && !allProjectChecked);

    const allTicketChecked = ticketsType.every((item) => item.checked);
    const someTicketChecked = ticketsType.some((item) => item.checked);

    setMasterTicketChecked(allTicketChecked);
    setIndeterminateTicket(someTicketChecked && !allTicketChecked);

    const allStatusChecked = status.every((item) => item.checked);
    const someStatusChecked = status.some((item) => item.checked);

    setMasterStatusChecked(allStatusChecked);
    setIndeterminateStatus(someStatusChecked && !allStatusChecked);

    const allAssigneeChecked = assignees.every((item) => item.checked);
    const someAssigneeChecked = assignees.some((item) => item.checked);

    setMasterAssigneeChecked(allAssigneeChecked);
    setIndeterminateAssignee(someAssigneeChecked && !allAssigneeChecked);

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
                    href={paths.dashboard.tickets.index}
                    variant="h2"
                  >
                    Tickets
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    T00585
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, projects, ticketsType, status, assignees]);

  return (
    <>
      <Stack>
        <BannerComponent
          isButtonsVisible={false}
          bannerText="The page below displays the last 100 historical transactions performed on this ticket. To view all historical transactions, download the Export."
          title="Hint"
          onBannerStateChange={handleBannerStateChange} // Pass the callback to BannerComponent
        />
        <Card>
          <div
            style={{
              height:
                storedBannerState || bannerState
                  ? tabletSize
                    ? 'calc(100vh - 216px)'
                    : 'calc(100vh - 127px)'
                  : tabletSize
                  ? 'calc(100vh - 340px)'
                  : 'calc(100vh - 233px)',
            }}
          >
            <StyledDataGrid
              rows={rows}
              columns={columns}
              density={density}
              onDensityChange={(newDensity) => setDensity(newDensity)}
              sx={dataGridStylesListView}
              pagination
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                //sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
              }}
              getRowClassName={(params) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100]}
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
                  ...(isFilterActive === false && {
                    placement: 'bottom-end',
                  }),
                },
                toolbar: {
                  setFilterButtonEl,
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: loading,
                },
              }}
              // slots={{
              //   toolbar: () => <CustomToolbar loadingState={loading} />,
              //   noRowsOverlay: CustomNoRowsOverlay,
              //   noResultsOverlay: CustomNoResultOverlay,
              // }}
              /* 
            slotProps={{
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
                },
              },
            }} */
              onRowSelectionModelChange={(newRowSelectionModel) => {
                {
                  newRowSelectionModel.length > 0
                    ? setRowSelectionModel(true)
                    : setRowSelectionModel(false);
                }
              }}
            />
          </div>
        </Card>
      </Stack>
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
      <Backdrop
        className="lighter"
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={openAdvanceFilters}
        onClick={handleCloseAdvanceFilters}
      >
        <Stack
          onClick={(e) => e.stopPropagation()}
          sx={{
            width: '350px',
            height: 'calc(100vh - 127px)',
            position: 'absolute',
            right: '16px',
            bottom: '16px',
          }}
        >
          <Slide
            direction="left"
            in={openAdvanceFilters}
          >
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 2, '&:last-child': { py: '8px !important' } }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <Stack
                    direction="row"
                    sx={{ width: '100%' }}
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Tabs
                      value={initialFilterTabvalue}
                      onChange={handleFilterTabsChange}
                      sx={{
                        '&.MuiTabs-root': {
                          minHeight: '42px',
                          '& .MuiTab-root': {
                            minHeight: '42px',
                          },
                        },
                      }}
                    >
                      <Tab
                        label="Filters"
                        {...filterTabsIndex(0)}
                      />
                      <Tab
                        label="Saved"
                        {...filterTabsIndex(1)}
                      />
                    </Tabs>
                    <CustomMenuButton
                      buttonIcon={faEllipsisVertical}
                      isIconButton={true}
                      iconButtonColor="text.secondary"
                      menuIconColor="inherit"
                      menuIconSizeLG={16}
                      menuIconSizeXS={16}
                      menuItems={[
                        {
                          title: 'Dock to right',
                          icon: faThumbTack,
                          onClick: () => {
                            console.log('Hello');
                          },
                        },

                        {
                          title: 'Expand All',
                          icon: faAnglesDown,
                          onClick: () => {
                            console.log('Hello');
                          },
                        },
                        {
                          title: 'divider',
                          onClick: () => {
                            console.log('Divider');
                          },
                        },
                        {
                          title: 'custom',
                          onClick: () => {
                            console.log('Hello');
                          },
                          content: (
                            <TextField
                              size="small"
                              label="Save Filter"
                              placeholder="Filter Name"
                              variant="outlined"
                              value={isFilterMenuInputValue}
                              onChange={handleInputChange}
                              sx={{
                                mt: 1.5,
                                mb: 1,
                                mx: 1.5,
                                '& .MuiOutlinedInput-root': {
                                  '& fieldset': {
                                    borderColor: 'transparent',
                                  },
                                  '&:hover fieldset': {
                                    borderColor: 'transparent',
                                  },
                                  '&.Mui-focused fieldset': {
                                    borderColor: 'transparent',
                                  },
                                },
                              }}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton onClick={handleIconClick}>
                                      <FontAwesomeIcon
                                        style={{ fontSize: '18px' }}
                                        icon={faArrowRight}
                                      />
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                            />
                          ),
                        },
                      ]}
                    />
                  </Stack>
                </Box>
                <FiltersTabPanel
                  value={initialFilterTabvalue}
                  index={0}
                >
                  <Stack>
                    <OutlinedInput
                      sx={{
                        width: '100%',
                        maxWidth: '100%',
                        minWidth: '285px',
                      }}
                      defaultValue=""
                      fullWidth
                      inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
                      onChange={handleSearchChange}
                      placeholder="Search in filters"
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
                          {searchTerm && (
                            <FontAwesomeIcon
                              icon={faXmark}
                              style={{ cursor: 'pointer' }}
                              onClick={() => setSearchTerm('')}
                            />
                          )}
                        </InputAdornment>
                      }
                      value={searchTerm}
                    />
                    <Scrollbar sx={{ maxHeight: 'calc(100vh - 320px)' }}>
                      <Stack
                        pt={2}
                        spacing={2}
                      >
                        {/* Quick Filter Accordion */}
                        <Accordion
                          defaultExpanded
                          className="FilterAccordian"
                        >
                          <AccordionSummary
                            sx={{ px: '8px !important', marginRight: '8px' }}
                            expandIcon={<FontAwesomeIcon icon={faAngleDown} />}
                          >
                            <Typography
                              color="primary"
                              variant="button"
                            >
                              Quick filter
                            </Typography>
                          </AccordionSummary>
                          <AccordionDetails sx={{ px: '0px !important' }}>
                            <RadioGroup
                              value={selectedQuickFilter}
                              onChange={handleQuickFilterChange}
                            >
                              <FormControlLabel
                                value="pending"
                                control={<Radio />}
                                label={
                                  <Typography
                                    variant="subtitle2"
                                    color={
                                      selectedQuickFilter === 'pending' ? 'primary' : 'text.primary'
                                    }
                                  >
                                    Pending tickets this week
                                  </Typography>
                                }
                                sx={{
                                  backgroundColor:
                                    selectedQuickFilter === 'pending'
                                      ? 'primary.lightest'
                                      : 'transparent',
                                  borderRadius: '4px',
                                  pl: 1,
                                  mr: 0,
                                }}
                              />
                              <FormControlLabel
                                value="overdue"
                                control={<Radio />}
                                label={
                                  <Typography
                                    variant="subtitle2"
                                    color={
                                      selectedQuickFilter === 'overdue' ? 'primary' : 'text.primary'
                                    }
                                  >
                                    Overdue tickets
                                  </Typography>
                                }
                                sx={{
                                  backgroundColor:
                                    selectedQuickFilter === 'overdue'
                                      ? 'primary.lightest'
                                      : 'transparent',
                                  borderRadius: '4px',
                                  pl: 1,
                                  mr: 0,
                                }}
                              />
                              <FormControlLabel
                                value="completed"
                                control={<Radio />}
                                label={
                                  <Typography
                                    variant="subtitle2"
                                    color={
                                      selectedQuickFilter === 'completed'
                                        ? 'primary'
                                        : 'text.primary'
                                    }
                                  >
                                    Completed tickets
                                  </Typography>
                                }
                                sx={{
                                  backgroundColor:
                                    selectedQuickFilter === 'completed'
                                      ? 'primary.lightest'
                                      : 'transparent',
                                  borderRadius: '4px',
                                  pl: 1,
                                  mr: 0,
                                }}
                              />
                            </RadioGroup>
                          </AccordionDetails>
                        </Accordion>

                        {/* Project Accordion */}
                        <Accordion
                          expanded={isProjectAccordionExpanded || !!searchTerm}
                          onChange={handleProjectAccordionToggle}
                          className="FilterAccordian"
                        >
                          <AccordionSummary
                            sx={{ px: '8px !important', marginRight: '8px' }}
                            expandIcon={<FontAwesomeIcon icon={faAngleDown} />}
                          >
                            <FormControlLabel
                              onClick={(e) => e.stopPropagation()}
                              label={
                                <Typography
                                  color="primary"
                                  variant="button"
                                >
                                  Project
                                </Typography>
                              }
                              control={
                                <Checkbox
                                  checked={masterProjectChecked}
                                  indeterminate={indeterminateProject}
                                  onChange={handleProjectMasterChange}
                                />
                              }
                            />
                          </AccordionSummary>
                          <AccordionDetails sx={{ px: '0px !important' }}>
                            <Stack gap={1}>
                              <Stack
                                gap={0.5}
                                sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                pl={1}
                              >
                                {(searchTerm ? filteredProjects : projects).map((item) => (
                                  <Stack
                                    sx={{
                                      position: 'relative',
                                      width: '100%',
                                    }}
                                    key={item.id}
                                  >
                                    <FormControlLabel
                                      sx={{
                                        backgroundColor: item.checked
                                          ? 'primary.lightest'
                                          : 'transparent',
                                        marginRight: 0,
                                        paddingRight: '58px',
                                      }}
                                      label={
                                        <Typography variant="subtitle2">{item.label}</Typography>
                                      }
                                      control={
                                        <Checkbox
                                          checked={item.checked}
                                          onChange={handleProjectChange(item.id)}
                                        />
                                      }
                                    />
                                    <Stack sx={{ position: 'absolute', right: '8px', top: '10px' }}>
                                      <Chip
                                        label={
                                          <Typography variant="caption">{item.count}</Typography>
                                        }
                                        variant="outlined"
                                        color="primary"
                                        sx={{
                                          backgroundColor: 'common.white',
                                          height: '24px',
                                          width: '42px',
                                        }}
                                      />
                                    </Stack>
                                  </Stack>
                                ))}
                              </Stack>
                              {!searchTerm && (
                                <Link
                                  sx={{ cursor: 'pointer', px: 1 }}
                                  onClick={handleSeeMoreClick}
                                >
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    {isShowMore ? 'Show more' : 'Show less'}
                                  </Typography>
                                </Link>
                              )}
                            </Stack>
                          </AccordionDetails>
                        </Accordion>

                        {/* Ticket Type Accordion */}
                        <Accordion
                          expanded={isTicketAccordionExpanded || !!searchTerm}
                          onChange={handleTicketAccordionToggle}
                          className="FilterAccordian"
                        >
                          <AccordionSummary
                            sx={{ px: '8px !important', marginRight: '8px' }}
                            expandIcon={<FontAwesomeIcon icon={faAngleDown} />}
                          >
                            <FormControlLabel
                              onClick={(e) => e.stopPropagation()}
                              label={
                                <Typography
                                  color="primary"
                                  variant="button"
                                >
                                  Ticket Type
                                </Typography>
                              }
                              control={
                                <Checkbox
                                  checked={masterTicketChecked}
                                  indeterminate={indeterminateTicket}
                                  onChange={handleTicketMasterChange}
                                />
                              }
                            />
                          </AccordionSummary>
                          <AccordionDetails sx={{ px: '0px !important' }}>
                            <Stack gap={1}>
                              <Stack
                                gap={0.5}
                                sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                pl={1}
                              >
                                {(searchTerm ? filteredTickets : ticketsType).map((item) => (
                                  <Stack
                                    sx={{
                                      position: 'relative',
                                      width: '100%',
                                    }}
                                    key={item.id}
                                  >
                                    <FormControlLabel
                                      sx={{
                                        backgroundColor: item.checked
                                          ? 'primary.lightest'
                                          : 'transparent',
                                        marginRight: 0,
                                        paddingRight: '58px',
                                      }}
                                      label={
                                        <Typography variant="subtitle2">{item.label}</Typography>
                                      }
                                      control={
                                        <Checkbox
                                          checked={item.checked}
                                          onChange={handleTicketsChange(item.id)}
                                        />
                                      }
                                    />
                                    <Stack sx={{ position: 'absolute', right: '8px', top: '10px' }}>
                                      <Chip
                                        label={
                                          <Typography variant="caption">{item.count}</Typography>
                                        }
                                        variant="outlined"
                                        color="primary"
                                        sx={{
                                          backgroundColor: 'common.white',
                                          height: '24px',
                                          width: '42px',
                                        }}
                                      />
                                    </Stack>
                                  </Stack>
                                ))}
                              </Stack>
                              {!searchTerm && (
                                <Link
                                  sx={{ cursor: 'pointer', px: 1 }}
                                  onClick={handleSeeMoreClick}
                                >
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    {isShowMore ? 'Show more' : 'Show less'}
                                  </Typography>
                                </Link>
                              )}
                            </Stack>
                          </AccordionDetails>
                        </Accordion>

                        {/* Status Accordion */}
                        <Accordion
                          expanded={isStatusAccordionExpanded || !!searchTerm}
                          onChange={handleStatusAccordionToggle}
                          className="FilterAccordian"
                        >
                          <AccordionSummary
                            sx={{ px: '8px !important', marginRight: '8px' }}
                            expandIcon={<FontAwesomeIcon icon={faAngleDown} />}
                          >
                            <FormControlLabel
                              onClick={(e) => e.stopPropagation()}
                              label={
                                <Typography
                                  color="primary"
                                  variant="button"
                                >
                                  Status
                                </Typography>
                              }
                              control={
                                <Checkbox
                                  checked={masterStatusChecked}
                                  indeterminate={indeterminateStatus}
                                  onChange={handleStatusMasterChange}
                                />
                              }
                            />
                          </AccordionSummary>
                          <AccordionDetails sx={{ px: '0px !important' }}>
                            <Stack gap={1}>
                              <Stack
                                gap={0.5}
                                sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                pl={1}
                              >
                                {(searchTerm ? filteredStatus : status).map((item) => (
                                  <Stack
                                    sx={{
                                      position: 'relative',
                                      width: '100%',
                                    }}
                                    key={item.id}
                                  >
                                    <FormControlLabel
                                      sx={{
                                        backgroundColor: item.checked
                                          ? 'primary.lightest'
                                          : 'transparent',
                                        marginRight: 0,
                                        paddingRight: '58px',
                                      }}
                                      label={
                                        <Typography variant="subtitle2">{item.label}</Typography>
                                      }
                                      control={
                                        <Checkbox
                                          checked={item.checked}
                                          onChange={handleStatusChange(item.id)}
                                        />
                                      }
                                    />
                                    <Stack sx={{ position: 'absolute', right: '8px', top: '10px' }}>
                                      <Chip
                                        label={
                                          <Typography variant="caption">{item.count}</Typography>
                                        }
                                        variant="outlined"
                                        color="primary"
                                        sx={{
                                          backgroundColor: 'common.white',
                                          height: '24px',
                                          width: '42px',
                                        }}
                                      />
                                    </Stack>
                                  </Stack>
                                ))}
                              </Stack>
                              {!searchTerm && (
                                <Link
                                  sx={{ cursor: 'pointer', px: 1 }}
                                  onClick={handleSeeMoreClick}
                                >
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    {isShowMore ? 'Show more' : 'Show less'}
                                  </Typography>
                                </Link>
                              )}
                            </Stack>
                          </AccordionDetails>
                        </Accordion>

                        {/* Created by Accordion */}
                        <Accordion
                          expanded={isAssigneeAccordionExpanded || !!searchTerm}
                          onChange={handleAssigneeAccordionToggle}
                          className="FilterAccordian"
                        >
                          <AccordionSummary
                            sx={{ px: '8px !important', marginRight: '8px' }}
                            expandIcon={<FontAwesomeIcon icon={faAngleDown} />}
                          >
                            <FormControlLabel
                              onClick={(e) => e.stopPropagation()}
                              label={
                                <Typography
                                  color="primary"
                                  variant="button"
                                >
                                  Created By
                                </Typography>
                              }
                              control={
                                <Checkbox
                                  checked={masterAssigneeChecked}
                                  indeterminate={indeterminateAssignee}
                                  onChange={handleAssigneeMasterChange}
                                />
                              }
                            />
                          </AccordionSummary>
                          <AccordionDetails sx={{ px: '0px !important' }}>
                            <Stack gap={1}>
                              <Stack
                                gap={0.5}
                                sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                pl={1}
                              >
                                {(searchTerm ? filteredAssignee : assignees).map((item) => (
                                  <Stack
                                    sx={{
                                      position: 'relative',
                                      width: '100%',
                                    }}
                                    key={item.id}
                                  >
                                    <FormControlLabel
                                      sx={{
                                        backgroundColor: item.checked
                                          ? 'primary.lightest'
                                          : 'transparent',
                                        marginRight: 0,
                                        paddingRight: '58px',
                                      }}
                                      label={
                                        <Typography variant="subtitle2">{item.label}</Typography>
                                      }
                                      control={
                                        <Checkbox
                                          checked={item.checked}
                                          onChange={handleAssigneeChange(item.id)}
                                        />
                                      }
                                    />
                                    <Stack sx={{ position: 'absolute', right: '8px', top: '10px' }}>
                                      <Chip
                                        label={
                                          <Typography variant="caption">{item.count}</Typography>
                                        }
                                        variant="outlined"
                                        color="primary"
                                        sx={{
                                          backgroundColor: 'common.white',
                                          height: '24px',
                                          width: '42px',
                                        }}
                                      />
                                    </Stack>
                                  </Stack>
                                ))}
                              </Stack>
                              {!searchTerm && (
                                <Link
                                  sx={{ cursor: 'pointer', px: 1 }}
                                  onClick={handleSeeMoreClick}
                                >
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    {isShowMore ? 'Show more' : 'Show less'}
                                  </Typography>
                                </Link>
                              )}
                            </Stack>
                          </AccordionDetails>
                        </Accordion>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                          {/* Date Range Picker */}
                          <DemoContainer components={['SingleInputDateRangeField']}>
                            <DateRangePicker
                              slots={{ field: SingleInputDateRangeField }}
                              slotProps={{
                                textField: {
                                  InputProps: {
                                    endAdornment: (
                                      <InputAdornment position="end">
                                        <Calendar />
                                      </InputAdornment>
                                    ),
                                  },
                                  label: 'Last Activity Performed',
                                },
                              }}
                            />
                          </DemoContainer>

                          {/* Single Date Picker */}
                          <DatePicker
                            className="no-label-date-field"
                            sx={{ width: '100%' }}
                            slotProps={{ textField: { placeholder: 'Created Date' } }}
                          />
                        </LocalizationProvider>
                        <Autocomplete
                          multiple
                          id="tags-outlined"
                          options={tagsList}
                          getOptionLabel={(option) => option.name}
                          value={value}
                          onChange={(event, newValue) => {
                            setValue(newValue as Tag[]);
                          }}
                          filterSelectedOptions
                          renderTags={(value, getTagProps) =>
                            value.map((option, index) => (
                              <Chip
                                key={index} // Provide a unique key using option.id or fallback to index
                                label={option.name}
                                onDelete={() => {
                                  const newValues = [...value];
                                  newValues.splice(index, 1);
                                  setValue(newValues); // Update the state with the new values
                                }}
                                sx={{
                                  backgroundColor: 'primary.light',
                                  color: 'primary.main',
                                }}
                              />
                              //   <Chip
                              //   label={option.name}
                              //   {...getTagProps({ index })} // getTagProps includes a unique key, so no need to manually set one
                              //   sx={{
                              //     backgroundColor: 'primary.light',
                              //     color: 'primary.main',
                              //     // height: '28px',
                              //   }}
                              // />
                            ))
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              label="Tags"
                            />
                          )}
                        />
                      </Stack>
                    </Scrollbar>
                  </Stack>
                </FiltersTabPanel>
                <FiltersTabPanel
                  value={initialFilterTabvalue}
                  index={1}
                >
                  {isFilterMenuInputValue}
                </FiltersTabPanel>
              </CardContent>
              <CardActions
                sx={{
                  position: 'absolute',
                  width: '100%',
                  bottom: 0,
                }}
              >
                <Stack
                  flexDirection="row"
                  justifyContent="flex-end"
                  gap={2}
                  pt={1}
                  sx={{ borderTop: 1, borderColor: 'divider', width: '100%' }}
                >
                  <Button
                    size="small"
                    variant="text"
                    color="inherit"
                  >
                    Clear All
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    color="primary"
                    onClick={handleCloseAdvanceFilters}
                  >
                    Apply
                  </Button>
                </Stack>
              </CardActions>
            </Card>
          </Slide>
        </Stack>
      </Backdrop>
    </>
  );
};

export default Page;
