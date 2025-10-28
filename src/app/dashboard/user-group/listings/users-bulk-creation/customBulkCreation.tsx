'use client';

import React, { FC, useEffect, useRef, useState, useCallback } from 'react';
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
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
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
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { GridColDef, GridDensity, GridRowModesModel, GridRowModes } from '@mui/x-data-grid-premium';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';

import { AdvancedFiltersPanelRef } from 'src/custom-components/custom-filter-view/custom-filter-view';
import { GridCellParams } from '@mui/x-data-grid';
import { CheckCircle as CheckCircleIcon, Error as ErrorIcon, Refresh as RefreshIcon, Delete as DeleteIcon } from '@mui/icons-material';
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

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);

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

  // Keyboard navigation state
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({});
  const [focusedCell, setFocusedCell] = useState<{ rowId: string | number; field: string } | null>(null);
  const [isKeyboardNavigationEnabled, setIsKeyboardNavigationEnabled] = useState(true);

  // Delete confirmation dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<string | number | null>(null);

  const triggerRouteToErrorField = () => {
    // Find the first row with validation errors or save error
    const firstErrorRow = rowsAssetDecom.find(row => (row.validationErrors && Object.keys(row.validationErrors).length > 0) || row.saveStatus === 'error');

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

  // Keyboard navigation functions
  const editableFields = ['email', 'firstName', 'lastName', 'systemAdmin', 'workspace'];

  const getNextEditableField = (currentField: string, direction: 'next' | 'prev'): string => {
    const currentIndex = editableFields.indexOf(currentField);
    if (currentIndex === -1) return editableFields[0];

    if (direction === 'next') {
      return editableFields[(currentIndex + 1) % editableFields.length];
    } else {
      return editableFields[(currentIndex - 1 + editableFields.length) % editableFields.length];
    }
  };

  const getNextRowId = (currentRowId: string | number, direction: 'up' | 'down'): string | number => {
    const currentIndex = rowsAssetDecom.findIndex(row => row.id === currentRowId);
    if (currentIndex === -1) return currentRowId;

    if (direction === 'down') {
      // If we're at the last row, stay there
      if (currentIndex === rowsAssetDecom.length - 1) {
        return currentRowId;
      }
      // Otherwise move to the next row
      return rowsAssetDecom[currentIndex + 1].id;
    } else {
      // If we're at the first row, stay there
      if (currentIndex === 0) {
        return currentRowId;
      }
      // Otherwise move to the previous row
      return rowsAssetDecom[currentIndex - 1].id;
    }
  };

  const handleCellFocus = useCallback((rowId: string | number, field: string) => {
    // Update the focused cell
    setFocusedCell({ rowId, field });
    
    // Ensure the cell is visible in the viewport
    if (dataGridRef.current) {
      try {
        // Find the row index - use a function to get the current state
        const rows = dataGridRef.current.getRowModels();
        const rowKeys = Array.from(rows.keys());
        const rowIndex = rowKeys.findIndex(id => id === rowId);
        
        if (rowIndex !== -1) {
          // Scroll to the row if it's not visible
          dataGridRef.current.scrollToIndexes({ rowIndex });
        }
      } catch (error) {
        console.error("Error scrolling to cell:", error);
      }
    }
  }, []);

  const handleCellEdit = useCallback((rowId: string | number, field: string) => {
    setRowModesModel(prev => ({
      ...prev,
      [rowId]: { mode: GridRowModes.Edit, fieldToFocus: field },
    }));
  }, []);

  const handleCellCommit = useCallback((rowId: string | number, field: string) => {
    setRowModesModel(prev => ({
      ...prev,
      [rowId]: { mode: GridRowModes.View },
    }));

    // Special handling for email field to ensure it always moves to firstName
    if (field === 'email') {
      setFocusedCell({ rowId, field: 'firstName' });
      return;
    }
    
    // Move to next field in same row
    const nextField = getNextEditableField(field, 'next');
    
    // If we're at the last field, move to the first field of the next row
    if (nextField === editableFields[0] && field === editableFields[editableFields.length - 1]) {
      const nextRowId = getNextRowId(rowId, 'down');
      setFocusedCell({ rowId: nextRowId, field: editableFields[0] });
    } else {
      // Otherwise move to the next field in the same row
      setFocusedCell({ rowId, field: nextField });
    }
  }, [getNextRowId, getNextEditableField, editableFields]);

  // Open delete confirmation dialog
  const handleDeleteRow = useCallback((rowId: string | number) => {
    setRowToDelete(rowId);
    setDeleteDialogOpen(true);
  }, []);

  // Handle dialog close without deleting
  const handleDeleteDialogClose = useCallback(() => {
    setDeleteDialogOpen(false);
    setRowToDelete(null);
  }, []);

  // Perform actual row deletion
  const confirmDeleteRow = useCallback(() => {
    if (rowToDelete === null) return;

    const rowId = rowToDelete;

    // Get the current field from focusedCell
    const currentField = focusedCell?.field || editableFields[0];

    // Remove the row and update the remaining rows
    setRowsAssetDecom(prevRows => {
      // Find the index of the row to be deleted
      const rowIndex = prevRows.findIndex(row => row.id === rowId);

      if (rowIndex === -1) {
        return prevRows; // Row not found
      }

      // Determine the next row to focus after deletion
      let nextFocusRowId;
      if (rowIndex < prevRows.length - 1) {
        // If not the last row, focus the next row
        nextFocusRowId = prevRows[rowIndex + 1].id;
      } else if (rowIndex > 0) {
        // If it's the last row, focus the previous row
        nextFocusRowId = prevRows[rowIndex - 1].id;
      }

      // Filter out the deleted row
      const filteredRows = prevRows.filter(row => row.id !== rowId);

      // Update the newAssetDecomRowsCount to reflect the new available slots
      setNewAssetDecomRowsCount(maxRowCount - filteredRows.length);

      // Schedule focus update after state update completes
      setTimeout(() => {
        if (nextFocusRowId !== undefined) {
          // Set focus to the same column in the next/previous row
          setFocusedCell({ rowId: nextFocusRowId, field: currentField });
          
          // Scroll to ensure the focused row is visible
          if (dataGridRef.current) {
            try {
              const newRowIndex = filteredRows.findIndex(row => row.id === nextFocusRowId);
              if (newRowIndex !== -1) {
                dataGridRef.current.scrollToIndexes({ rowIndex: newRowIndex });
              }
            } catch (error) {
              console.error("Error scrolling after row deletion:", error);
            }
          }
        }
      }, 50);

      return filteredRows;
    });

    // Close the dialog
    setDeleteDialogOpen(false);
    setRowToDelete(null);

    // Show success message
    showSnackbar('success', 'Row deleted successfully');
  }, [rowToDelete, focusedCell, editableFields, maxRowCount, showSnackbar]);

  const handleKeyboardNavigation = useCallback(
    (event: React.KeyboardEvent) => {
      if (!isKeyboardNavigationEnabled || !focusedCell) return;

      const { rowId, field } = focusedCell;

      switch (event.key) {
        case 'Tab':
          event.preventDefault();
          const direction = event.shiftKey ? 'prev' : 'next';
          const nextField = getNextEditableField(field, direction);

          if (direction === 'next' && nextField === editableFields[0]) {
            // Move to next row, first field
            const nextRowId = getNextRowId(rowId, 'down');
            setFocusedCell({ rowId: nextRowId, field: editableFields[0] });
            // If we're in edit mode, automatically enter edit mode for the next cell
            if (rowModesModel[rowId]?.mode === GridRowModes.Edit) {
              setTimeout(() => handleCellEdit(nextRowId, editableFields[0]), 0);
            }
          } else if (direction === 'prev' && nextField === editableFields[editableFields.length - 1]) {
            // Move to previous row, last field
            const prevRowId = getNextRowId(rowId, 'up');
            setFocusedCell({ rowId: prevRowId, field: editableFields[editableFields.length - 1] });
            // If we're in edit mode, automatically enter edit mode for the previous cell
            if (rowModesModel[rowId]?.mode === GridRowModes.Edit) {
              setTimeout(() => handleCellEdit(prevRowId, editableFields[editableFields.length - 1]), 0);
            }
          } else {
            setFocusedCell({ rowId, field: nextField });
            // If we're in edit mode, automatically enter edit mode for the next field
            if (rowModesModel[rowId]?.mode === GridRowModes.Edit) {
              setTimeout(() => handleCellEdit(rowId, nextField), 0);
            }
          }
          break;

        case 'ArrowUp':
          event.preventDefault();
          const upRowId = getNextRowId(rowId, 'up');
          setFocusedCell({ rowId: upRowId, field });
          // If we're in edit mode, automatically enter edit mode for the cell above
          if (rowModesModel[rowId]?.mode === GridRowModes.Edit) {
            setTimeout(() => handleCellEdit(upRowId, field), 0);
          }
          break;

        case 'ArrowDown':
          event.preventDefault();
          const downRowId = getNextRowId(rowId, 'down');
          setFocusedCell({ rowId: downRowId, field });
          // If we're in edit mode, automatically enter edit mode for the cell below
          if (rowModesModel[rowId]?.mode === GridRowModes.Edit) {
            setTimeout(() => handleCellEdit(downRowId, field), 0);
          }
          break;

        case 'ArrowLeft':
          event.preventDefault();
          const leftField = getNextEditableField(field, 'prev');
          setFocusedCell({ rowId, field: leftField });
          // If we're in edit mode, automatically enter edit mode for the cell to the left
          if (rowModesModel[rowId]?.mode === GridRowModes.Edit) {
            setTimeout(() => handleCellEdit(rowId, leftField), 0);
          }
          break;

        case 'ArrowRight':
          event.preventDefault();
          const rightField = getNextEditableField(field, 'next');
          setFocusedCell({ rowId, field: rightField });
          // If we're in edit mode, automatically enter edit mode for the cell to the right
          if (rowModesModel[rowId]?.mode === GridRowModes.Edit) {
            setTimeout(() => handleCellEdit(rowId, rightField), 0);
          }
          break;

        case 'Enter':
          event.preventDefault();
          const currentRowMode = rowModesModel[rowId];

          // Get the next field in the same row
          const enterNextField = getNextEditableField(field, 'next');
          
          // Special handling for email field to ensure it always moves to firstName
          if (field === 'email') {
            // First exit edit mode for current cell
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));
            
            // Then forcefully move to firstName field and enter edit mode
            setTimeout(() => {
              setFocusedCell({ rowId, field: 'firstName' });
              handleCellEdit(rowId, 'firstName');
              
              // Ensure the input field gets focus
              setTimeout(() => {
                const inputElement = document.querySelector(
                  `[data-field="firstName"][data-id="${rowId}"] input`
                );
                if (inputElement) {
                  (inputElement as HTMLElement).focus();
                }
              }, 50);
            }, 10);
          } else if (currentRowMode?.mode === GridRowModes.Edit) {
            // For other fields, commit current edit and move to next cell in the same row
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));
            
            // Wait for the commit to complete before focusing the next cell
            setTimeout(() => {
              // If we're at the last field, move to the first field of the next row
              if (enterNextField === editableFields[0] && field === editableFields[editableFields.length - 1]) {
                const nextRowId = getNextRowId(rowId, 'down');
                setFocusedCell({ rowId: nextRowId, field: editableFields[0] });
                handleCellEdit(nextRowId, editableFields[0]);
              } else {
                // Otherwise move to the next field in the same row
                setFocusedCell({ rowId, field: enterNextField });
                handleCellEdit(rowId, enterNextField);
              }
              
              // Ensure the input field gets focus
              setTimeout(() => {
                const targetField = enterNextField === editableFields[0] && field === editableFields[editableFields.length - 1] 
                  ? editableFields[0] 
                  : enterNextField;
                const targetRowId = enterNextField === editableFields[0] && field === editableFields[editableFields.length - 1]
                  ? getNextRowId(rowId, 'down')
                  : rowId;
                  
                const inputElement = document.querySelector(
                  `[data-field="${targetField}"][data-id="${targetRowId}"] input, [data-field="${targetField}"][data-id="${targetRowId}"] .MuiSelect-select`
                );
                if (inputElement) {
                  (inputElement as HTMLElement).focus();
                }
              }, 50);
            }, 10);
          } else {
            // Start editing
            handleCellEdit(rowId, field);
          }
          break;

        case 'Escape':
          event.preventDefault();
          setRowModesModel(prev => ({
            ...prev,
            [rowId]: { mode: GridRowModes.View },
          }));
          break;

        case 'Delete':
          // Only delete if not in edit mode
          if (!rowModesModel[rowId] || rowModesModel[rowId].mode !== GridRowModes.Edit) {
            event.preventDefault();
            handleDeleteRow(rowId);
          }
          break;
      }
    },
    [focusedCell, isKeyboardNavigationEnabled, rowModesModel, handleCellEdit, handleCellCommit, handleDeleteRow, editableFields]
  );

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
    if (!value || !value.trim()) return 'System Admin selection is required';
    return null;
  };

  const validateRow = (row: UsersRowType, allRows: UsersRowType[]): UsersRowType => {
    const errors: any = {};

    // Only validate rows that have some content
    const hasContent = row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim();

    if (!hasContent) {
      return row; // Skip validation for empty rows
    }

    // Debug logging
    console.log('Validating row:', { id: row.id, systemAdmin: row.systemAdmin, hasContent });

    // Validate email - REQUIRED
    if (row.email.trim()) {
      const emailError = validateEmail(row.email);
      if (emailError) {
        errors.email = emailError;
      } else {
        // Check for duplicate emails in the grid
        const duplicateEmails = allRows.filter(r => r.id !== row.id && r.email.trim() && r.email.toLowerCase() === row.email.toLowerCase());
        if (duplicateEmails.length > 0) {
          errors.email = 'Duplicate email in the list';
        }
      }
    } else {
      errors.email = 'Email is required';
    }

    // Validate first name - OPTIONAL (only validate format if provided)
    if (row.firstName.trim()) {
      const firstNameError = validateName(row.firstName, 'First Name');
      if (firstNameError) {
        errors.firstName = firstNameError;
      }
    } else {
      errors.firstName = 'First Name is required';
    }
    // No error if firstName is empty - it's optional

    // Validate last name - OPTIONAL (only validate format if provided)
    if (row.lastName.trim()) {
      const lastNameError = validateName(row.lastName, 'Last Name');
      if (lastNameError) {
        errors.lastName = lastNameError;
      }
    }
    // No error if lastName is empty - it's optional

    // Validate system admin - REQUIRED
    if (row.systemAdmin && row.systemAdmin.trim()) {
      const systemAdminError = validateSystemAdmin(row.systemAdmin);
      if (systemAdminError) {
        errors.systemAdmin = systemAdminError;
      }
    } else {
      errors.systemAdmin = 'System Admin selection is required';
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
        ? row.workspace
            .map(workspaceName => {
              const workspace = allWorkSpacesList.find(w => w.name === workspaceName);
              return workspace ? { id: workspace.id } : null;
            })
            .filter(Boolean)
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

      if (error?.error.errors) {
        // Handle array of errors from backend
        const errors = error.error.errors;
        if (Array.isArray(errors) && errors.length > 0) {
          errorMessage = errors.join(', ');
        }
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const handleSaveAll = async () => {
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
        })
      );
      return;
    }

    for (const row of rowsWithContent) {
      // Update row status to loading
      setRowsAssetDecom(prev => prev.map(r => (r.id === row.id ? { ...r, saveStatus: 'loading' as const } : r)));

      const result = await saveRowToAPI(row);

      if (result.success) {
        successCount++;
        // Mark row as saved instead of removing it
        setRowsAssetDecom(prev => prev.map(r => (r.id === row.id ? { ...r, saveStatus: 'saved' as const } : r)));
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
              : r
          )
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
            return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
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

  useEffect(() => {}, []);

  useEffect(() => {
    const initialColors = defaultTicketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isRunning) {
      const uploadTimer = setInterval(() => {
        setProgress(prevProgress => {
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

  const [newAssetDecomRowsCount, setNewAssetDecomRowsCount] = useState<number | string>(maxRowCount - tempRowsAssetDecom.length);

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

      setRowsAssetDecom(prevRows => {
        const updatedRows = [...prevRows, ...newAssetDecomRows];
        setNewAssetDecomRowsCount(maxRowCount - updatedRows.length);
        
        // Focus the first cell of the first new row after adding
        if (newAssetDecomRows.length > 0) {
          setTimeout(() => {
            const firstNewRowId = newAssetDecomRows[0].id;
            setFocusedCell({ rowId: firstNewRowId, field: editableFields[0] });
            
            // Scroll to the new row
            if (dataGridRef.current) {
              try {
                const rowIndex = updatedRows.findIndex(row => row.id === firstNewRowId);
                if (rowIndex !== -1) {
                  dataGridRef.current.scrollToIndexes({ rowIndex });
                }
              } catch (error) {
                console.error("Error scrolling to new row:", error);
              }
            }
          }, 100);
        }
        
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
          return <CheckCircleIcon color='success' />;
        case 'error':
          return;
        case 'loading':
          return <RefreshIcon color='primary' sx={{ animation: 'spin 1s linear infinite' }} />;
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
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 1,
          width: '100%',
          height: '100%',
          paddingLeft: 1,
        }}
      >
        {getStatusIcon()}
        <Typography variant='body2' color={getStatusColor()}>
          {getStatusText()}
        </Typography>
        {status === 'error' && row.saveError && (
          <Tooltip title={row.saveError}>
            <ErrorIcon color='error' fontSize='small' />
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
      renderCell: (params: any) => {
        // Calculate the row index based on its position in the current grid
        const rowIndex = params.api.getAllRowIds().indexOf(params.id);

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={50} />
            ) : (
              <Stack direction='row' alignItems='center' justifyContent='center' sx={{ height: '100%' }}>
                <Typography variant='subtitle2'>{rowIndex + 1}.</Typography>
              </Stack>
            )}
          </>
        );
      },
    },
    {
      field: 'email',
      headerName: 'Email',
      minWidth: 200,
      flex: 1,
      sortable: false,
      editable: true,
      cellClassName: params => {
        const classes = [];
        if (params.row.validationErrors?.email) classes.push('error-cell');
        if (focusedCell?.rowId === params.id && focusedCell?.field === params.field) classes.push('focused-cell');
        return classes.join(' ');
      },
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Email *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.email;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : params.value ? (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography variant='subtitle2' color='text.primary'>
                  {params.value}
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            ) : (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography variant='body2' color='text.secondary'>
                  Enter Email Address
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            )}
          </>
        );
      },
      renderEditCell: params => {
        const error = params.row.validationErrors?.email;

        return (
          <>
            <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%' width='100%' position='relative'>
              <TextField
                value={params.value || ''}
                onChange={e => {
                  const newValue = e.target.value;
                  // markCellAsTouched(params.id, 'email');
                  params.api.setEditCellValue(
                    {
                      id: params.id,
                      field: params.field,
                      value: newValue,
                    },
                    e
                  );
                }}
                onKeyDown={handleKeyboardNavigation}
                onFocus={() => handleCellFocus(params.id, params.field)}
                fullWidth
                variant='outlined'
                size='small'
                type='email'
                autoFocus={focusedCell?.rowId === params.id && focusedCell?.field === params.field}
                error={!!error}
                InputProps={{
                  endAdornment: error ? (
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  ) : null,
                }}
              />
            </Box>
          </>
        );
      },
    },
    {
      field: 'firstName',
      headerName: 'First Name',
      minWidth: 255,
      flex: 0.5,
      display: 'flex',
      sortable: false,
      editable: true,
      cellClassName: params => {
        const classes = [];
        if (params.row.validationErrors?.firstName) classes.push('error-cell');
        if (focusedCell?.rowId === params.id && focusedCell?.field === params.field) classes.push('focused-cell');
        return classes.join(' ');
      },
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              First Name *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.firstName;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : params.value ? (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography variant='subtitle2' color='text.primary'>
                  {params.value}
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            ) : (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography variant='body2' color='text.secondary'>
                  Enter First Name *
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            )}
          </>
        );
      },
      renderEditCell: params => {
        const error = params.row.validationErrors?.firstName;

        return (
          <>
            <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%' width='100%' position='relative'>
              <TextField
                value={params.value || ''}
                onChange={e => {
                  const newValue = e.target.value;
                  // markCellAsTouched(params.id, 'firstName');
                  params.api.setEditCellValue(
                    {
                      id: params.id,
                      field: params.field,
                      value: newValue,
                    },
                    e
                  );
                }}
                onKeyDown={handleKeyboardNavigation}
                onFocus={() => handleCellFocus(params.id, params.field)}
                fullWidth
                variant='outlined'
                size='small'
                autoFocus={focusedCell?.rowId === params.id && focusedCell?.field === params.field}
                error={!!error}
                InputProps={{
                  endAdornment: error ? (
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  ) : null,
                }}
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
      cellClassName: params => {
        const classes = [];
        if (params.row.validationErrors?.lastName) classes.push('error-cell');
        if (focusedCell?.rowId === params.id && focusedCell?.field === params.field) classes.push('focused-cell');
        return classes.join(' ');
      },
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={120} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Last Name
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.lastName;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : params.value ? (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography variant='subtitle2' color='text.primary'>
                  {params.value}
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            ) : (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography variant='body2' color='text.secondary'>
                  Enter Last Name
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            )}
          </>
        );
      },
      renderEditCell: params => {
        const error = params.row.validationErrors?.lastName;

        return (
          <>
            <Box display='flex' alignItems='center' justifyContent='flex-start' height='100%' width='100%' position='relative'>
              <TextField
                value={params.value || ''}
                onChange={e => {
                  const newValue = e.target.value;
                  // markCellAsTouched(params.id, 'lastName');
                  params.api.setEditCellValue(
                    {
                      id: params.id,
                      field: params.field,
                      value: newValue,
                    },
                    e
                  );
                }}
                onKeyDown={handleKeyboardNavigation}
                onFocus={() => handleCellFocus(params.id, params.field)}
                fullWidth
                variant='outlined'
                size='small'
                autoFocus={focusedCell?.rowId === params.id && focusedCell?.field === params.field}
                error={!!error}
                InputProps={{
                  endAdornment: error ? (
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  ) : null,
                }}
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
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              System Admin *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.systemAdmin;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : params.value ? (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography sx={{ color: 'text.primary' }} variant='body2'>
                  {params.value}
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            ) : (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography variant='body2' color='text.secondary'>
                  Select Type
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            )}
          </>
        );
      },
      renderEditCell: params => {
        const error = params.row.validationErrors?.systemAdmin;

        return (
          <Box position='relative' width='100%' height='100%'>
            <Select
              value={params.value || ''}
              onChange={e => {
                const newValue = e.target.value;
                // markCellAsTouched(params.id, 'systemAdmin');
                params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);

                // Clear any existing validation errors for this field
                setRowsAssetDecom(prevRows =>
                  prevRows.map(row =>
                    row.id === params.id
                      ? {
                          ...row,
                          validationErrors: row.validationErrors ? { ...row.validationErrors, systemAdmin: undefined } : undefined,
                        }
                      : row
                  )
                );

                // Move focus to current row's workspace field
                setTimeout(() => {
                  setFocusedCell({ rowId: params.id, field: 'workspace' });
                  handleCellEdit(params.id, 'workspace');
                }, 200);
              }}
              onKeyDown={handleKeyboardNavigation}
              onFocus={() => handleCellFocus(params.id, params.field)}
              fullWidth
              sx={{
                width: '100%',
                ...(error && {
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'error.main',
                    borderWidth: '2px',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'error.main',
                    borderWidth: '2px',
                  },
                }),
              }}
              autoFocus={focusedCell?.rowId === params.id && focusedCell?.field === params.field}
              error={!!error}
              endAdornment={
                error ? (
                  <Box position='absolute' right='32px' top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                ) : null
              }
            >
              {['Yes', 'No'].map(role => (
                <MenuItem key={role} value={role}>
                  {role}
                </MenuItem>
              ))}
            </Select>
          </Box>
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
      cellClassName: params => {
        const classes = [];
        if (params.row.validationErrors?.workspace) classes.push('error-cell');
        if (focusedCell?.rowId === params.id && focusedCell?.field === params.field) classes.push('focused-cell');
        return classes.join(' ');
      },
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Workspace
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        const workspaceNames = Array.isArray(params.value) ? params.value.join(', ') : params.value || '';
        const error = params.row.validationErrors?.workspace;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : workspaceNames ? (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography sx={{ color: 'text.primary' }} variant='body2'>
                  {workspaceNames}
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            ) : (
              <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
                <Typography variant='body2' color='text.secondary'>
                  Select Workspace(s)
                </Typography>
                {error && !isFocused && (
                  <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                )}
              </Stack>
            )}
          </>
        );
      },
      renderEditCell: params => {
        const error = params.row.validationErrors?.workspace;

        return (
          <Box position='relative' width='100%' height='100%'>
            <Select
              multiple
              displayEmpty
              value={Array.isArray(params.value) ? params.value : []}
              onChange={e => {
                const newValue = e.target.value as string[];
                
                // Check if "close" is in the selected values
                if (newValue.includes("close")) {
                  // Remove "close" from the selection
                  const filteredValue = newValue.filter(val => val !== "close");
                  
                  // Close the dropdown
                  document.body.click();
                  
                  // Move to next row's email cell
                  const nextRowId = getNextRowId(params.id, 'down');
                  
                  // Exit edit mode for current cell
                  setRowModesModel(prev => ({
                    ...prev,
                    [params.id]: { mode: GridRowModes.View },
                  }));
                  
                  // Set the filtered value (without "close")
                  params.api.setEditCellValue({ 
                    id: params.id, 
                    field: params.field, 
                    value: filteredValue 
                  }, e);
                  
                  // Focus the next row's email cell
                  setTimeout(() => {
                    setFocusedCell({ rowId: nextRowId, field: 'email' });
                    handleCellEdit(nextRowId, 'email');
                    
                    // Directly focus the cell using DOM API
                    setTimeout(() => {
                      try {
                        const cell = document.querySelector(`[data-field="email"][data-id="${nextRowId}"]`);
                        if (cell) {
                          const input = cell.querySelector('input');
                          if (input) {
                            input.focus();
                            input.click();
                          } else {
                            (cell as HTMLElement).click();
                            (cell as HTMLElement).focus();
                          }
                        }
                      } catch (error) {
                        console.error('Error focusing next cell:', error);
                      }
                    }, 50);
                  }, 50);
                  
                  return;
                }
                
                // Normal case - not selecting "close"
                // markCellAsTouched(params.id, 'workspace');
                params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);

                // Clear any existing validation errors for this field
                setRowsAssetDecom(prevRows =>
                  prevRows.map(row =>
                    row.id === params.id
                      ? {
                          ...row,
                          validationErrors: row.validationErrors ? { ...row.validationErrors, workspace: undefined } : undefined,
                        }
                      : row
                  )
                );

                // Move focus to next row's email cell after selection
                // setTimeout(() => {
                //   const nextRowId = getNextRowId(params.id, 'down');
                //   setFocusedCell({ rowId: nextRowId, field: 'email' });
                //   handleCellEdit(nextRowId, 'email');
                // }, 200);
              }}
              onKeyDown={(event) => {
                // Special handling for Tab key when dropdown is open
                if (event.key === 'Tab') {
                  event.preventDefault();
                  event.stopPropagation();
                  
                  // Get the next row ID
                  const nextRowId = getNextRowId(params.id, 'down');
                  
                  // Manually handle the navigation to ensure it works
                  // First close the dropdown by clicking outside
                  document.body.click();
                  
                  // Exit edit mode for current cell
                  setRowModesModel(prev => ({
                    ...prev,
                    [params.id]: { mode: GridRowModes.View },
                  }));
                  
                  // Use a direct approach to focus the next row's email cell
                  window.setTimeout(() => {
                    // Set focused cell in state
                    setFocusedCell({ rowId: nextRowId, field: 'email' });
                    
                    // Enter edit mode for the next row's email cell
                    setRowModesModel(prev => ({
                      ...prev,
                      [nextRowId]: { mode: GridRowModes.Edit, fieldToFocus: 'email' },
                    }));
                    
                    // Directly focus the cell using DOM API
                    window.setTimeout(() => {
                      try {
                        const cell = document.querySelector(`[data-field="email"][data-id="${nextRowId}"]`);
                        if (cell) {
                          const input = cell.querySelector('input');
                          if (input) {
                            input.focus();
                            input.click();
                          } else {
                            (cell as HTMLElement).click();
                            (cell as HTMLElement).focus();
                          }
                        }
                      } catch (error) {
                        console.error('Error focusing next cell:', error);
                      }
                    }, 100);
                  }, 100);
                } else {
                  handleKeyboardNavigation(event);
                }
              }}
              onFocus={() => handleCellFocus(params.id, params.field)}
              fullWidth
              sx={{
                width: '100%',
                ...(error && {
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'error.main',
                    borderWidth: '2px',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'error.main',
                    borderWidth: '2px',
                  },
                }),
              }}
              autoFocus={focusedCell?.rowId === params.id && focusedCell?.field === params.field}
              error={!!error}
              endAdornment={
                error ? (
                  <Box position='absolute' right='32px' top='50%' sx={{ transform: 'translateY(-50%)' }}>
                    <Tooltip title={error}>
                      <ErrorIcon color='error' fontSize='small' />
                    </Tooltip>
                  </Box>
                ) : null
              }
            >
              {allWorkSpacesList.map(workspace => (
                <MenuItem key={workspace.id} value={workspace.name || ''}>
                  {workspace.name}
                </MenuItem>
              ))}
              <MenuItem 
                value="close" 
                divider 
                sx={{ 
                  borderTop: '1px solid rgba(0, 0, 0, 0.12)', 
                  color: 'primary.dark',
                  fontWeight: 'bold',
                  mt: 1,
                  display: 'flex',
                  justifyContent: 'center',
                  '&:hover': {
                    backgroundColor: 'rgba(25, 118, 210, 0.08)',
                  }
                }}
              >
                Close
              </MenuItem>
            </Select>
          </Box>
        );
      },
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
    {
      field: 'actions',
      headerName: '',
      width: 50,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            visibility: 'hidden',
            '& .MuiIconButton-root': {
              visibility: 'hidden',
            },
            '.MuiDataGrid-row:hover &, .MuiDataGrid-row:focus-within &': {
              visibility: 'visible',
              '& .MuiIconButton-root': {
                visibility: 'visible',
              },
            },
          }}
        >
          <Tooltip title='Delete row'>
            <IconButton
              size='small'
              onClick={e => {
                e.stopPropagation();
                handleDeleteRow(params.id);
              }}
              sx={{
                color: 'error.main',
                '&:hover': {
                  backgroundColor: 'error.lighter',
                },
              }}
            >
              <DeleteIcon fontSize='small' />
            </IconButton>
          </Tooltip>
        </Box>
      ),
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
        setProgressDownload(prevProgress => {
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

  useEffect(() => {}, []);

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

  // Initialize keyboard navigation focus
  useEffect(() => {
    if (rowsAssetDecom.length > 0 && !focusedCell) {
      setFocusedCell({ rowId: rowsAssetDecom[0].id, field: editableFields[0] });
    }
  }, [rowsAssetDecom, focusedCell]);

  // Force focus on input when cell enters edit mode
  useEffect(() => {
    if (focusedCell && rowModesModel[focusedCell.rowId]?.mode === GridRowModes.Edit) {
      const { rowId, field } = focusedCell;
      setTimeout(() => {
        const inputElement = document.querySelector(
          `[data-field="${field}"][data-id="${rowId}"] input, [data-field="${field}"][data-id="${rowId}"] .MuiSelect-select`
        );
        if (inputElement) {
          (inputElement as HTMLElement).focus();
        }
      }, 100);
    }
  }, [focusedCell, rowModesModel]);

  return (
    <>
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteDialogClose} aria-labelledby='delete-dialog-title' aria-describedby='delete-dialog-description'>
        <DialogTitle id='delete-dialog-title'>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText id='delete-dialog-description'>Are you sure you want to delete this row? This action cannot be undone.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteDialogClose} color='primary'>
            Cancel
          </Button>
          <Button onClick={confirmDeleteRow} color='error' autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Grid container>
        <Grid xl={12} lg={12} sx={{ margin: '0 auto' }}>
          <>
            <Box
              sx={{
                width: '100%',
                height: '100%',
              }}
            >
              <Stack spacing={2} sx={{ width: '100%' }}>
                {saveResults.errorCount == 0 ? (
                  <></>
                ) : (
                  <>
                    <Stack flexDirection='row' gap={2}>
                      <Alert severity='error' sx={{ flexGrow: 1 }}>
                        {saveResults.errorCount} rows failed validation. Please fix the error(s) and validate again
                      </Alert>
                      <Button sx={{ minWidth: '98px' }} onClick={() => {}}>
                        Review
                      </Button>
                    </Stack>
                  </>
                )}

                {saveResults.successCount == 0 ? (
                  <></>
                ) : (
                  <>
                    <Stack flexDirection='row' gap={2}>
                      <Alert severity='success' sx={{ flexGrow: 1 }}>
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
                )}

                <Stack sx={{ height: 'calc(100vh - 142px)', display: 'flex', flexDirection: 'column' }}>
                  <StyledDataGrid
                    className='editableDrawerTables'
                    apiRef={dataGridRef}
                    rows={rowsAssetDecom}
                    columns={gridAllColumns}
                    density={density}
                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                    rowModesModel={rowModesModel}
                    onRowModesModelChange={setRowModesModel}
                    onCellClick={params => {
                      if (editableFields.includes(params.field)) {
                        handleCellFocus(params.id, params.field);
                      }
                    }}
                    initialState={{
                      pinnedColumns: { 
                        left: ['id'], 
                        right: ['actions'] 
                      }
                    }}
                    onKeyDown={handleKeyboardNavigation}
                    sx={{
                      ...dataGridStylesListView,
                      height: '100%',
                      '& .success-no-action': {
                        pointerEvents: 'none',
                        opacity: 0.6,
                        backgroundColor: 'rgba(76, 175, 79, 0.2)',
                      },
                      '& .MuiDataGrid-columnHeaders': {
                        position: 'sticky',
                        top: 0,
                        zIndex: 1,
                        backgroundColor: 'background.paper',
                        borderBottom: '1px solid',
                        borderBottomColor: 'divider',
                      },
                      '& .MuiDataGrid-cell:focus': {
                        outline: '2px solid #1976d2',
                        outlineOffset: '-2px',
                      },
                      '& .MuiDataGrid-cell.focused': {
                        // backgroundColor: 'rgba(25, 118, 210, 0.08)',
                      },
                      // Improved focus styles
                      '& .focused-cell': {
                        // backgroundColor: 'rgba(25, 118, 210, 0.15) !important',
                        border: '2px solid #1976d2 !important',
                        borderRadius: '4px',
                        position: 'relative',
                        zIndex: 1,
                        // boxShadow: '0 0 0 1px rgba(25, 118, 210, 0.2)',
                        transition: 'all 0.2s ease',
                      },
                      // Error cell styles
                      '& .error-cell': {
                        backgroundColor: 'rgba(211, 47, 47, 0.04)',
                        border: '2px solid #d32f2f !important',
                        borderRadius: '4px',
                        position: 'relative',
                      },
                      // Error cell when focused
                      '& .error-cell.focused-cell': {
                        border: '2px solid #1976d2 !important',
                        backgroundColor: 'rgba(25, 118, 210, 0.15) !important',
                        // boxShadow: '0 0 0 1px rgba(25, 118, 210, 0.2)',
                      },
                      // Input field styling in error cells
                      '& .error-cell .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#d32f2f !important',
                        borderWidth: '2px',
                      },
                      // Input field styling in focused cells
                      '& .focused-cell .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#1976d2 !important',
                        borderWidth: '2px',
                        // boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.2)',
                      },
                      // Row hover effect
                      '& .MuiDataGrid-row:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.04)',
                      },
                      // Editing cell styles
                      '& .MuiDataGrid-cell--editing': {
                        backgroundColor: 'rgba(25, 118, 210, 0.08) !important',
                        // boxShadow: '0 0 0 1px #1976d2',
                      },
                    }}
                    pagination={false}
                    getRowClassName={params => {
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
                      setRowsAssetDecom(prevRows => prevRows.map(row => (row.id === validatedRow.id ? validatedRow : row)));

                      // Ensure validation errors persist even when focus changes
                      setTimeout(() => {
                        setRowsAssetDecom(prevRows => prevRows.map(row => (row.id === validatedRow.id ? validatedRow : row)));
                      }, 100);

                      return validatedRow;
                    }}
                    onProcessRowUpdateError={error => {
                      console.error('Error updating row:', error);
                    }}
                    slots={{
                      noRowsOverlay: CustomNoRowsOverlay,
                      noResultsOverlay: CustomNoResultOverlay,
                    }}
                  />

                  {/* Add rows control and Save button */}
                  <Stack direction='row' gap={2} ml={2} alignItems='center' justifyContent='space-between' sx={{ mt: 1 }}>
                    <Stack direction='row' gap={1} alignItems='center'>
                      <Stack direction='row' alignItems='center' gap={0.5}>
                        <SvgIcon sx={{ fontSize: '14px', color: 'text.secondary' }}>
                          <FontAwesomeIcon icon={faPlus} />
                        </SvgIcon>
                        <Typography color='text.secondary' variant='subtitle2'>
                          Add
                        </Typography>
                      </Stack>
                      <TextField
                        value={newAssetDecomRowsCount}
                        onChange={e => setNewAssetDecomRowsCount(e.target.value)}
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
                      <Typography color='text.secondary' variant='subtitle2'>
                        {rowsAssetDecom.length} / {maxRowCount} more rows at the bottom.
                      </Typography>
                    </Stack>

                    {/* Save Button */}
                    <Button
                      id='save-all-btn'
                      variant='contained'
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
                      startIcon={isSaving ? <RefreshIcon sx={{ animation: 'spin 1s linear infinite' }} /> : <CheckCircleIcon />}
                      sx={{
                        minWidth: 120,
                        height: 40,
                        opacity: 0,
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
