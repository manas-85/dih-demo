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
  Divider,
  Badge,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Select,
  FormControl,
  InputLabel,
  RadioGroup,
  Radio,
  FormControlLabel,
  Slider,
  Tab,
  Tabs,
  CardContent,
  CardActions,
  Slide,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { Scrollbar } from 'src/components/scrollbar';
import React, { useCallback, useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'src/lib/hooks/use-router';
import Link from '@mui/material/Link';
import { GridColDef, GridDensity, GridRowClassNameParams } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowDownToLine,
  faEllipsisStrokeVertical,
  faTrash,
  faXmark,
  faArrowUpFromBracket,
  faFolder,
  faFiles,
  faMagnifyingGlass,
  faList,
  faPlus,
  faGrid2,
  faChevronDown,
  faEllipsis,
  faBolt,
  faBoltSlash,
  faDiagramCells,
  faWrench,
  faTriangleExclamation,
  faArrowUp,
  faArrowDown,
  faCloud,
  faStar,
} from '@fortawesome/pro-light-svg-icons';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { paths } from 'src/paths';
import NextLink from 'next/link';
import { RouterLink } from 'src/components/router-link';
// TODO: NavInfo component needs to be migrated or re-created at a valid path
// import NavInfo from 'src/sections/dashboard/ai-agent/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import LightGallery from 'lightgallery/react';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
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
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { dataGridStylesMediaView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { DocRows } from 'src/app/dashboard/locations/location-details/[id]/[locationCode]/documents/project-documents/RowData/media-project-row-data';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import GalleryCard from 'src/custom-components/gallery-cards/card-item';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import { aiAgentRows } from './table-data/agents';

type AppliedFilters = {
  //title: string[];
  task: string[];
  project: string[];
  uploadedBy: string[];
  'uploadDate&Time': Date | null;
};

const Page = () => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  const imageDocs = DocRows.filter((doc) => doc.type === 'Image');
  const documentDocs = DocRows.filter((doc) => doc.type === 'Document');
  const videosDocs = DocRows.filter((doc) => doc.type === 'Videos');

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

  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue((prevValues) => ({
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

  useEffect(() => {
    console.log('storedDateFormat', storedDateFormat);
    console.log('storedTimeFormat', storedTimeFormat);
  }, [storedDateFormat, storedTimeFormat]);

  /* const onInit = () => {
    //console.log('lightGallery has been initialized');
  }; */

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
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
    hoveredRow.forEach((row) => {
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

    Object.keys(appliedFilters).forEach((key) => {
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

  const handleCloseAdvanceFilters = () => {
    //setOnFilterClick(false);
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      // Call resetTabValue from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const handleDockChange = (isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
    console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
  };

  const handleApplyFilters = (filters: any) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
  };

  // Dynamic Light Gallery Start

  const dynamicEl = DocRows.filter(
    (item: any) => item.type === 'Image' || item.type === 'Video'
  ).map((item: any) => ({
    src: item.galleryImg,
    thumb: item.galleryImg,
    subHtml: item.field,
    id: item.id,
  }));

  const lightGallery = useRef<any>(null);
  const onInit = useCallback((detail: any) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);

  // Dynamic Light Gallery End

  const columns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'AGENT',
      minWidth: 300,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
                ml={2}
              >
                AGENT
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={150}
              height={40}
            />
          ) : (
            <NextLink
              href={paths.dashboard.aiAugment}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{ ml: 1.25 }}
              >
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    backgroundColor: params.row.avatarColor || '#5E6AD2',
                    fontSize: '16px',
                    fontWeight: 600,
                    color: 'white',
                  }}
                >
                  {params.row.avatarIcon ? (
                    <FontAwesomeIcon
                      icon={params.row.avatarIcon}
                      fontSize="16px"
                      style={{ color: 'white' }}
                    />
                  ) : (
                    params.row.avatarLetter || params.value?.[0] || 'A'
                  )}
                </Avatar>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 500, color: 'text.primary' }}
                >
                  {params.value}
                </Typography>
              </Stack>
            </NextLink>
          )}
        </>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      minWidth: 250,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Type
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography>{params.value}</Typography>
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 150,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Status
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Chip
              label={params.row.status || params.value}
              size="small"
              sx={{
                backgroundColor: convertHexToRGBA(params.row.statusColor, 0.1),
                color: params.row.statusColor,
                fontWeight: 400,
                fontSize: '14px',
              }}
            />
          )}
        </>
      ),
    },
    {
      field: 'version',
      headerName: 'Version',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Version
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Chip
              label={params.row.version || params.value}
              size="small"
              sx={{
                backgroundColor: '#E0E7FF',
                color: '#3730A3',
                fontWeight: 500,
                fontSize: '12px',
                height: '24px',
              }}
            />
          )}
        </>
      ),
    },
    /* {
      field: 'performance',
      headerName: 'Performance',
      minWidth: 350,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Performance
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={300}
              height={40}
            />
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 500, color: 'text.primary', minWidth: '60px' }}
              >
                {params.row.performance?.toLocaleString() || params.value}
              </Typography>
              {params.row.performanceTrend && (
                <>
                  <Box
                    sx={{
                      width: 40,
                      height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <svg
                      width="40"
                      height="20"
                      viewBox="0 0 40 20"
                      style={{ overflow: 'visible' }}
                    >
                      <path
                        d={
                          params.row.performanceTrend === 'up'
                            ? 'M 0 15 Q 10 5, 20 8 T 40 3'
                            : 'M 0 5 Q 10 15, 20 12 T 40 17'
                        }
                        stroke={params.row.performanceTrend === 'up' ? '#9333EA' : '#EF4444'}
                        strokeWidth="2"
                        fill="none"
                      />
                    </svg>
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.secondary', fontSize: '12px' }}
                  >
                    vs last week
                  </Typography>
                  <Chip
                    label={`${params.row.performanceTrend === 'up' ? '↑' : '↓'}${' '}${
                      params.row.performanceChange || 0
                    }`}
                    size="small"
                    sx={{
                      backgroundColor: params.row.performanceTrend === 'up' ? '#D1FAE5' : '#FEE2E2',
                      color: params.row.performanceTrend === 'up' ? '#065F46' : '#991B1B',
                      fontWeight: 500,
                      fontSize: '11px',
                      height: '20px',
                      '& .MuiChip-icon': {
                        color: params.row.performanceTrend === 'up' ? '#065F46' : '#991B1B',
                      },
                    }}
                  />
                </>
              )}
            </Stack>
          )}
        </>
      ),
    }, */
    {
      field: 'performance',
      headerName: 'USAGE VOLUME',
      minWidth: 150,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                USAGE VOLUME
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography>{params.value}</Typography>
          )}
        </>
      ),
    },
    {
      field: 'performanceChange',
      headerName: 'WoW TREND (%)',
      minWidth: 180,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                WoW TREND (%)
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography>{params.value}</Typography>
          )}
        </>
      ),
    },
    {
      field: 'successRate',
      headerName: 'Success Rate %',
      minWidth: 180,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Success Rate %
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography>{params.value}</Typography>
          )}
        </>
      ),
    },
    {
      field: 'errorRate',
      headerName: 'Error Rate %',
      minWidth: 180,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Error Rate %
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography>{params.value}</Typography>
          )}
        </>
      ),
    },

    // {
    //   field: 'skills',
    //   headerName: 'Skills',
    //   minWidth: 100,
    //   flex: 0.2,
    //   display: 'flex',
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={100}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             Skills
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => (
    //     <>
    //       {loading ? (
    //         <Skeleton
    //           animation="wave"
    //           variant="rounded"
    //           width={100}
    //         />
    //       ) : (
    //         <Stack
    //           direction="row"
    //           alignItems="center"
    //           spacing={1}
    //         >
    //           <FontAwesomeIcon
    //             icon={faWrench}
    //             fontSize="14px"
    //             style={{ color: 'rgba(0, 0, 0, 0.54)' }}
    //           />
    //           <Typography
    //             variant="body2"
    //             sx={{ fontWeight: 500, color: 'text.primary' }}
    //           >
    //             {params.row.skills || params.value}
    //           </Typography>
    //         </Stack>
    //       )}
    //     </>
    //   ),
    // },
    {
      field: 'issues',
      headerName: 'Issues',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Issues
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Box>
              {params.row.issues === 'menu' ? (
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleProjectBtn(e, params.row.id);
                  }}
                >
                  <FontAwesomeIcon
                    icon={faEllipsisStrokeVertical}
                    fontSize="14px"
                  />
                </IconButton>
              ) : params.row.issues ? (
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                >
                  <FontAwesomeIcon
                    icon={faTriangleExclamation}
                    fontSize="14px"
                    style={{ color: '#F59E0B' }}
                  />
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 500, color: 'text.primary' }}
                  >
                    {params.row.issues}
                  </Typography>
                </Stack>
              ) : null}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'lastUpdated',
      headerName: 'Last Updated',
      minWidth: 150,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Last Updated
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Typography>{formatCustomCompleteDate(params.value, storedDateFormat)}</Typography>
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
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={30}
              height={30}
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              onClick={(e) => {
                handleProjectBtn(e, params.row.id);
              }}
            >
              <FontAwesomeIcon
                icon={faEllipsisStrokeVertical}
                fontSize="18px"
              />
            </IconButton>
          )}
        </>
      ),
    },
  ];
  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
    .map((column) => {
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
  const [rowSelectionModel, setRowSelectionModel] = useState<boolean>(false);

  const [dialogOpen, setdialogOpen] = useState(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [createFolderDrawer, setCreateFolderDrawer] = React.useState(false);
  const [isFolderDialogOpen, setFolderDialogOpen] = React.useState(false);
  const [switchView, setSwitchView] = useState(false);
  const [viewMode, setViewMode] = useState<'all' | 'Active' | 'Testing'>('all');
  const [workspaceMenuAnchor, setWorkspaceMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedWorkspace, setSelectedWorkspace] = useState(1);
  const [workspaceSearch, setWorkspaceSearch] = useState('');

  // Custom filter states
  const [versionFilter, setVersionFilter] = useState<string>('');
  const [favoriteFilter, setFavoriteFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [skillsRange, setSkillsRange] = useState<number[]>([0, 500]);
  const [accuracyRange, setAccuracyRange] = useState<number[]>([0, 2.5]);
  const [filterTabValue, setFilterTabValue] = useState(0);
  const [filterSearchTerm, setFilterSearchTerm] = useState('');

  // Get unique versions from aiAgentRows
  const uniqueVersions = useMemo(() => {
    return aiAgentRows
      .map((row) => row.version)
      .filter((v, i, arr) => arr.indexOf(v) === i)
      .sort();
  }, []);

  const workspaces = [
    { id: 1, name: 'Vertex', handle: '@vertex', avatar: '/static/images/avatar/0.jpg' },
    { id: 2, name: 'Phoenix Baker', handle: '@phoenix', avatar: '/static/images/avatar/1.jpg' },
    { id: 3, name: 'Olivia Rhye', handle: '@olivia', avatar: '/static/images/avatar/2.jpg' },
    { id: 4, name: 'Lana Steiner', handle: '@lana', avatar: '/static/images/avatar/3.jpg' },
    { id: 5, name: 'Demi Wilkinson', handle: '@demi', avatar: '/static/images/avatar/4.jpg' },
    { id: 6, name: 'Candice Wu', handle: '@candice', avatar: '/static/images/avatar/5.jpg' },
    { id: 7, name: 'Natali Craig', handle: '@natali', avatar: '/static/images/avatar/6.jpg' },
    { id: 8, name: 'Drew Cano', handle: '@drew', avatar: '/static/images/avatar/7.jpg' },
  ];

  const currentWorkspace = workspaces.find((w) => w.id === selectedWorkspace) || workspaces[0];

  const filteredWorkspaces = workspaces.filter(
    (workspace) =>
      workspace.name.toLowerCase().includes(workspaceSearch.toLowerCase()) ||
      workspace.handle.toLowerCase().includes(workspaceSearch.toLowerCase())
  );

  const handleWorkspaceMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setWorkspaceMenuAnchor(event.currentTarget);
  };

  const handleWorkspaceMenuClose = () => {
    setWorkspaceMenuAnchor(null);
    setWorkspaceSearch('');
  };

  const handleWorkspaceSelect = (workspaceId: number) => {
    setSelectedWorkspace(workspaceId);
    handleWorkspaceMenuClose();
  };

  const handleClickOpen = () => {
    setdialogOpen(true);
  };

  const handleDialogClose = () => {
    setdialogOpen(false);
    setFolderDialogOpen(false);
  };

  const createFolderDrawerOpen = () => {
    setCreateFolderDrawer(true);
  };
  const createFolderDrawerClose = () => {
    setCreateFolderDrawer(false);
  };

  // Filter AI agents based on viewMode and custom filters
  const filteredData = useMemo(() => {
    let data = aiAgentRows;

    // Apply viewMode filter
    if (viewMode !== 'all') {
      data = data.filter((item) => item.status === viewMode);
    }

    // Apply custom filters
    if (versionFilter && versionFilter !== '') {
      data = data.filter((item) => item.version === versionFilter);
    }

    if (favoriteFilter && favoriteFilter !== 'all') {
      data = data.filter((item) => item.favorite === true);
    }

    if (statusFilter && statusFilter !== 'all') {
      data = data.filter((item) => item.status === statusFilter);
    }

    if (skillsRange && Array.isArray(skillsRange)) {
      const [min, max] = skillsRange;
      data = data.filter((item) => item.skills >= min && item.skills <= max);
    }

    if (accuracyRange && Array.isArray(accuracyRange)) {
      const [min, max] = accuracyRange;
      data = data.filter((item) => item.accuracy >= min && item.accuracy <= max);
    }

    return data;
  }, [viewMode, versionFilter, favoriteFilter, statusFilter, skillsRange, accuracyRange]);

  // Count agents by status
  const liveCount = useMemo(
    () => aiAgentRows.filter((item) => item.status === 'Active').length,
    []
  );
  const testingCount = useMemo(
    () => aiAgentRows.filter((item) => item.status === 'Testing').length,
    []
  );

  const showPagination = filteredData.length >= 100; // Determine if pagination should be shown

  // Function to handle chip click
  const handleChipClick = (type: any) => {
    setSelectedChip(type);
  };

  function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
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
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const [cardanchorEl, setCardAnchorEl] = React.useState<null | HTMLElement>(null);
  const cardMenuOpen = Boolean(cardanchorEl);
  const cardMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setCardAnchorEl(event.currentTarget);
  };
  const cardMenuClose = () => {
    setCardAnchorEl(null);
  };

  const [galleryViewCheck, setGalleryViewCheck] = useState<boolean>(false);
  const [selectedGalleryItems, setSelectedGalleryItems] = useState<number[]>([]);
  const [isAllSelected, setAllSelected] = useState<boolean>(false);

  const handleSelectAll = () => {
    const allIds = cardFilteredItems.map((item) => item.id);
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

  const handleCheckClick = (id: number) => {
    setGalleryViewCheck(true);
    setSelectedGalleryItems((prev) => {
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
    setGalleryViewCheck(false);
    setRowSelectionModel(false);
  };

  // Grid View Search Filter Start

  const queryRef = useRef<HTMLInputElement | null>(null);

  const [searchTerm, setSearchTerm] = useState('');

  // this function handle search change
  const handleSearchChange = (event: any) => {
    setSearchTerm(event.target.value);
  };

  const cardFilteredItems =
    selectedChip === 'All'
      ? DocRows.filter((item) => item.title.toLowerCase().includes(searchTerm.toLowerCase()))
      : DocRows.filter(
          (item) =>
            item.type === selectedChip &&
            item.title.toLowerCase().includes(searchTerm.toLowerCase())
        );

  // Grid View Search Filter End
  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const titleCountMap: { [key: string]: number } = {};
    const taskCountMap: { [key: string]: number } = {};
    const projectCountMap: { [key: string]: number } = {};
    const uploadedByCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    DocRows.forEach((media) => {
      const { title, task, project, uploaded } = media;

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

  useEffect(() => {
    const initialColors = DocRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    // TODO: NavInfo component needs to be migrated or re-created at a valid path
    // if (isMounted()) {
    //   setComponent(
    //     <NavInfo
    //       title={'AI Agents'}
    //       subTitle="A centralized hub to manage, monitor, and optimize AI agents with reliable operations"
    //       showProjectInfo={true}
    //     />
    //   );
    // }
  }, [isMounted, setComponent]);

  return (
    <>
      <Box p={2}>
        {/* <Box
          my={3}
          sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
        >
          <Stack
            direction="row"
            alignItems="center"
            gap={3}
          >
            <Box
              component="img"
              src="/assets/augment-logo/augment-logo.svg"
              alt="Augment Logo"
              sx={{
                width: '128px',
                height: '128px',
                borderRadius: '50%',
                border: '1px solid rgba(65, 65, 65, 0.15)',
                boxShadow: '0px 0px 10px 0px rgba(0, 0, 0, 0.1)',
                objectFit: 'contain',
                backgroundColor: 'background.paper',
                p: 1,
              }}
            />
            <Stack
              direction="column"
              gap={1}
            >
              <Stack
                direction="row"
                alignItems="center"
                gap={2}
              >
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 600, fontSize: '20px' }}
                >{`${currentWorkspace.name}'s Workspace`}</Typography>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={1}
                >
                  <IconButton onClick={handleWorkspaceMenuOpen}>
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      fontSize="20px"
                    />
                  </IconButton>
                  <IconButton>
                    <FontAwesomeIcon
                      icon={faEllipsis}
                      fontSize="20px"
                    />
                  </IconButton>
                </Stack>
              </Stack>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontWeight: 400 }}
              >
                This is central hub to manage AI agents, track engagement, and optimize customer
                conversations.
              </Typography>
            </Stack>
          </Stack>
        </Box>

        <Menu
          anchorEl={workspaceMenuAnchor}
          open={Boolean(workspaceMenuAnchor)}
          onClose={handleWorkspaceMenuClose}
          PaperProps={{
            sx: {
              width: '720px',
              maxWidth: '90vw',
              mt: 1,
              borderRadius: 2,
              boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
            },
          }}
          transformOrigin={{ horizontal: 'left', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
        >
          <Stack sx={{ display: 'column', height: '450px' }}>
            <Box
              sx={{
                p: 2,
                borderBottom: 1,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <OutlinedInput
                placeholder="Search"
                size="small"
                value={workspaceSearch}
                onChange={(e) => setWorkspaceSearch(e.target.value)}
                startAdornment={
                  <InputAdornment position="start">
                    <FontAwesomeIcon
                      icon={faMagnifyingGlass}
                      fontSize="14px"
                      style={{ color: 'rgba(0, 0, 0, 0.54)' }}
                    />
                  </InputAdornment>
                }
                sx={{ width: '100%' }}
              />
              <IconButton
                size="small"
                sx={{
                  ml: 1,
                  width: 32,
                  height: 32,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '50%',
                }}
              >
                <HelpOutlineIcon fontSize="small" />
              </IconButton>
            </Box>
            <Stack
              direction="row"
              gap={2}
            >
              <Box
                sx={{
                  width: '45%',
                  borderRight: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box sx={{ p: 2, pb: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: 'text.primary', fontWeight: 500 }}
                  >
                    Workspaces
                  </Typography>
                </Box>
                <Scrollbar
                  sx={{
                    maxHeight: 'calc(100vh - 580px)',
                    minHeight: 'calc(100vh - 700px)',
                    overflowX: 'hidden',
                  }}
                  autoHide={true}
                >
                  <List sx={{ py: 0 }}>
                    {filteredWorkspaces.map((workspace) => (
                      <ListItem
                        key={workspace.id}
                        disablePadding
                        sx={{
                          backgroundColor:
                            selectedWorkspace === workspace.id ? 'action.selected' : 'transparent',
                          '&:hover': {
                            backgroundColor: 'action.hover',
                          },
                        }}
                      >
                        <ListItemButton onClick={() => handleWorkspaceSelect(workspace.id)}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                          >
                            <Avatar
                              src={workspace.avatar}
                              alt={workspace.name}
                              sx={{ width: 24, height: 24 }}
                            />

                            <Typography
                              sx={{ fontWeight: 500, color: 'text.primary', fontSize: '14px' }}
                            >
                              {workspace.name}
                            </Typography>

                            <Typography
                              variant="caption"
                              sx={{ color: 'text.secondary', fontSize: '14px' }}
                            >
                              {workspace.handle}
                            </Typography>
                          </Stack>
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                </Scrollbar>
              </Box>
              <Box
                sx={{
                  width: '55%',
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <Stack
                  direction="column"
                  alignItems="flex-start"
                  justifyContent="center"
                  gap={1}
                >
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      background: 'linear-gradient(215deg, #29359B 0%, #6068CA 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2,
                      boxShadow: '0px 2px 8px rgba(94, 106, 210, 0.3)',
                    }}
                  >
                    <Box
                      component="img"
                      src="/assets/Linear App.svg"
                      alt="Linear Logo"
                      sx={{
                        width: 38,
                        height: 38,
                        objectFit: 'contain',
                        filter: 'brightness(0) invert(1)',
                      }}
                    />
                  </Box>

                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 600, color: 'text.primary', fontSize: '18px' }}
                  >
                    Linear
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '16px',
                      color: 'text.secondary',
                      textAlign: 'left',
                      lineHeight: 1.2,
                    }}
                  >
                    Linear helps streamline software projects, sprints, tasks, and bug tracking.
                  </Typography>
                </Stack>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleWorkspaceMenuClose}
                  sx={{
                    fontSize: '14px',
                    fontWeight: 500,
                    backgroundColor: 'primary.main',
                    mt: 3,
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    },
                  }}
                >
                  Switch to Linear's Workspace
                </Button>
              </Box>
            </Stack>
          </Stack>
        </Menu> */}

        {!switchView ? (
          <Card>
            <div style={{ height: tabletSize ? 'calc(100vh - 278px)' : 'calc(100vh - 104px)' }}>
              <StyledDataGrid
                rows={filteredData}
                columns={columns}
                density={'comfortable'}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                sx={{
                  ...dataGridStylesMediaView,
                  '& .MuiDataGrid-columnHeaders': {
                    minHeight: '48px !important',
                    maxHeight: '48px !important',
                  },
                  '& .MuiDataGrid-columnHeader': {
                    minHeight: '48px !important',
                    maxHeight: '48px !important',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                  },
                }}
                pagination={showPagination}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  sorting: { sortModel: [{ field: 'id', sort: 'asc' }] },
                }}
                getRowClassName={(params: GridRowClassNameParams) => `row--${params.row.type}`}
                pageSizeOptions={[25, 50, 100]}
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
                    showCreateButton: true,
                    showFilterButton: false,
                    onCustomFilterButtonClick,
                    showCustomFilterButton: true,
                    appliedFilterCount, // Use memoized filter count here
                    resetFilters,
                    buttonText: 'Create',
                    onCreateButtonClick: () => router.push(paths.dashboard.aiAugment),
                    RowSelectionModel: rowSelectionModel,
                    showEllipsisMenuButton: false,
                    showEllipsisButton: false,
                    showDensitySelector: false,
                    showColumnsButton: false,
                    showExportButton: false,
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

                    toolbarSwitchView: (
                      <>
                        <Stack
                          direction="row"
                          spacing={2}
                        >
                          <Box
                            sx={{
                              borderRadius: '8px',
                              overflow: 'hidden',
                              display: 'flex',
                              border: '1px solid rgba(65, 65, 65, 0.15)',
                            }}
                          >
                            <Box
                              sx={{
                                backgroundColor: viewMode === 'all' ? '#2E90FA' : 'neutral.100',
                                display: 'flex',
                              }}
                            >
                              <Button
                                sx={{
                                  color: viewMode === 'all' ? 'white' : '#2E90FA',
                                }}
                                onClick={() => {
                                  setViewMode('all');
                                }}
                              >
                                All
                              </Button>
                            </Box>
                            <Divider
                              orientation="vertical"
                              flexItem
                            />
                            <Box
                              sx={{
                                backgroundColor: viewMode === 'Active' ? '#2E90FA' : 'neutral.100',
                                display: 'flex',
                              }}
                            >
                              <Button
                                startIcon={
                                  <FontAwesomeIcon
                                    icon={faBolt}
                                    fontSize="14px"
                                    style={{ color: viewMode === 'Active' ? 'white' : '#2E90FA' }}
                                  />
                                }
                                onClick={() => {
                                  setViewMode('Active');
                                }}
                              >
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      fontWeight: 500,

                                      color:
                                        viewMode === 'Active' ? 'common.white' : 'common.black',
                                    }}
                                  >
                                    Active
                                  </Typography>
                                  <Chip
                                    label={liveCount}
                                    size="small"
                                    sx={{
                                      height: 22,
                                      borderRadius: '8px',
                                      border: '1px solid rgba(65, 65, 65, 0.15)',
                                      fontSize: '12px',
                                      fontWeight: 600,
                                      backgroundColor: 'neutral.100',
                                      color: 'text.primary',
                                    }}
                                  />
                                </Stack>
                              </Button>
                            </Box>
                            <Divider
                              orientation="vertical"
                              flexItem
                            />
                            <Box
                              sx={{
                                backgroundColor: viewMode === 'Testing' ? '#2E90FA' : 'neutral.100',
                                display: 'flex',
                              }}
                            >
                              <Button
                                startIcon={
                                  <FontAwesomeIcon
                                    icon={faBoltSlash}
                                    fontSize="14px"
                                    style={{ color: viewMode === 'Testing' ? 'white' : '#d2d6db' }}
                                  />
                                }
                                onClick={() => {
                                  setViewMode('Testing');
                                }}
                              >
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      fontWeight: 500,

                                      color:
                                        viewMode === 'Testing' ? 'common.white' : 'common.black',
                                    }}
                                  >
                                    Testing
                                  </Typography>
                                  <Chip
                                    label={testingCount}
                                    size="small"
                                    sx={{
                                      height: 22,
                                      borderRadius: '8px',
                                      border: '1px solid rgba(65, 65, 65, 0.15)',
                                      fontSize: '12px',
                                      fontWeight: 600,
                                      backgroundColor: 'neutral.100',
                                      color: 'text.primary',
                                    }}
                                  />
                                </Stack>
                              </Button>
                            </Box>
                          </Box>

                          <Box
                            sx={{
                              borderRadius: '8px',
                              overflow: 'hidden',
                              display: 'flex',
                              border: '1px solid rgba(65, 65, 65, 0.15)',
                            }}
                          >
                            <Box
                              sx={{
                                backgroundColor: switchView ? 'neutral.100' : '#2E90FA',
                                display: 'flex',
                              }}
                            >
                              <IconButton
                                sx={{
                                  color: switchView ? '#2E90FA' : 'white',
                                  width: '50px',
                                }}
                                onClick={() => {
                                  setSwitchView(false);
                                }}
                              >
                                <SvgIcon fontSize="small">
                                  <FontAwesomeIcon icon={faDiagramCells} />
                                </SvgIcon>
                              </IconButton>
                            </Box>
                            <Divider
                              orientation="vertical"
                              flexItem
                            />
                            <Box
                              sx={{
                                backgroundColor: switchView ? '#2E90FA' : 'neutral.100',
                                display: 'flex',
                              }}
                            >
                              <IconButton
                                sx={{
                                  color: switchView ? '#2E90FA' : 'gray',
                                  width: '50px',
                                }}
                                onClick={() => handleGridClick()}
                              >
                                <SvgIcon fontSize="small">
                                  <FontAwesomeIcon icon={faGrid2} />
                                </SvgIcon>
                              </IconButton>
                            </Box>
                          </Box>
                        </Stack>
                      </>
                    ),
                  },
                  columnsPanel: {
                    sx: {
                      [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                        {
                          display: 'none',
                        },
                    },
                  },
                }}
                onRowSelectionModelChange={(newRowSelectionModel: any[]) => {
                  {
                    newRowSelectionModel.length > 0
                      ? setRowSelectionModel(true)
                      : setRowSelectionModel(false);
                  }
                }}
              />
            </div>
          </Card>
        ) : (
          <Card sx={{ height: 'calc(100vh - 180px)' }}>
            <Grid
              container
              spacing={2}
              sx={{ padding: '21px 26px 21px 24px' }}
            >
              <Grid
                xs={9}
                md={9}
                lg={9}
                xl={9}
                padding={0}
              >
                <Stack
                  alignItems={{ xs: 'flex-start', lg: 'center' }}
                  direction={{ md: 'row', xs: 'column', lg: 'row' }}
                  flexWrap="wrap"
                  spacing={2}
                >
                  {loading ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={108}
                      height={40}
                    />
                  ) : (
                    <Button
                      variant="contained"
                      sx={{ ml: '1px' }}
                      startIcon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={() => {
                        createFolderDrawerOpen();
                      }}
                    >
                      Create
                    </Button>
                  )}
                  {loading ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={285}
                      height={40}
                    />
                  ) : (
                    <Box
                      component="form"
                      sx={{
                        borderRadius: '8px',
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={2}
                      >
                        <OutlinedInput
                          sx={{
                            width: '100%',
                            maxWidth: '300px',
                            minWidth: '285px',
                          }}
                          inputProps={{
                            ref: queryRef,
                            sx: { py: 1.375, ml: '4px' },
                          }}
                          onChange={handleSearchChange}
                          defaultValue=""
                          fullWidth
                          placeholder="Search"
                          startAdornment={
                            <InputAdornment position="start">
                              <FontAwesomeIcon
                                icon={faMagnifyingGlass}
                                color="palette.neutral[500]"
                              />
                            </InputAdornment>
                          }
                          endAdornment={
                            <InputAdornment position="end">
                              {searchTerm && (
                                <FontAwesomeIcon
                                  icon={faXmark}
                                  style={{ cursor: 'pointer' }}
                                  onClick={() => setSearchTerm('')}
                                />
                              )}
                            </InputAdornment>
                          }
                          value={searchTerm}
                        />
                        {selectedGalleryItems.length > 0 && (
                          <>
                            <Stack
                              direction="row"
                              alignItems="center"
                              gap={2}
                              sx={{ width: '100%' }}
                            >
                              <Button
                                variant="outlined"
                                onClick={handleSelectAll}
                              >
                                Select All
                              </Button>
                              <Button
                                variant="outlined"
                                onClick={handleUnselectAll}
                              >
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
                        <Skeleton
                          animation="wave"
                          variant="rounded"
                          width={40}
                          height={40}
                        />
                      ) : (
                        <IconButton
                          sx={{
                            color: (theme) =>
                              theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                          }}
                          onClick={() => {
                            setFolderDialogOpen(true);
                          }}
                        >
                          <FontAwesomeIcon
                            icon={faTrash}
                            fontSize="18px"
                          />
                        </IconButton>
                      )}
                      {loading ? (
                        <Skeleton
                          animation="wave"
                          variant="rounded"
                          width={40}
                          height={40}
                        />
                      ) : (
                        <IconButton
                          sx={{
                            color: (theme) =>
                              theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                          }}
                          onClick={() => {
                            showSnackbar(
                              'success',
                              'The selected file(s) downloaded successfully.'
                            );
                          }}
                        >
                          <FontAwesomeIcon
                            icon={faArrowDownToLine}
                            fontSize="18px"
                          />
                        </IconButton>
                      )}
                    </>
                  )}
                </Stack>
              </Grid>
              <Grid
                xs={3}
                md={3}
                lg={3}
                xl={3}
                padding={0}
                sx={{ display: 'flex', justifyContent: 'flex-end' }}
              >
                <Stack
                  direction="row"
                  spacing={2}
                >
                  <Box
                    sx={{
                      borderRadius: '8px',
                      overflow: 'hidden',
                      display: 'flex',
                      border: '1px solid rgba(65, 65, 65, 0.15)',
                    }}
                  >
                    <Box
                      sx={{
                        backgroundColor: viewMode === 'all' ? '#2E90FA' : 'neutral.100',
                        display: 'flex',
                      }}
                    >
                      <Button
                        sx={{
                          color: viewMode === 'all' ? 'white' : '#2E90FA',
                        }}
                        onClick={() => {
                          setViewMode('all');
                        }}
                      >
                        All
                      </Button>
                    </Box>
                    <Divider
                      orientation="vertical"
                      flexItem
                    />
                    <Box
                      sx={{
                        backgroundColor: viewMode === 'Active' ? '#2E90FA' : 'neutral.100',
                        display: 'flex',
                      }}
                    >
                      <Button
                        startIcon={
                          <FontAwesomeIcon
                            icon={faBolt}
                            fontSize="14px"
                            style={{ color: viewMode === 'Active' ? 'white' : '#2E90FA' }}
                          />
                        }
                        sx={{
                          color: viewMode === 'Active' ? 'common.white' : 'common.black',
                        }}
                        onClick={() => {
                          setViewMode('Active');
                        }}
                      >
                        Live
                      </Button>
                    </Box>
                    <Divider
                      orientation="vertical"
                      flexItem
                    />
                    <Box
                      sx={{
                        backgroundColor: viewMode === 'Testing' ? '#2E90FA' : 'neutral.100',
                        display: 'flex',
                      }}
                    >
                      <Button
                        startIcon={
                          <FontAwesomeIcon
                            icon={faBoltSlash}
                            fontSize="14px"
                            style={{ color: viewMode === 'Testing' ? 'white' : '#d2d6db' }}
                          />
                        }
                        sx={{
                          color: viewMode === 'Testing' ? 'common.white' : 'common.black',
                        }}
                        onClick={() => {
                          setViewMode('Testing');
                        }}
                      >
                        Testing
                      </Button>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      borderRadius: '8px',
                      overflow: 'hidden',
                      display: 'flex',
                      border: '1px solid rgba(65, 65, 65, 0.15)',
                    }}
                  >
                    <Box
                      sx={{
                        backgroundColor: switchView ? 'neutral.100' : '#2E90FA',
                        display: 'flex',
                      }}
                    >
                      <IconButton
                        sx={{
                          color: !switchView ? '#2E90FA' : 'gray',
                          width: '50px',
                        }}
                        onClick={() => {
                          setSwitchView(false);
                        }}
                      >
                        <SvgIcon fontSize="small">
                          <FontAwesomeIcon icon={faDiagramCells} />
                        </SvgIcon>
                      </IconButton>
                    </Box>
                    <Divider
                      orientation="vertical"
                      flexItem
                    />
                    <Box
                      sx={{
                        backgroundColor: switchView ? '#2E90FA' : 'neutral.100',
                        display: 'flex',
                      }}
                    >
                      <IconButton
                        sx={{
                          color: switchView ? 'white' : '#2E90FA',
                          width: '50px',
                        }}
                        onClick={() => handleGridClick()}
                      >
                        <SvgIcon fontSize="small">
                          <FontAwesomeIcon icon={faGrid2} />
                        </SvgIcon>
                      </IconButton>
                    </Box>
                  </Box>
                </Stack>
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
                  {cardFilteredItems.map((data) => (
                    <>
                      {loading ? (
                        <Skeleton
                          animation="wave"
                          variant="rounded"
                          width={240}
                          height={200}
                        />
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
                            time={data.time}
                            size={data.size}
                            onMenuClick={cardMenuClick}
                            onImageClick={() => {
                              lightGallery.current.openGallery(data.GalleryCount);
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
                  <CustomNoRowsOverlay />
                </Stack>
              )}
            </Scrollbar>
          </Card>
        )}
        <Menu
          id="project-menu"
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
              showSnackbar('success', 'The selected file downloaded successfully.');
            }}
          >
            Download
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleClose();
              setDialogOpen(true);
            }}
          >
            Delete
          </MenuItem>
        </Menu>

        <Menu
          id="card-menu"
          aria-labelledby="card-menu"
          anchorEl={cardanchorEl}
          open={cardMenuOpen}
          onClose={cardMenuClose}
        >
          <MenuItem
            onClick={() => {
              cardMenuClose();
              showSnackbar('success', 'The selected file downloaded successfully.');
            }}
          >
            Download
          </MenuItem>
          <MenuItem
            onClick={() => {
              cardMenuClose();
              setDialogOpen(true);
            }}
          >
            Delete
          </MenuItem>
        </Menu>
        <CustomDialog
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
          icon={faTrash}
          iconBackgroundColor="#FF1100"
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
          iconBackgroundColor="#FF1100"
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

        <CustomDrawer
          isOpen={openUploadDrawer}
          onClose={uploadDrawerClose}
          title={'Locations'}
          subTitle={'Upload'}
          drawerWidth={600}
          actionButton={
            <>
              <Button
                onClick={uploadDrawerClose}
                variant="text"
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  showSnackbar('success', 'File(s) Uploaded Successfully');
                  uploadDrawerClose();
                }}
                variant="contained"
              >
                Save
              </Button>
            </>
          }
          content={
            <>
              <Box pb={2}>
                <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.summary.index}
                    variant="body1"
                  >
                    FL04A
                  </Link>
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
              </Box>
              <FileDropzone
                accept={{ 'image/*, document/*': [] }}
                caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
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
          title={'Locations'}
          subTitle={'Create Folder'}
          drawerWidth={600}
          actionButton={
            <>
              <Button
                onClick={createFolderDrawerClose}
                variant="text"
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  showSnackbar('success', 'Folder Created Successfully');
                  createFolderDrawerClose();
                }}
                variant="contained"
              >
                Create
              </Button>
            </>
          }
          content={
            <>
              <Box pb={2}>
                <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.summary.index}
                    variant="body1"
                  >
                    FL04A
                  </Link>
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
              </Box>
              <TextField
                fullWidth
                label="Folder Name"
                name="folderName"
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
        {/* Custom Filter Dialog */}
        <Dialog
          open={openAdvanceFilters}
          onClose={handleCloseAdvanceFilters}
          TransitionComponent={Slide}
          TransitionProps={
            {
              direction: 'left',
            } as any
          }
          PaperProps={{
            sx: {
              borderRadius: 2,
              maxHeight: '96vh',
              height: '96vh',
              display: 'flex',
              flexDirection: 'column',
              width: '400px',
              margin: 0,
              position: 'fixed',
              right: 16,
              top: 16,
              bottom: 0,
            },
          }}
        >
          <Card
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: 'none',
              borderRadius: 0,
            }}
          >
            <CardContent
              sx={{ p: 0, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              {/* Header with Tabs */}
              <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, pt: 2 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={1}
                >
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 600 }}
                  >
                    Filters
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={handleCloseAdvanceFilters}
                  >
                    <FontAwesomeIcon
                      icon={faXmark}
                      fontSize="16px"
                    />
                  </IconButton>
                </Stack>
                <Tabs
                  value={filterTabValue}
                  onChange={(_, newValue) => setFilterTabValue(newValue)}
                  sx={{
                    '& .MuiTabs-indicator': {
                      backgroundColor: 'primary.main',
                    },
                  }}
                >
                  <Tab
                    label="Filters"
                    sx={{
                      px: 1,
                      mr: 2,
                      textTransform: 'none',
                      fontWeight: filterTabValue === 0 ? 600 : 400,
                      color: filterTabValue === 0 ? 'primary.main' : 'text.secondary',
                    }}
                  />
                  <Tab
                    label="Saved"
                    sx={{
                      px: 1,
                      textTransform: 'none',
                      fontWeight: filterTabValue === 1 ? 600 : 400,
                      color: filterTabValue === 1 ? 'primary.main' : 'text.secondary',
                    }}
                  />
                </Tabs>
              </Box>

              {/* Search Bar */}
              {filterTabValue === 0 && (
                <Box sx={{ px: 2, pt: 2 }}>
                  <OutlinedInput
                    fullWidth
                    placeholder="Search in filters"
                    value={filterSearchTerm}
                    onChange={(e) => setFilterSearchTerm(e.target.value)}
                    startAdornment={
                      <InputAdornment position="start">
                        <FontAwesomeIcon
                          icon={faMagnifyingGlass}
                          fontSize="14px"
                          style={{ color: 'rgba(0, 0, 0, 0.54)' }}
                        />
                      </InputAdornment>
                    }
                    endAdornment={
                      filterSearchTerm && (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setFilterSearchTerm('')}
                          >
                            <FontAwesomeIcon
                              icon={faXmark}
                              fontSize="14px"
                            />
                          </IconButton>
                        </InputAdornment>
                      )
                    }
                    sx={{
                      '& .MuiOutlinedInput-input': {
                        py: 1.5,
                      },
                    }}
                  />
                </Box>
              )}

              {/* Filter Content */}
              <Scrollbar
                sx={{
                  flex: 1,
                  px: 2,
                  py: 2,
                }}
              >
                {filterTabValue === 0 && (
                  <Stack spacing={3}>
                    {/* Version Filter */}
                    {(!filterSearchTerm ||
                      'Version'.toLowerCase().includes(filterSearchTerm.toLowerCase())) && (
                      <FormControl fullWidth>
                        <InputLabel id="version-filter-label">Version</InputLabel>
                        <Select
                          labelId="version-filter-label"
                          value={versionFilter}
                          label="Version"
                          onChange={(e) => setVersionFilter(e.target.value)}
                          sx={{
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'rgba(0, 0, 0, 0.23)',
                            },
                          }}
                        >
                          <MenuItem value="">
                            <em>Select</em>
                          </MenuItem>
                          {uniqueVersions.map((version) => (
                            <MenuItem
                              key={version}
                              value={version}
                            >
                              {version}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    {/* Favorite Filter */}
                    {(!filterSearchTerm ||
                      'Favorite'.toLowerCase().includes(filterSearchTerm.toLowerCase())) && (
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, color: 'text.primary' }}
                        >
                          Favorite
                        </Typography>
                        <RadioGroup
                          value={favoriteFilter}
                          onChange={(e) => setFavoriteFilter(e.target.value)}
                        >
                          <FormControlLabel
                            value="all"
                            control={<Radio />}
                            label="All"
                            sx={{
                              '& .MuiFormControlLabel-label': {
                                fontSize: '14px',
                              },
                            }}
                          />
                          <FormControlLabel
                            value="favorite"
                            control={<Radio />}
                            label="Favorite"
                            sx={{
                              '& .MuiFormControlLabel-label': {
                                fontSize: '14px',
                              },
                            }}
                          />
                        </RadioGroup>
                      </Box>
                    )}

                    {/* Status Filter */}
                    {(!filterSearchTerm ||
                      'Status'.toLowerCase().includes(filterSearchTerm.toLowerCase())) && (
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, color: 'text.primary' }}
                        >
                          Status
                        </Typography>
                        <RadioGroup
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                        >
                          <FormControlLabel
                            value="all"
                            control={<Radio />}
                            label="All"
                            sx={{
                              '& .MuiFormControlLabel-label': {
                                fontSize: '14px',
                              },
                            }}
                          />
                          <FormControlLabel
                            value="live"
                            control={<Radio />}
                            label="Live"
                            sx={{
                              '& .MuiFormControlLabel-label': {
                                fontSize: '14px',
                              },
                            }}
                          />
                          <FormControlLabel
                            value="testing"
                            control={<Radio />}
                            label="Testing"
                            sx={{
                              '& .MuiFormControlLabel-label': {
                                fontSize: '14px',
                              },
                            }}
                          />
                        </RadioGroup>
                      </Box>
                    )}

                    {/* Skills Filter */}
                    {/* {(!filterSearchTerm ||
                      'Skills'.toLowerCase().includes(filterSearchTerm.toLowerCase())) && (
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ mb: 1, fontWeight: 500, color: 'text.primary' }}
                        >
                          Skills
                        </Typography>
                        <Box sx={{ px: 1 }}>
                          <Slider
                            value={skillsRange}
                            onChange={(_, newValue) => setSkillsRange(newValue as number[])}
                            valueLabelDisplay="auto"
                            min={0}
                            max={500}
                            step={1}
                            marks={[
                              { value: 0, label: '0' },
                              { value: 500, label: '500' },
                            ]}
                            sx={{
                              '& .MuiSlider-thumb': {
                                color: 'primary.main',
                              },
                              '& .MuiSlider-track': {
                                color: 'primary.main',
                              },
                              '& .MuiSlider-rail': {
                                color: 'rgba(0, 0, 0, 0.12)',
                              },
                            }}
                          />
                        </Box>
                      </Box>
                    )} */}

                    {/* Accuracy Filter */}
                    {(!filterSearchTerm ||
                      'Accuracy'.toLowerCase().includes(filterSearchTerm.toLowerCase())) && (
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ mb: 1, fontWeight: 500, color: 'text.primary' }}
                        >
                          Accuracy
                        </Typography>
                        <Box sx={{ px: 1 }}>
                          <Slider
                            value={accuracyRange}
                            onChange={(_, newValue) => setAccuracyRange(newValue as number[])}
                            valueLabelDisplay="auto"
                            min={0}
                            max={2.5}
                            step={0.1}
                            marks={[
                              { value: 0, label: '0%' },
                              { value: 2.5, label: '2.5%' },
                            ]}
                            valueLabelFormat={(value) => `${value}%`}
                            sx={{
                              '& .MuiSlider-thumb': {
                                color: 'primary.main',
                              },
                              '& .MuiSlider-track': {
                                color: 'primary.main',
                              },
                              '& .MuiSlider-rail': {
                                color: 'rgba(0, 0, 0, 0.12)',
                              },
                            }}
                          />
                        </Box>
                      </Box>
                    )}
                  </Stack>
                )}

                {filterTabValue === 1 && (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      No saved filters
                    </Typography>
                  </Box>
                )}
              </Scrollbar>

              {/* Footer Buttons */}
              {filterTabValue === 0 && (
                <CardActions sx={{ borderTop: 1, borderColor: 'divider', px: 2, py: 1.5 }}>
                  <Stack
                    direction="row"
                    spacing={2}
                    sx={{ width: '100%', justifyContent: 'flex-end' }}
                  >
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => {
                        // Apply filters
                        handleCloseAdvanceFilters();
                      }}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 600,
                      }}
                    >
                      Apply Filter
                    </Button>
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={() => {
                        // Save filter logic here
                        console.log('Save filter');
                      }}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 600,
                        borderColor: 'primary.main',
                        color: 'primary.main',
                      }}
                    >
                      Save
                    </Button>
                  </Stack>
                </CardActions>
              )}
            </CardContent>
          </Card>
        </Dialog>
        <LightGallery
          onInit={onInit}
          addClass="lightGallery-Wrapper"
          dynamic={true}
          plugins={[lgZoom, lgThumbnail]}
          dynamicEl={dynamicEl}
        ></LightGallery>
      </Box>
    </>
  );
};

export default Page;
