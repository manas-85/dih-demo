'use client';

import React, { useEffect, useState, useRef, useMemo } from 'react';
import type { FC } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { SeverityPill } from 'src/components/severity-pill';
import {
  Avatar,
  Breadcrumbs,
  Card,
  CardContent,
  Grid,
  Box,
  Link,
  Stack,
  SvgIcon,
  Table,
  TableBody,
  TableCell,
  TableRow,
  useTheme,
  Theme,
  Typography,
  useMediaQuery,
  Skeleton,
  Divider,
  Chip,
} from '@mui/material';
import {
  faListCheck,
  faSignalStrong,
  faTicket,
  faTowerCell,
  faWarehouse,
} from '@fortawesome/pro-light-svg-icons';
import { faLocationDot } from '@fortawesome/pro-solid-svg-icons';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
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
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

interface Information {
  id: number;
  title: string;
  credential: string;
}

type AppliedFilters = {
  status: string[];
  sector: string[];
  technology: string[];
  band: string[];
  mechanicalTilt: string[];
  'antennaHeight(m)': string[];
  'azimuth(°)': string[];
  onAirDate: Date[];
};

const rows = [
  {
    id: 0,
    status: 'On Air',
    sector: 'Sector A',
    technology: '4G',
    band: '2100 MHz',
    date: new Date('December 22, 2023'),
    tilt: 4,
    height: 44,
    azimuth: 10,
    statusBgOpacity: 0.2,
  },
  {
    id: 1,
    status: 'Halted',
    sector: 'Sector B',
    technology: '4G',
    band: '2100 MHz',
    date: new Date('October 19, 2023'),
    tilt: 3,
    height: 50,
    azimuth: 130,
    statusBgOpacity: 0.2,
  },
  {
    id: 2,
    status: 'On Air',
    sector: 'Sector C',
    technology: '4G',
    band: '2100 MHz',
    date: new Date('April 10, 2023'),
    tilt: 2,
    height: 70,
    azimuth: 140,
    statusBgOpacity: 0.2,
  },
];

const Information1: Information[] = [
  {
    id: 0,
    title: 'Structure Type',
    credential: 'Self Support',
  },
  {
    id: 1,
    title: 'Structure Height',
    credential: '90',
  },
  {
    id: 2,
    title: 'RF-Antenna Panel Count',
    credential: '6',
  },
  {
    id: 3,
    title: 'TWR. CO.-AC Power Source',
    credential: 'Commercial',
  },
];
const Information2: Information[] = [
  {
    id: 0,
    title: 'TWR. CO.-Utility Company',
    credential: 'SECO Energy',
  },
  {
    id: 1,
    title: 'ND-Utility Account Number',
    credential: '9603733001',
  },
  {
    id: 2,
    title: 'ND-Utility Phone/Email',
    credential: '352-429-2195 Groveland Office',
  },
  {
    id: 3,
    title: 'Fire Hazard',
    credential: 'No',
  },
];

