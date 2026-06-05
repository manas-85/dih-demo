'use client';

import { Box, Button, Card, IconButton, MenuItem, Stack, styled, Menu, InputAdornment, Avatar, Skeleton, Typography } from '@mui/material';

import Grid from '@mui/material/Unstable_Grid2';
import React, { ElementRef, useEffect, useState, useMemo } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { useRouter } from 'src/lib/hooks/use-router';
import { DataGridPro, GridColDef, GridDensity, GridSortModel } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowsRotate, faDownload, faEllipsisStrokeVertical } from '@fortawesome/pro-light-svg-icons';
import NextLink from 'next/link';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { generateAvatarColorsFromUsernames } from '@/lib/utils/avatar-utils';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  formatCustomTime,
  replaceWithAnchorTag,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import BannerComponent from 'src/components/bannercomponent/banner-component';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AdvancedFiltersPanel from 'src/custom-components/custom-filter-view/custom-filter-view';
import { locationsApi } from 'src/app/api/locations';
import { LocationActivityHistoryResponse, LocationActivityHistoryRequest } from '@/types/location-types';
import { useParams } from 'next/navigation';
import { useGridDensity, useDateTimeFormats, useFilterPanel, useMenuAnchor } from '@/custom-hooks';
import { useFilterCategories } from '@/app/dashboard/locations/hooks';

const Page = () => {
  const router = useRouter();
  const params = useParams();
  const locationId = params.id as string;
  const locationCode = params?.locationCode as string;
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const projectMenu = useMenuAnchor();
  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();
  const [density, setDensity] = useGridDensity();

  // API state management
  const [activityData, setActivityData] = useState<LocationActivityHistoryResponse | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 100,
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [searchValue, setSearchValue] = useState('');

  // Fetch activity history data
  const fetchActivityHistory = async (request: LocationActivityHistoryRequest = {}) => {
    if (!locationId) return;

    setApiLoading(true);
    try {
      const response = await locationsApi.getLocationActivityHistory(locationId, {
        page: paginationModel.page + 1, // API uses 1-based pagination
        pageSize: paginationModel.pageSize,
        sortDescending: sortModel && sortModel.length > 0 ? sortModel[0]?.sort === 'desc' : true,
        sortBy: sortModel[0]?.field === 'dateTime' ? 'Timestamp' : sortModel[0]?.field,
        searchTerm: searchValue,
        categoryFilter: appliedFilters['category'].length > 0 ? appliedFilters['category'].join(',') : undefined,
        ...request,
      });
      setActivityData(response);
    } catch (error) {
      console.error('Error fetching activity history:', error);
    } finally {
      setApiLoading(false);
    }
  };

  const {
    openAdvanceFilters, isDocktToLeft, advancedFiltersPanelRef,
    filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl,
    isFilterActive, setFilterActive,
    onCustomFilterButtonClick, handleCloseAdvanceFilters, handleDockChange,
  } = useFilterPanel();

  const ACTIVITY_FILTER_CATEGORIES = useMemo(() => [
    { name: 'Category', fieldType: 'text' as const },
    { name: 'Performed By', fieldType: 'dropdown' as const },
    { name: 'Date & Time', fieldType: 'date' as const },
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
    dateFilters,
    handleDateChange,
    selectedDropdownValue,
    handleDropdownValueChange,
  } = useFilterCategories(ACTIVITY_FILTER_CATEGORIES, advancedFiltersPanelRef);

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

  const resetFilters = () => {
    resetFilterCategories();
    setSearchValue('');
    setPaginationModel({ page: 0, pageSize: 100 });
  };

  // Export functionality
  const handleExportToExcel = async () => {
    if (!locationId) return;

    try {
      setApiLoading(true);
      const timezoneOffsetMinutes = new Date().getTimezoneOffset();
      const excelBlob = await locationsApi.exportLocationActivityHistoryToExcel(locationId, {
        searchTerm: searchValue,
        categoryFilter: appliedFilters['category'].length > 0 ? appliedFilters['category'].join(',') : undefined,
        timezoneOffsetMinutes,
      });

      // Create download link
      const url = window.URL.createObjectURL(excelBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${locationCode} Activity Log.xlsx`;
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

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    projectMenu.handleClick(event);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  const handleClose = () => {
    projectMenu.handleClose();
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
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
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Category
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>,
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
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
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
              <Skeleton animation='wave' variant='rounded' width={300} />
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
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Performed By
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={100} />
          ) : (
            <Box>
              <Stack direction='row' gap={0.5} alignItems='center'>
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                    backgroundColor: avatarBackgroundColors.find(color => color.id === params.value)?.color || '#FFFFFF',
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
              <Skeleton animation='wave' variant='rounded' width={160} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Date & Time
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={160} />
          ) : (
            <Box>
              {formatCustomCompleteDate(params.value, storedDateFormat)} - {formatCustomTime(params.row.time, storedTimeFormat)}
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

  //   -----------------------------------------------------------------------------------------------------------------

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const [storedBannerState, setStoredBannerState] = useState<boolean>(false);
  const [bannerState, setBannerState] = useState<boolean>(false);

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    if (!activityData?.items) return;

    const categoryCountMap: { [key: string]: number } = {};
    const actionCountMap: { [key: string]: number } = {};
    const performedByCountMap: { [key: string]: number } = {};

    // Iterate over the API data to count occurrences
    activityData.items.forEach(activityLog => {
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

    initializeCategories({
      'Category': categoryArray,
      'Performed By': performedByArray,
    });
  }, [activityData]);

  // Initial data load
  useEffect(() => {
    if (locationId) {
      fetchActivityHistory();
    }
  }, [locationId, paginationModel, sortModel, searchValue, appliedFilters]);

  useEffect(() => {
    const storedState = localStorage.getItem('Banner') === 'true';
    setStoredBannerState(storedState);
    setBannerState(storedState);
  }, []);

  const handleBannerStateChange = (state: boolean) => {
    setBannerState(state);
  };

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
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack direction='row' justifyItems='center' alignItems='center' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.locations.index} variant='h2'>
                    Locations
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    <Stack direction='row' justifyItems='center' alignItems='center' gap={2}>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: '20px',
                        }}
                      >
                        {locationCode}
                      </Typography>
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
  }, [isMounted, setComponent, locationCode]);

  return (
    <>
      <Stack mt={2}>
        <BannerComponent
          isButtonsVisible={false}
          bannerText='The page below displays the last 100 historical transactions performed on this location. To view all historical transactions, download the Export.'
          title='Hint'
          onBannerStateChange={handleBannerStateChange} // Pass the callback to BannerComponent
        />
        <Card>
          <div
            style={{
              height:
                storedBannerState || bannerState
                  ? tabletSize
                    ? 'calc(100dvh - 216px)'
                    : 'calc(100dvh - 128px)'
                  : tabletSize
                    ? 'calc(100dvh - 340px)'
                    : 'calc(100dvh - 233px)',
            }}
          >
            <StyledDataGrid
              rows={customFilteredRows}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: any) => setDensity(newDensity)}
              sx={dataGridStylesListView}
              pagination={true}
              paginationMode='server'
              rowCount={activityData?.totalCount || 0}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              sortingMode='server'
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
              getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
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
                        handleExportToExcel;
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
                    /* [`& .MuiDataGrid-columnsManagement > label:last-child`]: {
                      display: 'none',
                    }, */
                  },
                },
              }}
              // slots={{
              //   toolbar: () => <CustomToolbar loadingState={loading} />,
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
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
                {
                  newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                }
              }}
            />
          </div>
        </Card>
      </Stack>
      <Menu
        id='project-menu'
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
