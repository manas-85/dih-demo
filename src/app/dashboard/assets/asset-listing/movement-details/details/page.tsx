'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { paths } from 'src/paths';
import Icon from '@mui/material/Icon';
import CircleIcon from '@mui/icons-material/Circle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Grid from '@mui/material/Unstable_Grid2';
import { LinearProgressProps } from '@mui/material/LinearProgress';
import NextLink from 'next/link';
import { useTheme } from '@mui/material/styles';
import {
  Avatar,
  AvatarGroup,
  Box,
  Breadcrumbs,
  Card,
  CardContent,
  Chip,
  Link,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Divider,
  Typography,
  IconButton,
  LinearProgress,
  SvgIcon,
  Tooltip,
  Autocomplete,
  Checkbox,
  TextField,
  Switch,
  FormControlLabel,
  Button,
  Stepper,
  Step,
  StepButton,
  ToggleButtonGroup,
  ToggleButton,
  MenuItem,
  FormGroup,
  Select,
  styled,
  Badge,
  Menu,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { useDialog } from 'src/hooks/use-dialog';
import { alpha } from '@mui/system/colorManipulator';
import {
  GridColDef,
  GridDensity,
  GridRowSelectionModel,
  GridFilterModel,
  GridPaginationModel,
  GridColumnGroupingModel,
  DataGridPremiumProps,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridRenderCellParams,
  gridFilteredDescendantCountLookupSelector,
  useGridApiContext,
  useGridSelector,
  GridRenderEditCellParams,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  GridCellParams,
} from '@mui/x-data-grid-premium';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  stringAvatar,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { TaskDetailsDrawer } from 'src/sections/dashboard/tickets/task-details-drawer';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { faChevronDown } from '@fortawesome/pro-regular-svg-icons';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  faPlay,
  faFileImage,
  faAngleDown,
  faNoteSticky,
  faFileLines,
  faVolume,
  faTag,
} from '@fortawesome/pro-light-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  CustomGridTreeDataGroupingCell,
  CompletedCount,
} from 'src/custom-components/custom-grid-tree/customGridTreeDataGroupingCell';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import {
  rows
  } from 'src/app/dashboard/assets/asset-listing/movement-details/details/table-data/move-request-details';
import LightGallery from 'lightgallery/react';
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';

interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

interface Params {
  id: string | number;
  field: string;
}

interface StyledBadgeProps {
  bgColor?: string;
}

interface User {
  id: number;
  name: string;
}

const users: User[] = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Olivia Thomas' },
  { id: 3, name: 'Max Harris' },
  { id: 4, name: 'Simon Moore' },
  { id: 5, name: 'Zoe Jackson' },
];

const calculateCompletedCounts = (data: any[]): CompletedCount[] => {
  const result: CompletedCount[] = [];

  // Create a set to store unique parents
  const parentNodes = new Set();
  // Loop through each node and identify the parents
  data.forEach((node) => {
    const parentHierarchy = node.hierarchy[0];
    const subChildParentHierarchy = node.hierarchy[1]?.trim() || ''; // Second-level hierarchy, with default value

    if (
      (parentHierarchy && !parentNodes.has(parentHierarchy)) ||
      !parentNodes.has(subChildParentHierarchy)
    ) {
      // Filter the immediate children of the parent
      const childNodes = data.filter(
        (child) => child.hierarchy[0] === parentHierarchy && child.hierarchy.length > 1
      );

      // Calculate completed count for immediate children
      const completedCount = childNodes.filter((child) => child.status === 'completed').length;

      // Filter the immediate children of the parent
      const immediateChildNodes: any = data.filter(
        (child) =>
          child.hierarchy[1]?.trim() === subChildParentHierarchy && child.hierarchy.length > 2
      );

      // Calculate completed count for immediate children
      const subChildCompletedCount = immediateChildNodes.filter(
        (child: any) => child.status === 'completed'
      ).length;

      // const totalCount = childNodes.length;

      result.push({
        parentHierarchy: parentHierarchy || '', // Ensure valid string value
        subChildParentHierarchy,
        completedCount,
        subChildCompletedCount,
        // totalCount,
      });

      // Mark this parent as processed
      parentNodes.add(parentHierarchy);
      if (subChildParentHierarchy) {
        parentNodes.add(subChildParentHierarchy);
      }
    }
  });

  return result;
};


const getTreeDataPath: DataGridPremiumProps['getTreeDataPath'] = (row) => row.hierarchy;

