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
import { faAngleDown, faDownload, faPrint } from '@fortawesome/pro-light-svg-icons';
import { formatCustomCompleteDate, StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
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

  // Date filter state removed - using checklist buttons instead

  // Action filter state
  const [actionFilter, setActionFilter] = useState<string>('');

  // Selected filter states for checklist buttons
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('');
  const [selectedActionFilter, setSelectedActionFilter] = useState<string>('');

  // Filter panel removed - using checklist buttons instead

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

  // Export dropdown state
  const [exportAnchorEl, setExportAnchorEl] = React.useState<null | HTMLElement>(null);
  const openExportMenu = Boolean(exportAnchorEl);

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
      headerName: 'Modified On',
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
      setComponent(<NavInfo title='Audit Log' showProjectInfo={false} subTitle='Efficiently manage and monitor all ticket data within a centralized system' />);
    }
  }, [isMounted, setComponent]);

  // Export functionality
  const handleExport = async (format: 'CSV' | 'Excel' | 'Print' = 'CSV') => {
    try {
      // Generate filename with timestamp and tab-specific naming
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const tabNames = {
        0: 'Audit Log',
        1: 'Login History Export',
        2: 'Security Activity Export',
      };
      const fileName = `${tabNames[activeTab as keyof typeof tabNames]} - ${timestamp}`;

      // Export based on selected format
      if (format === 'CSV') {
        // Create CSV content
        const headers = ['Category', 'Subcategory', 'Action', 'Modified By', 'Modified On', 'Source'];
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
        link.setAttribute('download', `${fileName}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (format === 'Print') {
        // For print, we'll create a simple table view
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          const headers = ['Category', 'Subcategory', 'Action', 'Modified By', 'Modified On', 'Source'];
          const tableRows = auditData.map(row => [
            row.category || '',
            row.subcategory || '',
            row.action || '',
            row.modifiedBy || '',
            formatCustomCompleteDate(new Date(row.dateOfChange), storedDateFormat),
            row.source || '',
          ]);

          const printContent = `
            <html>
              <head>
                <title>${fileName}</title>
                <style>
                  body { font-family: Arial, sans-serif; margin: 20px; }
                  table { border-collapse: collapse; width: 100%; }
                  th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                  th { background-color: #f2f2f2; }
                </style>
              </head>
              <body>
                <h1>${fileName}</h1>
                <table>
                  <thead>
                    <tr>${headers.map(header => `<th>${header}</th>`).join('')}</tr>
                  </thead>
                  <tbody>
                    ${tableRows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}
                  </tbody>
                </table>
              </body>
            </html>
          `;
          printWindow.document.write(printContent);
          printWindow.document.close();
          printWindow.print();
        }
      } else if (format === 'Excel') {
        // For Excel, we'll use CSV with .xlsx extension for compatibility
        const headers = ['Category', 'Subcategory', 'Action', 'Modified By', 'Modified On', 'Source'];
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

        // Create and download file with .xlsx extension
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${fileName}.xlsx`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error(`Error exporting ${format} file:`, error);
    }
  };

  // Handle export button click to show dropdown
  const handleExportButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setExportAnchorEl(event.currentTarget);
  };

  // Handle export menu close
  const handleExportMenuClose = () => {
    setExportAnchorEl(null);
  };

  // Filter functions
  const handleDateFilter = (range?: string) => {
    // Update selected date filter state
    setSelectedDateFilter(range || '');

    if (!range) {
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
      return;
    }

    // Handle predefined date ranges
    const dateRange = getDateRange(range);
    const startDateISO = dateRange.startDate ? new Date(dateRange.startDate + 'T00:00:00.000Z').toISOString() : undefined;
    const endDateISO = dateRange.endDate ? new Date(dateRange.endDate + 'T23:59:59.999Z').toISOString() : undefined;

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

  // handleDateFilterChange removed - using checklist buttons instead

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
    setSelectedActionFilter(action);
    // Filter the existing data client-side
    const filteredData = filterDataByAction(allAuditData, action);
    setAuditData(filteredData);
  };

  // handleDateRangeChange removed - using checklist buttons instead

  // applyFilters removed - using checklist buttons instead

  // Clear all filters
  const clearFilters = () => {
    setActionFilter('');
    setSelectedDateFilter('');
    setSelectedActionFilter('');
    const updatedFilters = {
      ...filters,
      startDate: undefined,
      endDate: undefined,
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    setPaginationModel(prev => ({ ...prev, page: 0 }));
    fetchAuditHistory(updatedFilters);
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

  // toggleFilterPanel removed - using checklist buttons instead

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
          {/* Filter panel removed - using checklist buttons instead */}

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
                // showCustomFilterButton: true,
                showSearchBar: false,
                showExportButton: true,
                onExportButtonClick: handleExportButtonClick,
                exportButtonText: 'Export',
                exportButtonIcon: faDownload,
                csvOptions: {
                  fileName: 'Audit Log Export',
                  delimiter: ',',
                  utf8WithBom: true,
                },
                printOptions: {
                  allColumns: false,
                  fields: ['category', 'subcategory', 'action', 'modifiedBy', 'dateOfChange', 'source'],
                },
                exportMenuItems: [
                  {
                    label: 'Export',
                    icon: faDownload,
                    onClick: () => {
                      handleExport('CSV');
                      handleExportMenuClose();
                    },
                  },
                  {
                    label: 'Print',
                    icon: faPrint,
                    onClick: () => {
                      handleExport('Print');
                      handleExportMenuClose();
                    },
                  },
                ],
                showInviteButton: false,
                showEllipsisButton: false,
                showEllipsisMenuButton: false,
                // onCustomFilterButtonClick: toggleFilterPanel,
                appliedFilterCount: filters.startDate || filters.endDate || actionFilter ? 1 : 0,
                resetFilters: clearFilters,
                showCustomChecklistButton: true,
                customChecklistButtonProps: {
                  buttonText: 'Date',
                  endIcon: faAngleDown,
                  buttonColor: 'inherit',
                  buttonVariant: 'text',
                  selectedValue: selectedDateFilter,
                  menuItems: [
                    {
                      title: 'None',
                      value: '',
                      onClick: () => handleDateFilter(),
                    },
                    {
                      title: 'Today',
                      value: 'today',
                      onClick: () => handleDateFilter('today'),
                    },
                    {
                      title: 'Yesterday',
                      value: 'yesterday',
                      onClick: () => handleDateFilter('yesterday'),
                    },
                    {
                      title: 'Last 7 days',
                      value: 'last7Days',
                      onClick: () => handleDateFilter('last7Days'),
                    },
                    {
                      title: 'Last 14 days',
                      value: 'last14Days',
                      onClick: () => handleDateFilter('last14Days'),
                    },
                    {
                      title: 'Last 30 days',
                      value: 'last30Days',
                      onClick: () => handleDateFilter('last30Days'),
                    },
                  ],
                },
                showCustomChecklistButton2: true,
                customChecklistButtonProps2: {
                  buttonText: 'Action',
                  endIcon: faAngleDown,
                  buttonColor: 'inherit',
                  buttonVariant: 'text',
                  selectedValue: selectedActionFilter,
                  menuItems: [
                    {
                      title: 'All',
                      value: '',
                      onClick: () => handleActionFilterChange(''),
                    },
                    {
                      title: 'Create',
                      value: 'Create',
                      onClick: () => handleActionFilterChange('Create'),
                    },
                    {
                      title: 'Export',
                      value: 'Export',
                      onClick: () => handleActionFilterChange('Export'),
                    },
                    {
                      title: 'Initiate',
                      value: 'Initiate',
                      onClick: () => handleActionFilterChange('Initiate'),
                    },
                    {
                      title: 'Perform',
                      value: 'Perform',
                      onClick: () => handleActionFilterChange('Perform'),
                    },
                    {
                      title: 'Update',
                      value: 'Update',
                      onClick: () => handleActionFilterChange('Update'),
                    },
                  ],
                },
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

        {/* Export Options Menu */}
        <Menu
          id='export-options-menu'
          anchorEl={exportAnchorEl}
          open={openExportMenu}
          onClose={handleExportMenuClose}
          MenuListProps={{
            'aria-labelledby': 'export-options-menu',
          }}
        >
          <MenuItem
            onClick={() => {
              handleExport('CSV');
              handleExportMenuClose();
            }}
          >
            <FontAwesomeIcon icon={faDownload} style={{ marginRight: '8px' }} />
            Export
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleExport('Print');
              handleExportMenuClose();
            }}
          >
            <FontAwesomeIcon icon={faPrint} style={{ marginRight: '8px' }} />
            Print
          </MenuItem>
        </Menu>
      </UserGroupPermissionGuard>
    </>
  );
};

export default Page;
