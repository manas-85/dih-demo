'use client';

import {
  Box,
  Button,
  Card,
  IconButton,
  MenuItem,
  Stack,
  Menu,
  Select,
  DialogTitle,
  DialogActions,
  Drawer,
  DialogContent,
  Typography,
  Tooltip,
  SvgIcon,
  Skeleton,
  Avatar,
  AvatarGroup,
} from '@mui/material';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GridColDef,
  GridFilterModel,
  GridPaginationModel,
  GridDensity,
  GRID_CHECKBOX_SELECTION_COL_DEF,
} from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faTrash,
  faClone,
  faAngleDown,
  faLocationPlus,
  faCircleInfo,
  faArrowUpRightFromSquare,
  faTimes,
  faPlus,
} from '@fortawesome/pro-light-svg-icons';
import NextLink from 'next/link';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { locationRows } from 'src/app/dashboard/my-projects/table-data/project-locations';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  NoRowsProjectLocations,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  dataGridStylesListView,
  dataGridStylesDrawerListView,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { blue, green, indigo, purple, success, info, warning, error } from 'src/theme/colors';
import { projectRows } from 'src/app/dashboard/my-projects/table-data/projects-table';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-project';
import { Scrollbar } from 'src/components/scrollbar';
import { SummaryDetails } from 'src/app/dashboard/locations/location-details/summary/summary-details';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import { AddLocationGrid } from 'src/custom-components/custom-add-location/addLocation-grid';
import { CloneLocationGrid } from 'src/custom-components/custom-clone-location/cloneLocation-grid';

type AppliedFilters = {
  locationType: string[];
  city: string[];
  state: string[];
  region: string[];
  //locationID: string[];
};

