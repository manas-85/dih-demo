'use client';

import {
  Box,
  Card,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  styled,
  Menu,
  Tooltip,
  Typography,
  TextField,
  Avatar,
  Drawer,
  DialogActions,
  Skeleton,
  Button,
} from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { yellow } from '@mui/material/colors';
import React, { ElementRef, useEffect } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { useRouter } from 'src/hooks/use-router';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  faArrowDownToLine,
  faEllipsisStrokeVertical,
  faTrash,
  faXmark,
  faArrowUpFromBracket,
  faFiles,
  faFolder,
} from '@fortawesome/pro-light-svg-icons';
import NextLink from 'next/link';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import LightGallery from 'lightgallery/react';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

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
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';

const rows = [
  {
    id: 0,
    title: 'Projects',
    img: '/assets/icons/icon-folder.svg',
    type: 'Folder',
    uploaded: 'David Taylor',
    date: new Date('05/23/2023'),
    time: '06:12 PM',
    items: 12,
    size: 1.8,
  },
  {
    id: 1,
    title: 'Location',
    img: '/assets/icons/icon-folder.svg',
    type: 'Folder',
    uploaded: 'Olivia Thomas',
    date: new Date('10/23/2023'),
    time: '04:48 PM',
    items: 12,
    size: 2.6,
  },
];

const Page = () => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isFolderDialogOpen, setFolderDialogOpen] = React.useState(false);
  const { showSnackbar } = useUI();
  const onInit = () => {
    console.log('lightGallery has been initialized');
  };

  const anchorOptions = React.useRef<ElementRef<'button'>>(null);
  const [openOptions, setOpenOptions] = React.useState(false);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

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
                <NextLink
                  href={
                    params.row.id === 0
                      ? paths.dashboard.locations.documents.projectDocuments
                      : paths.dashboard.locations.documents.locationDocuments
                  }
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
                        {params.row.size} MB • {params.row.items} items
                      </Typography>
                    </div>
                  </Stack>
                </NextLink>
              )}

              {params.row.type == 'Form Document' && (
                <NextLink
                  href={''}
                  onClick={handleClickOpen}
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
                  </a>
                </LightGallery>
              )}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'uploaded',
      headerName: 'Last Updated By',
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
                Last Updated By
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
      headerName: 'Last Modified',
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
                Last Modified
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
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [dialogOpen, setdialogOpen] = React.useState(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [openUploadDrawer, setOpenUploadDrawer] = React.useState(false);
  const [createFolderDrawer, setCreateFolderDrawer] = React.useState(false);

  const uploadDrawerOpen = () => {
    setOpenUploadDrawer(true);
  };
  const uploadDrawerClose = () => {
    setOpenUploadDrawer(false);
  };

  const createFolderDrawerOpen = () => {
    setCreateFolderDrawer(true);
  };
  const createFolderDrawerClose = () => {
    setCreateFolderDrawer(false);
  };

  const [files, setFiles] = React.useState<File[]>([]);

  const handleFilesDrop = React.useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = React.useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = React.useCallback((): void => {
    setFiles([]);
  }, []);

  const handleClickOpen = () => {
    setdialogOpen(true);
  };

  const handleDialogClose = () => {
    setdialogOpen(false);
    setFolderDialogOpen(false);
  };

  const clickedChip = document.querySelectorAll('.MuiChip-filled');

  const availableRows = document.querySelectorAll('.MuiDataGrid-row');

  const handleChipClick = (event: any) => {
    clickedChip.forEach((chip) => {
      chip.removeAttribute('style');
    });

    const selectedChip = event.currentTarget.children[0].innerHTML;

    event.currentTarget.setAttribute('style', 'background-color: #6366F1; color: white;');

    if (selectedChip == 'Images') {
      availableRows.forEach((row) => {
        row.removeAttribute('style');
        if (!(row.classList.contains('row--Image') || row.classList.contains('row--Folder')))
          row.setAttribute('style', 'display: none;');
      });
    }

    if (selectedChip == 'Videos') {
      availableRows.forEach((row) => {
        row.removeAttribute('style');
        if (!(row.classList.contains('row--Video') || row.classList.contains('row--Folder')))
          row.setAttribute('style', 'display: none;');
      });
    }

    if (selectedChip == 'Documents') {
      availableRows.forEach((row) => {
        row.removeAttribute('style');
        if (!(row.classList.contains('row--Form') || row.classList.contains('row--Folder')))
          row.setAttribute('style', 'display: none;');
      });
    }

    if (selectedChip == 'All') {
      availableRows.forEach((row) => {
        row.removeAttribute('style');
      });
    }
  };

  function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  useEffect(() => {
    const initialColors = rows.map((row, index) => ({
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
                justifyItems="center"
                alignItems="center"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.index}
                    variant="h2"
                  >
                    Locations
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyItems="center"
                      alignItems="center"
                      gap={2}
                    >
                      <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>FL04A</Typography>
                    </Stack>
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
      {/* <Stack
        direction="row"
        spacing={1.5}
        mb={2}
      >
        <Chip
          label="All"
          style={{ backgroundColor: '#6366F1', color: 'white' }}
          onClick={(e) => {
            handleChipClick(e);
          }}
        />
        <Chip
          label="Documents"
          onClick={(e) => {
            handleChipClick(e);
          }}
        />
        <Chip
          label="Images"
          onClick={(e) => {
            handleChipClick(e);
          }}
        />
        <Chip
          label="Videos"
          onClick={(e) => {
            handleChipClick(e);
          }}
        />
      </Stack> */}
      <Card
        sx={{
          marginTop: '16px',
        }}
      >
        <div
          style={{
            height: tabletSize
              ? 'calc(100vh - 215px)'
              : 'calc(100vh - 127px)' /* height: 'calc(100vh - 126px)' */,
          }}
        >
          <StyledDataGrid
            rows={rows}
            columns={columns}
            density={density}
            onDensityChange={(newDensity) => setDensity(newDensity)}
            sx={dataGridStylesMediaView}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              sorting: { sortModel: [{ field: 'date', sort: 'asc' }] },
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
                showCreateButton: true,
                buttonText: 'Create Folder',
                onCreateButtonClick: createFolderDrawerOpen,
                showCustomMenuButton: true,
                RowSelectionModel: rowSelectionModel,
                showEllipsisMenuButton: false,
                showEllipsisButton: false,
                showFilterButton: false,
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
                  showSnackbar('success', 'The selected folder(s) downloaded successfully.');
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
            //         showSnackbar('success', 'The selected folder(s) downloaded successfully.');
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
            showSnackbar('success', 'The selected folder downloaded successfully.');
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
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Folder?'}
        content={'Are you sure you want to delete the selected folder?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'The selected folder deleted successfully.');
          setDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isFolderDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Folder?'}
        content={'Are you sure you want to delete the selected folder(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setFolderDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'The selected folder(s) deleted successfully.');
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
                  variant="subtitle1"
                  sx={{
                    textDecoration: 'none !important',
                  }}
                >
                  Media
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
                  variant="subtitle1"
                  sx={{
                    textDecoration: 'none !important',
                  }}
                >
                  Media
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
