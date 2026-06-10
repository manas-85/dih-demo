'use client';

import React, { useEffect, useState } from 'react';
import { faEllipsisStrokeVertical, faPlus, faTrash, faArrowsRotate, faDownload } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Button,
  Card,
  Menu,
  MenuItem,
  Typography,
  IconButton,
  Avatar,
  Skeleton,
  Table,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  Autocomplete,
  Tabs,
  Tab,
} from '@mui/material';
import { Box, Stack } from '@mui/system';
import { useRouter } from 'next/navigation';
import { GridColDef, GridRowSelectionModel, GridDensity } from '@mui/x-data-grid-pro';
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
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import { BOM, BOMType } from '@/types/bom';
import { bomApi } from '@/app/api/assets/asset-types/bom';
import { getAvatarColorForUsername } from '@/lib/utils/avatar-utils';
import { formatLastModifiedDate, formatTimestampForExport } from '@/lib/utils/helpers';
import { createExcelPreProcess, createExcelPostProcess } from '@/lib/utils/excel-export-helpers';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const apiRef = useGridApiRef();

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

  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const router = useRouter();
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [typeName, setTypeName] = useState<string>('');
  const [formType, setFormType] = useState<'create' | 'edit'>('create');
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [descriptionValue, setDescriptionValue] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');
  const [exportAnchorEl, setExportAnchorEl] = React.useState<null | HTMLElement>(null);
  const openExportMenu = Boolean(exportAnchorEl);


  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: string | number) => {
    setAnchorProjectBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };
  
  const handleDialogClose = () => {
    setDialogOpen(false);
    setIsBulkDelete(false);
    setBomToDeleteId(null);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [bomList, setBomList] = React.useState<BOM[]>([]);
  const [filteredBomList, setFilteredBomList] = React.useState<BOM[]>([]);
  const [selectedBom, setSelectedBom] = React.useState<BOM | null>(null);
  const [bomToDeleteId, setBomToDeleteId] = React.useState<string | null>(null);
  const [isBulkDelete, setIsBulkDelete] = React.useState<boolean>(false);
  const [bomTypes, setBomTypes] = useState<BOMType[]>([]);
  const [selectedBomType, setSelectedBomType] = useState<BOMType | null>(null);
  const [editingBomId, setEditingBomId] = useState<string | null>(null);
  const [showPagination, setShowPagination] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [bomNameError, setBomNameError] = useState<string>('');

  // Density state management
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'comfortable').toLowerCase();
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Name',
      minWidth: 300,
      flex: 0.3,
      display: 'flex',
      hideable: false,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                NAME
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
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
              <Link href={paths.dashboard.assetTypes.bom.bomFlow.index.replace(':bomId', params.row.id).replace(':bomName', encodeURIComponent(params.value)).replace(':bomStatus', params.row.statusId.toString())}>{params.value}</Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      minWidth: 180,
      flex: 0.2,
      display: 'flex',
      hideable: false,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Type
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    },
    {
      field: 'description',
      headerName: 'Description',
      minWidth: 200,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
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
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <Box
              sx={{
                width: '100%',
                textOverflow: 'ellipses',
                overflow: 'hidden',
                whiteSpace: 'no-wrap',
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 160,
      flex: 0.2,
      display: 'flex',
      hideable: false,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                STATUS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <SeverityPill
                sx={
                  theme => ({
                    color: params.row.statusColor,
                    backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(params.row.statusColor, 0.2),
                    borderColor: params.row.statusColor,
                    borderStyle: 'solid',
                    borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                  })
                }
              >
                {params.value}
              </SeverityPill>
            )}
          </>
        );
      },
    },
    {
      field: 'createdBy',
      headerName: 'Created By',
      minWidth: 180,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                CREATED BY
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <Box>
              <Stack direction='row' gap={1} alignItems='center'>
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                    backgroundColor: getAvatarColorForUsername(params.value),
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
      field: 'lastModifiedAt',
      headerName: 'Last Modified',
      minWidth: 350,
      flex: 0.4,
      display: 'flex',
      valueGetter: (value: any, row: any) => {
        const dateValue = value || row?.createdAt;
        const lastModifiedBy = row?.lastModifiedBy || '';
        
        if (lastModifiedBy && dateValue) {
          return `${lastModifiedBy} | ${formatLastModifiedDate(dateValue)}`;
        } else if (dateValue) {
          return formatLastModifiedDate(dateValue);
        }
        return '--';
      },
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                LAST Modified
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        // Use raw date from row, not params.value (which is formatted by valueGetter)
        const dateValue = params.row?.lastModifiedAt || params.row?.createdAt;
        const lastModifiedBy = params.row?.lastModifiedBy || '';
        
        return (
          <>
            {loading ? (
              <Skeleton width={170} />
            ) : (
              <Stack direction='row' gap={1} alignItems='center'>
                {lastModifiedBy && (
                  <Avatar
                    sx={{
                      width: '25px',
                      height: '25px',
                      fontSize: '12px',
                      backgroundColor: getAvatarColorForUsername(lastModifiedBy || ''),
                    }}
                    {...stringAvatar(lastModifiedBy || '')}
                  />
                )}
                <Typography variant='body2' color='text.secondary'>
                  {lastModifiedBy && dateValue
                    ? `${lastModifiedBy} | ${formatLastModifiedDate(dateValue)}`
                    : dateValue
                    ? formatLastModifiedDate(dateValue)
                    : '--'}
                </Typography>
              </Stack>
            )}
          </>
        );
      },
    },
    {
      field: 'Action',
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
      renderCell: (params: any) => {
        const canShowActions = Boolean(params.row?.canEdit) || Boolean(params.row?.canDelete);
        const isBulkSelected = mainGridSelectedRows.length > 0;

        return (
          <>
            {loading ? (
              <Skeleton width={30} height={30} animation='wave' variant='rounded' />
            ) : (
              canShowActions && !isBulkSelected && (
                <IconButton
                  aria-label='project-menu'
                  sx={{ width: '34px' }}
                  onClick={e => {
                    handleProjectBtn(e, params.row.id);
                    setSelectedBom(params.row || null);
                  }}
                >
                  <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
                </IconButton>
              )
            )}
          </>
        );
      },
    },
  ];

  useEffect(() => {
    loadBomList();
  }, []);

  const loadBomList = async () => {
    try {
      setLoading(true);
      const bomList = await bomApi.getBOMs();
      setBomList(bomList);
      setFilteredBomList(bomList);
      setShowPagination(bomList.length >= 100); // Determine if pagination should be shown
    } catch (error: any) {
      showSnackbar('error', error?.error?.message || 'Failed to load BOM list');
      console.error('Error loading BOM list:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchFilter = (searchTerm: string) => {
    setSearchValue(searchTerm);

    if (!searchTerm.trim()) {
      setFilteredBomList(bomList);
      return;
    }

    const searchLower = searchTerm.toLowerCase();

    const filtered = bomList.filter(bom => {
      const name = (bom.name || '').toLowerCase();
      const description = (bom.description || '').toLowerCase();
      const type = (bom.type || '').toLowerCase();
      const createdBy = (bom.createdBy || '').toLowerCase();
      const status = (bom.status || '').toLowerCase();

      return (
        name.includes(searchLower) ||
        description.includes(searchLower) ||
        type.includes(searchLower) ||
        createdBy.includes(searchLower) ||
        status.includes(searchLower)
      );
    });

    setFilteredBomList(filtered);
  };

  const exceljsPreProcess = createExcelPreProcess('BOM List');
  const exceljsPostProcess = createExcelPostProcess();

  const handleExport = async (format: 'Excel' | 'Print' = 'Excel') => {
    try {
      const timestamp = formatTimestampForExport();
      const fileName = `BOM Export - ${timestamp}`;

      const exportFields = ['name', 'type', 'description', 'status', 'createdBy', 'lastModifiedAt'];

      if (format === 'Print') {
        apiRef.current.exportDataAsPrint({
          fileName,
          allColumns: false,
          fields: exportFields,
        });
        showSnackbar('success', 'Print preview opened successfully');
      } else if (format === 'Excel') {
        apiRef.current.exportDataAsExcel({
          fileName,
          includeHeaders: true,
          includeColumnGroupsHeaders: false,
          allColumns: false,
          fields: exportFields,
          exceljsPreProcess,
          exceljsPostProcess,
        });
        showSnackbar('success', 'BOM list exported successfully');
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

  const loadBomTypes = async () => {
    try {
      const bomTypes = await bomApi.getBOMTypes();
      setBomTypes(bomTypes);
    } catch (error: any) {
      showSnackbar('error', error?.error?.message || 'Failed to load BOM types');
      console.error('Error loading BOM types:', error);
    }
  };

  const handleAddBomType = async (newTypeValue: string): Promise<BOMType | null> => {
    try {
      const bomType = await bomApi.createBOMType({ name: newTypeValue });
      setBomTypes(prev => [...prev, bomType]);
      return bomType;
    } catch (error: any) {
      showSnackbar('error', error?.error?.message || 'Failed to add BOM type');
      console.error('Error adding BOM type:', error);
      return null;
    }
  };

  const checkBomNameUnique = (name: string): boolean => {
    if (!name.trim()) {
      setBomNameError('');
      return false;
    }

    if (name.length > 50) {
      setBomNameError('');
      return false;
    }

    // For edit mode, exclude the current BOM from duplicate check
    const existingBom = bomList.find(
      bom => bom.name.toLowerCase() === name.trim().toLowerCase() && bom.id !== editingBomId
    );

    if (existingBom) {
      setBomNameError('BOM already exists. Please enter a unique name.');
      return false;
    }

    setBomNameError('');
    return true;
  };

  const handleBomNameChange = (value: string) => {
    setTypeName(value);
    if (value.trim()) {
      checkBomNameUnique(value);
    } else {
      setBomNameError('');
    }
  };

  const isFormValid = (): boolean => {
    const isNameValid = typeName.trim().length > 0 && typeName.trim().length <= 50 && !bomNameError;
    const isTypeSelected = selectedBomType && selectedBomType.id;
    return isNameValid && Boolean(isTypeSelected);
  };

  const handleCreateBOM = async (bomName: string, bomTypeId: string, description: string) => {
    try {
      const response = await bomApi.createBOM({ name: bomName, assetBOMTypeId: bomTypeId, description: description });
      showSnackbar('success', 'BOM created successfully.');
      return response;
    } catch (error: any) {
      showSnackbar('error', error?.error?.message || 'Unable to create the BOM. Please try again.');
      console.error('Error creating BOM:', error);
    }
  };

  const handleBulkDelete = async () => {
    try {
      const selectedBoms = bomList.filter(bom => mainGridSelectedRows.includes(bom.id));
      const nonDraftBoms = selectedBoms.filter(bom => bom.status !== 'Draft');

      if (nonDraftBoms.length > 0) {
        showSnackbar('error', 'BOMs in Active status are tied to current Material Requests and cannot be deleted. Only Draft BOMs can be selected');
        return;
      }

      const draftBoms = selectedBoms.filter(bom => bom.status === 'Draft');
      if (draftBoms.length === 0) {
        showSnackbar('error', 'No Draft BOMs selected for deletion');
        return;
      }

      const deletePromises = draftBoms.map(bom => bomApi.deleteBOM(bom.id));
      await Promise.all(deletePromises);

      const message = draftBoms.length === 1 ? 'BOM deleted successfully.' : 'BOMs deleted successfully.';
      showSnackbar('success', message);
      setMainGridSelectedRows([]);
      setRowSelectionModel(false);
      await loadBomList();
    } catch (error: any) {
      showSnackbar('error', error?.error?.message || 'Failed to delete BOMs');
      console.error('Error deleting BOMs:', error);
    }
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo title='Asset Type' showProjectInfo={true} subTitle='Categories of assets that define their characteristics and management within the platform.' />
      );
    }
  }, [isMounted, setComponent]);

  // When editing, select BOM type once types are loaded
  useEffect(() => {
    if (formType !== 'edit' || !selectedBom || !bomTypes.length) return;
    const match = bomTypes.find(t => t.name === selectedBom.type);
    if (match) {
      setSelectedBomType(match);
    }
  }, [formType, selectedBom, bomTypes]);

  // Persist density changes to localStorage
  useEffect(() => {
    localStorage.setItem('gridDensity', density);
  }, [density]);

  return (
    <>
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
          variant='scrollable'
          value={'BOM'}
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
          minHeight: 'calc(100dvh - 148px)',
          position: 'relative',
          mx: { xs: 1, sm: 2 },
        }}
      >
        <div style={{ height: 'calc(100dvh - 148px)' }}>
            <StyledDataGrid
            apiRef={apiRef}
            rows={filteredBomList}
            columns={columns}
            loading={loading}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            sx={dataGridStylesListView}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              sorting: {
                sortModel: [{ field: 'createdAt', sort: 'desc' }],
              },
            }}
            slots={{
            toolbar: CustomToolbar,
            noRowsOverlay: () =>
              searchValue.trim() ? (
                <CustomNoResultOverlay />
              ) : (
                <CustomNoRowsOverlay
                  text='No BOMs have been created yet.'
                  description='Use the + Create button to add a Bill of Materials to the system.'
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
                loadingState: loading,
                showSearchBar: true,
                searchPlaceholder: 'Search',
                enableRealTimeFiltering: false,
                onSearchSubmit: (value: string) => {
                  handleSearchFilter(value);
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
                showCreateButton: true,
                buttonText: 'Create',
                singleButtonIcon: faPlus,
                onCreateButtonClick: () => {
                  setFormType('create');
                  setEditingBomId(null);
                  setSelectedBom(null);
                  setSelectedBomType(null);
                  setTypeName('');
                  setDescriptionValue('');
                  setBomNameError('');
                  setCreateDrawer(true);
                  loadBomTypes();
                },
                RowSelectionModel: rowSelectionModel,
                showCustomMenuButton: mainGridSelectedRows.length > 0,
                onTrashButtonClick: () => {
                  setIsBulkDelete(true);
                  setDialogOpen(true);
                },
                showEllipsisButton: false,
                showEllipsisMenuButton: false,
              },
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                    display: 'none',
                  },
                  /* [`& .MuiDataGrid-columnsManagementFooter .MuiFormControlLabel-root`]: {
                    display: 'none',
                  }, */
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
              {
                newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                setMainGridSelectedRows(newRowSelectionModel);
              }
            }}
          />
        </div>
      </Card>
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
        {selectedBom?.canEdit && (
          <MenuItem
            onClick={() => {
              if (!selectedBom) return;
              setFormType('edit');
              setEditingBomId(selectedBom.id);
              setTypeName(selectedBom.name);
              setDescriptionValue(selectedBom.description ?? '');
              setBomNameError('');
              loadBomTypes();
              setCreateDrawer(true);
              handleClose();
            }}
          >
            Edit
          </MenuItem>
        )}
        {selectedBom?.canDelete && selectedBom?.status === 'Draft' && (
          <MenuItem
            onClick={() => {
              setBomToDeleteId(selectedBom?.id ?? null);
              setDialogOpen(true);
              handleClose();
            }}
          >
            Delete
          </MenuItem>
        )}
      </Menu>
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={isBulkDelete ? 'Delete BOMs' : 'Delete BOM?'}
        content={
          isBulkDelete
            ? 'Are you sure you want to delete the selected BOMs?'
            : 'Are you sure you want to delete this BOM?'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setIsBulkDelete(false);
          setBomToDeleteId(null);
          setDialogOpen(false);
        }}
        Button2={async () => {
          if (isBulkDelete) {
            await handleBulkDelete();
            setDialogOpen(false);
            setIsBulkDelete(false);
          } else {
            if (!bomToDeleteId) {
              setDialogOpen(false);
              setIsBulkDelete(false);
              return;
            }
            try {
              await bomApi.deleteBOM(bomToDeleteId);
              showSnackbar('success', 'BOM deleted successfully.');
              await loadBomList();
            } catch (error: any) {
              showSnackbar('error', error?.error?.message || 'Failed to delete BOM');
              console.error('Error deleting BOM:', error);
            } finally {
              setDialogOpen(false);
              setBomToDeleteId(null);
              setIsBulkDelete(false);
            }
          }
        }}
      />

      <CustomDrawer
        isOpen={createDrawer}
        onClose={() => {
          setCreateDrawer(false);
          setBomNameError('');
        }}
        title={'BOM'}
        subTitle={'Create BOM'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button
              onClick={() => {
                setCreateDrawer(false);
              }}
              variant='text'
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!selectedBomType || !selectedBomType.id) {
                  showSnackbar('error', 'Please select or create a BOM Type.');
                  return;
                }

                // Validate BOM name before submission
                if (!checkBomNameUnique(typeName)) {
                  return;
                }

                if (formType === 'edit' && editingBomId) {
                  try {
                    await bomApi.updateBOM(editingBomId, {
                      id: editingBomId,
                      name: typeName,
                      assetBOMTypeId: selectedBomType.id,
                      description: descriptionValue,
                    });
                    showSnackbar('success', 'BOM edited successfully.');
                    await loadBomList();
                  } catch (error: any) {
                    showSnackbar('error', error?.error?.message || 'Failed to update BOM');
                    console.error('Error updating BOM:', error);
                  } finally {
                    setCreateDrawer(false);
                    setEditingBomId(null);
                    setFormType('create');
                    setBomNameError('');
                  }
                } else {
                  const response = await handleCreateBOM(typeName, selectedBomType.id, descriptionValue);
                  if (response) {
                    setCreateDrawer(false);
                    setBomNameError('');
                    router.push(paths.dashboard.assetTypes.bom.bomFlow.index.replace(':bomId', response.id).replace(':bomName', encodeURIComponent(response.name)).replace(':bomStatus', response.statusId.toString()));
                  }
                }
              }}
              color='primary'
              variant='contained'
              disabled={!isFormValid()}
            >
              {formType === 'edit' ? 'Save' : 'Create'}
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
                        BOM Name <sup className='required-asterisk'>*</sup>
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <TextField
                        type='text'
                        placeholder='BOM Name'
                        value={typeName}
                        onChange={e => handleBomNameChange(e.target.value)}
                        error={Boolean(bomNameError)}
                        helperText={bomNameError}
                        inputProps={{
                          maxLength: 50,
                        }}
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
                    <TableCell>
                      <Typography>
                        Type <sup className='required-asterisk'>*</sup>
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        freeSolo
                        fullWidth
                        options={bomTypes.map(type => type.name)}
                        filterOptions={(options, { inputValue }) => {
                          const filtered = options.filter(option => option.toLowerCase().includes(inputValue.toLowerCase()));

                          // If there's input and no matches, add "Add [value]" option
                          if (inputValue && filtered.length === 0 && inputValue.trim() !== '') {
                            return [`__ADD__${inputValue}`];
                          }

                          return filtered;
                        }}
                        value={selectedBomType?.name ?? ''}
                        onInputChange={(_, newInputValue) => {
                          if (!newInputValue) {
                            setSelectedBomType(null);
                            return;
                          }

                          const matchedOption = bomTypes.find(type => type.name === newInputValue);

                          if (matchedOption) {
                            setSelectedBomType(matchedOption);
                          } else {
                            // Track a local (not yet created) BOMType using the typed name
                            setSelectedBomType({
                              id: '',
                              name: newInputValue,
                              isActive: false,
                              createdAt: '',
                            });
                          }
                        }}
                        onChange={(_, newValue) => {
                          if (!newValue) {
                            setSelectedBomType(null);
                            return;
                          }

                          // Ignore synthetic "Add" option here; it is handled via the button click
                          if (typeof newValue === 'string' && newValue.startsWith('__ADD__')) {
                            return;
                          }

                          const matchedOption = bomTypes.find(type => type.name === newValue);

                          if (matchedOption) {
                            setSelectedBomType(matchedOption);
                          }
                        }}
                        getOptionLabel={option => {
                          if (typeof option === 'string' && option.startsWith('__ADD__')) {
                            return option.replace('__ADD__', '');
                          }
                          return option;
                        }}
                        renderOption={(props, option) => {
                          if (typeof option === 'string' && option.startsWith('__ADD__')) {
                            const newTypeValue = option.replace('__ADD__', '');
                            return (
                              <Box component='li' {...props} key={option} sx={{ p: 0 }}>
                                <Button
                                  fullWidth
                                  startIcon={<FontAwesomeIcon icon={faPlus} />}
                                  sx={{
                                    justifyContent: 'flex-start',
                                    textTransform: 'none',
                                    px: 2,
                                    py: 1.5,
                                    color: 'primary.main',
                                    '&:hover': {
                                      backgroundColor: 'action.hover',
                                    },
                                  }}
                                  onClick={async () => {
                                    const created = await handleAddBomType(newTypeValue);
                                    if (created) {
                                      setSelectedBomType(created);
                                    }
                                  }}
                                >
                                  Add "{newTypeValue}"
                                </Button>
                              </Box>
                            );
                          }
                          return (
                            <Box component='li' {...props} key={option}>
                              <Typography>{option}</Typography>
                            </Box>
                          );
                        }}
                        sx={{
                          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#E5E7EB',
                          },
                          '& .MuiInputBase-root': {
                            paddingTop: 1,
                            paddingBottom: 1,
                          },
                        }}
                        renderInput={params => <TextField {...params} placeholder='Type Name' />}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <Typography>Description</Typography>
                    </TableCell>
                    <TableCell>
                      <TextField
                        className='no-label-textarea-field'
                        placeholder='Add Description'
                        fullWidth
                        multiline={true}
                        rows={3}
                        value={descriptionValue}
                        inputProps={{
                          maxLength: 500,
                        }}
                        onChange={e => {
                          setDescriptionValue(e.target.value);
                        }}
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
                      >{`${descriptionValue.length}/500`}</div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />
    </>
  );
};

export default Page;
