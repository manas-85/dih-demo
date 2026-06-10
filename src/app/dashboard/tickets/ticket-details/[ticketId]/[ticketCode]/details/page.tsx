'use client';

import React, { useEffect, useState, useCallback, useRef, useMemo, memo } from 'react';
import { useFormik } from 'formik';
import { useParams } from 'next/navigation';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { paths } from 'src/paths';
import Grid from '@mui/material/Unstable_Grid2';
import Avatar from '@mui/material/Avatar';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import CircularProgress from '@mui/material/CircularProgress';
import Popover from '@mui/material/Popover';
import Box from '@mui/material/Box';
import { useDialog } from 'src/lib/hooks/use-dialog';
import {
  GridColDef,
  GridDensity,
  DataGridPremiumProps,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  GridCellParams,
  MuiEvent,
  useGridApiRef,
  GridRenderCellParams,
  GridRenderEditCellParams,
  GridRowClassNameParams,
  GridGroupNode,
  GridRowSelectionModel,
  GridColumnVisibilityModel,
  GridRowId,
} from '@mui/x-data-grid-premium';
import type { GridApi as GridApiCommunity } from '@mui/x-data-grid';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { formatLastModifiedDate } from '@/lib/utils/helpers';
import { TaskDetailsDrawer } from 'src/sections/dashboard/tickets/task-details-drawer';
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { faChevronDown } from '@fortawesome/pro-regular-svg-icons';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { CustomGridTreeDataGroupingCell, CompletedCount } from 'src/custom-components/custom-grid-tree/customGridTreeDataGroupingCell';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import LightGallery from 'lightgallery/react';
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import { ticketDetailsApi } from '@/app/api/tickets/details';
import { ticketTypesApi } from '@/app/api/ticket-types';
// import { ticketsApi } from '@/app/api/tickets';
import { storageApi } from '@/app/api/storage';
import type {
  GetTicketFormDetailsResponse,
  GetFormRulesResponse,
  FormRule,
  FormSection,
  FormSectionInstance,
  FormFieldResponse,
  InputConfig,
  ConditionStateMap,
  ValidationResultMap,
  FormulaResultMap,
} from 'src/types/ticket-details';
import type { UpdateTicketFormDataRequest, UpdateMediaFile, UpdateDropdownSelection, UpdateFormField, UpdateSectionInstance } from 'src/types/ticket-details';
// import type { TicketSummaryResponse } from '@/types/tickets';
import type { FieldDependenciesResponse, FieldDependencyMapping, FieldDependencyMappingRequest } from 'src/types/ticket-types';
import { uuidv7 } from 'uuidv7';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { getProxyImageUrlFromParts } from '@/lib/utils/image-proxy';
import { downloadFileFromDataUrl } from '@/lib/utils/helpers';
import {
  ResponseState,
  TicketFormDropdownOption,
  TicketFormMediaItem,
  OriginalDropdownSelection,
  TicketFormRow,
  TicketFormFieldValue,
  TicketFormValues,
  TicketFormItineraryGroup,
} from '@/types/ticket-details';
import { HttpErrorResponse } from '@/types/api';
import type { SxProps, Theme } from '@mui/material/styles';
import { useUnsavedChanges } from 'src/lib/hooks/use-unsaved-changes';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { faTriangleExclamation } from '@fortawesome/pro-regular-svg-icons';
import { useDateTimeFormats } from '@/custom-hooks';
import { useFormRuleEngine } from './hooks/use-form-rule-engine';

/**
 * Module: Ticket Form Details Page
 *
 * Route: /dashboard/tickets/ticket-details/[ticketId]/[ticketCode]/details
 * Renders the editable form for a single ticket — dynamic sections, repeatable instances
 * ("itineraries"), and typed leaf fields (text, dropdown, date, datetime, decimal, etc.) —
 * in an MUI X Tree DataGrid Premium with inline editing, media attachments, and notes.
 *
 * Architecture notes:
 *  - Client Component (`'use client'`). Wrapped by `TabLayout` from `@/layouts/tickets`.
 *  - **Formik is the source of truth** for editable field values once the form has loaded.
 *    `ticketsData` holds row STRUCTURE (sections, instances, hierarchy, config) — cell editors
 *    do NOT mutate it on every keystroke. They call `formik.setFieldValue` + `api.updateRows`
 *    (grid-internal display sync). Mirroring `ticketsData -> Formik` on every change caused a
 *    per-keystroke double-render + full validate; that effect has been intentionally removed.
 *  - **Async loads** (`getTicketFormDetails`, `getTicketTypeRules`, `handleSaveFormData`) are
 *    guarded by `loadVersionRef` + `useMounted` so stale responses cannot clobber fresh state
 *    when the user navigates between tickets faster than the API responds.
 *  - **Row identity** uses `uuidv7()` so cloned itineraries produce stable, time-ordered ids.
 */

/**
 * ============================================================================
 * MODULE-LEVEL STYLE CONSTANTS
 * These are defined outside the component to prevent recreation on every render
 * ============================================================================
 */

// TextField styles for edit cells (used in renderEditCell)
const textFieldSx: SxProps<Theme> = {
  padding: '0 !important',
  margin: '0 !important',
  '& .MuiInput-root': {
    padding: '0 !important',
    margin: '0 !important',
  },
  '& .MuiInputBase-root': {
    padding: '0 !important',
    margin: '0 !important',
  },
  '& .MuiInput-underline:before': {
    borderBottom: 'none !important',
  },
  '& .MuiInput-underline:hover:before': {
    borderBottom: 'none !important',
  },
  '& .MuiInput-underline:after': {
    borderBottom: 'none !important',
  },
  '& .MuiInput-underline.Mui-focused:after': {
    borderBottom: 'none !important',
    transform: 'none !important',
  },
} as const;

// Select styles for edit cells
const selectSx: SxProps<Theme> = {
  padding: '0 !important',
  margin: '0 !important',
  '&:hover': {
    backgroundColor: 'transparent !important',
  },
  '& .MuiSelect-select:hover': {
    backgroundColor: 'transparent !important',
  },
  '& .MuiSelect-select': {
    padding: '0 !important',
    margin: '0 !important',
  },
  '& .MuiInputBase-root': {
    padding: '0 !important',
    margin: '0 !important',
  },
} as const;

// Select MenuProps for dropdowns
const selectMenuProps = {
  PaperProps: {
    sx: {
      '& .MuiMenuItem-root': {
        '&:hover': {
          backgroundColor: 'rgba(0, 0, 0, 0.04) !important',
        },
      },
    },
  },
} as const;

// Notes TextField styles (multiline)
const notesTextFieldSx: SxProps<Theme> = {
  padding: '0 !important',
  margin: '0 !important',
  '& .MuiInput-root': {
    padding: '0 !important',
    margin: '0 !important',
    display: 'flex',
    alignItems: 'center',
    minHeight: 'auto',
  },
  '& .MuiInputBase-root': {
    padding: '0 !important',
    margin: '0 !important',
    display: 'flex',
    alignItems: 'center',
    minHeight: 'auto',
  },
  '& .MuiInputBase-input': {
    padding: '0 !important',
    textAlign: 'left',
    display: 'flex',
    alignItems: 'center',
    lineHeight: '1.5',
  },
  '& textarea.MuiInputBase-input': {
    padding: '0 !important',
    display: 'flex',
    alignItems: 'center',
    overflow: 'hidden',
  },
  '& .MuiInput-underline:before': {
    borderBottom: 'none !important',
  },
  '& .MuiInput-underline:hover:before': {
    borderBottom: 'none !important',
  },
  '& .MuiInput-underline:after': {
    borderBottom: 'none !important',
  },
  '& .MuiInput-underline.Mui-focused:after': {
    borderBottom: 'none !important',
    transform: 'none !important',
  },
} as const;

// Display-mode Select styles for the optionChoice column (no padding/margin overrides — only hover suppression)
const optionChoiceDisplaySelectSx: SxProps<Theme> = {
  '&:hover': {
    backgroundColor: 'transparent !important',
  },
  '& .MuiSelect-select:hover': {
    backgroundColor: 'transparent !important',
  },
} as const;

// Toolbar "Show/Hide Notes" switch — FormControlLabel and Switch styles
const notesSwitchFormControlLabelSx: SxProps<Theme> = {
  '&.MuiFormControlLabel-root': {
    marginLeft: 0,
    '& .MuiTypography-root': {
      fontSize: '14px',
      fontWeight: 600,
    },
  },
} as const;

const notesSwitchSx: SxProps<Theme> = {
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
} as const;

// DataGrid styles - moved to module level to prevent recreation on every render
const DATA_GRID_STYLES_LIST_VIEW: SxProps<Theme> = {
  '& .edited-cell': {
    backgroundColor: 'success.lightest',
  },
  '& .MuiDataGrid-row:hover .row-hover-icon': {
    opacity: 1,
  },
  '& .MuiDataGrid-cell': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
    borderColor: 'transparent !important',
    padding: '8px !important',
    margin: '0 !important',
    boxSizing: 'border-box !important',
    '&::before, &::after': {
      border: 'none !important',
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderColor: 'transparent !important',
    },
    '&[data-field]': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
      borderColor: 'transparent !important',
    },
    '& .MuiTextField-root, & .MuiSelect-root, & .MuiInputBase-root': {
      padding: '0 !important',
      margin: '0 !important',
      boxSizing: 'border-box !important',
    },
  },
  '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': {
    outline: 'none !important',
    border: 'none !important',
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
  },
  '& .MuiDataGrid-cell:hover': {
    position: 'relative',
    zIndex: 1,
    outline: 'none !important',
    border: 'none !important',
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
  },
  '& .MuiDataGrid-cell:focus-within': {
    boxShadow: 'none !important',
    outline: 'none !important',
    border: 'none !important',
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    outlineOffset: 0,
    borderRadius: 0,
    position: 'relative',
    zIndex: 2,
    padding: '8px !important',
    margin: '0 !important',
    boxSizing: 'border-box !important',
    transform: 'none !important',
  },
  '& .MuiDataGrid-cell--editing': {
    boxShadow: 'none !important',
    outline: 'none !important',
    border: 'none !important',
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    outlineOffset: 0,
    borderRadius: 0,
    position: 'relative',
    zIndex: 2,
    padding: '8px !important',
    margin: '0 !important',
    boxSizing: 'border-box !important',
    transform: 'none !important',
    '& > *': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
      padding: '0 !important',
      margin: '0 !important',
      boxSizing: 'border-box !important',
    },
  },
  '& .MuiDataGrid-cell--editable:hover': {
    outline: 'none !important',
    border: 'none !important',
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    cursor: 'pointer',
  },
  '& .MuiDataGrid-cell.Mui-selected': {
    outline: 'none !important',
    border: 'none !important',
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
  },
  '& .MuiDataGrid-columnSeparator': {
    display: 'none !important',
    visibility: 'hidden !important',
  },
  '& .MuiDataGrid-cell[data-field="comments"]': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
    display: 'flex !important',
    alignItems: 'center !important',
    '&::before, &::after': {
      border: 'none !important',
      borderLeft: 'none !important',
      borderRight: 'none !important',
    },
  },
  '& .MuiDataGrid-cell[data-field="comments"]:focus, & .MuiDataGrid-cell[data-field="comments"]:focus-within': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
  },
  '& .MuiDataGrid-cell[data-field="comments"]:hover': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
  },
  '& .MuiDataGrid-cell[data-field="comments"].MuiDataGrid-cell--editing': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
  },
  '& .MuiDataGrid-cell[data-field="comments"] .MuiTextField-root': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
  },
  '& .MuiDataGrid-cell[data-field="comments"] .MuiInputBase-root': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
    alignItems: 'center',
    display: 'flex',
    minHeight: 'auto !important',
    height: 'auto !important',
  },
  '& .MuiDataGrid-cell[data-field="comments"] .MuiInputBase-input': {
    padding: '0 !important',
    minHeight: 'auto !important',
    height: 'auto !important',
  },
  '& .MuiDataGrid-cell[data-field="comments"] textarea.MuiInputBase-input': {
    padding: '0 !important',
    minHeight: 'auto !important',
    height: 'auto !important',
    overflow: 'hidden',
  },
  '& .MuiDataGrid-cell[data-field="comments"] .MuiInputBase-root::before, & .MuiDataGrid-cell[data-field="comments"] .MuiInputBase-root::after': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
  },
  '& .MuiDataGrid-cell .MuiOutlinedInput-root': {
    borderRadius: 4,
    '& .MuiOutlinedInput-notchedOutline': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
    },
  },
  '& .MuiDataGrid-cell .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
    borderColor: 'transparent !important',
    borderWidth: 0,
  },
  '& .MuiDataGrid-cell .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
  },
  '& .MuiDataGrid-cell .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
  },
  '& .MuiDataGrid-cell--editing .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
    borderLeft: 'none !important',
    borderRight: 'none !important',
    borderTop: 'none !important',
    borderBottom: 'none !important',
    border: 'none !important',
  },
} as const;

/**
 * BACKUP: Original implementation (O(n²) complexity)
 * ===================================================
 * const calculateCompletedCounts = (data: any[]): CompletedCount[] => {
 *   const result: CompletedCount[] = [];
 *   const parentNodes = new Set();
 *   data.forEach(node => {
 *     const parentHierarchy = node.hierarchy[0];
 *     const subChildParentHierarchy = node.hierarchy[1]?.trim() || '';
 *     if ((parentHierarchy && !parentNodes.has(parentHierarchy)) || !parentNodes.has(subChildParentHierarchy)) {
 *       const childNodes = data.filter(child => child.hierarchy[0] === parentHierarchy && (child.hierarchy.length === 2 || child.hierarchy.length === 3));
 *       const completedCount = childNodes.filter(child => child.responseState === ResponseState.Completed).length;
 *       const totalCount = childNodes.length;
 *       const immediateChildNodes: any = data.filter(child => child.hierarchy[1]?.trim() === subChildParentHierarchy && child.hierarchy.length > 2);
 *       const subChildCompletedCount = immediateChildNodes.filter((child: any) => child.responseState === ResponseState.Completed).length;
 *       const subChildTotalCount = immediateChildNodes.length;
 *       result.push({
 *         parentHierarchy: parentHierarchy || '',
 *         subChildParentHierarchy,
 *         completedCount,
 *         subChildCompletedCount,
 *         totalCount,
 *         subChildTotalCount,
 *       });
 *       parentNodes.add(parentHierarchy);
 *       if (subChildParentHierarchy) {
 *         parentNodes.add(subChildParentHierarchy);
 *       }
 *     }
 *   });
 *   return result;
 * };
 */

/**
 * Optimized calculateCompletedCounts - O(n) complexity
 * Uses Maps for O(1) lookups instead of repeated array filtering
 * @param data - Array of ticket form rows with hierarchy and responseState
 * @returns Array of CompletedCount objects for sections and instances
 */
const calculateCompletedCounts = (data: TicketFormRow[]): CompletedCount[] => {
  const result: CompletedCount[] = [];
  const sectionStats = new Map<string, { total: number; completed: number }>();
  const instanceStats = new Map<string, { total: number; completed: number }>();

  // Pass 1 (O(n)): build aggregate counters once.
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (!Array.isArray(row?.hierarchy) || row.hierarchy.length < 2) continue;

    const parentHierarchy = String(row.hierarchy[0] || '');
    const subChildParentHierarchy = row.hierarchy.length > 2 ? String(row.hierarchy[1] || '').trim() : '';
    const isCompleted = row.responseState === ResponseState.Completed;

    if (parentHierarchy) {
      const section = sectionStats.get(parentHierarchy) || { total: 0, completed: 0 };
      section.total += 1;
      if (isCompleted) section.completed += 1;
      sectionStats.set(parentHierarchy, section);
    }

    if (subChildParentHierarchy) {
      const instance = instanceStats.get(subChildParentHierarchy) || { total: 0, completed: 0 };
      instance.total += 1;
      if (isCompleted) instance.completed += 1;
      instanceStats.set(subChildParentHierarchy, instance);
    }
  }

  // Pass 2 (O(n)): emit one record per unique section/instance path.
  const emitted = new Set<string>();
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (!Array.isArray(row?.hierarchy) || row.hierarchy.length < 2) continue;

    const parentHierarchy = String(row.hierarchy[0] || '');
    const subChildParentHierarchy = row.hierarchy.length > 2 ? String(row.hierarchy[1] || '').trim() : '';
    const key = `${parentHierarchy}::${subChildParentHierarchy}`;
    if (emitted.has(key)) continue;
    emitted.add(key);

    const section = sectionStats.get(parentHierarchy) || { total: 0, completed: 0 };
    const instance = subChildParentHierarchy ? instanceStats.get(subChildParentHierarchy) || { total: 0, completed: 0 } : { total: 0, completed: 0 };

    result.push({
      parentHierarchy,
      subChildParentHierarchy,
      completedCount: section.completed,
      subChildCompletedCount: instance.completed,
      totalCount: section.total,
      subChildTotalCount: instance.total,
    });
  }

  return result;
};

