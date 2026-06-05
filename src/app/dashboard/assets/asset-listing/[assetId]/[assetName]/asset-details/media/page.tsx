'use client';

import {
  Box,
  Card,
  CircularProgress,
  IconButton,
  MenuItem,
  Stack,
  Menu,
  Tooltip,
  Typography,
  Button,
  Chip,
  Skeleton,
  SvgIcon,
  Avatar,
  OutlinedInput,
  InputAdornment,
  Badge,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import React, { useCallback, useState, useEffect, useRef, useMemo } from 'react';
import { ErrorBoundary } from 'src/components/error-boundary';
import { useDebouncedCallback } from 'src/lib/hooks/use-debounced-callback';
import { useLocalStorageValue } from 'src/lib/hooks/use-local-storage-value';
import { Scrollbar } from 'src/components/scrollbar';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from '@mui/material/Link';
import { GridColDef, GridDensity, GridPaginationModel, GridSortModel, GridFilterModel } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDownToLine, faEllipsisStrokeVertical, faXmark, faMagnifyingGlass, faList, faGrid } from '@fortawesome/pro-light-svg-icons';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import LightGallery from 'lightgallery/react';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
// import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-assets';
import { bindImageApiUrl as imageApiBinderUrl } from '@/lib/utils/image-api-binder';
// LightGallery styles
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-thumbnail.css';
import 'lightgallery/css/lg-video.css';

