'use client';

import React, { ElementRef, useEffect, useState } from 'react';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { useDialog } from 'src/hooks/use-dialog';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { paths } from 'src/paths';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { PieChart } from '@mui/x-charts/PieChart';
import CircleIcon from '@mui/icons-material/Circle';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { Chart } from 'src/components/chart';
import { AnalyticsDonutChart } from 'src/sections/dashboard/analytics/analytics-donut-chart';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import {
  Avatar,
  AvatarGroup,
  Tooltip,
  Badge,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Link,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  SvgIcon,
  Tab,
  Tabs,
  Typography,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableRow,
} from '@mui/material';
import { faAngleDown, faCheck, faEllipsisStrokeVertical } from '@fortawesome/pro-light-svg-icons';
import { faClipboardList, faLocationDot } from '@fortawesome/pro-regular-svg-icons';
import { TaskDetailsDrawer } from 'src/sections/dashboard/locations/task-details-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { SeverityPill } from 'src/components/severity-pill';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import {
  dataGridStylesDrawerFullpage,
  dataGridStylesSummaryView,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef } from '@mui/x-data-grid-pro';
import ProjectCompletion from '../../create-project/use-template/project-completion/project-completion';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

interface TaskTabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

interface TodoTabPanelProps {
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

function TodoTabPanel(props: TodoTabPanelProps) {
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

function TodoTabProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const Page = () => {
  const [pendingApproval, setPendingApproval] = React.useState([
    {
      id: 1,
      Task: 'Power Walk',
      LocationID: 'ALU160',
      Assignee: [
        {
          name: 'Olivia Diley',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 2,
      Task: 'Power Installation',
      LocationID: 'EDM188',
      Assignee: [
        {
          name: 'Brooklyn Simmons',
        },
        {
          name: 'Simon Pearl',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 3,
      Task: 'Power Design',
      LocationID: 'EDM188',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 4,
      Task: 'Power Walk',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Brooklyn Simmons',
        },
        {
          name: 'Simon Pearl',
        },
        {
          name: 'Jane Cooper',
        },
      ],
      Date: new Date('5/2/2024'),
    },
  ]);

  const DueThisWeek = [
    {
      id: 1,
      Task: 'RAD Center Information',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('4/4/2024'),
    },
    {
      id: 2,
      Task: 'RFDS',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 3,
      Task: 'Power Closeout',
      LocationID: 'ALU169',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      Date: new Date('5/2/2024'),
    },
  ];

  const Overdue = [
    {
      id: 1,
      Task: 'RAD Center Information',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('4/4/2024'),
    },
    {
      id: 2,
      Task: 'RFDS',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 3,
      Task: 'Power Closeout',
      LocationID: 'ALU169',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      Date: new Date('5/2/2024'),
    },
  ];

  const ThisWeek = [
    {
      id: 1,
      Task: 'RAD Center Information',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('4/4/2024'),
    },
    {
      id: 2,
      Task: 'RFDS',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 3,
      Task: 'Power Closeout',
      LocationID: 'ALU169',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 4,
      Task: 'Power Design',
      LocationID: 'EDM188',
      Assignee: [
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 5,
      Task: 'Power Walk',
      LocationID: 'ALU169',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 6,
      Task: 'Power Installation',
      LocationID: 'ALU159',
      Assignee: [
        {
          name: 'Sarah Paul',
        },
        {
          name: 'Matt David',
        },
      ],
      Date: new Date('5/2/2024'),
    },
    {
      id: 7,
      Task: 'Power Design',
      LocationID: 'ALU169',
      Assignee: [
        {
          name: 'Tim Matthews',
        },
        {
          name: 'Ross Doug',
        },
        {
          name: 'Laura Scott',
        },
      ],
      Date: new Date('5/2/2024'),
    },
  ];

  const Reminder = [
    {
      id: 1,
      title: 'Check server uptime and performance metrics',
      dueDate: 'Tomorrow',
      pastHrs: '',
    },
    {
      id: 2,
      title: 'Review customer feedback and support tickets',
      dueDate: 'Tomorrow',
      pastHrs: '',
    },
    {
      id: 3,
      title: 'Test new feature releases',
      dueDate: 'Friday',
      pastHrs: '',
    },
    {
      id: 4,
      title: 'Conduct usability testing to identify areas for user experience enhancements',
      dueDate: 'Feb 5',
      pastHrs: '',
    },
    {
      id: 5,
      title: 'Collaborate with the development team to prioritize and address bugs',
      dueDate: 'Jan 12',
      pastHrs: '3d',
    },
    {
      id: 6,
      title: 'Draft an agenda for the next departmental meeting',
      dueDate: 'Jan 7',
      pastHrs: '5d',
    },
  ];

  const ProjectInformation = [
    {
      id: 0,
      title: 'Project Name',
      credential: '5G RAN Deployment',
    },
    {
      id: 1,
      title: 'Type',
      credential: 'Deployment',
    },
    {
      id: 2,
      title: 'Project Plan',
      credential: '5G Deployment',
    },
    {
      id: 3,
      title: 'Project Owner',
      credential: 'Olivia Diley',
    },
    {
      id: 4,
      title: 'Start Date',
      credential: 'February 1, 2024',
    },
    {
      id: 5,
      title: 'End Date',
      credential: 'December 6, 2024',
    },
    {
      id: 6,
      title: 'Technology',
      credential: '5G',
    },
    {
      id: 7,
      title: 'Status',
      credential: 'In Progress',
    },
    {
      id: 8,
      title: 'Description',
      credential:
        'Seamlessly deploy 5G Radio Access Network infrastructure with comprehensive project management solution',
    },
  ];

  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const macSize = useMediaQuery(theme.breakpoints.down(1600));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();

  const [taskValue, settaskValue] = React.useState(0);
  const [todoValue, settodoValue] = React.useState(0);

  const [anchorTaskMenu, setAnchorTaskMenu] = React.useState<null | HTMLElement>(null);
  const openTaskMenu = Boolean(anchorTaskMenu);

  const [anchorActionMenu, setAnchorActionMenu] = React.useState<null | HTMLElement>(null);
  const openActionMenu = Boolean(anchorActionMenu);

  const [isSwitch, setSwitch] = useState<boolean>(localStorage.getItem('Switch') === 'true');
  const [isSummary, setSummary] = useState<boolean>(isSwitch ? true : false);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';

  const [rowSelectionModelUpcomingList, setRowSelectionModelUpcomingList] =
    React.useState<boolean>(false);

  const [rowSelectionModelOverdueList, setRowSelectionModelOverdueList] =
    React.useState<boolean>(false);

  const [rowSelectionModelCompletedList, setRowSelectionModelCompletedList] =
    React.useState<boolean>(false);

  const [rowSelectionModelTodo, setRowSelectionModelTodo] = React.useState<boolean>(false);

  const [rowSelectionModelReminder, setRowSelectionModelReminder] = React.useState<boolean>(false);

  const [anchorEditBtn, setAnchorEditBtn] = React.useState<null | HTMLElement>(null);
  const openEditMenu = Boolean(anchorEditBtn);
  const handleEditClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEditBtn(event.currentTarget);
  };

  const TodoTabChange = (event: React.SyntheticEvent, todoValue: number) => {
    settodoValue(todoValue);
  };

  const handleTaskBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorTaskMenu(event.currentTarget);
  };

  const TaskTabChange = (event: React.SyntheticEvent, tabValue: number) => {
    settaskValue(tabValue);
  };

  const handleActionBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorActionMenu(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorTaskMenu(null);
    setAnchorActionMenu(null);
    setAnchorEditBtn(null);
  };

  const [taskTitle, settaskTitle] = React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  //Recently Checkbox

  const [selected, setSelected] = React.useState<readonly number[]>([]);

  const isSelected = (id: number) => selected.indexOf(id) !== -1;

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = pendingApproval.map((n) => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event: React.MouseEvent<unknown>, id: number) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  const columnsPendingApprovals: GridColDef[] = [
    {
      field: 'Task',
      headerName: 'Task',
      minWidth: 150,
      flex: 0.3,
      resizable: false,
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
                TASK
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
          )}
        </>
      ),
    },
    {
      field: 'LocationID',
      headerName: 'Location ID',
      minWidth: 150,
      flex: 0.3,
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
                LOCATION ID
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'Assignee',
      headerName: 'Assignee(s)',
      minWidth: 150,
      flex: 0.3,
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
                {'ASSIGNEE(S)'}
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
            <>
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={4}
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
                                avatarBackgroundColors.find((color) => color.id === index + 1)
                                  ?.color || '#FFFFFF',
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
          )}
        </>
      ),
    },
    {
      field: 'Date',
      type: 'string',
      headerName: 'Due Date',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                DUE DATE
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
              width={120}
            />
          ) : (
            <Box>
              <Stack
                direction="row"
                // justifyContent="center"
                // alignItems="center"
                gap={0.5}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
  ];

  const columnsDueThisWeek: GridColDef[] = [
    {
      field: 'Task',
      headerName: 'Task',
      minWidth: 150,
      flex: 0.3,
      resizable: false,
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
                TASK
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
          )}
        </>
      ),
    },
    {
      field: 'LocationID',
      headerName: 'Location ID',
      minWidth: 150,
      flex: 0.3,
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
                LOCATION ID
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'Assignee',
      headerName: 'Assignee(s)',
      minWidth: 150,
      flex: 0.3,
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
                {'ASSIGNEE(S)'}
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
            <>
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={4}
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
                                avatarBackgroundColors.find((color) => color.id === index + 1)
                                  ?.color || '#FFFFFF',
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
          )}
        </>
      ),
    },
    {
      field: 'Date',
      type: 'string',
      headerName: 'Start Date',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                START DATE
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
              width={120}
            />
          ) : (
            <Box>
              <Stack
                direction="row"
                // justifyContent="center"
                // alignItems="center"
                gap={0.5}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
  ];

  // const columnsCompletedList: GridColDef[] = [
  //   {
  //     field: 'title',
  //     headerName: 'Task ID',
  //     width: 400,
  //     resizable: false,
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={160}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //             >
  //               Task ID
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderCell: (params: any) => (
  //       <>
  //         {loading ? (
  //           <Skeleton
  //             animation="wave"
  //             variant="rounded"
  //             width={160}
  //           />
  //         ) : (
  //           <Box
  //             sx={{
  //               '& a': {
  //                 color: 'text.primary',
  //                 textDecoration: 'none',
  //                 fontWeight: '500',
  //                 '&:hover': {
  //                   textDecoration: 'underline',
  //                   cursor: 'pointer',
  //                 },
  //               },
  //             }}
  //           >
  //             <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
  //           </Box>
  //         )}
  //       </>
  //     ),
  //   },
  //   {
  //     field: 'dueDate',
  //     type: 'string',
  //     headerName: 'Created Date',
  //     width: 140,
  //     resizable: true,
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={120}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //             >
  //               Created Date
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderCell: (params: any) => (
  //       <>
  //         {loading ? (
  //           <Skeleton
  //             animation="wave"
  //             variant="rounded"
  //             width={120}
  //           />
  //         ) : (
  //           <Box>
  //             <Stack
  //               direction="row"
  //               justifyContent="center"
  //               alignItems="center"
  //               gap={0.5}
  //               sx={{ color: 'error.main' }}
  //             >
  //               {params.value} {params.row.pastHrs}
  //             </Stack>
  //           </Box>
  //         )}
  //       </>
  //     ),
  //   },
  // ];

  const columnsOverdue: GridColDef[] = [
    {
      field: 'Task',
      headerName: 'Task',
      minWidth: 150,
      flex: 0.3,
      resizable: false,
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
                TASK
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
          )}
        </>
      ),
    },
    {
      field: 'LocationID',
      headerName: 'Location ID',
      minWidth: 150,
      flex: 0.3,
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
                LOCATION ID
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'Assignee',
      headerName: 'Assignee(s)',
      minWidth: 150,
      flex: 0.3,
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
                {'ASSIGNEE(S)'}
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
            <>
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={4}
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
                                avatarBackgroundColors.find((color) => color.id === index + 1)
                                  ?.color || '#FFFFFF',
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
          )}
        </>
      ),
    },
    {
      field: 'Date',
      type: 'string',
      headerName: 'Due Date',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                DUE DATE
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
              width={120}
            />
          ) : (
            <Box>
              <Stack
                direction="row"
                // justifyContent="center"
                // alignItems="center"
                gap={0.5}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
  ];

  const columnsThisWeek: GridColDef[] = [
    {
      field: 'Task',
      headerName: 'Task',
      minWidth: 150,
      flex: 0.3,
      resizable: false,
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
                TASK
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
          )}
        </>
      ),
    },
    {
      field: 'LocationID',
      headerName: 'Location ID',
      minWidth: 150,
      flex: 0.3,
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
                LOCATION ID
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'Assignee',
      headerName: 'Assignee(s)',
      minWidth: 150,
      flex: 0.3,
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
                {'ASSIGNEE(S)'}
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
            <>
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={4}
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
                                avatarBackgroundColors.find((color) => color.id === index + 1)
                                  ?.color || '#FFFFFF',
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
          )}
        </>
      ),
    },
    {
      field: 'Date',
      type: 'string',
      headerName: 'Due Date',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                DUE DATE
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
              width={120}
            />
          ) : (
            <Box>
              <Stack
                direction="row"
                // justifyContent="center"
                // alignItems="center"
                gap={0.5}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
  ];

  //Todo Checkbox

  const [selectedToDo, setSelectedToDo] = React.useState<readonly number[]>([]);

  const isSelectedToDo = (id: number) => selectedToDo.indexOf(id) !== -1;

  const handleTodoSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = ThisWeek.map((n) => n.id);
      setSelectedToDo(newSelected);
      return;
    }
    setSelectedToDo([]);
  };

  const handleTodoClick = (event: React.MouseEvent<unknown>, id: number) => {
    const selectedIndex = selectedToDo.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedToDo, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedToDo.slice(1));
    } else if (selectedIndex === selectedToDo.length - 1) {
      newSelected = newSelected.concat(selectedToDo.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedToDo.slice(0, selectedIndex),
        selectedToDo.slice(selectedIndex + 1)
      );
    }
    setSelectedToDo(newSelected);
  };

  useEffect(() => {
    const initialColors = pendingApproval.map((task, index) => ({
      id: task.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    const handleStorageChange = () => {
      const newSwitchState = localStorage.getItem('Switch') === 'true';
      setSwitch(newSwitchState);
    };
    window.addEventListener('storage', handleStorageChange);
    // return () => window.removeEventListener('storage', handleStorageChange);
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
  }, [isMounted, setComponent, setSwitch, isSwitch, pendingApproval]);

  return (
    <>
      {(isSwitch === false || isSummary === false) && (
        <>
          <ProjectCompletion
            onSaveButtonClick={() => {
              setSwitch(true);
              setSummary(true);
              localStorage.setItem('Switch', 'true');
              localStorage.setItem('Summary', 'true');
            }}
            onDiscardButtonClick={() => {
              setSwitch(true);
              setSummary(true);
              localStorage.setItem('Switch', 'true');
              localStorage.setItem('Summary', 'true');
            }}
            onSkipButtonClick={() => {
              setSwitch(false);
              localStorage.setItem('Switch', 'true');
            }}
          />
        </>
      )}
      {(isSwitch === true || isSummary === true) && (
        <>
          <Stack pb={2}>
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
                item
              >
                <Card>
                  {loading ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      height={102}
                      width={390}
                    />
                  ) : (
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
                        <Stack
                          alignItems="right"
                          spacing={-0.5}
                        >
                          <Typography
                            color="text.secondary"
                            variant="overline"
                          >
                            TOTAL LOCATIONS
                          </Typography>

                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                          >
                            <Typography variant="h5">18</Typography>
                          </Stack>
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
                          <FontAwesomeIcon icon={faLocationDot} />
                        </SvgIcon>
                      </Avatar>
                    </Stack>
                  )}
                </Card>
              </Grid>
              <Grid
                xs={12}
                md={6}
                lg={3}
                xl={3}
                item
              >
                <Card>
                  {loading ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      height={102}
                      width={390}
                    />
                  ) : (
                    <Stack
                      alignItems="center"
                      direction="row"
                      height="102px"
                      pt={3}
                      pb={3}
                      pl={3}
                      pr={chartResponsive ? 3 : 3}
                    >
                      <Stack
                        spacing={1}
                        sx={{ flexGrow: 1 }}
                      >
                        <Stack
                          alignItems="right"
                          sx={{ width: 100 }}
                        >
                          <Typography
                            color="text.secondary"
                            variant="overline"
                          >
                            TASKS
                          </Typography>
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                          >
                            <Typography variant="h5">
                              {pendingApproval.length +
                                DueThisWeek.length +
                                Overdue.length +
                                ThisWeek.length}
                            </Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                      <AnalyticsDonutChart
                        chartSeries={[
                          DueThisWeek.length + Overdue.length,
                          pendingApproval.length,
                          ThisWeek.length,
                        ]}
                        labels={['Due', 'Pending', 'Completed']}
                        size={120}
                      />
                    </Stack>
                  )}
                </Card>
              </Grid>
              <Grid
                xs={12}
                md={6}
                lg={3}
                xl={3}
                item
              >
                <Card>
                  {loading ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      height={102}
                      width={390}
                    />
                  ) : (
                    <Stack
                      alignItems="center"
                      direction="row"
                      height="102px"
                      p={3}
                    >
                      <Stack
                        spacing={1}
                        sx={{ flexGrow: 1 }}
                      >
                        <Stack
                          alignItems="right"
                          sx={{ width: 100 }}
                        >
                          <Typography
                            color="text.secondary"
                            variant="overline"
                          >
                            WORKORDERS
                          </Typography>
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                          >
                            <Typography variant="h5">19</Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                      <AnalyticsDonutChart
                        chartSeries={[4, 6, 9]}
                        labels={['Paused', 'In Progress', 'Completed']}
                        size={120}
                      />
                    </Stack>
                  )}
                </Card>
              </Grid>
              <Grid
                xs={12}
                md={6}
                lg={3}
                xl={3}
                item
              >
                <Card>
                  {loading ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      height={102}
                      width={390}
                    />
                  ) : (
                    <Stack
                      spacing={1}
                      sx={{ px: 3, py: 2.25 }}
                    >
                      <Typography
                        color="text.secondary"
                        variant="overline"
                      >
                        Project Progress
                      </Typography>
                      <Stack
                        alignItems="center"
                        direction="row"
                        spacing={1}
                      >
                        <Typography variant="h5">55.56%</Typography>
                        <LinearProgress
                          color="primary"
                          sx={{ flexGrow: 1 }}
                          value={55.56}
                          variant="determinate"
                        />
                      </Stack>
                    </Stack>
                  )}
                </Card>
              </Grid>
              {/* <Grid
                xs={12}
                md={6}
                lg={3}
                xl={3}
                item
              >
                <Card sx={{ backgroundColor: loading ? undefined : 'primary.main' }}>
                  {loading ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      height={102}
                      width={390}
                    />
                  ) : (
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
                        <Stack
                          alignItems="right"
                          spacing={-0.5}
                        >
                          <Typography
                            color="white"
                            variant="overline"
                          >
                            TASK COMPLETED
                          </Typography>
                          <Typography
                            variant="h5"
                            color="white"
                          >
                            100
                          </Typography>
                        </Stack>
                      </Stack>
                      <Avatar
                        sx={{
                          backgroundColor: 'white',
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
                  )}
                </Card>
              </Grid> */}
            </Grid>
          </Stack>

          <Grid
            container
            spacing={2}
          >
            <Grid
              xs={12}
              md={6}
              lg={6}
              item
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
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        p={3}
                        pb={1}
                      >
                        <Typography variant="h6">
                          {loading ? (
                            <Skeleton
                              width={100}
                              height={30}
                            />
                          ) : taskTitle ? (
                            'Tasks'
                          ) : (
                            'My Task'
                          )}
                        </Typography>

                        <Stack
                          direction="row"
                          alignItems="center"
                        >
                          {loading ? (
                            <Skeleton
                              width={105}
                              height={45}
                            />
                          ) : (
                            <>
                              <Button
                                onClick={handleTaskBtn}
                                color="inherit"
                                size="small"
                                sx={{ mr: 1 }}
                                endIcon={
                                  <SvgIcon>
                                    <FontAwesomeIcon icon={faAngleDown} />
                                  </SvgIcon>
                                }
                              >
                                <span style={{ fontWeight: 400 }}>View By:</span>&nbsp;
                                {taskTitle ? 'All' : 'My Task'}
                              </Button>
                              <Menu
                                anchorEl={anchorTaskMenu}
                                open={openTaskMenu}
                                onClose={handleClose}
                                sx={{
                                  '& .MuiMenu-paper': {
                                    minWidth: '130px',
                                  },
                                }}
                              >
                                <MenuItem
                                  onClick={() => {
                                    handleClose();
                                    settaskTitle(false);
                                  }}
                                >
                                  My Task
                                </MenuItem>
                                <MenuItem
                                  onClick={() => {
                                    handleClose();
                                    settaskTitle(true);
                                  }}
                                >
                                  All
                                </MenuItem>
                              </Menu>
                            </>
                          )}
                          {taskValue == 0 ? (
                            <>
                              {loading ? (
                                <Skeleton
                                  width={105}
                                  height={45}
                                />
                              ) : (
                                <Button
                                  color="inherit"
                                  variant="outlined"
                                  size="small"
                                  disabled={!rowSelectionModelUpcomingList}
                                  onClick={handleActionBtn}
                                  endIcon={
                                    <SvgIcon>
                                      <FontAwesomeIcon icon={faAngleDown} />
                                    </SvgIcon>
                                  }
                                >
                                  Actions
                                </Button>
                              )}
                            </>
                          ) : taskValue == 1 ? (
                            <>
                              {loading ? (
                                <Skeleton
                                  width={105}
                                  height={45}
                                />
                              ) : (
                                <Button
                                  color="inherit"
                                  variant="outlined"
                                  size="small"
                                  disabled={!rowSelectionModelOverdueList}
                                  onClick={handleActionBtn}
                                  endIcon={
                                    <SvgIcon>
                                      <FontAwesomeIcon icon={faAngleDown} />
                                    </SvgIcon>
                                  }
                                >
                                  Actions
                                </Button>
                              )}
                            </>
                          ) : (
                            <>
                              {loading ? (
                                <Skeleton
                                  width={105}
                                  height={45}
                                />
                              ) : (
                                <Button
                                  color="inherit"
                                  variant="outlined"
                                  size="small"
                                  disabled={!rowSelectionModelCompletedList}
                                  onClick={handleActionBtn}
                                  endIcon={
                                    <SvgIcon>
                                      <FontAwesomeIcon icon={faAngleDown} />
                                    </SvgIcon>
                                  }
                                >
                                  Actions
                                </Button>
                              )}
                            </>
                          )}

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
                                handleClose();
                              }}
                            >
                              Mark As Completed
                            </MenuItem>
                          </Menu>
                        </Stack>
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
                                {loading ? (
                                  <Skeleton
                                    animation="wave"
                                    variant="rounded"
                                    width={90}
                                  />
                                ) : (
                                  'Pending Approval'
                                )}
                                {loading ? (
                                  <Skeleton
                                    animation="pulse"
                                    variant="rounded"
                                    width={20}
                                    height={20}
                                  />
                                ) : (
                                  <Avatar sx={{ width: '18px', height: '18px', fontSize: '12px' }}>
                                    {pendingApproval.length}
                                  </Avatar>
                                )}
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
                                {loading ? (
                                  <Skeleton
                                    animation="wave"
                                    variant="rounded"
                                    width={90}
                                  />
                                ) : (
                                  'Due This Week'
                                )}
                                {loading ? (
                                  <Skeleton
                                    animation="pulse"
                                    variant="rounded"
                                    width={20}
                                    height={20}
                                  />
                                ) : (
                                  <Avatar
                                    sx={{
                                      width: '18px',
                                      height: '18px',
                                      fontSize: '12px',
                                      lineHeight: '18px',
                                    }}
                                  >
                                    {DueThisWeek.length}
                                  </Avatar>
                                )}
                              </Stack>
                            }
                            {...TaskTabProps(1)}
                          />

                          {/* <Tab
                            label={
                              <Stack
                                direction="row"
                                gap={1}
                                alignItems="center"
                              >
                                {loading ? (
                                  <Skeleton
                                    animation="wave"
                                    variant="rounded"
                                    width={90}
                                  />
                                ) : (
                                  'Overdue'
                                )}
                                {loading ? (
                                  <Skeleton
                                    animation="pulse"
                                    variant="rounded"
                                    width={20}
                                    height={20}
                                  />
                                ) : (
                                  <Avatar
                                    sx={{
                                      width: '18px',
                                      height: '18px',
                                      fontSize: '12px',
                                      lineHeight: '18px',
                                    }}
                                  >
                                    {Overdue.length}
                                  </Avatar>
                                )}
                              </Stack>
                            }
                            {...TaskTabProps(2)}
                          />*/}
                        </Tabs>
                      </Box>

                      <TaskTabPanel
                        value={taskValue}
                        index={0}
                      >
                        {pendingApproval.length === 0 && <p>No item found</p>}
                        <div style={{ height: 'calc(100vh - 370px)' }}>
                          <StyledDataGrid
                            rows={pendingApproval}
                            columns={columnsPendingApprovals}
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
                                  ? setRowSelectionModelUpcomingList(true)
                                  : setRowSelectionModelUpcomingList(false);
                              }
                            }}
                          />
                        </div>
                        {/* <Button
                    variant="text"
                    onClick={() => {
                      router.push(paths.dashboard.locations.tasks.index);
                    }}
                    sx={{ mt: 1, ml: 2 }}
                  >
                    See more
                  </Button> */}
                      </TaskTabPanel>
                      <TaskTabPanel
                        value={taskValue}
                        index={1}
                      >
                        {DueThisWeek.length === 0 && <p>No item found</p>}
                        <div style={{ height: 'calc(100vh - 370px)', width: '100%' }}>
                          <StyledDataGrid
                            rows={DueThisWeek}
                            columns={columnsDueThisWeek}
                            sx={dataGridStylesSummaryView}
                            density="standard"
                            pagination={false}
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
                                  ? setRowSelectionModelOverdueList(true)
                                  : setRowSelectionModelOverdueList(false);
                              }
                            }}
                          />
                        </div>
                        {/* <Button
                    variant="text"
                    onClick={() => {
                      router.push(paths.dashboard.locations.tasks.index);
                    }}
                    sx={{ mt: 1, ml: 2 }}
                  >
                    See more
                  </Button> */}
                      </TaskTabPanel>
                      {/* <TaskTabPanel
                        value={taskValue}
                        index={2}
                      >
                        {Overdue.length === 0 && <p>No item found</p>}
                        <div style={{ height: 'calc(100vh - 370px)' }}>
                          <StyledDataGrid
                            rows={Overdue}
                            columns={columnsCompletedList}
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
                                  ? setRowSelectionModelCompletedList(true)
                                  : setRowSelectionModelCompletedList(false);
                              }
                            }}
                          />
                        </div>
                        <Button
                          variant="text"
                          onClick={() => {
                            router.push(paths.dashboard.locations.tasks.index);
                          }}
                          sx={{ mt: 1, ml: 2 }}
                        >
                          See more
                        </Button>
                      </TaskTabPanel> */}
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            <Grid
              xs={12}
              md={6}
              lg={6}
              item
            >
              {/* <Card>
                {loading ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    height="calc(100vh - 250px)"
                    width={795}
                  />
                ) : (
                  <>
                    <Stack
                      direction="row"
                      alignItems="center"
                      sx={{
                        marginTop: '0 !important',
                        p: 3,
                        pb: 0,
                      }}
                    >
                      <Typography
                        variant="h6"
                        color="text.primary"
                        textTransform="capitalize"
                        flexGrow={1}
                      >
                        Tasks I&#39;ve Assigned
                      </Typography>
                      <Button
                        color="inherit"
                        variant="outlined"
                        size="small"
                        disabled={selectedToDo.length > 0 ? false : true}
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
                        <MenuItem onClick={handleClose}>Mark As Completed</MenuItem>
                      </Menu>
                    </Stack>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}>
                      <Tabs
                        value={todoValue}
                        onChange={TodoTabChange}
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
                              Upcoming
                              <Avatar
                                sx={{
                                  width: '18px',
                                  height: '18px',
                                  fontSize: '12px',
                                  fontWeight: '400',
                                }}
                              >
                                {ToDo.length}
                              </Avatar>
                            </Stack>
                          }
                          {...TodoTabProps(0)}
                        />
                        <Tab
                          label={
                            <Stack
                              direction="row"
                              gap={1}
                              alignItems="center"
                            >
                              Overdue
                              <Avatar
                                sx={{
                                  width: '18px',
                                  height: '18px',
                                  fontSize: '12px',
                                  fontWeight: '400',
                                }}
                              >
                                {Reminder.length}
                              </Avatar>
                            </Stack>
                          }
                          {...TodoTabProps(1)}
                        />
                      </Tabs>
                    </Box>
                    <TodoTabPanel
                      value={todoValue}
                      index={0}
                    >
                      {ToDo.length === 0 && <p>No item found</p>}
                      <Scrollbar
                        sx={{
                          height: 'calc(100vh - 414px)',
                          width: '100%',
                        }}
                      >
                        <Table
                          sx={{
                            '& .MuiTableCell-body > *': {
                              display: 'inline-flex',
                            },
                          }}
                          size="small"
                          stickyHeader
                        >
                          <TableHead
                            sx={{
                              '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                                padding: '0 16px',
                              },
                            }}
                          >
                            <TableRow sx={{ pl: '0px' }}>
                              <TableCell sx={{ width: '70%' }}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  sx={{
                                    '& .MuiStack-root': {
                                      paddingLef: 0,
                                    },
                                  }}
                                >
                                  <Checkbox
                                    indeterminate={
                                      selectedToDo.length > 0 && selectedToDo.length < ToDo.length
                                    }
                                    checked={selectedToDo.length == ToDo.length}
                                    onChange={handleTodoSelectAllClick}
                                  />
                                  Title
                                </Stack>
                              </TableCell>
                              <TableCell sx={{ minWidth: '140px' }}>Created Date</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {ToDo.map((item, index) => {
                              const isItemSelected = isSelectedToDo(item.id);
                              return (
                                <TableRow key={index}>
                                  <TableCell>
                                    <Checkbox
                                      checked={isItemSelected}
                                      onClick={(event) => handleTodoClick(event, item.id)}
                                    />
                                    <Typography
                                      variant="subtitle2"
                                      onClick={TaskDetailsDialog.handleOpen}
                                      sx={{
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap',
                                        textOverflow: 'ellipsis',
                                        overflow: 'hidden',
                                        maxWidth: 'calc(100% - 40px)',
                                        display: 'inline-block !important',
                                        verticalAlign: 'middle',
                                      }}
                                    >
                                      {item.title}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Typography
                                      variant="body2"
                                      sx={{ fontWeight: 500 }}
                                    >
                                      {item.dueDate}
                                    </Typography>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </Scrollbar>
                      <Button sx={{ mt: 1, ml: 2 }}>See more</Button>
                    </TodoTabPanel>
                    <TodoTabPanel
                      value={todoValue}
                      index={1}
                    >
                      {Reminder.length === 0 && <p>No item found</p>}
                      <Scrollbar
                        sx={{
                          height: 'calc(100vh - 414px)',
                        }}
                      >
                        <Table
                          sx={{
                            '& .MuiTableCell-body > *': {
                              display: 'inline-flex',
                            },
                          }}
                          size="small"
                          stickyHeader
                        >
                          <TableHead
                            sx={{
                              '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                                padding: '0 16px',
                              },
                            }}
                          >
                            <TableRow sx={{ pl: '0px' }}>
                              <TableCell sx={{ width: '70%' }}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  sx={{
                                    '& .MuiStack-root': {
                                      paddingLef: 0,
                                    },
                                  }}
                                >
                                  <Checkbox />
                                  Title
                                </Stack>
                              </TableCell>
                              <TableCell sx={{ minWidth: '140px' }}>Due Date</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {Reminder.map((item, index) => {
                              return (
                                <TableRow key={index}>
                                  <TableCell>
                                    <Checkbox />
                                    <Typography
                                      variant="subtitle2"
                                      onClick={TaskDetailsDialog.handleOpen}
                                      sx={{
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap',
                                        textOverflow: 'ellipsis',
                                        overflow: 'hidden',
                                        maxWidth: 'calc(100% - 40px)',
                                        display: 'inline-block !important',
                                        verticalAlign: 'middle',
                                      }}
                                    >
                                      {item.title}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        fontWeight: 500,
                                        color: item.pastHrs != '' ? 'error.main' : 'inherit',
                                      }}
                                    >
                                      {item.dueDate} {item.pastHrs}
                                    </Typography>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </Scrollbar>
                      <Button sx={{ mt: 1, ml: 2 }}>See more</Button>
                    </TodoTabPanel>
                  </>
                )}
              </Card> */}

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
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        p={3}
                        pb={1}
                      >
                        <Typography variant="h6">
                          {loading ? (
                            <Skeleton
                              width={100}
                              height={30}
                            />
                          ) : (
                            "Tasks I've Assigned"
                          )}
                        </Typography>

                        <Stack
                          direction="row"
                          alignItems="center"
                        >
                          {todoValue == 0 ? (
                            <>
                              {loading ? (
                                <Skeleton
                                  width={105}
                                  height={45}
                                />
                              ) : (
                                <Button
                                  color="inherit"
                                  variant="outlined"
                                  size="small"
                                  disabled={!rowSelectionModelTodo}
                                  onClick={handleActionBtn}
                                  endIcon={
                                    <SvgIcon>
                                      <FontAwesomeIcon icon={faAngleDown} />
                                    </SvgIcon>
                                  }
                                >
                                  Actions
                                </Button>
                              )}
                            </>
                          ) : (
                            <>
                              {loading ? (
                                <Skeleton
                                  width={105}
                                  height={45}
                                />
                              ) : (
                                <Button
                                  color="inherit"
                                  variant="outlined"
                                  size="small"
                                  disabled={!rowSelectionModelReminder}
                                  onClick={handleActionBtn}
                                  endIcon={
                                    <SvgIcon>
                                      <FontAwesomeIcon icon={faAngleDown} />
                                    </SvgIcon>
                                  }
                                >
                                  Actions
                                </Button>
                              )}
                            </>
                          )}
                        </Stack>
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
                          value={todoValue}
                          onChange={TodoTabChange}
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
                                {loading ? (
                                  <Skeleton
                                    animation="wave"
                                    variant="rounded"
                                    width={90}
                                  />
                                ) : (
                                  'Overdue'
                                )}
                                {loading ? (
                                  <Skeleton
                                    animation="pulse"
                                    variant="rounded"
                                    width={20}
                                    height={20}
                                  />
                                ) : (
                                  <Avatar sx={{ width: '18px', height: '18px', fontSize: '12px' }}>
                                    {Overdue.length}
                                  </Avatar>
                                )}
                              </Stack>
                            }
                            {...TodoTabProps(0)}
                          />
                          <Tab
                            label={
                              <Stack
                                direction="row"
                                gap={1}
                                alignItems="center"
                              >
                                {loading ? (
                                  <Skeleton
                                    animation="wave"
                                    variant="rounded"
                                    width={90}
                                  />
                                ) : (
                                  'This Week'
                                )}
                                {loading ? (
                                  <Skeleton
                                    animation="pulse"
                                    variant="rounded"
                                    width={20}
                                    height={20}
                                  />
                                ) : (
                                  <Avatar
                                    sx={{
                                      width: '18px',
                                      height: '18px',
                                      fontSize: '12px',
                                      lineHeight: '18px',
                                    }}
                                  >
                                    {ThisWeek.length}
                                  </Avatar>
                                )}
                              </Stack>
                            }
                            {...TodoTabProps(1)}
                          />
                        </Tabs>
                      </Box>

                      <TodoTabPanel
                        value={todoValue}
                        index={0}
                      >
                        {Overdue.length === 0 && <p>No item found</p>}
                        <div style={{ height: 'calc(100vh - 370px)' }}>
                          <StyledDataGrid
                            rows={Overdue}
                            columns={columnsOverdue}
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
                                  ? setRowSelectionModelTodo(true)
                                  : setRowSelectionModelTodo(false);
                              }
                            }}
                          />
                        </div>
                        {/* <Button
                    variant="text"
                    onClick={() => {
                      router.push(paths.dashboard.locations.tasks.index);
                    }}
                    sx={{ mt: 1, ml: 2 }}
                  >
                    See more
                  </Button> */}
                      </TodoTabPanel>
                      <TodoTabPanel
                        value={todoValue}
                        index={1}
                      >
                        {ThisWeek.length === 0 && <p>No item found</p>}
                        <div style={{ height: 'calc(100vh - 370px)' }}>
                          <StyledDataGrid
                            rows={ThisWeek}
                            columns={columnsThisWeek}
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
                                  ? setRowSelectionModelReminder(true)
                                  : setRowSelectionModelReminder(false);
                              }
                            }}
                          />
                        </div>
                        {/* <Button
                    variant="text"
                    onClick={() => {
                      router.push(paths.dashboard.locations.tasks.index);
                    }}
                    sx={{ mt: 1, ml: 2 }}
                  >
                    See more
                  </Button> */}
                      </TodoTabPanel>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Grid
            container
            spacing={2}
            pt={2}
          >
            <Grid
              xs={12}
              md={6}
              lg={6}
              item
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
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        p={3}
                        pb={1}
                      >
                        <Typography variant="h6">
                          {loading ? (
                            <Skeleton
                              width={100}
                              height={30}
                            />
                          ) : (
                            'Project Details'
                          )}
                        </Typography>

                        <Stack
                          direction="row"
                          alignItems="center"
                        >
                          {loading ? (
                            <Skeleton
                              width={105}
                              height={45}
                            />
                          ) : (
                            <>
                              <IconButton onClick={handleEditClick}>
                                <SvgIcon fontSize="small">
                                  <FontAwesomeIcon icon={faEllipsisStrokeVertical} />
                                </SvgIcon>
                              </IconButton>
                              <Menu
                                anchorEl={anchorEditBtn}
                                open={openEditMenu}
                                onClose={() => {
                                  handleClose();
                                }}
                              >
                                <MenuItem onClick={handleClose}>Edit</MenuItem>
                              </Menu>
                            </>
                          )}
                        </Stack>
                      </Stack>
                      <Stack
                        spacing={2}
                        sx={{ p: 2 }}
                      >
                        <LinearProgress
                          variant="determinate"
                          value={38}
                          sx={{ height: 32, borderRadius: 12 }}
                        />
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          mt="4px !important"
                          px={1}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            03/10/2024
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            03/27/2024
                          </Typography>
                        </Stack>
                        <Scrollbar sx={{ maxHeight: 'calc(100vh - 348px)' }}>
                          <Table>
                            <TableBody>
                              {ProjectInformation.map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell width="20%">
                                    <Typography
                                      variant="body2"
                                      color="text.secondary"
                                    >
                                      {item.title}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Typography
                                      variant="subtitle2"
                                      sx={{ fontWeight: 500 }}
                                    >
                                      {item.title === 'Project Owner' ? (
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
                                                  avatarBackgroundColors.find(
                                                    (color) => color.id === item.id
                                                  )?.color || '#FFFFFF',
                                              }}
                                              {...stringAvatar(item.credential)}
                                            />
                                            {item.credential}
                                          </Stack>
                                        </Box>
                                      ) : item.title === 'Status' ? (
                                        <SeverityPill>{item.credential}</SeverityPill>
                                      ) : (
                                        <>{item.credential}</>
                                      )}
                                    </Typography>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </Scrollbar>
                      </Stack>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <TaskDetailsDrawer
            onClose={TaskDetailsDialog.handleClose}
            open={TaskDetailsDialog.open}
          />
        </>
      )}
    </>
  );
};

export default Page;
