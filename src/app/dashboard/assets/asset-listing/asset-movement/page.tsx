'use client';

import {
  Avatar,
  Badge,
  Box,
  Card,
  IconButton,
  MenuItem,
  Stack,
  SvgIcon,
  Typography,
  styled,
  Link,
  Menu,
  Tooltip,
  AvatarGroup,
  Skeleton,
  useTheme,
  Button,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Autocomplete,
  TextField,
  Dialog,
  Switch,
  InputAdornment,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import React, { useEffect, ElementRef, useState, useCallback, useRef } from 'react';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'next/navigation';
import {
  GridColDef,
  useGridApiRef,
  GridRowSelectionModel,
  GridDensity,
  GridFilterModel,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridRenderEditCellParams,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  useGridApiContext,
  GridPaginationModel,
} from '@mui/x-data-grid-pro';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Grid from '@mui/material/Unstable_Grid2';
import LinearProgress from '@mui/material/LinearProgress';
import {
  faCircleInfo,
  faEllipsisStrokeVertical,
  faMemoCircleCheck,
  faPlus,
  faTrash,
  faAngleDown,
  faTimes,
  faBallotCheck,
  faRectangleVerticalHistory,
  faFileCircleQuestion,
  faCircleCheck,
  faTriangleExclamation,
  faWarehouseFull,
  faCheckToSlot,
  faTruckFast,
  faWineGlassCrack,
  faClock,
  faChevronDown,
  faCartFlatbedBoxes,
  faDoNotEnter,
  faCirclePlus,
  faFileImage,
  faListCheck,
} from '@fortawesome/pro-light-svg-icons';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  formatCustomCompleteDate,
  formatCustomTime,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import useMediaQuery from '@mui/material/useMediaQuery';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { locationRows } from 'src/app/dashboard/tickets/table-data/ticket-locations';
import { Scrollbar } from 'src/components/scrollbar';
import { faFlag, faFlagPennant } from '@fortawesome/pro-solid-svg-icons';
import { useDialog } from 'src/lib/hooks/use-dialog';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { useMemo } from 'react';
import LoadingButton from '@mui/lab/LoadingButton';
// import { BulkCreationDrawer } from './asset-bulk-creation/customBulkCreation';
import { rows } from 'src/app/dashboard/assets/asset-listing/asset-movement/table-data/asset-movement';
import LocationAssignDrawer from 'src/app/dashboard/locations/location-details/[id]/[locationCode]/assets/assets-assign-drawer';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import { bytesToSize } from 'src/lib/utils/bytes-to-size';
import { FileIcon } from 'src/components/file-icon';

interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

interface Params {
  id: string | number;
  field: string;
}

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const AssetAssignDialog = useDialog();
  // const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef1>(null);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const loading = useLoadingDelay(1000);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [isOpen, setOpen] = useState<boolean>(false);
  const [isBulkDiscardDialogOpen, setBulkDiscardDialogOpen] = useState(false);
  const [isMenuButtonText, setMenuButtonText] = useState<string>('All');
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [bulkFormReset, setBulkFormReset] = useState<boolean>(false);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);

  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be show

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

  const handleOpen = () => {
    setOpen(true);
  };

  const handleDialogClose = () => {
    setOpen(false);
  };

  const columns: GridColDef[] = [
    {
      field: 'icons',
      headerName: '',
      width: 50,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) =>
        params.row.inTransit !== 'N/A' ? (
          <Tooltip
            title={'In Transit'}
            placement="bottom"
            arrow
          >
            <Box
              display="flex"
              alignItems="center"
              gap={1}
              mt={3}
              sx={{ cursor: 'pointer' }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'orange',
                }}
              />
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'green',
                }}
              />
            </Box>
          </Tooltip>
        ) : null,
    },
    {
      field: 'requestId',
      headerName: 'Request ID',
      hideable: false,
      minWidth: 120,
      flex: 1,
      display: 'flex',
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Request ID
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            <Box
              sx={{
                '& a': {
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontWeight: '500',
                  minWidth: '100%',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                },
              }}
            >
              <Link
                component={RouterLink}
                href={paths.dashboard.assets.assetMovement.summary.index}
              >
                {params.value}
              </Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'origin',
      headerName: 'Origin',
      minWidth: 120,
      flex: 1,
      display: 'flex',
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Origin
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'destination',
      headerName: 'Destination',
      minWidth: 120,
      flex: 1,
      display: 'flex',
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Destination
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'created',
      headerName: 'Created',
      minWidth: 180,
      flex: 1,
      display: 'flex',
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Created
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={160}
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
      field: 'createdBy',
      headerName: 'Created By',
      minWidth: 100,
      flex: 1,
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
                Created By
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
      field: 'status',
      headerName: 'Status',
      minWidth: 120,
      flex: 1,
      display: 'flex',
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Status
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'assetCount',
      headerName: 'Asset Count',
      minWidth: 120,
      flex: 1,
      display: 'flex',
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Asset Count
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={80}
            />
          ) : (
            params.value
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
      maxWidth: 60,
      align: 'center',
      cellClassName: 'option-cell',
      flex: 1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              height={30}
              width={30}
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              disabled={mainGridSelectedRows.length > 1}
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
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any): string => {
    if (Array.isArray(name)) {
      // Handle array of names
      return name
        .map((item: any) => {
          if (Array.isArray(item)) {
            // Handle nested arrays
            return generateAvatarInitials(item); // Recursively call generateAvatarInitials
          } else if (typeof item === 'string') {
            const nameParts = item.split(' ');
            return nameParts
              .map((part: any) => (part.trim() ? part[0].toUpperCase() : ''))
              .join('');
          }
          return '';
        })
        .join('');
    } else if (typeof name === 'string') {
      // Handle single string name
      const nameParts = name.split(' ');
      return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    } else {
      return '';
    }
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
        <Typography variant="body2">{option.name}</Typography>
      </Stack>
    </li>
  );

  const renderOptionForAutoComplete = ({ key, ...props }: any, id: any) => {
    const colorNum: string = props.id;
    const lastChar: any = colorNum.substring(colorNum.length - 1);
    const intoNum: any = Number(lastChar);

    return (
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
                avatarBackgroundColors.find((color) => color.id === intoNum)?.color || '#FFFFFF',
            }}
          >
            {generateAvatarInitials(key)}
          </Avatar>
          <Typography variant="body2">{key}</Typography>
        </Stack>
      </li>
    );
  };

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
          title="Move Request"
          showProjectInfo={false}
          subTitle="Efficiently manage and monitor all asset movement data within a centralized system"
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      {/* <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      ></Box> */}
      <Stack
        pb={2}
        // mt={2}
      >
        <Grid
          container
          columnSpacing={2}
          rowSpacing={0}
        >
          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title="Warehouse"
              amount="08"
              avatarIcon={faWarehouseFull}
              showAvatarLeft={true}
              cardHeight="88px"
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showCardContent={false}
            />
          </Grid>

          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faWineGlassCrack}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Damaged"
              showAmount={true}
              amount="11"
              cardHeight="88px"
            />
          </Grid>

          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faTruckFast}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Assets in Transit"
              showAmount={true}
              amount="10"
              cardHeight="88px"
            />
          </Grid>

          <Grid
            xs={12}
            md={6}
            lg={3}
            xl={3}
            sx={{ mb: 0, flex: '0 0 auto' }}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIcon={faCheckToSlot}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showTitleAndValue={true}
              showCardContent={false}
              title="Deployed"
              showAmount={true}
              amount="12"
              cardHeight="88px"
            />
          </Grid>
        </Grid>
      </Stack>
      <Card>
        <div
          style={{
            height: tabletSize ? 'calc(100vh - 352px)' : 'calc(100vh - 236px)',
            width: '100%',
          }}
        >
          <StyledDataGrid
            rows={rows}
            columns={columns}
            density={density}
            onDensityChange={(newDensity) => setDensity(newDensity)}
            disableVirtualization
            sx={{
              ...dataGridStylesListView,
              // '& .MuiDataGrid-root--DataGrid-pinnedBackground': {
              //   backgroundColor: '#fff !important',
              // },
              '& .row-in-transit': {
                backgroundColor: theme.palette.mode === 'dark' ? '#de9e1d' : '#fef8e9', // Darker background in dark mode
                color: theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900', // Darker text in dark mode
                '& .MuiDataGrid-cell--pinnedRight': {
                  backgroundColor: theme.palette.mode === 'dark' ? '#de9e1d' : '#fef8e9 !important', // Match the in-transit background

                  outline: 'transparent',
                },
              },
              '& .MuiDataGrid-cell--pinnedRight': {
                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '#fff !important',
                outline: 'transparent',
              },
              // Add these new styles for row hover effects
              '& .MuiDataGrid-row:hover': {
                backgroundColor:
                  theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',

                '& .MuiDataGrid-cell--pinnedRight': {
                  backgroundColor:
                    theme.palette.mode === 'dark' ? 'rgb(28, 37, 54)' : '#F5F7FF !important',
                },
              },
              '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader--pinnedRight': {
                // backgroundColor: '#f3f4f6',
                backgroundColor: theme.palette.mode === 'dark' ? '#0b0f19' : '#f3f4f6', // Darker background in dark mode
                outline: 'transparent',
              },
            }}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              // pinnedColumns: {
              //   // left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
              //   right: ['Actions'],
              // },
            }}
            getRowClassName={(params) => {
              const statusClass = `super-app-theme--${params.row.status}`;
              const inTransitClass = params.row.inTransit !== 'N/A' ? 'row-in-transit' : ''; // Apply 'light-orange' class if inTransit is not 'N/A'
              return `${statusClass} ${inTransitClass}`.trim(); // Combine both classes
            }}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            isRowSelectable={(params) => params.row.inTransit === 'N/A'}
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            hideFooterRowCount
            hideFooter
            hideFooterSelectedRowCount
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              panel: {
                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                ...(isFilterActive === false && {
                  placement: 'bottom-end',
                }),
              },
              toolbar: {
                // setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                loadingState: loading,
                RowSelectionModel: rowSelectionModel,
                showFilterButton: false,
                showCustomGroupButton: true,
                customMenuButtonProps: {
                  buttonText: 'Asset Movement',
                  disabledButton: !rowSelectionModel,
                  endIcon: faChevronDown,
                  buttonVariant: 'outlined',
                  buttonColor: 'primary',
                  menuItems: [
                    {
                      icon: faCartFlatbedBoxes,
                      title: 'Create New Request',
                      text: 'Create a request to relocate an asset',
                      onClick: () => {
                        handleOpen();
                      },
                    },
                    {
                      icon: faListCheck,
                      title: 'Update to Existing',
                      text: 'Modify an existing asset relocation request',
                      onClick: () => {
                        AssetAssignDialog.handleOpen();
                      },
                    },
                  ],
                },
                showEllipsisMenuButton: false,
                showTrashButton: true,
                showEllipsisButton: false,
                onCustomButtonClick: () => {
                  setDialogOpen(true);
                },
              },
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:nth-child(2), & .MuiDataGrid-columnsManagement > label:last-child`]:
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
                setMainGridSelectedRows(newRowSelectionModel);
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
            // setDraweropen(true);
            handleClose();
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            console.log('Delete clicked');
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
        title={'Delete Asset(s)'}
        content={'Are you sure you want to delete the selected asset(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'Asset(s) deleted successfully.');
          setDialogOpen(false);
        }}
      />
    </>
  );
};

export default Page;