const getTreeDataPath: DataGridPremiumProps['getTreeDataPath'] = row => row.hierarchy;

/**
 * ============================================================================
 * OPTIMIZED CELL COMPONENTS
 * These use local state for instant keystroke feedback, then sync to grid/formik
 * ============================================================================
 */

interface OptimizedTextFieldProps {
  initialValue: string;
  placeholder: string;
  rowId: GridRowId;
  api: GridApiCommunity;
  onValueChange: (rowId: GridRowId, value: string | Date | null, api: GridApiCommunity) => void;
  type?: string;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}

/**
 * Optimized TextField component with local state for instant feedback
 * Uses local state to show keystrokes immediately, debounces sync to parent
 *
 * Key optimization: Debounced parent sync prevents blocking the main thread
 * during rapid typing while keeping the UI responsive
 */
const OptimizedTextField = memo(({ initialValue, placeholder, rowId, api, onValueChange, type = 'text', inputProps }: OptimizedTextFieldProps) => {
  const [localValue, setLocalValue] = useState(initialValue);
  const isFirstRender = useRef(true);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const latestValueRef = useRef(initialValue);

  // Sync local value when initialValue changes from external source (e.g., after save)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setLocalValue(initialValue);
    latestValueRef.current = initialValue;
  }, [initialValue]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;

      // Update local state immediately for instant feedback (non-blocking)
      setLocalValue(newValue);
      latestValueRef.current = newValue;

      // Clear existing debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Debounce the expensive parent sync (150ms delay)
      // This prevents blocking the main thread during rapid typing
      debounceTimerRef.current = setTimeout(() => {
        onValueChange(rowId, latestValueRef.current, api);
      }, 150);
    },
    [rowId, api, onValueChange]
  );

  // Flush pending changes on blur to ensure data is saved
  const handleBlur = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
      // Sync immediately on blur
      onValueChange(rowId, latestValueRef.current, api);
    }
  }, [rowId, api, onValueChange]);

  return (
    <TextField
      variant='standard'
      type={type}
      value={localValue}
      onChange={handleChange}
      onBlur={handleBlur}
      fullWidth
      placeholder={placeholder}
      inputProps={inputProps}
      sx={textFieldSx}
    />
  );
});

OptimizedTextField.displayName = 'OptimizedTextField';

interface OptimizedSelectProps {
  initialValue: string;
  options: TicketFormDropdownOption[];
  rowId: GridRowId;
  api: GridApiCommunity;
  onValueChange: (rowId: GridRowId, value: string | Date | null, api: GridApiCommunity) => void;
}

/**
 * Optimized Select component with local state for instant feedback
 */
const OptimizedSelect = memo(({ initialValue, options, rowId, api, onValueChange }: OptimizedSelectProps) => {
  const [localValue, setLocalValue] = useState(initialValue);
  const isFirstRender = useRef(true);

  // Sync local value when initialValue changes from external source (skip first render — local state already matches)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setLocalValue(initialValue);
  }, [initialValue]);

  const handleChange = useCallback(
    (e: SelectChangeEvent<string>) => {
      const newValue = e.target.value;
      setLocalValue(newValue);
      onValueChange(rowId, newValue, api);
    },
    [rowId, api, onValueChange]
  );

  const stopPropagation = useCallback((e: React.SyntheticEvent) => {
    e.stopPropagation();
  }, []);

  return (
    <Select
      value={localValue}
      onChange={handleChange}
      fullWidth
      autoFocus
      onMouseDown={stopPropagation}
      onClick={stopPropagation}
      onClose={stopPropagation}
      sx={selectSx}
      MenuProps={selectMenuProps}
    >
      <MenuItem value=''>-</MenuItem>
      {options.map((opt) => {
        const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
        const optLabel = opt?.optionValue ?? opt?.displayText ?? opt?.value;
        return (
          <MenuItem key={opt.id || optVal} value={optVal}>
            {optLabel}
          </MenuItem>
        );
      })}
    </Select>
  );
});

OptimizedSelect.displayName = 'OptimizedSelect';

/**
 * Pure function to generate avatar initials from a name
 * Moved to module level to prevent recreation on every render
 * @param name - The name to generate initials from
 * @returns Initials string (e.g., "JD" for "John Doe")
 */
const generateAvatarInitials = (name: string): string => {
  if (!name.trim()) {
    return '';
  }
  const nameParts = name.split(' ');
  return nameParts.map((part) => part.trim()[0]?.toUpperCase() || '').join('');
};

/**
 * Check if a section is repeatable (itinerary) based on row hierarchy
 * Moved to module level as it's a pure function
 */
const isSectionItinerary = (params: GridCellParams, rows: TicketFormRow[]): boolean => {
  const depth = params?.rowNode?.depth ?? 0;
  const label = params?.formattedValue;
  if (!label || !Array.isArray(rows)) return false;
  if (depth !== 0) return false;
  return rows.some((r) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[0] === label);
};

/**
 * Map API response (FormSection -> instances -> fields) to flat DataGrid rows
 * Moved to module level to prevent recreation on every render
 * @param resp - The API response containing form sections and fields
 * @returns Array of flattened row objects for the DataGrid
 */
const mapTicketFormDetailsToRows = (resp: GetTicketFormDetailsResponse): TicketFormRow[] => {
  const rows: TicketFormRow[] = [];
  let autoId = 1;

  const getRequirement = (field: FormFieldResponse, group: InputConfig['inputTypeGroup']) => {
    const cfg = field.inputConfigs?.find(c => c.inputTypeGroup === group);
    if (!cfg) return false;
    // Prefer config-level requirement; fallback to dropdownGroup requirement (if present)
    const cfgRequired = cfg.requirementLevel === 'required';
    const groupRequired = Array.isArray(cfg.dropdownGroupValues) && cfg.dropdownGroupValues.length > 0
      ? (cfg.dropdownGroupValues[0] as unknown as { requirementLevel?: string })?.requirementLevel === 'required'
      : false;
    return cfgRequired || groupRequired;
  };

  const getFieldType = (field: FormFieldResponse) => {
    const valueCfg = field.inputConfigs?.find(c => c.inputTypeGroup === 'VALUE');
    return valueCfg?.dataTypeName || 'Alphanumeric';
  };

  const getValueConfig = (field: FormFieldResponse) => field.inputConfigs?.find(c => c.inputTypeGroup === 'VALUE');

  const getOptionChoiceConfig = (field: FormFieldResponse) => field.inputConfigs?.find(c => c.inputTypeGroup === 'OPTION_CHOICE');

  const extractDropdownValues = (cfg: InputConfig | undefined): TicketFormDropdownOption[] => {
    if (!cfg) return [];
    const raw = cfg as unknown as Record<string, unknown>;
    let values: TicketFormDropdownOption[] | undefined = undefined;
    if (Array.isArray(raw.dropdownGroupValues)) {
      values = raw.dropdownGroupValues as TicketFormDropdownOption[];
    } else if (Array.isArray(raw.optionGroupValues)) {
      values = raw.optionGroupValues as TicketFormDropdownOption[];
    } else if (Array.isArray(raw.dropdownGroup)) {
      const g = (raw.dropdownGroup as Record<string, unknown>[])[0];
      if (g?.values && Array.isArray(g.values)) values = g.values as TicketFormDropdownOption[];
    }
    if (!Array.isArray(values)) return [];
    return values
      .filter((v) => v?.isActive !== false)
      .sort((a, b) => {
        const sa = typeof a.sortOrder === 'number' ? a.sortOrder : 0;
        const sb = typeof b.sortOrder === 'number' ? b.sortOrder : 0;
        return sa - sb;
      });
  };

  const makeId = (sectionId: string, instanceId: string | null, field: FormFieldResponse) =>
    field.fieldResponseId || `${sectionId}-${instanceId ?? 'i0'}-${field.formFieldId}-${autoId++}`;

  const pushField = (hierarchy: string[], sectionId: string, sectionInstanceId: string | null, originalInstanceId: string | null, field: FormFieldResponse) => {
    const valueCfg = getValueConfig(field);
    const optionCfg = getOptionChoiceConfig(field);
    const dataTypeId = valueCfg?.dataTypeId ?? null;
    const hasValueConfig = !!valueCfg;
    const hasOptionChoice = !!optionCfg;
    const notesCfg = field.inputConfigs?.find(c => c.inputTypeGroup === 'NOTES');
    const hasNotesConfig = !!notesCfg;
    const hasMediaConfig = !!field.inputConfigs?.some(c => c.inputTypeGroup === 'MEDIA');
    const valueDropdownOptions = dataTypeId === 4 ? extractDropdownValues(valueCfg) : [];
    const optionChoiceOptions = extractDropdownValues(optionCfg);

    // Map media files from API response to the format expected by the grid
    const media: TicketFormMediaItem[] = (field.mediaFiles || []).map((mediaFile) => ({
      objectName: mediaFile.objectName || '',
      fileName: mediaFile.fileName || '',
      objectPath: mediaFile.fileUrl || '',
      fileUrl: mediaFile.fileUrl || '',
      contentType: mediaFile.contentType || '',
      fileSizeBytes: mediaFile.fileSizeBytes || 0,
      mediaFileId: mediaFile.mediaFileId || null,
      description: mediaFile.description || '',
    }));

    // Store original dropdown selections from API response (preserve dropdownResponseId if it exists)
    const originalDropdownSelections: OriginalDropdownSelection[] = (field.dropdownSelections || []).map((ds) => ({
      dropdownResponseId: (ds as unknown as { dropdownResponseId?: string }).dropdownResponseId || null,
      dropdownGroupValueId: ds.valueId || (ds as unknown as { dropdownGroupValueId?: string }).dropdownGroupValueId || null,
      value: ds.value || '',
      displayText: ds.displayText || '',
      selectionOrder: ds.selectionOrder || 0,
    }));

    // For dropdown fields (dataTypeId === 4), extract value from dropdownSelections if valueData is null
    let initialValue = field.valueData ?? '';
    if (dataTypeId === 4 && (!field.valueData || field.valueData === null)) {
      if (originalDropdownSelections.length > 0 && valueDropdownOptions.length > 0) {
        // Sort by selectionOrder and get the first selection
        const sortedSelections = [...originalDropdownSelections].sort((a, b) => a.selectionOrder - b.selectionOrder);
        const firstSelection = sortedSelections[0];

        // Try to find the matching option by valueId (dropdownGroupValueId)
        const matchingOption = firstSelection.dropdownGroupValueId
          ? valueDropdownOptions.find((opt) => opt.id === firstSelection.dropdownGroupValueId)
          : null;

        if (matchingOption) {
          // Use the same priority as renderEditCell: optionValue ?? value ?? displayText
          initialValue = matchingOption.optionValue ?? matchingOption.value ?? matchingOption.displayText ?? '';
        } else {
          // Fallback: use value or displayText from the selection itself
          initialValue = firstSelection.value || firstSelection.displayText || '';
        }
      } else if (originalDropdownSelections.length > 0) {
        // If no dropdown options available, use the selection value directly
        const sortedSelections = [...originalDropdownSelections].sort((a, b) => a.selectionOrder - b.selectionOrder);
        const firstSelection = sortedSelections[0];
        initialValue = firstSelection.value || firstSelection.displayText || '';
      }
    }

    rows.push({
      id: makeId(sectionId, sectionInstanceId, field),
      hierarchy,
      sectionId,
      sectionInstanceId: sectionInstanceId,
      instanceIdOriginal: originalInstanceId,
      formFieldId: field.formFieldId,
      fieldResponseId: field.fieldResponseId || null,
      value: initialValue,
      optionChoice: field.optionGroupValueText ?? '-',
      tags: (field.responseTags || []).map(t => t.tagValue),
      comments: field.notesData ?? '',
      // Notes configuration
      notesMaxLength: typeof notesCfg?.maxLength === 'number' && notesCfg.maxLength > 0 ? notesCfg.maxLength : 1000,
      fieldType: getFieldType(field),
      dataTypeId,
      hasValueConfig,
      hasOptionChoice,
      hasNotesConfig,
      hasMediaConfig,
      valueDropdownOptions,
      optionChoiceOptions,
      originalDropdownSelections, // Store original dropdown selections with IDs
      responseState: field.responseState,
      valueMandatory: getRequirement(field, 'VALUE'),
      optionChoiceMandatory: getRequirement(field, 'OPTION_CHOICE'),
      videoCount: 0,
      imageCount: media.length,
      documentCount: 0,
      audioCount: 0,
      media,
      originalMedia: [...media], // Store original media array for comparison
      progress: '0',
      lastUpdated: [],
      ticketType: 'OV',
      time: null,
    });
  };

  (resp.sections || []).forEach((section: FormSection) => {
    const sectionLabel = section.displayName || section.sectionName || 'Section';
    const sectionId = section.sectionId;

    if (!section.isRepeatable) {
      const firstInstance: FormSectionInstance | undefined = section.instances?.[0];
      const fields = firstInstance?.fields || [];
      fields.forEach((field: FormFieldResponse) => {
        const fieldLabel = field.displayName || field.fieldName || 'Field';
        // Non-repeatable -> [Section, Field]
        pushField([sectionLabel, fieldLabel], sectionId, firstInstance?.sectionInstanceId || null, firstInstance?.instanceId || null, field);
      });
      return;
    }

    // Repeatable -> every instance is an itinerary level: [Section, InstanceName, Field]
    // Generate instance names using the same pattern as addNewItinerary: `${sectionLabel} ${idx}`
    (section.instances || []).forEach((instance: FormSectionInstance, idx: number) => {
      const instanceLabel = `${sectionLabel} ${idx + 1}`;
      (instance.fields || []).forEach((field: FormFieldResponse) => {
        const fieldLabel = field.displayName || field.fieldName || 'Field';
        pushField([sectionLabel, instanceLabel, fieldLabel], sectionId, instance.sectionInstanceId, instance.instanceId, field);
      });
    });
  });

  return rows;
};

/**
 * Applies section-level readOnly from the ticket details response onto the full hierarchy.
 *
 * - `sectionAction === 'readonly'` => readOnly.
 * - `sectionAction === 'edit'`     => editable.
 * - Any other/empty action keeps the existing section `isReadOnly` value.
 * - Instances and fields inherit the resolved section readOnly value.
 */
const applySectionReadOnlyFromApi = (formDetails: GetTicketFormDetailsResponse): GetTicketFormDetailsResponse => {
  if (!Array.isArray(formDetails?.sections)) return formDetails;

  return {
    ...formDetails,
    sections: formDetails.sections.map((section: FormSection) => {
      const sectionAction = String(section?.sectionAction || '').toLowerCase();
      const sectionIsReadOnly = sectionAction === 'readonly' ? true : sectionAction === 'edit' ? false : !!section?.isReadOnly;

      return {
        ...section,
        isReadOnly: sectionIsReadOnly,
        instances: (section.instances || []).map((instance: FormSectionInstance) => ({
          ...instance,
          isReadOnly: sectionIsReadOnly,
          fields: (instance.fields || []).map((field: FormFieldResponse) => ({
            ...field,
            isReadOnly: sectionIsReadOnly,
          })),
        })),
      };
    }),
  };
};

/**
 * Optimized buildUpdateRequestFromRows - O(n × m) complexity
 * Uses pre-built Maps for O(1) lookups instead of repeated array searches
 * @param rows - Array of ticket form rows
 * @param ticketId - The ticket ID
 * @returns UpdateTicketFormDataRequest object
 */
