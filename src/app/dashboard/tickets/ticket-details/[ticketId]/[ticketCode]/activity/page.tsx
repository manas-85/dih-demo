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
} from '@mui/material';
import React, { ElementRef, useEffect, useState, useMemo, useRef } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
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
  faEllipsisStrokeVertical,
  faFileExport,
  faMagnifyingGlass,
  faTableColumns,
  faBars,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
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
import { AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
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
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import BannerComponent from 'src/components/bannercomponent/banner-component';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import { ticketActivityLogApi } from 'src/app/api/tickets/activity-log';
import { GetTicketHistoryRequest, GetTicketHistoryResponse } from '@/types/tickets';
import { useParams } from 'next/navigation';
import { faDownload } from '@fortawesome/pro-light-svg-icons';
import { generateAvatarColorsFromUsernames } from '@/lib/utils/avatar-utils';

type AppliedFilters = {
  category: string[];
  action: string[];
  performedBy: string[];
  'date&Time': Date | null;
};

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const params = useParams();
  const ticketId = params.ticketId as string;
  const ticketCode = params.ticketCode ? decodeURIComponent(params.ticketCode as string) : '';
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  // API state management
  const [activityData, setActivityData] = useState<GetTicketHistoryResponse | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 100,
  });
  const [sortModel, setSortModel] = useState([]);
  const [searchValue, setSearchValue] = useState('');

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'USA (HH:MM AM/PM)'; // Default to 12-hour format with AM/PM

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [category, setCategory] = useState<filterHeaderType[]>([]); // Specify the type here
  const [action, setAction] = useState<filterHeaderType[]>([]);
  const [createdBy, setCreatedBy] = useState<filterHeaderType[]>([]);
  const [dateTime, setDateTime] = useState<Date | null>(null);
  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Date & Time': null, // Can handle both single date or date range
  });

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    'Performed By': [],
  });

  const [initialCategory, setInitialCategory] = useState<filterHeaderType[]>([]);
  const [initialAction, setInitialAction] = useState<filterHeaderType[]>([]);
  const [initialPerformedBy, setInitialPerformedBy] = useState<filterHeaderType[]>([]);

  // This function updates the specific date filter in the state
  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters) => ({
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
    Category: {
      name: 'Category',
      items: category,
      onChange: setCategory,
      isExpanded: true,
      fieldType: 'text', // Add field type
    },
    // Action: {
    //   name: 'Action',
    //   items: action,
    //   onChange: setAction,
    //   isExpanded: true,
    //   fieldType: 'text',
    // },
    'Performed By': {
      name: 'Performed By',
      items: createdBy,
      onChange: setCreatedBy,
      selectedDropdownValue: selectedDropdownValue['Performed By'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Performed By'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Date & Time': {
      name: 'Date & Time',
      value: dateFilters['Date & Time'], // Use dateFilters for this field
      onChange: handleDateChange('Date & Time'),
      // value: dateTime,
      // onChange: setDateTime,
      fieldType: 'dateTime', // Use 'date' to mark it as a date field
    }, // No isExpanded for date fields
  };

  const [appliedFilters, setAppliedFilters] = useState({
    category: [],
    action: [],
    performedBy: [],
    'date&Time': null,
  });

  // Fetch activity history data
  const fetchActivityHistory = async (request: Partial<GetTicketHistoryRequest> = {}) => {
    if (!ticketId) return;

    setApiLoading(true);
    try {
      const response = await ticketActivityLogApi.getTicketHistory({
        ticketId,
        page: paginationModel.page + 1, // API uses 1-based pagination
        pageSize: paginationModel.pageSize,
        sortDescending: sortModel && sortModel.length > 0 ? sortModel[0]?.sort === 'desc' : true,
        sortBy: sortModel[0]?.field === 'dateTime' ? 'Timestamp' : sortModel[0]?.field,
        searchTerm: searchValue,
        categoryFilter: appliedFilters.category.length > 0 ? appliedFilters.category.join(',') : undefined,
        ...request,
      });
      setActivityData(response);
    } catch (error) {
      console.error('Error fetching activity history:', error);
    } finally {
      setApiLoading(false);
    }
  };

  // Transform API data to match the expected format
  const transformedRows = useMemo(() => {
    if (!activityData?.items) return [];

    return activityData.items.map((item, index) => ({
      id: index + 1,
      category: item.category,
      action: item.action,
      createdBy: item.performedBy,
      date: new Date(item.dateTime).toLocaleDateString(),
      time: new Date(item.dateTime).toLocaleTimeString(),
      dateTime: new Date(item.dateTime),
      actionLink: '', // Add if needed
      redirectUrl: '', // Add if needed
    }));
  }, [activityData]);

  const customFilteredRows = useMemo(() => {
    // Since filtering is now handled by the API, we just return the transformed rows
    // Additional client-side filtering can be added here if needed
    return transformedRows;
  }, [transformedRows, appliedFilters]);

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

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      category: [],
      action: [],
      performedBy: [],
      'date&Time': null,
    });
    setCategory(initialCategory);
    setAction(initialAction);
    setCreatedBy(initialPerformedBy);
    setSearchValue('');
    setPaginationModel({ page: 0, pageSize: 100 });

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

  // Export functionality
  const handleExportToExcel = async () => {
    if (!ticketId) return;

    try {
      setApiLoading(true);
      // Calculate timezone offset in minutes
      // getTimezoneOffset() returns offset in minutes with opposite sign (negative for positive offset)
      // So we negate it to get the actual timezone offset
      const timezoneOffsetMinutes = -new Date().getTimezoneOffset();
      
      const excelBlob = await ticketActivityLogApi.exportTicketHistory({
        ticketId,
        searchTerm: searchValue,
        categoryFilter: appliedFilters.category.length > 0 ? appliedFilters.category.join(',') : undefined,
        timezoneOffsetMinutes,
      });

      // Create download link
      const url = window.URL.createObjectURL(excelBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Ticket ${ticketCode} - Activity Log.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting activity history:', error);
    } finally {
      setApiLoading(false);
    }
  };

  const columns: GridColDef[] = [
    {
      field: 'category',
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
            params.value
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
      headerName: 'Performed By',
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
                Performed By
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
                      avatarBackgroundColors.find((color) => color.id === params.value)?.color ||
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

  //   -----------------------------------------------------------------------------------------------------------------

  const [storedBannerState, setStoredBannerState] = useState<boolean>(false);
  const [bannerState, setBannerState] = useState<boolean>(false);

  const handleBannerStateChange = (state: boolean) => {
    setBannerState(state);
  };

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    if (!activityData?.items) return;

    const categoryCountMap: { [key: string]: number } = {};
    const actionCountMap: { [key: string]: number } = {};
    const performedByCountMap: { [key: string]: number } = {};

    // Iterate over the API data to count occurrences
    activityData.items.forEach((activityLog) => {
      const { category, action, performedBy } = activityLog;

      // Count categories
      if (categoryCountMap[category]) {
        categoryCountMap[category]++;
      } else {
        categoryCountMap[category] = 1;
      }

      if (actionCountMap[action]) {
        actionCountMap[action]++;
      } else {
        actionCountMap[action] = 1;
      }

      // Count performedBy
      if (performedByCountMap[performedBy]) {
        performedByCountMap[performedBy]++;
      } else {
        performedByCountMap[performedBy] = 1;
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
    const categoryArray = mapToArray(categoryCountMap);
    const actionArray = mapToArray(actionCountMap);
    const performedByArray = mapToArray(performedByCountMap);
    setCategory(categoryArray);
    setAction(actionArray);
    setCreatedBy(performedByArray);

    // Store initial states
    setInitialCategory(categoryArray);
    setInitialAction(actionArray);
    setInitialPerformedBy(performedByArray);
  }, [activityData]);

  // Initial data load
  useEffect(() => {
    if (ticketId) {
      fetchActivityHistory();
    }
  }, [ticketId, paginationModel, sortModel, searchValue, appliedFilters]);

  useEffect(() => {
    if (!transformedRows || transformedRows.length === 0) return;

    // Get unique usernames and generate colors for each
    const uniqueUsernames = new Set<string>();
    transformedRows.forEach((row) => {
      if (row.createdBy) {
        uniqueUsernames.add(row.createdBy);
      }
    });

    // Generate colors for each unique username using the utility function
    const usernameColors = generateAvatarColorsFromUsernames(Array.from(uniqueUsernames));
    setAvatarBackgroundColors(usernameColors);
  }, [transformedRows]);

  useEffect(() => {
    const storedState = localStorage.getItem('Banner') === 'true';
    setStoredBannerState(storedState);
    setBannerState(storedState);
  }, []);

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
                    {ticketCode}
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
  }, [isMounted, setComponent, ticketCode]);

  return (
    <>
      <Stack mt={2}>
        <BannerComponent
          isButtonsVisible={false}
          bannerText={activityData?.hintText || 'The page below displays the last 100 historical transactions performed on this ticket. To view all historical transactions, download the Export.'}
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
                    : 'calc(100vh - 142px)'
                  : tabletSize
                  ? 'calc(100vh - 340px)'
                  : 'calc(100vh - 247px)',
            }}
          >
            <StyledDataGrid
              rows={customFilteredRows}
              columns={columns}
              density={density}
              onDensityChange={(newDensity) => setDensity(newDensity)}
              sx={dataGridStylesListView}
              pagination={true}
              paginationMode="server"
              rowCount={activityData?.totalCount || 0}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              sortingMode="server"
              sortModel={sortModel}
              onSortModelChange={setSortModel}
              loading={apiLoading || loading}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'dateTime', sort: 'desc' }] },
              }}
              getRowClassName={(params) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100]}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              disableVirtualization
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: () =>
                  searchValue.trim() ? (
                    <CustomNoResultOverlay />
                  ) : (
                    <CustomNoRowsOverlay/>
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
                  loadingState: apiLoading || loading,
                  showFilterButton: true,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: false,
                  showExportButton: true,
                  onExportButtonClick: handleExportToExcel,
                  exportButtonText: 'Export',
                  exportButtonIcon: faDownload,
                  exportMenuItems: [
                    {
                      label: 'Export',
                      icon: faDownload,
                      onClick: () => {
                        handleExportToExcel();
                      },
                    },
                  ],
                  appliedFilterCount, // Use memoized filter count here
                  resetFilters,
                  showSearchBar: true,
                  searchPlaceholder: 'Search',
                  enableRealTimeFiltering: false,
                  onSearchSubmit: (searchValue: string) => {
                    setSearchValue(searchValue);
                  },
                },
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                      display: 'none',
                    },
                  },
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
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        handleDateChange={handleDateChange} // Pass the date change handler
        appliedFilters={appliedFilters}
      />
    </>
  );
};

export default Page;
