'use client';

import {
  Box,
  Card,
  Stack,
  Avatar,
  Skeleton,
  Typography,
} from '@mui/material';
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useParams } from 'next/navigation';
import {
  GridColDef,
  GridDensity,
  GridSortModel,
} from '@mui/x-data-grid-pro';
import { faDownload } from '@fortawesome/pro-light-svg-icons';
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
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import { assetActivityLogApi } from 'src/app/api/assets/activity-log';
import { GetAssetHistoryRequest, GetAssetHistoryResponse } from '@/types/assets';
import { AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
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
  const params = useParams();
  const assetId = params.assetId as string;
  const assetName = params.assetName as string;
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  // API state management
  const [activityData, setActivityData] = useState<GetAssetHistoryResponse | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 100,
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [searchValue, setSearchValue] = useState('');

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'USA (HH:MM AM/PM)'; // Default to 12-hour format with AM/PM

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [category, setCategory] = useState<filterHeaderType[]>([]);
  const [createdBy, setCreatedBy] = useState<filterHeaderType[]>([]);
  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Date & Time': null,
  });

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[];
  }>({
    'Performed By': [],
  });

  const [initialCategory, setInitialCategory] = useState<filterHeaderType[]>([]);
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
  const fetchActivityHistory = async (request: Partial<GetAssetHistoryRequest> = {}) => {
    if (!assetId) return;

    setApiLoading(true);
    try {
      const response = await assetActivityLogApi.getAssetHistory({
        assetId,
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
      actionLink: '',
      redirectUrl: '',
    }));
  }, [activityData]);

  const customFilteredRows = useMemo(() => {
    // Since filtering is now handled by the API, we just return the transformed rows
    return transformedRows;
  }, [transformedRows]);

  const resetFilters = () => {
    setAppliedFilters({
      category: [],
      action: [],
      performedBy: [],
      'date&Time': null,
    });
    setCategory(initialCategory);
    setCreatedBy(initialPerformedBy);
    setSearchValue('');
    setPaginationModel({ page: 0, pageSize: 100 });

    if (advancedFiltersPanelRef.current) {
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
    setOpenAdvanceFilters(true);
  };

  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const handleDockChange = () => {
    // Dock change handler - can be extended if needed
  };

  const handleApplyFilters = (filters: any) => {
    setAppliedFilters(filters);
  };

  // Export functionality
  const handleExportToExcel = async () => {
    if (!assetId) return;

    try {
      setApiLoading(true);
      const timezoneOffsetMinutes = -new Date().getTimezoneOffset();
      
      const excelBlob = await assetActivityLogApi.exportAssetHistory({
        assetId,
        searchTerm: searchValue,
        categoryFilter: appliedFilters.category.length > 0 ? appliedFilters.category.join(',') : undefined,
        timezoneOffsetMinutes,
      });

      // Create download link
      const url = window.URL.createObjectURL(excelBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Asset ${decodeURIComponent(assetName)} - Activity Log.xlsx`;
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
  ];

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
    .map((column) => {
      const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
      if (category) {
        return {
          name: category.name,
          items: category.items || [],
          value: category.value || null,
          onChange: category.onChange,
          isExpanded: category.isExpanded,
          selectedDropdownValue: category.selectedDropdownValue || [],
          setSelectedDropdownValue: category.setSelectedDropdownValue,
          fieldType: category.fieldType,
        };
      }
      return null;
    })
    .filter(Boolean) as FilterCategoryMapping[];

  const [storedBannerState, setStoredBannerState] = useState<boolean>(false);
  const [bannerState, setBannerState] = useState<boolean>(false);

  const handleBannerStateChange = (state: boolean) => {
    setBannerState(state);
  };

  useEffect(() => {
    if (!activityData?.items) return;

    const categoryCountMap: { [key: string]: number } = {};
    const performedByCountMap: { [key: string]: number } = {};

    activityData.items.forEach((activityLog) => {
      const { category, performedBy } = activityLog;

      if (categoryCountMap[category]) {
        categoryCountMap[category]++;
      } else {
        categoryCountMap[category] = 1;
      }

      if (performedByCountMap[performedBy]) {
        performedByCountMap[performedBy]++;
      } else {
        performedByCountMap[performedBy] = 1;
      }
    });

    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1,
          label: key,
          count: countMap[key],
          checked: false,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

    const categoryArray = mapToArray(categoryCountMap);
    const performedByArray = mapToArray(performedByCountMap);
    setCategory(categoryArray);
    setCreatedBy(performedByArray);

    setInitialCategory(categoryArray);
    setInitialPerformedBy(performedByArray);
  }, [activityData]);

  // Initial data load
  useEffect(() => {
    if (assetId) {
      fetchActivityHistory();
    }
  }, [assetId, paginationModel, sortModel, searchValue, appliedFilters]);

  useEffect(() => {
    if (!transformedRows || transformedRows.length === 0) return;

    const uniqueUsernames = new Set<string>();
    transformedRows.forEach((row) => {
      if (row.createdBy) {
        uniqueUsernames.add(row.createdBy);
      }
    });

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
                    href={paths.dashboard.assets.assetManagement.index}
                    variant="h2"
                  >
                    Assets
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    {atob(decodeURIComponent(assetName)) || 'Asset'}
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
  }, [isMounted, setComponent, assetName]);

  return (
    <>
      <Stack mt={2}>
        <BannerComponent
          isButtonsVisible={false}
          bannerText={activityData?.hintText || 'The page below displays the last 100 historical transactions performed on this asset. To view all historical transactions, download the Export.'}
          title="Hint"
          onBannerStateChange={handleBannerStateChange}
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
              onRowSelectionModelChange={(newRowSelectionModel) => {
                setRowSelectionModel(newRowSelectionModel.length > 0);
              }}
            />
          </div>
        </Card>
      </Stack>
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
