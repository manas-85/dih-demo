'use client';

import React, { useEffect, useState } from 'react';
import { faEllipsisStrokeVertical, faPlus, faTrash, faDownload, faArrowsRotate, faXmark } from '@fortawesome/pro-light-svg-icons';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Card, Chip, Menu, MenuItem, Typography, IconButton, Skeleton, Table, TableBody, TableRow, TableCell, TextField, Avatar, Snackbar, SnackbarContent, LinearProgress, SvgIcon, alpha, useTheme, useMediaQuery } from '@mui/material';
import { Box, Stack } from '@mui/system';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import { useRouter } from 'next/navigation';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import Link from 'next/link';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from '@/providers/ui';
import { useMounted } from '@/hooks/use-mounted';
import { useUI } from '@/hooks/use-ui';
import NavInfo from '@/sections/dashboard/templates/nav-info';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid, stringAvatar } from '@/custom-components/reusable-functions/functions';
import { AvatarBackgroundColor } from '@/custom-components/avatar-background-color/avatarBgColor';
import { generateAvatarColorsFromUsernames } from '@/lib/utils/avatar-utils';
import { useLoadingDelay } from '@/custom-hooks/useLoadingDelay';
import CustomDrawer from '@/custom-components/custom-drawer/custom-drawer';
import { paths } from '@/paths';
import { Seo } from '@/components/seo';
import { AdminPermissionGuard } from '@/components/guards/admin-permission-guard';
import { ticketTypesApi } from '@/app/api/ticket-types';
import { CreateTicketTypeRequest, TicketTypeDto, UpdateTicketTypeRequest } from '@/types/ticket-types';
import { formatTimestampForExport, formatLastModifiedDate } from '@/lib/utils/helpers';
import { createExcelPreProcess, createExcelPostProcess } from '@/lib/utils/excel-export-helpers';
import { DataGridId } from '@/types/dataGridState';
import { usePersistentDataGridState } from '@/lib/hooks/use-persistent-data-grid-state';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { safeGetItem, safeSetItem } from 'src/lib/utils/safe-storage';

/**
 * Module: Ticket Types Page
 * Renders the ticket-type management workspace, including CRUD flows,
 * grid persistence, bulk actions, and export operations.
 */

/**
 * Displays the ticket type list and manages create, edit, delete, and export workflows.
 * Integrates DataGrid state persistence so user grid preferences survive page reloads.
 */
