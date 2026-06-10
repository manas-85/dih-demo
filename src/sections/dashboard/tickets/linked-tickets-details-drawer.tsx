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
import React, { ElementRef, useEffect, useCallback } from 'react';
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
} from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { ContentImage } from 'src/components/content-image';
import {
  GridColDef,
  gridClasses,
  GridToolbarContainer,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
  GridDensity,
} from '@mui/x-data-grid';
import NextLink from 'next/link';
import { getInitials } from 'src/lib/utils/get-initials';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { paths } from 'src/paths';
import {
  dataGridStylesDrawerListView,
  dataGridStylesDrawerMediaView,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  StyledDataGrid,
  formatCustomDate,
  formatCustomCompleteDate,
  formatCustomTime,
  replaceWithAnchorTag,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
// import { DocRows } from 'src/app/dashboard/locations/location-details/documents/location-documents/RowData/media-row-data';
import {DocRows} from 'src/app/dashboard/locations/location-details/[id]/[locationCode]/documents/location-documents/RowData/media-row-data';

import { ActivitySummaryRowsData } from 'src/app/dashboard/locations/table-data/activitylog-summaryView-row-data';
import { SeverityPill } from 'src/components/severity-pill';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import LightGallery from 'lightgallery/react';
// import styles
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

export const LinkedTicketsDetailsDrawer: FC<TaskDetailsDrawerProps> = (props) => {
  const [value, setValue] = React.useState(0);

  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [status, setStatus] = React.useState(); // set status
  const [selectedChip, setSelectedChip] = React.useState('All'); // State to track the selected chip

  const users = [
    { id: 1, name: 'David Taylor', avatar: 'https://example.com/avatar1.jpg' },
    { id: 2, name: 'John Clark', avatar: 'https://example.com/avatar2.jpg' },
    { id: 3, name: 'Alice Johnson', avatar: 'https://example.com/avatar3.jpg' },
    // Add more users as needed
  ];

  const [assigneeCount, setAssigneeCount] = React.useState<any | null>([users[0]]);
  const [collaboratorCount, setCollaboratorCount] = React.useState([]);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [isFilterActive, setFilterActive] = React.useState(true);
  const [drawerColumnsButtonEl, setDrawerColumnsButtonEl] = React.useState<HTMLElement | null>(
    null
  );
  const [drawerFilterButtonEl, setDrawerFilterButtonEl] = React.useState<HTMLButtonElement | null>(
    null
  );

  // Function for status change
  const handleStatusChange = (event: any) => {
    setStatus(event.target.value);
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

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li
      key={key}
      {...props}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor:
              avatarBackgroundColors.find((color) => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography>{option.name}</Typography>
      </Stack>
    </li>
  );
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  const [anchorEditBtn, setAnchorEditBtn] = React.useState<null | HTMLElement>(null);
  const openEditMenu = Boolean(anchorEditBtn);

  const handleClose = () => {
    setAnchorProjectBtn(null);
    setAnchorEditBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const { onClose, open = false } = props;

  const docColumns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Document Title',
      minWidth: 100,
      flex: 0.3,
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
            {params.row.type == 'Folder' && (
              <NextLink href={paths.dashboard.locations.documents.projectDocuments}>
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
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                onClick={() => handleDownloadFile(params.row)}
                sx={{
                  cursor: 'pointer',
                  '&:hover': {
                    '& .MuiTypography-subtitle2': {
                      textDecoration: 'underline',
                    },
                  },
                }}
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
            )}

            {(params.row.type == 'Image' || params.row.type == 'Video') && (
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                onClick={() => handleDownloadFile(params.row)}
                sx={{
                  cursor: 'pointer',
                  '&:hover': {
                    '& .MuiTypography-subtitle2': {
                      textDecoration: 'underline',
                    },
                  },
                }}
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
        </>
      ),
    },
  ];

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const columns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Category',
      minWidth: 80,
      flex: 0.1,
      display: 'flex',
    },
    {
      field: 'action',
      headerName: 'Action',
      minWidth: 140,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => {
        return (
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
        );
      },
    },
    {
      field: 'createdBy',
      headerName: 'Perfomed By',
      minWidth: 80,
      flex: 0.14,
      display: 'flex',
      renderCell: (params: any) => (
        <>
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
        </>
      ),
    },
    {
      field: 'date',
      headerName: 'Date & Time',
      minWidth: 120,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box>
            {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
            {formatCustomTime(params.row.time, storedTimeFormat)}
          </Box>
        </>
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

  const filteredData =
    selectedChip === 'All' ? DocRows : DocRows.filter((item) => item.type === selectedChip);

  // Function to handle chip click
  const handleChipClick = (type: any) => {
    setSelectedChip(type);
  };

  const onInit = () => {
    //console.log('lightGallery has been initialized');
  };

  // Function to download a file
  const handleDownloadFile = useCallback(async (row: any) => {
    try {
      // Skip folders - they shouldn't be downloadable
      if (row.type === 'Folder') {
        return;
      }

      const fileUrl = row.galleryImg || row.img;
      const fileName = row.title || 'download';

      if (!fileUrl) {
        console.error('No file URL available for download');
        return;
      }

      // If it's a relative path (starts with /), create a full URL
      const downloadUrl = fileUrl.startsWith('/') 
        ? `${window.location.origin}${fileUrl}`
        : fileUrl;

      // Create a temporary anchor element and trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  }, []);

  useEffect(() => {
    const initialColors = ActivitySummaryRowsData.map((row, index) => ({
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
        title={'T00186'}
        subTitle={'Preventive Maintenance'}
        contentPadding={0}
        drawerWidth={800}
        actionButton={
          <>
            {/* <Button
              color="primary"
              variant="outlined"
              size="small"
              onClick={onClose}
            >
              Mark Complete
            </Button> */}
            {/* <Tooltip title="View Workorder">
              <IconButton>
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                </SvgIcon>
              </IconButton>
            </Tooltip> */}
            {/* <IconButton>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faClone} />
              </SvgIcon>
            </IconButton> */}
            {/* <Tooltip title="Edit Workorder">
              <IconButton>
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faEdit} />
                </SvgIcon>
              </IconButton>
            </Tooltip> */}
            {/* <IconButton onClick={handleEditClick}>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faEllipsisStrokeVertical} />
              </SvgIcon>
            </IconButton> */}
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
                <Tab
                  label="Comments"
                  {...a11yProps(2)}
                />
                <Tab
                  label="Activity Log"
                  {...a11yProps(3)}
                />
              </Tabs>
            </Box>
            <CustomTabPanel
              value={value}
              index={0}
            >
              <Scrollbar sx={{ maxHeight: 'calc(100dvh - 196px)', overflowX: 'hidden' }}>
                <Table
                  className="editable-tasks-drawer noRowBorders"
                  sx={{
                    minWidth: { xs: 'auto', sm: 700 },
                    '& .MuiTableCell-body': {
                      paddingTop: '11px',
                      paddingBottom: '11px',
                    },
                    '& .MuiTableCell-body:first-child': {
                      width: { xs: '100%', sm: '226px' },
                      color: 'text.secondary',
                    },
                  }}
                  size="small"
                >
                  <TableBody>
                    <TableRow>
                      <TableCell>Project</TableCell>
                      {/* <SeverityPill color="info">request approval</SeverityPill> */}
                      <TableCell colSpan={2}>
                        <Select
                          id="status-select"
                          className="editableDrawerSelect"
                          value={status}
                          onChange={handleStatusChange}
                          defaultValue={10}
                        >
                          <MenuItem value={10}>5G RAN Deployment</MenuItem>
                          <MenuItem value={15}>EV Charge Station Deployment</MenuItem>
                          <MenuItem value={20}>4G Network Deployment</MenuItem>
                          <MenuItem value={30}>Nationwide IoT Rollout</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Workflow</TableCell>
                      <TableCell colSpan={2}>
                        <Select
                          id="status-select"
                          className="editableDrawerSelect"
                          value={status}
                          onChange={handleStatusChange}
                          defaultValue={10}
                        >
                          <MenuItem value={10}>Preventive Maintenance</MenuItem>
                          <MenuItem value={15}>Operational Visit</MenuItem>
                          <MenuItem value={20}>Asset Decommissioning</MenuItem>
                          <MenuItem value={30}>Asset Audit</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Type</TableCell>
                      <TableCell colSpan={2}>
                        <Select
                          id="status-select"
                          className="editableDrawerSelect"
                          value={status}
                          onChange={handleStatusChange}
                          defaultValue={10}
                        >
                          <MenuItem value={5}>Deployment</MenuItem>
                          <MenuItem value={10}>Site Survey</MenuItem>
                          <MenuItem value={15}>Micro Grid Maintenance</MenuItem>
                          <MenuItem value={20}>Acceptance</MenuItem>
                          <MenuItem value={30}>Tower Maintenance</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Status</TableCell>
                      <TableCell colSpan={2}>
                        <Select
                          id="status-select"
                          className="editableDrawerSelect"
                          value={status}
                          onChange={handleStatusChange}
                          defaultValue={10}
                        >
                          <MenuItem value={10}>In Progress</MenuItem>
                          <MenuItem value={20}>Draft</MenuItem>
                          <MenuItem value={30}>Completed</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Created Date</TableCell>
                      <TableCell>
                        <DatePicker
                          label=""
                          className="editableDrawerDate"
                          slotProps={{ textField: { size: 'small' } }}
                          defaultValue={new Date('2024-3-23')}
                        />
                      </TableCell>
                      {/* <TableCell>
                        <Typography
                          variant="caption"
                          color="error"
                        >
                          +1 Days
                        </Typography>

                        <IconButton>
                          <SvgIcon fontSize="small">
                            <FontAwesomeIcon icon={faInfoCircle} />
                          </SvgIcon>
                        </IconButton>
                      </TableCell> */}
                    </TableRow>
                    <TableRow>
                      <TableCell>Planned Date</TableCell>
                      <TableCell>
                        <DatePicker
                          label=""
                          className="editableDrawerDate"
                          slotProps={{ textField: { size: 'small' } }}
                          defaultValue={new Date('2024-3-29')}
                        />
                      </TableCell>
                      {/* <TableCell>
                        <Typography
                          variant="caption"
                          color="error"
                        >
                          +4 Days
                        </Typography>
                      </TableCell> */}
                    </TableRow>
                    <TableRow>
                      <TableCell>Priority</TableCell>
                      <TableCell colSpan={2}>
                        <Select
                          id="status-select"
                          className="editableDrawerSelect"
                          value={status}
                          onChange={handleStatusChange}
                          defaultValue={10}
                        >
                          <MenuItem value={10}>High</MenuItem>
                          <MenuItem value={20}>Medium</MenuItem>
                          <MenuItem value={30}>Low</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Assignee</TableCell>
                      <TableCell colSpan={2}>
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
                                options={users}
                                sx={{ width: '100%' }}
                                getOptionLabel={(user) => user.name}
                                value={assigneeCount}
                                onChange={(event: any, newValue: any | null) => {
                                  setAssigneeCount(newValue);
                                }}
                                //defaultValue={[users[1], users[2]]}
                                isOptionEqualToValue={(option, value) => option.id === value.id}
                                renderOption={renderOption}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    // label="Assignee"
                                  />
                                )}
                                renderTags={(value, getTagProps) => (
                                  <div
                                    style={{ display: 'flex', alignItems: 'center' }}
                                    className="avatarContainer"
                                  >
                                    {assigneeCount.length > 3 ? (
                                      <AvatarGroup max={3}>
                                        {value.map((user, index) => (
                                          <Avatar
                                            key={index}
                                            sx={{
                                              width: 24,
                                              height: 24,
                                              backgroundColor:
                                                avatarBackgroundColors.find(
                                                  (color) => color.id === user.id
                                                )?.color || '#FFFFFF',
                                            }}
                                          >
                                            {generateAvatarInitials(user.name)}
                                          </Avatar>
                                        ))}
                                      </AvatarGroup>
                                    ) : (
                                      value.map((user, index) => (
                                        <>
                                          <Stack
                                            mr={2}
                                            flexDirection={'row'}
                                            alignItems={'center'}
                                          >
                                            <Avatar
                                              key={index}
                                              sx={{
                                                width: 24,
                                                height: 24,
                                                marginRight: '6px !important',
                                                backgroundColor:
                                                  avatarBackgroundColors.find(
                                                    (color) => color.id === user.id
                                                  )?.color || '#FFFFFF',
                                              }}
                                            >
                                              {generateAvatarInitials(user.name)}
                                            </Avatar>
                                            {user.name}
                                          </Stack>
                                        </>
                                      ))
                                    )}
                                  </div>
                                )}
                              />
                            </Typography>
                          </Stack>
                        </Stack>
                      </TableCell>
                    </TableRow>
                    {/* <TableRow>
                      <TableCell>Collaborator(s)</TableCell>
                      <TableCell colSpan={2}>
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
                                multiple
                                className="editableDrawerAutocomplete"
                                options={users}
                                sx={{ width: '100%' }}
                                getOptionLabel={(user) => user.name}
                                //defaultValue={[users[1]]}
                                value={collaboratorCount}
                                onChange={(event: any, newValue: any | null) => {
                                  setCollaboratorCount(newValue);
                                }}
                                isOptionEqualToValue={(option, value) => option.id === value.id}
                                renderOption={renderOption}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    // label="Collaborator"
                                  />
                                )}
                                renderTags={(value, getTagProps) => (
                                  <div
                                    style={{ display: 'flex', alignItems: 'center' }}
                                    className="avatarContainer"
                                  >
                                    {collaboratorCount.length > 1 ? (
                                      <AvatarGroup max={3}>
                                        {value.map((user, index) => (
                                          <Avatar
                                            key={index}
                                            sx={{
                                              width: 24,
                                              height: 24,
                                              marginRight: '0 !important',
                                              backgroundColor:
                                                avatarBackgroundColors.find(
                                                  (color) => color.id === user.id
                                                )?.color || '#FFFFFF',
                                            }}
                                          >
                                            {generateAvatarInitials(user.name)}
                                          </Avatar>
                                        ))}
                                      </AvatarGroup>
                                    ) : (
                                      value.map((user, index) => (
                                        <>
                                          <Avatar
                                            key={index}
                                            sx={{
                                              width: 24,
                                              height: 24,
                                              backgroundColor:
                                                avatarBackgroundColors.find(
                                                  (color) => color.id === user.id
                                                )?.color || '#FFFFFF',
                                            }}
                                          >
                                            {generateAvatarInitials(user.name)}
                                          </Avatar>
                                          {user.name}
                                        </>
                                      ))
                                    )}
                                  </div>
                                )}
                              />
                            </Typography>
                          </Stack>
                        </Stack>
                      </TableCell>
                    </TableRow> */}
                    {/* <TableRow>
                      <TableCell>Attachments</TableCell>
                      <TableCell colSpan={2}>
                        <Button
                          size="small"
                          onClick={(e) => handleChange(e, 1)}
                          startIcon={
                            <SvgIcon>
                              <FontAwesomeIcon icon={faPaperclip} />
                            </SvgIcon>
                          }
                        >
                          5 Documents
                        </Button>
                      </TableCell>
                    </TableRow> */}
                  </TableBody>
                </Table>

                {/* <Table
                  className="editable-tasks-drawer"
                  sx={{
                    minWidth: { xs: 'auto', sm: 700 },
                    mt: 10,
                    '& .MuiTableCell-body': {
                      paddingTop: '11px',
                      paddingBottom: '11px',
                    },
                    '& .MuiTableCell-body:first-child': {
                      width: { xs: '100%', sm: '226px' },
                      color: 'text.secondary',
                    },
                  }}
                  size="small"
                >
                  <TableBody>
                    <TableRow>
                      <TableCell>TMA Vendor</TableCell>
                      <TableCell>
                        <Select
                          id="tmaVendor-select"
                          className="editableDrawerSelect"
                          value={tmaVendor}
                          onChange={handleTMAVendorChange}
                          defaultValue={10}
                        >
                          <MenuItem value={10}>Siddiqui Sons</MenuItem>
                          <MenuItem value={20}>Haris Co</MenuItem>
                          <MenuItem value={30}>Exponent</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>CME Vendor</TableCell>
                      <TableCell>
                        <Select
                          id="cmeVendor-select"
                          value={cmeVendor}
                          className="editableDrawerSelect"
                          onChange={handleCMEVendorChange}
                          defaultValue={10}
                        >
                          <MenuItem value={10}>Siddiqui Sons</MenuItem>
                          <MenuItem value={20}>Haris Co</MenuItem>
                          <MenuItem value={30}>Exponent</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Design Vendor</TableCell>
                      <TableCell>
                        <Select
                          id="designVendor-select"
                          value={designVendor}
                          className="editableDrawerSelect"
                          onChange={handleDesignVendorChange}
                          defaultValue={30}
                        >
                          <MenuItem value={10}>Siddiqui Sons</MenuItem>
                          <MenuItem value={20}>Haris Co</MenuItem>
                          <MenuItem value={30}>Exponent</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Tower Supplier</TableCell>
                      <TableCell>
                        <Select
                          id="towerSupply-select"
                          value={towerSupply}
                          className="editableDrawerSelect"
                          onChange={handleTowerSupplyChange}
                          defaultValue={20}
                        >
                          <MenuItem value={10}>Siddiqui Sons</MenuItem>
                          <MenuItem value={20}>Haris Co</MenuItem>
                          <MenuItem value={30}>Exponent</MenuItem>
                        </Select>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Vendor Location</TableCell>
                      <TableCell>
                        <TextField
                          id="vendorLoc"
                          variant="outlined"
                          className="editableDrawerInput"
                          value={vendorLoc}
                          onChange={handleVendorLocationChange}
                        />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table> */}
              </Scrollbar>
            </CustomTabPanel>
            <CustomTabPanel
              value={value}
              index={1}
            >
              <>
                <Grid container>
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
                          backgroundColor: selectedChip === 'Form Document' ? '#6366F1' : '',
                          color: selectedChip === 'Form Document' ? 'white' : '',
                        }}
                        onClick={(e) => {
                          handleChipClick('Form Document');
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
                <div style={{ height: 'calc(100dvh - 210px)', margin: '0 -16px' }}>
                  <StyledDataGrid
                    rows={filteredData}
                    columns={docColumns}
                    density={density}
                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                    sx={dataGridStylesDrawerMediaView}
                    getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                    disableRowSelectionOnClick
                    disableVirtualization
                    checkboxSelection
                    slots={{
                      toolbar: CustomToolbarDrawer,
                    }}
                    slotProps={{
                      panel: {
                        anchorEl: drawerFilterButtonEl,
                        placement: 'bottom',
                        // ...(isFilterActive === true && {
                        //   placement: 'bottom-end',
                        // }),
                      },
                      toolbar: {
                        setDrawerFilterButtonEl,
                        setFilterActive,
                        showViewButton: true,
                        showCreateButton: false,
                        showColumnsButton: false,
                        showDensitySelector: false,
                        showExportButton: false,
                        showTrashButton: false,
                        showDownloadButton: true,
                        showEllipsisMenuButton: false,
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
                          [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                            {
                              display: 'none',
                            },
                        },
                      },
                    }}
                    // slots={{
                    //   toolbar: () => (
                    //     <CustomToolbarDrawer
                    //       showViewButton={true}
                    //       showCreateButton={false}
                    //       showColumnsButton={false}
                    //       showDensitySelector={false}
                    //       showExportButton={false}
                    //       showTrashButton={false}
                    //       showDownloadButton={true}
                    //       showEllipsisMenuButton={false}
                    //       menuItems={[
                    //         {
                    //           text: 'Download All',
                    //           onClick: () => {
                    //             console.log('Change Region');
                    //             handleClose();
                    //           },
                    //         },
                    //       ]}
                    //       RowSelectionModel={rowSelectionModel}
                    //     />
                    //   ),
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
              </>
            </CustomTabPanel>
            <CustomTabPanel
              value={value}
              index={2}
            >
              <Scrollbar
                sx={{ maxHeight: 'calc(100dvh - 370px)', minHeight: 'calc(100dvh - 370px)' }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: (theme) => theme.palette.grey[500],
                    mb: 3,
                    textTransform: 'uppercase',
                  }}
                >
                  4/5/2024
                </Typography>
                <Stack
                  alignItems="flex-start"
                  direction="row"
                  spacing={2}
                >
                  <Avatar src="">DT</Avatar>
                  <Stack
                    spacing={1}
                    sx={{
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                      borderRadius: 1,
                      flexGrow: 1,
                      p: 2,
                    }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                    >
                      <Link
                        color="text.primary"
                        href="#"
                        variant="subtitle2"
                      >
                        David Taylor
                      </Link>
                      <Box sx={{ flexGrow: 1 }} />
                      <Typography
                        color="text.secondary"
                        variant="caption"
                      >
                        4/5/2024
                      </Typography>
                    </Stack>
                    <Typography variant="body2">
                      As of today, we have completed 75% of the planned site survey tasks.
                    </Typography>
                  </Stack>
                </Stack>
                {/* <Stack
                  alignItems="flex-start"
                  direction="row"
                  spacing={2}
                  mt={2}
                >
                  <Avatar>ES</Avatar>
                  <Stack
                    spacing={1}
                    sx={{
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                      borderRadius: 1,
                      flexGrow: 1,
                      p: 2,
                    }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                    >
                      <Link
                        color="text.primary"
                        href="#"
                        variant="subtitle2"
                      >
                        Eric Scott
                      </Link>
                      <Box sx={{ flexGrow: 1 }} />
                      <Typography
                        color="text.secondary"
                        variant="caption"
                      >
                        2 hours ago
                      </Typography>
                    </Stack>
                    <Typography variant="body2">
                      Hmm, honestly this looks nice but I would change the shadow though
                    </Typography>
                  </Stack>
                </Stack>
                <Stack
                  alignItems="flex-start"
                  direction="row"
                  spacing={2}
                  mt={2}
                >
                  <Avatar src="">VP</Avatar>
                  <Stack
                    spacing={1}
                    sx={{
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                      borderRadius: 1,
                      flexGrow: 1,
                      p: 2,
                    }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                    >
                      <Link
                        color="text.primary"
                        href="#"
                        variant="subtitle2"
                      >
                        Victor Plesoianu
                      </Link>
                      <Box sx={{ flexGrow: 1 }} />
                      <Typography
                        color="text.secondary"
                        variant="caption"
                      >
                        2 hours ago
                      </Typography>
                    </Stack>
                    <Typography variant="body2">
                      Hmm, honestly this looks nice but I would change the shadow though
                    </Typography>
                  </Stack>
                </Stack> */}
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: (theme) => theme.palette.grey[500],
                    my: 3,
                    textTransform: 'uppercase',
                  }}
                >
                  4/3/2024
                </Typography>
                <Stack
                  alignItems="flex-start"
                  direction="row"
                  spacing={2}
                >
                  <Avatar src="">DT</Avatar>
                  <Stack
                    spacing={1}
                    sx={{
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                      borderRadius: 1,
                      flexGrow: 1,
                      p: 2,
                    }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                    >
                      <Link
                        color="text.primary"
                        href="#"
                        variant="subtitle2"
                      >
                        David Taylor
                      </Link>
                      <Box sx={{ flexGrow: 1 }} />
                      <Typography
                        color="text.secondary"
                        variant="caption"
                      >
                        4/3/2024
                      </Typography>
                    </Stack>
                    <Typography variant="body2">
                      Site survery is currently in progress. The initial findings indicate that all
                      installations are adhering to the specified guidelines
                    </Typography>
                  </Stack>
                </Stack>
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: (theme) => theme.palette.grey[500],
                    my: 3,
                    textTransform: 'uppercase',
                  }}
                >
                  3/30/2024
                </Typography>
                <Stack
                  alignItems="flex-start"
                  direction="row"
                  spacing={2}
                >
                  <Avatar src="">DT</Avatar>
                  <Stack
                    spacing={1}
                    sx={{
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                      borderRadius: 1,
                      flexGrow: 1,
                      p: 2,
                    }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                    >
                      <Link
                        color="text.primary"
                        href="#"
                        variant="subtitle2"
                      >
                        David Taylor
                      </Link>
                      <Box sx={{ flexGrow: 1 }} />
                      <Typography
                        color="text.secondary"
                        variant="caption"
                      >
                        3/30/2024
                      </Typography>
                    </Stack>
                    <Typography variant="body2">
                      The status has been updated to &apos;In Progress&apos; following the
                      successful initiation of the site survey.
                    </Typography>
                  </Stack>
                </Stack>
              </Scrollbar>
              <Stack
                alignItems="flex-start"
                direction="row"
                spacing={2}
                mt={3}
              >
                <Avatar
                  src=""
                  sx={{
                    height: 40,
                    width: 40,
                  }}
                >
                  DT
                </Avatar>
                <Stack
                  spacing={3}
                  sx={{ flexGrow: 1 }}
                >
                  <TextField
                    fullWidth
                    multiline
                    placeholder="Type your Comment"
                    rows={3}
                    variant="outlined"
                  />
                  <Stack
                    alignItems="center"
                    direction="row"
                    justifyContent="space-between"
                    spacing={3}
                  >
                    <div>
                      <Button variant="contained">Send</Button>
                    </div>
                  </Stack>
                </Stack>
              </Stack>
            </CustomTabPanel>
            <CustomTabPanel
              value={value}
              index={3}
            >
              <div style={{ height: 'calc(100dvh - 170px)', margin: '0 -16px' }}>
                <StyledDataGrid
                  rows={ActivitySummaryRowsData}
                  columns={columns}
                  density={density}
                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                  sx={dataGridStylesDrawerListView}
                  getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                  disableRowSelectionOnClick
                  disableVirtualization
                  slots={{
                    toolbar: CustomToolbarDrawer,
                  }}
                  slotProps={{
                    panel: {
                      anchorEl: drawerFilterButtonEl,
                      placement: 'bottom',
                      // ...(isFilterActive === true && {
                      //   placement: 'bottom-end',
                      // }),
                    },
                    toolbar: {
                      setDrawerFilterButtonEl,
                      setFilterActive,
                      showViewButton: true,
                      showCreateButton: false,
                      showColumnsButton: false,
                      showFilterButton: false,
                      buttonText: 'Create',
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
                  //     <CustomToolbarDrawer
                  //       showViewButton={true}
                  //       showCreateButton={false}
                  //       showColumnsButton={false}
                  //       buttonText="Create"
                  //     />
                  //   ),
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
                />
              </div>
            </CustomTabPanel>
          </Stack>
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
            maxHeight: 'calc(100dvh - 100px)',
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
              <IconButton
                sx={{
                  color: (theme) =>
                    theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                }}
              >
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faArrowDownToLine} />
                </SvgIcon>
              </IconButton>
              <IconButton
                sx={{
                  color: (theme) =>
                    theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                }}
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
              <Scrollbar sx={{ maxHeight: 'calc(100dvh - 282px)' }}>
                <ContentImage
                  src="/assets/doc-view.jpg"
                  alt="document view"
                  width={1200}
                  height={900}
                  sizePreset='modal'
                  style={{ width: '100%', height: 'auto' }}
                />
              </Scrollbar>
            </Stack>
          </DialogContent>
        </Stack>
      </Dialog>
    </>
  );
};
