import type { FC, useState } from 'react';
import { backdropClasses } from '@mui/material/Backdrop';
import Divider from '@mui/material/Divider';
import Drawer, { drawerClasses } from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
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
import React, { ElementRef, useEffect } from 'react';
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
} from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import {
  GridColDef,
  gridClasses,
  GridToolbarContainer,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
  GridDensity,
} from '@mui/x-data-grid-pro';
import NextLink from 'next/link';
import { getInitials } from 'src/utils/get-initials';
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
  CustomNoRowsOverlay,
  CustomNoMediaOverlay,
  CustomNoDocumentOverlay,
  CustomNoVideoOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import { DocRows } from 'src/app/dashboard/tickets/ticket-details/media/RowData/media-row-data';
import { ActivitySummaryRowsData } from 'src/app/dashboard/locations/table-data/activitylog-summaryView-row-data';
import { SeverityPill } from 'src/components/severity-pill';
import { DatePicker } from '@mui/x-date-pickers';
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
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const DocRows1 = [
  {
    id: 1,
    title: 'Fan Unit test.jpeg',
    galleryImg: '/assets/locationMedia/mediaFolderImages/3.png',
    img: '/assets/icons/icon-jpg.svg',
    type: 'Image',
    uploaded: 'David Taylor',
    field: 'Fan Unit operational test',
    date: new Date('09/16/2024'),
    time: '12:45 PM',
    size: 41,
  },
];

const DocRows2 = [
  {
    id: 1,
    title: 'Fan Unit cleanliness.jpeg',
    galleryImg: '/assets/locationMedia/mediaFolderImages/4.png',
    img: '/assets/locationMedia/mediaFolderImages/4.png',
    type: 'Image',
    uploaded: 'David Taylor',
    field:
      'Check cleanliness of fan unit including the condition of blades. Also check if there is noticeable dust or debris',
    date: new Date('09/16/2024'),
    time: '12:55 PM',
    size: 41,
  },
];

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

interface ChipData {
  key: number;
  label: string;
}

const ListItem = styled('li')(({ theme }) => ({
  margin: theme.spacing(0.5),
}));

