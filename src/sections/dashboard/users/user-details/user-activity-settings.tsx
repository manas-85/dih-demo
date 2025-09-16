import React, { ElementRef, useMemo, useState, useEffect, useRef } from 'react';
import { subDays, subHours, subMinutes } from 'date-fns';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import { GridColDef } from '@mui/x-data-grid';
import { Box, Skeleton, Typography } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileExport, faTableColumns, faBars } from '@fortawesome/pro-light-svg-icons';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  StyledDataGrid,
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type AppliedFilters = {
  loginType: string[];
  iPAddress: string[];
  client: string[];
  lastLogin: Date | null;
};
const now = new Date();

const rows = [
  {
    id: 1,
    last: 'October 22, 2024 | 09:41 AM',
    ip: '192.168.1.1',
    type: 'Credential login',
    client: 'Chrome, Mac OS 10.15.7',
  },
  {
    id: 2,
    last: 'September 18, 2024 | 10:41 AM',
    ip: '192.168.100.1',
    type: '2FA',
    client: 'Safari, iOS 14',
  },
  {
    id: 3,
    last: 'August 18, 2024 | 11:41 AM',
    ip: '192.168.120.3',
    type: 'SSO Login',
    client: 'Firefox, Windows 10',
  },
];

export const UserActivitySettings = () => {
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [type, setType] = useState<filterHeaderType[]>([]);
  const [ip, setIP] = useState<filterHeaderType[]>([]);
  const [client, setClient] = useState<filterHeaderType[]>([]);

  const [initialType, setInitialType] = useState<filterHeaderType[]>([]);
  const [initialIP, setInitialIP] = useState<filterHeaderType[]>([]);
  const [initialClient, setInitialClient] = useState<filterHeaderType[]>([]);

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Last Login': null,
  });
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    'Login Type': [], // Initially empty
    'IP Address': [], 
    'Client': [],

  });
  const [appliedFilters, setAppliedFilters] = useState({
    loginType: [],
    iPAddress: [],
    client: [],
    lastLogin: null,
  });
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

  // Mapping column header names to corresponding data and state setters
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    'Login Type': {
      name: 'Login Type',
      items: type,
      onChange: setType,
      selectedDropdownValue: selectedDropdownValue['Login Type'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Login Type'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown', // Add field type
    },
    'IP Address': {
      name: 'IP Address',
      items: ip,
      onChange: setIP,
      selectedDropdownValue: selectedDropdownValue['IP Address'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('IP Address'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    Client: {
      name: 'Client',
      items: client,
      onChange: setClient,
      selectedDropdownValue: selectedDropdownValue['Client'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Client'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Last Login': {
      name: 'Last Login',
      value: dateFilters['Last Login'], // Use dateFilters for this field
      onChange: handleDateChange('Last Login'), // Use generic date change handler
      fieldType: 'dateTime', // Date field
    },
  };
  // Memoize customFilteredRows to avoid unnecessary recalculations
  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return rows.filter((row) => {
      let matches = true;

      if (appliedFilters?.loginType?.length > 0) {
        matches = matches && appliedFilters.loginType?.some((type) => row.type === type);
      }

      if (appliedFilters?.iPAddress?.length > 0) {
        matches = matches && appliedFilters.iPAddress?.some((ip) => row.ip === ip);
      }

      if (appliedFilters?.client?.length > 0) {
        matches = matches && appliedFilters.client?.some((client) => row.client === client);
      }

      if (appliedFilters?.lastLogin) {
        const rowDate = row?.last;
        // Split the rowDate into date and time parts
        const [datePart, timePart] = rowDate.split('|').map((part) => part.trim());

        const timeString = String(timePart); // Ensure it's a string

        // If you need the time in 24-hour format
        const time24 = formatCustomTime(timeString, 'HH:mm'); // Assuming formatCustomTime handles the conversion to 24-hour format
        // Convert time24 into hours and minutes
        const [hours, minutes] = time24.split(':').map(Number); // Extract hours and minutes as numbers

        // Create a Date object for the row's date
        const combinedRowDateTime = new Date(datePart); // Use the datePart as base
        combinedRowDateTime.setHours(hours, minutes, 0, 0); // Set hours, minutes, and seconds

        // Parse the selected date and time from filters
        const selectedDateTime = new Date(appliedFilters?.lastLogin);

        // if (!isNaN(combinedRowDateTime.getTime()) && !isNaN(selectedDateTime.getTime())) {
        if (!isNaN(selectedDateTime.getTime())) {
          // Compare the date and time parts
          matches =
            matches &&
            combinedRowDateTime.getFullYear() === selectedDateTime.getFullYear() &&
            combinedRowDateTime.getMonth() === selectedDateTime.getMonth() &&
            combinedRowDateTime.getDate() === selectedDateTime.getDate() &&
            combinedRowDateTime.getHours() === selectedDateTime.getHours() &&
            combinedRowDateTime.getMinutes() === selectedDateTime.getMinutes();
        } else {
          console.error('Invalid DateTime:', {
            selectedDateTime: appliedFilters?.lastLogin,
          });
        }
      }
      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      loginType: [],
      iPAddress: [],
      client: [],
      lastLogin: null,
    });
    setType(initialType);
    setIP(initialIP);
    setClient(initialClient);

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
  };

  const columns: GridColDef[] = [
    {
      field: 'type',
      headerName: 'Login Type',
      minWidth: 160,
      flex: 0.5,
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
                Login Type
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
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
    },
    {
      field: 'ip',
      headerName: 'IP Address',
      type: 'number',
      editable: false,
      minWidth: 140,
      flex: 0.3,
      align: 'left',
      headerAlign: 'left',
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
                IP Address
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
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
    },
    {
      field: 'client',
      headerName: 'Client',
      type: 'string',
      editable: false,
      minWidth: 160,
      flex: 0.4,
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
                Client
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
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
    },
    {
      field: 'last',
      headerName: 'Last Login',
      type: 'string',
      editable: false,
      minWidth: 160,
      flex: 0.4,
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
                Last Login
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
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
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

  //   ----------------------------------------------------------------------------------------------------------------

  useEffect(() => {
    const typeCountMap: { [key: string]: number } = {};
    const ipCountMap: { [key: string]: number } = {};
    const clientCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    rows.forEach((rows) => {
      const { type, ip, client } = rows;

      typeCountMap[type] = (typeCountMap[type] || 0) + 1;

      ipCountMap[ip] = (ipCountMap[ip] || 0) + 1;

      clientCountMap[client] = (clientCountMap[client] || 0) + 1;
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

    setType(mapToArray(typeCountMap));
    setIP(mapToArray(ipCountMap));
    setClient(mapToArray(clientCountMap));

    setInitialType(mapToArray(typeCountMap));
    setInitialIP(mapToArray(ipCountMap));
    setInitialClient(mapToArray(clientCountMap));
  }, []);

  return (
    <Stack spacing={4}>
      <Grid container>
        <Grid
          xl={12}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          <Card>
            <div style={{ height: 'calc(100vh - 142px)' }}>
              <StyledDataGrid
                rows={customFilteredRows}
                columns={columns}
                density="compact"
                sx={dataGridStylesListView}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                }}
                pageSizeOptions={[25, 50, 100]}
                disableRowSelectionOnClick
                disableVirtualization
                slots={{
                  toolbar: CustomToolbar,
                  // noRowsOverlay: CustomNoRowsOverlay,
                  // noResultsOverlay: CustomNoResultOverlay,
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
                    showCustomMenuButton: false,
                    showInviteButton: false,
                    showEllipsisButton: false,
                    showEllipsisMenuButton: false,
                    showFilterButton: false,
                    onCustomFilterButtonClick,
                    showCustomFilterButton: true,
                    appliedFilterCount, // Use memoized filter count here
                    resetFilters,
                  },
                }}
                // slots={{
                //   toolbar: () => (
                //     <CustomToolbar
                //       loadingState={loading}
                //       showCustomMenuButton={false}
                //       showInviteButton={false}
                //       showEllipsisButton={false}
                //       showEllipsisMenuButton={false}
                //     />
                //   ),
                // }}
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
            </div>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
};
