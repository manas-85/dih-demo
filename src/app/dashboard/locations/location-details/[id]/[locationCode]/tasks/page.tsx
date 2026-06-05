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
  AvatarGroup,
  Tooltip,
  Skeleton,
  Autocomplete,
  TextField,
  LinearProgress,
} from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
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
  faCheck,
  faClock,
  faFile,
  faThumbsUp,
  faThumbsDown,
} from '@fortawesome/pro-light-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { Scrollbar } from 'src/components/scrollbar';
import { SeverityPill } from 'src/components/severity-pill';
import React, { useState, useEffect, ElementRef, useCallback, useRef, useMemo } from 'react';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { TaskDetailsDrawer } from 'src/sections/dashboard/locations/task-details-drawer';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { useRouter } from 'src/lib/hooks/use-router';
import { GridColDef } from '@mui/x-data-grid-pro';
import type {
  GridDensity,
  GridRenderCellParams,
  GridRowClassNameParams,
  GridRowSelectionModel,
} from '@mui/x-data-grid-premium';
import useMediaQuery from '@mui/material/useMediaQuery';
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
import { rowsV2 } from 'src/app/dashboard/locations/table-data/tasks-v2';
// import TaskCalendarView from 'src/sections/dashboard/locations/calendar/calendar-view';
// import TaskBoardView from 'src/sections/dashboard/locations/boardview/board-view';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import AdvancedFiltersPanel from 'src/custom-components/custom-filter-view/custom-filter-view';
import { useParams } from 'next/navigation';
import { useGridDensity, useDateTimeFormats, useFilterPanel, useMenuAnchor } from '@/custom-hooks';
import { useFilterCategories } from '@/app/dashboard/locations/hooks';
import type { TaskAutocompleteOption, TaskUserRef } from 'src/types/task';

const users = [
  { id: 1, name: 'Ali Amjad', avatar: 'https://example.com/avatar1.jpg' },
  { id: 2, name: 'Dilshad Taimoor', avatar: 'https://example.com/avatar2.jpg' },
  { id: 3, name: 'Alice Johnson', avatar: 'https://example.com/avatar3.jpg' },
];

