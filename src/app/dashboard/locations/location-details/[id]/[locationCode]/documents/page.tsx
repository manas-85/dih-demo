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
import { useRouter } from 'src/lib/hooks/use-router';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { faArrowDownToLine, faEllipsisStrokeVertical, faTrash, faXmark, faArrowUpFromBracket, faFiles, faFolder } from '@fortawesome/pro-light-svg-icons';
import NextLink from 'next/link';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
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
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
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
import { useParams } from 'next/navigation';
import { locationsApi } from 'src/app/api/locations';
import { Folder } from 'src/types/location-types';
import dayjs from 'dayjs';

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
  const params = useParams();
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

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    setSelectedFolderId(String(rowId)); // Store the selected folder ID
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

  const columns: GridColDef[] = [
    {
      field: 'displayName',
      headerName: 'Title',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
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
              <NextLink href={location.href + '/' + params.row.id}>
                <Stack alignItems='center' direction='row' spacing={2}>
                  <Box sx={{ minWidth: '40px', display: 'flex' }}>
                    <img style={{ maxHeight: density !== 'compact' ? '40px' : '30px' }} src='/assets/icons/icon-folder.svg' alt='Folder Image' />
                  </Box>
                  <div>
                    <Tooltip title={params?.value}>
                      <Typography noWrap variant='subtitle2'>
                        {params?.value}
                      </Typography>
                    </Tooltip>
                    {density !== 'compact' && ( 
                    <Typography color='text.secondary' noWrap variant='body2'>
                      {params?.row?.formattedSize} • {params?.row?.fileCount} items
                    </Typography>
                    )}
                  </div>
                </Stack>
              </NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'folderType',
      headerName: 'Type',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Type
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params?.value}</>,
    },
    {
      field: 'lastUpdatedBy',
      headerName: 'Last Updated By',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Last Updated By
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
      field: 'lastUpdatedAt',
      headerName: 'Last Modified',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Last Modified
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
              {params?.value && dayjs(params.value).isValid() ? dayjs(params.value).format('YYYY-MMM-DD h:mm A') : '--'}{' '}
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
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [dialogOpen, setdialogOpen] = React.useState(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);
  const [openUploadDrawer, setOpenUploadDrawer] = React.useState(false);
  const [createFolderDrawer, setCreateFolderDrawer] = React.useState(false);
  const [folderName, setFolderName] = React.useState('');
  const [selectedFolderIds, setSelectedFolderIds] = React.useState<string[]>([]);
  const [selectedFolderId, setSelectedFolderId] = React.useState<string | null>(null);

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
    setFolderName(''); // Reset folder name when closing
  };

  const [files, setFiles] = React.useState<File[]>([]);

  const handleFilesDrop = React.useCallback((newFiles: File[]): void => {
    setFiles(prevFiles => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = React.useCallback((file: File): void => {
    setFiles(prevFiles => prevFiles.filter(_file => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = React.useCallback((): void => {
    setFiles([]);
  }, []);

  const handleCreateFolder = async () => {
    if (!folderName.trim()) {
      showSnackbar('error', 'Please enter a folder name');
      return;
    }

    try {
      await locationsApi.CreateMediaDirectory(currentLocationId, folderName.trim(), null);
      showSnackbar('success', 'Folder Created Successfully');
      createFolderDrawerClose();

      // Refetch the folder data
      const response = await locationsApi.FetchMediaFolders(currentLocationId);
      if (response.folders) {
        setMediaFolders(response.folders);
      }
    } catch (error) {
      console.error('Error creating folder:', error);
      showSnackbar('error', 'Failed to create folder');
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    try {
      const response = await locationsApi.DeleteDirectoryMedia(currentLocationId, folderId);

      // Check if response has errors
      if (response.errors && response.errors.length > 0) {
        showSnackbar('error', response.errors.join(', '));
        return;
      }

      showSnackbar('success', 'Folder deleted successfully');

      // Refetch the folder data
      const folderResponse = await locationsApi.FetchMediaFolders(currentLocationId);
      if (folderResponse.folders) {
        setMediaFolders(folderResponse.folders);
      }
    } catch (error) {
      console.error('Error deleting folder:', error);
      showSnackbar('error', 'Failed to delete folder');
    }
  };

  const handleDeleteMultipleFolders = async (folderIds: string[]) => {
    try {
      // Delete folders one by one
      for (const folderId of folderIds) {
        const response = await locationsApi.DeleteDirectoryMedia(currentLocationId, folderId);

        // Check if response has errors
        if (response.errors && response.errors.length > 0) {
          showSnackbar('error', response.errors.join(', '));
          return;
        }
      }

      const isPlural = folderIds.length > 1;
      showSnackbar('success', `Selected folder${isPlural ? 's' : ''} deleted successfully`);

      // Refetch the folder data
      const folderResponse = await locationsApi.FetchMediaFolders(currentLocationId);
      if (folderResponse.folders) {
        setMediaFolders(folderResponse.folders);
      }

      // Clear selection
      setSelectedFolderIds([]);
      setRowSelectionModel(false);
    } catch (error) {
      console.error('Error deleting folders:', error);
      const isPlural = folderIds.length > 1;
      showSnackbar('error', `Failed to delete folder${isPlural ? 's' : ''}`);
    }
  };

  // Helper function to generate proper filename
  const generateDownloadFilename = (folderIds: string[], folderNames?: string[]): string => {
    const locationCode = currentLocationCode || 'Unknown';

    if (folderIds.length === 1) {
      // Single folder download
      const folderName = folderNames?.[0] || 'Folder';
      return `${locationCode} ${folderName} Files.zip`;
    } else {
      // Multiple folders download
      return `${locationCode} Multiple Folders Files.zip`;
    }
  };

  // Helper function to trigger download with proper filename
  const triggerDownload = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleClickOpen = () => {
    setdialogOpen(true);
  };

  const handleDialogClose = () => {
    setdialogOpen(false);
    setFolderDialogOpen(false);
  };

  function stringAvatar(name: string) {
    if (!name) {
      return {
        children: '?',
      };
    }

    const nameParts = name.split(' ');
    if (nameParts.length === 1) {
      return {
        children: nameParts[0][0]?.toUpperCase() || '?',
      };
    }

    return {
      children: `${nameParts[0][0]?.toUpperCase() || ''}${nameParts[1][0]?.toUpperCase() || ''}`,
    };
  }

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const [currentLocationId, setCurrentLocationId] = React.useState<string | null>(params?.id as string);
  const [currentLocationCode, setCurrentLocationCode] = React.useState<string | null>(params?.locationCode as string);
  const [mediaFolders, setMediaFolders] = React.useState<Folder[]>([]);
  const [filteredMediaFolders, setFilteredMediaFolders] = React.useState<Folder[]>([]);
  const [searchValue, setSearchValue] = React.useState('');
  const [isLoadingData, setIsLoadingData] = React.useState(false);

  // Determine if pagination should be shown
  const showPagination = mediaFolders?.length >= 100;

  // Fetch media folders data
  useEffect(() => {
    const fetchMediaFolders = async () => {
      if (!currentLocationId) return;

      setIsLoadingData(true);
      try {
        const response = await locationsApi.FetchMediaFolders(currentLocationId);
        if (response.folders) {
          setMediaFolders(response.folders);
          setFilteredMediaFolders(response.folders);
        }
      } catch (error) {
        console.error('Error fetching media folders:', error);
        showSnackbar('error', 'Failed to load media folders');
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchMediaFolders();
  }, [currentLocationId]);

  // Handle client-side search filtering
  const handleSearchFilter = (searchTerm: string) => {
    setSearchValue(searchTerm);

    if (!searchTerm.trim()) {
      setFilteredMediaFolders(mediaFolders);
    } else {
      const lowered = searchTerm.toLowerCase();
      const filtered = mediaFolders.filter(folder => {
        const displayName = (folder as any).displayName?.toString().toLowerCase() || '';
        const folderType = (folder as any).folderType?.toString().toLowerCase() || '';
        const lastUpdatedBy = (folder as any).lastUpdatedBy?.toString().toLowerCase() || '';
        return displayName.includes(lowered) || folderType.includes(lowered) || lastUpdatedBy.includes(lowered);
      });
      setFilteredMediaFolders(filtered);
    }
  };

  // Keep filtered list in sync if base data changes and search is active
  useEffect(() => {
    if (!searchValue.trim()) {
      setFilteredMediaFolders(mediaFolders);
    } else {
      handleSearchFilter(searchValue);
    }
  }, [mediaFolders]);

  useEffect(() => {
    const initialColors = mediaFolders.map((row, index) => ({
      id: row.id as string,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack direction='row' justifyItems='center' alignItems='center' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.locations.index} variant='h2'>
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
                    <Stack direction='row' justifyItems='center' alignItems='center' gap={2}>
                      <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>{params.locationCode}</Typography>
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
      <Card
        sx={{
          marginTop: '16px',
        }}
      >
        <div
          style={{
            height: tabletSize ? 'calc(100vh - 215px)' : 'calc(100vh - 127px)' /* height: 'calc(100vh - 126px)' */,
          }}
        >
          <StyledDataGrid
            rows={filteredMediaFolders}
            columns={columns}
            loading={isLoadingData}
            density={density}
            onDensityChange={newDensity => setDensity(newDensity)}
            sx={dataGridStylesMediaView}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              sorting: { sortModel: [{ field: 'lastUpdatedAt', sort: 'asc' }] },
            }}
            getRowClassName={(params: any) => `row--${params.row.folderType}`}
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
                buttonText: 'Create Folder',
                onCreateButtonClick: createFolderDrawerOpen,
                showCustomMenuButton: true,
                RowSelectionModel: rowSelectionModel,
                showEllipsisMenuButton: false,
                showEllipsisButton: false,
                showFilterButton: true,
                showSearchBar: true,
                searchPlaceholder: 'Search',
                enableRealTimeFiltering: false,
                onSearchSubmit: (value: string) => handleSearchFilter(value),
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
                onDownloadButtonClick: async () => {
                  if (selectedFolderIds.length === 0) {
                    showSnackbar('error', 'Please select folder(s) to download');
                    return;
                  }

                  try {
                    showSnackbar('info', 'Preparing download...');

                    // Get folder names for selected folders
                    const selectedFolderNames = selectedFolderIds.map(folderId => {
                      const folder = mediaFolders.find(f => f.id === folderId);
                      return folder?.displayName || 'Unknown';
                    });

                    // Call the download API with selected folder IDs
                    const folderIdsString = selectedFolderIds.join(',');
                    const response = await locationsApi.LocationMediaDownload(
                      undefined, // no file IDs
                      folderIdsString, // folder IDs
                      currentLocationId as string
                    );

                    // The response should be a blob, trigger download
                    const blob = response as any;

                    // Use filename from API response or generate one
                    const filename = (response as any)?.fileDownloadName || generateDownloadFilename(selectedFolderIds, selectedFolderNames);

                    triggerDownload(blob, filename);

                    showSnackbar('success', `${selectedFolderIds.length === 1 ? 'Folder' : 'Folders'} downloaded successfully.`);
                    setSelectedFolderIds([]);
                  } catch (error) {
                    console.error('Error downloading folders:', error);
                    showSnackbar('error', 'Failed to download folders');
                  }
                },
                onTrashButtonClick: () => {
                  if (selectedFolderIds.length > 0) {
                    setFolderDialogOpen(true);
                  } else {
                    showSnackbar('error', 'Please select folder(s) to delete');
                  }
                },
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
              {
                newRowSelectionModel?.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                setSelectedFolderIds(newRowSelectionModel || []);
              }
            }}
          />
        </div>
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
        <MenuItem
          onClick={async () => {
            handleClose();

            if (!selectedFolderId) {
              showSnackbar('error', 'No folder selected');
              return;
            }

            try {
              showSnackbar('info', 'Preparing folder download...');

              // Get folder name for the selected folder
              const selectedFolder = mediaFolders.find(f => f.id === selectedFolderId);
              const folderName = selectedFolder?.displayName || 'Unknown';

              const response = await locationsApi.LocationMediaDownload(
                undefined, // no file IDs
                selectedFolderId, // folder ID
                currentLocationId as string
              );

              // The response should be a blob, trigger download
              const blob = response as any; // The API returns blob due to responseType: 'blob'

              // Use filename from API response or generate one
              const filename = (response as any)?.fileDownloadName || generateDownloadFilename([selectedFolderId], [folderName]);

              triggerDownload(blob, filename);

              showSnackbar('success', 'Folder downloaded successfully');
            } catch (error) {
              console.error('Error downloading folder:', error);
              showSnackbar('error', 'Failed to download folder');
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
        >
          Delete
        </MenuItem>
      </Menu>
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={'Delete Folder?'}
        content={'Are you sure you want to delete the selected folder?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={async () => {
          if (selectedFolderId) {
            await handleDeleteFolder(selectedFolderId);
            setDialogOpen(false);
            setSelectedFolderId(null);
          }
        }}
      />

      <CustomDialog
        isOpen={isFolderDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={selectedFolderIds.length === 1 ? 'Delete Folder?' : 'Delete Folders?'}
        content={
          selectedFolderIds.length === 1 ? 'Are you sure you want to delete the selected folder?' : 'Are you sure you want to delete the selected folders?'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setFolderDialogOpen(false);
        }}
        Button2={async () => {
          if (selectedFolderIds.length > 0) {
            await handleDeleteMultipleFolders(selectedFolderIds);
            setFolderDialogOpen(false);
          }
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
                <Link color='text.primary' component={RouterLink} href={paths.dashboard.locations.summary.index} variant='body1'>
                  {currentLocationCode}
                </Link>
                <Link
                  color='text.primary'
                  variant='subtitle1'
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
        title={'Locations'}
        subTitle={'Create Folder'}
        drawerWidth={600}
        actionButton={
          <>
            <Button onClick={createFolderDrawerClose} variant='text' sx={{ color: 'inherit' }}>
              Cancel
            </Button>
            <Button onClick={handleCreateFolder} variant='contained' disabled={!folderName.trim()}>
              Create
            </Button>
          </>
        }
        content={
          <>
            <Box pb={2}>
              <Breadcrumbs separator={<NavigateNextIcon fontSize='small' />}>
                <Link color='text.primary' component={RouterLink} href={paths.dashboard.locations.summary.index} variant='body1'>
                  {params?.locationCode}
                </Link>
                <Link
                  color='text.primary'
                  variant='subtitle1'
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
              label='Folder Name'
              name='folderName'
              value={folderName}
              onChange={e => setFolderName(e.target.value)}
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
