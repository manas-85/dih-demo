'use client';

import React, { FC, useEffect, useRef, useState, useCallback } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import * as Yup from 'yup';
import {
  Alert,
  Box,
  Button,
  IconButton,
  MenuItem,
  Select,
  Stack,
  SvgIcon,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTrash } from '@fortawesome/pro-light-svg-icons';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { GridColDef, GridDensity, GridRowModesModel, GridRowModes } from '@mui/x-data-grid-premium';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridCellParams } from '@mui/x-data-grid';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import RefreshIcon from '@mui/icons-material/Refresh';
import DeleteIcon from '@mui/icons-material/Delete';
import { Workspace } from '@/types/workspaces';
import { WorkspacesApiInstance } from '@/app/api/workspaces';
import { rolesApi } from '@/app/api/roles';
import { RoleDTO } from '@/types/role';
import { userApi } from '@/app/api/Users';

/**
 * Module: Bulk User Creation Drawer
 * Provides an editable grid workflow for creating many users in a single pass,
 * including keyboard-first editing, row-level validation, and partial-save handling.
 */

/** Row shape consumed by status/task-oriented grid interactions. */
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

// Stable, shared list of editable field order
const EDITABLE_FIELDS: string[] = ['email', 'firstName', 'lastName', 'systemAdmin', 'workspace', 'roleId'];

// Generate 10 empty rows by default
const generateEmptyRows = (): UsersRowType[] => {
  return Array.from({ length: 10 }, (_, index) => ({
    id: index,
    firstName: '',
    lastName: '',
    email: '',
    workspace: '',
    roleId: '',
    systemAdmin: '',
    isSystemAdmin: false,
    workspaces: [] as any[],
    touchedFields: {},
  }));
};

export const tempRowsAssetDecom: UsersRowType[] = generateEmptyRows();

interface UsersRowType {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  workspace: string;
  roleId: string;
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
  touchedFields?: {
    email?: boolean;
    firstName?: boolean;
    lastName?: boolean;
    systemAdmin?: boolean;
    workspace?: boolean;
    roleId?: boolean;
  };
}

interface BulkUpdateDrawerProps {
  onSaveStatusChange?: (isDisabled: boolean) => void;
  onSaveHandlerReady?: (handler: () => void) => void;
  onClose?: () => void;
}

/**
 * Renders the bulk user creation data grid and orchestrates validation, navigation,
 * and save lifecycle state so parent drawers can trigger create-all behavior.
 */
