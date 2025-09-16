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
  Skeleton,
  Autocomplete,
  TextField,
} from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { yellow } from '@mui/material/colors';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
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
} from '@fortawesome/pro-light-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { Scrollbar } from 'src/components/scrollbar';
import { SeverityPill } from 'src/components/severity-pill';
import React, { useState, useEffect, ElementRef, useCallback } from 'react';
import { useDialog } from 'src/hooks/use-dialog';
import { TaskDetailsDrawer } from 'src/sections/dashboard/locations/task-details-drawer';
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
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import toast from 'react-hot-toast';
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
import { rows } from 'src/app/dashboard/locations/table-data/tasks';
import TaskCalendarView from 'src/sections/dashboard/locations/calendar/calendar-view';
import TaskBoardView from 'src/sections/dashboard/locations/boardview/board-view';

const Page = () => {
  const TaskDetailsDialog = useDialog();
  const router = useRouter();
  const theme = useTheme();
  const loading = useLoadingDelay(1000);

  const [Togglebar, setTogglebar] = React.useState<Array<number>>([1]);

  const iconAnchorOptions = React.useRef<ElementRef<'button'>>(null);
  const [openOptions, setOpenOptions] = React.useState(false);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const ToggleClicks = (id: number) => {
    let newTogglebar = [...Togglebar];
    if (newTogglebar.includes(id)) {
      newTogglebar = newTogglebar.filter((item) => item !== id);
    } else {
      newTogglebar.push(id);
    }
    setTogglebar(newTogglebar);
  };

  const [anchorGroupBtn, setAnchorGroupBtn] = React.useState<null | HTMLElement>(null);
  const openGroupBtn = Boolean(anchorGroupBtn);

  const handleGroupBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorGroupBtn(event.currentTarget);
  };

  const [anchorSortBtn, setAnchorSortBtn] = React.useState<null | HTMLElement>(null);
  const openSortBtn = Boolean(anchorSortBtn);

  const handleSortBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorSortBtn(event.currentTarget);
  };

  const [anchorOptions, setAnchorOptions] = React.useState<null | HTMLElement>(null);
  const isOpenOptions = Boolean(anchorOptions);

  const handleOptionsBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorOptions(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorGroupBtn(null);
    setAnchorSortBtn(null);
    setAnchorOptions(null);
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const [UpcomingItem, setUpcomingItem] = React.useState<Array<number>>([]);
  const [listCheck, setlistCheck] = React.useState<boolean>(false);

  const UpcomingClicks = (id: number) => {
    let newUpcomingItems = [...UpcomingItem];
    if (newUpcomingItems.includes(id)) {
      newUpcomingItems = newUpcomingItems.filter((item) => item !== id);
    } else {
      newUpcomingItems.push(id);
    }
    setUpcomingItem(newUpcomingItems);
    if (newUpcomingItems.length > 0) {
      setlistCheck(true);
    } else {
      setlistCheck(false);
    }
  };

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any) => {
    if (name) {
      const nameParts = name.split(' ');
      return nameParts
        .map((part: any) => {
          if (part.trim()) {
            return part[0].toUpperCase();
          }
          return '';
        })
        .join('');
    }
    return '';
  };
  const [ListView, setListView] = React.useState<boolean>(false);
  const [StatusView, setStatusView] = React.useState<boolean>(false);
  const [BoardView, setBoardView] = React.useState<boolean>(false);
  const [CalenderView, setCalenderView] = React.useState<boolean>(false);

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };
  const [openSort, setOpenSort] = React.useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // this function handle search change
  const handleSearchChange = (event: any) => {
    setSearchTerm(event.target.value);
  };

  const renderOption = ({ key, ...props }: any, rows: any) => (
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
              avatarBackgroundColors.find((color) => color.id === rows.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(rows.createdBy)}
        </Avatar>
        <Typography>{rows.createdBy}</Typography>
      </Stack>
    </li>
  );

  // filter rows based on searchTerm
  const filteredItems = rows.filter(
    (item) =>
      item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const columns: GridColDef[] = [
    {
      field: 'label',
      headerName: 'Task ID',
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
                width={130}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Task ID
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
              <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      editable: false,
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
                width={130}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Type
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'project',
      headerName: 'Project',
      editable: false,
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
                width={130}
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'tag',
      headerName: 'Status',
      type: 'string',
      editable: false,
      minWidth: 110,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={90}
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
          case 'In-Progress':
            color = 'info';
            break;
          case 'Draft':
            color = 'primary';
            break;
          case 'Rejected':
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
                width={90}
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
      field: 'createdBy',
      headerName: 'Assignee',
      sortable: false,
      minWidth: 90,
      flex: 0.3,
      editable: true,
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
                Assignee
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
              width={80}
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
      renderEditCell: (params: any) => (
        <Autocomplete
          options={rows}
          sx={{ width: '100%' }}
          getOptionLabel={(item) => item.createdBy} // accessing createdBy property from each item
          // defaultValue={assigneeItems[1]}
          defaultValue={rows[1]}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={renderOption}
          renderInput={(params) => (
            <TextField
              {...params}
              // label="Collaborator"
            />
          )}
          renderTags={(value, getTagProps) =>
            value.map((item, index) => (
              <div
                key={index}
                style={{ display: 'flex', alignItems: 'center' }}
              >
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                  }}
                >
                  {generateAvatarInitials(item.createdBy)}
                </Avatar>
                {params.value}
              </div>
            ))
          }
        />
      ),
    },
    {
      field: 'date',
      headerName: 'Due Date & Time',
      editable: false,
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
                Due Date & Time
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
            <Box>
              {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
              {formatCustomTime(params.row.time, storedTimeFormat)}
            </Box>
          )}
        </>
      ),
    },
  ];

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);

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
  }, [isMounted, setComponent]);

  return (
    <>
      <Stack>
        {ListView ? (
          <Box>
            <Card sx={{ mb: 2 }}>
              <Grid
                container
                padding={2}
                spacing={2}
              >
                <Grid
                  xs={9}
                  md={9}
                  lg={9}
                  xl={9}
                >
                  <Stack
                    alignItems={{ xs: 'flex-start', lg: 'center' }}
                    direction={{ xs: 'column', lg: 'row' }}
                    flexWrap="wrap"
                    spacing={2}
                  >
                    <Button
                      variant="contained"
                      sx={{ ml: '1px' }}
                      startIcon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={() => {
                        router.push(paths.dashboard.locations.tasks.createTask.index);
                      }}
                    >
                      Create
                    </Button>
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
                          minWidth: '285px',
                        }}
                        defaultValue=""
                        fullWidth
                        inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                        placeholder="Search by Task ID or Type"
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
                        onChange={handleSearchChange}
                        value={searchTerm}
                      />
                    </Box>
                    <CustomMenuButton
                      buttonVariant="text"
                      buttonColor="inherit"
                      buttonText={
                        <>
                          <Typography variant="body2">View by:&nbsp;</Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600 }}
                          >
                            Milestone
                          </Typography>
                        </>
                      }
                      menuItems={[
                        {
                          icon: faTableColumns,
                          title: 'List',
                          text: 'View data in Grid View',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                        {
                          icon: faChartSimpleHorizontal,
                          title: 'Status',
                          text: 'View Tasks by Status',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(true);
                          },
                        },
                        {
                          icon: faObjectsColumn,
                          title: 'Board',
                          text: 'View Tasks in Board View',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(true);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                        {
                          icon: faCalendar,
                          title: 'Calendar',
                          text: 'View Tasks in Calendar',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(true);
                            setStatusView(false);
                          },
                        },
                      ]}
                    />
                    {listCheck && (
                      <>
                        <Box>
                          <IconButton
                            sx={{
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                          >
                            <FontAwesomeIcon
                              icon={faTrash}
                              fontSize="18px"
                            />
                          </IconButton>
                          <IconButton
                            aria-label="project-menu"
                            sx={{
                              width: '34px',
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                            onClick={handleOptionsBtn}
                          >
                            <FontAwesomeIcon
                              icon={faEllipsisStrokeVertical}
                              fontSize="18px"
                            />
                          </IconButton>
                          <Menu
                            anchorEl={anchorOptions}
                            open={isOpenOptions}
                            onClose={handleClose}
                          >
                            <MenuItem onClick={handleClose}>Edit</MenuItem>
                            <MenuItem onClick={handleClose}>Disable</MenuItem>
                          </Menu>
                        </Box>
                      </>
                    )}
                  </Stack>
                </Grid>
                <Grid
                  xs={3}
                  md={3}
                  lg={3}
                  xl={3}
                  sx={{ display: 'flex', justifyContent: 'flex-end' }}
                >
                  <IconButton
                    aria-controls={openSortBtn ? 'sort-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openSortBtn ? 'true' : undefined}
                    onClick={handleSortBtn}
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                  >
                    <SvgIcon sx={{ fontSize: '18px' }}>
                      <FontAwesomeIcon icon={faArrowUpArrowDown} />
                    </SvgIcon>
                  </IconButton>
                  <Menu
                    id="sort-menu"
                    anchorEl={anchorSortBtn}
                    open={openSortBtn}
                    onClose={handleClose}
                    MenuListProps={{
                      'aria-labelledby': 'sort-menu',
                    }}
                  >
                    <MenuItem onClick={handleClose}>None</MenuItem>
                    <MenuItem onClick={handleClose}>Created on</MenuItem>
                    <MenuItem onClick={handleClose}>Last Modified on</MenuItem>
                    <MenuItem onClick={handleClose}>Alphabetical</MenuItem>
                  </Menu>
                </Grid>
              </Grid>
            </Card>
            <Grid
              sx={{
                flexGrow: 1,
                mb: 2,
              }}
            >
              <Card>
                <Stack
                  direction="row"
                  alignItems="center"
                  sx={{
                    marginTop: '0 !important',
                    px: 3,
                    py: 2,
                  }}
                >
                  <IconButton
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                    onClick={() => ToggleClicks(1)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(1) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography
                    variant="h6"
                    color="text.primary"
                    textTransform="capitalize"
                    flexGrow={1}
                    ml={1}
                  >
                    Recently Assigned
                  </Typography>
                </Stack>
                {Togglebar.includes(1) && (
                  <>
                    <Scrollbar
                      sx={{
                        minHeight: '266px',
                        maxHeight: '378px',
                      }}
                    >
                      <Table
                        sx={{
                          minWidth: 1000,

                          '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                            pl: 2,
                          },
                        }}
                        size="small"
                        stickyHeader
                      >
                        <TableHead>
                          <TableRow>
                            <TableCell>Task ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Assignee</TableCell>
                            <TableCell>Due Date & Time</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In-Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              default:
                                color = 'secondary';
                            }

                            return (
                              <TableRow key={index}>
                                <TableCell>
                                  <Checkbox onChange={() => UpcomingClicks(item.id)} />
                                  <ButtonBase onClick={TaskDetailsDialog.handleOpen}>
                                    <Typography variant="subtitle2">{item.label}</Typography>
                                  </ButtonBase>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={(theme) => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(
                                              theme.palette[color].main as string,
                                              item.statusBgOpacity
                                            ),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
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
                                          avatarBackgroundColors.find(
                                            (color) => color.id === item.id
                                          )?.color || '#FFFFFF',
                                      }}
                                      {...stringAvatar(item.createdBy)}
                                    />
                                    {item.createdBy}
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {formatCustomCompleteDate(item.date, storedDateFormat)} -{' '}
                                    {formatCustomTime(item.time, storedTimeFormat)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Scrollbar>
                  </>
                )}
              </Card>
            </Grid>
            <Grid
              sx={{
                flexGrow: 1,
                mb: 2,
              }}
            >
              <Card>
                <Stack
                  direction="row"
                  alignItems="center"
                  sx={{
                    marginTop: '0 !important',
                    px: 3,
                    py: 2,
                  }}
                >
                  <IconButton
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                    onClick={() => ToggleClicks(2)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(2) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography
                    variant="h6"
                    color="text.primary"
                    textTransform="capitalize"
                    flexGrow={1}
                    ml={1}
                  >
                    Do Today
                  </Typography>
                </Stack>
                {Togglebar.includes(2) && (
                  <>
                    <Scrollbar
                      sx={{
                        minHeight: '266px',
                        maxHeight: '378px',
                      }}
                    >
                      <Table
                        sx={{
                          minWidth: 1000,

                          '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                            pl: 2,
                          },
                        }}
                        size="small"
                        stickyHeader
                      >
                        <TableHead>
                          <TableRow>
                            <TableCell>Task ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>ASSIGNEE</TableCell>
                            <TableCell>Created Date & TimeDate</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In-Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              default:
                                color = 'secondary';
                            }

                            return (
                              <TableRow key={index}>
                                <TableCell>
                                  <Checkbox onChange={() => UpcomingClicks(item.id)} />
                                  <ButtonBase onClick={TaskDetailsDialog.handleOpen}>
                                    <Typography variant="subtitle2">{item.label}</Typography>
                                  </ButtonBase>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={(theme) => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(
                                              theme.palette[color].main as string,
                                              item.statusBgOpacity
                                            ),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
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
                                          avatarBackgroundColors.find(
                                            (color) => color.id === item.id
                                          )?.color || '#FFFFFF',
                                      }}
                                      {...stringAvatar(item.createdBy)}
                                    />
                                    {item.createdBy}
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {formatCustomCompleteDate(item.date, storedDateFormat)} -{' '}
                                    {formatCustomTime(item.time, storedTimeFormat)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Scrollbar>
                  </>
                )}
              </Card>
            </Grid>
            <Grid
              sx={{
                flexGrow: 1,
                mb: 2,
              }}
            >
              <Card>
                <Stack
                  direction="row"
                  alignItems="center"
                  sx={{
                    marginTop: '0 !important',
                    px: 3,
                    py: 2,
                  }}
                >
                  <IconButton
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                    onClick={() => ToggleClicks(3)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(3) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography
                    variant="h6"
                    color="text.primary"
                    textTransform="capitalize"
                    flexGrow={1}
                    ml={1}
                  >
                    Do Next Week
                  </Typography>
                </Stack>
                {Togglebar.includes(3) && (
                  <>
                    <Scrollbar
                      sx={{
                        minHeight: '266px',
                        maxHeight: '378px',
                      }}
                    >
                      <Table
                        sx={{
                          minWidth: 1000,

                          '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                            pl: 2,
                          },
                        }}
                        size="small"
                        stickyHeader
                      >
                        <TableHead>
                          <TableRow>
                            <TableCell>Task ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>ASSIGNEE</TableCell>
                            <TableCell>Due Date & Time</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In-Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              default:
                                color = 'secondary';
                            }

                            return (
                              <TableRow key={index}>
                                <TableCell>
                                  <Checkbox onChange={() => UpcomingClicks(item.id)} />
                                  <ButtonBase onClick={TaskDetailsDialog.handleOpen}>
                                    <Typography variant="subtitle2">{item.label}</Typography>
                                  </ButtonBase>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={(theme) => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(
                                              theme.palette[color].main as string,
                                              item.statusBgOpacity
                                            ),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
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
                                          avatarBackgroundColors.find(
                                            (color) => color.id === item.id
                                          )?.color || '#FFFFFF',
                                      }}
                                      {...stringAvatar(item.createdBy)}
                                    />
                                    {item.createdBy}
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {formatCustomCompleteDate(item.date, storedDateFormat)} -{' '}
                                    {formatCustomTime(item.time, storedTimeFormat)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Scrollbar>
                  </>
                )}
              </Card>
            </Grid>
            <Grid
              sx={{
                flexGrow: 1,
                mb: 2,
              }}
            >
              <Card>
                <Stack
                  direction="row"
                  alignItems="center"
                  sx={{
                    marginTop: '0 !important',
                    px: 3,
                    py: 2,
                  }}
                >
                  <IconButton
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                    onClick={() => ToggleClicks(4)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(4) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography
                    variant="h6"
                    color="text.primary"
                    textTransform="capitalize"
                    flexGrow={1}
                    ml={1}
                  >
                    Do Later
                  </Typography>
                </Stack>
                {Togglebar.includes(4) && (
                  <>
                    <Scrollbar
                      sx={{
                        minHeight: '266px',
                        maxHeight: '378px',
                      }}
                    >
                      <Table
                        sx={{
                          minWidth: 1000,

                          '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                            pl: 2,
                          },
                        }}
                        size="small"
                        stickyHeader
                      >
                        <TableHead sx={{ paddingLeft: '0px' }}>
                          <TableRow>
                            <TableCell>Task ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>ASSIGNEE</TableCell>
                            <TableCell>Due Date & Time</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In-Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              default:
                                color = 'secondary';
                            }

                            return (
                              <TableRow key={index}>
                                <TableCell>
                                  <Checkbox onChange={() => UpcomingClicks(item.id)} />
                                  <ButtonBase onClick={TaskDetailsDialog.handleOpen}>
                                    <Typography variant="subtitle2">{item.label}</Typography>
                                  </ButtonBase>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={(theme) => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(
                                              theme.palette[color].main as string,
                                              item.statusBgOpacity
                                            ),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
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
                                          avatarBackgroundColors.find(
                                            (color) => color.id === item.id
                                          )?.color || '#FFFFFF',
                                      }}
                                      {...stringAvatar(item.createdBy)}
                                    />
                                    {item.createdBy}
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {formatCustomCompleteDate(item.date, storedDateFormat)} -{' '}
                                    {formatCustomTime(item.time, storedTimeFormat)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Scrollbar>
                  </>
                )}
              </Card>
            </Grid>
          </Box>
        ) : StatusView ? (
          <Box>
            <Card sx={{ mb: 2 }}>
              <Grid
                container
                padding={2}
                spacing={2}
              >
                <Grid
                  xs={9}
                  md={9}
                  lg={9}
                  xl={9}
                >
                  <Stack
                    alignItems={{ xs: 'flex-start', lg: 'center' }}
                    direction={{ xs: 'column', lg: 'row' }}
                    flexWrap="wrap"
                    spacing={2}
                  >
                    <Button
                      variant="contained"
                      sx={{ ml: '1px' }}
                      startIcon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={() => {
                        router.push(paths.dashboard.locations.tasks.createTask.index);
                      }}
                    >
                      Create
                    </Button>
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
                          minWidth: '285px',
                        }}
                        defaultValue=""
                        fullWidth
                        inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                        placeholder="Search by Task ID or Type"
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
                        onChange={handleSearchChange}
                        value={searchTerm}
                      />
                    </Box>
                    <CustomMenuButton
                      buttonVariant="text"
                      buttonColor="inherit"
                      buttonText={
                        <>
                          <Typography variant="body2">View by:&nbsp;</Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600 }}
                          >
                            Status
                          </Typography>
                        </>
                      }
                      menuItems={[
                        {
                          icon: faTableColumns,
                          title: 'List',
                          text: 'View data in Grid View',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                        {
                          icon: faListDropdown,
                          title: 'Milestone',
                          text: 'View Tasks in Milestone View',
                          onClick: () => {
                            handleClose();
                            setListView(true);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                        {
                          icon: faObjectsColumn,
                          title: 'Board',
                          text: 'View Tasks in Board View',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(true);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                        {
                          icon: faCalendar,
                          title: 'Calendar',
                          text: 'View Tasks in Calendar',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(true);
                            setStatusView(false);
                          },
                        },
                      ]}
                    />
                    {listCheck && (
                      <>
                        <Box>
                          <IconButton
                            sx={{
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                          >
                            <FontAwesomeIcon
                              icon={faTrash}
                              fontSize="18px"
                            />
                          </IconButton>
                          <IconButton
                            aria-label="project-menu"
                            sx={{
                              width: '34px',
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                            onClick={handleOptionsBtn}
                          >
                            <FontAwesomeIcon
                              icon={faEllipsisStrokeVertical}
                              fontSize="18px"
                            />
                          </IconButton>
                          <Menu
                            anchorEl={anchorOptions}
                            open={isOpenOptions}
                            onClose={handleClose}
                          >
                            <MenuItem onClick={handleClose}>Edit</MenuItem>
                            <MenuItem onClick={handleClose}>Disable</MenuItem>
                          </Menu>
                        </Box>
                      </>
                    )}
                  </Stack>
                </Grid>
                <Grid
                  xs={3}
                  md={3}
                  lg={3}
                  xl={3}
                  sx={{ display: 'flex', justifyContent: 'flex-end' }}
                >
                  <IconButton
                    aria-controls={openSortBtn ? 'sort-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openSortBtn ? 'true' : undefined}
                    onClick={handleSortBtn}
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                  >
                    <SvgIcon sx={{ fontSize: '18px' }}>
                      <FontAwesomeIcon icon={faArrowUpArrowDown} />
                    </SvgIcon>
                  </IconButton>
                  <Menu
                    id="sort-menu"
                    anchorEl={anchorSortBtn}
                    open={openSortBtn}
                    onClose={handleClose}
                    MenuListProps={{
                      'aria-labelledby': 'sort-menu',
                    }}
                  >
                    <MenuItem onClick={handleClose}>None</MenuItem>
                    <MenuItem onClick={handleClose}>Created on</MenuItem>
                    <MenuItem onClick={handleClose}>Last Modified on</MenuItem>
                    <MenuItem onClick={handleClose}>Alphabetical</MenuItem>
                  </Menu>
                </Grid>
              </Grid>
            </Card>
            <Grid
              sx={{
                flexGrow: 1,
                mb: 2,
              }}
            >
              <Card>
                <Stack
                  direction="row"
                  alignItems="center"
                  sx={{
                    marginTop: '0 !important',
                    px: 3,
                    py: 2,
                  }}
                >
                  <IconButton
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                    onClick={() => ToggleClicks(1)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(1) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography
                    variant="h6"
                    color="text.primary"
                    textTransform="capitalize"
                    flexGrow={1}
                    ml={1}
                  >
                    Completed
                  </Typography>
                </Stack>
                {Togglebar.includes(1) && (
                  <>
                    <Scrollbar
                      sx={{
                        minHeight: '266px',
                        maxHeight: '378px',
                      }}
                    >
                      <Table
                        sx={{
                          minWidth: 1000,

                          '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                            pl: 2,
                          },
                        }}
                        size="small"
                        stickyHeader
                      >
                        <TableHead>
                          <TableRow>
                            <TableCell>Task ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Assignee</TableCell>
                            <TableCell>Due Date & Time</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In-Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              default:
                                color = 'secondary';
                            }

                            return (
                              <TableRow key={index}>
                                <TableCell>
                                  <Checkbox onChange={() => UpcomingClicks(item.id)} />
                                  <ButtonBase onClick={TaskDetailsDialog.handleOpen}>
                                    <Typography variant="subtitle2">{item.label}</Typography>
                                  </ButtonBase>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={(theme) => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(
                                              theme.palette[color].main as string,
                                              item.statusBgOpacity
                                            ),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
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
                                          avatarBackgroundColors.find(
                                            (color) => color.id === item.id
                                          )?.color || '#FFFFFF',
                                      }}
                                      {...stringAvatar(item.createdBy)}
                                    />
                                    {item.createdBy}
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {formatCustomCompleteDate(item.date, storedDateFormat)} -{' '}
                                    {formatCustomTime(item.time, storedTimeFormat)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Scrollbar>
                  </>
                )}
              </Card>
            </Grid>
            <Grid
              sx={{
                flexGrow: 1,
                mb: 2,
              }}
            >
              <Card>
                <Stack
                  direction="row"
                  alignItems="center"
                  sx={{
                    marginTop: '0 !important',
                    px: 3,
                    py: 2,
                  }}
                >
                  <IconButton
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                    onClick={() => ToggleClicks(2)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(2) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography
                    variant="h6"
                    color="text.primary"
                    textTransform="capitalize"
                    flexGrow={1}
                    ml={1}
                  >
                    In-Progress
                  </Typography>
                </Stack>
                {Togglebar.includes(2) && (
                  <>
                    <Scrollbar
                      sx={{
                        minHeight: '266px',
                        maxHeight: '378px',
                      }}
                    >
                      <Table
                        sx={{
                          minWidth: 1000,

                          '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                            pl: 2,
                          },
                        }}
                        size="small"
                        stickyHeader
                      >
                        <TableHead>
                          <TableRow>
                            <TableCell>Task ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>ASSIGNEE</TableCell>
                            <TableCell>Created Date & TimeDate</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In-Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              default:
                                color = 'secondary';
                            }

                            return (
                              <TableRow key={index}>
                                <TableCell>
                                  <Checkbox onChange={() => UpcomingClicks(item.id)} />
                                  <ButtonBase onClick={TaskDetailsDialog.handleOpen}>
                                    <Typography variant="subtitle2">{item.label}</Typography>
                                  </ButtonBase>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={(theme) => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(
                                              theme.palette[color].main as string,
                                              item.statusBgOpacity
                                            ),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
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
                                          avatarBackgroundColors.find(
                                            (color) => color.id === item.id
                                          )?.color || '#FFFFFF',
                                      }}
                                      {...stringAvatar(item.createdBy)}
                                    />
                                    {item.createdBy}
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {formatCustomCompleteDate(item.date, storedDateFormat)} -{' '}
                                    {formatCustomTime(item.time, storedTimeFormat)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Scrollbar>
                  </>
                )}
              </Card>
            </Grid>
            <Grid
              sx={{
                flexGrow: 1,
                mb: 2,
              }}
            >
              <Card>
                <Stack
                  direction="row"
                  alignItems="center"
                  sx={{
                    marginTop: '0 !important',
                    px: 3,
                    py: 2,
                  }}
                >
                  <IconButton
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                    onClick={() => ToggleClicks(3)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(3) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography
                    variant="h6"
                    color="text.primary"
                    textTransform="capitalize"
                    flexGrow={1}
                    ml={1}
                  >
                    Draft
                  </Typography>
                </Stack>
                {Togglebar.includes(3) && (
                  <>
                    <Scrollbar
                      sx={{
                        minHeight: '266px',
                        maxHeight: '378px',
                      }}
                    >
                      <Table
                        sx={{
                          minWidth: 1000,

                          '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                            pl: 2,
                          },
                        }}
                        size="small"
                        stickyHeader
                      >
                        <TableHead>
                          <TableRow>
                            <TableCell>Task ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>ASSIGNEE</TableCell>
                            <TableCell>Due Date & Time</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In-Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              default:
                                color = 'secondary';
                            }

                            return (
                              <TableRow key={index}>
                                <TableCell>
                                  <Checkbox onChange={() => UpcomingClicks(item.id)} />
                                  <ButtonBase onClick={TaskDetailsDialog.handleOpen}>
                                    <Typography variant="subtitle2">{item.label}</Typography>
                                  </ButtonBase>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={(theme) => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(
                                              theme.palette[color].main as string,
                                              item.statusBgOpacity
                                            ),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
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
                                          avatarBackgroundColors.find(
                                            (color) => color.id === item.id
                                          )?.color || '#FFFFFF',
                                      }}
                                      {...stringAvatar(item.createdBy)}
                                    />
                                    {item.createdBy}
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {formatCustomCompleteDate(item.date, storedDateFormat)} -{' '}
                                    {formatCustomTime(item.time, storedTimeFormat)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Scrollbar>
                  </>
                )}
              </Card>
            </Grid>
            <Grid
              sx={{
                flexGrow: 1,
                mb: 2,
              }}
            >
              <Card>
                <Stack
                  direction="row"
                  alignItems="center"
                  sx={{
                    marginTop: '0 !important',
                    px: 3,
                    py: 2,
                  }}
                >
                  <IconButton
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                    onClick={() => ToggleClicks(4)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(4) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography
                    variant="h6"
                    color="text.primary"
                    textTransform="capitalize"
                    flexGrow={1}
                    ml={1}
                  >
                    Rejected
                  </Typography>
                </Stack>
                {Togglebar.includes(4) && (
                  <>
                    <Scrollbar
                      sx={{
                        minHeight: '266px',
                        maxHeight: '378px',
                      }}
                    >
                      <Table
                        sx={{
                          minWidth: 1000,

                          '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                            pl: 2,
                          },
                        }}
                        size="small"
                        stickyHeader
                      >
                        <TableHead sx={{ paddingLeft: '0px' }}>
                          <TableRow>
                            <TableCell>Task ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>ASSIGNEE</TableCell>
                            <TableCell>Due Date & Time</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In-Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              default:
                                color = 'secondary';
                            }

                            return (
                              <TableRow key={index}>
                                <TableCell>
                                  <Checkbox onChange={() => UpcomingClicks(item.id)} />
                                  <ButtonBase onClick={TaskDetailsDialog.handleOpen}>
                                    <Typography variant="subtitle2">{item.label}</Typography>
                                  </ButtonBase>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={(theme) => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(
                                              theme.palette[color].main as string,
                                              item.statusBgOpacity
                                            ),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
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
                                          avatarBackgroundColors.find(
                                            (color) => color.id === item.id
                                          )?.color || '#FFFFFF',
                                      }}
                                      {...stringAvatar(item.createdBy)}
                                    />
                                    {item.createdBy}
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography
                                    color="text.secondary"
                                    variant="body2"
                                  >
                                    {formatCustomCompleteDate(item.date, storedDateFormat)} -{' '}
                                    {formatCustomTime(item.time, storedTimeFormat)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Scrollbar>
                  </>
                )}
              </Card>
            </Grid>
          </Box>
        ) : BoardView ? (
          <Box>
            <Card>
              <Grid
                container
                padding={2}
                spacing={2}
              >
                <Grid
                  xs={9}
                  md={9}
                  lg={9}
                  xl={9}
                >
                  <Stack
                    alignItems={{ xs: 'flex-start', lg: 'center' }}
                    direction={{ xs: 'column', lg: 'row' }}
                    flexWrap="wrap"
                    spacing={2}
                  >
                    <Button
                      variant="contained"
                      sx={{ ml: '1px' }}
                      startIcon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={() => {
                        router.push(paths.dashboard.locations.tasks.createTask.index);
                      }}
                    >
                      Create
                    </Button>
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
                          minWidth: '285px',
                        }}
                        defaultValue=""
                        fullWidth
                        inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                        placeholder="Search by Task ID or Type"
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
                        onChange={handleSearchChange}
                        value={searchTerm}
                      />
                    </Box>
                    <CustomMenuButton
                      buttonVariant="text"
                      buttonColor="inherit"
                      buttonText={
                        <>
                          <Typography variant="body2">View by:&nbsp;</Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600 }}
                          >
                            Board
                          </Typography>
                        </>
                      }
                      menuItems={[
                        {
                          icon: faTableColumns,
                          title: 'List',
                          text: 'View data in Grid View',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                        /*  {
                          icon: faChartSimpleHorizontal,
                          title: 'Status',
                          text: 'View Tasks by Status',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(true);
                          },
                        },
                        {
                          icon: faListDropdown,
                          title: 'Milestone',
                          text: 'View Tasks in Milestone View',
                          onClick: () => {
                            handleClose();
                            setListView(true);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                        {
                          icon: faCalendar,
                          title: 'Calendar',
                          text: 'View Tasks in Calendar',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(true);
                            setStatusView(false);
                          },
                        }, */
                      ]}
                    />
                    {listCheck && (
                      <>
                        <Box>
                          <IconButton
                            sx={{
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                          >
                            <FontAwesomeIcon
                              icon={faTrash}
                              fontSize="18px"
                            />
                          </IconButton>
                          <IconButton
                            aria-label="project-menu"
                            sx={{
                              width: '34px',
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                            onClick={handleOptionsBtn}
                          >
                            <FontAwesomeIcon
                              icon={faEllipsisStrokeVertical}
                              fontSize="18px"
                            />
                          </IconButton>
                          <Menu
                            anchorEl={anchorOptions}
                            open={isOpenOptions}
                            onClose={handleClose}
                          >
                            <MenuItem onClick={handleClose}>Edit</MenuItem>
                            <MenuItem onClick={handleClose}>Disable</MenuItem>
                          </Menu>
                        </Box>
                      </>
                    )}
                  </Stack>
                </Grid>
                <Grid
                  xs={3}
                  md={3}
                  lg={3}
                  xl={3}
                  sx={{ display: 'flex', justifyContent: 'flex-end' }}
                >
                  <IconButton
                    aria-controls={openSortBtn ? 'sort-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openSortBtn ? 'true' : undefined}
                    onClick={handleSortBtn}
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                  >
                    <SvgIcon sx={{ fontSize: '18px' }}>
                      <FontAwesomeIcon icon={faArrowUpArrowDown} />
                    </SvgIcon>
                  </IconButton>
                  <Menu
                    id="sort-menu"
                    anchorEl={anchorSortBtn}
                    open={openSortBtn}
                    onClose={handleClose}
                    MenuListProps={{
                      'aria-labelledby': 'sort-menu',
                    }}
                  >
                    <MenuItem onClick={handleClose}>None</MenuItem>
                    <MenuItem onClick={handleClose}>Created on</MenuItem>
                    <MenuItem onClick={handleClose}>Last Modified on</MenuItem>
                    <MenuItem onClick={handleClose}>Alphabetical</MenuItem>
                  </Menu>
                </Grid>
              </Grid>
              <TaskBoardView />
            </Card>
          </Box>
        ) : CalenderView ? (
          <Box>
            <Card>
              <Grid
                container
                padding={2}
                spacing={2}
              >
                <Grid
                  xs={9}
                  md={9}
                  lg={9}
                  xl={9}
                >
                  <Stack
                    alignItems={{ xs: 'flex-start', lg: 'center' }}
                    direction={{ xs: 'column', lg: 'row' }}
                    flexWrap="wrap"
                    spacing={2}
                  >
                    <Button
                      variant="contained"
                      sx={{ ml: '1px' }}
                      startIcon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={() => {
                        router.push(paths.dashboard.locations.tasks.createTask.index);
                      }}
                    >
                      Create
                    </Button>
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
                          minWidth: '285px',
                        }}
                        defaultValue=""
                        fullWidth
                        inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                        placeholder="Search by Task ID or Type"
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
                        onChange={handleSearchChange}
                        value={searchTerm}
                      />
                    </Box>
                    <CustomMenuButton
                      buttonVariant="text"
                      buttonColor="inherit"
                      buttonText={
                        <>
                          <Typography variant="body2">View by:&nbsp;</Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600 }}
                          >
                            Calendar
                          </Typography>
                        </>
                      }
                      menuItems={[
                        {
                          icon: faTableColumns,
                          title: 'List',
                          text: 'View data in Grid View',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                        {
                          icon: faChartSimpleHorizontal,
                          title: 'Status',
                          text: 'View Tasks by Status',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(true);
                          },
                        },
                        {
                          icon: faListDropdown,
                          title: 'Milestone',
                          text: 'View Tasks in Milestone View',
                          onClick: () => {
                            handleClose();
                            setListView(true);
                            setBoardView(false);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                        {
                          icon: faObjectsColumn,
                          title: 'Board',
                          text: 'View Tasks in Board View',
                          onClick: () => {
                            handleClose();
                            setListView(false);
                            setBoardView(true);
                            setCalenderView(false);
                            setStatusView(false);
                          },
                        },
                      ]}
                    />
                    {listCheck && (
                      <>
                        <Box>
                          <IconButton
                            sx={{
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                          >
                            <FontAwesomeIcon
                              icon={faTrash}
                              fontSize="18px"
                            />
                          </IconButton>
                          <IconButton
                            aria-label="project-menu"
                            sx={{
                              width: '34px',
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                            }}
                            onClick={handleOptionsBtn}
                          >
                            <FontAwesomeIcon
                              icon={faEllipsisStrokeVertical}
                              fontSize="18px"
                            />
                          </IconButton>
                          <Menu
                            anchorEl={anchorOptions}
                            open={isOpenOptions}
                            onClose={handleClose}
                          >
                            <MenuItem onClick={handleClose}>Edit</MenuItem>
                            <MenuItem onClick={handleClose}>Disable</MenuItem>
                          </Menu>
                        </Box>
                      </>
                    )}
                  </Stack>
                </Grid>
                <Grid
                  xs={3}
                  md={3}
                  lg={3}
                  xl={3}
                  sx={{ display: 'flex', justifyContent: 'flex-end' }}
                >
                  <IconButton
                    aria-controls={openSortBtn ? 'sort-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openSortBtn ? 'true' : undefined}
                    onClick={handleSortBtn}
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                  >
                    <SvgIcon sx={{ fontSize: '18px' }}>
                      <FontAwesomeIcon icon={faArrowUpArrowDown} />
                    </SvgIcon>
                  </IconButton>
                  <Menu
                    id="sort-menu"
                    anchorEl={anchorSortBtn}
                    open={openSortBtn}
                    onClose={handleClose}
                    MenuListProps={{
                      'aria-labelledby': 'sort-menu',
                    }}
                  >
                    <MenuItem onClick={handleClose}>None</MenuItem>
                    <MenuItem onClick={handleClose}>Created on</MenuItem>
                    <MenuItem onClick={handleClose}>Last Modified on</MenuItem>
                    <MenuItem onClick={handleClose}>Alphabetical</MenuItem>
                  </Menu>
                </Grid>
              </Grid>
              <TaskCalendarView />
            </Card>
          </Box>
        ) : (
          <Box>
            <Card>
              <div style={{ height: 'calc(100vh - 127px)' }}>
                <StyledDataGrid
                  rows={rows}
                  columns={columns}
                  density={density}
                  onDensityChange={(newDensity) => setDensity(newDensity)}
                  sx={dataGridStylesListView}
                  pagination={showPagination}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 100,
                      },
                    },
                    sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
                  }}
                  disableVirtualization
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  pageSizeOptions={[25, 50, 100]}
                  checkboxSelection={true}
                  disableRowSelectionOnClick
                  disableAggregation
                  disableRowGrouping
                  slots={{
                    toolbar: () => (
                      <CustomToolbar
                        loadingState={loading}
                        showCustomMenuButton2={true}
                        showEllipsisButton={true}
                        showEllipsisMenuButton={false}
                        menuItems={[
                          {
                            text: 'Change Status',
                            onClick: () => {
                              handleClose();
                            },
                          },
                          {
                            text: 'Change Due Date',
                            onClick: () => {
                              handleClose();
                            },
                          },
                        ]}
                        customMenuButtonProps2={{
                          buttonColor: 'inherit',
                          buttonText: (
                            <>
                              <Typography variant="body2">View by:&nbsp;</Typography>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600 }}
                              >
                                List
                              </Typography>
                            </>
                          ),
                          buttonVariant: 'text',
                          menuItems: [
                            /* {
                              icon: faListDropdown,
                              title: 'Milestone',
                              text: 'View Tasks in Milestone View',
                              onClick: () => {
                                handleClose();
                                setListView(true);
                                setBoardView(false);
                                setCalenderView(false);
                                setStatusView(false);
                              },
                            },
                            {
                              icon: faChartSimpleHorizontal,
                              title: 'Status',
                              text: 'View Tasks by Status',
                              onClick: () => {
                                handleClose();
                                setListView(false);
                                setBoardView(false);
                                setCalenderView(false);
                                setStatusView(true);
                              },
                            }, */
                            {
                              icon: faObjectsColumn,
                              title: 'Board',
                              text: 'View Tasks in Board View',
                              onClick: () => {
                                handleClose();
                                setListView(false);
                                setBoardView(true);
                                setCalenderView(false);
                                setStatusView(false);
                              },
                            },
                            /* {
                              icon: faCalendar,
                              title: 'Calendar',
                              text: 'View Tasks in Calendar',
                              onClick: () => {
                                handleClose();
                                setListView(false);
                                setBoardView(false);
                                setCalenderView(true);
                                setStatusView(false);
                              },
                            }, */
                          ],
                        }}
                        RowSelectionModel={rowSelectionModel}
                        showCreateButton={true}
                        buttonText="Create"
                        onCreateButtonClick={() => {
                          router.push(paths.dashboard.locations.tasks.createTask.index);
                        }}
                      />
                    ),
                    noRowsOverlay: CustomNoRowsOverlay,
                    noResultsOverlay: CustomNoResultOverlay,
                  }}
                  slotProps={{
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
        )}
      </Stack>
      <TaskDetailsDrawer
        onClose={TaskDetailsDialog.handleClose}
        open={TaskDetailsDialog.open}
      />
    </>
  );
};

export default Page;
