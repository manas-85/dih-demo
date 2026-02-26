import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, Typography, Divider, Stack, Box, useTheme, useMediaQuery, IconButton, SvgIcon, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash, faColumns, faSquare, faXmark, faEllipsis, faEllipsisVertical, faListCheck, faRightLeft, faPenToSquare, faArrowUpShortWide, faArrowDownWideShort, faClockRotateLeft } from '@fortawesome/pro-regular-svg-icons';
import './styles/copied-graph2.css';
import { Theme } from '@mui/system/createTheme/createTheme';
import { augmentAiApi } from 'src/app/api/augment-ai';
import { faComment } from '@fortawesome/pro-light-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';

// Light mode color palette (brand colors)
const COLOR_PALETTE_LIGHT = [
  '#2970FF', // Blue
  '#16B364', // Green
  '#875BF7', // Violet
  '#F79009', // Orange
  '#D444F1', // Fuchsia
  '#F63D68', // Rosé
  '#fff0af', // Vanilla
  '#ebdcdc', // Timberwolf
  '#06AED4', // Cyan
  '#ffd200', // Gold
  '#2970FF', // Repeat for larger datasets
  '#16B364',
  '#ffd200',
  '#06AED4',
  '#875BF7',
];

// Dark mode color palette (brand colors)
const COLOR_PALETTE_DARK = [
  '#2970FF', // Blue
  '#16B364', // Green
  '#875BF7', // Violet
  '#F79009', // Orange
  '#D444F1', // Fuchsia
  '#F63D68', // Rosé
  '#fff0af', // Vanilla
  '#ebdcdc', // Timberwolf
  '#06AED4', // Cyan
  '#ffd200', // Gold
  '#2970FF', // Repeat for larger datasets
  '#16B364',
  '#ffd200',
  '#06AED4',
  '#875BF7',
];

// Bar chart specific colors - Light mode
const BAR_COLORS_LIGHT = {
  vertical: [
    '#2970FF', // Blue
    '#16B364', // Green
    '#875BF7', // Violet
    '#F79009', // Orange
    '#D444F1', // Fuchsia
    '#F63D68', // Rosé
    '#fff0af', // Vanilla
    '#ebdcdc', // Timberwolf
    '#06AED4', // Cyan
    '#ffd200', // Gold
    '#2970FF', // Repeat for larger datasets
    '#16B364',
    '#ffd200',
    '#06AED4',
    '#875BF7',
  ],
  horizontal: [
    '#2970FF', // Blue
    '#16B364', // Green
    '#875BF7', // Violet
    '#F79009', // Orange
    '#D444F1', // Fuchsia
    '#F63D68', // Rosé
    '#fff0af', // Vanilla
    '#ebdcdc', // Timberwolf
    '#06AED4', // Cyan
    '#ffd200', // Gold
    '#2970FF', // Repeat for larger datasets
    '#16B364',
    '#ffd200',
    '#06AED4',
    '#875BF7',
  ],
};

// Bar chart specific colors - Dark mode
const BAR_COLORS_DARK = {
  vertical: [
    '#2970FF', // Blue
    '#16B364', // Green
    '#875BF7', // Violet
    '#F79009', // Orange
    '#D444F1', // Fuchsia
    '#F63D68', // Rosé
    '#fff0af', // Vanilla
    '#ebdcdc', // Timberwolf
    '#06AED4', // Cyan
    '#ffd200', // Gold
    '#2970FF', // Repeat for larger datasets
    '#16B364',
    '#ffd200',
    '#06AED4',
    '#875BF7',
  ],
  horizontal: [
    '#2970FF', // Blue
    '#16B364', // Green
    '#875BF7', // Violet
    '#F79009', // Orange
    '#D444F1', // Fuchsia
    '#F63D68', // Rosé
    '#fff0af', // Vanilla
    '#ebdcdc', // Timberwolf
    '#06AED4', // Cyan
    '#ffd200', // Gold
    '#2970FF', // Repeat for larger datasets
    '#16B364',
    '#ffd200',
    '#06AED4',
    '#875BF7',
  ],
};

// Helper function to get color palette based on theme mode
const getColorPalette = (isDark: boolean) => {
  return isDark ? COLOR_PALETTE_DARK : COLOR_PALETTE_LIGHT;
};

// Helper function to get bar colors based on theme mode
const getBarColors = (isDark: boolean) => {
  return isDark ? BAR_COLORS_DARK : BAR_COLORS_LIGHT;
};

// Helper function to format numbers: 1000 -> "1k", 1500 -> "1.5k", 1000000 -> "1M"
const formatNumber = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined || value === '') return '0';

  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return String(value);

  const absNum = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (absNum < 1000) {
    return sign + String(Math.round(num));
  } else if (absNum < 1000000) {
    // Format as thousands (k)
    const kValue = absNum / 1000;
    if (kValue % 1 === 0) {
      return sign + Math.round(kValue) + 'k';
    } else {
      return sign + kValue.toFixed(1) + 'k';
    }
  } else if (absNum < 1000000000) {
    // Format as millions (M)
    const mValue = absNum / 1000000;
    if (mValue % 1 === 0) {
      return sign + Math.round(mValue) + 'M';
    } else {
      return sign + mValue.toFixed(1) + 'M';
    }
  } else {
    // Format as billions (B)
    const bValue = absNum / 1000000000;
    if (bValue % 1 === 0) {
      return sign + Math.round(bValue) + 'B';
    } else {
      return sign + bValue.toFixed(1) + 'B';
    }
  }
};

// Fix Leaflet default icon issue
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
  });
}

