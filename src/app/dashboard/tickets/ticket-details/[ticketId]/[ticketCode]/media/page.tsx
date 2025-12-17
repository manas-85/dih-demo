'use client';
import {
  Box,
  Card,
  IconButton,
  MenuItem,
  Stack,
  Menu,
  Tooltip,
  Typography,
  Drawer,
  DialogTitle,
  DialogActions,
  Button,
  DialogContent,
  Chip,
  Dialog,
  Skeleton,
  SvgIcon,
  Avatar,
  TextField,
  OutlinedInput,
  InputAdornment,
  Badge,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import React, { useCallback, useState, useEffect, useRef, useMemo } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { useRouter } from 'src/lib/hooks/use-router';
import Link from '@mui/material/Link';
import { GridColDef, GridDensity, GridPaginationModel, GridSortModel, GridFilterModel } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowDownToLine,
  faEllipsisStrokeVertical,
  // faTrash, // Commented out - Delete functionality not required per AUG-375
  faXmark,
  faArrowUpFromBracket,
  faFolder,
  faFiles,
  faMagnifyingGlass,
  faList,
  faPlus,
  faGrid,
  faBarsFilter,
} from '@fortawesome/pro-light-svg-icons';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { paths } from 'src/paths';
import NextLink from 'next/link';
import Image from 'next/image';
import { RouterLink } from 'src/components/router-link';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui/ui-context';
import LightGallery from 'lightgallery/react';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';

// import styles
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-thumbnail.css';

