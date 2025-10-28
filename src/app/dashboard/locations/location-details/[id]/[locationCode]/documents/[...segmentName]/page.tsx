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
import React, {useCallback, useState, useEffect, useRef, useMemo} from 'react';
import {Scrollbar} from 'src/components/scrollbar';
import {useRouter} from 'src/lib/hooks/use-router';
import {useParams} from 'next/navigation';
import Link from '@mui/material/Link';
import {GridColDef, GridDensity, GridPaginationModel, GridSortModel, GridFilterModel} from '@mui/x-data-grid-pro';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
    faArrowDownToLine,
    faEllipsisStrokeVertical,
    faTrash,
    faXmark,
    faArrowUpFromBracket,
    faFolder,
    faFiles,
    faFile,
    faMagnifyingGlass,
    faList,
    faPlus,
    faGrid,
} from '@fortawesome/pro-light-svg-icons';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import {paths} from 'src/paths';
import NextLink from 'next/link';
import {RouterLink} from 'src/components/router-link';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import {useMounted} from 'src/lib/hooks/use-mounted';
import {useUI} from 'src/lib/hooks/use-ui';
import {UiContextType} from 'src/providers/ui';
import LightGallery from 'lightgallery/react';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';

// import styles
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-thumbnail.css';

// import plugins if you need
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import {
    AvatarBackgroundColor,
    getColorByIndex,
    getLighterColorByIndex
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {dataGridStylesMediaView} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
    CustomNoResultOverlay,
    CustomNoRowsOverlay,
    StyledDataGrid,
    formatCustomCompleteDate,
    formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import {CustomToolbar} from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
    DocRows
} from 'src/app/dashboard/locations/location-details/[id]/[locationCode]/documents/[...segmentName]/RowData/media-project-row-data';

