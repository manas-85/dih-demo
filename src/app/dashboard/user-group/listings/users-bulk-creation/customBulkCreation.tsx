'use client';

import React, { FC, useEffect, useRef, useState } from 'react';
import { useRouter } from 'src/lib/hooks/use-router';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';


import { UiContextType } from 'src/providers/ui';
import type { File } from 'src/components/file-dropzone';
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  SvgIcon,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { bulkUploadRows, defaultTicketRows } from 'src/app/dashboard/tickets/table-data/ticket-table';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/pro-light-svg-icons';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import { GridColDef, GridDensity } from '@mui/x-data-grid-premium';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';

import { AdvancedFiltersPanelRef } from 'src/custom-components/custom-filter-view/custom-filter-view';
import { GridCellParams } from '@mui/x-data-grid';
import { CheckCircle as CheckCircleIcon, Error as ErrorIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { Workspace } from '@/types/workspaces';
import { WorkspacesApiInstance } from '@/app/api/workspaces';
import { userApi } from '@/app/api/Users';


export interface TaskRow {
  id: number;
  ticket: string;
  streetAddress?: string;
  assigne1?: string[];
  assigne2?: string[];
  assigne3?: string[];
  assigne4?: string[];
  plannedDate?: string;
  comments?: string;
  description?: string;
}


// Generate 10 empty rows by default
const generateEmptyRows = (): UsersRowType[] => {
  return Array.from({ length: 10 }, (_, index) => ({
    id: index,
    firstName: '',
    lastName: '',
    email: '',
    workspace: '',
    systemAdmin: '',
    isSystemAdmin: false,
    workspaces: [],
  }));
};

export const tempRowsAssetDecom: UsersRowType[] = generateEmptyRows();

interface UsersRowType {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  workspace: string;
  systemAdmin: string;
  isSystemAdmin?: boolean;
  workspaces?: any[];
  saveStatus?: 'pending' | 'loading' | 'saved' | 'error';
  saveError?: string;
  validationErrors?: {
    email?: string;
    firstName?: string;
    lastName?: string;
    systemAdmin?: string;
  };
}


interface BulkUpdateDrawerProps {
  onNext?: () => void | any;
  closeDrawer?: (saveTriggered?: boolean) => void | any;
  currentStep?: number;
  formNextEnable?: boolean;
  setUploadDone?: React.Dispatch<React.SetStateAction<boolean>>;
  setImportDone?: React.Dispatch<React.SetStateAction<boolean>>;
  setImportSuccessful?: React.Dispatch<React.SetStateAction<boolean>>;
  isValidateDone?: boolean;
  isReviewDone?: boolean;
  setReviewDone?: React.Dispatch<React.SetStateAction<boolean>>;
  resetForm?: boolean;
  onUpdateStepper?: (type: string, workflow: string) => void;
  isErrorEditable?: boolean;
  setErrorEditable?: (editable: boolean) => void;
  setRowWithErrors?: (errors: UsersRowType[]) => void;
  onSaveStatusChange?: (isDisabled: boolean) => void;
  onSaveHandlerReady?: (handler: () => void) => void;
}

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
                                                                onSaveStatusChange,
                                                                onSaveHandlerReady,
                                                              }) => {
  const loading = useLoadingDelay(1000);
  const router = useRouter();
  const theme = useTheme();
  const isMounted = useMounted();
  const queryRef = useRef<HTMLInputElement | null>(null);
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const dataGridRef = useRef<any>(null);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);


  const [files, setFiles] = useState<File[]>([]);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);
  const [assigneeCount, setAssigneeCount] = React.useState<any | null>(null);
  const [progress, setProgress] = React.useState(0);
  const [progressDownload, setProgressDownload] = React.useState(0);
  const [showDownloadProgress, setShowDownloadProgress] = useState(false);
  const [isDownloadRunning, setDownloadRunning] = useState(false);
  const [allFieldsSelected, setAllFieldsSelected] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [isUploadDocumentComplete, setUploadDocumentComplete] = useState<boolean>(false);

  const [locationTaskAssign, setLocationTaskAssign] = React.useState<TaskRow[]>(bulkUploadRows);
  const [errorRows, setErrorRows] = React.useState<TaskRow[]>([]);

  const maxRowCount = 50;

  const [allWorkSpacesList, setAllWorkSpacesList] = useState<Workspace[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveTriggered, setSaveTriggered] = useState(false);
  const [saveResults, setSaveResults] = useState<{ successCount: number; errorCount: number }>({
    successCount: 0,
    errorCount: 0,
  });


  const triggerRouteToErrorField = () => {
    // Find the first row with validation errors or save error
    const firstErrorRow = rowsAssetDecom.find(row =>
      (row.validationErrors && Object.keys(row.validationErrors).length > 0) ||
      row.saveStatus === 'error',
    );

    if (firstErrorRow && dataGridRef.current) {
      // Scroll to the row using the DataGrid API
      dataGridRef.current.scrollToIndexes({ rowIndex: firstErrorRow.id });

      // Optionally, you can also highlight the row by selecting it
      // dataGridRef.current.selectRow(firstErrorRow.id, true, true);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/assets/template-file.xlsx';
    link.download = 'template-file.xlsx';
    link.click();
  };

  // Validation functions
  const validateEmail = (email: string): string | null => {
    if (!email.trim()) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Enter a valid email address';
    return null;
  };

  const validateName = (value: string, fieldName: string): string | null => {
    if (!value.trim()) return `${fieldName} is required`;
    if (value.length > 50) return `Maximum 50 characters allowed`;
    const nameRegex = /^[a-zA-Z\s'-]+$/;
    if (!nameRegex.test(value)) return 'Only letters, spaces, hyphens, and apostrophes allowed';
    return null;
  };

  const validateSystemAdmin = (value: string): string | null => {
    if (!value.trim()) return 'System Admin selection is required';
    return null;
  };

  const validateRow = (row: UsersRowType, allRows: UsersRowType[]): UsersRowType => {
    const errors: any = {};

    // Only validate rows that have some content
    const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();

    if (!hasContent) {
      return row; // Skip validation for empty rows
    }

    // Validate email
    if (row.email.trim()) {
      const emailError = validateEmail(row.email);
      if (emailError) {
        errors.email = emailError;
      } else {
        // Check for duplicate emails in the grid
        const duplicateEmails = allRows.filter(
          r => r.id !== row.id && r.email.trim() && r.email.toLowerCase() === row.email.toLowerCase(),
        );
        if (duplicateEmails.length > 0) {
          errors.email = 'Duplicate email in the list';
        }
      }
    } else {
      errors.email = 'Email is required';
    }

    // Validate first name
    if (row.firstName.trim()) {
      const firstNameError = validateName(row.firstName, 'First Name');
      if (firstNameError) {
        errors.firstName = firstNameError;
      }
    } else {
      errors.firstName = 'First Name is required';
    }

    // Validate last name
    if (row.lastName.trim()) {
      const lastNameError = validateName(row.lastName, 'Last Name');
      if (lastNameError) {
        errors.lastName = lastNameError;
      }
    } else {
      errors.lastName = 'Last Name is required';
    }

    // Validate system admin
    const systemAdminError = validateSystemAdmin(row.systemAdmin);
    if (systemAdminError) {
      errors.systemAdmin = systemAdminError;
    }

    return {
      ...row,
      validationErrors: Object.keys(errors).length > 0 ? errors : undefined,
    };
  };

  const isRowValid = (row: UsersRowType): boolean => {
    return !row.validationErrors || Object.keys(row.validationErrors).length === 0;
  };


  // Save functionality
  const saveRowToAPI = async (row: UsersRowType): Promise<{ success: boolean; error?: string }> => {
    try {
      // Convert workspace names to workspace IDs
      let selectedWorkspaceIds = Array.isArray(row.workspace)
        ? row.workspace.map(workspaceName => {
          const workspace = allWorkSpacesList.find(w => w.name === workspaceName);
          return workspace ? { id: workspace.id } : null;
        }).filter(Boolean)
        : [];

      const userData = {
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        isSystemAdmin: row.systemAdmin == 'Yes',
        workspace: row.workspace || '',
        shouldInvite: true,
        workspaces: selectedWorkspaceIds,
      };

      // Import the userApi

      await userApi.CreateUsersQueue(userData);

      return { success: true };
    } catch (error: any) {
      console.error('Error saving user:', error);

      // Extract error message from backend response
      let errorMessage = 'Failed to save user';

      if (error?.response?.data?.errors) {
        // Handle array of errors from backend
        const errors = error.response.data.errors;
        if (Array.isArray(errors) && errors.length > 0) {
          errorMessage = errors.join(', ');
        }
      } else if (error?.response?.data?.message) {
        // Handle single error message
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        // Fallback to error message
        errorMessage = error.message;
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const handleSaveAll = async () => {
    debugger;

    setSaveTriggered(true);
    setIsSaving(true);

    // Reset counters
    setSaveResults({ successCount: 0, errorCount: 0 });

    // Initialize counters
    let successCount = 0;
    let errorCount = 0;

    // Only save rows that have content and are not already saved
    let rowsWithContent = rowsAssetDecom.filter(row => {
      const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();
      const isNotSaved = row.saveStatus !== 'saved';
      return hasContent && isNotSaved;
    });

    // Validate all rows before saving
    const validatedRows = rowsWithContent.map(row => validateRow(row, rowsAssetDecom));
    const invalidRows = validatedRows.filter(row => !isRowValid(row));

    if (invalidRows.length > 0) {
      setIsSaving(false);
      showSnackbar('error', `Please fix validation errors in ${invalidRows.length} row(s) before saving`);
      // Update state with validation errors
      setRowsAssetDecom(prev =>
        prev.map(row => {
          const validatedRow = validatedRows.find(vr => vr.id === row.id);
          return validatedRow || row;
        }),
      );
      return;
    }

    for (const row of rowsWithContent) {
      // Update row status to loading
      setRowsAssetDecom(prev =>
        prev.map(r =>
          r.id === row.id
            ? { ...r, saveStatus: 'loading' as const }
            : r,
        ),
      );

      const result = await saveRowToAPI(row);

      if (result.success) {
        successCount++;
        // Mark row as saved instead of removing it
        setRowsAssetDecom(prev =>
          prev.map(r =>
            r.id === row.id
              ? { ...r, saveStatus: 'saved' as const }
              : r,
          ),
        );
      } else {
        errorCount++;
        // Update row with error
        setRowsAssetDecom(prev =>
          prev.map(r =>
            r.id === row.id
              ? {
                ...r,
                saveStatus: 'error' as const,
                saveError: result.error,
              }
              : r,
          ),
        );
      }
    }

    setIsSaving(false);

    // Update state with final counts
    setSaveResults({ successCount, errorCount });

    // Show summary message
    if (errorCount === 0 && successCount > 0) {
      showSnackbar('success', `Successfully saved ${successCount} user${successCount > 1 ? 's' : ''}`);
    } else if (errorCount > 0 && successCount > 0) {
      showSnackbar('warning', `Saved ${successCount} user${successCount > 1 ? 's' : ''}, ${errorCount} failed`);
    } else if (errorCount > 0 && successCount === 0) {
      showSnackbar('error', `Failed to save ${errorCount} user${errorCount > 1 ? 's' : ''}`);
    }
  };

  React.useEffect(() => {
    const loadWorkspaces = async () => {
      try {

        const response = await WorkspacesApiInstance.GetAllWorkspacesAsync();
        if (response?.data && response?.data?.workspaces) {
          setAllWorkSpacesList(response?.data?.workspaces);
        }
        return response?.data?.workspaces;
      } catch (error: any) {
        console.error('Failed to load workspaces:', error);
        showSnackbar('error', 'Failed to load workspaces. Please try again.');
      }
    };

    loadWorkspaces().then(r => console.log(r));
  }, [showSnackbar]);

  const generateAvatarInitials = (name: any): string => {
    if (Array.isArray(name)) {
      return name
        .map((item: any) => {
          if (Array.isArray(item)) {
            return generateAvatarInitials(item);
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
      const nameParts = name.split(' ');
      return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    } else {
      return '';
    }
  };

  const [drawerOpen, setDraweropen] = useState<boolean>(false);

  const [selectedTicketTypeDownload, setSelectedTicketTypeDownload] = useState<string[]>([]);
  const [selectedTicketFormDownload, setSelectedTicketFormDownload] = useState<string[]>([]);
  const [selectedProjectDownload, setSelectedProjectDownload] = useState<string[]>([]);


  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';

  // ---------------------------------------------------------------------------------------------------------------------------
  const [navMenu, setNavMenu] = useState<Boolean>(false);


  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {

  }, []);

  useEffect(() => {
    const initialColors = defaultTicketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isRunning) {
      const uploadTimer = setInterval(() => {
        setProgress((prevProgress) => {
          if (prevProgress >= 100) {
            showSnackbar('success', 'File uploaded successfully');
            if (setUploadDone) {
              setUploadDone(true);
            }
            setShowProgress(false);
            setUploadDocumentComplete(true);
            clearInterval(uploadTimer);
            setIsRunning(false);
            return prevProgress;
          }
          return prevProgress + 50;
        });
      }, 500);

      return () => clearInterval(uploadTimer);
    }
  }, [isRunning]);

  // ---------------------------------------------------------------------------------------------------------------------------

  const handleDrawerClose = () => {
    setDraweropen(false);
    if (closeDrawer) {
      closeDrawer(saveTriggered);
    }
  };
// ------- Data grid Rows -------


  // ---------------------------------------------------- Travel Expense -------------------------------------------


  // ---------------------------------------------------- Asset Decommissioning -------------------------------------------

  const [rowsAssetDecom, setRowsAssetDecom] = useState<UsersRowType[]>(tempRowsAssetDecom);

  const [newAssetDecomRowsCount, setNewAssetDecomRowsCount] = useState<number | string>(
    maxRowCount - tempRowsAssetDecom.length,
  );

  // Update row count when rows change
  useEffect(() => {
    setNewAssetDecomRowsCount(maxRowCount - rowsAssetDecom.length);
  }, [rowsAssetDecom.length]);


  const handleAddAssetDecomRows = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter') {
      const numberOfRows = Number(newAssetDecomRowsCount);

      if (isNaN(numberOfRows) || numberOfRows <= 0) {
        return;
      }

      // Get the highest existing ID to avoid conflicts
      const maxId = Math.max(...rowsAssetDecom.map(row => row.id), -1);

      const newAssetDecomRows = Array.from({ length: numberOfRows }, (_, index) => ({
        id: maxId + index + 1,
        firstName: '',
        lastName: '',
        email: '',
        workspace: '',
        systemAdmin: '',
        isSystemAdmin: false,
        workspaces: [],
      }));

      setRowsAssetDecom((prevRows) => {
        const updatedRows = [...prevRows, ...newAssetDecomRows];
        setNewAssetDecomRowsCount(maxRowCount - updatedRows.length);
        return updatedRows;
      });
    }
  };

  // ------- Data grid Columns -------

  const StatusCellRenderer = (params: GridCellParams) => {
    const { row } = params;
    const status = row.saveStatus || 'pending';
    const getStatusIcon = () => {
      switch (status) {
        case 'saved':
          return <CheckCircleIcon color="success" />;
        case 'error':
          return;
        case 'loading':
          return <RefreshIcon color="primary" sx={{ animation: 'spin 1s linear infinite' }} />;
        case 'pending':
        default:
          return null; // Don't show icon for pending
      }
    };
    const getStatusText = () => {
      switch (status) {
        case 'saved':
          return 'Saved';
        case 'error':
          return 'Error';
        case 'loading':
          return 'Loading...';
        case 'pending':
        default:
          return ''; // Don't show text for pending
      }
    };
    const getStatusColor = () => {
      switch (status) {
        case 'saved':
          return 'success';
        case 'error':
          return 'error';
        case 'loading':
          return 'primary';
        case 'pending':
        default:
          return 'default';
      }
    };
    return (
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 1,
        width: '100%',
        height: '100%',
        paddingLeft: 1,
      }}>
        {getStatusIcon()}
        <Typography variant="body2" color={getStatusColor()}>
          {getStatusText()}
        </Typography>
        {status === 'error' && row.saveError && (
          <Tooltip title={row.saveError}>
            <ErrorIcon color="error" fontSize="small" />
          </Tooltip>
        )}
      </Box>
    );
  };
  const gridAllColumns: GridColDef[] = [
    {
      field: 'id',
      headerName: '',
      maxWidth: 50,
      flex: 0.3,
      sortable: false,
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={50}
            />
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="center"
              sx={{ height: '100%' }}
            >
              <Typography variant="subtitle2">{params.value + 1}.</Typography>
            </Stack>
          )}
        </>
      ),
    },
    {
      field: 'email',
      headerName: 'Email',
      minWidth: 200,
      flex: 1,
      sortable: false,
      editable: true,
      cellClassName: (params) => {
        return params.row.validationErrors?.email ? 'error-cell' : '';
      },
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
              Email*
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.email;

        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : params.value ? (
              <Stack
                direction="row"
                alignItems="center"
                sx={{ height: '100%' }}
              >
                <Typography
                  variant="subtitle2"
                  color="text.primary"
                >
                  {params.value}
                </Typography>
                {error && (
                  <Tooltip title={error}>
                    <ErrorIcon color="error" fontSize="small" sx={{ ml: 1 }} />
                  </Tooltip>
                )}
              </Stack>
            ) : (
              <Stack
                direction="row"
                alignItems="center"
                sx={{ height: '100%' }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Enter Email Address
                </Typography>
              </Stack>
            )}
          </>
        );
      },
      renderEditCell: (params) => {
        return (
          <>
            <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%">
              <TextField
                value={params.value || ''}
                onChange={(e) => {
                  const newValue = e.target.value;
                  // markCellAsTouched(params.id, 'email');
                  params.api.setEditCellValue({
                    id: params.id,
                    field: params.field,
                    value: newValue,
                  }, e);
                }}
                fullWidth
                variant="outlined"
                size="small"
                type="email"
              />
            </Box>
          </>
        );
      },
    },
    {
      field: 'systemAdmin',
      headerName: 'System Admin',
      minWidth: 200,
      flex: 1,
      display: 'flex',
      editable: true,

      sortable: false,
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
              System Admin *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.systemAdmin;

        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : params.value ? (
              <Stack
                alignItems="center"
                gap={2}
                direction="row"
                sx={{ height: '100%' }}
              >
                <Typography
                  sx={{ color: 'text.primary' }}
                  variant="body2"
                >
                  {params.value}
                </Typography>
                {error && (
                  <Tooltip title={error}>
                    <ErrorIcon color="error" fontSize="small" />
                  </Tooltip>
                )}
              </Stack>
            ) : (
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Select Type
                </Typography>
                {error && (
                  <Tooltip title={error}>
                    <ErrorIcon color="error" fontSize="small" />
                  </Tooltip>
                )}
              </Stack>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value || ''}
          onChange={(e) => {
            const newValue = e.target.value;
            // markCellAsTouched(params.id, 'systemAdmin');
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {['Yes', 'No'].map((role) => (
            <MenuItem
              key={role}
              value={role}
            >
              {role}
            </MenuItem>
          ))}
        </Select>
      ),
    },
    {
      field: 'firstName',
      headerName: 'First Name',
      minWidth: 255,
      flex: 0.5,
      display: 'flex',
      sortable: false,
      editable: true,
      cellClassName: (params) => {
        return params.row.validationErrors?.firstName ? 'error-cell' : '';
      },
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={130}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              First Name *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.firstName;

        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : params.value ? (
              <Stack
                direction="row"
                alignItems="center"
                sx={{ height: '100%' }}
              >
                <Typography
                  variant="subtitle2"
                  color="text.primary"
                >
                  {params.value}
                </Typography>
                {error && (
                  <Tooltip title={error}>
                    <ErrorIcon color="error" fontSize="small" sx={{ ml: 1 }} />
                  </Tooltip>
                )}
              </Stack>
            ) : (
              <Stack
                direction="row"
                alignItems="center"
                sx={{ height: '100%' }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Enter First Name
                </Typography>
                {error && (
                  <Tooltip title={error}>
                    <ErrorIcon color="error" fontSize="small" sx={{ ml: 1 }} />
                  </Tooltip>
                )}
              </Stack>
            )}
          </>
        );
      },
      renderEditCell: (params) => {
        return (
          <>
            <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%">
              <TextField
                value={params.value || ''}
                onChange={(e) => {
                  const newValue = e.target.value;
                  // markCellAsTouched(params.id, 'firstName');
                  params.api.setEditCellValue({
                    id: params.id,
                    field: params.field,
                    value: newValue,
                  }, e);
                }}
                fullWidth
                variant="outlined"
                size="small"
              />
            </Box>
          </>
        );
      },

    },
    {
      field: 'lastName',
      headerName: 'Last Name',
      minWidth: 200,
      flex: 0.3,
      editable: true,
      sortable: false,
      cellClassName: (params) => {
        return params.row.validationErrors?.lastName ? 'error-cell' : '';
      },
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={120}
            />
          ) : (
            <Typography
              variant="subtitle2"
              fontWeight={600}
            >
              Last Name*
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.lastName;

        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : params.value ? (
              <Stack
                direction="row"
                alignItems="center"
                sx={{ height: '100%' }}
              >
                <Typography
                  variant="subtitle2"
                  color="text.primary"
                >
                  {params.value}
                </Typography>
                {error && (
                  <Tooltip title={error}>
                    <ErrorIcon color="error" fontSize="small" sx={{ ml: 1 }} />
                  </Tooltip>
                )}
              </Stack>
            ) : (
              <Stack
                direction="row"
                alignItems="center"
                sx={{ height: '100%' }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Enter Last Name
                </Typography>
                {error && (
                  <Tooltip title={error}>
                    <ErrorIcon color="error" fontSize="small" sx={{ ml: 1 }} />
                  </Tooltip>
                )}
              </Stack>
            )}
          </>
        );
      },
      renderEditCell: (params) => {

        return (
          <>
            <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%">
              <TextField
                value={params.value || ''}
                onChange={(e) => {
                  const newValue = e.target.value;
                  // markCellAsTouched(params.id, 'lastName');
                  params.api.setEditCellValue({
                    id: params.id,
                    field: params.field,
                    value: newValue,
                  }, e);
                }}
                fullWidth
                variant="outlined"
                size="small"
              />
            </Box>
          </>
        );
      },
    },
    {
      field: 'workspace',
      headerName: 'Workspace',
      minWidth: 200,
      flex: 1,
      display: 'flex',
      sortable: false,
      editable: true,
      cellClassName: (params) => {
        return params.row.validationErrors?.workspace ? 'error-cell' : '';
      },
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
              Workspace
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const workspaceNames = Array.isArray(params.value)
          ? params.value.join(', ')
          : params.value || '';

        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : workspaceNames ? (
              <Stack
                alignItems="center"
                gap={1}
                direction="row"
                sx={{ height: '100%' }}
              >
                <Typography
                  sx={{ color: 'text.primary' }}
                  variant="body2"
                >
                  {workspaceNames}
                </Typography>
              </Stack>
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select Workspace(s)
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <Select
          multiple
          displayEmpty
          value={Array.isArray(params.value) ? params.value : []}
          onChange={(e) => {
            const newValue = e.target.value;
            // markCellAsTouched(params.id, 'workspace');
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {allWorkSpacesList.map((workspace) => (
            <MenuItem key={workspace.id} value={workspace.name || ''}>
              {workspace.name}
            </MenuItem>
          ))}

        </Select>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
      minWidth: 120,

      renderCell: StatusCellRenderer,
      sortable: false,
      filterable: false,
    },
  ];


  useEffect(() => {
    if (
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
    if (isDownloadRunning) {
      const downloadTimer = setInterval(() => {
        setProgressDownload((prevProgress) => {
          if (prevProgress >= 100) {
            showSnackbar('success', 'Template ready for download');
            setShowDownloadProgress(false);
            clearInterval(downloadTimer);
            setDownloadRunning(false);
            handleDownload();
            return prevProgress;
          }
          return prevProgress + 50;
        });
      }, 500);

      return () => clearInterval(downloadTimer);
    }
  }, [isDownloadRunning]);

  useEffect(() => {
    const storedValue = localStorage.getItem('changeMenu');
    setNavMenu(storedValue ? JSON.parse(storedValue) : false);
  }, [navMenu]);


  useEffect(() => {

  }, []);

  // Sync save button disabled state with parent component
  useEffect(() => {
    if (onSaveStatusChange) {
      const isDisabled =
        isSaving ||
        rowsAssetDecom.filter(row => {
          const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();
          const isNotSaved = row.saveStatus !== 'saved';
          return hasContent && isNotSaved;
        }).length === 0 ||
        rowsAssetDecom.some(row => {
          const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();
          return hasContent && row.validationErrors && Object.keys(row.validationErrors).length > 0;
        });

      onSaveStatusChange(isDisabled);
    }
  }, [rowsAssetDecom, isSaving, onSaveStatusChange]);

  // Expose handleSaveAll function to parent component
  useEffect(() => {
    if (onSaveHandlerReady) {
      onSaveHandlerReady(handleSaveAll);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onSaveHandlerReady]);


  return (
    <>
      <Grid container>
        <Grid
          xl={12}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          <>
            <Box
              sx={{
                width: '100%',
                height: '100%',
              }}
            >

              <Stack
                spacing={2}
                sx={{ width: '100%' }}
              >

                {saveResults.errorCount == 0 ? <></> : <>
                  <Stack
                    flexDirection="row"
                    gap={2}
                  >
                    <Alert
                      severity="error"
                      sx={{ flexGrow: 1 }}
                    >
                      {saveResults.errorCount} rows failed validation. Please fix the error(s) and validate again
                    </Alert>
                    <Button
                      sx={{ minWidth: '98px' }}
                      onClick={() => {

                      }}
                    >
                      Review
                    </Button>
                  </Stack>

                </>}


                {saveResults.successCount == 0 ? <></> : <>

                  <Stack
                    flexDirection="row"
                    gap={2}
                  >
                    <Alert
                      severity="success"
                      sx={{ flexGrow: 1 }}
                    >
                      {saveResults.successCount} rows successfully validated and uploaded
                    </Alert>
                    <Button
                      onClick={() => {
                        const dismissCurrentAlertBox = (incomingBit: boolean) => {
                          setSaveResults({ successCount: 0, errorCount: saveResults.errorCount });
                        };
                        dismissCurrentAlertBox(true);
                      }}
                    >
                      Proceed
                    </Button>
                  </Stack>

                </>

                }


                <Stack sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>


                  <div style={{ maxHeight: 'calc(100vh - 142px)', flex: 1, overflow: 'auto' }}>
                    <StyledDataGrid
                      className="editableDrawerTables"
                      apiRef={dataGridRef}
                      rows={rowsAssetDecom}
                      columns={gridAllColumns}
                      density={density}
                      onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                      disableVirtualization
                      sx={{
                        ...dataGridStylesListView,
                        '& .success-no-action': {
                          pointerEvents: 'none',
                          opacity: 0.6,
                          backgroundColor: 'rgba(76, 175, 80, 0.08)',
                        },
                      }}
                      pagination={false}

                      getRowClassName={(params) => {
                        if (params.row.saveStatus === 'saved') {
                          return 'success-no-action';
                        }
                        return `super-app-theme--${params.row.status}`;
                      }}
                      pageSizeOptions={[25, 50, 100]}
                      checkboxSelection={false}
                      disableRowSelectionOnClick
                      disableAggregation
                      disableRowGrouping
                      hideFooterRowCount
                      hideFooter
                      hideFooterSelectedRowCount
                      processRowUpdate={(newRow: UsersRowType, oldRow: UsersRowType) => {
                        // Validate the updated row
                        const validatedRow = validateRow(newRow, rowsAssetDecom);

                        // Update the state with the validated row
                        setRowsAssetDecom(prevRows =>
                          prevRows.map(row =>
                            row.id === validatedRow.id ? validatedRow : row,
                          ),
                        );
                        return validatedRow;
                      }}
                      onProcessRowUpdateError={(error) => {
                        console.error('Error updating row:', error);
                      }}
                      slots={{
                        noRowsOverlay: CustomNoRowsOverlay,
                        noResultsOverlay: CustomNoResultOverlay,
                      }}

                    />
                  </div>

                  {/* Add rows control and Save button */}
                  <Stack
                    direction="row"
                    gap={2}
                    ml={2}
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ mt: 1 }}
                  >
                    <Stack
                      direction="row"
                      gap={1}
                      alignItems="center"
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={0.5}
                      >
                        <SvgIcon sx={{ fontSize: '14px', color: 'text.secondary' }}>
                          <FontAwesomeIcon icon={faPlus} />
                        </SvgIcon>
                        <Typography
                          color="text.secondary"
                          variant="subtitle2"
                        >
                          Add
                        </Typography>
                      </Stack>
                      <TextField
                        value={newAssetDecomRowsCount}
                        onChange={(e) => setNewAssetDecomRowsCount(e.target.value)}
                        onKeyPress={handleAddAssetDecomRows}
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
                          '& .MuiFilledInput-input': {
                            paddingTop: '12px !important',
                            paddingBottom: '10px !important',
                          },
                          maxWidth: '56px !important',
                        }}
                      />
                      <Typography
                        color="text.secondary"
                        variant="subtitle2"
                      >
                        {rowsAssetDecom.length} / {maxRowCount} more rows at the bottom.
                      </Typography>
                    </Stack>

                    {/* Save Button */}
                    <Button
                      id="save-all-btn"
                      variant="contained"
                      onClick={handleSaveAll}
                      disabled={
                        isSaving ||
                        rowsAssetDecom.filter(row => {
                          const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();
                          const isNotSaved = row.saveStatus !== 'saved';
                          return hasContent && isNotSaved;
                        }).length === 0 ||
                        rowsAssetDecom.some(row => {
                          const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();
                          return hasContent && row.validationErrors && Object.keys(row.validationErrors).length > 0;
                        })
                      }
                      startIcon={isSaving ?
                        <RefreshIcon sx={{ animation: 'spin 1s linear infinite' }} /> :
                        <CheckCircleIcon />}
                      sx={{
                        minWidth: 120,
                        height: 40,
                      }}
                    >
                      {isSaving ? 'Saving...' : 'Save All'}
                    </Button>
                  </Stack>
                </Stack>

              </Stack>


            </Box>
          </>


        </Grid>
      </Grid>

    </>
  );
};
