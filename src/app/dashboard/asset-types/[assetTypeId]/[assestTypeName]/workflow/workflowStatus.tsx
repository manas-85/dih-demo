import React, { useState } from 'react';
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
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { paths } from 'src/paths';
import { useUI } from 'src/lib/hooks/use-ui';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';

interface Status {
  id: string;
  name: string;
  isDefault: boolean;
  color?: string;
}

interface StatusCategory {
  id: string;
  name: string;
  description: string;
  statuses: Status[];
}

export const WorkflowStatus = () => {
  const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
  const [addingStatusCategory, setAddingStatusCategory] = useState<string | null>(null);
  const [newStatusName, setNewStatusName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#00BCD4'); // Default cyan color
  const [durationTrackingOpen, setDurationTrackingOpen] = useState(false);
  const [selectedStatusesForTracking, setSelectedStatusesForTracking] = useState<string[]>([]);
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

  const [statusCategories, setStatusCategories] = useState<StatusCategory[]>([
    {
      id: 'not-started',
      name: 'Healthy',
      description:
        'Statuses represent stages within this category. You can add, edit, or reorder them.',
      statuses: [
        { id: 'todo', name: 'Inventory', isDefault: true, color: '#9E9E9E' },
        /* { id: 'assigned', name: 'Assigned', isDefault: false, color: '#2196F3' }, */
      ],
    },
    {
      id: 'active',
      name: 'Faulty',
      description:
        'Statuses represent stages within this category. You can add, edit, or reorder them.',
      statuses: [{ id: 'in-progress', name: 'Faulty', isDefault: false, color: '#F44336' }],
    },
    {
      id: 'done',
      name: 'Repair',
      description:
        'Statuses represent stages within this category. You can add, edit, or reorder them.',
      statuses: [{ id: 'completed', name: 'Repaired', isDefault: false, color: '#4CAF50' }],
    },
    /* {
      id: 'closed',
      name: 'Closed',
      description:
        'Statuses represent stages within this category. You can add, edit, or reorder them.',
      statuses: [{ id: 'approved', name: 'Approved', isDefault: false, color: '#4CAF50' }],
    },
   {
      id: 'hold',
      name: 'Hold',
      description:
        'Statuses represent stages within this category. You can add, edit, or reorder them.',
      statuses: [{ id: 'deffered', name: 'Deffered', isDefault: false, color: '#F44336' }],
    }, */
  ]);

  const handleAddStatus = (categoryId: string) => {
    setAddingStatusCategory(categoryId);
    setNewStatusName('');
    setSelectedColor('#00BCD4');
  };

  const handleCancelAddStatus = () => {
    setAddingStatusCategory(null);
    setNewStatusName('');
    setSelectedColor('#00BCD4');
  };

  const handleSaveStatus = () => {
    if (!newStatusName.trim() || !addingStatusCategory) return;

    const newStatus: Status = {
      id: `status-${Date.now()}`,
      name: newStatusName.trim(),
      isDefault: false,
      color: selectedColor,
    };

    setStatusCategories((prev) =>
      prev.map((category) =>
        category.id === addingStatusCategory
          ? { ...category, statuses: [...category.statuses, newStatus] }
          : category
      )
    );

    handleCancelAddStatus();
    showSnackbar('success', 'Status added successfully.');
  };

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

  const handleEditStatus = (statusId: string, categoryId: string) => {
    const category = statusCategories.find((cat) => cat.id === categoryId);
    const status = category?.statuses.find((s) => s.id === statusId);

    if (status) {
      setEditingStatus({
        statusId,
        categoryId,
        name: status.name,
        color: status.color || '#00BCD4',
      });
    }

    handleCloseContextMenu();
  };

  const handleDeleteStatus = (statusId: string, categoryId: string) => {
    setStatusCategories((prev) =>
      prev.map((category) =>
        category.id === categoryId
          ? { ...category, statuses: category.statuses.filter((s) => s.id !== statusId) }
          : category
      )
    );

    handleCloseContextMenu();
    showSnackbar('success', 'Status deleted successfully.');
  };

  const handleSaveEdit = () => {
    if (!editingStatus || !editingStatus.name.trim()) return;

    setStatusCategories((prev) =>
      prev.map((category) =>
        category.id === editingStatus.categoryId
          ? {
              ...category,
              statuses: category.statuses.map((status) =>
                status.id === editingStatus.statusId
                  ? { ...status, name: editingStatus.name.trim(), color: editingStatus.color }
                  : status
              ),
            }
          : category
      )
    );

    setEditingStatus(null);
    showSnackbar('success', 'Status updated successfully.');
  };

  const handleCancelEdit = () => {
    setEditingStatus(null);
  };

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

  const handleDrop = (e: React.DragEvent, targetStatusId: string, categoryId: string) => {
    e.preventDefault();

    if (
      !draggedStatus ||
      draggedStatus.categoryId !== categoryId ||
      draggedStatus.statusId === targetStatusId
    ) {
      setDragOverStatus(null);
      setDraggedStatus(null);
      return;
    }

    setStatusCategories((prev) =>
      prev.map((category) => {
        if (category.id === categoryId) {
          const statuses = [...category.statuses];
          const draggedIndex = statuses.findIndex((s) => s.id === draggedStatus.statusId);
          const targetIndex = statuses.findIndex((s) => s.id === targetStatusId);

          if (draggedIndex !== -1 && targetIndex !== -1) {
            // Remove the dragged item
            const [draggedItem] = statuses.splice(draggedIndex, 1);
            // Insert it at the target position
            statuses.splice(targetIndex, 0, draggedItem);
          }

          return { ...category, statuses };
        }
        return category;
      })
    );

    setDragOverStatus(null);
    setDraggedStatus(null);
    showSnackbar('success', 'Status order updated successfully.');
  };

  const handleDragEnd = () => {
    setDragOverStatus(null);
    setDraggedStatus(null);
  };

  const handleDurationTrackingOpen = () => {
    setDurationTrackingOpen(true);
  };

  const handleDurationTrackingClose = () => {
    setDurationTrackingOpen(false);
  };

  const handleSaveDurationTracking = () => {
    if (selectedStatusesForTracking.length === 0) {
      showSnackbar('error', 'Please select at least one status for duration tracking.');
      return;
    }

    // Here you would typically save the configuration
    showSnackbar(
      'success',
      `Duration tracking configured for ${selectedStatusesForTracking.length} status${
        selectedStatusesForTracking.length > 1 ? 'es.' : '.'
      }`
    );
    handleDurationTrackingClose();
  };

  const handleStatusSelectionChange = (statusId: string, checked: boolean) => {
    setSelectedStatusesForTracking((prev) =>
      checked ? [...prev, statusId] : prev.filter((id) => id !== statusId)
    );
  };

  // Get all available statuses from all categories
  const getAllAvailableStatuses = () => {
    return statusCategories.flatMap((category) =>
      category.statuses.map((status) => ({
        ...status,
        categoryName: category.name,
      }))
    );
  };

  return (
    <>
      <Scrollbar
        sx={{ height: 'calc(100vh - 246px)', marginTop: '0 !important', overflowX: 'hidden' }}
        autoHide={true}
      >
        <Grid
          container
          spacing={2}
          rowSpacing={2}
        >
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
                }}
                /* action={
                  <Button
                    variant="contained"
                    onClick={handleDurationTrackingOpen}
                  >
                    Duration Tracking
                  </Button>
                } */
                title="Asset Lifecycle Stages"
                subheader="Configure, organize, and customize statuses within system-defined categories to align with operational workflows."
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
                    {statusCategories.map((category) => (
                      <Box key={category.id}>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          justifyContent="space-between"
                          sx={{
                            mb: 2,
                            padding: '12px',
                            backgroundColor: 'grey.100',
                            borderRadius: '8px',
                          }}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                          >
                            <Typography
                              variant="h6"
                              fontWeight={600}
                              fontSize="1.125rem"
                              color="text.primary"
                            >
                              {category.name}
                            </Typography>
                            <Tooltip title={category.description}>
                              <SvgIcon sx={{ fontSize: '16px', color: 'text.secondary' }}>
                                <FontAwesomeIcon icon={faInfoCircle} />
                              </SvgIcon>
                            </Tooltip>
                          </Stack>
                          {/* <Button
                            variant="contained"
                            onClick={() => handleAddStatus(category.id)}
                          >
                            Add Status
                          </Button> */}
                          <Tooltip title="Add Status">
                            <IconButton
                              sx={{
                                border: '2px dashed',
                                borderColor: 'grey.300',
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
                              onClick={() => handleAddStatus(category.id)}
                            >
                              <AddIcon />
                            </IconButton>
                          </Tooltip>
                        </Stack>

                        <Stack spacing={1}>
                          {category.statuses.map((status) => (
                            <Card
                              key={status.id}
                              onDragOver={(e) => handleDragOver(e, status.id)}
                              onDragLeave={handleDragLeave}
                              onDrop={(e) => handleDrop(e, status.id, category.id)}
                              sx={{
                                p: 2,
                                borderRadius: 2,
                                border: '1px solid',
                                /* borderColor:
                                  dragOverStatus === status.id ? 'primary.main' : 'divider', */
                                borderColor: 'divider',
                                backgroundColor:
                                  draggedStatus?.statusId === status.id
                                    ? 'action.hover'
                                    : 'background.paper',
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
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    spacing={2}
                                  >
                                    {category.statuses.length > 1 && (
                                      <IconButton
                                        size="small"
                                        draggable
                                        onDragStart={(e) =>
                                          handleDragStart(e, status.id, category.id)
                                        }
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
                                        }}
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onClick={(e) => e.stopPropagation()}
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
                                      }}
                                    />

                                    <TextField
                                      value={editingStatus.name}
                                      onChange={(e) =>
                                        setEditingStatus({
                                          ...editingStatus,
                                          name: e.target.value,
                                        })
                                      }
                                      variant="outlined"
                                      size="small"
                                      sx={{ flexGrow: 1 }}
                                      autoFocus
                                    />

                                    <Stack
                                      direction="row"
                                      spacing={1}
                                    >
                                      <Button
                                        variant="text"
                                        size="small"
                                        onClick={handleCancelEdit}
                                        sx={{ color: 'text.secondary' }}
                                      >
                                        Cancel
                                      </Button>
                                      <Button
                                        variant="contained"
                                        size="small"
                                        onClick={handleSaveEdit}
                                        disabled={!editingStatus.name.trim()}
                                        sx={{
                                          backgroundColor: 'primary.main',
                                          '&:hover': { backgroundColor: 'primary.dark' },
                                        }}
                                      >
                                        Save
                                      </Button>
                                    </Stack>
                                  </Stack>

                                  <Stack
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                  >
                                    {colorOptions.map((color) => (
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
                                          borderColor:
                                            editingStatus.color === color
                                              ? 'primary.main'
                                              : 'transparent',
                                          '&:hover': {
                                            transform: 'scale(1.1)',
                                          },
                                        }}
                                      />
                                    ))}
                                  </Stack>
                                </Stack>
                              ) : (
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  spacing={2}
                                >
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    spacing={2}
                                    sx={{ flexGrow: 1 }}
                                  >
                                    {category.statuses.length > 1 && (
                                      <IconButton
                                        size="small"
                                        draggable
                                        onDragStart={(e) =>
                                          handleDragStart(e, status.id, category.id)
                                        }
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
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onClick={(e) => e.stopPropagation()}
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

                                    <Typography
                                      variant="body1"
                                      color="text.primary"
                                    >
                                      {status.name}
                                    </Typography>

                                    {status.isDefault && (
                                      <Chip
                                        label="Default"
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                      />
                                    )}
                                  </Stack>

                                  <IconButton
                                    size="small"
                                    className="actions-container"
                                    sx={{ color: 'text.secondary' }}
                                    onClick={(e) => handleContextMenu(e, status.id, category.id)}
                                  >
                                    <FontAwesomeIcon icon={faEllipsisVertical} />
                                  </IconButton>
                                </Stack>
                              )}
                            </Card>
                          ))}

                          {addingStatusCategory === category.id && (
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
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  spacing={2}
                                >
                                  <Box
                                    sx={{
                                      width: 24,
                                      height: 24,
                                      borderRadius: '50%',
                                      backgroundColor: selectedColor,
                                      border: '2px solid',
                                      borderColor: 'divider',
                                    }}
                                  />

                                  <TextField
                                    placeholder="Status name"
                                    value={newStatusName}
                                    onChange={(e) => setNewStatusName(e.target.value)}
                                    variant="outlined"
                                    size="small"
                                    sx={{ flexGrow: 1 }}
                                    autoFocus
                                  />

                                  <Stack
                                    direction="row"
                                    spacing={1}
                                  >
                                    <Button
                                      variant="text"
                                      size="small"
                                      onClick={handleCancelAddStatus}
                                      sx={{ color: 'text.secondary' }}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      variant="contained"
                                      size="small"
                                      onClick={handleSaveStatus}
                                      disabled={!newStatusName.trim()}
                                      sx={{
                                        backgroundColor: 'primary.main',
                                        '&:hover': { backgroundColor: 'primary.dark' },
                                      }}
                                    >
                                      Save
                                    </Button>
                                  </Stack>
                                </Stack>

                                <Stack
                                  direction="row"
                                  spacing={1}
                                  alignItems="center"
                                >
                                  {colorOptions.map((color) => (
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
                                        borderColor:
                                          selectedColor === color ? 'primary.main' : 'transparent',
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
      <Grid
        container
        spacing={0}
        mt={'16px !important'}
        marginRight={2}
      >
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack
            display={'flex'}
            flexDirection={'row'}
            justifyContent={'flex-end'}
            gap={2}
          >
            <Button
              variant="text"
              color="inherit"
              onClick={() => {
                router.push(paths.dashboard.ticketTypes.index);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                showSnackbar('success', 'Configuration saved successfully.');
              }}
            >
              Save
            </Button>
          </Stack>
        </Grid>
      </Grid>

      <CustomDrawer
        isOpen={durationTrackingOpen}
        onClose={handleDurationTrackingClose}
        title="Duration Tracking"
        subTitle="Track time spent across selected workflow statuses"
        titleColor="text.primary"
        subTitleVariant="subtitle1"
        subTitleColor="text.secondary"
        hideBackDrop={true}
        commentStyle={true}
        selectableBackground={true}
        drawerWidth={'480px'}
        content={
          <Stack gap={2}>
            <Scrollbar
              sx={{
                height: 'calc(100vh - 206px)',
                overflowX: 'hidden',
              }}
              autoHide={true}
            >
              <Stack
                spacing={2}
                sx={{ mt: '5px', px: '2px' }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    color: 'text.primary',
                    mb: 1,
                  }}
                >
                  Include these statuses in calculation
                </Typography>

                <Stack spacing={2}>
                  {getAllAvailableStatuses().map((status) => (
                    <Box
                      key={status.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        p: '8px 16px 8px 8px',
                        borderRadius: 2,
                        backgroundColor: 'grey.50',
                        border: '1px solid',
                        borderColor: 'grey.200',
                        '&:hover': {
                          backgroundColor: 'grey.100',
                        },
                      }}
                    >
                      <Checkbox
                        checked={selectedStatusesForTracking.includes(status.id)}
                        onChange={(e) => handleStatusSelectionChange(status.id, e.target.checked)}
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
                        variant="body1"
                        sx={{
                          fontWeight: 600,
                          color: 'text.primary',
                          flexGrow: 1,
                        }}
                      >
                        {status.name}
                      </Typography>

                      <Typography
                        variant="body2"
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

                {selectedStatusesForTracking.length === 0 && (
                  <Alert
                    severity="warning"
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
            <Stack
              flexDirection="row"
              gap={1}
              alignItems="center"
              justifyContent="flex-end"
            >
              <Button
                onClick={handleDurationTrackingClose}
                variant="outlined"
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleSaveDurationTracking}
                disabled={selectedStatusesForTracking.length === 0}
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
        anchorReference="anchorPosition"
        anchorPosition={
          contextMenu !== null ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined
        }
        PaperProps={{
          sx: {
            borderRadius: 2,
            minWidth: 120,
            boxShadow: 3,
          },
        }}
      >
        <MenuItem
          onClick={() =>
            contextMenu && handleEditStatus(contextMenu.statusId, contextMenu.categoryId)
          }
        >
          <FontAwesomeIcon
            icon={faEdit}
            style={{ marginRight: '8px' }}
          />
          Edit
        </MenuItem>
        {(() => {
          const category = contextMenu
            ? statusCategories.find((cat) => cat.id === contextMenu.categoryId)
            : null;
          const status = category?.statuses.find((s) => s.id === contextMenu?.statusId);
          return contextMenu && status && !status.isDefault;
        })() && (
          <MenuItem
            onClick={() =>
              contextMenu && handleDeleteStatus(contextMenu.statusId, contextMenu.categoryId)
            }
            sx={{ color: 'error.main' }}
          >
            <FontAwesomeIcon
              icon={faTrash}
              style={{ marginRight: '8px' }}
            />
            Delete
          </MenuItem>
        )}
      </Menu>
    </>
  );
};
