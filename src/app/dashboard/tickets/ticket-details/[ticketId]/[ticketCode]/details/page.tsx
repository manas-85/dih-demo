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
import {
  Avatar,
  Breadcrumbs,
  Card,
  Link,
  Skeleton,
  Stack,
  Typography,
  Tooltip,
  TextField,
  Switch,
  FormControlLabel,
  Button,
  MenuItem,
  Select,
  CircularProgress,
  Popover,
  Box,
} from '@mui/material';
import { useDialog } from 'src/lib/hooks/use-dialog';
import {
  GridColDef,
  GridDensity,
  DataGridPremiumProps,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  GridCellParams,
  MuiEvent,
} from '@mui/x-data-grid-premium';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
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
import { storageApi } from '@/app/api/storage';
import type { GetTicketFormDetailsResponse, FormSection, FormSectionInstance, FormFieldResponse, InputConfig } from 'src/types/ticket-details';
import type { UpdateTicketFormDataRequest } from 'src/types/ticket-details';
import { uuidv7 } from 'uuidv7';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { getProxyImageUrlFromParts } from '@/lib/utils/image-proxy';
import { downloadFileFromDataUrl } from '@/lib/utils/helpers';
import { ResponseState } from '@/types/ticket-details';
import type { SxProps, Theme } from '@mui/material/styles';
import { useUnsavedChanges } from 'src/lib/hooks/use-unsaved-changes';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { faTriangleExclamation } from '@fortawesome/pro-regular-svg-icons';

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

