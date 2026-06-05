import React, { useState, useEffect } from 'react';
import { Formik, Form, Field } from 'formik';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Scrollbar } from 'src/components/scrollbar';
import Grid from '@mui/material/Unstable_Grid2';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import AddIcon from '@mui/icons-material/Add';
import {
  faChevronDown,
  faChevronUp,
  faGripVertical,
  faEllipsisH,
  faPlus,
  faInfoCircle,
  faEdit,
  faTrash,
  faGripDotsVertical,
  faEllipsisVertical,
} from '@fortawesome/pro-regular-svg-icons';
import {
  SvgIcon,
  CardContent,
  Box,
  Typography,
  Chip,
  TextField,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Checkbox,
  FormControlLabel,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { paths } from 'src/paths';
import { useUI } from '@/hooks/use-ui';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { ticketStatusesApi } from '@/app/api/ticket-types/statuses';
import { TicketStatus, StatusCategoryWithStatuses, BulkUpdateStatusesRequest, StatusChange } from '@/types/ticket-types';

/**
 * Module: WorkflowStatus — ticket lifecycle status configuration
 * (CRUD, drag-and-drop reordering, inline editing with color pickers, duration tracking).
 */

/** Props for the WorkflowStatus component. */
interface WorkflowStatusProps {
  ticketTypeId: string;
}

/** Formik form shape — status categories and duration tracking selection. */
interface WorkflowStatusFormValues {
  statusCategories: StatusCategoryWithStatuses[];
  durationTracking: {
    selectedStatuses: string[];
  };
}

/**
 * Manages ticket status categories and their statuses.
 * Supports add, edit, delete, reorder (drag-and-drop), and duration tracking configuration.
 */
export const WorkflowStatus = ({ ticketTypeId }: WorkflowStatusProps) => {
  // ── State & Refs ──────────────────────────────────────────────────
  const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
  const [addingStatusCategory, setAddingStatusCategory] = useState<string | null>(null);
  const [newStatusName, setNewStatusName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#00BCD4'); // Default cyan color
  const [durationTrackingOpen, setDurationTrackingOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    mouseX: number;
    mouseY: number;
    statusId: string;
    categoryId: string;
  } | null>(null);
  const [editingStatus, setEditingStatus] = useState<{
    statusId: string;
    categoryId: string;
    name: string;
    color: string;
  } | null>(null);
  const [draggedStatus, setDraggedStatus] = useState<{
    statusId: string;
    categoryId: string;
  } | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<string | null>(null);
  const [addStatusError, setAddStatusError] = useState<string>('');
  const [editStatusError, setEditStatusError] = useState<string>('');
  const { showSnackbar } = useUI();
  const router = useRouter();

  const colorOptions = [
    '#9E9E9E', // Gray
    '#424242', // Dark Gray
    '#2196F3', // Blue
    '#00BCD4', // Cyan
    '#4CAF50', // Green
    '#FFEB3B', // Yellow
    '#FF9800', // Orange
    '#FFCDD2', // Light Red
    '#F44336', // Red
  ];

  const [loading, setLoading] = useState(true);
  const [initialFormValues, setInitialFormValues] = useState<WorkflowStatusFormValues>({
    statusCategories: [],
    durationTracking: {
      selectedStatuses: [],
    },
  });

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      const data = await fetchStatusData();
      setInitialFormValues({
        statusCategories: data,
        durationTracking: {
          selectedStatuses: [],
        },
      });
    };
    loadData();
  }, [ticketTypeId]);

  // ── Data Fetching ──────────────────────────────────────────────────

  /** Fetch status categories from the API and transform to include color defaults. */
  const fetchStatusData = async () => {
    try {
      setLoading(true);

      // Fetch statuses by type - this already includes categories
      const statusesResponse = await ticketStatusesApi.getTicketStatusesByType(ticketTypeId);

      // Transform the response to include colors for statuses
      const categoriesWithStatuses: StatusCategoryWithStatuses[] = statusesResponse.categories.map(category => ({
        ...category,
        statuses:
          category.statuses?.map(status => ({
            ...status,
            color: status.color || '#00BCD4', // Use existing color or default
          })) || [],
      }));

      return categoriesWithStatuses;
    } catch (error) {
      console.error('Failed to fetch status data:', error);
      showSnackbar('error', 'Failed to load status data. Please try again.');
      return [];
    } finally {
      setLoading(false);
    }
  };

  // ── Add Status Handlers ──────────────────────────────────────────────────

  const handleAddStatus = (categoryId: string) => {
    setAddingStatusCategory(categoryId);
    setNewStatusName('');
    setSelectedColor('#00BCD4');
    setAddStatusError('');
  };

  const handleCancelAddStatus = () => {
    setAddingStatusCategory(null);
    setNewStatusName('');
    setSelectedColor('#00BCD4');
    setAddStatusError('');
  };

  // ── Validation ──────────────────────────────────────────────────

  /** Validate uniqueness and length (max 50 chars) across all non-deleted statuses. */
  const validateStatusName = (name: string, values: WorkflowStatusFormValues, excludeStatusId?: string): string => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return '';
    }

    // Validate max length
    if (trimmedName.length > 50) {
      return 'Status name must be 50 characters or less.';
    }

    // Validate uniqueness - check all categories for existing status names (excluding deleted and current status if editing)
    const allStatuses = values.statusCategories.flatMap(category =>
      (category.statuses || []).filter(status => !status.isDeleted && (!excludeStatusId || status.id !== excludeStatusId))
    );
    const isDuplicate = allStatuses.some(status => status.statusName.toLowerCase() === trimmedName.toLowerCase());

    if (isDuplicate) {
      return 'A status with this name already exists. Please use a unique name.';
    }

    return '';
  };

  /** Commit the new-status form — validates then appends to the category. */
  const handleSaveStatus = (setFieldValue: any, values: WorkflowStatusFormValues) => {
    if (!newStatusName.trim() || !addingStatusCategory) return;

    const trimmedName = newStatusName.trim();
    const error = validateStatusName(trimmedName, values);

    if (error) {
      setAddStatusError(error);
      return;
    }

    setAddStatusError('');

    // Empty ID signals a "create" action during the bulk update API call.
    const newStatus: TicketStatus = {
      id: ``,
      statusName: trimmedName,
      statusCategoryId: addingStatusCategory,
      categoryName: '',
      isDefault: false,
      isDeletable: true,
      sortOrder: 0,
      configurationVersion: 1,
      color: selectedColor,
    };

    const updatedCategories = values.statusCategories.map(category =>
      category.categoryId === addingStatusCategory ? { ...category, statuses: [...(category.statuses || []), newStatus] } : category
    );

    setFieldValue('statusCategories', updatedCategories);
    handleCancelAddStatus();
  };

  // ── Context Menu ──────────────────────────────────────────────────

  const handleContextMenu = (event: React.MouseEvent, statusId: string, categoryId: string) => {
    event.preventDefault();
    setContextMenu({
      mouseX: event.clientX + 2,
      mouseY: event.clientY - 6,
      statusId,
      categoryId,
    });
  };

  const handleCloseContextMenu = () => {
    setContextMenu(null);
  };

  // ── Edit Status ──────────────────────────────────────────────────

  const handleEditStatus = (statusId: string, categoryId: string, values: WorkflowStatusFormValues) => {
    const category = values.statusCategories.find(cat => cat.categoryId === categoryId);
    const status = category?.statuses.find(s => s.id === statusId);

    if (status) {
      setEditingStatus({
        statusId,
        categoryId,
        name: status.statusName,
        color: status.color || '#00BCD4',
      });
      setEditStatusError('');
    }

    handleCloseContextMenu();
  };

  // ── Delete Status ──────────────────────────────────────────────────

  const handleDeleteStatus = (statusId: string, categoryId: string, setFieldValue: any, values: WorkflowStatusFormValues) => {
    // Soft-delete: mark as isDeleted so unsaved deletions can be reverted if the user cancels.
    const updatedCategories = values.statusCategories.map(category =>
      category.categoryId === categoryId
        ? {
            ...category,
            statuses: (category.statuses || []).map(status => (status.id === statusId ? { ...status, isDeleted: true } : status)),
          }
        : category
    );

    setFieldValue('statusCategories', updatedCategories);
    handleCloseContextMenu();
  };

  /** Commit an inline edit — validates then updates the status in place. */
  const handleSaveEdit = (setFieldValue: any, values: WorkflowStatusFormValues) => {
    if (!editingStatus || !editingStatus.name.trim()) return;

    const trimmedName = editingStatus.name.trim();
    const error = validateStatusName(trimmedName, values, editingStatus.statusId);

    if (error) {
      setEditStatusError(error);
      return;
    }

    setEditStatusError('');

    const updatedCategories = values.statusCategories.map(category =>
      category.categoryId === editingStatus.categoryId
        ? {
            ...category,
            statuses: (category.statuses || []).map(status =>
              status.id === editingStatus.statusId
                ? {
                    ...status,
                    statusName: trimmedName,
                    color: editingStatus.color,
                  }
                : status
            ),
          }
        : category
    );

    setFieldValue('statusCategories', updatedCategories);
    setEditingStatus(null);
  };

  const handleCancelEdit = () => {
    setEditingStatus(null);
    setEditStatusError('');
  };

  // ── Drag & Drop ──────────────────────────────────────────────────

  const handleDragStart = (e: React.DragEvent, statusId: string, categoryId: string) => {
    setDraggedStatus({ statusId, categoryId });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', '');
  };

  const handleDragOver = (e: React.DragEvent, statusId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverStatus(statusId);
  };

  const handleDragLeave = () => {
    setDragOverStatus(null);
  };

  /** Reorder statuses within a category via drag-and-drop; updates sortOrder. */
  const handleDrop = (e: React.DragEvent, targetStatusId: string, categoryId: string, setFieldValue: any, values: WorkflowStatusFormValues) => {
    e.preventDefault();

    if (!draggedStatus || draggedStatus.categoryId !== categoryId || draggedStatus.statusId === targetStatusId) {
      setDragOverStatus(null);
      setDraggedStatus(null);
      return;
    }

    const updatedCategories = values.statusCategories.map(category => {
      if (category.categoryId === categoryId) {
        const statuses = [...(category.statuses || [])];
        const activeStatuses = statuses.filter(s => !s.isDeleted);
        const draggedIndex = activeStatuses.findIndex(s => s.id === draggedStatus.statusId);
        const targetIndex = activeStatuses.findIndex(s => s.id === targetStatusId);

        if (draggedIndex !== -1 && targetIndex !== -1) {
          // Remove the dragged item from active statuses
          const [draggedItem] = activeStatuses.splice(draggedIndex, 1);
          // Insert it at the target position
          activeStatuses.splice(targetIndex, 0, draggedItem);

          // Update sortOrder for all active statuses
          const updatedActiveStatuses = activeStatuses.map((status, index) => ({
            ...status,
            sortOrder: index,
          }));

          // Merge back with deleted statuses — they are appended after active ones
          // so they stay out of the visible sort order but are preserved for the bulk update.
          const deletedStatuses = statuses.filter(s => s.isDeleted);
          return { ...category, statuses: [...updatedActiveStatuses, ...deletedStatuses] };
        }

        return { ...category, statuses };
      }
      return category;
    });

    setFieldValue('statusCategories', updatedCategories);
    setDragOverStatus(null);
    setDraggedStatus(null);
  };

  const handleDragEnd = () => {
    setDragOverStatus(null);
    setDraggedStatus(null);
  };

  // ── Duration Tracking ──────────────────────────────────────────────────

  const handleDurationTrackingOpen = () => {
    setDurationTrackingOpen(true);
  };

  const handleDurationTrackingClose = () => {
    setDurationTrackingOpen(false);
  };

  const handleSaveDurationTracking = (values: WorkflowStatusFormValues, setFieldValue: any) => {
    if (values.durationTracking.selectedStatuses.length === 0) {
      showSnackbar('error', 'Please select at least one status for duration tracking.');
      return;
    }

    // Here you would typically save the configuration
    showSnackbar(
      'success',
      `Duration tracking configured for ${values.durationTracking.selectedStatuses.length} status${values.durationTracking.selectedStatuses.length > 1 ? 'es.' : '.'}`
    );
    handleDurationTrackingClose();
  };

  const handleStatusSelectionChange = (statusId: string, checked: boolean, setFieldValue: any, values: WorkflowStatusFormValues) => {
    const updatedStatuses = checked
      ? [...values.durationTracking.selectedStatuses, statusId]
      : values.durationTracking.selectedStatuses.filter(id => id !== statusId);

    setFieldValue('durationTracking.selectedStatuses', updatedStatuses);
  };

  // ── Derived Data ──────────────────────────────────────────────────

  /** Flatten all non-deleted statuses across categories (used by duration tracking). */
  const getAllAvailableStatuses = (values: WorkflowStatusFormValues) => {
    return values.statusCategories.flatMap(
      category =>
        category.statuses
          ?.filter(status => !status.isDeleted)
          .map(status => ({
            ...status,
            categoryName: category.categoryName,
          })) || []
    );
  };

  // ── Render ──────────────────────────────────────────────────

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '200px', gap: 2 }}>
        <CircularProgress size={40} />
        <Typography variant='h6' color='text.secondary'>
          Loading status categories...
        </Typography>
      </Box>
    );
  }

  return (
    <Formik
      initialValues={initialFormValues}
      enableReinitialize={true}
      onSubmit={async (values, { setSubmitting }) => {
        try {
          setSubmitting(true);

          // Prepare bulk update request
          const changes: StatusChange[] = [];

          // Process status categories and their statuses
          values.statusCategories.forEach(category => {
            const activeStatuses = category.statuses?.filter(status => !status.isDeleted) || [];
            const deletedStatuses = category.statuses?.filter(status => status.isDeleted) || [];

            // Process active statuses
            activeStatuses.forEach((status, index) => {
              // If status has no ID, it's a new status
              if (!status.id) {
                changes.push({
                  statusCategoryId: category.categoryId,
                  statusName: status.statusName,
                  sortOrder: index,
                  action: 'create',
                  color: status.color,
                });
              } else {
                // Check if status was modified (you might want to add more sophisticated change detection)
                changes.push({
                  statusId: status.id,
                  statusCategoryId: category.categoryId,
                  statusName: status.statusName,
                  sortOrder: index,
                  action: 'update',
                  color: status.color,
                });
              }
            });

            // Process deleted statuses
            deletedStatuses.forEach(status => {
              if (status.id) {
                changes.push({
                  statusId: status.id,
                  statusCategoryId: category.categoryId,
                  statusName: status.statusName,
                  sortOrder: status.sortOrder,
                  action: 'delete',
                  isDeleted: true,
                });
              }
            });
          });

          // Call bulk update API
          const request: BulkUpdateStatusesRequest = { changes };
          const response = await ticketStatusesApi.bulkUpdateTicketStatuses(ticketTypeId, request);

          console.log('Bulk update response:', response);
          showSnackbar('success', 'Configuration saved successfully.');

          // Re-fetch statuses after successful save
          const updatedData = await fetchStatusData();
          setInitialFormValues({
            statusCategories: updatedData,
            durationTracking: {
              selectedStatuses: values.durationTracking.selectedStatuses,
            },
          });
        } catch (error) {
          console.error('Error saving configuration:', error);
          showSnackbar('error', 'Failed to save configuration. Please try again.');
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ values, setFieldValue, isSubmitting, dirty, isValid }) => (
        <Form>
          <>
            <Scrollbar sx={{ height: 'calc(100dvh - 240px)', marginTop: '0 !important', overflowX: 'hidden' }} autoHide={true}>
              <Grid container spacing={2} rowSpacing={2}>
                <Grid
                  xl={10}
                  lg={10}
                  md={12}
                  sx={{
                    margin: '0 auto',
                  }}
                >
                  <Card>
                    <CardHeader
                      sx={{
                        padding: 3,
                        '& .MuiCardHeader-action': {
                          margin: 0,
                          alignSelf: 'center',
                        },
                        '& .MuiCardHeader-content': {
                          '& .MuiCardHeader-title': {
                            marginBottom: '8px',
                          },
                        },
                      }}
                      action={
                        <Button disabled={true} variant='contained' onClick={handleDurationTrackingOpen}>
                          Duration Tracking
                        </Button>
                      }
                      title='Ticket Lifecycle Stages'
                      subheader='Configure, organize, and customize statuses within system-defined categories to align with operational workflows.'
                      titleTypographyProps={{
                        color: 'text.primary',
                        fontWeight: '600',
                        fontSize: '1.25rem',
                        variant: 'h6',
                      }}
                      subheaderTypographyProps={{
                        color: 'text.secondary',
                        variant: 'h6',
                      }}
                    ></CardHeader>
                    {isCustomFieldsExpanded && <Divider />}

                    {isCustomFieldsExpanded && (
                      <CardContent sx={{ padding: '24px !important' }}>
                        <Stack spacing={3}>
                          {values.statusCategories.map(category => (
                            <Box key={category.categoryId}>
                              <Stack
                                direction='row'
                                alignItems='center'
                                spacing={1}
                                justifyContent='space-between'
                                sx={{
                                  mb: 2,
                                  padding: '12px',
                                  backgroundColor: 'action.hover',
                                  borderRadius: '8px',
                                }}
                              >
                                <Stack direction='row' alignItems='center' spacing={1}>
                                  <Typography variant='h6' fontWeight={600} fontSize='1.125rem' color='text.primary'>
                                    {category.categoryName}
                                  </Typography>
                                  <Tooltip title='Statuses represent stages within this category. You can add, edit, or reorder them.'>
                                    <SvgIcon sx={{ fontSize: '16px', color: 'text.secondary' }}>
                                      <FontAwesomeIcon icon={faInfoCircle} />
                                    </SvgIcon>
                                  </Tooltip>
                                </Stack>
                                {/* <Button variant='contained' onClick={() => handleAddStatus(category.categoryId)}>
                            Add Status
                          </Button> */}
                                <Tooltip title='Add Status'>
                                  <IconButton
                                    sx={{
                                      border: '2px dashed',
                                      borderColor: 'divider',
                                      borderRadius: '8px',
                                      width: '36px',
                                      height: '36px',
                                      color: 'grey.500',
                                      '&:hover': {
                                        borderColor: 'primary.main',
                                        color: 'primary.main',
                                        backgroundColor: 'primary.50',
                                      },
                                    }}
                                    onClick={() => handleAddStatus(category.categoryId)}
                                  >
                                    <AddIcon />
                                  </IconButton>
                                </Tooltip>
                              </Stack>

                              <Stack spacing={1}>
                                {/* Filter out soft-deleted statuses — they remain in form state
                                    so deletions can be reverted until the user saves. */}
                                {category.statuses
                                  ?.filter(status => !status.isDeleted)
                                  .map(status => (
                                    <Card
                                      key={status.id}
                                      onDragOver={e => handleDragOver(e, status.id)}
                                      onDragLeave={handleDragLeave}
                                      onDrop={e => handleDrop(e, status.id, category.categoryId, setFieldValue, values)}
                                      sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        border: '1px solid',
                                        /* borderColor:
                                  dragOverStatus === status.id ? 'primary.main' : 'divider', */
                                        borderColor: 'divider',
                                        backgroundColor: draggedStatus?.statusId === status.id ? 'action.hover' : 'background.paper',
                                        opacity: draggedStatus?.statusId === status.id ? 0.5 : 1,
                                        transition: 'all 0.2s ease-in-out',
                                        '& .actions-container': {
                                          opacity: 0,
                                          transition: 'opacity 0.2s ease-in-out',
                                        },
                                        '&:hover': {
                                          /* borderColor: 'primary.main',
                                  boxShadow: 1, */
                                          '& .actions-container': {
                                            opacity: 1,
                                          },
                                        } /* 
                                '&:active': {
                                  cursor: 'grabbing',
                                }, */,
                                      }}
                                    >
                                      {editingStatus && editingStatus.statusId === status.id ? (
                                        <Stack spacing={2}>
                                          <Stack direction='row' alignItems='flex-start' spacing={2}>
                                            {(category.statuses?.length || 0) > 1 && (
                                              <IconButton
                                                size='small'
                                                draggable
                                                onDragStart={e => handleDragStart(e, status.id, category.categoryId)}
                                                onDragEnd={handleDragEnd}
                                                sx={{
                                                  color: 'text.secondary',
                                                  cursor: 'grab',
                                                  opacity: 0.7,
                                                  '&:hover': {
                                                    opacity: 1,
                                                    color: 'primary.main',
                                                  },
                                                  '&:active': {
                                                    cursor: 'grabbing',
                                                  },
                                                  mt: 0.5,
                                                }}
                                                onMouseDown={e => e.stopPropagation()}
                                                onClick={e => e.stopPropagation()}
                                              >
                                                <FontAwesomeIcon icon={faGripDotsVertical} />
                                              </IconButton>
                                            )}

                                            <Box
                                              sx={{
                                                width: 24,
                                                height: 24,
                                                borderRadius: '50%',
                                                backgroundColor: editingStatus.color,
                                                border: '2px solid',
                                                borderColor: 'divider',
                                                mt: 0.75,
                                              }}
                                            />

                                            <TextField
                                              value={editingStatus.name}
                                              onChange={e => {
                                                const newName = e.target.value;
                                                if (newName.length <= 50) {
                                                  setEditingStatus({
                                                    ...editingStatus,
                                                    name: newName,
                                                  });
                                                  // Clear error when user starts typing
                                                  if (editStatusError) {
                                                    setEditStatusError('');
                                                  }
                                                }
                                              }}
                                              onBlur={() => {
                                                // Validate on blur
                                                const error = validateStatusName(editingStatus.name, values, editingStatus.statusId);
                                                setEditStatusError(error);
                                              }}
                                              variant='outlined'
                                              size='small'
                                              sx={{ flexGrow: 1 }}
                                              autoFocus
                                              error={!!editStatusError}
                                              helperText={editStatusError || `${editingStatus.name.length}/50 characters`}
                                              inputProps={{ maxLength: 50 }}
                                            />

                                            <Stack direction='row' spacing={1} sx={{ pt: 0.5 }}>
                                              <Button variant='text' size='small' onClick={handleCancelEdit} sx={{ color: 'text.secondary' }}>
                                                Cancel
                                              </Button>
                                              <Button
                                                variant='contained'
                                                size='small'
                                                onClick={() => handleSaveEdit(setFieldValue, values)}
                                                disabled={!editingStatus.name.trim() || !!editStatusError}
                                                sx={{
                                                  backgroundColor: 'primary.main',
                                                  '&:hover': { backgroundColor: 'primary.dark' },
                                                }}
                                              >
                                                update
                                              </Button>
                                            </Stack>
                                          </Stack>

                                          <Stack direction='row' spacing={1} alignItems='center'>
                                            {colorOptions.map(color => (
                                              <Box
                                                key={color}
                                                onClick={() =>
                                                  setEditingStatus({
                                                    ...editingStatus,
                                                    color,
                                                  })
                                                }
                                                sx={{
                                                  width: 20,
                                                  height: 20,
                                                  borderRadius: '50%',
                                                  backgroundColor: color,
                                                  cursor: 'pointer',
                                                  border: '2px solid',
                                                  borderColor: editingStatus.color === color ? 'primary.main' : 'transparent',
                                                  '&:hover': {
                                                    transform: 'scale(1.1)',
                                                  },
                                                }}
                                              />
                                            ))}
                                          </Stack>
                                        </Stack>
                                      ) : (
                                        <Stack direction='row' alignItems='center' spacing={2}>
                                          <Stack direction='row' alignItems='center' spacing={2} sx={{ flexGrow: 1 }}>
                                            {(category.statuses?.length || 0) > 1 && (
                                              <IconButton
                                                size='small'
                                                draggable
                                                onDragStart={e => handleDragStart(e, status.id, category.categoryId)}
                                                onDragEnd={handleDragEnd}
                                                sx={{
                                                  color: 'text.secondary',
                                                  cursor: 'grab',
                                                  opacity: 0.7,
                                                  '&:hover': {
                                                    opacity: 1,
                                                    /* color: 'primary.main', */
                                                  },
                                                  '&:active': {
                                                    cursor: 'grabbing',
                                                  },
                                                }}
                                                onMouseDown={e => e.stopPropagation()}
                                                onClick={e => e.stopPropagation()}
                                              >
                                                <FontAwesomeIcon icon={faGripDotsVertical} />
                                              </IconButton>
                                            )}

                                            <Box
                                              sx={{
                                                width: 16,
                                                height: 16,
                                                borderRadius: '50%',
                                                border: '2px solid',
                                                borderColor: status.color || 'text.secondary',
                                                backgroundColor: status.color || 'transparent',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                              }}
                                            />

                                            <Typography variant='body1' color='text.primary'>
                                              {status.statusName}
                                            </Typography>

                                            {status.isDefault && <Chip label='Default' size='small' color='error' variant='outlined' />}
                                          </Stack>

                                          <IconButton
                                            size='small'
                                            className='actions-container'
                                            sx={{ color: 'text.secondary' }}
                                            onClick={e => handleContextMenu(e, status.id, category.categoryId)}
                                          >
                                            <FontAwesomeIcon icon={faEllipsisVertical} />
                                          </IconButton>
                                        </Stack>
                                      )}
                                    </Card>
                                  ))}

                                {addingStatusCategory === category.categoryId && (
                                  <Card
                                    sx={{
                                      p: 2,
                                      borderRadius: 2,
                                      border: '1px solid',
                                      borderColor: 'divider',
                                      backgroundColor: 'background.paper',
                                    }}
                                  >
                                    <Stack spacing={2}>
                                      <Stack direction='row' alignItems='flex-start' spacing={2}>
                                        <Box
                                          sx={{
                                            width: 24,
                                            height: 24,
                                            borderRadius: '50%',
                                            backgroundColor: selectedColor,
                                            border: '2px solid',
                                            borderColor: 'divider',
                                            mt: 0.75,
                                          }}
                                        />

                                        <TextField
                                          placeholder='Status name'
                                          value={newStatusName}
                                          onChange={e => {
                                            const newName = e.target.value;
                                            if (newName.length <= 50) {
                                              setNewStatusName(newName);
                                              // Clear error when user starts typing
                                              if (addStatusError) {
                                                setAddStatusError('');
                                              }
                                            }
                                          }}
                                          onBlur={() => {
                                            // Validate on blur
                                            const error = validateStatusName(newStatusName, values);
                                            setAddStatusError(error);
                                          }}
                                          variant='outlined'
                                          size='small'
                                          sx={{ flexGrow: 1 }}
                                          autoFocus
                                          error={!!addStatusError}
                                          helperText={addStatusError || `${newStatusName.length}/50 characters`}
                                          inputProps={{ maxLength: 50 }}
                                        />

                                        <Stack direction='row' spacing={1} sx={{ pt: 0.5 }}>
                                          <Button variant='text' size='small' onClick={handleCancelAddStatus} sx={{ color: 'text.secondary' }}>
                                            Cancel
                                          </Button>
                                          <Button
                                            variant='contained'
                                            size='small'
                                            onClick={() => handleSaveStatus(setFieldValue, values)}
                                            disabled={!newStatusName.trim() || !!addStatusError}
                                            sx={{
                                              backgroundColor: 'primary.main',
                                              '&:hover': { backgroundColor: 'primary.dark' },
                                            }}
                                          >
                                            Add
                                          </Button>
                                        </Stack>
                                      </Stack>

                                      <Stack direction='row' spacing={1} alignItems='center'>
                                        {colorOptions.map(color => (
                                          <Box
                                            key={color}
                                            onClick={() => setSelectedColor(color)}
                                            sx={{
                                              width: 20,
                                              height: 20,
                                              borderRadius: '50%',
                                              backgroundColor: color,
                                              cursor: 'pointer',
                                              border: '2px solid',
                                              borderColor: selectedColor === color ? 'primary.main' : 'transparent',
                                              '&:hover': {
                                                transform: 'scale(1.1)',
                                              },
                                            }}
                                          />
                                        ))}
                                      </Stack>
                                    </Stack>
                                  </Card>
                                )}
                              </Stack>
                            </Box>
                          ))}
                        </Stack>
                      </CardContent>
                    )}
                  </Card>
                </Grid>
              </Grid>
            </Scrollbar>
            <Grid container spacing={0} mt={'16px !important'}>
              <Grid
                xl={12}
                md={12}
                sx={{
                  margin: '0 auto',
                }}
              >
                <Stack direction='row' justifyContent='flex-end' gap={2} sx={{ position: { xs: 'fixed', sm: 'static' }, bottom: 0, left: 0, right: 0, zIndex: { xs: 1200, sm: 'auto' }, bgcolor: { xs: 'background.paper', sm: 'transparent' }, boxShadow: { xs: '0 -2px 8px rgba(0,0,0,0.15)', sm: 'none' }, px: { xs: 2, sm: 0 }, py: { xs: 1.5, sm: 0 }, mt: { xs: 0, sm: 2 } }}>
                  <Button
                    variant='text'
                    color='inherit'
                    onClick={() => {
                      router.push(paths.dashboard.ticketTypes.index);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button variant='contained' color='primary' type='submit' disabled={isSubmitting || !dirty}>
                    {isSubmitting ? 'Saving...' : 'Save'}
                  </Button>
                </Stack>
              </Grid>
            </Grid>

            <CustomDrawer
              isOpen={durationTrackingOpen}
              onClose={handleDurationTrackingClose}
              title='Duration Tracking'
              subTitle='Track time spent across selected workflow statuses'
              titleColor='text.primary'
              subTitleVariant='subtitle1'
              subTitleColor='text.secondary'
              hideBackDrop={true}
              commentStyle={true}
              selectableBackground={true}
              drawerWidth={'480px'}
              content={
                <Stack gap={2}>
                  <Scrollbar
                    sx={{
                      height: 'calc(100dvh - 206px)',
                      overflowX: 'hidden',
                    }}
                    autoHide={true}
                  >
                    <Stack spacing={2} sx={{ mt: '5px', px: '2px' }}>
                      <Typography
                        variant='h6'
                        sx={{
                          fontWeight: 600,
                          color: 'text.primary',
                          mb: 1,
                        }}
                      >
                        Include these statuses in calculation
                      </Typography>

                      <Stack spacing={2}>
                        {getAllAvailableStatuses(values).map(status => (
                          <Box
                            key={status.id}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              p: '8px 16px 8px 8px',
                              borderRadius: 2,
                              backgroundColor: 'background.paper',
                              border: '1px solid',
                              borderColor: 'divider',
                              '&:hover': {
                                backgroundColor: 'action.hover',
                              },
                            }}
                          >
                            <Checkbox
                              checked={values.durationTracking.selectedStatuses.includes(status.id)}
                              onChange={e => handleStatusSelectionChange(status.id, e.target.checked, setFieldValue, values)}
                              sx={{
                                mr: 2,
                                '&.Mui-checked': {
                                  color: 'primary.main',
                                },
                              }}
                            />

                            <Box
                              sx={{
                                width: 16,
                                height: 16,
                                borderRadius: '50%',
                                border: '2px solid',
                                borderColor: status.color || 'text.secondary',
                                backgroundColor: status.color || 'transparent',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mr: 2,
                              }}
                            />

                            <Typography
                              variant='body1'
                              sx={{
                                fontWeight: 600,
                                color: 'text.primary',
                                flexGrow: 1,
                              }}
                            >
                              {status.statusName}
                            </Typography>

                            <Typography
                              variant='body2'
                              sx={{
                                color: 'text.secondary',
                                fontSize: '0.875rem',
                              }}
                            >
                              {status.categoryName}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>

                      {values.durationTracking.selectedStatuses.length === 0 && (
                        <Alert
                          severity='warning'
                          sx={{
                            mt: 2,
                            '& .MuiAlert-icon': {
                              color: 'warning.main',
                            },
                          }}
                        >
                          Select at least one status to enable duration tracking
                        </Alert>
                      )}
                    </Stack>
                  </Scrollbar>
                  <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
                    <Button onClick={handleDurationTrackingClose} variant='outlined'>
                      Cancel
                    </Button>
                    <Button
                      variant='contained'
                      onClick={() => handleSaveDurationTracking(values, setFieldValue)}
                      disabled={values.durationTracking.selectedStatuses.length === 0}
                    >
                      Add
                    </Button>
                  </Stack>
                </Stack>
              }
            />

            {/* Context Menu */}
            <Menu
              open={contextMenu !== null}
              onClose={handleCloseContextMenu}
              anchorReference='anchorPosition'
              anchorPosition={contextMenu !== null ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined}
              PaperProps={{
                sx: {
                  borderRadius: 2,
                  minWidth: 120,
                  boxShadow: 3,
                },
              }}
            >
              <MenuItem onClick={() => contextMenu && handleEditStatus(contextMenu.statusId, contextMenu.categoryId, values)}>
                <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
                Edit Status
              </MenuItem>
              {(() => {
                const category = contextMenu ? values.statusCategories.find(cat => cat.categoryId === contextMenu.categoryId) : null;
                const status = category?.statuses.find(s => s.id === contextMenu?.statusId);
                return contextMenu && status && !status.isDefault;
              })() && (
                <MenuItem
                  onClick={() => contextMenu && handleDeleteStatus(contextMenu.statusId, contextMenu.categoryId, setFieldValue, values)}
                  sx={{ color: 'error.main' }}
                >
                  <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
                  Delete Status
                </MenuItem>
              )}
            </Menu>
          </>
        </Form>
      )}
    </Formik>
  );
};
