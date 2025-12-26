'use client';

import React, {useEffect, useState} from 'react';
import {
  gridFilteredDescendantCountLookupSelector,
  GridRenderCellParams,
  GridRowId,
  useGridApiContext,
  useGridSelector,
} from '@mui/x-data-grid-premium';
import {
  Badge,
  Box,
  Button,
  Checkbox,
  Chip,
  ClickAwayListener,
  IconButton,
  InputAdornment,
  LinearProgress,
  Menu,
  MenuItem,
  Popover,
  Stack,
  styled,
  SvgIcon,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faClockRotateLeft, faCloudArrowUp, faCommentPlus, faNoteSticky, faFile} from '@fortawesome/pro-light-svg-icons';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { ResponseState } from '@/types/ticket-details';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {faNoteMedical, faXmark} from '@fortawesome/pro-regular-svg-icons';
import {faCircleArrowUp} from '@fortawesome/pro-solid-svg-icons';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CheckIcon from '@mui/icons-material/Check';

export interface RowType {
  hierarchy: any[];
  id: GridRowId;
  checkbox?: boolean;
  indeterminate?: boolean;
  name: string;
}

export interface CompletedCount {
  parentHierarchy: string;
  subChildParentHierarchy?: string;
  completedCount: number;
  subChildCompletedCount?: number;
  totalCount?: number;
  subChildTotalCount?: number;
}

export interface StyledBadgeProps {
  bgColor?: string;
}

const StyledBadge = styled(Badge)<StyledBadgeProps>(({ theme, bgColor }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: bgColor || theme.palette.primary.main,
    color: bgColor || theme.palette.primary.contrastText,
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
  },
  '@keyframes ripple': {
    '0%': {
      transform: 'scale(.8)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale(2.4)',
      opacity: 0,
    },
  },
}));