export const SummaryDetails: FC = () => {
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [status, setStatus] = useState<filterHeaderType[]>([]);
  const [sector, setSector] = useState<filterHeaderType[]>([]);
  const [technology, setTechnology] = useState<filterHeaderType[]>([]);
  const [band, setBand] = useState<filterHeaderType[]>([]);
  const [tilt, setTilt] = useState<filterHeaderType[]>([]);
  const [height, setHeight] = useState<filterHeaderType[]>([]);
  const [azimuth, setAzimuth] = useState<filterHeaderType[]>([]);
  // const [date, setdate] = useState<Date | null>(null);
  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'On Air Date': null,
  });
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    Sector: [], // Initially empty
    'Mechanical Tilt': [],
  });

  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);
  const [initialSector, setInitialSector] = useState<filterHeaderType[]>([]);
  const [initialTechnology, setInitialTechnology] = useState<filterHeaderType[]>([]);
  const [initialBand, setInitialBand] = useState<filterHeaderType[]>([]);
  const [initialTilt, setInitialTilt] = useState<filterHeaderType[]>([]);
  const [initialHeight, setInitialHeight] = useState<filterHeaderType[]>([]);
  const [initialAzimuth, setInitialAzimuth] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    status: [],
    sector: [],
    technology: [],
    band: [],
    mechanicalTilt: [],
    'antennaHeight(m)': [],
    'azimuth(°)': [],
    onAirDate: [], // Empty array to match your `Date[]` type
  });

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
    Status: {
      name: 'Status',
      items: status,
      onChange: setStatus,
      isExpanded: true,
      fieldType: 'text', // Text field
    },
    Sector: {
      name: 'Sector',
      items: sector,
      onChange: setSector,
      selectedDropdownValue: selectedDropdownValue['Sector'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Sector'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown', // Text field
    },
    Technology: {
      name: 'Technology',
      items: technology,
      onChange: setTechnology,
      isExpanded: true,
      fieldType: 'text', // Text field
    },
    Band: {
      name: 'Band',
      items: band,
      onChange: setBand,
      isExpanded: true,
      fieldType: 'text', // Text field
    },
    'Mechanical Tilt': {
      name: 'Mechanical Tilt',
      items: tilt,
      onChange: setTilt,
      selectedDropdownValue: selectedDropdownValue['Mechanical Tilt'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Mechanical Tilt'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown', // Text field
    },
    // 'Antenna Height (m)': {
    //   name: 'Antenna Height (m)',
    //   items: height,
    //   onChange: setHeight,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field
    // },
    // 'Azimuth (°)': {
    //   name: 'Azimuth (°)',
    //   items: azimuth,
    //   onChange: setAzimuth,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field
    // },
    'On Air Date': {
      name: 'On Air Date',
      value: dateFilters['On Air Date'], // Use dateFilters for this field
      onChange: handleDateChange('On Air Date'),
      fieldType: 'date', // Mark as a date field
    },
  };

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);

    return rows.filter((row) => {
      let matches = true;

      // Apply status filter
      if (appliedFilters.status?.length > 0) {
        matches = matches && appliedFilters.status?.some((status) => row.status === status);
      }

      // Apply sector filter
      if (appliedFilters.sector?.length > 0) {
        matches = matches && appliedFilters.sector?.some((sector) => row.sector === sector);
      }

      // Apply technology filter
      if (appliedFilters.technology?.length > 0) {
        matches = matches && appliedFilters.technology?.some((tech) => row.technology === tech);
      }

      // Apply band filter
      if (appliedFilters.band?.length > 0) {
        matches = matches && appliedFilters.band?.some((band) => row.band === band);
      }

      // Apply tilt filter
      if (appliedFilters.mechanicalTilt?.length > 0) {
        matches =
          matches && appliedFilters.mechanicalTilt?.some((tilt) => row.tilt === parseInt(tilt, 10));
      }

      // Apply height filter
      if (appliedFilters['antennaHeight(m)']?.length > 0) {
        matches =
          matches &&
          appliedFilters['antennaHeight(m)']?.some((height) => row.height === parseInt(height, 10));
      }

      // Apply azimuth filter
      if (appliedFilters['azimuth(°)']?.length > 0) {
        matches =
          matches &&
          appliedFilters['azimuth(°)']?.some((azimuth) => row.azimuth === parseInt(azimuth, 10));
      }

      // Apply date filter (On Air Date)
      if (appliedFilters.onAirDate?.length > 0) {
        const rowDate = new Date(row?.date);
        const selectedDate = new Date(appliedFilters?.onAirDate[0]); // Assuming single date filter for now
        matches =
          matches &&
          rowDate.getFullYear() === selectedDate.getFullYear() &&
          rowDate.getMonth() === selectedDate.getMonth() &&
          rowDate.getDate() === selectedDate.getDate();
      }

      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');

    // Reset applied filters to their initial values
    setAppliedFilters({
      status: [],
      sector: [],
      technology: [],
      band: [],
      mechanicalTilt: [],
      'antennaHeight(m)': [],
      'azimuth(°)': [],
      onAirDate: [], // Reset to empty array
    });

    // Reset each filter's state to its initial value (e.g., initialStatus, initialSector)
    setStatus(initialStatus);
    setSector(initialSector);
    setTechnology(initialTechnology);
    setBand(initialBand);
    setTilt(initialTilt);
    setHeight(initialHeight);
    setAzimuth(initialAzimuth);
    // setdate(null); // Reset the date to null as it's a single date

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

  const columns: GridColDef[] = [
    {
      field: 'status',
      headerName: 'Status',
      type: 'string',
      editable: false,
      minWidth: 100,
      flex: 0.1,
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
                Status
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.value) {
          case 'On Air':
            color = 'info';
            break;
          case 'Draft':
            color = 'primary';
            break;
          case 'Halted':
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
                width={100}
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
      field: 'sector',
      headerName: 'Sector',
      minWidth: 100,
      flex: 0.1,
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
                SECTOR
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
      field: 'technology',
      headerName: 'Technology',
      minWidth: 100,
      flex: 0.1,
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
                TECHNOLOGY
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
      field: 'band',
      headerName: 'Band',
      minWidth: 100,
      flex: 0.1,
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
                BAND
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
      field: 'date',
      headerName: 'On Air Date',
      minWidth: 100,
      flex: 0.1,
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
                ON AIR DATE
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
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'tilt',
      headerName: 'Mechanical Tilt',
      minWidth: 100,
      flex: 0.1,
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
                MECHANICAL TILT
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
      field: 'height',
      headerName: 'Antenna Height (m)',
      minWidth: 100,
      flex: 0.1,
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
                {'Antenna Height (m)'}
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
      field: 'azimuth',
      headerName: 'Azimuth (°)',
      minWidth: 100,
      flex: 0.1,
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
                {'AZIMUTH (°)'}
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
    const statusCountMap: { [key: string]: number } = {};
    const sectorCountMap: { [key: string]: number } = {};
    const technologyCountMap: { [key: string]: number } = {};
    const bandCountMap: { [key: string]: number } = {};
    const tiltCountMap: { [key: number]: number } = {};
    const heightCountMap: { [key: number]: number } = {};
    const azimuthCountMap: { [key: number]: number } = {};

    // Iterate over the rows to count occurrences for each field
    rows.forEach((row) => {
      const { status, sector, technology, band, tilt, height, azimuth, statusBgOpacity, date } =
        row;

      // Count status
      statusCountMap[status] = (statusCountMap[status] || 0) + 1;

      // Count sector
      sectorCountMap[sector] = (sectorCountMap[sector] || 0) + 1;

      // Count technology
      technologyCountMap[technology] = (technologyCountMap[technology] || 0) + 1;

      // Count band
      bandCountMap[band] = (bandCountMap[band] || 0) + 1;

      // Count tilt
      tiltCountMap[tilt] = (tiltCountMap[tilt] || 0) + 1;

      // Count height
      heightCountMap[height] = (heightCountMap[height] || 0) + 1;

      // Count azimuth
      azimuthCountMap[azimuth] = (azimuthCountMap[azimuth] || 0) + 1;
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
    setSector(mapToArray(sectorCountMap));
    setTechnology(mapToArray(technologyCountMap));
    setBand(mapToArray(bandCountMap));
    setTilt(mapToArray(tiltCountMap));
    setHeight(mapToArray(heightCountMap));
    setAzimuth(mapToArray(azimuthCountMap));

    // Store initial states
    setInitialStatus(mapToArray(statusCountMap));
    setInitialSector(mapToArray(sectorCountMap));
    setInitialTechnology(mapToArray(technologyCountMap));
    setInitialBand(mapToArray(bandCountMap));
    setInitialTilt(mapToArray(tiltCountMap));
    setInitialHeight(mapToArray(heightCountMap));
    setInitialAzimuth(mapToArray(azimuthCountMap));
  }, []);

  //   -----------------------------------------------------------------------------------------------------------------

  return (
    <>
      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ padding: 2, paddingBottom: '16px !important' }}>
          <Grid
            container
            columnSpacing={4}
            rowSpacing={0}
          >
            <Grid
              xs={12}
              md={2}
              item
            >
              <Stack
                width="100%"
                height="100%"
                justifyContent="center"
                borderRadius="20px"
                overflow="hidden"
              >
                {loading ? (
                  <Skeleton
                    animation="wave"
                    variant="rounded"
                    sx={{
                      minWidth: 100,
                      minHeight: 200,
                    }}
                  />
                ) : (
                  <img src="/assets/locationMedia/location-placeholder.png" />
                )}
              </Stack>
            </Grid>
            <Grid
              xs={12}
              md={10}
              item
            >
              <Stack height="100%">
                <Stack
                  height="100%"
                  direction="row"
                  justifyContent="space-between"
                >
                  <Stack gap={0.5}>
                    <Typography variant="h6">
                      {loading ? (
                        <Skeleton
                          width={100}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        'FL04A'
                      )}
                    </Typography>
                    <Typography variant="body2">
                      {' '}
                      {loading ? (
                        <Skeleton
                          width={250}
                          height={15}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        '4481 County Rd suite 772, Linden, FL'
                      )}
                    </Typography>
                    <Stack
                      mt={0.5}
                      direction="row"
                      gap={1}
                      alignItems="center"
                    >
                      {loading ? (
                        <Skeleton
                          width={275}
                          height={15}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        <>
                          <SvgIcon sx={{ fontSize: '16px', color: 'primary.main' }}>
                            <FontAwesomeIcon icon={faLocationDot} />
                          </SvgIcon>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={0.5}
                          >
                            <Typography variant="body2">Latitude: </Typography>
                            <Typography
                              variant="body2"
                              fontWeight={600}
                            >
                              28.5636
                            </Typography>
                          </Stack>
                          <Stack
                            ml={0.5}
                            direction="row"
                            alignItems="center"
                            gap={0.5}
                          >
                            <Typography variant="body2">Longitude: </Typography>
                            <Typography
                              variant="body2"
                              fontWeight={600}
                            >
                              -82.0242
                            </Typography>
                          </Stack>
                        </>
                      )}
                    </Stack>
                  </Stack>
                  <Stack
                    direction="row"
                    gap={6}
                  >
                    <Stack
                      gap={1}
                      direction="row"
                      alignItems="center"
                    >
                      {loading ? (
                        <Skeleton
                          width={100}
                          height={45}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        <>
                          <SvgIcon sx={{ fontSize: '28px', color: '#6C737F' }}>
                            <FontAwesomeIcon icon={faSignalStrong} />
                          </SvgIcon>
                          <Stack>
                            <Typography variant="body2">Site Status</Typography>
                            <Chip
                              label="On Air"
                              variant="filled"
                              color="primary"
                              size="small"
                              sx={{ fontSize: '12px', width: '60px' }}
                            />
                          </Stack>
                        </>
                      )}
                    </Stack>
                    <Stack
                      gap={1}
                      direction="row"
                      alignItems="center"
                    >
                      {loading ? (
                        <Skeleton
                          width={100}
                          height={45}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        <>
                          <SvgIcon sx={{ fontSize: '28px', color: '#6C737F' }}>
                            <FontAwesomeIcon icon={faTowerCell} />
                          </SvgIcon>
                          <Stack>
                            <Typography variant="body2">Category</Typography>
                            <Typography variant="subtitle2">Outdoor</Typography>
                          </Stack>
                        </>
                      )}
                    </Stack>
                  </Stack>
                </Stack>
                <Divider />
                <Stack
                  height="100%"
                  direction="row"
                  spacing={2}
                  alignItems="flex-end"
                  justifyContent="space-between"
                >
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton
                        width={100}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <Typography variant="body2">Location Type</Typography>
                        <Typography variant="subtitle2">RAN</Typography>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton
                        width={100}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <Typography variant="body2">Region</Typography>
                        <Typography variant="subtitle2">Panhandle</Typography>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton
                        width={100}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <Typography variant="body2">City</Typography>
                        <Typography variant="subtitle2">Webster</Typography>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton
                        width={100}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <Typography variant="body2">State</Typography>
                        <Typography variant="subtitle2">FL</Typography>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton
                        width={100}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <Typography variant="body2">Location Manager</Typography>
                        <Stack
                          alignItems="center"
                          gap={1}
                          direction="row"
                        >
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor: '#C9C9FF',
                            }}
                            {...stringAvatar('Matthew Pattison')}
                          />
                          <Typography variant="subtitle2">Matthew Pattison</Typography>
                        </Stack>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton
                        width={100}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <Typography variant="body2">Field Engineer</Typography>
                        <Stack
                          alignItems="center"
                          gap={1}
                          direction="row"
                        >
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor: '#BBFFDD',
                            }}
                            {...stringAvatar('Brandon Williams')}
                          />
                          <Typography variant="subtitle2">Brandon Williams</Typography>
                        </Stack>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton
                        width={100}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <Typography variant="body2">Clutter</Typography>
                        <Typography variant="subtitle2">Rural</Typography>
                      </>
                    )}
                  </Stack>
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ padding: 2, paddingBottom: '16px !important' }}>
          <Grid
            container
            columnSpacing={2}
            rowSpacing={0}
          >
            <Grid
              xs={12}
              md={8}
              item
            >
              <Stack
                height="100%"
                gap={2}
              >
                <Stack
                  height="70%"
                  direction="row"
                >
                  <Stack
                    width="50%"
                    mx={3}
                  >
                    {' '}
                    <Table>
                      <TableBody>
                        {Information1.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <Typography
                                variant="subtitle2"
                                sx={{ fontWeight: 400 }}
                              >
                                {loading ? <Skeleton width={200} /> : item.title}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600 }}
                              >
                                {loading ? <Skeleton width={100} /> : item.credential}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Stack>
                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{ borderColor: '#EFEFEF' }}
                  />
                  <Stack
                    width="50%"
                    mx={3}
                  >
                    {' '}
                    <Table>
                      <TableBody>
                        {Information2.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <Typography
                                variant="subtitle2"
                                sx={{ fontWeight: 400 }}
                              >
                                {loading ? <Skeleton width={200} /> : item.title}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600 }}
                              >
                                {loading ? <Skeleton width={100} /> : item.credential}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Stack>
                </Stack>
                <Stack
                  height="30%"
                  direction="row"
                  spacing={2}
                  p={3}
                  alignItems="center"
                  justifyContent="space-around"
                  sx={{
                    borderRadius: '12px',
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? theme.palette.neutral[700] : '#F5F7FF',
                  }}
                >
                  <Stack
                    gap={2}
                    direction="row"
                    alignItems="center"
                  >
                    {loading ? (
                      <Skeleton
                        width={95}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <SvgIcon sx={{ fontSize: '28px', color: 'primary.main' }}>
                          <FontAwesomeIcon icon={faTowerCell} />
                        </SvgIcon>
                        <Stack>
                          <Typography variant="body2">Projects</Typography>
                          <Typography variant="subtitle2">5</Typography>
                        </Stack>
                      </>
                    )}
                  </Stack>
                  <Stack
                    gap={2}
                    direction="row"
                    alignItems="center"
                  >
                    {loading ? (
                      <Skeleton
                        width={95}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <SvgIcon sx={{ fontSize: '28px', color: 'primary.main' }}>
                          <FontAwesomeIcon icon={faWarehouse} />
                        </SvgIcon>
                        <Stack>
                          <Typography variant="body2">Assets</Typography>
                          <Typography variant="subtitle2">320</Typography>
                        </Stack>
                      </>
                    )}
                  </Stack>
                  <Stack
                    gap={2}
                    direction="row"
                    alignItems="center"
                  >
                    {loading ? (
                      <Skeleton
                        width={95}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <SvgIcon sx={{ fontSize: '28px', color: 'primary.main' }}>
                          <FontAwesomeIcon icon={faTicket} />
                        </SvgIcon>
                        <Stack>
                          <Typography variant="body2">Tickets</Typography>
                          <Typography variant="subtitle2">12</Typography>
                        </Stack>
                      </>
                    )}
                  </Stack>
                  {/* <Stack
                      gap={2}
                      direction="row"
                      alignItems="center"
                    >
                      {loading ? (
                        <Skeleton
                          width={95}
                          height={45}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        <>
                          <SvgIcon sx={{ fontSize: '28px', color: 'primary.main' }}>
                            <FontAwesomeIcon icon={faListCheck} />
                          </SvgIcon>
                          <Stack>
                            <Typography variant="body2">Tasks</Typography>
                            <Typography variant="subtitle2">20</Typography>
                          </Stack>
                        </>
                      )}
                    </Stack> */}
                </Stack>
              </Stack>
            </Grid>
            <Grid
              xs={12}
              md={4}
              item
            >
              <Stack
                width="100%"
                height="100%"
              >
                {loading ? (
                  <Skeleton
                    // width={100}
                    // height={45}
                    animation="wave"
                    variant="rounded"
                    sx={{ minWidth: 100, minHeight: 300 }}
                  />
                ) : (
                  <iframe
                    src="https://maps.google.com/maps?width=100%25&amp;height=600&amp;hl=en&amp;q=4481%20County%20Rd%20suite%20772,%20Linden,%20FL+(My%20Business%20Name)&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=B&amp;output=embed"
                    style={{
                      width: '100%',
                      height: '100%',
                      minHeight: '214px',
                      objectFit: 'cover',
                      borderRadius: '20px',
                    }}
                    loading="eager"
                    frameBorder="0"
                  />
                )}
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ padding: 0, paddingBottom: '0px !important' }}>
          <div style={{ minHeight: '255px' }}>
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
                sorting: { sortModel: [{ field: 'partName', sort: 'asc' }] },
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
                  showFilterButton: false,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: true,
                  appliedFilterCount, // Use memoized filter count here
                  resetFilters,
                  showCustomMenuButton: true,
                  showEllipsisButton: false,
                },
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:nth-child(2), & .MuiDataGrid-columnsManagement > label:last-child`]:
                      {
                        display: 'none',
                      },
                  },
                },
              }}
              // slots={{
              //   toolbar: () => (
              //     <CustomToolbar
              //       loadingState={loading}
              //       showCustomMenuButton={true}
              //       showEllipsisButton={false}
              //     />
              //   ),
              //   noRowsOverlay: CustomNoRowsOverlay,
              //   noResultsOverlay: CustomNoResultOverlay,
              // }}
              // slotProps={{
              //   columnsPanel: {
              //     sx: {
              //       [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:nth-child(2), & .MuiDataGrid-columnsManagement > label:last-child`]:
              //         {
              //           display: 'none',
              //         },
              //     },
              //   },
              // }}
            />
          </div>
        </CardContent>
      </Card>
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
