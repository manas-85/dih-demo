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
import { faListCheck, faMemoCircleInfo, faServer, faSignalStrong, faTicket, faTowerCell, faWarehouse } from '@fortawesome/pro-light-svg-icons';
import { faLocationDot } from '@fortawesome/pro-solid-svg-icons';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import { LocationSummaryResponse } from '@/types/location-types';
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
import { googleMapConfig } from '@/config';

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

interface SummaryDetailsProps {
  locationSummary?: LocationSummaryResponse;
  loading?: boolean;
}

export const SummaryDetails: FC<SummaryDetailsProps> = ({ locationSummary, loading: externalLoading }) => {
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  const internalLoading = useLoadingDelay(1000);
  const loading = externalLoading || internalLoading;
  const theme = useTheme();

  const googleMapsAPIKey = googleMapConfig.apiKey;

  // Helper function to handle null/undefined values
  const getValueOrFallback = (value: any, fallback: string = '--'): string => {
    if (value === null || value === undefined || value === '') {
      return fallback;
    }
    return String(value);
  };

  // Split nonRepeatableFields into two halves for display
  const nonRepeatableFields = locationSummary?.nonRepeatableFields || [];
  const midPoint = Math.ceil(nonRepeatableFields.length / 2);
  const firstHalfFields = nonRepeatableFields.slice(0, midPoint);
  const secondHalfFields = nonRepeatableFields.slice(midPoint);

  // Get repeatable sections data for the table
  const repeatableSections = locationSummary?.repeatableSections || [];
  const firstRepeatableSection = repeatableSections[0];
  const tableInstances = firstRepeatableSection?.instances || [];

  // Get column headers from the first instance's fields
  const columnHeaders = tableInstances.length > 0 ? tableInstances[0].fields.map(field => field.key) : [];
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

  const handleDateChange = (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
    setDateFilters(prevFilters => ({
      ...prevFilters,
      [categoryName]: date, // Update the date or date range in the filters
    }));
  };
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue(prevValues => ({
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

  // Transform repeatable sections instances into table rows
  const tableRows = useMemo(() => {
    return tableInstances.map((instance, instanceIndex) => {
      const row: any = {
        id: instance.id || instanceIndex,
        instanceNumber: instance.instanceNumber,
        instanceName: instance.instanceName,
      };

      // Map each field to a column
      instance.fields.forEach((field, fieldIndex) => {
        row[`field_${fieldIndex}`] = field.value;
      });

      return row;
    });
  }, [tableInstances]);

  // Search functionality
  const [searchValue, setSearchValue] = useState('');

  const customFilteredRows = useMemo(() => {
    let filteredRows = tableRows;
    // Apply search filter
    if (searchValue.trim()) {
      const searchTerm = searchValue.toLowerCase().trim();
      filteredRows = filteredRows.filter(row => {
        // Search across all field values
        return Object.values(row).some(value => {
          if (value === null || value === undefined) return false;
          return String(value).toLowerCase().includes(searchTerm);
        });
      });
    }

    // Apply other filters if needed (you can implement this based on your requirements)
    // For now, we'll keep the existing filter structure but with empty data

    return filteredRows;
  }, [appliedFilters, tableRows, searchValue]);

  const resetFilters = () => {
    console.log('reset filters');

    // Reset search value
    setSearchValue('');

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

    Object.keys(appliedFilters).forEach(key => {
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

    locationSummary?.repeatableSections.forEach(section => {
      section.instances.forEach(instance => {
        instance.fields.forEach(field => {
          console.log(field.key, field.value);
        });
      });
    });
  };

  // Generate dynamic columns based on repeatable sections data
  const columns: GridColDef[] = columnHeaders.map((header, index) => ({
    field: `field_${index}`,
    headerName: header.toUpperCase(),
    minWidth: 100,
    flex: 0.1,
    display: 'flex',
    renderHeader: () => {
      return (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={140} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              {header.toUpperCase()}
            </Typography>
          )}
        </>
      );
    },
    renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : getValueOrFallback(params.value)}</>,
  }));

  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
    .map(column => {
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
    // For now, we'll keep the existing filter setup but with empty data
    // You can implement dynamic filter generation based on repeatable sections data if needed

    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1,
          label: key,
          count: countMap[key],
          checked: false,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

    // Initialize with empty arrays for now
    const emptyArray = mapToArray({});
    setStatus(emptyArray);
    setSector(emptyArray);
    setTechnology(emptyArray);
    setBand(emptyArray);
    setTilt(emptyArray);
    setHeight(emptyArray);
    setAzimuth(emptyArray);

    // Store initial states
    setInitialStatus(emptyArray);
    setInitialSector(emptyArray);
    setInitialTechnology(emptyArray);
    setInitialBand(emptyArray);
    setInitialTilt(emptyArray);
    setInitialHeight(emptyArray);
    setInitialAzimuth(emptyArray);
  }, []);

  //   -----------------------------------------------------------------------------------------------------------------

  return (
    <>
      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ padding: 2, paddingBottom: '16px !important' }}>
          <Grid container columnSpacing={4} rowSpacing={0}>
            <Grid xs={12} md={2} item>
              <Stack width='100%' height='100%' justifyContent='center' borderRadius='20px' overflow='hidden'>
                {loading ? (
                  <Skeleton
                    animation='wave'
                    variant='rounded'
                    sx={{
                      minWidth: 100,
                      minHeight: 200,
                    }}
                  />
                ) : (
                  <img src={locationSummary?.primaryImage?.downloadUrl || '/assets/locationMedia/location-placeholder.png'} />
                )}
              </Stack>
            </Grid>
            <Grid xs={12} md={10} item>
              <Stack height='100%'>
                <Stack height='100%' direction='row' justifyContent='space-between'>
                  <Stack gap={0.5}>
                    <Typography variant='h6'>
                      {loading ? <Skeleton width={100} animation='wave' variant='rounded' /> : getValueOrFallback(locationSummary?.locationCode)}
                    </Typography>
                    <Typography variant='body2'>
                      {' '}
                      {loading ? (
                        <Skeleton width={250} height={15} animation='wave' variant='rounded' />
                      ) : (
                        getValueOrFallback(locationSummary?.coreFields?.address)
                      )}
                    </Typography>
                    <Stack mt={0.5} direction='row' gap={1} alignItems='center'>
                      {loading ? (
                        <Skeleton width={275} height={15} animation='wave' variant='rounded' />
                      ) : (
                        <>
                          <SvgIcon sx={{ fontSize: '16px', color: 'primary.main' }}>
                            <FontAwesomeIcon icon={faLocationDot} />
                          </SvgIcon>
                          <Stack direction='row' alignItems='center' gap={0.5}>
                            <Typography variant='body2'>Latitude: </Typography>
                            <Typography variant='body2' fontWeight={600}>
                              {getValueOrFallback(locationSummary?.coreFields?.latitude)}
                            </Typography>
                          </Stack>
                          <Stack ml={0.5} direction='row' alignItems='center' gap={0.5}>
                            <Typography variant='body2'>Longitude: </Typography>
                            <Typography variant='body2' fontWeight={600}>
                              {getValueOrFallback(locationSummary?.coreFields?.longitude)}
                            </Typography>
                          </Stack>
                        </>
                      )}
                    </Stack>
                  </Stack>
                  <Stack direction='row' gap={6}>
                    <Stack gap={1} direction='row' alignItems='center'>
                      {loading ? (
                        <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                      ) : (
                        <>
                          <SvgIcon sx={{ fontSize: '28px', color: '#6C737F' }}>
                            <FontAwesomeIcon icon={faSignalStrong} />
                          </SvgIcon>
                          <Stack>
                            <Typography variant='body2'>Site Status</Typography>
                            <Chip
                              label={getValueOrFallback(locationSummary?.locationStatus)}
                              variant='filled'
                              color='primary'
                              size='small'
                              sx={{ fontSize: '12px', width: '60px' }}
                            />
                          </Stack>
                        </>
                      )}
                    </Stack>
                    <Stack gap={1} direction='row' alignItems='center'>
                      {loading ? (
                        <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                      ) : (
                        <>
                          <SvgIcon sx={{ fontSize: '28px', color: '#6C737F' }}>
                            <FontAwesomeIcon icon={faTowerCell} />
                          </SvgIcon>
                          <Stack>
                            <Typography variant='body2'>Category</Typography>
                            <Typography variant='subtitle2'>{getValueOrFallback(locationSummary?.locationCategoryName)}</Typography>
                          </Stack>
                        </>
                      )}
                    </Stack>
                  </Stack>
                </Stack>
                <Divider />
                <Stack height='100%' direction='row' spacing={2} alignItems='flex-end' justifyContent='space-between'>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <Typography variant='body2'>Location Type</Typography>
                        <Typography variant='subtitle2'>{getValueOrFallback(locationSummary?.locationTypeName)}</Typography>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <Typography variant='body2'>Region</Typography>
                        <Typography variant='subtitle2'>
                          {getValueOrFallback(locationSummary?.optionalFields?.find(field => field.key === 'Region')?.value)}
                        </Typography>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <Typography variant='body2'>City</Typography>
                        <Typography variant='subtitle2'>
                          {getValueOrFallback(locationSummary?.optionalFields?.find(field => field.key === 'City')?.value)}
                        </Typography>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <Typography variant='body2'>State</Typography>
                        <Typography variant='subtitle2'>
                          {getValueOrFallback(locationSummary?.optionalFields?.find(field => field.key === 'State')?.value)}
                        </Typography>
                      </>
                    )}
                  </Stack>
                  <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <Typography variant='body2'>Location Owner</Typography>
                        <Stack alignItems='center' gap={1} direction='row'>
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor: '#C9C9FF',
                            }}
                            {...stringAvatar(getValueOrFallback(locationSummary?.optionalFields?.find(field => field.key === 'Owner')?.value))}
                          />
                          <Typography variant='subtitle2'>
                            {getValueOrFallback(locationSummary?.optionalFields?.find(field => field.key === 'Owner')?.value)}
                          </Typography>
                        </Stack>
                      </>
                    )}
                  </Stack>
                  {/* <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <Typography variant='body2'>Field Engineer</Typography>
                        <Stack alignItems='center' gap={1} direction='row'>
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor: '#BBFFDD',
                            }}
                            {...stringAvatar('Brandon Williams')}
                          />
                          <Typography variant='subtitle2'>Brandon Williams</Typography>
                        </Stack>
                      </>
                    )}
                  </Stack> */}
                  {/* <Stack gap={0.5}>
                    {loading ? (
                      <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <Typography variant='body2'>Clutter</Typography>
                        <Typography variant='subtitle2'>Rural</Typography>
                      </>
                    )}
                  </Stack> */}
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ padding: 2, paddingBottom: '16px !important' }}>
          <Grid container columnSpacing={2} rowSpacing={0}>
            <Grid xs={12} md={8} item>
              <Stack height='100%' gap={2}>
                <Stack height='70%' direction='row' sx={{ position: 'relative' }}>
                  {!loading && nonRepeatableFields?.length === 0 ? (
                    <Stack width='100%' justifyContent='center' alignItems='center' sx={{ minHeight: '200px' }}>
                      <Stack spacing={1} alignItems='center'>
                        <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                          <FontAwesomeIcon icon={faMemoCircleInfo} />
                        </SvgIcon>
                        <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', fontWeight: 'bold' }}>
                          No summary fields configured.
                        </Typography>
                        <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center' }}>
                          Configure fields in the category setup to display key details here.
                        </Typography>
                      </Stack>
                    </Stack>
                  ) : (
                    <>
                      <Stack width='50%' mx={3}>
                        {' '}
                        <Table>
                          <TableBody>
                            {firstHalfFields.map((field, index) => (
                              <TableRow key={index}>
                                <TableCell>
                                  <Typography variant='subtitle2' sx={{ fontWeight: 400 }}>
                                    {loading ? <Skeleton width={200} /> : field.key}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                    {loading ? <Skeleton width={100} /> : getValueOrFallback(field.value)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </Stack>
                      <Divider orientation='vertical' flexItem sx={{ borderColor: '#EFEFEF' }} />
                      <Stack width='50%' mx={3}>
                        {' '}
                        <Table>
                          <TableBody>
                            {secondHalfFields.map((field, index) => (
                              <TableRow key={index}>
                                <TableCell>
                                  <Typography variant='subtitle2' sx={{ fontWeight: 400 }}>
                                    {loading ? <Skeleton width={200} /> : field.key}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                    {loading ? <Skeleton width={100} /> : getValueOrFallback(field.value)}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </Stack>
                      {!loading && nonRepeatableFields?.length > 0 && nonRepeatableFields?.length < 6 && (
                        <Stack
                          position='absolute'
                          bottom={0}
                          left={0}
                          right={0}
                          p={2}
                          sx={{
                            backgroundColor: theme => (theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.9)'),
                            backdropFilter: 'blur(4px)',
                          }}
                        >
                          <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', fontStyle: 'italic' }}>
                            Displaying limited summary data. Add more fields from the category configuration.
                          </Typography>
                        </Stack>
                      )}
                    </>
                  )}
                </Stack>
                <Stack
                  height='30%'
                  direction='row'
                  spacing={2}
                  p={3}
                  alignItems='center'
                  justifyContent='space-around'
                  sx={{
                    borderRadius: '12px',
                    backgroundColor: theme => (theme.palette.mode === 'dark' ? theme.palette.neutral[700] : '#F5F7FF'),
                  }}
                >
                  <Stack gap={2} direction='row' alignItems='center'>
                    {loading ? (
                      <Skeleton width={95} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <SvgIcon sx={{ fontSize: '28px', color: 'primary.main' }}>
                          <FontAwesomeIcon icon={faTowerCell} />
                        </SvgIcon>
                        <Stack>
                          <Typography variant='body2'>Projects</Typography>
                          <Typography variant='subtitle2'>5</Typography>
                        </Stack>
                      </>
                    )}
                  </Stack>
                  <Stack gap={2} direction='row' alignItems='center'>
                    {loading ? (
                      <Skeleton width={95} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <SvgIcon sx={{ fontSize: '28px', color: 'primary.main' }}>
                          <FontAwesomeIcon icon={faWarehouse} />
                        </SvgIcon>
                        <Stack>
                          <Typography variant='body2'>Assets</Typography>
                          <Typography variant='subtitle2'>320</Typography>
                        </Stack>
                      </>
                    )}
                  </Stack>
                  <Stack gap={2} direction='row' alignItems='center'>
                    {loading ? (
                      <Skeleton width={95} height={45} animation='wave' variant='rounded' />
                    ) : (
                      <>
                        <SvgIcon sx={{ fontSize: '28px', color: 'primary.main' }}>
                          <FontAwesomeIcon icon={faTicket} />
                        </SvgIcon>
                        <Stack>
                          <Typography variant='body2'>Tickets</Typography>
                          <Typography variant='subtitle2'>12</Typography>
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
            <Grid xs={12} md={4} item>
              <Stack width='100%' height='100%'>
                {loading ? (
                  <Skeleton
                    // width={100}
                    // height={45}
                    animation='wave'
                    variant='rounded'
                    sx={{ minWidth: 100, minHeight: 300 }}
                  />
                ) : (
                  <iframe
                    src={
                      'https://www.google.com/maps/embed/v1/place?key=' +
                      googleMapsAPIKey +
                      '&zoom=13&q=' +
                      getValueOrFallback(locationSummary?.coreFields?.latitude) +
                      ',' +
                      getValueOrFallback(locationSummary?.coreFields?.longitude)
                    }
                    style={{
                      width: '100%',
                      height: '100%',
                      minHeight: '214px',
                      objectFit: 'cover',
                      borderRadius: '20px',
                    }}
                    loading='eager'
                    frameBorder='0'
                  />
                )}
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ padding: 0, paddingBottom: '0px !important' }}>
          {tableInstances.length === 0 ? (
            <Stack direction='column' alignItems='center' gap={2} justifyContent='center' minHeight='255px'>
              <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                <FontAwesomeIcon icon={faServer} />
              </SvgIcon>
              <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', fontWeight: 'bold' }}>
                No repeatable section selected for summary view.
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center' }}>
                Choose one section in the category configuration to display its data here.
              </Typography>
            </Stack>
          ) : (
            <div style={{ minHeight: '255px' }}>
              <StyledDataGrid
                rows={customFilteredRows}
                columns={columns}
                density={density}
                onDensityChange={newDensity => setDensity(newDensity)}
                sx={dataGridStylesListView}
                pagination={showPagination}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  sorting: { sortModel: [{ field: 'field_0', sort: 'asc' }] },
                }}
                getRowClassName={params => `super-app-theme--${params.row.instanceNumber}`}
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
                    showFilterButton: true,
                    onCustomFilterButtonClick,
                    showCustomFilterButton: false,
                    appliedFilterCount, // Use memoized filter count here
                    resetFilters,
                    showCustomMenuButton: true,
                    showEllipsisButton: false,
                    showSearchBar: true,
                    searchPlaceholder: 'Search',
                    enableRealTimeFiltering: false,
                    onSearchSubmit: (searchValue: string) => {
                      debugger;
                      setSearchValue(searchValue);
                    },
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
              />
            </div>
          )}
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