export interface CustomGridTreeDataGroupingCellProps extends GridRenderCellParams {
  isTreeSelection?: boolean;
  selectedLocation?: string;
  drawerClick?: () => void;
  isSimpleTree?: boolean;
  isTreeWithQuestions?: boolean;
  isEditableTree?: boolean;
  TaskDetailsDialog?: any;
  setDrawerOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  isCommentSwitch?: boolean;
  isNotesSwitch?: boolean;
  variant1?:
    | 'body1'
    | 'body2'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'subtitle1'
    | 'subtitle2'
    | 'caption'
    | 'overline'
    | 'inherit'; // Replace with the correct variant types
  color1?:
    | 'initial'
    | 'inherit'
    | 'primary'
    | 'secondary'
    | 'textPrimary'
    | 'textSecondary'
    | 'error'; // Replace with correct color types
  fontWeight1?: React.CSSProperties['fontWeight']; // Use CSSProperties to match valid CSS values
  setCurrentQuestionIndex?: React.Dispatch<React.SetStateAction<number>>;
  setTabValue?: React.Dispatch<React.SetStateAction<number>>;
  rowData?: any;
  onFieldRowClick?: (rowData: any, tabIndex?: number) => void;
  completedCountsArray?: CompletedCount[];
  isExpandedAll?: boolean;
  isCommentsShow?: boolean;
  isItinerary?: boolean;
  itineraries?: any[];
  addNewItinerary?: (dynamicChildValue: any) => void;
  cloneItinerary?: (itineraryId: any) => void;
  deleteItinerary?: (itineraryId: any) => void;
  dynamicItineraries?: any;
  setItineraries?: React.Dispatch<React.SetStateAction<any[]>>;
  handleSaveCallback?: (updatedItineraries: any[]) => void;
  showCheckBox?: boolean;
  lightGallery?: any;
  updateDynamicEl?: any;
  onOpenMediaDrawer?: (rowId: string) => void;
  onSaveNote?: (rowId: string, note: string) => void;
  getProxyImageUrlFromParts?: (imagePath: string | null | undefined) => string;
  downloadFile?: (item: any) => void;
  isImageFile?: (item: any) => boolean;
  getFileExtension?: (item: any) => string;
}
export const CustomGridTreeDataGroupingCell: React.FC<CustomGridTreeDataGroupingCellProps> = ({
  id,
  field,
  rowNode,
  formattedValue,
  row,
  api,
  isTreeSelection = false,
  selectedLocation,
  drawerClick = () => {},
  isSimpleTree = false,
  isTreeWithQuestions = false,
  isEditableTree = false,
  TaskDetailsDialog,
  isCommentSwitch = false,
  isNotesSwitch = false,
  setCurrentQuestionIndex,
  setTabValue,
  variant1 = 'subtitle2',
  color1 = 'primary',
  fontWeight1 = 600,
  setDrawerOpen,
  rowData,
  onFieldRowClick,
  completedCountsArray,
  isExpandedAll = false,
  isCommentsShow = false,
  isItinerary = false, // Flag to check if it's an itinerary
  itineraries = [],
  showCheckBox = false,
  addNewItinerary,
  cloneItinerary,
  deleteItinerary,
  dynamicItineraries,
  setItineraries,
  handleSaveCallback,
  lightGallery,
  updateDynamicEl,
  onOpenMediaDrawer,
  onSaveNote,
  getProxyImageUrlFromParts,
  downloadFile,
  isImageFile,
  getFileExtension,
}) => {
  const apiRef = useGridApiContext();
  const filteredDescendantCountLookup = useGridSelector(
    apiRef,
    gridFilteredDescendantCountLookupSelector
  );

  const filteredDescendantCount = filteredDescendantCountLookup[id] ?? 0;
  // console.log('filteredDescendantCount', filteredDescendantCount === 1);
  const theme = useTheme();
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const [open, setOpen] = React.useState<boolean>(false);
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [noteDraft, setNoteDraft] = useState<string>('');

  const [isChecked, setChecked] = useState<{ [key: string]: boolean }>({
    child1: false,
  });
  const [anyChecked, setAnyChecked] = useState(false);
  const [isCheckAll, setCheckAll] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(formattedValue);

  const handleCheckAll = (): void => {
    const newCheckAll = !isCheckAll;
    const newChecked = Object.keys(isChecked).reduce(
      (acc, key) => {
        acc[key] = newCheckAll;
        return acc;
      },
      {} as { [key: string]: boolean }
    );
    setChecked(newChecked);
    setCheckAll(newCheckAll);
  };

  const handleChildCheckboxChange = (key: string) => {
    setChecked((prev) => {
      const updatedChecked = { ...prev, [key]: !prev[key] };
      setAnyChecked(Object.values(updatedChecked).some(Boolean)); // Update anyChecked state
      return updatedChecked;
    });
  };

  useEffect(() => {
    const allChecked = Object.values(isChecked).every((checked) => checked);
    const anyChecked = Object.values(isChecked).some((checked) => checked);
    setCheckAll(allChecked);
  }, [isChecked]);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleDrawerOpen = () => {
    if (setDrawerOpen) {
      setDrawerOpen(true); // Open drawer
    }
  };

  const handleDrawerClose = () => {
    if (setDrawerOpen) {
      setDrawerOpen(false); // Close drawer
    }
  };

  const getAllRows = (): RowType[] => {
    const rows = apiRef.current.getAllRowIds().map((rowId) => {
      const rowModel = apiRef.current.getRow(rowId);
      return {
        hierarchy: rowModel.hierarchy,
        id: rowModel.id,
        checkbox: rowModel.checkbox,
        indeterminate: rowModel.indeterminate ?? false,
        name: rowModel.name,
      } as RowType;
    });
    return rows;
  };

  const getDescendants = (rowId: GridRowId, rowsTree: any): GridRowId[] => {
    const row = rowsTree.find((r: any) => r.id === rowId);
    if (!row) return [];

    const rowHierarchy = row.hierarchy;
    const descendants = rowsTree
      .filter((r: any) => {
        // Check if the current row's hierarchy starts with the target row's hierarchy
        return (
          r.hierarchy.length > rowHierarchy.length &&
          r.hierarchy
            .slice(0, rowHierarchy.length)
            .every((val: any, index: any) => val === rowHierarchy[index])
        );
      })
      .map((r: any) => r.id);

    return descendants;
  };

  const getAncestors = (rowId: GridRowId, rows: RowType[]): GridRowId[] => {
    const ancestors: GridRowId[] = [];
    const row = rows.find((r) => r.id === rowId);

    if (!row) return ancestors;

    for (let i = row.hierarchy.length - 1; i > 0; i--) {
      const ancestorHierarchy = row.hierarchy.slice(0, i);
      const ancestor = rows.find((r) => r.hierarchy.join(' > ') === ancestorHierarchy.join(' > '));
      if (ancestor) {
        ancestors.push(ancestor.id);
      }
    }

    return ancestors;
  };

  const calculateSelectedDescendants = (rowId: GridRowId): number => {
    const rowsTree = getAllRows();
    const descendants = getDescendants(rowId, rowsTree);
    return descendants.reduce((acc: number, descendantId) => {
      const row = apiRef.current.getRow(descendantId);
      return acc + (row?.checkbox ? 1 : 0);
    }, 0) as number;
  };
  const getDirectDescendants = (rowId: GridRowId, rowsTree: RowType[]): GridRowId[] => {
    const row = rowsTree.find((r) => r.id === rowId);
    if (!row) return [];

    const rowHierarchy = row.hierarchy;
    return rowsTree
        .filter((r) => {
          return (
              r.hierarchy.length === rowHierarchy.length + 1 &&
              r.hierarchy
                  .slice(0, rowHierarchy.length)
                  .every((val, index) => val === rowHierarchy[index])
          );
        })
        .map((r) => r.id);
  };

  const getSelectedDirectDescendantsNames = (rowId: GridRowId): string[] => {
    const rowsTree = getAllRows();
    const directDescendants = getDirectDescendants(rowId, rowsTree);
    return directDescendants
      .map((descendantId) => apiRef.current.getRow(descendantId))
      .filter((row) => row?.checkbox)
      .map((row) => row?.name || 'Unknown');
  };
  // Function to get descendants, modified to return a boolean for existence check
  const hasDescendants = (rowId: GridRowId, rowsTree: any): boolean => {
    const descendants = getDescendants(rowId, rowsTree);
    return descendants.length > 0;
  };

  const areAllDescendantsChecked = (rowId: GridRowId, rowsTree: any, apiRef: any): boolean => {
    const descendants = getDescendants(rowId, rowsTree);
    return descendants.every(
      (descendantId) => apiRef.current.getRow(descendantId)?.checkbox === true
    );
  };

  const areSomeDescendantsChecked = (rowId: GridRowId, rowsTree: any, apiRef: any): boolean => {
    const descendants = getDescendants(rowId, rowsTree);
    return descendants.some(
      (descendantId) => apiRef.current.getRow(descendantId)?.checkbox === true
    );
  };
  const handleCheckboxChange = (rowId: GridRowId, checked: boolean) => {
    const rowsTree = getAllRows();
    const descendants = getDescendants(rowId, rowsTree);
    const ancestors = getAncestors(rowId, rowsTree);

    const selectedDescendantsCount = calculateSelectedDescendants(rowId);

    // Safety check for descendants before using .map()
    if (descendants && Array.isArray(descendants)) {
      apiRef.current.updateRows([
        { id: rowId, checkbox: checked },
        ...descendants.map((id) => ({
          id,
          checkbox: checked,
          // indeterminate: !checked,
          selectedCount: selectedDescendantsCount,
        })),
      ]);
    } else {
      console.error('Descendants are not defined or not an array:', descendants);
    }
    // Update ancestors
    if (ancestors && Array.isArray(ancestors)) {
      apiRef.current.updateRows(
        ancestors.map((id) => ({
          id,
          checkbox: checked,
          indeterminate: !checked,
          selectedCount: selectedDescendantsCount,
        }))
      );
    } else {
      console.error('Ancestors are not defined or not an array:', ancestors);
    }

    // Update ancestors' partial check state
    ancestors.forEach((ancestorId) => {
      const allChecked = areAllDescendantsChecked(ancestorId, rowsTree, apiRef);
      const someDescendantsChecked = areSomeDescendantsChecked(ancestorId, rowsTree, apiRef);
      const selectedDescendantsCount = calculateSelectedDescendants(ancestorId);
      apiRef.current.updateRows([
        {
          id: ancestorId,
          checkbox: allChecked,
          indeterminate: someDescendantsChecked && !allChecked,
          selectedCount: selectedDescendantsCount,
        },
      ]);
    });
    // Update the selected descendants count for all descendants
    descendants.forEach((descendantId) => {
      const selectedDescendantsCount = calculateSelectedDescendants(descendantId);
      const selectedDescendantsCountRow = calculateSelectedDescendants(rowId);

      if (selectedDescendantsCountRow <= 0) {
        apiRef.current.updateRows([
          {
            id: rowId,
            checkbox: checked,
            indeterminate: false,
            selectedCount: selectedDescendantsCountRow,
          },
        ]);
      } else {
        apiRef.current.updateRows([
          {
            id: rowId,
            checkbox: checked,
            indeterminate: !checked,
            selectedCount: selectedDescendantsCountRow,
          },
        ]);
      }
      apiRef.current.updateRows([
        { id: descendantId, checkbox: checked, selectedCount: selectedDescendantsCount },
      ]);

      // console.log(
      //   `Descendant ${descendantId} has ${selectedDescendantsCount} selected descendants`
      // );
    });

    // Update the current row's state if it has no descendants
    if (!hasDescendants(rowId, rowsTree)) {
      apiRef.current.updateRows([{ id: rowId, checkbox: checked, indeterminate: !checked }]);
    }
  };

  useEffect(() => {
    if (isExpandedAll && rowNode?.type === 'group') {
      // Check if the row should be expanded
      const childrenExpanded = isExpandedAll || rowNode.childrenExpanded;

      apiRef.current.setRowChildrenExpansion(rowNode.id, childrenExpanded);
    }
  }, [isExpandedAll, isChecked]);

  //---------------------------------------------- Itinerary ------------------------------------------------------
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };
  const handleMenuClose: any = () => {
    setMenuAnchorEl(null);
  };

  const handleCloneItinerary = () => {
    if (cloneItinerary) {
      console.log('cloneItinerary', cloneItinerary);
      if (rowNode && 'groupingKey' in rowNode) {
        cloneItinerary(rowNode.groupingKey);
      }
    }
    handleMenuClose();
  };
  const handleDeleteItinerary = () => {
    if (deleteItinerary) {
      console.log('deleteItinerary', deleteItinerary);
      if (rowNode && 'groupingKey' in rowNode) {
        deleteItinerary(rowNode.groupingKey);
      }
    }
    handleMenuClose();
  };
  const handleAddItinerary = () => {
    if (addNewItinerary) {
      // Add the new itinerary
      addNewItinerary(`Itinerary ${itineraries.length + 1}`);
    }
  };

  // Ensure the current accordion (group row) stays expanded after adding
  const handleAddItineraryAndKeepOpen = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    handleAddItinerary();
    // Re-expand this group on next tick after rows update
    setTimeout(() => {
      try {
        if (rowNode && rowNode.type === 'group') {
          apiRef.current.setRowChildrenExpansion(rowNode.id, true);
        }
      } catch (_) {
        // no-op
      }
    }, 0);
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleEditChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEditValue(event.target.value);
    console.log('editValue', editValue);
  };

  const handleEditSave = () => {
    if (setItineraries) {
      setItineraries((prevItineraries) => {
        const updatedItineraries = prevItineraries.map((itinerary) => {
          if (
            rowNode &&
            'groupingKey' in rowNode &&
            itinerary.hierarchy[0] === rowNode.groupingKey
          ) {
            const updatedHierarchy = [editValue, ...itinerary.hierarchy.slice(1)];

            return {
              ...itinerary,
              hierarchy: updatedHierarchy, // Update the parent hierarchy
              children: itinerary.children.map((child: any) => ({
                ...child,
                hierarchy: [
                  child.hierarchy[0], // Keep the first element intact
                  editValue, // Update only the second element
                  ...child.hierarchy.slice(2), // Keep the rest intact
                ],
              })),
            };
          }
          return itinerary;
        });
        // Callback to update tempOVticketsData
        if (handleSaveCallback) {
          handleSaveCallback(updatedItineraries);
        }

        return updatedItineraries;
      });
      setIsEditing(false);
    }
  };
  // ----------------------------------------------------------------------------------------------------------

  const handleClick = (event: React.MouseEvent) => {
    if (rowNode.type !== 'group') return;
    apiRef.current.setRowChildrenExpansion(id, !rowNode.childrenExpanded);
    apiRef.current.setCellFocus(id, field);
    event.stopPropagation();
  };

  const openPopover = Boolean(anchorEl);
  const idPopover = openPopover ? 'simple-popover' : undefined;

  const handlePopoverClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const handleGalleryOpen = (index: number) => {
    if (lightGallery?.current && typeof lightGallery.current.openGallery === 'function') {
      // Update the dynamicEl in the main component with the current row.media
      // Only proceed if media exists and updateDynamicEl is available
      if (updateDynamicEl && Array.isArray(row?.media) && row.media.length > 0) {
        updateDynamicEl(row.media);
      }
      // Using a small delay to ensure the instance is fully initialized
      setTimeout(() => {
        try {
          if (lightGallery?.current?.openGallery) {
            lightGallery.current.openGallery(index);
          }
        } catch (error: any) {
          // Safely log error without accessing potentially undefined properties
          const errorMessage = error?.message || error?.toString() || 'Unknown error';
          console.error('Error opening gallery:', errorMessage);
        }
      }, 100);
    } else {
      console.error('LightGallery instance is not available or openGallery method is undefined.');
    }
  };

  // Helper function to handle media item click (all media types open drawer with media tab)
  const handleMediaItemClick = (item: any, originalIndex: number) => {
    // Always open the TaskDetailsDrawer with Media tab for all media types (images and files)
    if (onFieldRowClick && row) {
      // Open the drawer with the field row data and Media tab (index 1)
      onFieldRowClick(row, 1);
    }
  };

  // const calculateGroupProgress = (apiRef: any, children: any[]) => {
  //   if (!children || children.length === 0) return 0;
  //   const totalProgress = children.reduce((acc, childId) => {
  //     const row = apiRef.current.getRow(childId);
  //     const progressValue = parseFloat(row?.progress);
  //     return acc + (isNaN(progressValue) ? 0 : progressValue);
  //   }, 0);
  //   return Math.round(totalProgress / children.length);
  // };

  // const groupProgress =
  //   rowNode.type === 'group' ? calculateGroupProgress(apiRef, rowNode.children) : 0;

  const calculateGroupProgress = (apiRef: any, children: any[]) => {
    if (!children || children.length === 0) return { progress: 0, hasIncompleteChild: false };

    let hasIncompleteChild = false;
    const totalProgress = children.reduce((acc, childId) => {
      const row = apiRef.current.getRow(childId);
      const progressValue = parseFloat(row?.progress);

      // Update the hasIncompleteChild flag if progress is less than 100
      if (!isNaN(progressValue) && progressValue < 100) {
        hasIncompleteChild = true;
      }
      return acc + (isNaN(progressValue) ? 0 : progressValue);
    }, 0);

    const groupProgress = Math.round(totalProgress / children.length);

    return { progress: groupProgress, hasIncompleteChild };
  };

  // Calculate groupProgress and check if any child has incomplete progress
  const { progress: groupProgress, hasIncompleteChild } =
    rowNode.type === 'group'
      ? calculateGroupProgress(apiRef, rowNode.children)
      : { progress: 0, hasIncompleteChild: false };

  const rowModel = apiRef.current.getRow(id);
  //const checked = (allChecked || rowModel?.checkbox) ?? false;
  //const checked = (isToggleSelectAll || rowModel?.checkbox) ?? false;
  const checked = rowModel?.checkbox ?? false;
  const indeterminate = rowModel?.indeterminate ?? null;
  const selectedDescendantsCount = rowModel?.selectedCount ?? 0;
  const descendantValues = getSelectedDirectDescendantsNames(rowNode.id);

  let parentCount = null;
  let subChildParentCount = null;
  // Check if rowNode is a group node
  if (rowNode.type === 'group' && rowNode.groupingKey) {
    const groupingKey = String(rowNode.groupingKey).trim();
    parentCount = completedCountsArray?.find(
      (item) => item?.parentHierarchy === rowNode.groupingKey // Match based on the groupingKey (or key) from rowNode
    );
    subChildParentCount = completedCountsArray?.find(
      (item) => item?.subChildParentHierarchy?.trim() === groupingKey
    );
  }
  // if (rowNode.type === 'group' && rowNode.groupingKey) {
  //   parentCount = completedCountsArray?.find(
  //     (item) => item.parentHierarchy === rowNode.groupingKey // Match based on the groupingKey (or key) from rowNode
  //   );
  // }
  // const isDynamicItinerary = dynamicItineraries?.includes(rowNode?.groupingKey);
  const isDynamicItinerary =
    rowNode &&
    'groupingKey' in rowNode &&
    (
      dynamicItineraries?.includes(rowNode.groupingKey) ||
      // Also treat first-level instance groups (depth 1) as itineraries for UI actions
      rowNode.depth === 1
    );

  // const dynamicEl = rowData.flatMap((ticket: any, ticketIndex: number) =>
  //   ticket.media.map((mediaItem: any, mediaIndex: number) => ({
  //     src: mediaItem,
  //     thumb: mediaItem,
  //     id: ticketIndex, // Unique ID combining ticket and media indices
  //   }))
  // );

  // const lightGallery = useRef<any>(null);
  // const onInit = useCallback((detail: any) => {
  //   if (detail) {
  //     lightGallery.current = detail.instance;
  //   }
  // }, []);

  return (
    <>
      <Box sx={{ ml: rowNode.depth * 6, mt: -1 }}>
        <>
          {rowNode.type === 'group' && !isTreeSelection ? (
            <Stack
              direction="row"
              gap={2}
              alignItems="center"
              mt={1}
            >
              <IconButton
                onClick={handleClick}
                tabIndex={-1}
                size="small"
              >
                <ExpandMoreIcon
                  sx={{
                    transform:
                      'childrenExpanded' in rowNode && rowNode.childrenExpanded
                        ? 'rotate(180deg)'
                        : 'none',
                  }}
                />
              </IconButton>
              {showCheckBox && (
                <Checkbox
                  checked={isCheckAll}
                  indeterminate={!isCheckAll && Object.values(isChecked).some(Boolean)}
                  onChange={handleCheckAll}
                />
              )}
              {isDynamicItinerary ? (
                isEditing ? (
                  <TextField
                    value={editValue}
                    onChange={handleEditChange}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        handleEditSave();
                      } else if (event.key === ' ') {
                        event.stopPropagation(); // Prevents the row expansion/collapse when pressing Space
                      }
                    }}
                    // onBlur={handleEditSave}
                    variant="outlined"
                    size="small"
                    autoFocus
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            edge="end"
                            onClick={handleEditSave}
                            size="small"
                          >
                            <CheckIcon fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                ) : (
                  <Typography
                    variant="subtitle2"
                    color="primary"
                    onClick={handleEditClick}
                    sx={{ fontWeight: 600, cursor: 'pointer' }}
                  >
                    {editValue}
                  </Typography>
                )
              ) : (
                <Typography
                  variant="subtitle2"
                  color="primary"
                  sx={{ fontWeight: 600 }}
                >
                  {formattedValue}
                </Typography>
              )}
              {/* <Typography
                variant={variant1}
                color={color1}
                ml={showCheckBox ? -1 : 0}
                sx={{ fontWeight: fontWeight1 }}
              >
                {formattedValue}
              </Typography> */}
              {formattedValue === 'Pending Verification' && (
                <>
                  {Object.values(isChecked).some(Boolean) && (
                    <Stack
                      direction="row"
                      gap={1}
                      alignItems="center"
                      sx={{ height: '100%' }}
                    >
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                      >
                        Unverified
                      </Button>
                      <Button
                        variant="outlined"
                        color="success"
                        size="small"
                      >
                        Verified
                      </Button>
                    </Stack>
                  )}
                </>
              )}

              {/* {isTreeWithQuestions &&
                !isEditableTree &&
                isItinerary &&
                parentCount &&
                filteredDescendantCount > 0 && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    mx={1}
                  >
                  
                    {`${parentCount.completedCount} / ${filteredDescendantCount}`}
                  </Typography>
                )} */}

              {isItinerary && (
                <>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleAddItineraryAndKeepOpen}
                  >
                    {`Add ${formattedValue}`}
                  </Button>
                </>
              )}

              {!isEditableTree && (
                <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                  <Box sx={{ width: '100%', alignItems: 'center' }}>
                    <Stack
                      direction="row"
                      alignItems="center"
                    >
                      {/* Display count and progress for sections (depth 0) */}
                      {rowNode.depth === 0 &&
                        parentCount &&
                        parentCount.totalCount !== undefined &&
                        parentCount.totalCount > 0 && (
                          <>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              mx={1}
                            >
                              {`${parentCount.completedCount} / ${parentCount.totalCount}`}
                            </Typography>
                            <LinearProgress
                              color="success"
                              variant="determinate"
                              value={
                                parentCount.totalCount > 0
                                  ? Math.round((parentCount.completedCount / parentCount.totalCount) * 100)
                                  : 0
                              }
                              sx={{ height: 8, borderRadius: 5, width: '110px' }}
                            />
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              mx={1}
                            >
                              {parentCount.totalCount > 0
                                ? `${Math.round((parentCount.completedCount / parentCount.totalCount) * 100)}%`
                                : '0%'}
                            </Typography>
                          </>
                        )}
                      {isTreeWithQuestions &&
                        !isItinerary &&
                        rowNode.depth !== 0 &&
                        parentCount &&
                        filteredDescendantCount > 0 && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mx={1}
                          >
                            {/* Display completed and total child count */}
                            {`${parentCount.completedCount} / ${filteredDescendantCount}`}
                          </Typography>
                        )}
                      {isDynamicItinerary && subChildParentCount && filteredDescendantCount && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          mx={1}
                        >
                          {`${subChildParentCount?.subChildCompletedCount} / ${filteredDescendantCount}`}
                        </Typography>
                      )}
                      {!isItinerary && !showCheckBox && rowNode.depth !== 0 && (
                        <>
                          <LinearProgress
                            color="success"
                            variant="determinate"
                            value={groupProgress}
                            sx={{ height: 8, borderRadius: 5, width: '110px' }}
                          />
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mx={1}
                          >
                            {groupProgress}%
                          </Typography>
                        </>
                      )}
                      {isDynamicItinerary && (
                        <>
                          <IconButton onClick={handleMenuOpen}>
                            <MoreVertIcon />
                          </IconButton>
                          <Menu
                            anchorEl={menuAnchorEl}
                            open={Boolean(menuAnchorEl)}
                            onClose={handleMenuClose}
                          >
                            <MenuItem onClick={handleCloneItinerary}>Clone</MenuItem>
                            <MenuItem onClick={handleDeleteItinerary}>Delete</MenuItem>
                          </Menu>
                        </>
                      )}
                      {/* {!isItinerary &&
                        (!showCheckBox && (
                          <>
                            <LinearProgress
                              color="success"
                              variant="determinate"
                              value={groupProgress}
                              sx={{ height: 8, borderRadius: 5, width: '110px' }}
                            />
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              mx={1}
                            >
                              {groupProgress}%
                            </Typography>
                          </>
                        ))} */}
                      {rowNode.parent === 'Pending Verfication' && showCheckBox && (
                        <>
                          <LinearProgress
                            color="success"
                            variant="determinate"
                            value={groupProgress}
                            sx={{ height: 8, borderRadius: 5, width: '110px' }}
                          />
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mx={1}
                          >
                            {groupProgress}%
                          </Typography>
                        </>
                      )}
                      {/* {isCommentsShow && !isItinerary && (
                        <Tooltip title={'Add Comment'}>
                          <IconButton
                            size="small"
                            onClick={handlePopoverClick}
                          >
                            <SvgIcon
                              fontSize="small"
                              className="row-hover-icon" // Add a class for the icon
                              sx={{
                                color: 'text.secondary',
                                cursor: 'pointer',
                                width: '16px',
                                opacity: 0, // Initially hidden
                                transition: 'opacity 0.3s', // Smooth transition
                                ml: '8px',
                              }}
                            >
                              <FontAwesomeIcon icon={faCommentPlus} />
                            </SvgIcon>
                          </IconButton>
                        </Tooltip>
                      )} */}
                      {/* <Popover
                        id={idPopover}
                        open={openPopover}
                        anchorEl={anchorEl}
                        onClose={handlePopoverClose}
                        anchorOrigin={{
                          vertical: 'bottom',
                          horizontal: 'left',
                        }}
                      >
                        <Box sx={{ width: '270px' }}>
                          <Stack sx={{ width: '100%' }}>
                            <Stack
                              direction="row"
                              alignItems="center"
                              justifyContent="space-between"
                              p={2}
                              sx={{ borderBottom: 'solid 1px lightgray' }}
                            >
                              <Typography variant="body2">
                                <strong>Comments</strong>
                              </Typography>
                              <SvgIcon
                                fontSize="small"
                                sx={{
                                  color: 'text.secondary',
                                  cursor: 'pointer',
                                  width: '16px',
                                }}
                                onClick={handlePopoverClose}
                              >
                                <FontAwesomeIcon icon={faXmark} />
                              </SvgIcon>
                            </Stack>
                            <Stack
                              p={2}
                              sx={{ height: 'auto' }}
                            >
                              <TextField
                                sx={{ '& .MuiFilledInput-root': { padding: '8px' } }}
                                variant="filled"
                                size="small"
                                multiline
                                rows={3}
                                placeholder={'Add Comment'}
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                                InputProps={{
                                  endAdornment: (
                                    <InputAdornment position="end">
                                      <IconButton
                                        size="large"
                                        color={'primary'}
                                        sx={{ mt: 5 }}
                                        aria-label="clear note"
                                        onClick={() => {
                                          if (onSaveNote) {
                                            onSaveNote(String(id), noteDraft);
                                          }
                                          setNoteDraft('');
                                          handlePopoverClose();
                                        }}
                                        edge="end"
                                      >
                                        <FontAwesomeIcon icon={faCircleArrowUp} />
                                      </IconButton>
                                    </InputAdornment>
                                  ),
                                }}
                              />
                            </Stack>
                          </Stack>
                        </Box>
                      </Popover> */}
                    </Stack>
                  </Box>
                </Box>
              )}
            </Stack>
          ) : (
            <>
              {rowNode.type === 'leaf' && isItinerary && (
                <Stack
                  direction="row"
                  gap={2}
                  alignItems="center"
                  mt={1}
                >
                  {/* <IconButton
                    tabIndex={-1}
                    size="small"
                  >
                    <ExpandMoreIcon />
                  </IconButton> */}
                  <Box sx={{ width: 33 }} />
                  <Typography
                    variant={variant1}
                    color={color1}
                    sx={{ fontWeight: fontWeight1 }}
                  >
                    {formattedValue}
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleAddItineraryAndKeepOpen}
                  >
                    Add Itinerary
                  </Button>
                </Stack>
              )}
              {isSimpleTree && (
                <Stack
                  ml={4}
                  sx={{
                    width: '60%',
                    cursor: selectedLocation === 'All Locations' ? 'pointer' : 'pointer',
                    color: 'text.primary',
                    textDecoration: 'none',
                    fontWeight: '500',
                    '&:hover': {
                      textDecoration:
                        selectedLocation === 'All Locations' ? 'underline' : 'underline',
                    },
                  }}
                  onClick={() => {
                    selectedLocation !== 'All Locations'
                      ? TaskDetailsDialog.handleOpen()
                      : drawerClick();
                  }}
                >
                  {formattedValue}
                </Stack>
              )}
              {isEditableTree && (
                <Stack
                  height={56}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap={1}
                    sx={{
                      width: '100%',
                      color: 'text.primary',
                      textDecoration: 'none',
                      fontWeight: '500',
                    }}
                  >
                    <>
                      {row.responseState === ResponseState.Completed ? (
                        <Tooltip title="Completed">
                          <Box sx={{ display: 'inline-flex', cursor: 'pointer' }}>
                            <Checkbox
                              defaultChecked={true}
                              sx={{
                                padding: '0px !important',
                                fontSize: '16px',
                                pointerEvents: 'none',
                              }}
                              icon={<RadioButtonUncheckedIcon sx={{ fontSize: '16px' }} />}
                              checkedIcon={
                                <CheckCircleIcon
                                  color="success"
                                  sx={{ fontSize: '16px' }}
                                />
                              }
                            />
                          </Box>
                        </Tooltip>
                      ) : row.responseState === ResponseState.NotStarted ? (
                        <Tooltip title="Pending">
                          <Box sx={{ display: 'inline-flex', cursor: 'pointer' }}>
                            <RadioButtonUncheckedIcon sx={{ fontSize: '16px', color: 'action.disabled' }} />
                          </Box>
                        </Tooltip>
                      ) : (
                        <Tooltip title="Pending">
                          <Box sx={{ display: 'inline-flex', cursor: 'pointer' }}>
                            <SvgIcon sx={{ fontSize: '16px' }}>
                              <FontAwesomeIcon icon={faClockRotateLeft} />
                            </SvgIcon>
                          </Box>
                        </Tooltip>
                      )}
                    </>
                    <Typography
                      variant="body2"
                      sx={{
                        maxWidth: '100%',
                        textOverflow: 'ellipsis',
                        overflow: 'hidden',
                        fontWeight: row.responseState === ResponseState.Completed ? '400' : '500',
                      }}
                    >
                      {formattedValue.length > 36 ? (
                        <Tooltip title={formattedValue}>{formattedValue}</Tooltip>
                      ) : (
                        formattedValue
                      )}
                    </Typography>
                  </Stack>
                </Stack>
              )}
              {isTreeWithQuestions && (
                <>
                  <Stack
                    height={isCommentSwitch ? 50 : 56}
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap={1}
                      sx={{ 
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                      }}
                    >
                      {!isCommentSwitch && (
                        <>
                          {showCheckBox === false ? (
                            <>
                              {row.responseState === ResponseState.Completed ? (
                                <Tooltip title="Completed">
                                  <Box sx={{ display: 'inline-flex', cursor: 'pointer' }}>
                                    <Checkbox
                                      defaultChecked={true}
                                      sx={{
                                        padding: '0px !important',
                                        fontSize: '16px',
                                        pointerEvents: 'none',
                                      }}
                                      icon={<RadioButtonUncheckedIcon sx={{ fontSize: '16px' }} />}
                                      checkedIcon={
                                        <CheckCircleIcon
                                          color="success"
                                          sx={{ fontSize: '16px' }}
                                        />
                                      }
                                    />
                                  </Box>
                                </Tooltip>
                              ) : row.responseState === ResponseState.NotStarted ? (
                                <Tooltip title="Pending">
                                  <Box sx={{ display: 'inline-flex', cursor: 'pointer' }}>
                                    <RadioButtonUncheckedIcon sx={{ fontSize: '16px', color: 'action.disabled' }} />
                                  </Box>
                                </Tooltip>
                              ) : (
                                <Tooltip title="Pending">
                                  <Box sx={{ display: 'inline-flex', cursor: 'pointer' }}>
                                    <SvgIcon sx={{ fontSize: '16px' }}>
                                      <FontAwesomeIcon icon={faClockRotateLeft} />
                                    </SvgIcon>
                                  </Box>
                                </Tooltip>
                              )}
                            </>
                          ) : (
                            <>
                              {showCheckBox &&
                                Object.entries(isChecked).map(([key, checked]) => (
                                  <div key={key}>
                                    <Checkbox
                                      checked={checked}
                                      onChange={() => handleChildCheckboxChange(key)}
                                    />
                                  </div>
                                ))}
                            </>
                          )}
                        </>
                      )}

                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={2}
                        sx={{
                          flex: 1,
                          minWidth: 0,
                          overflow: 'hidden',
                        }}
                      >
                        <Stack
                          justifyContent="flex-start"
                          gap={0.5}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                            sx={{
                              width: '100%',
                              cursor: 'pointer',
                              color: 'text.primary',
                              textDecoration: 'none',
                              fontWeight: '500',
                              '&:hover': {
                                textDecoration: 'underline',
                              },
                            }}
                          >
                            {isCommentSwitch && (
                              <>
                                {row.responseState === ResponseState.Completed ? (
                                  <Tooltip title="Completed">
                                    <Box sx={{ display: 'inline-flex', cursor: 'pointer' }}>
                                      <Checkbox
                                        defaultChecked={true}
                                        sx={{
                                          padding: '0px !important',
                                          fontSize: '16px',
                                          pointerEvents: 'none',
                                        }}
                                        icon={<RadioButtonUncheckedIcon sx={{ fontSize: '16px' }} />}
                                        checkedIcon={
                                          <CheckCircleIcon
                                            color="success"
                                            sx={{ fontSize: '16px' }}
                                          />
                                        }
                                      />
                                    </Box>
                                  </Tooltip>
                                ) : row.responseState === ResponseState.NotStarted ? (
                                  <Tooltip title="Pending">
                                    <Box sx={{ display: 'inline-flex', cursor: 'pointer' }}>
                                      <RadioButtonUncheckedIcon sx={{ fontSize: '16px', color: 'action.disabled' }} />
                                    </Box>
                                  </Tooltip>
                                ) : (
                                  <Tooltip title="Pending">
                                    <Box sx={{ display: 'inline-flex', cursor: 'pointer' }}>
                                      <SvgIcon sx={{ fontSize: '16px' }}>
                                        <FontAwesomeIcon icon={faClockRotateLeft} />
                                      </SvgIcon>
                                    </Box>
                                  </Tooltip>
                                )}
                              </>
                            )}
                            <Tooltip title={formattedValue}>
                              <Typography
                                onClick={() => {
                                  if (onFieldRowClick) {
                                    onFieldRowClick(row);
                                  } else {
                                    if (setTabValue) {
                                      setTabValue(0);
                                    }
                                    if (setCurrentQuestionIndex) {
                                      setCurrentQuestionIndex(0);
                                    }
                                    if (TaskDetailsDialog && TaskDetailsDialog.handleOpen) {
                                      TaskDetailsDialog.handleOpen();
                                    }
                                  }
                                }}
                                variant="body2"
                                noWrap
                                sx={{
                                  flex: 1,
                                  minWidth: 0,
                                  maxWidth: macSize ? '25ch' : '35ch',
                                  textOverflow: 'ellipsis',
                                  overflow: 'hidden',
                                  whiteSpace: 'nowrap',
                                  fontWeight: row.responseState === ResponseState.Completed ? '400' : '500',
                                }}
                              >
                                {formattedValue}
                              </Typography>
                            </Tooltip>
                          </Stack>
                          {isCommentSwitch && row.comments != '' && (
                            <Stack
                              alignItems="center"
                              gap={1}
                              direction="row"
                              ml={3}
                            >
                              {/* <SvgIcon
                              sx={{ color: 'text.secondary', cursor: 'pointer', width: '16px' }}
                              fontSize="small"
                            >
                              <FontAwesomeIcon
                                fontSize={'16px'}
                                icon={faNoteSticky}
                              />
                            </SvgIcon> */}
                              <Typography
                                variant="caption"
                                color={'text.secondary'}
                                sx={{
                                  fontSize: '12px',
                                  maxWidth: macSize ? '42ch' : '76ch',
                                  textOverflow: 'ellipsis',
                                  overflow: 'hidden',
                                }}
                              >
                                {row.comments.length > (macSize ? 42 : 67) ? (
                                  <Tooltip title={row.comments}>{row.comments}</Tooltip>
                                ) : (
                                  row.comments
                                )}
                              </Typography>
                            </Stack>
                          )}
                        </Stack>

                        {!isCommentSwitch && isNotesSwitch && row.hasNotesConfig && row.comments != '' && (
                          <ClickAwayListener onClickAway={handleClose}>
                            <Tooltip
                              title={row.comments}
                              // PopperProps={{
                              //   disablePortal: true,
                              // }}
                              onClose={handleClose}
                              open={open}
                              disableFocusListener
                              disableHoverListener
                              disableTouchListener
                            >
                              <StyledBadge
                                overlap="circular"
                                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                                variant="dot"
                              >
                                <SvgIcon
                                  sx={{ color: 'text.secondary', cursor: 'pointer', width: '16px' }}
                                  fontSize="small"
                                  onClick={handleOpen}
                                >
                                  <FontAwesomeIcon icon={faNoteSticky} />
                                </SvgIcon>
                              </StyledBadge>
                            </Tooltip>
                          </ClickAwayListener>
                        )}
                        {!isCommentSwitch && isNotesSwitch && row.hasNotesConfig && row.comments === '' && (
                          <>
                            <Tooltip title={'Add Note'}>
                              <IconButton
                                onClick={handlePopoverClick}
                                size="small"
                              >
                                <SvgIcon
                                  fontSize="small"
                                  className="row-hover-icon" // Add a class for the icon
                                  sx={{
                                    color: 'text.secondary',
                                    cursor: 'pointer',
                                    opacity: 0, // Initially hidden
                                    transition: 'opacity 0.3s', // Smooth transition
                                    width: '16px',
                                  }}
                                >
                                  <FontAwesomeIcon icon={faNoteMedical} />
                                </SvgIcon>
                              </IconButton>
                            </Tooltip>
                            <Popover
                              id={idPopover}
                              open={openPopover}
                              anchorEl={anchorEl}
                              onClose={handlePopoverClose}
                              anchorOrigin={{
                                vertical: 'bottom',
                                horizontal: 'left',
                              }}
                            >
                              <Box sx={{ width: '270px' }}>
                                <Stack sx={{ width: '100%' }}>
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="space-between"
                                    p={2}
                                    sx={{ borderBottom: 'solid 1px lightgray' }}
                                  >
                                    <Typography variant="body2">
                                      <strong>Note</strong>
                                    </Typography>
                                    <SvgIcon
                                      fontSize="small"
                                      sx={{
                                        color: 'text.secondary',
                                        cursor: 'pointer',
                                        width: '16px',
                                      }}
                                      onClick={handlePopoverClose}
                                    >
                                      <FontAwesomeIcon icon={faXmark} />
                                    </SvgIcon>
                                  </Stack>
                                  <Stack
                                    p={2}
                                    sx={{ height: 'auto' }}
                                  >
                                    <TextField
                                      sx={{ '& .MuiFilledInput-root': { padding: '8px' } }}
                                      variant="filled"
                                      size="small"
                                      // label={'Note'}
                                      multiline
                                      rows={3}
                                      placeholder={'Add Note'}
                                      value={noteDraft}
                                      onChange={(e) => setNoteDraft(e.target.value)}
                                      InputProps={{
                                        endAdornment: (
                                          <InputAdornment position="end">
                                            <IconButton
                                              size="large"
                                              color={'primary'}
                                              sx={{ mt: 5 }}
                                              aria-label="clear note"
                                              onClick={() => {
                                                if (onSaveNote) {
                                                  onSaveNote(String(id), noteDraft);
                                                }
                                                setNoteDraft('');
                                                handlePopoverClose();
                                              }}
                                              edge="end"
                                            >
                                              <FontAwesomeIcon icon={faCircleArrowUp} />
                                            </IconButton>
                                          </InputAdornment>
                                        ),
                                      }}
                                    />
                                  </Stack>
                                </Stack>
                              </Box>
                            </Popover>
                          </>
                        )}
                      </Stack>
                    </Stack>
                    <Stack
                      direction="row"
                      gap={2}
                      alignItems="center"
                      justifyContent="flex-end"
                      sx={{
                        flexShrink: 0,
                      }}
                    >
                      {/* {row.tags.length != 0 && (
                    <Stack
                      direction="row"
                      gap={1}
                      alignItems="center"
                    >
                      <SvgIcon
                        sx={{ color: 'text.secondary', cursor: 'pointer' }}
                        fontSize="small"
                        onClick={() => {
                          if (setTabValue) {
                            setTabValue(0);
                          }
                          if (TaskDetailsDialog && TaskDetailsDialog.handleOpen) {
                            TaskDetailsDialog.handleOpen();
                          }
                        }}
                      >
                        <FontAwesomeIcon icon={faTag} />
                      </SvgIcon>
                      <Typography
                        variant="subtitle2"
                        color={'text.secondary'}
                      >
                        {row.tags.length}
                      </Typography>
                    </Stack>
                  )} */}
                       {(rowNode?.depth === 1 || rowNode?.depth === 2) && (
                         <Stack
                           direction="row"
                           gap={1}
                           alignItems="center"
                         >
                           {row.hasMediaConfig ? (
                             <SvgIcon
                               className="row-hover-icon"
                               sx={{
                                 color: 'text.secondary',
                                 cursor: 'pointer',
                                 opacity: 0,
                                 transition: 'opacity 0.3s',
                               }}
                               fontSize="small"
                               onClick={() => {
                                 if (onOpenMediaDrawer) {
                                   onOpenMediaDrawer(String(id));
                                 } else {
                                   handleDrawerOpen();
                                 }
                               }}
                             >
                               <FontAwesomeIcon icon={faCloudArrowUp} />
                             </SvgIcon>
                           ) : (
                            <></>
                            //  <Tooltip title="Not configured">
                            //    <SvgIcon
                            //      className="row-hover-icon"
                            //      sx={{
                            //        color: 'action.disabled',
                            //        cursor: 'not-allowed',
                            //      }}
                            //      fontSize="small"
                            //    >
                            //      <FontAwesomeIcon icon={faCloudArrowUp} />
                            //    </SvgIcon>
                            //  </Tooltip>
                           )}
                         </Stack>
                       )}

                      {/* {row.videoCount != '0' && (
                    <Stack
                      direction="row"
                      gap={1}
                      alignItems="center"
                    >
                      <SvgIcon
                        sx={{ color: 'text.secondary', cursor: 'pointer' }}
                        fontSize="small"
                        onClick={() => {
                          if (setTabValue) {
                            setTabValue(0);
                          }
                          if (TaskDetailsDialog && TaskDetailsDialog.handleOpen) {
                            TaskDetailsDialog.handleOpen();
                          }
                        }}
                      >
                        <FontAwesomeIcon icon={faPlay} />
                      </SvgIcon>
                      <Typography
                        variant="subtitle2"
                        color={'text.secondary'}
                      >
                        {row.videoCount}
                      </Typography>
                    </Stack>
                  )}
                  {row.imageCount != '0' && (
                    <Stack
                      direction="row"
                      gap={1}
                      alignItems="center"
                    >
                      <SvgIcon
                        sx={{ color: 'text.secondary', cursor: 'pointer' }}
                        fontSize="small"
                        onClick={() => {
                          if (setTabValue) {
                            setTabValue(0);
                          }
                          if (TaskDetailsDialog && TaskDetailsDialog.handleOpen) {
                            TaskDetailsDialog.handleOpen();
                          }
                        }}
                      >
                        <FontAwesomeIcon icon={faFileImage} />
                      </SvgIcon>
                      <Typography
                        variant="subtitle2"
                        color={'text.secondary'}
                      >
                        {row.imageCount}
                      </Typography>
                    </Stack>
                  )}
                  {row.documentCount != '0' && (
                    <Stack
                      direction="row"
                      gap={1}
                      alignItems="center"
                    >
                      <SvgIcon
                        sx={{ color: 'text.secondary', cursor: 'pointer' }}
                        fontSize="small"
                        onClick={() => {
                          if (setTabValue) {
                            setTabValue(0);
                          }
                          if (TaskDetailsDialog && TaskDetailsDialog.handleOpen) {
                            TaskDetailsDialog.handleOpen();
                          }
                        }}
                      >
                        <FontAwesomeIcon icon={faFileLines} />
                      </SvgIcon>
                      <Typography
                        variant="subtitle2"
                        color={'text.secondary'}
                      >
                        {row.documentCount}
                      </Typography>
                    </Stack>
                  )}
                  {row.audioCount != '0' && (
                    <Stack
                      direction="row"
                      gap={1}
                      alignItems="center"
                    >
                      <SvgIcon
                        sx={{ color: 'text.secondary', cursor: 'pointer' }}
                        fontSize="small"
                        onClick={() => {
                          if (setTabValue) {
                            setTabValue(0);
                          }
                          if (TaskDetailsDialog && TaskDetailsDialog.handleOpen) {
                            TaskDetailsDialog.handleOpen();
                          }
                        }}
                      >
                        <FontAwesomeIcon icon={faVolume} />
                      </SvgIcon>
                      <Typography
                        variant="subtitle2"
                        color={'text.secondary'}
                      >
                        {row.audioCount}
                      </Typography>
                    </Stack>
                  )} */}
                      <>
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          {row.media?.slice(0, 2).map((item: any, index: any) => {
                            // Extract URL string from item (handle both string URLs and storage API objects)
                            let url = '';
                            if (typeof item === 'string') {
                              url = item;
                            } else if (item && typeof item === 'object') {
                              // Storage API response object - prefer objectPath, fallback to fileUrl or objectName
                              url = item.objectName || '';
                            }
                            
                            const isImage = isImageFile ? isImageFile(item) : false;
                            const fileExtension = getFileExtension ? getFileExtension(item) : '';
                            
                            return (
                              <Stack
                                key={index}
                                direction="row"
                                onClick={() => handleMediaItemClick(item, index)}
                                style={{ cursor: 'pointer' }}
                                sx={{
                                  backgroundColor: (theme) =>
                                    theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                                  borderRadius: '10px',
                                  width: '45px',
                                  height: '40px',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  border: 'solid 1px #c9ccd0',
                                }}
                              >
                                {isImage && url ? (
                                  <img
                                    src={getProxyImageUrlFromParts ? getProxyImageUrlFromParts(`/api/v1/storage/${url}`) : url}
                                    style={{
                                      maxHeight: '40px',
                                      maxWidth: '45px',
                                      borderRadius: '5px',
                                      objectFit: 'cover',
                                    }}
                                    alt="Media thumbnail"
                                  />
                                ) : (
                                  <SvgIcon
                                    sx={{
                                      fontSize: '24px',
                                      color: 'text.secondary',
                                    }}
                                  >
                                    <FontAwesomeIcon icon={faFile} />
                                  </SvgIcon>
                                )}
                              </Stack>
                            );
                          })}

                          {row.media?.length > 2 && (() => {
                            // Extract URL string from item (handle both string URLs and storage API objects)
                            const item = row.media[2];
                            let url = '';
                            if (typeof item === 'string') {
                              url = item;
                            } else if (item && typeof item === 'object') {
                              // Storage API response object - prefer objectPath, fallback to fileUrl or objectName
                              url = item.objectName || '';
                            }
                            
                            const isImage = isImageFile ? isImageFile(item) : false;
                            const backgroundImageUrl = (getProxyImageUrlFromParts && url && isImage)
                              ? getProxyImageUrlFromParts(`/api/v1/storage/${url}`)
                              : '';
                            
                            return (
                              <Stack
                                direction="row"
                                onClick={() => handleMediaItemClick(item, 2)}
                                style={{ cursor: 'pointer' }}
                                alignItems="center"
                                sx={{
                                  backgroundColor: isImage && backgroundImageUrl
                                    ? undefined
                                    : (theme) => theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                                  backgroundImage: isImage && backgroundImageUrl
                                    ? `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(${backgroundImageUrl})`
                                    : undefined,
                                  backgroundSize: 'cover',
                                  backgroundBlendMode: 'darken',
                                  backdropFilter: 'blur(20px)',
                                  padding: '0px',
                                  borderRadius: '5px',
                                  border: 'solid 1px #c9ccd0',
                                  width: '45px',
                                  height: '40px',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}
                              >
                                {isImage && backgroundImageUrl ? (
                                  <Typography
                                    variant="body2"
                                    sx={{ color: 'white' }}
                                  >
                                    +{row.media.length - 2}
                                  </Typography>
                                ) : (
                                  <Typography
                                    variant="body2"
                                    sx={{ color: 'text.primary' }}
                                  >
                                    +{row.media.length - 2}
                                  </Typography>
                                )}
                              </Stack>
                            );
                          })()}
                        </Stack>

                        {/* <LightGallery
                          onInit={onInit}
                          addClass="lightGallery-Wrapper"
                          dynamic={true}
                          plugins={[lgZoom, lgThumbnail]}
                          dynamicEl={row.media?.map((item: any) => ({ src: item, thumb: item }))}
                        /> */}
                      </>
                    </Stack>
                  </Stack>
                </>
              )}
            </>
          )}

          {isTreeSelection && filteredDescendantCount > 0 ? (
            <Stack
              direction="row"
              gap={1}
              alignItems="center"
              mt="5px"
            >
              <Checkbox
                checked={checked}
                indeterminate={indeterminate}
                onChange={() => handleCheckboxChange(rowNode.id, !checked)}
              />
              <IconButton
                onClick={handleClick}
                tabIndex={-1}
                size="small"
              >
                <ExpandMoreIcon
                  sx={{
                    transform:
                      'childrenExpanded' in rowNode && rowNode.childrenExpanded
                        ? 'rotate(180deg)'
                        : 'none',
                  }}
                />
              </IconButton>
              <Typography
                variant={filteredDescendantCount === 1 ? 'body2' : 'subtitle2'}
                color={filteredDescendantCount === 1 ? 'inherit' : 'primary'}
                sx={{ fontWeight: filteredDescendantCount === 1 ? 500 : 600 }}
              >
                {formattedValue}
              </Typography>
              <Chip
                size="small"
                label={`${selectedDescendantsCount} / ${filteredDescendantCount}`}
              />
              {descendantValues.length > 0 &&
                descendantValues.map((value, index) => (
                  <Chip
                    key={index}
                    size="small"
                    label={value}
                    title={value}
                    variant="outlined"
                    color="primary"
                    sx={{
                      backgroundColor: 'primary.light',
                      width: 'auto',
                      // ml: 1,
                      height: '24px',
                      color: 'primary.main',
                    }}
                  />
                ))}
            </Stack>
          ) : (
            <>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
                mt="5px"
              >
                <Checkbox
                  checked={checked}
                  onChange={() => handleCheckboxChange(rowNode.id, !checked)}
                />
                <Typography
                  variant={'body2'}
                  sx={{
                    fontWeight: 400,
                  }}
                >
                  {formattedValue}
                </Typography>
              </Stack>
            </>
          )}
        </>
      </Box>
    </>
  );
};
