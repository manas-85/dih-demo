'use client';

import React, { useCallback, useEffect, useState, useMemo, useRef, FC } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { paths } from 'src/paths';
import NextLink from 'next/link';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { AvatarGroup, Switch, Table, TableBody, TableCell, TableRow } from '@mui/material';
import { locationRows } from 'src/app/dashboard/my-projects/table-data/project-locations';
import { bulkUploadRows, defaultTicketRows } from 'src/app/dashboard/tickets/table-data/ticket-table';
import LinearProgress from '@mui/material/LinearProgress';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {
  Autocomplete,
  Select,
  MenuItem,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  TextField,
  Typography,
  SvgIcon,
  Skeleton,
  useMediaQuery,
  useTheme,
  Tooltip,
  Avatar,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMemo,
  faListCheck,
  faAngleDown,
  faPlus,
  faTrash,
  faCircleExclamation,
  faFileArrowUp,
  faFileArrowDown,
  faGears,
} from '@fortawesome/pro-light-svg-icons';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid, formatCustomCompleteDate } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  GridColDef,
  GridDensity,
  GridRowSelectionModel,
  GridFilterModel,
  GridPaginationModel,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  GridRenderCellParams,
  GridRenderEditCellParams,
  MuiEvent,
} from '@mui/x-data-grid-premium';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { faFlagPennant } from '@fortawesome/pro-solid-svg-icons';
import { SelectMultipleLocationDrawer } from 'src/app/dashboard/tickets/tickets-select-multi-location-drawer/selectMultiLocationsDrawer';
import CustomAssigneeEditComponent from 'src/custom-components/custom-assignee-edit/custom-assignee-edit';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import { faCircleCheck } from '@fortawesome/pro-regular-svg-icons';
import type {
  User,
  MaintenanceRowType,
  TravelExpenseRowType,
  AssetDecomRowType,
  EditedCells,
  Params,
  AppliedFilters,
  BulkUpdateDrawerProps,
} from './types';
export type { TaskRow } from './types';
import type { TaskRow } from './types';
import {
  TicketType,
  maintenanceType,
  assetsType,
  travelExpenseType,
  deploymentType,
  operationType,
  inspectionType,
  locations,
  employee,
  drivers,
  travelFrom,
  travelTo,
  users,
  tempRowsMaintenance,
  tempRowsTravelExpense,
  tempRowsAssetDecom,
} from './data/mock-data';
export { tempRowsMaintenance, tempRowsTravelExpense, tempRowsAssetDecom } from './data/mock-data';
import {
  generateAvatarInitials,
  validateDateFormat,
  getCellClass,
  getCellClassForRow,
  getRowsWithErrorCells,
  getTicketFormOptions,
} from './utils';
import { useProgressTimer } from './hooks/useProgressTimer';
import { BulkMethodSelection } from './steps/BulkMethodSelection';
import { MaintenanceDataGrid } from './steps/grids/MaintenanceDataGrid';
import { TravelExpenseDataGrid } from './steps/grids/TravelExpenseDataGrid';
import { AssetDecomDataGrid } from './steps/grids/AssetDecomDataGrid';

