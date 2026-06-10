'use client';

import React, { ElementRef, useEffect, useState, useCallback, ChangeEvent } from 'react';
import { faEllipsisStrokeVertical, faFileExport, faPlus, faTableColumns, faTrash, faEdit, faArrowsRotate, faDownload } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import CloseIcon from '@mui/icons-material/Close';
import {
  Button,
  Card,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  Grid,
  Menu,
  MenuItem,
  Typography,
  FormGroup,
  FormControl,
  FormControlLabel,
  Switch,
  OutlinedInput,
  InputLabel,
  Select,
  InputAdornment,
  SvgIcon,
  IconButton,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Checkbox,
  Chip,
  Skeleton,
  Divider,
  Table,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  Tab,
  Tabs,
} from '@mui/material';
import { Box, Stack } from '@mui/system';
import { useRouter } from 'next/navigation';
import { DataGridPro, GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import Link from 'next/link';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/templates/nav-info';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { StyledDataGrid, CustomNoRowsOverlay, CustomNoResultOverlay, convertHexToRGBA, stringAvatar } from 'src/custom-components/reusable-functions/functions';
import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { paths } from 'src/paths';
import { AdminPermissionGuard } from '@/components/guards/admin-permission-guard';
import { assetTypesApi } from '@/app/api/assets/asset-types';
import { AssetType, CreateAssetTypeRequest, UpdateAssetTypeRequest } from 'src/types/asset-types';
import { formatLastModifiedDate, formatTimestampForExport } from '@/lib/utils/helpers';
import { createExcelPreProcess, createExcelPostProcess } from '@/lib/utils/excel-export-helpers';
import { DataGridId } from '@/types/dataGridState';
import { usePersistentDataGridState } from '@/lib/hooks/use-persistent-data-grid-state';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const loading = useLoadingDelay(1000);
  const router = useRouter();
  const apiRef = useGridApiRef();

  // State management
  const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
  const [filteredAssetTypes, setFilteredAssetTypes] = useState<AssetType[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchValue, setSearchValue] = useState('');
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [deleteDialogData, setDeleteDialogData] = React.useState<{
    id: string;
    name: string;
  } | null>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [selectedRowId, setSelectedRowId] = React.useState<string | null>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const [editDrawer, setEditDrawer] = React.useState(false);
  const [editingAssetType, setEditingAssetType] = React.useState<AssetType | null>(null);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  // Form state
  const [typeName, setTypeName] = useState<string>('');
  const [typeNameError, setTypeNameError] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [prefix, setPrefix] = useState<string>('');
  const [maxDescriptionLength] = useState<number>(500);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [createFromValue, setCreateFromValue] = useState<string>('emptyform');

  // Prefix validation regex: only capital letters, numbers, and hyphens
  const prefixRegex = /^[A-Z0-9-]*$/;
  
  // Helper function to validate prefix
  const isValidPrefix = (prefixValue: string): boolean => {
    if (!prefixValue) return true; // Prefix is optional
    return prefixRegex.test(prefixValue);
  };

  // Export dropdown state
  const [exportAnchorEl, setExportAnchorEl] = React.useState<null | HTMLElement>(null);
  const openExportMenu = Boolean(exportAnchorEl);

  // Generic persistent grid state (sort, filter, density, column visibility)
  // Note: No type filter persistence needed for this page
  const {
    sortModel,
    filterModel,
    density,
    columnVisibilityModel,
    isStateLoaded,
    handleSortModelChange,
    handleFilterModelChange,
    handleDensityChange,
    handleColumnVisibilityModelChange,
  } = usePersistentDataGridState(DataGridId.AssetTypesList, {});

  // Avatar colors
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);

  // API Functions
  const fetchAssetTypes = async () => {
    try {
      setIsLoading(true);
      const data = await assetTypesApi.getAllAssetTypes();
      setAssetTypes(data);
      setFilteredAssetTypes(data);
      
      // Set avatar colors
      const initialColors = data.map((row, index) => ({
        id: row.id,
        color: getColorByIndex(index),
        lighterColor: getLighterColorByIndex(index),
      }));
      setAvatarBackgroundColors(initialColors);
    } catch (error: any) {
      console.error('Error fetching asset types:', error);
      showSnackbar('error', error?.error || 'Failed to fetch asset types. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle search filtering
  const handleSearchFilter = (searchTerm: string) => {
    setSearchValue(searchTerm);

    if (!searchTerm.trim()) {
      setFilteredAssetTypes(assetTypes);
    } else {
      const searchLower = searchTerm.toLowerCase();
      const filtered = assetTypes.filter(assetType => {
        const typeName = (assetType.typeName || '').toLowerCase();
        const description = (assetType.description || '').toLowerCase();
        const createdBy = (assetType.createdBy || '').toLowerCase();
        
        return (
          typeName.includes(searchLower) ||
          description.includes(searchLower) ||
          createdBy.includes(searchLower)
        );
      });
      setFilteredAssetTypes(filtered);
    }
  };

  const handleCreateAssetType = async () => {
    try {
      if (!validateTypeName(typeName)) {
        if (!typeName.trim()) {
          showSnackbar('error', 'Type name is required');
        }
        return;
      }

      if (typeName.length > 50) {
        showSnackbar('error', 'Type name must not exceed 50 characters.');
        return;
      }

      if (description.length > 500) {
        showSnackbar('error', 'Description must not exceed 500 characters.');
        return;
      }

      if (prefix.length > 5) {
        showSnackbar('error', 'Prefix must not exceed 5 characters.');
        return;
      }

      if (prefix && !isValidPrefix(prefix)) {
        showSnackbar('error', 'Prefix can only contain capital letters, numbers, and hyphens.');
        return;
      }

      setIsCreating(true);

      const request: CreateAssetTypeRequest = {
        typeName: typeName.trim(),
        description: description.trim() || undefined,
        assetIdPrefix: prefix.trim() || undefined,
        cloneFromAssetTypeId: createFromValue !== 'emptyform' && createFromValue !== 'createnew' ? createFromValue : undefined,
      };

      const createResponse = await assetTypesApi.createAssetType(request);

      showSnackbar('success', 'Asset Type created successfully');
      setCreateDrawer(false);
      resetForm();
      await fetchAssetTypes();
      
      // Route to the created type configuration
      router.push(`/dashboard/asset-types/${createResponse.id}/${createResponse.typeName}/asset-field-cols`);
    } catch (error: any) {
      console.error('Error creating asset type:', error);
      showSnackbar('error', error?.error || 'Failed to create asset type. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateAssetType = async () => {
    try {
      if (!editingAssetType) {
        showSnackbar('error', 'No asset type selected for editing');
        return;
      }

      if (!validateTypeName(typeName)) {
        if (!typeName.trim()) {
          showSnackbar('error', 'Type name is required');
        }
        return;
      }

      if (typeName.length > 50) {
        showSnackbar('error', 'Type name must not exceed 50 characters.');
        return;
      }

      if (description.length > 500) {
        showSnackbar('error', 'Description must not exceed 500 characters.');
        return;
      }

      setIsUpdating(true);

      const request: UpdateAssetTypeRequest = {
        id: editingAssetType.id,
        typeName: typeName.trim(),
        description: description.trim() || undefined,
      };

      await assetTypesApi.updateAssetType(editingAssetType.id, request);

      showSnackbar('success', 'Asset Type updated successfully');
      setEditDrawer(false);
      resetForm();
      await fetchAssetTypes();
    } catch (error: any) {
      console.error('Error updating asset type:', error);
      showSnackbar('error', error?.error || 'Failed to update asset type. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteAssetType = async (id: string) => {
    try {
      await assetTypesApi.deleteAssetType(id);
      showSnackbar('success', 'Asset Type deleted successfully');
      setDialogOpen(false);
      setDeleteDialogData(null);
      await fetchAssetTypes();
    } catch (error: any) {
      console.error('Error deleting asset type:', error);
      showSnackbar('error', error?.error || 'Failed to delete asset type. Please try again.');
    }
  };

  const handleBulkDelete = async () => {
    try {
      const deletePromises = selectedRows.map(id => assetTypesApi.deleteAssetType(id));
      await Promise.all(deletePromises);

      const message = selectedRows.length === 1 ? 'Asset Type deleted successfully' : 'Asset Types deleted successfully';

      showSnackbar('success', message);
      setSelectedRows([]);
      setDialogOpen(false);
      setDeleteDialogData(null);
      await fetchAssetTypes();
    } catch (error: any) {
      console.error('Error deleting asset types:', error);
      showSnackbar('error', error?.error || 'Failed to delete asset types. Please try again.');
    }
  };

  const resetForm = () => {
    setTypeName('');
    setTypeNameError('');
    setDescription('');
    setPrefix('');
    setCreateFromValue('emptyform');
    setEditingAssetType(null);
  };

  const validateTypeName = (name: string) => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      setTypeNameError('');
      return false;
    }

    if (trimmedName.length > 50) {
      setTypeNameError('Type name must not exceed 50 characters');
      return false;
    }

    const isDuplicate = assetTypes.some(
      assetType => (assetType.typeName || '').toLowerCase() === trimmedName.toLowerCase() && assetType.id !== editingAssetType?.id
    );

    if (isDuplicate) {
      setTypeNameError('Asset Type already exists. Please use another.');
      return false;
    }

    setTypeNameError('');
    return true;
  };

  const openEditDrawer = (assetType: AssetType) => {
    setEditingAssetType(assetType);
    setTypeName(assetType.typeName || '');
    setDescription(assetType.description || '');
    setPrefix(assetType.assetIdPrefix || '');
    setEditDrawer(true);
  };

  const openDeleteDialog = (assetType: AssetType) => {
    setDeleteDialogData({
      id: assetType.id,
      name: assetType.typeName,
    });
    setDialogOpen(true);
  };

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: string) => {
    setAnchorProjectBtn(event.currentTarget);
    setSelectedRowId(rowId);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDeleteDialogData(null);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    setSelectedRowId(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  // Excel export helpers
  const exceljsPreProcess = createExcelPreProcess('Asset Types');
  const exceljsPostProcess = createExcelPostProcess();

  // Export functionality
  const handleExport = async (format: 'CSV' | 'Excel' | 'Print' = 'CSV') => {
    try {
      // Generate filename with timestamp
      const timestamp = formatTimestampForExport();
      const fileName = `Asset Types - ${timestamp}`;

      // Common fields to export (exclude actions column)
      const exportFields = ['typeName', 'description', 'createdBy', 'updatedAt'];

      if (format === 'CSV') {
        apiRef.current.exportDataAsCsv({
          fileName: fileName,
          includeHeaders: true,
          includeColumnGroupsHeaders: false,
          allColumns: false,
          fields: exportFields,
          delimiter: ',',
          utf8WithBom: true,
        });
        showSnackbar('success', 'Asset Types list exported successfully');
      } else if (format === 'Print') {
        apiRef.current.exportDataAsPrint({
          fileName: fileName,
          allColumns: false,
          fields: exportFields,
        });
        showSnackbar('success', 'Print preview opened successfully');
      } else if (format === 'Excel') {
        // Export as Excel with custom sheet name
        apiRef.current.exportDataAsExcel({
          fileName: fileName,
          includeHeaders: true,
          includeColumnGroupsHeaders: false,
          allColumns: false,
          fields: exportFields,
          exceljsPreProcess: exceljsPreProcess,
          exceljsPostProcess: exceljsPostProcess,
        });
        showSnackbar('success', 'Asset Types list exported successfully');
      }
    } catch (error) {
      console.error(`Error exporting ${format} file:`, error);
      showSnackbar('error', `Failed to export ${format} file`);
    }
  };

  const handleExportButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setExportAnchorEl(event.currentTarget);
  };

  const handleExportMenuClose = () => {
    setExportAnchorEl(null);
  };
  const columns: GridColDef[] = [
    {
      field: 'typeName',
      headerName: 'Type',
      minWidth: 300,
      flex: 0.6,
      display: 'flex',
      hideable: false,
      renderHeader: () => {
        return (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Type
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {isLoading ? (
            <Skeleton width={170} animation='wave' variant='rounded' />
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
              <Link
                href={`/dashboard/asset-types/${params.row?.id}/${params.row?.typeName}/asset-field-cols`}
              >
                {params.value}
              </Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'description',
      headerName: 'Description',
      minWidth: 300,
      flex: 0.7,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Description
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {isLoading ? (
            <Skeleton width={170} />
          ) : (
            <Typography variant='body2' color='text.secondary'>
              {params.value || '--'}
            </Typography>
          )}
        </>
      ),
    },
    {
      field: 'createdBy',
      headerName: 'Created By',
      minWidth: 200,
      flex: 0.4,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Created By
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {isLoading ? (
            <Skeleton width={170} />
          ) : (
            <Box>
              <Stack direction='row' gap={1} alignItems='center'>
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                    backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
                  }}
                  {...stringAvatar(params.value || '')}
                />
                <Typography variant='body2' color='text.secondary'>
                  {params.value || '--'}
                </Typography>
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'updatedAt',
      headerName: 'Last Modified',
      minWidth: 200,
      flex: 0.4,
      display: 'flex',
      valueGetter: (value: any, row: any) => {
        const dateValue = value || row?.createdAt;
        const updatedBy = row?.updatedBy || '';
        
        if (updatedBy && dateValue) {
          return `${updatedBy} | ${formatLastModifiedDate(dateValue)}`;
        } else if (dateValue) {
          return formatLastModifiedDate(dateValue);
        }
        return '--';
      },
      renderHeader: () => {
        return (
          <>
            {isLoading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Last Modified
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        // Use raw date from row, not params.value (which is formatted by valueGetter)
        const dateValue = params.row?.updatedAt || params.row?.createdAt;
        const updatedBy = params.row?.updatedBy || '';
        
        return (
          <>
            {isLoading ? (
              <Skeleton width={170} />
            ) : (
              <Box>
                <Stack direction='row' gap={1} alignItems='center'>
                  {updatedBy && (
                    <Avatar
                      sx={{
                        width: '25px',
                        height: '25px',
                        fontSize: '12px',
                        backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
                      }}
                      {...stringAvatar(updatedBy || '')}
                    />
                  )}
                  <Typography variant='body2' color='text.secondary'>
                    {updatedBy && dateValue
                      ? `${updatedBy} | ${formatLastModifiedDate(dateValue)}`
                      : dateValue
                      ? formatLastModifiedDate(dateValue)
                      : '--'}
                  </Typography>
                </Stack>
              </Box>
            )}
          </>
        );
      },
    },
    {
      field: 'actions',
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
          {isLoading ? (
            <Skeleton width={30} height={30} animation='wave' variant='rounded' />
          ) : !selectedRows.includes(params.row.id) ? (
            <IconButton
              aria-label='project-menu'
              sx={{ width: '34px' }}
              onClick={e => {
                handleProjectBtn(e, params.row.id);
              }}
            >
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
            </IconButton>
          ) : null}
        </>
      ),
    },
  ];

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const showPagination = assetTypes.length >= 100; // Determine if pagination should be shown
  const tabs = [
    {
      label: 'Type',
      value: 'type',
      href: paths.dashboard.assetTypes.index,
    },
    {
      label: 'Workflow',
      value: 'workflow',
      href: paths.dashboard.assetTypes.workflow.index,
    },
    {
      label: 'BOM',
      value: 'BOM',
      href: paths.dashboard.assetTypes.bom.index,
    },
  ];

  const [currentTab, setCurrentTab] = useState<string>('type');

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo title='Asset Types' showProjectInfo={true} subTitle='Categories of assets that define their characteristics and management within the platform.' />
      );
    }
  }, [isMounted, setComponent]);

  useEffect(() => {
    fetchAssetTypes();
  }, []);


  return (
    <>
      <AdminPermissionGuard>
        <Box
          sx={theme => ({
            borderBottom: '1px solid',
            borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
            mb: 2,
            marginLeft: 2,
          })}
        >
          <Tabs
            indicatorColor='primary'
            scrollButtons='auto'
            textColor='primary'
            value={currentTab}
            variant='scrollable'
            sx={{
              minHeight: '36px',
            }}
          >
            {tabs.map(tab => (
              <Tab
                onClick={() => {
                  router.push(tab.href);
                }}
                key={tab.value}
                label={tab.label}
                value={tab.value}
                sx={{
                  minHeight: '36px',
                  paddingTop: 0,
                  paddingBottom: 1,
                }}
              />
            ))}
          </Tabs>
        </Box>
        <Card
          sx={{
            minHeight: 'calc(100dvh - 158px)',
            position: 'relative',
            mx: { xs: 1, sm: 2 },
          }}
        >
          <div style={{ height: 'calc(100dvh - 153px)' }}>
            <StyledDataGrid
              apiRef={apiRef}
              rows={filteredAssetTypes}
              columns={columns}
              density={density}
              onDensityChange={handleDensityChange}
              filterModel={filterModel}
              onFilterModelChange={handleFilterModelChange}
              sortModel={sortModel}
              onSortModelChange={handleSortModelChange}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={handleColumnVisibilityModelChange}
              sx={dataGridStylesListView}
              pagination={showPagination}
              loading={isLoading}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: {
                  sortModel: [{ field: 'createdAt', sort: 'desc' }],
                },
                pinnedColumns: {
                  left: ['__check__', 'typeName'],
                },
              }}
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: () =>
                  searchValue.trim() ? (
                    <CustomNoResultOverlay />
                  ) : (
                    <CustomNoRowsOverlay
                      text='No Asset Types have been created yet.'
                      description='Use the + Create button to create the first type in the system.'
                    />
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
                  loadingState: isLoading,
                  showCreateButton: true,
                  buttonText: 'Create',
                  singleButtonIcon: faPlus,
                  onCreateButtonClick: () => {
                    resetForm();
                    setCreateDrawer(true);
                  },
                  RowSelectionModel: rowSelectionModel,
                  showCustomMenuButton: selectedRows.length > 0,
                  onTrashButtonClick: () => {
                    if (selectedRows.length === 1) {
                      const assetType = assetTypes.find(at => at.id === selectedRows[0]);
                      if (assetType) {
                        openDeleteDialog(assetType);
                      }
                    } else if (selectedRows.length > 1) {
                      setDeleteDialogData({
                        id: 'bulk',
                        name: `${selectedRows.length} Asset Types`,
                      });
                      setDialogOpen(true);
                    }
                  },
                  showEllipsisButton: false,
                  showEllipsisMenuButton: false,
                  showSearchBar: true,
                  searchPlaceholder: 'Search',
                  enableRealTimeFiltering: false,
                  onSearchSubmit: (searchValue: string) => {
                    handleSearchFilter(searchValue);
                  },
                  showExportButton: true,
                  onExportButtonClick: handleExportButtonClick,
                  exportButtonText: 'Export',
                  exportButtonIcon: faDownload,
                  exportMenuItems: [
                    {
                      label: 'Export',
                      icon: faDownload,
                      onClick: () => {
                        handleExport('Excel');
                        handleExportMenuClose();
                      },
                    },
                    {
                      label: 'Print',
                      icon: faArrowsRotate,
                      onClick: () => {
                        handleExport('Print');
                        handleExportMenuClose();
                      },
                    },
                  ],
                },
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                      display: 'none',
                    },
                  },
                },
              }}
              pageSizeOptions={[25, 50, 100]}
              checkboxSelection
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              disableVirtualization
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
                setSelectedRows(newRowSelectionModel as string[]);
                setRowSelectionModel(newRowSelectionModel.length > 0);
              }}
              getRowId={(row: any) => row.id}
            />
          </div>
        </Card>
        <Menu
          id='project-menu'
          anchorEl={anchorProjectBtn}
          open={openProjectBtn}
          onClose={() => {
            handleClose();
          }}
          MenuListProps={{
            'aria-labelledby': 'project-menu',
          }}
        >
          <MenuItem
            onClick={() => {
              if (selectedRowId) {
                const assetType = assetTypes.find(at => at.id === selectedRowId);
                if (assetType) {
                  openEditDrawer(assetType);
                }
              }
              handleClose();
            }}
          >
            <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
            Edit
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (selectedRowId) {
                const assetType = assetTypes.find(at => at.id === selectedRowId);
                if (assetType) {
                  openDeleteDialog(assetType);
                }
              }
              handleClose();
            }}
            sx={{ color: 'error.main' }}
          >
            <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
            Delete
          </MenuItem>
        </Menu>
        <CustomDialog
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
          icon={faTrash}
          iconBackgroundColor='#FF1100'
          title={deleteDialogData?.id === 'bulk' ? 'Delete Asset Types' : 'Delete Asset Type'}
          content={
            deleteDialogData?.id === 'bulk'
              ? `Are you sure you want to delete these types?`
              : `Are you sure you want to delete this type?`
          }
          button1Text={'Cancel'}
          button2Text={'Delete'}
          Button1={() => {
            setDialogOpen(false);
            setDeleteDialogData(null);
          }}
          Button2={() => {
            if (deleteDialogData) {
              if (deleteDialogData.id === 'bulk') {
                handleBulkDelete();
              } else {
                handleDeleteAssetType(deleteDialogData.id);
              }
            }
          }}
        />

        <CustomDrawer
          isOpen={createDrawer}
          onClose={() => {
            setCreateDrawer(false);
            resetForm();
          }}
          title={'Asset Types'}
          subTitle={'Create Type'}
          drawerWidth={'50vw'}
          actionButton={
            <>
              <Button
                onClick={() => {
                  setCreateDrawer(false);
                  resetForm();
                }}
                variant='text'
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleCreateAssetType} 
                color='primary' 
                variant='contained' 
                disabled={
                  !typeName.trim() || 
                  !!typeNameError || 
                  isCreating ||
                  (!!prefix && !isValidPrefix(prefix))
                }
              >
                {isCreating ? 'Creating...' : 'Create'}
              </Button>
            </>
          }
          content={
            <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
              <Stack p={'2px'}>
                <Table
                  className='editable-tasks-drawer noRowBorders standardPadding'
                  sx={{
                    minWidth: { xs: 'auto', sm: 700 },
                    '& .MuiTableCell-body:first-child': {
                      width: { xs: 'auto', sm: '226px' },
                      color: 'text.secondary',
                    },
                  }}
                >
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <Typography>Create From</Typography>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={createFromValue}
                          onChange={e => setCreateFromValue(e.target.value as string)}
                          fullWidth
                          sx={{
                            '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#E5E7EB',
                            },
                          }}
                        >
                          <MenuItem
                            value='emptyform'
                            disabled
                            sx={{
                              color: 'text.secondary',
                            }}
                          >
                            Select Type
                          </MenuItem>
                          <MenuItem value='createnew'>
                            <Stack direction='row' alignItems='center' spacing={1}>
                              <Typography>Create New Type</Typography>
                            </Stack>
                          </MenuItem>
                          {assetTypes.map(type => (
                            <MenuItem key={type.id} value={type.id}>
                              <Stack direction='row' alignItems='center' spacing={1}>
                                <Typography>{type.typeName}</Typography>
                              </Stack>
                            </MenuItem>
                          ))}
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <Typography>
                          Type <sup className='required-asterisk'>*</sup>
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <TextField
                          type='text'
                          placeholder='Type Name'
                          value={typeName}
                          onChange={e => {
                            setTypeName(e.target.value);
                            validateTypeName(e.target.value);
                          }}
                          inputProps={{
                            maxLength: 50,
                          }}
                          error={!!typeNameError}
                          helperText={typeNameError}
                          fullWidth
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiFormLabel-asterisk': {
                              color: 'error.main',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden',
                            },
                            '& .MuiFilledInput-input': {
                              paddingTop: '16px !important',
                              paddingBottom: '14px !important',
                            },
                            mb: 1,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Description</TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          placeholder='Add Description'
                          className='no-label-textarea-field'
                          value={description}
                          onChange={e => {
                            setDescription(e.target.value);
                          }}
                          inputProps={{
                            maxLength: maxDescriptionLength,
                          }}
                          multiline={true}
                          rows={3}
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiFormLabel-asterisk': {
                              color: 'error.main',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden',
                            },
                          }}
                        />
                        <div
                          style={{
                            textAlign: 'right',
                            margin: '5px 10px -10px auto',
                            fontSize: '0.75em',
                            fontWeight: 300,
                          }}
                        >{`${description.length}/${maxDescriptionLength}`}</div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Prefix</TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          placeholder='Custom prefix for Asset IDs, auto-generated if not provided'
                          value={prefix}
                          onChange={e => {
                            // Convert input to uppercase and filter to only allow capital letters, numbers, and hyphens
                            const upperValue = e.target.value.toUpperCase();
                            // Filter out any characters that don't match the regex pattern
                            const filteredValue = upperValue.replace(/[^A-Z0-9-]/g, '');
                            setPrefix(filteredValue.slice(0, 5));
                          }}
                          inputProps={{
                            maxLength: 5,
                          }}
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden',
                            },
                            '& .MuiFilledInput-input': {
                              paddingTop: '16px !important',
                              paddingBottom: '14px !important',
                              textTransform: 'uppercase',
                            },
                            '& input::placeholder': {
                              textTransform: 'none',
                            },
                            mb: 1,
                          }}
                        />
                        <div
                          style={{
                            textAlign: 'right',
                            margin: '5px 10px -10px auto',
                            fontSize: '0.75em',
                            fontWeight: 300,
                          }}
                        >{`${prefix.length}/5`}</div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Stack>
            </Scrollbar>
          }
        />

        {/* Edit Drawer */}
        <CustomDrawer
          isOpen={editDrawer}
          onClose={() => {
            setEditDrawer(false);
            resetForm();
          }}
          title={'Asset Types'}
          subTitle={'Edit Type'}
          drawerWidth={'50vw'}
          actionButton={
            <>
              <Button
                onClick={() => {
                  setEditDrawer(false);
                  resetForm();
                }}
                variant='text'
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button onClick={handleUpdateAssetType} color='primary' variant='contained' disabled={!typeName.trim() || !!typeNameError || isUpdating}>
                {isUpdating ? 'Updating...' : 'Update'}
              </Button>
            </>
          }
          content={
            <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
              <Stack p={'2px'}>
                <Table
                  className='editable-tasks-drawer noRowBorders standardPadding'
                  sx={{
                    minWidth: { xs: 'auto', sm: 700 },
                    '& .MuiTableCell-body:first-child': {
                      width: { xs: 'auto', sm: '226px' },
                      color: 'text.secondary',
                    },
                  }}
                >
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <Typography>
                          Type <sup className='required-asterisk'>*</sup>
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <TextField
                          type='text'
                          placeholder='Type Name'
                          value={typeName}
                          onChange={e => {
                            setTypeName(e.target.value);
                            validateTypeName(e.target.value);
                          }}
                          inputProps={{
                            maxLength: 50,
                          }}
                          error={!!typeNameError}
                          helperText={typeNameError}
                          fullWidth
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiFormLabel-asterisk': {
                              color: 'error.main',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden',
                            },
                            '& .MuiFilledInput-input': {
                              paddingTop: '16px !important',
                              paddingBottom: '14px !important',
                            },
                            mb: 1,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Description</TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          placeholder='Add Description'
                          className='no-label-textarea-field'
                          value={description}
                          onChange={e => {
                            setDescription(e.target.value);
                          }}
                          inputProps={{
                            maxLength: maxDescriptionLength,
                          }}
                          multiline={true}
                          rows={3}
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiFormLabel-asterisk': {
                              color: 'error.main',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden',
                            },
                          }}
                        />
                        <div
                          style={{
                            textAlign: 'right',
                            margin: '5px 10px -10px auto',
                            fontSize: '0.75em',
                            fontWeight: 300,
                          }}
                        >{`${description.length}/${maxDescriptionLength}`}</div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Prefix</TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          placeholder='Prefix (read-only in edit mode)'
                          value={prefix}
                          disabled={true}
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden',
                            },
                            '& .MuiFilledInput-input': {
                              paddingTop: '16px !important',
                              paddingBottom: '14px !important',
                              textTransform: 'uppercase',
                            },
                            '& input::placeholder': {
                              textTransform: 'none',
                            },
                            mb: 1,
                          }}
                        />
                        <div
                          style={{
                            textAlign: 'right',
                            margin: '5px 10px -10px auto',
                            fontSize: '0.75em',
                            fontWeight: 300,
                            color: 'text.secondary',
                          }}
                        >{`${prefix.length}/5 (Immutable)`}</div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Stack>
            </Scrollbar>
          }
        />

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
              handleExport('Excel');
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
            <FontAwesomeIcon icon={faArrowsRotate} style={{ marginRight: '8px' }} />
            Print
          </MenuItem>
        </Menu>
      </AdminPermissionGuard>
    </>
  );
};

export default Page;
