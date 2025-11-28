import type { FC, useState } from 'react';
import { backdropClasses } from '@mui/material/Backdrop';
import Divider from '@mui/material/Divider';
import Drawer, { drawerClasses } from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import {
  Box,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
  Avatar,
  AvatarGroup,
  ButtonBase,
  Button,
  Menu,
  MenuItem,
  Link,
  TextField,
  styled,
  Grid,
  Tooltip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  Chip,
  Select,
  Autocomplete,
} from '@mui/material';
import React, { ElementRef, useEffect, useMemo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowDownToLine,
  faCopy,
  faClone,
  faEdit,
  faEllipsisStrokeVertical,
  faExpand,
  faInfoCircle,
  faMagnifyingGlass,
  faPaperclip,
  faTimes,
  faXmark,
  faArrowUpRightFromSquare,
  faClapperboardPlay,
  faImage,
  faChevronLeft,
  faChevronRight,
  faTrash,
  faArrowUpFromBracket,
} from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { GridColDef, GridDensity } from '@mui/x-data-grid';
import NextLink from 'next/link';
import { getInitials } from 'src/lib/utils/get-initials';
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { getAvatarColorForUsername } from '@/lib/utils/avatar-utils';
import { paths } from 'src/paths';
import { formatLastModifiedDate, downloadFileFromDataUrl } from '@/lib/utils/helpers';
import { getProxyImageUrlFromParts } from '@/lib/utils/image-proxy';
import { storageApi } from '@/app/api/storage';
import { dataGridStylesDrawerListView, dataGridStylesDrawerMediaView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  StyledDataGrid,
  formatCustomDate,
  formatCustomCompleteDate,
  formatCustomTime,
  replaceWithAnchorTag,
  CustomNoRowsOverlay,
  CustomNoMediaOverlay,
  CustomNoDocumentOverlay,
  CustomNoVideoOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import { DocRows } from '@/app/dashboard/tickets/ticket-details/[ticketId]/[ticketCode]/media/RowData/media-row-data';
// import { DocRows } from '../../dashboard/tickets/';

import { ActivitySummaryRowsData } from 'src/app/dashboard/locations/table-data/activitylog-summaryView-row-data';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import LightGallery from 'lightgallery/react';
import { useUI } from 'src/lib/hooks/use-ui';
// import styles
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-thumbnail.css';

// import plugins if you need
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';

interface TaskDetailsDrawerProps {
  onClose?: () => void;
  open?: boolean;
  tabValue?: number;
  currentQuestionIndex?: number;
  fieldRow?: any;
  onMediaDelete?: (rowId: string, deletedMediaId: string | number) => void;
  onOpenUploadDrawer?: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div role='tabpanel' hidden={value !== index} id={`simple-tabpanel-${index}`} aria-labelledby={`simple-tab-${index}`} {...other}>
      {value === index && (
        <Box>
          <div>{children}</div>
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

interface ChipData {
  key: number;
  label: string;
}

const ListItem = styled('li')(({ theme }) => ({
  margin: theme.spacing(0.5),
}));

export const TaskDetailsDrawer: FC<TaskDetailsDrawerProps> = props => {
  const { onClose, open = false, tabValue = 0, currentQuestionIndex = 0, fieldRow = null, onMediaDelete, onOpenUploadDrawer } = props;
  const [value, setValue] = React.useState(tabValue);

  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);
  const [selectedChip, setSelectedChip] = React.useState('All'); // State to track the selected chip
  const [actionMenuAnchor, setActionMenuAnchor] = React.useState<null | HTMLElement>(null);
  const [selectedRowForAction, setSelectedRowForAction] = React.useState<any>(null);
  const { showSnackbar } = useUI();

  const users = [
    { id: 1, name: 'Mark Cooper', avatar: 'https://example.com/avatar1.jpg' },
    { id: 2, name: 'John Clark', avatar: 'https://example.com/avatar2.jpg' },
    { id: 3, name: 'Alice Johnson', avatar: 'https://example.com/avatar3.jpg' },
    // Add more users as needed
  ];
  const tags = [
    { key: 0, label: 'Bent' },
    { key: 1, label: 'D-Shaped' },
  ];

  const [assigneeCount, setAssigneeCount] = React.useState<any | null>([users[0]]);
  const [collaboratorCount, setCollaboratorCount] = React.useState([]);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [isFilterActive, setFilterActive] = React.useState(true);

  const [drawerColumnsButtonEl, setDrawerColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [drawerFilterButtonEl, setDrawerFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  // const [chipData, setChipData] = React.useState<readonly ChipData[]>([
  //   { key: 0, label: 'Bent' },
  //   { key: 1, label: 'D-Shaped' },
  // ]);
  const [chipData, setChipData] = React.useState<readonly ChipData[]>([]);
  const [files, setFiles] = React.useState<File[]>([]);

  const handleDelete = (chipToDelete: ChipData) => () => {
    setChipData(chips => chips.filter(chip => chip.key !== chipToDelete.key));
  };

  // Handle change in Autocomplete selection
  const handleAutoCompleteChange = (event: any, newValue: any) => {
    const updatedChipData = newValue.map((label: any) => tags.find(tag => tag.label === label));
    setChipData(updatedChipData);
  };

  React.useEffect(() => {
    // Update tab value when tabValue prop changes or when drawer opens
    setValue(tabValue);
  }, [tabValue, open]);

  const handleVideoIconClick = () => {
    setValue(1); // Switch to the Media tab
    // Additional logic for handling video click
  };

  const handleImageIconClick = () => {
    setValue(1); // Switch to the Media tab
    // Additional logic for handling image click
  };

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any) => {
    const nameParts = name.split(' ');
    return nameParts
      .map((part: any) => {
        if (part.trim()) {
          return part[0].toUpperCase();
        }
        return '';
      })
      .join('');
  };

  const handleFilesDrop = React.useCallback((newFiles: File[]): void => {
    setFiles(prevFiles => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = React.useCallback((file: File): void => {
    setFiles(prevFiles => prevFiles.filter(_file => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = React.useCallback((): void => {
    setFiles([]);
  }, []);

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li key={key} {...props}>
      <Stack direction='row' alignItems='center' spacing={1}>
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor: avatarBackgroundColors.find(color => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography variant='body2'>{option.name}</Typography>
      </Stack>
    </li>
  );
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  function stringAvatar(name: string) {
    if (!name || typeof name !== 'string') {
      return { children: '??' };
    }
    const nameParts = name.split(' ').filter(part => part.trim());
    if (nameParts.length === 0) {
      return { children: '??' };
    }
    if (nameParts.length === 1) {
      return { children: nameParts[0][0]?.toUpperCase() || '?' };
    }
    return {
      children: `${nameParts[0][0]?.toUpperCase() || ''}${nameParts[1][0]?.toUpperCase() || ''}`,
    };
  }

  const [anchorEditBtn, setAnchorEditBtn] = React.useState<null | HTMLElement>(null);
  const openEditMenu = Boolean(anchorEditBtn);
  const handleEditClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEditBtn(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    setAnchorEditBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  // State declarations
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [selectedRowIds, setSelectedRowIds] = React.useState<(string | number)[]>([]);





  const [dialogOpen, setdialogOpen] = React.useState(false);

  const handleClickOpen = () => {
    setdialogOpen(true);
  };

  const handleDialogClose = () => {
    setdialogOpen(false);
  };

  // Get field name from hierarchy (defined before mapMediaToDocRows uses it)
  const fieldName = fieldRow?.hierarchy ? (fieldRow.hierarchy.length === 3 ? fieldRow.hierarchy[2] : fieldRow.hierarchy[1]) : null;
  // For repeatable sections (hierarchy.length === 3), use hierarchy[1] which includes the number (e.g., "Section 1")
  // For non-repeatable sections (hierarchy.length === 2), use hierarchy[0] which is just the section name
  const sectionName = fieldRow?.hierarchy ? (fieldRow.hierarchy.length === 3 ? fieldRow.hierarchy[1] : fieldRow.hierarchy[0]) : null;

  // Map fieldRow.media to DocRows format
  const mapMediaToDocRows = React.useCallback(
    (media: any[]): any[] => {
      if (!Array.isArray(media) || media.length === 0) return [];

      return media.map((item: any, index: number) => {
        // Safely extract properties with defaults
        const fileName = item?.fileName || item?.objectName || `File ${index + 1}`;
        const fileUrl = item?.fileUrl || item?.objectPath || '';
        const objectName = item?.objectName || '';
        const contentType = item?.contentType || '';
        const fileSizeBytes = item?.fileSizeBytes || 0;

        // Determine file type based on contentType or extension
        let type = 'Document';
        let img = '/assets/icons/icon-other.svg';

        if (contentType && typeof contentType === 'string' && contentType.startsWith('image/')) {
          type = 'Image';
          img = '/assets/icons/icon-jpg.svg';
        } else if (contentType && typeof contentType === 'string' && contentType.startsWith('video/')) {
          type = 'Video';
          img = '/assets/icons/icon-mp4.svg';
        } else if (fileName && typeof fileName === 'string') {
          // Determine by extension
          const ext = fileName.split('.').pop()?.toLowerCase() || '';
          if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
            type = 'Image';
            img = '/assets/icons/icon-jpg.svg';
          } else if (['mp4', 'avi', 'mov', 'wmv'].includes(ext)) {
            type = 'Video';
            img = '/assets/icons/icon-mp4.svg';
          } else if (ext === 'pdf') {
            img = '/assets/icons/icon-pdf.svg';
          }
        }

        // Use proxy URL for images/videos to handle authentication
        // If we have objectName, construct the storage path; otherwise use fileUrl directly
        let proxyGalleryImg = '';
        if (objectName) {
          // Construct storage API path from objectName
          proxyGalleryImg = getProxyImageUrlFromParts(`/api/v1/storage/${objectName}`);
        } else if (fileUrl) {
          // Use fileUrl directly (might already be a full URL or path)
          proxyGalleryImg = getProxyImageUrlFromParts(fileUrl);
        }

        return {
          id: item?.mediaFileId || index + 1,
          title: fileName || 'Untitled',
          galleryImg: proxyGalleryImg,
          img,
          type,
          field: fieldName || '',
          uploaded: item?.uploadedBy || 'System',
          date: item?.uploadedAt ? new Date(item.uploadedAt) : new Date(),
          time: item?.uploadedAt ? new Date(item.uploadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : 'N/A',
          size: Math.round(fileSizeBytes / 1024) || 0, // Convert bytes to KB
        };
      });
    },
    [fieldName]
  );

  // Create a stable reference for media array to help useMemo detect changes
  const mediaArray = fieldRow?.media;
  const mediaArrayLength = Array.isArray(mediaArray) ? mediaArray.length : 0;
  const mediaArrayKey =
    Array.isArray(mediaArray) && mediaArray.length > 0 ? mediaArray.map((m: any) => m.mediaFileId || m.objectName || m.fileUrl || '').join(',') : '';

  // State to track deleted media items
  const [deletedMediaIds, setDeletedMediaIds] = React.useState<Set<string | number>>(new Set());

  const fieldMediaRows = useMemo(() => {
    if (!fieldRow || !Array.isArray(fieldRow.media) || fieldRow.media.length === 0) {
      return [];
    }
    try {
      const rows = mapMediaToDocRows(fieldRow.media);
      // Mark items as deleted if they're in the deletedMediaIds set
      return rows.map((row: any) => ({
        ...row,
        isDeleted: deletedMediaIds.has(row.id),
      }));
    } catch (error) {
      console.error('Error mapping media to doc rows:', error);
      return [];
    }
  }, [mediaArrayLength, mediaArrayKey, fieldName, mapMediaToDocRows, deletedMediaIds]);

  const filteredData1 = useMemo(() => {
    // Filter out deleted items from display
    const nonDeletedRows = fieldMediaRows.filter((item: any) => !item.isDeleted);
    return selectedChip === 'All' ? nonDeletedRows : nonDeletedRows.filter(item => item.type === selectedChip);
  }, [fieldMediaRows, selectedChip]);

  // Handler to delete a media item
  const handleDeleteMedia = (itemId: string | number) => {
    setDeletedMediaIds(prev => new Set([...prev, itemId]));
    setActionMenuAnchor(null);
    setSelectedRowForAction(null);
    // Notify parent component about the deletion
    if (onMediaDelete && fieldRow?.id) {
      onMediaDelete(fieldRow.id, itemId);
    }
  };

  // Handler to delete multiple selected media items
  const handleBulkDeleteMedia = () => {
    if (selectedRowIds.length === 0 || !fieldRow?.id) return;
    
    // Delete each selected item
    selectedRowIds.forEach(itemId => {
      setDeletedMediaIds(prev => new Set([...prev, itemId]));
      if (onMediaDelete) {
        onMediaDelete(fieldRow.id, itemId);
      }
    });
    
    // Clear selection
    setSelectedRowIds([]);
    setRowSelectionModel(false);
  };

  // Handler to open action menu
  const handleOpenActionMenu = (event: React.MouseEvent<HTMLElement>, row: any) => {
    event.stopPropagation();
    setActionMenuAnchor(event.currentTarget);
    setSelectedRowForAction(row);
  };

  // Handler to close action menu
  const handleCloseActionMenu = () => {
    setActionMenuAnchor(null);
    setSelectedRowForAction(null);
  };

  // Handler to download a media item
  const handleDownloadMedia = async (row: any) => {
    if (!row) return;

    try {
      // Find the original media item from fieldRow.media to get objectName
      // Row ID is set to mediaFileId || index + 1, so we need to match by mediaFileId first, then by index
      const originalMediaItem = fieldRow?.media?.find((m: any, index: number) => {
        const rowId = m.mediaFileId || index + 1;
        return String(rowId) === String(row.id);
      });

      if (!originalMediaItem) {
        showSnackbar('error', 'File not available for download');
        handleCloseActionMenu();
        return;
      }

      // Get objectName from the original media item
      const objectName = originalMediaItem.objectName;
      if (!objectName) {
        showSnackbar('error', 'File not available for download');
        handleCloseActionMenu();
        return;
      }

      // Download file using storage API
      showSnackbar('info', 'Downloading file...');
      const dataUrl = await storageApi.downloadFile(objectName);
      const fileName = originalMediaItem.fileName || row.title || 'download';
      await downloadFileFromDataUrl(dataUrl, fileName);
      showSnackbar('success', 'File downloaded successfully');
    } catch (error) {
      console.error('Error downloading file:', error);
      showSnackbar('error', 'Failed to download file');
    } finally {
      handleCloseActionMenu();
    }
  };

  // Function to handle chip click
  const handleChipClick = (type: any) => {
    setSelectedChip(type);
  };

  // Create dynamic elements for LightGallery - only images and videos
  const dynamicEl = useMemo(() => {
    return filteredData1
      .filter((item: any) => item.type === 'Image' || item.type === 'Video')
      .map((item: any) => ({
        src: item.galleryImg || '',
        thumb: item.galleryImg || '',
        subHtml: `<h4>${item.title || 'Media'}</h4><p>${item.field || ''}</p>`,
        id: item.id,
      }));
  }, [filteredData1]);

  // LightGallery instance ref
  const lightGallery = React.useRef<any>(null);

  const onInit = (detail: any) => {
    if (detail?.instance) {
      lightGallery.current = detail.instance;
      // Ensure controls are enabled
      const instance = detail.instance;
      if (instance.settings) {
        instance.settings.controls = true;
      }
    }
  };

  // Helper function to get gallery index for a specific item
  const getGalleryIndex = React.useCallback((itemId: string | number) => {
    return dynamicEl.findIndex((el: any) => el.id === itemId);
  }, [dynamicEl]);

  // Function to handle image click and open gallery at correct index
  const handleImageClick = React.useCallback((itemId: string | number) => {
    const galleryIndex = getGalleryIndex(itemId);
    if (galleryIndex !== -1 && lightGallery.current) {
      lightGallery.current.openGallery(galleryIndex);
    }
  }, [getGalleryIndex]);

  // Define docColumns after all handlers are declared
  const docColumns: GridColDef[] = React.useMemo(() => {
    const baseColumns: GridColDef[] = [
      {
        field: 'title',
        headerName: 'Title',
        minWidth: 100,
        flex: 0.2,
        display: 'flex',
        renderCell: (params: any) => (
          <>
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
              {params.row.type == 'Document' && (
                <NextLink href={params.row.galleryImg} target='_blank'>
                  <Stack alignItems='center' direction='row' spacing={2}>
                    <Box sx={{ minWidth: '40px', display: 'flex' }}>
                      <img style={{ maxHeight: '40px' }} src={params.row.img} />
                    </Box>
                    <div>
                      <Tooltip title={params.value}>
                        <Typography noWrap variant='subtitle2'>
                          {params.value}
                        </Typography>
                      </Tooltip>
                      <Typography color='text.secondary' noWrap variant='body2'>
                        {params.row.size} KB
                      </Typography>
                    </div>
                  </Stack>
                </NextLink>
              )}

              {(params.row.type == 'Image' || params.row.type == 'Video') && (
                <Box
                  onClick={() => handleImageClick(params.row.id)}
                  sx={{ cursor: 'pointer' }}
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
                        <img style={{ minHeight: '26px' }} src={params.row.galleryImg} alt='Centered Image' />
                      </Stack>
                    </Box>
                    <div>
                      <Tooltip title={params.value}>
                        <Typography noWrap variant='subtitle2'>
                          {params.value}
                        </Typography>
                      </Tooltip>
                      <Typography color='text.secondary' noWrap variant='body2'>
                        {params.row.size} KB
                      </Typography>
                    </div>
                  </Stack>
                </Box>
              )}
            </Box>
          </>
        ),
      },
      {
        field: 'uploaded',
        headerName: 'Updated By ',
        minWidth: 100,
        flex: 0.2,
        display: 'flex',
        renderCell: (params: any) => (
          <>
            <Box>
              <Stack direction='row' gap={0.5} alignItems='center'>
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                    backgroundColor: getAvatarColorForUsername(params.value || ''),
                  }}
                  {...stringAvatar(params.value)}
                />
                {params.value}
              </Stack>
            </Box>
          </>
        ),
      },
      {
        field: 'date',
        headerName: 'Date & Time',
        minWidth: 150,
        flex: 0.3,
        display: 'flex',
        renderCell: (params: any) => {
          const formattedDate = params.value ? formatLastModifiedDate(params.value) : 'N/A';
          return (
            <>
              <Tooltip title={formattedDate}>
                <Box
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    width: '100%',
                  }}
                >
                  {formattedDate}
                </Box>
              </Tooltip>
            </>
          );
        },
      },
    ];

    // Only add actions column when no rows are selected
    if (!rowSelectionModel) {
      baseColumns.push({
        field: 'actions',
        headerName: '',
        flex: 0.02,
        display: 'flex',
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params: any) => (
          <>
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                visibility: 'hidden',
                '.MuiDataGrid-row:hover &, .MuiDataGrid-row:focus-within &': {
                  visibility: 'visible',
                },
              }}
            >
              <Tooltip title='Actions'>
                <IconButton
                  size='small'
                  onClick={e => handleOpenActionMenu(e, params.row)}
                  sx={{
                    color: 'text.secondary',
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  }}
                >
                  <MoreVertIcon fontSize='small' />
                </IconButton>
              </Tooltip>
            </Box>
          </>
        ),
      });
    }

    return baseColumns;
  }, [rowSelectionModel, handleImageClick, handleOpenActionMenu]);

  useEffect(() => {
    // Set avatar colors based on media rows if available, otherwise use DocRows
    const rowsToUse = fieldMediaRows.length > 0 ? fieldMediaRows : DocRows;
    const initialColors = rowsToUse.map((row: any, index: number) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, [fieldMediaRows]);

  const contentData = useMemo(() => {
    // Ensure fieldRow and media are properly defined
    if (!fieldRow) {
      return [
        {
          title: 'Section',
          subTitle: 'Field',
          content: <Box />,
        },
      ];
    }

    return [
      {
        title: sectionName || 'Section',
        subTitle: fieldName || 'Field',
        content: (
          <Stack spacing={2} sx={{ px: 2 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, mx: '-16px' }}>
              <Tabs value={value} onChange={handleChange} aria-label='basic tabs example'>
                <Tab label='Summary' {...a11yProps(0)} />
                {fieldRow?.hasMediaConfig && <Tab label='Media' {...a11yProps(1)} />}
              </Tabs>
            </Box>
            <CustomTabPanel value={value} index={0}>
              <Scrollbar sx={{ maxHeight: 'calc(100vh - 196px)', overflowX: 'hidden' }}>
                <Table
                  className='editable-tasks-drawer noRowBorders'
                  sx={{
                    minWidth: 700,
                    '& .MuiTableCell-body': {
                      paddingTop: '16px',
                      paddingBottom: '16px',
                    },
                    '& .MuiTableCell-body:first-child': {
                      width: '226px',
                      color: 'text.secondary',
                      padding: '12px !important',
                    },
                  }}
                  size='medium'
                >
                  <TableBody>
                    <TableRow>
                      <TableCell>Value</TableCell>
                      <TableCell colSpan={2}>
                        {fieldRow?.hasValueConfig ? (
                          <Typography variant='body2' color='text.primary'>
                            {fieldRow?.value ? (fieldRow.value === 'N/A' || fieldRow.value === '-' ? '-' : fieldRow.value) : '-'}
                          </Typography>
                        ) : (
                          <Typography variant='body2' color='text.secondary' sx={{ fontStyle: 'italic' }}>
                            Not Configured
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Option Choice</TableCell>
                      <TableCell colSpan={2}>
                        {fieldRow?.hasOptionChoice ? (
                          <Typography variant='body2' color='text.primary'>
                            {fieldRow?.optionChoice && fieldRow.optionChoice !== '-' ? fieldRow.optionChoice : '-'}
                          </Typography>
                        ) : (
                          <Typography variant='body2' color='text.secondary' sx={{ fontStyle: 'italic' }}>
                            Not Configured
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                    {/* <TableRow>
                    <TableCell>Options Choice</TableCell>
                    <TableCell colSpan={2}>
                      <Select
                        id="status-select"
                        className="editableDrawerSelect"
                        value={status}
                        onChange={handleStatusChange}
                        displayEmpty
                        renderValue={(selected) => {
                          if (selected === '') {
                            return <Typography color="textSecondary">-</Typography>;
                          }
                          return selected === 10
                            ? 'Acceptable'
                            : selected === 20
                            ? 'Not Acceptable'
                            : selected === 20
                            ? 'Corrected'
                            : '-';
                        }}
                      >
                        <MenuItem value={10}>Acceptable</MenuItem>
                        <MenuItem value={20}>Not Acceptable</MenuItem>
                        <MenuItem value={30}>Corrected</MenuItem>
                      </Select>
                    </TableCell>
                  </TableRow> */}
                    {/* <TableRow>
                    <TableCell>Tags</TableCell>
                    <TableCell colSpan={1}>
                      <Stack
                        direction="row"
                        gap={2}
                        className="autocompleteStack"
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Typography variant="caption">
                            <Autocomplete
                              className="editableDrawerAutocomplete"
                              multiple
                              options={tags.map((item) => item.label)} // Map to just the label property
                              value={chipData.map((item) => item.label)}
                              // defaultValue={chipData.map((item) => item.label)} // Pre-selected chips
                              onChange={handleAutoCompleteChange}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  fullWidth
                                />
                              )}
                              renderTags={(value, getTagProps) =>
                                value.map((option, index) => {
                                  const { key, ...otherTagProps } = getTagProps({ index }); // Extracting key to avoid duplication
                                  return (
                                    <Chip
                                      key={index} // Using your own key prop
                                      label={
                                        <Typography
                                          variant="caption"
                                          color={'text.secondary'}
                                        >
                                          {option}
                                        </Typography>
                                      }
                                      size="small"
                                      {...otherTagProps} // Passing the remaining props
                                    />
                                  );
                                })
                              }
                            />
                          </Typography>
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow> */}
                    <TableRow>
                      <TableCell>Attachments</TableCell>
                      <TableCell>
                        {fieldRow?.hasMediaConfig ? (
                          <Stack direction='row' gap={2} alignItems='center'>
                            <Stack direction='row' gap={1} alignItems='center' ml={2}>
                              <SvgIcon color='primary' fontSize='small' onClick={handleImageIconClick} sx={{ cursor: 'pointer' }}>
                                <FontAwesomeIcon icon={faImage} />
                              </SvgIcon>
                              <Typography variant='subtitle2' color='primary'>
                                {fieldRow?.media && Array.isArray(fieldRow.media) && fieldRow.media.length > 0
                                  ? `${fieldRow.media.length} ${fieldRow.media.length === 1 ? 'File' : 'Files'}`
                                  : 'No Media'}
                              </Typography>
                            </Stack>
                          </Stack>
                        ) : (
                          <Typography variant='body2' color='text.secondary' sx={{ fontStyle: 'italic' }}>
                            Not Configured
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Notes</TableCell>
                      <TableCell>
                        {fieldRow?.hasNotesConfig ? (
                          <Typography variant='body2' color='text.primary' sx={{ whiteSpace: 'pre-wrap' }}>
                            {fieldRow?.comments || '-'}
                          </Typography>
                        ) : (
                          <Typography variant='body2' color='text.secondary' sx={{ fontStyle: 'italic' }}>
                            Not Configured
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Scrollbar>
            </CustomTabPanel>
            {fieldRow?.hasMediaConfig && (
              <CustomTabPanel value={value} index={1}>
                <>
                  {/* <Stack mb={2}>
                  <FileDropzone
                    accept={{ 'image/*, document/*': [] }}
                    caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
                    files={files}
                    onDrop={handleFilesDrop}
                    onRemove={handleFileRemove}
                    onRemoveAll={handleFilesRemoveAll}
                  />
                </Stack> */}
                  <Grid container>
                    <Grid lg={12}>
                      <Stack direction='row' spacing={1.5} mb={2}>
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
                        <Chip
                          label='Documents'
                          style={{
                            backgroundColor: selectedChip === 'Form Document' ? '#6366F1' : '',
                            color: selectedChip === 'Form Document' ? 'white' : '',
                          }}
                          onClick={e => {
                            handleChipClick('Form Document');
                          }}
                        />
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
                      </Stack>
                    </Grid>
                  </Grid>
                  <div style={{ height: 'calc(100vh - 200px)', margin: '0 -16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <StyledDataGrid
                      rows={filteredData1}
                      columns={docColumns}
                      density={'comfortable'}
                      onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                      sx={dataGridStylesDrawerMediaView}
                      getRowClassName={params => `super-app-theme--${params.row.status}`}
                      disableRowSelectionOnClick
                      disableVirtualization
                      hideFooter
                      checkboxSelection
                      slots={{
                        toolbar: CustomToolbarDrawer,
                        noRowsOverlay:
                          selectedChip === 'Video' ? CustomNoVideoOverlay : selectedChip === 'Form Document' ? CustomNoDocumentOverlay : CustomNoMediaOverlay,
                      }}
                      slotProps={{
                        panel: {
                          anchorEl: drawerFilterButtonEl,
                          placement: 'bottom',
                        },
                        toolbar: {
                          setDrawerFilterButtonEl,
                          setFilterActive,
                          showViewButton: true,
                          showCreateButton: true,
                          buttonText: 'Upload',
                          singleButtonIcon: faArrowUpFromBracket,
                          onCreateButtonClick: () => {
                            if (onOpenUploadDrawer) {
                              onOpenUploadDrawer();
                            }
                          },
                          showColumnsButton: false,
                          showDensitySelector: false,
                          showExportButton: false,
                          showTrashButton: rowSelectionModel,
                          onTrashButtonClick: handleBulkDeleteMedia,
                          showDownloadButton: !rowSelectionModel,
                          showEllipsisMenuButton: !rowSelectionModel,
                          showFilterButton: false,
                          menuItems: [
                            {
                              text: 'Download All',
                              onClick: () => {
                                console.log('Change Region');
                                handleClose();
                              },
                            },
                          ],
                          RowSelectionModel: rowSelectionModel,
                        } as any,
                        columnsPanel: {
                          sx: {
                            [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                              display: 'none',
                            },
                          },
                        },
                      }}
                      onRowSelectionModelChange={newRowSelectionModel => {
                        const selectedIds = newRowSelectionModel as (string | number)[];
                        setSelectedRowIds(selectedIds);
                        setRowSelectionModel(selectedIds.length > 0);
                      }}
                    />
                  </div>
                </>
              </CustomTabPanel>
            )}
          </Stack>
        ),
      },
    ];
  }, [
    sectionName,
    fieldName,
    value,
    fieldRow,
    fieldRow?.media,
    files,
    selectedChip,
    filteredData1,
    density,
    drawerFilterButtonEl,
    rowSelectionModel,
    selectedRowIds,
    handleBulkDeleteMedia,
    handleChange,
    handleImageIconClick,
  ]);

  const maxSubtitleLength = 60;
  const defaultContent = {
    title: 'Section',
    subTitle: 'Field',
    content: <Box />,
  };
  const content = contentData[0] || defaultContent;

  return (
    <>
      <CustomDrawer
        isOpen={open}
        onClose={onClose}
        titleVariant='subtitle2'
        titleColor='text.primary'
        title={content.title}
        subTitleVariant='subtitle2'
        subTitleColor='text.secondary'
        subTitle={
          content.subTitle && content.subTitle.length > maxSubtitleLength ? (
            <Tooltip title={content.subTitle}>
              <Typography noWrap variant='subtitle2' color='text.secondary'>
                {`${content.subTitle.substring(0, maxSubtitleLength)}...`}
              </Typography>
            </Tooltip>
          ) : (
            <Typography variant='subtitle2' color='text.secondary'>
              {content.subTitle}
            </Typography>
          )
        }
        contentPadding={0}
        drawerWidth={800}
        actionButton={
          <IconButton onClick={onClose}>
            <SvgIcon fontSize='small'>
              <FontAwesomeIcon icon={faTimes} />
            </SvgIcon>
          </IconButton>
        }
        content={content.content}
      />

      {/* <CustomDrawer
        isOpen={open}
        onClose={onClose}
        titleVariant={'subtitle2'}
        titleColor={'text.primary'}
        title={'Cabinet'}
        subTitleVariant={'subtitle2'}
        subTitleColor={'text.secondary'}
        subTitle={'Fan Unit operational test'}
        contentPadding={0}
        drawerWidth={800}
        actionButton={
          <>
            <Tooltip title="Previous">
              <IconButton onClick={() => console.log('Chevron Left clicked')}>
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faChevronLeft} />
                </SvgIcon>
              </IconButton>
            </Tooltip>

            <Tooltip title="Next">
              <IconButton onClick={() => console.log('Chevron Right clicked')}>
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faChevronRight} />
                </SvgIcon>
              </IconButton>
            </Tooltip>
            <Button
              color="primary"
              variant="outlined"
              size="small"
              onClick={() => {
                showSnackbar('success', 'Updated Tickets Successfully!', '0');
              }}
            >
              <span onClick={onClose}>Save</span>
            </Button>
            <Menu
              anchorEl={anchorEditBtn}
              open={openEditMenu}
              onClose={() => {
                handleClose();
              }}
            >
              <MenuItem onClick={handleClose}>Edit</MenuItem>
            </Menu>
            <IconButton onClick={onClose}>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faTimes} />
              </SvgIcon>
            </IconButton>
          </>
        }
        content={
          <Stack
            spacing={2}
            sx={{ px: 2 }}
          >
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, mx: '-16px' }}>
              <Tabs
                value={value}
                onChange={handleChange}
                aria-label="basic tabs example"
              >
                <Tab
                  label="Summary"
                  {...a11yProps(0)}
                />
                <Tab
                  label="Media"
                  {...a11yProps(1)}
                />
              </Tabs>
            </Box>
            <CustomTabPanel
              value={value}
              index={0}
            >
              <Scrollbar sx={{ maxHeight: 'calc(100vh - 196px)', overflowX: 'hidden' }}>
                <Table
                  className="editable-tasks-drawer"
                  sx={{
                    minWidth: 700,
                    '& .MuiTableCell-body': {
                      paddingTop: '16px',
                      paddingBottom: '16px',
                    },
                    '& .MuiTableCell-body:first-child': {
                      width: '226px',
                      color: 'text.secondary',
                      padding: '12px !important',
                    },
                  }}
                  size="medium"
                >
                  <TableBody>
                    <TableRow>
                      <TableCell>Value</TableCell>
                      <TableCell colSpan={2}>
                        <TextField
                          defaultValue={'Pass'}
                          variant="outlined"
                          className="editableDrawerInput"
                          fullWidth
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Options Choice</TableCell>
                      <TableCell colSpan={2}>
                        <Select
                          id="status-select"
                          className="editableDrawerSelect"
                          value={status}
                          onChange={handleStatusChange}
                          displayEmpty
                          renderValue={(selected) => {
                            if (selected === '') {
                              return <Typography color="textSecondary">-</Typography>;
                            }
                            return selected === 10
                              ? 'Acceptable'
                              : selected === 20
                              ? 'Not Acceptable'
                              : selected === 20
                              ? 'Corrected'
                              : '-';
                          }}
                        >
                          <MenuItem value={10}>Acceptable</MenuItem>
                          <MenuItem value={20}>Not Acceptable</MenuItem>
                          <MenuItem value={30}>Corrected</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Tags</TableCell>
                      <TableCell colSpan={1}>
                        <Stack
                          direction="row"
                          gap={2}
                          className="autocompleteStack"
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                          >
                            <Typography variant="caption">
                              <Autocomplete
                                className="editableDrawerAutocomplete"
                                multiple
                                options={tags.map((item) => item.label)} // Map to just the label property
                                value={chipData.map((item) => item.label)}
                                // defaultValue={chipData.map((item) => item.label)} // Pre-selected chips
                                onChange={handleAutoCompleteChange}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    //variant="outlined"
                                    fullWidth
                                  />
                                )}
                                renderTags={(value, getTagProps) =>
                                  value.map((option, index) => {
                                    const { key, ...otherTagProps } = getTagProps({ index }); // Extracting key to avoid duplication
                                    return (
                                      <Chip
                                        key={index} // Using your own key prop
                                        label={
                                          <Typography
                                            variant="caption"
                                            color={'text.secondary'}
                                          >
                                            {option}
                                          </Typography>
                                        }
                                        size="small"
                                        {...otherTagProps} // Passing the remaining props
                                      />
                                    );
                                  })
                                }
                              />
                            </Typography>
                          </Stack>
                        </Stack>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Attachments</TableCell>
                      <TableCell>
                        <Stack
                          direction="row"
                          gap={2}
                          alignItems="center"
                        >
                          <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                          >
                            <SvgIcon
                              color="primary"
                              fontSize="small"
                              onClick={handleImageIconClick}
                              sx={{ cursor: 'pointer' }}
                            >
                              <FontAwesomeIcon icon={faImage} />
                            </SvgIcon>
                            <Typography
                              variant="subtitle2"
                              color="primary"
                            >
                              1 Images
                            </Typography>
                          </Stack>
                        </Stack>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Notes</TableCell>
                      <TableCell>
                        <TextField
                          defaultValue={
                            'The fan unit is operational. All fans are running smoothly with no unusual noise or vibrations. Temperature and airflow are within normal operating parameters'
                          }
                          variant="outlined"
                          className="editableDrawerInput"
                          // multiline
                          // rows={2}
                          fullWidth
                        />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Scrollbar>
            </CustomTabPanel>
            <CustomTabPanel
              value={value}
              index={1}
            >
              <>
                <Stack mb={2}>
                  <FileDropzone
                    accept={{ 'image/*, document/*': [] }}
                    caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
                    files={files}
                    onDrop={handleFilesDrop}
                    onRemove={handleFileRemove}
                    onRemoveAll={handleFilesRemoveAll}
                  />
                </Stack>
                <div style={{ height: 'calc(100vh - 210px)', margin: '0 -16px' }}>
                  <StyledDataGrid
                    rows={DocRows}
                    columns={docColumns}
                    density={density}
                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                    sx={dataGridStylesDrawerMediaView}
                    getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                    disableRowSelectionOnClick
                    disableVirtualization
                    hideFooter
                    checkboxSelection
                    slots={{
                      toolbar: CustomToolbarDrawer,
                    }}
                    slotProps={{
                      panel: {
                        anchorEl: drawerFilterButtonEl,
                        placement: 'bottom',
                      },
                      toolbar: {
                        setDrawerFilterButtonEl,
                        setFilterActive,
                        showFilterButton: false,
                        showViewButton: true,
                        showCreateButton: false,
                        showColumnsButton: false,
                        showDensitySelector: false,
                        showExportButton: false,
                        showTrashButton: false,
                        showDownloadButton: true,
                        showEllipsisMenuButton: false,
                        showCustomMenuButton: false,
                        menuItems: [
                          {
                            text: 'Download All',
                            onClick: () => {
                              console.log('Change Region');
                              handleClose();
                            },
                          },
                        ],
                        RowSelectionModel: rowSelectionModel,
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
                    onRowSelectionModelChange={(newRowSelectionModel) => {
                      {
                        newRowSelectionModel.length > 0
                          ? setRowSelectionModel(true)
                          : setRowSelectionModel(false);
                      }
                    }}
                  />
                </div>
              </>
            </CustomTabPanel>
          </Stack>
        }
      /> */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        aria-labelledby='alert-dialog-title'
        aria-describedby='alert-dialog-description'
        sx={{
          margin: 'auto',
          '& .MuiPaper-root': {
            minHeight: '380px',
            maxHeight: 'calc(100vh - 100px)',
            minWidth: '600px',
            maxWidth: 'fit-content',
            borderRadius: '20px',
          },
        }}
      >
        <Stack alignItems='center' gap={2} justifyContent='space-between' sx={{ margin: 'auto', padding: 3 }}>
          <Stack gap={2} flexDirection='row' justifyContent='space-between' alignItems='center' width='100%'>
            <DialogTitle
              id='customized-dialog-title'
              variant='h5'
              textAlign='left'
              padding='0'
              sx={{
                padding: 0,
                maxWidth: { xs: 160, lg: 'none' },
                lineHeight: { xs: 1.3, lg: 1.2 },
              }}
            >
              Devias - Meeting notes Dec 22
            </DialogTitle>
            <Box>
              <IconButton
                sx={{
                  color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                }}
              >
                <SvgIcon fontSize='small'>
                  <FontAwesomeIcon icon={faArrowDownToLine} />
                </SvgIcon>
              </IconButton>
              <IconButton
                sx={{
                  color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
                }}
                onClick={handleDialogClose}
              >
                <SvgIcon fontSize='small'>
                  <FontAwesomeIcon icon={faXmark} />
                </SvgIcon>
              </IconButton>
            </Box>
          </Stack>

          <DialogContent sx={{ padding: 0 }}>
            <Stack
              spacing={1}
              sx={{
                justifyContent: 'center',
              }}
            >
              <Scrollbar sx={{ maxHeight: 'calc(100vh - 282px)' }}>
                <img src='/assets/doc-view.jpg' alt='document view' />
              </Scrollbar>
            </Stack>
          </DialogContent>
        </Stack>
      </Dialog>
      {/* Single LightGallery instance for all images/videos */}
      {dynamicEl.length > 0 && (
        <LightGallery
          onInit={onInit}
          addClass='lightGallery-Wrapper'
          dynamic={true}
          plugins={[lgZoom, lgThumbnail]}
          dynamicEl={dynamicEl}
          controls={true}
          enableDrag={true}
          enableSwipe={true}
        />
      )}
      {/* Action Menu for media items */}
      <Menu
        anchorEl={actionMenuAnchor}
        open={Boolean(actionMenuAnchor)}
        onClose={handleCloseActionMenu}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem
          onClick={() => {
            if (selectedRowForAction) {
              handleDownloadMedia(selectedRowForAction);
            }
          }}
        >
          <Stack direction='row' alignItems='center' spacing={1}>
            <SvgIcon fontSize='small'>
              <FontAwesomeIcon icon={faArrowDownToLine} />
            </SvgIcon>
            <Typography variant='body2'>Download</Typography>
          </Stack>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (selectedRowForAction) {
              handleDeleteMedia(selectedRowForAction.id);
            }
          }}
          sx={{
            color: 'error.main',
            '&:hover': {
              backgroundColor: 'error.lighter',
            },
          }}
        >
          <Stack direction='row' alignItems='center' spacing={1}>
            <SvgIcon fontSize='small'>
              <FontAwesomeIcon icon={faTrash} />
            </SvgIcon>
            <Typography variant='body2'>Delete</Typography>
          </Stack>
        </MenuItem>
      </Menu>
    </>
  );
};
