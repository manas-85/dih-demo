import type { FC } from 'react';
import { backdropClasses } from '@mui/material/Backdrop';
import Divider from '@mui/material/Divider';
import Drawer, { drawerClasses } from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { RouterLink } from 'src/components/router-link';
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
  Card,
  MenuItem,
  LinearProgress,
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
  faBoxArchive,
  faLocationDot,
  faArrowUpRightFromSquare,
} from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import {
  GridColDef,
  gridClasses,
  GridToolbarContainer,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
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
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import { DocRows } from 'src/app/dashboard/locations/location-details/documents/location-documents/RowData/media-row-data';
import { ActivitySummaryRowsData } from 'src/app/dashboard/locations/table-data/activitylog-summaryView-row-data';
import { SeverityPill } from 'src/components/severity-pill';
import { DatePicker } from '@mui/x-date-pickers';

interface ProjectDetailsDrawerProps {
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

const ProjectInformation = [
  {
    id: 0,
    title: 'Project Name',
    credential: '5G RAN Deployment',
  },
  {
    id: 1,
    title: 'Type',
    credential: 'Deployment',
  },
  {
    id: 2,
    title: 'Project Plan',
    credential: '5G Deployment',
  },
  {
    id: 3,
    title: 'Project Owner',
    credential: 'David Taylor',
  },
  {
    id: 4,
    title: 'Start Date',
    credential: '5/22/2024',
  },
  {
    id: 5,
    title: 'End Date',
    credential: '12/31/2024',
  },
  {
    id: 6,
    title: 'Technology',
    credential: '5G',
  },
  {
    id: 7,
    title: 'Status',
    credential: 'In Progress',
  },
  {
    id: 8,
    title: 'Description',
    credential:
      'Seamlessly deploy 5G Radio Access Network infrastructure with comprehensive project management solution',
  },
];

export const ProjectDetailsDrawer: FC<ProjectDetailsDrawerProps> = (props) => {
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

  const users = [
    { id: 1, name: 'Adam Berg', avatar: 'https://example.com/avatar1.jpg' },
    { id: 2, name: 'John Clark', avatar: 'https://example.com/avatar2.jpg' },
    { id: 3, name: 'Alice Johnson', avatar: 'https://example.com/avatar3.jpg' },
    // Add more users as needed
  ];

  const [assigneeCount, setAssigneeCount] = React.useState<any | null>([users[1], users[2]]);
  const [collaboratorCount, setCollaboratorCount] = React.useState([]);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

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
                    {params.row.type == 'Folder' ? (
                      <>
                        {params.row.size} MB • {params.row.items} items
                      </>
                    ) : (
                      <>{params.row.size} KB</>
                    )}
                  </Typography>
                </div>
              </Stack>
            </NextLink>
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
      minWidth: 160,
      flex: 0.3,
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
      headerName: 'User Name',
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
      headerName: 'Created Date & Time',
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

  useEffect(() => {
    const initialColors = DocRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, []);

  return (
    <>
      <Drawer
        anchor="right"
        onClose={onClose}
        open={open}
        sx={{
          '& .MuiPaper-root': {
            width: '100%',
            maxWidth: 800,
            borderTopLeftRadius: 20,
            borderBottomLeftRadius: 20,
          },
        }}
      >
        <div>
          <Stack
            alignItems="center"
            direction="row"
            justifyContent="space-between"
            sx={{ px: 3, py: 2 }}
          >
            <Box>
              <Typography
                variant="body1"
                color="text.secondary"
              >
                FL04A
              </Typography>
              <Typography
                variant="subtitle1"
                color="text.primary"
              >
                5G RAN Deployment
              </Typography>
            </Box>
            <Stack
              direction="row"
              gap={2}
            >
              <Tooltip title="View Project">
                <Link
                  target="_blank"
                  rel="noopener"
                  component={RouterLink}
                  href={paths.dashboard.myprojects.summary.index}
                >
                  <IconButton>
                    <SvgIcon fontSize="small">
                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                    </SvgIcon>
                  </IconButton>
                </Link>
              </Tooltip>
              {/* <Tooltip title="Clone Project">
                <IconButton>
                  <SvgIcon fontSize="small">
                    <FontAwesomeIcon icon={faClone} />
                  </SvgIcon>
                </IconButton>
              </Tooltip> */}
              <Tooltip title="Edit Project">
                <IconButton>
                  <SvgIcon fontSize="small">
                    <FontAwesomeIcon icon={faEdit} />
                  </SvgIcon>
                </IconButton>
              </Tooltip>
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
            </Stack>
          </Stack>
          <Divider />
          <Grid
            container
            columnSpacing={2}
            rowSpacing={0}
            px={2}
            pt={2}
          >
            <Grid
              xs={12}
              md={6}
              lg={6}
              xl={6}
              item
            >
              <Card>
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                  sx={{ p: 3 }}
                >
                  <Stack
                    spacing={1}
                    sx={{ flexGrow: 1 }}
                  >
                    <Stack
                      alignItems="right"
                      spacing={-0.5}
                    >
                      <Typography
                        color="text.secondary"
                        variant="overline"
                        sx={{
                          maxWidth: '80%',
                          whiteSpace: 'nowrap',
                          textOverflow: 'ellipsis',
                          overflow: 'hidden',
                        }}
                      >
                        Total Locations
                      </Typography>
                      <Typography variant="h5">15</Typography>
                    </Stack>
                  </Stack>
                  <Avatar
                    sx={{
                      backgroundColor: 'primary.main',
                      color: 'primary.contrastText',
                      height: 48,
                      width: 48,
                    }}
                  >
                    <SvgIcon sx={{ height: '22px', width: '22px' }}>
                      <FontAwesomeIcon icon={faLocationDot} />
                    </SvgIcon>
                  </Avatar>
                </Stack>
              </Card>
            </Grid>
            <Grid
              xs={12}
              md={6}
              lg={6}
              xl={6}
              item
            >
              <Card>
                <Stack
                  spacing={1}
                  sx={{ px: 3, py: 2.25 }}
                >
                  <Typography
                    color="text.secondary"
                    variant="overline"
                  >
                    Open Tasks
                  </Typography>
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Typography variant="h5">30%</Typography>
                    <LinearProgress
                      color="primary"
                      sx={{ flexGrow: 1 }}
                      value={30}
                      variant="determinate"
                    />
                  </Stack>
                </Stack>
              </Card>
            </Grid>
          </Grid>
          <Stack
            spacing={2}
            sx={{ p: 2 }}
          >
            <Typography variant="subtitle1">Project Details</Typography>
            <LinearProgress
              variant="determinate"
              value={30}
              sx={{ height: 32, borderRadius: 12 }}
            />
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mt="4px !important"
              px={1}
            >
              <Typography
                variant="body2"
                color="text.secondary"
              >
                {ProjectInformation[4].credential}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                {ProjectInformation[5].credential}
              </Typography>
            </Stack>
            <Scrollbar sx={{ maxHeight: 'calc(100vh - 348px)' }}>
              <Table>
                <TableBody>
                  {ProjectInformation.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell width="20%">
                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          {item.title}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 500 }}
                        >
                          {item.title === 'Project Owner' ? (
                            <Box>
                              <Stack
                                direction="row"
                                gap={1}
                                alignItems="center"
                              >
                                <Avatar
                                  sx={{
                                    width: '25px',
                                    height: '25px',
                                    fontSize: '12px',
                                    backgroundColor:
                                      avatarBackgroundColors.find((color) => color.id === item.id)
                                        ?.color || '#FFFFFF',
                                  }}
                                  {...stringAvatar(item.credential)}
                                />
                                {item.credential}
                              </Stack>
                            </Box>
                          ) : item.title === 'Status' ? (
                            <SeverityPill>{item.credential}</SeverityPill>
                          ) : (
                            <>{item.credential}</>
                          )}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Scrollbar>
          </Stack>
        </div>
      </Drawer>
    </>
  );
};