const buildUpdateRequestFromRows = (rows: TicketFormRow[], ticketId: string | undefined, dirtyRowIds?: Set<string>): UpdateTicketFormDataRequest => {
  const safeTicketId = ticketId ?? '';
  if (!rows || rows.length === 0) return { ticketId: safeTicketId, sections: [] };

  // Helper: Build option lookup map for O(1) access - called once per row's options array
  const buildOptionMap = (options: TicketFormDropdownOption[]): Map<string, TicketFormDropdownOption> => {
    const map = new Map<string, TicketFormDropdownOption>();
    if (!Array.isArray(options)) return map;
    for (let i = 0; i < options.length; i++) {
      const opt = options[i];
      const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
      if (optVal != null) map.set(String(optVal), opt);
    }
    return map;
  };

  // Helper: Build dropdown selections lookup map for O(1) access
  const buildDropdownSelectionsMap = (selections: OriginalDropdownSelection[]): Map<string, OriginalDropdownSelection> => {
    const map = new Map<string, OriginalDropdownSelection>();
    if (!Array.isArray(selections)) return map;
    for (let i = 0; i < selections.length; i++) {
      const ds = selections[i];
      if (ds?.dropdownGroupValueId != null) {
        map.set(String(ds.dropdownGroupValueId), ds);
      }
    }
    return map;
  };

  // Helper: Get media key for consistent lookups
  const getMediaKey = (m: TicketFormMediaItem | string | null): string => {
    if (!m) return '';
    if (typeof m === 'string') return m;
    return String(m.mediaFileId || m.objectName || '');
  };

  // Helper: Convert media item to API format
  const mediaToApiFormat = (m: TicketFormMediaItem | string | null, isDeleted: boolean): UpdateMediaFile => {
    if (m && typeof m === 'object') {
      const objectName = m.objectName || '';
      const fileUrl = m.objectPath || m.fileUrl || '';
      const fileName = m.fileName || (objectName ? objectName.split('/').pop() : '') || '';
      return {
        mediaFileId: m.mediaFileId || null,
        fileName,
        fileUrl,
        objectName,
        contentType: m.contentType || '',
        fileSizeBytes: m.fileSizeBytes ?? 0,
        description: m.description || '',
        fileData: null,
        isDeleted,
      };
    }
    // Backward-compat: handle string values
    const raw = String(m);
    const looksLikeUrl = raw.includes('/') || raw.startsWith('http');
    const fileName = looksLikeUrl ? raw.split('/').pop() || raw : raw;
    return {
      mediaFileId: null,
      fileName,
      fileUrl: looksLikeUrl ? raw : '',
      objectName: looksLikeUrl ? fileName : raw,
      contentType: '',
      fileSizeBytes: 0,
      description: '',
      fileData: null,
      isDeleted,
    };
  };

  // Group rows by section - O(n)
  const bySection = new Map<string, TicketFormRow[]>();
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!Array.isArray(r.hierarchy)) continue;
    if (r.hierarchy.length !== 3 && r.hierarchy.length !== 2) continue;
    const secId = r.sectionId as string;
    if (!secId) continue;
    if (!bySection.has(secId)) bySection.set(secId, []);
    bySection.get(secId)!.push(r);
  }

  const sections: UpdateSectionInstance[] = [];

  // Process each section
  for (const [secId, sectionRows] of bySection) {
    // Group by instance - O(sectionRows)
    const byInstance = new Map<string, TicketFormRow[]>();
    for (let i = 0; i < sectionRows.length; i++) {
      const r = sectionRows[i];
      const instLabel = r.hierarchy.length === 3 ? (r.hierarchy[1] as string) : r.sectionInstanceId || 'Instance 0';
      if (!byInstance.has(instLabel)) byInstance.set(instLabel, []);
      byInstance.get(instLabel)!.push(r);
    }

    // Process each instance
    for (const [instLabel, instanceRows] of byInstance) {
      const instanceId = instanceRows[0]?.instanceIdOriginal || null;

      // Check if instance is deleted - O(instanceRows)
      let isInstanceDeleted = instanceRows.length > 0;
      for (let i = 0; i < instanceRows.length && isInstanceDeleted; i++) {
        if (instanceRows[i].isDeleted !== true) isInstanceDeleted = false;
      }

      // Process fields - O(instanceRows × m) where m = max media per row
      const fields: UpdateFormField[] = [];
      for (let i = 0; i < instanceRows.length; i++) {
        const r = instanceRows[i];
        const rowId = String(r?.id ?? '');
        const isRowDirty = !!dirtyRowIds?.has(rowId);
        if (!isRowDirty && !isInstanceDeleted) {
          continue;
        }

        // Build option maps once per row - O(k) where k = options count
        const optionChoiceMap = buildOptionMap(r.optionChoiceOptions);
        const valueDropdownMap = buildOptionMap(r.valueDropdownOptions);
        const dropdownSelectionsMap = buildDropdownSelectionsMap(r.originalDropdownSelections);

        // Resolve optionId - O(1) lookup
        let optionId: string | null = null;
        if (r.optionChoice != null) {
          const match = optionChoiceMap.get(String(r.optionChoice));
          optionId = match?.id || null;
        }

        // Resolve dropdown selections - O(1) lookups
        let dropdownSelections: UpdateDropdownSelection[] = [];
        if (r.dataTypeId === 4 && r.value != null) {
          const match = valueDropdownMap.get(String(r.value));
          if (match?.id) {
            const existingSelection = dropdownSelectionsMap.get(String(match.id));
            dropdownSelections = [
              {
                dropdownResponseId: existingSelection?.dropdownResponseId || null,
                dropdownGroupValueId: match.id,
                selectionOrder: 0,
                isDeleted: false,
              },
            ];
          }
        }

        // Process media - O(m) using Maps for O(1) lookups
        const originalMedia = Array.isArray(r.originalMedia) ? r.originalMedia : [];
        const currentMedia = Array.isArray(r.media) ? r.media : [];

        // Build lookup maps - O(m)
        const currentMediaMap = new Map<string, TicketFormMediaItem>();
        for (let j = 0; j < currentMedia.length; j++) {
          const key = getMediaKey(currentMedia[j]);
          if (key) currentMediaMap.set(key, currentMedia[j]);
        }

        const originalMediaMap = new Map<string, TicketFormMediaItem>();
        for (let j = 0; j < originalMedia.length; j++) {
          const key = getMediaKey(originalMedia[j]);
          if (key) originalMediaMap.set(key, originalMedia[j]);
        }

        // Process original media (mark deleted if not in current) - O(m)
        const mediaFiles: UpdateMediaFile[] = [];
        for (let j = 0; j < originalMedia.length; j++) {
          const m = originalMedia[j];
          const key = getMediaKey(m);
          const isDeleted = !currentMediaMap.has(key);
          mediaFiles.push(mediaToApiFormat(m, isDeleted));
        }

        // Add new media items (not in original) - O(m) with O(1) lookup
        for (let j = 0; j < currentMedia.length; j++) {
          const m = currentMedia[j];
          const key = getMediaKey(m);
          if (!originalMediaMap.has(key) && m && typeof m === 'object') {
            mediaFiles.push(mediaToApiFormat(m, false));
          }
        }

        const isDropdownValue = (typeof r.fieldType === 'string' && r.fieldType.toLowerCase() === 'dropdown') || r.dataTypeId === 4;

        fields.push({
          fieldResponseId: r.fieldResponseId || null,
          formFieldId: r.formFieldId,
          valueData: isDropdownValue ? null : r.value === '' ? null : typeof r.value === 'string' ? r.value : r.value instanceof Date ? r.value.toISOString() : null,
          optionGroupValueId: optionId,
          notesData: r.comments || null,
          dropdownSelections,
          responseTags: [],
          mediaFiles,
          isCompleted: r.responseState === ResponseState.Completed,
          isDeleted: false,
        });
      }

      // Skip instances that have no dirty fields and are not deleted
      if (fields.length === 0 && !isInstanceDeleted) {
        continue;
      }

      sections.push({
        sectionInstanceId: null,
        formSectionId: secId,
        instanceId: instanceId || '',
        instanceName: instLabel,
        sortOrder: 0,
        isDeleted: isInstanceDeleted,
        fields,
      });
    }
  }

  return { ticketId: safeTicketId, sections };
};

/**
 * Ticket Form Details page component.
 *
 * Loads form structure for the current `ticketId`, flattens it into hierarchical DataGrid rows,
 * and renders the editable tree-grid with itinerary (repeatable instance) management,
 * media attachments, and a popover-based notes editor. Persists edits via Formik + a single
 * batched save; integrates with the global `useUnsavedChanges` context for navigation guards.
 */