const Page = () => {
  // ── Context, Theme, and Global Hooks ─────────────────────────────────────
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const apiRef = useGridApiRef();
  const loading = useLoadingDelay(1000);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const router = useRouter();
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [isDescriptionValue, setDescriptionValue] = useState<string>('');
  const [isPrefixValue, setPrefixValue] = useState<string>('');
  const [isMaxLength, setMaxLength] = useState<number>(500);
  const [typeName, setTypeName] = useState<string>('');
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [ticketTypes, setTicketTypes] = useState<TicketTypeDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [editingTicketType, setEditingTicketType] = useState<TicketTypeDto | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [originalFormValues, setOriginalFormValues] = useState<{
    typeName: string;
    description: string;
    prefix: string;
  } | null>(null);
  const [searchValue, setSearchValue] = useState<string>('');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [openSnackbar, setOpenSnackbar] = useState<boolean>(false);
  const [deleteProgress, setDeleteProgress] = useState<number>(0);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [typeNameError, setTypeNameError] = useState<string>('');

  // ── Orchestrator Banner Dismissal (per-user, persisted) ──────────────────
  const authUser = useAuthStore(state => state.user);
  const bannerStorageKey = authUser?.email
    ? `tt-orchestrator-banner-dismissed:${authUser.email}`
    : null;
  const [orchestratorBannerDismissed, setOrchestratorBannerDismissed] = useState<boolean>(false);

  useEffect(() => {
    if (!bannerStorageKey) return;
    if (safeGetItem(bannerStorageKey) === '1') {
      setOrchestratorBannerDismissed(true);
    }
  }, [bannerStorageKey]);

  const handleDismissOrchestratorBanner = () => {
    setOrchestratorBannerDismissed(true);
    if (bannerStorageKey) safeSetItem(bannerStorageKey, '1');
  };

  // ── Validation Helpers ────────────────────────────────────────────────────
  // Prefix validation regex: only capital letters, numbers, and hyphens
  const prefixRegex = /^[A-Z0-9-]*$/;

  // Helper function to validate prefix
  const isValidPrefix = (prefix: string): boolean => {
    if (!prefix) return true; // Prefix is optional
    return prefixRegex.test(prefix);
  };

  // Helper function to check if type name is unique
  const isTypeNameUnique = (name: string): boolean => {
    if (!name.trim()) return true; // Empty names are handled by required validation

    const trimmedName = name.trim().toLowerCase();

    // When editing, exclude the current ticket type from the check
    if (isEditMode && editingTicketType) {
      return !ticketTypes.some(
        tt => tt.id !== editingTicketType.id && tt.typeName?.toLowerCase() === trimmedName
      );
    }

    // When creating, check against all existing ticket types
    return !ticketTypes.some(
      tt => tt.typeName?.toLowerCase() === trimmedName
    );
  };

  // Handle type name change with validation
  const handleTypeNameChange = (value: string) => {
    setTypeName(value);

    // Validate uniqueness in real-time (only if name is not empty)
    if (value.trim()) {
      if (!isTypeNameUnique(value)) {
        setTypeNameError('Type name already exists. Please choose a different name.');
      } else {
        setTypeNameError('');
      }
    } else {
      setTypeNameError('');
    }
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
  } = usePersistentDataGridState(DataGridId.TicketTypesList, {});

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  // ── Form and Search Derivations ───────────────────────────────────────────
  // Function to check if form has changes
  const hasFormChanges = () => {
    if (!isEditMode || !originalFormValues) return false;

    return (
      typeName.trim() !== originalFormValues.typeName ||
      isDescriptionValue.trim() !== originalFormValues.description ||
      isPrefixValue.trim() !== originalFormValues.prefix
    );
  };

  // Function to filter ticket types based on search value
  const getFilteredTicketTypes = () => {
    if (!searchValue.trim()) {
      return ticketTypes;
    }

    const searchTerm = searchValue.toLowerCase().trim();
    return ticketTypes.filter(ticketType => {
      const typeName = ticketType.typeName?.toLowerCase() || '';
      const description = ticketType.description?.toLowerCase() || '';
      const prefix = ticketType.ticketIdPrefix?.toLowerCase() || '';
      const createdBy = ticketType.createdByFullName.toLowerCase();

      return (
        typeName.includes(searchTerm) ||
        description.includes(searchTerm) ||
        prefix.includes(searchTerm) ||
        createdBy.includes(searchTerm)
      );
    });
  };

  // ── API Actions ────────────────────────────────────────────────────────────
  const loadTicketTypes = async () => {
    try {
      setIsLoading(true);
      const data = await ticketTypesApi.getAllTicketTypes();
      setTicketTypes(data);
    } catch (error: any) {
      console.error('Error loading ticket types:', error);
      showSnackbar('error', 'Failed to load ticket types. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTicketType = async () => {
    if (!typeName.trim()) {
      showSnackbar('error', 'Type name is required.');
      return;
    }

    if (typeName.length > 50) {
      showSnackbar('error', 'Type name must not exceed 50 characters.');
      return;
    }

    if (!isTypeNameUnique(typeName)) {
      showSnackbar('error', 'Type name already exists. Please choose a different name.');
      return;
    }

    if (isDescriptionValue.length > 500) {
      showSnackbar('error', 'Description must not exceed 500 characters.');
      return;
    }

    if (isPrefixValue.length > 5) {
      showSnackbar('error', 'Prefix must not exceed 5 characters.');
      return;
    }

    if (isPrefixValue && !isValidPrefix(isPrefixValue)) {
      showSnackbar('error', 'Prefix can only contain capital letters, numbers, and hyphens.');
      return;
    }

    setIsCreating(true);

    try {
      const request: CreateTicketTypeRequest = {
        typeName: typeName.trim(),
        description: isDescriptionValue.trim() || null,
        ticketIdPrefix: isPrefixValue.trim() || null,
      };

      const response = await ticketTypesApi.createTicketType(request);

      showSnackbar('success', 'Ticket Type has been Created!');
      setCreateDrawer(false);

      // Reset form
      setTypeName('');
      setDescriptionValue('');
      setPrefixValue('');

      // Reload ticket types
      await loadTicketTypes();

      router.push(`${paths.dashboard.ticketTypes.ticketFieldSetup.index}/${response.ticketTypeId}/${encodeURI(response.typeName)}`);
    } catch (error: any) {
      console.error('Error creating ticket type:', error);
      showSnackbar('error', error?.error?.message || 'Failed to create ticket type. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditTicketType = (ticketType: TicketTypeDto) => {
    setEditingTicketType(ticketType);
    setIsEditMode(true);
    setTypeName(ticketType.typeName);
    setDescriptionValue(ticketType.description || '');
    setPrefixValue(ticketType.ticketIdPrefix);
    setTypeNameError(''); // Reset error when opening edit mode

    // Store original values for comparison
    setOriginalFormValues({
      typeName: ticketType.typeName,
      description: ticketType.description || '',
      prefix: ticketType.ticketIdPrefix,
    });

    setCreateDrawer(true);
  };

  const handleUpdateTicketType = async () => {
    if (!typeName.trim()) {
      showSnackbar('error', 'Type name is required.');
      return;
    }

    if (typeName.length > 50) {
      showSnackbar('error', 'Type name must not exceed 50 characters.');
      return;
    }

    if (!isTypeNameUnique(typeName)) {
      showSnackbar('error', 'Type name already exists. Please choose a different name.');
      return;
    }

    if (isDescriptionValue.length > 500) {
      showSnackbar('error', 'Description must not exceed 500 characters.');
      return;
    }

    if (isPrefixValue && !isValidPrefix(isPrefixValue)) {
      showSnackbar('error', 'Prefix can only contain capital letters, numbers, and hyphens.');
      return;
    }

    if (!editingTicketType) {
      showSnackbar('error', 'No ticket type selected for editing.');
      return;
    }

    setIsUpdating(true);

    try {
      const request: UpdateTicketTypeRequest = {
        id: editingTicketType.id,
        typeName: typeName.trim(),
        description: isDescriptionValue.trim() || null,
        isActive: editingTicketType.isActive,
      };

      await ticketTypesApi.updateTicketType(editingTicketType.id, request);

      showSnackbar('success', 'Ticket Type has been Updated!');
      setCreateDrawer(false);

      // Reset form
      setTypeName('');
      setDescriptionValue('');
      setPrefixValue('');
      setIsEditMode(false);
      setEditingTicketType(null);
      setOriginalFormValues(null);

      // Reload ticket types
      await loadTicketTypes();
    } catch (error: any) {
      console.error('Error updating ticket type:', error);
      showSnackbar('error', error?.error?.message || 'Failed to update ticket type. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteTicketType = async (ticketTypeId: string) => {
    try {
      await ticketTypesApi.deleteTicketType(ticketTypeId);
      showSnackbar('success', 'Ticket Type has been Deleted!');

      // Reload ticket types
      await loadTicketTypes();
    } catch (error: any) {
      console.error('Error deleting ticket type:', error);
      showSnackbar('error', error.message || 'Failed to delete ticket type. Please try again.');
    }
  };

  const handleBulkDelete = async () => {
    try {
      setOpenSnackbar(true);
      setDeleteProgress(0);
      setProgressMessage('Deleting ticket types...');

      const totalItems = selectedRows.length;
      let completedItems = 0;

      // Deletes run sequentially so the progress bar maps accurately to server completion.
      for (const id of selectedRows) {
        await ticketTypesApi.deleteTicketType(id);
        completedItems++;
        const progress = (completedItems / totalItems) * 100;
        setDeleteProgress(progress);
        setProgressMessage(`Deleting ticket types... ${completedItems}/${totalItems}`);
      }

      const message = selectedRows.length === 1 ? 'Ticket Type deleted successfully' : 'Ticket Types deleted successfully';

      setOpenSnackbar(false);
      showSnackbar('success', message);
      setSelectedRows([]);
      setDialogOpen(false);
      setEditingTicketType(null);
      await loadTicketTypes();
    } catch (error: any) {
      console.error('Error deleting ticket types:', error);
      setOpenSnackbar(false);
      showSnackbar('error', error.message || 'Failed to delete ticket types. Please try again.');
    }
  };

  // Excel export helpers
  const exceljsPreProcess = createExcelPreProcess('Ticket Types');
  const exceljsPostProcess = createExcelPostProcess();

  // ── Export and Menu Handlers ──────────────────────────────────────────────
  const handleExport = async (format: 'CSV' | 'Excel' | 'Print' = 'CSV') => {
    try {
      // Filename with timestamp
      const fileName = `Ticket Types - ${formatTimestampForExport()}`;

      // Fields map directly to the data grid column field keys
      const exportFields = ['typeName', 'description', 'createdByFullName', 'updatedAt'];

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
        showSnackbar('success', 'Ticket Types list exported successfully');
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
        showSnackbar('success', 'Ticket Types exported successfully');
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

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    event.currentTarget.setAttribute('data-row-id', rowId.toString());
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };
  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);

  // ── Grid Configuration ─────────────────────────────────────────────────────
  const columns: GridColDef[] = [
    {
      field: 'typeName',
      headerName: 'Types',
      minWidth: 200,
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
                Types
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
              <Link href={`${paths.dashboard.ticketTypes.ticketFieldSetup.index}/${params.row.id}/${encodeURI(params.value)}`}>{params.value}</Link>
              {/* {params.row.status && (
                <Chip
                  sx={{
                    backgroundColor: 'primary.light',
                    width: 'auto',
                    ml: 1,
                    height: '24px',
                    color: 'primary.main',
                  }}
                  label={params.row.status}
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
      minWidth: 450,
      flex: 0.7,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                DESCRIPTION
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value || '--'}</>,
    },
    {
      field: 'createdByFullName',
      headerName: 'Created By',
      minWidth: 120,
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
      field: 'updatedAt',
      headerName: 'Last Modified',
      minWidth: 160,
      flex: 0.3,
      display: 'flex',
      valueGetter: (value: any, row: any) => {
        const dateValue = value || row?.createdAt;
        const updatedByFullName = row?.updatedByFullName || '';

        if (updatedByFullName && dateValue) {
          return `${updatedByFullName} | ${formatLastModifiedDate(dateValue)}`;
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
                Last Modified
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        // Use raw date from row, not params.value (which is formatted by valueGetter)
        const dateValue = params.row?.updatedAt || params.row?.createdAt;
        const updatedByFullName = params.row?.updatedByFullName || '';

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
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={30} height={30} animation='wave' variant='rounded' />
          ) : (
            <IconButton
              aria-label='project-menu'
              sx={{ width: '34px' }}
              onClick={e => {
                handleProjectBtn(e, params.row.id);
              }}
            >
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
            </IconButton>
          )}
        </>
      ),
    },
  ];

  // Use filtered ticket types directly
  const rows = getFilteredTicketTypes();

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  // ── Effects ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title='Ticket Types'
          showProjectInfo={true}
          subTitle="Categories of operational activities that define a ticket's configuration, data fields, and workflows"
        />
      );
    }
  }, [isMounted, setComponent]);

  useEffect(() => {
    loadTicketTypes();
  }, []);


  useEffect(() => {
    if (!ticketTypes || ticketTypes.length === 0) return;

    // Get unique usernames and generate colors for each
    const uniqueUsernames = new Set<string>();
    ticketTypes.forEach((ticketType) => {
      if (ticketType.createdByFullName) {
        uniqueUsernames.add(ticketType.createdByFullName);
      }
    });

    // Stable username-to-color mapping preserves visual identity across rows.
    const usernameColors = generateAvatarColorsFromUsernames(Array.from(uniqueUsernames));
    setAvatarBackgroundColors(usernameColors);
  }, [ticketTypes]);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <AdminPermissionGuard>
        <Seo title='Ticket Types' />
        <Box
          sx={theme => ({
            borderBottom: '1px solid',
            borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
            marginTop: '8px',
          })}
        ></Box>

        {/* AI Wizard CTA */}
        {!orchestratorBannerDismissed && (
          <Box
            sx={{
              mx: { xs: 1, sm: 2 },
              mt: 2,
              px: { xs: 1.5, sm: 2.25 },
              py: { xs: 1, sm: 2.25 },
              borderRadius: { xs: '12px', sm: '16px' },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: { xs: 1, sm: 2 },
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha('#a855f7', 0.06)} 50%, ${alpha('#ec4899', 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.5)}`,
              transition: 'all 0.3s ease',
              '&:hover': {
                border: `1px solid ${alpha(theme.palette.primary.main, 1)}`,
                boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.1)}`,
              },
            }}
          >
            <Stack direction="row" alignItems="center" gap={1.5} sx={{ flex: 1, minWidth: 0 }}>
              <Box
                sx={{
                  width: { xs: 32, sm: 44 },
                  height: { xs: 32, sm: 44 },
                  borderRadius: { xs: '8px', sm: '10px' },
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, #a855f7)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <FontAwesomeIcon
                  icon={faConnectdevelop as IconProp}
                  spin
                  style={{ fontSize: 18, color: '#fff', animationDuration: '6s' }}
                />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Chip
                    label="NEW"
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: 12,
                      fontWeight: 400,
                      letterSpacing: 0.75,
                      color: theme.palette.primary.main,
                      border: `1px solid ${theme.palette.primary.main}`,
                      backgroundColor: 'transparent',
                      '& .MuiChip-label': { px: 1 },
                      display: { xs: 'none', sm: 'flex' },
                    }}
                  />
                  <Typography
                    noWrap
                    sx={{
                      fontSize: { xs: 13, sm: 16 },
                      fontWeight: 600,
                      color: 'text.primary',
                      lineHeight: 1.4,
                    }}
                  >
                    Build ticket types with AI
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.4, display: { xs: 'none', sm: 'block' } }}>
                  Describe your process in plain language — the orchestrator will configure fields, forms, workflows, and permissions for you.
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" alignItems="center" gap={0.5} sx={{ flexShrink: 0 }}>
              <Button
                variant="text"
                size="small"
                onClick={() => router.push('/dashboard/orchestrator?context=ticket-types')}
                sx={{
                  fontSize: { xs: 12, sm: 14 },
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 2,
                  px: { xs: 1, sm: 2.5 },
                  py: { xs: 0.5, sm: 1 },
                  color: theme.palette.primary.main,
                  whiteSpace: 'nowrap',
                  display: { xs: 'inline-flex', sm: 'none' },
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                  },
                }}
              >
                Try it &rarr;
              </Button>
              <Button
                variant="contained"
                disableElevation
                size="small"
                startIcon={
                  <FontAwesomeIcon
                    icon={faConnectdevelop as IconProp}
                    spin
                    style={{ fontSize: 20, color: '#fff', animationDuration: '6s' }}
                  />
                }
                onClick={() => router.push('/dashboard/orchestrator?context=ticket-types')}
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 2,
                  px: 2.5,
                  py: 1,
                  display: { xs: 'none', sm: 'inline-flex' },
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, #a855f7)`,
                  whiteSpace: 'nowrap',
                  '&:hover': {
                    background: `linear-gradient(135deg, ${theme.palette.primary.dark}, #9333ea)`,
                  },
                }}
              >
                Try AI Orchestrator
              </Button>
              <IconButton
                size="small"
                aria-label="Dismiss orchestrator banner"
                onClick={handleDismissOrchestratorBanner}
                sx={{
                  color: 'text.secondary',
                  minWidth: 32,
                  minHeight: 32,
                  '&:hover': { color: 'text.primary', backgroundColor: alpha(theme.palette.primary.main, 0.08) },
                }}
              >
                <FontAwesomeIcon icon={faXmark as IconProp} style={{ fontSize: 14 }} />
              </IconButton>
            </Stack>
          </Box>
        )}

        <Card
          sx={{
            mt: 2,
            minHeight: orchestratorBannerDismissed
              ? { xs: 'calc(100dvh - 200px)', md: 'calc(100dvh - 134px)' }
              : { xs: 'calc(100dvh - 280px)', md: 'calc(100dvh - 232px)' },
            position: 'relative',
            mx: { xs: 1, sm: 2 },
          }}
        >
          <Box sx={{
            height: orchestratorBannerDismissed
              ? { xs: 'calc(100dvh - 190px)', md: 'calc(100dvh - 118px)' }
              : { xs: 'calc(100dvh - 270px)', md: 'calc(100dvh - 216px)' },
          }}>
            <StyledDataGrid
              apiRef={apiRef}
              rows={rows}
              columns={columns}
              density={density}
              onDensityChange={handleDensityChange}
              filterModel={filterModel}
              onFilterModelChange={handleFilterModelChange}
              sortModel={sortModel}
              onSortModelChange={handleSortModelChange}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={handleColumnVisibilityModelChange}
              sx={{
                ...dataGridStylesListView,
                '& .MuiDataGrid-row': {
                  backgroundColor: 'transparent',
                },
                '& .MuiDataGrid-row:nth-of-type(odd)': {
                  backgroundColor: 'transparent',
                },
                '& .MuiDataGrid-row:nth-of-type(even)': {
                  backgroundColor: 'transparent',
                },
              }}
              loading={loading || isLoading}
              pagination={showPagination}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                pinnedColumns: {
                  left: ['__check__', 'Template'],
                },
              }}
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: () =>
                  searchValue.trim() ? (
                    <CustomNoResultOverlay />
                  ) : (
                    <CustomNoRowsOverlay
                      text='No Ticket Types have been created yet.'
                      description='Use the + Create button to create the first ticket type in the system.'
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
                  loadingState: loading || isLoading,
                  showCustomGroupButton: true,
                  customGroupButtonProps: {
                    buttonText: 'Create',
                    startIcon: faPlus,
                    buttonVariant: 'contained',
                    onButtonClick: () => {
                      setTypeNameError('');
                      setCreateDrawer(true);
                    },
                    menuItems: [
                      {
                        icon: faPlus,
                        title: 'Create manually',
                        onClick: () => {
                          setTypeNameError('');
                          setCreateDrawer(true);
                          handleClose();
                        },
                      },
                      {
                        icon: faConnectdevelop,
                        title: 'Create with Orchestrator',
                        onClick: () => {
                          router.push('/dashboard/orchestrator?context=ticket-types');
                          handleClose();
                        },
                      },
                    ],
                  },
                  RowSelectionModel: rowSelectionModel,
                  onTrashButtonClick: () => {
                    if (selectedRows.length === 1) {
                      const ticketType = ticketTypes.find(tt => tt.id === selectedRows[0]);
                      if (ticketType) {
                        setEditingTicketType(ticketType);
                        setDialogOpen(true);
                      }
                    } else if (selectedRows.length > 1) {
                      // For multiple selections, show bulk delete confirmation
                      setEditingTicketType({
                        id: 'bulk',
                        typeName: `${selectedRows.length} Ticket Types`,
                        description: '',
                        ticketIdPrefix: '',
                        isActive: true,
                        CreatedByFullName: '',
                        createdAt: '',
                        updatedAt: null,
                      } as any);
                      setDialogOpen(true);
                    }
                  },
                  showEllipsisButton: false,
                  menuItems: [
                    {
                      onClick: () => {
                        handleClose();
                      },
                    },
                  ],
                  showEllipsisMenuButton: false,
                  showSearchBar: true,
                  searchPlaceholder: 'Search',
                  enableRealTimeFiltering: false,
                  onSearchSubmit: (searchValue: string) => {
                    setSearchValue(searchValue);
                  },
                  showExportButton: true,
                  onExportButtonClick: handleExportButtonClick,
                  exportButtonText: 'Export',
                  exportButtonIcon: faDownload,
                  csvOptions: {
                    fileName: `Ticket Types - ${formatTimestampForExport()}`,
                    delimiter: ',',
                    utf8WithBom: true,
                  },
                  printOptions: {
                    allColumns: false,
                    fields: ['typeName', 'description', 'createdByFullName', 'updatedAt'],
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
            />
          </Box>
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
          <MenuItem onClick={() => {
            const ticketType = rows.find(row => row.id === anchorProjectBtn?.getAttribute('data-row-id'));
            if (ticketType) {
              handleEditTicketType(ticketType);
            }
            handleClose();
          }}>Edit</MenuItem>
          <MenuItem onClick={() => {
            const ticketType = rows.find(row => row.id === anchorProjectBtn?.getAttribute('data-row-id'));
            if (ticketType) {
              setDialogOpen(true);
              setEditingTicketType(ticketType);
            }
            handleClose();
          }}>Delete</MenuItem>
        </Menu>
        <CustomDialog
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
          icon={faTrash}
          iconBackgroundColor='#FF1100'
          title={editingTicketType?.id === 'bulk' ? 'Delete Ticket Types?' : 'Delete Ticket Type?'}
          content={
            editingTicketType?.id === 'bulk'
              ? `Are you sure you want to delete these ${selectedRows.length} ticket types?`
              : 'Are you sure you want to delete this ticket type?'
          }
          button1Text={'Cancel'}
          button2Text={'Confirm'}
          Button1={() => {
            setDialogOpen(false);
            setEditingTicketType(null);
          }}
          Button2={() => {
            if (editingTicketType) {
              if (editingTicketType.id === 'bulk') {
                // Handle bulk deletion
                handleBulkDelete();
              } else {
                // Handle single deletion
                handleDeleteTicketType(editingTicketType.id);
              }
            }
            setDialogOpen(false);
            setEditingTicketType(null);
          }}
        />

        <CustomDrawer
          isOpen={createDrawer}
          onClose={() => {
            setCreateDrawer(false);
            setIsEditMode(false);
            setEditingTicketType(null);
            setOriginalFormValues(null);
            // Reset form when closing
            setTypeName('');
            setDescriptionValue('');
            setPrefixValue('');
            setTypeNameError('');
          }}
          title={'Ticket Types'}
          subTitle={isEditMode ? 'Edit Type' : 'Create Type'}
          drawerWidth={'50vw'}
          actionButton={
            <>
              <Button
                onClick={() => {
                  setCreateDrawer(false);
                  setIsEditMode(false);
                  setEditingTicketType(null);
                  setOriginalFormValues(null);
                  // Reset form when canceling
                  setTypeName('');
                  setDescriptionValue('');
                  setPrefixValue('');
                  setTypeNameError('');
                }}
                variant='text'
                sx={{ color: 'inherit' }}
                disabled={isCreating || isUpdating}
              >
                Cancel
              </Button>
              <Button
                onClick={isEditMode ? handleUpdateTicketType : handleCreateTicketType}
                color='primary'
                variant='contained'
                disabled={
                  (isCreating || isUpdating) ||
                  !typeName.trim() ||
                  !!typeNameError ||
                  (isEditMode && !hasFormChanges()) ||
                  (!!isPrefixValue && !isValidPrefix(isPrefixValue))
                }
              >
                {isUpdating ? 'Updating...' : isCreating ? 'Creating...' : (isEditMode ? 'Update' : 'Create')}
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
                          value={typeName}
                          onChange={(e) => handleTypeNameChange(e.target.value)}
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
                    <TableRow>
                      <TableCell>Prefix</TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          placeholder={isEditMode ? 'Prefix (read-only in edit mode)' : 'Add prefix, auto-generated if not provided.'}
                          value={isPrefixValue}
                          onChange={e => {
                            if (!isEditMode) {
                              // Convert input to uppercase and filter to only allow capital letters, numbers, and hyphens
                              const upperValue = e.target.value.toUpperCase();
                              // Filter out any characters that don't match the regex pattern
                              const filteredValue = upperValue.replace(/[^A-Z0-9-]/g, '');
                              setPrefixValue(filteredValue.slice(0, 5));
                            }
                          }}
                          disabled={isEditMode}
                          inputProps={{
                            maxLength: 5,
                          }}
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden', // Prevent scrollbar from appearing
                            },
                            '& .MuiFilledInput-input': {
                              paddingTop: '16px !important',
                              paddingBottom: '14px !important',
                              textTransform: 'uppercase', // Only applies to input value, not placeholder
                            },
                            '& input::placeholder': {
                              textTransform: 'none', // Keep placeholder in normal case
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
                        >{`${isPrefixValue.length}/5`}</div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Stack>
            </Scrollbar>
          }
        />

        {/* Progress Snackbar */}
        <Snackbar
          open={openSnackbar}
          onClose={() => setOpenSnackbar(false)}
          autoHideDuration={null}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          sx={{
            '& .MuiSnackbarContent-root': {
              backgroundColor: 'warning.main',
              color: 'white',
            },
          }}
        >
          <SnackbarContent
            message={
              <Box sx={{ width: '100%', minWidth: 200 }}>
                <Typography variant='body1' sx={{ mb: 1, color: 'white' }}>
                  {progressMessage} {Math.round(deleteProgress)}%
                </Typography>
                <LinearProgress
                  variant='determinate'
                  value={deleteProgress}
                  sx={{
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: 'white',
                    },
                    '& .MuiLinearProgress-root': {
                      backgroundColor: 'rgba(255, 255, 255, 0.3)',
                    },
                  }}
                />
              </Box>
            }
            action={
              <IconButton size='small' aria-label='close' color='inherit' onClick={() => setOpenSnackbar(false)}>
                <SvgIcon>
                  <path d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z' />
                </SvgIcon>
              </IconButton>
            }
          />
        </Snackbar>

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