// LightGallery plugins
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import lgVideo from 'lightgallery/plugins/video';
import { assetsMainApi } from '@/app/api/assets';
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { dataGridStylesMediaView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { FileIcon } from 'src/components/file-icon';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import GalleryCard from 'src/custom-components/gallery-cards/card-item';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import { AssetMediaFile, GetAssetMediaGridRequest, GetAssetMediaGridResponse } from '@/types/assets';
import { getProxyImageUrlFromParts } from '@/lib/utils/image-proxy';

/**
 * Type definition for advanced filter state
 */
type AppliedFilters = {
  uploadedBy: string[];
  'uploadDate&Time': Date | null;
};

/**
 * Type definition for media type filter chips
 */
type MediaTypeFilter = 'All' | 'Image' | 'Document' | 'Video';

/**
 * Asset Media Page Component
 *
 * Displays media files (images, documents, videos) associated with a specific asset.
 * Features:
 * - Dual view modes: Grid view (DataGrid) and Gallery view (Cards)
 * - Filter by media type (All, Documents, Images, Videos)
 * - Server-side pagination, sorting, and filtering
 * - Bulk and single file download
 * - LightGallery preview for images and videos
 * - Advanced custom filters
 */
const Page = () => {
  // ========================================
  // Route Parameters & Configuration
  // ========================================
  const params = useParams();
  const assetId = params.assetId as string;
  const assetNameEncoded = params.assetName as string;

  // Decode the base64 encoded asset name for display in header
  // The assetName is first base64-encoded, then URL-encoded in the URL
  // So we need to: 1) URL-decode first, 2) then base64-decode
  const assetName = useMemo(() => {
    if (!assetNameEncoded) {
      return '';
    }
    try {
      return atob(decodeURIComponent(assetNameEncoded));
    } catch (error) {
      console.error('Error decoding asset name:', error);
      return assetNameEncoded || '';
    }
  }, [assetNameEncoded]);

  // ========================================
  // Hooks & UI State
  // ========================================
  const loading = useLoadingDelay(1000);
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));

  // ========================================
  // User Preferences (from localStorage) - SSR-safe
  // ========================================
  const storedDateFormat = useLocalStorageValue('dateFormat', 'USA (MM/DD/YYYY)');
  const storedTimeFormat = useLocalStorageValue('timeFormat', 'HH:MM XM');
  const storedGridDensity = useLocalStorageValue('gridDensity', 'standard');

  // ========================================
  // DataGrid State Management
  // ========================================
  const [density, setDensity] = React.useState<GridDensity>('standard');
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  // Sync density state with localStorage value when it becomes available (after hydration)
  useEffect(() => {
    if (storedGridDensity) {
      setDensity(storedGridDensity.toLowerCase() as GridDensity);
    }
  }, [storedGridDensity]);

  // ========================================
  // Advanced Filters State
  // ========================================
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [uploadedBy, setUploadedBy] = useState<filterHeaderType[]>([]);
  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Upload Date & Time': null,
  });
  const [initialUploadedBy, setInitialUploadedBy] = useState<filterHeaderType[]>([]);
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    uploadedBy: [],
    'uploadDate&Time': null,
  });

  // ========================================
  // API Data State
  // ========================================
  const [mediaData, setMediaData] = useState<AssetMediaFile[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState(true); // Start with true to show loader on initial load
  const [totalCount, setTotalCount] = useState(0);

  // ========================================
  // Server-side Grid State (Pagination, Sort, Filter)
  // ========================================
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
  const [filterModelApi, setFilterModelApi] = useState<GridFilterModel>({ items: [] });
  const [globalSearch, setGlobalSearch] = useState(''); // Grid view search state (sent to API on Enter)
  const [searchInputValue, setSearchInputValue] = useState(''); // Search input field value

  // ========================================
  // Menu & Dialog State
  // ========================================
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);

  // ========================================
  // Advanced Filter Handlers
  // ========================================
  /**
   * Handler for date filter changes
   * Returns a function that updates the date filter for a specific category
   */
  const handleDateChange = (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
    setDateFilters(prevFilters => ({
      ...prevFilters,
      [categoryName]: date,
    }));
  };

  /**
   * Debounced filter change handler to prevent excessive API calls
   * Waits 500ms after user stops typing before making API request
   */
  const debouncedFilterChange = useDebouncedCallback((newFilterModel: GridFilterModel) => {
    setFilterModel(newFilterModel);
  }, 500);

  /**
   * Search submission handler for grid view
   * - Triggered when user presses Enter key in search box
   * - Not real-time to avoid excessive API calls
   * - Resets to first page when new search is performed
   */
  const handleSearchSubmit = useCallback((searchValue: string) => {
    setGlobalSearch(searchValue);
    setSearchInputValue(searchValue); // Keep input field in sync
    setPaginationModel(prev => ({ ...prev, page: 0 })); // Reset to page 1
  }, []);

  /**
   * Filter change handler for DataGrid
   * Implements the following logic:
   * 1. Updates UI immediately with new filter model
   * 2. Filters out empty values before sending to API
   * 3. Only sends API request if filters have actual values or when clearing existing filters
   * 4. Debounces API calls to prevent excessive requests
   */
  const onFilterChange = useCallback(
    (newFilterModel: GridFilterModel) => {
      // Update UI immediately for responsive feedback
      setFilterModelApi(newFilterModel);

      // Filter out items with empty values (null, undefined, or empty string)
      const itemsWithValues = newFilterModel.items.filter(item => item.value !== undefined && item.value !== null && item.value !== '');

      const hasFilterValues = itemsWithValues.length > 0;
      const hasFiltersChanged = JSON.stringify(newFilterModel) !== JSON.stringify(filterModel);

      // Apply filters if:
      // 1. Filters have changed AND have values, OR
      // 2. Filters were cleared (previously had filters, now none)
      if (hasFiltersChanged) {
        if (hasFilterValues) {
          // Only send items with actual values to the API
          const cleanedFilterModel = {
            ...newFilterModel,
            items: itemsWithValues,
          };
          debouncedFilterChange(cleanedFilterModel);
        } else if (filterModel.items.length > 0) {
          // Filters were cleared, send empty filter to reset
          debouncedFilterChange({ items: [] });
        }
      }
    },
    [debouncedFilterChange, filterModel]
  );

  /**
   * Category mapping for advanced filters panel
   * Maps filter categories to their configuration
   */
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    'Uploaded By': {
      name: 'Uploaded By',
      items: uploadedBy,
      onChange: setUploadedBy,
      isExpanded: true,
      fieldType: 'text',
    },
    'Upload Date & Time': {
      name: 'Upload Date & Time',
      value: dateFilters['Upload Date & Time'],
      onChange: handleDateChange('Upload Date & Time'),
      fieldType: 'dateTime',
    },
  };

  // ========================================
  // Data Transformation
  // ========================================
  /**
   * Transform API data to display-friendly format
   * Maps AssetMediaFile[] to a format suitable for both Grid and Gallery views
   * - Generates icon paths based on file type
   * - Creates proxy URLs for images/videos
   * - Formats dates and times
   * - Adds sequential IDs for display
   */
  const transformedMediaData = useMemo(() => {
    return mediaData.map((item, index) => {
      // Extract file extension from fileName
      const extension = item.fileName?.split('.').pop()?.toLowerCase() || null;

      // For documents and videos, show icon; for images, show preview
      const galleryImgPath =
        item.fileTypeDisplay === 'Document' || item.fileTypeDisplay === 'Video'
          ? null // Will use FileIcon component
          : item.downloadUrl || item.previewUrl
            ? imageApiBinderUrl(item.downloadUrl || item.previewUrl)
            : null; // Will use FileIcon component

      return {
        id: index + 1,
        apiId: item.id,
        title: item.fileName || '',
        galleryImg: galleryImgPath,
        extension: extension, // Store extension for FileIcon component
        type: item.fileTypeDisplay,
        field: item.fieldName,
        uploaded: item.uploadedByName,
        createdAt: new Date(item.createdAt),
        date: new Date(item.createdAt),
        time: new Date(item.createdAt).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        size: item.formattedSize,
        downloadUrl: item.downloadUrl,
        previewUrl: item.previewUrl,
        GalleryCount: index,
        fileName: item.fileName,
      };
    });
  }, [mediaData]);

  /**
   * Convert uploadedBy array to Set for O(1) lookups instead of O(n) array.some()
   * This optimization reduces filter complexity from O(n*m) to O(n)
   */
  const uploadedBySet = useMemo(
    () => new Set(appliedFilters?.uploadedBy ?? []),
    [appliedFilters?.uploadedBy]
  );

  /**
   * Apply custom advanced filters to transformed data
   * Filters by:
   * - Uploaded By (matches any selected user) - O(1) Set lookup
   * - Upload Date & Time (exact match on date and time)
   *
   * Optimized: Pre-calculate filter date components once instead of per-row
   */
  const customFilteredRows = useMemo(() => {
    const hasUploadedByFilter = uploadedBySet.size > 0;
    const uploadDateFilter = appliedFilters?.['uploadDate&Time'];
    const hasDateFilter = uploadDateFilter !== null && uploadDateFilter !== undefined;

    // Early return if no filters applied - avoid iteration entirely
    if (!hasUploadedByFilter && !hasDateFilter) {
      return transformedMediaData;
    }

    // Pre-calculate filter date components once (outside the loop)
    let filterYear: number | undefined;
    let filterMonth: number | undefined;
    let filterDate: number | undefined;
    let filterHours: number | undefined;
    let filterMinutes: number | undefined;
    let isValidFilterDate = false;

    if (hasDateFilter && uploadDateFilter) {
      const selectedDateTime = new Date(uploadDateFilter);
      if (!isNaN(selectedDateTime.getTime())) {
        isValidFilterDate = true;
        filterYear = selectedDateTime.getFullYear();
        filterMonth = selectedDateTime.getMonth();
        filterDate = selectedDateTime.getDate();
        filterHours = selectedDateTime.getHours();
        filterMinutes = selectedDateTime.getMinutes();
      }
    }

    return transformedMediaData.filter(row => {
      // O(1) Set lookup instead of O(m) array.some()
      if (hasUploadedByFilter && !uploadedBySet.has(row.uploaded)) {
        return false;
      }

      // Date filter with pre-calculated components
      if (hasDateFilter && isValidFilterDate) {
        const rowDate = row.date;

        // Quick date comparison first (most likely to fail)
        if (
          rowDate.getFullYear() !== filterYear ||
          rowDate.getMonth() !== filterMonth ||
          rowDate.getDate() !== filterDate
        ) {
          return false;
        }

        // Only parse time if date matches (expensive operation deferred)
        const time24 = formatCustomTime(row.time, 'HH:MM');
        const [hours, minutes] = time24.split(':');
        if (
          parseInt(hours, 10) !== filterHours ||
          parseInt(minutes, 10) !== filterMinutes
        ) {
          return false;
        }
      }

      return true;
    });
  }, [transformedMediaData, uploadedBySet, appliedFilters?.['uploadDate&Time']]);

  // ========================================
  // API Data Fetching
  // ========================================
  /**
   * Fetch asset media data from API with server-side pagination, sorting, and filtering
   * @param signal - AbortSignal to cancel the request if component unmounts
   */
  const fetchMediaData = useCallback(
    async (signal?: AbortSignal) => {
      if (!assetId) return;

      setIsLoadingMedia(true);

      try {
        // Build request with current grid state
        const request: GetAssetMediaGridRequest = {
          page: paginationModel.page + 1, // API uses 1-based indexing
          pageSize: paginationModel.pageSize,
          sortModel: sortModel.map(s => ({
            field: s.field,
            sort: s.sort || 'asc',
          })),
          filterModel:
            filterModel.items.length > 0
              ? {
                  items: filterModel.items.map(item => ({
                    field: item.field || '',
                    operator: item.operator || '',
                    value: item.value,
                  })),
                  linkOperator: filterModel.logicOperator === 'or' ? 'Or' : 'And',
                }
              : undefined,
          globalSearch: globalSearch || undefined,
        };

        const response: GetAssetMediaGridResponse = await assetsMainApi.getAssetMediaGrid(assetId, request);

        // Only update state if request wasn't aborted
        if (!signal?.aborted) {
          setMediaData(response.data || []);
          setTotalCount(response.totalCount || 0);
        }
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Error fetching media data:', error);
          showSnackbar('error', 'Failed to load media files');
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoadingMedia(false);
        }
      }
    },
    [assetId, paginationModel, sortModel, filterModel, globalSearch, showSnackbar]
  );

  /**
   * Fetch media data on component mount and when dependencies change
   * Uses AbortController to cancel pending requests when dependencies change
   */
  useEffect(() => {
    const abortController = new AbortController();
    fetchMediaData(abortController.signal);
    return () => abortController.abort();
  }, [fetchMediaData]);

  // ========================================
  // Download Handlers
  // ========================================
  /**
   * Download a single media file
   * Opens the file download URL in a new tab
   * @param fileApiId - API ID of the file to download
   * @param fileName - Name to use for the downloaded file (already includes extension)
   */
  const handleDownloadSingleFile = useCallback(
    async (fileApiId: string, fileName: string) => {
      try {
        const item = mediaData.find(m => m.id === fileApiId);
        if (!item) return;

        const downloadUrl = imageApiBinderUrl(item.downloadUrl || item.previewUrl);

        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = fileName || 'download';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showSnackbar('success', 'File downloaded successfully');
      } catch (error) {
        console.error('Error downloading file:', error);
        showSnackbar('error', 'Failed to download file');
      }
    },
    [mediaData, showSnackbar]
  );

  /**
   * Download multiple selected files as a ZIP archive
   * Calls the API to create a ZIP of selected files
   * @param selectedIds - Display IDs of selected files
   */
  const handleBulkDownload = useCallback(
    async (selectedIds: number[]) => {
      try {
        // Map display IDs to API IDs
        const selectedApiIds = selectedIds.map(id => transformedMediaData.find(data => data.id === id)?.apiId).filter(Boolean) as string[];

        if (selectedApiIds.length === 0) {
          showSnackbar('warning', 'No files selected');
          return;
        }

        // Create comma-separated list of file IDs
        const fileIdsString = selectedApiIds.join(',');
        const blob = await assetsMainApi.assetMediaDownload(fileIdsString, assetId);

        // Create download link for the ZIP file
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Asset_${assetName}_${selectedApiIds.length}_Files.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        showSnackbar('success', 'Files downloaded successfully');
      } catch (error) {
        console.error('Error downloading files:', error);
        showSnackbar('error', 'Failed to download files');
      }
    },
    [transformedMediaData, assetId, assetName, showSnackbar]
  );

  // ========================================
  // Menu Handlers
  // ========================================
  /**
   * Handle opening the row action menu
   * Adds hover effect to the selected row
   */
  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    setSelectedRowId(rowId);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  /**
   * Handle closing the row action menu
   * Removes hover effect from all rows
   */
  const handleClose = () => {
    setAnchorProjectBtn(null);
    setSelectedRowId(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  // ========================================
  // Advanced Filter Handlers
  // ========================================
  /**
   * Reset all advanced filters to initial state
   */
  const resetFilters = () => {
    setAppliedFilters({
      uploadedBy: [],
      'uploadDate&Time': null,
    });
    setUploadedBy(initialUploadedBy);

    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.handleClearAll();
    }
  };

  /**
   * Count the number of active advanced filters
   * Used to display badge on filter button
   */
  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach(key => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];

      if (Array.isArray(filterValue) && filterValue.length > 0) {
        count += filterValue.length;
      } else if (filterValue && !Array.isArray(filterValue)) {
        count += 1;
      }
    });
    return count;
  }, [appliedFilters]);

  /**
   * Handle closing the advanced filters panel
   */
  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  /**
   * Handle applying advanced filters
   * Memoized to prevent unnecessary re-renders
   */
  const handleApplyFilters = useCallback((filters: AppliedFilters) => {
    setAppliedFilters(filters);
  }, []);

  // ========================================
  // LightGallery Configuration
  // ========================================
  /**
   * Dynamic gallery items for LightGallery
   * Only includes images and videos (documents are not previewable)
   * Memoized to prevent recalculation on every render
   */
  const dynamicEl = useMemo(() => {
    return transformedMediaData
      .filter((item) => (item.type === 'Image' || item.type === 'Video') && (item.downloadUrl || item.previewUrl))
      .map((item) => {
        const mediaUrl = imageApiBinderUrl(item.downloadUrl || item.previewUrl);
        const isVideo = item.type === 'Video';

        if (isVideo) {
          return {
            src: '',
            thumb: '/assets/icons/icon-mp4.svg',
            subHtml: `<span>${item.field || 'N/A'} Date: ${item.date ? item.date.toLocaleDateString('en-US') : 'N/A'} - ${item.time || 'N/A'}</span>`,
            id: item.id,
            apiId: item.apiId,
            fileName: item.title,
            downloadUrl: mediaUrl,
            video: {
              source: [{ src: mediaUrl, type: 'video/mp4' }],
              attributes: { preload: 'none', controls: true } as unknown as HTMLVideoElement,
              tracks: [] as any[],
            },
          };
        }

        return {
          src: mediaUrl,
          thumb: mediaUrl,
          subHtml: `<span>${item.field || 'N/A'} Date: ${item.date ? item.date.toLocaleDateString('en-US') : 'N/A'} - ${item.time || 'N/A'}</span>`,
          id: item.id,
          apiId: item.apiId,
          fileName: item.title,
          downloadUrl: mediaUrl,
        };
      });
  }, [transformedMediaData]);

  const lightGallery = useRef<any>(null);
  // Refs for LightGallery event listener cleanup
  const downloadHandlerRef = useRef<((e: Event) => void) | null>(null);
  const downloadBtnRef = useRef<Element | null>(null);

  /**
   * Custom download handler for LightGallery
   * Fetches the file via API and triggers download
   */
  const handleLightGalleryDownload = useCallback(
    async (index: number) => {
      const item = dynamicEl[index];
      if (!item) return;

      try {
        const blob = await assetsMainApi.assetMediaDownload(item.apiId, assetId);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = item.fileName || 'download';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        showSnackbar('success', 'File downloaded successfully');
      } catch (error) {
        console.error('Error downloading file:', error);
        showSnackbar('error', 'Failed to download file');
      }
    },
    [dynamicEl, assetId, showSnackbar]
  );

  /**
   * Initialize LightGallery instance
   */
  const onInit = useCallback((detail: any) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);

  /**
   * Get the gallery index for a specific item ID
   * Used to open the gallery at the correct image
   */
  const getGalleryIndex = useCallback(
    (id: number) => {
      return dynamicEl.findIndex(el => el.id === id);
    },
    [dynamicEl]
  );

  /**
   * Cleanup LightGallery event listeners on unmount
   * Prevents memory leaks from accumulated event listeners
   */
  useEffect(() => {
    return () => {
      if (downloadBtnRef.current && downloadHandlerRef.current) {
        downloadBtnRef.current.removeEventListener('click', downloadHandlerRef.current);
        downloadBtnRef.current = null;
        downloadHandlerRef.current = null;
      }
    };
  }, []);

  /**
   * Handler for LightGallery after open event
   * Sets up custom download button with proper cleanup
   */
  const handleGalleryAfterOpen = useCallback(() => {
    // Remove previous listener if exists to prevent accumulation
    if (downloadBtnRef.current && downloadHandlerRef.current) {
      downloadBtnRef.current.removeEventListener('click', downloadHandlerRef.current);
    }

    const downloadBtn = document.querySelector('.lg-download');
    if (downloadBtn) {
      // Store refs for cleanup
      downloadBtnRef.current = downloadBtn;

      // Create the handler and store ref
      const handler = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        const currentIndex = lightGallery.current?.index || 0;
        handleLightGalleryDownload(currentIndex);
      };
      downloadHandlerRef.current = handler;

      // Add the event listener
      downloadBtn.addEventListener('click', handler);
    }
  }, [handleLightGalleryDownload]);

  /**
   * Handler for LightGallery before close event
   * Cleans up event listeners when gallery closes
   */
  const handleGalleryBeforeClose = useCallback(() => {
    if (downloadBtnRef.current && downloadHandlerRef.current) {
      downloadBtnRef.current.removeEventListener('click', downloadHandlerRef.current);
      downloadBtnRef.current = null;
      downloadHandlerRef.current = null;
    }
  }, []);

  // ========================================
  // DataGrid Column Definitions
  // ========================================
  /**
   * Column definitions for the media grid
   * Note: field names match API field names for server-side filtering
   * valueGetter is used to map to display field names
   */
  const columns: GridColDef[] = [
    {
      field: 'fileName', // API field name for filtering
      headerName: 'Title',
      minWidth: 100,
      flex: 0.26,
      display: 'flex',
      valueGetter: (_value, row) => row.title, // Display field mapping
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Title
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={150} height={40} />
          ) : (
            <Box
              sx={{
                '& a': {
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontWeight: '500',
                  '&:hover h6': {
                    textDecoration: 'underline',
                  },
                },
              }}
            >
              {params.row.type === 'Document' && (
                <a href={params.row.downloadUrl} target='_blank' rel='noreferrer'>
                  <Stack alignItems='center' direction='row' spacing={2}>
                    <Box sx={{ minWidth: '40px', display: 'flex', maxHeight: density !== 'compact' ? '40px' : '30px' }}>
                      <FileIcon extension={params.row.extension} />
                    </Box>
                    <div>
                      <Tooltip title={params.value}>
                        <Typography noWrap variant='subtitle2'>
                          {params.value}
                        </Typography>
                      </Tooltip>
                      {density !== 'compact' && (
                        <Typography color='text.secondary' noWrap variant='body2'>
                          {params.row.size}
                        </Typography>
                      )}
                    </div>
                  </Stack>
                </a>
              )}

              {(params.row.type === 'Image' || params.row.type === 'Video') && (
                <a
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    const galleryIndex = getGalleryIndex(params.row.id);
                    if (galleryIndex !== -1) {
                      lightGallery.current?.openGallery(galleryIndex);
                    }
                  }}
                >
                  <Stack alignItems='center' direction='row' spacing={2}>
                    <Box
                      sx={{
                        minWidth: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {params.row.galleryImg ? (
                        <Stack
                          sx={{
                            backgroundColor: theme => (theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50'),
                            padding: '5px',
                            borderRadius: '5px',
                            width: '45px',
                            height: '30px',
                            position: 'relative',
                            justifyContent: 'center',
                            justifyItems: 'center',
                          }}
                        >
                          <Image src={params.row.galleryImg} alt='Preview' fill style={{ objectFit: 'contain' }} />
                        </Stack>
                      ) : (
                        <Box sx={{ maxHeight: density !== 'compact' ? '40px' : '30px' }}>
                          <FileIcon extension={params.row.extension} />
                        </Box>
                      )}
                    </Box>
                    <div>
                      <Tooltip title={params.value}>
                        <Typography noWrap variant='subtitle2'>
                          {params.value}
                        </Typography>
                      </Tooltip>
                      {density !== 'compact' && (
                        <Typography color='text.secondary' noWrap variant='body2'>
                          {params.row.size}
                        </Typography>
                      )}
                    </div>
                  </Stack>
                </a>
              )}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'fieldName',
      headerName: 'Field',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      valueGetter: (_value, row) => row.field,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Field
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={150} />
          ) : (
            <Box>
              <Tooltip title={params.value}>{params.value}</Tooltip>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'uploadedByName',
      headerName: 'Uploaded By',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      valueGetter: (_value, row) => row.uploaded,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Uploaded By
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={100} />
          ) : (
            <Box>
              <Stack direction='row' gap={0.5} alignItems='center'>
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                    backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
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
      field: 'createdAt',
      headerName: 'Upload Date & Time',
      type: 'dateTime', // Enable date-time filter
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      valueGetter: (_value, row) => row.date,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Upload Date & Time
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={150} />
          ) : (
            <Box>
              {formatCustomCompleteDate(params.value, storedDateFormat)} - {formatCustomTime(params.row.time, storedTimeFormat)}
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
      minWidth: 60,
      flex: 0.1,
      align: 'right',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={30} height={30} />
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

  /**
   * Map column configurations to filter categories for advanced filter panel
   */
  const filterCategories: FilterCategoryMapping[] = columns
    .map(column => {
      const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
      if (category) {
        return {
          name: category.name,
          items: category.items || [],
          value: category.value || null,
          onChange: category.onChange,
          isExpanded: category.isExpanded,
          fieldType: category.fieldType,
        };
      }
      return null;
    })
    .filter(Boolean) as FilterCategoryMapping[];

  // ========================================
  // View State & Selection
  // ========================================
  const [selectedChip, setSelectedChip] = useState<MediaTypeFilter>('All'); // Filter by media type (All/Documents/Images/Videos)
  const [rowSelectionModel, setRowSelectionModel] = useState<any[]>([]); // Selected rows in grid view
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [switchView, setSwitchView] = useState(true); // true = Gallery view, false = Grid view

  /**
   * Filter data by selected chip (media type)
   */
  const filteredData = selectedChip === 'All' ? customFilteredRows : customFilteredRows.filter(item => item.type === selectedChip);

  /**
   * Memoized chip click handlers to prevent unnecessary re-renders
   */
  const handleAllChipClick = useCallback(() => {
    setSelectedChip('All');
  }, []);

  const handleDocumentChipClick = useCallback(() => {
    setSelectedChip('Document');
  }, []);

  const handleImageChipClick = useCallback(() => {
    setSelectedChip('Image');
  }, []);

  const handleVideoChipClick = useCallback(() => {
    setSelectedChip('Video');
  }, []);

  /**
   * Memoized chip styles to prevent new object references on every render
   */
  const chipStyles = useMemo(() => ({
    All: {
      backgroundColor: selectedChip === 'All' ? theme.palette.primary.main : '',
      color: selectedChip === 'All' ? theme.palette.primary.contrastText : '',
    },
    Document: {
      backgroundColor: selectedChip === 'Document' ? theme.palette.primary.main : '',
      color: selectedChip === 'Document' ? theme.palette.primary.contrastText : '',
    },
    Image: {
      backgroundColor: selectedChip === 'Image' ? theme.palette.primary.main : '',
      color: selectedChip === 'Image' ? theme.palette.primary.contrastText : '',
    },
    Video: {
      backgroundColor: selectedChip === 'Video' ? theme.palette.primary.main : '',
      color: selectedChip === 'Video' ? theme.palette.primary.contrastText : '',
    },
  }), [selectedChip, theme.palette.primary.main, theme.palette.primary.contrastText]);

  /**
   * Count media files by type for badge display
   * Optimized: Single pass O(n) instead of three separate filters O(3n)
   */
  const mediaTypeCounts = useMemo(() => {
    const counts = {
      Image: 0,
      Document: 0,
      Video: 0,
    };

    for (const item of transformedMediaData) {
      if (item.type in counts) {
        counts[item.type as keyof typeof counts]++;
      }
    }

    return counts;
  }, [transformedMediaData]);

  /**
   * Generate avatar initials from name
   * Takes first letter of first two words, or first two characters if single word
   */
  function stringAvatar(name: string) {
    const nameParts = name.split(' ');
    if (nameParts.length >= 2) {
      return {
        children: `${nameParts[0][0]}${nameParts[1][0]}`,
      };
    }
    return {
      children: name.substring(0, 2).toUpperCase(),
    };
  }

  // ========================================
  // Gallery View State & Handlers
  // ========================================
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const [cardanchorEl, setCardAnchorEl] = React.useState<null | HTMLElement>(null);
  const [currentMenuItemId, setCurrentMenuItemId] = React.useState<string | null>(null);
  const cardMenuOpen = Boolean(cardanchorEl);

  /**
   * Handle gallery card menu click
   */
  const cardMenuClick = (event: React.MouseEvent<HTMLButtonElement>, itemId: string) => {
    setCardAnchorEl(event.currentTarget);
    setCurrentMenuItemId(itemId);
  };

  /**
   * Handle gallery card menu close
   */
  const cardMenuClose = () => {
    setCardAnchorEl(null);
    setCurrentMenuItemId(null);
  };

  const [galleryViewCheck, setGalleryViewCheck] = useState<boolean>(false);
  const [selectedGalleryItems, setSelectedGalleryItems] = useState<number[]>([]);
  const [isAllSelected, setAllSelected] = useState<boolean>(false);

  /**
   * Select all items in gallery view
   */
  const handleSelectAll = () => {
    const allIds = cardFilteredItems.map(item => item.id);
    setSelectedGalleryItems(allIds);
    setAllSelected(true);
  };

  /**
   * Unselect all items in gallery view
   */
  const handleUnselectAll = () => {
    setSelectedGalleryItems([]);
    setAllSelected(false);
  };

  /**
   * Toggle selection of a gallery item
   */
  const handleCheckClick = (id: number) => {
    setGalleryViewCheck(true);
    setSelectedGalleryItems(prev => {
      const currentIndex = prev.indexOf(id);
      const newChecked = [...prev];

      if (currentIndex === -1) {
        newChecked.push(id);
      } else {
        newChecked.splice(currentIndex, 1);
      }

      setAllSelected(newChecked.length === cardFilteredItems.length);
      return newChecked;
    });
  };

  /**
   * Switch to gallery view and clear selections
   */
  const handleGridClick = () => {
    setSwitchView(true);
    setSelectedGalleryItems([]);
    setGalleryViewCheck(false);
    setRowSelectionModel([]);
  };

  // ========================================
  // Gallery Search & Filtering
  // ========================================
  const queryRef = useRef<HTMLInputElement | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  /**
   * Handle search term change for gallery view
   */
  const handleSearchChange = (event: any) => {
    setSearchTerm(event.target.value);
  };

  /**
   * Filter gallery items by selected chip and search term
   */
  const cardFilteredItems =
    selectedChip === 'All'
      ? customFilteredRows.filter(item => item.title.toLowerCase().includes(searchTerm.toLowerCase()))
      : customFilteredRows.filter(item => item.type === selectedChip && item.title.toLowerCase().includes(searchTerm.toLowerCase()));

  // ========================================
  // Effects
  // ========================================
  /**
   * Build filter options for "Uploaded By" based on current media data
   * Counts occurrences of each uploader
   */
  useEffect(() => {
    const uploadedByCountMap: { [key: string]: number } = {};

    transformedMediaData.forEach(media => {
      const { uploaded } = media;

      if (uploadedByCountMap[uploaded]) {
        uploadedByCountMap[uploaded]++;
      } else {
        uploadedByCountMap[uploaded] = 1;
      }
    });

    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1,
          label: key,
          count: countMap[key],
          checked: false,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

    const uploadedByArray = mapToArray(uploadedByCountMap);
    setUploadedBy(uploadedByArray);
    setInitialUploadedBy(uploadedByArray);
  }, [transformedMediaData]);

  /**
   * Initialize avatar colors and set navigation breadcrumbs
   * Runs when component mounts and when media data changes
   */
  useEffect(() => {
    const initialColors = transformedMediaData.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    // Set breadcrumb navigation
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack direction='row' alignItems='center' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.assets.assetManagement.index} variant='h2'>
                    Assets
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    {assetName}
                  </Link>
                </Breadcrumbs>
                <FavIcon />
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, transformedMediaData, assetName]);

  // ========================================
  // Custom Overlay Components
  // ========================================
  // Check if any filters/search are applied
  const hasFiltersApplied = Boolean(
    globalSearch ||
      searchInputValue ||
      filterModelApi.items.length > 0 ||
      appliedFilters.uploadedBy.length > 0 ||
      appliedFilters['uploadDate&Time'] !== null ||
      selectedChip !== 'All'
  );

  // Determine which overlay to show based on current state
  // Show "no results" message if:
  // 1. Filters are applied AND
  // 2. Either we have media data but filtered data is empty, OR total count indicates data exists
  const shouldShowNoResults = hasFiltersApplied && (mediaData.length > 0 || totalCount > 0);

  // Custom overlay component that shows different messages based on filter state
  function CustomOverlay() {
    // Show different messages based on whether it's filtered or no data at all
    if (
      searchTerm ||
      globalSearch ||
      searchInputValue ||
      selectedChip !== 'All' ||
      filterModelApi.items.length > 0 ||
      appliedFilters.uploadedBy.length > 0 ||
      appliedFilters['uploadDate&Time'] !== null
    ) {
      return <CustomNoResultOverlay />;
    }
    return <CustomNoRowsOverlay text='No files available' description='Files uploaded through the form fields will appear here automatically.' />;
  }

  // ========================================
  // Render
  // ========================================
  // Show initial loader while fetching data for the first time
  if (isLoadingMedia && mediaData.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          height: 'calc(100dvh - 146px)',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      {/* Media Type Filter Pills (All, Documents, Images, Videos) */}
      <Grid container>
        <Grid lg={12}>
          <Stack direction='row' spacing={1.5} mb={2}>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={40} height={32} />
            ) : (
              <Chip
                label='All'
                style={chipStyles.All}
                onClick={handleAllChipClick}
              />
            )}
            {mediaTypeCounts.Document > 0 && (
              <>
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' width={95} height={32} />
                ) : (
                  <Badge badgeContent={mediaTypeCounts.Document} color='primary'>
                    <Chip
                      label='Documents'
                      style={chipStyles.Document}
                      onClick={handleDocumentChipClick}
                    />
                  </Badge>
                )}
              </>
            )}
            {mediaTypeCounts.Image > 0 && (
              <>
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' width={95} height={32} />
                ) : (
                  <Badge badgeContent={mediaTypeCounts.Image} color='primary'>
                    <Chip
                      label='Images'
                      style={chipStyles.Image}
                      onClick={handleImageChipClick}
                    />
                  </Badge>
                )}
              </>
            )}
            {mediaTypeCounts.Video > 0 && (
              <>
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' width={95} height={32} />
                ) : (
                  <Badge badgeContent={mediaTypeCounts.Video} color='primary'>
                    <Chip
                      label='Videos'
                      style={chipStyles.Video}
                      onClick={handleVideoChipClick}
                    />
                  </Badge>
                )}
              </>
            )}
          </Stack>
        </Grid>
      </Grid>

      {/* Main Content Area - Grid View (DataGrid) or Gallery View (Cards) */}
      {!switchView ? (
        /* Grid View - Server-side DataGrid with pagination, sorting, and filtering */
        <Card>
          <div style={{ height: 'calc(100dvh - 176px)' }}>
            <StyledDataGrid
              loading={isLoadingMedia}
              rows={filteredData}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: any) => setDensity(newDensity)}
              sx={dataGridStylesMediaView}
              paginationMode='server'
              sortingMode='server'
              filterMode='server'
              rowCount={filteredData.length}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              sortModel={sortModel}
              onSortModelChange={setSortModel}
              filterModel={filterModelApi}
              onFilterModelChange={onFilterChange}
              pageSizeOptions={[100, 250, 500]}
              checkboxSelection
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: CustomOverlay,
                noResultsOverlay: CustomOverlay,
              }}
              slotProps={{
                panel: {
                  anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                  placement: 'bottom-end',
                },
                toolbar: {
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: loading,
                  showCreateButton: false,
                  showFilterButton: true,
                  showCustomFilterButton: false,
                  appliedFilterCount,
                  resetFilters,
                  setFilterButtonEl,
                  showCustomMenuButton: false,
                  RowSelectionModel: rowSelectionModel.length > 0,
                  showEllipsisMenuButton: false,
                  showEllipsisButton: false,
                  showDownloadButton: true,
                  onDownloadButtonClick: () => {
                    handleBulkDownload(rowSelectionModel);
                  },
                  showSearchBar: true,
                  //  searchPlaceholder: 'Search media files...',
                  searchValue: searchInputValue,
                  enableRealTimeFiltering: false,
                  onSearchSubmit: handleSearchSubmit,
                  toolbarSwitchView: (
                    <>
                      <Box sx={{ borderRadius: '8px', overflow: 'hidden', display: 'flex' }}>
                        <Box
                          sx={{
                            backgroundColor: switchView ? 'neutral.300' : 'primary.main',
                            display: 'flex',
                          }}
                        >
                          <Tooltip title='Grid View'>
                            <IconButton
                              sx={{
                                color: switchView ? 'common.black' : 'common.white',
                                width: '50px',
                              }}
                              onClick={() => {
                                setSwitchView(false);
                              }}
                            >
                              <SvgIcon fontSize='small'>
                                <FontAwesomeIcon icon={faList} />
                              </SvgIcon>
                            </IconButton>
                          </Tooltip>
                        </Box>
                        <Box
                          sx={{
                            backgroundColor: switchView ? 'primary.main' : 'neutral.300',
                            display: 'flex',
                          }}
                        >
                          <Tooltip title='Gallery View'>
                            <IconButton
                              sx={{
                                color: switchView ? 'common.white' : 'common.black',
                                width: '50px',
                              }}
                              onClick={() => handleGridClick()}
                            >
                              <SvgIcon fontSize='small'>
                                <FontAwesomeIcon icon={faGrid} />
                              </SvgIcon>
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </>
                  ),
                },
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                      display: 'none',
                    },
                  },
                },
              }}
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
                setRowSelectionModel(newRowSelectionModel as any[]);
              }}
            />
          </div>
        </Card>
      ) : (
        /* Gallery View - Card-based view with search, selection, and LightGallery preview */
        <Card>
          <Grid
            container
            spacing={2}
            mb={2}
            sx={{
              padding: '21px 26px 21px 24px',
              paddingBottom: '16px !important',
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Grid xs={9} md={9} lg={9} xl={9} padding={0}>
              <Stack alignItems={{ xs: 'flex-start', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }} flexWrap='wrap' spacing={2}>
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' width={285} height={40} />
                ) : (
                  <Box
                    component='form'
                    onSubmit={(e: React.FormEvent) => e.preventDefault()}
                    sx={{
                      borderRadius: '8px',
                    }}
                  >
                    <Stack direction='row' alignItems='center' gap={2}>
                      <OutlinedInput
                        sx={{
                          width: '100%',
                          maxWidth: '300px',
                          minWidth: '285px',
                        }}
                        fullWidth
                        inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
                        onChange={handleSearchChange}
                        placeholder='Search'
                        startAdornment={
                          <InputAdornment position='start'>
                            <FontAwesomeIcon icon={faMagnifyingGlass} color='palette.neutral[500]' />
                          </InputAdornment>
                        }
                        endAdornment={
                          <InputAdornment position='end'>
                            {searchTerm && <FontAwesomeIcon icon={faXmark} style={{ cursor: 'pointer' }} onClick={() => setSearchTerm('')} />}
                          </InputAdornment>
                        }
                        value={searchTerm}
                      />
                      {selectedGalleryItems.length > 0 && (
                        <>
                          <Stack direction='row' alignItems='center' gap={2} sx={{ width: '100%' }}>
                            <Button variant='outlined' onClick={handleSelectAll}>
                              Select All
                            </Button>
                            <Button variant='outlined' onClick={handleUnselectAll}>
                              Unselect All
                            </Button>
                          </Stack>
                        </>
                      )}
                    </Stack>
                  </Box>
                )}
                {galleryViewCheck && selectedGalleryItems.length > 0 && (
                  <>
                    {loading ? (
                      <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                    ) : (
                      <IconButton
                        sx={{
                          color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                        }}
                        onClick={() => {
                          handleBulkDownload(selectedGalleryItems);
                        }}
                      >
                        <FontAwesomeIcon icon={faArrowDownToLine} fontSize='18px' />
                      </IconButton>
                    )}
                  </>
                )}
              </Stack>
            </Grid>
            <Grid xs={3} md={3} lg={3} xl={3} padding={0} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Box
                  sx={{
                    backgroundColor: switchView ? 'neutral.300' : 'primary.main',
                    display: 'flex',
                    height: '38.5px',
                    borderTopLeftRadius: '8px',
                    borderBottomLeftRadius: '8px',
                  }}
                >
                  <Tooltip title='Grid View'>
                    <IconButton
                      sx={{
                        color: switchView ? 'common.black' : 'common.white',
                        width: '50px',
                      }}
                      onClick={() => {
                        setSwitchView(false);
                      }}
                    >
                      <SvgIcon fontSize='small'>
                        <FontAwesomeIcon icon={faList} />
                      </SvgIcon>
                    </IconButton>
                  </Tooltip>
                </Box>
                <Box
                  sx={{
                    backgroundColor: switchView ? 'primary.main' : 'neutral.300',
                    display: 'flex',
                    height: '38.5px',
                    borderTopRightRadius: '8px',
                    borderBottomRightRadius: '8px',
                  }}
                >
                  <Tooltip title='Gallery View'>
                    <IconButton
                      sx={{
                        color: switchView ? 'common.white' : 'common.black',
                        width: '50px',
                      }}
                      onClick={() => {
                        setSwitchView(true);
                      }}
                    >
                      <SvgIcon fontSize='small'>
                        <FontAwesomeIcon icon={faGrid} />
                      </SvgIcon>
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Grid>
          </Grid>
          {cardFilteredItems.length > 0 ? (
            <Scrollbar
              sx={{
                maxHeight: 'calc(100dvh - 264px)',
                minHeight: 'calc(100dvh - 264px)',
                overflowX: 'hidden',
                pb: 2,
                px: 2,
              }}
              autoHide={true}
            >
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: 'repeat(6, 1fr)',
                }}
              >
                {cardFilteredItems.map(data => (
                  <React.Fragment key={data.id}>
                    {loading ? (
                      <Skeleton animation='wave' variant='rounded' width={240} height={200} />
                    ) : (
                      <>
                        <GalleryCard
                          key={data.id}
                          id={data.id}
                          title={data.title}
                          extension={data.extension}
                          type={data.type}
                          galleryImg={data.galleryImg}
                          date={data.date}
                          time={data.time}
                          size={data.size}
                          tooltip={data.title}
                          onMenuClick={e => cardMenuClick(e, data.apiId)}
                          onImageClick={() => {
                            const galleryIndex = getGalleryIndex(data.id);
                            if (galleryIndex !== -1) {
                              lightGallery.current?.openGallery(galleryIndex);
                            }
                          }}
                          onLinkClick={data.type !== 'Image' && data.type !== 'Video' ? data.downloadUrl : ''}
                          onCheckClick={() => handleCheckClick(data.id)}
                          selected={selectedGalleryItems.includes(data.id)}
                        />
                      </>
                    )}
                  </React.Fragment>
                ))}
              </Box>
            </Scrollbar>
          ) : (
            <Stack
              sx={{
                height: tabletSize ? 'calc(100dvh - 490px)' : 'calc(100dvh - 294px)',
                fontSize: '14px',
              }}
            >
              {/* Show different messages based on whether it's filtered or no data at all */}
              {searchTerm ||
              globalSearch ||
              searchInputValue ||
              selectedChip !== 'All' ||
              filterModelApi.items.length > 0 ||
              appliedFilters.uploadedBy.length > 0 ||
              appliedFilters['uploadDate&Time'] !== null ? (
                <CustomNoResultOverlay />
              ) : (
                <CustomNoRowsOverlay text='No files available' description='Files uploaded through the form fields will appear here automatically.' />
              )}
            </Stack>
          )}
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
            const selectedRow = transformedMediaData.find(row => row.id === selectedRowId);
            handleClose();
            if (selectedRow) {
              handleDownloadSingleFile(selectedRow.apiId, selectedRow.fileName);
            }
          }}
        >
          Download
        </MenuItem>
      </Menu>

      <Menu id='card-menu' aria-labelledby='card-menu' anchorEl={cardanchorEl} open={cardMenuOpen} onClose={cardMenuClose}>
        <MenuItem
          onClick={() => {
            cardMenuClose();
            if (currentMenuItemId) {
              const item = mediaData.find(m => m.id === currentMenuItemId);
              if (item) {
                handleDownloadSingleFile(item.id, item.fileName);
              }
            }
          }}
        >
          Download
        </MenuItem>
      </Menu>

      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={() => {}} // Not used in this implementation
        handleDateChange={handleDateChange}
        appliedFilters={appliedFilters}
      />

      <LightGallery
        onInit={onInit}
        addClass='lightGallery-Wrapper'
        dynamic={true}
        plugins={[lgZoom, lgThumbnail, lgVideo]}
        dynamicEl={dynamicEl}
        download={true}
        onAfterOpen={handleGalleryAfterOpen}
        onBeforeClose={handleGalleryBeforeClose}
      ></LightGallery>
    </>
  );
};

/**
 * Wrapped Page component with Error Boundary
 * Prevents entire page crashes when a child component throws an error
 */
const PageWithErrorBoundary = () => (
  <ErrorBoundary>
    <Page />
  </ErrorBoundary>
);

export default PageWithErrorBoundary;
