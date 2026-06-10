'use client';

import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  OutlinedInput,
  Skeleton,
  Stack,
  SvgIcon,
  Tooltip,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDownToLine, faEllipsisStrokeVertical, faGrid, faList, faMagnifyingGlass, faXmark } from '@fortawesome/pro-light-svg-icons';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import LightGallery from 'lightgallery/react';
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import lgVideo from 'lightgallery/plugins/video';
import React, { useMemo, useRef, useState } from 'react';

import { ErrorBoundary } from 'src/components/error-boundary';
import { FileIcon } from 'src/components/file-icon';
import { ContentImage } from 'src/components/content-image';
import { Scrollbar } from 'src/components/scrollbar';
import { useLocalStorageValue } from 'src/lib/hooks/use-local-storage-value';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { useUI } from 'src/lib/hooks/use-ui';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import GalleryCard from 'src/custom-components/gallery-cards/card-item';
import { dataGridStylesMediaView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { AvatarBackgroundColor, getColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';

import { MockMediaType, mockAssetMediaData } from './mock-data';

import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-thumbnail.css';
import 'lightgallery/css/lg-video.css';
import 'lightgallery/css/lg-zoom.css';

type MediaTypeFilter = 'All' | MockMediaType;

const stringAvatar = (name: string) => {
  const nameParts = name.split(' ');
  if (nameParts.length >= 2) {
    return { children: `${nameParts[0][0]}${nameParts[1][0]}` };
  }
  return { children: name.substring(0, 2).toUpperCase() };
};

const Page = () => {
  const loading = useLoadingDelay(700);
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const storedDateFormat = useLocalStorageValue('dateFormat', 'USA (MM/DD/YYYY)');
  const storedTimeFormat = useLocalStorageValue('timeFormat', 'HH:MM XM');
  const storedGridDensity = useLocalStorageValue('gridDensity', 'standard');

  const [density, setDensity] = useState<GridDensity>((storedGridDensity.toLowerCase() as GridDensity) || 'standard');
  const [switchView, setSwitchView] = useState(true);
  const [selectedChip, setSelectedChip] = useState<MediaTypeFilter>('All');
  const [searchInputValue, setSearchInputValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [rowSelectionModel, setRowSelectionModel] = useState<number[]>([]);
  const [cardAnchorEl, setCardAnchorEl] = useState<null | HTMLElement>(null);
  const [currentMenuItemId, setCurrentMenuItemId] = useState<number | null>(null);
  const [selectedGalleryItems, setSelectedGalleryItems] = useState<number[]>([]);
  const [galleryViewCheck, setGalleryViewCheck] = useState(false);
  const [isAllSelected, setAllSelected] = useState(false);
  const queryRef = useRef<HTMLInputElement | null>(null);
  const lightGallery = useRef<any>(null);

  const transformedMediaData = useMemo(() => {
    return mockAssetMediaData.map((item, index) => ({
      id: index + 1,
      apiId: item.id,
      title: item.fileName,
      type: item.fileTypeDisplay,
      field: item.fieldName,
      uploaded: item.uploadedByName,
      date: new Date(item.createdAt),
      time: new Date(item.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      size: item.formattedSize,
      downloadUrl: item.downloadUrl,
      previewUrl: item.previewUrl,
      extension: item.fileName.split('.').pop()?.toLowerCase(),
      galleryImg: item.fileTypeDisplay === 'Document' ? null : item.previewUrl,
      fileName: item.fileName,
    }));
  }, []);

  const avatarBackgroundColors: AvatarBackgroundColor[] = useMemo(
    () =>
      transformedMediaData.map((row, index) => ({
        id: row.id,
        color: getColorByIndex(index),
        lighterColor: getColorByIndex(index),
      })),
    [transformedMediaData]
  );

  const filteredByType = selectedChip === 'All' ? transformedMediaData : transformedMediaData.filter(item => item.type === selectedChip);
  const filteredData = filteredByType.filter(item => item.title.toLowerCase().includes(searchInputValue.toLowerCase()));
  const cardFilteredItems = filteredByType.filter(item => item.title.toLowerCase().includes(searchTerm.toLowerCase()));

  const mediaTypeCounts = useMemo(() => {
    const counts = { Image: 0, Document: 0, Video: 0 };
    for (const item of transformedMediaData) {
      counts[item.type]++;
    }
    return counts;
  }, [transformedMediaData]);

  const chipStyles = useMemo(
    () => ({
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
    }),
    [selectedChip, theme.palette.primary.contrastText, theme.palette.primary.main]
  );

  const dynamicEl = useMemo(
    () =>
      transformedMediaData
        .filter(item => (item.type === 'Image' || item.type === 'Video') && (item.downloadUrl || item.previewUrl))
        .map(item => ({
          src: item.type === 'Video' ? '' : item.downloadUrl,
          thumb: item.type === 'Video' ? '/assets/icons/icon-mp4.svg' : item.downloadUrl,
          id: item.id,
          apiId: item.apiId,
          fileName: item.title,
          downloadUrl: item.downloadUrl,
          video:
            item.type === 'Video'
              ? {
                  source: [{ src: item.downloadUrl, type: 'video/mp4' }],
                  attributes: { preload: 'none', controls: true } as unknown as HTMLVideoElement,
                  tracks: [] as any[],
                }
              : undefined,
        })),
    [transformedMediaData]
  );

  const getGalleryIndex = (id: number) => dynamicEl.findIndex(el => el.id === id);

  const handleDownloadSingleFile = (fileName: string) => {
    showSnackbar('success', `Mock download started for "${fileName}"`);
  };

  const handleBulkDownload = (selectedIds: number[]) => {
    if (selectedIds.length === 0) {
      showSnackbar('warning', 'No files selected');
      return;
    }
    showSnackbar('success', `Mock bulk download started for ${selectedIds.length} files`);
  };

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    setSelectedRowId(rowId);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    setSelectedRowId(null);
  };

  const openProjectBtn = Boolean(anchorProjectBtn);
  const cardMenuOpen = Boolean(cardAnchorEl);

  const columns: GridColDef[] = [
    {
      field: 'fileName',
      headerName: 'Title',
      minWidth: 100,
      flex: 0.26,
      valueGetter: (_value, row) => row.title,
      renderHeader: () =>
        loading ? (
          <Skeleton animation='wave' variant='rounded' width={150} />
        ) : (
          <Typography variant='subtitle2' fontWeight={600}>
            Title
          </Typography>
        ),
      renderCell: (params: any) =>
        loading ? (
          <Skeleton animation='wave' variant='rounded' width={150} height={40} />
        ) : (
          <Stack alignItems='center' direction='row' spacing={2}>
            <Box sx={{ minWidth: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {params.row.type === 'Document' || !params.row.galleryImg ? (
                <Box sx={{ maxHeight: density !== 'compact' ? '40px' : '30px' }}>
                  <FileIcon extension={params.row.extension} />
                </Box>
              ) : (
                <Stack
                  sx={{
                    backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                    padding: '5px',
                    borderRadius: '5px',
                    width: '45px',
                    height: '30px',
                    justifyContent: 'center',
                  }}
                >
                  <ContentImage src={params.row.galleryImg} alt='Preview' width={35} height={26} sizePreset='tableThumbnail' style={{ minHeight: '26px' }} />
                </Stack>
              )}
            </Box>
            <Box>
              <Typography
                noWrap
                variant='subtitle2'
                sx={{ cursor: params.row.type === 'Image' || params.row.type === 'Video' ? 'pointer' : 'default' }}
                onClick={() => {
                  if (params.row.type === 'Image' || params.row.type === 'Video') {
                    const galleryIndex = getGalleryIndex(params.row.id);
                    if (galleryIndex !== -1) {
                      lightGallery.current?.openGallery(galleryIndex);
                    }
                  }
                }}
              >
                {params.value}
              </Typography>
              {density !== 'compact' && (
                <Typography color='text.secondary' noWrap variant='body2'>
                  {params.row.size}
                </Typography>
              )}
            </Box>
          </Stack>
        ),
    },
    {
      field: 'field',
      headerName: 'Field',
      minWidth: 100,
      flex: 0.2,
      renderHeader: () =>
        loading ? (
          <Skeleton animation='wave' variant='rounded' width={150} />
        ) : (
          <Typography variant='subtitle2' fontWeight={600}>
            Field
          </Typography>
        ),
    },
    {
      field: 'uploaded',
      headerName: 'Uploaded By',
      minWidth: 100,
      flex: 0.2,
      renderHeader: () =>
        loading ? (
          <Skeleton animation='wave' variant='rounded' width={120} />
        ) : (
          <Typography variant='subtitle2' fontWeight={600}>
            Uploaded By
          </Typography>
        ),
      renderCell: (params: any) => (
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
      ),
    },
    {
      field: 'date',
      headerName: 'Upload Date & Time',
      minWidth: 100,
      flex: 0.2,
      renderHeader: () =>
        loading ? (
          <Skeleton animation='wave' variant='rounded' width={150} />
        ) : (
          <Typography variant='subtitle2' fontWeight={600}>
            Upload Date & Time
          </Typography>
        ),
      renderCell: (params: any) => (
        <Box>
          {formatCustomCompleteDate(params.value, storedDateFormat)} - {formatCustomTime(params.row.time, storedTimeFormat)}
        </Box>
      ),
    },
    {
      field: 'Actions',
      filterable: false,
      hideable: false,
      headerName: '',
      sortable: false,
      minWidth: 60,
      flex: 0.1,
      align: 'right',
      renderCell: (params: any) =>
        loading ? (
          <Skeleton animation='wave' variant='rounded' width={30} height={30} />
        ) : (
          <IconButton aria-label='project-menu' sx={{ width: '34px' }} onClick={e => handleProjectBtn(e, params.row.id)}>
            <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
          </IconButton>
        ),
    },
  ];

  return (
    <Box sx={{ px: 2, pb: 2, pt: 2 }}>
      <Stack direction='row' alignItems='center' justifyContent='space-between' mb={2}>
        <Typography variant='h4'>Ticket Media</Typography>
      </Stack>

      <Grid container>
        <Grid lg={12}>
          <Stack direction='row' spacing={1.5} mb={2}>
            <Chip label='All' style={chipStyles.All} onClick={() => setSelectedChip('All')} />
            {mediaTypeCounts.Document > 0 && (
              <Badge badgeContent={mediaTypeCounts.Document} color='primary'>
                <Chip label='Documents' style={chipStyles.Document} onClick={() => setSelectedChip('Document')} />
              </Badge>
            )}
            {mediaTypeCounts.Image > 0 && (
              <Badge badgeContent={mediaTypeCounts.Image} color='primary'>
                <Chip label='Images' style={chipStyles.Image} onClick={() => setSelectedChip('Image')} />
              </Badge>
            )}
            {mediaTypeCounts.Video > 0 && (
              <Badge badgeContent={mediaTypeCounts.Video} color='primary'>
                <Chip label='Videos' style={chipStyles.Video} onClick={() => setSelectedChip('Video')} />
              </Badge>
            )}
          </Stack>
        </Grid>
      </Grid>

      {!switchView ? (
        <Card>
          <div style={{ height: 'calc(100dvh - 176px)' }}>
            <StyledDataGrid
              rows={filteredData}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: any) => setDensity(newDensity)}
              sx={dataGridStylesMediaView}
              checkboxSelection
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              pagination={false}
              hideFooter
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: () => (
                  <CustomNoRowsOverlay text='No files available' description='Files uploaded through the form fields will appear here automatically.' />
                ),
                noResultsOverlay: CustomNoResultOverlay,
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
                  setFilterButtonEl,
                  showCustomMenuButton: false,
                  RowSelectionModel: rowSelectionModel.length > 0,
                  showEllipsisMenuButton: false,
                  showEllipsisButton: false,
                  showDownloadButton: true,
                  onDownloadButtonClick: () => handleBulkDownload(rowSelectionModel),
                  showSearchBar: true,
                  searchValue: searchInputValue,
                  enableRealTimeFiltering: true,
                  onSearchInputChange: setSearchInputValue,
                  toolbarSwitchView: (
                    <Box sx={{ borderRadius: '8px', overflow: 'hidden', display: 'flex' }}>
                      <Box sx={{ backgroundColor: switchView ? 'neutral.300' : 'primary.main', display: 'flex' }}>
                        <Tooltip title='Grid View'>
                          <IconButton sx={{ color: switchView ? 'common.black' : 'common.white', width: '50px' }} onClick={() => setSwitchView(false)}>
                            <SvgIcon fontSize='small'>
                              <FontAwesomeIcon icon={faList} />
                            </SvgIcon>
                          </IconButton>
                        </Tooltip>
                      </Box>
                      <Box sx={{ backgroundColor: switchView ? 'primary.main' : 'neutral.300', display: 'flex' }}>
                        <Tooltip title='Gallery View'>
                          <IconButton
                            sx={{ color: switchView ? 'common.white' : 'common.black', width: '50px' }}
                            onClick={() => {
                              setSwitchView(true);
                              setSelectedGalleryItems([]);
                              setGalleryViewCheck(false);
                            }}
                          >
                            <SvgIcon fontSize='small'>
                              <FontAwesomeIcon icon={faGrid} />
                            </SvgIcon>
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  ),
                },
              }}
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
                setRowSelectionModel(newRowSelectionModel as number[]);
              }}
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
                <Box component='form' onSubmit={(e: React.FormEvent) => e.preventDefault()} sx={{ borderRadius: '8px' }}>
                  <Stack direction='row' alignItems='center' gap={2}>
                    <OutlinedInput
                      sx={{ width: '100%', maxWidth: '300px', minWidth: '285px' }}
                      fullWidth
                      inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
                      onChange={event => setSearchTerm(event.target.value)}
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
                      <Stack direction='row' alignItems='center' gap={2} sx={{ width: '100%' }}>
                        <Button
                          variant='outlined'
                          onClick={() => {
                            const allIds = cardFilteredItems.map(item => item.id);
                            setSelectedGalleryItems(allIds);
                            setAllSelected(true);
                          }}
                        >
                          Select All
                        </Button>
                        <Button
                          variant='outlined'
                          onClick={() => {
                            setSelectedGalleryItems([]);
                            setAllSelected(false);
                          }}
                        >
                          Unselect All
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                </Box>
                {galleryViewCheck && selectedGalleryItems.length > 0 && (
                  <IconButton
                    sx={{ color: theme.palette.mode === 'dark' ? 'common.white' : 'common.black' }}
                    onClick={() => handleBulkDownload(selectedGalleryItems)}
                  >
                    <FontAwesomeIcon icon={faArrowDownToLine} fontSize='18px' />
                  </IconButton>
                )}
              </Stack>
            </Grid>
            <Grid xs={3} md={3} lg={3} xl={3} padding={0} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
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
                    <IconButton sx={{ color: switchView ? 'common.black' : 'common.white', width: '50px' }} onClick={() => setSwitchView(false)}>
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
                    <IconButton sx={{ color: switchView ? 'common.white' : 'common.black', width: '50px' }} onClick={() => setSwitchView(true)}>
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
              autoHide
            >
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)', lg: 'repeat(6, 1fr)' },
                }}
              >
                {cardFilteredItems.map(data => (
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
                    onMenuClick={e => {
                      setCardAnchorEl(e.currentTarget);
                      setCurrentMenuItemId(data.id);
                    }}
                    onImageClick={() => {
                      const galleryIndex = getGalleryIndex(data.id);
                      if (galleryIndex !== -1) {
                        lightGallery.current?.openGallery(galleryIndex);
                      }
                    }}
                    onLinkClick={data.type !== 'Image' && data.type !== 'Video' ? data.downloadUrl : ''}
                    onCheckClick={() => {
                      setGalleryViewCheck(true);
                      setSelectedGalleryItems(prev => {
                        const idx = prev.indexOf(data.id);
                        const next = [...prev];
                        if (idx === -1) next.push(data.id);
                        else next.splice(idx, 1);
                        setAllSelected(next.length === cardFilteredItems.length);
                        return next;
                      });
                    }}
                    selected={selectedGalleryItems.includes(data.id)}
                  />
                ))}
              </Box>
            </Scrollbar>
          ) : (
            <Stack sx={{ height: tabletSize ? 'calc(100dvh - 490px)' : 'calc(100dvh - 294px)', fontSize: '14px' }}>
              {searchTerm || searchInputValue || selectedChip !== 'All' ? (
                <CustomNoResultOverlay />
              ) : (
                <CustomNoRowsOverlay text='No files available' description='Files uploaded through the form fields will appear here automatically.' />
              )}
            </Stack>
          )}
        </Card>
      )}

      <Menu id='project-menu' anchorEl={anchorProjectBtn} open={openProjectBtn} onClose={handleClose} MenuListProps={{ 'aria-labelledby': 'project-menu' }}>
        <MenuItem
          onClick={() => {
            const selectedRow = transformedMediaData.find(row => row.id === selectedRowId);
            handleClose();
            if (selectedRow) {
              handleDownloadSingleFile(selectedRow.fileName);
            }
          }}
        >
          Download
        </MenuItem>
      </Menu>

      <Menu id='card-menu' aria-labelledby='card-menu' anchorEl={cardAnchorEl} open={cardMenuOpen} onClose={() => setCardAnchorEl(null)}>
        <MenuItem
          onClick={() => {
            const item = transformedMediaData.find(m => m.id === currentMenuItemId);
            setCardAnchorEl(null);
            if (item) {
              handleDownloadSingleFile(item.fileName);
            }
          }}
        >
          Download
        </MenuItem>
      </Menu>

      <LightGallery
        onInit={detail => {
          if (detail) {
            lightGallery.current = detail.instance;
          }
        }}
        addClass='lightGallery-Wrapper'
        dynamic={true}
        plugins={[lgZoom, lgThumbnail, lgVideo]}
        dynamicEl={dynamicEl}
        download={true}
      />

      {isAllSelected && <Box sx={{ display: 'none' }} />}
    </Box>
  );
};

const PageWithErrorBoundary = () => (
  <ErrorBoundary>
    <Page />
  </ErrorBoundary>
);

export default PageWithErrorBoundary;
