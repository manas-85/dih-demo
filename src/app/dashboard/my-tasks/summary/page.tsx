'use client';

import React, { ElementRef, useEffect, useRef } from 'react';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { useDialog } from 'src/hooks/use-dialog';
import { useRouter } from 'src/hooks/use-router';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { paths } from 'src/paths';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Grid,
  Link,
  Menu,
  MenuItem,
  Stack,
  SvgIcon,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Theme,
  Typography,
  useMediaQuery,
  Drawer,
  FormControlLabel,
  TextField,
  AvatarGroup,
  FormGroup,
  Switch,
  Tooltip,
} from '@mui/material';
import { faAngleDown } from '@fortawesome/pro-light-svg-icons';
import { TaskDetailsDrawer } from 'src/sections/dashboard/locations/task-details-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import {
  faBallotCheck,
  faClipboardList,
  faTowerCell,
  faBoxArchive,
  faFile,
  faCheck,
  faClock,
} from '@fortawesome/pro-regular-svg-icons';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
} from 'src/custom-components/reusable-functions/functions';
import {
  dataGridStylesDrawerFullpage,
  dataGridStylesSummaryView,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef } from '@mui/x-data-grid-pro';
import BannerComponent from 'src/components/bannercomponent/banner-component';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import CustomCard, { TabContent } from 'src/custom-components/custom-summary-card/custom-card-KPI';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { SeverityPill } from 'src/components/severity-pill';
import LinearProgress from '@mui/material/LinearProgress';

interface TaskTabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TaskTabPanel(props: TaskTabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 1 }}>
          <div>{children}</div>
        </Box>
      )}
    </div>
  );
}

function TaskTabProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

function AssignedTaskTabProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

interface Item {
  id: number;
  label: string;
  createdBy: string;
  date: Date | string;
  time?: string;
}

interface Information {
  id: number;
  title: string;
  credential: string;
}