const Page = () => {
  const TaskDetailsDialog = useDialog();
  const params = useParams();
  const router = useRouter();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const loading = useLoadingDelay(1000);

  const [Togglebar, setTogglebar] = React.useState<Array<number>>([1]);

  const iconAnchorOptions = React.useRef<ElementRef<'button'>>(null);
  const [openOptions, setOpenOptions] = React.useState(false);

  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();
  const [density, setDensity] = useGridDensity();

  const [anchorGroupBtn, setAnchorGroupBtn] = React.useState<null | HTMLElement>(null);
  const openGroupBtn = Boolean(anchorGroupBtn);

  const [anchorSortBtn, setAnchorSortBtn] = React.useState<null | HTMLElement>(null);
  const openSortBtn = Boolean(anchorSortBtn);

  const [anchorOptions, setAnchorOptions] = React.useState<null | HTMLElement>(null);
  const isOpenOptions = Boolean(anchorOptions);

  const [UpcomingItem, setUpcomingItem] = React.useState<Array<number>>([]);
  const [listCheck, setlistCheck] = React.useState<boolean>(false);

  const [ListView, setListView] = React.useState<boolean>(false);
  const [StatusView, setStatusView] = React.useState<boolean>(false);
  const [BoardView, setBoardView] = React.useState<boolean>(false);
  const [CalenderView, setCalenderView] = React.useState<boolean>(false);

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const projectMenu = useMenuAnchor();

  const {
    openAdvanceFilters, isDocktToLeft, advancedFiltersPanelRef,
    filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl,
    isFilterActive, setFilterActive,
    onCustomFilterButtonClick, handleCloseAdvanceFilters, handleDockChange,
  } = useFilterPanel();

  const showPagination = rowsV2.length >= 100; // Determine if pagination should be shown

  const [openSort, setOpenSort] = React.useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const TASKS_FILTER_CATEGORIES = useMemo(() => [
    { name: 'Ticket Type', fieldType: 'text' as const },
    { name: 'Workflow', fieldType: 'text' as const },
    { name: 'Priority', fieldType: 'text' as const },
    { name: 'Status', fieldType: 'text' as const },
    { name: 'Assigned To', fieldType: 'dropdown' as const },
    { name: 'Created By', fieldType: 'dropdown' as const },
  ], []);

  const {
    appliedFilters,
    setAppliedFilters,
    appliedFilterCount,
    handleApplyFilters,
    resetFilters: resetFilterCategories,
    filterCategories,
    categoryItems,
    setCategoryItems,
    initializeCategories,
    selectedDropdownValue,
    handleDropdownValueChange,
  } = useFilterCategories(TASKS_FILTER_CATEGORIES, advancedFiltersPanelRef);

  // Memoize customFilteredRows to avoid unnecessary recalculations
  const customFilteredRows = useMemo(() => {
    return rowsV2.filter(row => {
      let matches = true;

      if (appliedFilters?.['ticketType']?.length > 0) {
        matches = matches && appliedFilters['ticketType']?.some((type: string) => row.type.includes(type));
      }

      if (appliedFilters?.['status']?.length > 0) {
        matches = matches && appliedFilters['status']?.some((status: string) => row.tag === status);
      }

      if (appliedFilters?.['assignedTo']?.length > 0) {
        matches = matches && appliedFilters['assignedTo']?.some((assignedTo: string) => row.assignedTo.includes(assignedTo));
      }

      if (appliedFilters?.['createdBy']?.length > 0) {
        matches = matches && appliedFilters['createdBy']?.some((createdBy: string) => row.createdBy.includes(createdBy));
      }

      if (appliedFilters?.['workflow']?.length > 0) {
        matches = matches && appliedFilters['workflow']?.some((workflow: string) => row.workflow === workflow);
      }

      if (appliedFilters?.['priority']?.length > 0) {
        matches = matches && appliedFilters['priority']?.some((priority: string) => row.priority === priority);
      }
      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = resetFilterCategories;

  const ToggleClicks = (id: number) => {
    let newTogglebar = [...Togglebar];
    if (newTogglebar.includes(id)) {
      newTogglebar = newTogglebar.filter(item => item !== id);
    } else {
      newTogglebar.push(id);
    }
    setTogglebar(newTogglebar);
  };

  const handleGroupBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorGroupBtn(event.currentTarget);
  };

  const handleSortBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorSortBtn(event.currentTarget);
  };

  const handleOptionsBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorOptions(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorGroupBtn(null);
    setAnchorSortBtn(null);
    setAnchorOptions(null);
    projectMenu.handleClose();
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  const UpcomingClicks = (id: number) => {
    let newUpcomingItems = [...UpcomingItem];
    if (newUpcomingItems.includes(id)) {
      newUpcomingItems = newUpcomingItems.filter(item => item !== id);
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
  const generateAvatarInitials = (name: string): string => {
    if (name) {
      const nameParts = name.split(' ');
      return nameParts
        .map((part: string) => {
          if (part.trim()) {
            return part[0].toUpperCase();
          }
          return '';
        })
        .join('');
    }
    return '';
  };

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    projectMenu.handleClick(event);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  // this function handle search change
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const renderOption = (
    { key, ...props }: React.HTMLAttributes<HTMLLIElement> & { key: string },
    rows: TaskAutocompleteOption
  ) => (
    <li key={key} {...props}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor: avatarBackgroundColors.find(color => color.id === rows.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(rows.createdBy)}
        </Avatar>
        <Typography>{rows.createdBy}</Typography>
      </Stack>
    </li>
  );

  // filter rows based on searchTerm
  const filteredItems = rowsV2.filter(
    item => item.label.toLowerCase().includes(searchTerm.toLowerCase()) || item.type.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const columns: GridColDef[] = [
    {
      field: 'label',
      headerName: 'Ticket ID',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation="wave" variant="rounded" width={130} />
            ) : (
              <Typography variant="subtitle2" fontWeight={600}>
                Ticket ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: GridRenderCellParams) => (
        <>
          {loading ? (
            <Skeleton animation="wave" variant="rounded" width={130} />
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
      headerName: 'Ticket Type',
      editable: false,
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation="wave" variant="rounded" width={130} />
            ) : (
              <Typography variant="subtitle2" fontWeight={600}>
                Ticket Type
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: GridRenderCellParams) => <>{loading ?
        <Skeleton animation="wave" variant="rounded" width={130} /> : params.value}</>,
    },
    /* {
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
      renderCell: (params: GridRenderCellParams) => (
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
    }, */
    {
      field: 'workflow',
      headerName: 'Workflow',
      editable: false,
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation="wave" variant="rounded" width={130} />
            ) : (
              <Typography variant="subtitle2" fontWeight={600}>
                Workflow
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: GridRenderCellParams) => <>{loading ?
        <Skeleton animation="wave" variant="rounded" width={130} /> : params.value}</>,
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
              <Skeleton animation="wave" variant="rounded" width={90} />
            ) : (
              <Typography variant="subtitle2" fontWeight={600}>
                Status
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: GridRenderCellParams) => {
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
          case 'Rejected':
            color = 'error';
            break;
          case 'Accepted':
            color = 'secondary';
            break;
          default:
            color = 'secondary';
        }

        return (
          <>
            {loading ? (
              <Skeleton animation="wave" variant="rounded" width={90} />
            ) : (
              <SeverityPill
                sx={theme => ({
                  color: theme.palette[color].main,
                  backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(theme.palette[color].main, params.row.statusBgOpacity),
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
      field: 'assignedTo',
      headerName: 'Assigned To',
      sortable: false,
      minWidth: 90,
      flex: 0.3,
      editable: false,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation="wave" variant="rounded" width={80} />
            ) : (
              <Typography variant="subtitle2" fontWeight={600}>
                Assigned To
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: GridRenderCellParams) => (
        <>
          {loading ? (
            <Skeleton animation="wave" variant="rounded" width={130} />
          ) : (
            <>
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={5}
                  sx={{
                    '& .MuiAvatarGroup-avatar': {
                      height: 25,
                      width: 25,
                    },
                  }}
                >
                  {params.value.map((user: string, index: number) => (
                        <Tooltip key={index} title={user}>
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                            }}
                            {...stringAvatar(user)}
                          />
                        </Tooltip>
                  ))}
                </AvatarGroup>
              ) : (
                params.value.map((user: string, index: number) => (
                    <Box key={index}>
                        <Stack direction="row" gap={1} alignItems="center">
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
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
      /* renderEditCell: (params: GridRenderCellParams) => (
        <Autocomplete
          options={rowsV2}
          sx={{ width: '100%' }}
          getOptionLabel={(item) => item.createdBy} // accessing createdBy property from each item
          // defaultValue={assigneeItems[1]}
          defaultValue={rowsV2[1]}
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
      ), */
    },
    {
      field: 'createdBy',
      headerName: 'Created By',
      sortable: false,
      minWidth: 90,
      flex: 0.3,
      editable: false,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation="wave" variant="rounded" width={80} />
            ) : (
              <Typography variant="subtitle2" fontWeight={600}>
                Created By
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: GridRenderCellParams) => (
        <>
          {loading ? (
            <Skeleton animation="wave" variant="rounded" width={130} />
          ) : (
            <>
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={5}
                  sx={{
                    '& .MuiAvatarGroup-avatar': {
                      height: 25,
                      width: 25,
                    },
                  }}
                >
                  {params.value.map((user: string, index: number) => (
                        <Tooltip key={index} title={user}>
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                            }}
                            {...stringAvatar(user)}
                          />
                        </Tooltip>
                  ))}
                </AvatarGroup>
              ) : (
                params.value.map((user: string, index: number) => (
                    <Box key={index}>
                        <Stack direction="row" gap={1} alignItems="center">
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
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
      /* renderEditCell: (params: GridRenderCellParams) => (
        <Autocomplete
          options={rowsV2}
          sx={{ width: '100%' }}
          getOptionLabel={(item) => item.createdBy} // accessing createdBy property from each item
          // defaultValue={assigneeItems[1]}
          defaultValue={rowsV2[1]}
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
      ), */
    },
    {
      field: 'priority',
      headerName: 'Priority',
      editable: false,
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation="wave" variant="rounded" width={130} />
            ) : (
              <Typography variant="subtitle2" fontWeight={600}>
                Priority
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: GridRenderCellParams) => <>{loading ?
        <Skeleton animation="wave" variant="rounded" width={130} /> : params.value}</>,
    },
    // {
    //   field: 'Actions',
    //filterable: false,
    //   headerName: '',
    //   hideable: false,
    //   type: 'string',
    //   editable: false,
    //   disableColumnMenu: true,
    //   sortable: false,
    //   minWidth: 60,
    //   flex: 0.1,
    //   align: 'right',
    //   cellClassName: 'option-cell',
    //   renderCell: (params: GridRenderCellParams) => (
    //     <>
    //       <IconButton
    //         aria-label="project-menu"
    //         sx={{ width: '34px' }}
    //         onClick={(e) => {
    //           handleProjectBtn(e, params.row.id);
    //         }}
    //       >
    //         <FontAwesomeIcon
    //           icon={faEllipsisStrokeVertical}
    //           fontSize="18px"
    //         />
    //       </IconButton>
    //     </>
    //   ),
    // },
  ];

  //   --------------------------------------------------------------------------------------------------------

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const statusCountMap: { [key: string]: number } = {};
    const ticketsTypeCountMap: { [key: string]: number } = {};
    const assignedToMap: { [key: string]: number } = {};
    const createdByMap: { [key: string]: number } = {};
    const workFlowCountMap: { [key: string]: number } = {};
    const priorityCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    rowsV2.forEach(row => {
      const { tag, type, assignedTo, createdBy, workflow, priority } = row;

      if (statusCountMap[tag]) {
        statusCountMap[tag]++;
      } else {
        statusCountMap[tag] = 1;
      }

      if (ticketsTypeCountMap[type]) {
        ticketsTypeCountMap[type]++;
      } else {
        ticketsTypeCountMap[type] = 1;
      }

      if (workFlowCountMap[workflow]) {
        workFlowCountMap[workflow]++;
      } else {
        workFlowCountMap[workflow] = 1;
      }

      if (priorityCountMap[priority]) {
        priorityCountMap[priority]++;
      } else {
        priorityCountMap[priority] = 1;
      }

      // Count owners (iterate through the owner array)
      assignedTo.forEach(person => {
        if (assignedToMap[person]) {
          assignedToMap[person]++;
        } else {
          assignedToMap[person] = 1;
        }
      });
      createdBy.forEach(person => {
        if (createdByMap[person]) {
          createdByMap[person]++;
        } else {
          createdByMap[person] = 1;
        }
      });
    });

    // Helper function to convert count map to array of objects and sort alphabetically
    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1, // Assign a unique id based on the index
          label: key,
          count: countMap[key],
          checked: false, // Default value for checked
        }))
        .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically by label

    // Convert maps to arrays and initialize via hook
    initializeCategories({
      'Ticket Type': mapToArray(ticketsTypeCountMap),
      'Workflow': mapToArray(workFlowCountMap),
      'Priority': mapToArray(priorityCountMap),
      'Status': mapToArray(statusCountMap),
      'Assigned To': mapToArray(assignedToMap),
      'Created By': mapToArray(createdByMap),
    });
  }, []);

  useEffect(() => {
    const initialColors = rowsV2.map((row, index) => ({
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
              <Stack direction="row" justifyItems="center" alignItems="center" gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize="small" />}>
                  <Link color="text.primary" component={RouterLink} href={paths.dashboard.locations.index} variant="h2">
                    Locations
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    <Stack direction="row" justifyItems="center" alignItems="center" gap={2}>
                      <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>{params?.locationCode}</Typography>
                    </Stack>
                  </Link>
                </Breadcrumbs>
                <FavIcon />
              </Stack>
            </>
          }
          showProjectInfo={false}
        />,
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Stack mt={2}>
        <Grid container columnSpacing={2} rowSpacing={0}>
          <Grid xs={12} md={6} lg={3} xl={3} mb={tabletSize ? 2 : 0}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faClock}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="In Progress"
              showAmount={true}
              amount="4"
            />
            {/* <Card>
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
                    In Progress
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">4</Typography>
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
            </Card> */}
          </Grid>
          <Grid xs={12} md={6} lg={3} xl={3}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faCheck}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="Completed"
              showAmount={true}
              amount="3"
            />
            {/* <Card>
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
                    Completed
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">3</Typography>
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
                    <FontAwesomeIcon icon={faCheck} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card> */}
          </Grid>
          <Grid xs={12} md={6} lg={3} xl={3}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faThumbsUp}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="Accepted"
              showAmount={true}
              amount="2"
            />
            {/* <Card>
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
                    Accepted
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">2</Typography>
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
                    <FontAwesomeIcon icon={faThumbsUp} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card> */}
          </Grid>
          <Grid xs={12} md={6} lg={3} xl={3}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faThumbsDown}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="Rejected"
              showAmount={true}
              amount="2"
            />
            {/* <Card>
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
                    Rejected
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">2</Typography>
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
                    <FontAwesomeIcon icon={faThumbsDown} />
                  </SvgIcon>
                </Avatar>
              </Stack>
            </Card> */}
          </Grid>
        </Grid>
      </Stack>
      <Stack mt={2}>
        {ListView ? (
          <Box>
            <Card sx={{ mb: 2 }}>
              <Grid container padding={2} spacing={2}>
                <Grid xs={9} md={9} lg={9} xl={9}>
                  <Stack alignItems={{ xs: 'flex-start', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }}
                         flexWrap="wrap" spacing={2}>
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
                            <FontAwesomeIcon icon={faMagnifyingGlass} color="palette.neutral[500]" />
                          </InputAdornment>
                        }
                        endAdornment={
                          <InputAdornment position="end">
                            {searchTerm && <FontAwesomeIcon icon={faXmark} style={{ cursor: 'pointer' }}
                                                            onClick={() => setSearchTerm('')} />}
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
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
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
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                          >
                            <FontAwesomeIcon icon={faTrash} fontSize="18px" />
                          </IconButton>
                          <IconButton
                            aria-label="project-menu"
                            sx={{
                              width: '34px',
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                            onClick={handleOptionsBtn}
                          >
                            <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize="18px" />
                          </IconButton>
                          <Menu anchorEl={anchorOptions} open={isOpenOptions} onClose={handleClose}>
                            <MenuItem onClick={handleClose}>Edit</MenuItem>
                            <MenuItem onClick={handleClose}>Disable</MenuItem>
                          </Menu>
                        </Box>
                      </>
                    )}
                  </Stack>
                </Grid>
                <Grid xs={3} md={3} lg={3} xl={3} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton
                    aria-controls={openSortBtn ? 'sort-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openSortBtn ? 'true' : undefined}
                    onClick={handleSortBtn}
                    sx={{
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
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
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                    }}
                    onClick={() => ToggleClicks(1)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(1) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography variant="h6" color="text.primary" textTransform="capitalize" flexGrow={1} ml={1}>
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
                            <TableCell>Ticket ID</TableCell>
                            <TableCell>Ticket Type</TableCell>
                            <TableCell>Workflow</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Assigned To</TableCell>
                            <TableCell>Created By</TableCell>
                            <TableCell>Priority</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              case 'Accepted':
                                color = 'secondary';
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
                                  <Typography color="text.secondary" variant="body2">
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.workflow}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={theme => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(theme.palette[color].main as string, item.statusBgOpacity),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.assignedTo.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.createdBy.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.priority}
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
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                    }}
                    onClick={() => ToggleClicks(2)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(2) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography variant="h6" color="text.primary" textTransform="capitalize" flexGrow={1} ml={1}>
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
                            <TableCell>Ticket ID</TableCell>
                            <TableCell>Ticket Type</TableCell>
                            <TableCell>Workflow</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Assigned To</TableCell>
                            <TableCell>Created By</TableCell>
                            <TableCell>Priority</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              case 'Accepted':
                                color = 'secondary';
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
                                  <Typography color="text.secondary" variant="body2">
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.workflow}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={theme => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(theme.palette[color].main as string, item.statusBgOpacity),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.assignedTo.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.createdBy.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.priority}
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
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                    }}
                    onClick={() => ToggleClicks(3)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(3) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography variant="h6" color="text.primary" textTransform="capitalize" flexGrow={1} ml={1}>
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
                            <TableCell>Ticket ID</TableCell>
                            <TableCell>Ticket Type</TableCell>
                            <TableCell>Workflow</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Assigned To</TableCell>
                            <TableCell>Created By</TableCell>
                            <TableCell>Priority</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              case 'Accepted':
                                color = 'secondary';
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
                                  <Typography color="text.secondary" variant="body2">
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.workflow}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={theme => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(theme.palette[color].main as string, item.statusBgOpacity),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.assignedTo.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.createdBy.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.priority}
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
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                    }}
                    onClick={() => ToggleClicks(4)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(4) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography variant="h6" color="text.primary" textTransform="capitalize" flexGrow={1} ml={1}>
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
                            <TableCell>Ticket ID</TableCell>
                            <TableCell>Ticket Type</TableCell>
                            <TableCell>Workflow</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Assigned To</TableCell>
                            <TableCell>Created By</TableCell>
                            <TableCell>Priority</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              case 'Accepted':
                                color = 'secondary';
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
                                  <Typography color="text.secondary" variant="body2">
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.workflow}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={theme => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(theme.palette[color].main as string, item.statusBgOpacity),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.assignedTo.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.createdBy.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.priority}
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
              <Grid container padding={2} spacing={2}>
                <Grid xs={9} md={9} lg={9} xl={9}>
                  <Stack alignItems={{ xs: 'flex-start', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }}
                         flexWrap="wrap" spacing={2}>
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
                            <FontAwesomeIcon icon={faMagnifyingGlass} color="palette.neutral[500]" />
                          </InputAdornment>
                        }
                        endAdornment={
                          <InputAdornment position="end">
                            {searchTerm && <FontAwesomeIcon icon={faXmark} style={{ cursor: 'pointer' }}
                                                            onClick={() => setSearchTerm('')} />}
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
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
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
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                          >
                            <FontAwesomeIcon icon={faTrash} fontSize="18px" />
                          </IconButton>
                          <IconButton
                            aria-label="project-menu"
                            sx={{
                              width: '34px',
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                            onClick={handleOptionsBtn}
                          >
                            <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize="18px" />
                          </IconButton>
                          <Menu anchorEl={anchorOptions} open={isOpenOptions} onClose={handleClose}>
                            <MenuItem onClick={handleClose}>Edit</MenuItem>
                            <MenuItem onClick={handleClose}>Disable</MenuItem>
                          </Menu>
                        </Box>
                      </>
                    )}
                  </Stack>
                </Grid>
                <Grid xs={3} md={3} lg={3} xl={3} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton
                    aria-controls={openSortBtn ? 'sort-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openSortBtn ? 'true' : undefined}
                    onClick={handleSortBtn}
                    sx={{
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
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
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                    }}
                    onClick={() => ToggleClicks(1)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(1) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography variant="h6" color="text.primary" textTransform="capitalize" flexGrow={1} ml={1}>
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
                            <TableCell>Ticket ID</TableCell>
                            <TableCell>Ticket Type</TableCell>
                            <TableCell>Workflow</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Assigned To</TableCell>
                            <TableCell>Created By</TableCell>
                            <TableCell>Priority</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              case 'Accepted':
                                color = 'secondary';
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
                                  <Typography color="text.secondary" variant="body2">
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.workflow}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={theme => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(theme.palette[color].main as string, item.statusBgOpacity),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.assignedTo.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.createdBy.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.priority}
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
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                    }}
                    onClick={() => ToggleClicks(2)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(2) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography variant="h6" color="text.primary" textTransform="capitalize" flexGrow={1} ml={1}>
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
                            <TableCell>Ticket ID</TableCell>
                            <TableCell>Ticket Type</TableCell>
                            <TableCell>Workflow</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Assigned To</TableCell>
                            <TableCell>Created By</TableCell>
                            <TableCell>Priority</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              case 'Accepted':
                                color = 'secondary';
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
                                  <Typography color="text.secondary" variant="body2">
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.workflow}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={theme => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(theme.palette[color].main as string, item.statusBgOpacity),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.assignedTo.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.createdBy.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.priority}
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
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                    }}
                    onClick={() => ToggleClicks(3)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(3) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography variant="h6" color="text.primary" textTransform="capitalize" flexGrow={1} ml={1}>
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
                            <TableCell>Ticket ID</TableCell>
                            <TableCell>Ticket Type</TableCell>
                            <TableCell>Workflow</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Assigned To</TableCell>
                            <TableCell>Created By</TableCell>
                            <TableCell>Priority</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              case 'Accepted':
                                color = 'secondary';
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
                                  <Typography color="text.secondary" variant="body2">
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.workflow}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={theme => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(theme.palette[color].main as string, item.statusBgOpacity),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.assignedTo.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.createdBy.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.priority}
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
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                    }}
                    onClick={() => ToggleClicks(4)}
                  >
                    <SvgIcon sx={{ fontSize: 18 }}>
                      <FontAwesomeIcon icon={Togglebar.includes(4) ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                  <Typography variant="h6" color="text.primary" textTransform="capitalize" flexGrow={1} ml={1}>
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
                            <TableCell>Ticket ID</TableCell>
                            <TableCell>Ticket Type</TableCell>
                            <TableCell>Workflow</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Assigned To</TableCell>
                            <TableCell>Created By</TableCell>
                            <TableCell>Priority</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredItems.map((item, index) => {
                            let color: 'success' | 'info' | 'primary' | 'error' | 'secondary';

                            switch (item.tag) {
                              case 'Completed':
                                color = 'success';
                                break;
                              case 'In Progress':
                                color = 'info';
                                break;
                              case 'Draft':
                                color = 'primary';
                                break;
                              case 'Rejected':
                                color = 'error';
                                break;
                              case 'Accepted':
                                color = 'secondary';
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
                                  <Typography color="text.secondary" variant="body2">
                                    {item.type}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.workflow}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <SeverityPill
                                    sx={theme => ({
                                      color: theme.palette[color].main as string,
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'transparent'
                                          : convertHexToRGBA(theme.palette[color].main as string, item.statusBgOpacity),
                                      borderColor: theme.palette[color].main as string,
                                      borderStyle: 'solid',
                                      borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                  >
                                    {item.tag}
                                  </SeverityPill>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.assignedTo.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.assignedTo as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Stack direction="row" gap={0.5} alignItems="center">
                                    {item.createdBy.length > 1 ? (
                                      <AvatarGroup
                                        max={3}
                                        sx={{
                                          '& .MuiAvatarGroup-avatar': {
                                            height: 25,
                                            width: 25,
                                          },
                                        }}
                                      >
                                        {(item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                          return (
                                            <>
                                              <Tooltip title={user.name}>
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                                                  }}
                                                  {...stringAvatar(user.name)}
                                                />
                                              </Tooltip>
                                            </>
                                          );
                                        })}
                                      </AvatarGroup>
                                    ) : (
                                      (item.createdBy as unknown as TaskUserRef[]).map((user: TaskUserRef, index: number) => {
                                        return (
                                          <>
                                            <Box>
                                              <Stack direction="row" gap={1} alignItems="center">
                                                <Avatar
                                                  sx={{
                                                    width: '25px',
                                                    height: '25px',
                                                    fontSize: '12px',
                                                    backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Typography color="text.secondary" variant="body2">
                                    {item.priority}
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
              <Grid container padding={2} spacing={2}>
                <Grid xs={9} md={9} lg={9} xl={9}>
                  <Stack alignItems={{ xs: 'flex-start', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }}
                         flexWrap="wrap" spacing={2}>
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
                            <FontAwesomeIcon icon={faMagnifyingGlass} color="palette.neutral[500]" />
                          </InputAdornment>
                        }
                        endAdornment={
                          <InputAdornment position="end">
                            {searchTerm && <FontAwesomeIcon icon={faXmark} style={{ cursor: 'pointer' }}
                                                            onClick={() => setSearchTerm('')} />}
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
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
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
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                          >
                            <FontAwesomeIcon icon={faTrash} fontSize="18px" />
                          </IconButton>
                          <IconButton
                            aria-label="project-menu"
                            sx={{
                              width: '34px',
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                            onClick={handleOptionsBtn}
                          >
                            <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize="18px" />
                          </IconButton>
                          <Menu anchorEl={anchorOptions} open={isOpenOptions} onClose={handleClose}>
                            <MenuItem onClick={handleClose}>Edit</MenuItem>
                            <MenuItem onClick={handleClose}>Disable</MenuItem>
                          </Menu>
                        </Box>
                      </>
                    )}
                  </Stack>
                </Grid>
                <Grid xs={3} md={3} lg={3} xl={3} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton
                    aria-controls={openSortBtn ? 'sort-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openSortBtn ? 'true' : undefined}
                    onClick={handleSortBtn}
                    sx={{
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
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
              {/* <TaskBoardView /> */}
            </Card>
          </Box>
        ) : CalenderView ? (
          <Box>
            <Card>
              <Grid container padding={2} spacing={2}>
                <Grid xs={9} md={9} lg={9} xl={9}>
                  <Stack alignItems={{ xs: 'flex-start', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }}
                         flexWrap="wrap" spacing={2}>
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
                            <FontAwesomeIcon icon={faMagnifyingGlass} color="palette.neutral[500]" />
                          </InputAdornment>
                        }
                        endAdornment={
                          <InputAdornment position="end">
                            {searchTerm && <FontAwesomeIcon icon={faXmark} style={{ cursor: 'pointer' }}
                                                            onClick={() => setSearchTerm('')} />}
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
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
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
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                          >
                            <FontAwesomeIcon icon={faTrash} fontSize="18px" />
                          </IconButton>
                          <IconButton
                            aria-label="project-menu"
                            sx={{
                              width: '34px',
                              color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                            }}
                            onClick={handleOptionsBtn}
                          >
                            <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize="18px" />
                          </IconButton>
                          <Menu anchorEl={anchorOptions} open={isOpenOptions} onClose={handleClose}>
                            <MenuItem onClick={handleClose}>Edit</MenuItem>
                            <MenuItem onClick={handleClose}>Disable</MenuItem>
                          </Menu>
                        </Box>
                      </>
                    )}
                  </Stack>
                </Grid>
                <Grid xs={3} md={3} lg={3} xl={3} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton
                    aria-controls={openSortBtn ? 'sort-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openSortBtn ? 'true' : undefined}
                    onClick={handleSortBtn}
                    sx={{
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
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
              {/* <TaskCalendarView /> */}
            </Card>
          </Box>
        ) : (
          <Box>
            <Card>
              <div
                style={{
                  height: tabletSize ? 'calc(100dvh - 410px)' : 'calc(100dvh - 232px)' /* height: 'calc(100dvh - 126px)' */,
                }}
              >
                <StyledDataGrid
                  rows={customFilteredRows}
                  columns={columns}
                  density={density}
                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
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
                  getRowClassName={(params: GridRowClassNameParams) => `super-app-theme--${params.row.status}`}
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
                      showCustomMenuButton2: false,
                      showEllipsisButton: true,
                      showEllipsisMenuButton: false,
                      showFilterButton: false,
                      onCustomFilterButtonClick,
                      showCustomFilterButton: true,
                      appliedFilterCount, // Use memoized filter count here
                      resetFilters,
                      menuItems: [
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
                      ],
                      customMenuButtonProps2: {
                        buttonColor: 'inherit',
                        buttonText: (
                          <>
                            <Typography variant="body2">View by:&nbsp;</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              List
                            </Typography>
                          </>
                        ),
                        buttonVariant: 'text',
                        menuItems: [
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
                        ],
                      },
                      RowSelectionModel: rowSelectionModel,
                      showCreateButton: false,
                      buttonText: 'Create',
                      onCreateButtonClick: () => {
                        router.push(paths.dashboard.locations.tasks.createTask.index);
                      },
                    },
                    columnsPanel: {
                      sx: {
                        /* [`& .MuiDataGrid-columnsManagement > label:last-child`]: {
                          display: 'none',
                        }, */
                      },
                    },
                  }}
                  // slots={{
                  //   toolbar: () => (
                  //     <CustomToolbar
                  //       loadingState={loading}
                  //       showCustomMenuButton2={false}
                  //       showEllipsisButton={true}
                  //       showEllipsisMenuButton={false}
                  //       menuItems={[
                  //         {
                  //           text: 'Change Status',
                  //           onClick: () => {
                  //             handleClose();
                  //           },
                  //         },
                  //         {
                  //           text: 'Change Due Date',
                  //           onClick: () => {
                  //             handleClose();
                  //           },
                  //         },
                  //       ]}
                  //       customMenuButtonProps2={{
                  //         buttonColor: 'inherit',
                  //         buttonText: (
                  //           <>
                  //             <Typography variant="body2">View by:&nbsp;</Typography>
                  //             <Typography
                  //               variant="body2"
                  //               sx={{ fontWeight: 600 }}
                  //             >
                  //               List
                  //             </Typography>
                  //           </>
                  //         ),
                  //         buttonVariant: 'text',
                  //         menuItems: [
                  //           {
                  //             icon: faListDropdown,
                  //             title: 'Milestone',
                  //             text: 'View Tasks in Milestone View',
                  //             onClick: () => {
                  //               handleClose();
                  //               setListView(true);
                  //               setBoardView(false);
                  //               setCalenderView(false);
                  //               setStatusView(false);
                  //             },
                  //           },
                  //           {
                  //             icon: faChartSimpleHorizontal,
                  //             title: 'Status',
                  //             text: 'View Tasks by Status',
                  //             onClick: () => {
                  //               handleClose();
                  //               setListView(false);
                  //               setBoardView(false);
                  //               setCalenderView(false);
                  //               setStatusView(true);
                  //             },
                  //           },
                  //           {
                  //             icon: faObjectsColumn,
                  //             title: 'Board',
                  //             text: 'View Tasks in Board View',
                  //             onClick: () => {
                  //               handleClose();
                  //               setListView(false);
                  //               setBoardView(true);
                  //               setCalenderView(false);
                  //               setStatusView(false);
                  //             },
                  //           },
                  //           {
                  //             icon: faCalendar,
                  //             title: 'Calendar',
                  //             text: 'View Tasks in Calendar',
                  //             onClick: () => {
                  //               handleClose();
                  //               setListView(false);
                  //               setBoardView(false);
                  //               setCalenderView(true);
                  //               setStatusView(false);
                  //             },
                  //           },
                  //         ],
                  //       }}
                  //       RowSelectionModel={rowSelectionModel}
                  //       showCreateButton={false}
                  //       buttonText="Create"
                  //       onCreateButtonClick={() => {
                  //         router.push(paths.dashboard.locations.tasks.createTask.index);
                  //       }}
                  //     />
                  //   ),
                  //   noRowsOverlay: CustomNoRowsOverlay,
                  //   noResultsOverlay: CustomNoResultOverlay,
                  // }}
                  // slotProps={{
                  //   columnsPanel: {
                  //     sx: {
                  //       /* [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                  //         display: 'none',
                  //       }, */
                  //     },
                  //   },
                  // }}
                  onRowSelectionModelChange={(newRowSelectionModel: GridRowSelectionModel) => {
                    {
                      newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                    }
                  }}
                />
              </div>
            </Card>
            <Menu
              id="project-menu"
              anchorEl={projectMenu.anchorEl}
              open={projectMenu.open}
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
      <TaskDetailsDrawer onClose={TaskDetailsDialog.handleClose} open={TaskDetailsDialog.open} />
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        appliedFilters={appliedFilters}
      />
    </>
  );
};

export default Page;