import type {File} from 'src/components/file-dropzone';
import {FileDropzone} from 'src/components/file-dropzone';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import {locationsApi} from '@/app/api/locations';
import {SearchQuerySkeletonRequest} from '@/types/mui-grid-types';
import {
    LocationMediaResponseDTO,
    MediaItem,
    UploadingFile,
    LocationDeleteMediaRequestDTO,
    LocationDeleteDirectoryResponseDTO,
    GridFilterOptionsResponse,
} from '@/types/location-types';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import GalleryCard from 'src/custom-components/gallery-cards/card-item';
import {useTheme} from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AdvancedFiltersPanel, {
    AdvancedFiltersPanelRef,
    FilterCategoryMapping,
    QuickFilterType,
    filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import env from '@/utils/environment';
import {storageApi} from '@/app/api/storage';
import {getProxyImageUrlFromParts} from '@/lib/utils/image-proxy';

type AppliedFilters = {
    //title: string[];
    task: string[];
    project: string[];
    uploadedBy: string[];
    'uploadDate&Time': Date | null;
};

// Custom debounce hook for filter operations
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

const Page = () => {
    const router = useRouter();
    const params = useParams();
    debugger;
    const environmentPassing = env.api().baseUrl;
    const locationId = params.id as string;
    const locationCode = params.locationCode as string;
    const locationFolderId = params.segmentName.toLocaleString();

    const loading = useLoadingDelay(1000);
    const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
    const {showSnackbar} = useUI();
    const theme = useTheme();
    const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
    const openProjectBtn = Boolean(anchorProjectBtn);
    const [selectedFileIdForDeletion, setSelectedFileIdForDeletion] = useState<string | null>(null);

    const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
    const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

    const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
    const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

    const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
    const [isFilterActive, setFilterActive] = React.useState(true);

    const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

    // Server-side State Management
    const [mediaData, setMediaData] = useState<MediaItem[]>([]);
    const [gridFilterOptions, setGridFilterOptions] = useState<GridFilterOptionsResponse | null>(null);
    const [isLoadingMedia, setIsLoadingMedia] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(100);
    const [sortModel, setSortModel] = useState<GridSortModel>([]);
    const [filterModel, setFilterModel] = useState<GridFilterModel>({items: []});
    const [filterModelApi, setFilterModelApi] = useState<GridFilterModel>({items: []});
    const [searchQuery, setSearchQuery] = useState<string>('');
    const abortControllerRef = useRef<AbortController | null>(null);

    // Hierarchy path state
    const [hierarchyPath, setHierarchyPath] = useState<any>(null);

    // Use server-based mediaData when available, fallback to DocRows
    const dataForCounts = mediaData.length > 0 ? mediaData : DocRows;

    const imageDocs = dataForCounts.filter((item: any) => (item.fileType || item.type) === 'Image');
    const documentDocs = dataForCounts.filter((item: any) => (item.fileType || item.type) === 'Document');
    const videosDocs = dataForCounts.filter((item: any) => (item.fileType || item.type) === 'Videos');

    const date = new Date('10/23/2023');
    const formatDate = formatCustomCompleteDate(date, storedDateFormat);
    const formatTime = formatCustomTime('04:48 PM', storedTimeFormat);
    console.log('formatDate', formatDate);
    console.log('formatTime', formatTime);

    const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
    const [isDocktToLeft, setIsDocktToLeft] = useState(false);
    // const [title, setTitle] = useState<filterHeaderType[]>([]); // Specify the type here
    const [task, setTask] = useState<filterHeaderType[]>([]);
    const [project, setProject] = useState<filterHeaderType[]>([]);
    const [uploadedBy, setUploadedBy] = useState<filterHeaderType[]>([]);
    const [dateFilters, setDateFilters] = useState<{
        [key: string]: Date | [Date | null, Date | null] | null;
    }>({
        'Upload Date & Time': null,
    });

    const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
        [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
    }>({
        Task: [],
        'Uploaded By': [], // Initially empty
        Project: [], // Initially empty
    });

    //const [initialTitle, setInitialTitle] = useState<filterHeaderType[]>([]);
    const [initialTask, setInitialTask] = useState<filterHeaderType[]>([]);
    const [initialProject, setInitialProject] = useState<filterHeaderType[]>([]);
    const [initialUploadedBy, setInitialUploadedBy] = useState<filterHeaderType[]>([]);
    const [appliedFilters, setAppliedFilters] = useState({
        //title: [],
        task: [],
        project: [],
        uploadedBy: [],
        'uploadDate&Time': null,
    });

    const handleDateChange = (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
        setDateFilters(prevFilters => ({
            ...prevFilters,
            [categoryName]: date, // Update the date or date range in the filters
        }));
    };
    const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
        setSelectedDropdownValue(prevValues => ({
            ...prevValues,
            [categoryName]: newValue, // Update the selectedValue for the specific category
        }));
    };
    const categoryMapping: { [key: string]: FilterCategoryMapping } = {
        // Title: {
        //   name: 'Title',
        //   items: title,
        //   onChange: setTitle,
        //   isExpanded: true,
        //   fieldType: 'text', // Add field type
        // },
        Task: {
            name: 'Task',
            items: task,
            onChange: setTask,
            selectedDropdownValue: selectedDropdownValue['Task'], // Use selectedValues state
            setSelectedDropdownValue: handleDropdownValueChange('Task'), // Use the generic handler
            isExpanded: true,
            fieldType: 'dropdown', // Add field type
        },
        Project: {
            name: 'Project',
            items: project,
            onChange: setProject,
            selectedDropdownValue: selectedDropdownValue['Project'], // Use selectedValues state
            setSelectedDropdownValue: handleDropdownValueChange('Project'), // Use the generic handler
            isExpanded: true,
            fieldType: 'dropdown', // Add field type
        },
        'Uploaded By': {
            name: 'Uploaded By',
            items: uploadedBy,
            onChange: setUploadedBy,
            selectedDropdownValue: selectedDropdownValue['Uploaded By'], // Use selectedValues state
            setSelectedDropdownValue: handleDropdownValueChange('Uploaded By'), // Use the generic handler
            isExpanded: true,
            fieldType: 'dropdown',
        },
        'Upload Date & Time': {
            name: 'Upload Date & Time',
            value: dateFilters['Upload Date & Time'], // Use dateFilters for this field
            onChange: handleDateChange('Upload Date & Time'),
            fieldType: 'dateTime', // Use 'date' to mark it as a date field
        }, // No isExpanded for date fields
    };

    const customFilteredRows = useMemo(() => {
        console.log('appliedFilters', appliedFilters);
        return DocRows.filter(row => {
            let matches = true;

            // if (appliedFilters?.title?.length > 0) {
            //   matches = matches && appliedFilters.title.some((title) => row.title === title);
            // }
            if (appliedFilters?.task?.length > 0) {
                matches = matches && appliedFilters.task?.some(task => row.task === task);
            }
            if (appliedFilters?.project?.length > 0) {
                matches = matches && appliedFilters.project?.some(project => row.project === project);
            }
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
    }, [appliedFilters]);

    useEffect(() => {
        console.log('storedDateFormat', storedDateFormat);
        console.log('storedTimeFormat', storedTimeFormat);
    }, [storedDateFormat, storedTimeFormat]);

    /* const onInit = () => {
          //console.log('lightGallery has been initialized');
        }; */

    const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: string | number) => {
        setAnchorProjectBtn(event.currentTarget);
        setSelectedFileIdForDeletion(String(rowId));
        const currentRow = document.querySelector('[data-id="' + rowId + '"]');
        setTimeout(() => {
            if (currentRow) {
                currentRow.classList.add('Mui-hovered');
            }
        }, 0);
    };

    const handleClose = () => {
        setAnchorProjectBtn(null);
        const hoveredRow = document.querySelectorAll('.Mui-hovered');
        hoveredRow.forEach(row => {
            row.classList.remove('Mui-hovered');
        });
    };

    const resetFilters = () => {
        console.log('reset filters');
        setAppliedFilters({
            // title: [],
            task: [],
            project: [],
            uploadedBy: [],
            'uploadDate&Time': null,
        });
        // setTitle(initialTitle);
        setTask(initialTask);
        setProject(initialProject);
        setUploadedBy(initialUploadedBy);

        if (advancedFiltersPanelRef.current) {
            console.log('clear all clicked');
            // Call handleClearAll from AdvancedFiltersPanel
            advancedFiltersPanelRef.current.handleClearAll();
        }
    };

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

    const onCustomFilterButtonClick = () => {
        console.log('Custom button clicked');
        // setOnFilterClick(true);
        setOpenAdvanceFilters(true); // Open the advanced filters panel
    };


    // Helper function to convert GridFilterModel to API FilterModel
    const convertGridFilterToApiFilter = (gridFilter: GridFilterModel): any => {
        return {
            items: gridFilter.items.map(item => ({
                field: item.field,
                operator: item.operator,
                value: item.value,
            })),
            linkOperator: gridFilter.logicOperator === 'and' ? 'And' : 'Or',
        };
    };

    // API fetch function for media grid data
    const fetchMediaData = async (request: SearchQuerySkeletonRequest, locationId: string, locationFolderId?: string) => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        abortControllerRef.current = new AbortController();

        try {
            setIsLoadingMedia(true);

            debugger;
            const response: LocationMediaResponseDTO = await locationsApi.FetchLocationMediaGrid(request, locationId, locationFolderId);

            if (response) {
                setMediaData(response?.data || []);
                setTotalCount(response?.totalCount || 0);
                setTotalPages(response?.totalPages || 0);
                setCurrentPage(response?.page || 1);
                setPageSize(response?.pageSize || 100);
            }
        } catch (error: any) {
            if (error.name !== 'AbortError') {
                console.error('Error fetching media data:', error);
                showSnackbar('error', 'Failed to load media data');
            }
        } finally {
            setIsLoadingMedia(false);
        }
    };

    // Fetch media grid filter options
    const fetchMediaGridFilterOptions = async () => {
        try {
            const response = await locationsApi.getMediaGridFilterOptions({locationId});
            console.log('Media Grid Filter Options Response:', response);
            setGridFilterOptions(response);
        } catch (error) {
            console.error('Error fetching media grid filter options:', error);
        }
    };

    // Function to get filterOptions for a column by matching field name
    const getFilterOptions = (fieldName: string) => {
        const filterData = gridFilterOptions?.columns?.find(
            col => col.field?.toLowerCase() === fieldName.toLowerCase() || col.filterField?.toLowerCase() === fieldName.toLowerCase()
        );
        return filterData?.filterOptions;
    };

    // Handle sort model changes
    const handleSortModelChange = (newSortModel: GridSortModel) => {
        setSortModel(newSortModel);
    };

    // Debounced filter change handler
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

    const handlePaginationModelChange = (newModel: GridPaginationModel) => {
        setPaginationModel(newModel);
        setCurrentPage(newModel.page + 1);
        setPageSize(newModel.pageSize);
    };

    // Update pagination model when currentPage or pageSize changes
    useEffect(() => {
        setPaginationModel({
            page: currentPage - 1,
            pageSize: pageSize,
        });
    }, [currentPage, pageSize]);

    // Dynamic Light Gallery Start

    const lightGallery = useRef<any>(null);
    const onInit = useCallback((detail: any) => {
        if (detail) {
            lightGallery.current = detail.instance;
        }
    }, []);

    // Dynamic Light Gallery End

    const columns: GridColDef[] = useMemo(
        () => [
            {
                field: 'fileName',
                headerName: 'Title',
                minWidth: 100,
                flex: 0.26,
                display: 'flex',
                renderHeader: () => {
                    return (
                        <>
                            {isLoadingMedia ? (
                                <Skeleton animation='wave' variant='rounded' width={150}/>
                            ) : (
                                <Typography variant='subtitle2' fontWeight={600}>
                                    File Name
                                </Typography>
                            )}
                        </>
                    );
                },
                renderCell: (params: any) => (
                    <>
                        {isLoadingMedia ? (
                            <Skeleton animation='wave' variant='rounded' width={150} height={40}/>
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
                                {/* Case 1: Folder Display - isFolder === true */}
                                {params.row?.isFolder === true ? (
                                    <NextLink
                                        href={`${paths.dashboard.locations.detailspages.index}/${locationId}/${locationCode}/documents/${params.row.id}`}
                                        style={{cursor: 'pointer'}}
                                    >
                                        <Stack alignItems='center' direction='row' spacing={2}>
                                            <Box sx={{minWidth: '40px', display: 'flex'}}>
                                                <FontAwesomeIcon icon={faFolder}
                                                                 style={{fontSize: '24px', color: '#FFA500'}}/>
                                            </Box>
                                            <div>
                                                <Tooltip title={params.value || 'Folder'}>
                                                    <Typography noWrap variant='subtitle2'>
                                                        {params.value || 'Folder'}
                                                    </Typography>
                                                </Tooltip>
                                                <Typography color='text.secondary' noWrap variant='body2'>
                                                    {params.row.formattedSize || '--'}
                                                </Typography>
                                            </div>
                                        </Stack>
                                    </NextLink>
                                ) : /* Case 2: Previewable Files - open in lightGallery or new tab */ params.row?.isPreviewable ? (
                                    <a
                                        onClick={() => {
                                            const galleryIndex = getGalleryIndex(params.row.id);
                                            if (galleryIndex !== -1) {
                                                // File is in gallery (images/videos), open in LightGallery
                                                lightGallery.current?.openGallery(galleryIndex);
                                            } else {
                                                // File not in gallery (PDF/SVG), open in new tab with proxy URL
                                                const proxyUrl = getProxyImageUrlFromParts(environmentPassing, params.row.downloadUrl);
                                                window.open(proxyUrl, '_blank');
                                            }
                                        }}
                                        style={{cursor: 'pointer'}}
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
                                                        justifyItems: 'center',
                                                    }}
                                                >
                                                    <img
                                                        style={{minHeight: '26px', objectFit: 'cover'}}
                                                        src={getProxyImageUrlFromParts(environmentPassing, params.row.downloadUrl)}
                                                        alt='Centered Image'
                                                    />
                                                </Stack>
                                            </Box>
                                            <div>
                                                <Tooltip title={params.value}>
                                                    <Typography noWrap variant='subtitle2'>
                                                        {params.value}
                                                    </Typography>
                                                </Tooltip>
                                                <Typography color='text.secondary' noWrap variant='body2'>
                                                    {params.row.formattedSize || params.row.size + ' KB' || '--'}
                                                </Typography>
                                            </div>
                                        </Stack>
                                    </a>
                                ) : /* Case 3: Non-Previewable Files - download link */ params.row?.isPreviewable === false ? (
                                    <NextLink href={params.row.downloadUrl} target='_blank'>
                                        <Stack alignItems='center' direction='row' spacing={2}>
                                            <Box sx={{minWidth: '40px', display: 'flex'}}>
                                                {params.row.thumbnailUrl ? (
                                                    <img
                                                        style={{
                                                            maxHeight: '40px',
                                                            maxWidth: '40px',
                                                            objectFit: 'cover',
                                                        }}
                                                        src={getProxyImageUrlFromParts(environmentPassing, params.row.downloadUrl)}
                                                        alt={params.value}
                                                    />
                                                ) : (
                                                    <FontAwesomeIcon icon={faFile} style={{fontSize: '24px'}}/>
                                                )}
                                            </Box>
                                            <div>
                                                <Tooltip title={params.value || 'File'}>
                                                    <Typography noWrap variant='subtitle2'>
                                                        {params.value || 'File'}
                                                    </Typography>
                                                </Tooltip>
                                                <Typography color='text.secondary' noWrap variant='body2'>
                                                    {params.row.formattedSize || '--'}
                                                </Typography>
                                            </div>
                                        </Stack>
                                    </NextLink>
                                ) : null}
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
                type: 'singleSelect',
                valueOptions: getFilterOptions('fieldName'),
                renderHeader: () => {
                    return (
                        <>
                            {isLoadingMedia ? (
                                <Skeleton animation='wave' variant='rounded' width={100}/>
                            ) : (
                                <Typography variant='subtitle2' fontWeight={600}>
                                    Field
                                </Typography>
                            )}
                        </>
                    );
                },
                renderCell: (params: any) => <>{isLoadingMedia ?
                    <Skeleton animation='wave' variant='rounded' width={100}/> : params.value || '--'}</>,
            },
            {
                field: 'createdBy',
                headerName: 'Uploaded By',
                minWidth: 100,
                flex: 0.2,
                display: 'flex',
                type: 'singleSelect',
                valueOptions: getFilterOptions('createdBy'),
                renderHeader: () => {
                    return (
                        <>
                            {isLoadingMedia ? (
                                <Skeleton animation='wave' variant='rounded' width={100}/>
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
                        {isLoadingMedia ? (
                            <Skeleton animation='wave' variant='rounded' width={100}/>
                        ) : (
                            <Box>
                                <Stack direction='row' gap={0.5} alignItems='center'>
                                    {params.value && (
                                        <Avatar
                                            sx={{
                                                width: '25px',
                                                height: '25px',
                                                fontSize: '12px',
                                                backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
                                            }}
                                            {...stringAvatar(params.value)}
                                        />
                                    )}
                                    {params.value || '--'}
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
                renderHeader: () => {
                    return (
                        <>
                            {isLoadingMedia ? (
                                <Skeleton animation='wave' variant='rounded' width={150}/>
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
                        {isLoadingMedia ? (
                            <Skeleton animation='wave' variant='rounded' width={150}/>
                        ) : (
                            <Box>{params.value ? formatCustomCompleteDate(new Date(params.value), storedDateFormat) : '--'}</Box>
                        )}
                    </>
                ),
            },

            {
                field: 'Actions',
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
                        {isLoadingMedia ? (
                            <Skeleton animation='wave' variant='rounded' width={30} height={30}/>
                        ) : (
                            <IconButton
                                aria-label='project-menu'
                                sx={{width: '34px'}}
                                onClick={e => {
                                    handleProjectBtn(e, params.row.id);
                                }}
                            >
                                <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px'/>
                            </IconButton>
                        )}
                    </>
                ),
            },
            // eslint-disable-next-line react-hooks/exhaustive-deps
        ],
        [isLoadingMedia, storedDateFormat, gridFilterOptions]
    );
    //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

    // Function to create filterCategories based on columns order
    const filterCategories: FilterCategoryMapping[] = columns
        .map(column => {
            const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
            if (category) {
                return {
                    name: category.name,
                    items: category.items || [], // For checkbox-based categories
                    value: category.value || null, // For date-based categories
                    onChange: category.onChange,
                    isExpanded: category.isExpanded,
                    selectedDropdownValue: category.selectedDropdownValue || [],
                    setSelectedDropdownValue: category.setSelectedDropdownValue,
                    fieldType: category.fieldType,
                };
            }
            return null; // Skip columns that don't have a matching category
        })
        .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

    //   -----------------------------------------------------------------------------------------------------------------

    const [selectedChip, setSelectedChip] = useState('All'); // State to track the selected chip
    const [rowSelectionModel, setRowSelectionModel] = useState<(string | number)[]>([]);
    const [selectedRowIds, setSelectedRowIds] = useState<(string | number)[]>([]);
    const [selectedGalleryItems, setSelectedGalleryItems] = useState<(string | number)[]>([]);

    const [dialogOpen, setdialogOpen] = useState(false);
    const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
    const [createFolderDrawer, setCreateFolderDrawer] = React.useState(false);
    const [isFolderDialogOpen, setFolderDialogOpen] = React.useState(false);
    const [switchView, setSwitchView] = useState(false);
    const [folderName, setFolderName] = useState<string>('');
    const [isCreatingFolder, setIsCreatingFolder] = useState(false);

    const handleClickOpen = () => {
        setdialogOpen(true);
    };

    const handleDialogClose = () => {
        setdialogOpen(false);
        setFolderDialogOpen(false);
    };

    const createFolderDrawerOpen = () => {
        setCreateFolderDrawer(true);
        setFolderName(''); // Reset folder name when opening
    };
    const createFolderDrawerClose = () => {
        setCreateFolderDrawer(false);
        setFolderName(''); // Reset folder name when closing
    };

    // Use mediaData from server when available, fallback to DocRows for client-side
    const filteredData =
        mediaData.length > 0
            ? selectedChip === 'All'
                ? mediaData
                : mediaData.filter((item: any) => item.fileType === selectedChip)
            : selectedChip === 'All'
                ? customFilteredRows
                : customFilteredRows.filter(item => item.type === selectedChip);

    // Create dynamic elements array for LightGallery - only previewable items
    // Exclude PDF and SVG files as LightGallery doesn't support them
    const dynamicEl = filteredData
        .filter((item: any) => {
            if (!item.isPreviewable) return false;

            // Get file extension from fileName or downloadUrl
            const fileName = item.fileName || item.downloadUrl || '';
            const fileExtension = fileName.split('.').pop()?.toLowerCase();

            // Exclude PDF and SVG files from LightGallery
            const unsupportedTypes = ['pdf', 'svg'];
            return !unsupportedTypes.includes(fileExtension || '');
        })
        .map((item: any, index: number) => {
            const srcUrl = item.downloadUrl || item.thumbnailUrl || item.galleryImg || '';
            const thumbUrl = item.thumbnailUrl || item.downloadUrl || item.galleryImg || '';

            return {
                src: getProxyImageUrlFromParts(environmentPassing, srcUrl), // Full-size image/video URL with auth
                thumb: getProxyImageUrlFromParts(environmentPassing, thumbUrl), // Thumbnail for preview with auth
                subHtml: `<h4>${item.fileName || item.title || 'File'}</h4><p>${item.fieldName || item.field || ''}</p>`, // Caption with filename and field
                id: item.id,
                galleryIndex: index, // Store the index for opening gallery
            };
        });

    // Helper function to get gallery index for a specific item
    const getGalleryIndex = (itemId: string | number) => {
        return dynamicEl.findIndex((el: any) => el.id === itemId);
    };

    const showPagination = totalCount >= 100; // Use server total count for pagination

    // Function to handle chip click
    const handleChipClick = (type: any) => {
        setSelectedChip(type);
    };

    function stringAvatar(name?: string) {
        if (!name) {
            return {
                children: '??',
            };
        }

        const nameParts = name.split(' ');
        if (nameParts.length >= 2) {
            return {
                children: `${nameParts[0][0]}${nameParts[1][0]}`,
            };
        } else if (nameParts.length === 1 && nameParts[0].length > 0) {
            return {
                children: nameParts[0].substring(0, 2).toUpperCase(),
            };
        }

        return {
            children: '??',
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
    const [uploadedFiles, setUploadedFiles] = useState<UploadingFile[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [deletedFiles, setDeletedFiles] = useState<Set<string>>(new Set());

    const handleFilesDrop = useCallback((newFiles: File[]): void => {
        setFiles(prevFiles => [...prevFiles, ...newFiles]);
    }, []);

    const handleFileRemove = useCallback((file: File): void => {
        setFiles(prevFiles => prevFiles.filter(_file => _file.path !== file.path));
        // Also remove from uploaded files if it was already uploaded
        setUploadedFiles(prevUploaded => prevUploaded.filter(uploaded => uploaded.fileName !== file.name));
        // Remove from deleted files set
        setDeletedFiles(prev => {
            const newSet = new Set(prev);
            newSet.delete(file.path || file.name);
            return newSet;
        });
    }, []);

    const handleFilesRemoveAll = useCallback((): void => {
        setFiles([]);
        setUploadedFiles([]);
        setDeletedFiles(new Set());
    }, []);

    // Function to mark a file as deleted
    const handleFileDelete = useCallback((file: File): void => {
        setDeletedFiles(prev => new Set([...prev, file.path || file.name]));
    }, []);

    // Function to upload files to storage
    const handleFileUpload = useCallback(
        async (filesToUpload: File[]): Promise<void> => {
            if (filesToUpload.length === 0) return;

            setIsUploading(true);
            const uploadedFilesData: UploadingFile[] = [];

            try {
                for (const file of filesToUpload) {
                    console.log('🔄 Uploading file:', file.name);
                    const uploadResponse = await storageApi.uploadFile(file);

                    if (uploadResponse && uploadResponse.objectPath) {
                        const uploadedFileData: UploadingFile = {
                            objectName: uploadResponse.objectName,
                            objectPath: uploadResponse.objectPath,
                            fileName: uploadResponse.fileName,
                            contentType: uploadResponse.contentType,
                            fileSizeBytes: uploadResponse.fileSizeBytes,
                            folderId: locationFolderId,
                            description: null,
                        };
                        uploadedFilesData.push(uploadedFileData);
                    }
                }

                setUploadedFiles(uploadedFilesData);
                console.log('✅ All files uploaded successfully:', uploadedFilesData);
            } catch (error) {
                console.error('❌ Error uploading files:', error);
                showSnackbar('error', 'Failed to upload files. Please try again.');
            } finally {
                setIsUploading(false);
            }
        },
        [showSnackbar]
    );

    // Function to save uploaded files to location media
    const handleSaveUpload = useCallback(async (): Promise<void> => {
        // Filter out deleted files
        const activeFiles = files.filter(file => !deletedFiles.has(file.path || file.name));

        if (activeFiles.length === 0) {
            showSnackbar('warning', 'No files to upload. Please select files first.');
            return;
        }

        // If files haven't been uploaded yet, upload them first
        if (uploadedFiles.length === 0 && activeFiles.length > 0) {
            await handleFileUpload(activeFiles);
            // Wait a bit for the upload to complete
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        // Filter uploaded files to only include non-deleted ones
        const activeUploadedFiles = uploadedFiles.filter(
            uploadedFile => !deletedFiles.has(files.find(f => f.name === uploadedFile.fileName)?.path || uploadedFile.fileName || '')
        );

        if (activeUploadedFiles.length === 0) {
            showSnackbar('error', 'Failed to upload files. Please try again.');
            return;
        }

        setIsUploading(true);
        try {
            console.log('🔄 Saving uploaded files to location media:', activeUploadedFiles);
            await locationsApi.PostLocationMedia({files: activeUploadedFiles}, locationId);

            showSnackbar('success', 'File(s) uploaded successfully');
            uploadDrawerClose();

            // Clear the files and uploaded files
            setFiles([]);
            setUploadedFiles([]);
            setDeletedFiles(new Set());

            // Refresh the media data
            const request: SearchQuerySkeletonRequest = {
                page: currentPage,
                pageSize: pageSize,
                sortModel: sortModel.length > 0 ? [...sortModel] : [],
                filterModel: convertGridFilterToApiFilter(filterModel),
                globalSearch: searchQuery,
            };
            await fetchMediaData(request, locationId, locationFolderId);
        } catch (error) {
            console.error('❌ Error saving uploaded files:', error);
            showSnackbar('error', 'Failed to save uploaded files. Please try again.');
        } finally {
            setIsUploading(false);
        }
    }, [
        files,
        uploadedFiles,
        deletedFiles,
        handleFileUpload,
        locationId,
        showSnackbar,
        uploadDrawerClose,
        currentPage,
        pageSize,
        sortModel,
        filterModel,
        searchQuery,
        locationFolderId,
        fetchMediaData,
    ]);

    // Function to download single file
    const handleDownloadSingleFile = useCallback(
        (fileId: string): void => {
            // Find the file in mediaData or DocRows
            const file = mediaData.find(item => String(item.id) === String(fileId)) || DocRows.find(item => String(item.id) === String(fileId));

            if (!file) {
                showSnackbar('error', 'File not found');
                return;
            }

            // Get download URL - from MediaItem or fallback to DocRows structure
            const downloadUrl = (file as any).downloadUrl || (file as any).galleryImg;

            if (!downloadUrl) {
                showSnackbar('error', 'Download URL not available for this file');
                return;
            }

            // Create a temporary anchor element to trigger download
            const link = document.createElement('a');

            link.href = getProxyImageUrlFromParts(environmentPassing, downloadUrl);

            link.download = (file as any).fileName || (file as any).title || 'download';
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showSnackbar('success', 'File downloaded successfully');
        },
        [mediaData, showSnackbar]
    );

    // Function to delete single file or folder
    const handleDeleteSingleFile = useCallback(async (): Promise<void> => {
        if (!selectedFileIdForDeletion) {
            showSnackbar('warning', 'No item selected for deletion.');
            return;
        }

        // Find the selected item in mediaData to check if it's a folder or file
        const selectedItem = mediaData.find((item: MediaItem) => String(item.id) === String(selectedFileIdForDeletion));

        if (!selectedItem) {
            showSnackbar('error', 'Item not found.');
            return;
        }

        setIsLoadingMedia(true);
        try {
            if ((selectedItem as any).isFolder === true) {
                // Delete folder
                const response: LocationDeleteDirectoryResponseDTO = await locationsApi.DeleteDirectoryMedia(locationId, selectedFileIdForDeletion);

                // Check if there are errors in the response
                if (response?.errors && response.errors.length > 0) {
                    const errorMessage = response.errors.join(', ');
                    showSnackbar('error', errorMessage);
                } else {
                    showSnackbar('success', 'Folder deleted successfully');
                }
            } else {
                // Delete file
                const request: LocationDeleteMediaRequestDTO = {
                    mediaFileIds: [selectedFileIdForDeletion],
                };

                const response = await locationsApi.DeleteLocationMedia(request, locationId);

                // Check if there are errors in the response
                if (response?.errors && response.errors.length > 0) {
                    const errorMessage = response.errors.join(', ');
                    showSnackbar('error', errorMessage);
                } else {
                    showSnackbar('success', 'File deleted successfully');
                }
            }

            setDialogOpen(false);
            setSelectedFileIdForDeletion(null);

            // Refresh the media data
            const refreshRequest: SearchQuerySkeletonRequest = {
                page: currentPage,
                pageSize: pageSize,
                sortModel: sortModel.length > 0 ? [...sortModel] : [],
                filterModel: convertGridFilterToApiFilter(filterModel),
                globalSearch: searchQuery,
            };
            await fetchMediaData(refreshRequest, locationId, locationFolderId);
        } catch (error) {
            console.error('❌ Error deleting item:', error);
            showSnackbar('error', 'Failed to delete item. Please try again.');
        } finally {
            setIsLoadingMedia(false);
        }
    }, [
        selectedFileIdForDeletion,
        locationId,
        mediaData,
        showSnackbar,
        currentPage,
        pageSize,
        sortModel,
        filterModel,
        searchQuery,
        locationFolderId,
        fetchMediaData,
    ]);

    // Function to delete multiple files and/or folders (bulk delete)
    const handleDeleteMultipleFiles = useCallback(async (): Promise<void> => {
        // Determine which IDs to use based on the view (grid or gallery)
        const idsToDelete = switchView ? selectedGalleryItems : selectedRowIds;

        if (idsToDelete.length === 0) {
            showSnackbar('warning', 'No items selected for deletion.');
            return;
        }

        // Find the selected items in mediaData to check if they are folders or files
        const selectedItems = mediaData.filter((item: MediaItem) => idsToDelete.includes(item.id as string | number));

        // Separate folders and files
        const folderIds = selectedItems.filter((item: any) => item.isFolder === true).map((item: any) => String(item.id));

        const fileIds = selectedItems.filter((item: any) => item.isFolder !== true).map((item: any) => String(item.id));

        // Validation: Cannot delete both folders and files simultaneously
        if (folderIds.length > 0 && fileIds.length > 0) {
            showSnackbar('error', 'Cannot delete Media and Folder simultaneously');
            return;
        }

        setIsLoadingMedia(true);
        try {
            if (folderIds.length > 0) {
                // Delete folders
                const folderIdsString = folderIds.join(',');
                const response: LocationDeleteDirectoryResponseDTO = await locationsApi.DeleteDirectoryMedia(locationId, folderIdsString);

                // Check if there are errors in the response
                if (response?.errors && response.errors.length > 0) {
                    const errorMessage = response.errors.join(', ');
                    showSnackbar('error', errorMessage);
                } else {
                    const folderCount = folderIds.length;
                    const successMessage = folderCount === 1 ? 'Folder deleted successfully' : 'Folders deleted successfully';
                    showSnackbar('success', successMessage);
                }
            } else if (fileIds.length > 0) {
                // Delete files
                const request: LocationDeleteMediaRequestDTO = {
                    mediaFileIds: fileIds,
                };

                const response = await locationsApi.DeleteLocationMedia(request, locationId);

                // Check if there are errors in the response
                if (response?.errors && response.errors.length > 0) {
                    const errorMessage = response.errors.join(', ');
                    showSnackbar('error', errorMessage);
                } else {
                    const fileCount = fileIds.length;
                    const successMessage = fileCount === 1 ? 'File deleted successfully' : 'Files deleted successfully';
                    showSnackbar('success', successMessage);
                }
            }

            setFolderDialogOpen(false);
            setSelectedGalleryItems([]);
            setSelectedRowIds([]);
            setRowSelectionModel([]);
            setGalleryViewCheck(false);

            // Refresh the media data
            const refreshRequest: SearchQuerySkeletonRequest = {
                page: currentPage,
                pageSize: pageSize,
                sortModel: sortModel.length > 0 ? [...sortModel] : [],
                filterModel: convertGridFilterToApiFilter(filterModel),
                globalSearch: searchQuery,
            };
            await fetchMediaData(refreshRequest, locationId, locationFolderId);
        } catch (error) {
            console.error('❌ Error deleting items:', error);
            showSnackbar('error', 'Failed to delete items. Please try again.');
        } finally {
            setIsLoadingMedia(false);
        }
    }, [
        selectedGalleryItems,
        selectedRowIds,
        switchView,
        locationId,
        mediaData,
        showSnackbar,
        currentPage,
        pageSize,
        sortModel,
        filterModel,
        searchQuery,
        locationFolderId,
        fetchMediaData,
    ]);

    // Function to create folder
    const handleCreateFolder = useCallback(async (): Promise<void> => {
        if (!folderName || folderName.trim() === '') {
            showSnackbar('warning', 'Please enter a folder name');
            return;
        }

        setIsCreatingFolder(true);
        try {
            await locationsApi.CreateMediaDirectory(locationId, folderName.trim(), locationFolderId);

            showSnackbar('success', 'Folder Created Successfully');
            createFolderDrawerClose();

            // Refresh the media data
            const refreshRequest: SearchQuerySkeletonRequest = {
                page: currentPage,
                pageSize: pageSize,
                sortModel: sortModel.length > 0 ? [...sortModel] : [],
                filterModel: convertGridFilterToApiFilter(filterModel),
                globalSearch: searchQuery,
            };
            await fetchMediaData(refreshRequest, locationId, locationFolderId);
        } catch (error) {
            console.error('❌ Error creating folder:', error);
            showSnackbar('error', 'Failed to create folder. Please try again.');
        } finally {
            setIsCreatingFolder(false);
        }
    }, [
        folderName,
        locationId,
        locationFolderId,
        showSnackbar,
        createFolderDrawerClose,
        currentPage,
        pageSize,
        sortModel,
        filterModel,
        searchQuery,
        fetchMediaData,
    ]);

    // Effect to upload files when they are added
    useEffect(() => {
        // Only upload files that haven't been uploaded yet
        const filesToUpload = files.filter(file => !uploadedFiles.some(uploaded => uploaded.fileName === file.name) && !deletedFiles.has(file.path || file.name));

        if (filesToUpload.length > 0 && !isUploading) {
            handleFileUpload(filesToUpload);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [files]);

    const isMounted = useMounted();
    const {setComponent} = useUI<UiContextType>();

    const [cardanchorEl, setCardAnchorEl] = React.useState<null | HTMLElement>(null);
    const cardMenuOpen = Boolean(cardanchorEl);

    const cardMenuClick = (event: React.MouseEvent<HTMLButtonElement>, fileId: string) => {
        setCardAnchorEl(event.currentTarget);
        setSelectedFileIdForDeletion(fileId);
    };
    const cardMenuClose = () => {
        setCardAnchorEl(null);
    };

    const [galleryViewCheck, setGalleryViewCheck] = useState<boolean>(false);

    const [isAllSelected, setAllSelected] = useState<boolean>(false);

    const handleSelectAll = () => {
        const allIds = cardFilteredItems.map(item => item.id);
        setSelectedGalleryItems(allIds);
        setAllSelected(true);
        // console.log('Select All Activated: ', allIds);
        console.log('Selected Items: ', selectedGalleryItems);
    };

    const handleUnselectAll = () => {
        setSelectedGalleryItems([]);
        setAllSelected(false);
        // console.log('Unselect All Activated');
        console.log('Selected Items: ', selectedGalleryItems);
    };

    const handleCheckClick = (id: number | string) => {
        setGalleryViewCheck(true);
        setSelectedGalleryItems(prev => {
            const currentIndex = prev.indexOf(id);
            const newChecked = [...prev];

            if (currentIndex === -1) {
                newChecked.push(id);
            } else {
                newChecked.splice(currentIndex, 1);
            }

            setAllSelected(newChecked.length === cardFilteredItems.length); // Check if all are selected
            return newChecked;
        });
        console.log('Selected Items: ', selectedGalleryItems);
    };

    const handleGridClick = () => {
        setSwitchView(true);
        setSelectedGalleryItems([]);
        setSelectedRowIds([]);
        setGalleryViewCheck(false);
        setRowSelectionModel([]);
    };

    // Search functionality handler for grid view
    const handleSearchSubmit = (searchValue: string) => {
        setSearchQuery(searchValue);
        setCurrentPage(1); // Reset to first page when search is triggered
    };

    // Grid View Search Filter Start

    const queryRef = useRef<HTMLInputElement | null>(null);

    const [searchTerm, setSearchTerm] = useState('');

    // this function handle search change
    const handleSearchChange = (event: any) => {
        setSearchTerm(event.target.value);
    };

    // Map MediaItem to GalleryCard expected structure
    // Use mediaData from server when available, fallback to DocRows
    const dataSource = mediaData.length > 0 ? mediaData : DocRows;

    const cardFilteredItems =
        selectedChip === 'All'
            ? dataSource
                .filter((item: any) => {
                    const title = item.fileName || item.title || '';
                    return title.toLowerCase().includes(searchTerm.toLowerCase());
                })
                .map((item: any) => ({
                    id: item.id,
                    title: item.fileName || item.title || 'Untitled',
                    img: getProxyImageUrlFromParts(environmentPassing, item.thumbnailUrl || item.img || '/assets/icons/file-icon.png'), // Icon/thumbnail with auth
                    type: item.fileType || item.type || 'File',
                    galleryImg: getProxyImageUrlFromParts(environmentPassing, item.thumbnailUrl || item.downloadUrl || item.galleryImg || ''), // Gallery image with auth
                    date: item.uploadedAt || item.date || new Date(),
                    size: item.formattedSize,
                    isPreviewable: item.isPreviewable || false,
                    downloadUrl: item.downloadUrl || '',
                    fieldName: item.fieldName || item.field || '',
                    folderName: item.folderName || '',
                    folderId: item.folderId || null,
                }))
            : dataSource
                .filter((item: any) => {
                    const title = item.fileName || item.title || '';
                    const type = item.fileType || item.type;
                    return type === selectedChip && title.toLowerCase().includes(searchTerm.toLowerCase());
                })
                .map((item: any) => ({
                    id: item.id,
                    title: item.fileName || item.title || 'Untitled',
                    img: getProxyImageUrlFromParts(environmentPassing, item.thumbnailUrl || item.img || '/assets/icons/file-icon.png'), // Icon/thumbnail with auth
                    type: item.fileType || item.type || 'File',
                    galleryImg: getProxyImageUrlFromParts(environmentPassing, item.thumbnailUrl || item.downloadUrl || item.galleryImg || ''), // Gallery image with auth
                    date: item.uploadedAt || item.date || new Date(),
                    size: item.formattedSize,
                    isPreviewable: item.isPreviewable || false,
                    downloadUrl: item.downloadUrl || '',
                    fieldName: item.fieldName || item.field || '',
                    folderName: item.folderName || '',
                    folderId: item.folderId || null,
                }));

    // Grid View Search Filter End
    //   ------------------------------------------------------ useEffect ------------------------------------------------

    useEffect(() => {
        const titleCountMap: { [key: string]: number } = {};
        const taskCountMap: { [key: string]: number } = {};
        const projectCountMap: { [key: string]: number } = {};
        const uploadedByCountMap: { [key: string]: number } = {};

        // Iterate over the ticketRows to count occurrences of both projects and statuses
        DocRows.forEach(media => {
            const {title, task, project, uploaded} = media;

            if (titleCountMap[title]) {
                titleCountMap[title]++;
            } else {
                titleCountMap[title] = 1;
            }

            if (taskCountMap[task]) {
                taskCountMap[task]++;
            } else {
                taskCountMap[task] = 1;
            }

            if (projectCountMap[project]) {
                projectCountMap[project]++;
            } else {
                projectCountMap[project] = 1;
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
        const taskArray = mapToArray(taskCountMap);
        const projectArray = mapToArray(projectCountMap);
        const uploadedByArray = mapToArray(uploadedByCountMap);
        // setTitle(titleArray);
        setTask(taskArray);
        setProject(projectArray);
        setUploadedBy(uploadedByArray);

        // Store initial states
        // setInitialTitle(titleArray);
        setInitialTask(taskArray);
        setInitialProject(projectArray);
        setInitialUploadedBy(uploadedByArray);
    }, []);

    // Fetch hierarchy path and filter options on component mount (only once)
    useEffect(() => {
        const fetchHierarchyPath = async () => {
            try {
                const response = await locationsApi.GetHierarchyMediaPath(locationId, locationFolderId);
                setHierarchyPath(response.data);
                console.log('Hierarchy Path Response:', response.data);
            } catch (error) {
                console.error('❌ Error fetching hierarchy path:', error);
            }
        };

        if (locationId && locationFolderId) {
            fetchHierarchyPath();
        }

        // Fetch filter options
        if (locationId) {
            fetchMediaGridFilterOptions();
        }
    }, []); // Empty dependency array ensures this runs only once on mount

    // Fetch media data when pagination, sorting, or filtering changes
    useEffect(() => {
        if (locationId) {
            const request: SearchQuerySkeletonRequest = {
                page: currentPage,
                pageSize: pageSize,
                sortModel: sortModel.length > 0 ? [...sortModel] : [],
                filterModel: convertGridFilterToApiFilter(filterModel),
                globalSearch: searchQuery,
            };

            fetchMediaData(request, locationId, locationFolderId);
        }

        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [locationId, currentPage, pageSize, sortModel, filterModel, searchQuery]);

    useEffect(() => {
        const initialColors = DocRows.map((row, index) => ({
            id: row.id,
            color: getColorByIndex(index),
            lighterColor: getLighterColorByIndex(index),
        }));
        setAvatarBackgroundColors(initialColors);
        if (isMounted()) {
            setComponent(
                <NavInfo
                    title={
                        <>
                            <Stack direction='row' gap={1}>
                                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small'/>}>
                                    <Link color='text.primary' component={RouterLink}
                                          href={paths.dashboard.locations.index} variant='h2'>
                                        Locations
                                    </Link>
                                    <Link
                                        color='text.primary'
                                        variant='h2'
                                        sx={{
                                            textDecoration: 'none !important',
                                            fontWeight: 'bold',
                                        }}
                                    >
                                        {locationCode}
                                    </Link>
                                </Breadcrumbs>
                                <FavIcon/>
                            </Stack>
                        </>
                    }
                    showProjectInfo={false}
                />
            );
        }
    }, [isMounted, setComponent]);

    return (
        <>
            <Grid mt={2} container>
                <Grid lg={12}>
                    <Stack direction='row' spacing={2} alignItems='center' mb={2}>
                        <Stack>
                            {loading ? (
                                <Skeleton animation='wave' variant='rounded' width={200} height={20}/>
                            ) : (
                                <Breadcrumbs separator={<NavigateNextIcon fontSize='small'/>}>
                                    <Link color='text.primary' component={RouterLink}
                                          href={paths.dashboard.locations.documents.index} variant='body1'>
                                        Media
                                    </Link>
                                    <Link
                                        color='text.primary'
                                        variant='subtitle1'
                                        sx={{
                                            textDecoration: 'none !important',
                                        }}
                                    >
                                        Projects
                                    </Link>
                                </Breadcrumbs>
                            )}
                        </Stack>
                        <Stack direction='row' spacing={1.5} mb={2}>
                            {loading ? (
                                <Skeleton animation='wave' variant='rounded' width={40} height={32}/>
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
                                        <Skeleton animation='wave' variant='rounded' width={95} height={32}/>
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
                                        <Skeleton animation='wave' variant='rounded' width={95} height={32}/>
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
                                        <Skeleton animation='wave' variant='rounded' width={95} height={32}/>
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
                        </Stack>
                    </Stack>
                </Grid>
            </Grid>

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
              href={paths.dashboard.locations.documents.index}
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
              Projects
            </Link>
          </Breadcrumbs>
        )}
      </Box> */}
            {!switchView ? (
                <Card>
                    <div style={{height: tabletSize ? 'calc(100vh - 274px)' : 'calc(100vh - 176px)'}}>
                        <StyledDataGrid
                            rows={filteredData}
                            columns={columns}
                            density={density}
                            onDensityChange={newDensity => setDensity(newDensity)}
                            sx={dataGridStylesMediaView}
                            pagination={showPagination}
                            paginationMode='server'
                            paginationModel={paginationModel}
                            onPaginationModelChange={handlePaginationModelChange}
                            rowCount={totalCount}
                            sortingMode='server'
                            sortModel={sortModel}
                            onSortModelChange={handleSortModelChange}
                            filterMode='server'
                            filterModel={filterModelApi}
                            onFilterModelChange={onFilterChange}
                            loading={isLoadingMedia}
                            initialState={{
                                pagination: {
                                    paginationModel: {
                                        pageSize: 100,
                                    },
                                },
                                sorting: {sortModel: [{field: 'uploadedAt', sort: 'desc'}]},
                            }}
                            getRowClassName={params => `row--${params.row.type || params.row.fileType}`}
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
                                noRowsOverlay: {
                                    text: 'Sorry, no results found.',
                                    description: 'Try modifying your filters to find what you are looking for.',
                                },
                                noResultsOverlay: {
                                    text: 'Sorry, no results found.',
                                    description: 'Try modifying your filters to find what you are looking for.',
                                },
                                toolbar: {
                                    setFilterButtonEl,
                                    setColumnsButtonEl,
                                    setFilterActive,
                                    loadingState: loading,
                                    showCreateButton: true,
                                    showFilterButton: true,
                                    onCustomFilterButtonClick,
                                    showCustomFilterButton: false,
                                    appliedFilterCount, // Use memoized filter count here
                                    resetFilters,
                                    buttonText: 'Create Folder',
                                    onCreateButtonClick: createFolderDrawerOpen,
                                    showCustomMenuButton: true,
                                    RowSelectionModel: rowSelectionModel.length > 0,
                                    showEllipsisMenuButton: false,
                                    showEllipsisButton: false,

                                    // Search functionality props
                                    showSearchBar: true,
                                    searchPlaceholder: 'Search by Field and Uploaded By',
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
                                    onDownloadButtonClick: () => {
                                        showSnackbar('success', 'The selected file(s) downloaded successfully.');
                                    },
                                    onTrashButtonClick: () => {
                                        setFolderDialogOpen(true);
                                    },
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
                                            <Box sx={{borderRadius: '8px', overflow: 'hidden', display: 'flex'}}>
                                                <Box
                                                    sx={{
                                                        backgroundColor: switchView ? 'neutral.300' : 'primary.main',
                                                        display: 'flex',
                                                    }}
                                                >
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
                                                            <FontAwesomeIcon icon={faList}/>
                                                        </SvgIcon>
                                                    </IconButton>
                                                </Box>
                                                <Box
                                                    sx={{
                                                        backgroundColor: switchView ? 'primary.main' : 'neutral.300',
                                                        display: 'flex',
                                                    }}
                                                >
                                                    <IconButton
                                                        sx={{
                                                            color: switchView ? 'common.white' : 'common.black',
                                                            width: '50px',
                                                        }}
                                                        onClick={() => handleGridClick()}
                                                    >
                                                        <SvgIcon fontSize='small'>
                                                            <FontAwesomeIcon icon={faGrid}/>
                                                        </SvgIcon>
                                                    </IconButton>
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
                            // slots={{
                            //   toolbar: () => (
                            //     <CustomToolbar
                            //       loadingState={loading}
                            //       showCreateButton={true}
                            //       buttonText={'Create Folder'}
                            //       onCreateButtonClick={createFolderDrawerOpen}
                            //       showCustomMenuButton={true}
                            //       RowSelectionModel={rowSelectionModel}
                            //       showEllipsisMenuButton={false}
                            //       showEllipsisButton={false}
                            //       menuItems={[
                            //         {
                            //           text: 'Change Status',
                            //           onClick: () => {
                            //             console.log('Change Region');
                            //             handleClose();
                            //           },
                            //         },
                            //         {
                            //           text: 'Change Start Date',
                            //           onClick: () => {
                            //             console.log('Change Start Date');
                            //             handleClose();
                            //           },
                            //         },
                            //       ]}
                            //       showDownloadButton={true}
                            //       onDownloadButtonClick={() => {
                            //         showSnackbar('success', 'The selected file(s) downloaded successfully.');
                            //       }}
                            //       onTrashButtonClick={() => {
                            //         setFolderDialogOpen(true);
                            //       }}
                            //       customMenuButtonProps={{
                            //         buttonText: 'Upload',
                            //         startIcon: faArrowUpFromBracket,
                            //         buttonVariant: 'outlined',
                            //         menuItems: [
                            //           {
                            //             icon: faFiles,
                            //             title: 'Upload Files',
                            //             text: 'Add a new files',
                            //             onClick: () => {
                            //               uploadDrawerOpen();
                            //               handleClose();
                            //             },
                            //           },
                            //           {
                            //             icon: faFolder,
                            //             title: 'Upload Folder',
                            //             text: 'Add a new folder',
                            //             onClick: () => {
                            //               uploadDrawerOpen();
                            //               handleClose();
                            //             },
                            //           },
                            //         ],
                            //       }}
                            //       toolbarSwitchView={
                            //         <>
                            //           <Box sx={{ borderRadius: '8px', overflow: 'hidden', display: 'flex' }}>
                            //             <Box
                            //               sx={{
                            //                 backgroundColor: switchView ? 'neutral.300' : 'primary.main',
                            //                 display: 'flex',
                            //               }}
                            //             >
                            //               <IconButton
                            //                 sx={{
                            //                   color: switchView ? 'common.black' : 'common.white',
                            //                   width: '50px',
                            //                 }}
                            //                 onClick={() => {
                            //                   setSwitchView(false);
                            //                 }}
                            //               >
                            //                 <SvgIcon fontSize="small">
                            //                   <FontAwesomeIcon icon={faList} />
                            //                 </SvgIcon>
                            //               </IconButton>
                            //             </Box>
                            //             <Box
                            //               sx={{
                            //                 backgroundColor: switchView ? 'primary.main' : 'neutral.300',
                            //                 display: 'flex',
                            //               }}
                            //             >
                            //               <IconButton
                            //                 sx={{
                            //                   color: switchView ? 'common.white' : 'common.black',
                            //                   width: '50px',
                            //                 }}
                            //                 onClick={() => handleGridClick()}
                            //               >
                            //                 <SvgIcon fontSize="small">
                            //                   <FontAwesomeIcon icon={faGrid} />
                            //                 </SvgIcon>
                            //               </IconButton>
                            //             </Box>
                            //           </Box>
                            //         </>
                            //       }
                            //     />
                            //   ),
                            //   noRowsOverlay: CustomNoRowsOverlay,
                            //   noResultsOverlay: CustomNoResultOverlay,
                            // }}
                            // slotProps={{
                            //   columnsPanel: {
                            //     sx: {
                            //       [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                            //         {
                            //           display: 'none',
                            //         },
                            //     },
                            //   },
                            // }}
                            onRowSelectionModelChange={newRowSelectionModel => {
                                setRowSelectionModel(newRowSelectionModel);
                                setSelectedRowIds(newRowSelectionModel as (string | number)[]);
                            }}
                            rowSelectionModel={rowSelectionModel}
                        />
                    </div>
                </Card>
            ) : (
                <Card sx={{height: 'calc(100vh - 176px)'}}>
                    <Grid container spacing={2} sx={{padding: '21px 26px 21px 24px'}}>
                        <Grid xs={9} md={9} lg={9} xl={9} padding={0}>
                            <Stack alignItems={{xs: 'flex-start', lg: 'center'}}
                                   direction={{md: 'row', xs: 'column', lg: 'row'}} flexWrap='wrap' spacing={2}>
                                {loading ? (
                                    <Skeleton animation='wave' variant='rounded' width={108} height={40}/>
                                ) : (
                                    <Button
                                        variant='contained'
                                        sx={{ml: '1px'}}
                                        startIcon={<FontAwesomeIcon icon={faPlus}/>}
                                        onClick={() => {
                                            createFolderDrawerOpen();
                                        }}
                                    >
                                        Create Folder
                                    </Button>
                                )}
                                {loading ? (
                                    <Skeleton animation='wave' variant='rounded' width={108} height={40}/>
                                ) : (
                                    <CustomMenuButton
                                        buttonVariant='outlined'
                                        buttonText={'Upload'}
                                        startIcon={faArrowUpFromBracket}
                                        menuItems={[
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
                                        ]}
                                    />
                                )}
                                {loading ? (
                                    <Skeleton animation='wave' variant='rounded' width={285} height={40}/>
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
                                                inputProps={{
                                                    ref: queryRef,
                                                    sx: {py: 1.375, ml: '4px'},
                                                }}
                                                onChange={handleSearchChange}
                                                defaultValue=''
                                                fullWidth
                                                placeholder='Search'
                                                startAdornment={
                                                    <InputAdornment position='start'>
                                                        <FontAwesomeIcon icon={faMagnifyingGlass}
                                                                         color='palette.neutral[500]'/>
                                                    </InputAdornment>
                                                }
                                                endAdornment={
                                                    <InputAdornment position='end'>
                                                        {searchTerm &&
                                                            <FontAwesomeIcon icon={faXmark} style={{cursor: 'pointer'}}
                                                                             onClick={() => setSearchTerm('')}/>}
                                                    </InputAdornment>
                                                }
                                                value={searchTerm}
                                            />
                                            {selectedGalleryItems.length > 0 && (
                                                <>
                                                    <Stack direction='row' alignItems='center' gap={2}
                                                           sx={{width: '100%'}}>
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
                                            <Skeleton animation='wave' variant='rounded' width={40} height={40}/>
                                        ) : (
                                            <IconButton
                                                sx={{
                                                    color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                                                }}
                                                onClick={() => {
                                                    setFolderDialogOpen(true);
                                                }}
                                            >
                                                <FontAwesomeIcon icon={faTrash} fontSize='18px'/>
                                            </IconButton>
                                        )}
                                        {loading ? (
                                            <Skeleton animation='wave' variant='rounded' width={40} height={40}/>
                                        ) : (
                                            <IconButton
                                                sx={{
                                                    color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                                                }}
                                                onClick={() => {
                                                    showSnackbar('success', 'The selected file(s) downloaded successfully.');
                                                }}
                                            >
                                                <FontAwesomeIcon icon={faArrowDownToLine} fontSize='18px'/>
                                            </IconButton>
                                        )}
                                    </>
                                )}
                            </Stack>
                        </Grid>
                        <Grid xs={3} md={3} lg={3} xl={3} padding={0}
                              sx={{display: 'flex', justifyContent: 'flex-end'}}>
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
                                            <FontAwesomeIcon icon={faList}/>
                                        </SvgIcon>
                                    </IconButton>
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
                                            <FontAwesomeIcon icon={faGrid}/>
                                        </SvgIcon>
                                    </IconButton>
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                    <Scrollbar
                        sx={{
                            height: 'calc(100vh - 244px)',
                            overflowX: 'hidden',
                        }}
                    >
                        {cardFilteredItems.length > 0 ? (
                            <Box
                                sx={{
                                    display: 'grid',
                                    px: 2,
                                    paddingBottom: 2,
                                    gap: 2,
                                    gridTemplateColumns: 'repeat(6, 1fr)',
                                }}
                            >
                                {cardFilteredItems.map(data => (
                                    <>
                                        {loading ? (
                                            <Skeleton animation='wave' variant='rounded' width={240} height={200}/>
                                        ) : (
                                            <>
                                                <GalleryCard
                                                    id={data.id}
                                                    key={data.id}
                                                    title={data.title}
                                                    iconImg={data.img}
                                                    type={data.type}
                                                    galleryImg={data.galleryImg}
                                                    date={data.date}
                                                    size={data.size}
                                                    onMenuClick={e => cardMenuClick(e, String(data.id))}
                                                    onImageClick={() => {
                                                        const galleryIndex = getGalleryIndex(data.id);
                                                        if (galleryIndex !== -1) {
                                                            // File is in gallery (images/videos), open in LightGallery
                                                            lightGallery.current?.openGallery(galleryIndex);
                                                        } else {
                                                            // File not in gallery (PDF/SVG), open in new tab with proxy URL
                                                            const proxyUrl = getProxyImageUrlFromParts(environmentPassing, data.downloadUrl);
                                                            window.open(proxyUrl, '_blank');
                                                        }
                                                    }}
                                                    onLinkClick={data.type !== 'Image' ? data.galleryImg : ''}
                                                    onCheckClick={() => handleCheckClick(data.id)}
                                                    selected={selectedGalleryItems.includes(data.id)}
                                                />
                                            </>
                                        )}
                                    </>
                                ))}
                            </Box>
                        ) : (
                            <Stack
                                sx={{
                                    height: tabletSize ? 'calc(100vh - 342px)' : 'calc(100vh - 256px)',
                                    fontSize: '14px',
                                }}
                            >
                                <CustomNoRowsOverlay
                                    text="Sorry, no results found."
                                    description="Try modifying your filters to find what you are looking for."
                                />
                            </Stack>
                        )}
                    </Scrollbar>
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
                <MenuItem
                    onClick={() => {
                        handleClose();
                        setDialogOpen(true);
                    }}
                    disabled={selectedFileIdForDeletion ? !mediaData.find((item: MediaItem) => String(item.id) === String(selectedFileIdForDeletion))?.canDelete : false}
                >
                    Delete
                </MenuItem>
            </Menu>

            <Menu id='card-menu' aria-labelledby='card-menu' anchorEl={cardanchorEl} open={cardMenuOpen}
                  onClose={cardMenuClose}>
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
                <MenuItem
                    onClick={() => {
                        cardMenuClose();
                        setDialogOpen(true);
                    }}
                    disabled={selectedFileIdForDeletion ? !mediaData.find((item: MediaItem) => String(item.id) === String(selectedFileIdForDeletion))?.canDelete : false}
                >
                    Delete
                </MenuItem>
            </Menu>

            <CustomDialog
                isOpen={isDialogOpen}
                onClose={handleDialogClose}
                icon={faTrash}
                iconBackgroundColor='#FF1100'
                title={
                    selectedFileIdForDeletion && mediaData.find((item: MediaItem) => String(item.id) === String(selectedFileIdForDeletion))?.isFolder
                        ? 'Delete Folder?'
                        : 'Delete File?'
                }
                content={
                    selectedFileIdForDeletion && mediaData.find((item: MediaItem) => String(item.id) === String(selectedFileIdForDeletion))?.isFolder
                        ? 'Are you sure you want to delete the selected folder?'
                        : 'Are you sure you want to delete the selected file?'
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setDialogOpen(false);
                    setSelectedFileIdForDeletion(null);
                }}
                Button2={handleDeleteSingleFile}
            />

            <CustomDialog
                isOpen={isFolderDialogOpen}
                onClose={handleDialogClose}
                icon={faTrash}
                iconBackgroundColor='#FF1100'
                title={(() => {
                    const idsToDelete = switchView ? selectedGalleryItems : selectedRowIds;
                    const selectedItems = mediaData.filter((item: MediaItem) => idsToDelete.includes(item.id as string | number));
                    const hasFolder = selectedItems.some((item: any) => item.isFolder === true);
                    const hasFile = selectedItems.some((item: any) => item.isFolder !== true);

                    if (hasFolder && hasFile) return 'Delete Items?';
                    if (hasFolder) return idsToDelete.length > 1 ? 'Delete Folders?' : 'Delete Folder?';
                    return idsToDelete.length > 1 ? 'Delete Files?' : 'Delete File?';
                })()}
                content={(() => {
                    const idsToDelete = switchView ? selectedGalleryItems : selectedRowIds;
                    const selectedItems = mediaData.filter((item: MediaItem) => idsToDelete.includes(item.id as string | number));
                    const hasFolder = selectedItems.some((item: any) => item.isFolder === true);
                    const hasFile = selectedItems.some((item: any) => item.isFolder !== true);
                    const hasNonDeletable = selectedItems.some((item: any) => item.canDelete === false);

                    if (hasNonDeletable) {
                        return 'Some of the selected folders/files cannot be deleted. Please review your selection and try again.';
                    }

                    if (hasFolder && hasFile) return 'Are you sure you want to delete the selected items?';
                    if (hasFolder)
                        return idsToDelete.length > 1 ? 'Are you sure you want to delete the selected folders?' : 'Are you sure you want to delete the selected folder?';
                    return idsToDelete.length > 1 ? 'Are you sure you want to delete the selected files?' : 'Are you sure you want to delete the selected file?';
                })()}
                button1Text={(() => {
                    const idsToDelete = switchView ? selectedGalleryItems : selectedRowIds;
                    const selectedItems = mediaData.filter((item: MediaItem) => idsToDelete.includes(item.id as string | number));
                    const hasNonDeletable = selectedItems.some((item: any) => item.canDelete === false);
                    return hasNonDeletable ? 'OK' : 'No';
                })()}
                button2Text={(() => {
                    const idsToDelete = switchView ? selectedGalleryItems : selectedRowIds;
                    const selectedItems = mediaData.filter((item: MediaItem) => idsToDelete.includes(item.id as string | number));
                    const hasNonDeletable = selectedItems.some((item: any) => item.canDelete === false);
                    return hasNonDeletable ? undefined : 'Yes';
                })()}
                Button1={() => {
                    setFolderDialogOpen(false);
                }}
                Button2={handleDeleteMultipleFiles}
            />

            <CustomDrawer
                isOpen={openUploadDrawer}
                onClose={uploadDrawerClose}
                title={'Locations'}
                subTitle={'Upload'}
                drawerWidth={600}
                actionButton={
                    <>
                        <Button onClick={uploadDrawerClose} variant='text' sx={{color: 'inherit'}}>
                            Cancel
                        </Button>
                        <Button onClick={handleSaveUpload} variant='contained'
                                disabled={isUploading || files.length === 0}>
                            {isUploading ? 'Uploading...' : 'Save'}
                        </Button>
                    </>
                }
                content={
                    <>
                        <Box pb={2}>
                            <Breadcrumbs separator={<NavigateNextIcon fontSize='small'/>}>
                                <Link color='text.primary' component={RouterLink}
                                      href={paths.dashboard.locations.summary.index} variant='body1'>
                                    {locationCode}
                                </Link>
                                <Link color='text.primary' component={RouterLink}
                                      href={paths.dashboard.locations.documents.index} variant='body1'>
                                    Media
                                </Link>
                                <Link
                                    color='text.primary'
                                    variant='subtitle1'
                                    sx={{
                                        textDecoration: 'none !important',
                                    }}
                                >
                                    Projects
                                </Link>
                            </Breadcrumbs>
                        </Box>
                        <FileDropzone
                            accept={{'image/*, document/*': []}}
                            caption={isUploading ? 'Uploading files...' : '(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)'}
                            files={files}
                            onDrop={handleFilesDrop}
                            onRemove={handleFileRemove}
                            onRemoveAll={handleFilesRemoveAll}
                            disabled={isUploading}
                        />

                        {/* Custom file display with names */}
                        {files.length > 0 && (
                            <Box sx={{mt: 2}}>
                                <Typography variant='subtitle2' sx={{mb: 1, fontWeight: 600}}>
                                    Uploaded Files:
                                </Typography>
                                <Stack spacing={1}>
                                    {files
                                        .filter(file => !deletedFiles.has(file.path || file.name))
                                        .map((file, index) => {
                                            const extension = file.name.split('.').pop()?.toLowerCase();
                                            const isImage = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension || '');
                                            const fileURL = URL.createObjectURL(file);
                                            const isDeleted = deletedFiles.has(file.path || file.name);

                                            return (
                                                <Box
                                                    key={file.path || index}
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        p: 1.5,
                                                        border: 1,
                                                        borderColor: 'divider',
                                                        borderRadius: 1,
                                                        backgroundColor: isDeleted ? 'action.disabled' : 'background.paper',
                                                        opacity: isDeleted ? 0.6 : 1,
                                                        '&:hover': {
                                                            backgroundColor: isDeleted ? 'action.disabled' : 'action.hover',
                                                        },
                                                    }}
                                                >
                                                    <Box sx={{mr: 2, display: 'flex', alignItems: 'center'}}>
                                                        {isImage ? (
                                                            <img
                                                                src={fileURL}
                                                                alt={file.name}
                                                                style={{
                                                                    width: '40px',
                                                                    height: '40px',
                                                                    objectFit: 'cover',
                                                                    borderRadius: '4px',
                                                                    border: '1px solid #E5E7EB',
                                                                }}
                                                            />
                                                        ) : (
                                                            <Box
                                                                sx={{
                                                                    width: '40px',
                                                                    height: '40px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    backgroundColor: 'neutral.100',
                                                                    borderRadius: '4px',
                                                                    border: '1px solid #E5E7EB',
                                                                }}
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={faFile}
                                                                    style={{
                                                                        fontSize: '20px',
                                                                        color: '#6B7280',
                                                                    }}
                                                                />
                                                            </Box>
                                                        )}
                                                    </Box>

                                                    <Box sx={{flex: 1, minWidth: 0}}>
                                                        <Typography
                                                            variant='body2'
                                                            sx={{
                                                                fontWeight: 500,
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                whiteSpace: 'nowrap',
                                                                textDecoration: isDeleted ? 'line-through' : 'none',
                                                                color: isDeleted ? 'text.disabled' : 'text.primary',
                                                            }}
                                                        >
                                                            {file.name}
                                                        </Typography>
                                                        <Typography variant='caption'
                                                                    color={isDeleted ? 'text.disabled' : 'text.secondary'}>
                                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                                        </Typography>
                                                    </Box>

                                                    <Box sx={{display: 'flex', gap: 0.5}}>
                                                        {/* Delete bin icon */}
                                                        <IconButton
                                                            size='small'
                                                            onClick={() => handleFileDelete(file)}
                                                            disabled={isUploading || isDeleted}
                                                            sx={{
                                                                color: isDeleted ? 'text.disabled' : 'error.main',
                                                                '&:hover': {
                                                                    backgroundColor: isDeleted ? 'transparent' : 'error.light',
                                                                    color: isDeleted ? 'text.disabled' : 'error.dark',
                                                                },
                                                            }}
                                                        >
                                                            <FontAwesomeIcon icon={faTrash} fontSize='14px'/>
                                                        </IconButton>

                                                        {/* Remove icon */}
                                                        <IconButton
                                                            size='small'
                                                            onClick={() => handleFileRemove(file)}
                                                            disabled={isUploading}
                                                            sx={{
                                                                color: 'error.main',
                                                                '&:hover': {
                                                                    backgroundColor: 'error.light',
                                                                    color: 'error.dark',
                                                                },
                                                            }}
                                                        >
                                                            <FontAwesomeIcon icon={faXmark} fontSize='14px'/>
                                                        </IconButton>
                                                    </Box>
                                                </Box>
                                            );
                                        })}
                                </Stack>

                                {files.filter(file => !deletedFiles.has(file.path || file.name)).length > 1 && (
                                    <Box sx={{mt: 1, display: 'flex', justifyContent: 'flex-end'}}>
                                        <Button size='small' onClick={handleFilesRemoveAll} disabled={isUploading}
                                                sx={{color: 'error.main'}}>
                                            Remove All
                                        </Button>
                                    </Box>
                                )}
                            </Box>
                        )}
                    </>
                }
            />

            <CustomDrawer
                isOpen={createFolderDrawer}
                onClose={createFolderDrawerClose}
                title={'Locations'}
                subTitle={'Create Folder'}
                drawerWidth={600}
                actionButton={
                    <>
                        <Button onClick={createFolderDrawerClose} variant='text' sx={{color: 'inherit'}}
                                disabled={isCreatingFolder}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreateFolder} variant='contained'
                                disabled={isCreatingFolder || !folderName.trim()}>
                            {isCreatingFolder ? 'Creating...' : 'Create'}
                        </Button>
                    </>
                }
                content={
                    <>
                        <Box pb={2}>
                            <Breadcrumbs separator={<NavigateNextIcon fontSize='small'/>}>
                                <Link color='text.primary' component={RouterLink}
                                      href={paths.dashboard.locations.summary.index} variant='body1'>
                                    {locationCode}
                                </Link>
                                <Link color='text.primary' component={RouterLink}
                                      href={paths.dashboard.locations.documents.index} variant='body1'>
                                    Media
                                </Link>
                                <Link
                                    color='text.primary'
                                    variant='subtitle1'
                                    sx={{
                                        textDecoration: 'none !important',
                                    }}
                                >
                                    Projects
                                </Link>
                            </Breadcrumbs>
                        </Box>
                        <TextField
                            fullWidth
                            label='Folder Name'
                            name='folderName'
                            value={folderName}
                            onChange={e => setFolderName(e.target.value)}
                            helperText="Please specify the name of the folder you'd like to create."
                            required
                            disabled={isCreatingFolder}
                            inputProps={{maxLength: 20}}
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
            {/*<AdvancedFiltersPanel*/}
            {/*  ref={advancedFiltersPanelRef}*/}
            {/*  open={openAdvanceFilters}*/}
            {/*  onClose={handleCloseAdvanceFilters}*/}
            {/*  onApplyFilters={handleApplyFilters}*/}
            {/*  filterCategories={filterCategories}*/}
            {/*  onDockChange={handleDockChange}*/}
            {/*  handleDateChange={handleDateChange}*/}
            {/*  appliedFilters={appliedFilters}*/}
            {/*/>*/}
            <LightGallery onInit={onInit} addClass='lightGallery-Wrapper' dynamic={true} plugins={[lgZoom, lgThumbnail]}
                          dynamicEl={dynamicEl}></LightGallery>
        </>
    );
};

export default Page;