const Page = () => {
  const Upcoming: Item[] = [
    {
      id: 0,
      label: 'FFT00119',
      createdBy: 'Eric Scott',
      date: 'Today',
    },
    {
      id: 1,
      label: 'FFT00120',
      createdBy: 'Emilio Cerenil',
      date: 'Tomorrow',
    },
    {
      id: 2,
      label: 'FFT00121',
      createdBy: 'Harold Douglas',
      date: 'Tomorrow',
    },
    {
      id: 3,
      label: 'FFT00122',
      createdBy: 'Daniel Paul',
      date: 'Wednesday',
    },
    {
      id: 4,
      label: 'FFT00555',
      createdBy: 'Jack Albert',
      date: 'Thursday',
    },
    {
      id: 5,
      label: 'FFT00556',
      createdBy: 'Harold Douglas',
      date: '1w Later',
    },
    {
      id: 6,
      label: 'FFT00557',
      createdBy: 'Daniel Paul',
      date: '2w Later',
    },
  ];

  const UnAssigned = [
    {
      id: 0,
      task: 'Jurisdiction Documents',
      assignee: [],
      date: new Date('5/2/2024'),
    },
    {
      id: 1,
      task: 'Cost Tracking',
      assignee: [],
      date: new Date('4/15/2024'),
    },
  ];

  const PendingApproval = [
    {
      id: 0,
      task: 'Telecom Closeout',
      assignee: [
        {
          name: 'Matt David',
        },
      ],
      date: new Date('4/22/2024'),
    },
    {
      id: 1,
      task: 'Power Closeout',
      assignee: [
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      date: new Date('4/10/2024'),
    },
    {
      id: 2,
      task: 'NTP',
      assignee: [
        {
          name: 'Laura Scott',
        },
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      date: new Date('4/4/2024'),
    },
  ];

  const UpcomingAssigned = [
    {
      id: 0,
      task: 'NTP',
      assignee: [
        {
          name: 'Laura Scott',
        },
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      date: new Date('4/4/2024'),
    },
    {
      id: 1,
      task: 'Leasing Documents',
      assignee: [
        {
          name: 'Tim Matthews',
        },
      ],
      date: new Date('5/10/2024'),
    },
    {
      id: 2,
      task: 'Colo App Submission',
      assignee: [
        {
          name: 'Olivia Diley',
        },
      ],
      date: new Date('5/22/2024'),
    },
  ];

  const Dependencies = [
    {
      id: 0,
      task: 'Power Walk',
      assignee: [
        {
          name: 'Sarah Paul',
        },
      ],
      date: new Date('4/8/2024'),
    },
    {
      id: 1,
      task: 'Legal Review',
      assignee: [
        {
          name: 'Laura Scott',
        },
        {
          name: 'Sarah Paul',
        },
      ],
      date: new Date('4/2/2024'),
    },
    {
      id: 2,
      task: 'Lease Execution',
      assignee: [
        {
          name: 'Matt David',
        },
      ],
      date: new Date('5/11/2024'),
    },
  ];

  const OverdueAssigned = [
    {
      id: 0,
      task: 'NTP',
      assignee: [
        {
          name: 'Laura Scott',
        },
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      date: new Date('4/4/2024'),
      time: '+1m',
    },
    {
      id: 1,
      task: 'Leasing Documents',
      assignee: [
        {
          name: 'Tim Matthews',
        },
      ],
      date: new Date('5/10/2024'),
      time: '+1m',
    },
  ];

  const Overdue: Item[] = [
    {
      id: 0,
      label: 'FFT00119',
      createdBy: 'Eric Scott',
      date: new Date('Feb 22'),
      time: '+2h',
    },
    {
      id: 1,
      label: 'FFT00120',
      createdBy: 'Emilio Cerenil',
      date: new Date('Feb 19'),
      time: '+3d',
    },
    {
      id: 2,
      label: 'FFT00121',
      createdBy: 'Harold Douglas',
      date: new Date('Feb 10'),
      time: '+12d',
    },
    {
      id: 3,
      label: 'FFT00122',
      createdBy: 'Daniel Paul',
      date: new Date('Jan 18'),
      time: '+1m',
    },
    {
      id: 4,
      label: 'FFT00555',
      createdBy: 'Jack Albert',
      date: new Date('Jan 9'),
      time: '+1m',
    },
  ];
  const [locationInformation, setLocationInformation] = React.useState<Information[]>([
    {
      id: 0,
      title: 'Location ID',
      credential: 'ALU159',
    },
    {
      id: 1,
      title: 'Latitude, Longitude',
      credential: '37.5967466, -84.8412253',
    },
    {
      id: 2,
      title: 'Address',
      credential: '3758 Alum Springs Rd',
    },
    {
      id: 3,
      title: 'City',
      credential: 'Alum Springs',
    },
    {
      id: 4,
      title: 'State',
      credential: 'Kentucky',
    },
    {
      id: 5,
      title: 'Region',
      credential: 'Great Lakes',
    },
    {
      id: 6,
      title: 'Field Engineer',
      credential: 'John Clark',
    },
    {
      id: 7,
      title: 'Location Type',
      credential: '-',
    },
    {
      id: 8,
      title: 'Location Manager',
      credential: 'Adam Berg',
    },
  ]);
  // const LocationInformation: Information[] = [
  //   {
  //     id: 0,
  //     title: 'Location ID',
  //     credential: 'ALU159',
  //   },
  //   {
  //     id: 1,
  //     title: 'Latitude, Longitude',
  //     credential: '37.5967466, -84.8412253',
  //   },
  //   {
  //     id: 2,
  //     title: 'Address',
  //     credential: '3758 Alum Springs Rd',
  //   },
  //   {
  //     id: 3,
  //     title: 'City',
  //     credential: 'Alum Springs',
  //   },
  //   {
  //     id: 4,
  //     title: 'State',
  //     credential: 'Kentucky',
  //   },
  //   {
  //     id: 5,
  //     title: 'Region',
  //     credential: 'Great Lakes',
  //   },
  //   {
  //     id: 6,
  //     title: 'Field Engineer',
  //     credential: 'John Clark',
  //   },
  //   {
  //     id: 7,
  //     title: 'Location Type',
  //     credential: '-',
  //   },
  //   {
  //     id: 8,
  //     title: 'Location Manager',
  //     credential: 'Adam Berg',
  //   },
  // ];
  const BulkUpdate = [
    {
      id: 0,
      taskId: 'FFT00119',
      date: '03/08/2024',
    },
    {
      id: 1,
      taskId: 'FFT00120',
      date: '03/08/2024',
    },
    {
      id: 2,
      taskId: 'FFT00121',
      date: '03/08/2024',
    },
    {
      id: 3,
      taskId: 'FFT00122',
      date: '03/08/2024',
    },
    {
      id: 4,
      taskId: 'FFT00555',
      date: '03/07/2024',
    },
    {
      id: 5,
      taskId: 'FFT00556',
      date: '03/06/2024',
    },
    {
      id: 6,
      taskId: 'FFT00557',
      date: '03/05/2024',
    },
    {
      id: 7,
      taskId: 'FFT00558',
      date: '03/02/2024',
    },
    {
      id: 8,
      taskId: 'FFT07519',
      date: '02/28/2024',
    },
    {
      id: 9,
      taskId: 'FFT07520',
      date: '02/26/2024',
    },
    {
      id: 10,
      taskId: 'FFT07521',

      date: '02/25/2024',
    },
    {
      id: 11,
      taskId: 'FFT07522',

      date: '02/18/2024',
    },
  ];

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const TaskDetailsDialog = useDialog();
  const [taskValue, setTaskValue] = React.useState(0);
  const [assignedTaskValue, setAssignedTaskValue] = React.useState(0);
  const [rowSelectionModelUnassigned, setRowSelectionModelUnassigned] =
    React.useState<boolean>(false);
  const [rowSelectionModelPendingApproval, setRowSelectionModelPendingApproval] =
    React.useState<boolean>(false);
  const [rowSelectionModelUpcoming, setRowSelectionModelUpcoming] = React.useState<boolean>(false);
  const [rowSelectionModelOverdue, setRowSelectionModelOverdue] = React.useState<boolean>(false);
  const [rowSelectionModelDependencies, setRowSelectionModelDependencies] =
    React.useState<boolean>(false);
  const [anchorActionMenu, setAnchorActionMenu] = React.useState<null | HTMLElement>(null);
  const [openEditDrawer, setOpenEditDrawer] = React.useState(false);
  const openActionMenu = Boolean(anchorActionMenu);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const showPaginationBulkUpdate = BulkUpdate.length >= 100; // Determine if pagination should be shown

  const getHeaderName = (index: number) => {
    switch (index) {
      case 0:
        return 'Assinged Date';
        break;
      case 1:
        return 'Start Date';
        break;
      case 2:
        return 'Due Date';
        break;
      default:
        return 'Due Date';
    }
  };

  const handleActionBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorActionMenu(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorActionMenu(null);
  };

  const editDrawerOpen = () => {
    setOpenEditDrawer(true);
  };
  const editDrawerClose = () => {
    setOpenEditDrawer(false);
  };

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  const formatDateForInput = (date: any) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (e: any, params: any) => {
    const newDate = new Date(e.target.value);
    params.api.setEditCellValue({ id: params.id, field: params.field, value: newDate });
  };

  const TaskTabChange = (event: React.SyntheticEvent, tabValue: number) => {
    setTaskValue(tabValue);
    console.log(tabValue);
  };
  const AssignedTaskTabChange = (event: React.SyntheticEvent, tabValue: number) => {
    setAssignedTaskValue(tabValue);
  };

  const macUp = useMediaQuery((theme: Theme) => theme.breakpoints.down(1500));

  const columnsUnAssigned: GridColDef[] = [
    {
      field: 'task',
      headerName: 'Task Title',
      width: 200,
      resizable: false,
      display: 'flex',
      renderCell: (params: any) => (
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
          <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
        </Box>
      ),
    },
    {
      field: 'assignee',
      headerName: 'Assignee(s)',
      minWidth: 160,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {params.value.length > 1 ? (
            <AvatarGroup
              max={3}
              sx={{
                '& .MuiAvatarGroup-avatar': {
                  height: 25,
                  width: 25,
                },
              }}
            >
              {params.value.map((user: any, index: number) => {
                return (
                  <>
                    <Tooltip title={user.name}>
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
                        }}
                        {...stringAvatar(user.name)}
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
                        {...stringAvatar(user.name)}
                      />
                      {user.name}
                    </Stack>
                  </Box>
                </>
              );
            })
          )}
        </>
      ),
    },
    {
      field: 'date',
      type: 'string',
      headerName: 'Due Date',
      width: 100,
      resizable: true,
      display: 'flex',
      renderCell: (params: any) => (
        <Box>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            gap={0.5}
          >
            {formatCustomCompleteDate(params.value, storedDateFormat)}
            {/* <Typography
              variant="body2"
              sx={{ color: 'red' }}
            >
              {params.row.time}
            </Typography> */}
          </Stack>
        </Box>
      ),
    },
  ];

  const columnsPending: GridColDef[] = [
    {
      field: 'task',
      headerName: 'Task Title',
      width: 180,
      resizable: false,
      display: 'flex',
      renderCell: (params: any) => (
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
          <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
        </Box>
      ),
    },
    {
      field: 'assignee',
      headerName: 'Assignee(s)',
      minWidth: 160,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {params.value.length > 1 ? (
            <AvatarGroup
              max={3}
              sx={{
                '& .MuiAvatarGroup-avatar': {
                  height: 25,
                  width: 25,
                },
              }}
            >
              {params.value.map((user: any, index: number) => {
                return (
                  <>
                    <Tooltip title={user.name}>
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
                        }}
                        {...stringAvatar(user.name)}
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
                        {...stringAvatar(user.name)}
                      />
                      {user.name}
                    </Stack>
                  </Box>
                </>
              );
            })
          )}
        </>
      ),
    },
    {
      field: 'date',
      type: 'string',
      headerName: 'Completion date',
      width: 140,
      resizable: true,
      display: 'flex',
      renderCell: (params: any) => (
        <Box>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            gap={0.5}
          >
            {formatCustomCompleteDate(params.value, storedDateFormat)}
          </Stack>
        </Box>
      ),
    },
  ];

  const columnsAssigned: GridColDef[] = [
    {
      field: 'task',
      headerName: 'Task Title',
      width: 180,
      resizable: false,
      display: 'flex',
      renderCell: (params: any) => (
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
          <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
        </Box>
      ),
    },
    {
      field: 'assignee',
      headerName: 'Assignee(s)',
      minWidth: 160,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {params.value.length > 1 ? (
            <AvatarGroup
              max={3}
              sx={{
                '& .MuiAvatarGroup-avatar': {
                  height: 25,
                  width: 25,
                },
              }}
            >
              {params.value.map((user: any, index: number) => {
                return (
                  <>
                    <Tooltip title={user.name}>
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
                        }}
                        {...stringAvatar(user.name)}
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
                        {...stringAvatar(user.name)}
                      />
                      {user.name}
                    </Stack>
                  </Box>
                </>
              );
            })
          )}
        </>
      ),
    },
    {
      field: 'date',
      type: 'string',
      headerName: 'Due Date',
      width: 120,
      resizable: true,
      display: 'flex',
      renderCell: (params: any) => (
        <Box>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            gap={0.5}
          >
            {formatCustomCompleteDate(params.value, storedDateFormat)}
            {/* <Typography
              variant="body2"
              sx={{ color: 'red' }}
            >
              {params.row.time}
            </Typography> */}
          </Stack>
        </Box>
      ),
    },
  ];

  const columnsOverdueAssigned: GridColDef[] = [
    {
      field: 'task',
      headerName: 'Task Title',
      width: 180,
      resizable: false,
      display: 'flex',
      renderCell: (params: any) => (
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
          <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
        </Box>
      ),
    },
    {
      field: 'assignee',
      headerName: 'Assignee(s)',
      minWidth: 160,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {params.value.length > 1 ? (
            <AvatarGroup
              max={3}
              sx={{
                '& .MuiAvatarGroup-avatar': {
                  height: 25,
                  width: 25,
                },
              }}
            >
              {params.value.map((user: any, index: number) => {
                return (
                  <>
                    <Tooltip title={user.name}>
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
                        }}
                        {...stringAvatar(user.name)}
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
                        {...stringAvatar(user.name)}
                      />
                      {user.name}
                    </Stack>
                  </Box>
                </>
              );
            })
          )}
        </>
      ),
    },
    {
      field: 'date',
      type: 'string',
      headerName: 'Actual Date',
      width: 140,
      resizable: true,
      display: 'flex',
      renderCell: (params: any) => (
        <Box>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            gap={0.5}
          >
            {formatCustomCompleteDate(params.value, storedDateFormat)}
            <Typography
              variant="body2"
              sx={{ color: 'red' }}
            >
              {params.row.time}
            </Typography>
          </Stack>
        </Box>
      ),
    },
  ];

  const columnsDrawer: GridColDef[] = [
    {
      field: 'taskId',
      headerName: 'Task ID',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
    },
    {
      field: 'date',
      headerName: 'Assigned Date',
      type: 'date',
      minWidth: 160,
      flex: 0.5,
      editable: true,
      display: 'flex',
      valueGetter: (params: any) => new Date(params.row.date), // Convert string to Date object
      renderEditCell: (params) => (
        <TextField
          type="date"
          fullWidth
          value={formatDateForInput(params.value)}
          onChange={(e) => handleDateChange(e, params)}
        />
      ),
    },
  ];

  const tabsContent: TabContent[] = [
    {
      label: 'Unassigned',
      gridData: {
        rows: UnAssigned,
        columns: columnsUnAssigned,
        CheckBoxes: true,
        isRowSelected: rowSelectionModelUnassigned,
        onRowSelectionModelChange: (newRowSelectionModel) => {
          newRowSelectionModel.length > 0
            ? setRowSelectionModelUnassigned(true)
            : setRowSelectionModelUnassigned(false);
        },
      },
      actionButtons: [
        {
          type: 'menu',
          label: 'Actions',
          onClick: handleActionBtn,
          endIcon: (
            <SvgIcon>
              <FontAwesomeIcon icon={faAngleDown} />
            </SvgIcon>
          ),
          color: 'inherit',
          menuItems: [{ label: 'Bulk Update', onClick: () => console.log('Bulk Update clicked') }],
        },
      ],
      count: UnAssigned.length,
    },
    {
      label: 'Pending Approval',
      gridData: {
        rows: PendingApproval,
        columns: columnsPending,
        CheckBoxes: true,
        isRowSelected: rowSelectionModelPendingApproval,
        onRowSelectionModelChange: (newRowSelectionModel) => {
          newRowSelectionModel.length > 0
            ? setRowSelectionModelPendingApproval(true)
            : setRowSelectionModelPendingApproval(false);
        },
      },
      actionButtons: [
        {
          type: 'simple',
          label: 'Approve',
          onClick: () => {
            console.log('Approve');
          },
          color: 'primary',
        },
        {
          type: 'menu',
          label: 'Actions',
          onClick: handleActionBtn,
          endIcon: (
            <SvgIcon>
              <FontAwesomeIcon icon={faAngleDown} />
            </SvgIcon>
          ),
          color: 'inherit',
          menuItems: [{ label: 'Bulk Update', onClick: () => console.log('Bulk Update clicked') }],
        },
      ],
      count: PendingApproval.length,
    },
  ];

  useEffect(() => {
    const initialColors = locationInformation.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Tasks"
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, locationInformation]);

  return (
    <>
      <Stack
        mt={2}
        pb={2}
      >
        <Grid
          container
          columnSpacing={2}
          rowSpacing={0}
        >
          <Grid
            xs={12}
            md={6}
            lg={4}
            xl={3}
            item
          >
            <Card>
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{ p: 3 }}
              >
                <Stack
                  spacing={1}
                  sx={{ flexGrow: 1 }}
                >
                  <Typography
                    color="text.secondary"
                    variant="overline"
                  >
                    Task upcoming
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">133</Typography>
                    <SeverityPill
                      color="success"
                      sx={{ backgroundColor: 'success.light', color: 'primary.contrastText' }}
                    >
                      This Week
                    </SeverityPill>
                  </Stack>
                </Stack>
                <Avatar
                  sx={{
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    height: 48,
                    width: 48,
                  }}
                >
                  <SvgIcon>
                    <FontAwesomeIcon icon={faFile} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card>
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={4}
            xl={3}
            item
          >
            <Card>
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{ p: 3 }}
              >
                <Stack
                  spacing={1}
                  sx={{ flexGrow: 1 }}
                >
                  <Typography
                    color="text.secondary"
                    variant="overline"
                  >
                    tasks overdue
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">12</Typography>
                    <SeverityPill
                      color="error"
                      sx={{ backgroundColor: 'error.main', color: 'primary.contrastText' }}
                    >
                      Last Month
                    </SeverityPill>
                  </Stack>
                </Stack>
                <Avatar
                  sx={{
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    height: 48,
                    width: 48,
                  }}
                >
                  <SvgIcon>
                    <FontAwesomeIcon icon={faClock} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card>
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={4}
            xl={3}
            item
          >
            <Card>
              <Stack
                spacing={1}
                sx={{ p: 3 }}
              >
                <Typography
                  color="text.secondary"
                  variant="overline"
                >
                  Tasks Progress
                </Typography>
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={1}
                >
                  <Typography variant="h5">34%</Typography>
                  <LinearProgress
                    color="primary"
                    sx={{ flexGrow: 1 }}
                    value={34}
                    variant="determinate"
                  />
                </Stack>
              </Stack>
            </Card>
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={4}
            xl={3}
            item
          >
            <Card
              sx={{
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
              }}
            >
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{ p: 3 }}
              >
                <Stack
                  spacing={1}
                  sx={{ flexGrow: 1 }}
                >
                  <Typography
                    color="inherit"
                    variant="overline"
                  >
                    Task Completed
                  </Typography>
                  <Typography
                    color="inherit"
                    variant="h5"
                  >
                    278
                  </Typography>
                </Stack>
                <Avatar
                  sx={{
                    backgroundColor: 'primary.contrastText',
                    color: 'primary.main',
                    height: 48,
                    width: 48,
                  }}
                >
                  <SvgIcon>
                    <FontAwesomeIcon icon={faCheck} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Stack>

      <Stack
        direction="column"
        spacing={2}
      >
        <Stack
          direction="row"
          spacing={2}
        >
          <Card
            sx={{
              height: 'auto',
              width: '100%',
              position: 'relative',
            }}
          >
            <CardContent
              sx={{
                '&.MuiCardContent-root': {
                  padding: '0px',
                },
              }}
            >
              <Grid container>
                <Grid
                  xl={12}
                  lg={12}
                >
                  <Stack
                    flexGrow={1}
                    justifyContent="space-between"
                    direction="row"
                    alignItems="center"
                    p={3}
                    pb={1}
                  >
                    <Typography variant="h6">Tasks</Typography>
                    {taskValue == 0 ? (
                      <>
                        <Button
                          color="inherit"
                          variant="outlined"
                          size="small"
                          disabled={!rowSelectionModelUnassigned}
                          onClick={handleActionBtn}
                          endIcon={
                            <SvgIcon>
                              <FontAwesomeIcon icon={faAngleDown} />
                            </SvgIcon>
                          }
                        >
                          Actions
                        </Button>
                        <Menu
                          anchorEl={anchorActionMenu}
                          open={openActionMenu}
                          onClose={handleClose}
                          sx={{
                            '& .MuiMenu-paper': {
                              minWidth: '130px',
                            },
                          }}
                        >
                          <MenuItem
                            onClick={() => {
                              editDrawerOpen();
                              handleClose();
                            }}
                          >
                            Bulk Update
                          </MenuItem>
                        </Menu>
                      </>
                    ) : (
                      <>
                        <Stack
                          gap={2}
                          flexDirection="row"
                          alignItems="flex-start"
                        >
                          <Button
                            color="primary"
                            variant="outlined"
                            size="small"
                            disabled={!rowSelectionModelPendingApproval}
                          >
                            Approve
                          </Button>
                          <Button
                            color="inherit"
                            variant="outlined"
                            size="small"
                            disabled={!rowSelectionModelPendingApproval}
                            onClick={handleActionBtn}
                            endIcon={
                              <SvgIcon>
                                <FontAwesomeIcon icon={faAngleDown} />
                              </SvgIcon>
                            }
                          >
                            Actions
                          </Button>
                          <Menu
                            anchorEl={anchorActionMenu}
                            open={openActionMenu}
                            onClose={handleClose}
                            sx={{
                              '& .MuiMenu-paper': {
                                minWidth: '130px',
                              },
                            }}
                          >
                            <MenuItem
                              onClick={() => {
                                editDrawerOpen();
                                handleClose();
                              }}
                            >
                              Bulk Update
                            </MenuItem>
                          </Menu>
                        </Stack>
                      </>
                    )}
                  </Stack>
                  <Box
                    sx={{
                      borderBottom: 1,
                      borderColor: 'divider',
                      px: 3,
                      marginBottom: '-8px !important',
                    }}
                  >
                    <Tabs
                      value={taskValue}
                      onChange={TaskTabChange}
                      aria-label="basic tabs example"
                      sx={{
                        '& .Mui-selected .MuiStack-root .MuiAvatar-root': {
                          backgroundColor: 'primary.main',
                          color: 'common.white',
                        },
                      }}
                    >
                      <Tab
                        label={
                          <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                          >
                            Unassigned
                            <Avatar sx={{ width: '18px', height: '18px', fontSize: '12px' }}>
                              {UnAssigned.length}
                            </Avatar>
                          </Stack>
                        }
                        {...TaskTabProps(0)}
                      />
                      <Tab
                        label={
                          <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                          >
                            Pending Approval
                            <Avatar
                              sx={{
                                width: '18px',
                                height: '18px',
                                fontSize: '12px',
                                lineHeight: '18px',
                              }}
                            >
                              {PendingApproval.length}
                            </Avatar>
                          </Stack>
                        }
                        {...TaskTabProps(2)}
                      />
                    </Tabs>
                  </Box>

                  <TaskTabPanel
                    value={taskValue}
                    index={0}
                  >
                    {UnAssigned.length === 0 && <p>No item found</p>}
                    <div style={{ height: 'calc(100vh - 382px)' }}>
                      <StyledDataGrid
                        rows={UnAssigned}
                        columns={columnsUnAssigned}
                        sx={dataGridStylesSummaryView}
                        density="standard"
                        pagination={false}
                        disableVirtualization
                        getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                        checkboxSelection
                        hideFooterRowCount
                        hideFooter
                        hideFooterSelectedRowCount
                        disableRowSelectionOnClick
                        disableAggregation
                        disableRowGrouping
                        disableColumnMenu
                        slots={{
                          noRowsOverlay: CustomNoRowsOverlay,
                          noResultsOverlay: CustomNoResultOverlay,
                        }}
                        slotProps={{
                          columnsPanel: {
                            sx: {
                              [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                {
                                  display: 'none',
                                },
                            },
                          },
                        }}
                        onRowSelectionModelChange={(newRowSelectionModel) => {
                          {
                            newRowSelectionModel.length > 0
                              ? setRowSelectionModelUnassigned(true)
                              : setRowSelectionModelUnassigned(false);
                          }
                        }}
                      />
                    </div>
                  </TaskTabPanel>
                  <TaskTabPanel
                    value={taskValue}
                    index={1}
                  >
                    {PendingApproval.length === 0 && <p>No item found</p>}
                    <div style={{ height: 'calc(100vh - 382px)' }}>
                      <StyledDataGrid
                        rows={PendingApproval}
                        columns={columnsPending}
                        sx={dataGridStylesSummaryView}
                        density="standard"
                        pagination={false}
                        disableVirtualization
                        getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                        checkboxSelection
                        hideFooterRowCount
                        hideFooter
                        hideFooterSelectedRowCount
                        disableRowSelectionOnClick
                        disableAggregation
                        disableRowGrouping
                        disableColumnMenu
                        slots={{
                          noRowsOverlay: CustomNoRowsOverlay,
                          noResultsOverlay: CustomNoResultOverlay,
                        }}
                        slotProps={{
                          columnsPanel: {
                            sx: {
                              [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                {
                                  display: 'none',
                                },
                            },
                          },
                        }}
                        onRowSelectionModelChange={(newRowSelectionModel) => {
                          {
                            newRowSelectionModel.length > 0
                              ? setRowSelectionModelPendingApproval(true)
                              : setRowSelectionModelPendingApproval(false);
                          }
                        }}
                      />
                    </div>
                  </TaskTabPanel>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
          <Card
            sx={{
              height: 'auto',
              width: '100%',
              position: 'relative',
            }}
          >
            <CardContent
              sx={{
                '&.MuiCardContent-root': {
                  padding: '0px',
                },
              }}
            >
              <Grid container>
                <Grid
                  xl={12}
                  lg={12}
                >
                  <Stack
                    flexGrow={1}
                    justifyContent="space-between"
                    direction="row"
                    alignItems="center"
                    p={3}
                    pb={1}
                  >
                    <Typography variant="h6">To Do & Reminders</Typography>
                    {assignedTaskValue == 0 ? (
                      <>
                        <Button
                          color="inherit"
                          variant="outlined"
                          size="small"
                          disabled={!rowSelectionModelUpcoming}
                          onClick={handleActionBtn}
                          endIcon={
                            <SvgIcon>
                              <FontAwesomeIcon icon={faAngleDown} />
                            </SvgIcon>
                          }
                        >
                          Actions
                        </Button>
                        <Menu
                          anchorEl={anchorActionMenu}
                          open={openActionMenu}
                          onClose={handleClose}
                          sx={{
                            '& .MuiMenu-paper': {
                              minWidth: '130px',
                            },
                          }}
                        >
                          <MenuItem
                            onClick={() => {
                              editDrawerOpen();
                              handleClose();
                            }}
                          >
                            Bulk Update
                          </MenuItem>
                        </Menu>
                      </>
                    ) : (
                      <>
                        <Button
                          color="inherit"
                          variant="outlined"
                          size="small"
                          disabled={!rowSelectionModelOverdue}
                          onClick={handleActionBtn}
                          endIcon={
                            <SvgIcon>
                              <FontAwesomeIcon icon={faAngleDown} />
                            </SvgIcon>
                          }
                        >
                          Actions
                        </Button>
                        <Menu
                          anchorEl={anchorActionMenu}
                          open={openActionMenu}
                          onClose={handleClose}
                          sx={{
                            '& .MuiMenu-paper': {
                              minWidth: '130px',
                            },
                          }}
                        >
                          <MenuItem
                            onClick={() => {
                              editDrawerOpen();
                              handleClose();
                            }}
                          >
                            Bulk Update
                          </MenuItem>
                        </Menu>
                      </>
                    )}
                  </Stack>
                  <Box
                    sx={{
                      borderBottom: 1,
                      borderColor: 'divider',
                      px: 3,
                      marginBottom: '-8px !important',
                    }}
                  >
                    <Tabs
                      value={assignedTaskValue}
                      onChange={AssignedTaskTabChange}
                      aria-label="basic tabs example"
                      sx={{
                        '& .Mui-selected .MuiStack-root .MuiAvatar-root': {
                          backgroundColor: 'primary.main',
                          color: 'common.white',
                        },
                      }}
                    >
                      <Tab
                        label={
                          <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                          >
                            To Do&apos;s
                            <Avatar sx={{ width: '18px', height: '18px', fontSize: '12px' }}>
                              {UpcomingAssigned.length}
                            </Avatar>
                          </Stack>
                        }
                        {...AssignedTaskTabProps(0)}
                      />
                      <Tab
                        label={
                          <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                          >
                            Reminders
                            <Avatar sx={{ width: '18px', height: '18px', fontSize: '12px' }}>
                              {OverdueAssigned.length}
                            </Avatar>
                          </Stack>
                        }
                        {...AssignedTaskTabProps(1)}
                      />
                    </Tabs>
                  </Box>
                  <TaskTabPanel
                    value={assignedTaskValue}
                    index={0}
                  >
                    {UpcomingAssigned.length === 0 && <p>No item found</p>}
                    <div style={{ height: 'calc(100vh - 382px)' }}>
                      <StyledDataGrid
                        rows={UpcomingAssigned}
                        columns={columnsAssigned}
                        sx={dataGridStylesSummaryView}
                        density="standard"
                        pagination={false}
                        disableVirtualization
                        getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                        checkboxSelection
                        hideFooterRowCount
                        hideFooter
                        hideFooterSelectedRowCount
                        disableRowSelectionOnClick
                        disableAggregation
                        disableRowGrouping
                        disableColumnMenu
                        slots={{
                          noRowsOverlay: CustomNoRowsOverlay,
                          noResultsOverlay: CustomNoResultOverlay,
                        }}
                        slotProps={{
                          columnsPanel: {
                            sx: {
                              [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                {
                                  display: 'none',
                                },
                            },
                          },
                        }}
                        onRowSelectionModelChange={(newRowSelectionModel) => {
                          {
                            newRowSelectionModel.length > 0
                              ? setRowSelectionModelUpcoming(true)
                              : setRowSelectionModelUpcoming(false);
                          }
                        }}
                      />
                    </div>
                  </TaskTabPanel>
                  <TaskTabPanel
                    value={assignedTaskValue}
                    index={1}
                  >
                    {OverdueAssigned.length === 0 && <p>No item found</p>}
                    <div style={{ height: 'calc(100vh - 382px)' }}>
                      <StyledDataGrid
                        rows={OverdueAssigned}
                        columns={columnsOverdueAssigned}
                        sx={dataGridStylesSummaryView}
                        density="standard"
                        pagination={false}
                        disableVirtualization
                        getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                        checkboxSelection
                        hideFooterRowCount
                        hideFooter
                        hideFooterSelectedRowCount
                        disableRowSelectionOnClick
                        disableAggregation
                        disableRowGrouping
                        disableColumnMenu
                        slots={{
                          noRowsOverlay: CustomNoRowsOverlay,
                          noResultsOverlay: CustomNoResultOverlay,
                        }}
                        slotProps={{
                          columnsPanel: {
                            sx: {
                              [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                {
                                  display: 'none',
                                },
                            },
                          },
                        }}
                        onRowSelectionModelChange={(newRowSelectionModel) => {
                          {
                            newRowSelectionModel.length > 0
                              ? setRowSelectionModelOverdue(true)
                              : setRowSelectionModelOverdue(false);
                          }
                        }}
                      />
                    </div>
                  </TaskTabPanel>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      </Stack>

      <TaskDetailsDrawer
        onClose={TaskDetailsDialog.handleClose}
        open={TaskDetailsDialog.open}
      />

      <CustomDrawer
        isOpen={openEditDrawer}
        onClose={editDrawerClose}
        title={'Locations'}
        subTitle={'Bulk Update'}
        fullWidthDrawer={true}
        contentPadding={0}
        actionButton={
          <>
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
                editDrawerClose();
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                editDrawerClose();
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
        content={
          <div style={{ maxHeight: 'calc(100vh - 40px)' }}>
            <StyledDataGrid
              rows={BulkUpdate}
              columns={columnsDrawer}
              density="standard"
              sx={dataGridStylesDrawerFullpage}
              pagination={showPaginationBulkUpdate}
              getRowClassName={(params) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100]}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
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
                  showCustomMenuButton: false,
                  showEllipsisMenuButton: false,
                  showEllipsisButton: false,
                  showCustomMenuButtonOnClick: false,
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
              //       showCustomMenuButton={false}
              //       showEllipsisMenuButton={false}
              //       showEllipsisButton={false}
              //       showCustomMenuButtonOnClick={false}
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
        }
      />
    </>
  );
};

export default Page;