export const BulkCreationDrawer: FC<BulkUpdateDrawerProps> = ({
  onNext,
  closeDrawer,
  currentStep = 0,
  onUpdateStepper,
  setUploadDone,
  setImportSuccessful,
  setImportDone,
  isValidateDone,
  isReviewDone,
  setReviewDone,
  formNextEnable = false,
  resetForm = false,
  isErrorEditable = false,
  setErrorEditable,
  setRowWithErrors,
}) => {
  const loading = useLoadingDelay(1000);
  const theme = useTheme();
  const { showSnackbar } = useUI();

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);

  const [isImportSuccess, setImportSuccess] = useState(false);
  const [hover1, setHover1] = useState(false);
  const [hover2, setHover2] = useState(false);
  const [isMethod, setMethod] = useState<string>('');

  const [files, setFiles] = useState<File[]>([]);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [density, setDensity] = useState<GridDensity>(() => {
    const stored = localStorage.getItem('gridDensity');
    return (stored?.toLowerCase() || 'standard') as GridDensity;
  });
  const [allFieldsSelected, setAllFieldsSelected] = useState(true);
  const [isUploadDocumentComplete, setUploadDocumentComplete] = useState<boolean>(false);
  const [showProcessing, setShowProcessing] = useState(false);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/assets/template-file.xlsx';
    link.download = 'template-file.xlsx';
    link.click();
  };

  const uploadTimer = useProgressTimer({
    onComplete: () => {
      showSnackbar('success', 'File uploaded successfully');
      if (setUploadDone) {
        setUploadDone(true);
      }
      setUploadDocumentComplete(true);
    },
  });
  const { progress, showProgress, start: startCounter } = uploadTimer;

  const downloadTimer = useProgressTimer({
    onComplete: () => {
      showSnackbar('success', 'Template ready for download');
      handleDownload();
    },
  });
  const { progress: progressDownload, showProgress: showDownloadProgress, start: startDownloadCounter } = downloadTimer;
  const [bannerState, setBannerState] = useState<boolean>(true);
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const [isDeleteDialog, setDeleteDialog] = useState(false);
  const [isUploadDialog, setUploadDialog] = useState(false);
  const [locationTaskAssign, setLocationTaskAssign] = React.useState<TaskRow[]>(bulkUploadRows);
  const [errorRows, setErrorRows] = React.useState<TaskRow[]>([]);
  const totalRows = locationTaskAssign.length + 42; // Total number of rows (including the 42 additional rows)
  const successfulRows = totalRows - errorRows.length; // Number of successful rows

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles(prevFiles => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles(prevFiles => prevFiles.filter(_file => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const handleBannerStateChange = (state: boolean) => {
    setBannerState(false);
  };


  const [drawerOpen, setDraweropen] = useState<boolean>(false);
  const [multipleLocationDrawer, setMultipleLocationDrawer] = useState<boolean>(false);
  const [selectedTicketType, setSelectedTicketType] = useState<string[]>([]);
  const [selectedTicketTypeDownload, setSelectedTicketTypeDownload] = useState<string[]>([]);
  const [selectedTicketFormDownload, setSelectedTicketFormDownload] = useState<string[]>([]);
  const [selectedProjectDownload, setSelectedProjectDownload] = useState<string[]>([]);
  const [summaryText, setSummaryText] = useState('');
  const [selectedTicketForm, setSelectedTicketForm] = useState<string[]>([]);
  const [selectedTravelFrom, setSelectedTravelFrom] = useState<string[]>([]);
  const [isStartDate, setStartDate] = useState<Date | null>(null);
  const [isEndDate, setEndDate] = useState<Date | null>(null);
  const [selectedTravelTo, setSelectedTravelTo] = useState<string[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<string[]>([]);
  const [singleLocationSelected, setSingleLocationSelected] = useState(false);
  const [singleLocationMaintenanceSelected, setSingleLocationMaintenanceSelected] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');
  const [locationMaintenanceInputValue, setLocationMaintenanceInputValue] = useState('');
  const [selectedLocations, setSelectedLocations] = useState(false);
  const [selectedMaintenanceLocations, setSelectedMaintenanceLocations] = useState(false);

  const [storedDateFormat] = useState(() => localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)');

  const [selectedMaintenanceRows, setSelectedMaintenanceRows] = React.useState<GridRowSelectionModel>([]);
  const showPagination = locationTaskAssign.length >= 100; // Determine if pagination should be shown
  const [selectedLocationMaintenanceRows, setSelectedLocationMaintenanceRows] = React.useState<string[]>([]);
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const { changeMenu, toggleMenu } = useUI();
  const [navMenu, setNavMenu] = useState<boolean>(false);


  const appliedFilterCount = 0;
  const resetFilters = () => {};
  const onCustomFilterButtonClick = () => {};


  useEffect(() => {
    const initialColors = defaultTicketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, []);

  // ---------------------------------------------------------------------------------------------------------------------------

  const handleDrawerClose = () => {
    setDraweropen(false);
  };

  const handleMultipleLocationDrawerClose = () => {
    setMultipleLocationDrawer(false);
  };



  const renderDynamicFields = () => {
    switch (selectedTicketType[0]) {
      case 'Maintenance':
        return (
          <>
            <TableRow>
              <TableCell className='longHeight-Attachmentlabel'>Attachments</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption='Upload files (.PDF, .DOCX, .PNG, .JPG, .CSV) – Max size: 10MB'
                  files={files}
                  onDrop={handleFilesDrop}
                  onRemove={handleFileRemove}
                  onRemoveAll={handleFilesRemoveAll}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder='Add Description'
                  className='no-label-textarea-field'
                  multiline={true}
                  rows={3}
                  sx={{
                    flexGrow: 1,
                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                      borderColor: 'neutral.200',
                    },
                    '& .MuiFormLabel-asterisk': {
                      color: 'error.main',
                    },
                    '& .MuiInputBase-root': {
                      overflow: 'hidden',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography color={'text.primary'}>
                  <strong>Linkages</strong>
                </Typography>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Link Tickets</TableCell>
              <TableCell>
                <Switch
                  size='medium'
                  sx={{
                    '&.MuiSwitch-root': {
                      // height: '40px !important',
                      width: '60px !important',
                    },
                    '& .MuiSwitch-track': {
                      borderRadius: '12px',
                    },
                    '& .MuiSwitch-thumb': {
                      marginBottom: '4px',
                      height: '20px',
                      width: '20px',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
          </>
        );

      case 'Assets':
        return (
          <>
            <TableRow>
              <TableCell className='longHeight-Attachmentlabel'>Attachments</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption='Upload files (.PDF, .DOCX, .PNG, .JPG, .CSV) – Max size: 10MB'
                  files={files}
                  onDrop={handleFilesDrop}
                  onRemove={handleFileRemove}
                  onRemoveAll={handleFilesRemoveAll}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder='Add Description'
                  className='no-label-textarea-field'
                  multiline={true}
                  rows={3}
                  sx={{
                    flexGrow: 1,
                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                      borderColor: 'neutral.200',
                    },
                    '& .MuiFormLabel-asterisk': {
                      color: 'error.main',
                    },
                    '& .MuiInputBase-root': {
                      overflow: 'hidden',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography color={'text.primary'}>
                  <strong>Linkages</strong>
                </Typography>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Link Assets</TableCell>
              <TableCell>
                <Switch
                  size='medium'
                  sx={{
                    '&.MuiSwitch-root': {
                      // height: '40px !important',
                      width: '60px !important',
                    },
                    '& .MuiSwitch-track': {
                      borderRadius: '12px',
                    },
                    '& .MuiSwitch-thumb': {
                      marginBottom: '4px',
                      height: '20px',
                      width: '20px',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Link Move Request</TableCell>
              <TableCell>
                <Switch
                  size='medium'
                  sx={{
                    '&.MuiSwitch-root': {
                      // height: '40px !important',
                      width: '60px !important',
                    },
                    '& .MuiSwitch-track': {
                      borderRadius: '12px',
                    },
                    '& .MuiSwitch-thumb': {
                      marginBottom: '4px',
                      height: '20px',
                      width: '20px',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
          </>
        );

      case 'Travel Expense':
        return (
          <>
            <TableRow>
              <TableCell className='longHeight-Attachmentlabel'>Attachments</TableCell>
              <TableCell>
                <FileDropzone
                  accept={{ 'image/*, document/*': [] }}
                  caption='Upload files (.PDF, .DOCX, .PNG, .JPG, .CSV) – Max size: 10MB'
                  files={files}
                  onDrop={handleFilesDrop}
                  onRemove={handleFileRemove}
                  onRemoveAll={handleFilesRemoveAll}
                />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Description</TableCell>
              <TableCell>
                <TextField
                  fullWidth
                  placeholder='Add Description'
                  className='no-label-textarea-field'
                  multiline={true}
                  rows={3}
                  sx={{
                    flexGrow: 1,
                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                      borderColor: 'neutral.200',
                    },
                    '& .MuiFormLabel-asterisk': {
                      color: 'error.main',
                    },
                    '& .MuiInputBase-root': {
                      overflow: 'hidden',
                    },
                  }}
                />
              </TableCell>
            </TableRow>
          </>
        );

      default:
        return null;
    }
  };

  const renderCreateBulkStep = () => {
    switch (selectedTicketType[0]) {
      case 'Maintenance':
        return (
          <MaintenanceDataGrid
            loading={loading}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            avatarBackgroundColors={avatarBackgroundColors}
            setEditedCells={setEditedCells}
            storedDateFormat={storedDateFormat}
            onOpenLocationDrawer={() => setDraweropen(true)}
          />
        );

      case 'Assets':
        return (
          <AssetDecomDataGrid
            mode='location-select'
            loading={loading}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            editedCells={editedCells}
            setEditedCells={setEditedCells}
            avatarBackgroundColors={avatarBackgroundColors}
            storedDateFormat={storedDateFormat}
          />
        );

      case 'Travel Expense':
        return (
          <TravelExpenseDataGrid
            loading={loading}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            avatarBackgroundColors={avatarBackgroundColors}
            setEditedCells={setEditedCells}
            storedDateFormat={storedDateFormat}
          />
        );

      default:
        return null;
    }
  };



  const handleTicketTypeChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketType = (newValue ?? '') as string;
    setSelectedTicketType([newTicketType]);

    // If the Ticket Form (Workflow) is already selected, trigger stepper update
    if (selectedTicketForm[0]) {
      onUpdateStepper?.(newTicketType, selectedTicketForm[0]); // Using optional chaining
    }
  };

  const handleTicketFormChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketForm = (newValue ?? '') as string;
    setSelectedTicketForm([newTicketForm]);

    // Trigger stepper update based on selected type and form
    if (selectedTicketType[0]) {
      onUpdateStepper?.(selectedTicketType[0], newTicketForm); // Using optional chaining
    }
  };

  const handleTicketTypeDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketType = (newValue ?? '') as string;
    setSelectedTicketTypeDownload([newTicketType]);
  };

  const handleTicketFormDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newTicketForm = (newValue ?? '') as string;
    setSelectedTicketFormDownload([newTicketForm]);
  };

  const handleProjectDownloadChange = (_: React.SyntheticEvent, newValue: string | null) => {
    const newProject = (newValue ?? '') as string;
    setSelectedProjectDownload([newProject]);
  };

  const handleClearAllChange = () => {
    setSelectedProjectDownload(['']);
    setSelectedTicketTypeDownload(['']);
    setSelectedTicketFormDownload(['']);
    setSummaryText('');
    setSelectedLocations(false);
    setSingleLocationSelected(false);
    setLocationInputValue('');
  };


  const renderEditInputCell: GridColDef['renderCell'] = params => {
    // return <CustomEditComponent {...params} />;
    return (
      <CustomAssigneeEditComponent
        {...params} // Pass down all the parameters to the custom edit component
        assignedRows={locationTaskAssign}
        setAssignedRows={setLocationTaskAssign}
        setEditedCells={setEditedCells}
        rowDataset={bulkUploadRows}
        avatarBackgroundColors={avatarBackgroundColors}
      />
    );
  };
  const renderLimitedTags = (params: GridRenderCellParams) => {
    return (
      <>
        <Box>
          <Stack
            direction='row'
            gap={0.5}
            alignItems='center'
            sx={{
              '& .MuiAvatar-circular.MuiAvatar-colorDefault': {
                width: 24,
                height: 24,
              },
            }}
          >
            {params.value.length > 1 ? (
              <AvatarGroup max={3}>
                {/* Render Avatars for each item in params.value */}
                {params.value.map((item: string, index: number) => (
                  <Tooltip title={item} key={index}>
                    <Avatar
                      sx={{
                        width: 24,
                        height: 24,
                        marginRight: '0 !important',
                        backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || 'background.paper',
                      }}
                    >
                      {generateAvatarInitials(item)}
                    </Avatar>
                  </Tooltip>
                ))}
              </AvatarGroup>
            ) : params.value && params.value.length === 1 ? ( // Check if params.value is truthy and non-empty
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    mr: 1,
                    backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || 'background.paper',
                  }}
                >
                  {generateAvatarInitials(params.value)}
                </Avatar>
                {params.value}
              </div>
            ) : (
              <Typography variant='body2' color='text.secondary'>
                Please Select
              </Typography>
            )}
          </Stack>
        </Box>
      </>
    );
  };


  useEffect(() => {
    const rowsWithErrorCells = getRowsWithErrorCells(locationTaskAssign);
    setErrorRows(rowsWithErrorCells);
    if (setRowWithErrors) {
      setRowWithErrors(rowsWithErrorCells);
    }
  }, [locationTaskAssign]);

  useEffect(() => {
    if (
      /* selectedTicketTypeDownload[0] !== '' &&
      selectedTicketTypeDownload.length > 0 &&
      selectedTicketFormDownload[0] !== '' &&
      selectedTicketFormDownload.length > 0 &&
      selectedProjectDownload[0] !== '' &&
      selectedProjectDownload.length > 0 &&
      selectedLocations */

      selectedTicketTypeDownload[0] !== '' &&
      selectedTicketTypeDownload.length > 0 &&
      selectedTicketFormDownload[0] !== '' &&
      selectedTicketFormDownload.length > 0
    ) {
      setAllFieldsSelected(false);
    } else {
      setAllFieldsSelected(true);
    }
  }, [selectedTicketTypeDownload, selectedTicketFormDownload, selectedProjectDownload]);

  useEffect(() => {
    const storedValue = localStorage.getItem('changeMenu');
    setNavMenu(storedValue ? JSON.parse(storedValue) : false);
  }, [navMenu]);

  const updateLocationTaskAssign = (id: number, field: keyof TaskRow, value: string | string[] | Date | null) => {
    setLocationTaskAssign(prevRows => {
      const updatedRows = prevRows.map(row => (row.id === id ? { ...row, [field]: value } : row));
      const rowsWithErrorCells = getRowsWithErrorCells(updatedRows);
      setErrorRows(rowsWithErrorCells);
      if (setRowWithErrors) {
        setRowWithErrors(rowsWithErrorCells);
      }
      return updatedRows;
    });
  };

  const setLocalStorage = () => {
    localStorage.setItem('changeMenu', JSON.stringify(!navMenu));
    setNavMenu(!navMenu);
  };

  const CustomEditCell = (params: GridRenderEditCellParams) => {
    const { id, field, value } = params;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      let newValue: string | Date | null = event.target.value;

      if (params.colDef.type === 'date') {
        newValue = event.target.value ? new Date(event.target.value) : null;
      }

      params.api?.setEditCellValue({ id, field, value: newValue }, event);
      updateLocationTaskAssign(id as number, field as keyof TaskRow, newValue);
    };

    // Conditionally render a date picker or text field based on the column type
    return params.colDef.type === 'date' ? (
      <TextField
        type='date'
        value={value ? value?.toISOString().split('T')[0] : ''} // Format date for input type="date"
        onChange={handleChange}
        variant='outlined'
        size='small'
        fullWidth
      />
    ) : (
      <TextField value={value || ''} onChange={handleChange} variant='outlined' size='small' />
    );
  };

  const [popoverAnchorEl, setPopoverAnchorEl] = React.useState<HTMLElement | null>(null);

  const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>) => {
    setPopoverAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setPopoverAnchorEl(null);
  };

  const openPopover = Boolean(popoverAnchorEl);

  const ticketsColumns: GridColDef[] = [
    {
      field: 'ticket',
      headerName: 'Location ID',
      minWidth: macSize && !laptopSize && !laptopSmallSize ? 180 : laptopSize && !laptopSmallSize ? 130 : laptopSmallSize ? 130 : 235,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Location ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={180} />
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
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'streetAddress',
      headerName: 'Street Address',
      minWidth: macSize ? 180 : 250,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      editable: isErrorEditable ? true : false,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Street Address
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
      renderEditCell: CustomEditCell,
    },
    {
      field: 'plannedDate',
      headerName: 'Planned Date',
      editable: isErrorEditable ? true : false,
      minWidth: 160,
      flex: 0.1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      type: 'date',
      pastedValueParser: (value, params) => {
        return validateDateFormat(value) ? new Date(value) : params.value;
      },
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Planned Date
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={150} />
          ) : (
            <>
              <Tooltip
                title={
                  <>
                    <Typography variant='h6'>Missing Data</Typography>
                    <List>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon sx={{ mr: 1 }}>
                          <SvgIcon
                            sx={{
                              fontSize: 14,
                              color: theme => (theme.palette.mode === 'dark' ? '#10B981' : '#10B981'),
                            }}
                          >
                            <FontAwesomeIcon icon={faCircleCheck} />
                          </SvgIcon>
                        </ListItemIcon>
                        <ListItemText primary={<Typography variant='body2'>Single-line item</Typography>} />
                      </ListItem>
                    </List>
                  </>
                }
                placement='right'
                arrow
              >
                <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
                  {formatCustomCompleteDate(params.value, storedDateFormat)}
                  <Box sx={{ position: 'absolute', right: 0, top: '16px' }}>
                    <SvgIcon
                      sx={{
                        fontSize: 14,
                        color: theme => (theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900'),
                        ml: '4px',
                      }}
                    >
                      <FontAwesomeIcon icon={faCircleExclamation} />
                    </SvgIcon>
                  </Box>
                </Box>
              </Tooltip>
            </>
          )}
        </>
      ),
      renderEditCell: isErrorEditable ? CustomEditCell : undefined,
    },
    {
      field: 'assigne1',
      headerName: 'Assigne 1',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne1: newValue };
      },
    },
    {
      field: 'assigne2',
      headerName: 'Assigne 2',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne2: newValue };
      },
    },
    {
      field: 'assigne3',
      headerName: 'Assigne 3',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne3: newValue };
      },
    },
    {
      field: 'assigne4',
      headerName: 'Assigne 4',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne4: newValue };
      },
    },
    {
      field: 'description',
      headerName: 'Description',
      minWidth: macSize ? 250 : 350,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      editable: isErrorEditable ? true : false,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Description
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Box
              sx={{
                width: '100%',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
      renderEditCell: CustomEditCell,
    },
    {
      field: 'comments',
      headerName: 'Comments',
      minWidth: macSize ? 180 : 250,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      editable: isErrorEditable ? true : false,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Comments
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
      renderEditCell: CustomEditCell,
    },
  ];

  useEffect(() => {
    const initialColors = tempRowsMaintenance.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isValidateDone && errorRows.length === 0) {
      setImportSuccess(true);
      if (setImportDone) {
        setImportDone(true);
      }
      if (setImportSuccessful) {
        setImportSuccessful(true);
      }
    }
  }, [isValidateDone, errorRows]);

  return (
    <>
      <Grid container>
        <Grid xl={12} lg={12} sx={{ margin: '0 auto' }}>
          <Stack alignItems='center' sx={{ width: '100%', height: '100%' }}>
            {currentStep === 0 && (
              <BulkMethodSelection
                onNext={onNext}
                onSelectMethod={setMethod}
                onUpdateStepper={onUpdateStepper}
                resetForm={resetForm}
                setSelectedTicketType={setSelectedTicketType}
                setSelectedTicketForm={setSelectedTicketForm}
              />
            )}
            {currentStep === 1 && isMethod === 'Step-by-Step Guide' && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    marginBottom: '8px !important',
                  }}
                >
                  <Grid xl={8} lg={12} sx={{ margin: 'auto' }}>
                    <Stack
                      display='flex'
                      justifyContent='center'
                      alignItems='center'
                      mt={2}
                      sx={{
                        maxWidth: '1250px',
                        height: '100%',
                        // backgroundColor: 'lightCoral',
                      }}
                    >
                      <Table
                        className='editable-tasks-drawer noRowBorders standardPadding'
                        sx={{
                          minWidth: 700,
                          '& .MuiTableCell-body:first-child': {
                            width: '226px',
                            color: 'text.secondary',
                          },
                        }}
                      >
                        <TableBody>
                          <TableRow>
                            <TableCell>
                              Type <sup className='required-asterisk'>*</sup>
                            </TableCell>
                            <TableCell>
                              <Autocomplete
                                id='TicketType'
                                className='no-label-autocomplete-field'
                                fullWidth
                                options={TicketType.map(type => type.name).concat(selectedTicketType)}
                                // onChange={(_, newValue) => {
                                //   setSelectedTicketType([(newValue ?? '') as string]);
                                // }}
                                // value={selectedTicketType[0]}
                                onChange={handleTicketTypeChange}
                                value={selectedTicketType.length > 0 && selectedTicketType[0] !== '' ? selectedTicketType[0] : null}
                                filterSelectedOptions
                                sx={{
                                  '& .MuiFilledInput-root': {
                                    pt: 1,
                                    pb: 0,
                                  },
                                  '& .MuiInputBase-input': { marginTop: '8px' },
                                }}
                                ChipProps={{
                                  size: 'small',
                                }}
                                renderInput={params => <TextField {...params} placeholder='Select Type' />}
                              />
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>
                              Form <sup className='required-asterisk'>*</sup>
                            </TableCell>
                            <TableCell>
                              <Autocomplete
                                id='ticketform'
                                className='no-label-autocomplete-field'
                                options={getTicketFormOptions(selectedTicketType[0])}
                                // onChange={(_, newValue) => {
                                //   setSelectedTicketForm([(newValue ?? '') as string]);
                                //   localStorage.setItem('formNextStep', formNextStep.toString());
                                // }}
                                onChange={handleTicketFormChange}
                                value={selectedTicketForm.length > 0 && selectedTicketForm[0] !== '' ? selectedTicketForm[0] : null}
                                filterSelectedOptions
                                sx={{
                                  '& .MuiFilledInput-root': {
                                    pt: 1,
                                    pb: 0,
                                  },
                                  '& .MuiInputBase-input': { marginTop: '8px' },
                                }}
                                ChipProps={{
                                  size: 'small',
                                }}
                                renderInput={params => <TextField {...params} placeholder='Select Form' />}
                              />
                            </TableCell>
                          </TableRow>
                          {selectedTicketForm.length > 0 && selectedTicketForm[0] !== '' && renderDynamicFields()}
                        </TableBody>
                      </Table>
                    </Stack>
                  </Grid>
                </Box>
              </>
            )}
            {currentStep === 2 && isMethod === 'Step-by-Step Guide' && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    height: '100%',
                    // paddingBottom: '8px !important',
                    // backgroundColor: 'lightCoral',
                  }}
                >
                  {selectedTicketForm.length > 0 && selectedTicketForm[0] !== '' && renderCreateBulkStep()}
                </Box>
              </>
            )}
            {currentStep === 3 && isMethod === 'Step-by-Step Guide' && (
              <Box sx={{ width: '100%', height: '100%' }}>
                <AssetDecomDataGrid
                  mode='editable-grid'
                  loading={loading}
                  density={density}
                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                  editedCells={editedCells}
                  setEditedCells={setEditedCells}
                  avatarBackgroundColors={avatarBackgroundColors}
                  storedDateFormat={storedDateFormat}
                />
              </Box>
            )}
            {currentStep === 1 && isMethod === 'Bulk Upload' && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    height: 'calc(100vh - 90px)',
                    marginBottom: '8px !important',
                  }}
                >
                  <Stack
                    /* my={laptopSmallSize ? 8 : 24} */
                    alignItems='center'
                    sx={{ width: '100%', height: '100%' }}
                  >
                    <Grid xl={8} lg={12} sx={{ margin: 'auto' }}>
                      <Stack display='flex' justifyContent='center' gap={5.25} direction='row' alignItems='center' sx={{ minWidth: '70%' }}>
                        <Box
                          sx={{ height: '500px', width: '500px', position: 'relative' }}
                          onMouseEnter={() => setHover2(true)}
                          onMouseLeave={() => setHover2(false)}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              border: hover2 ? `2px solid ${theme.palette.primary.main}` : 'none',
                              borderRadius: '20px',
                              pointerEvents: 'none',
                            }}
                          />
                          <Card sx={{ height: '100%', width: '100%' }}>
                            <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                              <Stack
                                sx={
                                  {
                                    /* height: '80px',
                                  width: '80px',
                                  backgroundColor: 'primary.main',
                                  borderRadius: '20px', */
                                  }
                                }
                              >
                                <SvgIcon sx={{ fontSize: '60px', color: 'primary.main' }}>
                                  <FontAwesomeIcon icon={faFileArrowDown} />
                                </SvgIcon>
                              </Stack>
                              <Stack my={3} gap={1} sx={{ width: '100%' }}>
                                <Typography variant='h6'>Download Template</Typography>
                                <Typography variant='body2'>
                                  Select Ticket Type and Form to generate a template. Fill in the sheet and upload it to create tickets in bulk
                                </Typography>
                              </Stack>
                              <Stack spacing={2}>
                                <Autocomplete
                                  fullWidth
                                  options={TicketType.map(type => type.name).concat(selectedTicketTypeDownload)}
                                  onChange={handleTicketTypeDownloadChange}
                                  value={selectedTicketTypeDownload.length > 0 && selectedTicketTypeDownload[0] !== '' ? selectedTicketTypeDownload[0] : null}
                                  filterSelectedOptions
                                  ChipProps={{
                                    size: 'small',
                                  }}
                                  renderInput={params => <TextField {...params} label='Ticket Type' required />}
                                />

                                <Autocomplete
                                  fullWidth
                                  disabled={selectedTicketTypeDownload[0] !== '' && selectedTicketTypeDownload.length > 0 ? false : true}
                                  options={deploymentType.map(type => type.name).concat(selectedTicketFormDownload)}
                                  onChange={handleTicketFormDownloadChange}
                                  value={selectedTicketFormDownload.length > 0 && selectedTicketFormDownload[0] !== '' ? selectedTicketFormDownload[0] : null}
                                  filterSelectedOptions
                                  ChipProps={{
                                    size: 'small',
                                  }}
                                  renderInput={params => <TextField {...params} label='Ticket Form' required />}
                                />

                                {showDownloadProgress && <LinearProgress variant='determinate' value={progressDownload} />}

                                <Stack flexDirection='row' gap={2}>
                                  <Button onClick={startDownloadCounter} variant='contained' color='primary' disabled={allFieldsSelected}>
                                    Download
                                  </Button>
                                  <Button
                                    onClick={handleClearAllChange}
                                    variant='contained'
                                    color='primary'
                                    disabled={selectedTicketTypeDownload[0] !== '' && selectedTicketTypeDownload.length > 0 ? false : true}
                                  >
                                    Clear
                                  </Button>
                                </Stack>
                              </Stack>
                            </CardContent>
                          </Card>
                        </Box>

                        <Box
                          sx={{
                            height: '500px',
                            width: '500px',
                            position: 'relative',
                          }}
                          onMouseEnter={() => setHover1(true)}
                          onMouseLeave={() => setHover1(false)}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              border: hover1 ? `2px solid ${theme.palette.primary.main}` : 'none',
                              borderRadius: '20px',
                              pointerEvents: 'none',
                            }}
                          />
                          <Card sx={{ height: '100%', width: '100%' }}>
                            <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                              <Stack
                                sx={
                                  {
                                    /* height: '80px',
                                  width: '80px',
                                  backgroundColor: 'success.main',
                                  borderRadius: '20px', */
                                  }
                                }
                              >
                                <SvgIcon sx={{ fontSize: '60px', color: 'success.main' }}>
                                  <FontAwesomeIcon icon={faFileArrowUp} />
                                </SvgIcon>
                              </Stack>
                              <Stack my={3} gap={1} sx={{ width: '100%' }}>
                                <Typography variant='h6'>Upload Template</Typography>
                                <Typography variant='body2'>To create tickets in bulk, upload your prepared template</Typography>
                              </Stack>
                              <Stack>
                                <FileDropzone
                                  accept={{ 'document/*': ['.csv', '.xlsx'] }}
                                  caption='Upload an Excel or CSV file to create tickets in bulk'
                                  maxFiles={1}
                                  multiple={false}
                                  files={files}
                                  onDrop={handleFilesDrop}
                                  onRemove={handleFileRemove}
                                  onRemoveAll={handleFilesRemoveAll}
                                  removeAllText='Discard'
                                  onUpload={startCounter}
                                  uploadDone={isUploadDocumentComplete}
                                />
                                {showProgress && (
                                  <Stack mt={1} gap={0.5} flexDirection={'row'} alignItems={'center'}>
                                    <Box sx={{ width: '100%', mr: 1 }}>
                                      <LinearProgress variant='determinate' value={progress} />
                                    </Box>
                                    <Box sx={{ minWidth: 35 }}>
                                      <Typography variant='body2' color='text.secondary'>{`${Math.round(progress)}%`}</Typography>
                                    </Box>
                                  </Stack>
                                )}
                              </Stack>
                            </CardContent>
                          </Card>
                        </Box>
                      </Stack>
                    </Grid>
                  </Stack>
                </Box>
              </>
            )}
            {currentStep === 2 && isMethod === 'Bulk Upload' && (
              <>
                {!isImportSuccess ? (
                  <Box
                    sx={{
                      width: '100%',
                      marginBottom: '8px !important',
                    }}
                  >
                    <Grid xl={12} lg={12} sx={{ margin: 'auto' }}>
                      <Stack
                        display='flex'
                        justifyContent='center'
                        alignItems='center'
                        mt={isErrorEditable ? 0 : 2}
                        px={2}
                        sx={{
                          height: '100%',
                        }}
                      >
                        <Stack spacing={2} sx={{ width: '100%' }}>
                          {!isErrorEditable && (
                            <>
                              <Stack flexDirection='row' gap={2}>
                                <Alert severity='error' sx={{ flexGrow: 1 }}>
                                  {errorRows.length} rows failed validation. Please fix the errors and validate again
                                </Alert>
                                <Button
                                  sx={{ minWidth: '98px' }}
                                  onClick={() => {
                                    if (setErrorEditable) {
                                      setErrorEditable(true);
                                    }

                                    if (setReviewDone) {
                                      setReviewDone(true);
                                    }
                                  }}
                                >
                                  Review
                                </Button>
                              </Stack>
                              <Stack flexDirection='row' gap={2}>
                                <Alert severity='success' sx={{ flexGrow: 1 }}>
                                  {successfulRows} rows successfully validated and uploaded
                                </Alert>
                                <Button
                                  onClick={() => {
                                    setUploadDialog(true);
                                  }}
                                >
                                  Proceed
                                </Button>
                              </Stack>
                            </>
                          )}
                          <>
                            {!isReviewDone ? (
                              <div
                                style={{
                                  height: isErrorEditable ? 'calc(100vh - 156px)' : 'calc(100vh - 246px)',
                                  width: '100%',
                                }}
                              >
                                <StyledDataGrid
                                  className='editableDrawerTables'
                                  rows={locationTaskAssign}
                                  columns={ticketsColumns}
                                  density={density}
                                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                                  disableVirtualization
                                  sx={dataGridStylesListView}
                                  pagination={showPagination}
                                  initialState={{
                                    pagination: {
                                      paginationModel: {
                                        pageSize: 100,
                                      },
                                    },
                                    columns: {
                                      columnVisibilityModel: {
                                        plannedDate: true,
                                      },
                                    },
                                    pinnedColumns: {
                                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
                                    },
                                  }}
                                  getRowClassName={(params: { row: { status: string } }) => `super-app-theme--${params.row.status}`}
                                  pageSizeOptions={[25, 50, 100]}
                                  checkboxSelection
                                  disableRowSelectionOnClick
                                  disableAggregation
                                  disableRowGrouping
                                  hideFooterRowCount
                                  hideFooter
                                  hideFooterSelectedRowCount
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
                                      anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                                      ...(isFilterActive === false && {
                                        placement: 'bottom-end',
                                      }),
                                    },
                                    toolbar: {
                                      setColumnsButtonEl,
                                      setFilterActive,
                                      loadingState: loading,
                                      RowSelectionModel: rowSelectionModel,
                                      onCustomFilterButtonClick,
                                      showCustomFilterButton: false,
                                      appliedFilterCount, // Use memoized filter count here
                                      resetFilters,
                                      showCreateButton: false,
                                      showFilterButton: false,
                                      showColumnsButton: false,
                                      showDensitySelector: false,
                                      showTrashButton: true,
                                      onTrashButtonClick: () => {
                                        setDeleteDialog(true);
                                      },
                                      showEllipsisMenuButton: false,
                                      showEllipsisButton: false,
                                    } as any,
                                    columnsPanel: {
                                      sx: {
                                        [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                                          display: 'none',
                                        },
                                      },
                                    },
                                  }}
                                  onRowSelectionModelChange={(newRowSelectionModel: GridRowSelectionModel) => {
                                    {
                                      newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                                    }
                                  }}
                                />
                              </div>
                            ) : (
                              <div
                                style={{
                                  height: isErrorEditable ? 'calc(100vh - 156px)' : 'calc(100vh - 246px)',
                                  width: '100%',
                                }}
                              >
                                <StyledDataGrid
                                  className='editableDrawerTables'
                                  rows={locationTaskAssign}
                                  columns={ticketsColumns}
                                  density={density}
                                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                                  disableVirtualization
                                  sx={dataGridStylesListView}
                                  pagination={showPagination}
                                  initialState={{
                                    pagination: {
                                      paginationModel: {
                                        pageSize: 100,
                                      },
                                    },
                                    columns: {
                                      columnVisibilityModel: {
                                        plannedDate: true,
                                      },
                                    },
                                    pinnedColumns: {
                                      left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
                                    },
                                  }}
                                  getRowClassName={(params: { row: { status: string } }) => `super-app-theme--${params.row.status}`}
                                  pageSizeOptions={[25, 50, 100]}
                                  checkboxSelection
                                  disableRowSelectionOnClick
                                  disableAggregation
                                  disableRowGrouping
                                  hideFooterRowCount
                                  hideFooter
                                  hideFooterSelectedRowCount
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
                                      anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                                      ...(isFilterActive === false && {
                                        placement: 'bottom-end',
                                      }),
                                    },
                                    toolbar: {
                                      setColumnsButtonEl,
                                      setFilterActive,
                                      loadingState: loading,
                                      RowSelectionModel: rowSelectionModel,
                                      onCustomFilterButtonClick,
                                      showCustomFilterButton: false,
                                      appliedFilterCount, // Use memoized filter count here
                                      resetFilters,
                                      showCreateButton: false,
                                      showFilterButton: false,
                                      showColumnsButton: false,
                                      showDensitySelector: false,
                                      showTrashButton: true,
                                      onTrashButtonClick: () => {
                                        setDeleteDialog(true);
                                      },
                                      showEllipsisMenuButton: false,
                                      showEllipsisButton: false,
                                    } as any,
                                    columnsPanel: {
                                      sx: {
                                        [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                                          display: 'none',
                                        },
                                      },
                                    },
                                  }}
                                  onRowSelectionModelChange={(newRowSelectionModel: GridRowSelectionModel) => {
                                    {
                                      newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                                    }
                                  }}
                                />
                              </div>
                            )}
                          </>
                        </Stack>
                      </Stack>
                    </Grid>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      width: '100%',
                      marginBottom: '8px !important',
                    }}
                  >
                    <Grid xl={12} lg={12} sx={{ margin: 'auto' }}>
                      <Stack
                        display='flex'
                        justifyContent='center'
                        alignItems='center'
                        mt={2}
                        px={2}
                        sx={{
                          height: 'calc(100vh - 100px)',
                          margin: '0 auto',
                        }}
                      >
                        <Stack sx={{ maxWidth: '450px', textAlign: 'center' }} gap={3} alignItems='center'>
                          <SvgIcon sx={{ fontSize: '60px', color: 'primary.main' }}>
                            <FontAwesomeIcon icon={faGears} />
                          </SvgIcon>
                          {!showProcessing ? (
                            <>
                              <Typography variant='h6'>File Ready for Bulk Creation</Typography>
                              <Typography variant='body2'>
                                The file has been uploaded successfully.
                                <br />
                                Review and confirm by clicking <strong>"Proceed to Bulk Creation"</strong> to process the available 500 records.
                              </Typography>

                              <Button variant='contained' color='primary' onClick={() => setShowProcessing(true)}>
                                Proceed to Bulk Creation
                              </Button>
                            </>
                          ) : (
                            <>
                              <Typography variant='h6'>Processing Bulk Creation</Typography>
                              <Box sx={{ width: '100%', mb: 2 }}>
                                <LinearProgress />
                              </Box>
                              <Typography variant='body2'>
                                We are processing your bulk creation request.
                                <br />
                                Time Remaining: Approximately 2 minutes
                                <br />
                                Stay updated on the process or return to the tickets list.
                              </Typography>

                              <Stack flexDirection='row' gap={2}>
                                <Button
                                  variant='contained'
                                  color='primary'
                                  onClick={() => {
                                    toggleMenu();
                                    setLocalStorage();
                                  }}
                                >
                                  View Batch Process
                                </Button>
                                <Button variant='contained' color='primary' onClick={closeDrawer}>
                                  Go Back to Tickets List
                                </Button>
                              </Stack>
                            </>
                          )}
                        </Stack>
                      </Stack>
                    </Grid>
                  </Box>
                )}
              </>
            )}
          </Stack>
        </Grid>
      </Grid>
      <SelectMultipleLocationDrawer
        title='Create Bulk Ticket'
        subTiile='Select Multiple Locations'
        openDrawer={drawerOpen}
        closeDrawer={handleDrawerClose}
        fullWidthDrawer={true}
        selectedLocationRows={selectedLocationMaintenanceRows}
        setSelectedLocationRows={setSelectedLocationMaintenanceRows}
        selectedLocations={selectedMaintenanceLocations}
        setSelectedLocations={setSelectedMaintenanceLocations}
        singleLocationSelected={singleLocationMaintenanceSelected}
        setSingleLocationSelected={setSingleLocationMaintenanceSelected}
        locationInputValue={locationMaintenanceInputValue}
        setLocationInputValue={setLocationMaintenanceInputValue}
        selectedRows={selectedMaintenanceRows}
        setSelectedRows={setSelectedMaintenanceRows}
        // drawerWidth={1460}
      />
      <CustomDialog
        isOpen={isDeleteDialog}
        onClose={() => {
          setDeleteDialog(false);
        }}
        icon={faTrash}
        iconBackgroundColor={theme.palette.error.main}
        title={'Delete Ticket(s)'}
        content={'Are you sure you want to delete the selected ticket(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteDialog(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Ticket(s) have been deleted successfully');
          setDeleteDialog(false);
        }}
      />

      <CustomDialog
        isOpen={isUploadDialog}
        onClose={() => {
          setUploadDialog(false);
        }}
        icon={faFileArrowDown}
        iconBackgroundColor={theme.palette.info.main}
        title={'Bulk Ticket(s) Upload'}
        content={'Are you sure, you want to upload 42 success tickets?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setUploadDialog(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Ticket(s) have been uploaded successfully');
          setUploadDialog(false);
          setImportSuccess(true);
          if (setImportDone) {
            setImportDone(true);
          }
          if (setImportSuccessful) {
            setImportSuccessful(true);
          }
        }}
      />
    </>
  );
};