// import plugins if you need
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import { getAvatarColorForUsername } from '@/lib/utils/avatar-utils';
import { formatLastModifiedDate } from '@/lib/utils/helpers';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { dataGridStylesMediaView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
// import { DocRows } from 'src/app/dashboard/tickets/ticket-details/[ticketId]/[ticketCode]/media/RowData/media-row-data';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { ticketsApi } from 'src/app/api/tickets';
import { TicketMediaFile, GetTicketMediaGridResponse } from '@/types/tickets';
import { getProxyImageUrlFromParts } from '@/lib/utils/image-proxy';
import { bindImageApiUrl as imageApiBinderUrl } from '@/lib/utils/image-api-binder';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import GalleryCard from 'src/custom-components/gallery-cards/card-item';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import { useParams } from 'next/navigation';

type AppliedFilters = {
  //title: string[];
  uploadedBy: string[];
  'uploadDate&Time': Date | null;
};

const Page = () => {
  const router = useRouter();
  const params = useParams();

  const loading = useLoadingDelay(1000);
  const { showSnackbar } = useUI();
  // const [isDialogOpen, setDialogOpen] = useState(false); // Commented out - Delete functionality not required per AUG-375
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [selectedFileIdForDeletion, setSelectedFileIdForDeletion] = useState<string | null>(null);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));

  // Use state with useEffect to avoid SSR hydration mismatch with localStorage
  const [storedDateFormat, setStoredDateFormat] = useState('USA (MM/DD/YYYY)');
  const [storedTimeFormat, setStoredTimeFormat] = useState('HH:MM XM');
  const [density, setDensity] = useState<GridDensity>('standard');

  // Load localStorage values after mount to avoid hydration mismatch
  useEffect(() => {
    const dateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
    const timeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM';
    const gridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase() as GridDensity;

    setStoredDateFormat(dateFormat);
    setStoredTimeFormat(timeFormat);
    setDensity(gridDensity);
  }, []);

  const [currentTicketCode, setCurrentTicketCode] = useState<string>(params?.ticketCode ? decodeURIComponent(params.ticketCode as string) : '');
  const [currentTicketId, setCurrentTicketId] = useState<string>(params?.ticketId as string);

  // API state management
  const [mediaData, setMediaData] = useState<TicketMediaFile[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState<boolean>(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [totalRecords, setTotalRecords] = useState<number>(0);

  // Server-side pagination, sorting, and filtering state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [totalPages, setTotalPages] = useState(0);
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
  const [filterModelApi, setFilterModelApi] = useState<GridFilterModel>({ items: [] });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const abortControllerRef = useRef<AbortController | null>(null);

  // Row selection state for bulk operations
  const [rowSelectionModel, setRowSelectionModel] = useState<any[]>([]); // Store selected row IDs for Grid View
  const [selectedGalleryItems, setSelectedGalleryItems] = useState<number[]>([]); // Store selected item IDs for Gallery View
  const [switchView, setSwitchView] = useState(true); // Toggle between Grid (false) and Gallery (true) views

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  // const [title, setTitle] = useState<filterHeaderType[]>([]); // Specify the type here
  const [uploadedBy, setUploadedBy] = useState<filterHeaderType[]>([]);
  const [dateTime, setDateTime] = useState<Date | null>(null);
  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Upload Date & Time': null,
  });

  //const [initialTitle, setInitialTitle] = useState<filterHeaderType[]>([]);
  const [initialUploadedBy, setInitialUploadedBy] = useState<filterHeaderType[]>([]);
  const [appliedFilters, setAppliedFilters] = useState({
    //title: [],
    uploadedBy: [],
    'uploadDate&Time': null,
  });

  const handleDateChange = useCallback(
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters(prevFilters => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    },
    []
  );

  // Memoize categoryMapping to prevent recreation on every render
  const categoryMapping: { [key: string]: FilterCategoryMapping } = useMemo(
    () => ({
      // Title: {
      //   name: 'Title',
      //   items: title,
      //   onChange: setTitle,
      //   isExpanded: true,
      //   fieldType: 'text', // Add field type
      // },
      'Uploaded By': {
        name: 'Uploaded By',
        items: uploadedBy,
        onChange: setUploadedBy,
        isExpanded: true,
        fieldType: 'text',
      },
      'Upload Date & Time': {
        name: 'Upload Date & Time',
        value: dateFilters['Upload Date & Time'], // Use dateFilters for this field
        onChange: handleDateChange('Upload Date & Time'),
        fieldType: 'dateTime', // Use 'date' to mark it as a date field
      }, // No isExpanded for date fields
    }),
    [uploadedBy, dateFilters, handleDateChange]
  );

  // Transform API data to match the component's expected structure
  const transformedMediaData = useMemo(() => {
    return mediaData.map((item, index) => {
      const iconPath = `/assets/icons/icon-${item.fileType.toLowerCase()}.svg`;

      // For Documents and Other file types, use icon instead of preview/download URL for gallery display
      // For Images and Videos, use the actual preview/download URL
      const galleryImgPath =
        item.fileTypeDisplay === 'Document' || item.fileTypeDisplay === 'Other' ? iconPath : imageApiBinderUrl(item.downloadUrl || item.previewUrl);

      return {
        id: index + 1, // Generate sequential ID for grid
        apiId: item.id, // Keep original API ID
        title: item.fileName || item.objectName || 'Untitled', // Fallback to objectName if fileName is empty
        galleryImg: galleryImgPath, // Use icon for documents, proxy URL for images/videos
        img: iconPath, // Icon based on file type
        type: item.fileTypeDisplay, // Document, Image, Video
        field: item.fieldName,
        fieldName: item.fieldName,
        uploaded: item.uploadedByName,
        uploadedByName: item.uploadedByName,
        uploadedBy: item.uploadedBy,
        createdAt: new Date(item.createdAt),
        date: new Date(item.createdAt),
        // Store time as 12-hour with AM/PM so that formatCustomTime can render consistently
        time: new Date(item.createdAt).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        size: item.fileSizeBytes,
        formattedSize: item.formattedSize,
        contentType: item.contentType,
        downloadUrl: imageApiBinderUrl(item.downloadUrl), // Wrap with proxy for auth
        previewUrl: imageApiBinderUrl(item.previewUrl), // Wrap with proxy for auth (fallback)
        objectName: item.objectName,
      };
    });
  }, [mediaData]);

  // Use API data if available, otherwise fall back to mock data
  const dataSource = mediaData.length > 0 ? transformedMediaData : [];

  const customFilteredRows = useMemo(() => {
    return dataSource.filter(row => {
      let matches = true;

      if (appliedFilters?.uploadedBy?.length > 0) {
        matches = matches && appliedFilters.uploadedBy?.some(uploadedBy => row.uploaded === uploadedBy);
      }
      if (appliedFilters?.['uploadDate&Time']) {
        // console.log('dateTime main', appliedFilters['date&Time']);
        const rowDate = row?.date;
        // Convert the row time to 24-hour format and create a combined DateTime object
        const time24 = formatCustomTime(row?.time, 'HH:MM'); // Convert row.time to 24-hour format
        const [hours, minutes] = time24.split(':'); // Extract hours and minutes
        const combinedRowDateTime = new Date(rowDate); // Use rowDate directly

        // Set the hours and minutes for combinedRowDateTime
        combinedRowDateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0); // Set hours, minutes, and seconds

        // Parse the selected date and time from the filters
        const selectedDateTime = new Date(appliedFilters['uploadDate&Time']);

        if (!isNaN(selectedDateTime.getTime())) {
          // Compare the date and time parts
          matches =
            matches &&
            combinedRowDateTime.getFullYear() === selectedDateTime.getFullYear() &&
            combinedRowDateTime.getMonth() === selectedDateTime.getMonth() &&
            combinedRowDateTime.getDate() === selectedDateTime.getDate() &&
            combinedRowDateTime.getHours() === selectedDateTime.getHours() &&
            combinedRowDateTime.getMinutes() === selectedDateTime.getMinutes();
        } else {
          console.error('Invalid selectedDateTime:', appliedFilters['uploadDate&Time']);
        }
      }
      return matches;
    });
  }, [appliedFilters, dataSource]);

  // API fetch function for media grid data with server-side pagination/sorting/filtering
  const fetchMediaData = async () => {
    if (!currentTicketId) {
      console.warn('No ticket ID available');
      return;
    }

    // Cancel previous request if it exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      setIsLoadingMedia(true);
      setMediaError(null);

      const response = await ticketsApi.getTicketMediaGrid(currentTicketId, {
        page: currentPage,
        pageSize: pageSize,
        sortModel: sortModel.length > 0 ? [...sortModel] : [],
        filterModel: convertGridFilterToApiFilter(filterModel),
        globalSearch: searchQuery || undefined,
      });

      setMediaData(response.data);
      setTotalRecords(response.totalRecords);
      setTotalPages(response.totalPages);
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('❌ Error fetching media data:', error);
        setMediaError(error?.message || 'Failed to fetch media data');
        showSnackbar('error', 'Failed to load media files');
      }
    } finally {
      setIsLoadingMedia(false);
    }
  };

  // Fetch media data when pagination, sorting, or filtering changes
  useEffect(() => {
    if (currentTicketId) {
      fetchMediaData();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTicketId, currentPage, pageSize, sortModel, filterModel, searchQuery]);

  // Memoized Map for O(1) lookup of id -> apiId conversion (used in bulk download)
  const idToApiIdMap = useMemo(() => {
    const map = new Map<number | string, string>();
    transformedMediaData.forEach(item => {
      map.set(item.id, item.apiId);
    });
    return map;
  }, [transformedMediaData]);

  // Function to download single file
  const handleDownloadSingleFile = useCallback(
    async (fileId: string): Promise<void> => {
      // Find the file in transformed data
      const item = transformedMediaData.find(item => String(item.apiId) == String(fileId));

      if (!item) {
        showSnackbar('error', 'File not found');
        return;
      }

      // Handle individual file download
      const downloadUrl = item.downloadUrl || item.previewUrl;

      if (!downloadUrl) {
        showSnackbar('error', 'Download URL not available for this file');
        return;
      }

      try {
        // Create a temporary anchor element to trigger download
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = item.title || 'download';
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
    [transformedMediaData, showSnackbar]
  );

  // Function to download selected files as ZIP
  const handleBulkDownload = useCallback(async (): Promise<void> => {
    if (!currentTicketId) {
      showSnackbar('error', 'Ticket ID not available');
      return;
    }

    // Combine selections from both Grid View (rowSelectionModel) and Gallery View (selectedGalleryItems)
    const selectedIds = switchView ? selectedGalleryItems : rowSelectionModel;

    if (selectedIds.length === 0) {
      showSnackbar('warning', 'Please select files to download');
      return;
    }

    try {
      showSnackbar('info', 'Preparing download...');

      // Get the API IDs of selected files using O(1) Map lookup instead of O(n) find
      // This optimizes from O(n²) to O(n) complexity
      const selectedApiIds = selectedIds.map(selectedId => idToApiIdMap.get(selectedId)).filter((apiId): apiId is string => Boolean(apiId));

      if (selectedApiIds.length === 0) {
        showSnackbar('error', 'Selected files not found');
        return;
      }

      // Convert array to comma-separated string
      const fileIdsString = selectedApiIds.join(',');

      // Call the download API with file IDs
      const response = await ticketsApi.TicketMediaDownload(fileIdsString, undefined, currentTicketId);

      // The response should be a blob, trigger download
      const blob = response as any;
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Generate filename: Ticket_[TicketCode]_Files.zip
      const totalCount = selectedApiIds.length;
      link.download = `Ticket_${currentTicketCode}_${totalCount}_Files.zip`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showSnackbar('success', 'The selected file(s) downloaded successfully.');
    } catch (error) {
      console.error('Error downloading files:', error);
      showSnackbar('error', 'Failed to download files');
    }
  }, [currentTicketId, currentTicketCode, switchView, rowSelectionModel, selectedGalleryItems, idToApiIdMap, showSnackbar]);

  const handleProjectBtn = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>, fileApiId: string) => {
      setAnchorProjectBtn(event.currentTarget);
      setSelectedFileIdForDeletion(String(fileApiId));
      // Find the row with the matching apiId to add hover effect
      const matchingRow = transformedMediaData.find(item => item.apiId === fileApiId);
      if (matchingRow) {
        const currentRow = document.querySelector('[data-id="' + matchingRow.id + '"]');
        setTimeout(() => {
          if (currentRow) {
            currentRow.classList.add('Mui-hovered');
          }
        }, 0);
      }
    },
    [transformedMediaData]
  );

  const handleClose = useCallback(() => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  }, []);

  const resetFilters = useCallback(() => {
    setAppliedFilters({
      // title: [],
      uploadedBy: [],
      'uploadDate&Time': null,
    });
    // setTitle(initialTitle);
    setUploadedBy(initialUploadedBy);

    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.handleClearAll();
    }
  }, [initialUploadedBy]);

  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach(key => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];

      if (Array.isArray(filterValue) && filterValue.length > 0) {
        count += filterValue.length; // Count each individual filter in the array
      } else if (filterValue && !Array.isArray(filterValue)) {
        count += 1; // Count date or other non-array filters as 1
      }
    });
    return count;
  }, [appliedFilters]);

  const onCustomFilterButtonClick = useCallback(() => {
    setOpenAdvanceFilters(true);
  }, []);

  const handleCloseAdvanceFilters = useCallback(() => {
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.resetTabValue();
    }
  }, []);

  const handleDockChange = useCallback((isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
  }, []);

  const handleApplyFilters = useCallback((filters: any) => {
    setAppliedFilters(filters);
  }, []);

  // Helper function to convert GridFilterModel to API FilterModel
  const convertGridFilterToApiFilter = (gridFilter: GridFilterModel): any => {
    return {
      items: gridFilter.items.map(item => ({
        field: item.field,
        operator: item.operator,
        value: item.value,
      })),
      linkOperator: gridFilter.logicOperator === 'or' ? 'Or' : 'And',
    };
  };

  // Handle sort model changes
  const handleSortModelChange = useCallback((newSortModel: GridSortModel) => {
    setSortModel(newSortModel);
  }, []);

  // Debounced filter change handler
  const useDebouncedCallback = (callback: Function, delay: number) => {
    const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const callbackRef = useRef(callback);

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

    useEffect(() => {
      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, []);

    return debouncedCallback;
  };

  const debouncedFilterChange = useDebouncedCallback((newFilterModel: GridFilterModel) => {
    setFilterModel(newFilterModel);
  }, 800);

  // Handle filter model changes
  const onFilterChange = useCallback(
    (newFilterModel: GridFilterModel) => {
      setFilterModelApi(newFilterModel);

      if (newFilterModel.items.every(item => item.value !== undefined && item.value !== null && item.value !== '')) {
        const hasFiltersChanged = JSON.stringify(newFilterModel) !== JSON.stringify(filterModel);
        const hasFilterValues = newFilterModel.items.some(item => item.value !== undefined && item.value !== null && item.value !== '');

        if (hasFiltersChanged && hasFilterValues) {
          debouncedFilterChange(newFilterModel);
        } else if (hasFiltersChanged && !hasFilterValues && filterModel.items.length > 0) {
          debouncedFilterChange(newFilterModel);
        }
      }
    },
    [debouncedFilterChange, filterModel]
  );

  // Handle pagination model changes
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });

  const handlePaginationModelChange = useCallback((newModel: GridPaginationModel) => {
    setPaginationModel(newModel);
    setCurrentPage(newModel.page + 1);
    setPageSize(newModel.pageSize);
  }, []);

  // Update pagination model when currentPage or pageSize changes
  useEffect(() => {
    setPaginationModel({
      page: currentPage - 1,
      pageSize: pageSize,
    });
  }, [currentPage, pageSize]);

  // Dynamic Light Gallery Start - Memoize to prevent recalculation on every render
  const dynamicEl = useMemo(() => {
    return dataSource
      .filter((item: any) => item.type === 'Image' || item.type === 'Video')
      .map((item: any) => ({
        src: item.downloadUrl || item.galleryImg || item.previewUrl,
        thumb: item.downloadUrl || item.galleryImg || item.previewUrl,
        subHtml: `<span>${item.field} Date: ${item.date.toLocaleDateString('en-US')} - ${item.time} PKT Latitude, Longitude: 37.59, -84.85<div>`,
        id: item.id,
      }));
  }, [dataSource]);

  const lightGallery = useRef<any>(null);
  const onInit = useCallback((detail: any) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);

  // Helper function to get gallery index for a specific item - memoized with Map for O(1) lookup
  const galleryIndexMap = useMemo(() => {
    const map = new Map<string | number, number>();
    dynamicEl.forEach((el: any, index: number) => {
      map.set(el.id, index);
    });
    return map;
  }, [dynamicEl]);

  const getGalleryIndex = useCallback(
    (itemId: string | number): number => {
      return galleryIndexMap.get(itemId) ?? -1;
    },
    [galleryIndexMap]
  );

  // Dynamic Light Gallery End

  const columns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Title',
      minWidth: 100,
      flex: 0.26,
      display: 'flex',
      filterable: true,
      sortable: true,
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
              {params.row.type == 'Folder' && (
                <NextLink href={paths.dashboard.tickets.media.ticketDocuments}>
                  <Stack alignItems='center' direction='row' spacing={2}>
                    <Box sx={{ minWidth: '40px', display: 'flex', position: 'relative' }}>
                      <Image
                        src={params.row.img}
                        alt={params.row.title || 'Folder'}
                        width={40}
                        height={density !== 'compact' ? 40 : 30}
                        style={{ objectFit: 'contain' }}
                      />
                    </Box>
                    <div>
                      <Tooltip title={params.value}>
                        <Typography noWrap variant='subtitle2'>
                          {params.value}
                        </Typography>
                      </Tooltip>
                      {density !== 'compact' && (
                        <Typography color='text.secondary' noWrap variant='body2'>
                          {params.row.formattedSize || params.row.size + ' MB'} • {params.row.items} items
                        </Typography>
                      )}
                    </div>
                  </Stack>
                </NextLink>
              )}

              {(params.row.type == 'Document' || params.row.type == 'Other') && (
                <a
                  onClick={() => {
                    handleDownloadSingleFile(params.row.apiId);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <Stack alignItems='center' direction='row' spacing={2}>
                    <Box sx={{ minWidth: '40px', display: 'flex', position: 'relative' }}>
                      <Image
                        src={params.row.img}
                        alt={params.row.title || (params.row.type === 'Other' ? 'Other' : 'Document')}
                        width={40}
                        height={density !== 'compact' ? 40 : 30}
                        style={{ objectFit: 'contain' }}
                      />
                    </Box>
                    <div>
                      <Tooltip title={params.value}>
                        <Typography noWrap variant='subtitle2'>
                          {params.value}
                        </Typography>
                      </Tooltip>
                      {density !== 'compact' && (
                        <Typography color='text.secondary' noWrap variant='body2'>
                          {params.row.formattedSize || '--'}
                        </Typography>
                      )}
                    </div>
                  </Stack>
                </a>
              )}

              {(params.row.type == 'Image' || params.row.type == 'Video') && (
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
                      <Stack
                        sx={{
                          backgroundColor: theme => (theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50'),
                          padding: '5px',
                          borderRadius: '5px',
                          width: '45px',
                          height: '30px',
                          justifyContent: 'center',
                          alignItems: 'center',
                          position: 'relative',
                          overflow: 'hidden',
                        }}
                      >
                        <Image
                          src={params.row.galleryImg}
                          alt={params.row.title || 'Media preview'}
                          width={35}
                          height={26}
                          style={{ objectFit: 'cover' }}
                          unoptimized={params.row.galleryImg?.startsWith('http')}
                        />
                      </Stack>
                    </Box>
                    <div>
                      <Tooltip title={params.value}>
                        <Typography noWrap variant='subtitle2'>
                          {params.value}
                        </Typography>
                      </Tooltip>
                      {density !== 'compact' && (
                        <Typography color='text.secondary' noWrap variant='body2'>
                          {params.row.formattedSize || '--'}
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
      filterable: true,
      sortable: true,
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
              <Tooltip title={params.row.fieldName}>{params.row.fieldName}</Tooltip>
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
      filterable: true,
      sortable: true,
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
                    backgroundColor: getAvatarColorForUsername(params.row.uploadedByName || params.row.uploadedBy || params.value || ''),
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
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      filterable: true,
      type: 'dateTime',
      sortable: true,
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
              {formatLastModifiedDate(params.value)}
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
                handleProjectBtn(e, params.row.apiId);
              }}
            >
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
            </IconButton>
          )}
        </>
      ),
    },
  ];

  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Memoized function to create filterCategories based on columns order
  // Only recalculates when columns or categoryMapping changes
  const filterCategories: FilterCategoryMapping[] = useMemo(() => {
    return columns
      .map(column => {
        const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
        if (category) {
          return {
            name: category.name,
            items: category.items || [], // For checkbox-based categories
            value: category.value || null, // For date-based categories
            onChange: category.onChange,
            isExpanded: category.isExpanded,
            fieldType: category.fieldType,
          };
        }
        return null; // Skip columns that don't have a matching category
      })
      .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values
  }, [columns, categoryMapping]);

  //   -----------------------------------------------------------------------------------------------------------------

  const [selectedChip, setSelectedChip] = useState('All'); // State to track the selected chip

  // const [dialogOpen, setdialogOpen] = useState(false); // Commented out - Delete functionality not required per AUG-375
  const [createFolderDrawer, setCreateFolderDrawer] = React.useState(false);
  // const [isFolderDialogOpen, setFolderDialogOpen] = React.useState(false); // Commented out - Delete functionality not required per AUG-375

  // const handleClickOpen = () => { // Commented out - Delete functionality not required per AUG-375
  //   setdialogOpen(true);
  // };

  // const handleDialogClose = () => { // Commented out - Delete functionality not required per AUG-375
  //   setdialogOpen(false);
  //   setFolderDialogOpen(false);
  // };

  const createFolderDrawerOpen = () => {
    setCreateFolderDrawer(true);
  };
  const createFolderDrawerClose = () => {
    setCreateFolderDrawer(false);
  };

  // Memoize filtered data to prevent recalculation on every render
  const filteredData = useMemo(() => {
    if (selectedChip === 'All') {
      return customFilteredRows;
    }
    // Map chip labels to actual type values
    const typeMap: { [key: string]: string } = {
      Document: 'Document',
      Image: 'Image',
      Video: 'Video',
      Videos: 'Video',
      Others: 'Other',
    };
    const mappedType = typeMap[selectedChip] || selectedChip;
    return customFilteredRows.filter(item => item.type === mappedType);
  }, [selectedChip, customFilteredRows]);

  const showPagination = filteredData.length >= 100; // Determine if pagination should be shown

  // Function to handle chip click - memoized to prevent unnecessary re-renders
  const handleChipClick = useCallback((type: string) => {
    setSelectedChip(type);
  }, []);

  // Memoize document type counts to prevent recalculation on every render
  const { imageDocs, documentDocs, videosDocs, otherDocs } = useMemo(
    () => ({
      imageDocs: dataSource.filter(doc => doc.type === 'Image'),
      documentDocs: dataSource.filter(doc => doc.type === 'Document'),
      otherDocs: dataSource.filter(doc => doc.type === 'Other'),
      videosDocs: dataSource.filter(doc => doc.type === 'Videos' || doc.type === 'Video'),
    }),
    [dataSource]
  );

  function stringAvatar(name: string | undefined | null) {
    if (!name) {
      return {
        children: '??',
      };
    }
    const words = name.split(' ');
    const initialsArray = words.map(word => word?.charAt(0)).filter(Boolean);
    return {
      children: initialsArray.join('').substring(0, 2) || '??',
    };
  }

  const [openUploadDrawer, setOpenUploadDrawer] = useState(false);

  const uploadDrawerOpen = () => {
    setOpenUploadDrawer(true);
  };
  const uploadDrawerClose = () => {
    setOpenUploadDrawer(false);
  };

  const [files, setFiles] = useState<File[]>([]);

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles(prevFiles => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles(prevFiles => prevFiles.filter(_file => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const [cardanchorEl, setCardAnchorEl] = React.useState<null | HTMLElement>(null);
  const cardMenuOpen = Boolean(cardanchorEl);
  const cardMenuClick = (event: React.MouseEvent<HTMLButtonElement>, itemApiId?: string) => {
    setCardAnchorEl(event.currentTarget);
    if (itemApiId) {
      setSelectedFileIdForDeletion(String(itemApiId));
    }
  };
  const cardMenuClose = () => {
    setCardAnchorEl(null);
  };

  const [galleryViewCheck, setGalleryViewCheck] = useState<boolean>(false);
  const [isAllSelected, setAllSelected] = useState<boolean>(false);

  // Grid View Search Filter Start
  const queryRef = useRef<HTMLInputElement | null>(null);
  const [searchInputValue, setSearchInputValue] = useState('');

  // this function handle search change
  const handleSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInputValue(event.target.value);
  }, []);

  // Handle Enter key press to submit search
  const handleSearchKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        setSearchQuery(searchInputValue);
        setCurrentPage(1);
      }
    },
    [searchInputValue]
  );

  // Clear search
  const handleClearSearch = useCallback(() => {
    setSearchInputValue('');
    setSearchQuery('');
    setCurrentPage(1);
  }, []);

  // Memoized search submit handler for toolbar
  const handleSearchSubmit = useCallback((searchValue: string) => {
    setSearchQuery(searchValue);
    setSearchInputValue(searchValue);
    setCurrentPage(1);
  }, []);

  // Memoize cardFilteredItems to prevent recalculation on every render
  // IMPORTANT: This must be defined before handlers that depend on it
  const cardFilteredItems = useMemo(() => {
    const lowerSearchQuery = searchQuery.toLowerCase();
    if (selectedChip === 'All') {
      return customFilteredRows.filter(item => item.title.toLowerCase().includes(lowerSearchQuery));
    }
    // Map chip labels to actual type values
    const typeMap: { [key: string]: string } = {
      Document: 'Document',
      Image: 'Image',
      Video: 'Video',
      Videos: 'Video',
      Others: 'Other',
    };
    const mappedType = typeMap[selectedChip] || selectedChip;
    return customFilteredRows.filter(item => item.type === mappedType && item.title.toLowerCase().includes(lowerSearchQuery));
  }, [selectedChip, customFilteredRows, searchQuery]);

  const handleSelectAll = useCallback(() => {
    const allIds = cardFilteredItems.map(item => item.id);
    setSelectedGalleryItems(allIds);
    setAllSelected(true);
  }, [cardFilteredItems]);

  const handleUnselectAll = useCallback(() => {
    setSelectedGalleryItems([]);
    setAllSelected(false);
  }, []);

  const handleCheckClick = useCallback(
    (id: number) => {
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
    },
    [cardFilteredItems.length]
  );

  const handleGridClick = useCallback(() => {
    setSwitchView(true);
    setSelectedGalleryItems([]);
    setGalleryViewCheck(false);
    setRowSelectionModel([]);
  }, []);

  // Grid View Search Filter End

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const titleCountMap: { [key: string]: number } = {};
    const uploadedByCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    dataSource.forEach(media => {
      const { title, uploaded } = media;

      if (titleCountMap[title]) {
        titleCountMap[title]++;
      } else {
        titleCountMap[title] = 1;
      }

      if (uploadedByCountMap[uploaded]) {
        uploadedByCountMap[uploaded]++;
      } else {
        uploadedByCountMap[uploaded] = 1;
      }
    });

    // Helper function to convert count map to array of objects and sort alphabetically
    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1, // Assign a unique id based on the index
          label: key,
          count: countMap[key],
          checked: false, // Default value for checked
        }))
        .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically by label

    // Convert maps to arrays and update state
    // const titleArray = mapToArray(titleCountMap);
    const uploadedByArray = mapToArray(uploadedByCountMap);
    // setTitle(titleArray);
    setUploadedBy(uploadedByArray);

    // Store initial states
    // setInitialTitle(titleArray);
    setInitialUploadedBy(uploadedByArray);
  }, []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack direction='row' alignItems='center' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.index} variant='h2'>
                    Tickets
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    {currentTicketCode}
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
  }, [isMounted, setComponent]);

  async function handleCustomClick(id: string) {
    await handleDownloadSingleFile(id);
  }

  return (
    <>
      <Grid container>
        <Grid lg={12}>
          <Stack direction='row' spacing={1.5} mb={2}>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={40} height={32} />
            ) : (
              <Chip
                label='All'
                style={{
                  backgroundColor: selectedChip === 'All' ? '#6366F1' : '',
                  color: selectedChip === 'All' ? 'white' : '',
                }}
                onClick={e => {
                  handleChipClick('All');
                }}
              />
            )}
            {documentDocs.length > 0 && (
              <>
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' width={95} height={32} />
                ) : (
                  <Badge badgeContent={documentDocs.length} color='primary'>
                    <Chip
                      label='Documents'
                      style={{
                        backgroundColor: selectedChip === 'Document' ? '#6366F1' : '',
                        color: selectedChip === 'Document' ? 'white' : '',
                      }}
                      onClick={e => {
                        handleChipClick('Document');
                      }}
                    />
                  </Badge>
                )}
              </>
            )}
            {imageDocs.length > 0 && (
              <>
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' width={95} height={32} />
                ) : (
                  <Badge badgeContent={imageDocs.length} color='primary'>
                    <Chip
                      label='Images'
                      style={{
                        backgroundColor: selectedChip === 'Image' ? '#6366F1' : '',
                        color: selectedChip === 'Image' ? 'white' : '',
                      }}
                      onClick={e => {
                        handleChipClick('Image');
                      }}
                    />
                  </Badge>
                )}
              </>
            )}
            {videosDocs.length > 0 && (
              <>
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' width={95} height={32} />
                ) : (
                  <Badge badgeContent={videosDocs.length} color='primary'>
                    <Chip
                      label='Videos'
                      style={{
                        backgroundColor: selectedChip === 'Video' ? '#6366F1' : '',
                        color: selectedChip === 'Video' ? 'white' : '',
                      }}
                      onClick={e => {
                        handleChipClick('Video');
                      }}
                    />
                  </Badge>
                )}
              </>
            )}

            {otherDocs.length > 0 && (
              <>
                {loading ? (
                  <Skeleton animation='wave' variant='rounded' width={95} height={32} />
                ) : (
                  <Badge badgeContent={otherDocs.length} color='primary'>
                    <Chip
                      label='Others'
                      style={{
                        backgroundColor: selectedChip === 'Others' ? '#6366F1' : '',
                        color: selectedChip === 'Others' ? 'white' : '',
                      }}
                      onClick={e => {
                        handleChipClick('Others');
                      }}
                    />
                  </Badge>
                )}
              </>
            )}
          </Stack>
        </Grid>
      </Grid>

      {/* Error Display */}
      {mediaError && (
        <Box sx={{ mb: 2 }}>
          <Card sx={{ p: 2, backgroundColor: 'error.lightest', borderLeft: '4px solid', borderColor: 'error.main' }}>
            <Stack direction='row' alignItems='center' spacing={2}>
              <Typography variant='body2' color='error.main'>
                {mediaError}
              </Typography>
              <Button
                size='small'
                variant='outlined'
                color='error'
                onClick={() => {
                  setMediaError(null);
                  // Retry fetching
                  const fetchMediaData = async () => {
                    if (!currentTicketId) return;
                    setIsLoadingMedia(true);
                    try {
                      const response = await ticketsApi.getTicketMediaGrid(currentTicketId, { page: 1, pageSize: 100 });
                      setMediaData(response.data);
                      setTotalRecords(response.totalRecords);
                    } catch (error: any) {
                      setMediaError(error?.message || 'Failed to fetch media data');
                      showSnackbar('error', 'Failed to load media files');
                    } finally {
                      setIsLoadingMedia(false);
                    }
                  };
                  fetchMediaData();
                }}
              >
                Retry
              </Button>
            </Stack>
          </Card>
        </Box>
      )}

      {/* <Box pb={2}>
        {loading ? (
          <Skeleton
            animation="wave"
            variant="rounded"
            width={200}
            height={20}
          />
        ) : (
          <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
            <Link
              color="text.primary"
              component={RouterLink}
              href={paths.dashboard.tickets.media.index}
              variant="body1"
            >
              Media
            </Link>
            <Link
              color="text.primary"
              variant="subtitle1"
              sx={{
                textDecoration: 'none !important',
              }}
            >
              Preventive Maintenance - FL04A
            </Link>
          </Breadcrumbs>
        )}
      </Box> */}
      {!switchView ? (
        <Card>
          {/* {JSON.stringify(filteredData)} */}
          <div style={{ height: 'calc(100vh - 180px)' }}>
            <StyledDataGrid
              loading={isLoadingMedia}
              rows={filteredData}
              columns={columns}
              density={density}
              onDensityChange={newDensity => setDensity(newDensity)}
              sx={dataGridStylesMediaView}
              pagination={showPagination}
              paginationMode='server'
              paginationModel={paginationModel}
              onPaginationModelChange={handlePaginationModelChange}
              rowCount={totalRecords}
              sortingMode='server'
              sortModel={sortModel}
              onSortModelChange={handleSortModelChange}
              filterMode='server'
              filterModel={filterModelApi}
              onFilterModelChange={onFilterChange}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'createdAt', sort: 'desc' }] },
              }}
              getRowClassName={params => `row--${params.row.type}`}
              pageSizeOptions={[100, 250, 500]}
              checkboxSelection
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              disableVirtualization
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: CustomNoRowsOverlay,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={{
                panel: {
                  anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                  placement: 'bottom-end',
                },
                toolbar: {
                  setFilterButtonEl,
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: loading,
                  showCreateButton: false,
                  showFilterButton: true, // Enable MUI built-in column filters
                  showCustomFilterButton: false, // Hide custom advanced filters button
                  buttonText: 'Create Folder',
                  onCreateButtonClick: createFolderDrawerOpen,
                  showCustomMenuButton: false,
                  RowSelectionModel: rowSelectionModel.length > 0,
                  showEllipsisMenuButton: false,
                  showEllipsisButton: false,
                  showSearchBar: true,
                  searchPlaceholder: 'Search',
                  searchValue: searchInputValue,
                  enableRealTimeFiltering: false,
                  onSearchSubmit: handleSearchSubmit,
                  menuItems: [
                    {
                      text: 'Change Status',
                      onClick: () => {
                        console.log('Change Region');
                        handleClose();
                      },
                    },
                    {
                      text: 'Change Start Date',
                      onClick: () => {
                        console.log('Change Start Date');
                        handleClose();
                      },
                    },
                  ],
                  showDownloadButton: true,
                  onDownloadButtonClick: handleBulkDownload,
                  showTrashButton: false, // Delete functionality not required per AUG-375
                  // onTrashButtonClick: () => { // Commented out - Delete functionality not required per AUG-375
                  //   setFolderDialogOpen(true);
                  // },

                  customMenuButtonProps: {
                    buttonText: 'Upload',
                    startIcon: faArrowUpFromBracket,
                    buttonVariant: 'outlined',
                    menuItems: [
                      {
                        icon: faFiles,
                        title: 'Upload Files',
                        text: 'Add a new files',
                        onClick: () => {
                          uploadDrawerOpen();
                          handleClose();
                        },
                      },
                      {
                        icon: faFolder,
                        title: 'Upload Folder',
                        text: 'Add a new folder',
                        onClick: () => {
                          uploadDrawerOpen();
                          handleClose();
                        },
                      },
                    ],
                  },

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
              onRowSelectionModelChange={newRowSelectionModel => {
                setRowSelectionModel(newRowSelectionModel);
              }}
              rowSelectionModel={rowSelectionModel}
            />
          </div>
        </Card>
      ) : (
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
                        onKeyDown={handleSearchKeyDown}
                        placeholder='Search'
                        startAdornment={
                          <InputAdornment position='start'>
                            <FontAwesomeIcon icon={faMagnifyingGlass} color='palette.neutral[500]' />
                          </InputAdornment>
                        }
                        endAdornment={
                          <InputAdornment position='end'>
                            {searchInputValue && <FontAwesomeIcon icon={faXmark} style={{ cursor: 'pointer' }} onClick={handleClearSearch} />}
                          </InputAdornment>
                        }
                        value={searchInputValue}
                      />
                      {/* <Button
                        variant="text"
                        color="inherit"
                        startIcon={
                          <SvgIcon
                            fontSize="small"
                            sx={{ width: '18px', height: '18px' }}
                          >
                            <FontAwesomeIcon icon={faBarsFilter} />
                          </SvgIcon>
                        }
                      >
                        Filter
                      </Button> */}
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
                    {/* Delete button commented out - Delete functionality not required per AUG-375
                    {loading ? (
                      <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                    ) : (
                      <IconButton
                        sx={{
                          color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                        }}
                        onClick={() => {
                          setFolderDialogOpen(true);
                        }}
                      >
                        <FontAwesomeIcon icon={faTrash} fontSize='18px' />
                      </IconButton>
                    )} */}
                    {loading ? (
                      <Skeleton animation='wave' variant='rounded' width={40} height={40} />
                    ) : (
                      <IconButton
                        sx={{
                          color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                        }}
                        onClick={() => {
                          handleBulkDownload();
                        }}
                      >
                        <FontAwesomeIcon icon={faArrowDownToLine} fontSize='18px' />
                      </IconButton>
                    )}
                  </>
                )}
                {/* {listCheck && (
                  <>
                    <Box>
                      <IconButton
                        sx={{
                          color: (theme) =>
                            theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faTrash}
                          fontSize="18px"
                        />
                      </IconButton>
                    </Box>
                  </>
                )} */}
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
                maxHeight: 'calc(100vh - 270px)',
                minHeight: 'calc(100vh - 270px)',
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
                {cardFilteredItems.map(data =>
                  loading || isLoadingMedia ? (
                    <Skeleton key={`skeleton-${data.id}`} animation='wave' variant='rounded' width={240} height={200} />
                  ) : (
                    <GalleryCard
                      key={data.id}
                      id={data.id}
                      title={data.title}
                      iconImg={data.img}
                      type={data.type}
                      galleryImg={data.galleryImg}
                      date={data.date}
                      time={data.time}
                      size={data.size}
                      tooltip={data.title + ' | ' + data.field}
                      onMenuClick={e => cardMenuClick(e, data.apiId)}
                      onImageClick={() => {
                        const galleryIndex = getGalleryIndex(data.id);
                        if (galleryIndex !== -1) {
                          // File is in gallery (images/videos), open in LightGallery
                          lightGallery.current?.openGallery(galleryIndex);
                        } else {
                          // File not in gallery (PDF/SVG), open in new tab with proxy URL
                          const downloadUrl = data.downloadUrl || data.galleryImg;
                          if (downloadUrl) {
                            window.open(downloadUrl, '_blank');
                          }
                        }
                      }}
                      onCustomClick={() => handleCustomClick(data.apiId as unknown as string)}
                      onCheckClick={() => handleCheckClick(data.id)}
                      selected={selectedGalleryItems.includes(data.id)}
                    />
                  )
                )}
              </Box>
            </Scrollbar>
          ) : (
            <Stack
              sx={{
                height: tabletSize ? 'calc(100vh - 490px)' : 'calc(100vh - 294px)',
                fontSize: '14px',
              }}
            >
              {/* Show different messages based on whether it's filtered or no data at all */}
              {searchQuery || selectedChip !== 'All' || appliedFilterCount > 0 ? (
                <CustomNoRowsOverlay text='Sorry, no results found' description='Try modifying your filters to find what you are looking for.' />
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
            handleClose();
            if (selectedFileIdForDeletion) {
              handleDownloadSingleFile(selectedFileIdForDeletion);
            }
          }}
        >
          Download
        </MenuItem>
        {/* <MenuItem
          onClick={() => {
            handleClose();
            setDialogOpen(true);
          }}
        >
          Delete
        </MenuItem> */}
      </Menu>

      <Menu id='card-menu' aria-labelledby='card-menu' anchorEl={cardanchorEl} open={cardMenuOpen} onClose={cardMenuClose}>
        <MenuItem
          onClick={() => {
            cardMenuClose();
            if (selectedFileIdForDeletion) {
              handleDownloadSingleFile(selectedFileIdForDeletion);
            }
          }}
        >
          Download
        </MenuItem>
        {/* <MenuItem
          onClick={() => {
            cardMenuClose();
            setDialogOpen(true);
          }}
        >
          Delete
        </MenuItem> */}
      </Menu>
      {/* Delete dialogs commented out - Delete functionality not required per AUG-375
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={'Delete File?'}
        content={'Are you sure you want to delete the selected file?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'The selected file deleted successfully.');
          setDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isFolderDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={'Delete Files(s)?'}
        content={'Are you sure you want to delete the selected files(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setFolderDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'The selected files(s) deleted successfully.');
          setFolderDialogOpen(false);
        }}
      />
      */}

      <CustomDrawer
        isOpen={openUploadDrawer}
        onClose={uploadDrawerClose}
        title={'Tickets'}
        subTitle={'Upload'}
        drawerWidth={600}
        actionButton={
          <>
            <Button onClick={uploadDrawerClose} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                showSnackbar('success', 'File(s) Uploaded Successfully');
                uploadDrawerClose();
              }}
              variant='contained'
            >
              Save
            </Button>
          </>
        }
        content={
          <>
            <Box pb={2}>
              <Breadcrumbs separator={<NavigateNextIcon fontSize='small' />}>
                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body1'>
                  T00585
                </Link>
                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.media.index} variant='body1'>
                  Media
                </Link>
                <Link
                  color='text.primary'
                  variant='subtitle1'
                  sx={{
                    textDecoration: 'none !important',
                  }}
                >
                  Preventive Maintenance - FL04A
                </Link>
              </Breadcrumbs>
            </Box>
            <FileDropzone
              accept={{ 'image/*, document/*': [] }}
              caption='(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)'
              files={files}
              onDrop={handleFilesDrop}
              onRemove={handleFileRemove}
              onRemoveAll={handleFilesRemoveAll}
            />
          </>
        }
      />

      <CustomDrawer
        isOpen={createFolderDrawer}
        onClose={createFolderDrawerClose}
        title={'Tickets'}
        subTitle={'Create Folder'}
        drawerWidth={600}
        actionButton={
          <>
            <Button onClick={createFolderDrawerClose} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                showSnackbar('success', 'Folder Created Successfully');
                createFolderDrawerClose();
              }}
              variant='contained'
            >
              Create
            </Button>
          </>
        }
        content={
          <>
            <Box pb={2}>
              <Breadcrumbs separator={<NavigateNextIcon fontSize='small' />}>
                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.details.index} variant='body1'>
                  T00585
                </Link>
                <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.media.index} variant='body1'>
                  Media
                </Link>
                <Link
                  color='text.primary'
                  variant='subtitle1'
                  sx={{
                    textDecoration: 'none !important',
                  }}
                >
                  Preventive Maintenance - FL04A
                </Link>
              </Breadcrumbs>
            </Box>
            <TextField
              fullWidth
              label='Folder Name'
              name='folderName'
              helperText="Please specify the name of the folder you'd like to create."
              required
              inputProps={{ maxLength: 20 }}
              sx={{
                '& .MuiFormLabel-asterisk': {
                  color: 'error.main',
                },
              }}
            />
          </>
        }
      />
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        handleDateChange={handleDateChange}
        appliedFilters={appliedFilters}
      />

      <LightGallery onInit={onInit} addClass='lightGallery-Wrapper' dynamic={true} plugins={[lgZoom, lgThumbnail]} dynamicEl={dynamicEl}></LightGallery>
    </>
  );
};

export default Page;