export const TaskDetailsDrawer: FC<TaskDetailsDrawerProps> = (props) => {
  const { onClose, open = false, tabValue = 0, currentQuestionIndex = 0 } = props;
  const [value, setValue] = React.useState(0);

  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [status, setStatus] = React.useState(); // set status
  const [tmaVendor, setTMAVendor] = React.useState(); // TMA Vendor
  const [cmeVendor, setCMEVendor] = React.useState(); // CME Vendor
  const [designVendor, setDesignVendor] = React.useState(); // Design Vendor
  const [towerSupply, setTowerSupply] = React.useState(); // Tower Supply
  const [vendorLoc, setVendorLoc] = React.useState('Test110'); // Vendor Location
  const [selectedChip, setSelectedChip] = React.useState('All'); // State to track the selected chip
  const { showSnackbar } = useUI();
    const workflowType = localStorage.getItem('workFlow') || '';
  const [isWorkflowType, setWorkflowType] = React.useState<string>(workflowType);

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

  const [drawerColumnsButtonEl, setDrawerColumnsButtonEl] = React.useState<HTMLElement | null>(
    null
  );
  const [drawerFilterButtonEl, setDrawerFilterButtonEl] = React.useState<HTMLButtonElement | null>(
    null
  );

  // const [chipData, setChipData] = React.useState<readonly ChipData[]>([
  //   { key: 0, label: 'Bent' },
  //   { key: 1, label: 'D-Shaped' },
  // ]);
  const [chipData, setChipData] = React.useState<readonly ChipData[]>([]);
  const [files, setFiles] = React.useState<File[]>([]);
  const [currentIndex, setCurrentIndex] = React.useState(currentQuestionIndex);

  const handleDelete = (chipToDelete: ChipData) => () => {
    setChipData((chips) => chips.filter((chip) => chip.key !== chipToDelete.key));
  };

  // Handle change in Autocomplete selection
  const handleAutoCompleteChange = (event: any, newValue: any) => {
    const updatedChipData = newValue.map((label: any) => tags.find((tag) => tag.label === label));
    setChipData(updatedChipData);
  };

  React.useEffect(() => {
    setValue(tabValue);
  }, [tabValue]);

  const handleVideoIconClick = () => {
    setValue(1); // Switch to the Media tab
    // Additional logic for handling video click
  };

  const handleImageIconClick = () => {
    setValue(1); // Switch to the Media tab
    // Additional logic for handling image click
  };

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

  // Function For TMA Vendor change
  const handleTMAVendorChange = (event: any) => {
    setTMAVendor(event.target.value);
  };

  // Function For CME Vendor change
  const handleCMEVendorChange = (event: any) => {
    setCMEVendor(event.target.value);
  };

  // Function For design Vendor change
  const handleDesignVendorChange = (event: any) => {
    setDesignVendor(event.target.value);
  };

  // Function For Tower supply change
  const handleTowerSupplyChange = (event: any) => {
    setTowerSupply(event.target.value);
  };

  // Function For Vendor location change
  const handleVendorLocationChange = (event: any) => {
    setVendorLoc(event.target.value);
  };

  const handleFilesDrop = React.useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = React.useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = React.useCallback((): void => {
    setFiles([]);
  }, []);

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
        <Typography variant="body2">{option.name}</Typography>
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
  const handleEditClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEditBtn(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    setAnchorEditBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const docColumns: GridColDef[] = [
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
        </>
      ),
    },
    {
      field: 'field',
      headerName: 'Field',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => {
        const maxTextLength = 60; // Define your maximum length for truncating text

        return (
          <>
            {params.value && params.value.length > maxTextLength ? (
              <Tooltip title={params.value}>
                <Typography
                  noWrap
                  variant="body2"
                  color="text.primary"
                  sx={{
                    cursor: 'pointer',
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  }}
                >
                  {`${params.value.substring(0, maxTextLength)}...`}
                </Typography>
              </Tooltip>
            ) : (
              <Typography
                variant="body2"
                color="text.primary"
                sx={{
                  cursor: 'pointer',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                {params.value}
              </Typography>
            )}
          </>
        );
      },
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
                    avatarBackgroundColors.find((color) => color.id === params.row.id + 1)?.color ||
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

  const filteredData1 =
  isWorkflowType === 'Operational Visit' || isWorkflowType === 'Asset Decommissioning'
    ? []
    : selectedChip === 'All'
    ? DocRows1
    : DocRows1.filter((item) => item.type === selectedChip);

  const filteredData2 =
    selectedChip === 'All' ? DocRows2 : DocRows2.filter((item) => item.type === selectedChip);

  // Function to handle chip click
  const handleChipClick = (type: any) => {
    setSelectedChip(type);
  };

  const onInit = () => {
    //console.log('lightGallery has been initialized');
  };



  useEffect(() => {
    if (isWorkflowType === 'Preventive Maintenance') {
      setWorkflowType('Preventive Maintenance');
    } else if (isWorkflowType === 'Corrective Maintenance') {
      setWorkflowType('Corrective Maintenance');
    } else if (isWorkflowType === 'Operational Visit') {
      setWorkflowType('Operational Visit');
    } else if (isWorkflowType === 'Site Assessment') {
      setWorkflowType('Site Assessment');
    } else if (isWorkflowType === 'SAR') {
      setWorkflowType('SAR');
    } else if (isWorkflowType === 'C&I Acceptance') {
      setWorkflowType('C&I Acceptance');
    } else if (isWorkflowType === 'PAC') {
      setWorkflowType('PAC');
    } else if (isWorkflowType === 'Backhaul Troubleshooting') {
      setWorkflowType('Backhaul Troubleshooting');
    } else if (isWorkflowType === 'Site Access Management') {
      setWorkflowType('Site Access Management');
    } else if (isWorkflowType === 'Performance Testing') {
      setWorkflowType('Performance Testing');
    } else if (isWorkflowType === 'Performance Check') {
      setWorkflowType('Performance Check');
    } else if (isWorkflowType === 'Asset Decommissioning') {
      setWorkflowType('Asset Decommissioning');
    } else if (isWorkflowType === 'Asset Audit') {
      setWorkflowType('Asset Audit');
    }

    const initialColors = DocRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, [isWorkflowType]);

  const contentData = [
    {
      title:
        isWorkflowType === 'Preventive Maintenance'
          ? 'Cabinet'
          : isWorkflowType === 'Operational Visit'
          ? 'Trip Details'
          : isWorkflowType === 'Asset Decommissioning'
          ? 'Decommissioning'
          : 'Tickets Detail',
      subTitle:
        isWorkflowType === 'Preventive Maintenance'
          ? 'Fan Unit operational test'
          : isWorkflowType === 'Operational Visit'
          ? 'Trip Start Mileage (KM)'
          : isWorkflowType === 'Asset Decommissioning'
          ? 'Reason for Decommissioning'
          : 'subTitle',
      content: (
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
                className="editable-tasks-drawer noRowBorders"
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
                        defaultValue={
                          isWorkflowType === 'Preventive Maintenance'
                            ? 'Pass'
                            : isWorkflowType === 'Operational Visit'
                            ? '27535'
                            : isWorkflowType === 'Asset Decommissioning'
                            ? 'Non-operational assets'
                            : 'Tickets Detail'
                        }
                        variant="outlined"
                        className="editableDrawerInput"
                        fullWidth
                      />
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
                      <Stack
                        direction="row"
                        gap={2}
                        alignItems="center"
                      >
                        {/* <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                          >
                            <SvgIcon
                              color="primary"
                              fontSize="small"
                              onClick={handleVideoIconClick}
                              sx={{ cursor: 'pointer' }} // Changes the mouse pointer on hover
                            >
                              <FontAwesomeIcon icon={faClapperboardPlay} />
                            </SvgIcon>
                            <Typography
                              variant="subtitle2"
                              color="primary"
                            >
                              1 Video
                            </Typography>
                          </Stack> */}
                        <Stack
                          direction="row"
                          gap={1}
                          alignItems="center"
                          ml={2}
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
                            {isWorkflowType === 'Preventive Maintenance'
                              ? '1 Image'
                              : isWorkflowType === 'Operational Visit'
                              ? 'No Media'
                              : isWorkflowType === 'Asset Decommissioning'
                              ? 'No Media'
                              : 'Tickets Detail'}
                          </Typography>
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  {isWorkflowType !== 'Operational Visit' && (
                    <TableRow>
                      <TableCell>Notes</TableCell>
                      <TableCell>
                        <TextField
                          multiline={true}
                          rows={3}
                          defaultValue={
                            isWorkflowType === 'Preventive Maintenance'
                              ? 'The fan unit is operational. All fans are running smoothly with no unusual noise or vibrations. Temperature and airflow are within normal operating parameters'
                              : isWorkflowType === 'Asset Decommissioning'
                              ? 'N/A'
                              : 'Tickets Detail'
                          }
                          variant="outlined"
                          className="editableDrawerInput"
                          // multiline
                          // rows={2}
                          fullWidth
                        />
                      </TableCell>
                    </TableRow>
                  )}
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
              <div style={{ height: 'calc(100vh - 370px)', margin: '0 -16px' }}>
                <StyledDataGrid
                  rows={filteredData1}
                  columns={docColumns}
                  density={density}
                  onDensityChange={(newDensity) => setDensity(newDensity)}
                  sx={dataGridStylesDrawerMediaView}
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  disableRowSelectionOnClick
                  disableVirtualization
                  hideFooter
                  checkboxSelection
                  slots={{
                    toolbar: CustomToolbarDrawer,
                    noRowsOverlay:
                      selectedChip === 'Video'
                        ? CustomNoVideoOverlay
                        : selectedChip === 'Form Document'
                        ? CustomNoDocumentOverlay
                        : CustomNoMediaOverlay,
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
                      showCreateButton: false,
                      showColumnsButton: false,
                      showDensitySelector: false,
                      showExportButton: true,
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
      ),
    },
    {
      title: 'Cabinet',
      subTitle:
        'Check cleanliness of fan unit including the condition of blades. Also check if there is noticeable dust or debris',
      content: (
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
                className="editable-tasks-drawer noRowBorders"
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
                  {/* <TableRow>
                    <TableCell>Value</TableCell>
                    <TableCell colSpan={2}>
                      <TextField
                        defaultValue={'-'}
                        variant="outlined"
                        className="editableDrawerInput"
                        fullWidth
                      />
                    </TableCell>
                  </TableRow> */}
                  <TableRow>
                    <TableCell>Options Choice</TableCell>
                    <TableCell colSpan={2}>
                      <Select
                        id="status-select"
                        className="editableDrawerSelect"
                        value={status}
                        onChange={handleStatusChange}
                        defaultValue={30}
                      >
                        <MenuItem value={10}>Acceptable</MenuItem>
                        <MenuItem value={20}>Not Acceptable</MenuItem>
                        <MenuItem value={30}>Corrected</MenuItem>
                      </Select>
                    </TableCell>
                  </TableRow>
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
                  </TableRow> */}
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
                        defaultValue={'Dust on fan unit cleaned with blower'}
                        variant="outlined"
                        className="editableDrawerInput"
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
              <div style={{ height: 'calc(100vh - 370px)', margin: '0 -16px' }}>
                <StyledDataGrid
                  rows={filteredData2}
                  columns={docColumns}
                  density={density}
                  onDensityChange={(newDensity) => setDensity(newDensity)}
                  sx={dataGridStylesDrawerMediaView}
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                  disableRowSelectionOnClick
                  disableVirtualization
                  hideFooter
                  checkboxSelection
                  slots={{
                    toolbar: CustomToolbarDrawer,
                    noRowsOverlay:
                      selectedChip === 'Video'
                        ? CustomNoVideoOverlay
                        : selectedChip === 'Form Document'
                        ? CustomNoDocumentOverlay
                        : CustomNoMediaOverlay,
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
                      showCreateButton: false,
                      showColumnsButton: false,
                      showDensitySelector: false,
                      showExportButton: true,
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
      ),
    },
  ];

  const maxSubtitleLength = 60;

  const handleNext = () => {
    setCurrentIndex((prevIndex) => Math.min(prevIndex + 1, contentData.length - 1));
  };

  const handlePrevious = () => {
    setCurrentIndex((prevIndex) => Math.max(prevIndex - 1, 0));
  };

  React.useEffect(() => {
    console.log('currentIndex', currentIndex);
    setCurrentIndex(currentIndex);
  }, [currentIndex]);

  return (
    <>
      {currentIndex === 0 && (
        <CustomDrawer
          isOpen={open} // Replace with your actual open state
          onClose={onClose}
          titleVariant="subtitle2"
          titleColor="text.primary"
          title={contentData[0].title} // Access the title based on the current index
          subTitleVariant="subtitle2"
          subTitleColor="text.secondary"
          subTitle={
            contentData[0].subTitle.length > maxSubtitleLength ? (
              <Tooltip title={contentData[0].subTitle}>
                <Typography
                  noWrap
                  variant="subtitle2"
                  color="text.secondary"
                >
                  {`${contentData[0].subTitle.substring(0, maxSubtitleLength)}...`}
                </Typography>
              </Tooltip>
            ) : (
              <Typography
                variant="subtitle2"
                color="text.secondary"
              >
                {contentData[0].subTitle}
              </Typography>
            )
          }
          contentPadding={0}
          drawerWidth={800}
          actionButton={
            <>
              <Tooltip title="Previous">
                <IconButton
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                >
                  <SvgIcon fontSize="small">
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </SvgIcon>
                </IconButton>
              </Tooltip>
              <Tooltip title="Next">
                <IconButton
                  onClick={handleNext}
                  disabled={currentIndex === contentData.length - 1}
                >
                  <SvgIcon fontSize="small">
                    <FontAwesomeIcon icon={faChevronRight} />
                  </SvgIcon>
                </IconButton>
              </Tooltip>
              <Button
                color="primary"
                variant="outlined"
                size="small"
                onClick={onClose}
              >
                <span>Save</span>
              </Button>
              <IconButton onClick={onClose}>
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faTimes} />
                </SvgIcon>
              </IconButton>
            </>
          }
          content={contentData[0].content} // Access the content based on the current index
        />
      )}
      {currentIndex === 1 && (
        <CustomDrawer
          isOpen={open} // Replace with your actual open state
          onClose={onClose}
          titleVariant="subtitle2"
          titleColor="text.primary"
          title={contentData[1].title} // Access the title based on the current index
          subTitleVariant="subtitle2"
          subTitleColor="text.secondary"
          subTitle={
            contentData[1].subTitle.length > maxSubtitleLength ? (
              <Tooltip title={contentData[1].subTitle}>
                <Typography
                  noWrap
                  variant="subtitle2"
                  color="text.secondary"
                >
                  {`${contentData[1].subTitle.substring(0, maxSubtitleLength)}...`}
                </Typography>
              </Tooltip>
            ) : (
              <Typography
                variant="subtitle2"
                color="text.secondary"
              >
                {contentData[1].subTitle}
              </Typography>
            )
          }
          contentPadding={0}
          drawerWidth={800}
          actionButton={
            <>
              <Tooltip title="Previous">
                <IconButton onClick={handlePrevious}>
                  <SvgIcon fontSize="small">
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </SvgIcon>
                </IconButton>
              </Tooltip>
              <Tooltip title="Next">
                <IconButton
                  onClick={handleNext}
                  disabled={currentIndex === contentData.length - 1}
                >
                  <SvgIcon fontSize="small">
                    <FontAwesomeIcon icon={faChevronRight} />
                  </SvgIcon>
                </IconButton>
              </Tooltip>
              <Button
                color="primary"
                variant="outlined"
                size="small"
                onClick={onClose}
              >
                <span>Save</span>
              </Button>
              <IconButton onClick={onClose}>
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faTimes} />
                </SvgIcon>
              </IconButton>
            </>
          }
          content={contentData[1].content} // Access the content based on the current index
        />
      )}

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
                    onDensityChange={(newDensity) => setDensity(newDensity)}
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
                        showExportButton: true,
                        showTrashButton: false,
                        showDownloadButton: true,
                        showEllipsisMenuButton: false,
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
