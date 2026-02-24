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
import {
  GridColDef,
  GridDensity,
  GridRowClassNameParams,
  GridRowSelectionModel,
} from '@mui/x-data-grid-pro';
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
  faGrid,
} from '@fortawesome/pro-light-svg-icons';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { paths } from 'src/paths';
import NextLink from 'next/link';
import { RouterLink } from 'src/components/router-link';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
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
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { DocRows } from 'src/app/dashboard/ai-agent/details/table-data/knowledge';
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

  // State to manage rows data (for removable chips)
  const [rowsData, setRowsData] = useState(() =>
    DocRows.map((row) => ({ ...row, folder: [...row.folder] }))
  );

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

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return rowsData.filter((row) => {
      let matches = true;

      // if (appliedFilters?.title?.length > 0) {
      //   matches = matches && appliedFilters.title.some((title) => row.title === title);
      // }
      if (appliedFilters?.task?.length > 0) {
        matches = matches && appliedFilters.task?.some((task) => row.task === task);
      }
      if (appliedFilters?.project?.length > 0) {
        matches = matches && appliedFilters.project?.some((project) => row.project === project);
      }
      if (appliedFilters?.uploadedBy?.length > 0) {
        matches =
          matches && appliedFilters.uploadedBy?.some((uploadedBy) => row.uploaded === uploadedBy);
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
  }, [appliedFilters, rowsData]);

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
      headerName: 'Title',
      minWidth: 300,
      flex: 0.4,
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
              >
                Title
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
                <NextLink href={paths.dashboard.locations.documents.projectDocuments}>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={2}
                  >
                    <Box sx={{ minWidth: '40px', display: 'flex' }}>
                      <img
                        style={{ maxHeight: '40px' }}
                        src={params.row.img}
                      />
                    </Box>
                    <div>
                      <Tooltip title={params.value}>
                        <Typography
                          noWrap
                          variant="subtitle2"
                        >
                          {params.value}
                        </Typography>
                      </Tooltip>
                      <Typography
                        color="text.secondary"
                        noWrap
                        variant="body2"
                      >
                        {params.row.size} MB • {params.row.items} items
                      </Typography>
                    </div>
                  </Stack>
                </NextLink>
              )}

              {params.row.type == 'Document' && (
                <NextLink
                  href={params.row.galleryImg}
                  target="_blank"
                >
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={2}
                  >
                    <Box sx={{ minWidth: '40px', display: 'flex' }}>
                      <img
                        style={{ maxHeight: '40px' }}
                        src={params.row.img}
                      />
                    </Box>
                    <div>
                      <Tooltip title={params.value}>
                        <Typography
                          noWrap
                          variant="subtitle2"
                        >
                          {params.value}
                        </Typography>
                      </Tooltip>
                      <Typography
                        color="text.secondary"
                        noWrap
                        variant="body2"
                      >
                        {params.row.size} KB
                      </Typography>
                    </div>
                  </Stack>
                </NextLink>
              )}

              {(params.row.type == 'Image' || params.row.type == 'Video') && (
                <>
                  {/* <LightGallery
                  onInit={onInit}
                  speed={500}
                  plugins={[lgThumbnail, lgZoom]}
                  addClass="lightGallery-Wrapper"
                >
                  {' '}
                  <a
                    data-src={params.row.galleryImg}
                    style={{ cursor: 'pointer' }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={2}
                    >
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
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                            padding: '5px',
                            borderRadius: '5px',
                            width: '45px',
                            height: '30px',
                            justifyContent: 'center',
                            justifyItems: 'center',
                          }}
                        >
                          <img
                            style={{ minHeight: '26px' }}
                            src={params.row.galleryImg}
                            alt="Centered Image"
                          />
                        </Stack>
                      </Box>
                      <div>
                        <Tooltip title={params.value}>
                          <Typography
                            noWrap
                            variant="subtitle2"
                          >
                            {params.value}
                          </Typography>
                        </Tooltip>
                        <Typography
                          color="text.secondary"
                          noWrap
                          variant="body2"
                        >
                          {params.row.size} KB
                        </Typography>
                      </div>
                    </Stack>
                  </a>
                </LightGallery> */}

                  <a
                    onClick={() => {
                      lightGallery.current.openGallery(params.row.GalleryCount);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={2}
                    >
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
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                            padding: '5px',
                            borderRadius: '5px',
                            width: '45px',
                            height: '30px',
                            justifyContent: 'center',
                            justifyItems: 'center',
                          }}
                        >
                          <img
                            style={{ minHeight: '26px' }}
                            src={params.row.galleryImg}
                            alt="Centered Image"
                          />
                        </Stack>
                      </Box>
                      <div>
                        <Tooltip title={params.value}>
                          <Typography
                            noWrap
                            variant="subtitle2"
                          >
                            {params.value}
                          </Typography>
                        </Tooltip>
                        <Typography
                          color="text.secondary"
                          noWrap
                          variant="body2"
                        >
                          {params.row.size} KB
                        </Typography>
                      </div>
                    </Stack>
                  </a>
                </>
              )}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'folder',
      headerName: 'Folder',
      minWidth: 250,
      flex: 0.4,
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
                Folder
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
              <Stack
                direction="row"
                gap={0.5}
                alignItems="center"
              >
                {params.value.map((item: any) => (
                  <Chip
                    variant="outlined"
                    size="small"
                    key={item}
                    deleteIcon={<FontAwesomeIcon icon={faXmark} />}
                    label={item}
                    color="info"
                    onDelete={() => {
                      setRowsData((prevRows) =>
                        prevRows.map((row) =>
                          row.id === params.row.id
                            ? {
                                ...row,
                                folder: row.folder.filter(
                                  (folderItem: string) => folderItem !== item
                                ),
                              }
                            : row
                        )
                      );
                    }}
                  />
                ))}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'when',
      headerName: 'USAGE CONTEXT',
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
                USAGE CONTEXT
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
            <Tooltip title={params.value}>
              <Box sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {params.value}
              </Box>
            </Tooltip>
          )}
        </>
      ),
    },
    {
      field: 'instruction',
      headerName: 'Instruction',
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
                Instruction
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
            <Tooltip title={params.value}>
              <Box sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {params.value}
              </Box>
            </Tooltip>
          )}
        </>
      ),
    },
    /* {
      field: 'task',
      headerName: 'Task',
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
                Task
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'project',
      headerName: 'Project',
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
                Project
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'uploaded',
      headerName: 'Uploaded By',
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
                Uploaded By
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
              <Stack
                direction="row"
                gap={0.5}
                alignItems="center"
              >
                <Avatar
                  sx={{
                    width: '30px',
                    height: '30px',
                    fontSize: '14px',
                    backgroundColor:
                      avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                      '#FFFFFF',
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
      field: 'date',
      headerName: 'Upload Date & Time',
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
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Upload Date & Time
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
            />
          ) : (
            <Box>
              {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
              {formatCustomTime(params.row.time, storedTimeFormat)}
            </Box>
          )}
        </>
      ),
    }, */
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

  // const filteredData =
  //   selectedChip === 'All' ? DocRows : DocRows.filter((item) => item.type === selectedChip);
  const filteredData =
    selectedChip === 'All'
      ? customFilteredRows
      : customFilteredRows.filter((item) => item.type === selectedChip);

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
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.aiAugment}
                    variant="h2"
                  >
                    AI Agents
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Create Agent
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          subTitle="Initiate the user creation process by providing the required details below"
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      {/* <Grid
        mt={2}
        container
      >
        <Grid lg={12}>
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            mb={2}
          >
            <Stack>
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
            </Stack>
            <Stack
              direction="row"
              spacing={1.5}
              mb={2}
            >
              {loading ? (
                <Skeleton
                  animation="wave"
                  variant="rounded"
                  width={40}
                  height={32}
                />
              ) : (
                <Chip
                  label="All"
                  style={{
                    backgroundColor: selectedChip === 'All' ? theme.palette.primary.main : '',
                    color: selectedChip === 'All' ? theme.palette.primary.contrastText : '',
                  }}
                  onClick={(e) => {
                    handleChipClick('All');
                  }}
                />
              )}
              {documentDocs.length > 0 && (
                <>
                  {loading ? (
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={95}
                      height={32}
                    />
                  ) : (
                    <Badge
                      badgeContent={documentDocs.length}
                      color="primary"
                    >
                      <Chip
                        label="Documents"
                        style={{
                          backgroundColor:
                            selectedChip === 'Document' ? theme.palette.primary.main : '',
                          color:
                            selectedChip === 'Document' ? theme.palette.primary.contrastText : '',
                        }}
                        onClick={(e) => {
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
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={95}
                      height={32}
                    />
                  ) : (
                    <Badge
                      badgeContent={imageDocs.length}
                      color="primary"
                    >
                      <Chip
                        label="Images"
                        style={{
                          backgroundColor:
                            selectedChip === 'Image' ? theme.palette.primary.main : '',
                          color: selectedChip === 'Image' ? theme.palette.primary.contrastText : '',
                        }}
                        onClick={(e) => {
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
                    <Skeleton
                      animation="wave"
                      variant="rounded"
                      width={95}
                      height={32}
                    />
                  ) : (
                    <Badge
                      badgeContent={videosDocs.length}
                      color="primary"
                    >
                      <Chip
                        label="Videos"
                        style={{
                          backgroundColor:
                            selectedChip === 'Video' ? theme.palette.primary.main : '',
                          color: selectedChip === 'Video' ? theme.palette.primary.contrastText : '',
                        }}
                        onClick={(e) => {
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
      </Grid> */}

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
          <div style={{ height: tabletSize ? 'calc(100vh - 262px)' : 'calc(100vh - 164px)' }}>
            <StyledDataGrid
              rows={filteredData}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
              sx={dataGridStylesMediaView}
              pagination={showPagination}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'type', sort: 'asc' }] },
              }}
              getRowClassName={(params: GridRowClassNameParams) => `row--${params.row.type}`}
              pageSizeOptions={[25, 50, 100]}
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
                  showCreateButton: true,
                  showFilterButton: false,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: true,
                  appliedFilterCount, // Use memoized filter count here
                  resetFilters,
                  buttonText: 'Create',
                  onCreateButtonClick: createFolderDrawerOpen,
                  showCustomMenuButton: true,
                  RowSelectionModel: rowSelectionModel,
                  showEllipsisMenuButton: false,
                  showEllipsisButton: false,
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
                  /* toolbarSwitchView: (
                    <>
                      <Box sx={{ borderRadius: '8px', overflow: 'hidden', display: 'flex' }}>
                        <Box
                          sx={{
                            backgroundColor: switchView ? 'neutral.300' : 'primary.main',
                            display: 'flex',
                          }}
                        >
                          <Tooltip title="Grid View">
                            <IconButton
                              sx={{
                                color: switchView ? 'common.black' : 'common.white',
                                width: '50px',
                              }}
                              onClick={() => {
                                setSwitchView(false);
                              }}
                            >
                              <SvgIcon fontSize="small">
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
                          <Tooltip title="Gallery View">
                            <IconButton
                              sx={{
                                color: switchView ? 'common.white' : 'common.black',
                                width: '50px',
                              }}
                              onClick={() => handleGridClick()}
                            >
                              <SvgIcon fontSize="small">
                                <FontAwesomeIcon icon={faGrid} />
                              </SvgIcon>
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </>
                  ), */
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
              onRowSelectionModelChange={(newRowSelectionModel: GridRowSelectionModel) => {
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
                    width={108}
                    height={40}
                  />
                ) : (
                  <CustomMenuButton
                    buttonVariant="outlined"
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
                          showSnackbar('success', 'The selected file(s) downloaded successfully.');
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
            <Grid
              xs={3}
              md={3}
              lg={3}
              xl={3}
              padding={0}
              sx={{ display: 'flex', justifyContent: 'flex-end' }}
            >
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
                  <Tooltip title="Grid View">
                    <IconButton
                      sx={{
                        color: switchView ? 'common.black' : 'common.white',
                        width: '50px',
                      }}
                      onClick={() => {
                        setSwitchView(false);
                      }}
                    >
                      <SvgIcon fontSize="small">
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
                  <Tooltip title="Gallery View">
                    <IconButton
                      sx={{
                        color: switchView ? 'common.white' : 'common.black',
                        width: '50px',
                      }}
                      onClick={() => {
                        setSwitchView(true);
                      }}
                    >
                      <SvgIcon fontSize="small">
                        <FontAwesomeIcon icon={faGrid} />
                      </SvgIcon>
                    </IconButton>
                  </Tooltip>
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
                            // lightGallery.current.openGallery(data.GalleryCount);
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
        title={'AstraVoice'}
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
            {/* <Box pb={2}>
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
            </Box> */}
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
        title={'AstraVoice'}
        subTitle={'Create File'}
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
                showSnackbar('success', 'File Created Successfully');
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
            {/* <Box pb={2}>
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
            </Box> */}
            <TextField
              fullWidth
              label="Name"
              name="folderName"
              multiline
              rows={10}
              helperText="Please specify the name of the folder you'd like to create."
              required
              /* inputProps={{ maxLength: 20 }} */
              sx={{
                height: '100%',
                '& .MuiInputBase-root': {
                  height: '100%',
                },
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
      <LightGallery
        onInit={onInit}
        addClass="lightGallery-Wrapper"
        dynamic={true}
        plugins={[lgZoom, lgThumbnail]}
        dynamicEl={dynamicEl}
      ></LightGallery>
    </>
  );
};

export default Page;
