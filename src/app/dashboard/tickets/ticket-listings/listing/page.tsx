'use client';

import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { apiClient } from 'src/lib/api/client';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'src/lib/hooks/use-router';
import {
  GridColDef,
  useGridApiRef,
  GridRowSelectionModel,
  GridDensity,
  GridFilterModel,
  GridSortModel,
  GridLogicOperator,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridPaginationModel,
} from '@mui/x-data-grid';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Grid from '@mui/material/Unstable_Grid2';
import LinearProgress from '@mui/material/LinearProgress';
import {
  faCircleInfo,
  faEllipsisStrokeVertical,
  faMemoCircleCheck,
  faPlus,
  faTrash,
  faAngleDown,
  faBallotCheck,
  faRectangleVerticalHistory,
  faFileCircleQuestion,
  faCircleCheck,
  faTriangleExclamation,
  faListCheck,
  faClock,
  faDownload,
  faArrowsRotate,
} from '@fortawesome/pro-light-svg-icons';

import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  formatCustomCompleteDate,
  formatCustomTime,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { ticketRows, defaultTicketRows } from 'src/app/dashboard/tickets/table-data/ticket-table';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useLoadingDelay, useDateTimeFormats, useFilterPanel } from '@/custom-hooks';
import useMediaQuery from '@mui/material/useMediaQuery';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import NextLink from 'next/link';
import { Scrollbar } from 'src/components/scrollbar';
import { faFlag, faFlagPennant } from '@fortawesome/pro-solid-svg-icons';

import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { useMemo } from 'react';
import LoadingButton from '@mui/lab/LoadingButton';
import { BulkCreationDrawer } from './tickets-bulk-creation/customBulkCreation';
import { SelectMultipleLocationDrawer } from 'src/app/dashboard/tickets/tickets-select-multi-location-drawer/selectMultiLocationsDrawer';
import { TaskRow } from './tickets-bulk-creation/customBulkCreation';
import { TicketCreationDrawer } from './create-ticket/components/TicketCreationDrawer';
import { TicketEditDrawer } from './edit-ticket/components/TicketEditDrawer';
import { ticketsApi } from 'src/app/api/tickets';
import { GetGridFilterOptionsResponse } from '@/types/tickets';
import { ticketTypesApi, ticketTypesApi as ticketTypesAPIInstance } from 'src/app/api/ticket-types';
import { TicketTypeDto } from '@/types/ticket-types';
import { FilterModel } from '@/types/mui-grid-types';
import dayjs from 'dayjs';
import { useAuth } from 'src/lib/stores/auth-store';
import { formatExportTimestamp } from 'src/custom-components/reusable-functions/functions';
import { downloadFileFromBase64, downloadFileFromBlob, createDownloadProgressTracker, createPreparingProgressTracker } from '@/lib/utils/helpers';
import { DataGridId } from '@/types/dataGridState';
import { usePersistentDataGridState } from '@/lib/hooks/use-persistent-data-grid-state';
import {
  getApiFieldName as getApiFieldNameUtil,
  getGridFieldName as getGridFieldNameUtil,
  getApiValue as getApiValueUtil,
  getFilterOptions as getFilterOptionsUtil,
  convertGridFilterToApiFilter as convertGridFilterToApiFilterUtil,
  createSeparatedFilterModels,
  createFilterChangeHandler,
  extractTypeFilterIds,
  createTypeFilterIdsKey,
  isAllTypesSelected,
  createTypeFilterHandler,
  useGridFieldNameConversion,
  createClearFiltersHandler,
} from '@/lib/utils/grid-state-persistence-helpers';
import { createAsyncSearchFilterOperators } from '@/lib/utils/async-filter-operators';

function parseJsonSafe<T>(value: unknown, fallback: T): T {
  if (value == null || value === '') return fallback;
  try {
    const parsed = JSON.parse(String(value));
    return parsed as T;
  } catch {
    return fallback;
  }
}

// Elasticsearch is eventually consistent — after a mutation (create/update/delete),
// the index may not reflect the change for a short window. This delay gives ES
// enough time to index before we re-query the grid.
const ES_REINDEX_DELAY = 1500;

