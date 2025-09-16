'use client';

import {
  Box,
  Card,
  IconButton,
  MenuItem,
  Stack,
  Menu,
  Select,
  Typography,
  CardContent,
  Skeleton,
  FormControlLabel,
  Checkbox,
  Link,
  SvgIcon,
  FormGroup,
  Switch,
  Divider,
} from '@mui/material';
import Button, { ButtonProps } from '@mui/material/Button';
import Grid from '@mui/material/Unstable_Grid2';
import React, { ElementRef, useEffect } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from 'src/contexts/ui';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { useRouter } from 'src/hooks/use-router';
import {
  GridColDef,
  DataGridProProps,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  GridRowSelectionModel,
  GridPaginationModel,
  GridRenderCellParams,
  useGridApiContext,
  useGridSelector,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  gridFilteredDescendantCountLookupSelector,
} from '@mui/x-data-grid-pro';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faLocationPlus,
  faMapLocationDot,
  faPlus,
  faTableColumns,
  faTrash,
  faAngleDown,
  faColumns3,
  faTriangleExclamation,
  faClipboardListCheck,
  faFile,
  faXmark,
  faChevronDown,
} from '@fortawesome/pro-light-svg-icons';
import { paths } from 'src/paths';
import NextLink from 'next/link';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  formatCustomCompleteDate,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  dataGridStylesListView,
  dataGridStylesDrawerFullpage,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { blue, green, indigo, purple, success, info, warning, error } from 'src/theme/colors';
import { locationRows } from 'src/app/dashboard/locations/table-data/locations';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import { taskMilestoneRows } from 'src/app/dashboard/my-projects/create-project/use-template/project-completion/taskMilestoneHierarchy';
import { locationTaskAssignRows } from 'src/app/dashboard/locations/table-data/locations-task-assign';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';

const selectColumns = [
  {
    id: 1,
    title: 'Location ID',
    defaultChecked: true,
    disabled: true,
  },
  {
    id: 2,
    title: 'Region',
    defaultChecked: true,
    disabled: false,
  },
  {
    id: 3,
    title: 'Latitude',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 4,
    title: 'Location Type',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 5,
    title: 'Address',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 6,
    title: 'Longitude',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 7,
    title: 'City',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 8,
    title: 'Field Engineer',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 9,
    title: 'State',
    defaultChecked: false,
    disabled: false,
  },
  {
    id: 10,
    title: 'Location Manager',
    defaultChecked: false,
    disabled: false,
  },
];

function CustomGridTreeDataGroupingCell(props: GridRenderCellParams) {
  const { id, field, rowNode, row } = props;
  const apiRef = useGridApiContext();
  const [isToggled, setIsToggled] = React.useState<boolean>(false);
  const filteredDescendantCountLookup = useGridSelector(
    apiRef,
    gridFilteredDescendantCountLookupSelector
  );
  const filteredDescendantCount = filteredDescendantCountLookup[rowNode.id] ?? 0;  
  const handleClick: ButtonProps['onClick'] = (event) => {
    if (rowNode.type !== 'group') {
      return;
    }
    setIsToggled((prevState) => !prevState);
    apiRef.current.setRowChildrenExpansion(id, !rowNode.childrenExpanded);
    apiRef.current.setCellFocus(id, field);
    event.stopPropagation();
  };

  return (
    <Box sx={{ ml: rowNode.depth * 4 }}>
      <div>
        {filteredDescendantCount > 0 ? (
          <Stack
            flexDirection="row"
            alignItems="center"
          >
            <IconButton
              onClick={handleClick}
              tabIndex={-1}
              sx={{
                transform: isToggled ? 'rotate(180deg)' : "'rotate(0)'",
              }}
            >
              <FontAwesomeIcon
                icon={faAngleDown}
                fontSize="18px"
              />
            </IconButton>
            <Typography variant="subtitle2">Milestone {row.hierarchyid}</Typography>
          </Stack>
        ) : (
          <span />
        )}
      </div>
    </Box>
  );
}

