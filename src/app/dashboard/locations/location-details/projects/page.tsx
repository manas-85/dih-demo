'use client';

import {
  Box,
  Card,
  MenuItem,
  Stack,
  Menu,
  Avatar,
  SvgIcon,
  Tooltip,
  AvatarGroup,
  IconButton,
  Typography,
  Skeleton,
  LinearProgress,
} from '@mui/material';
import React, { ElementRef, useEffect, useState, useRef, useMemo } from 'react';
import { useRouter } from 'src/hooks/use-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleInfo,
  faClock,
  faTrash,
  faCheck,
  faFile,
  faAngleDown,
  faPause,
} from '@fortawesome/pro-light-svg-icons';
import { SeverityPill } from 'src/components/severity-pill';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  formatCustomCompleteDate,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import { projectRowsV2 } from 'src/app/dashboard/my-projects/table-data/projects-table-v2';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import { useDialog } from 'src/hooks/use-dialog';
import Grid from '@mui/material/Unstable_Grid2';
import { ProjectDetailsDrawer } from 'src/sections/dashboard/locations/project-details-drawer';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type AppliedFilters = {
  status: string[];
  project: string[];
  type: string[];
  projectOwner: string[];
  startDate: Date[];
  endDate: Date[];
};

const Page = () => {
  const isMounted = useMounted();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [selectedStatuses, setSelectedStatuses] = React.useState<string[]>([]);
  const ProjectDetailsDialog = useDialog();

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = projectRowsV2.length >= 100; // Determine if pagination should be shown
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);

  const [project, setProject] = useState<filterHeaderType[]>([]);
  const [type, setType] = useState<filterHeaderType[]>([]);
  const [status, setStatus] = useState<filterHeaderType[]>([]);
  const [projectOwner, setProjectOwner] = useState<filterHeaderType[]>([]);
  // const [startDate, setStartDate] = useState<Date | null>(null);
  // const [endDate, setEndDate] = useState<Date | null>(null);
  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Start Date': null, // Single date
    'End Date': null, // Single date
  });

  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);
  const [initialProject, setInitialProject] = useState<filterHeaderType[]>([]);
  const [initialType, setInitialType] = useState<filterHeaderType[]>([]);
  const [initialProjectOwner, setInitialProjectOwner] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    status: [],
    project: [],
    type: [],
    projectOwner: [],
    startDate: [],
    endDate: [],
  });

  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };

  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    // Project: {
    //   name: 'Project',
    //   items: project,
    //   onChange: setProject,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field for Project
    // },
    Type: {
      name: 'Type',
      items: type,
      onChange: setType,
      isExpanded: true,
      fieldType: 'text', // Text field for Type
    },
    Status: {
      name: 'Status',
      items: status,
      onChange: setStatus,
      isExpanded: true,
      fieldType: 'text', // Text field for Status
    },
    // 'Project Owner': {
    //   name: 'Project Owner',
    //   items: projectOwner,
    //   onChange: setProjectOwner,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field for Project Owner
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
  };

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);

    return projectRowsV2.filter((row) => {
      let matches = true;

      // Apply status filter
      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status?.some((status) => row.status === status);
      }

      // Apply project filter
      if (appliedFilters?.project?.length > 0) {
        matches = matches && appliedFilters.project?.some((project) => row.project === project);
      }

      // Apply type filter
      if (appliedFilters?.type?.length > 0) {
        matches = matches && appliedFilters.type?.some((type) => row.type === type);
      }

      // Apply projectOwner filter
      if (appliedFilters?.projectOwner?.length > 0) {
        matches =
          matches && appliedFilters.projectOwner?.some((owner) => row.projectOwner.includes(owner));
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
    console.log('reset filters');

    // Reset applied filters to their initial values
    setAppliedFilters({
      status: [],
      project: [],
      type: [],
      projectOwner: [],
      startDate: [], // Reset to empty array to match Date[] type
      endDate: [], // Reset to empty array to match Date[] type
    });

    // Reset each filter's state to its initial value
    setStatus(initialStatus);
    setProject(initialProject);
    setType(initialType);
    setProjectOwner(initialProjectOwner);

    // Reset start and end dates to null
    // setStartDate(null);
    // setEndDate(null);

    // If there is an advanced filters panel, clear all filters there as well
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
      headerName: 'Project',
      minWidth: 220,
      flex: 0.3,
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
              width={180}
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
                '& .MuiSvgIcon-root': {
                  opacity: 0,
                },
                display: 'flex',
                alignItems: 'center',
                '&:hover': {
                  '& .MuiSvgIcon-root': {
                    opacity: 1,
                  },
                },
              }}
            >
              <Link onClick={ProjectDetailsDialog.handleOpen}>{params.value}</Link>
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
      field: 'type',
      headerName: 'Type',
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
                width={160}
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
              width={160}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 100,
      flex: 0.3,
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

    /* {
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
                width={160}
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
              width={160}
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
    }, */

    {
      field: 'projectOwner',
      headerName: 'Project Owner',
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
                width={140}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                {'Project Owner(s)'}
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
                    console.log(avatarBackgroundColors);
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
      field: 'startDate',
      headerName: 'Start Date',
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
                Start Date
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'endDate',
      headerName: 'End Date',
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
                End Date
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    /* {
      field: 'Actions',
      hideable: false,
      filterable: false,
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
              width={30}
              height={30}
            />
          ) : (
            <>
              <IconButton sx={{ width: '34px' }}>
                <FontAwesomeIcon
                  icon={faListTree}
                  fontSize="18px"
                />
              </IconButton>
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
            </>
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
          fieldType: category.fieldType,
        };
      }
      return null; // Skip columns that don't have a matching category
    })
    .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

  //   --------------------------------------------------------------------------------------------------------

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const statusCountMap: { [key: string]: number } = {};
    const projectCountMap: { [key: string]: number } = {};
    const typeCountMap: { [key: string]: number } = {};
    const projectOwnerCountMap: { [key: string]: number } = {};

    // Iterate over the project rows to count occurrences for each field
    projectRowsV2.forEach((row) => {
      const { status, project, type, projectOwner } = row;

      // Count status
      statusCountMap[status] = (statusCountMap[status] || 0) + 1;

      // Count project
      projectCountMap[project] = (projectCountMap[project] || 0) + 1;

      // Count type
      typeCountMap[type] = (typeCountMap[type] || 0) + 1;

      // Count project owner (since projectOwner is an array)
      projectOwner.forEach((owner: string) => {
        projectOwnerCountMap[owner] = (projectOwnerCountMap[owner] || 0) + 1;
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

    // Convert maps to arrays and update state
    setStatus(mapToArray(statusCountMap));
    setProject(mapToArray(projectCountMap));
    setType(mapToArray(typeCountMap));
    setProjectOwner(mapToArray(projectOwnerCountMap));

    // Store initial states
    setInitialStatus(mapToArray(statusCountMap));
    setInitialProject(mapToArray(projectCountMap));
    setInitialType(mapToArray(typeCountMap));
    setInitialProjectOwner(mapToArray(projectOwnerCountMap));
  }, []);

  useEffect(() => {
    const initialColors = projectRowsV2.map((row, index) => ({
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
                justifyItems="center"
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
                    href={paths.dashboard.locations.index}
                    variant="h2"
                  >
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
                    <Stack
                      direction="row"
                      justifyItems="center"
                      alignItems="center"
                      gap={2}
                    >
                      <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>FL04A</Typography>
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
  }, [isMounted, setComponent]);

  return (
    <>
      <Stack mt={2}>
        <Grid
          container
          columnSpacing={2}
          rowSpacing={0}
        >
          <Grid
            xs={12}
            md={6}
            lg={4}
            xl={4}
            mb={tabletSize ? 2 : 0}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faClock}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="IN PROGRESS"
              showAmount={true}
              amount="4"
            />
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={4}
            xl={4}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faCheck}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="COMPLETED"
              showAmount={true}
              amount="2"
            />
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={4}
            xl={4}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faPause}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              cardHeight="88px"
              showTitleAndValue={true}
              showCardContent={false}
              title="ON HOLD"
              showAmount={true}
              amount="1"
            />
          </Grid>
        </Grid>
      </Stack>
      <Card
        sx={{
          marginTop: '16px',
        }}
      >
        <div
          style={{
            height: tabletSize
              ? 'calc(100vh - 470px)'
              : 'calc(100vh - 232px)' /* height: 'calc(100vh - 126px)' */,
          }}
        >
          <StyledDataGrid
            rows={customFilteredRows}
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
              sorting: { sortModel: [{ field: 'title', sort: 'asc' }] },
            }}
            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection={false}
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
                showFilterButton: false,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                buttonText: 'Assign',
                showCustomChecklistButton: false,
                customChecklistButtonProps: {
                  buttonText: 'Status',
                  endIcon: faAngleDown,
                  buttonColor: 'inherit',
                  buttonVariant: 'text',
                  menuItems: [
                    {
                      title: 'Completed',
                      onClick: () => console.log('1'),
                    },
                    {
                      title: 'In Progress',
                      onClick: () => console.log('1'),
                    },
                    {
                      title: 'Not Started',
                      onClick: () => console.log('1'),
                    },
                  ],
                },
                showEllipsisMenuButton: false,
                showEllipsisButton: true,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                menuItems: [
                  {
                    text: 'Edit',
                    onClick: () => {
                      handleClose();
                    },
                  },
                  {
                    text: 'Delete',
                    onClick: () => {
                      handleClose();
                    },
                  },
                  {
                    text: 'Add to Favorite',
                    onClick: () => {
                      handleClose();
                    },
                  },
                ],
                RowSelectionModel: rowSelectionModel,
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
            //       showCreateButton={false}
            //       buttonText="Assign"
            //       showCustomChecklistButton={false}
            //       customChecklistButtonProps={{
            //         buttonText: 'Status',
            //         endIcon: faAngleDown,
            //         buttonColor: 'inherit',
            //         buttonVariant: 'text',
            //         menuItems: [
            //           {
            //             title: 'Completed',
            //             onClick: () => console.log('1'),
            //           },
            //           {
            //             title: 'In Progress',
            //             onClick: () => console.log('1'),
            //           },
            //           {
            //             title: 'Not Started',
            //             onClick: () => console.log('1'),
            //           },
            //         ],
            //       }}
            //       showEllipsisMenuButton={false}
            //       showEllipsisButton={true}
            //       onTrashButtonClick={() => {
            //         setDialogOpen(true);
            //       }}
            //       menuItems={[
            //         {
            //           text: 'Edit',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //         {
            //           text: 'Delete',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //         {
            //           text: 'Add to Favorite',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //       ]}
            //       RowSelectionModel={rowSelectionModel}
            //     />
            //   ),
            //   noRowsOverlay: CustomNoRowsOverlay,
            //   noResultsOverlay: CustomNoResultOverlay,
            // }}
            // slotProps={{
            //   columnsPanel: {
            //     sx: {
            //       /* [`& .MuiDataGrid-columnsManagement > label:last-child`]: {
            //         display: 'none',
            //       }, */
            //     },
            //   },
            // }}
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
        <MenuItem onClick={handleClose}>Add to Favorite</MenuItem>
      </Menu>

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Project ?'}
        content={'Are you sure you want to delete 5G Deployment Project?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', '5G Deployment has been Deleted!');
          setDialogOpen(false);
        }}
      />
      <ProjectDetailsDrawer
        onClose={ProjectDetailsDialog.handleClose}
        open={ProjectDetailsDialog.open}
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
