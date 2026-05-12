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
import { StepOneContent } from './steps/StepOneContent';
import { ValidationReview } from './steps/ValidationReview';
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
  const [isMethod, setMethod] = useState<string>('');

  const [files, setFiles] = useState<File[]>([]);
  const [density, setDensity] = useState<GridDensity>(() => {
    const stored = localStorage.getItem('gridDensity');
    return (stored?.toLowerCase() || 'standard') as GridDensity;
  });
  const [isUploadDocumentComplete, setUploadDocumentComplete] = useState<boolean>(false);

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



  const [drawerOpen, setDraweropen] = useState<boolean>(false);
  const [multipleLocationDrawer, setMultipleLocationDrawer] = useState<boolean>(false);
  const [selectedTicketType, setSelectedTicketType] = useState<string[]>([]);
  const [selectedTicketForm, setSelectedTicketForm] = useState<string[]>([]);
  const [singleLocationMaintenanceSelected, setSingleLocationMaintenanceSelected] = useState(false);
  const [locationMaintenanceInputValue, setLocationMaintenanceInputValue] = useState('');
  const [selectedMaintenanceLocations, setSelectedMaintenanceLocations] = useState(false);

  const [storedDateFormat] = useState(() => localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)');

  const [selectedMaintenanceRows, setSelectedMaintenanceRows] = React.useState<GridRowSelectionModel>([]);
  const showPagination = locationTaskAssign.length >= 100; // Determine if pagination should be shown
  const [selectedLocationMaintenanceRows, setSelectedLocationMaintenanceRows] = React.useState<string[]>([]);
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});
  const { changeMenu, toggleMenu } = useUI();
  const [navMenu, setNavMenu] = useState<boolean>(false);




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






  useEffect(() => {
    const rowsWithErrorCells = getRowsWithErrorCells(locationTaskAssign);
    setErrorRows(rowsWithErrorCells);
    if (setRowWithErrors) {
      setRowWithErrors(rowsWithErrorCells);
    }
  }, [locationTaskAssign]);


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
            {currentStep === 1 && (
              <StepOneContent
                isMethod={isMethod}
                selectedTicketType={selectedTicketType}
                setSelectedTicketType={setSelectedTicketType}
                selectedTicketForm={selectedTicketForm}
                setSelectedTicketForm={setSelectedTicketForm}
                onUpdateStepper={onUpdateStepper}
                files={files}
                onFilesDrop={handleFilesDrop}
                onFileRemove={handleFileRemove}
                onFilesRemoveAll={handleFilesRemoveAll}
                onStartUpload={startCounter}
                uploadProgress={progress}
                showUploadProgress={showProgress}
                isUploadDocumentComplete={isUploadDocumentComplete}
              />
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
            {currentStep === 2 && isMethod === 'Bulk Upload' && (
              <ValidationReview
                loading={loading}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                isErrorEditable={isErrorEditable}
                setErrorEditable={setErrorEditable}
                isReviewDone={isReviewDone}
                setReviewDone={setReviewDone}
                locationTaskAssign={locationTaskAssign}
                setLocationTaskAssign={setLocationTaskAssign}
                updateLocationTaskAssign={updateLocationTaskAssign}
                errorRows={errorRows}
                totalRows={totalRows}
                successfulRows={successfulRows}
                showPagination={showPagination}
                setEditedCells={setEditedCells}
                avatarBackgroundColors={avatarBackgroundColors}
                storedDateFormat={storedDateFormat}
                isImportSuccess={isImportSuccess}
                onDeleteClick={() => setDeleteDialog(true)}
                onUploadClick={() => setUploadDialog(true)}
                onViewBatchProcess={() => { toggleMenu(); setLocalStorage(); }}
                onGoBack={() => closeDrawer?.()}
              />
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
