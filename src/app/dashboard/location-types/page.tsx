'use client';

import React, { ElementRef, useEffect, useState } from 'react';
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
  FormControlLabel,
  Switch,
  OutlinedInput,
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
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  StyledGridOverlay,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { paths } from 'src/paths';
import { locationsApi } from 'src/app/api/locations';
import { LocationType, CreateLocationTypeRequest, UpdateLocationTypeRequest, AddCategoryRequest } from 'src/types/location-types';
import { AdminPermissionGuard } from '@/components/guards/admin-permission-guard';
import { formatLastModifiedDate, formatTimestampForExport } from '@/lib/utils/helpers';
import { createExcelPreProcess, createExcelPostProcess } from '@/lib/utils/excel-export-helpers';
import { AvatarBackgroundColor, getLighterColorByIndex, getColorByIndex } from '@/custom-components/avatar-background-color/avatarBgColor';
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
  const [locationTypes, setLocationTypes] = useState<LocationType[]>([]);
  const [filteredLocationTypes, setFilteredLocationTypes] = useState<LocationType[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchValue, setSearchValue] = useState('');
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [deleteDialogData, setDeleteDialogData] = React.useState<{
    id: string;
    name: string;
    hasLocations: boolean;
  } | null>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [selectedRowId, setSelectedRowId] = React.useState<string | null>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const [editDrawer, setEditDrawer] = React.useState(false);
  const [editingLocationType, setEditingLocationType] = React.useState<LocationType | null>(null);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  // Form state
  const [typeName, setTypeName] = useState<string>('');
  const [isDescriptionValue, setDescriptionValue] = useState<string>('');
  const [isMaxLength, setMaxLength] = useState<number>(500);
  const [typeNameError, setTypeNameError] = useState<string>('');
  const [existingCategories, setExistingCategories] = useState<{ id: string; name: string; isDefault: boolean }[]>([]);
  const [newCategories, setNewCategories] = useState<string[]>([]);
  const [categoriesToDelete, setCategoriesToDelete] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState<string>('');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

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
  } = usePersistentDataGridState(DataGridId.LocationTypesList, {});

  // API Functions
  const fetchLocationTypes = async () => {
    try {
      setIsLoading(true);
      const data = await locationsApi.getAllLocationTypes();
      setLocationTypes(data);
      setFilteredLocationTypes(data);
    } catch (error) {
      console.error('Error fetching location types:', error);
      showSnackbar('error', 'Failed to fetch location types');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle search filtering
  const handleSearchFilter = (searchTerm: string) => {
    setSearchValue(searchTerm);

    if (!searchTerm.trim()) {
      // If search is empty, show all location types
      setFilteredLocationTypes(locationTypes);
    } else {
      // Filter by Type column (name field)
      const filtered = locationTypes.filter(locationType => locationType.name.toLowerCase().includes(searchTerm.toLowerCase()));
      setFilteredLocationTypes(filtered);
    }
  };

  const handleCreateLocationType = async () => {
    try {
      // Validate type name
      if (!validateTypeName(typeName)) {
        if (!typeName.trim()) {
          showSnackbar('error', 'Type name is required');
        }
        return;
      }

      setIsCreating(true);

      const request: CreateLocationTypeRequest = {
        name: typeName.trim(),
        description: isDescriptionValue.trim() || undefined,
      };

      const createResponse = await locationsApi.createLocationType(request);

      // Add new categories if categories exist
      if (newCategories.length > 0) {
        const categoryPromises = newCategories.map(categoryName =>
          locationsApi.addCategoryToLocationType(createResponse.id, {
            name: categoryName,
            description: undefined,
          })
        );

        await Promise.all(categoryPromises);
      }
      // await fetchLocationTypes();

      // Route to the created type configuration
      const categoryId = createResponse.defaultCategoryId;

      if (categoryId) {
        router.push(`/dashboard/location-types/location-field-setup/${createResponse.id}/${createResponse.name}/${categoryId}`);
      } else {
        // If no default category exists, route without category ID (let the target page handle it)
        router.push(`/dashboard/location-types/location-field-setup/${createResponse.id}/${createResponse.name}`);
      }

      showSnackbar('success', 'Location Type created successfully');
      setCreateDrawer(false);
      resetForm();
    } catch (error) {
      console.error('Error creating location type:', error);
      showSnackbar('error', 'Unable to create the location type. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateLocationType = async () => {
    try {
      if (!editingLocationType) {
        showSnackbar('error', 'No location type selected for editing');
        return;
      }

      // Validate type name
      if (!validateTypeName(typeName)) {
        if (!typeName.trim()) {
          showSnackbar('error', 'Type name is required');
        }
        return;
      }

      setIsUpdating(true);

      const request: UpdateLocationTypeRequest = {
        id: editingLocationType.id,
        name: typeName.trim(),
        description: isDescriptionValue.trim() || undefined,
      };

      await locationsApi.updateLocationType(editingLocationType.id, request);

      // Handle category deletions first (only non-default categories)
      if (categoriesToDelete.length > 0) {
        // Filter out default categories from deletion
        const nonDefaultCategoriesToDelete = categoriesToDelete.filter(categoryId => {
          const category = editingLocationType.categories.find(cat => cat.id === categoryId);
          return category && !category.isDefault;
        });

        if (nonDefaultCategoriesToDelete.length > 0) {
          const deletePromises = nonDefaultCategoriesToDelete.map(categoryId => locationsApi.deleteLocationCategory(categoryId));
          await Promise.all(deletePromises);
        }
      }

      // Handle new category additions
      if (newCategories.length > 0) {
        const addPromises = newCategories.map(categoryName =>
          locationsApi.addCategoryToLocationType(editingLocationType.id, {
            name: categoryName,
            description: undefined,
          })
        );
        await Promise.all(addPromises);
      }

      showSnackbar('success', 'Location Type updated successfully');
      setEditDrawer(false);
      resetForm();
      await fetchLocationTypes();
    } catch (error) {
      console.error('Error updating location type:', error);
      showSnackbar('error', 'Failed to update location type');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteLocationType = async (id: string) => {
    try {
      await locationsApi.deleteLocationType(id);
      showSnackbar('success', 'Location Type deleted successfully');
      setDialogOpen(false);
      setDeleteDialogData(null);
      await fetchLocationTypes();
    } catch (error) {
      console.error('Error deleting location type:', error);
      showSnackbar('error', 'Failed to delete location type');
    }
  };

  const handleBulkDelete = async () => {
    try {
      const deletePromises = selectedRows.map(id => locationsApi.deleteLocationType(id));
      await Promise.all(deletePromises);

      const message = selectedRows.length === 1 ? 'Location Type deleted successfully' : 'Location Types deleted successfully';

      showSnackbar('success', message);
      setSelectedRows([]);
      setDialogOpen(false);
      setDeleteDialogData(null);
      await fetchLocationTypes();
    } catch (error) {
      console.error('Error deleting location types:', error);
      showSnackbar('error', 'Failed to delete location types');
    }
  };

  const resetForm = () => {
    setTypeName('');
    setDescriptionValue('');
    setTypeNameError('');
    setExistingCategories([]);
    setNewCategories([]);
    setCategoriesToDelete([]);
    setNewCategory('');
    setEditingLocationType(null);
  };

  const validateTypeName = (name: string) => {
    const trimmedName = name.trim();

    // Check if name is empty
    if (!trimmedName) {
      setTypeNameError('');
      return false;
    }

    // Check if name exceeds 50 characters
    if (trimmedName.length > 50) {
      setTypeNameError('Type name must not exceed 50 characters');
      return false;
    }

    // Check for duplicates (excluding the current editing type)
    const isDuplicate = locationTypes.some(
      locationType => locationType.name.toLowerCase() === trimmedName.toLowerCase() && locationType.id !== editingLocationType?.id
    );

    if (isDuplicate) {
      setTypeNameError('Location Type already exists. Please use another.');
      return false;
    }

    setTypeNameError('');
    return true;
  };

  const openEditDrawer = (locationType: LocationType) => {
    setEditingLocationType(locationType);
    setTypeName(locationType.name);
    setDescriptionValue(locationType.description || '');

    // Show all categories (including default) in existing categories
    setExistingCategories(
      locationType.categories.map(cat => ({
        id: cat.id || '',
        name: cat.name || '',
        isDefault: cat.isDefault ?? false,
      }))
    );
    setNewCategories([]);
    setCategoriesToDelete([]);

    setEditDrawer(true);
  };

  const openDeleteDialog = (locationType: LocationType) => {
    // For now, we'll assume no locations are created against the type
    // In a real implementation, you'd check this via an API call
    setDeleteDialogData({
      id: locationType.id,
      name: locationType.name,
      hasLocations: false, // This should be determined by checking if locations exist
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

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      const categoryName = newCategory.trim();

      // Check if category already exists in existing categories
      const existsInExisting = existingCategories.some(cat => cat.name === categoryName);
      // Check if category already exists in new categories
      const existsInNew = newCategories.includes(categoryName);

      if (!existsInExisting && !existsInNew) {
        setNewCategories([...newCategories, categoryName]);
        setNewCategory('');
      } else {
        showSnackbar('error', 'Category already exists');
      }
    }
  };

  const handleRemoveExistingCategory = (categoryId: string, categoryName: string) => {
    // Check if this is a default category - don't allow deletion
    const category = existingCategories.find(cat => cat.id === categoryId);
    if (category?.isDefault) {
      showSnackbar('error', 'Default category cannot be deleted');
      return;
    }

    // Add to deletion list
    setCategoriesToDelete([...categoriesToDelete, categoryId]);
    // Remove from existing categories
    setExistingCategories(existingCategories.filter(cat => cat.id !== categoryId));
  };

  const handleRemoveNewCategory = (categoryToRemove: string) => {
    setNewCategories(newCategories.filter(category => category !== categoryToRemove));
  };

  const handleRestoreCategory = (categoryId: string, categoryName: string) => {
    // Find the original category to get the correct isDefault value
    const originalCategory = editingLocationType?.categories.find(cat => cat.id === categoryId);
    if (!originalCategory) return;

    // Remove from deletion list
    setCategoriesToDelete(categoriesToDelete.filter(id => id !== categoryId));
    // Add back to existing categories with correct isDefault value
    const categoryToRestore = {
      id: categoryId,
      name: categoryName,
      isDefault: originalCategory.isDefault ?? false,
    };
    setExistingCategories([...existingCategories, categoryToRestore]);
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleAddCategory();
    }
  };

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);

  // Excel export helpers
  const exceljsPreProcess = createExcelPreProcess('Location Types');
  const exceljsPostProcess = createExcelPostProcess();

  // Export functionality
  const handleExport = async (format: 'CSV' | 'Excel' | 'Print' = 'CSV') => {
    try {
      // Generate filename with timestamp
      const timestamp = formatTimestampForExport();
      const fileName = `Location Types - ${timestamp}`;

      const exportFields = ['name', 'description', 'createdByName', 'createdAt'];

      // Export based on selected format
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
        showSnackbar('success', 'Location Types list exported successfully');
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
        showSnackbar('success', 'Location Types list exported successfully');
      }
    } catch (error) {
      console.error(`Error exporting ${format} file:`, error);
      showSnackbar('error', `Failed to export ${format} file`);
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
  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Type',
      minWidth: 240,
      flex: 0.4,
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
                href={`/dashboard/location-types/location-field-setup/${params.row?.id}/${params.row?.name}/${params.row?.categories[0]?.id}`}
              >
                {params.value}
              </Link>
              {/* {params.row.categories?.some((cat: any) => cat.isDefault) && (
                <Chip
                  sx={{
                    backgroundColor: 'primary.light',
                    width: 'auto',
                    ml: 1,
                    height: '24px',
                    color: 'primary.main',
                  }}
                  label="Default"
                />
              )} */}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'description',
      headerName: 'Description',
      minWidth: 360,
      flex: 0.6,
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
      field: 'createdByName',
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
                    backgroundColor: avatarBackgroundColors.find(color => color.id === params.value)?.color || '#FFFFFF',
                  }}
                  {...stringAvatar(params.value || '--')}
                />
                {params.value || '--'}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Last Modified',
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
                Last Modified
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        // Use raw date from row, not params.value (which is formatted by valueGetter)
        const dateValue = params.row?.updatedAt || params.row?.createdAt || '';
        const updatedByFullName = params.row?.updatedByName || params.row?.createdByName || '';

        return (
          <>
            {loading ? (
              <Skeleton width={170} />
            ) : (
              <Box>
                <Stack direction='row' gap={1} alignItems='center'>
                  {updatedByFullName && (
                    <Avatar
                      sx={{
                        width: '25px',
                        height: '25px',
                        fontSize: '12px',
                        backgroundColor: avatarBackgroundColors.find(color => color.id === updatedByFullName)?.color || '#FFFFFF',
                      }}
                      {...stringAvatar(updatedByFullName || '--')}
                    />
                  )}
                  <Typography variant='body2' color='text.secondary'>
                    {updatedByFullName && dateValue
                      ? `${updatedByFullName} | ${formatLastModifiedDate(dateValue)}`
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
      /* renderCell: (params: any) => (
        <>
          {isLoading ? (
            <Skeleton width={170} />
          ) : (
            <Typography variant='body2' color='text.secondary'>
              {new Date(params.value).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Typography>
          )}
        </>
      ), */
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
  const showPagination = locationTypes.length >= 100; // Determine if pagination should be shown

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo title='Location Types' showProjectInfo={true} subTitle='Fundamental infrastructure components configured and managed within the platform' />
      );
    }
  }, [isMounted, setComponent]);

  useEffect(() => {
    fetchLocationTypes();
  }, []);

  useEffect(() => {
    const initialColors = locationTypes.map((row, index) => ({
      id: row.createdByName || '',
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, [locationTypes]);

  // Set default sort model when state is loaded and no sort model exists
  useEffect(() => {
    if (isStateLoaded && sortModel.length === 0) {
      handleSortModelChange([{ field: 'createdAt', sort: 'desc' }]);
    }
  }, [isStateLoaded, sortModel.length, handleSortModelChange]);

  return (
    <>
      <AdminPermissionGuard>
        <Box
          sx={theme => ({
            borderBottom: '1px solid',
            borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
            marginTop: '8px',
          })}
        ></Box>
        <Card
          sx={{
            mt: 2,
            minHeight: 'calc(100dvh - 134px)',
            position: 'relative',
            mx: { xs: 1, sm: 2 },
          }}
        >
          <div style={{ height: 'calc(100dvh - 118px)' }}>
            <StyledDataGrid
              apiRef={apiRef}
              rows={filteredLocationTypes}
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
                  left: ['__check__', 'name'],
                },
              }}
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: () =>
                  searchValue.trim() ? (
                    <CustomNoResultOverlay />
                  ) : (
                    <CustomNoRowsOverlay
                      text='No Location Types have been created yet.'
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
                      const locationType = locationTypes.find(lt => lt.id === selectedRows[0]);
                      if (locationType) {
                        openDeleteDialog(locationType);
                      }
                    } else if (selectedRows.length > 1) {
                      // For multiple selections, show bulk delete confirmation
                      setDeleteDialogData({
                        id: 'bulk',
                        name: `${selectedRows.length} Location Types`,
                        hasLocations: false,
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
                    // Handle custom search filtering by Type column
                    handleSearchFilter(searchValue);
                  },
                  showExportButton: true,
                  onExportButtonClick: handleExportButtonClick,
                  exportButtonText: 'Export',
                  exportButtonIcon: faDownload,
                  csvOptions: {
                    fileName: 'Location_Types_Export',
                    delimiter: ',',
                    utf8WithBom: true,
                  },
                  printOptions: {
                    allColumns: false,
                    fields: ['name', 'description', 'createdByName', 'createdAt'],
                  },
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
                const locationType = locationTypes.find(lt => lt.id === selectedRowId);
                if (locationType) {
                  openEditDrawer(locationType);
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
                const locationType = locationTypes.find(lt => lt.id === selectedRowId);
                if (locationType) {
                  openDeleteDialog(locationType);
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
          title={deleteDialogData?.hasLocations ? 'Cannot Delete Location Type' : 'Delete Location Type'}
          content={
            deleteDialogData?.hasLocations
              ? `This location type cannot be deleted because it has active locations created against it.`
              : deleteDialogData?.id === 'bulk'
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
            if (deleteDialogData && !deleteDialogData.hasLocations) {
              if (deleteDialogData.id === 'bulk') {
                // Handle bulk deletion
                handleBulkDelete();
              } else {
                // Handle single deletion
                handleDeleteLocationType(deleteDialogData.id);
              }
            } else {
              setDialogOpen(false);
              setDeleteDialogData(null);
            }
          }}
        />

        <CustomDrawer
          isOpen={createDrawer}
          onClose={() => {
            setCreateDrawer(false);
            resetForm();
          }}
          title={'Location Types'}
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
              <Button onClick={handleCreateLocationType} color='primary' variant='contained' disabled={!typeName.trim() || !!typeNameError || isCreating}>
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
                        Type <sup className='required-asterisk'>*</sup>
                      </TableCell>
                      <TableCell>
                        <TextField
                          type='text'
                          placeholder='Type Name'
                          fullWidth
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
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiFormLabel-asterisk': {
                              color: 'error.main',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden', // Prevent scrollbar from appearing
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
                          value={isDescriptionValue}
                          onChange={e => {
                            setDescriptionValue(e.target.value);
                          }}
                          inputProps={{
                            maxLength: isMaxLength,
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
                              overflow: 'hidden', // Prevent scrollbar from appearing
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
                        >{`${isDescriptionValue.length}/${isMaxLength}`}</div>
                      </TableCell>
                    </TableRow>
                    {/* Categories field commented out
                    <TableRow>
                      <TableCell sx={{ verticalAlign: 'top !important' }}>
                        <Typography sx={{ paddingTop: '6px' }}>Categories</Typography>
                      </TableCell>
                      <TableCell>
                        <Stack spacing={2}>
                          {
                            <>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <TextField
                                  placeholder="Enter category name"
                                  value={newCategory}
                                  onChange={e => setNewCategory(e.target.value)}
                                  onKeyPress={handleKeyPress}
                                  size="small"
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                    '& .MuiFormLabel-asterisk': {
                                      color: 'error.main',
                                    },
                                    '& .MuiInputBase-root': {
                                      overflow: 'hidden', // Prevent scrollbar from appearing
                                    },
                                    '& .MuiFilledInput-input': {
                                      paddingTop: '16px !important',
                                      paddingBottom: '14px !important',
                                    },
                                  }}
                                />
                                <Button variant="contained" color="primary" onClick={handleAddCategory}
                                        disabled={!newCategory.trim()}>
                                  Add
                                </Button>
                              </Stack>

                              {(newCategories.length > 0 || existingCategories.length > 0) && (
                                <Stack spacing={2}>
                                  {existingCategories.length > 0 && (
                                    <Stack spacing={1}>
                                      <Typography variant="body2" color="text.secondary">
                                        Existing Categories:
                                      </Typography>
                                      <Stack direction="row" spacing={1} flexWrap="wrap">
                                        {existingCategories.map(category => (
                                          <Chip
                                            key={category.id}
                                            label={category.name}
                                            onDelete={category.isDefault ? undefined : () => handleRemoveExistingCategory(category.id, category.name)}
                                            color={category.isDefault ? 'default' : 'primary'}
                                            variant="outlined"
                                            size="small"
                                            sx={{
                                              ...(category.isDefault && {
                                                backgroundColor: 'grey.100',
                                                color: 'text.secondary',
                                                '& .MuiChip-deleteIcon': {
                                                  display: 'none',
                                                },
                                              }),
                                            }}
                                          />
                                        ))}
                                      </Stack>
                                    </Stack>
                                  )}

                                  {newCategories.length > 0 && (
                                    <Stack spacing={1}>
                                      <Typography variant="body2" color="text.secondary">
                                        New Categories:
                                      </Typography>
                                      <Stack direction="row" spacing={1} flexWrap="wrap">
                                        {newCategories.map((category, index) => (
                                          <Chip
                                            key={`new-${index}`}
                                            label={category}
                                            onDelete={() => handleRemoveNewCategory(category)}
                                            color="success"
                                            variant="outlined"
                                            size="small"
                                          />
                                        ))}
                                      </Stack>
                                    </Stack>
                                  )}

                                  {categoriesToDelete.length > 0 && (
                                    <Stack spacing={1}>
                                      <Typography variant="body2" color="error.main">
                                        Categories to be deleted:
                                      </Typography>
                                      <Stack direction="row" spacing={1} flexWrap="wrap">
                                        {categoriesToDelete.map(categoryId => {
                                          // Find the category name from the original data
                                          const categoryName = editingLocationType?.categories.find(cat => cat.id === categoryId)?.name || 'Unknown';
                                          return (
                                            <Chip
                                              key={`delete-${categoryId}`}
                                              label={categoryName}
                                              onDelete={() => handleRestoreCategory(categoryId, categoryName)}
                                              color="error"
                                              variant="outlined"
                                              size="small"
                                            />
                                          );
                                        })}
                                      </Stack>
                                    </Stack>
                                  )}
                                </Stack>
                              )}
                            </>
                          }
                        </Stack>
                      </TableCell>
                    </TableRow>
                    */}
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
          title={'Location Types'}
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
              <Button onClick={handleUpdateLocationType} color='primary' variant='contained' disabled={!typeName.trim() || !!typeNameError || isUpdating}>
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
                        Type <sup className='required-asterisk'>*</sup>
                      </TableCell>
                      <TableCell>
                        <TextField
                          type='text'
                          placeholder='Type Name'
                          fullWidth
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
                          value={isDescriptionValue}
                          onChange={e => {
                            setDescriptionValue(e.target.value);
                          }}
                          inputProps={{
                            maxLength: isMaxLength,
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
                        >{`${isDescriptionValue.length}/${isMaxLength}`}</div>
                      </TableCell>
                    </TableRow>
                    {/* Categories field commented out
                    <TableRow>
                      <TableCell sx={{ verticalAlign: 'top !important' }}>
                        <Typography sx={{ paddingTop: '6px' }}>Categories</Typography>
                      </TableCell>
                      <TableCell>
                        <Stack spacing={2}>
                          {
                            <>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <TextField
                                  placeholder="Enter category name"
                                  value={newCategory}
                                  onChange={e => setNewCategory(e.target.value)}
                                  onKeyPress={handleKeyPress}
                                  size="small"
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
                                  }}
                                />
                                <Button variant="contained" color="primary" onClick={handleAddCategory}
                                        disabled={!newCategory.trim()}>
                                  Add
                                </Button>
                              </Stack>

                              {(newCategories.length > 0 || existingCategories.length > 0) && (
                                <Stack spacing={2}>
                                  {existingCategories.length > 0 && (
                                    <Stack spacing={1}>
                                      <Typography variant="body2" color="text.secondary">
                                        Existing Categories:
                                      </Typography>
                                      <Stack direction="row" spacing={1} flexWrap="wrap">
                                        {existingCategories.map(category => (
                                          <Chip
                                            key={category.id}
                                            label={category.name}
                                            onDelete={category.isDefault ? undefined : () => handleRemoveExistingCategory(category.id, category.name)}
                                            color={category.isDefault ? 'default' : 'primary'}
                                            variant="outlined"
                                            size="small"
                                            sx={{
                                              ...(category.isDefault && {
                                                backgroundColor: 'grey.100',
                                                color: 'text.secondary',
                                                '& .MuiChip-deleteIcon': {
                                                  display: 'none',
                                                },
                                              }),
                                            }}
                                          />
                                        ))}
                                      </Stack>
                                    </Stack>
                                  )}

                                  {newCategories.length > 0 && (
                                    <Stack spacing={1}>
                                      <Typography variant="body2" color="text.secondary">
                                        New Categories:
                                      </Typography>
                                      <Stack direction="row" spacing={1} flexWrap="wrap">
                                        {newCategories.map((category, index) => (
                                          <Chip
                                            key={`new-${index}`}
                                            label={category}
                                            onDelete={() => handleRemoveNewCategory(category)}
                                            color="success"
                                            variant="outlined"
                                            size="small"
                                          />
                                        ))}
                                      </Stack>
                                    </Stack>
                                  )}

                                  {categoriesToDelete.length > 0 && (
                                    <Stack spacing={1}>
                                      <Typography variant="body2" color="error.main">
                                        Categories to be deleted:
                                      </Typography>
                                      <Stack direction="row" spacing={1} flexWrap="wrap">
                                        {categoriesToDelete.map(categoryId => {
                                          // Find the category name from the original data
                                          const categoryName = editingLocationType?.categories.find(cat => cat.id === categoryId)?.name || 'Unknown';
                                          return (
                                            <Chip
                                              key={`delete-${categoryId}`}
                                              label={categoryName}
                                              onDelete={() => handleRestoreCategory(categoryId, categoryName)}
                                              color="error"
                                              variant="outlined"
                                              size="small"
                                            />
                                          );
                                        })}
                                      </Stack>
                                    </Stack>
                                  )}
                                </Stack>
                              )}
                            </>
                          }
                        </Stack>
                      </TableCell>
                    </TableRow>
                    */}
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
