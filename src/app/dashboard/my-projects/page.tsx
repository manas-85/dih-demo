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
  LinearProgress,
  useTheme,
} from '@mui/material';
import React, { useEffect, ElementRef, useState, useRef, useMemo } from 'react';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'src/lib/hooks/use-router';
import {
  GridColDef,
  useGridApiRef,
  GridDensity,
  GRID_CHECKBOX_SELECTION_COL_DEF,
} from '@mui/x-data-grid';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleInfo,
  faEllipsisStrokeVertical,
  faMemoCircleCheck,
  faFileLines,
  faPlus,
  faTrash,
  faAngleDown,
  faBoxArchive,
  faArrowUpFromSquare,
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
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { projectRows } from 'src/app/dashboard/my-projects/table-data/projects-table';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import useMediaQuery from '@mui/material/useMediaQuery';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type AppliedFilters = {
  progress: string[];
  type: string[];
  owner: string[];
  status: string[];
  locations: string[];
  milestones: string[];
  tasks: string[];
  startDate: Date[];
  endDate: Date[];
  createdBy: string[];
};

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const { setComponent } = useUI<UiContextType>();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isUnarchiveOpen, setUnarchiveOpen] = React.useState(false);
  const [isUnarchiveSingleOpen, setUnarchiveSingleOpen] = React.useState(false);
  const [isArchiveSingleOpen, setArchiveSingleOpen] = React.useState(false);
  const [isMenuButtonText, setMenuButtonText] = React.useState<string>('All');
  const openProjectBtn = Boolean(anchorProjectBtn);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = projectRows.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);

  const [progress, setProgress] = useState<filterHeaderType[]>([]);
  const [type, setType] = useState<filterHeaderType[]>([]);
  const [owner, setOwner] = useState<filterHeaderType[]>([]);
  const [status, setStatus] = useState<filterHeaderType[]>([]);
  const [location, setLocation] = useState<filterHeaderType[]>([]);
  const [milestones, setMilestones] = useState<filterHeaderType[]>([]);
  const [task, setTask] = useState<filterHeaderType[]>([]);
  const [createdBy, setCreatedBy] = useState<filterHeaderType[]>([]);

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Start Date': null, // Single date
    'End Date': null, // Single date
  });
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    'Owner': [], // Initially empty
  });

  const [initialProgress, setInitialProgress] = useState<filterHeaderType[]>([]);
  const [initialType, setInitialType] = useState<filterHeaderType[]>([]);
  const [initialOwner, setInitialOwner] = useState<filterHeaderType[]>([]);
  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);
  const [initialLocation, setInitialLocation] = useState<filterHeaderType[]>([]);
  const [initialMilestones, setInitialMilestones] = useState<filterHeaderType[]>([]);
  const [initialTask, setInitialTask] = useState<filterHeaderType[]>([]);
  const [initialCreatedBy, setInitialCreatedBy] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    progress: [],
    type: [],
    owner: [],
    status: [],
    locations: [],
    milestones: [],
    tasks: [],
    startDate: [],
    endDate: [],
    createdBy: [],
  });

  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters: any) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };
    const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
      setSelectedDropdownValue((prevValues) => ({
        ...prevValues,
        [categoryName]: newValue, // Update the selectedValue for the specific category
      }));
    };

  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    // Progress: {
    //   name: 'Progress',
    //   items: progress,
    //   onChange: setProgress,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field for Progress
    // },
    Type: {
      name: 'Type',
      items: type,
      onChange: setType,
      isExpanded: true,
      fieldType: 'text', // Text field for Type
    },
    Owner: {
      name: 'Owner',
      items: owner,
      onChange: setOwner,
      isExpanded: true,
      selectedDropdownValue: selectedDropdownValue['Owner'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Owner'), // Use the generic handler
      fieldType: 'dropdown',
    },
    Status: {
      name: 'Status',
      items: status,
      onChange: setStatus,
      isExpanded: true,
      fieldType: 'text', // Text field for Status
    },
    Locations: {
      name: 'Locations',
      items: location,
      onChange: setLocation,
      isExpanded: true,
      fieldType: 'text', // Text field for Location
    },
    // Milestones: {
    //   name: 'Milestones',
    //   items: milestones,
    //   onChange: setMilestones,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field for Milestones
    // },
    // Tasks: {
    //   name: 'Tasks',
    //   items: task,
    //   onChange: setTask,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field for task
    // },
    'Start Date': {
      name: 'Start Date',
      value: dateFilters['Start Date'], // Use dateFilters for this field
      onChange: handleDateChange('Start Date'),
      fieldType: 'date', // Date field for Start Date
    },
    'End Date': {
      name: 'End Date',
      value: dateFilters['End Date'], // Use dateFilters for this field
      onChange: handleDateChange('End Date'),
      fieldType: 'date', // Date field for End Date
    },
    'Created By': {
      name: 'Created By',
      items: createdBy,
      onChange: setCreatedBy,
      isExpanded: true,
      fieldType: 'text', // Text field for task
    },
  };

  const customFilteredRows = useMemo(() => {
    console.log('Applied Filters:', appliedFilters);

    return projectRows.filter((row) => {
      let matches = true;

      // Apply progress filter
      // if (appliedFilters?.progress?.length > 0) {
      //   matches =
      //     matches && appliedFilters.progress.some((progress: any) => row.progress === Number(progress));
      // }

      // Apply type filter
      if (appliedFilters?.type?.length > 0) {
        matches = matches && appliedFilters.type?.some((type: any) => row.type === type);
      }

      // Apply Owner filter
      if (appliedFilters?.owner?.length > 0) {
        matches = matches && appliedFilters.owner?.some((owner: any) => row.owner.includes(owner));
      }

      // Apply status filter
      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status?.some((status) => row.status === status);
      }

      // Apply location filter
      if (appliedFilters?.locations?.length > 0) {
        matches =
          matches && appliedFilters.locations?.some((location: any) => row.location === Number(location));
      }
      // Apply milestones filter
      // if (appliedFilters?.milestones?.length > 0) {
      //   matches =
      //     matches &&
      //     appliedFilters.milestones.some((milestones: any) => row.milestones === Number(milestones));
      // }
      // // Apply task filter
      // if (appliedFilters?.tasks?.length > 0) {
      //   matches = matches && appliedFilters.tasks.some((task: any) => row.task === Number(task));
      // }
      // Apply createdBy filter
      if (appliedFilters?.createdBy?.length > 0) {
        matches =
          matches &&
          appliedFilters.createdBy?.some((createdBy: any) => row.createdBy.includes(createdBy));
      }
      // Apply startDate filter (assumes date comparison logic)
      if (appliedFilters?.startDate?.length > 0) {
        const selectedStartDate = new Date(appliedFilters?.startDate[0]);
        matches =
          matches &&
          selectedStartDate.getFullYear() === row.startDate.getFullYear() &&
          selectedStartDate.getMonth() === row.startDate.getMonth() &&
          selectedStartDate.getDate() === row.startDate.getDate();
      }

      // Apply endDate filter (assumes date comparison logic)
      if (appliedFilters?.endDate?.length > 0) {
        const selectedEndDate = new Date(appliedFilters?.endDate[0]);
        matches =
          matches &&
          selectedEndDate.getFullYear() === row.endDate.getFullYear() &&
          selectedEndDate.getMonth() === row.endDate.getMonth() &&
          selectedEndDate.getDate() === row.endDate.getDate();
      }

      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('Reset filters');

    // Reset applied filters to their initial empty state
    setAppliedFilters({
      progress: [],
      type: [],
      owner: [],
      status: [],
      locations: [],
      milestones: [],
      tasks: [],
      startDate: [],
      endDate: [],
      createdBy: [],
    });

    // Reset individual filter states to their initial state
    setProgress(initialProgress);
    setType(initialType);
    setOwner(initialOwner);
    setStatus(initialStatus);
    setLocation(initialLocation);
    setMilestones(initialMilestones);
    setTask(initialTask);
    setCreatedBy(initialCreatedBy);

    // Clear advanced filters if applicable
    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      advancedFiltersPanelRef.current.handleClearAll(); // Call handleClearAll from AdvancedFiltersPanel
    }
  };

  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach((key) => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];

      if (Array.isArray(filterValue) && filterValue.length > 0) {
        count += filterValue.length; // Count each individual filter in the array
      } else if (filterValue && !Array.isArray(filterValue)) {
        count += 1; // Count date or other non-array filters as 1
      }
    });
    return count;
  }, [appliedFilters]);

  const onCustomFilterButtonClick = () => {
    console.log('Custom button clicked');
    // setOnFilterClick(true);
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  };

  const handleCloseAdvanceFilters = () => {
    //setOnFilterClick(false);
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      // Call resetTabValue from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const handleDockChange = (isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
    console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
  };

  const handleApplyFilters = (filters: any) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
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

  const handleDialogClose = () => {
    setDialogOpen(false);
    setUnarchiveOpen(false);
    setUnarchiveSingleOpen(false);
    setArchiveSingleOpen(false);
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
      field: 'project',
      headerName: 'Title',
      minWidth: 260,
      flex: 0.4,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={180}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Title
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
              width={180}
            />
          ) : (
            <Box
              sx={{
                '& a': {
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontWeight: '500',
                  maxWidth: '100%',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                },
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Link
                component={RouterLink}
                href={paths.dashboard.myprojects.index}
              >
                {params.value}
              </Link>
              <Tooltip
                title={params.row.description}
                placement="right"
              >
                <SvgIcon
                  className="descriptionIcon"
                  sx={{
                    fontSize: 14,
                    color: (theme) =>
                      theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900',
                    ml: '4px',
                  }}
                >
                  <FontAwesomeIcon icon={faCircleInfo} />
                </SvgIcon>
              </Tooltip>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'progress',
      headerName: 'Progress',
      minWidth: 180,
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
                Progress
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
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <Box sx={{ width: '100%', mr: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={params.value}
                  sx={{ height: 8, borderRadius: 5 }}
                />
              </Box>
              <Box sx={{ minWidth: 35 }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {params.value}%
                </Typography>
              </Box>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      minWidth: 150,
      flex: 0.35,
      display: 'flex',
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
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
                Type
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'owner',
      headerName: 'Owner',
      minWidth: 160,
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
                Owner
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
                  {params.value.map((user: any, index: number) => {
                    return (
                      <div key={index}>
                        <Tooltip title={user}>
                          <Avatar
                            className={'Class-' + index}
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === index)?.color ||
                                '#FFFFFF',
                            }}
                            {...stringAvatar(user)}
                          />
                        </Tooltip>
                      </div>
                    );
                  })}
                </AvatarGroup>
              ) : (
                params.value.map((user: any, index: number) => {
                  return (
                    <div key={index}>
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
                            {...stringAvatar(user)}
                          />
                          {user}
                        </Stack>
                      </Box>
                    </div>
                  );
                })
              )}
            </>
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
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
                width={80}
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
          case 'In Progress':
            color = 'info';
            break;
          case 'Draft':
            color = 'primary';
            break;
          case 'Not Started':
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
                width={80}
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
      field: 'location',
      headerName: 'Locations',
      minWidth: 140,
      flex: 0.1,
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
                Locations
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
            <Box
              sx={{
                flexGrow: 1,
                textAlign: 'center',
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
              <Link
                component={RouterLink}
                href={paths.dashboard.myprojects.index}
              >
                {params.value}
              </Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'milestones',
      headerName: 'Milestones',
      minWidth: 180,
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
                Milestones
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
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <Box sx={{ width: '100%', mr: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={params.value}
                  sx={{ height: 8, borderRadius: 5 }}
                />
              </Box>
              <Box sx={{ minWidth: 35 }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {params.value}%
                </Typography>
              </Box>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'task',
      headerName: 'Tasks',
      minWidth: 180,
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
                Tasks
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
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <Box sx={{ width: '100%', mr: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={params.value}
                  sx={{ height: 8, borderRadius: 5 }}
                />
              </Box>
              <Box sx={{ minWidth: 35 }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {params.value}%
                </Typography>
              </Box>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'startDate',
      headerName: 'Start Date',
      minWidth: 120,
      flex: 0.2,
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
                Start Date
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          <Box>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              formatCustomCompleteDate(params.value, storedDateFormat)
            )}
          </Box>
        </>
      ),
    },
    {
      field: 'endDate',
      headerName: 'End Date',
      minWidth: 120,
      flex: 0.2,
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
                End Date
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          <Box>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              formatCustomCompleteDate(params.value, storedDateFormat)
            )}
          </Box>
        </>
      ),
    },
    {
      field: 'createdBy',
      headerName: 'Created By',
      minWidth: 160,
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
              width={130}
            />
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
                  {params.value.map((user: any, index: number) => {
                    return (
                      <>
                        <Tooltip title={user}>
                          <Avatar
                            className={'Class-' + index}
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === index)?.color ||
                                '#FFFFFF',
                            }}
                            {...stringAvatar(user)}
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
                            {...stringAvatar(user)}
                          />
                          {user}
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
      field: 'lastModifiedDate',
      headerName: 'Last Modified',
      minWidth: 180,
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
                Last Modified Date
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
              {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
              {formatCustomTime(params.row.time, storedTimeFormat)}
            </Box>
          )}
        </>
      ),
    },
    /* {
      field: 'Actions',
      filterable: false,
      hideable: false,
      headerName: '',
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      minWidth: 60,
      flex: 0.1,
      align: 'center',
      cellClassName: 'option-cell',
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

  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
    .map((column) => {
      const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
      if (category) {
        return {
          name: category.name,
          items: category.items || [], // For checkbox-based categories
          value: category.value || null, // For date-based categories
          onChange: category.onChange,
          isExpanded: category.isExpanded,
          selectedDropdownValue: category.selectedDropdownValue || [],
          setSelectedDropdownValue: category.setSelectedDropdownValue,
          fieldType: category.fieldType,
        };
      }
      return null; // Skip columns that don't have a matching category
    })
    .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

  //   --------------------------------------------------------------------------------------------------------

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  interface StyledBadgeProps {
    bgColor?: string;
  }

  const StyledBadge = styled(Badge)<StyledBadgeProps>(({ theme, bgColor }) => ({
    '& .MuiBadge-badge': {
      backgroundColor: bgColor || theme.palette.primary.main,
      color: bgColor || theme.palette.primary.contrastText,
      boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    },
    '@keyframes ripple': {
      '0%': {
        transform: 'scale(.8)',
        opacity: 1,
      },
      '100%': {
        transform: 'scale(2.4)',
        opacity: 0,
      },
    },
  }));

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  //   ------------------------------------------------------ useEffect ------------------------------------------------
  useEffect(() => {
    const statusCountMap: { [key: string]: number } = {};
    const progressCountMap: { [key: string]: number } = {};
    const typeCountMap: { [key: string]: number } = {};
    const ownerCountMap: { [key: string]: number } = {};
    const locationCountMap: { [key: string]: number } = {};
    const milestonesCountMap: { [key: string]: number } = {};
    const taskCountMap: { [key: string]: number } = {};
    const createdByCountMap: { [key: string]: number } = {};

    // Iterate over project rows to count occurrences for each field
    projectRows.forEach((row) => {
      const { status, progress, type, owner, location, milestones, task, createdBy } = row;

      // Count status
      statusCountMap[status] = (statusCountMap[status] || 0) + 1;

      // Count progress
      progressCountMap[progress] = (progressCountMap[progress] || 0) + 1;

      // Count type
      typeCountMap[type] = (typeCountMap[type] || 0) + 1;

      // Count owner (assuming owner is an array)
      owner.forEach((o: string) => {
        ownerCountMap[o] = (ownerCountMap[o] || 0) + 1;
      });

      // Count location
      locationCountMap[location] = (locationCountMap[location] || 0) + 1;

      // Count milestones
      milestonesCountMap[milestones] = (milestonesCountMap[milestones] || 0) + 1;

      // Count task
      taskCountMap[task] = (taskCountMap[task] || 0) + 1;

      // Count createdBy
      createdBy.forEach((createdBy: string) => {
        createdByCountMap[createdBy] = (createdByCountMap[createdBy] || 0) + 1;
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

    // Convert maps to arrays and update states
    setProgress(mapToArray(progressCountMap));
    setStatus(mapToArray(statusCountMap));
    setType(mapToArray(typeCountMap));
    setOwner(mapToArray(ownerCountMap));
    setLocation(mapToArray(locationCountMap));
    setMilestones(mapToArray(milestonesCountMap));
    setTask(mapToArray(taskCountMap));
    setCreatedBy(mapToArray(createdByCountMap));

    // Store initial states
    setInitialProgress(mapToArray(progressCountMap));
    setInitialStatus(mapToArray(statusCountMap));
    setInitialType(mapToArray(typeCountMap));
    setInitialOwner(mapToArray(ownerCountMap));
    setInitialLocation(mapToArray(locationCountMap));
    setInitialMilestones(mapToArray(milestonesCountMap));
    setInitialTask(mapToArray(taskCountMap));
    setInitialCreatedBy(mapToArray(createdByCountMap));
  }, []);

  useEffect(() => {
    const initialColors = projectRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Projects"
          showProjectInfo={true}
          subTitle="Create, track, and manage your projects effectively	"
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      ></Box>
      <Card sx={{ mt: 2 }}>
        <div
          style={{
            height: tabletSize ? 'calc(100vh - 212px)' : 'calc(100vh - 122px)',
            width: '100%',
          }}
        >
          <StyledDataGrid
            rows={customFilteredRows}
            columns={columns}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            disableVirtualization
            sx={dataGridStylesListView}
            pagination={showPagination} // Conditionally enable pagination
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              columns: {
                columnVisibilityModel: {
                  createdBy: false,
                  lastModifiedDate: false,
                },
              },
              /* sorting: { sortModel: [{ field: 'project', sort: 'asc' }] }, */
              pinnedColumns: {
                left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'project'],
              },
            }}
            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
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
                setColumnsButtonEl,
                setFilterActive,
                loadingState: loading,
                RowSelectionModel: rowSelectionModel,
                showCreateButton: true,
                showFilterButton: false,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                buttonText: 'Create',
                onCreateButtonClick: () => {
                  // Route not implemented - redirecting to my-projects index
                  router.push(paths.dashboard.myprojects.index);
                  handleClose();
                },
                showCustomMenuButton: false,
                customMenuButtonProps: {
                  buttonText: 'Create',
                  startIcon: faPlus,
                  buttonVariant: 'contained',
                  menuItems: [
                    {
                      icon: faFileLines,
                      title: 'Use a Template',
                      text: 'Create a project using an existing template',
                      onClick: () => {
                        // Route not implemented - redirecting to my-projects index
                        router.push(paths.dashboard.myprojects.index);
                        handleClose();
                      },
                    },
                  ],
                },
                showCustomChecklistButton: false,
                customChecklistButtonProps: {
                  buttonText: 'Status',
                  endIcon: faAngleDown,
                  buttonColor: 'inherit',
                  buttonVariant: 'text',
                  menuItems: [
                    {
                      title: 'Completed',
                      onClick: () => console.log('Completed'),
                    },
                    {
                      title: 'In Progress',
                      onClick: () => console.log('In Progress'),
                    },
                    {
                      title: 'Not Started',
                      onClick: () => console.log('Not Started'),
                    },
                  ],
                },
                showCustomMenuButton2: false,
                customMenuButtonProps2: {
                  endIcon: faAngleDown,
                  buttonColor: 'inherit',
                  buttonText: (
                    <>
                      <Stack direction="row">
                        <Typography variant="body2">View:&nbsp;</Typography>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600 }}
                        >
                          {isMenuButtonText}
                        </Typography>
                      </Stack>
                    </>
                  ),
                  buttonVariant: 'text',
                  menuItems: [
                    {
                      icon: faMemoCircleCheck,
                      title: isMenuButtonText === 'All' ? 'Completed' : 'All',
                      text:
                        isMenuButtonText === 'All'
                          ? 'View completed projects'
                          : 'View all projects',
                      onClick: () => {
                        ButtonText();
                      },
                    },
                  ],
                },
                showEllipsisMenuButton: false,
                showTrashButton: false,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                showButtonOnSelect: true,
                showButtonOnSelect1: true,
                customButtonIcon: faBoxArchive,
                customButtonText: 'Archive',
                customButtonIcon1: faArrowUpFromSquare,
                customButtonText1: 'Unarchive',
                showEllipsisButton: false,
                onCustomButtonClick: () => {
                  setDialogOpen(true);
                },
                onCustomButtonClick1: () => {
                  setUnarchiveOpen(true);
                },
                menuItems: [
                  {
                    text: 'Change Status',
                    onClick: () => {
                      handleClose();
                    },
                  },
                  {
                    text: 'Change Start Date',
                    onClick: () => {
                      handleClose();
                    },
                  },
                  {
                    text: 'Change End Date',
                    onClick: () => {
                      handleClose();
                    },
                  },
                ],
              } as CustomToolbarProps,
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
                  ? setRowSelectionModel(true)
                  : setRowSelectionModel(false);
              }
            }}
            // slots={{
            //   toolbar: () => (
            //     <>
            //       <CustomToolbar
            //         loadingState={loading}
            //         RowSelectionModel={rowSelectionModel}
            //         showCreateButton={true}
            //         buttonText="Create"
            //         onCreateButtonClick={() => {
            //           router.push(paths.dashboard.myprojects.createProject.index);
            //           handleClose();
            //         }}
            //         showCustomMenuButton={false}
            //         customMenuButtonProps={{
            //           buttonText: 'Create',
            //           startIcon: faPlus,
            //           buttonVariant: 'contained',
            //           menuItems: [
            //             /* {
            //               icon: faPlus,
            //               title: 'Blank Project',
            //               text: 'Create project from scratch',
            //               onClick: () => {
            //                 handleClose();
            //               },
            //             }, */
            //             {
            //               icon: faFileLines,
            //               title: 'Use a Template',
            //               text: 'Create a project using an existing template ',
            //               onClick: () => {
            //                 router.push(paths.dashboard.myprojects.createProject.index);
            //                 handleClose();
            //               },
            //             },
            //           ],
            //         }}
            //         showCustomChecklistButton={false}
            //         customChecklistButtonProps={{
            //           buttonText: 'Status',
            //           endIcon: faAngleDown,
            //           buttonColor: 'inherit',
            //           buttonVariant: 'text',
            //           menuItems: [
            //             {
            //               title: 'Completed',
            //               onClick: () => console.log('1'),
            //             },
            //             {
            //               title: 'In Progress',
            //               onClick: () => console.log('1'),
            //             },
            //             {
            //               title: 'Not Started',
            //               onClick: () => console.log('1'),
            //             },
            //           ],
            //         }}
            //         showCustomMenuButton2={false}
            //         customMenuButtonProps2={{
            //           endIcon: faAngleDown,
            //           buttonColor: 'inherit',
            //           buttonText: (
            //             <>
            //               <Stack direction="row">
            //                 <Typography variant="body2">View:&nbsp;</Typography>
            //                 <Typography
            //                   variant="body2"
            //                   sx={{ fontWeight: 600 }}
            //                 >
            //                   {isMenuButtonText}
            //                 </Typography>
            //               </Stack>
            //             </>
            //           ),
            //           buttonVariant: 'text',
            //           menuItems: [
            //             {
            //               icon: faMemoCircleCheck,
            //               title: isMenuButtonText === 'All' ? 'Completed' : 'All',
            //               text:
            //                 isMenuButtonText === 'All'
            //                   ? 'View completed projects'
            //                   : 'View all projects',
            //               onClick: () => {
            //                 ButtonText();
            //               },
            //             },
            //           ],
            //         }}
            //         showEllipsisMenuButton={false}
            //         showTrashButton={false}
            //         onTrashButtonClick={() => {
            //           setDialogOpen(true);
            //         }}
            //         showButtonOnSelect={true}
            //         showButtonOnSelect1={true}
            //         customButtonIcon={faBoxArchive}
            //         customButtonText={'Archive'}
            //         customButtonIcon1={faArrowUpFromSquare}
            //         customButtonText1={'Unarchive'}
            //         showEllipsisButton={false}
            //         onCustomButtonClick={() => {
            //           setDialogOpen(true);
            //         }}
            //         onCustomButtonClick1={() => {
            //           setUnarchiveOpen(true);
            //         }}
            //         menuItems={[
            //           {
            //             text: 'Change Status',
            //             onClick: () => {
            //               handleClose();
            //             },
            //           },
            //           {
            //             text: 'Change Start Date',
            //             onClick: () => {
            //               handleClose();
            //             },
            //           },
            //           {
            //             text: 'Change End Date',
            //             onClick: () => {
            //               handleClose();
            //             },
            //           },
            //         ]}
            //       />
            //     </>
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
            // onRowSelectionModelChange={(newRowSelectionModel) => {
            //   {
            //     newRowSelectionModel.length > 0
            //       ? setRowSelectionModel(true)
            //       : setRowSelectionModel(false);
            //   }
            // }}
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
            setArchiveSingleOpen(true);
            handleClose();
          }}
        >
          Archive
        </MenuItem>
        <MenuItem
          onClick={() => {
            setUnarchiveSingleOpen(true);
            handleClose();
          }}
        >
          Unarchive
        </MenuItem>
        <MenuItem onClick={handleClose}>Edit</MenuItem>
      </Menu>

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faBoxArchive}
        iconBackgroundColor="#F79009"
        title={'Archive Project(s)'}
        content={
          <Stack sx={{ textAlign: 'center' }}>
            <Typography variant="body2">
              Are you sure you want to archive the selected project(s)?
            </Typography>
            <Typography variant="caption">
              Note: Only unarchived project(s) will be archived.
            </Typography>
          </Stack>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Project(s) archived successfully');
          setDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isUnarchiveOpen}
        onClose={handleDialogClose}
        icon={faArrowUpFromSquare}
        iconBackgroundColor="#F79009"
        title={'Unarchive  Project(s)'}
        content={
          <Stack sx={{ textAlign: 'center' }}>
            <Typography variant="body2">
              Are you sure you want to unarchive the selected project(s)?
            </Typography>
            <Typography variant="caption">
              Note: Only archived project(s) will be unarchived.
            </Typography>
          </Stack>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setUnarchiveOpen(false);
        }}
        Button2={() => {
          setUnarchiveOpen(false);
          showSnackbar('success', 'Project(s) unarchived successfully');
        }}
      />

      <CustomDialog
        isOpen={isArchiveSingleOpen}
        onClose={handleDialogClose}
        icon={faBoxArchive}
        iconBackgroundColor="#F79009"
        title={'Archive Project'}
        content={'Are you sure you want to archive the selected project?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setArchiveSingleOpen(false);
        }}
        Button2={() => {
          setArchiveSingleOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isUnarchiveSingleOpen}
        onClose={handleDialogClose}
        icon={faArrowUpFromSquare}
        iconBackgroundColor="#F79009"
        title={'Unarchive Project'}
        content={'Are you sure you want to unarchive the selected project?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setUnarchiveSingleOpen(false);
        }}
        Button2={() => {
          setUnarchiveSingleOpen(false);
        }}
      />
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        handleDateChange={handleDateChange}
        appliedFilters={appliedFilters}
      />
    </>
  );
};

export default Page;
