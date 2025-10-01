'use client';

import {
  Box,
  Card,
  IconButton,
  MenuItem,
  Menu,
  DialogContent,
  Drawer,
  Stack,
  DialogTitle,
  DialogActions,
  Button,
  Link,
  Avatar,
  SvgIcon,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
  TablePagination,
  Palette,
  OutlinedInput,
  InputAdornment,
  Checkbox,
  Tooltip,
  Tabs,
  Tab,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
  TextField,
  Paper,
  Divider,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import React, { useState, useEffect } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { GridColDef, GRID_CHECKBOX_SELECTION_COL_DEF, GridRowParams, GridDensity } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDownload } from '@fortawesome/pro-light-svg-icons';
import {
  formatCustomCompleteDate,
  StyledDataGrid,
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
} from 'src/custom-components/reusable-functions/functions';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { auditApi } from 'src/app/api/audit';
import { AuditHistoryItem, AuditHistoryResponse, AuditHistoryParams } from 'src/types/audit-logs';
import { UserGroupPermissionGuard } from '@/components/guards/admin-permission-guard';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';

type Severity = 'Critical' | 'Low' | 'Medium' | 'High';

const Page = () => {
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  // API state management
  const [auditData, setAuditData] = useState<AuditHistoryItem[]>([]);
  const [allAuditData, setAllAuditData] = useState<AuditHistoryItem[]>([]); // Store all data for client-side filtering
  const [loading, setLoading] = useState<boolean>(false);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(100);

  // Filter state
  const [filters, setFilters] = useState<AuditHistoryParams>({
    pageNumber: 1,
    pageSize: 100,
  });

  // Date filter state
  const [dateFilter, setDateFilter] = useState<{
    startDate: string;
    endDate: string;
    selectedRange: string;
  }>({
    startDate: '',
    endDate: '',
    selectedRange: '',
  });

  // Action filter state
  const [actionFilter, setActionFilter] = useState<string>('');

  // Filter panel visibility state
  const [showFilterPanel, setShowFilterPanel] = useState<boolean>(false);

  // Tab state
  const [activeTab, setActiveTab] = useState<number>(0);

  // DataGrid state
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 100,
  });

  const [density, setDensity] = useState<GridDensity>('comfortable');
  const [rowSelectionModel, setRowSelectionModel] = useState<boolean>(false);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(false);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));

  function stringAvatar(name: string) {
    if (!name || typeof name !== 'string') {
      return { children: '??' };
    }

    const nameParts = name
      .trim()
      .split(' ')
      .filter(part => part.length > 0);

    if (nameParts.length === 0) {
      return { children: '??' };
    } else if (nameParts.length === 1) {
      return { children: nameParts[0][0].toUpperCase() };
    } else {
      return {
        children: `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase(),
      };
    }
  }

  const columns: GridColDef[] = [
    {
      field: 'category',
      headerName: 'Category',
      flex: 1,
      minWidth: 150,
      renderCell: params => (
        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
          <Typography variant='body2' sx={{ fontWeight: 500 }}>
            {params.value || '--'}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'subcategory',
      headerName: 'Subcategory',
      flex: 1,
      minWidth: 150,
      renderCell: params => (
        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
          <Typography variant='body2'>{params.value || '--'}</Typography>
        </Box>
      ),
    },
    {
      field: 'action',
      headerName: 'Action',
      flex: 1,
      minWidth: 120,
      renderCell: params => (
        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
          <Typography variant='body2'>{params.value || '--'}</Typography>
        </Box>
      ),
    },
    {
      field: 'modifiedBy',
      headerName: 'Modified By',
      flex: 1.5,
      minWidth: 150,
      renderCell: params => (
        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
          {params.value && (
            <Stack direction='row' gap={0.5} alignItems='center'>
              <Avatar
                sx={{
                  width: '25px',
                  height: '25px',
                  fontSize: '12px',
                  backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.index)?.color || '#FFFFFF',
                }}
                {...stringAvatar(params.value)}
              />
              <Typography variant='body2'>{params.value}</Typography>
            </Stack>
          )}
        </Box>
      ),
    },
    {
      field: 'dateOfChange',
      headerName: 'Date of Change',
      flex: 1.5,
      minWidth: 180,
      renderCell: params => (
        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
          <Typography variant='body2'>
            {formatCustomCompleteDate(new Date(params.value), storedDateFormat)} -{' '}
            {new Date(params.value).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'source',
      headerName: 'Source',
      flex: 1,
      minWidth: 120,
      renderCell: params => (
        <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
          <Typography variant='body2'>{params.value || '--'}</Typography>
        </Box>
      ),
    },
  ];
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);

  const [openDrawer, setOpenDrawer] = React.useState(false);

  const userDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const userDrawerClose = () => {
    setOpenDrawer(false);
  };

  // Fetch audit history data
  const fetchAuditHistory = async (params: AuditHistoryParams = {}) => {
    setLoading(true);
    try {
      // Remove action from API params since it's client-side only
      const { action, ...apiParams } = params;
      const response = await auditApi.GetAuditHistory(apiParams);
      // Add index and unique id to each item for DataGrid and avatar colors
      const dataWithIndex = response.items.map((item, index) => ({
        ...item,
        id: `${item.dateOfChange}-${item.modifiedBy}-${index}`, // Create unique ID
        index,
      }));
      setAllAuditData(dataWithIndex); // Store all data
      setAuditData(dataWithIndex); // Set initial display data
      setTotalCount(response.totalCount);
      setCurrentPage(response.pageNumber - 1); // Convert to 0-based index
      setPageSize(response.pageSize);
    } catch (error) {
      console.error('Error fetching audit history:', error);
      setAuditData([]);
      setAllAuditData([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  // Handle pagination model change for DataGrid
  const handlePaginationModelChange = (newPaginationModel: any) => {
    // If page size changed, reset page to 0
    if (newPaginationModel.pageSize !== paginationModel.pageSize) {
      setPaginationModel({
        page: 0,
        pageSize: newPaginationModel.pageSize,
      });
    } else {
      setPaginationModel(newPaginationModel);
    }

    const updatedFilters = {
      ...filters,
      pageNumber: newPaginationModel.page + 1, // Convert to 1-based index
      pageSize: newPaginationModel.pageSize,
    };
    setFilters(updatedFilters);
    fetchAuditHistory(updatedFilters);
  };

  useEffect(() => {
    // Fetch initial data based on current tab
    const tabIdMap = {
      0: 1, // All logs
      1: 3, // Login History
      2: 2, // Security Activity
    };

    const initialFilters = {
      ...filters,
      tabId: tabIdMap[activeTab as keyof typeof tabIdMap],
      pageNumber: paginationModel.page + 1,
      pageSize: paginationModel.pageSize,
    };

    fetchAuditHistory(initialFilters);
  }, [paginationModel.page, paginationModel.pageSize]);

  useEffect(() => {
    // Update avatar colors when audit data changes
    const initialColors = auditData.map((row, index) => ({
      id: index, // Use index as ID since AuditHistoryItem doesn't have an id field
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, [auditData]);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title='Audit Log'
          showProjectInfo={false}
          subTitle='Efficiently manage and monitor all ticket data within a centralized system'
        />
      );
    }
  }, [isMounted, setComponent]);

  // Export functionality
  const handleExport = () => {
    // Create CSV content
    const headers = ['Category', 'Subcategory', 'Action', 'Modified By', 'Date of Change', 'Source'];
    const csvContent = [
      headers.join(','),
      ...auditData.map(row =>
        [
          row.category || '',
          row.subcategory || '',
          row.action || '',
          row.modifiedBy || '',
          formatCustomCompleteDate(new Date(row.dateOfChange), storedDateFormat),
          row.source || '',
        ].join(',')
      ),
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `audit-logs-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter functions
  const handleDateFilter = (startDate?: string, endDate?: string) => {
    // Convert date strings to ISO 8601 format if provided
    const startDateISO = startDate ? new Date(startDate + 'T00:00:00.000Z').toISOString() : undefined;
    const endDateISO = endDate ? new Date(endDate + 'T23:59:59.999Z').toISOString() : undefined;

    const updatedFilters = {
      ...filters,
      startDate: startDateISO,
      endDate: endDateISO,
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    fetchAuditHistory(updatedFilters);
  };

  // Handle date filter changes (no auto-apply for custom dates)
  const handleDateFilterChange = (field: 'startDate' | 'endDate', value: string) => {
    setDateFilter(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Filter data client-side based on action
  const filterDataByAction = (data: AuditHistoryItem[], action: string) => {
    if (!action || action === '') {
      return data; // Return all data if no action filter
    }
    return data.filter(item => item.action === action);
  };

  // Handle action filter change (UI-only filter, no API call)
  const handleActionFilterChange = (action: string) => {
    setActionFilter(action);
    // Filter the existing data client-side
    const filteredData = filterDataByAction(allAuditData, action);
    setAuditData(filteredData);
  };

  // Handle date range selection
  const handleDateRangeChange = (range: string) => {
    setDateFilter(prev => ({
      ...prev,
      selectedRange: range,
    }));

    if (range === '') {
      // Clear date filter
      const updatedFilters = {
        ...filters,
        startDate: undefined,
        endDate: undefined,
        pageNumber: 1,
      };
      setFilters(updatedFilters);
      setPaginationModel(prev => ({ ...prev, page: 0 }));
      fetchAuditHistory(updatedFilters);
    } else if (range !== 'custom') {
      const dateRange = getDateRange(range);
      setDateFilter(prev => ({
        ...prev,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      }));

      // Auto-apply filter when date range is selected (without action filter)
      const updatedFilters = {
        ...filters,
        startDate: dateRange.startDate ? new Date(dateRange.startDate + 'T00:00:00.000Z').toISOString() : undefined,
        endDate: dateRange.endDate ? new Date(dateRange.endDate + 'T23:59:59.999Z').toISOString() : undefined,
        pageNumber: 1,
      };
      setFilters(updatedFilters);
      setPaginationModel(prev => ({ ...prev, page: 0 }));
      fetchAuditHistory(updatedFilters);
    }
  };

  // Apply filters (date only - action is client-side)
  const applyFilters = () => {
    let startDateISO: string | undefined;
    let endDateISO: string | undefined;

    if (dateFilter.selectedRange === 'custom') {
      // For custom range, use the manually entered dates
      startDateISO = dateFilter.startDate ? new Date(dateFilter.startDate + 'T00:00:00.000Z').toISOString() : undefined;
      endDateISO = dateFilter.endDate ? new Date(dateFilter.endDate + 'T23:59:59.999Z').toISOString() : undefined;
    } else {
      // For predefined ranges, use the calculated dates
      const dateRange = getDateRange(dateFilter.selectedRange);
      startDateISO = dateRange.startDate ? new Date(dateRange.startDate + 'T00:00:00.000Z').toISOString() : undefined;
      endDateISO = dateRange.endDate ? new Date(dateRange.endDate + 'T23:59:59.999Z').toISOString() : undefined;
    }

    const updatedFilters = {
      ...filters,
      startDate: startDateISO,
      endDate: endDateISO,
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    setPaginationModel(prev => ({ ...prev, page: 0 }));
    fetchAuditHistory(updatedFilters);
  };

  // Clear all filters
  const clearFilters = () => {
    setDateFilter({
      startDate: '',
      endDate: '',
      selectedRange: '',
    });
    setActionFilter('');
    const updatedFilters = {
      ...filters,
      startDate: undefined,
      endDate: undefined,
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    setPaginationModel(prev => ({ ...prev, page: 0 }));
    fetchAuditHistory(updatedFilters);
    // Don't hide the panel when clearing - let user decide
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);

    // Map tab index to tabId
    const tabIdMap = {
      0: 1, // All logs
      1: 3, // Login History
      2: 2, // Security Activity
    };

    // Reset pagination to first page
    setPaginationModel(prev => ({ ...prev, page: 0 }));

    const updatedFilters = {
      ...filters,
      tabId: tabIdMap[newValue as keyof typeof tabIdMap],
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    fetchAuditHistory(updatedFilters);
  };

  const handleTabFilter = (tabId?: number) => {
    const updatedFilters = {
      ...filters,
      tabId,
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    fetchAuditHistory(updatedFilters);
  };

  const handleRefresh = () => {
    fetchAuditHistory(filters);
  };

  // Toggle filter panel visibility
  const toggleFilterPanel = () => {
    setShowFilterPanel(prev => !prev);
  };

  // Get predefined date ranges
  const getDateRange = (range: string) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const last7Days = new Date(today);
    last7Days.setDate(today.getDate() - 7);

    const last14Days = new Date(today);
    last14Days.setDate(today.getDate() - 14);

    const last30Days = new Date(today);
    last30Days.setDate(today.getDate() - 30);

    switch (range) {
      case 'today':
        return {
          startDate: today.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0],
        };
      case 'yesterday':
        return {
          startDate: yesterday.toISOString().split('T')[0],
          endDate: yesterday.toISOString().split('T')[0],
        };
      case 'last7Days':
        return {
          startDate: last7Days.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0],
        };
      case 'last14Days':
        return {
          startDate: last14Days.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0],
        };
      case 'last30Days':
        return {
          startDate: last30Days.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0],
        };
      default:
        return {
          startDate: '',
          endDate: '',
        };
    }
  };

  return (
    <>
      <UserGroupPermissionGuard>
        <Box
          sx={theme => ({
            borderBottom: 1,
            borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
            backdropFilter: 'blur(6px)',
            backgroundColor: theme => alpha(theme.palette.background.default, 0.8),
            position: 'sticky',
            top: tabletSize ? '120px' : '58px',
            zIndex: theme => theme.zIndex.appBar,
          })}
        >
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '14px',
                minHeight: '48px',
              },
              '& .Mui-selected': {
                color: 'primary.main',
                fontWeight: 600,
              },
            }}
          >
            <Tab label='All Logs' />
            <Tab label='Login History' />
            <Tab label='Security Activity' />
          </Tabs>
        </Box>

        <Card
          sx={{
            height: 'calc(100vh - 142px)',
            mt: 2,
          }}
        >
          {/* Custom Toolbar with Date Filter */}
          {showFilterPanel && (
            <Box
              sx={{
                p: 2,
                borderBottom: 1,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              {/* Date Dropdown */}
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Date</InputLabel>
                <Select value={dateFilter.selectedRange} label='Date' onChange={e => handleDateRangeChange(e.target.value)} size='small'>
                  <MenuItem value='today'>Today</MenuItem>
                  <MenuItem value='yesterday'>Yesterday</MenuItem>
                  <MenuItem value='last7Days'>Last 7 days</MenuItem>
                  <MenuItem value='last14Days'>Last 14 days</MenuItem>
                  <MenuItem value='last30Days'>Last 30 days</MenuItem>
                  <MenuItem value='custom'>Custom date range</MenuItem>
                </Select>
              </FormControl>

              {/* Action Dropdown */}
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Action</InputLabel>
                <Select value={actionFilter} label='Action' onChange={e => handleActionFilterChange(e.target.value)} size='small'>
                  <MenuItem value='Create'>Create</MenuItem>
                  <MenuItem value='Export'>Export</MenuItem>
                  <MenuItem value='Initiate'>Initiate</MenuItem>
                  <MenuItem value='Perform'>Perform</MenuItem>
                  <MenuItem value='Update'>Update</MenuItem>
                </Select>
              </FormControl>

              {/* Custom Date Fields - Only show when custom is selected */}
              {dateFilter.selectedRange === 'custom' && (
                <>
                  <TextField
                    label='Start Date'
                    type='date'
                    value={dateFilter.startDate}
                    onChange={e => handleDateFilterChange('startDate', e.target.value)}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    size='small'
                    sx={{ minWidth: 150 }}
                  />
                  <TextField
                    label='End Date'
                    type='date'
                    value={dateFilter.endDate}
                    onChange={e => handleDateFilterChange('endDate', e.target.value)}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    size='small'
                    sx={{ minWidth: 150 }}
                  />
                </>
              )}

              {/* Action Buttons - Show Apply Filter only for custom date range */}
              {dateFilter.selectedRange === 'custom' && (
                <Button variant='contained' onClick={applyFilters} disabled={loading} size='small' sx={{ minWidth: 100 }}>
                  Apply Filter
                </Button>
              )}
              <Button variant='outlined' onClick={clearFilters} disabled={loading} size='small' sx={{ minWidth: 100 }}>
                Clear
              </Button>

              {/* Active Filters Display */}
              {(filters.startDate || filters.endDate || actionFilter) && (
                <Typography variant='body2' color='text.secondary' sx={{ ml: 'auto' }}>
                  Active: {filters.startDate && new Date(filters.startDate).toLocaleDateString()}
                  {filters.endDate && ` - ${new Date(filters.endDate).toLocaleDateString()}`}
                  {actionFilter && ` | Action: ${actionFilter}`}
                </Typography>
              )}
            </Box>
          )}

          <StyledDataGrid
            rows={auditData}
            columns={columns}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            sx={dataGridStylesListView}
            pagination={true}
            paginationMode='server'
            filterMode='server'
            paginationModel={paginationModel}
            onPaginationModelChange={handlePaginationModelChange}
            loading={loading}
            rowCount={totalCount}
            pageSizeOptions={[25, 50, 100, 500]}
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
                placement: 'bottom-end',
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
                showFilterButton: false,
                showCustomFilterButton: true,
                showSearchBar: false,
                showExportButton: true,
                // onExportButtonClick: handleExport,
                exportButtonText: 'Export',
                exportButtonIcon: faDownload,
                showInviteButton: false,
                showEllipsisButton: false,
                showEllipsisMenuButton: false,
                onCustomFilterButtonClick: toggleFilterPanel,
                appliedFilterCount: filters.startDate || filters.endDate || actionFilter ? 1 : 0,
                resetFilters: clearFilters,
              } as any,
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                    display: 'none',
                  },
                },
              },
            }}
            onRowSelectionModelChange={newRowSelectionModel => {
              newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
            }}
          />
        </Card>

        <Drawer
          anchor='right'
          open={openDrawer}
          onClose={userDrawerClose}
          sx={{
            '& .MuiPaper-root': {
              width: '100%',
              maxWidth: 1000,
              borderTopLeftRadius: 20,
              borderBottomLeftRadius: 20,
            },
          }}
        >
          <Stack direction='row' gap={2} justifyContent='space-between' alignItems='center' py={2} px={3}>
            <DialogTitle
              id='customized-dialog-title'
              sx={{
                padding: 0,
                mt: 0.75,
                maxWidth: { xs: 160, lg: 'none' },
                lineHeight: { xs: 1.3, lg: 1.2 },
              }}
            >
              Projects
            </DialogTitle>
            <DialogActions sx={{ padding: 0 }}>
              <Stack direction='row' spacing={2}>
                <Button onClick={userDrawerClose} variant='text' sx={{ color: 'inherit' }}>
                  Cancel
                </Button>
              </Stack>
            </DialogActions>
          </Stack>
          <DialogContent dividers>
            <Scrollbar sx={{ maxHeight: 'calc(100vh - 114px)' }}>content</Scrollbar>
          </DialogContent>
        </Drawer>
      </UserGroupPermissionGuard>
    </>
  );
};

export default Page;
