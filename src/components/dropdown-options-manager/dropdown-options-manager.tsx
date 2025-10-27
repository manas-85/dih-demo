import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Tooltip,
  Alert,
} from '@mui/material';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faTimes, faEdit, faTrash, faGripVertical, faPlus, faExclamationTriangle } from '@fortawesome/pro-light-svg-icons';
import { DropdownSelection } from '@/types/location-types';
import { useUI } from '@/lib/hooks/use-ui';

interface DropdownOptionsManagerProps {
  fieldId: string;
  fieldName: string;
  isActive: boolean;
  initialOptions: DropdownSelection[];
  onOptionsChange: (options: DropdownSelection[]) => void;
}

interface ValidationError {
  type: 'duplicate' | 'length' | 'format' | 'minimum';
  message: string;
}

export const DropdownOptionsManager: React.FC<DropdownOptionsManagerProps> = ({ fieldId, fieldName, isActive, initialOptions, onOptionsChange }) => {
  const { showSnackbar } = useUI();
  const [options, setOptions] = useState<DropdownSelection[]>(initialOptions);
  const [newValue, setNewValue] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedOption, setSelectedOption] = useState<DropdownSelection | null>(null);
  const [validationError, setValidationError] = useState<ValidationError | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [optionToDelete, setOptionToDelete] = useState<DropdownSelection | null>(null);

  // Validation functions
  const validateDropdownValue = useCallback(
    (value: string, excludeId?: string): ValidationError | null => {
      // Check length
      if (value.length > 50) {
        return {
          type: 'length',
          message: 'Value cannot exceed 50 characters',
        };
      }

      // Check format (alphanumeric and spaces only)
      const formatRegex = /^[a-zA-Z0-9\s]+$/;
      if (!formatRegex.test(value)) {
        return {
          type: 'format',
          message: 'Only alphanumeric characters and spaces are allowed',
        };
      }

      // Check for duplicates (case-insensitive)
      const trimmedValue = value.trim();
      const duplicate = options.find(option => option.id !== excludeId && option.value.toLowerCase() === trimmedValue.toLowerCase());

      if (duplicate) {
        return {
          type: 'duplicate',
          message: 'This value already exists in the list',
        };
      }

      return null;
    },
    [options]
  );

  const validateMinimumOptions = useCallback((): boolean => {
    if (isActive && options.length <= 1) {
      return false;
    }
    return true;
  }, [isActive, options.length]);

  const sanitizeInput = useCallback((value: string): string => {
    // Remove invalid characters, keep only alphanumeric and spaces
    return value.replace(/[^a-zA-Z0-9\s]/g, '');
  }, []);

  // Handle adding new option
  const handleAddOption = useCallback(() => {
    const trimmedValue = newValue.trim();

    if (!trimmedValue) {
      setValidationError({
        type: 'format',
        message: 'Please enter a value',
      });
      return;
    }

    const validation = validateDropdownValue(trimmedValue);
    if (validation) {
      setValidationError(validation);
      return;
    }

    setValidationError(null);

    // Create new option locally
    const newOption: DropdownSelection = {
      id: `temp_${Date.now()}`, // Temporary ID for local management
      value: trimmedValue,
      displayText: trimmedValue,
      selectionOrder: options.length,
      dropdownGroupValueId: '', // Will be set when saved to backend
    };

    const updatedOptions = [...options, newOption];
    setOptions(updatedOptions);
    onOptionsChange(updatedOptions);
    setNewValue('');

    showSnackbar('success', 'Option added successfully');
  }, [newValue, options, validateDropdownValue, onOptionsChange, showSnackbar]);

  // Handle editing option
  const handleEditOption = useCallback(
    (optionId: string, newValue: string) => {
      const trimmedValue = newValue.trim();

      if (!trimmedValue) {
        setValidationError({
          type: 'format',
          message: 'Please enter a value',
        });
        return;
      }

      const validation = validateDropdownValue(trimmedValue, optionId);
      if (validation) {
        setValidationError(validation);
        return;
      }

      setValidationError(null);

      // Update option locally
      const updatedOptions = options.map(option => (option.id === optionId ? { ...option, value: trimmedValue, displayText: trimmedValue } : option));
      setOptions(updatedOptions);
      onOptionsChange(updatedOptions);
      setEditingId(null);
      setEditingValue('');

      showSnackbar('success', 'Option updated successfully');
    },
    [options, validateDropdownValue, onOptionsChange, showSnackbar]
  );

  // Handle deleting option
  const handleDeleteOption = useCallback(
    (option: DropdownSelection) => {
      if (!validateMinimumOptions()) {
        showSnackbar('warning', 'Cannot delete the last option for an active field');
        return;
      }

      setOptionToDelete(option);
      setDeleteDialogOpen(true);
    },
    [validateMinimumOptions, showSnackbar]
  );

  const confirmDeleteOption = useCallback(() => {
    if (!optionToDelete) return;

    // Mark option as deleted locally (soft delete)
    const updatedOptions = options.map(option => (option.id === optionToDelete.id ? { ...option, isDeleted: true } : option));
    setOptions(updatedOptions);
    onOptionsChange(updatedOptions);

    showSnackbar('success', 'Option deleted successfully');
    setDeleteDialogOpen(false);
    setOptionToDelete(null);
  }, [optionToDelete, options, onOptionsChange, showSnackbar]);

  // Handle drag and drop reordering
  const handleDragEnd = useCallback(
    (result: DropResult) => {
      if (!result.destination) return;

      const sourceIndex = result.source.index;
      const destinationIndex = result.destination.index;

      if (sourceIndex === destinationIndex) return;

      // Update the UI with new order
      const newOptions = Array.from(options);
      const [reorderedItem] = newOptions.splice(sourceIndex, 1);
      newOptions.splice(destinationIndex, 0, reorderedItem);

      // Update sort orders locally
      const updatedOptions = newOptions.map((option, index) => ({
        ...option,
        selectionOrder: index,
      }));

      setOptions(updatedOptions);
      onOptionsChange(updatedOptions);

      showSnackbar('success', 'Options reordered successfully');
    },
    [options, onOptionsChange, showSnackbar]
  );

  // Handle input changes with sanitization
  const handleInputChange = useCallback(
    (value: string, setter: (value: string) => void) => {
      const sanitized = sanitizeInput(value);
      setter(sanitized);
      setValidationError(null);
    },
    [sanitizeInput]
  );

  // Handle menu actions
  const handleMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>, option: DropdownSelection) => {
    setAnchorEl(event.currentTarget);
    setSelectedOption(option);
  }, []);

  const handleMenuClose = useCallback(() => {
    setAnchorEl(null);
    setSelectedOption(null);
  }, []);

  const handleEditClick = useCallback(() => {
    if (selectedOption) {
      setEditingId(selectedOption.id);
      setEditingValue(selectedOption.value);
    }
    handleMenuClose();
  }, [selectedOption]);

  const handleDeleteClick = useCallback(() => {
    if (selectedOption) {
      handleDeleteOption(selectedOption);
    }
    handleMenuClose();
  }, [selectedOption, handleDeleteOption]);

  // Handle cancel edit
  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setEditingValue('');
    setValidationError(null);
  }, []);

  // Handle save edit
  const handleSaveEdit = useCallback(() => {
    if (editingId) {
      handleEditOption(editingId, editingValue);
    }
  }, [editingId, editingValue, handleEditOption]);

  // Handle key press for inline editing
  const handleKeyPress = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter') {
        handleSaveEdit();
      } else if (event.key === 'Escape') {
        handleCancelEdit();
      }
    },
    [handleSaveEdit, handleCancelEdit]
  );

  return (
    <Box>
      <Typography variant='h6' gutterBottom>
        Dropdown Options for "{fieldName}"
      </Typography>

      {validationError && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {validationError.message}
        </Alert>
      )}

      {/* Add new option */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Stack direction='row' spacing={1} alignItems='center'>
            <TextField
              fullWidth
              placeholder='Add value'
              value={newValue}
              onChange={e => handleInputChange(e.target.value, setNewValue)}
              onKeyPress={e => e.key === 'Enter' && handleAddOption()}
              error={validationError?.type === 'format' || validationError?.type === 'length'}
              helperText={
                validationError?.type === 'format' || validationError?.type === 'length' ? validationError.message : `${newValue.length}/50 characters`
              }
              inputProps={{ maxLength: 50 }}
            />
            <Button variant='contained' startIcon={<FontAwesomeIcon icon={faPlus} />} onClick={handleAddOption} disabled={!newValue.trim()}>
              Add
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Options list with drag and drop */}
      <Card>
        <CardContent>
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId='dropdown-options'>
              {(provided, snapshot) => (
                <List
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  sx={{
                    minHeight: 100,
                    backgroundColor: snapshot.isDraggingOver ? 'action.hover' : 'transparent',
                    borderRadius: 1,
                    p: 1,
                  }}
                >
                  {options
                    .filter(option => !option.isDeleted)
                    .map((option, index) => (
                      <Draggable key={option.id} draggableId={option.id} index={index}>
                        {(provided, snapshot) => (
                          <ListItem
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            sx={{
                              backgroundColor: snapshot.isDragging ? 'primary.50' : 'transparent',
                              borderRadius: 1,
                              mb: 1,
                              border: '1px solid',
                              borderColor: 'divider',
                              '&:hover': {
                                backgroundColor: 'action.hover',
                              },
                            }}
                          >
                            {editingId === option.id ? (
                              // Inline editing mode
                              <Stack direction='row' spacing={1} alignItems='center' sx={{ width: '100%' }}>
                                <TextField
                                  fullWidth
                                  value={editingValue}
                                  onChange={e => handleInputChange(e.target.value, setEditingValue)}
                                  onKeyPress={handleKeyPress}
                                  autoFocus
                                  error={validationError?.type === 'duplicate' || validationError?.type === 'format'}
                                  helperText={
                                    validationError?.type === 'duplicate' || validationError?.type === 'format'
                                      ? validationError.message
                                      : `${editingValue.length}/50 characters`
                                  }
                                  inputProps={{ maxLength: 50 }}
                                />
                                <IconButton color='success' onClick={handleSaveEdit}>
                                  <FontAwesomeIcon icon={faCheck} />
                                </IconButton>
                                <IconButton color='error' onClick={handleCancelEdit}>
                                  <FontAwesomeIcon icon={faTimes} />
                                </IconButton>
                              </Stack>
                            ) : (
                              // Normal display mode
                              <>
                                <Box
                                  {...provided.dragHandleProps}
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    mr: 1,
                                    cursor: 'grab',
                                    '&:active': { cursor: 'grabbing' },
                                  }}
                                >
                                  <FontAwesomeIcon icon={faGripVertical} color='grey' />
                                </Box>
                                <ListItemText primary={option.value} secondary={`Order: ${option.selectionOrder || index + 1}`} />
                                <ListItemSecondaryAction>
                                  <Tooltip title='Options'>
                                    <IconButton onClick={e => handleMenuOpen(e, option)}>
                                      <FontAwesomeIcon icon={faEdit} />
                                    </IconButton>
                                  </Tooltip>
                                </ListItemSecondaryAction>
                              </>
                            )}
                          </ListItem>
                        )}
                      </Draggable>
                    ))}
                  {provided.placeholder}
                </List>
              )}
            </Droppable>
          </DragDropContext>

          {options.length === 0 && (
            <Typography variant='body2' color='text.secondary' textAlign='center' py={2}>
              No options available. Add your first option above.
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Context menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <MenuItem onClick={handleEditClick}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: 8 }} />
          Edit
        </MenuItem>
        <MenuItem
          onClick={handleDeleteClick}
          disabled={!validateMinimumOptions()}
          sx={{
            color: 'error.main',
            '&:disabled': { color: 'text.disabled' },
          }}
        >
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: 8 }} />
          Delete
          {!validateMinimumOptions() && (
            <Tooltip title='Cannot delete the last option for an active field'>
              <FontAwesomeIcon icon={faExclamationTriangle} style={{ marginLeft: 8 }} />
            </Tooltip>
          )}
        </MenuItem>
      </Menu>

      {/* Delete confirmation dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth='sm' fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete the option "{optionToDelete?.value}"? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmDeleteOption} color='error' variant='contained'>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