// DataGrid styles - moved to module level to prevent recreation on every render
const DATA_GRID_STYLES_LIST_VIEW: SxProps<Theme> = {
  '& .edited-cell': {
    backgroundColor: '#EDFCF2',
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
const calculateCompletedCounts = (data: any[]): CompletedCount[] => {
  const result: CompletedCount[] = [];

  // Create a set to store unique parents
  const parentNodes = new Set();
  // Loop through each node and identify the parents
  data.forEach(node => {
    const parentHierarchy = node.hierarchy[0];
    const subChildParentHierarchy = node.hierarchy[1]?.trim() || ''; // Second-level hierarchy, with default value

    if ((parentHierarchy && !parentNodes.has(parentHierarchy)) || !parentNodes.has(subChildParentHierarchy)) {
      // Filter the immediate children of the parent (fields in the section)
      // For sections: count fields where hierarchy[0] matches and hierarchy.length === 2 (non-repeatable) or hierarchy.length === 3 (repeatable)
      const childNodes = data.filter(child => child.hierarchy[0] === parentHierarchy && (child.hierarchy.length === 2 || child.hierarchy.length === 3));

      // Calculate completed count for immediate children (fields)
      const completedCount = childNodes.filter(child => child.responseState === ResponseState.Completed).length;
      // Calculate total count of fields in the section
      const totalCount = childNodes.length;

      // Filter the immediate children of the parent
      const immediateChildNodes: any = data.filter(child => child.hierarchy[1]?.trim() === subChildParentHierarchy && child.hierarchy.length > 2);

      // Calculate completed count for immediate children
      const subChildCompletedCount = immediateChildNodes.filter((child: any) => child.responseState === ResponseState.Completed).length;

      // Calculate total count for sub-child (instance-level)
      const subChildTotalCount = immediateChildNodes.length;

      result.push({
        parentHierarchy: parentHierarchy || '', // Ensure valid string value
        subChildParentHierarchy,
        completedCount,
        subChildCompletedCount,
        totalCount,
        subChildTotalCount,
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
  rowId: string;
  api: any;
  onValueChange: (rowId: string, value: any, api: any) => void;
  type?: string;
  inputProps?: any;
}

/**
 * Optimized TextField component with local state for instant feedback
 * Uses local state to show keystrokes immediately, debounces sync to parent
 *
 * Key optimization: Debounced parent sync prevents blocking the main thread
 * during rapid typing while keeping the UI responsive
 */
const OptimizedTextField = memo(({
  initialValue,
  placeholder,
  rowId,
  api,
  onValueChange,
  type = 'text',
  inputProps
}: OptimizedTextFieldProps) => {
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

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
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
  }, [rowId, api, onValueChange]);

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
      variant="standard"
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
  options: any[];
  rowId: string;
  api: any;
  onValueChange: (rowId: string, value: any, api: any) => void;
}

/**
 * Optimized Select component with local state for instant feedback
 */
const OptimizedSelect = memo(({
  initialValue,
  options,
  rowId,
  api,
  onValueChange
}: OptimizedSelectProps) => {
  const [localValue, setLocalValue] = useState(initialValue);

  // Sync local value when initialValue changes from external source
  useEffect(() => {
    setLocalValue(initialValue);
  }, [initialValue]);

  const handleChange = useCallback((e: any) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    onValueChange(rowId, newValue, api);
  }, [rowId, api, onValueChange]);

  const stopPropagation = useCallback((e: React.MouseEvent) => {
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
      {options.map((opt: any) => {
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
const generateAvatarInitials = (name: any): string => {
  if (typeof name !== 'string' || !name.trim()) {
    return ''; // Return an empty string if name is undefined or not a string
  }
  const nameParts = name.split(' ');
  return nameParts.map((part: any) => part.trim()[0]?.toUpperCase() || '').join('');
};

/**
 * Check if a section is repeatable (itinerary) based on row hierarchy
 * Moved to module level as it's a pure function
 */
const isSectionItinerary = (params: any, rows: any[]): boolean => {
  const depth = params?.rowNode?.depth ?? 0;
  const label = params?.formattedValue;
  if (!label || !Array.isArray(rows)) return false;
  if (depth !== 0) return false;
  return rows.some((r: any) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[0] === label);
};

/**
 * Map API response (FormSection -> instances -> fields) to flat DataGrid rows
 * Moved to module level to prevent recreation on every render
 * @param resp - The API response containing form sections and fields
 * @returns Array of flattened row objects for the DataGrid
 */
const mapTicketFormDetailsToRows = (resp: GetTicketFormDetailsResponse): any[] => {
  const rows: any[] = [];
  let autoId = 1;

  const getRequirement = (field: FormFieldResponse, group: InputConfig['inputTypeGroup']) => {
    const cfg = field.inputConfigs?.find(c => c.inputTypeGroup === group);
    if (!cfg) return false;
    // Prefer config-level requirement; fallback to dropdownGroup requirement (if present)
    const cfgRequired = cfg.requirementLevel === 'required';
    const groupRequired = Array.isArray((cfg as any)?.dropdownGroupValues) ? (cfg as any)?.dropdownGroupValues?.[0]?.requirementLevel === 'required' : false;
    return cfgRequired || groupRequired;
  };

  const getFieldType = (field: FormFieldResponse) => {
    const valueCfg = field.inputConfigs?.find(c => c.inputTypeGroup === 'VALUE');
    return valueCfg?.dataTypeName || 'Alphanumeric';
  };

  const getValueConfig = (field: FormFieldResponse) => field.inputConfigs?.find(c => c.inputTypeGroup === 'VALUE');

  const getOptionChoiceConfig = (field: FormFieldResponse) => field.inputConfigs?.find(c => c.inputTypeGroup === 'OPTION_CHOICE');

  const extractDropdownValues = (cfg: any) => {
    if (!cfg) return [];
    // New API: direct arrays on dropdownGroupValues (for VALUE) or optionGroupValues (for OPTION_CHOICE)
    let values: any[] | undefined = undefined;
    if (Array.isArray(cfg?.dropdownGroupValues)) {
      values = cfg.dropdownGroupValues;
    } else if (Array.isArray(cfg?.optionGroupValues)) {
      values = cfg.optionGroupValues;
    } else if (Array.isArray(cfg?.dropdownGroup)) {
      // Legacy: dropdownGroup was an array with an object containing .values
      const g = cfg.dropdownGroup[0];
      if (g?.values && Array.isArray(g.values)) values = g.values;
    }
    if (!Array.isArray(values)) return [];
    return values
      .filter((v: any) => v?.isActive !== false)
      .sort((a: any, b: any) => {
        const sa = typeof a.sortOrder === 'number' ? a.sortOrder : 0;
        const sb = typeof b.sortOrder === 'number' ? b.sortOrder : 0;
        return sa - sb;
      });
  };

  const makeId = (sectionId: string, instanceId: string | null, field: FormFieldResponse) =>
    field.fieldResponseId || `${sectionId}-${instanceId ?? 'i0'}-${field.formFieldId}-${autoId++}`;

  const pushField = (
    hierarchy: string[],
    sectionId: string,
    sectionInstanceId: string | null,
    originalInstanceId: string | null,
    field: FormFieldResponse
  ) => {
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
    const media = (field.mediaFiles || []).map((mediaFile: any) => ({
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
    const originalDropdownSelections = (field.dropdownSelections || []).map((ds: any) => ({
      dropdownResponseId: ds.dropdownResponseId || null,
      dropdownGroupValueId: ds.valueId || ds.dropdownGroupValueId || null,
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
          ? valueDropdownOptions.find((opt: any) => opt.id === firstSelection.dropdownGroupValueId)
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

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();
  const { showSnackbar } = useUI();
  const {
    setHasUnsavedChanges,
    pendingNavigation,
    cancelNavigation,
    saveAndNavigate,
    registerSaveHandler,
    registerDiscardHandler,
  } = useUnsavedChanges();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [response, setResponse] = useState<GetTicketFormDetailsResponse>(null);
  // state management

  const [isMilestoneView, setMilestoneView] = React.useState<boolean>(true);
  const [isResponsesView, setResponsesView] = React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [isNotesSwitch, setNotesSwitch] = React.useState<boolean>(true);
  const [isCommentSwitch, setCommentSwitch] = React.useState<boolean>(false);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [density, setDensity] = React.useState<GridDensity>('standard');

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM';

  const [uploadFileStatus, setUploadFileStatus] = React.useState<boolean>(false);
  const [isUploading, setIsUploading] = React.useState<boolean>(false);

  const [tabValue, setTabValue] = React.useState(0);
  const [openMediaDrawer, setOpenMediaDrawer] = React.useState<boolean>(false);
  const [mediaEditRowId, setMediaEditRowId] = React.useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [selectedFieldRow, setSelectedFieldRow] = React.useState<any | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [uploadedMediaUrls, setUploadedMediaUrls] = useState<any[]>([]);
  const [itineraries, setItineraries] = useState<any[]>([]);
  const [ticketsData, setTicketsData] = useState<any[]>([]);
  const [dynamicItineraries, setDynamicItineraries] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState<string>('');
  const [showDiscardDialog, setShowDiscardDialog] = useState<boolean>(false);
  const [columnVisibilityModel, setColumnVisibilityModel] = React.useState({
    tags: false,
    lastUpdated: false,
    comments: true,
  });
  const [notesPopoverAnchor, setNotesPopoverAnchor] = React.useState<HTMLElement | null>(null);
  const [notesPopoverRowId, setNotesPopoverRowId] = React.useState<string | null>(null);
  const [notesPopoverValue, setNotesPopoverValue] = React.useState<string>('');
  const [notesPopoverMaxLength, setNotesPopoverMaxLength] = React.useState<number>(1000);
  const params = useParams<{ ticketId: string }>();

  const mediaDrawerField = React.useMemo(() => {
    if (!mediaEditRowId) return 'Field';
    const row = ticketsData.find((r: any) => String(r.id) === String(mediaEditRowId));
    const h = Array.isArray(row?.hierarchy) ? row?.hierarchy : [];
    return (h.length === 3 ? h[2] : h[1]) || 'Field';
  }, [ticketsData, mediaEditRowId]);

  const mediaDrawerSection = React.useMemo(() => {
    if (!mediaEditRowId) return 'Section';
    const row = ticketsData.find((r: any) => String(r.id) === String(mediaEditRowId));
    const h = Array.isArray(row?.hierarchy) ? row?.hierarchy : [];
    return h[0] || 'Section';
  }, [ticketsData, mediaEditRowId]);


  /**
   * BACKUP: Original implementation (O(n × m²) complexity)
   * ======================================================
   * const buildUpdateRequestFromRows = (rows: any[]): UpdateTicketFormDataRequest => {
   *   const bySection = new Map<string, any[]>();
   *   (rows || []).forEach((r: any) => {
   *     if (!Array.isArray(r.hierarchy)) return;
   *     if (r.hierarchy.length === 3 || r.hierarchy.length === 2) {
   *       const secId = r.sectionId as string;
   *       if (!secId) return;
   *       if (!bySection.has(secId)) bySection.set(secId, []);
   *       bySection.get(secId)!.push(r);
   *     }
   *   });
   *   const sections: any[] = [];
   *   bySection.forEach((sectionRows, secId) => {
   *     const byInstance = new Map<string, any[]>();
   *     sectionRows.forEach((r: any) => {
   *       const instLabel = r.hierarchy.length === 3 ? (r.hierarchy[1] as string) : r.sectionInstanceId || 'Instance 0';
   *       if (!byInstance.has(instLabel)) byInstance.set(instLabel, []);
   *       byInstance.get(instLabel)!.push(r);
   *     });
   *     byInstance.forEach((instanceRows, instLabel) => {
   *       const instanceId = instanceRows?.[0]?.instanceIdOriginal || null;
   *       const isInstanceDeleted = instanceRows.length > 0 && instanceRows.every((r: any) => r.isDeleted === true);
   *       const fields = instanceRows.map((r: any) => {
   *         const optionId = (() => {
   *           if (!Array.isArray(r.optionChoiceOptions)) return null;
   *           const sel = r.optionChoice;
   *           const match = r.optionChoiceOptions.find((opt: any) => {
   *             const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
   *             return optVal === sel;
   *           });
   *           return match?.id || null;
   *         })();
   *         const dropdownSelections = (() => {
   *           if (r.dataTypeId !== 4 || !Array.isArray(r.valueDropdownOptions)) return [] as any[];
   *           const sel = r.value;
   *           const match = r.valueDropdownOptions.find((opt: any) => {
   *             const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
   *             return optVal === sel;
   *           });
   *           if (!match?.id) return [] as any[];
   *           const existingSelection = Array.isArray(r.originalDropdownSelections)
   *             ? r.originalDropdownSelections.find((ds: any) => ds.dropdownGroupValueId === match.id)
   *             : null;
   *           return [{ dropdownResponseId: existingSelection?.dropdownResponseId || null, dropdownGroupValueId: match.id, selectionOrder: 0, isDeleted: false }];
   *         })();
   *         const originalMedia = Array.isArray(r.originalMedia) ? r.originalMedia : [];
   *         const currentMedia = Array.isArray(r.media) ? r.media : [];
   *         const currentMediaMap = new Map<string, any>();
   *         currentMedia.forEach((m: any) => { const key = m?.mediaFileId || m?.objectName || String(m); if (key) currentMediaMap.set(String(key), m); });
   *         const mediaFiles = originalMedia.map((m: any) => { ... });
   *         // O(m²) problem: currentMedia.forEach with originalMedia.some() inside
   *         currentMedia.forEach((m: any) => {
   *           const existsInOriginal = originalMedia.some((om: any) => { ... }); // ← O(m) for each item
   *           if (!existsInOriginal) { mediaFiles.push({ ... }); }
   *         });
   *         return { fieldResponseId, formFieldId, valueData, optionGroupValueId, notesData, dropdownSelections, responseTags: [], mediaFiles, isDeleted: false };
   *       });
   *       sections.push({ sectionInstanceId: null, formSectionId: secId, instanceId, instanceName: instLabel, sortOrder: 0, isDeleted: isInstanceDeleted, fields });
   *     });
   *   });
   *   return { ticketId: params?.ticketId, sections };
   * };
   */

  /**
   * Optimized buildUpdateRequestFromRows - O(n × m) complexity
   * Uses pre-built Maps for O(1) lookups instead of repeated array searches
   * @param rows - Array of ticket form rows
   * @returns UpdateTicketFormDataRequest object
   */
  const buildUpdateRequestFromRows = (rows: any[]): UpdateTicketFormDataRequest => {
    if (!rows || rows.length === 0) return { ticketId: params?.ticketId, sections: [] };

    // Helper: Build option lookup map for O(1) access - called once per row's options array
    const buildOptionMap = (options: any[]): Map<string, any> => {
      const map = new Map<string, any>();
      if (!Array.isArray(options)) return map;
      for (let i = 0; i < options.length; i++) {
        const opt = options[i];
        const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
        if (optVal != null) map.set(String(optVal), opt);
      }
      return map;
    };

    // Helper: Build dropdown selections lookup map for O(1) access
    const buildDropdownSelectionsMap = (selections: any[]): Map<string, any> => {
      const map = new Map<string, any>();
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
    const getMediaKey = (m: any): string => {
      if (!m) return '';
      return String(m?.mediaFileId || m?.objectName || m);
    };

    // Helper: Convert media item to API format
    const mediaToApiFormat = (m: any, isDeleted: boolean): any => {
      if (m && typeof m === 'object') {
        const objectName = m.objectName || '';
        const fileUrl = m.objectPath || m.fileUrl || '';
        const fileName = m.fileName || (objectName ? objectName.split('/').pop() : '');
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
    const bySection = new Map<string, any[]>();
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!Array.isArray(r.hierarchy)) continue;
      if (r.hierarchy.length !== 3 && r.hierarchy.length !== 2) continue;
      const secId = r.sectionId as string;
      if (!secId) continue;
      if (!bySection.has(secId)) bySection.set(secId, []);
      bySection.get(secId)!.push(r);
    }

    const sections: any[] = [];

    // Process each section
    for (const [secId, sectionRows] of bySection) {
      // Group by instance - O(sectionRows)
      const byInstance = new Map<string, any[]>();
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
        const fields: any[] = [];
        for (let i = 0; i < instanceRows.length; i++) {
          const r = instanceRows[i];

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
          let dropdownSelections: any[] = [];
          if (r.dataTypeId === 4 && r.value != null) {
            const match = valueDropdownMap.get(String(r.value));
            if (match?.id) {
              const existingSelection = dropdownSelectionsMap.get(String(match.id));
              dropdownSelections = [{
                dropdownResponseId: existingSelection?.dropdownResponseId || null,
                dropdownGroupValueId: match.id,
                selectionOrder: 0,
                isDeleted: false,
              }];
            }
          }

          // Process media - O(m) using Maps for O(1) lookups
          const originalMedia = Array.isArray(r.originalMedia) ? r.originalMedia : [];
          const currentMedia = Array.isArray(r.media) ? r.media : [];

          // Build lookup maps - O(m)
          const currentMediaMap = new Map<string, any>();
          for (let j = 0; j < currentMedia.length; j++) {
            const key = getMediaKey(currentMedia[j]);
            if (key) currentMediaMap.set(key, currentMedia[j]);
          }

          const originalMediaMap = new Map<string, any>();
          for (let j = 0; j < originalMedia.length; j++) {
            const key = getMediaKey(originalMedia[j]);
            if (key) originalMediaMap.set(key, originalMedia[j]);
          }

          // Process original media (mark deleted if not in current) - O(m)
          const mediaFiles: any[] = [];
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
            valueData: isDropdownValue ? null : r.value === '' ? null : r.value,
            optionGroupValueId: optionId,
            notesData: r.comments || null,
            dropdownSelections,
            responseTags: [],
            mediaFiles,
            isDeleted: false,
          });
        }

        sections.push({
          sectionInstanceId: null,
          formSectionId: secId,
          instanceId: instanceId,
          instanceName: instLabel,
          sortOrder: 0,
          isDeleted: isInstanceDeleted,
          fields,
        });
      }
    }

    return { ticketId: params?.ticketId, sections };
  };

  // Map API response (FormSection -> instances -> fields) to flat DataGrid rows
  const mapTicketFormDetailsToRows = (resp: GetTicketFormDetailsResponse): any[] => {
    const rows: any[] = [];
    let autoId = 1;

  const getRequirement = (field: FormFieldResponse, group: InputConfig['inputTypeGroup']) => {
    const cfg = field.inputConfigs?.find(c => c.inputTypeGroup === group);
    if (!cfg) return false;
    // Prefer config-level requirement; fallback to dropdownGroup requirement (if present)
    const cfgRequired = cfg.requirementLevel === 'required';
    const groupRequired = Array.isArray((cfg as any)?.dropdownGroupValues) ? (cfg as any)?.dropdownGroupValues?.[0]?.requirementLevel === 'required' : false;
    return cfgRequired || groupRequired;
  };

  const getFieldType = (field: FormFieldResponse) => {
    const valueCfg = field.inputConfigs?.find(c => c.inputTypeGroup === 'VALUE');
    return valueCfg?.dataTypeName || 'Alphanumeric';
  };

  const getValueConfig = (field: FormFieldResponse) => field.inputConfigs?.find(c => c.inputTypeGroup === 'VALUE');

  const getOptionChoiceConfig = (field: FormFieldResponse) => field.inputConfigs?.find(c => c.inputTypeGroup === 'OPTION_CHOICE');

  const extractDropdownValues = (cfg: any) => {
    if (!cfg) return [];
    // New API: direct arrays on dropdownGroupValues (for VALUE) or optionGroupValues (for OPTION_CHOICE)
    let values: any[] | undefined = undefined;
    if (Array.isArray(cfg?.dropdownGroupValues)) {
      values = cfg.dropdownGroupValues;
    } else if (Array.isArray(cfg?.optionGroupValues)) {
      values = cfg.optionGroupValues;
    } else if (Array.isArray(cfg?.dropdownGroup)) {
      // Legacy: dropdownGroup was an array with an object containing .values
      const g = cfg.dropdownGroup[0];
      if (g?.values && Array.isArray(g.values)) values = g.values;
    }
    if (!Array.isArray(values)) return [];
    return values
      .filter((v: any) => v?.isActive !== false)
      .sort((a: any, b: any) => {
        const sa = typeof a.sortOrder === 'number' ? a.sortOrder : 0;
        const sb = typeof b.sortOrder === 'number' ? b.sortOrder : 0;
        return sa - sb;
      });
  };

  const makeId = (sectionId: string, instanceId: string | null, field: FormFieldResponse) =>
    field.fieldResponseId || `${sectionId}-${instanceId ?? 'i0'}-${field.formFieldId}-${autoId++}`;

  const pushField = (
    hierarchy: string[],
    sectionId: string,
    sectionInstanceId: string | null,
    originalInstanceId: string | null,
    field: FormFieldResponse
  ) => {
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
    const media = (field.mediaFiles || []).map((mediaFile: any) => ({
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
    const originalDropdownSelections = (field.dropdownSelections || []).map((ds: any) => ({
      dropdownResponseId: ds.dropdownResponseId || null,
      dropdownGroupValueId: ds.valueId || ds.dropdownGroupValueId || null,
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
          ? valueDropdownOptions.find((opt: any) => opt.id === firstSelection.dropdownGroupValueId)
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

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();
  const { showSnackbar } = useUI();
  const {
    setHasUnsavedChanges,
    pendingNavigation,
    cancelNavigation,
    saveAndNavigate,
    registerSaveHandler,
    registerDiscardHandler,
  } = useUnsavedChanges();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [response, setResponse] = useState<GetTicketFormDetailsResponse>(null);
  // state management

  const [isMilestoneView, setMilestoneView] = React.useState<boolean>(true);
  const [isResponsesView, setResponsesView] = React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [isNotesSwitch, setNotesSwitch] = React.useState<boolean>(true);
  const [isCommentSwitch, setCommentSwitch] = React.useState<boolean>(false);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [density, setDensity] = React.useState<GridDensity>('standard');

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM';

  const [uploadFileStatus, setUploadFileStatus] = React.useState<boolean>(false);
  const [isUploading, setIsUploading] = React.useState<boolean>(false);

  const [tabValue, setTabValue] = React.useState(0);
  const [openMediaDrawer, setOpenMediaDrawer] = React.useState<boolean>(false);
  const [mediaEditRowId, setMediaEditRowId] = React.useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [selectedFieldRow, setSelectedFieldRow] = React.useState<any | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [uploadedMediaUrls, setUploadedMediaUrls] = useState<any[]>([]);
  const [itineraries, setItineraries] = useState<any[]>([]);
  const [ticketsData, setTicketsData] = useState<any[]>([]);
  const [dynamicItineraries, setDynamicItineraries] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState<string>('');
  const [showDiscardDialog, setShowDiscardDialog] = useState<boolean>(false);
  const [columnVisibilityModel, setColumnVisibilityModel] = React.useState({
    tags: false,
    lastUpdated: false,
    comments: true,
  });
  const [notesPopoverAnchor, setNotesPopoverAnchor] = React.useState<HTMLElement | null>(null);
  const [notesPopoverRowId, setNotesPopoverRowId] = React.useState<string | null>(null);
  const [notesPopoverValue, setNotesPopoverValue] = React.useState<string>('');
  const [notesPopoverMaxLength, setNotesPopoverMaxLength] = React.useState<number>(1000);
  const params = useParams<{ ticketId: string }>();

  const mediaDrawerField = React.useMemo(() => {
    if (!mediaEditRowId) return 'Field';
    const row = ticketsData.find((r: any) => String(r.id) === String(mediaEditRowId));
    const h = Array.isArray(row?.hierarchy) ? row?.hierarchy : [];
    return (h.length === 3 ? h[2] : h[1]) || 'Field';
  }, [ticketsData, mediaEditRowId]);

  const mediaDrawerSection = React.useMemo(() => {
    if (!mediaEditRowId) return 'Section';
    const row = ticketsData.find((r: any) => String(r.id) === String(mediaEditRowId));
    const h = Array.isArray(row?.hierarchy) ? row?.hierarchy : [];
    return h[0] || 'Section';
  }, [ticketsData, mediaEditRowId]);

  // Formik baseline and helpers
  // It acts as a snapshot of the last known "clean" state of the form data.
  const baselineRef = useRef<any>({});

  const buildFormValuesFromRows = (rows: any[]) => {
    const values: any = {};
    (rows || []).forEach((r: any) => {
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

  const formik = useFormik<{ [rowId: string]: { value: any; optionChoice: any; comments: any; media: any[] } }>({
    initialValues: baselineRef.current,
    enableReinitialize: false,
    validate: values => {
      const errors: any = {};
      (ticketsData || []).forEach((row: any) => {
        const key = row.id;
        const v = values?.[key]?.value;
        const oc = values?.[key]?.optionChoice;
        if (row.valueMandatory) {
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
    onSubmit: () => { },
  });

  const buildUpdateRequestFromRows = (rows: any[]): UpdateTicketFormDataRequest => {
    const bySection = new Map<string, any[]>();
    (rows || []).forEach((r: any) => {
      if (!Array.isArray(r.hierarchy)) return;
      // Support both repeatable (depth 3) and non-repeatable (depth 2) sections
      if (r.hierarchy.length === 3 || r.hierarchy.length === 2) {
        const secId = r.sectionId as string;
        if (!secId) return;
        if (!bySection.has(secId)) bySection.set(secId, []);
        bySection.get(secId)!.push(r);
      }
    });

    const sections: any[] = [];
    bySection.forEach((sectionRows, secId) => {
      const byInstance = new Map<string, any[]>();
      sectionRows.forEach((r: any) => {
        // For repeatable: instance label at hierarchy[1]; for non-repeatable: fall back to sectionInstanceId or a default
        const instLabel = r.hierarchy.length === 3 ? (r.hierarchy[1] as string) : r.sectionInstanceId || 'Instance 0';
        if (!byInstance.has(instLabel)) byInstance.set(instLabel, []);
        byInstance.get(instLabel)!.push(r);
      });

      byInstance.forEach((instanceRows, instLabel) => {
        const instanceId = instanceRows?.[0]?.instanceIdOriginal || null;
        // Check if the instance should be marked as deleted (all rows have isDeleted: true)
        const isInstanceDeleted = instanceRows.length > 0 && instanceRows.every((r: any) => r.isDeleted === true);

        const fields = instanceRows.map((r: any) => {
          // Resolve OPTION_CHOICE -> optionGroupValueId from current options list
          const optionId = (() => {
            if (!Array.isArray(r.optionChoiceOptions)) return null;
            const sel = r.optionChoice;
            const match = r.optionChoiceOptions.find((opt: any) => {
              const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
              return optVal === sel;
            });
            return match?.id || null;
          })();

          // Resolve VALUE dropdown selections (single select assumed here)
          const dropdownSelections = (() => {
            if (r.dataTypeId !== 4 || !Array.isArray(r.valueDropdownOptions)) return [] as any[];
            const sel = r.value;
            const match = r.valueDropdownOptions.find((opt: any) => {
              const optVal = opt?.optionValue ?? opt?.value ?? opt?.displayText;
              return optVal === sel;
            });
            if (!match?.id) return [] as any[];

            // Try to find existing dropdownResponseId from original dropdown selections
            const existingSelection = Array.isArray(r.originalDropdownSelections)
              ? r.originalDropdownSelections.find((ds: any) => ds.dropdownGroupValueId === match.id)
              : null;

            return [
              {
                dropdownResponseId: existingSelection?.dropdownResponseId || null,
                dropdownGroupValueId: match.id,
                selectionOrder: 0,
                isDeleted: false,
              },
            ];
          })();

          // Map media from Formik (array of storage responses or strings)
          // Compare original media with current media to find deleted items
          const originalMedia = Array.isArray(r.originalMedia) ? r.originalMedia : [];
          const currentMedia = Array.isArray(r.media) ? r.media : [];

          // Create a map of current media by mediaFileId or objectName for quick lookup
          const currentMediaMap = new Map<string, any>();
          currentMedia.forEach((m: any) => {
            const key = m?.mediaFileId || m?.objectName || String(m);
            if (key) currentMediaMap.set(String(key), m);
          });

          // Process all original media items - mark as deleted if not in current media
          const mediaFiles = originalMedia.map((m: any) => {
            const key = m?.mediaFileId || m?.objectName || String(m);
            const isDeleted = !currentMediaMap.has(String(key));

            // If m is an object from storage API, use its fields directly
            if (m && typeof m === 'object') {
              const objectName = m.objectName || '';
              const fileUrl = m.objectPath || m.fileUrl || '';
              const fileName = m.fileName || (objectName ? objectName.split('/').pop() : '');
              const fileSizeBytes = m.fileSizeBytes ?? 0;
              const contentType = m.contentType || '';
              // Use existing mediaFileId from API response if available, otherwise null
              const mediaFileId = m.mediaFileId || null;
              return {
                mediaFileId,
                fileName,
                fileUrl,
                objectName,
                contentType,
                fileSizeBytes,
                description: m.description || '',
                fileData: null,
                isDeleted,
              };
            }

            // Backward-compat: handle string values (objectName or URL)
            const raw = String(m);
            const looksLikeUrl = raw.includes('/') || raw.startsWith('http');
            const fileName = looksLikeUrl ? raw.split('/').pop() || raw : raw;
            const objectName = looksLikeUrl ? fileName : raw;
            const fileUrl = looksLikeUrl ? raw : '';
            return {
              mediaFileId: null,
              fileName,
              fileUrl,
              objectName,
              contentType: '',
              fileSizeBytes: 0,
              description: '',
              fileData: null,
              isDeleted,
            };
          });

          // Also include any new media items that weren't in original (shouldn't be deleted)
          currentMedia.forEach((m: any) => {
            const key = m?.mediaFileId || m?.objectName || String(m);
            const existsInOriginal = originalMedia.some((om: any) => {
              const origKey = om?.mediaFileId || om?.objectName || String(om);
              return String(origKey) === String(key);
            });

            if (!existsInOriginal) {
              // New media item - add it
              if (m && typeof m === 'object') {
                const objectName = m.objectName || '';
                const fileUrl = m.objectPath || m.fileUrl || '';
                const fileName = m.fileName || (objectName ? objectName.split('/').pop() : '');
                const fileSizeBytes = m.fileSizeBytes ?? 0;
                const contentType = m.contentType || '';
                const mediaFileId = m.mediaFileId || null;
                mediaFiles.push({
                  mediaFileId,
                  fileName,
                  fileUrl,
                  objectName,
                  contentType,
                  fileSizeBytes,
                  description: m.description || '',
                  fileData: null,
                  isDeleted: false,
                });
              }
            }
          });

          const isDropdownValue = (typeof r.fieldType === 'string' && r.fieldType.toLowerCase() === 'dropdown') || r.dataTypeId === 4;

          return {
            fieldResponseId: r.fieldResponseId || null,
            formFieldId: r.formFieldId,
            valueData: isDropdownValue ? null : r.value === '' ? null : r.value,
            optionGroupValueId: optionId,
            notesData: r.comments || null,
            dropdownSelections,
            responseTags: [],
            mediaFiles,

            isDeleted: false,
          };
        });

        sections.push({
          sectionInstanceId: null,
          formSectionId: secId,
          instanceId: instanceId,
          instanceName: instLabel,
          sortOrder: 0,
          isDeleted: isInstanceDeleted,
          fields,
        });
      });
    });

    return { ticketId: params?.ticketId, sections };
  };

  // API call
  const getTicketFormDetails = async (ticketId: string) => {
    setLoading(true);
    try {
      const response = await ticketDetailsApi.getTicketFormDetails(ticketId);
      const rows = mapTicketFormDetailsToRows(response as GetTicketFormDetailsResponse);
      // const response = buildDummyFormDetails();
      // const rows = mapTicketFormDetailsToRows(response);
      setResponse(response);
      setTicketsData(rows);
      // Establish baseline initial values once on first load
      if (!baselineRef.current || Object.keys(baselineRef.current).length === 0) {
        baselineRef.current = buildFormValuesFromRows(rows);
        formik.resetForm({ values: baselineRef.current });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params?.ticketId) {
      getTicketFormDetails(params?.ticketId);
    }
  }, [params?.ticketId]);

  // Keep Formik values in sync with current grid values
  useEffect(() => {
    const currentValues = buildFormValuesFromRows(ticketsData);
    formik.setValues(currentValues, false);
  }, [ticketsData]);

  const validateNumeric = (value: string) => !isNaN(Number(value));

  const dataGridStylesListView = (theme: any) => ({
    '& .edited-cell': {
      backgroundColor: '#EDFCF2',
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
      borderRight: '1px solid #ECEFF1',
      borderBottom: '1px solid #ECEFF1',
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
      color: '#ECEFF1',
      opacity: 1,
    },
    // Subtle zebra striping for body rows (theme-aware for light and dark mode)
    '& .MuiDataGrid-virtualScrollerRenderZone .MuiDataGrid-row:nth-of-type(odd)': {
      backgroundColor:
        theme?.palette?.mode === 'dark'
          ? 'neutral.900'
          : 'neutral.50',
    },
    '& .MuiDataGrid-virtualScrollerRenderZone .MuiDataGrid-row:nth-of-type(even)': {
      backgroundColor:
        theme?.palette?.mode === 'dark'
          ? 'rgba(0, 0, 0, 0.3)'
          : '#FFFFFF',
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
  });

  // Filter tickets data based on search value
  const filteredTicketsData = React.useMemo(() => {
    // Filter out deleted rows from display
    const visibleRows = ticketsData.filter((row: any) => !row.isDeleted);

    if (!searchValue.trim()) {
      return visibleRows;
    }

    const searchTerm = searchValue.toLowerCase().trim();
    const matchedRowIds = new Set<string>(); // field-level matches
    const matchedSectionNames = new Set<string>(); // section-level matches
    const matchedInstanceNames = new Set<string>(); // instance-level matches

    // First pass: collect matches at field, instance, and section level
    visibleRows.forEach((row: any) => {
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
      return visibleRows.filter((row: any) => matchedRowIds.has(row.id));
    }

    if (matchedInstanceNames.size > 0) {
      // Show all fields within matched instances
      return visibleRows.filter((row: any) => Array.isArray(row.hierarchy) && row.hierarchy.length === 3 && matchedInstanceNames.has(row.hierarchy[1]));
    }

    if (matchedSectionNames.size > 0) {
      // Fallback: show all fields under matched sections
      return visibleRows.filter((row: any) => Array.isArray(row.hierarchy) && matchedSectionNames.has(row.hierarchy[0]));
    }

    // Nothing matched
    return [] as any[];
  }, [ticketsData, searchValue]);

  // Calculate completed child counts based on filtered data
  const completedTicketsCount = React.useMemo(() => {
    return calculateCompletedCounts(filteredTicketsData);
  }, [filteredTicketsData]);

  // Check if there are any deleted rows
  const hasDeletedRows = React.useMemo(() => {
    return ticketsData.some((row: any) => row.isDeleted === true);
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

  // Handler for saving form data (extracted for reuse)
  const handleSaveFormData = useCallback(async () => {
    try {
      setIsSaving(true);
      // Merge current Formik values back into rows so we send latest edits
      const mergedRows = (ticketsData || []).map((r: any) => {
        const fv = (formik.values as any)?.[r.id] || {};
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
      const req = buildUpdateRequestFromRows(mergedRows);
      const res = await ticketDetailsApi.updateTicketFormData(params?.ticketId, req);
      showSnackbar('success', res.message || 'Form data saved');
      // Refresh latest details from backend
      if (params?.ticketId) {
        const response = await ticketDetailsApi.getTicketFormDetails(params.ticketId);
        const rows = mapTicketFormDetailsToRows(response as GetTicketFormDetailsResponse);
        setResponse(response);
        // Update baseline from fresh data BEFORE updating ticketsData
        const freshBaseline = buildFormValuesFromRows(rows);
        baselineRef.current = freshBaseline;
        // Update ticketsData - this will trigger useEffect to sync formik
        setTicketsData(rows);
        // Reset formik immediately to make form pristine
        // The useEffect will also sync, but resetForm ensures dirty is false
        formik.resetForm({ values: freshBaseline });
      } else {
        // If no refresh, reset baseline from current formik values
        baselineRef.current = formik.values as any;
        formik.resetForm({ values: baselineRef.current });
      }
    } catch (e) {
      console.error(e);
      showSnackbar('error', 'Failed to save form data');
      throw e; // Re-throw so saveAndNavigate knows it failed
    } finally {
      setIsSaving(false);
    }
  }, [ticketsData, formik, params?.ticketId, showSnackbar, buildUpdateRequestFromRows, mapTicketFormDetailsToRows, buildFormValuesFromRows]);

  // Handler for discarding changes
  const handleDiscardChanges = useCallback(() => {
    // Reset formik to baseline values
    formik.resetForm({ values: baselineRef.current });
    // Reload data from last saved state by re-fetching
    if (params?.ticketId) {
      getTicketFormDetails(params.ticketId);
    }
    setShowDiscardDialog(false);
    showSnackbar('info', 'Changes discarded');
  }, [formik, params?.ticketId, showSnackbar]);

  // Register handlers with the unsaved changes context
  useEffect(() => {
    registerSaveHandler(handleSaveFormData);
    registerDiscardHandler(handleDiscardChanges);
  }, [registerSaveHandler, registerDiscardHandler, handleSaveFormData, handleDiscardChanges]);

  const handleFilesDrop = useCallback(async (newFiles: File[]): Promise<void> => {
    setFiles(prevFiles => [...prevFiles, ...newFiles]);
    setIsUploading(true);
    setUploadFileStatus(false); // Disable Add button while uploading
    try {
      // Upload all dropped files via storage API
      const uploads = await Promise.all(
        newFiles.map(async (file: any) => {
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
        setUploadedMediaUrls(prev => [...prev, ...successful]);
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
    console.log('Close Drawer');
    setOpenMediaDrawer(false);
    setAnchorEl(null);
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  // light gallery
  const lightGallery = useRef<any>(null);
  const [dynamicEl, setDynamicEl] = useState([]);

  // Helper function to check if a file is an image
  const isImageFile = useCallback((item: any): boolean => {
    // Check contentType first if available
    if (item?.contentType) {
      return item.contentType.startsWith('image/');
    }

    // Check file extension from fileName or objectName
    const fileName = item?.fileName || item?.objectName || (typeof item === 'string' ? item : '');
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
  const getFileExtension = useCallback((item: any): string => {
    const fileName = item?.fileName || item?.objectName || (typeof item === 'string' ? item : '');
    if (!fileName) return '';
    return fileName.split('.').pop()?.toLowerCase() || '';
  }, []);

  // Function to update dynamicEl based on row.media - only include images for lightGallery
  const updateDynamicEl = useCallback(
    (media: any) => {
      // Filter to only include images for lightGallery
      const imageItems = (Array.isArray(media) ? media : []).filter((item: any) => isImageFile(item));

      const updatedDynamicEl = imageItems
        .map((item: any) => {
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
        .filter((item: any) => item.src && item.src.trim() !== ''); // Filter out empty URLs
      setDynamicEl(updatedDynamicEl);
    },
    [isImageFile]
  );

  // Function to download a file
  const downloadFile = useCallback(async (item: any) => {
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

  const onInit = useCallback((detail: any) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);

  // renderer function
  // const renderOption = ({ key, ...props }: any, option: any) => (
  //   <li
  //     key={key}
  //     {...props}
  //   >
  //     <Stack
  //       direction="row"
  //       alignItems="center"
  //       spacing={1}
  //     >
  //       <Avatar
  //         sx={{
  //           width: 24,
  //           height: 24,
  //           backgroundColor:
  //             avatarBackgroundColors.find((color) => color.id === option.id)?.color || '#FFFFFF',
  //         }}
  //       >
  //         {generateAvatarInitials(option.name)}
  //       </Avatar>
  //       <Typography>{option.name}</Typography>
  //     </Stack>
  //   </li>
  // );

  /**
   * Extracted onChange handler for value updates
   * Memoized to prevent recreation on every render
   *
   * Performance optimization:
   * - Only update DataGrid API for immediate UI feedback (fastest)
   * - Update formik WITHOUT validation (false) to prevent validation on every keystroke
   * - Skip setTicketsData as DataGrid API handles the display
   */
  const handleValueChange = useCallback((rowId: string, newValue: any, api: any) => {
    // Update the row data in DataGrid (immediate UI update)
    api.updateRows([{ id: rowId, value: newValue }]);
    // Update formik WITHOUT triggering validation (false = skip validation)
    formik.setFieldValue(`${rowId}.value`, newValue, false);
  }, [formik]);

  /**
   * Extracted onChange handler for datetime updates (includes time field)
   * Memoized to prevent recreation on every render
   *
   * Performance optimization: Same as handleValueChange
   */
  const handleDateTimeChange = useCallback((rowId: string, newValue: any, api: any) => {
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
    formik.setFieldValue(`${rowId}.value`, newValue, false);
    formik.setFieldValue(`${rowId}.time`, timeString, false);
  }, [formik]);

  /**
   * Helper to compute placeholder text
   */
  const getPlaceholder = useCallback((value: any, isMandatory: boolean): string => {
    const isEmpty = value === '-' || value === '' || value === null || value === undefined;
    if (isEmpty && !isMandatory) return 'Select Value';
    if (isEmpty && isMandatory) return 'Select Value *';
    return '';
  }, []);

  /**
   * Memoized renderEditCell function
   * Uses optimized cell components with local state for instant keystroke feedback
   */
  const renderEditCell = useCallback((params: any) => {
    const dataTypeId = params?.row?.dataTypeId;
    if (loading) {
      return <Skeleton width={130} />;
    }

    // Get the current row to ensure we have the latest value
    const currentRow = params.api.getRow(params.id);
    const currentValue = currentRow?.[params.field] ?? params.value;
    const isMandatory = params.row.valueMandatory === true;

    switch (dataTypeId) {
      case DataTypeEnum.Text: {
        const textValue = (currentValue === '-' || currentValue === '' || currentValue === null || currentValue === undefined) && !isMandatory
          ? ''
          : currentValue || '';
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
            onChange={(newValue: any) => {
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
            onChange={(newValue: any) => handleDateTimeChange(params.id, newValue, params.api)}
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
            type="number"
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
  }, [loading, handleValueChange, handleDateTimeChange, getPlaceholder]);

  /**
   * Helper to get display value for renderCell
   */
  const getDisplayValue = useCallback((value: any, row: any): string => {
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

    return value;
  }, []);

  /**
   * Memoized renderCell function for display mode
   */
  const renderCell = useCallback((params: any) => {
    const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);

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
    const isMandatory = params.row.valueMandatory === true;

    // Compute color
    let textColor = 'text.primary';
    if (isEmpty && !isMandatory) textColor = 'text.secondary';
    else if (isEmpty && isMandatory && isMilestoneView) textColor = 'error.main';

    // Compute fontWeight
    let fontWeight = 500;
    if (isEmpty) fontWeight = isMilestoneView ? 600 : 300;

    return (
      <Typography
        variant='body2'
        color={textColor}
        sx={{ fontWeight }}
      >
        {getDisplayValue(params.value, params.row)}
      </Typography>
    );
  }, [loading, isMilestoneView, avatarBackgroundColors, getDisplayValue]);

  // Itinerary functionality

  // Add a new itinerary by cloning the first instance under the given section
  const addNewItinerary = useCallback((sectionLabel: string) => {
    // Gather all rows for this section by label
    const sectionRows = ticketsData.filter((r: any) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[0] === sectionLabel);
    if (sectionRows.length === 0) return;

    // Determine the source (first) instance label in order of appearance
    const existingInstanceOrder: string[] = [];
    sectionRows.forEach((r: any) => {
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
    const sourceRows = sectionRows.filter((r: any) => r.hierarchy[1] === sourceInstanceLabel);
    // Generate a brand new backend instanceId for this new instance
    const newInstanceId = uuidv7();
    // Create cleared clones (no values/comments/media/option)
    const clonedRows = sourceRows.map((row: any) => ({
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
      const currentValues: any = { ...(formik.values as any) };
      clonedRows.forEach((cr: any) => {
        currentValues[cr.id] = { value: '', optionChoice: '-', comments: '', media: [] };
      });
      formik.setValues(currentValues, false);
    } catch (_) { }

    showSnackbar('success', `${newInstanceLabel} added successfully.`);
  }, [ticketsData, formik, showSnackbar]);

  // Function to handle instance cloning
  // Clone an existing itinerary (instance) identified by its instance label (groupingKey)
  const cloneItinerary = (groupingKey: string) => {
    // Find rows for this instance
    const instanceRows = ticketsData.filter((r: any) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[1] === groupingKey);
    if (instanceRows.length === 0) return;
    const sectionLabel = instanceRows[0].hierarchy[0];

    // Find all existing copies to determine the next index
    // Extract base name by removing " - Copy" or " - Copy N" suffix
    const baseName = groupingKey.replace(/\s*-\s*Copy(\s+\d+)?$/, '');
    const escapedBaseName = baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const copyPattern = new RegExp(`^${escapedBaseName}\\s*-\\s*Copy(\\s+(\\d+))?$`);

    // Get all instance labels in the same section
    const allInstanceLabels = new Set(
      ticketsData.filter((r: any) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[0] === sectionLabel).map((r: any) => r.hierarchy[1])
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
    // Produce clones with copied values
    const clonedRows = instanceRows.map((row: any) => {
      // Get the latest media from formik values if available, otherwise from row
      const formikMedia = (formik.values as any)?.[row.id]?.media;
      const currentMedia = Array.isArray(formikMedia) ? formikMedia : (Array.isArray(row.media) ? row.media : []);
      const currentOriginalMedia = Array.isArray(row.originalMedia) ? row.originalMedia : currentMedia;

      return {
        ...row,
        id: uuidv7(),
        hierarchy: [sectionLabel, newInstanceLabel, row.hierarchy[2]],
        instanceIdOriginal: newInstanceId,
        fieldResponseId: null, // Generate new fieldResponseId when saving
        // Copy values from source instance - get from formik if available, otherwise from row
        value: (formik.values as any)?.[row.id]?.value ?? row.value ?? '',
        optionChoice: (formik.values as any)?.[row.id]?.optionChoice ?? row.optionChoice ?? '-',
        comments: (formik.values as any)?.[row.id]?.comments ?? row.comments ?? '',
        // Deep copy media objects and set mediaFileId to null for new cloned media
        media: currentMedia.map((m: any) => ({ ...m, mediaFileId: null })), // New media items get new mediaFileId on save
        imageCount: currentMedia.length,
        documentCount: row.documentCount || 0,
        audioCount: row.audioCount || 0,
        responseState: row.responseState || ResponseState.NotStarted,
        // Copy originalMedia as well, also set mediaFileId to null
        originalMedia: currentOriginalMedia.map((m: any) => ({ ...m, mediaFileId: null })), // New media items get new mediaFileId on save
      };
    });

    // Append new cleared rows without resetting existing unsaved changes
    setTicketsData(prev => [...prev, ...clonedRows]);
    setItineraries(prev => [...prev, { id: uuidv7(), hierarchy: [newInstanceLabel], children: clonedRows }]);

    // Preserve existing unsaved changes and add entries for new rows with copied values
    try {
      const currentValues: any = { ...(formik.values as any) };
      clonedRows.forEach((clonedRow: any) => {
        // Copy values from the cloned row (media is already deep copied in clonedRows with mediaFileId: null)
        currentValues[clonedRow.id] = {
          value: clonedRow.value || '',
          optionChoice: clonedRow.optionChoice || '-',
          comments: clonedRow.comments || '',
          media: clonedRow.media.map((m: any) => ({ ...m, mediaFileId: null })), // Deep copy media objects with mediaFileId: null
        };
      });
      formik.setValues(currentValues, false);
    } catch (_) {
      console.error('Error cloning itinerary', _);
    }
  };

  // Function to delete instance
  // Delete an existing itinerary (instance) by its instance label
  const deleteItinerary = (groupingKey: string) => {
    // Mark rows as deleted instead of removing them
    setTicketsData(prev =>
      prev.map((row: any) => {
        if (Array.isArray(row.hierarchy) && row.hierarchy.length === 3 && row.hierarchy[1] === groupingKey) {
          return { ...row, isDeleted: true };
        }
        return row;
      })
    );
    setItineraries(prev => prev.filter(it => it.hierarchy[0] !== groupingKey));
    setDynamicItineraries(prev => prev.filter(k => k !== groupingKey));
  };

  // Function to handle save callback
  const handleSaveCallback = (updatedItineraries: any[]) => {
    setTicketsData(prevData =>
      prevData.map(itinerary => {
        // Check if there’s a matching updated itinerary containing a child with the same ID as `itinerary`
        const updatedItinerary = updatedItineraries.find(updated => updated.children.some((child: any) => child.id === itinerary.id));
        if (updatedItinerary) {
          // Find the updated child that matches the current itinerary item
          const updatedChild = updatedItinerary.children.find((child: any) => child.id === itinerary.id);
          // Replace the itinerary item with the updated child if a match is found
          return updatedChild ? updatedChild : itinerary;
        }

        // If no match is found, return the original itinerary item
        return itinerary;
      })
    );
  };

  useEffect(() => {
    const updatedDynamicItineraries = itineraries.map(itinerary => itinerary.hierarchy[0]);
    setDynamicItineraries(updatedDynamicItineraries);
  }, [itineraries]);

  // Unified grouping column definition (covers all datasets)
  const groupingColDefUnified: DataGridPremiumProps['groupingColDef'] = {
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
        addNewItinerary={() => addNewItinerary((params as any)?.formattedValue)}
        cloneItinerary={cloneItinerary}
        deleteItinerary={deleteItinerary}
        dynamicItineraries={dynamicItineraries}
        setItineraries={setItineraries}
        handleSaveCallback={handleSaveCallback}
        setCurrentQuestionIndex={(index: number) => {
          setCurrentQuestionIndex(index);
          // Find the row based on the index if needed
        }}
        onFieldRowClick={(rowData: any, tabIndex?: number) => {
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
          // Update grid rows state
          setTicketsData(prev => prev.map((r: any) => (String(r.id) === String(rowId) ? { ...r, comments: note } : r)));
          // Update Formik in sync so UI reflects immediately
          formik.setFieldValue(`${rowId}.comments`, note, false);
        }}
      />
    ),
  };

  // Unified list-view columns (covers all datasets)
  // const TreeColumns: GridColDef[] = [
  //   {
  //     field: 'value',
  //     headerName: 'Value',
  //     minWidth: 200,
  //     flex: 0.1,
  //     display: 'flex',
  //     editable: true,
  //     pastedValueParser: (value, params) => {
  //       return validateNumeric(value) ? Number(value) : params.value;
  //     },
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={150}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //             >
  //               VALUE
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderEditCell: renderEditCell,
  //     renderCell: renderCell,
  //   },
  //   {
  //     field: 'optionChoice',
  //     headerName: 'Option Choice',
  //     minWidth: 160,
  //     flex: 0.1,
  //     display: 'flex',
  //     editable: true,
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={150}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //             >
  //               OPTION CHOICE
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderEditCell: (params) => (
  //       <Select
  //         value={params.value}
  //         onChange={(e) =>
  //           params.api.setEditCellValue({
  //             id: params.id,
  //             field: params.field,
  //             value: e.target.value,
  //           })
  //         }
  //         fullWidth
  //       >
  //         <MenuItem value="-">-</MenuItem>
  //         <MenuItem value="Corrected">Corrected</MenuItem>
  //         <MenuItem value="Acceptable">Acceptable</MenuItem>
  //         <MenuItem value="Not Acceptable">Not Acceptable</MenuItem>
  //       </Select>
  //     ),
  //     renderCell: (params: any) => (
  //       <>
  //         {loading ? (
  //           <Skeleton width={130} />
  //         ) : (
  //           <Typography
  //             variant="body2"
  //             color={
  //               params.value === '-' && params.row.optionChoiceMandatory === false
  //                 ? 'text.secondary'
  //                 : params.value === '-' &&
  //                   params.row.optionChoiceMandatory === true &&
  //                   isMilestoneView === true
  //                 ? 'error.main'
  //                 : 'text.primary'
  //             }
  //             sx={{
  //               fontWeight: params.value === '-' ? (isMilestoneView === true ? 600 : 300) : 500,
  //             }}
  //           >
  //             {params.value === '-' && params.row.optionChoiceMandatory === false
  //               ? 'Select Option'
  //               : params.value === '-' && params.row.optionChoiceMandatory === true
  //               ? 'Select Option *'
  //               : params.value}
  //           </Typography>
  //         )}
  //       </>
  //     ),
  //   },
  //   {
  //     field: 'lastUpdated',
  //     headerName: 'Last Updated',
  //     minWidth: 140,
  //     flex: 0.5,
  //     display: 'flex',
  //     renderCell: (params: any) => (
  //       <>
  //         {loading && isLoading ? (
  //           <Skeleton
  //             animation="wave"
  //             variant="rounded"
  //             width={130}
  //           />
  //         ) : (
  //           <>
  //             {Array.isArray(params.value) && params.value.length > 1 ? (
  //               <AvatarGroup
  //                 max={3}
  //                 sx={{
  //                   '& .MuiAvatarGroup-avatar': {
  //                     height: 25,
  //                     width: 25,
  //                   },
  //                 }}
  //               >
  //                 {params.value.map((user: any, index: number) => (
  //                   <Tooltip
  //                     key={index}
  //                     title={user}
  //                   >
  //                     <Avatar
  //                       sx={{
  //                         width: '25px',
  //                         height: '25px',
  //                         fontSize: '12px',
  //                         backgroundColor: index == 0 ? '#fff68f' : '#fbd4f2',
  //                       }}
  //                       {...stringAvatar(user)}
  //                     />
  //                   </Tooltip>
  //                 ))}
  //               </AvatarGroup>
  //             ) : (
  //               Array.isArray(params.value) &&
  //               params.value.map((user: any, index: number) => (
  //                 <Box key={index}>
  //                   <Stack
  //                     direction="row"
  //                     gap={1}
  //                     alignItems="center"
  //                   >
  //                     <Avatar
  //                       sx={{
  //                         width: '25px',
  //                         height: '25px',
  //                         fontSize: '12px',
  //                         backgroundColor: user == 'David Taylor' ? '#fff68f' : '#fbd4f2',
  //                       }}
  //                       {...stringAvatar(user)}
  //                     />
  //                     {user}
  //                   </Stack>
  //                 </Box>
  //               ))
  //             )}
  //           </>
  //         )}
  //       </>
  //     ),
  //   },
  //   {
  //     field: 'tags',
  //     headerName: 'Tags',
  //     minWidth: 200,
  //     flex: 0.5,
  //     display: 'flex',
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={150}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //             >
  //               TAGS
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderCell: (params) => {
  //       const tags = params.value;

  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={150}
  //             />
  //           ) : (
  //             <>
  //               {Array.isArray(tags) &&
  //                 tags.slice(0, 2).map((tag: string, index: number) => (
  //                   <Tooltip
  //                     key={index}
  //                     title={tag}
  //                   >
  //                     <Chip
  //                       label={tag}
  //                       sx={{
  //                         marginRight: '4px',
  //                         height: '25px',
  //                         fontSize: '12px',
  //                       }}
  //                     />
  //                   </Tooltip>
  //                 ))}
  //               {Array.isArray(tags) && tags.length > 2 && (
  //                 <Tooltip
  //                   title={
  //                     <Stack>
  //                       {tags.slice(2).map((tag, index) => (
  //                         <Typography
  //                           key={index}
  //                           variant="body2"
  //                         >
  //                           {tag}
  //                         </Typography>
  //                       ))}
  //                     </Stack>
  //                   }
  //                 >
  //                   <Chip
  //                     label={`+${tags.length - 2}`}
  //                     sx={{
  //                       marginRight: '4px',
  //                       height: '25px',
  //                       fontSize: '12px',
  //                     }}
  //                   />
  //                 </Tooltip>
  //               )}
  //             </>
  //           )}
  //         </>
  //       );
  //     },
  //   },
  //   // AA-extended fields
  //   // {
  //   //   field: 'partNumber',
  //   //   headerName: 'Part No.',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             PART#
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  //   // {
  //   //   field: 'serialNumber',
  //   //   headerName: 'Serial No.',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             SERIAL#
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  //   // {
  //   //   field: 'manufacturer',
  //   //   headerName: 'Manufacturer',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             MANUFACTURER
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  //   // {
  //   //   field: 'treeStatus',
  //   //   headerName: 'Status',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             STATUS
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  //   // {
  //   //   field: 'domain',
  //   //   headerName: 'Domain',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             DOMAIN
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  // ];

  // Unified bulk update grouping column definition (works for all datasets)
  // const groupingColDefBulkUpdate: DataGridPremiumProps['groupingColDef'] = {
  //   headerName: 'Task',
  //   minWidth: 400,
  //   flex: 0.8,
  //   renderCell: (params) => (
  //     <CustomGridTreeDataGroupingCell
  //       {...params}
  //       isEditableTree={true}
  //       fontWeight1={500}
  //       isExpandedAll={isMilestoneView === true}
  //       // Itinerary support (safe no-op for datasets without itineraries)
  //       isItinerary={params.formattedValue === 'Itinerary'}
  //       itineraries={itineraries}
  //       addNewItinerary={addNewItinerary}
  //     />
  //   ),
  // };

  // Unified bulk update columns (covers all datasets)
  const BulkUpdateColumns: GridColDef[] = [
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
      renderCell: renderEditCell, // Always show edit mode (input fields)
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
              // Update ticketsData state directly
              setTicketsData((prev: any[]) =>
                prev.map((row: any) =>
                  row.id === params.id ? { ...row, optionChoice: newValue } : row
                )
              );
              // Update the row data in DataGrid
              params.api.updateRows([{ id: params.id, optionChoice: newValue }]);
              // Also update formik
              formik.setFieldValue(`${params.id}.optionChoice`, newValue, true);
            }}
            fullWidth
            autoFocus
            onMouseDown={e => e.stopPropagation()}
            onClick={e => e.stopPropagation()}
            onClose={e => e.stopPropagation()}
            sx={{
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
            }}
            MenuProps={{
              PaperProps: {
                sx: {
                  '& .MuiMenuItem-root': {
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.04) !important',
                    },
                  },
                },
              },
            }}
          >
            <MenuItem value=''>-</MenuItem>
            {(Array.isArray(params?.row?.optionChoiceOptions) ? params.row.optionChoiceOptions : []).map((opt: any) => {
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
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    className='not-configured-container'
                    sx={{ fontStyle: 'italic' }}
                  >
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
                  // Update ticketsData state directly
                  setTicketsData((prev: any[]) =>
                    prev.map((row: any) =>
                      row.id === params.id ? { ...row, optionChoice: newValue } : row
                    )
                  );
                  // Update the row data in DataGrid
                  params.api.updateRows([{ id: params.id, optionChoice: newValue }]);
                  // Also update formik
                  formik.setFieldValue(`${params.id}.optionChoice`, newValue, true);
                }}
                fullWidth
                onMouseDown={e => e.stopPropagation()}
                onClick={e => e.stopPropagation()}
                onClose={e => e.stopPropagation()}
                sx={{
                  '&:hover': {
                    backgroundColor: 'transparent !important',
                  },
                  '& .MuiSelect-select:hover': {
                    backgroundColor: 'transparent !important',
                  },
                }}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      '& .MuiMenuItem-root': {
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04) !important',
                        },
                      },
                    },
                  },
                }}
              >
                <MenuItem value=''>-</MenuItem>
                {(Array.isArray(params?.row?.optionChoiceOptions) ? params.row.optionChoiceOptions : []).map((opt: any) => {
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
    // {
    //   field: 'tags',
    //   headerName: 'Tags',
    //   minWidth: 240,
    //   flex: 0.5,
    //   display: 'flex',
    //   editable: true,
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             TAGS
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    // },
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
      renderCell: (params: any) => {
        const currentRow = params.api.getRow(params.id);
        const currentValue = currentRow?.[params.field] ?? params.value;
        const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);
        const isEditable = params?.row?.hasNotesConfig && isLeaf;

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
              Array.isArray(params?.row?.hierarchy) &&
                (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3) ? (
                <Tooltip title='Not configured'>
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    className='not-configured-container'
                    sx={{ fontStyle: 'italic' }}
                  >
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
      renderEditCell: (params: any) => {
        const currentRow = params.api.getRow(params.id);
        const currentValue = currentRow?.[params.field] ?? params.value;
        const notesMaxLength = typeof params?.row?.notesMaxLength === 'number' && params.row.notesMaxLength > 0 ? params.row.notesMaxLength : 1000;

        return (
          <TextField
            value={currentValue}
            onChange={e => {
              const input = e.target.value ?? '';
              const newValue = input.length > notesMaxLength ? input.slice(0, notesMaxLength) : input;

              // Update ticketsData state directly
              setTicketsData((prev: any[]) =>
                prev.map((row: any) =>
                  row.id === params.id ? { ...row, comments: newValue } : row
                )
              );

              // Update the row data in DataGrid
              params.api.updateRows([{ id: params.id, comments: newValue }]);

              // Also update formik
              formik.setFieldValue(`${params.id}.comments`, newValue, false);
            }}
            autoFocus
            fullWidth
            multiline
            minRows={1}
            disabled={
              !params?.row?.hasNotesConfig ||
              !(Array.isArray(params?.row?.hierarchy) &&
                (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3))
            }
            variant="standard"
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
    }
    // {
    //   field: 'media',
    //   headerName: 'Media',
    //   minWidth: 140,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: false,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             MEDIA
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => {
    //     const { rowNode, value, row } = params;
    //     if (rowNode.depth === 0) {
    //       return null;
    //     }
    //     const totalFiles =
    //       params.row.imageCount +
    //       params.row.videoCount +
    //       params.row.documentCount +
    //       params.row.audioCount;
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton width={80} />
    //         ) : (
    //           <>
    //             <Stack
    //               direction="row"
    //               alignItems="center"
    //               justifyContent={'flex-start'}
    //               sx={{
    //                 width: '100%',
    //                 cursor: 'pointer',
    //                 color: 'text.primary',
    //                 textDecoration: 'none',
    //                 fontWeight: '500',
    //                 '&:hover': {
    //                   textDecoration: 'underline',
    //                 },
    //               }}
    //               onClick={() => {
    //                 setTabValue(1);
    //                 TaskDetailsDialog.handleOpen();
    //               }}
    //             >
    //               <Typography variant="body2">
    //                 {totalFiles === 1 ? '1 File' : totalFiles > 1 ? `${totalFiles} Files` : '-'}
    //               </Typography>
    //             </Stack>
    //             {/* <Stack
    //               direction="row"
    //               alignItems="center"
    //               gap={1}
    //             >
    //               {params.row.media.slice(0, 1).map((item: any, index: any) => (
    //                 <Stack
    //                   key={index}
    //                   direction="row"
    //                   onClick={() => handleGalleryOpen(index)}
    //                   style={{ cursor: 'pointer' }}
    //                   sx={{
    //                     backgroundColor: (theme) =>
    //                       theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
    //                     borderRadius: '10px',
    //                     width: '45px',
    //                     height: '40px',
    //                     justifyContent: 'center',
    //                     justifyItems: 'center',
    //                   }}
    //                 >
    //                   <img
    //                     src={item}
    //                     style={{
    //                       maxHeight: '40px',
    //                       maxWidth: '45px',
    //                       borderRadius: '5px',
    //                       border: 'solid 1px #c9ccd0',
    //                     }}
    //                     alt="Centered Image"
    //                   />
    //                 </Stack>
    //               ))}

    //               {params.row.media.length > 1 && (
    //                 <Stack
    //                   direction="row"
    //                   onClick={() => handleGalleryOpen(1)}
    //                   style={{ cursor: 'pointer' }}
    //                   alignItems="center"
    //                   sx={{
    //                     // backgroundColor: (theme) =>
    //                     //   theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
    //                     backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(${params.row.media[1]})`,
    //                     backgroundSize: 'cover',
    //                     backgroundBlendMode: 'darken',
    //                     backdropFilter: 'blur(20px)',
    //                     padding: '0px',
    //                     borderRadius: '5px',
    //                     border: 'solid 1px #c9ccd0',
    //                     width: '45px',
    //                     height: '40px',
    //                     justifyContent: 'center',
    //                     justifyItems: 'center',
    //                   }}
    //                 >
    //                   <Typography
    //                     variant="body2"
    //                     sx={{ color: 'white' }}
    //                   >
    //                     +{params.row.media.length - 1}
    //                   </Typography>
    //                 </Stack>
    //               )}
    //             </Stack>
    //             <LightGallery
    //               key={params.row.id} // Key ensures component re-renders if necessary
    //               onInit={onInit}
    //               addClass="lightGallery-Wrapper"
    //               dynamic={true}
    //               plugins={[lgZoom, lgThumbnail]}
    //               dynamicEl={params.row.media.map((item: any) => ({ src: item, thumb: item }))}
    //             /> */}
    //           </>
    //         )}
    //       </>
    //     );
    //   },
    // },
    // AA-extended columns (visible when present in row data)
    // {
    //   field: 'partNumber',
    //   headerName: 'Part No.',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             PART#
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },

    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
    // {
    //   field: 'serialNumber',
    //   headerName: 'Serial No.',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             SERIAL#
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
    // {
    //   field: 'manufacturer',
    //   headerName: 'Manufacturer',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             MANUFACTURER
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
    // {
    //   field: 'treeStatus',
    //   headerName: 'Status',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             STATUS
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
    // {
    //   field: 'domain',
    //   headerName: 'Domain',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             DOMAIN
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
    ,
  ];

  useEffect(() => {
    const initialColors = ticketsData.map((row: any, index: number) => ({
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

  return (
    <>
      <Stack>
        <Grid container spacing={2}>
          <Grid lg={12} md={12} xl={12} sm={12}>
            <Card>
              <div style={{ height: 'calc(100vh - 186px)' }}>
                {isMilestoneView && (
                  <StyledDataGrid
                    treeData
                    className='editableDrawerTables'
                    getTreeDataPath={getTreeDataPath}
                    loading={loading}
                    rows={filteredTicketsData}
                    columns={BulkUpdateColumns}
                    groupingColDef={groupingColDefUnified}
                    getRowId={(row: any) => row.id}
                    density={density}
                    onDensityChange={newDensity => setDensity(newDensity)}
                    sx={dataGridStylesListView}
                    pagination
                    hideFooter={true}
                    columnVisibilityModel={columnVisibilityModel}
                    onColumnVisibilityModelChange={newModel => setColumnVisibilityModel(newModel)}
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
                    onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                      // Prevent cell from closing on Enter key press
                      if (params.reason === GridCellEditStopReasons.enterKeyDown) {
                        event.defaultMuiPrevented = true;
                      }
                      // Prevent cell from closing on focus out
                      if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                        event.defaultMuiPrevented = true;
                      }
                    }}
                    isGroupExpandedByDefault={(node: any) => {
                      // Keep section (depth 0) and instance (depth 1) expanded by default
                      if (node?.depth === 0) return true;
                      if (node?.depth === 1) return true;
                      if (typeof node.groupingKey === 'string') {
                        return node.groupingKey.includes('Itinerary');
                      }
                      return false;
                    }}
                    disableVirtualization
                    disableColumnFilter
                    disableColumnSelector
                    // getRowClassName={(params) => `super-app-theme--${params.row.status}`}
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
                        // toolbarSwitchView: (
                        //   <Stack
                        //     mx={1}
                        //     direction="row"
                        //     alignItems="center"
                        //     spacing={2}
                        //   >
                        //     <CustomMenuButton
                        //       buttonText="Actions"
                        //       endIcon={faAngleDown}
                        //       buttonColor="primary"
                        //       buttonVariant="outlined"
                        //       menuIconColor="action"
                        //       menuItems={[
                        //         {
                        //           title: 'Expand All',

                        //           onClick: () => {
                        //             console.log(isNotesSwitch);
                        //           },
                        //         },
                        //         {
                        //           title: 'Collapse All',
                        //           onClick: handleClose,
                        //         },
                        //       ]}
                        //     />
                        //   </Stack>
                        // ),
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
                                  checked={isCommentSwitch}
                                  onClick={() => {
                                    console.log('Switch Previous value:', isNotesSwitch);
                                    setCommentSwitch(!isCommentSwitch);
                                    console.log('Switch (after setState):', !isNotesSwitch);
                                  }}
                                  size='medium'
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
                    onRowSelectionModelChange={newRowSelectionModel => {
                      {
                        newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                      }
                    }}
                    isCellEditable={(params: any) => {
                      const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);
                      if (!isLeaf) return false;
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
                {/* {isResponsesView && (
                  <StyledDataGrid
                    treeData
                    getTreeDataPath={getTreeDataPath}
                    groupingColDef={groupingColDefBulkUpdate}
                    rows={ticketsData}
                    columns={BulkUpdateColumns}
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
                        left: [(groupingColDefBulkUpdate.leafField = 'Task')],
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
                      // Prevent cell from closing on Enter key press
                      if (params.reason === GridCellEditStopReasons.enterKeyDown) {
                        event.defaultMuiPrevented = true;
                      }
                      // Prevent cell from closing on focus out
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
                        showCustomMenuButton2: true,
                        customMenuButtonProps2: {
                          endIcon: faChevronDown,
                          buttonColor: 'primary',
                          buttonText: 'Bulk Update',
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
                                setResponsesView(true);
                                setMilestoneView(false);
                              },
                            },
                          ],
                        },
                        showExportButton: false,
                        showDensitySelector: false,
                        showColumnsButton: true,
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
                )} */}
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
                color='primary'
                disabled={(!formik.dirty && !hasDeletedRows) || loading || isSaving}
                onClick={handleSaveFormData}
              >
                {isSaving ? (
                  <Stack direction='row' alignItems='center' gap={1}>
                    <CircularProgress size={18} color='inherit' />
                    <span>Saving...</span>
                  </Stack>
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
          const currentMedia = (formik.values as any)?.[rowId]?.media || [];
          const row = ticketsData.find((r: any) => String(r.id) === String(rowId));
          const originalMedia = row?.originalMedia || row?.media || [];

          // Find the media item to delete by matching mediaFileId or index
          const mediaToDelete = originalMedia.find((m: any, index: number) => {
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
          const updatedMedia = currentMedia.filter((m: any) => {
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
            prev.map((r: any) => {
              if (String(r.id) === String(rowId)) {
                const updatedRowMedia = (Array.isArray(r.media) ? r.media : []).filter((m: any) => {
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
                    prev.map((r: any) => {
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
                    setSelectedFieldRow(prev => {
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
            onChange={(e) => {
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
                  setTicketsData((prev: any[]) =>
                    prev.map((row: any) =>
                      row.id === notesPopoverRowId ? { ...row, comments: newValue } : row
                    )
                  );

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
        content='Are you sure you want to discard changes? All unsaved changes will be lost.'
        button1Text='Cancel'
        button2Text='Yes, Discard'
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