// Custom debounced callback hook
const useDebouncedCallback = (callback: Function, delay: number) => {
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const callbackRef = useRef(callback);

  // Update callback ref when callback changes
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedCallback = useCallback(
    (...args: any[]) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
};

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const { user } = useAuth();
  const theme = useTheme();
  const apiRef = useGridApiRef();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const macSizeDown = useMediaQuery(theme.breakpoints.down(1601));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));
  const chartResponsive = useMediaQuery(theme.breakpoints.down(1740));
  const [isFeatureEnabled] = useState(() => localStorage.getItem('openDrawer') === 'true');
  const loading = useLoadingDelay(1000);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [isBulkSuccessDialogOpen, setBulkSuccessDialogOpen] = useState(false);
  const [isBulkDiscardDialogOpen, setBulkDiscardDialogOpen] = useState(false);
  const [isUnarchiveOpen, setUnarchiveOpen] = useState(false);
  const [isUnarchiveSingleOpen, setUnarchiveSingleOpen] = useState(false);
  const [isArchiveSingleOpen, setArchiveSingleOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ticketsToDelete, setTicketsToDelete] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [isMenuButtonText, setMenuButtonText] = useState<string>('All');
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [bulkFormReset, setBulkFormReset] = useState<boolean>(false);
  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();

  // Density is now managed by usePersistentDataGridState hook

  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);

  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null);
  const openExportMenu = Boolean(exportAnchorEl);
  const showPagination = ticketRows.length >= 100; // Determine if pagination should be shown

  const [isDescriptionValue, setDescriptionValue] = useState<string>('');
  const [isMaxLength, setMaxLength] = useState<number>(500);

  const [editDrawerOpen, setEditDrawerOpen] = useState<boolean>(false);
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [editingTicketNumber, setEditingTicketNumber] = useState<string | null>(null);
  const [isSuccessDialogOpen, setSuccessDialogOpen] = useState<boolean>(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);

  const [buttonLoading, setButtonLoading] = React.useState(false);
  const [gridFilterOptions, setGridFilterOptions] = useState<GetGridFilterOptionsResponse | null>(null);
  const [ticketTypes, setTicketTypes] = useState<TicketTypeDto[]>(null);
  const [isLoadingTicketTypes, setIsLoadingTicketTypes] = useState<boolean>(true);

  // Server-side state variables
  const [ticketsData, setTicketsData] = useState<any[]>([]);
  // Start with loading true - will be set to false after first data fetch completes
  const [isLoadingTickets, setIsLoadingTickets] = useState<boolean>(true);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);
  const exportPollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const gridRefreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const loadingButtonTimerRef = useRef<NodeJS.Timeout | null>(null);
  const initializeDataRef = useRef<(() => Promise<void>) | undefined>(undefined);

  const getDrawerOpenWidth = (macSize: boolean, laptopSize: boolean, laptopSmallSize: boolean): number => {
    if (macSize && !laptopSize) {
      return 190;
    } else if (laptopSize && !laptopSmallSize) {
      return 190;
    } else if (laptopSmallSize) {
      return 190;
    } else {
      return 214;
    }
  };

  const getDrawerCloseWidth = (macSize: boolean, laptopSize: boolean, laptopSmallSize: boolean): number => {
    if (macSize && !laptopSize) {
      return 210;
    } else if (laptopSize && !laptopSmallSize) {
      return 200;
    } else if (laptopSmallSize) {
      return 200;
    } else {
      return 245;
    }
  };

  const drawerOpenResponsiveWidth = getDrawerOpenWidth(macSize, laptopSize, laptopSmallSize);
  const drawerCloseResponsiveWidth = getDrawerCloseWidth(macSize, laptopSize, laptopSmallSize);

  const handleSuccessDialogClose = () => {
    setBulkSuccessDialogOpen(false);
    setSuccessDialogOpen(false);
  };

  // Search functionality handler
  const handleSearchSubmitDebounced = useCallback((searchValue: string) => {
    setSearchQuery(searchValue);
    setCurrentPage(1);
  }, []);

  const handleCancelDialogClose = () => {
    setBulkDiscardDialogOpen(false);
    setCancelDialogOpen(false);
  };

  const fetchGridFilterOptions = async (cancelled: { current: boolean }) => {
    try {
      const response = await ticketsApi.getGridFilterOptions();
      if (!cancelled.current) {
        setGridFilterOptions(response);
      }
    } catch (error) {
      if (!cancelled.current) {
        console.error('Error fetching filter options:', error);
      }
    }
  };

  // Function to get filterOptions for a column by matching field name
  const getFilterOptions = useCallback(
    (fieldName: string) => {
      return getFilterOptionsUtil(gridFilterOptions, fieldName);
    },
    [gridFilterOptions]
  );

  // Function to get column config for async filter operators
  const getColumnConfig = useCallback(
    (fieldName: string) => {
      return gridFilterOptions?.columns?.find(col => col.field?.toLowerCase() === fieldName.toLowerCase());
    },
    [gridFilterOptions]
  );

  // Function to get filter operators for a column (async search if supported, default otherwise)
  const getFilterOperators = useCallback(
    (fieldName: string) => {
      const columnConfig = getColumnConfig(fieldName);
      return createAsyncSearchFilterOperators({
        columnConfig,
        entity: 'tickets',
        staticOptions: columnConfig?.filterOptions,
      });
    },
    [getColumnConfig]
  );

  // Fetch all ticket types to check if any exist
  const fetchTicketTypes = async (cancelled: { current: boolean }) => {
    try {
      setIsLoadingTicketTypes(true);
      const response = await ticketTypesAPIInstance.getAllTicketTypes();
      if (!cancelled.current) {
        setTicketTypes(response);
      }
    } catch (error) {
      if (!cancelled.current) {
        console.error('Error fetching ticket types:', error);
        setTicketTypes([]);
      }
    } finally {
      if (!cancelled.current) {
        setIsLoadingTicketTypes(false);
      }
    }
  };

  // Helper function to get API field name from grid filter options
  const getApiFieldName = useCallback(
    (columnField: string): string => {
      return getApiFieldNameUtil(gridFilterOptions, columnField);
    },
    [gridFilterOptions]
  );

  // Function to convert API field names back to grid column field names
  // This is used when loading persisted state to convert API field names back to grid field names
  const getGridFieldName = useCallback(
    (apiField: string): string => {
      return getGridFieldNameUtil(gridFilterOptions, apiField);
    },
    [gridFilterOptions]
  );

  // Generic persistent grid state (sort, filter, density, column visibility)
  const {
    sortModel,
    filterModel: gridFilterModel,
    density,
    columnVisibilityModel,
    typeFilterSelection,
    isStateLoaded,
    getCombinedFilterModel,
    handleSortModelChange,
    handleFilterModelChange,
    handleDensityChange,
    handleColumnVisibilityModelChange,
    setTypeFilterSelection,
  } = usePersistentDataGridState(DataGridId.TicketsList, {
    enableTypeFilterPersistence: true,
    typeFilterFieldName: 'TicketTypeId',
    // Use the same field name converter as API calls to ensure consistency
    fieldNameConverter: getApiFieldName,
    // Convert API field names back to grid column field names when loading persisted state
    fieldNameReverseConverter: getGridFieldName,
    // Wait for gridFilterOptions to load before fetching persisted state
    // This ensures field name conversion can happen immediately when state is loaded
    isReadyToLoad: () => {
      return !!gridFilterOptions?.columns;
    },
  });

  // Ticket Type quick filter (AUG-363 - multi-select support) - use generic typeFilterSelection from hook
  // typeFilterSelection stores filter items, extract IDs for use
  const selectedTicketTypeIds = extractTypeFilterIds(typeFilterSelection);

  // Create a stable string representation for dependency tracking
  const selectedTicketTypeIdsKey = useMemo(() => {
    return createTypeFilterIdsKey(selectedTicketTypeIds);
  }, [selectedTicketTypeIds]);

  // Treat "all selected" as no backend filter to avoid sending large OR lists.
  const isAllTicketTypesSelected = useMemo(() => {
    return isAllTypesSelected(ticketTypes, selectedTicketTypeIds);
  }, [ticketTypes, selectedTicketTypeIds]);

  const apiTypeFilterSelection = useMemo(() => {
    return isAllTicketTypesSelected ? [] : typeFilterSelection;
  }, [isAllTicketTypesSelected, typeFilterSelection]);

  // Helper function to get API value from grid filter options
  const getApiValue = useCallback(
    (columnField: string, itemValue: any): any => {
      return getApiValueUtil(gridFilterOptions, columnField, itemValue);
    },
    [gridFilterOptions]
  );

  // Convert MUI Grid filter to API filter format
  const convertGridFilterToApiFilter = useCallback(
    (gridFilter: GridFilterModel): FilterModel => {
      return convertGridFilterToApiFilterUtil(gridFilter, getApiFieldName, getApiValue);
    },
    [getApiFieldName, getApiValue]
  );

  // Always prefer latest sort from grid API, then persisted state, then default.
  const getEffectiveSortModel = useCallback(() => {
    const gridSortModel = apiRef.current?.getSortModel?.() || [];
    if (gridSortModel.length > 0) {
      return [...gridSortModel];
    }

    if (sortModel.length > 0) {
      return [...sortModel];
    }

    return [{ field: 'createdAt', sort: 'desc' as const }];
  }, [apiRef, sortModel]);

  // Fetch tickets data from API
  const fetchTicketsData = async (request: any) => {
    // Cancel any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new AbortController for this request
    const currentController = new AbortController();
    abortControllerRef.current = currentController;

    try {
      setIsLoadingTickets(true);
      setTicketsError(null);

      // Add globalSearch to the request if searchQuery exists
      const requestWithSearch = {
        ...request,
        globalSearch: searchQuery || undefined,
      };

      const response = await ticketsApi.getTicketsGrid(requestWithSearch);

      // Only update state if this request wasn't cancelled
      if (!currentController.signal.aborted) {
        setTicketsData(response.data || []);
        setTotalCount(response.totalCount || 0);
        setTotalPages(response.totalPages || 0);
        setCurrentPage(response.page || 1);
        setPageSize(response.pageSize || 100);

        const initialColors = response.data.map((row, index) => ({
          id: row.id,
          color: getColorByIndex(index),
          lighterColor: getLighterColorByIndex(index),
        }));
        setAvatarBackgroundColors(initialColors);
        setIsLoadingTickets(false);
      }
    } catch (error: any) {
      // Don't show error or update loading state if request was cancelled
      if (error?.isCancelled || error?.status === 0 || error?.message === 'Request was cancelled') {
        console.log('Request cancelled - newer request initiated');
        return;
      }

      // Only update error state if this request wasn't cancelled
      if (!currentController.signal.aborted) {
        console.error('Error fetching tickets:', error?.message || error?.error || error);
        setIsLoadingTickets(false);
      }
    }
  };

  // Debounced filter change handler - triggers API call when filters are actually applied
  const debouncedFilterChange = useDebouncedCallback(async (newFilterModel: GridFilterModel) => {
    // Create separated filter models: column filters (AND) and global filters (OR)
    const { filterModel, globalFilterModel } = createSeparatedFilterModels(newFilterModel, apiTypeFilterSelection, getApiFieldName, getApiValue);

    await fetchTicketsData({
      page: 1, // Reset to first page when filters change
      pageSize: pageSize,
      globalSearch: searchQuery,
      sortModel: getEffectiveSortModel(),
      filterModel,
      globalFilterModel,
    });
  }, 500); // 0.5 second delay to batch filter changes

  // Server-side filtering handler
  const onFilterChange = createFilterChangeHandler({
    handleFilterModelChange,
    gridFilterModel,
    debouncedFilterChange,
  });

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    setSelectedRowId(rowId.toString());
  };

  const ButtonText = useCallback(() => {
    if (isMenuButtonText === 'All') {
      setMenuButtonText('Completed');
    }
    if (isMenuButtonText === 'Completed') {
      setMenuButtonText('All');
    }
  }, [isMenuButtonText]);

  const handleDialogClose = () => {
    setDialogOpen(false);
    setUnarchiveOpen(false);
    setUnarchiveSingleOpen(false);
    setArchiveSingleOpen(false);
    setDeleteDialogOpen(false);
  };

  // Handle single ticket delete
  const handleSingleDelete = (ticketId: string) => {
    setTicketsToDelete([ticketId]);
    setDeleteDialogOpen(true);
  };

  const handleBulkDelete = () => {
    if (selectedRows.length === 0) {
      showSnackbar('warning', 'Please select tickets to delete');
      return;
    }
    setTicketsToDelete(selectedRows as string[]);
    setDeleteDialogOpen(true);
  };

  // Execute delete operation
  const executeDelete = async () => {
    if (ticketsToDelete.length === 0) return;

    try {
      setIsDeleting(true);

      let response;
      const isPlural = ticketsToDelete.length > 1;

      if (ticketsToDelete.length === 1) {
        // Single ticket deletion
        response = await ticketsApi.deleteTicket(ticketsToDelete[0]);
      } else {
        // Multiple tickets deletion
        response = await ticketsApi.bulkDeleteTickets({
          ticketIds: ticketsToDelete,
        });
      }

      if (response) {
        showSnackbar('success', `Ticket${isPlural ? 's' : ''} deleted successfully.`);

        // Capture IDs before clearing state
        const deletedIds = new Set(ticketsToDelete.map(String));

        // Clear selection and close dialog
        setSelectedRows([]);
        setRowSelectionModel(false);
        setDeleteDialogOpen(false);
        setTicketsToDelete([]);

        // Optimistic removal: update local state immediately so the UI
        // reflects the deletion without waiting for ES to re-index.
        setTicketsData(prev => prev.filter(t => !deletedIds.has(String(t.id))));
        setTotalCount(prev => Math.max(0, prev - deletedIds.size));

        // Reconcile with ES after it has had time to index the deletion
        scheduleGridRefresh();
      } else {
        showSnackbar('error', `Failed to delete ticket${isPlural ? 's' : ''}`);
      }
    } catch (error: any) {
      console.error('Error deleting tickets:', error);
      const isPlural = ticketsToDelete.length > 1;
      const responseMessage = error?.error?.message || (typeof error?.error === 'string' ? error.error : null) || error?.message;
      showSnackbar('error', responseMessage || `Failed to delete ticket${isPlural ? 's' : ''}. Please try again.`);
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleClose = useCallback(() => {
    setAnchorProjectBtn(null);
    setSelectedRowId(null);
  }, []);

  // Export functionality
  const handleExport = async (format: 'Export' | 'Print' = 'Export') => {
    try {
      // Generate filename with timestamp
      const timestamp = formatExportTimestamp();
      const fileName = `Tickets List Export - ${timestamp}`;

      // Export based on selected format
      if (format === 'Export') {
        // Check if there are no tickets to export
        if (totalCount === 0) {
          showSnackbar('info', 'No tickets available to export.');
          return;
        }

        // Get visible columns in display order
        const visibleColumns = (apiRef.current?.getVisibleColumns() || [])
          .filter(col => {
            // Filter out internal columns (checkbox, actions, icons, etc.)
            if (col.field === '__check__' || col.field === 'Actions' || col.field === 'icons') {
              return false;
            }
            return true;
          })
          .map(col => col.field)
          .filter(Boolean); // Remove any undefined/null fields

        // Prepare separated filter models (column filters + global filters)
        const { filterModel: baseFilterModel, globalFilterModel } = createSeparatedFilterModels(
          gridFilterModel,
          apiTypeFilterSelection,
          getApiFieldName,
          getApiValue
        );
        let finalFilterModel: any = {
          items: [...(baseFilterModel.items || [])],
          linkOperator: baseFilterModel.linkOperator || 'And',
        };

        // Add selected row IDs filter if any rows are selected
        if (selectedRows && selectedRows.length > 0) {
          const selectedRowFilter = {
            field: 'Id',
            operator: 'isAnyOf',
            value: selectedRows as string[],
          };
          finalFilterModel.items.push(selectedRowFilter);
        }

        // Prepare export request with current grid state
        const exportRequest = {
          gridRequest: {
            sortModel:
              sortModel.length > 0
                ? sortModel.map(sort => ({
                    field: sort.field,
                    sort: sort.sort,
                  }))
                : [{ field: 'createdAt', sort: 'desc' }],
            filterModel: finalFilterModel,
            globalFilterModel: globalFilterModel,
            globalSearch: searchQuery || undefined, // Add global search query from search bar
          },
          options: {
            selectedColumns: visibleColumns.length > 0 ? visibleColumns : undefined, // Send visible columns in display order, or undefined for all
          },
        };

        // Start the export job
        const exportResponse = await ticketsApi.exportTicketsGrid(exportRequest);

        if (exportResponse.jobId) {
          // Handle async export with job polling
          const response = await pollExportJobStatus(exportResponse.jobId, fileName);
          console.log('🔄 Export response:', response);
        } else {
          // Handle sync export (direct file download)
          if (exportResponse.fileContents) {
            try {
              downloadFileFromBase64(exportResponse.fileContents, exportResponse.fileName || fileName, exportResponse.contentType);
              showSnackbar('success', 'Your export is ready and has been downloaded.');
            } catch (error) {
              console.error('Error downloading file:', error);
              showSnackbar('error', "We couldn't complete the export. Please try again.");
            }
          }
        }
      } else if (format === 'Print') {
        apiRef.current.exportDataAsPrint({
          fileName: fileName,
          allColumns: false,
        });
        showSnackbar('success', 'Print preview opened successfully');
      }
    } catch (error) {
      console.error(`Error exporting ${format} file:`, error);
      showSnackbar('error', "We couldn't complete the export. Please try again.");
    }
  };

  // Poll export job status and download when complete
  const pollExportJobStatus = async (jobId: string, fileName: string) => {
    const maxAttempts = 60;
    let attempts = 0;

    const preparingTracker = createPreparingProgressTracker(showSnackbar);
    preparingTracker.start();

    const poll = async () => {
      try {
        attempts++;
        const statusResponse = await ticketsApi.pollExportStatus(jobId);

        if (statusResponse.status === 'completed') {
          preparingTracker.stop();

          const progressTracker = createDownloadProgressTracker(showSnackbar);
          progressTracker.start();

          try {
            const fileBlob = await ticketsApi.downloadExportFile(jobId);
            progressTracker.stop();

            try {
              downloadFileFromBlob(fileBlob, fileName);
              showSnackbar('success', 'Your export is ready and has been downloaded.');
            } catch (error) {
              console.error('Error downloading file:', error);
              showSnackbar('error', "We couldn't complete the export. Please try again.");
            }
          } catch (error) {
            progressTracker.stop();
            console.error('Error downloading file:', error);
            showSnackbar('error', "We couldn't complete the export. Please try again.");
          }
        } else if (statusResponse.status === 'failed') {
          preparingTracker.stop();
          showSnackbar('error', "We couldn't complete the export. Please try again.");
        } else if ((statusResponse.status === 'queued' || statusResponse.status === 'processing') && attempts < maxAttempts) {
          exportPollTimeoutRef.current = setTimeout(poll, 2000);
        } else if (attempts >= maxAttempts) {
          preparingTracker.stop();
          showSnackbar('error', "We couldn't complete the export. Please try again.");
        }
      } catch (error) {
        preparingTracker.stop();
        console.error('Error polling export status:', error);
        showSnackbar('error', "We couldn't complete the export. Please try again.");
      }
    };

    poll();
  };

  const handleExportButtonClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setExportAnchorEl(event.currentTarget);
  }, []);

  const handleExportMenuClose = useCallback(() => {
    setExportAnchorEl(null);
  }, []);

  const setLocalStorageValues = (params: any) => {
    const ticketForm = params.row.ticketForm;
    const ticketFormsMap: any = {
      'Preventive Maintenance': 'Preventive Maintenance',
      'Corrective Maintenance': 'Corrective Maintenance',
      'Operational Visit': 'Operational Visit',
      'Site Assessment': 'Site Assessment',
      SAR: 'SAR',
      'C&I Acceptance': 'C&I Acceptance',
      PAC: 'PAC',
      'Backhaul Troubleshooting': 'Backhaul Troubleshooting',
      'Site Access Management': 'Site Access Management',
      'Performance Testing': 'Performance Testing',
      'Performance Check': 'Performance Check',
      'Asset Decommissioning': 'Asset Decommissioning',
      'Asset Audit': 'Asset Audit',
    };

    if (ticketFormsMap[ticketForm]) {
      localStorage.setItem('workFlow', ticketFormsMap[ticketForm]);
    }
    localStorage.setItem('TicketID', params.value);
    localStorage.setItem('TicketStatus', params.row.status);
  };

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);

  const avatarColorMap = useMemo(
    () => new Map(avatarBackgroundColors.map(c => [c.id, c.color])),
    [avatarBackgroundColors]
  );

  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: 'ticketId',
        headerName: 'Ticket ID',
        minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
        flex: 1,
        type: 'string',
        display: 'flex',
        hideable: false, // Ticket ID cannot be hidden
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={180} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  Ticket ID
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: any) => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={180} />
              ) : (
                <Box
                  sx={{
                    '& a': {
                      color: 'text.primary',
                      textDecoration: 'none',
                      fontWeight: '500',
                      minWidth: '100%',
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    },
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Link
                    href={paths.dashboard.tickets.mainRouteDetail + '/' + params.row.id + '/' + encodeURIComponent(params.row.ticketId) + '/' + 'summary'}
                    onClick={() => {
                      setLocalStorageValues(params);
                    }}
                    onAuxClick={e => {
                      // Handle right-click or middle-click to ensure localStorage is set
                      if (e.button === 1 || e.button === 2) {
                        setLocalStorageValues(params);
                      }
                    }}
                  >
                    {params.value}
                  </Link>
                  <Tooltip title={params.row.description} placement='right'>
                    <SvgIcon
                      className='descriptionIcon'
                      sx={{
                        fontSize: 14,
                        color: theme => (theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900'),
                        ml: '4px',
                      }}
                    >
                      <FontAwesomeIcon icon={faCircleInfo} />
                    </SvgIcon>
                  </Tooltip>
                </Box>
              )}
            </>
          );
        },
      },
      {
        field: 'ticketTypeName',
        headerName: 'Type',
        minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
        flex: 1,
        type: 'singleSelect',
        display: 'flex',
        valueOptions: getFilterOptions('ticketTypeName'),
        renderCell: (params: any) => {
          return <>{loading ? <Skeleton animation='wave' variant='rounded' width={120} /> : params.value}</>;
        },
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={120} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  Type
                </Typography>
              )}
            </>
          );
        },
      },
      {
        field: 'formName',
        headerName: 'Form',
        minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
        flex: 1,
        display: 'flex',
        type: 'string',
        renderCell: (params: any) => {
          return <>{loading ? <Skeleton animation='wave' variant='rounded' width={120} /> : params.value}</>;
        },
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={120} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  Form
                </Typography>
              )}
            </>
          );
        },
      },
      {
        field: 'locations',
        headerName: 'Location',
        minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
        flex: 1,
        type: 'singleSelect',
        valueOptions: getFilterOptions('locations'),
        filterOperators: getFilterOperators('locations'),
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={80} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  Location
                </Typography>
              )}
            </>
          );
        },

        renderCell: (params: any) => {
          const items = parseJsonSafe<Array<{ label?: string; value?: string }>>(params?.value, []);
          if (loading) {
            return <Skeleton animation='wave' variant='rounded' width={150} />;
          }
          if (!items.length) {
            return null;
          }
          const first = items[0];
          const remaining = items.length - 1;
          const remainingLabels =
            remaining > 0
              ? items
                  .slice(1)
                  .map((x: any) => x?.label)
                  .filter(Boolean)
              : [];
          return (
            <Stack direction='row' gap={0.5} alignItems='center'>
              <NextLink
                title={first?.label}
                key={first?.value}
                href={`/dashboard/locations/location-details/${first?.value}/${encodeURIComponent(first?.label)}/summary`}
                target='_blank'
                rel='noopener noreferrer'
                passHref
                style={{ textDecoration: 'none' }}
              >
                <Typography variant='body2' color='text.primary' sx={{ textDecoration: 'none !important', cursor: 'pointer' }}>
                  {(first?.label || '').length > 15 ? `${(first?.label || '').slice(0, 15)}...` : first?.label || ''}
                </Typography>
              </NextLink>
              {remaining > 0 && (
                <Tooltip title={remainingLabels.join(', ')} placement='top' arrow>
                  <Chip
                    label={`+${remaining}`}
                    size='small'
                    variant='outlined'
                    sx={{ height: 20, borderRadius: 1.5, fontSize: 12, px: 0.5, cursor: 'pointer' }}
                  />
                </Tooltip>
              )}
            </Stack>
          );
        },
      },
      {
        field: 'currentStatusName',
        headerName: 'Status',
        minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
        flex: 1,
        type: 'singleSelect',
        valueOptions: getFilterOptions('currentStatusName'),
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={80} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  Status
                </Typography>
              )}
            </>
          );
        },

        renderCell: (params: any) => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <SeverityPill
                  sx={theme => ({
                    color: params.row.statusColor,
                    backgroundColor:
                      theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(params.row.statusColor || theme.palette.primary.main, 0.2),
                    borderColor: convertHexToRGBA(params.row.statusColor || theme.palette.primary.main, 0.2),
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
        field: 'priorityName',
        headerName: 'Priority',
        minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
        flex: 1,
        type: 'singleSelect',
        valueOptions: getFilterOptions('priorityName'),
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={80} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  Priority
                </Typography>
              )}
            </>
          );
        },

        renderCell: (params: any) => {
          let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
          switch (params.row.ticketPriorityId) {
            case 1:
              color = 'info';
              break;
            case 2:
              color = 'primary';
              break;
            case 3:
              color = 'warning';
              break;
            case 4:
              color = 'error';
              break;
            default:
              color = 'secondary';
          }

          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={80} />
              ) : (
                <Stack alignItems='center' gap={2} direction='row'>
                  <SvgIcon fontSize='small' sx={{ color: theme.palette[color].main, width: '14px' }}>
                    <FontAwesomeIcon icon={faFlagPennant} />
                  </SvgIcon>
                  <Typography
                    sx={theme => ({
                      color: 'text.primary',
                      textTransform: 'capitalize',
                    })}
                    variant='body2'
                  >
                    {params.value || '--'}
                  </Typography>
                </Stack>
              )}
            </>
          );
        },
      },
      {
        field: 'assignees',
        headerName: 'Assignee',
        minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
        flex: 1,
        type: 'singleSelect',
        filterOperators: getFilterOperators('assignees'),
        display: 'flex',
        renderCell: (params: any) => {
          const items = parseJsonSafe<unknown[]>(params?.value, Array.isArray(params?.value) ? params.value : []);
          if (loading) {
            return <Skeleton animation='wave' variant='rounded' width={130} />;
          }
          if (!items.length) return null;
          return items.length > 1 ? (
            <AvatarGroup
              max={5}
              sx={{
                '& .MuiAvatarGroup-avatar': {
                  height: 25,
                  width: 25,
                },
              }}
            >
              {items.map((user: any, index: number) => {
                const displayName = typeof user === 'string' ? user : user?.label || user?.name || user?.fullName || '';
                return (
                  <Tooltip title={displayName} key={`${displayName}-${index}`}>
                    <Avatar
                      className={'Class-' + index}
                      sx={{
                        width: '25px',
                        marginRight: '2px',
                        height: '25px',
                        fontSize: '12px',
                        backgroundColor: avatarColorMap.get(params.row.id) || theme.palette.background.paper,
                      }}
                      {...stringAvatar(displayName)}
                    />
                  </Tooltip>
                );
              })}
            </AvatarGroup>
          ) : (
            items.map((user: any, index: number) => {
              const displayName = typeof user === 'string' ? user : user?.label || user?.name || user?.fullName || '';
              return (
                <Box key={`${displayName}-${index}`}>
                  <Stack direction='row' gap={1} alignItems='center'>
                    <Avatar
                      sx={{
                        width: '25px',
                        height: '25px',
                        fontSize: '12px',
                        backgroundColor: avatarColorMap.get(params.row.id) || theme.palette.background.paper,
                      }}
                      {...stringAvatar(displayName)}
                    />
                    {displayName}
                  </Stack>
                </Box>
              );
            })
          );
        },
      },
      {
        field: 'createdByUserName',
        headerName: 'Created By',
        minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
        flex: 1,
        display: 'flex',
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={130} />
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
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={130} />
            ) : (
              <>
                {params.value.length > 1 ? (
                  <Box>
                    <Stack direction='row' gap={1} alignItems='center'>
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor: avatarColorMap.get(params.row.id) || theme.palette.background.paper,
                        }}
                        {...stringAvatar(params.value)}
                      />
                      {params.value}
                    </Stack>
                  </Box>
                ) : (
                  <></>
                )}
              </>
            )}
          </>
        ),
      },
      {
        field: 'createdAt',
        headerName: 'Created On',
        minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
        flex: 1,
        type: 'dateTime',
        display: 'flex',
        valueGetter: (value: any) => (value ? new Date(value) : null),
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={120} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  Created On
                </Typography>
              )}
            </>
          );
        },
        renderCell: params => (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%'>
                {' '}
                {params?.value && dayjs(params.value).isValid() ? dayjs(params.value).format('YYYY-MMM-DD h:mm A') : '--'}
              </Box>
            )}
          </>
        ),
      },
      {
        field: 'Actions',
        filterable: false,
        hideable: false,
        headerName: '',
        type: 'string',
        editable: false,
        disableColumnMenu: true,
        sortable: false,
        maxWidth: 60,
        align: 'center',
        cellClassName: 'option-cell',
        flex: 1,
        display: 'flex',
        renderCell: (params: any) => (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' height={30} width={30} />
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
    ],
    [loading, isFeatureEnabled, drawerOpenResponsiveWidth, drawerCloseResponsiveWidth, avatarColorMap, theme, getFilterOptions, getFilterOperators]
  );

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [createDrawer, setCreateDrawer] = React.useState(false);
  const resetTicketCreationFormRef = React.useRef<(() => void) | null>(null);

  const createDrawerOpen = React.useCallback(() => {
    setCreateDrawer(true);
  }, []);

  const createDrawerCloseByMistake = React.useCallback(() => {
    setCancelDialogOpen(true);
  }, []);

  // Create Drawer Items Start

  const [locationsOptions, setLocationsOptions] = useState<string[]>([]);
  const [locationsLoading, setLocationsLoading] = useState<boolean>(false);

  const [assigneesOptions, setAssigneesOptions] = useState<{ id: string; name: string }[]>([]);
  const [assigneesLoading, setAssigneesLoading] = useState<boolean>(false);


  const [selectedTicketType, setSelectedTicketType] = useState<string[]>([]);
  const [selectedTicketForm, setSelectedTicketForm] = useState<string[]>([]);
  const [selectedTravelFrom, setSelectedTravelFrom] = useState<string[]>([]);
  const [isStartDate, setStartDate] = useState<any>(null);
  const [isEndDate, setEndDate] = useState<any>(null);
  const [selectedTravelTo, setSelectedTravelTo] = useState<string[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<string[]>([]);
  const [singleLocationSelected, setSingleLocationSelected] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');
  const [assigneeCount, setAssigneeCount] = useState<any | null>([]);
  const [employeeCount, setEmployeeCount] = useState<any | null>([]);
  const [files, setFiles] = useState<File[]>([]);

  const [priority, setPriority] = useState('');
  const [priorities, setPriorities] = useState<string[]>([]);
  const [prioritiesLoading, setPrioritiesLoading] = useState<boolean>(false);

  const handlePriority = (event: React.MouseEvent<HTMLElement>, newPriority: string) => {
    setPriority(newPriority);
  };

  const [ticketTypesApi, setTicketTypesApi] = useState<string[]>([]);
  const [ticketTypesLoading, setTicketTypesLoading] = useState<boolean>(false);
  const [workflowOptions, setWorkflowOptions] = useState<string[]>([]);
  const [workflowLoading, setWorkflowLoading] = useState<boolean>(false);
  const [ticketTypeConfiguration, setTicketTypeConfiguration] = useState<any>(null);
  const [configurationLoading, setConfigurationLoading] = useState<boolean>(false);

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any): string => {
    if (Array.isArray(name)) {
      // Handle array of names
      return name
        .map((item: any) => {
          if (Array.isArray(item)) {
            // Handle nested arrays
            return generateAvatarInitials(item); // Recursively call generateAvatarInitials
          } else if (typeof item === 'string') {
            const nameParts = item.split(' ');
            return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
          }
          return '';
        })
        .join('');
    } else if (typeof name === 'string') {
      // Handle single string name
      const nameParts = name?.split(' ');
      return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    } else {
      return '';
    }
  };

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li key={key} {...props}>
      <Stack direction='row' alignItems='center' spacing={1}>
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor: avatarColorMap.get(option.id) || theme.palette.background.paper,
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography variant='body2'>{option.name}</Typography>
      </Stack>
    </li>
  );


  const resetTheForm = () => {
    // Reset local page state
    setPriority('');
    setAssigneeCount([]);
    setEmployeeCount([]);
    setLocationInputValue('');
    setSelectedTicketForm(['']);
    setSelectedTicketType(['']);
    setSingleLocationSelected(false);
    setSelectedLocations(false);
    setLocationInputValue('');
    setSelectedLocationRows([]);
    clearSelectionClose();
    setBulkFormReset(true);
    setSelectedVehicle([]);
    setStartDate(null);
    setEndDate(null);
    setSelectedTravelFrom([]);
    setSelectedTravelTo([]);
    handleStepperUpdate('', '');
    setImportSuccessful(false);

    // Reset the ticket creation form state (managed by useTicketCreation hook)
    if (resetTicketCreationFormRef.current) {
      resetTicketCreationFormRef.current();
    }
  };

  const loadingButtonTimer = () => {
    setButtonLoading(true);
    if (loadingButtonTimerRef.current) {
      clearTimeout(loadingButtonTimerRef.current);
    }
    loadingButtonTimerRef.current = setTimeout(() => {
      loadingButtonTimerRef.current = null;
      setButtonLoading(false);
      resetTheForm();
    }, 2000);
  };

  // Create Drawer Items End

  // Location Drawer Start

  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [selectedLocationRows, setSelectedLocationRows] = React.useState<any>([]);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [showAllRows, setShowAllRows] = React.useState(true);
  const [selectedLocations, setSelectedLocations] = useState(false);

  const createDrawerClose = React.useCallback(() => {
    const hasLocationAndAssignee = locationInputValue !== '' && assigneeCount.length > 0 && priority !== '';
    const hasEmployeeAndTravel = employeeCount.length > 0 && selectedTravelFrom.length > 0 && selectedTravelTo.length > 0;
    const hasSelectedLocations = !!selectedLocations; // Convert selectedLocations to a boolean

    if (hasLocationAndAssignee || hasEmployeeAndTravel || hasSelectedLocations) {
      setCreateDrawer(false);
    }
  }, [locationInputValue, assigneeCount, priority, employeeCount, selectedTravelFrom, selectedTravelTo, selectedLocations]);
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });
  const clearSelectionClose = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const [openDrawer, setOpenDrawer] = React.useState(false);

  const locationDrawerClose = () => {
    setOpenDrawer(false);
  };

  const [steps1, setSteps1] = useState(['Select Method', 'Select Workflow', 'Create Bulk Tickets']);
  const [isTrimmedType, setTrimmedType] = useState('');

  const handleStepperUpdate = (type: string, workflow: string) => {
    console.log('Type:', type);
    console.log('Workflow:', workflow);

    // Trim strings to avoid issues with extra spaces
    const trimmedType = type.trim();
    const trimmedWorkflow = workflow.trim();

    // Add 'Select Location(s)' step only when Asset and Asset Decommissioning are selected
    if (trimmedType === 'Assets' && trimmedWorkflow === 'Asset Decommissioning') {
      console.log('Helloo Stepper');
      setSteps1(['Select Method', 'Select Workflow', 'Select Location(s)', 'Create Bulk Tickets']);
    } else if (trimmedType === 'Bulk Upload' && trimmedWorkflow === 'CSV') {
      setSteps1(['Select Method', 'Create Template', 'Validate Data']);
    } else {
      // Reset to the original steps if not selected
      setSteps1(['Select Method', 'Select Workflow', 'Create Bulk Tickets']);
    }
    setTrimmedType(trimmedType);
  };

  const [isUploadDone, setUploadDone] = useState<boolean>(false);
  const [isImportDone, setImportDone] = useState<boolean>(false);
  const [isValidateDone, setValidateDone] = useState<boolean>(false);
  const [isReviewDone, setReviewDone] = useState<boolean>(false);
  const [isImportSuccessful, setImportSuccessful] = useState<boolean>(false);
  const [isErrorEditable, setErrorEditable] = useState(false);
  const [rowWithErrors, setRowWithErrors] = useState<TaskRow[]>([]);

  const isNextDisabled = () => {
    if (activeStep === 0) {
      return true; // Disabled if condition1 is true
    } else if (activeStep === 1 && isTrimmedType === 'Bulk Upload' && isUploadDone === false) {
      return true; // Enabled if condition2 is true
    } else if (activeStep === 2 && isTrimmedType === 'Bulk Upload' && isImportDone === false) {
      return true; // Enabled if condition2 is true
    } else {
      return false; // Default disabled state
    }
  };

  const [activeStep, setActiveStep] = useState(0);
  const [completed] = useState<{
    [k: number]: boolean;
  }>({});

  const totalSteps = () => {
    return steps1.length;
  };

  const completedSteps = () => {
    return Object.keys(completed).length;
  };

  const handleStep = (step: number) => () => {
    setActiveStep(step);
  };

  const isLastStep = () => {
    return activeStep === totalSteps() - 1;
  };

  const allStepsCompleted = () => {
    return completedSteps() === totalSteps();
  };

  const handleNext = () => {
    const newActiveStep =
      isLastStep() && !allStepsCompleted()
        ? // It's the last step, but not all steps have been completed,
          // find the first step that has not been completed
          steps1.findIndex((step, i) => !(i in completed))
        : activeStep + 1;

    // Set the new active step and reset bulkFormReset
    setActiveStep(newActiveStep);
    setBulkFormReset(false); // Ensure you reset bulkFormReset after setting the active step

    console.log('bulkFormReset', bulkFormReset);
  };

  const [openBulkCreationDrawer, setOpenBulkCreationDrawer] = React.useState(false);

  const BulkCreationDrawerOpen = useCallback(() => {
    setOpenBulkCreationDrawer(true);
  }, []);
  const BulkCreationDrawerClose = () => {
    setOpenBulkCreationDrawer(false);
    resetTheForm();
  };



  useEffect(() => {
    const initialColors = ticketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (locationInputValue != '') {
      setSingleLocationSelected(true);
    } else {
      setSingleLocationSelected(false);
    }

    const isHeaderCreateTicket = localStorage.getItem('createTicket') === 'true';

    if (isHeaderCreateTicket) {
      setCreateDrawer(true);
    }

    if (isMounted()) {
      setComponent(<NavInfo title='Tickets' showProjectInfo={false} subTitle='Efficiently manage and monitor all ticket data within a centralized system' />);
    }
  }, [isMounted, setComponent, locationInputValue]);

  useEffect(() => {
    const cancelled = { current: false };
    fetchGridFilterOptions(cancelled);
    fetchTicketTypes(cancelled);
    return () => {
      cancelled.current = true;
    };
  }, []);

  // Initialize tickets data function
  const initializeData = useCallback(async () => {
    // Don't fetch data until persistent state is loaded
    if (!isStateLoaded) {
      return;
    }

    try {
      // Create separated filter models: column filters (AND) and global filters (OR)
      const { filterModel, globalFilterModel } = createSeparatedFilterModels(gridFilterModel, apiTypeFilterSelection, getApiFieldName, getApiValue);

      await fetchTicketsData({
        page: currentPage,
        pageSize: pageSize,
        globalSearch: searchQuery,
        sortModel: getEffectiveSortModel(),
        filterModel,
        globalFilterModel,
      });
    } catch (error) {
      console.error('Error initializing tickets data:', error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize, searchQuery, sortModel, isStateLoaded, selectedTicketTypeIdsKey]); // Include selectedTicketTypeIdsKey to re-fetch when type filter changes

  // Keep ref in sync so scheduled callbacks always call the latest version
  useEffect(() => {
    initializeDataRef.current = initializeData;
  }, [initializeData]);

  // Schedules a grid re-fetch after a delay to account for ES eventual consistency.
  // Uses the ref so the timeout always invokes the latest initializeData (no stale closures).
  const scheduleGridRefresh = useCallback((delayMs: number = ES_REINDEX_DELAY) => {
    if (gridRefreshTimeoutRef.current) {
      clearTimeout(gridRefreshTimeoutRef.current);
    }
    gridRefreshTimeoutRef.current = setTimeout(() => {
      gridRefreshTimeoutRef.current = null;
      initializeDataRef.current?.();
    }, delayMs);
  }, []);

  // Fetch tickets data when page, pageSize, sortModel, or filterModel changes
  // Only fetch data after persistent state is loaded
  useEffect(() => {
    // Only fetch if ticket types have been loaded and state is loaded
    if (!isLoadingTicketTypes && ticketTypes?.length > 0 && isStateLoaded) {
      initializeData();
    }

    // Cleanup: abort any pending requests when dependencies change or component unmounts
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [initializeData, isLoadingTicketTypes, ticketTypes?.length, isStateLoaded]);

  useEffect(() => {
    return () => {
      if (exportPollTimeoutRef.current) {
        clearTimeout(exportPollTimeoutRef.current);
      }
      if (gridRefreshTimeoutRef.current) {
        clearTimeout(gridRefreshTimeoutRef.current);
      }
      if (loadingButtonTimerRef.current) {
        clearTimeout(loadingButtonTimerRef.current);
      }
    };
  }, []);

  // Re-apply field name conversion when gridFilterOptions loads
  // This ensures filters loaded from persisted state are converted to grid field names
  useGridFieldNameConversion(gridFilterOptions, gridFilterModel, getGridFieldName, handleFilterModelChange);

  // Handle pagination model changes
  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setCurrentPage(newModel.page + 1); // Convert from 0-based to 1-based
    setPageSize(newModel.pageSize);
  };

  // Update pagination model when currentPage or pageSize changes (for MUI DataGrid)
  useEffect(() => {
    setPaginationModel({
      page: currentPage - 1,
      pageSize: pageSize,
    });
  }, [currentPage, pageSize]);



  /**
   * Clear all filters
   */
  const clearFilters = createClearFiltersHandler({
    setTypeFilterSelection,
    typeFilterFieldName: 'TicketTypeId',
    handleFilterModelChange,
    setPaginationModel,
  });

  // AUG-363: Ticket Type multi-select quick filter helpers
  const ALL_TICKET_TYPES_VALUE = 'All';

  const handleTicketTypeFilter = createTypeFilterHandler({
    setTypeFilterSelection,
    typeFilterFieldName: 'TicketTypeId',
    allTypes: ticketTypes || [],
    selectedTypeIds: selectedTicketTypeIds,
    setCurrentPage,
    allTypesValue: ALL_TICKET_TYPES_VALUE,
  });

  const dataGridSlotProps = useMemo(
    () => ({
      panel: {
        anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
        ...(isFilterActive === false && {
          placement: 'bottom-end' as const,
        }),
      },
      toolbar: {
        setFilterButtonEl,
        setColumnsButtonEl,
        setFilterActive,
        loadingState: loading,
        RowSelectionModel: rowSelectionModel,
        showCustomFilterButton: false,
        showCreateButton: false,
        showFilterButton: true,
        excelOptions: {
          fileName: `Tickets List Export ${formatExportTimestamp()}.xlsx`,
          sheetName: 'Ticket',
        },
        showTrashButton: true,
        onTrashButtonClick: handleBulkDelete,
        showExportButton: true,
        onExportButtonClick: handleExportButtonClick,
        exportButtonText: 'Export',
        exportButtonIcon: faDownload,
        exportAnchorEl: exportAnchorEl,
        setExportAnchorEl: setExportAnchorEl,
        openExportMenu: openExportMenu,
        handleExportMenuClose: handleExportMenuClose,
        exportMenuItems: [
          {
            label: 'Export',
            icon: faDownload,
            onClick: () => {
              handleExport('Export');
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
        showSearchBar: true,
        searchPlaceholder: 'Search tickets...',
        enableRealTimeFiltering: false,
        onSearchSubmit: handleSearchSubmitDebounced,
        buttonText: 'Create',
        onCreateButtonClick: () => {
          createDrawerOpen();
        },
        showCustomMenuButton: false,
        customMenuButtonProps: {
          buttonText: 'Create',
          startIcon: faPlus,
          menuIconSizeLG: 20,
          buttonVariant: 'contained',
          menuItems: [
            {
              icon: faBallotCheck,
              title: 'Create Ticket',
              onClick: () => {
                createDrawerOpen();
                handleClose();
              },
            },
            {
              icon: faRectangleVerticalHistory,
              title: 'Create Bulk Ticket',
              onClick: () => {
                BulkCreationDrawerOpen();
                handleClose();
              },
            },
          ],
        },
        showCustomGroupButton: true,
        customGroupButtonProps: {
          buttonText: 'Create',
          startIcon: faPlus,
          buttonVariant: 'contained',
          onButtonClick: () => {
            createDrawerOpen();
          },
          menuItems: [
            {
              icon: faBallotCheck,
              title: 'Single Ticket',
              onClick: () => {
                createDrawerOpen();
                handleClose();
              },
            },
            {
              icon: faRectangleVerticalHistory,
              title: 'Bulk Tickets',
              onClick: () => {
                BulkCreationDrawerOpen();
                handleClose();
              },
            },
          ],
        },
        resetFilters: clearFilters,
        showCustomChecklistButton: true,
        customChecklistButtonProps: {
          buttonText: 'Ticket Type',
          endIcon: faAngleDown,
          buttonColor: 'inherit',
          buttonVariant: 'text',
          multiSelectSelectedValues: selectedTicketTypeIds,
          allSelected: isAllTicketTypesSelected,
          menuItems: [
            {
              title: 'All',
              value: ALL_TICKET_TYPES_VALUE,
              onClick: () => {
                handleTicketTypeFilter(ALL_TICKET_TYPES_VALUE);
              },
            },
            ...(ticketTypes || []).map(type => ({
              title: type.name || type.typeName,
              value: type.id,
              onClick: () => handleTicketTypeFilter(type.id),
            })),
          ],
        },
        showCustomMenuButton2: false,
        customMenuButtonProps2: {
          endIcon: faAngleDown,
          buttonColor: 'inherit',
          buttonText: (
            <>
              <Stack direction='row'>
                <Typography variant='body2'>View:&nbsp;</Typography>
                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                  {isMenuButtonText}
                </Typography>
              </Stack>
            </>
          ),
          buttonVariant: 'text',
          menuItems: [
            {
              icon: faMemoCircleCheck,
              title: isMenuButtonText === 'All' ? 'Completed' : 'All',
              text: isMenuButtonText === 'All' ? 'View completed projects' : 'View all projects',
              onClick: () => {
                ButtonText();
              },
            },
          ],
        },
        showEllipsisMenuButton: false,
        showEllipsisButton: false,
        onCustomButtonClick: () => {
          setDialogOpen(true);
        },
        onCustomButtonClick1: () => {
          setUnarchiveOpen(true);
        },
        menuItems: [
          {
            text: 'Delete',
            onClick: () => {
              handleClose();
              setUnarchiveSingleOpen(true);
            },
          },
        ],
      } as unknown as CustomToolbarProps,
      columnsPanel: {
        sx: {
          [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
            display: 'none',
          },
        },
      },
    }),
    [
      isFilterActive,
      filterButtonEl,
      columnsButtonEl,
      loading,
      rowSelectionModel,
      exportAnchorEl,
      openExportMenu,
      selectedTicketTypeIds,
      isAllTicketTypesSelected,
      ticketTypes,
      isMenuButtonText,
      handleTicketTypeFilter,
      clearFilters,
      handleBulkDelete,
      handleExportButtonClick,
      handleExport,
      handleExportMenuClose,
      handleSearchSubmitDebounced,
      createDrawerOpen,
      handleClose,
      BulkCreationDrawerOpen,
      ButtonText,
    ]
  );

  return (
    <>
      {/* Show loading state while fetching ticket types */}
      {isLoadingTicketTypes ? (
        <Card>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: tabletSize ? 'calc(100vh - 242px)' : 'calc(100vh - 126px)',
            }}
          >
            <LinearProgress sx={{ width: '200px' }} />
          </Box>
        </Card>
      ) : ticketTypes?.length === 0 && isLoadingTickets == false ? (
        // Empty state when no ticket types exist
        <Card>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: tabletSize ? 'calc(100vh - 242px)' : 'calc(100vh - 126px)',
              textAlign: 'center',
              padding: 4,
            }}
          >
            <SvgIcon
              sx={{
                fontSize: 80,
                color: 'text.secondary',
                mb: 2,
              }}
            >
              <FontAwesomeIcon icon={faFileCircleQuestion} />
            </SvgIcon>
            <Typography variant='h5' sx={{ mb: 1, fontWeight: 600 }}>
              No ticket types configured
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 3, maxWidth: 500 }}>
              You need to create at least one Ticket Type before you can create tickets.
            </Typography>
            <Button
              variant='contained'
              color='primary'
              onClick={() => {
                // Navigate to Configuration > Create Type
                router.push(paths.dashboard.ticketTypes.index);
              }}
            >
              Tickets Configuration
            </Button>
          </Box>
        </Card>
      ) : ticketTypes?.length > 0 &&
        !isLoadingTickets &&
        ticketsData?.length === 0 &&
        !searchQuery &&
        gridFilterModel.items.length === 0 &&
        selectedTicketTypeIds.length === 0 &&
        isLoadingTickets == false ? (
        // Empty state when ticket types exist but no tickets have been created (and no active filters/search)
        <Card>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: tabletSize ? 'calc(100vh - 242px)' : 'calc(100vh - 126px)',
              textAlign: 'center',
              padding: 4,
            }}
          >
            <SvgIcon
              sx={{
                fontSize: 80,
                color: 'text.secondary',
                mb: 2,
              }}
            >
            </SvgIcon>
            <Typography variant='h5' sx={{ mb: 1, fontWeight: 600 }}>
              No tickets have been created yet
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 3, maxWidth: 500 }}>
              Use the <strong>+ Create</strong> button to create the first ticket in the system.
            </Typography>
            <Button
              variant='contained'
              color='success'
              startIcon={<FontAwesomeIcon icon={faPlus} />}
              onClick={() => {
                createDrawerOpen();
              }}
            >
              Create Ticket
            </Button>
          </Box>
        </Card>
      ) : (
        // Normal grid view when tickets exist
        <Card>
          <div
            style={{
              height: tabletSize ? 'calc(100vh - 242px)' : 'calc(100vh - 126px)',
              width: '100%',
            }}
          >
            <StyledDataGrid
              apiRef={apiRef}
              rows={ticketsData}
              columns={columns}
              density={density}
              onDensityChange={handleDensityChange}
              disableVirtualization
              sx={{
                ...dataGridStylesListView,
                '& .MuiDataGrid-cell--pinnedRight': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : `${theme.palette.background.paper} !important`,
                  outline: 'transparent',
                },
                '& .MuiDataGrid-row:hover': {
                  backgroundColor: `${theme.palette.action.hover} !important`,

                  '& .MuiDataGrid-cell--pinnedRight': {
                    backgroundColor: `${theme.palette.action.hover} !important`,
                  },
                },
                '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedRight': {
                  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.background.default : theme.palette.grey[100],
                  outline: 'transparent',
                },
              }}
              // Server-side modes
              paginationMode='server'
              paginationModel={paginationModel}
              onPaginationModelChange={handlePaginationModelChange}
              rowCount={totalCount}
              sortingMode='server'
              sortModel={sortModel}
              onSortModelChange={handleSortModelChange}
              filterMode='server'
              filterModel={gridFilterModel}
              onFilterModelChange={onFilterChange}
              columnVisibilityModel={Object.keys(columnVisibilityModel).length ? columnVisibilityModel : undefined}
              onColumnVisibilityModelChange={(newModel: any) => {
                // Ensure Ticket ID is always visible
                const updatedModel = {
                  ...newModel,
                  ticketId: true,
                };
                handleColumnVisibilityModelChange(updatedModel);
              }}
              loading={isLoadingTickets}
              pagination
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                columns: {
                  columnVisibilityModel: {
                    // Default visible columns: ticketId, ticketTypeName, statusCategoryName, currentStatusName, createdByUserName, createdAt
                    // Hide other optional columns by default
                    location: false,
                    priority: false,
                    project: false,
                    completionDate: false,
                    plannedDate: false,
                  },
                },
                pinnedColumns: {
                  left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticketId'],
                  right: ['Actions'],
                },
              }}
              getRowClassName={(params: any) =>
                `super-app-theme--${params.row.status}${String(params.row.id) === selectedRowId ? ' Mui-hovered' : ''}`
              }
              pageSizeOptions={[100, 250, 500]}
              checkboxSelection
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: CustomNoRowsOverlay,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={dataGridSlotProps}
              localeText={{
                filterPanelColumns: 'Columns',
                filterPanelOperator: 'Operator',
                filterPanelInputLabel: 'Value',
                filterPanelInputPlaceholder: 'Filter value',
                MuiTablePagination: {
                  labelDisplayedRows: ({ from, to, count }: any) =>
                    `${from.toLocaleString()}–${to.toLocaleString()} of ${count !== -1 ? count.toLocaleString() : `more than ${to.toLocaleString()}`}`,
                },
              }}
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
                setSelectedRows(newRowSelectionModel);
                newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
              }}
            />
          </div>
        </Card>
      )}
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
              console.log('🔍 Edit clicked - selectedRowId:', selectedRowId);
              console.log('📊 Current ticketsData:', ticketsData);

              // Find the ticket in ticketsData
              const selectedTicket = ticketsData.find(
                (ticket: any) =>
                  String(ticket.id) === selectedRowId ||
                  String(ticket.ulid) === selectedRowId ||
                  String(ticket.guid) === selectedRowId ||
                  String(ticket.ticketId) === selectedRowId
              );

              console.log('🎫 Found ticket:', selectedTicket);

              if (selectedTicket) {
                // Get the database ID (could be id, ulid, or guid)
                const ticketDbId = selectedTicket.id || selectedTicket.ulid || selectedTicket.guid || selectedRowId;
                // Get the display ticket number (could be ticketId, ticketNumber, number, etc.)
                const ticketNumber = selectedTicket.ticketId || selectedTicket.ticketNumber || selectedTicket.number || ticketDbId;

                console.log('💾 Setting edit drawer with ID:', ticketDbId, 'Number:', ticketNumber);

                // Set state and open drawer
                setEditingTicketId(String(ticketDbId));
                setEditingTicketNumber(String(ticketNumber));
                setEditDrawerOpen(true);
              } else {
                console.warn('⚠️ Ticket not found in ticketsData, using selectedRowId as fallback');
                // Fallback: use selectedRowId directly
                setEditingTicketId(selectedRowId);
                setEditingTicketNumber(selectedRowId);
                setEditDrawerOpen(true);
              }
            } else {
              console.error('❌ No selectedRowId available');
            }
            handleClose();
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (selectedRowId) {
              handleSingleDelete(selectedRowId);
            }
            handleClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <CustomDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='error.main'
        title={ticketsToDelete.length > 1 ? 'Delete Tickets' : 'Delete Ticket'}
        content={ticketsToDelete.length > 1 ? 'Are you sure you want to delete the selected tickets?' : 'Are you sure you want to delete the selected ticket?'}
        button1Text={'Cancel'}
        button2Text={'Delete'}
        Button1={() => {
          setDeleteDialogOpen(false);
          setTicketsToDelete([]);
        }}
        Button2={() => {
          executeDelete();
        }}
        button2Disabled={isDeleting}
      />

      <CustomDialog
        isOpen={isUnarchiveSingleOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='error.main'
        title={'Delete Ticket(s)'}
        content={'Are you sure you want to delete the selected ticket(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setUnarchiveSingleOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Ticket(s) have been deleted successfully');
          setUnarchiveSingleOpen(false);
        }}
      />
      {createDrawer && (
        <TicketCreationDrawer
          key='create-ticket-drawer'
          isOpen={createDrawer}
          onClose={() => setCreateDrawer(false)}
          onCloseByMistake={createDrawerCloseByMistake}
          onSuccess={() => {
            setCreateDrawer(false);
            // Delay the re-fetch so ES has time to index the new ticket
            scheduleGridRefresh();
          }}
          showSnackbar={showSnackbar}
          onResetFormRef={resetFn => {
            resetTicketCreationFormRef.current = resetFn;
          }}
        />
      )}
      <SelectMultipleLocationDrawer
        title='Create Ticket'
        subTiile='Select Multiple Locations'
        openDrawer={openDrawer}
        closeDrawer={locationDrawerClose}
        drawerWidth={1000}
        fullWidthDrawer={true}
        selectedLocationRows={selectedLocationRows}
        setSelectedLocationRows={setSelectedLocationRows}
        selectedLocations={selectedLocations}
        setSelectedLocations={setSelectedLocations}
        singleLocationSelected={singleLocationSelected}
        setSingleLocationSelected={setSingleLocationSelected}
        locationInputValue={locationInputValue}
        setLocationInputValue={setLocationInputValue}
        selectedRows={selectedRows}
        setSelectedRows={setSelectedRows}
      />
      <CustomDialog
        isOpen={isSuccessDialogOpen}
        onClose={handleSuccessDialogClose}
        icon={faCircleCheck}
        iconBackgroundColor='success.main'
        title={'Success'}
        content={'The ticket has been successfully created.'}
        button1Text={'Create Another Ticket'}
        button2Text={'OK'}
        Button1={() => {
          resetTheForm();
          showSnackbar('success', 'The ticket has been created successfully.');
          setDialogOpen(false);
          localStorage.setItem('createTicket', 'false');
        }}
        Button2={() => {
          setDialogOpen(false);
          handleSuccessDialogClose();
          setCreateDrawer(false);
          resetTheForm();
          localStorage.setItem('createTicket', 'false');
        }}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleCancelDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title={'Discard'}
        content={'Are you sure you want to discard this ticket creation. All entered information will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          handleCancelDialogClose();
          localStorage.setItem('createTicket', 'false');
        }}
        Button2={() => {
          handleCancelDialogClose();
          setCreateDrawer(false);
          showSnackbar('warning', 'All unsaved changes have been discarded');
          resetTheForm();
          localStorage.setItem('createTicket', 'false');
        }}
      />

      {/* ------------------------- Bulk Creation Drawer ------------------------- */}

      <CustomDrawer
        isOpen={openBulkCreationDrawer}
        onClose={BulkCreationDrawerClose}
        title={'Tickets'}
        subTitle={'Bulk Creation'}
        showComponent={true}
        fullWidthDrawer={true}
        contentPadding={0}
        component={
          <>
            <Stepper sx={{ minWidth: '750px' }} nonLinear activeStep={activeStep}>
              {steps1.map((label, index) => (
                <Step key={label} completed={completed[index]}>
                  <StepButton color='inherit' onClick={handleStep(index)}>
                    {label}
                  </StepButton>
                </Step>
              ))}
            </Stepper>
          </>
        }
        actionButton={
          <>
            {!isImportSuccessful && !isReviewDone && (
              <Button
                onClick={() => {
                  setBulkDiscardDialogOpen(true);
                }}
                variant='text'
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
            )}
            {isReviewDone && !isValidateDone && (
              <Button
                onClick={() => {
                  setErrorEditable(false);

                  setReviewDone(false);
                }}
                variant='text'
                sx={{ color: 'inherit' }}
              >
                Back
              </Button>
            )}
            {activeStep === 2 && isTrimmedType === 'Bulk Upload' && isReviewDone && !isValidateDone && (
              <Button
                variant='contained'
                onClick={() => {
                  if (rowWithErrors.length === 0) {
                    setValidateDone(true);
                    setReviewDone(true);
                  } else {
                    setErrorEditable(false); // Reset error editable state
                    setReviewDone(false);
                  }
                }}
              >
                Validate
              </Button>
            )}
            {!isImportSuccessful && !isReviewDone && activeStep !== steps1.length - 1 && (
              <Button
                disabled={isNextDisabled()}
                onClick={() => {
                  handleNext();
                }}
                variant='contained'
              >
                Next
              </Button>
            )}

            {activeStep === 2 && isTrimmedType === 'Bulk Upload' && isImportSuccessful && (
              <Button onClick={BulkCreationDrawerClose} variant='text' sx={{ color: 'inherit' }}>
                Close
              </Button>
            )}
          </>
        }
        content={
          <>
            <Scrollbar sx={{ maxHeight: 'calc(100vh - 90px)' }}>
              <BulkCreationDrawer
                currentStep={activeStep}
                setUploadDone={setUploadDone}
                setImportDone={setImportDone}
                isReviewDone={isReviewDone}
                setReviewDone={setReviewDone}
                isValidateDone={isValidateDone}
                setImportSuccessful={setImportSuccessful}
                resetForm={bulkFormReset}
                onNext={handleNext}
                closeDrawer={BulkCreationDrawerClose}
                onUpdateStepper={handleStepperUpdate} // Pass the callback function
                isErrorEditable={isErrorEditable}
                setErrorEditable={setErrorEditable}
                setRowWithErrors={setRowWithErrors}
              />
            </Scrollbar>
          </>
        }
      />

      <CustomDialog
        isOpen={isBulkSuccessDialogOpen}
        onClose={handleSuccessDialogClose}
        icon={faCircleCheck}
        iconBackgroundColor='success.main'
        title={'Success'}
        content={'Batch created successfully'}
        button1Text={'Create Another Batch'}
        button2Text={'Back to Listing'}
        Button1={() => {
          setActiveStep(0);
          showSnackbar('success', 'Batch created successfully');
          setDialogOpen(false);
          resetTheForm();
        }}
        Button2={() => {
          setActiveStep(0);
          setBulkSuccessDialogOpen(false);
          handleSuccessDialogClose();
          BulkCreationDrawerClose();
          resetTheForm();
        }}
      />

      <CustomDialog
        isOpen={isBulkDiscardDialogOpen}
        onClose={handleCancelDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title={'Discard'}
        content={'Are you sure you want to discard this bulk creation. All the information will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          handleCancelDialogClose();
        }}
        Button2={() => {
          setActiveStep(0);
          handleCancelDialogClose();
          BulkCreationDrawerClose();
          showSnackbar('warning', 'All unsaved changes are discarded!');
          resetTheForm();
        }}
      />

      {/* ------------------------- Tickets Edit Drawer ------------------------- */}

      {editDrawerOpen && (
        <TicketEditDrawer
          key={`edit-ticket-drawer-${editingTicketId || 'new'}`}
          isOpen={editDrawerOpen}
          onClose={() => {
            setEditDrawerOpen(false);
            setEditingTicketId(null);
            setEditingTicketNumber(null);
          }}
          onCloseByMistake={() => {
            setEditDrawerOpen(false);
            setEditingTicketId(null);
            setEditingTicketNumber(null);
          }}
          onSuccess={() => {
            // Delay the re-fetch so ES has time to index the update
            scheduleGridRefresh();
          }}
          ticketId={editingTicketId}
          ticketNumber={editingTicketNumber || undefined}
          showSnackbar={showSnackbar}
        />
      )}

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
            handleExport('Export');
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
    </>
  );
};

export default Page;
