'use client';

import Image from 'next/image';
import React, { useState, useMemo } from 'react';
import type { FC } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Card,
  CardContent,
  Grid,
  Stack,
  SvgIcon,
  Table,
  TableBody,
  TableCell,
  TableRow,
  useTheme,
  Typography,
  Skeleton,
  Divider,
  Chip,
} from '@mui/material';
import { faMemoCircleInfo, faServer, faSignalStrong, faTicket, faTowerCell, faWarehouse } from '@fortawesome/pro-light-svg-icons';
import { faLocationDot } from '@fortawesome/pro-solid-svg-icons';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { GridColDef } from '@mui/x-data-grid-pro';
import { LocationSummaryResponse } from '@/types/location-types';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid, stringAvatar } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { googleMapConfig } from '@/config';
import { useGridDensity } from '@/custom-hooks';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const getValueOrFallback = (value: unknown, fallback = '--'): string => {
  if (value === null || value === undefined || value === '') return fallback;
  return String(value);
};

// ─── Stat Card (Projects / Assets / Tickets) ────────────────────────────────

const StatItem = ({ icon, label, value, loading }: { icon: any; label: string; value: string; loading: boolean }) => (
  <Stack gap={2} direction='row' alignItems='center'>
    {loading ? (
      <Skeleton width={95} height={45} animation='wave' variant='rounded' />
    ) : (
      <>
        <SvgIcon sx={{ fontSize: '28px', color: 'primary.main' }}>
          <FontAwesomeIcon icon={icon} />
        </SvgIcon>
        <Stack>
          <Typography variant='body2'>{label}</Typography>
          <Typography variant='subtitle2'>{value}</Typography>
        </Stack>
      </>
    )}
  </Stack>
);

// ─── Field Row (key-value table row) ─────────────────────────────────────────

const FieldRow = ({ fieldKey, fieldValue, loading }: { fieldKey: string; fieldValue: unknown; loading: boolean }) => (
  <TableRow>
    <TableCell>
      <Typography variant='subtitle2' sx={{ fontWeight: 400 }}>
        {loading ? <Skeleton width={200} /> : fieldKey}
      </Typography>
    </TableCell>
    <TableCell>
      <Typography variant='body2' sx={{ fontWeight: 600 }}>
        {loading ? <Skeleton width={100} /> : getValueOrFallback(fieldValue)}
      </Typography>
    </TableCell>
  </TableRow>
);

// ─── Types ───────────────────────────────────────────────────────────────────

interface SummaryDetailsProps {
  locationSummary?: LocationSummaryResponse;
  loading?: boolean;
}

interface TableRowData {
  id: string | number;
  instanceNumber: number;
  instanceName: string;
  [key: string]: unknown;
}

// ─── Main Component ──────────────────────────────────────────────────────────

