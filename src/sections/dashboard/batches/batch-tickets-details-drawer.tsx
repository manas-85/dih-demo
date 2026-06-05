import type {FC} from 'react';
import {backdropClasses} from '@mui/material/Backdrop';
import Divider from '@mui/material/Divider';
import Drawer, {drawerClasses} from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';
import {
    Box,

    Avatar,
    AvatarGroup,
    ButtonBase,
    Button,
    Menu,
    MenuItem,

    Tooltip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    InputAdornment,
    Chip,
    Select,
    Autocomplete,
    useTheme,
} from '@mui/material';
import React, {ElementRef, useEffect} from 'react';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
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
import {faFlag, faFlagPennant} from '@fortawesome/pro-solid-svg-icons';
import {Scrollbar} from 'src/components/scrollbar';
import { ContentImage } from 'src/components/content-image';
import {
    GridColDef,
    gridClasses,
    GridToolbarContainer,
    GridToolbarFilterButton,
    GridToolbarQuickFilter,
    GridDensity,
} from '@mui/x-data-grid-pro';
import NextLink from 'next/link';
import {getInitials} from 'src/lib/utils/get-initials';
import {
    AvatarBackgroundColor,
    getColorByIndex,
    getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {paths} from 'src/paths';
import {
    dataGridStylesDrawerListView,
    dataGridStylesDrawerMediaView,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
    StyledDataGrid,
    convertHexToRGBA,
    formatCustomDate,
    formatCustomCompleteDate,
    formatCustomTime,
    replaceWithAnchorTag,
} from 'src/custom-components/reusable-functions/functions';
import {CustomToolbarDrawer} from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
// import {
//     DocRows
// } from 'src/app/dashboard/locations/location-details/documents/location-documents/RowData/media-row-data';
import {DocRows} from 'src/app/dashboard/locations/location-details/[id]/[locationCode]/documents/location-documents/RowData/media-row-data';

import {ActivitySummaryRowsData} from 'src/app/dashboard/locations/table-data/activitylog-summaryView-row-data';
import {SeverityPill} from 'src/components/severity-pill';
import {DatePicker} from '@mui/x-date-pickers/DatePicker/DatePicker';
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
    const {children, value, index, ...other} = props;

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

export const BatchTicketsDetailsDrawer: FC<TaskDetailsDrawerProps> = (props) => {
    const theme = useTheme();
    const loading = useLoadingDelay(1000);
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
        {id: 1, name: 'David Taylor', avatar: 'https://example.com/avatar1.jpg'},
        {id: 2, name: 'John Clark', avatar: 'https://example.com/avatar2.jpg'},
        {id: 3, name: 'Alice Johnson', avatar: 'https://example.com/avatar3.jpg'},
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
    const renderOption = ({key, ...props}: any, option: any) => (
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

    const {onClose, open = false} = props;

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
                                    <Box sx={{minWidth: '40px', display: 'flex'}}>
                                        <ContentImage
                                            src={params.row.img}
                                            alt={`${params.row.type} thumbnail`}
                                            width={40}
                                            height={40}
                                            sizePreset='tableThumbnail'
                                            style={{maxHeight: '40px'}}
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
                                    <Box sx={{minWidth: '40px', display: 'flex'}}>
                                        <ContentImage
                                            src={params.row.img}
                                            alt={`${params.row.type} thumbnail`}
                                            width={40}
                                            height={40}
                                            sizePreset='tableThumbnail'
                                            style={{maxHeight: '40px'}}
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
                                    style={{cursor: 'pointer'}}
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
                                                    style={{minHeight: '26px'}}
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

    const RecordsSummaryRowsData = [
        {
            id: 0,
            ticketID: 'T00585',
            location: 'FL04A',
            status: 'In Progress',
            priority: 'High',
            createdBy: 'Olivia Thompson',
        },
        {
            id: 1,
            ticketID: 'T00608',
            location: 'PA107A',
            status: 'To Do',
            priority: 'High',
            createdBy: 'Zoe Jackson',
        },
        {
            id: 2,
            ticketID: 'T00483',
            location: 'MD102A',
            status: 'Travelling to Location',
            priority: 'High',
            createdBy: 'Amy Clarkson',
        },
    ];

    const columns: GridColDef[] = [
        {
            field: 'ticketID',
            headerName: 'Ticket ID',
            minWidth: 80,
            flex: 1,
            display: 'flex',
        },
        {
            field: 'location',
            headerName: 'Location',
            minWidth: 140,
            flex: 1,
            display: 'flex',
        },
        {
            field: 'status',
            headerName: 'Status',
            minWidth: 200,
            flex: 1,
            display: 'flex',
            renderCell: (params: any) => {
                let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
                switch (params.value) {
                    case 'Completed':
                        color = 'success';
                        break;
                    case 'In Progress':
                        color = 'primary';
                        break;
                    case 'To Do':
                        color = 'warning';
                        break;
                    case 'Failed':
                        color = 'error';
                        break;
                    case 'Traveling to Location':
                        color = 'secondary';
                        break;
                    default:
                        color = 'secondary';
                }

                return (
                    <>
                        <SeverityPill
                            sx={(theme) => ({
                                color: theme.palette[color].main,
                                backgroundColor:
                                    theme.palette.mode === 'dark'
                                        ? 'transparent'
                                        : convertHexToRGBA(theme.palette[color].main, 0.2),
                                borderColor: theme.palette[color].main,
                                borderStyle: 'solid',
                                borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                            })}
                        >
                            {params.value}
                        </SeverityPill>
                    </>
                );
            },
        },
        {
            field: 'priority',
            headerName: 'Priority',
            minWidth: 140,
            flex: 1,
            display: 'flex',
            renderCell: (params: any) => {
                let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
                switch (params.value) {
                    case 'High':
                        color = 'error';
                        break;
                    case 'Medium':
                        color = 'primary';
                        break;
                    case 'Low':
                        color = 'info';
                        break;
                    default:
                        color = 'secondary';
                }

                return (
                    <>
                        <Stack
                            alignItems="center"
                            gap={2}
                            direction="row"
                        >
                            <SvgIcon
                                fontSize="small"
                                sx={{color: theme.palette[color].main, width: '14px'}}
                            >
                                <FontAwesomeIcon icon={faFlagPennant}/>
                            </SvgIcon>
                            <Typography
                                sx={(theme) => ({
                                    color: 'text.primary',
                                })}
                                variant="body2"
                            >
                                {params.value}
                            </Typography>
                        </Stack>
                    </>
                );
            },
        },
        {
            field: 'createdBy',
            headerName: 'Created By',
            minWidth: 100,
            flex: 1,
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

    useEffect(() => {
        const initialColors = RecordsSummaryRowsData.map((row, index) => ({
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
                title={'B00585'}
                subTitle={'Records'}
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
                                <FontAwesomeIcon icon={faTimes}/>
                            </SvgIcon>
                        </IconButton>
                    </>
                }
                content={
                    <Stack
                        spacing={2}
                        sx={{px: 2, mt: 1.5}}
                    >
                        <div style={{height: 'calc(100dvh - 96px)', margin: '0 -16px'}}>
                            <StyledDataGrid
                                rows={RecordsSummaryRowsData}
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
                        {/* <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, mx: '-16px' }}>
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
                  label="Records"
                  {...a11yProps(1)}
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
                      width: { xs: 'auto', sm: '226px' },
                      color: 'text.secondary',
                    },
                    '& .MuiTableRow-root': {
                      marginBottom: '16px !important',
                    },
                  }}
                  size="small"
                >
                  <TableBody>
                    <Stack gap={1}>
                      <TableRow>
                        <TableCell>Batch ID</TableCell>
                        <TableCell colSpan={2}>B00585</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Type</TableCell>
                        <TableCell colSpan={2}>Maintenance</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Workflow</TableCell>
                        <TableCell colSpan={2}>Preventive Maintenance</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Records</TableCell>
                        <TableCell colSpan={2}>1500</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Created By</TableCell>
                        <TableCell colSpan={2}>
                          <Stack
                            mr={2}
                            flexDirection={'row'}
                            alignItems={'center'}
                          >
                            <Avatar
                              sx={{
                                width: 24,
                                height: 24,
                                marginRight: '6px !important',
                                backgroundColor:
                                  avatarBackgroundColors.find((color) => color.id === 2)?.color ||
                                  '#FFFFFF',
                              }}
                            >
                              {generateAvatarInitials('Mark Cooper')}
                            </Avatar>
                            Mark Cooper
                          </Stack>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Created On</TableCell>
                        <TableCell colSpan={2}>15/09/2024</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Status</TableCell>
                        <TableCell colSpan={2}>Failed</TableCell>
                      </TableRow>
                    </Stack>
                  </TableBody>
                </Table>
              </Scrollbar>
            </CustomTabPanel>
            <CustomTabPanel
              value={value}
              index={1}
            >
              <div style={{ height: 'calc(100dvh - 170px)', margin: '0 -16px' }}>
                <StyledDataGrid
                  rows={RecordsSummaryRowsData}
                  columns={columns}
                  density={density}
                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                  sx={dataGridStylesDrawerListView}
                  getRowClassName={(params) => `super-app-theme--${params.row.status}`}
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
            </CustomTabPanel> */}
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
                    sx={{margin: 'auto', padding: 3}}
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
                                maxWidth: {xs: 160, lg: 'none'},
                                lineHeight: {xs: 1.3, lg: 1.2},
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
                                    <FontAwesomeIcon icon={faArrowDownToLine}/>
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
                                    <FontAwesomeIcon icon={faXmark}/>
                                </SvgIcon>
                            </IconButton>
                        </Box>
                    </Stack>

                    <DialogContent sx={{padding: 0}}>
                        <Stack
                            spacing={1}
                            sx={{
                                justifyContent: 'center',
                            }}
                        >
                            <Scrollbar sx={{maxHeight: 'calc(100dvh - 282px)'}}>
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