const Page = () => {
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // ------------------------------------- State Management --------------------------------------------------

  const [selectedOption, setSelectedOption] = useState('Completed');
  const [currentTab, setCurrentTab] = useState(0);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null
  const [uploadFileStatus, setUploadFileStatus] = React.useState<boolean>(false);
  const [assigneeCount, setAssigneeCount] = React.useState<any | null>(null); // Start with null

  const [open, setOpen] = useState(false);
  const [tabValue, setTabValue] = React.useState(0);
  const [openMediaDrawer, setOpenMediaDrawer] = React.useState<boolean>(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [files, setFiles] = useState<File[]>([]);

  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1368));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

  // Calculate completed child counts
  const completedCountsArray = calculateCompletedCounts(rows);

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);


  const handleClose = () => {
    console.log('Close Drawer');
    setOpenMediaDrawer(false);
    setAnchorEl(null);
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any) => {
    if (typeof name !== 'string' || !name.trim()) {
      return ''; // Return an empty string if name is undefined or not a string
    }

    const nameParts = name.split(' ');
    return nameParts.map((part: any) => part.trim()[0]?.toUpperCase() || '').join('');
  };

  const DrawerOpen = () => {
    setOpenDrawer(true);
  };

  const DrawerClose = () => {
    setOpenDrawer(false);
    setOpenMediaDrawer(false);
  };



  // ----------------------------------------------- Light Gallery ------------------------------------------------------
  const lightGallery = useRef<any>(null);
  const [dynamicEl, setDynamicEl] = useState([]);

  // Function to update dynamicEl based on row.media
  const updateDynamicEl = (media: any) => {
    const updatedDynamicEl = media.map((item: any) => ({ src: item, thumb: item }));
    setDynamicEl(updatedDynamicEl);
  };

  const onInit = useCallback((detail: any) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);

  // --------------------------------------------------------------------------------------------------------------------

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

  // ------------------------------------------------------------------------------------------

  const referenceDate = new Date(formatCustomCompleteDate('9/15/2024', storedDateFormat));
  const nextSevenDaysInitial = new Date(referenceDate.getTime() + 7 * 24 * 60 * 60 * 1000);


  const referenceThreeDate = new Date(formatCustomCompleteDate('9/19/2024', storedDateFormat));
  const nextThreeDaysInitial = new Date(referenceThreeDate.getTime() + 3 * 24 * 60 * 60 * 1000);

  const dataGridStylesListView = {
    '& .edited-cell': {
      backgroundColor: '#EDFCF2',
    },
    '& .MuiDataGrid-row:hover .row-hover-icon': {
      opacity: 1, // Show the icon on row hover
    },
  };

  // -------------------------------------------------------------------------------------------------

  const groupingColDef: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Field',
    minWidth: 750,
    flex: 0.3,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
       isTreeWithQuestions={true}
        setDrawerOpen={setOpenMediaDrawer}
        fontWeight1={500}
        completedCountsArray={completedCountsArray}
        lightGallery={lightGallery}
        updateDynamicEl={updateDynamicEl}
      />
    ),
  };

  const columns: GridColDef[] = [
    {
      field: 'fieldType',
      headerName: 'Field Type',
      minWidth: 200,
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
                Field Type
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
            <Box>
            {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'required',
      headerName: 'Required',
      minWidth: 160,
      flex: 0.1,
      display: 'flex',
      editable: false,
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
                Required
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
            <Box>
            {params.value}
            </Box>
          )}
        </>
      ),
    },
  ];

  useEffect(() => {
    const initialColors = rows.map((row: any, index: number) => ({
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
                alignItems="center"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.assets.assetMovement.index}
                    variant="h2"
                  >
                      Move Request
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    MR00042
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
  }, [isMounted, setComponent, openMediaDrawer, setOpenMediaDrawer]);

  return (
    <>
      <Stack>
        <Grid
          container
          spacing={2}
        >
          <Grid
            lg={12}
            md={12}
            xl={12}
            sm={12}
          >
            <Card>
              <div style={{ height: 'calc(100vh - 127px)' }}>
          
                  <StyledDataGrid
                    treeData
                    getTreeDataPath={getTreeDataPath}
                    groupingColDef={groupingColDef}
                    rows={rows}
                    columns={columns}
                    density={density}
                    onDensityChange={(newDensity) => setDensity(newDensity)}
                    className="editableDrawerTables multiple-headers"
                    sx={dataGridStylesListView}
                    pagination
                    hideFooter={true}
                    initialState={{
                      pagination: {
                        paginationModel: {
                          pageSize: 100,
                        },
                      },
                      columns: {
                        columnVisibilityModel: {
                          tags: false,
                        },
                      },
                      pinnedColumns: {
                        left: [(groupingColDef.leafField = 'Task')],
                      },
                    }}
                    disableVirtualization
                    cellSelection
                    pageSizeOptions={[25, 50, 100]}
                    checkboxSelection={false}
                    disableRowSelectionOnClick
                    disableAggregation
                    disableRowGrouping
                    onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                      if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                        event.defaultMuiPrevented = true;
                      }
                    }}
                    slots={{
                      toolbar: CustomToolbar,
                      noRowsOverlay: CustomNoRowsOverlay,
                      noResultsOverlay: CustomNoResultOverlay,
                    }}
                    slotProps={{
                      panel: {
                        anchorEl: filterButtonEl,
                      },
                      toolbar: {
                        setFilterButtonEl,
                        setFilterActive,
                        showFilterButton: false,
                        loadingState: loading,
                        showCreateButton: false,
                        showTrashButton: false,
                        buttonText: 'Create',
                        showCustomMenuAutoComplete: false,
                        showEllipsisMenuButton: false,
                        showEllipsisButton: false,
                        showCustomIconButtons: false,
                        customIconButtons: [
                          <Stack
                            alignItems="center"
                            direction="row"
                            flexWrap="wrap"
                            spacing={2}
                            ml={1}
                            key={0}
                          >
                            <FormControlLabel
                              value="start"
                              sx={{
                                '&.MuiFormControlLabel-root': {
                                  marginLeft: 0,
                                  '& .MuiTypography-root': {
                                    fontSize: '14px',
                                    fontWeight: 600,
                                  },
                                },
                              }}
                              control={
                                <Switch
                                  size="medium"
                                  sx={{
                                    marginX: '4px',
                                    '&.MuiSwitch-root': {
                                      height: '40px !important',
                                      width: '60px !important',
                                    },
                                    '& .MuiSwitch-track': {
                                      borderRadius: '12px',
                                    },
                                    '& .MuiSwitch-thumb': {
                                      marginLeft: '-4px',
                                      marginBottom: '2px',
                                      height: '20px',
                                      width: '20px',
                                    },
                                  }}
                                  defaultChecked
                                />
                              }
                              label="Autosave"
                              labelPlacement="start"
                            />
                            <Typography variant="caption">5 min ago</Typography>
                          </Stack>,
                        ],
                        menuItems: [
                          {
                            text: 'Change Status',
                            onClick: handleClose,
                          },
                          {
                            text: 'Change Due Date',
                            onClick: handleClose,
                          },
                        ],
                        showExportButton: false,
                        showDensitySelector: false,
                        showColumnsButton: false,
                        RowSelectionModel: rowSelectionModel,
                      },
                      columnsPanel: {
                        sx: {
                          [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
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
            </Card>
          </Grid>
        </Grid>
      </Stack>
      <TaskDetailsDrawer
        onClose={TaskDetailsDialog.handleClose}
        open={TaskDetailsDialog.open}
        tabValue={tabValue}
        currentQuestionIndex={currentQuestionIndex}
      />
      <CustomDrawer
        isOpen={openMediaDrawer}
        onClose={handleClose}
        title={'Details'}
        subTitle={
          'Asset Picture Upon Pickup'
        }
        contentPadding={1}
        drawerWidth={'30vw'}
        actionButton={
          <Stack
            direction="row"
            alignItems="center"
            gap={1}
          >
            <Button
              variant="text"
              color="inherit"
              onClick={() => {
                handleClose();
                handleFilesRemoveAll();
                setUploadFileStatus(false);
              }}
            >
              {uploadFileStatus ? 'Discard' : 'Cancel'}
            </Button>
            <Button
              disabled={!uploadFileStatus}
              variant="contained"
              onClick={() => {
                handleClose();
                handleFilesRemoveAll();
                setUploadFileStatus(false);
                showSnackbar('success', 'Uploaded file(s) have been saved successfully');
              }}
            >
              Save
            </Button>
          </Stack>
        }
        content={
          <Stack p={1}>
            <FileDropzone
              accept={{ 'image/*, document/*': [] }}
              caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
              files={files}
              onDrop={handleFilesDrop}
              onRemove={handleFileRemove}
              onRemoveAll={handleFilesRemoveAll}
              onUpload={() => {
                setUploadFileStatus(true);
                showSnackbar('success', 'File(s) uploaded successfully');
              }}
            />
          </Stack>
        }
      />
      <LightGallery
        onInit={onInit}
        addClass="lightGallery-Wrapper"
        dynamic={true}
        plugins={[lgZoom, lgThumbnail]}
        dynamicEl={dynamicEl}
      />
    </>
  );
};

export default Page;