// LeafletMap component
const LeafletMap = ({ data }: { data: any }) => {
  // Calculate center and zoom based on markers
  const getMapSettings = (markers: any[]) => {
    if (!markers || markers.length === 0) {
      return {
        center: [0, 0] as [number, number],
        zoom: 2, // Default world view
      };
    }

    // Calculate bounds
    const lats = markers.map(m => m.latitude);
    const lngs = markers.map(m => m.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    // Calculate center
    const center: [number, number] = [(minLat + maxLat) / 2, (minLng + maxLng) / 2];

    // Calculate appropriate zoom level
    const latDiff = maxLat - minLat;
    const lngDiff = maxLng - minLng;
    const maxDiff = Math.max(latDiff, lngDiff);

    // Rough zoom calculation - adjust these values as needed
    let zoom = 10;
    if (maxDiff > 20) zoom = 4;
    else if (maxDiff > 10) zoom = 5;
    else if (maxDiff > 5) zoom = 6;
    else if (maxDiff > 2) zoom = 7;
    else if (maxDiff > 1) zoom = 8;
    else if (maxDiff > 0.5) zoom = 9;

    return { center, zoom };
  };

  // Handle multiple data structures
  const getMarkers = () => {
    if (data.locations) {
      return data.locations.map((loc: any, index: number) => {
        // Handle the new structure with site_code and capacity
        if (loc.site_code) {
          return {
            id: index,
            name: loc.site_code,
            latitude: loc.latitude,
            longitude: loc.longitude,
            markerSize: 10,
            color: '#3A6EA5',
            capacity: loc.capacity,
          };
        }
        // Handle the old locations structure
        return {
          id: index,
          name: loc.name,
          latitude: loc.lat || loc.latitude,
          longitude: loc.lon || loc.longitude,
          markerSize: 10,
          color: '#3A6EA5',
        };
      });
    } else if (data.regions) {
      return data.regions.map((region: any, index: number) => ({
        id: index,
        name: region.name,
        latitude: region.latitude,
        longitude: region.longitude,
        markerSize: region.markerSize || 10,
        color: region.color || '#3A6EA5',
        locations: region.locations,
      }));
    }
    return [];
  };

  const markers = getMarkers();
  const { center, zoom } = getMapSettings(markers);

  return (
    <MapContainer center={center} zoom={zoom} style={{ height: '400px', width: '100%' }}>
      <TileLayer
        url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {markers.map(marker => (
        <Marker
          key={marker.id}
          position={[marker.latitude, marker.longitude]}
          icon={L.divIcon({
            className: 'custom-marker',
            html: `<div style="background-color: ${marker.color}; width: ${marker.markerSize}px; height: ${marker.markerSize}px; border-radius: 50%; border: 2px solid white;"></div>`,
            iconSize: [marker.markerSize, marker.markerSize],
            iconAnchor: [marker.markerSize / 2, marker.markerSize / 2],
          })}
        >
          <Popup>
            <div style={{ padding: '5px' }}>
              <strong>{marker.name}</strong>
              {marker.capacity && (
                <>
                  <br />
                  <span>Capacity: {marker.capacity} kW</span>
                </>
              )}
              {marker.locations && (
                <>
                  <br />
                  <span>Locations: {marker.locations}</span>
                </>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

const getPalette = (count: number, isDark: boolean = false) => {
  // Return enough colors for the count, cycling if needed
  const colorPalette = getColorPalette(isDark);
  const palette = [];
  for (let i = 0; i < count; i++) {
    palette.push(colorPalette[i % colorPalette.length]);
  }
  return palette;
};

interface DynamicGraphsProps {
  visualData: any;
  dashboardId?: string | null;
  onChartChatClick?: (chart: any) => void;
}

// Dashboard Table Component - renders table-type data
const DashboardTable = ({ table }: { table: any }) => {
  const theme = useTheme();
  
  
  const columns = table?.columns || [];
  const rows = table?.data || [];

  

  if (!columns.length || !rows.length) {
    console.error(`❌ Table "${table?.title}" missing data:`, {
      hasColumns: !!columns.length,
      hasRows: !!rows.length,
      tableStructure: table
    });
    return (
      <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 3 }}>
        No data available for this table.
      </Typography>
    );
  }

  return (
    <TableContainer 
      component={Paper} 
      sx={{ 
        boxShadow: 'none',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 1,
        overflow: 'auto'
      }}
    >
      <Table size='small' sx={{ minWidth: 650 }}>
        <TableHead>
          <TableRow sx={{ backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }}>
            {columns.map((col: any) => (
              <TableCell 
                key={col.field} 
                sx={{ 
                  fontWeight: 600, 
                  fontSize: 13,
                  color: theme.palette.text.primary,
                  borderBottom: `2px solid ${theme.palette.divider}`,
                  py: 1.5,
                  px: 2
                }}
              >
                {col.header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row: any, rowIndex: number) => (
            <TableRow 
              key={row.id || row.requisition_id || rowIndex}
              sx={{
                '&:hover': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                },
                '&:last-child td': {
                  borderBottom: 0
                }
              }}
            >
              {columns.map((col: any) => {
                let value = row[col.field];
                if (value === undefined || value === null) value = '';
                return (
                  <TableCell 
                    key={col.field} 
                    sx={{ 
                      fontSize: 13,
                      color: theme.palette.text.primary,
                      borderBottom: `1px solid ${theme.palette.divider}`,
                      py: 1.5,
                      px: 2
                    }}
                  >
                    {value}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

// Drilldown Modal Component with Server-Side Pagination
const DrilldownModal = ({
  isOpen,
  onClose,
  dataframes,
  elementType,
  elementIndex,
  dashboardId,
  clickedValue,
  clickedData,
  onFetchPage,
  theme,
}: {
  isOpen: boolean;
  onClose: () => void;
  dataframes: any[] | null;
  elementType: string | null;
  elementIndex: number | null;
  dashboardId?: string | null;
  clickedValue: any;
  clickedData: any;
  onFetchPage?: (page: number, pageSize: number) => Promise<any>;
  theme: any;
}) => {
  const [currentPage, setCurrentPage] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [dataframesState, setDataframesState] = useState<any[]>(dataframes || []);
  const rowsPerPage = 50;

  useEffect(() => {
    if (isOpen && dataframes) {
      // Initialize page state for each dataframe
      const initialPages: Record<number, number> = {};
      dataframes.forEach((df, idx) => {
        initialPages[idx] = df.current_page || 1;
      });
      setCurrentPage(initialPages);
      setDataframesState(dataframes);
    }
  }, [isOpen, dataframes]);

  if (!isOpen) return null;

  const handlePageChange = async (dfIndex: number, newPage: number) => {
    if (!onFetchPage || !dashboardId) {
      // Fallback to client-side pagination if fetch function not provided
      setCurrentPage(prev => ({
        ...prev,
        [dfIndex]: newPage,
      }));
      return;
    }

    // Server-side pagination: fetch new page
    setLoading(prev => ({ ...prev, [dfIndex]: true }));
    try {
      const result = await onFetchPage(newPage, rowsPerPage);
      if (result && result.dataframes && result.dataframes[dfIndex]) {
        // Update the specific dataframe with new page data
        const updatedDataframes = [...dataframesState];
        updatedDataframes[dfIndex] = result.dataframes[dfIndex];
        setDataframesState(updatedDataframes);
        setCurrentPage(prev => ({
          ...prev,
          [dfIndex]: newPage,
        }));
      }
    } catch (error) {
      console.error('Error fetching page:', error);
      alert('Failed to load page. Please try again.');
    } finally {
      setLoading(prev => ({ ...prev, [dfIndex]: false }));
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          height: '90vh',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: `1px solid ${theme.palette.divider}`,
          flexShrink: 0,
          py: 2,
          px: 3,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Drilldown Data - {elementType === 'kpi' ? 'KPI' : 'Chart'} {elementIndex !== null ? elementIndex + 1 : ''}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <SvgIcon>
            <FontAwesomeIcon icon={faXmark} />
          </SvgIcon>
        </IconButton>
      </DialogTitle>
      <DialogContent
        sx={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          px: 3,
          py: 3,
          minHeight: 0,
          mt: 2,
        }}
      >
        {dataframesState && dataframesState.length > 0 ? (
          dataframesState.map((df, idx) => {
            const page = currentPage[idx] || df.current_page || 1;
            const totalPages = df.total_pages || 1;
            const totalRows = df.total_rows || df.row_count || 0;
            const pageData = df.data || [];
            const startRow = totalRows > 0 ? (page - 1) * (df.page_size || rowsPerPage) + 1 : 0;
            const endRow = Math.min(page * (df.page_size || rowsPerPage), totalRows);
            const isLoading = loading[idx] || false;

            return (
              <Box key={idx} sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ mb: 2, fontSize: '16px', fontWeight: 600 }}>
                  {df.table_name || 'Data'} - {totalRows} rows
                  {df.filtered && df.filter_value && (
                    <Typography component="span" sx={{ fontSize: '14px', fontWeight: 400, color: 'text.secondary', ml: 1 }}>
                      (Filtered by: "{df.filter_value}"
                      {df.filter_column ? ` on ${df.filter_column}` : ''})
                    </Typography>
                  )}
                </Typography>
                {isLoading && (
                  <Box sx={{ padding: '12px', textAlign: 'center', color: 'text.secondary', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                    <CircularProgress size={20} />
                    Loading page {page}...
                  </Box>
                )}
                <Box
                  sx={{
                    overflowX: 'auto',
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: '4px',
                    opacity: isLoading ? 0.6 : 1,
                  }}
                >
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontFamily: 'Inter',
                    }}
                  >
                    <thead>
                      <tr style={{ backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}>
                        {df.columns && df.columns.map((col: string, colIdx: number) => (
                          <th
                            key={colIdx}
                            style={{
                              padding: '12px',
                              textAlign: 'left',
                              fontWeight: 600,
                              fontSize: '14px',
                              borderBottom: `2px solid ${theme.palette.divider}`,
                              color: theme.palette.text.primary,
                            }}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pageData.map((row: any, rowIdx: number) => (
                        <Box
                          component="tr"
                          key={rowIdx}
                          sx={{
                            borderBottom: `1px solid ${theme.palette.divider}`,
                            '&:hover': {
                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                            },
                          }}
                        >
                          {df.columns && df.columns.map((col: string, colIdx: number) => (
                            <td
                              key={colIdx}
                              style={{
                                padding: '12px',
                                fontSize: '14px',
                                color: theme.palette.text.primary,
                              }}
                            >
                              {row[col] !== null && row[col] !== undefined ? String(row[col]) : ''}
                            </td>
                          ))}
                        </Box>
                      ))}
                    </tbody>
                  </table>
                </Box>
              </Box>
            );
          })
        ) : (
          <Box sx={{ padding: '24px', textAlign: 'center', color: 'text.secondary' }}>
            No data available
          </Box>
        )}
      </DialogContent>

      {/* Fixed Footer with Pagination */}
      {dataframesState && dataframesState.length > 0 && (
        <Box
          sx={{
            borderTop: `1px solid ${theme.palette.divider}`,
            px: 3,
            py: 2,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {dataframesState.map((df, idx) => {
            const page = currentPage[idx] || df.current_page || 1;
            const totalPages = df.total_pages || 1;
            const totalRows = df.total_rows || df.row_count || 0;
            const startRow = totalRows > 0 ? (page - 1) * (df.page_size || rowsPerPage) + 1 : 0;
            const endRow = Math.min(page * (df.page_size || rowsPerPage), totalRows);
            const isLoading = loading[idx] || false;

            if (totalPages <= 1) return null;

            return (
              <Box
                key={idx}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2,
                  pt: dataframesState.length > 1 && idx > 0 ? 2 : 0,
                  borderTop: dataframesState.length > 1 && idx > 0 ? `1px solid ${theme.palette.divider}` : 'none',
                }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '14px' }}>
                  {df.table_name || 'Data'}: Showing <strong>{startRow.toLocaleString()}</strong> to <strong>{endRow.toLocaleString()}</strong> of{' '}
                  <strong>{totalRows.toLocaleString()}</strong> rows
                </Typography>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Button
                    onClick={() => handlePageChange(idx, page - 1)}
                    disabled={page === 1 || isLoading}
                    variant="outlined"
                    size="small"
                    sx={{
                      textTransform: 'none',
                      minWidth: '90px',
                    }}
                  >
                    Previous
                  </Button>
                  <Stack direction="row" gap={0.5} alignItems="center">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum: number;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNum}
                          onClick={() => handlePageChange(idx, pageNum)}
                          disabled={isLoading}
                          variant={page === pageNum ? 'contained' : 'outlined'}
                          size="small"
                          sx={{
                            minWidth: '40px',
                            textTransform: 'none',
                            opacity: isLoading ? 0.6 : 1,
                          }}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </Stack>
                  <Button
                    onClick={() => handlePageChange(idx, page + 1)}
                    disabled={page === totalPages || isLoading}
                    variant="outlined"
                    size="small"
                    sx={{
                      textTransform: 'none',
                      minWidth: '90px',
                    }}
                  >
                    Next
                  </Button>
                </Stack>
              </Box>
            );
          })}
          <DialogActions sx={{ px: 0, pt: 1, pb: 0 }}>
            <Button onClick={onClose} variant="contained" sx={{ textTransform: 'none' }}>
              Close
            </Button>
          </DialogActions>
        </Box>
      )}

      {/* If no pagination, show close button */}
      {(!dataframesState || dataframesState.length === 0 || dataframesState.every((df) => (df.total_pages || 1) <= 1)) && (
        <DialogActions
          sx={{
            borderTop: `1px solid ${theme.palette.divider}`,
            px: 3,
            py: 2,
            flexShrink: 0,
          }}
        >
          <Button onClick={onClose} variant="contained" sx={{ textTransform: 'none' }}>
            Close
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

// Wrap the entire Graphs component with React.memo
const DynamicGraphs = React.memo(({ visualData, dashboardId, onChartChatClick }: DynamicGraphsProps) => {
  const theme = useTheme();
  const [dashboardData, setDashboardData] = useState<{ kpis: any[]; charts: any[] }>({ kpis: [], charts: [] });
  const [tableData, setTableData] = useState<any[]>([]);
  const baseLaptopSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(1610));
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1450));
  const smallLaptop = useMediaQuery((theme: Theme) => theme.breakpoints.down(1370));
  const TabletSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(1030));
  const mobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(500));
  const SmallMobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(400));
  const isSmallScreen = useMediaQuery('(max-width: 1380px)');

  // Track side nav state for legend positioning
  const [sideNavOpen, setSideNavOpen] = useState<boolean>(false);

  // Track full width mode for individual charts (100% width vs 50% width)
  // Using Set to track which chart indices are in full width mode
  const [fullWidthCharts, setFullWidthCharts] = useState<Set<number>>(new Set());

  // Drilldown modal state
  const [drilldownModal, setDrilldownModal] = useState<{
    isOpen: boolean;
    dataframes: any[] | null;
    elementType: string | null;
    elementIndex: number | null;
    clickedValue: any;
    clickedData: any;
  }>({
    isOpen: false,
    dataframes: null,
    elementType: null,
    elementIndex: null,
    clickedValue: null,
    clickedData: null,
  });
  const [isLoadingDrilldown, setIsLoadingDrilldown] = useState<boolean>(false);

  // Use existing media queries - screen < 1920px is when baseLaptopSize or smaller is true
  // isLargeScreen = true when screen >= 1920px (i.e., NOT baseLaptopSize and NOT any smaller breakpoint)
  const isLargeScreen = !baseLaptopSize;

  // Listen for side nav toggle events
  useEffect(() => {
    const handleSidebarToggle = (event: Event) => {
      const customEvent = event as CustomEvent<{ expanded: boolean }>;
      setSideNavOpen(customEvent.detail.expanded);
      // console.log('📊 DynamicGraphs: Side nav state changed:', customEvent.detail.expanded);
    };

    // Get initial state from localStorage
    if (typeof window !== 'undefined') {
      const savedState = localStorage.getItem('augmentAiSidebarExpanded');
      if (savedState !== null) {
        setSideNavOpen(JSON.parse(savedState));
      }
      window.addEventListener('augmentAiSidebarToggle', handleSidebarToggle);
      return () => {
        window.removeEventListener('augmentAiSidebarToggle', handleSidebarToggle);
      };
    }
  }, []);

  useEffect(() => {
    console.log('🎨 DynamicGraphs received visualData:', visualData);

    if (!visualData) {
      console.warn('⚠️ DynamicGraphs: visualData is null/undefined');
      return;
    }

    try {
      let finalCharts: any[] = [];
      let finalKpis: any[] = [];

      // Check if we have the full dashboard response structure (dashboard + state.visuals_json)
      if (visualData.dashboard?.structure?.charts && visualData.state?.visuals_json?.charts) {
        console.log('📦 Full dashboard response detected - merging structure with visuals');
        const structureCharts = visualData.dashboard.structure.charts || [];
        const visualsCharts = visualData.state.visuals_json.charts || [];
        
        console.log('📊 Structure charts:', structureCharts.length, 'Visuals charts:', visualsCharts.length);

        // Merge charts: use visuals data if it has data, otherwise keep structure data (preserves table rows)
        finalCharts = structureCharts.map((structChart: any, index: number) => {
          const visualsChart = visualsCharts[index];
          
          
          
          // Check if visuals chart has meaningful data
          if (visualsChart && hasChartData(visualsChart)) {
            
            return { ...structChart, data: visualsChart.data };
          }
          
         
          return structChart;
        });

       
        finalKpis = visualData.state.visuals_json.kpis || visualData.dashboard.structure.kpis || [];
      } else {
        
        const visuals = visualData;
        finalCharts = visuals.charts || [];
        finalKpis = visuals.kpis || visuals.pis || [];
      }

      // Separate tables from charts
      const tables = finalCharts.filter((chart: any) => chart.type === 'table');
      const charts = finalCharts.filter((chart: any) => chart.type !== 'table');

      

      

      setDashboardData({ kpis: finalKpis, charts });
      setTableData(tables);

    } catch (error) {
      console.error('❌ Error processing visualData:', error);
    }
  }, [visualData]);

  // Toggle full width mode for a specific chart
  const toggleChartFullWidth = (chartIndex: number, totalCharts: number) => {
    setFullWidthCharts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(chartIndex)) {
        // Removing full width from this chart
        newSet.delete(chartIndex);
      } else {
        // Adding full width to this chart
        newSet.add(chartIndex);
      }
      return newSet;
    });
  };

  // Determine if a chart should span full width (single column)
  // Controlled by individual chart full width state or automatic last chart full-width for odd numbers
  const shouldUseFullWidth = (chartIndex: number, totalCharts: number): boolean => {
    // Check if explicitly set to full width
    if (fullWidthCharts.has(chartIndex)) {
      return true;
    }

    // If it's the last chart and there are odd number of charts,
    // only make it full width if the second-to-last chart is also full width
    const lastChartIndex = totalCharts - 1;
    const secondLastChartIndex = totalCharts - 2;
    const hasOddCharts = totalCharts % 2 === 1;
    const isLastChart = chartIndex === lastChartIndex;

    if (isLastChart && hasOddCharts) {
      // Only make last chart full width if second-to-last is also full width
      // Otherwise, they will pair up (both 50% width)
      return fullWidthCharts.has(secondLastChartIndex);
    }

    return false;
  };

  const renderChartsInRows = (charts: any[]) => {
    // console.log('📊 renderChartsInRows called with charts:', charts?.length);

    // Filter out only truly invalid charts (missing structure)
    const validCharts = charts.filter(chart => {
      if (!chart || !chart.data) {
        console.warn(`Chart skipped: Missing chart or data`, chart?.title || 'Untitled Chart');
        return false;
      }

      // Allow charts even with empty data (API sends chart suggestions)
      // console.log('✅ Chart valid:', chart.title);
      return true;
    });

    // console.log('📊 Valid charts count:', validCharts.length);
    const totalCharts = validCharts.length;

    const rows = [];
    for (let i = 0; i < validCharts.length;) {
      const currentChart = validCharts[i];
      const nextChart = i + 1 < validCharts.length ? validCharts[i + 1] : null;

      // For screens < 435px, always render charts in full width
      if (isSmallScreen) {
        const isFullWidth = shouldUseFullWidth(i, totalCharts);
        rows.push(
          <div className='row chart-row' key={i} style={{ gap: '12px', marginBottom: 0, display: 'flex', width: '100%' }}>
            <div className='single-chart' key={i} style={{ width: '100%' }}>
              <ChartCard
                chart={currentChart}
                idx={i}
                isSingle={true}
                toggleFullWidth={(idx) => toggleChartFullWidth(idx, totalCharts)}
                isFullWidth={isFullWidth}
                totalCharts={totalCharts}
                onChartChat={onChartChatClick}
              />
            </div>
          </div>
        );
        i += 1;
        continue;
      }

      // If this chart should span full width, render it alone in the row
      if (shouldUseFullWidth(i, totalCharts)) {
        const isFullWidth = shouldUseFullWidth(i, totalCharts);
        rows.push(
          <div className='row chart-row' key={i} style={{ gap: '12px', marginBottom: 0, display: 'flex', width: '100%' }}>
            <div className='single-chart' key={i} style={{ width: '100%' }}>
              <ChartCard
                chart={currentChart}
                idx={i}
                isSingle={true}
                toggleFullWidth={(idx) => toggleChartFullWidth(idx, totalCharts)}
                isFullWidth={isFullWidth}
                totalCharts={totalCharts}
                onChartChat={onChartChatClick}
              />
            </div>
          </div>
        );
        i += 1;
        continue;
      }

      // Check if we can pair this chart with the next one
      // Only pair if next chart exists AND next chart is NOT full width
      if (nextChart && !shouldUseFullWidth(i + 1, totalCharts)) {
        // Pair the two charts
        rows.push(
          <div className='row chart-row' key={i} style={{ gap: '12px', marginBottom: 0, display: 'flex', width: '100%' }}>
            <ChartCard
              key={i}
              chart={currentChart}
              idx={i}
              isSingle={false}
              toggleFullWidth={(idx) => toggleChartFullWidth(idx, totalCharts)}
              isFullWidth={shouldUseFullWidth(i, totalCharts)}
              totalCharts={totalCharts}
              onChartChat={onChartChatClick}
            />
            <ChartCard
              key={i + 1}
              chart={nextChart}
              idx={i + 1}
              isSingle={false}
              toggleFullWidth={(idx) => toggleChartFullWidth(idx, totalCharts)}
              isFullWidth={shouldUseFullWidth(i + 1, totalCharts)}
              totalCharts={totalCharts}
              onChartChat={onChartChatClick}
            />
          </div>
        );
        i += 2;
        continue;
      }

      // If next chart doesn't exist or is full width, render current chart alone
      // This handles the case where we're at the last chart (odd number) which should be full width
      const isFullWidth = shouldUseFullWidth(i, totalCharts);
      rows.push(
        <div className='row chart-row' key={i} style={{ gap: '12px', marginBottom: 0, display: 'flex', width: '100%' }}>
          <div className='single-chart' key={i} style={{ width: '100%' }}>
            <ChartCard
              chart={currentChart}
              idx={i}
              isSingle={true}
              toggleFullWidth={(idx) => toggleChartFullWidth(idx, totalCharts)}
              isFullWidth={isFullWidth}
              totalCharts={totalCharts}
              onChartChat={onChartChatClick}
            />
          </div>
        </div>
      );
      i += 1;
    }
    // console.log('📊 Returning rows:', rows.length);
    return rows;
  };

  // Helper function to check if chart has data
  const hasChartData = (chart: any): boolean => {
    const { data, type } = chart;

    // For tables, check if data is an array with items
    if (type === 'table') {
      const hasData = Array.isArray(data) && data.length > 0;
      
      return hasData;
    }

    if (type === 'pie' || type === 'donut') {
      return data.labels?.length > 0 && data.values?.length > 0;
    }

    if (type === 'gauge') {
      return data.value !== undefined && data.value !== null;
    }

    if (type === 'radar') {
      // Support multiple formats: {values}, {series:[{values}]}, or direct series keys
      const hasCategories = (data.categories?.length ?? 0) > 0 || (data.labels?.length ?? 0) > 0;
      const hasValuesArray = Array.isArray(data.values) && data.values.length > 0;
      const hasSeriesArray =
        Array.isArray(data.series) && data.series.length > 0 && data.series.every((s: any) => Array.isArray(s?.values) && s.values.length > 0);

      // Check for series as direct keys (Format 4)
      const excludeKeys = ['categories', 'labels', 'x_axis', 'y_axis', 'stacked'];
      const hasDirectSeriesKeys = Object.keys(data).some(key => !excludeKeys.includes(key) && Array.isArray(data[key]) && data[key].length > 0);

      return hasCategories && (hasValuesArray || hasSeriesArray || hasDirectSeriesKeys);
    }

    if (type === 'bubble') {
      return data.x?.length > 0 && data.y?.length > 0 && data.size?.length > 0;
    }

    if (type === 'treemap' || type === 'funnel' || type === 'sunburst') {
      return data.labels?.length > 0 && data.values?.length > 0;
    }

    if (type === 'heatmap') {
      return data.x?.length > 0 && data.y?.length > 0 && data.z?.length > 0;
    }

    if (type === 'stacked_bar') {
      // For stacked_bar, y is an object with keys as status types
      if (data.x?.length > 0 && data.y && typeof data.y === 'object') {
        return Object.values(data.y).some((arr: any) => Array.isArray(arr) && arr.length > 0);
      }
      return false;
    }

    if (type === 'waterfall') {
      return data.x?.length > 0 && data.y?.length > 0;
    }

    if (type === 'gantt') {
      return data.x?.length > 0 && data.start?.length > 0 && data.end?.length > 0;
    }

    if (type === 'boxplot') {
      return data.x?.length > 0 && data.y?.length > 0 && Array.isArray(data.y[0]) && data.y[0].length > 0;
    }

    if (type === 'line_bar' || type === 'bar_line') {
      return data.x?.length > 0 && data.bar?.length > 0 && data.line?.length > 0;
    }

    if (type === 'network_graph') {
      return data.nodes?.length > 0 && data.links?.length > 0;
    }

    if (type === 'map' || type === 'geographical_map') {
      return data.locations?.length > 0 || data.regions?.length > 0;
    }

    // For bar, line, area, scatter, horizontal_bar
    if (data.x?.length > 0 || data.y) {
      if (Array.isArray(data.y)) {
        return data.y.length > 0;
      } else if (typeof data.y === 'object') {
        return Object.values(data.y).some((arr: any) => Array.isArray(arr) && arr.length > 0);
      }
    }

    return false;
  };

  // Chart Card Component to properly use hooks
  const ChartCard = ({
    chart,
    idx,
    isSingle,
    toggleFullWidth,
    isFullWidth,
    totalCharts,
    onChartChat
  }: {
    chart: any;
    idx: number;
    isSingle: boolean;
    toggleFullWidth: (index: number, totalCharts: number) => void;
    isFullWidth: boolean;
    totalCharts: number;
    onChartChat?: (chart: any) => void;
  }) => {
    // console.log(`📊 Rendering chart card: ${chart?.title || 'NO TITLE'}, idx: ${idx}`, chart);

    // Add state for label visibility toggle
    const [showLabels, setShowLabels] = React.useState(false);

    if (!chart) {
      console.error('❌ Chart is null/undefined!');
      return <div>ERROR: Chart is null</div>;
    }

    try {
      const chartHasData = hasChartData(chart);
      // console.log(`   Chart "${chart.title}" has data: ${chartHasData}`);

      // Normalize chart type for height calculation
      const chartType = String(chart.type || '').toLowerCase().replace(/-/g, '_');
      const chartHeight = '400px';

      // Check if this chart type should show the label toggle button
      const showLabelToggle = chartType === 'bubble' || chartType === 'area';

      return (
        <div
          className='chart-card'
          key={`chart-${idx}-${chart.title}`}
          style={{
            boxShadow: theme.palette.mode === 'dark' ? '0 4px 16px rgba(0,0,0,0.3)' : '0 4px 16px rgba(30,77,120,0.10)',
            border: `1.5px solid ${theme.palette.mode === 'dark' ? theme.palette.divider : '#EBF2FA'}`,
            borderRadius: 12,
            background: theme.palette.mode === 'dark' ? (theme.palette as any).neutral?.[800] || theme.palette.background.paper : '#fff',
            marginBottom: 0,
            overflow: 'hidden',
            // Full width for single charts, full width mode, or small screens; otherwise 2 columns with consistent gap
            width: isSingle || isFullWidth || isSmallScreen ? '100%' : 'calc(50% - 8px)',
            padding: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 0,
            }}
          >
            <div
              style={{
                fontWeight: 600,
                fontSize: 18,
                color: theme.palette.text.primary,
                textAlign: 'left',
                letterSpacing: 0.2,
                flex: 1,
              }}
            >
              {chart.title}
            </div>
            <Stack direction='row' alignItems='center' gap={1}>
              {chartHasData && showLabelToggle && (
                <Tooltip title={showLabels ? 'Hide Labels' : 'Show Labels'} arrow>
                  <Stack direction='row' alignItems='center' gap={1}>
                    {/* <Typography variant='body2' color='text.secondary'>
                      {showLabels ? 'Hide Labels:' : 'Show Labels:'}
                    </Typography> */}
                    <IconButton
                      onClick={() => setShowLabels(!showLabels)}
                      size='small'
                      sx={{
                        ml: 1,
                        color: showLabels ? theme.palette.primary.main : theme.palette.text.secondary,
                        '&:hover': {
                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
                        },
                      }}
                    >
                      <SvgIcon sx={{ fontSize: '20px !important' }}>
                        <FontAwesomeIcon icon={showLabels ? faEye : faEyeSlash} />
                      </SvgIcon>
                    </IconButton>
                  </Stack>
                </Tooltip>
              )}
              {chartHasData && !isSmallScreen && (
                <Stack direction='row' alignItems='center' gap={1}>
                  {dashboardId && (
                    <Tooltip title={'Chat with this chart'} arrow>
                      <IconButton
                        size='small'
                        onClick={() => onChartChat?.(chart)}
                        sx={{
                          ml: 1,
                          color: theme.palette.text.secondary,
                          '&:hover': {
                            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
                          },
                        }}
                      >
                        <SvgIcon sx={{ fontSize: '20px !important' }}>
                          <FontAwesomeIcon icon={faComment} />
                        </SvgIcon>
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title={isFullWidth ? 'Switch to 2 columns (50% width)' : 'Switch to 1 column (100% width)'} arrow>
                    <IconButton
                      onClick={() => toggleFullWidth(idx, totalCharts)}
                      size='small'
                      sx={{
                        ml: 1,
                        color: isFullWidth ? theme.palette.primary.main : theme.palette.text.secondary,
                        '&:hover': {
                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
                        },
                      }} 
                    >
                      <SvgIcon sx={{ fontSize: '20px !important' }}>
                        <FontAwesomeIcon icon={isFullWidth ? faSquare : faColumns} />
                      </SvgIcon>
                    </IconButton>
                  </Tooltip>
                  {dashboardId && (
                    <CustomMenuButton
                      isIconButton
                      buttonIcon={faEllipsisVertical}
                      iconButtonColor='text.secondary'
                      menuIconColor='primary'
                      buttonIconSizeXS={16}
                      buttonIconSizeLG={20}
                      menuIconSizeXS={16}
                      menuIconSizeLG={18}
                      menuItems={[
                        // {
                        //   title: 'Change Type',
                        //   icon: faListCheck,
                        //   onClick: () => { console.log('Change Type clicked', idx); },
                        // },
                        // {
                        //   title: 'Swap Axes',
                        //   icon: faRightLeft,
                        //   onClick: () => { console.log('Swap Axes clicked', idx); },
                        // },
                        {
                          title: 'Edit Title',
                          icon: faPenToSquare,
                          onClick: () => { console.log('Edit Title clicked', idx); },
                        },
                        // {
                        //   title: 'divider',
                        //   onClick: () => {},
                        // },
                        // {
                        //   title: 'Sort Ascending',
                        //   icon: faArrowUpShortWide,
                        //   onClick: () => { console.log('Sort Ascending clicked', idx); },
                        // },
                        // {
                        //   title: 'Sort Descending',
                        //   icon: faArrowDownWideShort,
                        //   onClick: () => { console.log('Sort Descending clicked', idx); },
                        // },
                        // {
                        //   title: 'Original Order',
                        //   icon: faClockRotateLeft,
                        //   onClick: () => { console.log('Original Order clicked', idx); },
                        // },
                      ]}
                    />
                  )}
                </Stack>
              )}
            </Stack>
          </div>
          <Divider sx={{ my: 1.5 }} />
          <div style={{ position: 'relative', width: '100%', height: chartHeight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {!chartHasData ? (
              <div
                style={{
                  textAlign: 'center',
                  color: theme.palette.text.secondary,
                  padding: '40px',
                }}
              >
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
                <div style={{ fontSize: '16px', fontWeight: 500, color: theme.palette.text.secondary }}>No Data Available</div>
                <div style={{ fontSize: '13px', color: theme.palette.text.secondary, marginTop: '8px' }}>
                  This chart will display once data becomes available
                </div>
                {chart.probability && (
                  <div style={{ fontSize: '12px', color: theme.palette.text.secondary, marginTop: '12px' }}>
                    Chart Relevance: {(chart.probability * 100).toFixed(0)}%
                  </div>
                )}
              </div>
            ) : (
              (() => {
                try {
                  if (chart.type === 'map') {
                    return <LeafletMap data={chart.data} />;
                  } else {
                    // Check if chart type supports drilldown
                    const supportedTypes = ['bar', 'horizontal_bar', 'line_bar', 'pie', 'donut', 'line', 'bubble', 'scatter', 'stacked_bar', 'area'];
                    const supportsDrilldown = dashboardId && supportedTypes.includes(chart.type);

                    const onEvents: any =
                      chart.type === 'pie' || chart.type === 'donut'
                        ? {
                          mouseover: (params: any) => {
                            if (params.componentType === 'series') {
                              // This is handled by default ECharts behavior
                            }
                          },
                        }
                        : {};

                    // Add click handler for drilldown if supported
                    if (supportsDrilldown) {
                      onEvents.click = (params: any) => {
                        // Handle chart element click for drilldown
                        const clickedValue = params.name || params.value || params.seriesName || null;
                        const clickedData = {
                          name: params.name,
                          value: params.value,
                          seriesName: params.seriesName,
                          dataIndex: params.dataIndex,
                          seriesIndex: params.seriesIndex,
                        };
                        handleDrilldown('chart', idx, clickedValue, clickedData);
                      };
                    }

                    return (
                      <ReactECharts
                        option={getEChartOption(chart, theme, isLargeScreen, sideNavOpen, mobileSize, showLabels)}
                        style={{
                          height: '100%',
                          width: '100%',
                          cursor: supportsDrilldown ? 'pointer' : 'default',
                        }}
                        opts={{ renderer: 'canvas' }}
                        onEvents={Object.keys(onEvents).length > 0 ? onEvents : undefined}
                        onChartReady={(echartInstance: any) => {
                          if (chart.type === 'pie' || chart.type === 'donut') {
                            // Store original full names for tooltip
                            const fullNames = chart.data.labels || [];
                            // Store flag on chart instance to track legend hover
                            (echartInstance as any).__isLegendHover = false;

                            // Listen for mouse events on legend to show tooltip with full text
                            echartInstance.on('mouseover', (params: any) => {
                              if (params.componentType === 'legend') {
                                // Find the full name - params.name might be truncated (ends with '...')
                                let fullName = params.name;
                                const displayedName = params.name;

                                // Safety check: ensure displayedName exists and is a string
                                if (!displayedName || typeof displayedName !== 'string') {
                                  return;
                                }

                                // If the displayed name ends with '...', it's truncated
                                if (displayedName.endsWith('...')) {
                                  const truncatedPart = displayedName.replace('...', '');
                                  // Find the full name that starts with the truncated part
                                  const matchedFullName = fullNames.find((name: string) => name.startsWith(truncatedPart));
                                  if (matchedFullName) {
                                    fullName = matchedFullName;
                                  }
                                } else {
                                  // If not truncated, try to find exact match or use as-is
                                  const exactMatch = fullNames.find((name: string) => name === displayedName);
                                  if (exactMatch) {
                                    fullName = exactMatch;
                                  }
                                }

                                // Safety check: ensure fullName is valid before proceeding
                                if (!fullName || typeof fullName !== 'string') {
                                  return;
                                }

                                // Find the data index for this name
                                const dataIndex = fullNames.indexOf(fullName);

                                // Show tooltip when hovering over legend
                                if (dataIndex >= 0) {
                                  // Try multiple approaches to ensure tooltip appears
                                  try {
                                    // First, hide any existing tooltip
                                    echartInstance.dispatchAction({
                                      type: 'hideTip',
                                    });

                                    // Then show the tooltip for this legend item
                                    setTimeout(() => {
                                      echartInstance.dispatchAction({
                                        type: 'showTip',
                                        seriesIndex: 0,
                                        name: fullName,
                                      });
                                    }, 50);
                                  } catch (error) {
                                    console.warn('Error showing tooltip on legend hover:', error);
                                  }
                                }
                              }
                            });

                            echartInstance.on('mouseout', (params: any) => {
                              if (params.componentType === 'legend') {
                                // Reset flag
                                (echartInstance as any).__isLegendHover = false;
                                // Hide tooltip
                                echartInstance.dispatchAction({
                                  type: 'hideTip',
                                });
                              }
                            });
                          }
                        }}
                      />
                    );
                  }
                } catch (error) {
                  console.error(`Failed to render chart "${chart.title}":`, error);
                  return (
                    <div style={{ textAlign: 'center', color: theme.palette.text.secondary, padding: '40px' }}>
                      <div>Unable to render chart</div>
                    </div>
                  );
                }
              })()
            )}
          </div>
        </div>
      );
    } catch (error) {
      console.error(`❌ Chart card rendering failed for "${chart.title}":`, error);
      return (
        <div
          style={{
            padding: '20px',
            background: theme.palette.mode === 'dark' ? theme.palette.error.dark : '#ffe6e6',
            border: `2px solid ${theme.palette.error.main}`,
            borderRadius: '8px',
            margin: '10px',
            color: theme.palette.text.primary,
          }}
        >
          <h3>Error rendering chart: {chart.title}</h3>
          <pre>{String(error)}</pre>
        </div>
      );
    }
  };

  // Fetch drilldown page (for server-side pagination)
  const fetchDrilldownPage = async (page: number, pageSize: number): Promise<any> => {
    if (!dashboardId || !drilldownModal.elementType) return null;

    const elementType = drilldownModal.elementType;
    const elementIndex = drilldownModal.elementIndex;
    const clickedValue = drilldownModal.clickedValue;
    const clickedData = drilldownModal.clickedData;

    // Extract query_index from the element if available
    let queryIndex = null;
    if (elementType === 'chart' && dashboardData.charts && dashboardData.charts[elementIndex!]) {
      queryIndex = dashboardData.charts[elementIndex!].query_index ?? null;
    } else if (elementType === 'kpi' && dashboardData.kpis && dashboardData.kpis[elementIndex!]) {
      queryIndex = dashboardData.kpis[elementIndex!].query_index ?? null;
    }

    try {
      const response = await augmentAiApi.dashboardDrilldown({
        dashboard_id: dashboardId,
        element_type: elementType,
        element_index: elementIndex,
        clicked_value: clickedValue,
        clicked_data: clickedData,
        query_index: queryIndex,
        page: page,
        page_size: pageSize,
      });

      if (response && response.success) {
        return response;
      } else {
        console.error('Failed to load drilldown page:', response?.error);
        throw new Error(response?.error || 'Failed to load page');
      }
    } catch (error) {
      console.error('Error loading drilldown page:', error);
      throw error;
    }
  };

  // Handle drilldown click
  const handleDrilldown = async (elementType: string, elementIndex: number, clickedValue: any = null, clickedData: any = null) => {
    if (!dashboardId) return; // Only enable drilldown for saved dashboards

    // Check if chart type supports drilldown
    if (elementType === 'chart' && dashboardData.charts && dashboardData.charts[elementIndex]) {
      const chart = dashboardData.charts[elementIndex];
      const supportedTypes = ['bar', 'horizontal_bar', 'line_bar', 'pie', 'donut', 'line', 'bubble', 'scatter', 'stacked_bar', 'area'];
      if (!supportedTypes.includes(chart.type)) {
        // Chart type doesn't support drilldown
        return;
      }
    }

    // Extract query_index from the element if available
    let queryIndex = null;
    if (elementType === 'chart' && dashboardData.charts && dashboardData.charts[elementIndex]) {
      queryIndex = dashboardData.charts[elementIndex].query_index ?? null;
    } else if (elementType === 'kpi' && dashboardData.kpis && dashboardData.kpis[elementIndex]) {
      queryIndex = dashboardData.kpis[elementIndex].query_index ?? null;
    }

    setIsLoadingDrilldown(true);
    try {
      const response = await augmentAiApi.dashboardDrilldown({
        dashboard_id: dashboardId,
        element_type: elementType,
        element_index: elementIndex,
        clicked_value: clickedValue,
        clicked_data: clickedData,
        query_index: queryIndex,
        page: 1, // Start with page 1
        page_size: 50, // Default page size
      });

      if (response && response.success) {
        setDrilldownModal({
          isOpen: true,
          dataframes: response.dataframes || [],
          elementType: elementType,
          elementIndex: elementIndex,
          clickedValue: clickedValue,
          clickedData: clickedData,
        });
      } else {
        console.error('Failed to load drilldown data:', response?.error);
        alert('Failed to load drilldown data. Please try again.');
      }
    } catch (error) {
      console.error('Error loading drilldown data:', error);
      alert('Error loading drilldown data. Please try again.');
    } finally {
      setIsLoadingDrilldown(false);
    }
  };

  const splitIntoChunks = (arr: any[], chunkSize: number) => {
    const result = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  };

  // Split KPIs into rows of 2 items so layout is always 2 columns
  const kpiChunks = splitIntoChunks(dashboardData.kpis, 2);
  const getRowClass = () => {
    const kpiCount = dashboardData.kpis.length;
    if (kpiCount === 1) return 'single-kpi';
    if (kpiCount === 2) return 'two-kpis';
    return 'three-kpis';
  };

  // console.log('🎨 Rendering DynamicGraphs:', {
  //   kpisCount: dashboardData.kpis.length,
  //   chartsCount: dashboardData.charts.length,
  //   charts: dashboardData.charts,
  //   dashboardData: dashboardData,
  // });

  // Debug: Check if charts exist
  if (dashboardData.charts && dashboardData.charts.length > 0) {
    console.log('✅ Charts found! First chart:', dashboardData.charts[0]);
  } else {
    console.warn('⚠️ NO CHARTS IN dashboardData!');
  }

  return (
    <Box sx={{ py: 2.5 }}>
      {kpiChunks.map((chunk, index) => (
        <Stack key={index} direction='row' gap={2} sx={{ mb: 2.5 }} flexWrap='wrap'>
          {chunk.map((kpi, idx) => (
            <Card
              key={idx}
              sx={{
                width: '100%',
                flex: 1,
                minWidth: { xs: '100%', sm: '200px' },
                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'background.paper',
              }}
            >
              <CardContent sx={{ p: '18px 24px !important' }}>
                <Typography
                  variant='body1'
                  sx={{
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    fontWeight: '600',
                  }}
                  color='text.secondary'
                >
                  {kpi.title}
                </Typography>
                <Typography
                  variant='h6'
                  sx={{
                    fontSize: '24px',
                    fontWeight: '600',
                    my: 0.5,
                    cursor: dashboardId ? 'pointer' : 'default',
                    userSelect: 'none',
                    ...(dashboardId && {
                      '&:hover': {
                        opacity: 0.8,
                        textDecoration: 'underline',
                      },
                    }),
                  }}
                  onClick={() =>
                    dashboardId &&
                    handleDrilldown('kpi', index * 2 + idx, kpi.value, {
                      title: kpi.title,
                      description: kpi.description,
                      dimension_column: kpi.dimension_column,
                    })
                  }
                  title={dashboardId ? 'Click to view source data' : ''}
                >
                  {kpi.value}
                </Typography>
                <Divider sx={{ color: 'grey.300' }} />
                <Typography
                  variant='body2'
                  sx={{
                    fontSize: '12px',
                    mt: 1,
                  }}
                >
                  {kpi.description}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      ))}
      {/* Charts Section - Only render if charts exist */}
      {dashboardData.charts !== undefined && dashboardData.charts.length > 0 ? (
        <Box sx={{ mt: 2.5 }}>
          <Typography
            variant='h5'
            sx={{
              mb: 2.5,
              fontSize: '24px',
              color: theme.palette.text.primary,
              fontWeight: 600,
            }}
          >
            Charts
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{renderChartsInRows(dashboardData.charts)}</Box>
        </Box>
      ) : null}

      {/* Tables Section - Render after charts */}
      {tableData !== undefined && tableData.length > 0 ? (
        <Box sx={{ mt: 3 }}>
          <Typography
            variant='h5'
            sx={{
              mb: 2,
              fontSize: '24px',
              color: theme.palette.text.primary,
              fontWeight: 600,
            }}
          >
            Tables
          </Typography>
          <Stack spacing={2}>
            {tableData.map((table: any, idx: number) => {
              console.log(`Rendering table ${idx}:`, table.title, {
                hasData: !!table.data,
                dataLength: Array.isArray(table.data) ? table.data.length : 0,
                columns: table.columns?.length || 0
              });
              return (
                <Card
                  key={table.title || `table-${idx}`}
                  sx={{
                    boxShadow: theme.palette.mode === 'dark' 
                      ? '0 4px 16px rgba(0,0,0,0.3)' 
                      : '0 4px 16px rgba(30,77,120,0.10)',
                    borderRadius: 2,
                    border: `1px solid ${theme.palette.divider}`,
                    overflow: 'hidden'
                  }}
                >
                  <CardContent sx={{ p: 2.5 }}>
                    <Typography
                      variant='h6'
                      sx={{
                        fontWeight: 600,
                        mb: 2,
                        fontSize: 18,
                        color: theme.palette.text.primary,
                      }}
                    >
                      {table.title || 'Table'}
                    </Typography>
                    <DashboardTable table={table} />
                  </CardContent>
                </Card>
              );
            })}
          </Stack>
        </Box>
      ) : null}

      {/* Drilldown Modal */}
      <DrilldownModal
        isOpen={drilldownModal.isOpen}
        onClose={() =>
          setDrilldownModal({
            isOpen: false,
            dataframes: null,
            elementType: null,
            elementIndex: null,
            clickedValue: null,
            clickedData: null,
          })
        }
        dataframes={drilldownModal.dataframes}
        elementType={drilldownModal.elementType}
        elementIndex={drilldownModal.elementIndex}
        dashboardId={dashboardId}
        clickedValue={drilldownModal.clickedValue}
        clickedData={drilldownModal.clickedData}
        onFetchPage={fetchDrilldownPage}
        theme={theme}
      />

      {/* Loading overlay for drilldown */}
      {isLoadingDrilldown && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}
        >
          <Box
            sx={{
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
              padding: '20px',
              borderRadius: '8px',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <CircularProgress size={24} />
          </Box>
        </Box>
      )}
    </Box>
  );
});

// Helper function to determine legend position for pie/donut charts
// Only pie/donut charts can have legends on the right side (on large screens)
// All other charts always have legends at the bottom
const getLegendOrientation = (isLargeScreen: boolean, sideNavOpen: boolean, mobileSize: boolean = false) => {
  // Mobile or smaller screens: always place legends at bottom, horizontal
  if (mobileSize || !isLargeScreen) {
    return {
      orient: 'horizontal' as const,
      left: 'center',
      right: 'auto',
      top: 'auto',
      bottom: 0,
    };
  }

  // Screen >= 1920px: legends on the right (closer when side nav open)
  // This is the ONLY exception - only for pie/donut charts on large screens
  return {
    orient: 'vertical' as const,
    left: sideNavOpen ? '65%' : '70%',
    right: 'auto',
    top: 'middle',
  };
};

// Helper function for consistent axis name styling
const getAxisNameStyle = (textColor: string) => ({
  fontFamily: 'Inter',
  fontSize: 14,
  color: textColor,
});

// Helper function for consistent axis label styling
const getAxisLabelStyle = (textColor: string) => ({
  fontFamily: 'Inter',
  fontSize: 14,
  color: textColor,
});

export const getEChartOption = (chart: any, theme: any, isLargeScreen: boolean = false, sideNavOpen: boolean = false, mobileSize: boolean = false, showLabels: boolean = false): any => {
  // Normalize type: lower case, replace dashes with underscores, map aliases
  let type = (chart.type || '').toLowerCase().replace(/-/g, '_');
  if (type === 'heat') type = 'heatmap';
  if (type === 'box') type = 'boxplot';
  if (type === 'box_plot') type = 'boxplot';

  const isDark = theme.palette.mode === 'dark';
  const textColor = isDark ? theme.palette.text.secondary : theme.palette.text.primary;
  const gridColor = theme.palette.divider;
  const backgroundColor = 'transparent';
  const barColors = getBarColors(isDark);

  switch (type) {
    case 'bar':
      return {
        backgroundColor,
        color: barColors.vertical,
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
          formatter: function (params: any) {
            // With trigger: 'axis', params is an array of all series at the hovered x position
            if (!params) return '';

            // Handle array case (trigger: 'axis')
            if (Array.isArray(params)) {
              // Find the series with a non-zero value
              const activeParam = params.find((p: any) => p.value && p.value !== 0) || params[0];

              if (activeParam) {
                const dataIndex = activeParam.dataIndex;
                const categoryName = chart.data.x && chart.data.x[dataIndex] ? chart.data.x[dataIndex] : activeParam.axisValue || '';
                // Get the actual value from chart.data.y
                const value = chart.data.y && chart.data.y[dataIndex] ? chart.data.y[dataIndex] : activeParam.value || 0;

                return `<div style="padding: 4px 8px; font-family: 'Inter';">
                          <div style="font-weight: 600; margin-bottom: 4px;">${categoryName}</div>
                          <div style="font-size: 14px;">Value: ${Number(value).toLocaleString()}</div>
                        </div>`;
              }
            }

            // Handle single param case (fallback)
            if (params.dataIndex !== undefined && chart.data.y && chart.data.y[params.dataIndex]) {
              const categoryName = chart.data.x && chart.data.x[params.dataIndex] ? chart.data.x[params.dataIndex] : params.name || '';
              const value = chart.data.y[params.dataIndex];

              return `<div style="padding: 4px 8px; font-family: 'Inter';">
                        <div style="font-weight: 600; margin-bottom: 4px;">${categoryName}</div>
                        <div style="font-size: 14px;">Value: ${Number(value).toLocaleString()}</div>
                      </div>`;
            }

            return '';
          },
        },
        legend: {
          bottom: 0,
          type: 'scroll',
          orient: 'horizontal',
          data: chart.data.x, // region names in legend
          textStyle: {
            color: textColor,
            fontSize: 12,
          },
          itemGap: 15,
          itemWidth: 14,
          itemHeight: 14,
        },
        grid: {
          left: 50,
          right: 20,
          bottom: 80,
          top: 40,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'category',
          data: chart.data.x,
          name: chart.x_axis,
          nameLocation: 'center',
          nameGap: 30,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            show: false,
            ...getAxisLabelStyle(textColor),
            rotate: 0,
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          axisTick: {
            show: false,
          },
        },
        yAxis: {
          type: 'value',
          name: chart.y_axis,
          nameLocation: 'center',
          nameGap: 50,
          nameRotate: 90,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          axisTick: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        // One series per region, but overlapped so you still see a single bar per category
        series: chart.data.x.map((label: string, i: number) => ({
          name: label,
          type: 'bar',
          // Only give this series a value at its own index; others are zero
          data: chart.data.x.map((_: any, j: number) => (j === i ? chart.data.y[i] : 0)),
          barWidth: '40%', // nice thick bars
          barGap: '-100%', // overlap all region series so width is not multiplied
          itemStyle: {
            color: barColors.vertical[i % barColors.vertical.length],
            borderRadius: [6, 6, 0, 0],
            shadowBlur: 8,
            shadowColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.08)',
          },
          emphasis: { focus: 'series' },
        })),
        animationDuration: 900,
        animationEasing: 'cubicOut',
      };

    case 'pie':
      const pieColors = getColorPalette(isDark);
      const pieLegendConfig = getLegendOrientation(isLargeScreen, sideNavOpen, mobileSize);
      return {
        backgroundColor,
        color: pieColors.slice(0, 8), // Use first 8 colors from palette
        tooltip: {
          trigger: 'item',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          borderWidth: 1,
          textStyle: {
            color: textColor,
            fontSize: 13,
          },
          formatter: function (params: any) {
            const percent = params.percent.toFixed(1);
            return `<div style="padding: 4px 8px; font-family: 'Inter';">
                      <div style="font-weight: 600; margin-bottom: 4px;">${params.name}</div>
                      <div style="font-size: 12px;">Value: ${params.value.toLocaleString()} (${percent}%)</div>
                    </div>`;
          },
        },
        legend: {
          ...pieLegendConfig,
          type: 'scroll',
          textStyle: {
            color: textColor,
            fontSize: 14,
          },
          itemGap: pieLegendConfig.orient === 'vertical' ? 12 : 20,
          // itemWidth: 12,
          // itemHeight: 12,
          // icon: 'circle',
        },
        series: [
          {
            name: chart.title,
            type: 'pie',
            legendHoverLink: true,
            radius: pieLegendConfig.orient === 'vertical' ? '65%' : '60%',
            center: pieLegendConfig.orient === 'vertical' ? ['35%', '50%'] : ['50%', '45%'],
            data: chart.data.labels.map((label: string, i: number) => ({
              value: chart.data.values[i],
              name: label,
            })),
            label: {
              show: false,
            },
            labelLine: {
              show: false,
            },
            emphasis: {
              label: {
                show: false,
                fontSize: 14,
                formatter: function (params: any) {
                  return `${params.name} ${params.percent.toFixed(1)}%`;
                },
              },
              labelLine: {
                show: false,
                length: 0,
                length2: 15,
              },
            },
          },
        ],
      };

    case 'donut':
      const totalValue = chart.data.values.reduce((a: number, b: number) => a + b, 0);
      const primaryColor = isDark ? theme.palette.common.white : theme.palette.common.black;
      const donutColors = getColorPalette(isDark);
      const donutLegendConfig = getLegendOrientation(isLargeScreen, sideNavOpen, mobileSize);
      // Store original full names for tooltip
      const donutFullNames = chart.data.labels || [];
      return {
        backgroundColor,
        color: donutColors.slice(0, 8), // Use first 8 colors from palette
        tooltip: {
          trigger: 'item',
          show: true,
          alwaysShowContent: false,
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          borderWidth: 1,
          textStyle: {
            color: textColor,
            fontSize: 13,
          },
          formatter: function (params: any) {
            // Show the same tooltip format for both chart hover and legend hover
            const percent = params.percent ? params.percent.toFixed(1) : '0';
            return `<div style="padding: 4px 8px; font-family: 'Inter';">
                      <div style="font-weight: 600; margin-bottom: 4px;">${params.name}</div>
                      <div style="font-size: 12px;">Value: ${params.value ? params.value.toLocaleString() : 0} (${percent}%)</div>
                    </div>`;
          },
        },
        legend: {
          ...donutLegendConfig,
          type: 'scroll',
          textStyle: {
            color: textColor,
            fontSize: 14,
          },
          itemGap: donutLegendConfig.orient === 'vertical' ? 12 : 20,
          triggerEvent: true,
          formatter: function (name: string) {
            // If legend is horizontal (at bottom), show full text without truncation or line breaks
            if (donutLegendConfig.orient === 'horizontal') {
              return name;
            }

            // For vertical legends (on right), break into multiple lines at word boundaries
            if (name.length <= 18) {
              return name;
            }

            const maxLineLength = 18;
            const maxTotalChars = 30; // Allow up to 2 lines

            // Find the last space before maxLineLength to break at word boundary for first line
            let firstLineEnd = maxLineLength;
            const firstSpaceIndex = name.lastIndexOf(' ', maxLineLength);
            if (firstSpaceIndex > 0) {
              firstLineEnd = firstSpaceIndex;
            }

            const firstLine = name.substring(0, firstLineEnd).trim();
            let remaining = name.substring(firstLineEnd).trim();

            // If remaining fits in available space, show it
            if (remaining.length <= maxLineLength && name.length <= maxTotalChars) {
              return firstLine + '\n' + remaining;
            }

            // If remaining is longer, break second line at word boundary
            if (remaining.length > maxLineLength) {
              const secondSpaceIndex = remaining.lastIndexOf(' ', maxLineLength);
              let secondLineEnd = maxLineLength;
              if (secondSpaceIndex > 0) {
                secondLineEnd = secondSpaceIndex;
              }

              let secondLine = remaining.substring(0, secondLineEnd).trim();

              // If still too long, truncate and add ellipsis
              if (name.length > maxTotalChars) {
                secondLine = remaining.substring(0, maxLineLength);
                if (remaining.length > maxLineLength) {
                  secondLine += '...';
                }
              }

              return firstLine + '\n' + secondLine;
            }

            // Fallback
            return firstLine + '\n' + remaining;
          },
          // itemHeight: donutLegendConfig.orient === 'horizontal' ? 16 : 36, // Horizontal: shorter height for horizontal rectangles, Vertical: taller for 2 lines
          // itemWidth: donutLegendConfig.orient === 'horizontal' ? 28 : 12, // Horizontal: wider for horizontal rectangles, Vertical: narrower
          // icon: 'rect', // Use rectangle icon
        },
        title: [
          {
            text: 'Total',
            subtext: totalValue.toLocaleString(),
            left: donutLegendConfig.orient === 'vertical' ? '35%' : '50%',
            top: '50%',
            textAlign: 'center',
            textBaseline: 'middle',
            textStyle: {
              fontSize: 14,
              color: isDark ? 'rgba(255, 255, 255, 0.65)' : 'rgba(0, 0, 0, 0.65)',
              fontWeight: '500',
            },
            subtextStyle: {
              fontSize: 28,
              color: primaryColor,
              fontWeight: '700',
              lineHeight: 36,
            },
          },
        ],
        series: [
          {
            name: chart.title,
            type: 'pie',
            legendHoverLink: true,
            radius: ['60%', '75%'],
            center: donutLegendConfig.orient === 'vertical' ? ['35%', '50%'] : ['50%', '45%'],
            data: chart.data.labels.map((label: string, i: number) => ({
              value: chart.data.values[i],
              name: label,
              itemStyle: {
                borderWidth: 3,
                borderColor: isDark ? theme.palette.background.paper : '#fff',
                borderRadius: 4,
              },
            })),
            label: {
              show: false,
              color: textColor,
              fontSize: 14,
              formatter: function (params: any) {
                const name = params.name.length > 10 ? params.name.substring(0, 10) + '...' : params.name;
                return `${name}\n${params.percent.toFixed(1)}%`;
              },
            },
            labelLine: {
              show: false,
            },
            emphasis: {
              label: {
                show: false,
                // position: 'outside',
                fontSize: 14,
                formatter: function (params: any) {
                  return `${params.name} ${params.percent.toFixed(1)}%`;
                },
              },
              labelLine: {
                show: true,
                length: 20,
                length2: 15,
              },
              // itemStyle: {
              //   shadowBlur: 10,
              //   shadowOffsetX: 0,
              // },
            },
          },
        ],
      };

    case 'line':
      const lineColors = getColorPalette(isDark);
      return {
        backgroundColor,
        color: [lineColors[0], lineColors[1], lineColors[2]], // Use first 3 colors from palette
        tooltip: {
          trigger: 'axis',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        legend: {
          ...getLegendPosition(mobileSize, { top: 0, orient: 'horizontal' }),
          textStyle: {
            color: textColor,
          },
        },
        grid: {
          left: 50,
          right: 20,
          bottom: 80,
          top: 70,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'category',
          data: chart.data.x,
          name: chart.x_axis,
          nameLocation: 'center',
          nameGap: 35,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            show: chart.data.x.length <= 8,
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          axisTick: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
        },
        yAxis: {
          type: 'value',
          name: chart.y_axis,
          nameLocation: 'center',
          nameGap: 50,
          nameRotate: 90,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          axisTick: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        series: [
          {
            data: chart.data.y,
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: 10,
            lineStyle: { width: 4, color: lineColors[0] },
            itemStyle: { color: lineColors[0] },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: lineColors[1] },
                  { offset: 1, color: isDark ? 'rgba(251, 182, 206, 0.1)' : lineColors[4] }, // Use light pink for dark mode, light gray for light mode
                ],
              },
              opacity: 0.2,
            },
          },
        ],
      };

    case 'gauge':
      const gaugeValue = parseFloat(String(chart.data.value).replace(/[^0-9.]/g, '')) || 0;
      const gaugeMin = chart.data.min || 0;
      const gaugeMax = chart.data.max || 100;

      const colorStops = chart.data.sections
        ? chart.data.sections.map((section: any) => [(section.range[1] - gaugeMin) / (gaugeMax - gaugeMin), section.color])
        : [
          [0.3, '#ebdcdc'],
          [0.7, '#4664f0'],
          [1, '#2d2850'],
        ];

      return {
        backgroundColor,
        tooltip: {
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        series: [
          {
            type: 'gauge',
            startAngle: 180,
            endAngle: 0,
            // Center the semi-circle nicely within the card
            center: ['50%', '65%'],
            min: gaugeMin,
            max: gaugeMax,
            radius: '90%',
            axisLine: {
              lineStyle: {
                width: 30,
                color: colorStops,
              },
            },
            axisTick: {
              lineStyle: {
                color: gridColor,
              },
            },
            splitLine: {
              lineStyle: {
                color: gridColor,
              },
            },
            axisLabel: getAxisLabelStyle(textColor),
            pointer: {
              itemStyle: {
                color: textColor,
              },
            },
            detail: {
              valueAnimation: true,
              fontSize: 40,
              color: textColor,
              formatter: function (value: number) {
                return Number.isInteger(value) ? value.toString() : value.toFixed(2);
              },
            },
            data: [
              {
                value: gaugeValue,
                name: chart.title || '',
              },
            ],
          },
        ],
      };

    case 'stacked_bar': {
      const categories = chart.data.x;
      let yData = chart.data.y;
      let statusTypes = Object.keys(yData);
      const colorPalette = getColorPalette(isDark);

      // Store original full labels for tooltip
      const fullLabels = [...categories];

      const series = statusTypes.map((status, idx) => {
        const data = Array.isArray(yData[status]) ? yData[status] : categories.map(() => yData[status]);

        return {
          name: status,
          type: 'bar',
          stack: 'total',
          emphasis: { focus: 'series' },
          itemStyle: {
            borderRadius: 0,
            shadowBlur: 8,
            shadowColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.08)',
            color: colorPalette[idx % colorPalette.length],
          },
          data: data,
        };
      });

      return {
        backgroundColor,
        color: colorPalette,
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow',
            label: {
              show: true,
              formatter: function (params: any) {
                // Show full label in axis pointer
                return fullLabels[params.value] || params.value;
              },
            },
          },
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
            fontFamily: 'Inter',
          },
          formatter: function (params: any) {
            if (!Array.isArray(params)) params = [params];
            // Use the full label from the original array
            const dataIndex = params[0]?.dataIndex;
            const categoryName = fullLabels[dataIndex] || params[0]?.name || '';
            let result = `<div style="font-family: 'Inter'; padding: 4px 8px;">
                           <div style="font-weight: 600; margin-bottom: 8px;">${categoryName}</div>`;
            params.forEach((param: any) => {
              if (param.value !== undefined && param.value !== null) {
                result += `<div style="margin: 4px 0;">
                            <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${param.color}; margin-right: 8px;"></span>
                            ${param.seriesName}: ${param.value.toLocaleString()}
                          </div>`;
              }
            });
            result += '</div>';
            return result;
          },
        },
        legend: {
          ...getLegendPosition(mobileSize, { top: 0, orient: 'horizontal' }),
          type: 'scroll',
          pageButtonPosition: 'end',
          pageButtonGap: 5,
          pageTextStyle: { color: textColor },
          textStyle: {
            color: textColor,
          },
        },
        grid: {
          left: 50,
          right: 20,
          bottom: 80,
          top: 60,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'category',
          data: categories,
          name: chart.x_axis,
          nameLocation: 'center',
          nameGap: 35,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            interval: 0,
            rotate: 0,
            formatter: function (value: string) {
              if (value.length > 15) {
                return value.substring(0, 15) + '...';
              }
              return value;
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          axisTick: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
        },
        yAxis: {
          type: 'value',
          name: chart.y_axis,
          nameLocation: 'center',
          nameGap: 60,
          nameRotate: 90,
          nameTextStyle: {
            ...getAxisNameStyle(textColor),
            fontWeight: 'normal',
            padding: [0, 0, 0, 0],
          },
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        series,
        animationDuration: 900,
        animationEasing: 'cubicOut',
      };
    }

    case 'horizontal_bar': {
      // Determine which array contains categories (strings) and which contains values (numbers)
      // For horizontal bar: y-axis = categories (strings), x-axis = values (numbers)
      const xIsNumeric = chart.data.x && chart.data.x.length > 0 && typeof chart.data.x[0] === 'number';
      const yIsNumeric = chart.data.y && chart.data.y.length > 0 && typeof chart.data.y[0] === 'number';

      // If x is numeric and y is not, then x=values, y=categories (standard case)
      // If y is numeric and x is not, then y=values, x=categories (swapped case)
      const categories = xIsNumeric && !yIsNumeric ? chart.data.y : chart.data.x;
      const values = xIsNumeric && !yIsNumeric ? chart.data.x : chart.data.y;

      return {
        backgroundColor,
        color: barColors.horizontal,
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        legend: {
          ...getLegendPosition(mobileSize, { top: 0, orient: 'horizontal' }),
          textStyle: {
            color: textColor,
          },
        },
        grid: {
          left: chart.y_axis ? 30 : 50, // Extra space for horizontal y-axis label
          right: 30,
          bottom: 80,
          top: 70,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'value',
          name: chart.x_axis, // X-axis shows numeric values
          nameLocation: 'center',
          nameGap: 35,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        yAxis: {
          type: 'category',
          data: categories, // Y-axis shows category labels
          name: chart.y_axis, // Y-axis label for categories
          nameLocation: 'start', // Position at the start (top) of the left axis
          nameGap: 35, // Gap from the axis
          nameRotate: 0, // Display horizontally (no rotation)
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: getAxisLabelStyle(textColor),
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
        },
        series: [
          {
            name: chart.title || 'Series',
            type: 'bar',
            data: values.map((value: any, i: number) => {
              // Series data uses numeric values which map to x-axis
              const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;
              return {
                value: numValue,
                itemStyle: {
                  color: barColors.horizontal[i % barColors.horizontal.length],
                  borderRadius: [0, 6, 6, 0],
                  shadowBlur: 8,
                  shadowColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.08)',
                },
              };
            }),
            barWidth: '60%',
            barMaxWidth: 50,
            barCategoryGap: '10%',
            emphasis: { focus: 'series' },
          },
        ],
        animationDuration: 900,
        animationEasing: 'cubicOut',
      };
    }

    case 'scatter':
      const scatterColors = getColorPalette(isDark);
      return {
        backgroundColor,
        color: [scatterColors[1]],
        tooltip: {
          trigger: 'axis',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        grid: {
          left: 50,
          right: 20,
          bottom: 40,
          top: 70,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'value',
          name: chart.x_axis,
          nameLocation: 'center',
          nameGap: 35,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        yAxis: {
          type: 'value',
          name: chart.y_axis,
          nameLocation: 'center',
          nameGap: 50,
          nameRotate: 90,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        series: [
          {
            data: chart.data.x.map((x: any, i: number) => [x, chart.data.y[i]]),
            type: 'scatter',
            symbolSize: 25,
            itemStyle: {
              color: scatterColors[2],
              borderColor: scatterColors[0],
              borderWidth: 2,
              shadowBlur: 12,
              shadowColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.3)',
            },
            emphasis: {
              itemStyle: {
                color: isDark ? scatterColors[3] : scatterColors[6],
                borderColor: scatterColors[0],
                borderWidth: 3,
                shadowBlur: 15,
              },
            },
          },
        ],
      };

    case 'radar': {
      const radarColors = getColorPalette(isDark);

      // Normalize data: support multiple formats
      // 1. chart.data.series: [{name, values}]
      // 2. chart.data.values as array of objects: [{name, data}] or [{name, values}]
      // 3. chart.data.values as simple array: [1, 2, 3]
      // 4. Series as direct keys in chart.data: { "Central A": [1,2,3], "Central B": [4,5,6] }
      const radarCategories = chart.data.categories || chart.data.labels || [];

      let seriesArray: any[] = [];

      if (Array.isArray(chart.data.series) && chart.data.series.length > 0) {
        // Format 1: chart.data.series
        seriesArray = chart.data.series.map((s: any) => ({
          name: s.name,
          values: s.values || s.data || [],
        }));
      } else if (Array.isArray(chart.data.values)) {
        // Check if values is array of objects or simple array
        if (chart.data.values.length > 0 && typeof chart.data.values[0] === 'object' && chart.data.values[0] !== null) {
          // Format 2: Array of objects with name and data/values
          seriesArray = chart.data.values.map((item: any) => ({
            name: item.name || 'Series',
            values: item.data || item.values || [],
          }));
        } else {
          // Format 3: Simple array (single series)
          seriesArray = [{ name: chart.title || 'Series', values: chart.data.values }];
        }
      } else {
        // Format 4: Series as direct keys in chart.data (excluding 'categories' and 'labels')
        const excludeKeys = ['categories', 'labels', 'x_axis', 'y_axis', 'stacked'];
        const seriesKeys = Object.keys(chart.data).filter(key => !excludeKeys.includes(key) && Array.isArray(chart.data[key]));

        if (seriesKeys.length > 0) {
          seriesArray = seriesKeys.map(key => ({
            name: key,
            values: chart.data[key],
          }));
        }
      }

      // Filter out invalid series
      seriesArray = seriesArray.filter((s: any) => Array.isArray(s?.values) && s.values.length > 0);

      // Compute max across all series to size the indicators
      const allValues = seriesArray.flatMap((s: any) => s.values || []);
      const maxValue = allValues.length > 0 ? Math.max(...allValues) : 0;

      return {
        backgroundColor,
        color: radarColors,
        legend:
          seriesArray.length > 1
            ? {
              top: 0,
              left: 'center',
              textStyle: { color: textColor },
            }
            : undefined,
        tooltip: {
          trigger: 'item',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
          formatter: function (params: any) {
            if (!params || !params.value || !Array.isArray(params.value)) {
              return '';
            }

            const seriesName = params.name || '';
            const valuesList = radarCategories
              .map((category: string, index: number) => {
                const value = params.value[index];
                // Format the value - handle numbers and strings
                const displayValue = typeof value === 'number' ?
                  (Number.isInteger(value) ? value.toString() : value.toFixed(2)) :
                  (value ?? 'N/A');
                return `<div style="font-size: 13px; margin-bottom: 2px;"><strong>${category}:</strong> ${displayValue}</div>`;
              })
              .join('');

            return `<div style="padding: 8px 12px; font-family: 'Inter';">
                      <div style="font-weight: 700; margin-bottom: 8px; font-size: 14px;">${seriesName}</div>
                      ${valuesList}
                    </div>`;
          },
        },
        radar: {
          indicator: radarCategories.map((label: string) => ({
            name: label,
            max: maxValue > 0 ? maxValue * 1.2 : 1,
          })),
          radius: '65%',
          center: ['50%', '55%'],
          splitLine: {
            lineStyle: {
              color: radarColors[1],
              width: 1,
              opacity: 0.2,
            },
          },
          splitArea: {
            show: true,
            areaStyle: {
              color: isDark ? ['rgba(255,255,255, 0.1)', 'rgba(255,255,255, 0.05)'] : ['rgba(250,250,250, 0.3)', 'rgba(200,200,200, 0.1)'],
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: radarColors[2],
              width: 2,
              opacity: 0.8,
            },
          },
          name: {
            textStyle: {
              color: textColor,
              fontSize: 14,
              padding: [3, 5],
            },
          },
        },
        series: [
          {
            type: 'radar',
            data: seriesArray.map((s: any, idx: number) => ({
              value: s.values,
              name: s.name || `Series ${idx + 1}`,
              symbol: 'circle',
              symbolSize: 6,
              itemStyle: {
                color: radarColors[idx % radarColors.length],
                borderColor: radarColors[(idx + 1) % radarColors.length],
                borderWidth: 2,
              },
              lineStyle: {
                width: 2,
                color: radarColors[idx % radarColors.length],
              },
              areaStyle: {
                color: isDark ? `${radarColors[idx % radarColors.length]}33` : `${radarColors[idx % radarColors.length]}1f`, // light alpha
              },
            })),
            emphasis: {
              itemStyle: {
                borderWidth: 3,
                shadowBlur: 15,
              },
            },
          },
        ],
      };
    }

    case 'area':
      const areaColors = getColorPalette(isDark);

      // Check if y is an object (multiple series) or array (single series)
      const isMultipleSeries = chart.data.y && typeof chart.data.y === 'object' && !Array.isArray(chart.data.y);
      const isStacked = chart.data.stacked === true;

      let seriesData: any[] = [];

      if (isMultipleSeries) {
        // Multiple series: y is an object with series names as keys
        const seriesNames = Object.keys(chart.data.y);
        seriesData = seriesNames.map((name, idx) => ({
          name: name,
          type: 'line',
          data: chart.data.y[name],
          stack: isStacked ? 'total' : undefined,
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          areaStyle: {
            opacity: 0.6,
          },
          lineStyle: {
            width: 2,
            color: areaColors[idx % areaColors.length],
          },
          itemStyle: {
            color: areaColors[idx % areaColors.length],
          },
          emphasis: {
            focus: 'series',
          },
        }));
      } else {
        // Single series: y is an array
        seriesData = [
          {
            data: chart.data.y,
            type: 'line',
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: areaColors[1] },
                  { offset: 1, color: isDark ? 'rgba(251, 182, 206, 0.1)' : areaColors[4] },
                ],
              },
              opacity: 0.3,
            },
            lineStyle: {
              width: 3,
              color: areaColors[0],
            },
            itemStyle: {
              color: areaColors[0],
              borderWidth: 2,
              borderColor: isDark ? theme.palette.background.paper : '#fff',
              emphasis: {
                borderWidth: 3,
                borderColor: isDark ? theme.palette.background.paper : '#fff',
                shadowBlur: 10,
                shadowColor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.2)',
              },
            },
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            label: {
              show: showLabels,
              position: 'top',
              formatter: '{c}',
              fontSize: 14,
              color: textColor,
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 'bold',
                color: textColor,
              },
            },
          },
        ];
      }

      return {
        backgroundColor,
        color: areaColors,
        tooltip: {
          trigger: 'axis',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
          axisPointer: {
            type: 'cross',
            label: {
              backgroundColor: gridColor,
            },
          },
        },
        legend: isMultipleSeries
          ? {
            ...getLegendPosition(mobileSize, { bottom: 0, orient: 'horizontal' }),
            textStyle: {
              color: textColor,
            },
          }
          : undefined,
        grid: {
          left: 50,
          right: 20,
          bottom: isMultipleSeries ? 80 : chart.data.x.length <= 10 ? 40 : 80,
          top: 70,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'category',
          data: chart.data.x,
          name: chart.x_axis,
          nameLocation: 'center',
          nameGap: 35,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            show: chart.data.x.length <= 10,
            interval: 0,
            rotate: 0,
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          boundaryGap: false,
        },
        yAxis: {
          type: 'value',
          name: chart.y_axis,
          nameLocation: 'center',
          nameGap: 50,
          nameRotate: 90,
          nameTextStyle: getAxisNameStyle(textColor),
          min: 0,
          minInterval: 1,
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        series: seriesData,
      };

    case 'bubble':
      const bubbleColors = getColorPalette(isDark);

      // Determine if x and y are categorical or numerical
      const isXCategorical = typeof chart.data.x[0] !== 'number';
      const isYCategorical = typeof chart.data.y[0] !== 'number';

      // Get unique categories for y-axis if categorical
      const uniqueYCategories = isYCategorical ? Array.from(new Set(chart.data.y)) : null;

      return {
        backgroundColor,
        color: bubbleColors,
        tooltip: {
          trigger: 'item',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
          formatter: function (params: any) {
            if (chart.data.text) {
              return `<div style="font-family: 'Inter';">${chart.data.text[params.dataIndex]}</div>`;
            }
            const value = params.value;
            const xValue = isXCategorical ? chart.data.x[params.dataIndex] : value[0];
            const yValue = isYCategorical ? chart.data.y[params.dataIndex] : value[1];
            return `<div style="font-family: 'Inter';">${chart.x_axis}: ${xValue}<br/>${chart.y_axis}: ${yValue}<br/>Size: ${value[2]}</div>`;
          },
        },
        legend: { show: false },
        grid: {
          left: 50,
          right: 40,
          bottom: 80,
          top: 70,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: isXCategorical ? 'category' : 'value',
          data: isXCategorical ? chart.data.x : null,
          name: chart.x_axis,
          nameLocation: 'center',
          nameGap: 35,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            interval: 0,
            rotate: isXCategorical ? 0 : 0,
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
        },
        yAxis: {
          type: isYCategorical ? 'category' : 'value',
          data: uniqueYCategories,
          name: chart.y_axis,
          nameLocation: 'center',
          nameGap: 50,
          nameRotate: 90,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: isYCategorical
              ? undefined
              : function (value: number) {
                return formatNumber(value);
              },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        series: [
          {
            type: 'scatter',
            data: chart.data.x.map((x: any, i: number) => {
              let xValue, yValue;

              if (isXCategorical) {
                xValue = x; // Use the category name directly
              } else {
                xValue = x;
              }

              if (isYCategorical) {
                yValue = chart.data.y[i]; // Use the category name directly
              } else {
                yValue = chart.data.y[i];
              }

              return {
                name: x.toString(),
                value: [xValue, yValue, chart.data.size[i]],
              };
            }),
            symbolSize: function (val: any) {
              const sizeValue = Array.isArray(val) ? val[2] : 0;
              if (sizeValue == null || isNaN(sizeValue)) return 0;
              const minSize = 10;
              const scaleFactor = 1.0;
              return minSize + Math.sqrt(sizeValue) * scaleFactor;
            },
            itemStyle: {
              color: function (params: any) {
                return {
                  type: 'radial',
                  x: 0.5,
                  y: 0.5,
                  r: 0.5,
                  colorStops: [
                    { offset: 0, color: bubbleColors[params.dataIndex % bubbleColors.length] },
                    { offset: 0.7, color: bubbleColors[(params.dataIndex + 1) % bubbleColors.length] },
                    { offset: 1, color: bubbleColors[(params.dataIndex + 2) % bubbleColors.length] },
                  ],
                };
              },
              borderColor: bubbleColors[0],
              borderWidth: 1,
              shadowColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.35)',
              opacity: 0.9,
            },
            label: {
              show: showLabels,
              formatter: function (params: any) {
                if (chart.data.text) {
                  return chart.data.text[params.dataIndex];
                }
                return params.data.name;
              },
              position: 'top',
              fontSize: 13,
              color: textColor,
              fontWeight: '500',
            },
            emphasis: {
              scale: true,
              focus: 'self',
              itemStyle: {
                borderWidth: 4,
                shadowBlur: 30,
                shadowColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.45)',
                opacity: 1,
              },
              label: {
                show: true,
                formatter: function (params: any) {
                  if (chart.data.text) {
                    return chart.data.text[params.dataIndex];
                  }
                  return params.data.name;
                },
                position: 'top',
                fontSize: 16,
                fontWeight: 'bold',
                color: textColor,
              },
            },
          },
        ],
      };

    case 'funnel':
      const maxValue = Math.max(...chart.data.values);
      const funnelColors = getColorPalette(isDark);
      return {
        backgroundColor,
        color: funnelColors.slice(0, 8),
        tooltip: {
          trigger: 'item',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
          formatter: function (params: any) {
            const percentage = ((params.value / maxValue) * 100).toFixed(1);
            return `<div style="padding: 8px; font-family: 'Inter';">
                      <div style="font-weight: bold; font-size: 14px; margin-bottom: 4px;">${params.name}</div>
                      <div style="font-size: 13px;">Value: ${params.value.toLocaleString()}</div>
                      <div style="font-size: 12px; color: ${textColor};">Percentage: ${percentage}%</div>
                    </div>`;
          },
        },
        legend: {
          show: true,
          bottom: 0,
          top: 'auto',
          left: 'center',
          type: 'scroll',
          orient: 'horizontal',
          pageButtonPosition: 'end',
          pageButtonGap: 5,
          pageTextStyle: { color: textColor },
          textStyle: {
            fontSize: 12,
            color: textColor,
          },
        },
        series: [
          {
            type: 'funnel',
            left: '10%',
            right: '10%',
            top: '20%',
            bottom: '15%',
            min: 0,
            max: maxValue,
            sort: 'descending',
            gap: 4,
            minSize: '15%',
            maxSize: '100%',
            orient: 'horizontal',
            funnelAlign: 'center',
            label: {
              show: true,
              position: 'inside',
              fontSize: 16,
              fontWeight: 'bold',
              color: isDark ? '#fff' : '#fff',
              formatter: function (params: any) {
                const percentage = parseFloat(((params.value / maxValue) * 100).toFixed(1));
                if (percentage < 5) {
                  return '';
                }
                return `${percentage}%`;
              },
            },
            labelLine: {
              show: false,
            },
            itemStyle: {
              borderColor: isDark ? theme.palette.background.paper : '#fff',
              borderWidth: 2,
              shadowBlur: 15,
              shadowColor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.15)',
              shadowOffsetX: 0,
              shadowOffsetY: 5,
              opacity: 0.95,
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 14,
                fontWeight: 'bold',
                color: '#fff',
              },
              itemStyle: {
                shadowBlur: 25,
                shadowColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.3)',
                shadowOffsetX: 0,
                shadowOffsetY: 8,
                opacity: 1,
                borderWidth: 3,
              },
            },
            data: chart.data.labels.map((label: string, i: number) => ({
              name: label,
              value: chart.data.values[i],
              itemStyle: {
                color: funnelColors[i % funnelColors.length],
              },
            })),
          },
        ],
      };

    case 'heatmap':
      // Use custom blue palette for the heatmap (light mode: lightest to darkest for low to high values)
      const heatmapColors = isDark
        ? ['#1e1b4b', '#3b82f6', '#7c3aed', '#a855f7']
        : ['#edf2fb', '#bae0f3', '#87ceeb', '#6cbde9', '#50abe7']; // Alice Blue -> Columbia -> Sky -> Maya -> Picton (light to dark)
      return {
        backgroundColor,
        color: heatmapColors,
        tooltip: {
          position: 'top',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        grid: {
          left: 20,
          right: 20,
          bottom: 100,
          top: 60,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'category',
          data: chart.data.x,
          name: chart.x_axis,
          nameLocation: 'center',
          nameGap: 55,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            interval: 0,
            rotate: 0,
            margin: 16,
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
        },
        yAxis: {
          type: 'category',
          data: chart.data.y,
          name: chart.y_axis,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: getAxisLabelStyle(textColor),
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
        },
        visualMap: {
          min: Math.min(...chart.data.z.flat()),
          max: Math.max(...chart.data.z.flat()),
          calculable: true,
          orient: 'horizontal',
          left: 'center',
          bottom: 0,
          inRange: {
            color: heatmapColors,
          },
          textStyle: {
            color: textColor,
          },
        },
        series: [
          {
            name: chart.title,
            type: 'heatmap',
            data: chart.data.z.flatMap((row: number[], i: number) => row.map((z: number, j: number) => [j, i, z])),
            label: {
              show: true,
              color: textColor,
            },
            emphasis: {
              label: {
                show: true,
                fontWeight: 'bold',
                color: textColor,
              },
              itemStyle: {
                shadowBlur: 10,
                shadowColor: isDark ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.5)',
              },
            },
          },
        ],
        animationDuration: 900,
        animationEasing: 'cubicOut',
      };

    case 'treemap':
      const treemapColors = getColorPalette(isDark);
      // Shuffle colors to get random distribution from the palette
      const shuffledColors = [...treemapColors].sort(() => Math.random() - 0.5);
      return {
        backgroundColor,
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        series: [
          {
            type: 'treemap',
            data: chart.data.labels.map((label: string, i: number) => ({
              name: label,
              value: chart.data.values[i],
              itemStyle: {
                color: shuffledColors[i % shuffledColors.length],
              },
            })),
            label: {
              show: true,
              fontSize: 14,
              color: isDark ? '#fff' : '#fff',
            },
            itemStyle: {
              borderColor: isDark ? theme.palette.background.paper : '#fff',
              borderWidth: 1,
              gapWidth: 2,
              shadowColor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.2)',
              shadowBlur: 10,
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 'bold',
                color: '#fff',
              },
              itemStyle: {
                shadowBlur: 20,
                shadowColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.4)',
              },
            },
          },
        ],
      };

    case 'sunburst':
      const sunburstColors = getColorPalette(isDark);

      // Create a rainbow-like color interpolation similar to d3.interpolateRainbow
      const createRainbowColors = (count: number) => {
        const colors = [];
        for (let i = 0; i < count; i++) {
          const hue = (i / count) * 360;
          colors.push(`hsl(${hue}, 70%, 60%)`);
        }
        return colors;
      };

      // Build hierarchical data structure
      const buildSunburstData = (() => {
        const valuesArray = Array.isArray(chart.data.values) ? chart.data.values : [];

        // Create nodes with proper hierarchy
        const nodes: any[] = chart.data.labels.map((label: string, i: number) => {
          const rawValue = i < valuesArray.length ? valuesArray[i] : 0;
          const safeValue = rawValue === null || rawValue === undefined || isNaN(rawValue) ? 0 : Number(rawValue);

          return {
            name: label,
            value: safeValue,
            children: [],
            _index: i,
            _parent: chart.data.parents?.[i] || null,
          };
        });

        // Build parent-child relationships
        const nodeMap = new Map<string, any>();
        const roots: any[] = [];

        // First pass: create map of all nodes by name
        nodes.forEach(node => {
          if (!nodeMap.has(node.name)) {
            nodeMap.set(node.name, node);
          }
        });

        // Second pass: link children to parents
        nodes.forEach(node => {
          if (node._parent && nodeMap.has(node._parent)) {
            const parent = nodeMap.get(node._parent);
            parent.children.push(node);
          } else {
            roots.push(node);
          }
        });

        // Sort by value descending (like D3 example)
        const sortNodes = (node: any) => {
          if (node.children && node.children.length > 0) {
            node.children.sort((a: any, b: any) => b.value - a.value);
            node.children.forEach((child: any) => sortNodes(child));
          }
        };
        roots.forEach(root => sortNodes(root));

        // Create rainbow colors based on root level children
        const rainbowColors = createRainbowColors(roots.length > 0 && roots[0].children ? roots[0].children.length : nodes.length);

        // Assign colors: children of root get rainbow colors, descendants inherit parent color
        const assignColorsToNode = (node: any, parentColor?: string, depth: number = 0) => {
          let nodeColor: string;

          if (depth === 1) {
            // First level children get unique rainbow colors
            const rootChildren = roots[0]?.children || [];
            const childIndex = rootChildren.indexOf(node);
            nodeColor = rainbowColors[childIndex % rainbowColors.length];
          } else if (parentColor) {
            // Deeper levels inherit parent color with slight opacity variation
            nodeColor = parentColor;
          } else {
            nodeColor = sunburstColors[0];
          }

          node.itemStyle = {
            color: nodeColor,
            borderColor: isDark ? theme.palette.background.paper : '#fff',
            borderWidth: 2,
            opacity: node.children && node.children.length > 0 ? 0.6 : 0.4,
          };

          // Recursively assign colors to children
          if (node.children && node.children.length > 0) {
            node.children.forEach((child: any) => {
              assignColorsToNode(child, nodeColor, depth + 1);
            });
          }
        };

        // Assign colors starting from roots
        roots.forEach(root => {
          if (root.children && root.children.length > 0) {
            root.children.forEach((child: any, idx: number) => {
              assignColorsToNode(child, undefined, 1);
            });
          }
        });

        return roots;
      })();

      return {
        backgroundColor,
        tooltip: {
          trigger: 'item',
          formatter: function (params: any) {
            // Show hierarchical path like D3.js example: "parent/child/grandchild"
            const path =
              params.treePathInfo
                ?.slice(1) // Skip root
                .map((node: any) => node.name)
                .join(' / ') || params.name;

            const value = params.value || 0;
            const formattedValue = typeof value === 'number' ? value.toLocaleString() : value;

            return `<div style="font-family: 'Inter'; padding: 8px;">
                      <div style="font-weight: 600; margin-bottom: 4px; font-size: 13px;">${path}</div>
                      <div style="margin: 2px 0; font-size: 12px;">Value: ${formattedValue}</div>
                    </div>`;
          },
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        series: [
          {
            type: 'sunburst',
            data: buildSunburstData,
            radius: [0, '95%'],
            sort: 'desc', // Sort by value descending
            nodeClick: 'rootToNode', // Enable click-to-zoom functionality like D3
            center: ['50%', '50%'],
            label: {
              show: true,
              rotate: 'radial',
              align: 'center',
              minAngle: 10, // Only show label if segment is large enough
              fontSize: 11,
              color: isDark ? '#fff' : '#000',
              fontFamily: 'Inter',
              formatter: '{b}',
              silent: false,
            },
            itemStyle: {
              borderWidth: 2,
              borderColor: isDark ? theme.palette.background.paper : '#fff',
              borderRadius: 4,
            },
            emphasis: {
              focus: 'ancestor', // Highlight ancestor path on hover (like D3 example)
              itemStyle: {
                shadowBlur: 20,
                shadowColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.3)',
              },
              label: {
                show: true,
                fontSize: 13,
                fontWeight: 'bold',
              },
            },
            blur: {
              itemStyle: {
                opacity: 0.3,
              },
              label: {
                opacity: 0.3,
              },
            },
            levels: [
              {},
              {
                // Level 1 - Root children (get rainbow colors)
                r0: '15%',
                r: '35%',
                itemStyle: {
                  borderWidth: 2,
                },
                label: {
                  rotate: 0,
                  fontSize: 12,
                  fontWeight: 600,
                },
              },
              {
                // Level 2 - Inherit parent color
                r0: '35%',
                r: '70%',
                itemStyle: {
                  borderWidth: 2,
                },
                label: {
                  rotate: 0,
                  fontSize: 11,
                },
              },
              {
                // Level 3 - Deeper levels
                r0: '70%',
                r: '95%',
                itemStyle: {
                  borderWidth: 1,
                },
                label: {
                  rotate: 0,
                  fontSize: 10,
                  padding: 0,
                },
              },
            ],
            animationType: 'expansion', // Smooth zoom animation
            animationDuration: 750, // Match D3 example duration
            animationEasing: 'cubicOut',
          },
        ],
      };

    case 'waterfall': {
      const x = chart.data.x;
      const y = chart.data.y;
      let sum = 0;
      const helper: number[] = [];
      const main: number[] = [];
      for (let i = 0; i < y.length; i++) {
        helper.push(sum);
        main.push(y[i]);
        sum += y[i];
      }
      const waterfallColors = getColorPalette(isDark);
      return {
        backgroundColor,
        color: waterfallColors,
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        grid: {
          left: 50,
          right: 20,
          bottom: 40,
          top: 30,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'category',
          data: x,
          axisLabel: getAxisLabelStyle(textColor),
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        series: [
          {
            name: 'Helper',
            type: 'bar',
            stack: 'total',
            itemStyle: { borderColor: 'transparent', color: 'transparent' },
            emphasis: {
              itemStyle: { borderColor: 'transparent', color: 'transparent' },
            },
            data: helper,
          },
          {
            name: chart.title,
            type: 'bar',
            stack: 'total',
            data: main.map((value: number, i: number) => ({
              value,
              itemStyle: {
                color: waterfallColors[i % waterfallColors.length],
                borderRadius: [6, 6, 0, 0],
                shadowBlur: 8,
                shadowColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.08)',
              },
            })),
            emphasis: { focus: 'series' },
          },
        ],
        animationDuration: 900,
        animationEasing: 'cubicOut',
      };
    }

    case 'boxplot': {
      return {
        backgroundColor,
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        grid: {
          left: 50,
          right: 20,
          bottom: 40,
          top: 70,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'category',
          data: chart.data.x,
          name: chart.x_axis,
          nameLocation: 'center',
          nameGap: 35,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: getAxisLabelStyle(textColor),
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
        },
        yAxis: {
          type: 'value',
          name: chart.y_axis,
          nameLocation: 'center',
          nameGap: 50,
          nameRotate: 90,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        series: [
          {
            name: chart.title,
            type: 'boxplot',
            data: chart.data.y.map((values: number[]) => {
              const sorted = values.sort((a, b) => a - b);
              const q1 = sorted[Math.floor(sorted.length * 0.25)];
              const median = sorted[Math.floor(sorted.length * 0.5)];
              const q3 = sorted[Math.floor(sorted.length * 0.75)];
              const iqr = q3 - q1;
              const min = Math.max(q1 - 1.5 * iqr, sorted[0]);
              const max = Math.min(q3 + 1.5 * iqr, sorted[sorted.length - 1]);
              return [min, q1, median, q3, max];
            }),
            itemStyle: {
              borderColor: isDark ? '#0891B2' : '#05445e',
              borderWidth: 2,
              color: isDark ? '#0891B2' : '#189ab4',
            },
            emphasis: {
              itemStyle: {
                borderColor: isDark ? '#2563EB' : '#2d2850',
                borderWidth: 3,
                color: isDark ? '#0D9488' : '#75e6da',
              },
            },
          },
        ],
      };
    }

    case 'gantt': {
      const processDate = (dateStr: string) => {
        try {
          const date = new Date(dateStr);
          const timestamp = date.getTime();
          if (isNaN(timestamp)) {
            console.warn('Invalid date:', dateStr);
            return new Date().getTime();
          }
          return timestamp;
        } catch (e) {
          console.warn('Invalid date:', dateStr, e);
          return new Date().getTime();
        }
      };

      if (!chart.data || !chart.data.x || !chart.data.start || !chart.data.end) {
        console.error('Gantt chart: Missing required data', chart.data);
        return { series: [] };
      }

      const startTimes = chart.data.start.map(processDate);
      const endTimes = chart.data.end.map(processDate);

      if (startTimes.length === 0 || endTimes.length === 0) {
        console.error('Gantt chart: Empty start or end times');
        return { series: [] };
      }

      const minTime = Math.min(...startTimes);
      const maxTime = Math.max(...endTimes);
      const ganttColors = getColorPalette(isDark);

      // console.log('Gantt chart data:', {
      //   categories: chart.data.x.length,
      //   startTimes: startTimes.length,
      //   endTimes: endTimes.length,
      //   minTime: new Date(minTime).toISOString(),
      //   maxTime: new Date(maxTime).toISOString(),
      // });

      return {
        backgroundColor,
        tooltip: {
          trigger: 'item',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
          formatter: function (params: any) {
            if (!params.data) return '';
            try {
              const categoryIndex = params.data[0];
              const taskName = chart.data.x[categoryIndex] || 'Task';
              const startDate = new Date(params.data[1]).toLocaleDateString();
              const endDate = new Date(params.data[2]).toLocaleDateString();
              return `<div style="font-family: 'Inter';">${taskName}<br/>Start: ${startDate}<br/>End: ${endDate}</div>`;
            } catch (e) {
              const categoryIndex = params.data?.[0];
              const taskName = categoryIndex !== undefined ? chart.data.x[categoryIndex] || 'Task' : 'Task';
              return `<div style="font-family: 'Inter';">${taskName}</div>`;
            }
          },
        },
        grid: {
          left: '2%',
          right: '2%',
          bottom: '20%', // Increased to account for dataZoom slider
          top: '15%',
          containLabel: true,
        },
        xAxis: {
          type: 'value', // Use value type for better compatibility with custom renderItem
          name: chart.y_axis || 'Timeline',
          nameLocation: 'middle',
          nameGap: 35,
          min: minTime,
          max: maxTime,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              try {
                const date = new Date(value);
                // Show month and year for better readability
                return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
              } catch (e) {
                return '';
              }
            },
            interval: 0,
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        yAxis: {
          type: 'category',
          name: chart.x_axis || 'Projects',
          nameLocation: 'end',
          nameGap: 20,
          data: chart.data.x,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: string) {
              return value || '';
            },
          },
          axisLine: {
            lineStyle: {
              color: gridColor,
            },
          },
        },
        series: [
          {
            type: 'custom',
            renderItem: function (params: any, api: any) {
              try {
                // Get the category index (y-axis position)
                const categoryIndex = api.value(0);
                // Get start and end times
                const startTime = api.value(1);
                const endTime = api.value(2);

                // Calculate coordinates: [x (time), y (category index)]
                const startCoord = api.coord([startTime, categoryIndex]);
                const endCoord = api.coord([endTime, categoryIndex]);

                if (!startCoord || !endCoord) return null;

                const height = api.size([0, 1])[1] * 0.6;
                const now = new Date().getTime();
                const progress = Math.min(Math.max((now - startTime) / (endTime - startTime), 0), 1);
                const progressWidth = (endCoord[0] - startCoord[0]) * progress;

                const rectShape = {
                  type: 'rect',
                  shape: {
                    x: startCoord[0],
                    y: startCoord[1] - height / 2,
                    width: Math.max(endCoord[0] - startCoord[0], 0),
                    height: height,
                  },
                  style: {
                    fill: isDark ? '#0891B2' : '#d4f1f4',
                    stroke: isDark ? '#0D9488' : '#189ab4',
                    shadowBlur: 8,
                    shadowColor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.1)',
                    shadowOffsetX: 2,
                    shadowOffsetY: 2,
                  },
                };

                const progressShape = {
                  type: 'rect',
                  shape: {
                    x: startCoord[0],
                    y: startCoord[1] - height / 2,
                    width: Math.max(progressWidth, 0),
                    height: height,
                  },
                  style: {
                    fill: isDark ? '#0D9488' : '#05445e',
                  },
                };

                return {
                  type: 'group',
                  children: [rectShape, progressShape],
                };
              } catch (e) {
                console.error('Gantt chart renderItem error:', e);
                return null;
              }
            },
            dimensions: [
              { type: 'ordinal', name: 'category' },
              { type: 'number', name: 'start' }, // Timestamps are numbers
              { type: 'number', name: 'end' }, // Timestamps are numbers
            ],
            encode: {
              x: [1, 2], // Map x-axis to start (index 1) and end (index 2) times
              y: 0, // Map y-axis to category index (index 0)
            },
            data: chart.data.x.map((name: string, index: number) => [
              index, // Category index for y-axis
              startTimes[index], // Start time for x-axis
              endTimes[index], // End time for x-axis
            ]),
          },
        ],
        dataZoom: [
          {
            type: 'slider',
            show: true,
            xAxisIndex: [0],
            start: 0,
            end: 100,
            height: 20,
            bottom: 0,
            borderColor: gridColor,
            fillerColor: isDark ? 'rgba(8, 145, 178, 0.2)' : 'rgba(24, 154, 180, 0.2)',
            handleStyle: {
              color: isDark ? '#0891B2' : '#189ab4',
            },
          },
          {
            type: 'inside',
            xAxisIndex: [0],
          },
        ],
        animation: true,
        animationDuration: 1000,
        animationEasing: 'cubicOut',
      };
    }

    case 'network_graph': {
      const networkColors = getColorPalette(isDark);

      // Check if nodes is an array of objects or strings
      const isNodeObject = chart.data.nodes && chart.data.nodes[0] && typeof chart.data.nodes[0] === 'object';

      return {
        backgroundColor,
        color: networkColors,
        tooltip: {
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
          formatter: function (params: any) {
            if (params.dataType === 'edge') {
              // Link/edge tooltip
              const linkData = params.data;
              return `<div style="font-family: 'Inter';">
                ${linkData.source} → ${linkData.target}
                ${linkData.label ? `<br/>${linkData.label}` : ''}
              </div>`;
            } else {
              // Node tooltip
              const nodeData = params.data;
              return `<div style="font-family: 'Inter';">
                ${nodeData.label || nodeData.name}
                ${nodeData.type ? `<br/>Type: ${nodeData.type}` : ''}
              </div>`;
            }
          },
        },
        series: [
          {
            type: 'graph',
            layout: 'force',
            force: {
              repulsion: 150,
              edgeLength: [100, 200],
              gravity: 0.1,
            },
            roam: true,
            draggable: true,
            label: {
              show: true,
              color: textColor,
              fontSize: 12,
              formatter: function (params: any) {
                return params.data.label || params.data.name;
              },
            },
            edgeLabel: {
              show: false,
              fontSize: 10,
              color: textColor,
              formatter: function (params: any) {
                return params.data.label || '';
              },
            },
            edgeSymbol: ['none', 'arrow'],
            edgeSymbolSize: [4, 8],
            data: isNodeObject
              ? chart.data.nodes.map((node: any) => ({
                id: node.id,
                name: node.id,
                label: node.label,
                value: node.size || 0,
                symbolSize: Math.sqrt(node.size || 50) * 2 + 20, // Scale based on size
                itemStyle: {
                  color: node.color || networkColors[chart.data.nodes.indexOf(node) % networkColors.length],
                },
                category: node.type,
              }))
              : chart.data.nodes.map((name: string, i: number) => ({
                name,
                value: i,
                symbolSize: 50,
                itemStyle: { color: networkColors[i % networkColors.length] },
              })),
            links: chart.data.links.map((link: any) => ({
              source: link.source,
              target: link.target,
              value: link.value,
              label: link.label,
              lineStyle: {
                width: link.value ? Math.sqrt(link.value) / 10 + 1 : 2, // Scale line width based on value
                curveness: 0.2,
              },
            })),
            lineStyle: {
              color: isDark ? '#666' : '#aaa',
              opacity: 0.6,
            },
            emphasis: {
              focus: 'adjacency',
              label: {
                show: true,
                fontSize: 14,
                fontWeight: 'bold',
                color: textColor,
              },
              lineStyle: {
                width: 4,
                opacity: 1,
              },
              itemStyle: {
                borderColor: '#fff',
                borderWidth: 2,
              },
            },
            categories: isNodeObject && chart.data.nodes[0]?.type
              ? Array.from(new Set(chart.data.nodes.map((n: any) => n.type))).map((type: any) => ({
                name: type,
              }))
              : undefined,
          },
        ],
        animationDuration: 1500,
        animationEasing: 'cubicOut',
      };
    }

    case 'line_bar':
    case 'bar_line': {
      const lineBarColors = getColorPalette(isDark);
      return {
        backgroundColor,
        color: lineBarColors,
        tooltip: {
          trigger: 'axis',
          backgroundColor: isDark ? theme.palette.background.paper : '#fff',
          borderColor: gridColor,
          textStyle: {
            color: textColor,
          },
        },
        legend: {
          ...getLegendPosition(mobileSize, { top: 0, orient: 'horizontal' }),
          textStyle: {
            color: textColor,
          },
        },
        grid: {
          left: 50,
          right: 20,
          bottom: 80,
          top: 70,
          containLabel: true,
          borderColor: gridColor,
        },
        xAxis: {
          type: 'category',
          data: chart.data.x,
          name: chart.x_axis,
          nameLocation: 'center',
          nameGap: 35,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: getAxisLabelStyle(textColor),
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
        },
        yAxis: {
          type: 'value',
          name: chart.y_axis,
          nameTextStyle: getAxisNameStyle(textColor),
          axisLabel: {
            ...getAxisLabelStyle(textColor),
            formatter: function (value: number) {
              return formatNumber(value);
            },
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: gridColor,
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: gridColor,
              type: 'dashed',
            },
          },
        },
        series: [
          {
            name: chart.data.bar_name || 'Bar',
            type: 'bar',
            data: chart.data.bar,
            itemStyle: {
              // Use function to assign different colors from palette for each bar
              color: function (params: any) {
                return lineBarColors[params.dataIndex % lineBarColors.length];
              },
              borderRadius: [6, 6, 0, 0],
              shadowBlur: 8,
              shadowColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.08)',
            },
            emphasis: { focus: 'series' },
          },
          {
            name: chart.data.line_name || 'Line',
            type: 'line',
            data: chart.data.line,
            smooth: true,
            symbol: 'circle',
            symbolSize: 10,
            lineStyle: {
              width: 4,
              color: lineBarColors[0], // Blue from palette
            },
            itemStyle: {
              color: lineBarColors[0], // Blue from palette
              shadowBlur: 8,
              shadowColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(41, 112, 255, 0.15)', // Using palette color with opacity
            },
          },
        ],
        animationDuration: 900,
        animationEasing: 'cubicOut',
      };
    }

    default:
      return { series: [] };
  }
};

// Helper to adjust legend placement for other chart types on mobile
// Helper function for all other charts (non-pie/donut) - always places legends at bottom
const getLegendPosition = (
  mobileSize: boolean,
  defaults: { top?: number | string; bottom?: number | string; left?: number | string; right?: number | string; orient?: 'horizontal' | 'vertical' } = {}
) => {
  // Always return bottom position for consistency across all charts
  return {
    orient: 'horizontal' as const,
    top: 'auto',
    bottom: 0,
    left: 'center',
    right: 'auto',
  };
};

export default DynamicGraphs;