const Page = () => {
  // ── Context & hooks ─────────────────────────────────────────────────────────
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();
  const { showSnackbar } = useUI();
  const { setHasUnsavedChanges, pendingNavigation, cancelNavigation, saveAndNavigate, registerSaveHandler, registerDiscardHandler } = useUnsavedChanges();

  // ── UI / view state ─────────────────────────────────────────────────────────
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [response, setResponse] = useState<GetTicketFormDetailsResponse | null>(null);
  // const [ticketSummary, setTicketSummary] = useState<TicketSummaryResponse | null>(null);
  // Dependency payload is stored separately from form rules (conditions/formulas/validations).
  const [fieldDependencies, setFieldDependencies] = useState<FieldDependenciesResponse | null>(null);
  const [formRules, setFormRules] = useState<GetFormRulesResponse | null>(null);
  // state management

  // Mutually exclusive view modes: milestone (tree grid) vs responses (bulk update)
  const [isMilestoneView, setMilestoneView] = React.useState<boolean>(true);
  const [isResponsesView, setResponsesView] = React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  // isNotesSwitch: inline notes column visibility; isCommentSwitch: notes panel in grouping cell
  const [isNotesSwitch, setNotesSwitch] = React.useState<boolean>(true);
  const [isCommentSwitch, setCommentSwitch] = React.useState<boolean>(false);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [density, setDensity] = React.useState<GridDensity>('standard');

  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();

  // uploadFileStatus: gates the "Add" button (true once upload succeeds); isUploading: spinner state during the upload call
  const [uploadFileStatus, setUploadFileStatus] = React.useState<boolean>(false);
  const [isUploading, setIsUploading] = React.useState<boolean>(false);

  const [tabValue, setTabValue] = React.useState(0);
  const [openMediaDrawer, setOpenMediaDrawer] = React.useState<boolean>(false);
  const [mediaEditRowId, setMediaEditRowId] = React.useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [selectedFieldRow, setSelectedFieldRow] = React.useState<TicketFormRow | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [uploadedMediaUrls, setUploadedMediaUrls] = useState<TicketFormMediaItem[]>([]);
  const [itineraries, setItineraries] = useState<TicketFormItineraryGroup[]>([]);
  const [ticketsData, setTicketsData] = useState<TicketFormRow[]>([]);
  const [dynamicItineraries, setDynamicItineraries] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isProcessingRules, setIsProcessingRules] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState<string>('');
  const [showDiscardDialog, setShowDiscardDialog] = useState<boolean>(false);
  const [columnVisibilityModel, setColumnVisibilityModel] = React.useState<GridColumnVisibilityModel>({
    tags: false,
    lastUpdated: false,
    comments: true,
  });
  // ── Notes popover state (click-to-edit popover for the notes column) ────────
  const [notesPopoverAnchor, setNotesPopoverAnchor] = React.useState<HTMLElement | null>(null);
  const [notesPopoverRowId, setNotesPopoverRowId] = React.useState<GridRowId | null>(null);
  const [notesPopoverValue, setNotesPopoverValue] = React.useState<string>('');
  const [notesPopoverMaxLength, setNotesPopoverMaxLength] = React.useState<number>(1000);
  // Lightweight trigger for dropdown dependency recomputation only when VALUE dropdowns change.
  const [dependencyVersion, setDependencyVersion] = React.useState<number>(0);
  const params = useParams<{ ticketId: string }>();

  // ── Derived labels for the media drawer header ──────────────────────────────
  const mediaDrawerField = React.useMemo(() => {
    if (!mediaEditRowId) return 'Field';
    const row = ticketsData.find((r) => String(r.id) === String(mediaEditRowId));
    const h = Array.isArray(row?.hierarchy) ? row?.hierarchy : [];
    return (h.length === 3 ? h[2] : h[1]) || 'Field';
  }, [ticketsData, mediaEditRowId]);

  const mediaDrawerSection = React.useMemo(() => {
    if (!mediaEditRowId) return 'Section';
    const row = ticketsData.find((r) => String(r.id) === String(mediaEditRowId));
    const h = Array.isArray(row?.hierarchy) ? row?.hierarchy : [];
    return h[0] || 'Section';
  }, [ticketsData, mediaEditRowId]);

  // ── Formik baseline & async-load tracking ───────────────────────────────────
  // baselineRef is the snapshot of the last known "clean" form values, used by discard
  // and dirty detection. loadVersionRef gates stale async responses (see below).
  const baselineRef = useRef<TicketFormValues>({});

  // Monotonic load id — bumped at the start of each fetch flight so stale responses can be ignored
  // when the user navigates between tickets faster than the API responds.
  const loadVersionRef = useRef(0);
  const formRulesAbortRef = useRef<AbortController | null>(null);

  /** Converts flat DataGrid rows into a Formik-shaped values object keyed by row id */
  const buildFormValuesFromRows = (rows: TicketFormRow[]): TicketFormValues => {
    const values: TicketFormValues = {} as TicketFormValues;
    (rows || []).forEach((r) => {
      if (!r?.id) return;
      values[r.id] = {
        value: r.value,
        optionChoice: r.optionChoice,
        comments: r.comments,
        media: Array.isArray(r.media) ? r.media : [],
      };
    });
    return values;
  };

  // Formik manages per-row field values. Validation respects rule engine state:
  // hidden fields are skipped, dynamically-required fields are enforced.
  const formik = useFormik<TicketFormValues>({
    initialValues: baselineRef.current,
    enableReinitialize: false,
    validate: values => {
      const errors: Record<string, { value?: string; optionChoice?: string }> = {};
      const currentConditions = conditionStatesRef.current;
      (ticketsData || []).forEach((row) => {
        const key = row.id;
        // Skip hidden fields — they should not trigger required errors
        const condState = currentConditions?.get(row.formFieldId);
        if (condState?.hidden) return;
        const v = values?.[key]?.value;
        const oc = values?.[key]?.optionChoice;
        const isDynamicallyRequired = condState?.required === true;
        if (row.valueMandatory || isDynamicallyRequired) {
          const invalid = v === undefined || v === null || v === '' || v === '-' || v === 'N/A';
          if (invalid) {
            errors[key] = { ...(errors[key] || {}), value: 'Required' };
          }
        }
        if (row.optionChoiceMandatory) {
          const invalid = oc === undefined || oc === null || oc === '' || oc === '-';
          if (invalid) {
            errors[key] = { ...(errors[key] || {}), optionChoice: 'Required' };
          }
        }
      });
      return errors;
    },
    onSubmit: () => {},
  });

  // Always-fresh handle to the Formik bag. Read via `formikRef.current` from inside
  // useCallback / useMemo bodies so we don't need to list `formik` as a dependency
  // (useFormik returns a new object every render; including it would defeat memoisation).
  // Keep `formik.dirty` direct in render and useEffect deps — those *should* re-evaluate.
  const formikRef = useRef(formik);
  formikRef.current = formik;

  // ── Form rule engine (formulas + conditions + validations) ──────────────────
  // Evaluates fieldFormulas (computed values), formConditions (hide/show/require/edit),
  // and formValidations (error/warning) against live Formik values via useMemo.
  const { conditionStates, validationResults, formulaResults, hasBlockingErrors } = useFormRuleEngine(
    formRules,
    ticketsData,
    formik.values,
    response?.statusId || null
  );
  // Refs give callbacks (isCellEditable, renderCell, etc.) access to the latest rule
  // results without adding them as deps — which would force expensive column rebuilds.
  const conditionStatesRef = useRef<ConditionStateMap>(conditionStates);
  conditionStatesRef.current = conditionStates;
  const validationResultsRef = useRef<ValidationResultMap>(validationResults);
  validationResultsRef.current = validationResults;
  const formulaResultsRef = useRef<FormulaResultMap>(formulaResults);
  formulaResultsRef.current = formulaResults;
  const prevFormulaValuesRef = useRef<Map<string, number>>(new Map());
  const gridApiRef = useGridApiRef();

  // Push formula-computed values into Formik and the DataGrid when they change.
  // prevFormulaValuesRef avoids re-setting identical values (which would dirty the form).
  useEffect(() => {
    if (formulaResults.size === 0) return;
    const prev = prevFormulaValuesRef.current;
    const next = new Map<string, number>();
    const updates: Array<{ rowId: string; value: string }> = [];

    for (const [formFieldId, fr] of formulaResults) {
      if (fr.value === null) continue;
      next.set(formFieldId, fr.value);
      if (prev.get(formFieldId) === fr.value) continue;

      for (const row of ticketsData) {
        if (row.formFieldId !== formFieldId) continue;
        updates.push({ rowId: row.id, value: String(fr.value) });
      }
    }

    prevFormulaValuesRef.current = next;
    if (updates.length === 0) return;

    for (const { rowId, value } of updates) {
      formikRef.current.setFieldValue(`${rowId}.value`, value, false);
    }
    try {
      gridApiRef.current?.updateRows(updates.map(u => ({ id: u.rowId, value: u.value })));
    } catch {
      // Grid not mounted yet — values will be picked up on next render
    }
  }, [formulaResults, ticketsData, gridApiRef]);

  // ── API loading & form lifecycle ────────────────────────────────────────────

  /**
   * Fetches dropdown field dependencies for the current ticket type + form.
   * Stale responses are discarded via `loadVersionRef`.
   */
  const getFieldDependenciesData = async (ticketTypeId: string, formId: string, version: number) => {
    setIsProcessingRules(true);
    try {
      const fieldDependencies = await ticketTypesApi.getFieldDependencies(ticketTypeId, formId);
      // Ignore if a newer load has started or the component unmounted
      if (!isMounted() || version !== loadVersionRef.current) return;
      console.log('getFieldDependencies response:', fieldDependencies);

      setFieldDependencies(fieldDependencies);
    } catch (error) {
      if (!isMounted() || version !== loadVersionRef.current) return;
      console.error('Error fetching field dependencies:', error);
    } finally {
      if (isMounted() && version === loadVersionRef.current) setIsProcessingRules(false);
    }
  };

  /**
   * Fetches form rules (field formulas, conditions, validations) for the current ticket type
   * and form configuration. Aborts any in-flight request before starting a new one.
   * Stale responses are discarded via `loadVersionRef` to prevent race conditions when
   * the user navigates between tickets faster than the API responds.
   *
   * Parses raw JSON `scope` and `condition` strings on each rule into objects
   * (`parsedScope`, `parsedCondition`) for direct consumption by the rule engine.
   *
   * @param typeId - Ticket type ID used to fetch type-specific rules
   * @param formId - Form configuration ID to filter rules by
   * @param version - Monotonic load version from `loadVersionRef` to gate stale responses
   */
  const getFormRulesData = async (typeId: string, formId: string, version: number) => {
    formRulesAbortRef.current?.abort();
    const controller = new AbortController();
    formRulesAbortRef.current = controller;
    try {
      /**
       * API call to fetch form rules for the given ticket type and form configuration.
       * The `true` parameter indicates that we want the rules to be returned in a client-friendly format.
       * The `controller.signal` allows us to abort this request if the user navigates away before it completes.
       */
      const rules = await ticketDetailsApi.getFormRules(typeId, formId, true, controller.signal);
      if (!isMounted() || version !== loadVersionRef.current) return;
      console.log('getFormRules response:', rules);

      // Pre-parse JSON strings (scope/condition) into objects so the rule engine can evaluate them directly
      const parseRules = (items: FormRule[]) =>
        (items || []).map(rule => ({
          ...rule,
          parsedScope: rule.scope ? JSON.parse(rule.scope) : null,
          parsedCondition: rule.condition ? JSON.parse(rule.condition) : null,
        }));

      setFormRules({
        fieldFormulas: parseRules(rules.fieldFormulas || []),
        formConditions: parseRules(rules.formConditions as FormRule[]),
        formValidations: parseRules(rules.formValidations as FormRule[]),
      });
    } catch (error: unknown) {
      if (error instanceof Error && (error.name === 'AbortError' || error.name === 'CanceledError')) return;
      if (!isMounted() || version !== loadVersionRef.current) return;
      console.error('Error fetching form rules:', error);
    } finally {
      if (formRulesAbortRef.current === controller) {
        formRulesAbortRef.current = null;
      }
    }
  };

  /**
   * Primary data-loading function. Fetches the full form structure for a ticket,
   * flattens it into DataGrid rows, then kicks off parallel rule fetches
   * (`getTicketTypeRules` + `getFormRulesData`). Resets Formik baseline so the
   * form is clean after load.
   */
  const getTicketFormDetails = async (ticketId: string) => {
    const version = ++loadVersionRef.current;
    setLoading(true);
    try {
      const response = await ticketDetailsApi.getTicketFormDetails(ticketId);
      // Ignore if a newer load has started or the component unmounted
      if (!isMounted() || version !== loadVersionRef.current) return;
      console.log('getTicketFormDetails response:', response);

      const manipulated = applySectionReadOnlyFromApi(response as GetTicketFormDetailsResponse);
      const rows = mapTicketFormDetailsToRows(manipulated).map((row) => {
        const section = manipulated.sections?.find((s: FormSection) => s.sectionId === row.sectionId);
        const sectionAction = String(section?.sectionAction || '').toLowerCase();
        const sectionIsReadOnly = sectionAction === 'readonly' ? true : sectionAction === 'edit' ? false : !!section?.isReadOnly;
        return { ...row, isReadOnly: sectionIsReadOnly };
      });

      setResponse(manipulated);
      setTicketsData(rows);

      // Fetch dropdown field dependencies using IDs from form details response
      if (response.ticketTypeId && response.formConfigurationId) {
        getFieldDependenciesData(response.ticketTypeId, response.formConfigurationId, version);
      }

      // Fetch form rules (field formulas, conditions, validations)
      if (response.ticketTypeId && response.formConfigurationId) {
        getFormRulesData(response.ticketTypeId, response.formConfigurationId, version);
      }

      // Re-establish Formik baseline from the freshly-loaded rows on every load.
      // This is the only place (along with save/discard/itinerary) that should overwrite Formik values.
      baselineRef.current = buildFormValuesFromRows(rows);
      formik.resetForm({ values: baselineRef.current });
    } catch (error) {
      if (!isMounted() || version !== loadVersionRef.current) return;
      console.error('Error fetching ticket form details:', error);
    } finally {
      if (isMounted() && version === loadVersionRef.current) setLoading(false);
    }
  };

  // Re-fetch form data when ticketId route param changes; abort any in-flight form-rules request on unmount
  useEffect(() => {
    if (params?.ticketId) {
      getTicketFormDetails(params?.ticketId);
    }
    return () => {
      formRulesAbortRef.current?.abort();
      formRulesAbortRef.current = null;
    };
  }, [params?.ticketId]);

  // Note: Formik is the source of truth for editable field values once the form is loaded.
  // Cell editors call formik.setFieldValue (and params.api.updateRows for grid-internal display sync) directly,
  // and structural row changes (load/save/discard/itinerary add-clone-delete) explicitly resync Formik below.
  // We intentionally do NOT mirror ticketsData -> Formik on every change here — that caused a render loop.

  const validateNumeric = (value: string) => !isNaN(Number(value));

  // ── DataGrid style factory (theme-aware) ────────────────────────────────────
  // Returns dynamic sx overrides that depend on `theme.palette` (light/dark zebra striping,
  // divider colours, validation error/warning cell indicators). Static overrides live in
  // the module-level `DATA_GRID_STYLES_LIST_VIEW` constant to avoid re-creation per render.
  const dataGridStylesListView = (theme: Theme) => ({
    '& .edited-cell': {
      backgroundColor: 'success.lightest',
    },
    '& .MuiDataGrid-row:hover .row-hover-icon': {
      opacity: 1, // Show the icon on row hover
    },
    // Row hover background
    '& .MuiDataGrid-row:hover': {
      backgroundColor: 'primary.lightest',
      '& .MuiDataGrid-cell': {
        backgroundColor: theme?.palette?.mode === 'dark' ? 'neutral.700' : 'neutral.200',
      },
    },
    // "Not configured" helper text: show "-" by default, switch to text on cell hover
    '& .not-configured-container .default-label': {
      opacity: 1,
      transition: 'opacity 0.15s ease-in-out',
    },
    '& .not-configured-container .hover-label': {
      opacity: 0,
      transition: 'opacity 0.15s ease-in-out',
    },
    '& .MuiDataGrid-cell:hover .not-configured-container .default-label': {
      opacity: 0,
    },
    '& .MuiDataGrid-cell:hover .not-configured-container .hover-label': {
      opacity: 1,
    },
    // Visually differentiate "Not configured" cells with a light grey background
    '& .MuiDataGrid-cell .not-configured-container': {
      display: 'block',
      width: '100%',
      // backgroundColor: theme?.palette?.mode === 'dark' ? 'rgb(122,46,14,0.2)' : 'error.lightest', // Old color
      backgroundColor: theme?.palette?.mode === 'dark' ? 'neutral.800' : 'neutral.100',
      borderRadius: '4px',
      padding: '2px 6px',
      boxSizing: 'border-box',
    },
    // Subtle column separators & consistent cell padding
    '& .MuiDataGrid-cell': {
      borderRight: `1px solid ${theme?.palette?.divider}`,
      borderBottom: `1px solid ${theme?.palette?.divider}`,
      borderTop: 'none',
      borderLeft: 'none',
      padding: '8px !important',
      margin: '0 !important',
      boxSizing: 'border-box !important',
      // Ensure all input components maintain consistent dimensions
      '& .MuiTextField-root, & .MuiSelect-root, & .MuiInputBase-root': {
        padding: '0 !important',
        margin: '0 !important',
        boxSizing: 'border-box !important',
      },
    },
    // No border on focus, selection, hover, or editing
    '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': {
      outline: 'none !important',
      border: 'none !important',
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
    },
    '& .MuiDataGrid-cell:hover': {
      position: 'relative',
      zIndex: 1,
      outline: 'none !important',
    },
    '& .MuiDataGrid-cell:focus-within': {
      boxShadow: 'none !important',
      outline: 'none !important',
      border: 'none !important',
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      outlineOffset: 0,
      borderRadius: 0,
      position: 'relative',
      zIndex: 2,
      padding: '8px !important',
      margin: '0 !important',
      boxSizing: 'border-box !important',
      transform: 'none !important',
    },
    '& .MuiDataGrid-cell--editing': {
      boxShadow: 'none !important',
      outline: 'none !important',
      border: 'none !important',
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      outlineOffset: 0,
      borderRadius: 0,
      position: 'relative',
      zIndex: 2,
      padding: '8px !important',
      margin: '0 !important',
      boxSizing: 'border-box !important',
      transform: 'none !important',
      '& > *': {
        borderLeft: 'none !important',
        borderRight: 'none !important',
        borderTop: 'none !important',
        borderBottom: 'none !important',
        border: 'none !important',
        padding: '0 !important',
        margin: '0 !important',
        boxSizing: 'border-box !important',
      },
    },
    '& .MuiDataGrid-cell--editable:hover': {
      outline: 'none !important',
      cursor: 'pointer',
    },
    '& .MuiDataGrid-cell.Mui-selected': {
      outline: 'none !important',
      border: 'none !important',
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
    },
    // Light column separators for clearer column boundaries
    '& .MuiDataGrid-columnSeparator': {
      display: 'block',
      visibility: 'visible',
      color: 'divider',
      opacity: 1,
    },
    // Subtle zebra striping for body rows (theme-aware for light and dark mode)
    '& .MuiDataGrid-virtualScrollerRenderZone .MuiDataGrid-row:nth-of-type(odd)': {
      backgroundColor: theme?.palette?.mode === 'dark' ? 'neutral.900' : 'neutral.50',
    },
    '& .MuiDataGrid-virtualScrollerRenderZone .MuiDataGrid-row:nth-of-type(even)': {
      backgroundColor: theme?.palette?.mode === 'dark' ? 'rgba(0, 0, 0, 0.3)' : 'background.paper',
    },
    // Remove borders from all cells including notes column - override theme styles and center vertically
    '& .MuiDataGrid-cell[data-field="comments"]': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
      display: 'flex !important',
      alignItems: 'center !important',
      '&::before, &::after': {
        border: 'none !important',
        borderLeft: 'none !important',
        borderRight: 'none !important',
      },
    },
    '& .MuiDataGrid-cell[data-field="comments"]:focus, & .MuiDataGrid-cell[data-field="comments"]:focus-within': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
    },
    '& .MuiDataGrid-cell[data-field="comments"]:hover': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
    },
    '& .MuiDataGrid-cell[data-field="comments"].MuiDataGrid-cell--editing': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
    },
    // Remove borders from TextField inside notes column and center vertically
    '& .MuiDataGrid-cell[data-field="comments"] .MuiTextField-root': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
    },
    '& .MuiDataGrid-cell[data-field="comments"] .MuiInputBase-root': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
      alignItems: 'center',
      display: 'flex',
      minHeight: 'auto !important',
      height: 'auto !important',
    },
    '& .MuiDataGrid-cell[data-field="comments"] .MuiInputBase-input': {
      padding: '0 !important',
      minHeight: 'auto !important',
      height: 'auto !important',
    },
    '& .MuiDataGrid-cell[data-field="comments"] textarea.MuiInputBase-input': {
      padding: '0 !important',
      minHeight: 'auto !important',
      height: 'auto !important',
      overflow: 'hidden',
    },
    '& .MuiDataGrid-cell[data-field="comments"] .MuiInputBase-root::before, & .MuiDataGrid-cell[data-field="comments"] .MuiInputBase-root::after': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
    },
    // Remove borders from TextField inputs inside cells only (not toolbar)
    '& .MuiDataGrid-cell .MuiOutlinedInput-root': {
      borderRadius: 4,
      '& .MuiOutlinedInput-notchedOutline': {
        borderLeft: 'none !important',
        borderRight: 'none !important',
        borderTop: 'none !important',
        borderBottom: 'none !important',
        border: 'none !important',
      },
    },
    '& .MuiDataGrid-cell .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
      borderColor: 'transparent !important',
      borderWidth: 0,
    },
    '& .MuiDataGrid-cell .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
    },
    '& .MuiDataGrid-cell .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
    },
    // Target cells containing TextFields specifically
    '& .MuiDataGrid-cell--editing .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
      borderLeft: 'none !important',
      borderRight: 'none !important',
      borderTop: 'none !important',
      borderBottom: 'none !important',
      border: 'none !important',
    },
    // Form validation error/warning cell indicators
    '& .validation-error-cell': {
      backgroundColor: theme?.palette?.mode === 'dark' ? 'rgba(211, 47, 47, 0.08)' : '#fff5f5',
      borderLeft: `3px solid ${theme?.palette?.error?.main || '#d32f2f'} !important`,
    },
    '& .validation-warning-cell': {
      backgroundColor: theme?.palette?.mode === 'dark' ? 'rgba(237, 108, 2, 0.08)' : '#fff8e1',
      borderLeft: `3px solid ${theme?.palette?.warning?.main || '#ed6c02'} !important`,
    },
    '& .row-readonly': {
      opacity: 0.6,
      backgroundColor: theme?.palette?.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
      cursor: 'default',
      '& .MuiDataGrid-cell': {
        color: theme?.palette?.text?.disabled,
      },
    },
  });

  // ── Derived state: dependency-adjusted rows, search filter & dirty-tracking ─
  // Two-layer memo pipeline: dependencyAdjustedRows (visibility + dependencies) → filteredTicketsData (search)
  const dependencyAdjustedRows = React.useMemo(() => {
    // Merge current formik edits into rows so the grid never receives stale values
    // when this memo recomputes (e.g. conditionStates changed after a rule fired).
    // Formik values are intentionally included because dropdown dependency impact
    // must react immediately when a parent dropdown value changes.
    const currentFormikValues = formikRef.current.values;
    const mergeFormikValues = (row: TicketFormRow) => {
      const fv = currentFormikValues?.[row.id];
      if (!fv) return row;
      return {
        ...row,
        value: fv.value !== undefined ? fv.value : row.value,
        optionChoice: fv.optionChoice !== undefined ? fv.optionChoice : row.optionChoice,
        comments: fv.comments !== undefined ? fv.comments : row.comments,
        media: fv.media !== undefined ? fv.media : row.media,
      };
    };

    // Filter out deleted rows and rows hidden by formCondition rules
    const visibleRows = ticketsData.filter((row) => {
      if (row.isDeleted) return false;
      if (row.formFieldId && conditionStates.get(row.formFieldId)?.hidden) return false;
      return true;
    });

    const mergedRows = visibleRows.map(mergeFormikValues);
    const dependencies = fieldDependencies?.dependencies || [];
    if (!dependencies.length) return mergedRows;

    // Clone rows before mutation so dependency filtering stays pure relative to source rows.
    const adjustedRows = mergedRows.map((row) => ({ ...row }));

    // Scope dependencies within the same section instance so repeatable sections are handled safely.
    const scopeKey = (row: TicketFormRow) => `${row?.sectionId || ''}::${row?.sectionInstanceId || ''}`;
    const groupedRows = new Map<string, TicketFormRow[]>();
    adjustedRows.forEach((row) => {
      const key = scopeKey(row);
      const group = groupedRows.get(key) || [];
      group.push(row);
      groupedRows.set(key, group);
    });

    groupedRows.forEach(group => {
      const byFormField = new Map<string, TicketFormRow>();
      group.forEach((row) => {
        if (row?.formFieldId) byFormField.set(String(row.formFieldId), row);
      });

      dependencies.forEach((dep) => {
        const parentRow = byFormField.get(String(dep?.parentFieldId));
        const childRow = byFormField.get(String(dep?.childFieldId));
        if (!parentRow || !childRow || !Array.isArray(childRow?.valueDropdownOptions)) return;

        const parentValue = parentRow?.value;
        const hasParentSelection = !(parentValue === null || parentValue === undefined || parentValue === '' || parentValue === '-');
        if (!hasParentSelection) return;

        const parentOption = (Array.isArray(parentRow?.valueDropdownOptions) ? parentRow.valueDropdownOptions : []).find((opt) => {
          const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
          return String(optVal) === String(parentValue);
        });
        const parentOptionId = parentOption?.id ? String(parentOption.id) : null;
        if (!parentOptionId) {
          childRow.valueDropdownOptions = [];
          return;
        }

        const mapping = (Array.isArray(dep?.mappings) ? dep.mappings : []).find((m: FieldDependencyMapping & Partial<FieldDependencyMappingRequest>) => {
          const mappingParent = m?.parentValue ?? m?.parentValueId;
          return String(mappingParent) === parentOptionId;
        });
        const allowedOptionIds = Array.isArray((mapping as FieldDependencyMapping & Partial<FieldDependencyMappingRequest>)?.allowedOptions)
          ? (mapping as FieldDependencyMapping & Partial<FieldDependencyMappingRequest>).allowedOptions!
          : Array.isArray(mapping?.childValueIds)
            ? mapping.childValueIds
            : [];
        const allowedSet = new Set(allowedOptionIds.map((id) => String(id)));
        // Keep option filtering ID-based; display labels are not guaranteed unique/stable.
        childRow.valueDropdownOptions = childRow.valueDropdownOptions.filter((opt) => allowedSet.has(String(opt?.id)));
      });
    });

    return adjustedRows;
  }, [ticketsData, conditionStates, fieldDependencies, dependencyVersion]);

  // Second layer: apply toolbar search filter on top of dependency-adjusted rows.
  // Search uses a narrowing priority — field name match > instance match > section match —
  // so typing a specific field name filters tightly, while a section name shows everything in it.
  const filteredTicketsData = React.useMemo(() => {
    const visibleRows = dependencyAdjustedRows;

    if (!searchValue.trim()) {
      return visibleRows;
    }

    const searchTerm = searchValue.toLowerCase().trim();
    const matchedRowIds = new Set<string>(); // field-level matches
    const matchedSectionNames = new Set<string>(); // section-level matches
    const matchedInstanceNames = new Set<string>(); // instance-level matches

    // First pass: collect matches at field, instance, and section level
    visibleRows.forEach((row) => {
      if (!Array.isArray(row.hierarchy)) return;

      const sectionLc = (row.hierarchy[0] || '').toLowerCase();
      const instanceLc = row.hierarchy.length === 3 ? (row.hierarchy[1] || '').toLowerCase() : '';
      const fieldLc =
        row.hierarchy.length === 2 ? (row.hierarchy[1] || '').toLowerCase() : row.hierarchy.length === 3 ? (row.hierarchy[2] || '').toLowerCase() : '';

      if (fieldLc && fieldLc.includes(searchTerm)) {
        matchedRowIds.add(row.id);
      }
      if (instanceLc && instanceLc.includes(searchTerm)) {
        matchedInstanceNames.add(row.hierarchy[1]);
      }
      if (sectionLc && sectionLc.includes(searchTerm)) {
        matchedSectionNames.add(row.hierarchy[0]);
      }
    });

    // Priority: field matches > instance matches > section matches
    if (matchedRowIds.size > 0) {
      // Show only matched fields (narrowest filter)
      return visibleRows.filter((row) => matchedRowIds.has(row.id)).map((row) => row);
    }

    if (matchedInstanceNames.size > 0) {
      // Show all fields within matched instances
      return visibleRows
        .filter((row) => Array.isArray(row.hierarchy) && row.hierarchy.length === 3 && matchedInstanceNames.has(row.hierarchy[1]))
        .map((row) => row);
    }

    if (matchedSectionNames.size > 0) {
      // Fallback: show all fields under matched sections
      return visibleRows.filter((row) => Array.isArray(row.hierarchy) && matchedSectionNames.has(row.hierarchy[0])).map((row) => row);
    }

    // Nothing matched
    return [] as TicketFormRow[];
  }, [dependencyAdjustedRows, searchValue]);

  useEffect(() => {
    if (!fieldDependencies?.dependencies?.length) return;
    const updates: Array<{ id: string; value: string }> = [];

    dependencyAdjustedRows.forEach((row) => {
      const currentValue = formikRef.current.values?.[row.id]?.value;
      const hasValue = !(currentValue === null || currentValue === undefined || currentValue === '' || currentValue === '-');
      if (!hasValue || !Array.isArray(row?.valueDropdownOptions) || row.valueDropdownOptions.length === 0) return;

      const isStillAllowed = row.valueDropdownOptions.some((opt) => {
        const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
        return String(optVal) === String(currentValue);
      });

      if (!isStillAllowed) {
        // Force invalid child selections out of Formik + grid state to keep save payload consistent.
        updates.push({ id: row.id, value: '' });
      }
    });

    if (updates.length === 0) return;
    updates.forEach(u => formikRef.current.setFieldValue(`${u.id}.value`, '', false));
    try {
      gridApiRef.current?.updateRows(updates);
    } catch {
      // Grid may not be mounted yet; Formik remains source of truth.
    }
  }, [dependencyAdjustedRows, fieldDependencies]);

  // Calculate completed child counts based on filtered data
  const completedTicketsCount = React.useMemo(() => {
    return calculateCompletedCounts(filteredTicketsData);
  }, [filteredTicketsData]);

  // Section names where every leaf row is read-only (used to dim group rows)
  const readOnlySections = React.useMemo(() => {
    const sections = new Map<string, boolean>();
    filteredTicketsData.forEach((row) => {
      const section = row.hierarchy?.[0];
      if (!section) return;
      if (sections.get(section) === false) return;
      sections.set(section, row.isReadOnly === true);
    });
    return new Set([...sections].filter(([, isRO]) => isRO).map(([name]) => name));
  }, [filteredTicketsData]);

  // Check if there are any deleted rows
  const hasDeletedRows = React.useMemo(() => {
    return ticketsData.some((row) => row.isDeleted === true);
  }, [ticketsData]);

  // Track previous hasChanges value to avoid unnecessary context calls
  const prevHasChangesRef = useRef<boolean>(false);

  // Sync unsaved changes state with formik dirty state and deleted rows
  // Only call setHasUnsavedChanges when the computed value actually changes
  useEffect(() => {
    const hasChanges = formik.dirty || hasDeletedRows;
    if (prevHasChangesRef.current !== hasChanges) {
      prevHasChangesRef.current = hasChanges;
      setHasUnsavedChanges(hasChanges);
    }
  }, [formik.dirty, hasDeletedRows, setHasUnsavedChanges]);

  // ── Save / discard handlers (registered with the unsaved-changes context) ───

  /**
   * Persists all dirty field changes via PUT /tickets/{ticketId}/form-data.
   * Guards: blocks if any validation rule fired an 'error'. After a successful save,
   * re-fetches the full form to pick up server-side computed fields and resets Formik baseline.
   */
  const handleSaveFormData = useCallback(async () => {
    // Block save if form validations have errors
    const currentValidations = validationResultsRef.current;
    for (const messages of currentValidations.values()) {
      if (messages.some(m => m.type === 'error')) {
        const allErrors = [...currentValidations.values()]
          .flat()
          .filter(m => m.type === 'error')
          .map(m => m.message);
        showSnackbar('error', allErrors.join('; ') || 'Please fix validation errors before saving');
        return;
      }
    }
    // Bump load id so a stale refresh from a prior load won't clobber the post-save state
    const version = ++loadVersionRef.current;
    const formikValues = formikRef.current.values;
    try {
      setIsSaving(true);
      // Merge current Formik values back into rows so we send latest edits
      const mergedRows = (ticketsData || []).map((r) => {
        const fv = formikValues?.[r.id] || {};
        return {
          ...r,
          value: fv.value !== undefined ? fv.value : r.value,
          optionChoice: fv.optionChoice !== undefined ? fv.optionChoice : r.optionChoice,
          comments: fv.comments !== undefined ? fv.comments : r.comments,
          media: Array.isArray(fv.media) ? fv.media : r.media,
          // Preserve originalMedia for comparison
          originalMedia: r.originalMedia || r.media || [],
        };
      });

      const dirtyRowIds = new Set<string>();
      (mergedRows || []).forEach((row) => {
        const rowId = String(row?.id ?? '');
        if (!rowId) return;
        const baseline = baselineRef.current[rowId] || ({} as Partial<TicketFormFieldValue>);
        const current = formikValues?.[rowId] || {};

        const mediaChanged =
          JSON.stringify(Array.isArray(current.media) ? current.media : []) !== JSON.stringify(Array.isArray(baseline.media) ? baseline.media : []);
        const valueChanged = (current.value ?? null) !== (baseline.value ?? null);
        const optionChoiceChanged = (current.optionChoice ?? null) !== (baseline.optionChoice ?? null);
        const commentsChanged = (current.comments ?? null) !== (baseline.comments ?? null);
        const deletedChanged = row?.isDeleted === true;

        if (mediaChanged || valueChanged || optionChoiceChanged || commentsChanged || deletedChanged) {
          dirtyRowIds.add(rowId);
        }
      });

      const req = buildUpdateRequestFromRows(mergedRows, params?.ticketId, dirtyRowIds);
      const res = await ticketDetailsApi.updateTicketFormData(params?.ticketId, req);
      if (!isMounted() || version !== loadVersionRef.current) return;
      showSnackbar('success', res.message || 'Form data saved');
      // Refresh latest details from backend
      if (params?.ticketId) {
        const response = await ticketDetailsApi.getTicketFormDetails(params.ticketId);
        if (!isMounted() || version !== loadVersionRef.current) return;
        const manipulated = applySectionReadOnlyFromApi(response as GetTicketFormDetailsResponse);
        const rows = mapTicketFormDetailsToRows(manipulated).map((row) => {
          const section = manipulated.sections?.find((s: FormSection) => s.sectionId === row.sectionId);
          const sectionAction = String(section?.sectionAction || '').toLowerCase();
          const sectionIsReadOnly = sectionAction === 'readonly' ? true : sectionAction === 'edit' ? false : !!section?.isReadOnly;
          return { ...row, isReadOnly: sectionIsReadOnly };
        });
        setResponse(manipulated);
        // Update baseline from fresh data BEFORE updating ticketsData
        const freshBaseline = buildFormValuesFromRows(rows);
        baselineRef.current = freshBaseline;
        setTicketsData(rows);
        // Reset formik so form is pristine after save
        formikRef.current.resetForm({ values: freshBaseline });
      } else {
        // If no refresh, reset baseline from current formik values
        baselineRef.current = formikRef.current.values;
        formikRef.current.resetForm({ values: baselineRef.current });
      }
    } catch (e: unknown) {
      if (!isMounted() || version !== loadVersionRef.current) return;
      console.error(e);
      const errorObj = e as HttpErrorResponse;
      const statusCode = errorObj?.status ?? errorObj?.response?.status ?? errorObj?.statusCode;
      const backendMessage =
        errorObj?.error?.message ||
        errorObj?.error?.error ||
        errorObj?.response?.data?.message ||
        errorObj?.response?.data?.error ||
        errorObj?.data?.message ||
        errorObj?.data?.error ||
        errorObj?.message ||
        (typeof e === 'string' ? e : null);

      if (statusCode === 400 && backendMessage) {
        showSnackbar('error', backendMessage);
      } else {
        showSnackbar('error', backendMessage || 'Failed to save form data');
      }
      throw e; // Re-throw so saveAndNavigate knows it failed
    } finally {
      if (isMounted() && version === loadVersionRef.current) setIsSaving(false);
    }
  }, [ticketsData, params?.ticketId, showSnackbar, isMounted]);

  /** Resets Formik to last-saved baseline and re-fetches form data from the server */
  const handleDiscardChanges = useCallback(() => {
    // Reset formik to baseline values
    formikRef.current.resetForm({ values: baselineRef.current });
    // Reload data from last saved state by re-fetching
    if (params?.ticketId) {
      getTicketFormDetails(params.ticketId);
    }
    setShowDiscardDialog(false);
    showSnackbar('success', 'Changes discarded');
  }, [params?.ticketId, showSnackbar]);

  // Register handlers with the unsaved changes context
  useEffect(() => {
    registerSaveHandler(handleSaveFormData);
    registerDiscardHandler(handleDiscardChanges);
  }, [registerSaveHandler, registerDiscardHandler, handleSaveFormData, handleDiscardChanges]);

  // ── Media drawer: file upload handlers ──────────────────────────────────────
  const handleFilesDrop = useCallback(async (newFiles: File[]): Promise<void> => {
    setFiles(prevFiles => [...prevFiles, ...newFiles]);
    setIsUploading(true);
    setUploadFileStatus(false);
    try {
      const uploads = await Promise.all(
        newFiles.map(async (file) => {
          try {
            const res = await storageApi.uploadFile(file);
            return res || null;
          } catch (_) {
            console.error('Error uploading file:', _, file?.name);
            return null;
          }
        })
      );
      const successful = uploads.filter(u => u !== null && u !== undefined);
      if (successful.length > 0) {
        const mapped: TicketFormMediaItem[] = successful.map(u => ({
          objectName: u.objectName,
          fileName: u.fileName,
          objectPath: u.objectPath,
          fileUrl: u.objectPath || '',
          contentType: u.contentType,
          fileSizeBytes: u.fileSizeBytes,
          mediaFileId: null,
          description: '',
        }));
        setUploadedMediaUrls(prev => [...prev, ...mapped]);
        setUploadFileStatus(true);
      } else {
        // If none uploaded successfully, disable Save again
        setUploadFileStatus(false);
      }
    } catch (_) {
      console.error('Error uploading files:', _);
      setUploadFileStatus(false);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles(prevFiles => {
      const remaining = prevFiles.filter(_file => _file.path !== file.path);
      // If no files left, disable the Add button
      if (remaining.length === 0) {
        setUploadFileStatus(false);
      }
      return remaining;
    });
    // Also remove from uploadedMediaUrls if it exists there
    setUploadedMediaUrls(prev => prev.filter(u => u.fileName !== file.name));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const handleClose = () => {
    setOpenMediaDrawer(false);
    setAnchorEl(null);
    setAnchorProjectBtn(null);
  };

  // light gallery
  const lightGallery = useRef<unknown>(null);
  const [dynamicEl, setDynamicEl] = useState<Array<{ src: string; thumb: string }>>([]);

  // Helper function to check if a file is an image
  // ── Media classification, download, & LightGallery wiring ───────────────────
  const isImageFile = useCallback((item: TicketFormMediaItem | string): boolean => {
    if (typeof item !== 'string') {
      if (item?.contentType) {
        return item.contentType.startsWith('image/');
      }
    }

    const fileName = typeof item !== 'string' ? (item?.fileName || item?.objectName || '') : item;
    if (!fileName) return false;

    const extension = fileName.split('.').pop()?.toLowerCase() || '';
    const imageExtensions = [
      'jpg',
      'jpeg',
      'png',
      'gif',
      'webp',
      'svg',
      'bmp',
      'ico',
      'heic',
      'heif',
      'avif',
      'tiff',
      'tif',
      'raw',
      'arw',
      'cr2',
      'nef',
      'orf',
      'rw2',
      'sr2',
      'srw',
      'webp',
      'jfif',
      'jpe',
      'jif',
      'jfi',
    ];
    return imageExtensions.includes(extension);
  }, []);

  // Helper function to get file extension
  const getFileExtension = useCallback((item: TicketFormMediaItem | string): string => {
    const fileName = typeof item !== 'string' ? (item?.fileName || item?.objectName || '') : item;
    if (!fileName) return '';
    return fileName.split('.').pop()?.toLowerCase() || '';
  }, []);

  // Function to update dynamicEl based on row.media - only include images for lightGallery
  const updateDynamicEl = useCallback(
    (media: TicketFormMediaItem[]) => {
      const imageItems = (Array.isArray(media) ? media : []).filter((item) => isImageFile(item));

      const updatedDynamicEl = imageItems
        .map((item) => {
          // Extract URL string from item (handle both string URLs and storage API objects)
          let url = '';
          if (typeof item === 'string') {
            url = item;
          } else if (item && typeof item === 'object') {
            // Storage API response object - prefer objectPath, fallback to fileUrl or objectName
            url = item.objectName || '';
          }
          // Use proxy URL for authentication
          const proxyUrl = url ? getProxyImageUrlFromParts(`/api/v1/storage/${url}`) : '';
          return { src: proxyUrl, thumb: proxyUrl };
        })
        .filter((item) => item.src && item.src.trim() !== '');
      setDynamicEl(updatedDynamicEl);
    },
    [isImageFile]
  );

  // Function to download a file
  const downloadFile = useCallback(async (item: TicketFormMediaItem) => {
    if (!item?.objectName) {
      console.error('No URL available for download');
      return;
    }

    try {
      // storageApi.downloadFile returns a data URL string (base64 encoded)
      const dataUrl = await storageApi.downloadFile(item.objectName);
      const fileName = item.fileName || item.objectName || 'download';
      await downloadFileFromDataUrl(dataUrl, fileName);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  }, []);

  const onInit = useCallback((detail: { instance: unknown }) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);

  /**
   * Extracted onChange handler for value updates
   * Memoized to prevent recreation on every render
   *
   * Performance optimization:
   * - Only update DataGrid API for immediate UI feedback (fastest)
   * - Update formik WITHOUT validation (false) to prevent validation on every keystroke
   * - Skip setTicketsData as DataGrid API handles the display
   */
  // ── Cell value change handlers (sync grid + Formik; never touch ticketsData) ──
  const handleValueChange = useCallback((rowId: GridRowId, newValue: string | Date | null, api: GridApiCommunity) => {
    // Update the row data in DataGrid (immediate UI update)
    api.updateRows([{ id: rowId, value: newValue }]);
    const row = api.getRow(rowId);
    if (row?.dataTypeId === DataTypeEnum.Dropdown) {
      setDependencyVersion(v => v + 1);
    }
    // Update formik WITHOUT triggering validation (false = skip validation)
    formikRef.current.setFieldValue(`${rowId}.value`, newValue, false);
  }, []);

  /**
   * Extracted onChange handler for datetime updates (includes time field)
   * Memoized to prevent recreation on every render
   *
   * Performance optimization: Same as handleValueChange
   */
  const handleDateTimeChange = useCallback((rowId: GridRowId, newValue: Date | null, api: GridApiCommunity) => {
    if (!newValue) return;
    // Extract and format the time
    const timeString = newValue.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    // Update the row data in DataGrid (immediate UI update)
    api.updateRows([{ id: rowId, value: newValue, time: timeString }]);
    // Update formik WITHOUT triggering validation
    formikRef.current.setFieldValue(`${rowId}.value`, newValue, false);
    formikRef.current.setFieldValue(`${rowId}.time`, timeString, false);
  }, []);

  /**
   * Helper to compute placeholder text
   */
  const getPlaceholder = useCallback((value: string | Date | null, isMandatory: boolean): string => {
    const isEmpty = value === '-' || value === '' || value === null || value === undefined;
    if (isEmpty && !isMandatory) return 'Select Value';
    if (isEmpty && isMandatory) return 'Select Value *';
    return '';
  }, []);

  /**
   * Memoized renderEditCell function
   * Uses optimized cell components with local state for instant keystroke feedback
   */
  // ── Cell renderers (renderEditCell mounts inputs only in edit mode; renderCell for display) ──
  const renderEditCell = useCallback(
    (params: GridRenderEditCellParams) => {
      // Only render input fields for leaf nodes (fields), not for section/instance grouping rows
      const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);
      if (!isLeaf || params?.row?.isReadOnly === true) {
        return null; // Return null for section/instance rows
      }
      // Formula-computed fields are not directly editable
      if (formulaResultsRef.current.has(params.row.formFieldId)) return null;

      const dataTypeId = params?.row?.dataTypeId;
      if (loading) {
        return <Skeleton width={130} />;
      }

      // Get the current row to ensure we have the latest value
      const currentRow = params.api.getRow(params.id);
      const currentValue = currentRow?.[params.field] ?? params.value;
      const condState = conditionStatesRef.current.get(params.row.formFieldId);
      const isMandatory = params.row.valueMandatory === true || condState?.required === true;

      switch (dataTypeId) {
        case DataTypeEnum.Text: {
          const textValue =
            (currentValue === '-' || currentValue === '' || currentValue === null || currentValue === undefined) && !isMandatory ? '' : currentValue || '';
          return (
            <OptimizedTextField
              initialValue={textValue}
              placeholder={getPlaceholder(currentValue, isMandatory)}
              rowId={params.id}
              api={params.api}
              onValueChange={handleValueChange}
            />
          );
        }

        case DataTypeEnum.Dropdown:
          return (
            <OptimizedSelect
              initialValue={currentValue || ''}
              options={Array.isArray(params?.row?.valueDropdownOptions) ? params.row.valueDropdownOptions : []}
              rowId={params.id}
              api={params.api}
              onValueChange={handleValueChange}
            />
          );

        case DataTypeEnum.Date:
          return (
            <DatePicker
              value={currentValue ? new Date(currentValue) : null}
              onChange={(newValue: Date | null) => {
                if (newValue) {
                  handleValueChange(params.id, newValue, params.api);
                }
              }}
              slots={{ textField: TextField }} // Use slots instead of renderInput
              slotProps={{
                textField: {
                  variant: 'standard',
                  fullWidth: true,
                  placeholder: getPlaceholder(currentValue, isMandatory),
                  sx: textFieldSx,
                },
              }}
            />
          );

        case DataTypeEnum.DateTime:
          return (
            <DateTimePicker
              value={currentValue ? new Date(currentValue) : null}
              onChange={(newValue: Date | null) => handleDateTimeChange(params.id, newValue, params.api)}
              slots={{ textField: TextField }}
              slotProps={{
                textField: {
                  variant: 'standard',
                  fullWidth: true,
                  placeholder: getPlaceholder(currentValue, isMandatory),
                  sx: textFieldSx,
                },
              }}
            />
          );

        case DataTypeEnum.Decimal:
          return (
            <OptimizedTextField
              initialValue={currentValue || ''}
              placeholder={getPlaceholder(currentValue, isMandatory)}
              rowId={params.id}
              api={params.api}
              onValueChange={handleValueChange}
              type='number'
              inputProps={{ step: '0.01' }}
            />
          );

        default:
          return (
            <OptimizedTextField
              initialValue={currentValue || ''}
              placeholder={getPlaceholder(currentValue, isMandatory)}
              rowId={params.id}
              api={params.api}
              onValueChange={handleValueChange}
            />
          );
      }
    },
    [loading, handleValueChange, handleDateTimeChange, getPlaceholder]
  );

  /**
   * Helper to get display value for renderCell
   */
  const getDisplayValue = useCallback((value: string | Date | null, row: TicketFormRow): string => {
    const isEmpty = value === '-' || value === '' || value === null || value === undefined;

    if (isEmpty && row.valueMandatory === false) return 'Select Value';
    if (isEmpty && row.valueMandatory === true) return 'Select Value *';

    // Date formatting
    if (row.dataTypeId === DataTypeEnum.Date) {
      if (isEmpty) return '';
      return formatLastModifiedDate(value).split(' - ')[0];
    }

    // DateTime formatting
    if (row.dataTypeId === DataTypeEnum.DateTime) {
      if (isEmpty) return '';
      return formatLastModifiedDate(value);
    }

    return value instanceof Date ? value.toISOString() : value || '';
  }, []);

  /**
   * Memoized renderCell function for display mode
   */
  const renderCell = useCallback(
    (params: GridRenderCellParams) => {
      // Only render content for leaf nodes (fields), not for section/instance grouping rows
      const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);

      // For value field, return null for non-leaf nodes (sections/instances)
      if (params.field === 'value' && !isLeaf) {
        return null;
      }

      if (params.field === 'value' && !params?.row?.hasValueConfig) {
        if (!isLeaf) return null;
        return (
          <Tooltip title='Not configured'>
            <Typography variant='body2' color='text.secondary' sx={{ fontStyle: 'italic' }}>
              Not configured
            </Typography>
          </Tooltip>
        );
      }

      // For "Assignee Dropdown" case
      if (params.row.fieldType === 'Assignee Dropdown' && params.value) {
        return (
          <Stack direction='row' alignItems='center' spacing={1}>
            <Avatar
              sx={{
                width: 24,
                height: 24,
                backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#F9EBB2',
              }}
            >
              {generateAvatarInitials(params.value)}
            </Avatar>
            <Typography variant='body2' sx={{ fontWeight: 500 }}>
              {params.value}
            </Typography>
          </Stack>
        );
      }

      if (loading) {
        return <Skeleton width={130} />;
      }

      const isEmpty = params.value === '-' || params.value === '' || params.value === null || params.value === undefined;
      const condState = conditionStatesRef.current.get(params.row.formFieldId);
      const isMandatory = params.row.valueMandatory === true || condState?.required === true;

      // Compute color
      let textColor = 'text.primary';
      if (isEmpty && !isMandatory) textColor = 'text.secondary';
      else if (isEmpty && isMandatory && isMilestoneView) textColor = 'error.main';

      // Validation overrides: error → red, warning → amber
      const fieldValidations = validationResultsRef.current.get(params.row.formFieldId);
      const hasValidationError = fieldValidations?.some(v => v.type === 'error');
      const hasValidationWarning = !hasValidationError && fieldValidations?.some(v => v.type === 'warning');
      if (hasValidationError) textColor = 'error.main';
      else if (hasValidationWarning) textColor = 'warning.main';

      // Formula-computed fields: show error placeholder or auto-calculated indicator
      const formulaResult = formulaResultsRef.current.get(params.row.formFieldId);
      if (formulaResult?.error) {
        return (
          <Tooltip title={formulaResult.error} arrow>
            <Typography variant='body2' color='text.disabled' sx={{ fontStyle: 'italic' }}>
              —
            </Typography>
          </Tooltip>
        );
      }

      // Compute fontWeight
      let fontWeight = 500;
      if (isEmpty) fontWeight = isMilestoneView ? 600 : 300;

      const displayElement = (
        <Typography variant='body2' color={textColor} sx={{ fontWeight }}>
          {getDisplayValue(params.value, params.row)}
        </Typography>
      );

      // Wrap with validation tooltip when messages exist
      const validationMessage = fieldValidations?.map(v => v.message).join(', ');
      if (validationMessage) {
        return (
          <Tooltip title={validationMessage} arrow>
            {displayElement}
          </Tooltip>
        );
      }

      if (formulaResult) {
        return (
          <Tooltip title='Auto-calculated' arrow>
            {displayElement}
          </Tooltip>
        );
      }

      return displayElement;
    },
    [loading, isMilestoneView, avatarBackgroundColors, getDisplayValue]
  );

  // Itinerary functionality

  // Add a new itinerary by cloning the first instance under the given section
  // ── Itinerary management (add / clone / delete repeatable section instances) ──
  const addNewItinerary = useCallback(
    (sectionLabel: string) => {
      // Gather all rows for this section by label
      const sectionRows = ticketsData.filter((r) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[0] === sectionLabel);
      if (sectionRows.length === 0) return;

      // Determine the source (first) instance label in order of appearance
      const existingInstanceOrder: string[] = [];
      sectionRows.forEach((r) => {
        const inst = r.hierarchy[1];
        if (inst && !existingInstanceOrder.includes(inst)) existingInstanceOrder.push(inst);
      });
      const sourceInstanceLabel = existingInstanceOrder[0];
      if (!sourceInstanceLabel) return;

      // Determine a unique new instance label
      let idx = existingInstanceOrder.length;
      let newInstanceLabel = `${sectionRows[0].hierarchy[0]} ${idx}`;
      while (existingInstanceOrder.includes(newInstanceLabel)) {
        idx += 1;
        newInstanceLabel = `${sectionRows[0].hierarchy[0]} ${idx}`;
      }

      // Rows to clone
      const sourceRows = sectionRows.filter((r) => r.hierarchy[1] === sourceInstanceLabel);
      // Generate a brand new backend instanceId for this new instance
      const newInstanceId = uuidv7();
      // Create cleared clones (no values/comments/media/option)
      const clonedRows = sourceRows.map((row) => ({
        ...row,
        id: uuidv7(),
        hierarchy: [sectionLabel, newInstanceLabel, row.hierarchy[2]],
        instanceIdOriginal: newInstanceId,
        fieldResponseId: null, // Generate new fieldResponseId when saving (new instance, new response)
        // formFieldId remains the same (same form field definition)
        value: '',
        optionChoice: '-',
        comments: '',
        media: [],
        originalMedia: [], // New instance has no original media
        imageCount: 0,
        documentCount: 0,
        audioCount: 0,
        responseState: ResponseState.NotStarted,
      }));

      // Append new cleared rows without resetting existing unsaved changes
      setTicketsData(prev => [...prev, ...clonedRows]);

      // Update itineraries helper state for UI consumers
      setItineraries(prev => [...prev, { id: uuidv7(), hierarchy: [newInstanceLabel], children: clonedRows }]);

      setDynamicItineraries(prev => [...prev, newInstanceLabel]);

      // Preserve existing unsaved changes and add empty entries for new rows
      try {
        const currentValues: TicketFormValues = { ...formikRef.current.values };
        clonedRows.forEach((cr) => {
          currentValues[cr.id] = { value: '', optionChoice: '-', comments: '', media: [] };
        });
        formikRef.current.setValues(currentValues, false);
      } catch (_) {}

      showSnackbar('success', `${newInstanceLabel} added successfully.`);
    },
    [ticketsData, showSnackbar]
  );

  // Function to handle instance cloning
  // Clone an existing itinerary (instance) identified by its instance label (groupingKey)
  const cloneItinerary = useCallback(
    (groupingKey: string) => {
      // Find rows for this instance
      const instanceRows = ticketsData.filter((r) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[1] === groupingKey);
      if (instanceRows.length === 0) return;
      const sectionLabel = instanceRows[0].hierarchy[0];

      // Find all existing copies to determine the next index.
      // Strip any trailing " - Copy" or " - Copy N" so we can search siblings sharing the same base.
      const baseName = groupingKey.replace(/\s*-\s*Copy(\s+\d+)?$/, '');
      // Escape regex metacharacters so user-supplied instance names can be matched literally.
      const escapedBaseName = baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Matches "Base - Copy" (treated as index 1) or "Base - Copy N" (index N) — captured group 2 is N when present.
      const copyPattern = new RegExp(`^${escapedBaseName}\\s*-\\s*Copy(\\s+(\\d+))?$`);

      // Get all instance labels in the same section
      const allInstanceLabels = new Set(
        ticketsData
          .filter((r) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[0] === sectionLabel)
          .map((r) => r.hierarchy[1])
      );

      // Find the highest copy index
      let maxIndex = 0;
      allInstanceLabels.forEach((label: string) => {
        const match = label.match(copyPattern);
        if (match) {
          // If it's "BaseName - Copy" (no number), it's index 1
          // If it's "BaseName - Copy 2", it's index 2, etc.
          const index = match[2] ? parseInt(match[2], 10) : 1;
          maxIndex = Math.max(maxIndex, index);
        }
      });

      // Determine the new instance label
      const nextIndex = maxIndex + 1;
      const newInstanceLabel = nextIndex === 1 ? `${baseName} - Copy` : `${baseName} - Copy ${nextIndex}`;

      // Generate a brand new backend instanceId for this cloned instance
      const newInstanceId = uuidv7();
      const formikValues = formikRef.current.values;
      const clonedRows = instanceRows.map((row) => {
        // Get the latest media from formik values if available, otherwise from row
        const formikMedia = formikValues?.[row.id]?.media;
        const currentMedia = Array.isArray(formikMedia) ? formikMedia : Array.isArray(row.media) ? row.media : [];
        const currentOriginalMedia = Array.isArray(row.originalMedia) ? row.originalMedia : currentMedia;

        return {
          ...row,
          id: uuidv7(),
          hierarchy: [sectionLabel, newInstanceLabel, row.hierarchy[2]],
          instanceIdOriginal: newInstanceId,
          fieldResponseId: null, // Generate new fieldResponseId when saving
          // Copy values from source instance - get from formik if available, otherwise from row
          value: formikValues?.[row.id]?.value ?? row.value ?? '',
          optionChoice: formikValues?.[row.id]?.optionChoice ?? row.optionChoice ?? '-',
          comments: formikValues?.[row.id]?.comments ?? row.comments ?? '',
          // Deep copy media objects and set mediaFileId to null for new cloned media
          media: currentMedia.map((m) => ({ ...m, mediaFileId: null })), // New media items get new mediaFileId on save
          imageCount: currentMedia.length,
          documentCount: row.documentCount || 0,
          audioCount: row.audioCount || 0,
          responseState: row.responseState || ResponseState.NotStarted,
          // Copy originalMedia as well, also set mediaFileId to null
          originalMedia: currentOriginalMedia.map((m) => ({ ...m, mediaFileId: null })), // New media items get new mediaFileId on save
        };
      });

      // Append new cleared rows without resetting existing unsaved changes
      setTicketsData(prev => [...prev, ...clonedRows]);
      setItineraries(prev => [...prev, { id: uuidv7(), hierarchy: [newInstanceLabel], children: clonedRows }]);

      // Preserve existing unsaved changes and add entries for new rows with copied values
      try {
        const currentValues: TicketFormValues = { ...formikValues };
        clonedRows.forEach((clonedRow) => {
          // Copy values from the cloned row (media is already deep copied in clonedRows with mediaFileId: null)
          currentValues[clonedRow.id] = {
            value: clonedRow.value || '',
            optionChoice: clonedRow.optionChoice || '-',
            comments: clonedRow.comments || '',
            media: clonedRow.media.map((m) => ({ ...m, mediaFileId: null })), // Deep copy media objects with mediaFileId: null
          };
        });
        formikRef.current.setValues(currentValues, false);
      } catch (_) {
        console.error('Error cloning itinerary', _);
      }
    },
    [ticketsData]
  );

  // Function to delete instance
  // Delete an existing itinerary (instance) by its instance label
  const deleteItinerary = useCallback((groupingKey: string) => {
    // Mark rows as deleted instead of removing them
    setTicketsData(prev =>
      prev.map((row) => {
        if (Array.isArray(row.hierarchy) && row.hierarchy.length === 3 && row.hierarchy[1] === groupingKey) {
          return { ...row, isDeleted: true };
        }
        return row;
      })
    );
    setItineraries(prev => prev.filter(it => it.hierarchy[0] !== groupingKey));
    setDynamicItineraries(prev => prev.filter(k => k !== groupingKey));
  }, []);

  /** Applies itinerary edits (from CustomGridTreeDataGroupingCell) back into ticketsData rows */
  const handleSaveCallback = useCallback((updatedItineraries: Array<{ children: TicketFormRow[] }>) => {
    setTicketsData(prevData =>
      prevData.map(itinerary => {
        // Check if there’s a matching updated itinerary containing a child with the same ID as `itinerary`
        const updatedItinerary = updatedItineraries.find(updated => updated.children.some((child) => child.id === itinerary.id));
        if (updatedItinerary) {
          // Find the updated child that matches the current itinerary item
          const updatedChild = updatedItinerary.children.find((child) => child.id === itinerary.id);
          // Replace the itinerary item with the updated child if a match is found
          return updatedChild ? updatedChild : itinerary;
        }

        // If no match is found, return the original itinerary item
        return itinerary;
      })
    );
  }, []);

  useEffect(() => {
    const updatedDynamicItineraries = itineraries.map(itinerary => itinerary.hierarchy[0]);
    setDynamicItineraries(updatedDynamicItineraries);
  }, [itineraries]);

  // Unified grouping column definition — memoised so DataGrid doesn't rebuild columns on every render
  // ── Memoised DataGrid column definitions ────────────────────────────────────
  // Memoisation matters: a new columns array reference forces MUI X to rebuild its
  // internal column model on every render, which is the most expensive grid op.
  const groupingColDefUnified = useMemo<DataGridPremiumProps['groupingColDef']>(
    () => ({
      headerName: 'Task',
      minWidth: 750,
      flex: 0.3,
      renderCell: params => (
        <CustomGridTreeDataGroupingCell
          {...params}
          isTreeWithQuestions={true}
          isCommentSwitch={isCommentSwitch}
          isNotesSwitch={isNotesSwitch}
          // Itinerary support: true only for section-level rows with 3-level children
          isItinerary={isSectionItinerary(params, ticketsData)}
          itineraries={itineraries}
          addNewItinerary={() => addNewItinerary(params?.formattedValue as string)}
          cloneItinerary={cloneItinerary}
          deleteItinerary={deleteItinerary}
          dynamicItineraries={dynamicItineraries}
          setItineraries={setItineraries}
          handleSaveCallback={handleSaveCallback}
          setCurrentQuestionIndex={setCurrentQuestionIndex}
          onFieldRowClick={(rowData: TicketFormRow, tabIndex?: number) => {
            setSelectedFieldRow(rowData);
            setTabValue(tabIndex !== undefined ? tabIndex : 0);
            TaskDetailsDialog.handleOpen();
          }}
          setTabValue={setTabValue}
          setDrawerOpen={setOpenMediaDrawer}
          onOpenMediaDrawer={(rowId: string) => {
            setMediaEditRowId(rowId);
            setOpenMediaDrawer(true);
          }}
          TaskDetailsDialog={TaskDetailsDialog}
          fontWeight1={500}
          completedCountsArray={completedTicketsCount}
          isCommentsShow={true}
          lightGallery={lightGallery}
          updateDynamicEl={updateDynamicEl}
          getProxyImageUrlFromParts={getProxyImageUrlFromParts}
          downloadFile={downloadFile}
          isImageFile={isImageFile}
          getFileExtension={getFileExtension}
          onSaveNote={(rowId: string, note: string) => {
            setTicketsData(prev => prev.map((r) => (String(r.id) === String(rowId) ? { ...r, comments: note } : r)));
            formikRef.current.setFieldValue(`${rowId}.comments`, note, false);
          }}
        />
      ),
    }),
    [
      isCommentSwitch,
      isNotesSwitch,
      ticketsData,
      itineraries,
      addNewItinerary,
      cloneItinerary,
      deleteItinerary,
      dynamicItineraries,
      handleSaveCallback,
      completedTicketsCount,
      updateDynamicEl,
      downloadFile,
      isImageFile,
      getFileExtension,
      TaskDetailsDialog,
    ]
  );

  // Unified bulk update columns — memoised so DataGrid doesn't rebuild columns on every render
  const BulkUpdateColumns = useMemo<GridColDef[]>(
    () => [
      {
        field: 'value',
        headerName: 'Value',
        minWidth: 230,
        flex: 0.2,
        display: 'flex',
        editable: true,
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  VALUE
                </Typography>
              )}
            </>
          );
        },

        renderEditCell: renderEditCell,
        renderCell: renderCell, // Display mode uses lightweight Typography; editor mounts only when cell enters edit mode
      },
      {
        field: 'optionChoice',
        headerName: 'Option Choice',
        minWidth: 150,
        flex: 0.2,
        display: 'flex',
        editable: true,
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  OPTION CHOICE
                </Typography>
              )}
            </>
          );
        },
        renderEditCell: params => {
          const currentRow = params.api.getRow(params.id);
          const currentValue = currentRow?.[params.field] ?? params.value;
          return (
            <Select
              value={currentValue}
              onChange={e => {
                const newValue = e.target.value;
                // Grid-internal row update (cheap, no React state churn) so display reflects the new value
                params.api.updateRows([{ id: params.id, optionChoice: newValue }]);
                // Formik is the source of truth for dirty-state and save payload
                formikRef.current.setFieldValue(`${params.id}.optionChoice`, newValue, true);
              }}
              fullWidth
              autoFocus
              onMouseDown={e => e.stopPropagation()}
              onClick={e => e.stopPropagation()}
              onClose={e => e.stopPropagation()}
              sx={selectSx}
              MenuProps={selectMenuProps}
            >
              <MenuItem value=''>-</MenuItem>
              {(Array.isArray(params?.row?.optionChoiceOptions) ? (params.row.optionChoiceOptions as TicketFormDropdownOption[]) : []).map((opt) => {
                const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
                const optLabel = opt?.optionValue ?? opt?.displayText ?? opt?.value;
                return (
                  <MenuItem key={opt.id || optVal} value={optVal}>
                    {optLabel}
                  </MenuItem>
                );
              })}
            </Select>
          );
        },
        renderCell: params => {
          const currentRow = params.api.getRow(params.id);
          const currentValue = currentRow?.[params.field] ?? params.value;
          return (
            <>
              {!params?.row?.hasOptionChoice ? (
                Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3) ? (
                  <Tooltip title='Not configured'>
                    <Typography variant='body2' color='text.secondary' className='not-configured-container' sx={{ fontStyle: 'italic' }}>
                      {/* <span className='default-label'>-</span> */}
                      <span className='hover-label'>Not configured</span>
                    </Typography>
                  </Tooltip>
                ) : null
              ) : (
                <Select
                  value={currentValue}
                  onChange={e => {
                    const newValue = e.target.value;
                    // Grid-internal row update (cheap, no React state churn) so display reflects the new value
                    params.api.updateRows([{ id: params.id, optionChoice: newValue }]);
                    // Formik is the source of truth for dirty-state and save payload
                    formikRef.current.setFieldValue(`${params.id}.optionChoice`, newValue, true);
                  }}
                  fullWidth
                  disabled={params?.row?.isReadOnly === true || !!conditionStatesRef.current.get(params.row.formFieldId)?.readOnly}
                  onMouseDown={e => e.stopPropagation()}
                  onClick={e => e.stopPropagation()}
                  onClose={e => e.stopPropagation()}
                  sx={optionChoiceDisplaySelectSx}
                  MenuProps={selectMenuProps}
                >
                  <MenuItem value=''>-</MenuItem>
                  {(Array.isArray(params?.row?.optionChoiceOptions) ? (params.row.optionChoiceOptions as TicketFormDropdownOption[]) : []).map((opt) => {
                    const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
                    const optLabel = opt?.optionValue ?? opt?.displayText ?? opt?.value;
                    return (
                      <MenuItem key={opt.id || optVal} value={optVal}>
                        {optLabel}
                      </MenuItem>
                    );
                  })}
                </Select>
              )}
            </>
          );
        },
      },
      {
        field: 'comments',
        headerName: 'Notes',
        minWidth: 300,
        flex: 0.1,
        display: 'flex',
        editable: true,
        pastedValueParser: (value, params) => {
          return validateNumeric(value) ? Number(value) : params.value;
        },
        renderHeader: () => {
          return (
            <>
              {loading ? (
                <Skeleton animation='wave' variant='rounded' width={150} />
              ) : (
                <Typography variant='subtitle2' fontWeight={600}>
                  NOTES
                </Typography>
              )}
            </>
          );
        },
        renderCell: (params: GridRenderCellParams) => {
          const currentRow = params.api.getRow(params.id);
          const currentValue = currentRow?.[params.field] ?? params.value;
          const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);
          const isEditable = params?.row?.hasNotesConfig && isLeaf && params?.row?.isReadOnly !== true;

          const handleCellClick = (event: React.MouseEvent<HTMLElement>) => {
            if (isEditable) {
              event.stopPropagation();
              const notesMaxLength = typeof params?.row?.notesMaxLength === 'number' && params.row.notesMaxLength > 0 ? params.row.notesMaxLength : 1000;
              setNotesPopoverAnchor(event.currentTarget);
              setNotesPopoverRowId(params.id);
              setNotesPopoverValue(currentValue || '');
              setNotesPopoverMaxLength(notesMaxLength);
            }
          };

          return (
            <>
              {!params?.row?.hasNotesConfig ? (
                Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3) ? (
                  <Tooltip title='Not configured'>
                    <Typography variant='body2' color='text.secondary' className='not-configured-container' sx={{ fontStyle: 'italic' }}>
                      <span className='hover-label'>Not configured</span>
                    </Typography>
                  </Tooltip>
                ) : null
              ) : (
                <Box
                  onClick={handleCellClick}
                  sx={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    cursor: isEditable ? 'pointer' : 'default',
                    padding: '8px 16px',
                    margin: '-8px -16px',
                    '&:hover': {
                      backgroundColor: isEditable ? 'action.hover' : 'transparent',
                    },
                  }}
                >
                  <Tooltip title={currentValue || ''} arrow>
                    <Typography
                      variant='body2'
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        lineHeight: '1.5',
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                        width: '100%',
                        userSelect: 'none', // Prevent text selection
                        WebkitUserSelect: 'none',
                        MozUserSelect: 'none',
                        msUserSelect: 'none',
                      }}
                    >
                      {currentValue || ''}
                    </Typography>
                  </Tooltip>
                </Box>
              )}
            </>
          );
        },
        renderEditCell: (params: GridRenderEditCellParams) => {
          const currentRow = params.api.getRow(params.id);
          const currentValue = currentRow?.[params.field] ?? params.value;
          const notesMaxLength = typeof params?.row?.notesMaxLength === 'number' && params.row.notesMaxLength > 0 ? params.row.notesMaxLength : 1000;

          return (
            <TextField
              value={currentValue}
              onChange={e => {
                const input = e.target.value ?? '';
                const newValue = input.length > notesMaxLength ? input.slice(0, notesMaxLength) : input;
                // Grid-internal row update so display reflects the new value
                params.api.updateRows([{ id: params.id, comments: newValue }]);
                // Formik is the source of truth for dirty-state and save payload
                formikRef.current.setFieldValue(`${params.id}.comments`, newValue, false);
              }}
              autoFocus
              fullWidth
              multiline
              minRows={1}
              disabled={
                !params?.row?.hasNotesConfig ||
                !(Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3))
              }
              variant='standard'
              inputProps={{ maxLength: notesMaxLength }}
              sx={{
                padding: '0 !important',
                margin: '0 !important',
                '& .MuiInput-root': {
                  padding: '0 !important',
                  margin: '0 !important',
                },
                '& .MuiInputBase-root': {
                  padding: '0 !important',
                  margin: '0 !important',
                },
                '& .MuiInputBase-input': {
                  padding: '0 !important',
                  textAlign: 'left',
                  lineHeight: '1.5',
                },
                '& textarea.MuiInputBase-input': {
                  padding: '0 !important',
                  overflow: 'auto !important',
                  resize: 'none',
                },
                '& .MuiInput-underline:before': {
                  borderBottom: 'none !important',
                },
                '& .MuiInput-underline:hover:before': {
                  borderBottom: 'none !important',
                },
                '& .MuiInput-underline:after': {
                  borderBottom: 'none !important',
                },
                '& .MuiInput-underline.Mui-focused:after': {
                  borderBottom: 'none !important',
                  transform: 'none !important',
                },
              }}
            />
          );
        },
      },
    ],
    [loading, renderCell, renderEditCell]
  );

  // ── Top-nav breadcrumb setup + per-row avatar colour assignment ─────────────
  // Pushes the breadcrumb / fav-icon block into the global UI context so it appears
  // in the dashboard top bar (see useUI / setComponent).
  useEffect(() => {
    const initialColors = ticketsData.map((row, index) => ({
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
              <Stack direction='row' alignItems='center' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.tickets.index} variant='h2'>
                    Tickets
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 500,
                    }}
                  >
                    {response?.ticketDisplayId}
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
  }, [isMounted, setComponent, isCommentSwitch, openMediaDrawer, setOpenMediaDrawer, response]);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <>
      <Stack>
        <Grid container spacing={2}>
          <Grid lg={12} md={12} xl={12} sm={12}>
            <Card>
              <div
                style={{
                  height: 'calc(100dvh - 186px)',
                  minHeight: '420px',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {isProcessingRules && (
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: theme => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.4)' : 'rgba(255, 255, 255, 0.6)',
                      backdropFilter: 'blur(2px)',
                      borderRadius: 1,
                    }}
                  >
                    <Stack alignItems='center' spacing={1.5}>
                      <CircularProgress size={32} />
                      <Typography variant='body2' color='text.secondary' fontWeight={500}>
                        Applying rules...
                      </Typography>
                    </Stack>
                  </Box>
                )}
                {isMilestoneView && (
                  <StyledDataGrid
                    apiRef={gridApiRef}
                    treeData
                    className='editableDrawerTables'
                    getTreeDataPath={getTreeDataPath}
                    loading={loading}
                    rows={filteredTicketsData}
                    columns={BulkUpdateColumns}
                    groupingColDef={groupingColDefUnified}
                    getRowId={(row: TicketFormRow) => row.id}
                    density={density}
                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                    sx={[
                      dataGridStylesListView,
                      {
                        height: '100%',
                        minHeight: 0,
                        flex: 1,
                      },
                    ]}
                    // Apply validation-driven CSS classes (red/amber left-border + tinted bg) to value cells
                    getCellClassName={(params: GridCellParams) => {
                      if (params.field !== 'value' || !params.row?.formFieldId) return '';
                      const msgs = validationResultsRef.current.get(params.row.formFieldId);
                      if (!msgs || msgs.length === 0) return '';
                      return msgs.some(m => m.type === 'error') ? 'validation-error-cell' : 'validation-warning-cell';
                    }}
                    pagination
                    hideFooter={true}
                    columnVisibilityModel={columnVisibilityModel}
                    onColumnVisibilityModelChange={(newModel: GridColumnVisibilityModel) => setColumnVisibilityModel(newModel)}
                    initialState={{
                      pagination: {
                        paginationModel: {
                          pageSize: 100,
                        },
                      },
                    }}
                    // Auto-start edit mode when cells are clicked or focused
                    onCellClick={(params: GridCellParams, event: MuiEvent) => {
                      // Skip comments field - it uses a popover instead of inline editing
                      if (params.field === 'comments') {
                        return;
                      }

                      // Only handle clicks on editable data columns (value, optionChoice)
                      if (!params.field || !['value', 'optionChoice'].includes(params.field)) {
                        return;
                      }

                      // Check if cell is editable
                      const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);
                      if (!isLeaf) return;

                      let isEditable = false;
                      if (params.field === 'optionChoice') {
                        isEditable = !!params?.row?.hasOptionChoice;
                      } else if (params.field === 'value') {
                        isEditable = !!params?.row?.hasValueConfig;
                      }
                      if (params?.row?.isReadOnly === true) {
                        isEditable = false;
                      }

                      // Start edit mode on single click for editable cells
                      if (isEditable && params.api) {
                        event.defaultMuiPrevented = true;
                        try {
                          // Check if cell is in view mode before starting edit
                          const cellMode = params.api.getCellMode(params.id, params.field);
                          if (cellMode === 'view') {
                            params.api.startCellEditMode({ id: params.id, field: params.field });
                          }
                        } catch (error) {
                          // Silently handle error if cell is not in view mode
                          console.warn('Could not start cell edit mode:', error);
                        }
                      }
                    }}
                    // Keep cells in edit mode until the user explicitly navigates away — prevents
                    // accidental data loss from stray Enter presses or tab focus changes.
                    onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                      if (params.reason === GridCellEditStopReasons.enterKeyDown) {
                        event.defaultMuiPrevented = true;
                      }
                      if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                        event.defaultMuiPrevented = true;
                      }
                    }}
                    isGroupExpandedByDefault={(node: GridGroupNode) => {
                      // Keep section (depth 0) and instance (depth 1) expanded by default
                      if (node?.depth === 0) return true;
                      if (node?.depth === 1) return true;
                      if (typeof node.groupingKey === 'string') {
                        return node.groupingKey.includes('Itinerary');
                      }
                      return false;
                    }}
                    // Virtualisation disabled because MUI X tree data loses expanded state when rows are virtualised out of view
                    disableVirtualization
                    disableColumnFilter
                    disableColumnSelector
                    getRowClassName={(params: GridRowClassNameParams) => {
                      if (params.row?.isReadOnly === true) return 'row-readonly';
                      try {
                        const node = gridApiRef.current?.getRowNode(params.id);
                        if (node?.type === 'group') {
                          if (node.depth === 0 && readOnlySections.has(String(node.groupingKey ?? ''))) {
                            return 'row-readonly';
                          }
                          if (node.depth === 1 && node.parent != null) {
                            const parentNode = gridApiRef.current?.getRowNode(node.parent);
                            if (parentNode?.type === 'group' && readOnlySections.has(String(parentNode.groupingKey ?? ''))) {
                              return 'row-readonly';
                            }
                          }
                        }
                      } catch {}
                      return '';
                    }}
                    pageSizeOptions={[25, 50, 100]}
                    checkboxSelection={false}
                    disableRowSelectionOnClick
                    disableAggregation
                    disableRowGrouping
                    slots={{
                      toolbar: CustomToolbar,
                      noRowsOverlay: CustomNoResultOverlay,
                      noResultsOverlay: searchValue.trim()
                        ? CustomNoRowsOverlay({
                            text: 'No results found',
                            description: `No sections or fields match "${searchValue}"`,
                          })
                        : CustomNoRowsOverlay({
                            text: 'Form not configured for this ticket type',
                            description: 'Please configure the form for this ticket type',
                          }),
                    }}
                    slotProps={{
                      toolbar: {
                        loadingState: loading,
                        showCustomFilterButton: false,
                        showFilterButton: false,
                        showCreateButton: false,
                        showTrashButton: false,
                        buttonText: 'Create',
                        showCustomMenuAutoComplete: false,
                        showEllipsisButton: false,
                        showEllipsisMenuButton: false,
                        showExportButton: false,
                        showSearchBar: true,
                        searchPlaceholder: 'Search',
                        enableRealTimeFiltering: false,
                        onSearchSubmit: (searchValue: string) => {
                          setSearchValue(searchValue);
                        },
                        // control per-cell editability based on inputConfigs
                        isCellEditable: undefined,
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
                        showCustomMenuButton2: false,
                        customMenuButtonProps2: {
                          endIcon: faChevronDown,
                          buttonColor: 'primary',
                          buttonText: 'Default View',
                          buttonVariant: 'outlined',
                          menuItems: [
                            {
                              title: 'Default View',
                              onClick: () => {
                                handleClose();
                                setMilestoneView(true);
                                setResponsesView(false);
                              },
                            },
                            {
                              title: 'Bulk Update',
                              onClick: () => {
                                handleClose();
                                setMilestoneView(false);
                                setResponsesView(true);
                              },
                            },
                          ],
                        },
                        showCustomIconButtons: false,
                        customIconButtons: [
                          <Stack alignItems='center' direction='row' flexWrap='wrap' ml={1} key={0}>
                            <FormControlLabel
                              value='start'
                              sx={notesSwitchFormControlLabelSx}
                              control={
                                <Switch
                                  checked={isCommentSwitch}
                                  onClick={() => {
                                    setCommentSwitch(!isCommentSwitch);
                                  }}
                                  size='medium'
                                  sx={notesSwitchSx}
                                  color='primary'
                                />
                              }
                              label={isCommentSwitch ? 'Hide Notes' : 'Show Notes'}
                              labelPlacement='start'
                            />
                          </Stack>,
                        ],
                        RowSelectionModel: rowSelectionModel,
                        showDensitySelector: false,
                        showColumnsButton: true,
                      },
                      columnsPanel: {
                        sx: {
                          [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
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
                    // Editability priority: leaf-only → section readOnly → formula → rule-engine readOnly → per-column config
                    isCellEditable={(params: GridCellParams) => {
                      const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);
                      if (!isLeaf) return false;
                      if (params?.row?.isReadOnly === true) return false;
                      // Formula-computed fields are not directly editable
                      if (formulaResultsRef.current.has(params.row.formFieldId)) return false;
                      // Form condition rules: readOnly overrides editability
                      const condState = conditionStatesRef.current.get(params.row.formFieldId);
                      if (condState?.readOnly) return false;
                      if (params.field === 'optionChoice') {
                        return !!params?.row?.hasOptionChoice;
                      }
                      if (params.field === 'value') {
                        return !!params?.row?.hasValueConfig;
                      }
                      if (params.field === 'comments') {
                        return !!params?.row?.hasNotesConfig;
                      }
                      return false;
                    }}
                  />
                )}
              </div>
            </Card>
          </Grid>
        </Grid>
        <Grid container spacing={0} mt={'16px !important'}>
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
              <Button
                type='button'
                variant='outlined'
                color='inherit'
                disabled={(!formik.dirty && !hasDeletedRows) || loading || isSaving}
                onClick={() => setShowDiscardDialog(true)}
              >
                Discard
              </Button>
              <Button
                type='button'
                variant='contained'
                color={hasBlockingErrors ? 'error' : 'primary'}
                disabled={(!formik.dirty && !hasDeletedRows) || loading || isSaving || hasBlockingErrors}
                onClick={handleSaveFormData}
              >
                {isSaving ? (
                  <Stack direction='row' alignItems='center' gap={1}>
                    <CircularProgress size={18} color='inherit' />
                    <span>Saving...</span>
                  </Stack>
                ) : hasBlockingErrors ? (
                  'Validation Errors'
                ) : (
                  'Save'
                )}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Stack>
      <TaskDetailsDrawer
        onClose={() => {
          TaskDetailsDialog.handleClose();
          setSelectedFieldRow(null);
        }}
        open={TaskDetailsDialog.open}
        tabValue={tabValue}
        currentQuestionIndex={currentQuestionIndex}
        fieldRow={selectedFieldRow}
        onOpenUploadDrawer={() => {
          if (selectedFieldRow?.id) {
            setMediaEditRowId(selectedFieldRow.id);
            setOpenMediaDrawer(true);
          }
        }}
        onMediaDelete={(rowId: string, deletedMediaId: string | number) => {
          // Update formik to remove the deleted media item
          // deletedMediaId is the row.id from the drawer (which is mediaFileId || index + 1)
          // We need to find the media item by matching mediaFileId or by index
          const currentMedia = formik.values?.[rowId]?.media || [];
          const row = ticketsData.find((r) => String(r.id) === String(rowId));
          const originalMedia = row?.originalMedia || row?.media || [];

          // Find the media item to delete by matching mediaFileId or index
          const mediaToDelete = originalMedia.find((m, index) => {
            const mediaFileId = m?.mediaFileId;
            if (mediaFileId && String(mediaFileId) === String(deletedMediaId)) {
              return true;
            }
            // If no mediaFileId, check if index matches (deletedMediaId might be index + 1)
            if (!mediaFileId && String(index + 1) === String(deletedMediaId)) {
              return true;
            }
            return false;
          });

          if (!mediaToDelete) {
            console.warn('Media item not found for deletion:', deletedMediaId);
            return;
          }

          // Remove the media item from formik by matching mediaFileId or objectName
          const updatedMedia = currentMedia.filter((m) => {
            const mMediaFileId = m?.mediaFileId;
            const mObjectName = m?.objectName;
            const deleteMediaFileId = mediaToDelete?.mediaFileId;
            const deleteObjectName = mediaToDelete?.objectName;

            // Match by mediaFileId if both have it
            if (mMediaFileId && deleteMediaFileId && String(mMediaFileId) === String(deleteMediaFileId)) {
              return false; // Exclude this item
            }
            // Match by objectName if both have it
            if (mObjectName && deleteObjectName && String(mObjectName) === String(deleteObjectName)) {
              return false; // Exclude this item
            }
            return true; // Keep this item
          });

          formik.setFieldValue(`${rowId}.media`, updatedMedia, false);

          // Also update the row in ticketsData
          setTicketsData(prev =>
            prev.map((r) => {
              if (String(r.id) === String(rowId)) {
                const updatedRowMedia = (Array.isArray(r.media) ? r.media : []).filter((m) => {
                  const mMediaFileId = m?.mediaFileId;
                  const mObjectName = m?.objectName;
                  const deleteMediaFileId = mediaToDelete?.mediaFileId;
                  const deleteObjectName = mediaToDelete?.objectName;

                  if (mMediaFileId && deleteMediaFileId && String(mMediaFileId) === String(deleteMediaFileId)) {
                    return false;
                  }
                  if (mObjectName && deleteObjectName && String(mObjectName) === String(deleteObjectName)) {
                    return false;
                  }
                  return true;
                });
                return { ...r, media: updatedRowMedia };
              }
              return r;
            })
          );
        }}
      />
      <CustomDrawer
        isOpen={openMediaDrawer}
        onClose={handleClose}
        title={mediaDrawerSection}
        subTitle={mediaDrawerField}
        contentPadding={1}
        drawerWidth={800}
        actionButton={
          <Stack direction='row' alignItems='center' gap={1}>
            <Button
              variant='text'
              color='inherit'
              onClick={() => {
                handleClose();
                handleFilesRemoveAll();
                setUploadFileStatus(false);
              }}
            >
              {uploadFileStatus ? 'Discard' : 'Cancel'}
            </Button>
            <Button
              disabled={!uploadFileStatus || isUploading}
              variant='contained'
              onClick={() => {
                // Persist uploaded (already stored) media URLs to the selected row (if any)
                if (mediaEditRowId && uploadedMediaUrls.length > 0) {
                  const newMediaItems = [...uploadedMediaUrls];
                  setTicketsData(prev =>
                    prev.map((r) => {
                      if (String(r.id) !== String(mediaEditRowId)) return r;
                      const updatedMedia = [...(Array.isArray(r.media) ? r.media : []), ...newMediaItems];
                      return {
                        ...r,
                        media: updatedMedia,
                        originalMedia: [...(Array.isArray(r.originalMedia) ? r.originalMedia : r.media || []), ...newMediaItems],
                        imageCount: updatedMedia.length,
                      };
                    })
                  );
                  // Update Formik media as well
                  const existing = formik.values?.[mediaEditRowId]?.media || [];
                  formik.setFieldValue(`${mediaEditRowId}.media`, [...existing, ...newMediaItems], true);

                  // Update selectedFieldRow if it's currently open to refresh the media slider
                  if (selectedFieldRow && String(selectedFieldRow.id) === String(mediaEditRowId)) {
                    setSelectedFieldRow((prev) => {
                      if (!prev) return prev;
                      const updatedMedia = [...(Array.isArray(prev.media) ? prev.media : []), ...newMediaItems];
                      return {
                        ...prev,
                        media: updatedMedia,
                      };
                    });
                  }
                }
                handleClose();
                handleFilesRemoveAll();
                setUploadedMediaUrls([]);
                setUploadFileStatus(false);
                showSnackbar('success', 'Uploaded file(s) have been saved successfully');
              }}
            >
              {isUploading ? 'Uploading...' : 'Add'}
            </Button>
          </Stack>
        }
        content={
          <Stack p={1}>
            <FileDropzone
              accept={{ 'image/*, document/*': [] }}
              caption='(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)'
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
      {/* Notes Popover for editing */}
      <Popover
        open={Boolean(notesPopoverAnchor)}
        anchorEl={notesPopoverAnchor}
        onClose={() => {
          setNotesPopoverAnchor(null);
          setNotesPopoverRowId(null);
          setNotesPopoverValue('');
          setNotesPopoverMaxLength(1000);
        }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        PaperProps={{
          sx: {
            minWidth: 400,
            maxWidth: 600,
            p: 2,
          },
        }}
      >
        <Box>
          <Typography variant='subtitle2' fontWeight={600} mb={1}>
            Edit Notes
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={4}
            maxRows={10}
            value={notesPopoverValue}
            onChange={e => {
              const input = e.target.value ?? '';
              const newValue = input.length > notesPopoverMaxLength ? input.slice(0, notesPopoverMaxLength) : input;
              setNotesPopoverValue(newValue);
            }}
            placeholder='Enter notes...'
            inputProps={{ maxLength: notesPopoverMaxLength }}
            autoFocus
            sx={{ mb: 2 }}
          />
          <Stack direction='row' spacing={1} justifyContent='flex-end'>
            <Button
              variant='outlined'
              size='small'
              onClick={() => {
                setNotesPopoverAnchor(null);
                setNotesPopoverRowId(null);
                setNotesPopoverValue('');
                setNotesPopoverMaxLength(1000);
              }}
            >
              Cancel
            </Button>
            <Button
              variant='contained'
              size='small'
              onClick={() => {
                if (notesPopoverRowId) {
                  const newValue = notesPopoverValue;

                  // Update ticketsData state directly
                  setTicketsData((prev) => prev.map((row) => (row.id === notesPopoverRowId ? { ...row, comments: newValue } : row)));

                  // Also update formik
                  formik.setFieldValue(`${notesPopoverRowId}.comments`, newValue, false);
                }
                setNotesPopoverAnchor(null);
                setNotesPopoverRowId(null);
                setNotesPopoverValue('');
                setNotesPopoverMaxLength(1000);
              }}
            >
              Save
            </Button>
          </Stack>
        </Box>
      </Popover>
      <LightGallery onInit={onInit} addClass='lightGallery-Wrapper' dynamic={true} plugins={[lgZoom, lgThumbnail]} dynamicEl={dynamicEl} />

      {/* Discard Changes Confirmation Dialog */}
      <CustomDialog
        isOpen={showDiscardDialog}
        onClose={() => setShowDiscardDialog(false)}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title='Discard Changes'
        content='Are you sure you want to discard changes?'
        button1Text='Cancel'
        button2Text='Yes'
        Button1={() => setShowDiscardDialog(false)}
        Button2={handleDiscardChanges}
      />

      {/* Unsaved Changes Warning Dialog (for tab navigation) */}
      <CustomDialog
        isOpen={!!pendingNavigation}
        onClose={cancelNavigation}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title='Unsaved Changes'
        content='You have unsaved changes. Do you want to save before leaving?'
        button1Text='Cancel'
        button2Text='Yes'
        Button1={cancelNavigation}
        Button2={async () => {
          await saveAndNavigate();
        }}
      />
    </>
  );
};

export default Page;
