import type { FC } from 'react';
import { backdropClasses } from '@mui/material/Backdrop';
import Divider from '@mui/material/Divider';
import Drawer, { drawerClasses } from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import {
  Box,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
  Avatar,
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
  Chip,
} from '@mui/material';
import React, { ElementRef, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowDownToLine,
  faCalendar,
  faCopy,
  faEdit,
  faEllipsisStrokeVertical,
  faExpand,
  faFileExport,
  faInfoCircle,
  faPaperclip,
  faTimes,
  faXmark,
  faArrowUpRightFromSquare,
} from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { SeverityPill } from 'src/components/severity-pill';
import {
  DataGridPro,
  GridColDef,
  gridClasses,
  GridToolbarContainer,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarQuickFilter,
  GridDensity,
} from '@mui/x-data-grid-pro';
import NextLink from 'next/link';
import { getInitials } from 'src/utils/get-initials';
import {
  StyledDataGrid,
  replaceWithAnchorTag,
  formatCustomCompleteDate,
  formatCustomTime,
  stringAvatar,
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import {
  dataGridStylesListView,
  dataGridStylesMediaView,
  dataGridStylesDrawerListView,
  dataGridStylesDrawerMediaView,
  dataGridStylesDrawerFullpage,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import LightGallery from 'lightgallery/react';

import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-thumbnail.css';

// import plugins if you need
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';

interface TaskDetailsDrawerProps {
  onClose?: () => void;
  open?: boolean;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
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

const rows = [
  {
    id: 0,
    title: 'Asset Movement',
    action:
      'Asset Move Request MR00032 destined from AL102E to target location Northeast Warehouse has been created',
    actionLink: '',
    redirectUrl: '#',
    performedBy: 'Eva Wilson',
    date: new Date('4/10/2024'),
    time: '4:50 PM',
  },
  {
    id: 1,
    title: 'Edit',
    action: 'Usage Rate updated: - -> 14',
    actionLink: 'Usage Rate',
    redirectUrl: '#',
    performedBy: 'David Taylor',
    date: new Date('3/25/2024'),
    time: '4:53 PM',
  },
  {
    id: 2,
    title: 'State',
    action: 'Asset activated',
    actionLink: '',
    redirectUrl: '#',
    performedBy: 'David Taylor',
    date: new Date('3/20/2024'),
    time: '12:53 PM',
  },
  {
    id: 3,
    title: 'Edit',
    action: 'Part # image uploaded: BBU.jpeg',
    actionLink: 'Part #',
    redirectUrl: '#',
    performedBy: 'David Taylor',
    date: new Date('3/20/2024'),
    time: '12:50 PM',
  },
  {
    id: 4,
    title: 'Create',
    action: 'Asset Created',
    actionLink: '',
    redirectUrl: '#',
    performedBy: 'Eva Wilson',
    date: new Date('3/20/2024'),
    time: '12:48 PM',
  },
];

const DocRows = [
  {
    id: 0,
    title: 'BBU.jpeg',
    galleryImg: '/assets/locationMedia/mediaFolderImages/20.jpg',
    img: '/assets/icons/icon-jpg.svg',
    type: 'Image',
    uploaded: 'David Taylor',
    size: 41,
  },
  {
    id: 1,
    title: 'BBU Design Specifications.pdf',
    galleryImg: '/assets/locationMedia/mediaFolderDocuments/1.pdf',
    img: '/assets/icons/icon-pdf.svg',
    type: 'Document',
    uploaded: 'David Taylor',
    size: 112,
  },
];

export const AssetsDetailsDrawer: FC<TaskDetailsDrawerProps> = (props) => {
  const [value, setValue] = React.useState(0);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const { onClose, open = false } = props;
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [selectedChip, setSelectedChip] = React.useState('All');
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null
  const filteredData =
    selectedChip === 'All' ? DocRows : DocRows.filter((item) => item.type === selectedChip);

    const [isFilterActive, setFilterActive] = React.useState(true);

    const [drawerColumnsButtonEl, setDrawerColumnsButtonEl] = React.useState<HTMLElement | null>(null);
    const [drawerFilterButtonEl, setDrawerFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  // Function to handle chip click
  const handleChipClick = (type: any) => {
    setSelectedChip(type);
  };

  const onInit = () => {
    //console.log('lightGallery has been initialized');
  };

  const docColumns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Title',
      minWidth: 100,
      flex: 0.26,
      display: 'flex',
      renderHeader: () => {
        return (
          <Typography
            variant="subtitle2"
            fontWeight={600}
          >
            Title
          </Typography>
        );
      },
      renderCell: (params: any) => (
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
            </LightGallery>
          )}
        </Box>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      minWidth: 100,
      flex: 0.16,
      display: 'flex',
      renderHeader: () => {
        return (
          <Typography
            variant="subtitle2"
            fontWeight={600}
          >
            Type
          </Typography>
        );
      },
      renderCell: (params: any) => <>{params.value}</>,
    },
    {
      field: 'uploaded',
      headerName: 'Uploaded By',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <Typography
            variant="subtitle2"
            fontWeight={600}
          >
            Uploaded By
          </Typography>
        );
      },
      renderCell: (params: any) => (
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
      ),
    },
  ];

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const columns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Category',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
    },
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 200,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => {
        return (
          <Tooltip title={params.value}>
            <Box
              sx={{
                '& a': {
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontWeight: '500',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                },
              }}
            >
              {replaceWithAnchorTag(params.value, params.row.actionLink, params.row.redirectUrl)}
            </Box>
          </Tooltip>
        );
      },
    },
    {
      field: 'performedBy',
      headerName: 'Perfomed By',
      minWidth: 140,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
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
      ),
    },
    {
      field: 'date',
      headerName: 'Date & Time',
      minWidth: 160,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <Box>
          {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
          {formatCustomTime(params.row.time, storedTimeFormat)}
        </Box>
      ),
    },
  ];

  const [dialogOpen, setdialogOpen] = React.useState(false);

  const handleClickOpen = () => {
    setdialogOpen(true);
  };

  const handleDialogClose = () => {
    setdialogOpen(false);
  };

  useEffect(() => {
    const initialColors = rows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, []);

  return (
    <>
      <CustomDrawer
        isOpen={open}
        onClose={onClose}
        drawerWidth={800}
        title={'Baseband Unit'}
        subTitle={'BBU-4729'}
        contentPadding={0}
        content={
          <Stack
            spacing={2}
            sx={{ px: 3 }}
          >
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3, mx: '-24px' }}>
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
                <Tab
                  label="Activity Logs"
                  {...a11yProps(2)}
                />
              </Tabs>
            </Box>
            <CustomTabPanel
              value={value}
              index={0}
            >
              <Scrollbar sx={{ maxHeight: 'calc(100vh - 196px)' }}>
                <Table
                  sx={{
                    minWidth: '90%',
                    '& .MuiTableCell-body': {
                      paddingTop: '11px',
                      paddingBottom: '11px',
                    },
                    '& .MuiTableCell-body:first-child': {
                      width: '226px',
                      color: 'text.secondary',
                    },
                  }}
                  size="small"
                >
                  <TableBody>
                    <TableRow>
                      <TableCell>Asset Created</TableCell>
                      <TableCell>
                        {' '}
                        <Stack
                          direction="row"
                          gap={2}
                          sx={{ alignItems: 'center' }}
                        >
                          {' '}
                          <SvgIcon
                            sx={{
                              height: '20px',
                              width: '20px',
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'inherit' : '#6C737F',
                            }}
                          >
                            <FontAwesomeIcon icon={faCalendar} />
                          </SvgIcon>
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 500, fontSize: '14px' }}
                          >
                            3/20/2024 - 12:48 PM
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Last Activated</TableCell>
                      <TableCell>
                        {' '}
                        <Stack
                          direction="row"
                          gap={2}
                          sx={{ alignItems: 'center' }}
                        >
                          {' '}
                          <SvgIcon
                            sx={{
                              height: '20px',
                              width: '20px',
                              color: (theme) =>
                                theme.palette.mode === 'dark' ? 'inherit' : '#6C737F',
                            }}
                          >
                            <FontAwesomeIcon icon={faCalendar} />
                          </SvgIcon>
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 500, fontSize: '14px' }}
                          >
                            3/20/2024 - 12:53 PM
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Last Deactivated</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 500, fontSize: '14px' }}
                        >
                          <Stack
                            direction="row"
                            gap={2}
                            sx={{ alignItems: 'center' }}
                          >
                            {' '}
                            <SvgIcon
                              sx={{
                                height: '20px',
                                width: '20px',
                                color: (theme) =>
                                  theme.palette.mode === 'dark' ? 'inherit' : '#6C737F',
                              }}
                            >
                              <FontAwesomeIcon icon={faCalendar} />
                            </SvgIcon>
                            <Typography
                              variant="caption"
                              sx={{ fontWeight: 500, fontSize: '14px' }}
                            >
                              3/20/2024 - 12:48 PM
                            </Typography>
                          </Stack>
                        </Typography>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Project</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 500, fontSize: '14px' }}
                        >
                          None
                        </Typography>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Location</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 500, fontSize: '14px' }}
                        >
                          AL102E
                        </Typography>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Category</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 500, fontSize: '14px' }}
                        >
                          Base Band Unit
                        </Typography>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Serialized</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 500, fontSize: '14px' }}
                        >
                          Yes
                        </Typography>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Serial #</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 500, fontSize: '14px' }}
                        >
                          SN00023
                        </Typography>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Manufacturer</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 500, fontSize: '14px' }}
                        >
                          Nokia
                        </Typography>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Asset Label(s)</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 500, fontSize: '14px' }}
                        >
                          -
                        </Typography>
                      </TableCell>

                      <TableCell></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Description</TableCell>
                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 500, fontSize: '14px' }}
                        >
                          This asset is a Nokia Baseband Unit, identified by its part number
                          BBU-4729 and serial number SN00023, used for managing signal processing in
                          telecommunication networks
                        </Typography>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Scrollbar>
            </CustomTabPanel>
            <CustomTabPanel
              value={value}
              index={1}
            >
              <Grid
                mt={2}
                container
              >
                <Grid lg={12}>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    mb={2}
                  >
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
                  </Stack>
                </Grid>
              </Grid>
              <div style={{ margin: '0 -24px', height: 'calc(100vh - 230px)' }}>
                <StyledDataGrid
                  rows={filteredData}
                  columns={docColumns}
                  density={density}
                  onDensityChange={(newDensity) => setDensity(newDensity)}
                  sx={dataGridStylesMediaView}
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  disableRowSelectionOnClick
                  disableAggregation
                  disableRowGrouping
                  checkboxSelection
                  slots={{
                    toolbar: CustomToolbarDrawer,
                    noRowsOverlay: CustomNoRowsOverlay,
                    noResultsOverlay: CustomNoResultOverlay,
                  }}
                  slotProps={{
                    panel: {
                      anchorEl: drawerFilterButtonEl,
                      placement: 'bottom',
                    },
                    toolbar: {
                      setDrawerFilterButtonEl,
                      setFilterActive,
                      showCustomMenuButton: false,
                      showEllipsisMenuButton: false,
                      showEllipsisButton: false,
                      showCustomMenuButtonOnClick: false,
                      showTrashButton: false,
                      showColumnsButton: false,
                      showDensitySelector: false,
                      showExportButton: false,
                      showFilterButton: false,
                    },   
                  }}
                  // slots={{
                  //   toolbar: () => (
                  //     <CustomToolbarDrawer
                  //       showCustomMenuButton={false}
                  //       showEllipsisMenuButton={false}
                  //       showEllipsisButton={false}
                  //       showCustomMenuButtonOnClick={false}
                  //       showTrashButton={false}
                  //       showColumnsButton={false}
                  //       showDensitySelector={false}
                  //       showExportButton={false}
                  //       showFilterButton={true}
                  //     />
                  //   ),
                  //   noRowsOverlay: CustomNoRowsOverlay,
                  //   noResultsOverlay: CustomNoResultOverlay,
                  // }}
                  onRowSelectionModelChange={(newRowSelectionModel) => {
                    {
                      newRowSelectionModel.length > 0
                        ? setRowSelectionModel(true)
                        : setRowSelectionModel(false);
                    }
                  }}
                />
              </div>
            </CustomTabPanel>
            <CustomTabPanel
              value={value}
              index={2}
            >
              <div style={{ margin: '0 -24px' }}>
                <StyledDataGrid
                  rows={rows}
                  columns={columns}
                  density={density}
                  onDensityChange={(newDensity) => setDensity(newDensity)}
                  sx={dataGridStylesDrawerListView}
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  disableRowSelectionOnClick
                  disableAggregation
                  disableRowGrouping
                  disableVirtualization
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
                      showCustomMenuButton: false,
                      showEllipsisMenuButton: false,
                      showEllipsisButton: false,
                      showCustomMenuButtonOnClick: false,
                      showTrashButton: false,
                      showColumnsButton: false,
                      showDensitySelector: true,
                      showExportButton: true,
                      showFilterButton: false,
                    },   
                  }}
                  // slots={{
                  //   toolbar: () => (
                  //     <CustomToolbarDrawer
                  //       showCustomMenuButton={false}
                  //       showEllipsisMenuButton={false}
                  //       showEllipsisButton={false}
                  //       showCustomMenuButtonOnClick={false}
                  //       showTrashButton={false}
                  //       showColumnsButton={false}
                  //       showDensitySelector={true}
                  //       showExportButton={true}
                  //       showFilterButton={true}
                  //     />
                  //   ),
                  // }}
                  // slotProps={{
                  //   columnsPanel: {
                  //     sx: {
                  //       /* [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                  //         {
                  //           display: 'none',
                  //         }, */
                  //     },
                  //   },
                  // }}
                />
              </div>
            </CustomTabPanel>
          </Stack>
        }
        actionButton={
          <>
            <Tooltip title="Asset Details">
              <IconButton>
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                </SvgIcon>
              </IconButton>
            </Tooltip>

            {/* <IconButton>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faCopy} />
              </SvgIcon>
            </IconButton> */}
            <Tooltip title="Edit Asset">
              <IconButton>
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faEdit} />
                </SvgIcon>
              </IconButton>
            </Tooltip>
            <IconButton onClick={onClose}>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faTimes} />
              </SvgIcon>
            </IconButton>
          </>
        }
      />
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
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
        <Stack
          alignItems="center"
          gap={2}
          justifyContent="space-between"
          sx={{ margin: 'auto', padding: 3 }}
        >
          <Stack
            gap={2}
            flexDirection="row"
            justifyContent="space-between"
            alignItems="center"
            width="100%"
          >
            <DialogTitle
              id="customized-dialog-title"
              variant="h5"
              textAlign="left"
              padding="0"
              sx={{
                padding: 0,
                maxWidth: { xs: 160, lg: 'none' },
                lineHeight: { xs: 1.3, lg: 1.2 },
              }}
            >
              Devias - Meeting notes Dec 22
            </DialogTitle>
            <Box>
              <IconButton sx={{ color: 'common.black' }}>
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faArrowDownToLine} />
                </SvgIcon>
              </IconButton>
              <IconButton
                sx={{ color: 'common.black' }}
                onClick={handleDialogClose}
              >
                <SvgIcon fontSize="small">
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
                <img
                  src="/assets/doc-view.jpg"
                  alt="document view"
                />
              </Scrollbar>
            </Stack>
          </DialogContent>
        </Stack>
      </Dialog>
    </>
  );
};