export const SummaryDetails: FC<SummaryDetailsProps> = ({ locationSummary, loading: externalLoading }) => {
  const [density, setDensity] = useGridDensity();
  const internalLoading = useLoadingDelay(1000);
  const loading = externalLoading || internalLoading;
  const theme = useTheme();
  const googleMapsAPIKey = googleMapConfig.apiKey;

  // Non-repeatable fields split into two columns
  const nonRepeatableFields = locationSummary?.nonRepeatableFields || [];
  const midPoint = Math.ceil(nonRepeatableFields.length / 2);
  const firstHalfFields = nonRepeatableFields.slice(0, midPoint);
  const secondHalfFields = nonRepeatableFields.slice(midPoint);

  // Repeatable sections for the data table
  const repeatableSections = locationSummary?.repeatableSections || [];
  const firstRepeatableSection = repeatableSections[0];
  const tableInstances = firstRepeatableSection?.instances || [];
  const columnHeaders = tableInstances.length > 0 ? tableInstances[0].fields.map(field => field.key) : [];

  // Transform instances into table rows
  const tableRows = useMemo<TableRowData[]>(() => {
    return tableInstances.map((instance, instanceIndex) => {
      const row: TableRowData = {
        id: instance.id || instanceIndex,
        instanceNumber: instance.instanceNumber,
        instanceName: instance.instanceName || '',
      };
      instance.fields.forEach((field, fieldIndex) => {
        row[`field_${fieldIndex}`] = field.value;
      });
      return row;
    });
  }, [tableInstances]);

  // Search
  const [searchValue, setSearchValue] = useState('');

  const filteredRows = useMemo(() => {
    if (!searchValue.trim()) return tableRows;
    const term = searchValue.toLowerCase().trim();
    return tableRows.filter(row => Object.values(row).some(value => value !== null && value !== undefined && String(value).toLowerCase().includes(term)));
  }, [tableRows, searchValue]);

  // Dynamic columns from repeatable section headers
  const columns: GridColDef[] = useMemo(() => {
    return columnHeaders.map((header, index) => {
      const col: GridColDef = {
        field: `field_${index}`,
        headerName: header.toUpperCase(),
        minWidth: 100,
        flex: 0.1,
        display: 'flex',
        renderHeader: () =>
          loading ? (
            <Skeleton animation='wave' variant='rounded' width={140} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              {header.toUpperCase()}
            </Typography>
          ),
        renderCell: params => <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : getValueOrFallback(params.value)}</>,
      };
      return col;
    });
  }, [columnHeaders, loading]);

  const showPagination = filteredRows.length >= 100;

  // Filter panel state (for DataGrid toolbar)
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  // Google Maps embed URL
  const lat = getValueOrFallback(locationSummary?.coreFields?.latitude);
  const lng = getValueOrFallback(locationSummary?.coreFields?.longitude);
  const hasValidCoordinates = lat !== '--' && lng !== '--';
  const mapEmbedUrl = hasValidCoordinates ? `https://www.google.com/maps/embed/v1/place?key=${googleMapsAPIKey}&zoom=13&q=${lat},${lng}` : '';

  return (
    <>
      {/* ─── Header Card ──────────────────────────────────────────────── */}
      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ padding: 2, paddingBottom: '16px !important' }}>
          <Grid container columnSpacing={4} rowSpacing={{ xs: 2, md: 0 }}>
            {/* Location Image */}
            <Grid xs={12} md={2} item>
              <Stack
                width='100%'
                height='100%'
                maxHeight='224px'
                minHeight={{ xs: '224px', md: 'auto' }}
                justifyContent='center'
                borderRadius='20px'
                overflow='hidden'
                position='relative'
              >
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' sx={{ minWidth: 100, minHeight: 200 }} />
                ) : (
                  <Image
                    src={locationSummary?.primaryImage?.downloadUrl || '/assets/locationMedia/location-placeholder.png'}
                    alt={locationSummary?.locationCode || 'Location'}
                    fill
                    sizes='(max-width: 768px) 100vw, 200px'
                    style={{ objectFit: 'cover' }}
                  />
                )}
              </Stack>
            </Grid>

            {/* Location Info */}
            <Grid xs={12} md={10} item>
              <Stack height='100%'>
                <Stack height='100%' direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between'>
                  {/* Left: Code, Address, Coordinates */}
                  <Stack gap={0.5}>
                    <Typography variant='h6'>
                      {loading ? <Skeleton width={100} animation='wave' variant='rounded' /> : getValueOrFallback(locationSummary?.locationCode)}
                    </Typography>
                    <Typography variant='body2'>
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
                              {lat}
                            </Typography>
                          </Stack>
                          <Stack ml={0.5} direction='row' alignItems='center' gap={0.5}>
                            <Typography variant='body2'>Longitude: </Typography>
                            <Typography variant='body2' fontWeight={600}>
                              {lng}
                            </Typography>
                          </Stack>
                        </>
                      )}
                    </Stack>
                  </Stack>

                  {/* Right: Status & Category */}
                  <Stack direction='row' gap={6} sx={{ marginTop: { xs: '12px', sm: 'none' } }}>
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

                <Divider sx={{ margin: { xs: '16px 0', sm: 'none' } }} />

                {/* Bottom: Location Type + Optional Fields */}
                <Stack height='100%' direction='row' spacing={4} alignItems='flex-end' justifyContent='space-between'>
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

                  {loading
                    ? Array.from({ length: 4 }).map((_, index) => (
                        <Stack key={index} gap={0.25}>
                          <Skeleton width={100} height={45} animation='wave' variant='rounded' />
                        </Stack>
                      ))
                    : locationSummary?.optionalFields
                        ?.filter(field => field.key !== 'Location Picture' && field.key !== 'Supporting Document')
                        ?.map((field, index) => (
                          <Stack key={field.key || index} gap={0.5}>
                            <Typography variant='body2'>{field.key}</Typography>
                            {field.key === 'Manager' || field.key === 'Location Owner' ? (
                              <Stack alignItems='center' gap={1} direction='row'>
                                <Avatar
                                  sx={{ width: '25px', height: '25px', fontSize: '12px', backgroundColor: '#C9C9FF' }}
                                  {...stringAvatar(getValueOrFallback(field.value))}
                                />
                                <Typography variant='subtitle2'>{getValueOrFallback(field.value)}</Typography>
                              </Stack>
                            ) : (
                              <Typography variant='subtitle2'>{getValueOrFallback(field.value)}</Typography>
                            )}
                          </Stack>
                        ))}
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* ─── Details Card (Fields + Map) ──────────────────────────────── */}
      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ padding: 2, paddingBottom: '16px !important' }}>
          <Grid container columnSpacing={2} rowSpacing={0}>
            {/* Left: Non-repeatable fields + Stats */}
            <Grid xs={12} md={8} item>
              <Stack height='100%' gap={2}>
                <Stack height='70%' direction='row' sx={{ position: 'relative' }}>
                  {!loading && nonRepeatableFields.length === 0 ? (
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
                        <Table>
                          <TableBody>
                            {firstHalfFields.map((field, index) => (
                              <FieldRow key={index} fieldKey={field.key} fieldValue={field.value} loading={loading} />
                            ))}
                          </TableBody>
                        </Table>
                      </Stack>
                      <Divider orientation='vertical' flexItem sx={{ borderColor: '#EFEFEF' }} />
                      <Stack width='50%' mx={3}>
                        <Table>
                          <TableBody>
                            {secondHalfFields.map((field, index) => (
                              <FieldRow key={index} fieldKey={field.key} fieldValue={field.value} loading={loading} />
                            ))}
                          </TableBody>
                        </Table>
                      </Stack>
                      {!loading && nonRepeatableFields.length > 0 && nonRepeatableFields.length < 6 && (
                        <Stack
                          position='absolute'
                          bottom={0}
                          left={0}
                          right={0}
                          p={2}
                          sx={{
                            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.9)',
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

                {/* Stats Row */}
                <Stack
                  height='30%'
                  direction='row'
                  spacing={2}
                  p={3}
                  alignItems='center'
                  justifyContent='space-around'
                  sx={{
                    borderRadius: '12px',
                    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.neutral[700] : '#F5F7FF',
                  }}
                >
                  <StatItem icon={faTowerCell} label='Projects' value='--' loading={loading} />
                  <StatItem icon={faWarehouse} label='Assets' value='--' loading={loading} />
                  <StatItem icon={faTicket} label='Tickets' value='--' loading={loading} />
                </Stack>
              </Stack>
            </Grid>

            {/* Right: Map */}
            <Grid xs={12} md={4} item>
              <Stack width='100%' height='100%' sx={{ paddingTop: { xs: '16px', md: 'none' } }}>
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' sx={{ minWidth: 100, minHeight: 300 }} />
                ) : hasValidCoordinates ? (
                  <iframe
                    src={mapEmbedUrl}
                    title='Location Map'
                    style={{
                      width: '100%',
                      height: '100%',
                      minHeight: '214px',
                      objectFit: 'cover',
                      borderRadius: '20px',
                      border: 0,
                    }}
                    loading='lazy'
                  />
                ) : (
                  <Stack
                    justifyContent='center'
                    alignItems='center'
                    sx={{ minHeight: '214px', borderRadius: '20px', backgroundColor: theme.palette.mode === 'dark' ? theme.palette.neutral[700] : '#F5F7FF' }}
                  >
                    <Typography variant='body2' color='text.secondary'>
                      No coordinates available
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* ─── Repeatable Section Table ─────────────────────────────────── */}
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
                rows={filteredRows}
                columns={columns}
                density={density}
                onDensityChange={(newDensity: any) => setDensity(newDensity)}
                sx={dataGridStylesListView}
                pagination={showPagination}
                initialState={{
                  pagination: { paginationModel: { pageSize: 100 } },
                  sorting: { sortModel: [{ field: 'field_0', sort: 'asc' }] },
                }}
                getRowClassName={(params: any) => `super-app-theme--${params.row.instanceNumber}`}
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
                    ...(isFilterActive === false && { placement: 'bottom-end' }),
                  },
                  toolbar: {
                    setFilterButtonEl,
                    setColumnsButtonEl,
                    setFilterActive,
                    loadingState: loading,
                    showFilterButton: true,
                    showCustomFilterButton: false,
                    showCustomMenuButton: true,
                    showEllipsisButton: false,
                    showSearchBar: true,
                    searchPlaceholder: 'Search',
                    enableRealTimeFiltering: false,
                    onSearchSubmit: (value: string) => setSearchValue(value),
                  },
                  columnsPanel: {
                    sx: {
                      [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:nth-child(2), & .MuiDataGrid-columnsManagement > label:last-child`]:
                        { display: 'none' },
                    },
                  },
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
};
