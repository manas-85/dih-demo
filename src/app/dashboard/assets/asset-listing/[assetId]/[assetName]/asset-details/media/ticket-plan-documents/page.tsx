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
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import React, { useCallback, useState, useEffect, useRef } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { useRouter } from 'next/navigation';
import Link from '@mui/material/Link';
import { GridColDef } from '@mui/x-data-grid-pro';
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
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import LightGallery from 'lightgallery/react';
import { useLoadingDelay, useDateTimeFormats, useGridDensity, useFilterPanel } from '@/custom-hooks';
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
import { DocRows } from '@/app/dashboard/assets/asset-listing/[assetId]/[assetName]/asset-details/media/ticket-plan-documents/RowData/media-row-data-v2';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { ContentImage } from 'src/components/content-image';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-project';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import GalleryCard from 'src/custom-components/gallery-cards/card-item';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

const Page = () => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const { showSnackbar } = useUI();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);

  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();
  const [density, setDensity] = useGridDensity();
  const {
    filterButtonEl, setFilterButtonEl,
    columnsButtonEl, setColumnsButtonEl,
    isFilterActive, setFilterActive,
  } = useFilterPanel();

  const date = new Date('10/23/2023');
  const formatDate = formatCustomCompleteDate(date, storedDateFormat);
  const formatTime = formatCustomTime('04:48 PM', storedTimeFormat);
  console.log('formatDate', formatDate);
  console.log('formatTime', formatTime);

  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));

  useEffect(() => {
    console.log('storedDateFormat', storedDateFormat);
    console.log('storedTimeFormat', storedTimeFormat);
  }, [storedDateFormat, storedTimeFormat]);

  const onInit = () => {
    //console.log('lightGallery has been initialized');
  };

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

  const columns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Title',
      minWidth: 100,
      flex: 0.26,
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
                <NextLink href={paths.dashboard.myprojects.media.projectDocuments} prefetch={false}>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={2}
                  >
                    <Box sx={{ minWidth: '40px', display: 'flex' }}>
                      <ContentImage
                        src={params.row.img}
                        alt={`${params.row.type} thumbnail`}
                        width={40}
                        height={40}
                        sizePreset='tableThumbnail'
                        style={{ maxHeight: '40px' }}
                        edgeCaseReason='File-type icon SVGs are intentionally served without optimization.'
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
                      <ContentImage
                        src={params.row.img}
                        alt={`${params.row.type} thumbnail`}
                        width={40}
                        height={40}
                        sizePreset='tableThumbnail'
                        style={{ maxHeight: '40px' }}
                        edgeCaseReason='File-type icon SVGs are intentionally served without optimization.'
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
                <LightGallery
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
                          <ContentImage
                            src={params.row.galleryImg}
                            alt={`${params.value} preview`}
                            width={35}
                            height={26}
                            sizePreset='tableThumbnail'
                            style={{ minHeight: '26px' }}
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
                </LightGallery>
              )}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'field',
      headerName: 'Field',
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
                Field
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
      field: 'location',
      headerName: 'Location ID',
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
                Location ID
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
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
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
  const [selectedChip, setSelectedChip] = useState('All'); // State to track the selected chip
  const [rowSelectionModel, setRowSelectionModel] = useState<boolean>(false);

  const [dialogOpen, setdialogOpen] = useState(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [createFolderDrawer, setCreateFolderDrawer] = React.useState(false);
  const [isFolderDialogOpen, setFolderDialogOpen] = React.useState(false);
  const [switchView, setSwitchView] = useState(true);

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

  const filteredData =
    selectedChip === 'All' ? DocRows : DocRows.filter((item) => item.type === selectedChip);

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

  const handleCheckClick = (id: number) => {
    setSelectedGalleryItems((prev) => {
      const newSelection = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      setGalleryViewCheck(newSelection.length > 0);
      return newSelection;
    });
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
                    href={paths.dashboard.myprojects.index}
                    variant="h2"
                  >
                    Projects
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    5G RAN Deployment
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

  return (
    <>
      <Grid container>
        <Grid lg={12}>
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
                  backgroundColor: selectedChip === 'All' ? '#6366F1' : '',
                  color: selectedChip === 'All' ? 'white' : '',
                }}
                onClick={(e) => {
                  handleChipClick('All');
                }}
              />
            )}
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={95}
                height={32}
              />
            ) : (
              <Chip
                label="Documents"
                style={{
                  backgroundColor: selectedChip === 'Document' ? '#6366F1' : '',
                  color: selectedChip === 'Document' ? 'white' : '',
                }}
                onClick={(e) => {
                  handleChipClick('Document');
                }}
              />
            )}
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={85}
                height={32}
              />
            ) : (
              <Chip
                label="Images"
                style={{
                  backgroundColor: selectedChip === 'Image' ? '#6366F1' : '',
                  color: selectedChip === 'Image' ? 'white' : '',
                }}
                onClick={(e) => {
                  handleChipClick('Image');
                }}
              />
            )}
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={75}
                height={32}
              />
            ) : (
              <Chip
                label="Videos"
                style={{
                  backgroundColor: selectedChip === 'Video' ? '#6366F1' : '',
                  color: selectedChip === 'Video' ? 'white' : '',
                }}
                onClick={(e) => {
                  handleChipClick('Video');
                }}
              />
            )}
          </Stack>
        </Grid>
      </Grid>

      <Box pb={2}>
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
              href={paths.dashboard.myprojects.index}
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
              Projects Plan
            </Link>
          </Breadcrumbs>
        )}
      </Box>
      {!switchView ? (
        <Card>
          <div style={{ height: 'calc(100dvh - 216px)' }}>
            <StyledDataGrid
              rows={filteredData}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: any) => setDensity(newDensity)}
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
              getRowClassName={(params: any) => `row--${params.row.type}`}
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
                  showCreateButton: false,
                  buttonText: 'Create Folder',
                  onCreateButtonClick: createFolderDrawerOpen,
                  showCustomMenuButton: false,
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
                  toolbarSwitchView: (
                    <>
                      <Box sx={{ borderRadius: '8px', overflow: 'hidden', display: 'flex' }}>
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
                            <SvgIcon fontSize="small">
                              <FontAwesomeIcon icon={faList} />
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
                            <SvgIcon fontSize="small">
                              <FontAwesomeIcon icon={faGrid} />
                            </SvgIcon>
                          </IconButton>
                        </Box>
                      </Box>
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
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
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
        <Card>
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
                direction={{ xs: 'column', lg: 'row' }}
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
                    Create Folder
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
                    <OutlinedInput
                      sx={{
                        width: '100%',
                        maxWidth: '300px',
                        minWidth: '285px',
                      }}
                      defaultValue=""
                      fullWidth
                      inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
                      onChange={handleSearchChange}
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
                  </Box>
                )}
                {galleryViewCheck && (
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
                    <SvgIcon fontSize="small">
                      <FontAwesomeIcon icon={faGrid} />
                    </SvgIcon>
                  </IconButton>
                </Box>
              </Box>
            </Grid>
          </Grid>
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
                      onLinkClick={data.galleryImg}
                      onCheckClick={() => handleCheckClick(data.id)}
                    />
                  )}
                </>
              ))}
            </Box>
          ) : (
            <Stack
              sx={{
                height: tabletSize ? 'calc(100dvh - 490px)' : 'calc(100dvh - 294px)',
                fontSize: '14px',
              }}
            >
              <CustomNoRowsOverlay />
            </Stack>
          )}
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
        title={'Projects'}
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
                  href={paths.dashboard.myprojects.index}
                  variant="body1"
                >
                  5G RAN Deployment
                </Link>
                <Link
                  color="text.primary"
                  component={RouterLink}
                  href={paths.dashboard.myprojects.index}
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
                  Projects Plan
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
        title={'Projects'}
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
                  href={paths.dashboard.myprojects.index}
                  variant="body1"
                >
                  5G RAN Deployment
                </Link>
                <Link
                  color="text.primary"
                  component={RouterLink}
                  href={paths.dashboard.myprojects.index}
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
                  Projects Plan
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
    </>
  );
};

export default Page;