const Page = () => {
  const { showSnackbar } = useUI();
  const isMounted = useMounted();
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const { setComponent } = useUI<UiContextType>();
  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [openCloneDrawer, setOpenCloneDrawer] = React.useState(false);
  const [openSummaryDrawer, setOpenSummaryDrawer] = React.useState(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [singleDelete, setSingleDelete] = React.useState(false);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [showRows, setShowRows] = React.useState<Array<any>>([]);
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [selectedRows, setSelectedRows] = React.useState<any>();
  const [showAllRows, setShowAllRows] = React.useState(true);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = locationRows.length >= 100; // Determine if pagination should be shown
  const showPaginationProject = projectRows.length >= 100; // Determine if pagination should be shown

  const [drawerColumnsButtonEl, setDrawerColumnsButtonEl] = React.useState<HTMLElement | null>(
    null
  );
  const [drawerFilterButtonEl, setDrawerFilterButtonEl] = React.useState<HTMLButtonElement | null>(
    null
  );

  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);

  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 10,
  });

  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationRows.length} rows`
  );

  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);

  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [
      // {
      //   id: 1,
      //   field: 'locationType',
      //   operator: 'contains',
      //   value: 'Greenfield',
      // },
    ],
  });

  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [isDocktToLeftForCloneProject, setIsDocktToLeftForCloneProject] = useState(false);
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [openAdvanceCloneProjectFilters, setOpenAdvanceCloneProjectFilters] = React.useState(false);

  const [locationType, setLocationType] = useState<filterHeaderType[]>([]); // Specify the type here
  const [city, setCity] = useState<filterHeaderType[]>([]);
  const [state, setState] = useState<filterHeaderType[]>([]);
  const [region, setRegion] = useState<filterHeaderType[]>([]);
  const [locationID, setLocationId] = useState<filterHeaderType[]>([]);

  const [initialLocationType, setInitialLocationType] = useState<filterHeaderType[]>([]);
  const [initialCity, setInitialCity] = useState<filterHeaderType[]>([]);
  const [initialState, setInitialState] = useState<filterHeaderType[]>([]);
  const [initialRegion, setInitialRegion] = useState<filterHeaderType[]>([]);
  const [initialLocationId, setInitialLocationId] = useState<filterHeaderType[]>([]);
  
    const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
      [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
    }>({
      State: [], // Initially empty
      City: [], // Initially empty
    });
    const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
      setSelectedDropdownValue((prevValues) => ({
        ...prevValues,
        [categoryName]: newValue, // Update the selectedValue for the specific category
      }));
    };
  
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    // 'Location ID': {
    //   name: 'Location ID',
    //   items: locationID,
    //   onChange: setLocationId,
    //   isExpanded: true,
    // },
    'Location Type': {
      name: 'Location Type',
      items: locationType,
      onChange: setLocationType,
      isExpanded: true,
      fieldType: 'text',
    },
    City: {
      name: 'City',
      items: city,
      onChange: setCity,
      selectedDropdownValue: selectedDropdownValue['City'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('City'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    State: {
      name: 'State',
      items: state,
      onChange: setState,
      selectedDropdownValue: selectedDropdownValue['State'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('State'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    Region: {
      name: 'Region',
      items: region,
      onChange: setRegion,
      isExpanded: true,
      fieldType: 'text',
    }, // No isExpanded for date fields
  };

  const [appliedFilters, setAppliedFilters] = useState({
    locationType: [],
    city: [],
    state: [],
    region: [],
  });

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return locationRows.filter((row) => {
      let matches = true;

      // if (appliedFilters?.locationID?.length > 0) {
      //   matches =
      //     matches && appliedFilters.locationID.some((locationID) => row.locationId === locationID);
      // }

      if (appliedFilters?.locationType?.length > 0) {
        matches =
          matches &&
          appliedFilters.locationType?.some((locationType) =>
            row.locationType.includes(locationType)
          );
      }

      if (appliedFilters?.city?.length > 0) {
        matches = matches && appliedFilters.city.some((city) => row.city === city);
      }

      if (appliedFilters?.state?.length > 0) {
        matches = matches && appliedFilters.state?.some((state) => row.state.includes(state));
      }

      if (appliedFilters?.region?.length > 0) {
        matches = matches && appliedFilters.region?.some((region) => row.region === region);
      }

      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      //locationID: [],
      locationType: [],
      city: [],
      state: [],
      region: [],
    });
    // Reset filters to their initial state
    setLocationType(initialLocationType);
    setCity(initialCity);
    setState(initialState);
    setRegion(initialRegion);
    setLocationId(initialLocationId);

    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      // Call handleClearAll from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.handleClearAll();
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
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  };

  const handleCloseAdvanceFilters = () => {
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
    // Implement your filtering logic here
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

  // Inside your CustomToolbar component
  const handleShowSelected = () => {
    // Logic to show only selected rows
    setFilterModel({ items: [] });
    setShowAllRows(false);
    handleClose(); // Assuming this is to close the menu
  };

  const handleShowAll = () => {
    // Logic to show all rows
    setShowAllRows(true);
    handleClose(); // Assuming this is to close the menu
  };

  const userDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const userDrawerClose = () => {
    setOpenDrawer(false);
  };

  const cloneDrawerOpen = () => {
    setOpenCloneDrawer(true);
  };
  const cloneDrawerClose = () => {
    setOpenCloneDrawer(false);
  };

  const summaryDrawerOpen = () => {
    setOpenSummaryDrawer(true);
  };
  const summaryDrawerClose = () => {
    setOpenSummaryDrawer(false);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSingleDelete(false);
  };

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };
  const clearSelectionClose = () => {
    setSelectedRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    setAllRowSelectionButtonText(`Select all ${locationRows.length} rows`);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearAllRowSelection(false);
  };

  const allRowSelectionButtonClick = () => {
    setSelectedRows(locationRows.map((row) => row.id));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  useEffect(() => {
    if (checkboxSelectionVisibleOnly && selectedRows?.length >= paginationModel.pageSize) {
      setAllRowDrawerSelection(true);
    } else {
      setAllRowSelectionButtonText(`Select all ${locationRows.length} rows`);
      setAllRowDrawerSelection(false);
    }
  }, [selectedRows, checkboxSelectionVisibleOnly, paginationModel.pageSize]);

  const columns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 160,
      flex: 1,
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
                LOCATION ID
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
            <Box
              onClick={summaryDrawerOpen}
              sx={{
                cursor: 'pointer',
                color: 'text.primary',
                textDecoration: 'none',
                fontWeight: '500',
                '&:hover': {
                  textDecoration: 'underline',
                },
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
              {/* <NextLink href={paths.dashboard.locations.summary.index}>{params.value}</NextLink> */}
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationType',
      headerName: 'Location Type',
      minWidth: 160,
      flex: 1,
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
                LOCATION TYPE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'city',
      headerName: 'City',
      minWidth: 160,
      flex: 1,
      editable: true,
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
                CITY
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value}
          onChange={(e) =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value="Washington">Washington</MenuItem>
          <MenuItem value="San Francisco">San Francisco</MenuItem>
          <MenuItem value="Wolverhampton">Wolverhampton</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 160,
      flex: 1,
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
                STATE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 160,
      flex: 1,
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
                REGION
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    // editable date field
    /* {
      field: 'date',
      headerName: 'Date',
      type: 'date',
      minWidth: 160,
      flex: 1,
      editable: true,
      valueGetter: (params: any) => new Date(params.row.date), // Convert string to Date object
      renderEditCell: (params) => (
        <TextField
          type="date"
          fullWidth
          value={formatDateForInput(params.value)}
          onChange={(e) => handleDateChange(e, params)}
        />
      ),
    }, */
    {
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
    },
  ];

  const columnsDrawer: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
    },
    {
      field: 'locationType',
      headerName: 'Location Type',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
    },
    {
      field: 'city',
      headerName: 'City',
      minWidth: 160,
      flex: 0.5,
      editable: true,
      display: 'flex',
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
    },
  ];

  const cloneLocationColumns: GridColDef[] = [
    {
      field: 'project',
      headerName: 'Title',
      minWidth: 210,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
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
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {params.value}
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
        </>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
    },
    {
      field: 'location',
      headerName: 'Locations',
      minWidth: 120,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box
            sx={{
              textAlign: 'center',
              width: '100%',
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
            {params.value}
          </Box>
        </>
      ),
    },
    {
      field: 'owner',
      headerName: 'Owner',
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
                    <Tooltip title={user}>
                      <Avatar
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
      ),
    },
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
  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const locationTypeCountMap: { [key: string]: number } = {};
    const cityCountMap: { [key: string]: number } = {};
    const stateCountMap: { [key: string]: number } = {};
    const regionCountMap: { [key: string]: number } = {};
    const locationIdCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    locationRows.forEach((location) => {
      const { locationType, city, state, region, locationId } = location;

      // Count projects
      if (locationTypeCountMap[locationType]) {
        locationTypeCountMap[locationType]++;
      } else {
        locationTypeCountMap[locationType] = 1;
      }

      if (cityCountMap[city]) {
        cityCountMap[city]++;
      } else {
        cityCountMap[city] = 1;
      }

      if (stateCountMap[state]) {
        stateCountMap[state]++;
      } else {
        stateCountMap[state] = 1;
      }

      if (regionCountMap[region]) {
        regionCountMap[region]++;
      } else {
        regionCountMap[region] = 1;
      }

      if (locationIdCountMap[locationId]) {
        locationIdCountMap[locationId]++;
      } else {
        locationIdCountMap[locationId] = 1;
      }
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
    const locationTypeArray = mapToArray(locationTypeCountMap);
    const cityArray = mapToArray(cityCountMap);
    const stateTypeArray = mapToArray(stateCountMap);
    const regionArray = mapToArray(regionCountMap);
    const locationIdArray = mapToArray(locationIdCountMap);

    setLocationType(locationTypeArray);
    setCity(cityArray);
    setState(stateTypeArray);
    setRegion(regionArray);
    setLocationId(locationIdArray);

    // Store initial states
    setInitialLocationType(locationTypeArray);
    setInitialCity(cityArray);
    setInitialState(stateTypeArray);
    setInitialRegion(regionArray);
    setInitialLocationId(locationIdArray);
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

  useEffect(() => {
    if (selectedRows?.length === 0) {
      setShowAllRows(true);
    }
  }, [selectedRows]);

  return (
    <>
      <Card>
        <div style={{ height: 'calc(100vh - 128px)' }}>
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
              // pinnedColumns: {
              //   left: [GRID_CHECKBOX_SELECTION_COL_DEF.field],
              // },
              sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
            }}
            getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: () => (
                <NoRowsProjectLocations
                  loadingState={loading}
                  buttonText1="Clone locations from another project"
                  buttonText2="Add Location"
                  noRowsMessage="You should add your first location"
                  buttononClick1={() => {
                    cloneDrawerOpen();
                  }}
                  buttononClick2={() => {
                    userDrawerOpen();
                  }}
                />
              ),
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
                RowSelectionModel: rowSelectionModel,
                showFilterButton: false,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                showCustomGroupButton: true,
                customGroupButtonProps: {
                  buttonText: 'Add',
                  startIcon: faPlus,
                  buttonVariant: 'contained',
                  onButtonClick: () => {
                    handleClose();
                    userDrawerOpen();
                  },
                  menuItems: [
                    {
                      icon: faLocationPlus,
                      title: 'Add Location',
                      onClick: () => {
                        handleClose();
                        userDrawerOpen();
                      },
                    },
                    {
                      icon: faClone,
                      title: 'Clone',
                      onClick: () => {
                        cloneDrawerOpen();
                        handleClose();
                      },
                    },
                  ],
                },
                showCustomMenuButton: false,
                customMenuButtonProps: {
                  buttonText: 'Add',
                  endIcon: faAngleDown,
                  buttonVariant: 'contained',
                  menuItems: [
                    {
                      icon: faLocationPlus,
                      title: 'Add Location',
                      text: 'Add location from location listing',
                      onClick: () => {
                        handleClose();
                        userDrawerOpen();
                      },
                    },
                    {
                      icon: faClone,
                      title: 'Clone',
                      text: 'Clone Location from other projects',
                      onClick: () => {
                        cloneDrawerOpen();
                        handleClose();
                      },
                    },
                  ],
                },
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                showEllipsisMenuButton: false,
                showEllipsisButton: false,
                menuItems: [
                  {
                    text: 'Change Region',
                    onClick: () => {
                      handleClose();
                    },
                  },
                  {
                    text: 'Change City',
                    onClick: () => {
                      handleClose();
                    },
                  },
                ],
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
            onRowSelectionModelChange={(newRowSelectionModel: any) => {
              {
                newRowSelectionModel.length > 0
                  ? setRowSelectionModel(true)
                  : setRowSelectionModel(false);
              }
            }}
          />
          <AdvancedFiltersPanel
            ref={advancedFiltersPanelRef}
            open={openAdvanceFilters}
            onClose={handleCloseAdvanceFilters}
            onApplyFilters={handleApplyFilters}
            filterCategories={filterCategories}
            onDockChange={handleDockChange}
            appliedFilters={appliedFilters}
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
        {/* <MenuItem onClick={handleClose}>Edit</MenuItem> */}
        <MenuItem
          onClick={() => {
            handleClose();
            setSingleDelete(true);
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <CustomDrawer
        isOpen={openDrawer}
        onClose={userDrawerClose}
        title={'5G RAN Deployment'}
        subTitle={'Add Locations'}
        contentPadding={0}
        fullWidthDrawer={true}
        drawerWidth={1000}
        content={
          <>
            <AddLocationGrid
              rows={locationRows}
              columns={columnsDrawer}
              selectedRows={selectedRows}
              setSelectedRows={setSelectedRows}
              rowDrawerSelectionModel={rowDrawerSelectionModel}
              setRowDrawerSelectionModel={setRowDrawerSelectionModel}
              allRowDrawerSelection={allRowDrawerSelection}
              setAllRowDrawerSelection={setAllRowDrawerSelection}
              clearAllRowSelectionButton={clearAllRowSelectionButton}
              allRowSelectionButtonClick={allRowSelectionButtonClick}
              filterButtonEl={filterButtonEl}
              columnsButtonEl={columnsButtonEl}
              isFilterActive={isFilterActive}
              setFilterActive={setFilterActive}
              setFilterButtonEl={setFilterButtonEl}
              setColumnsButtonEl={setColumnsButtonEl}
              paginationModel={paginationModel}
              setPaginationModel={setPaginationModel}
              handleShowSelected={handleShowSelected}
              handleShowAll={handleShowAll}
              clearSelectionOpen={clearSelectionOpen}
              loading={false}
              showAllRows={showAllRows}
              dataGridStylesDrawerListView={dataGridStylesDrawerListView}
              density={density}
              setDensity={setDensity}
              filterModel={filterModel}
              setFilterModel={setFilterModel}
              checkboxSelectionVisibleOnly={checkboxSelectionVisibleOnly}
              setCheckboxSelectionVisibleOnly={setCheckboxSelectionVisibleOnly}
              allRowSelectionButtonText={allRowSelectionButtonText}
              clearAllRowSelection={clearAllRowSelection}
              showExportButton={true}
              clearSelectionWarning={clearSelectionWarning}
              setClearSelectionWarning={setClearSelectionWarning}
              clearSelectionClose={clearSelectionClose}
            />
          </>
        }
        actionButton={
          <>
            <Button
              onClick={userDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                userDrawerClose(),
                  showSnackbar('success', 'Location(s) added successfully'),
                  setShowRows(locationRows);
              }}
              variant="contained"
            >
              Add
            </Button>
          </>
        }
      />

      <CustomDrawer
        isOpen={openCloneDrawer}
        onClose={cloneDrawerClose}
        title={'Projects'}
        subTitle={'Clone Location from another Project'}
        contentPadding={0}
        fullWidthDrawer={true}
        drawerWidth={1000}
        actionButton={
          <>
            <Button
              onClick={cloneDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                cloneDrawerClose(),
                  showSnackbar('success', 'Location(s) Successfully Clone'),
                  setShowRows(locationRows);
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
        content={
          <>
            <CloneLocationGrid
              rows={projectRows}
              columns={cloneLocationColumns}
              filterButtonEl={filterButtonEl}
              columnsButtonEl={columnsButtonEl}
              isFilterActive={isFilterActive}
              setFilterActive={setFilterActive}
              setFilterButtonEl={setFilterButtonEl}
              setColumnsButtonEl={setColumnsButtonEl}
              loading={false}
              dataGridStylesDrawerListView={dataGridStylesListView}
              showExportButton={true}
              density={density}
              setDensity={setDensity}
            />
          </>
        }
      />
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Location ?'}
        content={'Are you sure you want to delete the selected location(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'Selected location(s) have been deleted!');
          setDialogOpen(false);
        }}
      />
      <CustomDialog
        isOpen={singleDelete}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Location ?'}
        content={'Are you sure you want to delete this location?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setSingleDelete(false);
        }}
        Button2={() => {
          showSnackbar('error', 'Location has been deleted!');
          setSingleDelete(false);
        }}
      />

      <CustomDrawer
        isOpen={openSummaryDrawer}
        onClose={summaryDrawerClose}
        title={'5G RAN Deployment'}
        subTitle={'FL04A'}
        contentPadding={'0'}
        content={
          <Scrollbar sx={{ height: 'calc(100vh - 100px)', overflowX: 'hidden' }}>
            <SummaryDetails />
          </Scrollbar>
        }
        fullWidthDrawer={true}
        actionButton={
          <>
            <Tooltip title="View Location">
              <Link
                /* target="_blank"
                rel="noopener" */
                component={RouterLink}
                href={paths.dashboard.locations.summary.index}
              >
                <IconButton>
                  <SvgIcon fontSize="small">
                    <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                  </SvgIcon>
                </IconButton>
              </Link>
            </Tooltip>
            <IconButton onClick={summaryDrawerClose}>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faTimes} />
              </SvgIcon>
            </IconButton>
          </>
        }
      />
    </>
  );
};

export default Page;