export const BulkCreationDrawer: FC<BulkUpdateDrawerProps> = ({
  onSaveStatusChange,
  onSaveHandlerReady,
  onClose,
}) => {
  const { showSnackbar } = useUI();
  const dataGridRef = useRef<any>(null);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);
  
  // Centralized timeouts for UI scheduling
  const DELAY_IMMEDIATE = 0;      // Fire ASAP after paint/microtasks
  const DELAY_COMMIT = 1;        // Allow state commit before follow-up
  const DELAY_SHORT = 5;         // Short focus/DOM stabilization delay
  const DELAY_DEFAULT = 10;      // Default UI settle delay
  const DELAY_LONG = 20;         // Longer transitions
  
  const maxRowCount = 50;

  const [allWorkSpacesList, setAllWorkSpacesList] = useState<Workspace[]>([]);
  const [allRolesList, setAllRolesList] = useState<RoleDTO[]>([]);
  const [isSaving, setIsSaving] = useState(false);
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
  const [navMenu, setNavMenu] = useState<Boolean>(false);
  const [rowsAssetDecom, setRowsAssetDecom] = useState<UsersRowType[]>(tempRowsAssetDecom);
  const [showOnlyErrors, setShowOnlyErrors] = useState(false);

  // Stable refs to avoid re-creating callbacks due to changing deps
  const rowsRef = useRef<UsersRowType[]>(tempRowsAssetDecom);

  const focusedCellRef = useRef<typeof focusedCell>(null);
  useEffect(() => {
    focusedCellRef.current = focusedCell;
  }, [focusedCell]);

  const rowModesModelRef = useRef(rowModesModel);
  useEffect(() => {
    rowModesModelRef.current = rowModesModel;
  }, [rowModesModel]);

  const isKbNavEnabledRef = useRef(isKeyboardNavigationEnabled);
  useEffect(() => {
    isKbNavEnabledRef.current = isKeyboardNavigationEnabled;
  }, [isKeyboardNavigationEnabled]);

  // Centralized timeout management
  const timeoutsRef = useRef<number[]>([]);
  const setManagedTimeout = useCallback((cb: () => void, delay: number) => {
    const id = window.setTimeout(cb, delay);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const clearAllManagedTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(id => clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearAllManagedTimeouts();
    };
  }, [clearAllManagedTimeouts]);

  // ── Keyboard Navigation Helpers ───────────────────────────────────────────

  const getNextEditableField = useCallback((currentField: string, direction: 'next' | 'prev'): string => {
    const currentIndex = EDITABLE_FIELDS.indexOf(currentField);
    if (currentIndex === -1) return EDITABLE_FIELDS[0];
    return direction === 'next'
      ? EDITABLE_FIELDS[(currentIndex + 1) % EDITABLE_FIELDS.length]
      : EDITABLE_FIELDS[(currentIndex - 1 + EDITABLE_FIELDS.length) % EDITABLE_FIELDS.length];
  }, []);

  const getNextRowId = useCallback((currentRowId: string | number, direction: 'up' | 'down'): string | number => {
    const list = rowsRef.current;
    const currentIndex = list.findIndex(row => row.id === currentRowId);
    if (currentIndex === -1) return currentRowId;

    if (direction === 'down') {
      // If we're at the last row, stay there
      if (currentIndex === list.length - 1) {
        return currentRowId;
      }
      // Otherwise move to the next row
      return list[currentIndex + 1].id;
    } else {
      // If we're at the first row, stay there
      if (currentIndex === 0) {
        return currentRowId;
      }
      // Otherwise move to the previous row
      return list[currentIndex - 1].id;
    }
  }, []);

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
        console.error('Error scrolling to cell:', error);
      }
    }
  }, []);

  const handleCellEdit = useCallback((rowId: string | number, field: string) => {
    setRowModesModel(prev => ({ ...prev, [rowId]: { mode: GridRowModes.Edit, fieldToFocus: field } }));
  }, []);

  const handleCellCommit = useCallback(
    (rowId: string | number, field: string) => {
      // Mark field as touched (validation happens in processRowUpdate)
      setRowsAssetDecom(prevRows =>
        prevRows.map(row =>
          row.id === rowId
            ? {
                ...row,
                touchedFields: {
                  ...row.touchedFields,
                  [field]: true,
                },
              }
            : row
        )
      );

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
      if (nextField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
        const nextRowId = getNextRowId(rowId, 'down');
        setFocusedCell({ rowId: nextRowId, field: EDITABLE_FIELDS[0] });
      } else {
        // Otherwise move to the next field in the same row
        setFocusedCell({ rowId, field: nextField });
      }
    },
    [getNextRowId, getNextEditableField]
  );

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
    const currentField = focusedCell?.field || EDITABLE_FIELDS[0];

    // Remove the row and update the remaining rows
    setRowsAssetDecom(prevRows => {
      // Find the index of the row to be deleted
      const rowIndex = prevRows.findIndex(row => row.id === rowId);

      if (rowIndex === -1) {
        return prevRows; // Row not found
      }

      // Determine the next row to focus after deletion
      let nextFocusRowId: any;
      if (rowIndex < prevRows.length - 1) {
        // If not the last row, focus the next row
        nextFocusRowId = prevRows[rowIndex + 1].id;
      } else if (rowIndex > 0) {
        // If it's the last row, focus the previous row
        nextFocusRowId = prevRows[rowIndex - 1].id;
      }

      // Filter out the deleted row
      const filteredRows = prevRows.filter(row => row.id !== rowId);

      // Always update error banner counts when deleting a row to keep them accurate
      // Count remaining rows with validation errors OR save errors
      const remainingErrorCount = filteredRows.filter(
        row => 
          (row.validationErrors && Object.keys(row.validationErrors).length > 0) || 
          row.saveStatus === 'error'
      ).length;
      const remainingSuccessCount = filteredRows.filter(row => row.saveStatus === 'saved').length;

      // Update save results to reflect the new counts
      setSaveResults({
        errorCount: remainingErrorCount,
        successCount: remainingSuccessCount,
      });

      // newAssetDecomRowsCount is synced via useEffect on rowsAssetDecom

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
              console.error('Error scrolling after row deletion:', error);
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
  }, [rowToDelete, focusedCell, maxRowCount, showSnackbar]);

  // Helper function to check if we're in a dropdown menu
  const isDropdownOpen = useCallback((rowId: string | number, field: string): boolean => {
    try {
      // Check if any MUI menu/popover is open and visible
      const popover = document.querySelector('.MuiPopover-root[role="presentation"]:not([aria-hidden="true"])');
      const menu = document.querySelector('.MuiMenu-root[role="presentation"]:not([aria-hidden="true"])');
      
      if (!popover && !menu) return false;
      
      // Check if the active element or its parent is within the menu
      const activeElement = document.activeElement;
      if (activeElement) {
        const menuElement = popover || menu;
        if (menuElement && menuElement.contains(activeElement)) {
          // Verify this is for the correct field by checking if the select element exists
          const selectElement = document.querySelector(
            `[data-field="${field}"][data-id="${rowId}"] .MuiSelect-root`
          );
          if (selectElement) {
            // Check if the select has aria-expanded="true" (indicates menu is open)
            const isExpanded = selectElement.getAttribute('aria-expanded') === 'true';
            return isExpanded;
          }
        }
      }
      
      return false;
    } catch {
      return false;
    }
  }, []);

  // Helper function to check if cursor is at the edge of a text input
  const isCursorAtEdge = useCallback((rowId: string | number, field: string, direction: 'left' | 'right'): boolean => {
    try {
      const inputElement = document.querySelector(
        `[data-field="${field}"][data-id="${rowId}"] input`
      ) as HTMLInputElement;
      
      if (!inputElement || document.activeElement !== inputElement) return false;
      
      const selectionStart = inputElement.selectionStart ?? 0;
      const selectionEnd = inputElement.selectionEnd ?? 0;
      const valueLength = inputElement.value.length;
      
      if (direction === 'left') {
        // Cursor is at the start
        return selectionStart === 0 && selectionEnd === 0;
      } else {
        // Cursor is at the end
        return selectionStart === valueLength && selectionEnd === valueLength;
      }
    } catch {
      return false;
    }
  }, []);

  // Helper function to check if dropdown is at first/last option
  const isDropdownAtEdge = useCallback((rowId: string | number, field: string, direction: 'up' | 'down'): boolean => {
    try {
      // Check if dropdown menu is open
      const menuList = document.querySelector('.MuiPopover-root .MuiList-root, .MuiMenu-root .MuiList-root');
      if (!menuList) return false;
      
      // Get all menu items
      const menuItems = menuList.querySelectorAll('.MuiMenuItem-root');
      if (menuItems.length === 0) return false;
      
      // Find the focused/highlighted menu item (MUI uses focus-visible class when navigating with keyboard)
      let focusedItem: Element | null = null;
      
      // Check for focus-visible first (most reliable for keyboard navigation)
      focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-focusVisible');
      
      // Fallback to selected item
      if (!focusedItem) {
        focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-selected');
      }
      
      // Fallback to aria-selected
      if (!focusedItem) {
        focusedItem = menuList.querySelector('.MuiMenuItem-root[aria-selected="true"]');
      }
      
      if (!focusedItem) {
        // If no item is focused, check if we're at the edges based on the first/last item
        if (direction === 'up') {
          // If pressing up and no item focused, we might be at first
          return true;
        } else {
          // If pressing down and no item focused, we might be at last
          return true;
        }
      }
      
      const focusedIndex = Array.from(menuItems).indexOf(focusedItem);
      
      if (direction === 'up') {
        // At first option
        return focusedIndex === 0;
      } else {
        // At last option
        return focusedIndex === menuItems.length - 1;
      }
    } catch {
      return false;
    }
  }, []);

  const handleKeyboardNavigation = useCallback(
    (event: React.KeyboardEvent) => {
      if (!isKbNavEnabledRef.current || !focusedCellRef.current) return;

      const { rowId, field } = focusedCellRef.current;
      const isDropdownField = field === 'systemAdmin' || field === 'workspace' || field === 'roleId';
      const isTextInputField = field === 'email' || field === 'firstName' || field === 'lastName';

      switch (event.key) {
        case 'ArrowUp': {
          event.preventDefault();
          const currentRowMode = rowModesModelRef.current[rowId];
          
          // If in dropdown and at first option, move to row above
          if (isDropdownField && currentRowMode?.mode === GridRowModes.Edit) {
            const dropdownOpen = isDropdownOpen(rowId, field);
            if (dropdownOpen && isDropdownAtEdge(rowId, field, 'up')) {
              event.stopPropagation();
              // Exit edit mode first
              setRowModesModel(prev => ({
                ...prev,
                [rowId]: { mode: GridRowModes.View },
              }));
              // Mark field as touched
              setRowsAssetDecom(prevRows =>
                prevRows.map(row =>
                  row.id === rowId
                    ? {
                        ...row,
                        touchedFields: {
                          ...row.touchedFields,
                          [field]: true,
                        },
                      }
                    : row
                )
              );
              // Move to row above
              setTimeout(() => {
                const targetRowId = getNextRowId(rowId, 'up');
                setFocusedCell({ rowId: targetRowId, field });
                handleCellEdit(targetRowId, field);
              }, DELAY_COMMIT);
              return;
            }
            // If dropdown is open but not at edge, let MUI handle it
            if (dropdownOpen) {
              return; // Don't prevent default, let MUI handle dropdown navigation
            }
          }
          
          // If in edit mode, commit and move up (like Enter)
          if (currentRowMode?.mode === GridRowModes.Edit) {
            // Mark field as touched
            setRowsAssetDecom(prevRows =>
              prevRows.map(row =>
                row.id === rowId
                  ? {
                      ...row,
                      touchedFields: {
                        ...row.touchedFields,
                        [field]: true,
                      },
                    }
                  : row
              )
            );
            // Exit edit mode
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));
            // Move to row above
            setTimeout(() => {
              const targetRowId = getNextRowId(rowId, 'up');
              setFocusedCell({ rowId: targetRowId, field });
              handleCellEdit(targetRowId, field);
            }, DELAY_COMMIT);
          } else {
            // Not in edit mode, just move up
            const targetRowId = getNextRowId(rowId, 'up');
            setFocusedCell({ rowId: targetRowId, field });
            handleCellEdit(targetRowId, field);
          }
          break;
        }

        case 'ArrowDown': {
          event.preventDefault();
          const currentRowMode = rowModesModelRef.current[rowId];
          
          // If in dropdown and at last option, move to row below
          if (isDropdownField && currentRowMode?.mode === GridRowModes.Edit) {
            const dropdownOpen = isDropdownOpen(rowId, field);
            if (dropdownOpen && isDropdownAtEdge(rowId, field, 'down')) {
              event.stopPropagation();
              // Exit edit mode first
              setRowModesModel(prev => ({
                ...prev,
                [rowId]: { mode: GridRowModes.View },
              }));
              // Mark field as touched
              setRowsAssetDecom(prevRows =>
                prevRows.map(row =>
                  row.id === rowId
                    ? {
                        ...row,
                        touchedFields: {
                          ...row.touchedFields,
                          [field]: true,
                        },
                      }
                    : row
                )
              );
              // Move to row below
              setTimeout(() => {
                const targetRowId = getNextRowId(rowId, 'down');
                setFocusedCell({ rowId: targetRowId, field });
                handleCellEdit(targetRowId, field);
              }, DELAY_COMMIT);
              return;
            }
            // If dropdown is open but not at edge, let MUI handle it
            if (dropdownOpen) {
              return; // Don't prevent default, let MUI handle dropdown navigation
            }
          }
          
          // If in edit mode, commit and move down (like Enter)
          if (currentRowMode?.mode === GridRowModes.Edit) {
            // Mark field as touched
            setRowsAssetDecom(prevRows =>
              prevRows.map(row =>
                row.id === rowId
                  ? {
                      ...row,
                      touchedFields: {
                        ...row.touchedFields,
                        [field]: true,
                      },
                    }
                  : row
              )
            );
            // Exit edit mode
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));
            // Move to row below
            setTimeout(() => {
              const targetRowId = getNextRowId(rowId, 'down');
              setFocusedCell({ rowId: targetRowId, field });
              handleCellEdit(targetRowId, field);
            }, DELAY_COMMIT);
          } else {
            // Not in edit mode, just move down
            const targetRowId = getNextRowId(rowId, 'down');
            setFocusedCell({ rowId: targetRowId, field });
            handleCellEdit(targetRowId, field);
          }
          break;
        }

        case 'ArrowLeft': {
          const currentRowMode = rowModesModelRef.current[rowId];
          const target = event.target as HTMLElement;
          
          // For dropdowns, check if menu is open - if so, let MUI handle it
          if (isDropdownField && currentRowMode?.mode === GridRowModes.Edit) {
            const dropdownOpen = isDropdownOpen(rowId, field);
            if (dropdownOpen) {
              // Let MUI handle dropdown navigation
              return;
            }
          }
          
          // Find the actual input element (could be nested in TextField)
          // Check multiple ways to find the input element
          let inputElement: HTMLInputElement | null = null;
          if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
            inputElement = target as HTMLInputElement;
          } else {
            // Try to find input within the target or its parent
            inputElement = target.querySelector('input') as HTMLInputElement;
            if (!inputElement && target.parentElement) {
              inputElement = target.parentElement.querySelector('input') as HTMLInputElement;
            }
            // Also check if target is within an input wrapper
            if (!inputElement) {
              const inputWrapper = target.closest('[data-field]');
              if (inputWrapper) {
                inputElement = inputWrapper.querySelector('input') as HTMLInputElement;
              }
            }
            // Last resort: check active element
            if (!inputElement && document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
              inputElement = document.activeElement as HTMLInputElement;
            }
          }
          
          // If in text input and cursor is NOT at start, allow normal cursor movement
          if (isTextInputField && currentRowMode?.mode === GridRowModes.Edit && inputElement) {
            const selectionStart = inputElement.selectionStart ?? 0;
            const selectionEnd = inputElement.selectionEnd ?? 0;
            
            // If cursor is not at the start, allow normal cursor movement
            if (selectionStart > 0 || selectionEnd > 0) {
              // Don't prevent default, let browser handle cursor movement
              return;
            }
            // Cursor is at start, proceed to navigate to previous field
          }
          
          // Special handling for email field - if at start, don't navigate (stay in email)
          if (field === 'email' && currentRowMode?.mode === GridRowModes.Edit) {
            // At start of email field, don't navigate - just allow cursor to stay
            return;
          }
          
          // Prevent default and handle navigation
          event.preventDefault();
          
          // If in edit mode, commit and move left
          if (currentRowMode?.mode === GridRowModes.Edit) {
            // Mark field as touched
            setRowsAssetDecom(prevRows =>
              prevRows.map(row =>
                row.id === rowId
                  ? {
                      ...row,
                      touchedFields: {
                        ...row.touchedFields,
                        [field]: true,
                      },
                    }
                  : row
              )
            );
            // Exit edit mode
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));
            // Move to previous field
            setTimeout(() => {
              const targetField = getNextEditableField(field, 'prev');
              // If at first field, move to last field of previous row
              if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && field === EDITABLE_FIELDS[0]) {
                const prevRowId = getNextRowId(rowId, 'up');
                setFocusedCell({ rowId: prevRowId, field: targetField });
                handleCellEdit(prevRowId, targetField);
              } else {
                setFocusedCell({ rowId, field: targetField });
                handleCellEdit(rowId, targetField);
              }
            }, DELAY_COMMIT);
          } else {
            // Not in edit mode, just move left
            const targetField = getNextEditableField(field, 'prev');
            setFocusedCell({ rowId, field: targetField });
            handleCellEdit(rowId, targetField);
          }
          break;
        }

        case 'ArrowRight': {
          const currentRowMode = rowModesModelRef.current[rowId];
          const target = event.target as HTMLElement;
          
          // For dropdowns, check if menu is open - if so, let MUI handle it
          if (isDropdownField && currentRowMode?.mode === GridRowModes.Edit) {
            const dropdownOpen = isDropdownOpen(rowId, field);
            if (dropdownOpen) {
              // Let MUI handle dropdown navigation
              return;
            }
          }
          
          // Find the actual input element (could be nested in TextField)
          // Prioritize activeElement first as it's most reliable for focused inputs
          let inputElement: HTMLInputElement | null = null;
          if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
            inputElement = document.activeElement as HTMLInputElement;
          } else if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
            inputElement = target as HTMLInputElement;
          } else {
            // Try to find input within the target or its parent
            inputElement = target.querySelector('input') as HTMLInputElement;
            if (!inputElement && target.parentElement) {
              inputElement = target.parentElement.querySelector('input') as HTMLInputElement;
            }
            // Also check if target is within an input wrapper
            if (!inputElement) {
              const inputWrapper = target.closest('[data-field]');
              if (inputWrapper) {
                inputElement = inputWrapper.querySelector('input') as HTMLInputElement;
              }
            }
            // For email field, try to find by type='email' as well
            if (!inputElement && field === 'email') {
              const emailInputs = document.querySelectorAll('input[type="email"]');
              // Find the one that's currently focused
              for (let i = 0; i < emailInputs.length; i++) {
                const inp = emailInputs[i] as HTMLInputElement;
                if (inp === document.activeElement) {
                  inputElement = inp;
                  break;
                }
              }
            }
          }
          
          // If in text input, check cursor position BEFORE preventing default
          let shouldNavigate = true; // Default to navigation
          
          if (isTextInputField && currentRowMode?.mode === GridRowModes.Edit) {
            // Try to find and check the input element
            const activeInput = document.activeElement as HTMLInputElement;
            const inputToCheck = inputElement || (activeInput?.tagName === 'INPUT' || activeInput?.tagName === 'TEXTAREA' ? activeInput : null);
            
            if (inputToCheck) {
              try {
                // Ensure we can read selection properties
                if ('selectionStart' in inputToCheck && 'selectionEnd' in inputToCheck) {
                  const selectionStart = inputToCheck.selectionStart ?? 0;
                  const selectionEnd = inputToCheck.selectionEnd ?? 0;
                  const valueLength = inputToCheck.value.length;
                  
                  // Cursor is NOT at end if selectionEnd < valueLength
                  // This means cursor can still move right within the text
                  if (valueLength > 0 && selectionEnd < valueLength) {
                    // Cursor can move right - allow cursor movement (don't prevent default)
                    shouldNavigate = false;
                  }
                  // Otherwise (selectionEnd >= valueLength or empty field), cursor is at end - navigate
                }
              } catch (e) {
                // If we can't read selection, for email field with value, assume cursor at end and navigate
                // For other fields, also default to navigation
                if (field === 'email' && inputToCheck.value.length > 0) {
                  shouldNavigate = true; // Email with value: navigate
                } else {
                  shouldNavigate = true; // Default to navigation
                }
              }
            }
            // If we can't find input, default to navigation
          }
          
          // If cursor is not at end, allow normal cursor movement
          if (!shouldNavigate) {
            return; // Don't prevent default, let browser handle cursor movement
          }
          
          // Prevent default and handle navigation
          event.preventDefault();
          event.stopPropagation();
          
          // If in edit mode, commit and move right
          if (currentRowMode?.mode === GridRowModes.Edit) {
            // Mark field as touched
            setRowsAssetDecom(prevRows =>
              prevRows.map(row =>
                row.id === rowId
                  ? {
                      ...row,
                      touchedFields: {
                        ...row.touchedFields,
                        [field]: true,
                      },
                    }
                  : row
              )
            );
            // Exit edit mode
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));
            // Move to next field
            setTimeout(() => {
              // Special handling for email field to ensure it always moves to firstName (same as Tab)
              if (field === 'email') {
                setFocusedCell({ rowId, field: 'firstName' });
                handleCellEdit(rowId, 'firstName');
                
                // Focus via DataGrid api to avoid direct DOM access (same as Tab handler)
                setTimeout(() => {
                  try {
                    if (dataGridRef.current?.setCellFocus) {
                      dataGridRef.current.setCellFocus(rowId, 'firstName');
                    }
                  } catch {}
                }, DELAY_SHORT);
              } else {
                const targetField = getNextEditableField(field, 'next');
                if (targetField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                  // If at last field, move to first field of next row
                  const nextRowId = getNextRowId(rowId, 'down');
                  setFocusedCell({ rowId: nextRowId, field: targetField });
                  handleCellEdit(nextRowId, targetField);
                } else {
                  setFocusedCell({ rowId, field: targetField });
                  handleCellEdit(rowId, targetField);
                }
              }
            }, DELAY_COMMIT);
          } else {
            // Not in edit mode, just move right
            const targetField = getNextEditableField(field, 'next');
            setFocusedCell({ rowId, field: targetField });
            handleCellEdit(rowId, targetField);
          }
          break;
        }

        case 'Tab': {
          event.preventDefault();
          const currentRowMode = rowModesModelRef.current[rowId];
          const isShiftPressed = event.shiftKey;

          // For dropdowns, always handle Tab navigation (menu will close when exiting edit mode)
          // Dropdowns need special handling because the menu might be open
          if (isDropdownField && currentRowMode?.mode === GridRowModes.Edit) {
            // Mark field as touched
            setRowsAssetDecom(prevRows =>
              prevRows.map(row =>
                row.id === rowId
                  ? {
                      ...row,
                      touchedFields: {
                        ...row.touchedFields,
                        [field]: true,
                      },
                    }
                  : row
              )
            );
            
            // Exit edit mode first (this will close the dropdown menu)
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));
            
            // Get the target field based on direction
            const targetField = getNextEditableField(field, isShiftPressed ? 'prev' : 'next');
            
            // Wait for edit mode to exit and menu to close, then navigate
            setTimeout(() => {
              if (isShiftPressed) {
                // Moving backward
                if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && field === EDITABLE_FIELDS[0]) {
                  const prevRowId = getNextRowId(rowId, 'up');
                  setFocusedCell({ rowId: prevRowId, field: targetField });
                  handleCellEdit(prevRowId, targetField);
                } else {
                  setFocusedCell({ rowId, field: targetField });
                  handleCellEdit(rowId, targetField);
                }
              } else {
                // Moving forward
                if (targetField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                  const nextRowId = getNextRowId(rowId, 'down');
                  setFocusedCell({ rowId: nextRowId, field: targetField });
                  handleCellEdit(nextRowId, targetField);
                } else {
                  setFocusedCell({ rowId, field: targetField });
                  handleCellEdit(rowId, targetField);
                }
              }
              
              // Ensure the target field gets focus
              setTimeout(() => {
                const finalTargetField =
                  (targetField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && !isShiftPressed)
                    ? EDITABLE_FIELDS[0]
                    : (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && field === EDITABLE_FIELDS[0] && isShiftPressed)
                    ? EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]
                    : targetField;
                const finalTargetRowId =
                  (targetField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && !isShiftPressed)
                    ? getNextRowId(rowId, 'down')
                    : (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && field === EDITABLE_FIELDS[0] && isShiftPressed)
                    ? getNextRowId(rowId, 'up')
                    : rowId;

                // Use DataGrid API to focus instead of direct DOM access
                try {
                  if (dataGridRef.current?.setCellFocus) {
                    dataGridRef.current.setCellFocus(finalTargetRowId, finalTargetField);
                  }
                } catch {}
              }, DELAY_SHORT);
            }, DELAY_COMMIT);
            return;
          }

          // Mark field as touched when exiting (validation happens in processRowUpdate)
          setRowsAssetDecom(prevRows =>
            prevRows.map(row =>
              row.id === rowId
                ? {
                    ...row,
                    touchedFields: {
                      ...row.touchedFields,
                      [field]: true,
                    },
                  }
                : row
            )
          );

          // Get the target field based on direction
          const targetField = getNextEditableField(field, isShiftPressed ? 'prev' : 'next');

          // Special handling for email field
          if (field === 'email' && !isShiftPressed) {
            // First exit edit mode for current cell
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));

            // Then forcefully move to firstName field and enter edit mode
            setTimeout(() => {
              setFocusedCell({ rowId, field: 'firstName' });
              handleCellEdit(rowId, 'firstName');

              // Focus via DataGrid api to avoid direct DOM access
              setTimeout(() => {
                try {
                  if (dataGridRef.current?.setCellFocus) {
                    dataGridRef.current.setCellFocus(rowId, 'firstName');
                  }
                } catch {}
              }, DELAY_SHORT);
            }, DELAY_COMMIT);
          } else if (currentRowMode?.mode === GridRowModes.Edit) {
            // For other fields, commit current edit and move to next/previous cell
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));

            // Wait for the commit to complete before focusing the next cell
            setTimeout(() => {
              if (isShiftPressed) {
                // Moving backward
                // If at first field, move to last field of previous row
                if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && field === EDITABLE_FIELDS[0]) {
                  const prevRowId = getNextRowId(rowId, 'up');
                  setFocusedCell({ rowId: prevRowId, field: targetField });
                  handleCellEdit(prevRowId, targetField);
                } else {
                  // Otherwise move to the previous field in the same row
                  setFocusedCell({ rowId, field: targetField });
                  handleCellEdit(rowId, targetField);
                }
              } else {
                // Moving forward
                // If at the last field, move to the first field of the next row
                if (targetField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                  const nextRowId = getNextRowId(rowId, 'down');
                  setFocusedCell({ rowId: nextRowId, field: targetField });
                  handleCellEdit(nextRowId, targetField);
                } else {
                  // Otherwise move to the next field in the same row
                  setFocusedCell({ rowId, field: targetField });
                  handleCellEdit(rowId, targetField);
                }
              }

              // Ensure the input field gets focus
              setTimeout(() => {
                const finalTargetField =
                  (targetField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && !isShiftPressed)
                    ? EDITABLE_FIELDS[0]
                    : (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && field === EDITABLE_FIELDS[0] && isShiftPressed)
                    ? EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]
                    : targetField;
                const finalTargetRowId =
                  (targetField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && !isShiftPressed)
                    ? getNextRowId(rowId, 'down')
                    : (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && field === EDITABLE_FIELDS[0] && isShiftPressed)
                    ? getNextRowId(rowId, 'up')
                    : rowId;

                // Use DataGrid API to focus instead of direct DOM access
                try {
                  if (dataGridRef.current?.setCellFocus) {
                    dataGridRef.current.setCellFocus(finalTargetRowId, finalTargetField);
                  }
                } catch {}
              }, DELAY_SHORT);
            }, DELAY_COMMIT);
          } else {
            // Start editing
            handleCellEdit(rowId, field);
          }
          break;
        }

        case 'Enter': {
          event.preventDefault();
          const currentRowMode = rowModesModelRef.current[rowId];

          // Mark field as touched when exiting (validation happens in processRowUpdate)
          setRowsAssetDecom(prevRows =>
            prevRows.map(row =>
              row.id === rowId
                ? {
                    ...row,
                    touchedFields: {
                      ...row.touchedFields,
                      [field]: true,
                    },
                  }
                : row
            )
          );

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

              // Focus via DataGrid api to avoid direct DOM access
              setTimeout(() => {
                try {
                  if (dataGridRef.current?.setCellFocus) {
                    dataGridRef.current.setCellFocus(rowId, 'firstName');
                  }
                } catch {}
              }, DELAY_SHORT);
            }, DELAY_COMMIT);
          } else if (currentRowMode?.mode === GridRowModes.Edit) {
            // For other fields, commit current edit and move to next cell in the same row
            setRowModesModel(prev => ({
              ...prev,
              [rowId]: { mode: GridRowModes.View },
            }));

            // Wait for the commit to complete before focusing the next cell
            setTimeout(() => {
              // If we're at the last field, move to the first field of the next row
              if (enterNextField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                const nextRowId = getNextRowId(rowId, 'down');
                setFocusedCell({ rowId: nextRowId, field: EDITABLE_FIELDS[0] });
                handleCellEdit(nextRowId, EDITABLE_FIELDS[0]);
              } else {
                // Otherwise move to the next field in the same row
                setFocusedCell({ rowId, field: enterNextField });
                handleCellEdit(rowId, enterNextField);
              }

              // Ensure the input field gets focus
              setTimeout(() => {
                const targetField =
                  enterNextField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]
                    ? EDITABLE_FIELDS[0]
                    : enterNextField;
                const targetRowId =
                  enterNextField === EDITABLE_FIELDS[0] && field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]
                    ? getNextRowId(rowId, 'down')
                    : rowId;

                // Use DataGrid API to focus instead of direct DOM access
                try {
                  if (dataGridRef.current?.setCellFocus) {
                    dataGridRef.current.setCellFocus(targetRowId, targetField);
                  }
                } catch {}
              }, DELAY_SHORT);
            }, DELAY_COMMIT);
          } else {
            // Start editing
            handleCellEdit(rowId, field);
          }
          break;
        }
          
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
    [focusedCell, isKeyboardNavigationEnabled, rowModesModel, handleCellEdit, handleCellCommit, handleDeleteRow, isDropdownOpen, isCursorAtEdge, isDropdownAtEdge]
  );

  // ── Validation ────────────────────────────────────────────────────────────
  // Keep schema centralized so per-row dynamic validation can reuse identical rules.
  const userValidationSchema = Yup.object().shape({
    email: Yup.string()
      .required('Email is required')
      .email('Enter a valid email address')
      .test('unique-email', 'Duplicate email in the list', function (value) {
        if (!value) return true;
        const { path, createError, options } = this;
        const allRows = (options.context as any)?.allRows || [];
        const currentRowId = (options.context as any)?.currentRowId;
        
        const duplicateEmails = allRows.filter(
          (r: UsersRowType) => r.id !== currentRowId && r.email.trim() && r.email.toLowerCase() === value.toLowerCase()
        );
        
        if (duplicateEmails.length > 0) {
          return createError({ path, message: 'Duplicate email in the list' });
        }
        return true;
      }),
    firstName: Yup.string()
      .required('First Name is required')
      .max(50, 'Maximum 50 characters allowed')
      .matches(/^[a-zA-Z\s'-]+$/, 'Only letters, spaces, hyphens, and apostrophes allowed'),
    lastName: Yup.string()
      .max(50, 'Maximum 50 characters allowed')
      .matches(/^[a-zA-Z\s'-]+$/, 'Only letters, spaces, hyphens, and apostrophes allowed')
      .nullable(),
    systemAdmin: Yup.string()
      .required('System Admin selection is required')
      .oneOf(['Yes', 'No'], 'Invalid selection'),
  });

  const validateRow = (row: UsersRowType, allRows: UsersRowType[], strictMode = false): UsersRowType => {
    // Only validate rows that have some content
    if (!hasContent(row)) {
      return row; // Skip validation for empty rows
    }

    const touchedFields = row.touchedFields || {};
    const errors: any = {};

    // Prepare data for validation
    const dataToValidate = {
      email: row.email,
      firstName: row.firstName,
      lastName: row.lastName || undefined,
      systemAdmin: row.systemAdmin,
    };

    // Create a custom schema based on touched fields and strict mode
    const schemaShape: any = {};

    // Email validation
    if (strictMode || touchedFields.email || row.email.trim()) {
      schemaShape.email = userValidationSchema.fields.email;
    }

    // First Name validation
    if (strictMode || touchedFields.firstName || row.firstName.trim()) {
      schemaShape.firstName = userValidationSchema.fields.firstName;
    }

    // Last Name validation (optional, only if has content)
    if (row.lastName.trim()) {
      schemaShape.lastName = userValidationSchema.fields.lastName;
    }

    // System Admin validation
    if (strictMode || touchedFields.systemAdmin || row.systemAdmin.trim()) {
      schemaShape.systemAdmin = userValidationSchema.fields.systemAdmin;
    }

    // Create dynamic schema
    const dynamicSchema = Yup.object().shape(schemaShape);

    // Validate synchronously
    try {
      dynamicSchema.validateSync(dataToValidate, {
        abortEarly: false,
        context: { allRows, currentRowId: row.id },
      });
    } catch (validationError) {
      if (validationError instanceof Yup.ValidationError) {
        validationError.inner.forEach((error) => {
          if (error.path) {
            errors[error.path] = error.message;
          }
        });
      }
    }

    return {
      ...row,
      validationErrors: Object.keys(errors).length > 0 ? errors : undefined,
    };
  };

  const isRowValid = (row: UsersRowType): boolean => {
    return !row.validationErrors || Object.keys(row.validationErrors).length === 0;
  };

  // Check if a row has all mandatory fields filled
  const hasAllMandatoryFields = (row: UsersRowType): boolean => {
    return !!(row.email.trim() && row.firstName.trim() && row.systemAdmin.trim());
  };

  // Check if row has any content
  const hasContent = (row: UsersRowType): boolean => {
    return !!(row.email.trim() || row.firstName.trim() || row.lastName.trim() || row.systemAdmin.trim());
  };

  // ── Save Flow ─────────────────────────────────────────────────────────────
  // Saving is intentionally row-by-row to preserve per-row status and error visibility.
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
        roleId: row.roleId || null,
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
    setIsSaving(true);

    // If the user is currently editing a cell and hasn't pressed Enter/Tab yet,
    // force‑commit that edit first so the latest value is captured (same as pressing Enter).
    if (focusedCellRef.current) {
      const { rowId, field } = focusedCellRef.current;
      const currentMode = rowModesModelRef.current[rowId];

      if (currentMode?.mode === GridRowModes.Edit && EDITABLE_FIELDS.includes(field)) {
        // Mark field as touched for validation
        setRowsAssetDecom(prevRows =>
          prevRows.map(row =>
            row.id === rowId
              ? {
                  ...row,
                  touchedFields: {
                    ...row.touchedFields,
                    [field]: true,
                  },
                }
              : row
          )
        );

        // Exit edit mode to trigger processRowUpdate and commit the value
        setRowModesModel(prev => ({
          ...prev,
          [rowId]: { mode: GridRowModes.View },
        }));

        // Wait one render tick so processRowUpdate can flush the final edit into rowsRef.
        await new Promise(resolve => setTimeout(resolve, DELAY_DEFAULT));
      }
    }

    // Get the latest row data directly from state to avoid stale data
    const currentRows = rowsRef.current;

    // Only save rows that have content and are not already saved
    let rowsWithContent = currentRows.filter(row => hasContent(row) && row.saveStatus !== 'saved');

    // Use Case 3: If all rows with content are already saved (errors were deleted),
    // no backend action needed, just auto-close
    if (rowsWithContent.length === 0) {
      const allSavedRows = currentRows.filter(row => row.saveStatus === 'saved');
      if (allSavedRows.length > 0) {
        setIsSaving(false);
        showSnackbar('success', `${allSavedRows.length} ${allSavedRows.length === 1 ? 'user has' : 'users have'} been successfully created.`);
        if (onClose) {
          setTimeout(() => {
            onClose();
          }, 1500);
        }
        return;
      }
    }

    // Validate all rows before saving (strict mode = true)
    const validatedRows = rowsWithContent.map(row => validateRow(row, currentRows, true));
    const invalidRows = validatedRows.filter(row => !isRowValid(row));

    // Separate valid and invalid rows
    const validRows = validatedRows.filter(row => isRowValid(row));
    const rowsToSave = validRows;

    // If there are validation errors, update state with errors but don't block saving valid rows
    if (invalidRows.length > 0) {
      // Update state with validation errors
      setRowsAssetDecom(prev =>
        prev.map(row => {
          const validatedRow = validatedRows.find(vr => vr.id === row.id);
          return validatedRow || row;
        })
      );
    }

    // Initialize counters
    let successCount = 0;
    let errorCount = 0;

    // Save only valid rows (Use Case 2: Some valid, some invalid)
    if (rowsToSave.length > 0) {
      for (const row of rowsToSave) {
        // Re-read from rowsRef to get the absolute latest data right before saving
        // This ensures any edits made after the initial snapshot are included
        const latestRowData = rowsRef.current.find(r => r.id === row.id) || row;

        // Update row status to loading
        setRowsAssetDecom(prev => prev.map(r => (r.id === row.id ? { ...r, saveStatus: 'loading' as const } : r)));

        // Save with the absolute latest data
        const result = await saveRowToAPI(latestRowData);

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
    }

    // Count validation errors (rows that failed validation)
    const validationErrorCount = invalidRows.length;

    setIsSaving(false);

    // Update state with final counts (validation errors + save errors)
    setSaveResults({ 
      successCount, 
      errorCount: validationErrorCount + errorCount 
    });

    // Use Case 1: No validation errors, all users created successfully → auto-close
    // Use Case 4: Errors fixed, all remaining rows created successfully → auto-close
    if (validationErrorCount === 0 && errorCount === 0 && successCount > 0) {
      showSnackbar('success', `${successCount} ${successCount === 1 ? 'user has' : 'users have'} been successfully created.`);
      if (onClose) {
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    }
    // Use Case 2: Some valid, some invalid → slider stays open, show banners
    // (Banners are already handled by the saveResults state updates above)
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

  React.useEffect(() => {
    const loadRoles = async () => {
      try {
        const roles = await rolesApi.getRoles();
        setAllRolesList(roles || []);
      } catch (error: any) {
        console.error('Failed to load roles:', error);
        showSnackbar('error', 'Failed to load roles. Please try again.');
      }
    };

    loadRoles();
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

  // Sync ref after state declared to satisfy linter
  useEffect(() => {
    rowsRef.current = rowsAssetDecom;
  }, [rowsAssetDecom]);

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
        roleId: '',
        systemAdmin: '',
        isSystemAdmin: false,
        workspaces: [] as any[],
        touchedFields: {},
      }));

      setRowsAssetDecom(prevRows => {
        const updatedRows = [...prevRows, ...newAssetDecomRows];

        // Focus the first cell of the first new row after adding
        if (newAssetDecomRows.length > 0) {
          setTimeout(() => {
            const firstNewRowId = newAssetDecomRows[0].id;
            setFocusedCell({ rowId: firstNewRowId, field: EDITABLE_FIELDS[0] });

            // Scroll to the new row
            if (dataGridRef.current) {
              try {
                const rowIndex = updatedRows.findIndex(row => row.id === firstNewRowId);
                if (rowIndex !== -1) {
                  dataGridRef.current.scrollToIndexes({ rowIndex });
                }
              } catch (error) {
                console.error('Error scrolling to new row:', error);
              }
            }
          }, DELAY_DEFAULT);
        }

        return updatedRows;
      });
    }
  };

  // ── Data Grid Columns ────────────────────────────────────────────────────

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
          return 'Created';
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
          <Stack direction='row' alignItems='center' justifyContent='center' sx={{ height: '100%' }}>
            <Typography variant='subtitle2'>{rowIndex + 1}.</Typography>
          </Stack>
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
        <Typography variant='subtitle2' fontWeight={600}>
          Email *
        </Typography>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.email;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return params.value ? (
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
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            className='empty-cell-hover'
            sx={{
              height: '100%',
              width: '100%',
              position: 'relative',
              '& .hover-text': {
                display: 'none',
              },
              '&:hover .hover-text': {
                display: 'block',
              },
            }}
          >
            <Typography variant='body2' color='text.secondary' className='hover-text'>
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
                  // Clear validation error for this field when user starts typing
                  setRowsAssetDecom(prevRows =>
                    prevRows.map(row =>
                      row.id === params.id
                        ? {
                            ...row,
                            validationErrors: row.validationErrors
                              ? { ...row.validationErrors, email: undefined }
                              : undefined,
                            saveError: undefined, // Clear save error when user makes changes
                            saveStatus: row.saveStatus === 'error' ? 'pending' as const : row.saveStatus,
                          }
                        : row
                    )
                  );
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
        <Typography variant='subtitle2' fontWeight={600}>
          First Name *
        </Typography>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.firstName;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return params.value ? (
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
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            className='empty-cell-hover'
            sx={{
              height: '100%',
              width: '100%',
              position: 'relative',
              '& .hover-text': {
                display: 'none',
              },
              '&:hover .hover-text': {
                display: 'block',
              },
            }}
          >
            <Typography variant='body2' color='text.secondary' className='hover-text'>
              Enter First Name
            </Typography>
            {error && !isFocused && (
              <Box position='absolute' right={8} top='50%' sx={{ transform: 'translateY(-50%)' }}>
                <Tooltip title={error}>
                  <ErrorIcon color='error' fontSize='small' />
                </Tooltip>
              </Box>
            )}
          </Stack>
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
                  // Clear validation error for this field when user starts typing
                  setRowsAssetDecom(prevRows =>
                    prevRows.map(row =>
                      row.id === params.id
                        ? {
                            ...row,
                            validationErrors: row.validationErrors
                              ? { ...row.validationErrors, firstName: undefined }
                              : undefined,
                            saveError: undefined, // Clear save error when user makes changes
                            saveStatus: row.saveStatus === 'error' ? 'pending' as const : row.saveStatus,
                          }
                        : row
                    )
                  );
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
        <Typography variant='subtitle2' fontWeight={600}>
          Last Name
        </Typography>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.lastName;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return params.value ? (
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
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            className='empty-cell-hover'
            sx={{
              height: '100%',
              width: '100%',
              position: 'relative',
              '& .hover-text': {
                display: 'none',
              },
              '&:hover .hover-text': {
                display: 'block',
              },
            }}
          >
            <Typography variant='body2' color='text.secondary' className='hover-text'>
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
                  // Clear validation error for this field when user starts typing
                  setRowsAssetDecom(prevRows =>
                    prevRows.map(row =>
                      row.id === params.id
                        ? {
                            ...row,
                            validationErrors: row.validationErrors
                              ? { ...row.validationErrors, lastName: undefined }
                              : undefined,
                            saveError: undefined, // Clear save error when user makes changes
                            saveStatus: row.saveStatus === 'error' ? 'pending' as const : row.saveStatus,
                          }
                        : row
                    )
                  );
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
      cellClassName: params => {
        const classes = [];
        if (params.row.validationErrors?.systemAdmin) classes.push('error-cell');
        if (focusedCell?.rowId === params.id && focusedCell?.field === params.field) classes.push('focused-cell');
        return classes.join(' ');
      },
      renderHeader: () => (
        <Typography variant='subtitle2' fontWeight={600}>
          System Admin *
        </Typography>
      ),
      renderCell: (params: any) => {
        const error = params.row.validationErrors?.systemAdmin;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return params.value ? (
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
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            className='empty-cell-hover'
            sx={{
              height: '100%',
              width: '100%',
              position: 'relative',
              '& .hover-text': {
                display: 'none',
              },
              '&:hover .hover-text': {
                display: 'block',
              },
            }}
          >
            <Typography variant='body2' color='text.secondary' className='hover-text'>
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
        );
      },
      renderEditCell: params => {
        const error = params.row.validationErrors?.systemAdmin;

        return (
          <Box 
            position='relative' 
            width='100%' 
            height='100%'
            tabIndex={-1}
            onKeyDown={(e: React.KeyboardEvent) => {
              // Handle Tab at the wrapper level to catch it before MUI processes it
              if (e.key === 'Tab') {
                e.preventDefault();
                e.stopPropagation();
                // Mark field as touched
                setRowsAssetDecom(prevRows =>
                  prevRows.map(row =>
                    row.id === params.id
                      ? {
                          ...row,
                          touchedFields: {
                            ...row.touchedFields,
                            [params.field]: true,
                          },
                        }
                      : row
                  )
                );
                // Exit edit mode (this will close the dropdown menu if open)
                setRowModesModel(prev => ({
                  ...prev,
                  [params.id]: { mode: GridRowModes.View },
                }));
                // Navigate to next/previous field
                const isShiftPressed = e.shiftKey;
                const targetField = getNextEditableField(params.field, isShiftPressed ? 'prev' : 'next');
                setTimeout(() => {
                  if (isShiftPressed) {
                    // Moving backward
                    if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && params.field === EDITABLE_FIELDS[0]) {
                      const prevRowId = getNextRowId(params.id, 'up');
                      setFocusedCell({ rowId: prevRowId, field: targetField });
                      handleCellEdit(prevRowId, targetField);
                    } else {
                      setFocusedCell({ rowId: params.id, field: targetField });
                      handleCellEdit(params.id, targetField);
                    }
                  } else {
                    // Moving forward
                    if (targetField === EDITABLE_FIELDS[0] && params.field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                      const nextRowId = getNextRowId(params.id, 'down');
                      setFocusedCell({ rowId: nextRowId, field: targetField });
                      handleCellEdit(nextRowId, targetField);
                    } else {
                      setFocusedCell({ rowId: params.id, field: targetField });
                      handleCellEdit(params.id, targetField);
                    }
                  }
                }, DELAY_COMMIT);
              }
            }}
          >
            <Select
              value={params.value || ''}
              onChange={e => {
                const newValue = e.target.value;
                // markCellAsTouched(params.id, 'systemAdmin');
                
                // Update the row data immediately to persist the selection
                setRowsAssetDecom(prevRows =>
                  prevRows.map(row =>
                    row.id === params.id
                      ? {
                          ...row,
                          systemAdmin: newValue,
                          isSystemAdmin: newValue === 'Yes',
                          validationErrors: row.validationErrors ? { ...row.validationErrors, systemAdmin: undefined as any } : undefined,
                          saveError: undefined as any, // Clear save error when user makes changes
                          saveStatus: row.saveStatus === 'error' ? 'pending' as const : row.saveStatus,
                        }
                      : row
                  )
                );

                // Also set the edit cell value
                params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);

                // Move focus to current row's workspace field
                setTimeout(() => {
                  setFocusedCell({ rowId: params.id, field: 'workspace' });
                  handleCellEdit(params.id, 'workspace');
                }, DELAY_LONG);
              }}
              onKeyDown={(e: React.KeyboardEvent) => {
                // Explicitly handle Tab for dropdowns (works when menu is closed)
                if (e.key === 'Tab') {
                  e.preventDefault();
                  e.stopPropagation();
                  // Mark field as touched
                  setRowsAssetDecom(prevRows =>
                    prevRows.map(row =>
                      row.id === params.id
                        ? {
                            ...row,
                            touchedFields: {
                              ...row.touchedFields,
                              [params.field]: true,
                            },
                          }
                        : row
                    )
                  );
                  // Exit edit mode (this will close the dropdown menu if open)
                  setRowModesModel(prev => ({
                    ...prev,
                    [params.id]: { mode: GridRowModes.View },
                  }));
                  // Navigate to next/previous field
                  const isShiftPressed = e.shiftKey;
                  const targetField = getNextEditableField(params.field, isShiftPressed ? 'prev' : 'next');
                  setTimeout(() => {
                    if (isShiftPressed) {
                      // Moving backward
                      if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && params.field === EDITABLE_FIELDS[0]) {
                        const prevRowId = getNextRowId(params.id, 'up');
                        setFocusedCell({ rowId: prevRowId, field: targetField });
                        handleCellEdit(prevRowId, targetField);
                      } else {
                        setFocusedCell({ rowId: params.id, field: targetField });
                        handleCellEdit(params.id, targetField);
                      }
                    } else {
                      // Moving forward
                      if (targetField === EDITABLE_FIELDS[0] && params.field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                        const nextRowId = getNextRowId(params.id, 'down');
                        setFocusedCell({ rowId: nextRowId, field: targetField });
                        handleCellEdit(nextRowId, targetField);
                      } else {
                        setFocusedCell({ rowId: params.id, field: targetField });
                        handleCellEdit(params.id, targetField);
                      }
                    }
                  }, DELAY_COMMIT);
                } else {
                  // For other keys, use the standard handler
                  handleKeyboardNavigation(e);
                }
              }}
              onFocus={() => handleCellFocus(params.id, params.field)}
              MenuProps={{
                onKeyDown: (e: React.KeyboardEvent) => {
                  // Handle Tab and Shift+Tab when menu is open
                  if (e.key === 'Tab') {
                    e.preventDefault();
                    e.stopPropagation();
                    // Close menu by exiting edit mode
                    setRowModesModel(prev => ({
                      ...prev,
                      [params.id]: { mode: GridRowModes.View },
                    }));
                    // Mark field as touched
                    setRowsAssetDecom(prevRows =>
                      prevRows.map(row =>
                        row.id === params.id
                          ? {
                              ...row,
                              touchedFields: {
                                ...row.touchedFields,
                                [params.field]: true,
                              },
                            }
                          : row
                      )
                    );
                    // Navigate to next/previous field
                    const isShiftPressed = e.shiftKey;
                    const targetField = getNextEditableField(params.field, isShiftPressed ? 'prev' : 'next');
                    setTimeout(() => {
                      if (isShiftPressed) {
                        // Moving backward
                        if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && params.field === EDITABLE_FIELDS[0]) {
                          const prevRowId = getNextRowId(params.id, 'up');
                          setFocusedCell({ rowId: prevRowId, field: targetField });
                          handleCellEdit(prevRowId, targetField);
                        } else {
                          setFocusedCell({ rowId: params.id, field: targetField });
                          handleCellEdit(params.id, targetField);
                        }
                      } else {
                        // Moving forward
                        if (targetField === EDITABLE_FIELDS[0] && params.field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                          const nextRowId = getNextRowId(params.id, 'down');
                          setFocusedCell({ rowId: nextRowId, field: targetField });
                          handleCellEdit(nextRowId, targetField);
                        } else {
                          setFocusedCell({ rowId: params.id, field: targetField });
                          handleCellEdit(params.id, targetField);
                        }
                      }
                    }, DELAY_COMMIT);
                  }
                  // Handle ArrowDown when at last option - close dropdown and move to row below
                  else if (e.key === 'ArrowDown') {
                    // Check if we're at the last option
                    const menuList = e.currentTarget.querySelector('.MuiList-root');
                    if (menuList) {
                      const menuItems = menuList.querySelectorAll('.MuiMenuItem-root');
                      if (menuItems.length > 0) {
                        // Find the focused/highlighted menu item
                        let focusedItem: Element | null = null;
                        focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-focusVisible');
                        if (!focusedItem) {
                          focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-selected');
                        }
                        if (!focusedItem) {
                          focusedItem = menuList.querySelector('.MuiMenuItem-root[aria-selected="true"]');
                        }
                        
                        if (focusedItem) {
                          const focusedIndex = Array.from(menuItems).indexOf(focusedItem);
                          // If at last option, close dropdown and move to row below
                          if (focusedIndex === menuItems.length - 1) {
                            e.preventDefault();
                            e.stopPropagation();
                            // Close menu by exiting edit mode
                            setRowModesModel(prev => ({
                              ...prev,
                              [params.id]: { mode: GridRowModes.View },
                            }));
                            // Mark field as touched
                            setRowsAssetDecom(prevRows =>
                              prevRows.map(row =>
                                row.id === params.id
                                  ? {
                                      ...row,
                                      touchedFields: {
                                        ...row.touchedFields,
                                        [params.field]: true,
                                      },
                                    }
                                  : row
                              )
                            );
                            // Move to row below (same field)
                            setTimeout(() => {
                              const targetRowId = getNextRowId(params.id, 'down');
                              setFocusedCell({ rowId: targetRowId, field: params.field });
                              handleCellEdit(targetRowId, params.field);
                            }, DELAY_COMMIT);
                          }
                        }
                      }
                    }
                  }
                  // Handle ArrowUp when at first option - close dropdown and move to row above
                  else if (e.key === 'ArrowUp') {
                    // Check if we're at the first option
                    const menuList = e.currentTarget.querySelector('.MuiList-root');
                    if (menuList) {
                      const menuItems = menuList.querySelectorAll('.MuiMenuItem-root');
                      if (menuItems.length > 0) {
                        // Find the focused/highlighted menu item
                        let focusedItem: Element | null = null;
                        focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-focusVisible');
                        if (!focusedItem) {
                          focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-selected');
                        }
                        if (!focusedItem) {
                          focusedItem = menuList.querySelector('.MuiMenuItem-root[aria-selected="true"]');
                        }
                        
                        if (focusedItem) {
                          const focusedIndex = Array.from(menuItems).indexOf(focusedItem);
                          // If at first option, close dropdown and move to row above
                          if (focusedIndex === 0) {
                            e.preventDefault();
                            e.stopPropagation();
                            // Close menu by exiting edit mode
                            setRowModesModel(prev => ({
                              ...prev,
                              [params.id]: { mode: GridRowModes.View },
                            }));
                            // Mark field as touched
                            setRowsAssetDecom(prevRows =>
                              prevRows.map(row =>
                                row.id === params.id
                                  ? {
                                      ...row,
                                      touchedFields: {
                                        ...row.touchedFields,
                                        [params.field]: true,
                                      },
                                    }
                                  : row
                              )
                            );
                            // Move to row above (same field)
                            setTimeout(() => {
                              const targetRowId = getNextRowId(params.id, 'up');
                              setFocusedCell({ rowId: targetRowId, field: params.field });
                              handleCellEdit(targetRowId, params.field);
                            }, DELAY_COMMIT);
                          }
                        }
                      }
                    }
                  }
                },
              }}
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
        <Typography variant='subtitle2' fontWeight={600}>
          Workspace
        </Typography>
      ),
      renderCell: (params: any) => {
        const workspaceNames = Array.isArray(params.value) ? params.value.join(', ') : params.value || '';
        const error = params.row.validationErrors?.workspace;
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return workspaceNames ? (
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
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            className='empty-cell-hover'
            sx={{
              height: '100%',
              width: '100%',
              position: 'relative',
              '& .hover-text': {
                display: 'none',
              },
              '&:hover .hover-text': {
                display: 'block',
              },
            }}
          >
            <Typography variant='body2' color='text.secondary' className='hover-text'>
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
        );
      },
      renderEditCell: params => {
        const error = params.row.validationErrors?.workspace;

        return (
          <Box 
            position='relative' 
            width='100%' 
            height='100%'
            tabIndex={-1}
            onKeyDown={(e: React.KeyboardEvent) => {
              // Handle Tab at the wrapper level to catch it before MUI processes it
              if (e.key === 'Tab') {
                e.preventDefault();
                e.stopPropagation();
                // Mark field as touched
                setRowsAssetDecom(prevRows =>
                  prevRows.map(row =>
                    row.id === params.id
                      ? {
                          ...row,
                          touchedFields: {
                            ...row.touchedFields,
                            [params.field]: true,
                          },
                        }
                      : row
                  )
                );
                // Exit edit mode (this will close the dropdown menu if open)
                setRowModesModel(prev => ({
                  ...prev,
                  [params.id]: { mode: GridRowModes.View },
                }));
                // Navigate to next/previous field
                const isShiftPressed = e.shiftKey;
                const targetField = getNextEditableField(params.field, isShiftPressed ? 'prev' : 'next');
                setTimeout(() => {
                  if (isShiftPressed) {
                    // Moving backward
                    if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && params.field === EDITABLE_FIELDS[0]) {
                      const prevRowId = getNextRowId(params.id, 'up');
                      setFocusedCell({ rowId: prevRowId, field: targetField });
                      handleCellEdit(prevRowId, targetField);
                    } else {
                      setFocusedCell({ rowId: params.id, field: targetField });
                      handleCellEdit(params.id, targetField);
                    }
                  } else {
                    // Moving forward
                    if (targetField === EDITABLE_FIELDS[0] && params.field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                      // When at last field (workspace), move to next row's first field (email)
                      const nextRowId = getNextRowId(params.id, 'down');
                      setFocusedCell({ rowId: nextRowId, field: EDITABLE_FIELDS[0] });
                      handleCellEdit(nextRowId, EDITABLE_FIELDS[0]);
                    } else {
                      setFocusedCell({ rowId: params.id, field: targetField });
                      handleCellEdit(params.id, targetField);
                    }
                  }
                }, DELAY_COMMIT);
              }
            }}
          >
            <Select
              multiple
              displayEmpty
              value={Array.isArray(params.value) ? params.value : []}
              onChange={e => {
                const newValue = e.target.value as string[];

                // markCellAsTouched(params.id, 'workspace');
                params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);

                // Clear any existing validation errors for this field
                setRowsAssetDecom(prevRows =>
                  prevRows.map(row =>
                    row.id === params.id
                      ? {
                          ...row,
                          validationErrors: row.validationErrors ? { ...row.validationErrors, workspace: undefined as any } : undefined,
                          saveError: undefined as any, // Clear save error when user makes changes
                          saveStatus: row.saveStatus === 'error' ? 'pending' as const : row.saveStatus,
                        }
                      : row
                  )
                );
              }}
              onKeyDown={(e: React.KeyboardEvent) => {
                // Explicitly handle Tab for dropdowns (works when menu is closed)
                if (e.key === 'Tab') {
                  e.preventDefault();
                  e.stopPropagation();
                  // Mark field as touched
                  setRowsAssetDecom(prevRows =>
                    prevRows.map(row =>
                      row.id === params.id
                        ? {
                            ...row,
                            touchedFields: {
                              ...row.touchedFields,
                              [params.field]: true,
                            },
                          }
                        : row
                    )
                  );
                  // Exit edit mode (this will close the dropdown menu if open)
                  setRowModesModel(prev => ({
                    ...prev,
                    [params.id]: { mode: GridRowModes.View },
                  }));
                  // Navigate to next/previous field
                  const isShiftPressed = e.shiftKey;
                  const targetField = getNextEditableField(params.field, isShiftPressed ? 'prev' : 'next');
                  setTimeout(() => {
                    if (isShiftPressed) {
                      // Moving backward
                      if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && params.field === EDITABLE_FIELDS[0]) {
                        const prevRowId = getNextRowId(params.id, 'up');
                        setFocusedCell({ rowId: prevRowId, field: targetField });
                        handleCellEdit(prevRowId, targetField);
                      } else {
                        setFocusedCell({ rowId: params.id, field: targetField });
                        handleCellEdit(params.id, targetField);
                      }
                    } else {
                      // Moving forward
                      if (targetField === EDITABLE_FIELDS[0] && params.field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                        // When at last field (workspace), move to next row's first field (email)
                        const nextRowId = getNextRowId(params.id, 'down');
                        setFocusedCell({ rowId: nextRowId, field: EDITABLE_FIELDS[0] });
                        handleCellEdit(nextRowId, EDITABLE_FIELDS[0]);
                      } else {
                        setFocusedCell({ rowId: params.id, field: targetField });
                        handleCellEdit(params.id, targetField);
                      }
                    }
                  }, DELAY_COMMIT);
                } else {
                  // For other keys, use the standard handler
                  handleKeyboardNavigation(e);
                }
              }}
              onFocus={() => handleCellFocus(params.id, params.field)}
              MenuProps={{
                onKeyDown: (e: React.KeyboardEvent) => {
                  // Handle Tab and Shift+Tab when menu is open
                  if (e.key === 'Tab') {
                    e.preventDefault();
                    e.stopPropagation();
                    // Close menu by exiting edit mode
                    setRowModesModel(prev => ({
                      ...prev,
                      [params.id]: { mode: GridRowModes.View },
                    }));
                    // Mark field as touched
                    setRowsAssetDecom(prevRows =>
                      prevRows.map(row =>
                        row.id === params.id
                          ? {
                              ...row,
                              touchedFields: {
                                ...row.touchedFields,
                                [params.field]: true,
                              },
                            }
                          : row
                      )
                    );
                    // Navigate to next/previous field
                    const isShiftPressed = e.shiftKey;
                    const targetField = getNextEditableField(params.field, isShiftPressed ? 'prev' : 'next');
                    setTimeout(() => {
                      if (isShiftPressed) {
                        // Moving backward
                        if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && params.field === EDITABLE_FIELDS[0]) {
                          const prevRowId = getNextRowId(params.id, 'up');
                          setFocusedCell({ rowId: prevRowId, field: targetField });
                          handleCellEdit(prevRowId, targetField);
                        } else {
                          setFocusedCell({ rowId: params.id, field: targetField });
                          handleCellEdit(params.id, targetField);
                        }
                      } else {
                        // Moving forward
                        if (targetField === EDITABLE_FIELDS[0] && params.field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                          // When at last field (workspace), move to next row's first field (email)
                          const nextRowId = getNextRowId(params.id, 'down');
                          setFocusedCell({ rowId: nextRowId, field: EDITABLE_FIELDS[0] });
                          handleCellEdit(nextRowId, EDITABLE_FIELDS[0]);
                        } else {
                          setFocusedCell({ rowId: params.id, field: targetField });
                          handleCellEdit(params.id, targetField);
                        }
                      }
                    }, DELAY_COMMIT);
                  }
                  // Handle ArrowDown when at last option - close dropdown and move to row below
                  else if (e.key === 'ArrowDown') {
                    // Check if we're at the last option
                    const menuList = e.currentTarget.querySelector('.MuiList-root');
                    if (menuList) {
                      const menuItems = menuList.querySelectorAll('.MuiMenuItem-root');
                      if (menuItems.length > 0) {
                        // Find the focused/highlighted menu item
                        let focusedItem: Element | null = null;
                        focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-focusVisible');
                        if (!focusedItem) {
                          focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-selected');
                        }
                        if (!focusedItem) {
                          focusedItem = menuList.querySelector('.MuiMenuItem-root[aria-selected="true"]');
                        }
                        
                        if (focusedItem) {
                          const focusedIndex = Array.from(menuItems).indexOf(focusedItem);
                          // If at last option, close dropdown and move to row below
                          if (focusedIndex === menuItems.length - 1) {
                            e.preventDefault();
                            e.stopPropagation();
                            // Close menu by exiting edit mode
                            setRowModesModel(prev => ({
                              ...prev,
                              [params.id]: { mode: GridRowModes.View },
                            }));
                            // Mark field as touched
                            setRowsAssetDecom(prevRows =>
                              prevRows.map(row =>
                                row.id === params.id
                                  ? {
                                      ...row,
                                      touchedFields: {
                                        ...row.touchedFields,
                                        [params.field]: true,
                                      },
                                    }
                                  : row
                              )
                            );
                            // Move to row below (same field)
                            setTimeout(() => {
                              const targetRowId = getNextRowId(params.id, 'down');
                              setFocusedCell({ rowId: targetRowId, field: params.field });
                              handleCellEdit(targetRowId, params.field);
                            }, DELAY_COMMIT);
                          }
                        }
                      }
                    }
                  }
                  // Handle ArrowUp when at first option - close dropdown and move to row above
                  else if (e.key === 'ArrowUp') {
                    // Check if we're at the first option
                    const menuList = e.currentTarget.querySelector('.MuiList-root');
                    if (menuList) {
                      const menuItems = menuList.querySelectorAll('.MuiMenuItem-root');
                      if (menuItems.length > 0) {
                        // Find the focused/highlighted menu item
                        let focusedItem: Element | null = null;
                        focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-focusVisible');
                        if (!focusedItem) {
                          focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-selected');
                        }
                        if (!focusedItem) {
                          focusedItem = menuList.querySelector('.MuiMenuItem-root[aria-selected="true"]');
                        }
                        
                        if (focusedItem) {
                          const focusedIndex = Array.from(menuItems).indexOf(focusedItem);
                          // If at first option, close dropdown and move to row above
                          if (focusedIndex === 0) {
                            e.preventDefault();
                            e.stopPropagation();
                            // Close menu by exiting edit mode
                            setRowModesModel(prev => ({
                              ...prev,
                              [params.id]: { mode: GridRowModes.View },
                            }));
                            // Mark field as touched
                            setRowsAssetDecom(prevRows =>
                              prevRows.map(row =>
                                row.id === params.id
                                  ? {
                                      ...row,
                                      touchedFields: {
                                        ...row.touchedFields,
                                        [params.field]: true,
                                      },
                                    }
                                  : row
                              )
                            );
                            // Move to row above (same field)
                            setTimeout(() => {
                              const targetRowId = getNextRowId(params.id, 'up');
                              setFocusedCell({ rowId: targetRowId, field: params.field });
                              handleCellEdit(targetRowId, params.field);
                            }, DELAY_COMMIT);
                          }
                        }
                      }
                    }
                  }
                },
              }}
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
            </Select>
          </Box>
        );
      },
    },
    {
      field: 'roleId',
      headerName: 'Roles',
      minWidth: 200,
      flex: 1,
      display: 'flex',
      editable: true,
      sortable: false,
      cellClassName: params => {
        const classes = [];
        if (focusedCell?.rowId === params.id && focusedCell?.field === params.field) classes.push('focused-cell');
        return classes.join(' ');
      },
      renderHeader: () => (
        <Typography variant='subtitle2' fontWeight={600}>
          Roles
        </Typography>
      ),
      renderCell: (params: any) => {
        const selectedRole = allRolesList.find(role => role.id === params.value);
        const roleName = selectedRole?.name || '';
        const isFocused = focusedCell?.rowId === params.id && focusedCell?.field === params.field;

        return roleName ? (
          <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ height: '100%', width: '100%', position: 'relative' }}>
            <Typography sx={{ color: 'text.primary' }} variant='body2'>
              {roleName}
            </Typography>
          </Stack>
        ) : (
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            className='empty-cell-hover'
            sx={{
              height: '100%',
              width: '100%',
              position: 'relative',
              '& .hover-text': {
                display: 'none',
              },
              '&:hover .hover-text': {
                display: 'block',
              },
            }}
          >
            <Typography variant='body2' color='text.secondary' className='hover-text'>
              Select Role
            </Typography>
          </Stack>
        );
      },
      renderEditCell: params => {
        return (
          <Box
            position='relative'
            width='100%'
            height='100%'
            tabIndex={-1}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key === 'Tab') {
                e.preventDefault();
                e.stopPropagation();
                setRowsAssetDecom(prevRows =>
                  prevRows.map(row =>
                    row.id === params.id
                      ? {
                          ...row,
                          touchedFields: {
                            ...row.touchedFields,
                            [params.field]: true,
                          },
                        }
                      : row
                  )
                );
                setRowModesModel(prev => ({
                  ...prev,
                  [params.id]: { mode: GridRowModes.View },
                }));
                const isShiftPressed = e.shiftKey;
                const targetField = getNextEditableField(params.field, isShiftPressed ? 'prev' : 'next');
                setTimeout(() => {
                  if (isShiftPressed) {
                    if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && params.field === EDITABLE_FIELDS[0]) {
                      const prevRowId = getNextRowId(params.id, 'up');
                      setFocusedCell({ rowId: prevRowId, field: targetField });
                      handleCellEdit(prevRowId, targetField);
                    } else {
                      setFocusedCell({ rowId: params.id, field: targetField });
                      handleCellEdit(params.id, targetField);
                    }
                  } else {
                    if (targetField === EDITABLE_FIELDS[0] && params.field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                      const nextRowId = getNextRowId(params.id, 'down');
                      setFocusedCell({ rowId: nextRowId, field: targetField });
                      handleCellEdit(nextRowId, targetField);
                    } else {
                      setFocusedCell({ rowId: params.id, field: targetField });
                      handleCellEdit(params.id, targetField);
                    }
                  }
                }, DELAY_COMMIT);
              }
            }}
          >
            <Select
              value={params.value || ''}
              onChange={e => {
                const newValue = e.target.value;
                setRowsAssetDecom(prevRows =>
                  prevRows.map(row =>
                    row.id === params.id
                      ? {
                          ...row,
                          roleId: String(newValue),
                          saveError: undefined,
                          saveStatus: row.saveStatus === 'error' ? 'pending' as const : row.saveStatus,
                        }
                      : row
                  )
                );
                params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
              }}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'Tab') {
                  e.preventDefault();
                  e.stopPropagation();
                  setRowsAssetDecom(prevRows =>
                    prevRows.map(row =>
                      row.id === params.id
                        ? {
                            ...row,
                            touchedFields: {
                              ...row.touchedFields,
                              [params.field]: true,
                            },
                          }
                        : row
                    )
                  );
                  setRowModesModel(prev => ({
                    ...prev,
                    [params.id]: { mode: GridRowModes.View },
                  }));
                  const isShiftPressed = e.shiftKey;
                  const targetField = getNextEditableField(params.field, isShiftPressed ? 'prev' : 'next');
                  setTimeout(() => {
                    if (isShiftPressed) {
                      if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && params.field === EDITABLE_FIELDS[0]) {
                        const prevRowId = getNextRowId(params.id, 'up');
                        setFocusedCell({ rowId: prevRowId, field: targetField });
                        handleCellEdit(prevRowId, targetField);
                      } else {
                        setFocusedCell({ rowId: params.id, field: targetField });
                        handleCellEdit(params.id, targetField);
                      }
                    } else {
                      if (targetField === EDITABLE_FIELDS[0] && params.field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                        const nextRowId = getNextRowId(params.id, 'down');
                        setFocusedCell({ rowId: nextRowId, field: targetField });
                        handleCellEdit(nextRowId, targetField);
                      } else {
                        setFocusedCell({ rowId: params.id, field: targetField });
                        handleCellEdit(params.id, targetField);
                      }
                    }
                  }, DELAY_COMMIT);
                } else {
                  handleKeyboardNavigation(e);
                }
              }}
              onFocus={() => handleCellFocus(params.id, params.field)}
              MenuProps={{
                onKeyDown: (e: React.KeyboardEvent) => {
                  if (e.key === 'Tab') {
                    e.preventDefault();
                    e.stopPropagation();
                    setRowModesModel(prev => ({
                      ...prev,
                      [params.id]: { mode: GridRowModes.View },
                    }));
                    setRowsAssetDecom(prevRows =>
                      prevRows.map(row =>
                        row.id === params.id
                          ? {
                              ...row,
                              touchedFields: {
                                ...row.touchedFields,
                                [params.field]: true,
                              },
                            }
                          : row
                      )
                    );
                    const isShiftPressed = e.shiftKey;
                    const targetField = getNextEditableField(params.field, isShiftPressed ? 'prev' : 'next');
                    setTimeout(() => {
                      if (isShiftPressed) {
                        if (targetField === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1] && params.field === EDITABLE_FIELDS[0]) {
                          const prevRowId = getNextRowId(params.id, 'up');
                          setFocusedCell({ rowId: prevRowId, field: targetField });
                          handleCellEdit(prevRowId, targetField);
                        } else {
                          setFocusedCell({ rowId: params.id, field: targetField });
                          handleCellEdit(params.id, targetField);
                        }
                      } else {
                        if (targetField === EDITABLE_FIELDS[0] && params.field === EDITABLE_FIELDS[EDITABLE_FIELDS.length - 1]) {
                          const nextRowId = getNextRowId(params.id, 'down');
                          setFocusedCell({ rowId: nextRowId, field: targetField });
                          handleCellEdit(nextRowId, targetField);
                        } else {
                          setFocusedCell({ rowId: params.id, field: targetField });
                          handleCellEdit(params.id, targetField);
                        }
                      }
                    }, DELAY_COMMIT);
                  } else if (e.key === 'ArrowDown') {
                    const menuList = e.currentTarget.querySelector('.MuiList-root');
                    if (menuList) {
                      const menuItems = menuList.querySelectorAll('.MuiMenuItem-root');
                      if (menuItems.length > 0) {
                        let focusedItem: Element | null = null;
                        focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-focusVisible');
                        if (!focusedItem) focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-selected');
                        if (!focusedItem) focusedItem = menuList.querySelector('.MuiMenuItem-root[aria-selected="true"]');
                        if (focusedItem) {
                          const focusedIndex = Array.from(menuItems).indexOf(focusedItem);
                          if (focusedIndex === menuItems.length - 1) {
                            e.preventDefault();
                            e.stopPropagation();
                            setRowModesModel(prev => ({
                              ...prev,
                              [params.id]: { mode: GridRowModes.View },
                            }));
                            setRowsAssetDecom(prevRows =>
                              prevRows.map(row =>
                                row.id === params.id
                                  ? {
                                      ...row,
                                      touchedFields: {
                                        ...row.touchedFields,
                                        [params.field]: true,
                                      },
                                    }
                                  : row
                              )
                            );
                            setTimeout(() => {
                              const targetRowId = getNextRowId(params.id, 'down');
                              setFocusedCell({ rowId: targetRowId, field: params.field });
                              handleCellEdit(targetRowId, params.field);
                            }, DELAY_COMMIT);
                          }
                        }
                      }
                    }
                  } else if (e.key === 'ArrowUp') {
                    const menuList = e.currentTarget.querySelector('.MuiList-root');
                    if (menuList) {
                      const menuItems = menuList.querySelectorAll('.MuiMenuItem-root');
                      if (menuItems.length > 0) {
                        let focusedItem: Element | null = null;
                        focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-focusVisible');
                        if (!focusedItem) focusedItem = menuList.querySelector('.MuiMenuItem-root.Mui-selected');
                        if (!focusedItem) focusedItem = menuList.querySelector('.MuiMenuItem-root[aria-selected="true"]');
                        if (focusedItem) {
                          const focusedIndex = Array.from(menuItems).indexOf(focusedItem);
                          if (focusedIndex === 0) {
                            e.preventDefault();
                            e.stopPropagation();
                            setRowModesModel(prev => ({
                              ...prev,
                              [params.id]: { mode: GridRowModes.View },
                            }));
                            setRowsAssetDecom(prevRows =>
                              prevRows.map(row =>
                                row.id === params.id
                                  ? {
                                      ...row,
                                      touchedFields: {
                                        ...row.touchedFields,
                                        [params.field]: true,
                                      },
                                    }
                                  : row
                              )
                            );
                            setTimeout(() => {
                              const targetRowId = getNextRowId(params.id, 'up');
                              setFocusedCell({ rowId: targetRowId, field: params.field });
                              handleCellEdit(targetRowId, params.field);
                            }, DELAY_COMMIT);
                          }
                        }
                      }
                    }
                  }
                },
              }}
              fullWidth
              autoFocus={focusedCell?.rowId === params.id && focusedCell?.field === params.field}
            >
              {allRolesList.map(role => (
                <MenuItem key={role.id} value={role.id}>
                  {role.name}
                </MenuItem>
              ))}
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



  // ── External UI / Parent Sync ────────────────────────────────────────────
  useEffect(() => {
    const storedValue = localStorage.getItem('changeMenu');
    setNavMenu(storedValue ? JSON.parse(storedValue) : false);
  }, [navMenu]);

  // Sync save button disabled state with parent component
  useEffect(() => {
    if (onSaveStatusChange) {
      const isDisabled = isSaving;
      onSaveStatusChange(isDisabled);
    }
  }, [rowsAssetDecom, isSaving, onSaveStatusChange]);

  // Update error count in real-time when rows change (so banner disappears when errors are fixed)
  useEffect(() => {
    const currentErrorCount = rowsAssetDecom.filter(
      row => 
        (row.validationErrors && Object.keys(row.validationErrors).length > 0) || 
        row.saveStatus === 'error'
    ).length;
    
    const currentSuccessCount = rowsAssetDecom.filter(row => row.saveStatus === 'saved').length;
    
    // Update saveResults to reflect current error/success counts
    // This makes the banner disappear automatically when all errors are fixed
    setSaveResults(prev => {
      // Only update if counts have actually changed to avoid unnecessary re-renders
      if (prev.errorCount !== currentErrorCount || prev.successCount !== currentSuccessCount) {
        return {
          errorCount: currentErrorCount,
          successCount: currentSuccessCount,
        };
      }
      return prev;
    });
  }, [rowsAssetDecom]);

  // Expose handleSaveAll function to parent component
  useEffect(() => {
    if (onSaveHandlerReady) {
      onSaveHandlerReady(handleSaveAll);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onSaveHandlerReady]);

  // Initialize keyboard navigation focus - removed to avoid highlighting first cell on load
  // useEffect(() => {
  //   if (rowsAssetDecom.length > 0 && !focusedCell) {
  //     setFocusedCell({ rowId: rowsAssetDecom[0].id, field: EDITABLE_FIELDS[0] });
  //   }
  // }, [rowsAssetDecom, focusedCell]);

  // Re-apply focus after edit-mode transitions; MUI may remount edit inputs per cell.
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

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Delete Confirmation Dialog */}
      <CustomDialog
        isOpen={deleteDialogOpen}
        onClose={handleDeleteDialogClose}
        icon={faTrash}
        iconBackgroundColor='#ff1100'
        title='Delete Row'
        content='Are you sure you want to delete this row? This action cannot be undone.'
        button1Text='Cancel'
        button2Text='Delete'
        Button1={handleDeleteDialogClose}
        Button2={confirmDeleteRow}
      />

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
                {/* Success Banner - Show when users are successfully created */}
                {saveResults.successCount > 0 && (
                  <Alert severity='success' sx={{ flexGrow: 1 }}>
                    {saveResults.successCount} {saveResults.successCount === 1 ? 'user has' : 'users have'} been successfully created.
                  </Alert>
                )}

                {/* Error Banner - Show when there are validation errors */}
                {saveResults.errorCount > 0 && (
                  <Stack flexDirection='row' gap={2}>
                    <Alert severity='error' sx={{ flexGrow: 1 }}>
                      {saveResults.errorCount} {saveResults.errorCount === 1 ? 'row could not be created due to validation errors. Please fix the error and create again' : 'rows could not be created due to validation errors. Please fix the errors and create again'}
                    </Alert>
                    <Button 
                      sx={{ minWidth: '98px' }} 
                      onClick={() => {
                        // Show only error rows
                        setShowOnlyErrors(true);
                      }}
                    >
                      Review errors
                    </Button>
                  </Stack>
                )}

                <Stack sx={{ height: 'calc(100dvh - 142px)', display: 'flex', flexDirection: 'column' }}>
                  {showOnlyErrors && (
                    <Alert severity='info' sx={{ mb: 2 }} onClose={() => setShowOnlyErrors(false)}>
                      Showing only rows with errors. Click the X to show all rows.
                    </Alert>
                  )}
                  <StyledDataGrid
                    className='editableDrawerTables'
                    apiRef={dataGridRef}
                    rows={showOnlyErrors 
                      ? rowsAssetDecom.filter(row => 
                          (row.validationErrors && Object.keys(row.validationErrors).length > 0) || 
                          row.saveStatus === 'error'
                        )
                      : rowsAssetDecom
                    }
                    columns={gridAllColumns}
                    density={density}
                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                    rowModesModel={rowModesModel}
                    onRowModesModelChange={setRowModesModel}
                    onCellEditStop={(params: any, event: any) => {
                      // Only mark field as touched when cell edit stops
                      // Let processRowUpdate handle validation with the new value
                      if (EDITABLE_FIELDS.includes(params.field)) {
                        setRowsAssetDecom(prevRows =>
                          prevRows.map(row =>
                            row.id === params.id
                              ? {
                                  ...row,
                                  touchedFields: {
                                    ...row.touchedFields,
                                    [params.field]: true,
                                  },
                                }
                              : row
                          )
                        );
                      }
                    }}
                    onCellClick={(params: any) => {
                      if (EDITABLE_FIELDS.includes(params.field)) {
                        // If we're clicking on a different cell, we need to commit the previous cell first
                        if (focusedCell && (focusedCell.rowId !== params.id || focusedCell.field !== params.field)) {
                          const previousRowId = focusedCell.rowId;
                          const previousField = focusedCell.field;
                          
                          // Step 1: Force exit edit mode immediately to commit the value
                          // This triggers processRowUpdate which will validate and update state
                          setRowModesModel(prev => ({
                            ...prev,
                            [previousRowId]: { mode: GridRowModes.View },
                          }));
                          
                          // Step 2: Mark the previous field as touched (for validation)
                          // Use callback form to ensure we work with latest state after processRowUpdate
                          setTimeout(() => {
                            setRowsAssetDecom(prevRows => {
                              const updatedRows = prevRows.map(row =>
                                row.id === previousRowId
                                  ? {
                                      ...row,
                                      touchedFields: {
                                        ...row.touchedFields,
                                        [previousField]: true,
                                      },
                                    }
                                  : row
                              );
                              
                              // Step 3: Re-validate the row with touched field to ensure errors show
                              const finalRows = updatedRows.map(row => 
                                row.id === previousRowId 
                                  ? validateRow(row, updatedRows, false) 
                                  : row
                              );
                              
                              // Sync ref with the validated state to ensure consistency
                              rowsRef.current = finalRows;
                              
                              return finalRows;
                            });
                            
                            // Step 4: Wait for validation and state updates to complete
                            // Then focus the new cell - using longer delay to ensure button state updates
                            setTimeout(() => {
                              handleCellFocus(params.id, params.field);
                              handleCellEdit(params.id, params.field);
                              
                              // For dropdown fields, trigger the dropdown to open
                              if (params.field === 'systemAdmin' || params.field === 'workspace' || params.field === 'roleId') {
                                setTimeout(() => {
                                  const selectElement = document.querySelector(
                                    `[data-field="${params.field}"][data-id="${params.id}"] .MuiSelect-select`
                                  );
                                  if (selectElement) {
                                    (selectElement as HTMLElement).click();
                                  }
                                }, DELAY_SHORT);
                              }
                            }, DELAY_DEFAULT); // Use DELAY_DEFAULT to ensure all state updates propagate
                          }, DELAY_COMMIT);
                        } else {
                          // Same cell clicked, just enter edit mode
                          handleCellFocus(params.id, params.field);
                          handleCellEdit(params.id, params.field);
                          
                          // For dropdown fields, trigger the dropdown to open
                          if (params.field === 'systemAdmin' || params.field === 'workspace' || params.field === 'roleId') {
                            setTimeout(() => {
                              const selectElement = document.querySelector(
                                `[data-field="${params.field}"][data-id="${params.id}"] .MuiSelect-select`
                              );
                              if (selectElement) {
                                (selectElement as HTMLElement).click();
                              }
                            }, DELAY_SHORT);
                          }
                        }
                      }
                    }}
                    initialState={{
                      pinnedColumns: {
                        left: ['id'],
                        right: ['actions'],
                      },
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
                        zIndex: 3,
                        backgroundColor: 'background.paper',
                        borderBottom: '1px solid',
                        borderBottomColor: 'divider',
                      },
                      '& .MuiDataGrid-cell:focus': {
                        outline: 'none !important',
                      },
                      '& .MuiDataGrid-cell:focus-within': {
                        outline: 'none !important',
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
                        zIndex: 5,
                        boxShadow: '0 0 0 2px #1976d2',
                        transition: 'all 0.2s ease',
                      },
                      // Error cell styles
                      '& .error-cell': {
                        backgroundColor: 'rgba(211, 47, 47, 0.04)',
                        border: '2px solid #d32f2f !important',
                        borderRadius: '4px',
                        position: 'relative',
                        zIndex: 4,
                        boxShadow: '0 0 0 2px #d32f2f',
                      },
                      // Error cell when focused
                      '& .error-cell.focused-cell': {
                        border: '2px solid #1976d2 !important',
                        backgroundColor: 'rgba(25, 118, 210, 0.15) !important',
                        boxShadow: '0 0 0 2px #1976d2',
                        zIndex: 5,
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
                      // Cell hover effect for empty cells with placeholder
                      '& .MuiDataGrid-cell:hover .empty-cell-hover': {
                        position: 'relative',
                        zIndex: 4,
                      },
                      '& .MuiDataGrid-cell:hover:not(.focused-cell):not(.error-cell)': {
                        position: 'relative',
                        zIndex: 4,
                        outline: '1px solid rgba(0, 0, 0, 0.12)',
                        outlineOffset: '-1px',
                      },
                      // Editing cell styles
                      '& .MuiDataGrid-cell--editing': {
                        backgroundColor: 'rgba(25, 118, 210, 0.08) !important',
                        position: 'relative',
                        zIndex: 5,
                        boxShadow: '0 0 0 2px #1976d2',
                      },
                      // Pinned columns z-index
                      '& .MuiDataGrid-cell--pinnedLeft, & .MuiDataGrid-cell--pinnedRight': {
                        zIndex: 2,
                      },
                      '& .MuiDataGrid-cell--pinnedLeft.focused-cell, & .MuiDataGrid-cell--pinnedRight.focused-cell': {
                        zIndex: 5,
                      },
                      '& .MuiDataGrid-cell--pinnedLeft:hover, & .MuiDataGrid-cell--pinnedRight:hover': {
                        zIndex: 4,
                      },
                    }}
                    pagination={false}
                    getRowClassName={(params: any) => {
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
                      // Get the current row from state to preserve touchedFields
                      const currentRow = rowsAssetDecom.find(r => r.id === newRow.id);
                      
                      // Merge touched fields from current state into newRow before validation
                      const rowToValidate = {
                        ...newRow,
                        touchedFields: currentRow?.touchedFields || newRow.touchedFields || {},
                      };
                      
                      // Validate the updated row (real-time validation, not strict mode)
                      const validatedRow = validateRow(rowToValidate, rowsAssetDecom, false);

                      // Create the fully merged row data
                      const currentRowInState = rowsAssetDecom.find(r => r.id === validatedRow.id);
                      const fullyMergedRow = {
                        ...(currentRowInState || {}),
                        ...validatedRow,
                        // Clear save error when user makes changes (validation will show new errors if any)
                        saveError: undefined as any,
                        // Reset save status if row was previously saved or had an error
                        saveStatus: currentRowInState?.saveStatus === 'saved' || currentRowInState?.saveStatus === 'error' 
                          ? 'pending' as const 
                          : currentRowInState?.saveStatus,
                      };

                      // Update the state with the fully merged row immediately
                      setRowsAssetDecom(prevRows => {
                        return prevRows.map(row => {
                          if (row.id === validatedRow.id) {
                            return fullyMergedRow;
                          }
                          return row;
                        });
                      });

                      // Update the ref immediately with the same fully merged data
                      // This ensures handleSaveAll always has the absolute latest data
                      rowsRef.current = rowsRef.current.map(row => 
                        row.id === validatedRow.id ? fullyMergedRow : row
                      );

                      return fullyMergedRow;
                    }}
                    onProcessRowUpdateError={(error: any) => {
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

                    {/* Create Button */}
                    <Button
                      id='create-all-btn'
                      variant='contained'
                      onClick={handleSaveAll}
                      // Let handleSaveAll perform all validation and "has content" checks.
                      // Disabling only while saving ensures the button is clickable even when a cell is still in edit mode.
                      disabled={isSaving}
                      startIcon={isSaving ? <RefreshIcon sx={{ animation: 'spin 1s linear infinite' }} /> : <CheckCircleIcon />}
                      sx={{
                        minWidth: 120,
                        height: 40,
                        opacity: 0,
                      }}
                    >
                      {isSaving ? 'Creating...' : 'Create'}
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