const Page = () => {
  const router = useRouter();
  const { showSnackbar } = useUI();
  const isMounted = useMounted();
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [batchDrawerDialogOpen, setBatchDrawerDialogOpen] = React.useState(false);
  const [editDrawerCancelDialogOpen, setEditDrawerCancelDialogOpen] = React.useState(false);
  const [drawerPanelOpen, setDrawerPanelOpen] = React.useState<boolean>(true);
  const [batchDrawerWarning, setBatchDrawerWarning] = React.useState<boolean>(false);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const [selectedLocationId, setSelectedLocationId] = React.useState<string | null>(null);
  const anchorOptions = React.useRef<ElementRef<'button'>>(null);
  const [openOptions, setOpenOptions] = React.useState(false);
  const showPagination = locationRows.length >= 100; // Determine if pagination should be shown

  const handledrawerPanelClose = () => {
    setDrawerPanelOpen(false);
  };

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

  const formatDateForInput = (date: any) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (e: any, params: any) => {
    const newDate = new Date(e.target.value);
    params.api.setEditCellValue({ id: params.id, field: params.field, value: newDate });
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setBatchDrawerDialogOpen(false);
    setEditDrawerCancelDialogOpen(false);
  };

  const [openBatchDrawer, setOpenBatchDrawer] = React.useState(false);

  const batchDrawerOpen = () => {
    setOpenBatchDrawer(true);
  };
  const batchDrawerClose = () => {
    setOpenBatchDrawer(false);
  };

  const [locDrawer, setLocDrawer] = React.useState(false);

  const locDrawerOpen = () => {
    setLocDrawer(true);
  };
  const locDrawerClose = () => {
    setLocDrawer(false);
  };

  const [openEditDrawer, setOpenEditDrawer] = React.useState(false);

  const editDrawerOpen = () => {
    setOpenEditDrawer(true);
  };
  const editDrawerClose = () => {
    setOpenEditDrawer(false);
  };

  const [openColumnDrawer, setOpenColumnDrawer] = React.useState(false);

  const columnDrawerOpen = () => {
    setOpenColumnDrawer(true);
  };
  const columnDrawerClose = () => {
    setOpenColumnDrawer(false);
  };

  const columns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 100,
      flex: 0.1,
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
                Location ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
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
              <NextLink
                onClick={() => {
                  setSelectedLocationId(params.value as string);
                  locDrawerOpen();
                }}
                href={''}
              >
                {params.value}
              </NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationType',
      headerName: 'Type',
      minWidth: 100,
      flex: 0.1,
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
                Location Type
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'city',
      headerName: 'City',
      minWidth: 100,
      flex: 0.1,
      editable: false,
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
                City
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
            params.value
          )}
        </>
      ),
      renderEditCell: (params) => (
        <Select
          value={params.value}
          onChange={(e) =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value="Sydney">Sydney</MenuItem>
          <MenuItem value="San Francisco">San Francisco</MenuItem>
          <MenuItem value="Wolverhampton">Wolverhampton</MenuItem>
        </Select>
      ),
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 100,
      flex: 0.06,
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
                State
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 160,
      flex: 0.1,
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
                Region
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'project',
      headerName: 'Project(s)',
      minWidth: 100,
      flex: 0.1,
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
                {'Project(s)'}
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
                cursor: 'pointer',
              }}
              // onClick={batchDrawerOpen}
            >
              {/* {params.value} */}
              <NextLink href={paths.dashboard.locations.projects.index}>{params.value}</NextLink>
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
      maxWidth: 60,
      flex: 0.02,
      align: 'center',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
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

  const columnsDrawer: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {/* <Box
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
            <NextLink href={paths.dashboard.locations.summary.index}>{params.value}</NextLink>
          </Box> */}
          <Box
            sx={{
              fontWeight: '500',
            }}
          >
            {params.value}
          </Box>
        </>
      ),
    },
    {
      field: 'locationType',
      headerName: 'Type',
      minWidth: 100,
      flex: 0.1,
      editable: true,
      display: 'flex',
      renderEditCell: (params) => (
        <Select
          value={params.value}
          onChange={(e) =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value="Rooftop">Rooftop</MenuItem>
          <MenuItem value="Greenfield">Greenfield</MenuItem>
        </Select>
      ),
    },
    {
      field: 'city',
      headerName: 'City',
      minWidth: 100,
      flex: 0.1,
      editable: true,
      display: 'flex',
      renderEditCell: (params) => (
        <Select
          value={params.value}
          onChange={(e) =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value="Alum Springs">Alum Springs</MenuItem>
          <MenuItem value="Amarillo">Amarillo</MenuItem>
          <MenuItem value="Appleton">Appleton</MenuItem>
          <MenuItem value="Ardmore">Ardmore</MenuItem>
          <MenuItem value="Beaumont">Beaumont</MenuItem>
          <MenuItem value="Bedford">Bedford</MenuItem>
          <MenuItem value="Bent Mt">Bent Mt</MenuItem>
          <MenuItem value="Caney">Caney</MenuItem>
          <MenuItem value="Edmond">Edmond</MenuItem>
        </Select>
      ),
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 100,
      flex: 0.06,
      editable: true,
      display: 'flex',
      renderEditCell: (params) => (
        <Select
          value={params.value}
          onChange={(e) =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value="KY">KY</MenuItem>
          <MenuItem value="TX">TX</MenuItem>
          <MenuItem value="WI">WI</MenuItem>
          <MenuItem value="OK">OK</MenuItem>
          <MenuItem value="PA">PA</MenuItem>
          <MenuItem value="DE">DE</MenuItem>
          <MenuItem value="KS">KS</MenuItem>
          <MenuItem value="OK">OK</MenuItem>
          <MenuItem value="AZ">AZ</MenuItem>
          <MenuItem value="VA">VA</MenuItem>
        </Select>
      ),
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 160,
      flex: 0.1,
      editable: true,
      display: 'flex',
      renderEditCell: (params) => (
        <Select
          value={params.value}
          onChange={(e) =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value="Mountain">Mountain</MenuItem>
          <MenuItem value="Plains">Plains</MenuItem>
          <MenuItem value="Northeast">Northeast</MenuItem>
          <MenuItem value="Mid-Atlantic">Mid-Atlantic</MenuItem>
          <MenuItem value="South Central">South Central</MenuItem>
          <MenuItem value="Great Lakes">Great Lakes</MenuItem>
        </Select>
      ),
    },
    /* {
      field: 'project',
      headerName: 'Project(s)',
      minWidth: 100,
      flex: 0.1,
      renderCell: (params: any) => (
        <>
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
            <NextLink
              href={paths.dashboard.locations.projects.index}
              //onClick={batchDrawerOpen}
            >
              {params.value}
            </NextLink>
          </Box>
        </>
      ),
    }, */
  ];

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [bulkDrawerRowSelectionModel, setBulkDrawerRowSelectionModel] =
    React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  //Select Column Drawer Checkbox

  const [selected, setSelected] = React.useState<readonly number[]>([1, 2, 4, 7]);

  const isSelected = (id: number) => selected.indexOf(id) !== -1;

  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);

  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);

  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);

  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 25,
  });

  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationRows.length} rows`
  );

  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);

  const handleSelectAllClick = () => {
    if (selected.length != selectColumns.length) {
      const newSelected = selectColumns.map((n) => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([1]);
  };

  const handleClick = (event: React.MouseEvent<unknown>, id: number) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  useEffect(() => {
    const initialColors = locationRows.map((row, index) => ({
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
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.myprojects.index}
                    variant="h2"
                  >
                    Projects
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    5G RAN Deployment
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

  const allRowSelectionButtonClick = () => {
    //  setCheckboxSelectionVisibleOnly(false);
    setSelectedRows(locationRows.map((row) => row.id));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearAllRowSelectionButton = () => {
    // setCheckboxSelectionVisibleOnly(false);
    setSelectedRows([]);
    setAllRowSelectionButtonText(`Select all ${locationRows.length} rows`);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
    setRowSelectionModel(false);
  };

  useEffect(() => {
    console.log('selectedRows', selectedRows?.length);
    if (checkboxSelectionVisibleOnly && selectedRows?.length >= paginationModel.pageSize) {
      setAllRowSelectionModels(true);
    } else {
      setAllRowSelectionModels(false);
    }
  }, [selectedRows, checkboxSelectionVisibleOnly, paginationModel.pageSize]);

  return (
    <>
      <Card>
        <div style={{ height: 'calc(100vh - 127px)' }}>
          <StyledDataGrid
            rows={locationRows}
            columns={columns}
            density="standard"
            sx={dataGridStylesListView}
            pagination={showPagination}
            getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
            // pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            checkboxSelectionVisibleOnly={checkboxSelectionVisibleOnly}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
              pinnedColumns: {
                left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
              },
            }}
            slots={{
              toolbar: () => (
                <CustomToolbar
                  loadingState={loading}
                  RowSelectionModel={rowSelectionModel}
                  showCustomMenuButton={false}
                  customMenuButtonProps={{
                    buttonText: 'Create',
                    startIcon: faPlus,
                    buttonVariant: 'contained',
                    menuItems: [
                      {
                        icon: faLocationPlus,
                        title: 'Create New Location',
                        text: 'Add a new location',
                        onClick: () => {
                          router.push(paths.dashboard.locations.createLoc);
                          handleClose();
                        },
                      },
                      {
                        icon: faMapLocationDot,
                        title: 'Create Bulk Locations',
                        text: 'Add bulk location',
                        onClick: handleClose,
                      },
                    ],
                  }}
                  onAllRowSelection={allRowSelectionModels}
                  allRowSelectionText={
                    <>
                      All <strong>{selectedRows?.length} </strong> locations on this page are
                      selected.
                    </>
                  }
                  allRowSelectionButtonText={allRowSelectionButtonText}
                  allRowSelectionButtonVarint="text"
                  allRowSelectionButtonClick={() => {
                    {
                      clearAllRowSelection
                        ? clearAllRowSelectionButton()
                        : allRowSelectionButtonClick();
                    }
                  }}
                  onSelectSingleButtonText="Batch Update"
                  onSelectSingleButtonIcon={faClipboardListCheck}
                  onSelectSingleButtonClick={() => {
                    batchDrawerOpen();
                  }}
                  showCustomMenuButtonOnClick={true}
                  onClickCustomMenuButtonProps={{
                    buttonText: 'Bulk Update',
                    buttonVariant: 'text',
                    buttonColor: 'inherit',
                    endIcon: faAngleDown,
                    menuItems: [
                      {
                        icon: faColumns3,
                        title: 'Current columns',
                        text: 'One line description',
                        onClick: () => {
                          editDrawerOpen();
                          handleClose();
                        },
                      },
                      {
                        icon: faTableColumns,
                        title: 'Custom columns',
                        text: 'One line description',
                        onClick: () => {
                          columnDrawerOpen();
                          handleClose();
                        },
                      },
                    ],
                  }}
                  onTrashButtonClick={() => {
                    setDialogOpen(true);
                  }}
                  showEllipsisButton={true}
                  menuItems={[
                    {
                      text: 'Change Region',
                      onClick: () => {
                        handleClose();
                      },
                    },
                    {
                      text: 'Change City',
                      onClick: () => {
                        handleClose();
                      },
                    },
                  ]}
                  showEllipsisMenuButton={false}
                />
              ),
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
                },
              },
            }}
            rowSelectionModel={selectedRows}
            onRowSelectionModelChange={(newRowSelectionModel: any) => {
              if (newRowSelectionModel.length === 0) {
                setCheckboxSelectionVisibleOnly(true);
              }
              {
                newRowSelectionModel.length > 0
                  ? setRowSelectionModel(true)
                  : setRowSelectionModel(false);
              }
              if (
                checkboxSelectionVisibleOnly &&
                newRowSelectionModel.length >= paginationModel.pageSize
              ) {
                setAllRowSelectionModels(true);
              }
              setSelectedRows(newRowSelectionModel);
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
        <MenuItem onClick={handleClose}>Edit</MenuItem>
        <MenuItem onClick={handleClose}>Delete</MenuItem>
      </Menu>
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Location ?'}
        content={'Are you sure you want to delete ALU159 Location?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'ALU159 Location has been Deleted!');
          setDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={editDrawerCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#F79009"
        title={'Unsaved Data'}
        content={'Do you really want to close? All unsaved data will be lost.'}
        button1Text={'Close'}
        button2Text={'Save'}
        Button1={() => {
          showSnackbar('success', '502 records have been successfully updated.');
          setEditDrawerCancelDialogOpen(false);
          editDrawerClose();
        }}
        Button2={() => {
          showSnackbar('success', '520 records have been successfully updated.');
          setEditDrawerCancelDialogOpen(false);
          editDrawerClose();
        }}
      />

      <CustomDrawer
        isOpen={openEditDrawer}
        onClose={editDrawerClose}
        contentPadding={0}
        title={'Locations'}
        subTitle={'Bulk Update'}
        content={
          <div style={{ height: '100%' }}>
            <StyledDataGrid
              rows={locationRows}
              columns={columnsDrawer}
              className="editableDrawerTables"
              density="standard"
              sx={dataGridStylesDrawerFullpage}
              pagination={showPagination}
              getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100]}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              checkboxSelection
              // unstable_headerFilters={false}
              onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                  event.defaultMuiPrevented = true;
                }
              }}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
              }}
              slots={{
                toolbar: () => (
                  <CustomToolbar
                    loadingState={loading}
                    RowSelectionModel={bulkDrawerRowSelectionModel}
                    showCustomMenuButton={false}
                    showEllipsisMenuButton={false}
                    showEllipsisButton={false}
                    showCustomMenuButtonOnClick={false}
                    showTrashButton={false}
                    onSelectSingleButtonText="Batch Update"
                    onSelectSingleButtonIcon={faClipboardListCheck}
                    onSelectSingleButtonClick={() => {
                      batchDrawerOpen();
                    }}
                    onSelectShowExcludeButton={true}
                  />
                ),
                noRowsOverlay: CustomNoRowsOverlay,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={{
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                      display: 'none',
                    },
                  },
                },
              }}
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
                {
                  newRowSelectionModel.length > 0
                    ? setBulkDrawerRowSelectionModel(true)
                    : setBulkDrawerRowSelectionModel(false);
                }
              }}
            />
          </div>
        }
        fullWidthDrawer={true}
        actionButton={
          <>
            <Stack
              alignItems="center"
              direction="row"
              flexWrap="wrap"
              spacing={2}
            >
              <Typography
                variant="caption"
                sx={{ ml: '0 !important' }}
              >
                5 min ago
              </Typography>
              <FormGroup>
                <FormControlLabel
                  sx={{ mr: 0 }}
                  control={<Switch defaultChecked />}
                  label="Autosave"
                />
              </FormGroup>
            </Stack>
            <Button
              onClick={() => {
                setEditDrawerCancelDialogOpen(true);
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                showSnackbar('success', '520 records have been successfully updated.');
                editDrawerClose();
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
      />

      <CustomDrawer
        isOpen={openColumnDrawer}
        onClose={columnDrawerClose}
        title={'Locations'}
        subTitle={'Select Columns'}
        content={
          <Grid
            container
            spacing={4}
          >
            <Grid
              xl={12}
              lg={12}
              sx={{ margin: '0 auto' }}
            >
              <Card>
                <CardContent
                  sx={{
                    '&.MuiCardContent-root': {
                      padding: '24px ',
                    },
                  }}
                >
                  <Grid
                    container
                    spacing={3}
                  >
                    <Grid
                      xs={12}
                      md={4}
                    >
                      <Stack>
                        <Typography variant="h6">Locations</Typography>
                        <Typography variant="body2">
                          Create and manage location details for comprehensive tracking and
                          organization
                        </Typography>
                      </Stack>
                    </Grid>
                    <Grid
                      xs={12}
                      md={8}
                    >
                      <Stack spacing={2}>
                        <Grid
                          container
                          spacing={3}
                        >
                          <Grid
                            lg={10}
                            md={12}
                            xs={12}
                            sx={{ order: { xs: '2', md: '1' } }}
                          >
                            <Stack spacing={2}>
                              <Grid
                                container
                                spacing={2}
                              >
                                {selectColumns.map((item, index) => {
                                  const isItemSelected = isSelected(item.id);
                                  return (
                                    <Grid
                                      lg={4}
                                      md={6}
                                      xs={12}
                                      key={index}
                                    >
                                      <FormControlLabel
                                        disabled={item.disabled}
                                        control={
                                          <Checkbox
                                            checked={isItemSelected}
                                            onClick={(event) => handleClick(event, item.id)}
                                            defaultChecked={item.defaultChecked}
                                          />
                                        }
                                        label={item.title}
                                      />
                                    </Grid>
                                  );
                                })}
                              </Grid>
                            </Stack>
                          </Grid>
                          <Grid
                            lg={2}
                            md={12}
                            xs={12}
                            sx={{
                              textAlign: { xs: 'left', md: 'right' },
                              order: { xs: '1', md: '2' },
                            }}
                          >
                            <Link
                              sx={{ cursor: 'pointer' }}
                              onClick={handleSelectAllClick}
                            >
                              {selected.length == selectColumns.length
                                ? 'Unselect All'
                                : 'Select All'}
                            </Link>
                          </Grid>
                        </Grid>
                      </Stack>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        }
        fullWidthDrawer={true}
        actionButton={
          <>
            <Button
              onClick={columnDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                columnDrawerClose();
                editDrawerOpen();
              }}
              variant="contained"
            >
              Continue
            </Button>
          </>
        }
      />

      <CustomDrawer
        isOpen={openBatchDrawer}
        onClose={batchDrawerClose}
        title={'3 Locations'}
        subTitle={'Batch Update'}
        content={
          <>
            {batchDrawerWarning && (
              <Stack
                direction="row"
                gap={2}
                justifyContent="space-between"
                alignItems="center"
                padding={2}
                mb={2}
                sx={{ backgroundColor: error.light, borderRadius: 1.5 }}
              >
                <Stack>
                  <Typography
                    variant="body1"
                    color="text.primary"
                  >
                    Are you sure you want to discard all the changes?
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  gap={2}
                >
                  <Button
                    onClick={() => {
                      setBatchDrawerWarning(false);
                    }}
                    variant="text"
                    sx={{ color: 'inherit' }}
                    size="small"
                  >
                    No
                  </Button>
                  <Button
                    onClick={() => {
                      showSnackbar('error', 'All changes has been discard');
                      batchDrawerClose();
                    }}
                    variant="contained"
                    color="error"
                    size="small"
                  >
                    Discard
                  </Button>
                </Stack>
              </Stack>
            )}
            <Scrollbar
              sx={{ maxHeight: batchDrawerWarning ? 'calc(100vh - 206px)' : 'calc(100vh - 122px)' }}
            >
              <Grid container>
                {drawerPanelOpen && (
                  <Grid lg={4}>
                    <Card
                      sx={{
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                      }}
                    >
                      <CardContent
                        sx={{
                          padding: 2,
                          paddingBottom: '16px !important',
                          height: 'calc(100vh - 122px)',
                        }}
                      >
                        <Stack
                          display="flex"
                          flexDirection="column"
                          justifyContent="space-between"
                          sx={{ height: '100%' }}
                        >
                          <Stack
                            direction="column"
                            spacing={3}
                            sx={{ height: '100%' }}
                          >
                            <Stack
                              sx={{
                                backgroundColor: green.main,
                                width: 80,
                                height: 80,
                                borderRadius: '20px',
                                color: 'common.white',
                              }}
                            >
                              <SvgIcon
                                sx={{ color: 'common.white', fontSize: '50px', margin: 'auto' }}
                              >
                                <FontAwesomeIcon icon={faClipboardListCheck} />
                              </SvgIcon>
                            </Stack>
                            <Stack
                              direction="column"
                              spacing={1}
                            >
                              <Typography variant="h6">
                                How our smart batch processing work
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                mt={1}
                              >
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum
                                dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit
                                amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet,
                                consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur
                                adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing
                                elit.
                              </Typography>
                              <Button
                                variant="outlined"
                                color="primary"
                                size="small"
                                sx={{ width: '105px' }}
                              >
                                Read More
                              </Button>
                            </Stack>
                          </Stack>
                          <Stack
                            direction="column"
                            spacing={1}
                            sx={{ mt: 'auto' }}
                          >
                            <Button
                              variant="outlined"
                              color="primary"
                              startIcon={
                                <SvgIcon>
                                  <FontAwesomeIcon icon={faFile} />
                                </SvgIcon>
                              }
                            >
                              Help Center
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              startIcon={
                                <SvgIcon>
                                  <FontAwesomeIcon icon={faXmark} />
                                </SvgIcon>
                              }
                              onClick={handledrawerPanelClose}
                            >
                              Dismiss
                            </Button>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
                <Grid lg={drawerPanelOpen ? 8 : 12}>
                  <Stack
                    spacing={2}
                    pl={drawerPanelOpen ? 2 : 0}
                    sx={{ width: '100%' }}
                  >
                    <Select
                      value="Rooftop"
                      fullWidth
                    >
                      <MenuItem value="Rooftop">Rooftop</MenuItem>
                      <MenuItem value="Greenfield">Greenfield</MenuItem>
                    </Select>
                    <Select
                      value="Amarillo"
                      fullWidth
                    >
                      <MenuItem value="Alum Springs">Alum Springs</MenuItem>
                      <MenuItem value="Amarillo">Amarillo</MenuItem>
                      <MenuItem value="Appleton">Appleton</MenuItem>
                      <MenuItem value="Ardmore">Ardmore</MenuItem>
                      <MenuItem value="Beaumont">Beaumont</MenuItem>
                      <MenuItem value="Bedford">Bedford</MenuItem>
                      <MenuItem value="Bent Mt">Bent Mt</MenuItem>
                      <MenuItem value="Caney">Caney</MenuItem>
                      <MenuItem value="Edmond">Edmond</MenuItem>
                    </Select>
                    <Select
                      value="KY"
                      fullWidth
                    >
                      <MenuItem value="KY">KY</MenuItem>
                      <MenuItem value="TX">TX</MenuItem>
                      <MenuItem value="WI">WI</MenuItem>
                      <MenuItem value="OK">OK</MenuItem>
                      <MenuItem value="PA">PA</MenuItem>
                      <MenuItem value="DE">DE</MenuItem>
                      <MenuItem value="KS">KS</MenuItem>
                      <MenuItem value="OK">OK</MenuItem>
                      <MenuItem value="AZ">AZ</MenuItem>
                      <MenuItem value="VA">VA</MenuItem>
                    </Select>
                    <Select
                      value="Mountain"
                      fullWidth
                    >
                      <MenuItem value="Mountain">Mountain</MenuItem>
                      <MenuItem value="Plains">Plains</MenuItem>
                      <MenuItem value="Northeast">Northeast</MenuItem>
                      <MenuItem value="Mid-Atlantic">Mid-Atlantic</MenuItem>
                      <MenuItem value="South Central">South Central</MenuItem>
                      <MenuItem value="Great Lakes">Great Lakes</MenuItem>
                    </Select>
                  </Stack>
                </Grid>
              </Grid>
            </Scrollbar>
          </>
        }
        actionButton={
          <>
            <Button
              onClick={() => {
                setBatchDrawerWarning(true);
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                showSnackbar('success', '3 Locations has been Updated');
                batchDrawerClose();
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
      />
    </>
  );
};

export default Page;
