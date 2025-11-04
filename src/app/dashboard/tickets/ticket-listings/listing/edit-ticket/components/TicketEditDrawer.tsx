import React from 'react';
import { Button, Table, TableBody, TableRow, TableCell, TextField, Autocomplete, Stack, CircularProgress, Box } from '@mui/material';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { DynamicFieldRenderer } from '../../create-ticket/components/DynamicFieldRenderer';
import { useTicketEdit } from '../hooks/useTicketEdit';
import { getColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { AssigneeOption } from '../../create-ticket/types/ticket-creation.types';

interface TicketEditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCloseByMistake: () => void;
  onSuccess?: () => void;
  ticketId: string | null;
  ticketNumber?: string;
  showSnackbar?: (type: 'success' | 'error' | 'info' | 'warning', message: string) => void;
}

/**
 * Main ticket edit drawer component
 */
export const TicketEditDrawer: React.FC<TicketEditDrawerProps> = ({ isOpen, onClose, onCloseByMistake, onSuccess, ticketId, ticketNumber, showSnackbar }) => {
  const {
    formState,
    validation,
    isLoadingTicket,
    successDialogOpen,
    cancelDialogOpen,
    handleTicketTypeChange,
    handleWorkflowChange,
    handlePriorityChange,
    handleFilesDrop,
    handleFileRemove,
    handleFilesRemoveAll,
    startUploadProgress,
    handleUpdateTicket,
    fetchAssignees,
    fetchLocations,
    updateFormState,
    handleSuccessDialogClose,
    resetToOriginalTicketData,
    isReadyForSubmission,
  } = useTicketEdit(ticketId, showSnackbar);

  // Generate avatar initials
  const generateAvatarInitials = (name: string): string => {
    if (typeof name === 'string') {
      const nameParts = name.split(' ');
      return nameParts.map((part: string) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    }
    return '';
  };

  // Map priority to color
  const mapPriorityColor = (name: string): 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success' => {
    switch (name.toLowerCase()) {
      case 'critical':
      case 'Critical':
        return 'error';
      case 'high':
      case 'High':
        return 'warning';
      case 'medium':
      case 'Medium':
        return 'info';
      case 'low':
      case 'Low':
        return 'success';
      default:
        return 'primary';
    }
  };

  // Generate avatar background colors
  const avatarBackgroundColors = React.useMemo(() => {
    return formState.assigneesOptions.map((assignee, index) => ({
      id: assignee.id,
      color: getColorByIndex(index),
    }));
  }, [formState.assigneesOptions]);

  // Handle location input change
  const handleLocationInputChange = (event: any, newInputValue: string) => {
    updateFormState({ locationInputValue: newInputValue });
    fetchLocations(newInputValue);
  };

  // Handle assignee change
  const handleAssigneeChange = (event: any, newValue: AssigneeOption[] | null) => {
    updateFormState({ assigneeCount: newValue || [] });
  };

  // Handle field change for dynamic fields
  const handleFieldChange = (fieldId: string, value: any, opts?: { isSummary?: boolean }) => {
    const updates: any = {
      dynamicFieldValues: {
        ...formState.dynamicFieldValues,
        [fieldId]: value,
      },
    };
    if (opts?.isSummary) {
      updates.isDescriptionValue = value;
    }
    updateFormState(updates);
  };

  // Handle successful ticket update
  React.useEffect(() => {
    if (successDialogOpen) {
      handleSuccessDialogClose();
      onSuccess?.();
      onClose();
    }
  }, [successDialogOpen, handleSuccessDialogClose, onSuccess, onClose]);

  // Render dynamic fields
  const renderDynamicFields = () => {
    if (!formState.ticketTypeConfiguration?.configuredFields) {
      return null;
    }

    return formState.ticketTypeConfiguration.configuredFields.map(field => (
      <DynamicFieldRenderer
        key={field.id}
        field={field}
        formState={formState}
        onFieldChange={handleFieldChange}
        onPriorityChange={handlePriorityChange}
        onLocationInputChange={handleLocationInputChange}
        onAssigneeChange={handleAssigneeChange}
        fetchAssignees={fetchAssignees}
        onFilesDrop={handleFilesDrop}
        onFileRemove={handleFileRemove}
        onFilesRemoveAll={handleFilesRemoveAll}
        onUploadStart={startUploadProgress}
        fetchLocations={fetchLocations}
        generateAvatarInitials={generateAvatarInitials}
        mapPriorityColor={mapPriorityColor}
        avatarBackgroundColors={avatarBackgroundColors}
        updateFormState={updateFormState}
      />
    ));
  };

  // Show loading state while fetching ticket data
  if (isLoadingTicket) {
    return (
      <CustomDrawer
        isOpen={isOpen}
        onClose={onCloseByMistake}
        title={'Tickets'}
        subTitle={`Edit Ticket ${ticketNumber || ticketId || ''}`}
        drawerWidth={'50vw'}
        content={
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: '400px',
            }}
          >
            <CircularProgress />
          </Box>
        }
      />
    );
  }

  // Reset to original state when drawer closes via onCloseByMistake (X button or backdrop)
  const handleDrawerClose = () => {
    resetToOriginalTicketData();
    onCloseByMistake();
  };

  return (
    <CustomDrawer
      isOpen={isOpen}
      onClose={handleDrawerClose}
      title={'Tickets'}
      subTitle={`Edit Ticket ${ticketNumber || ticketId || ''}`}
      drawerWidth={'50vw'}
      actionButton={
        <>
          <Button
            onClick={() => {
              resetToOriginalTicketData();
              onCloseByMistake();
            }}
            variant='text'
            sx={{ color: 'inherit' }}
          >
            Cancel
          </Button>
          <Button onClick={handleUpdateTicket} disabled={!isReadyForSubmission} color='primary' variant='contained'>
            Update
          </Button>
        </>
      }
      content={
        <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
          <Stack>
            <Table
              className='editable-tasks-drawer noRowBorders standardPadding'
              sx={{
                minWidth: 700,
                '& .MuiTableCell-body:first-child': {
                  width: '226px',
                  color: 'text.secondary',
                },
              }}
            >
              <TableBody>
                {/* Ticket Type Field */}
                <TableRow>
                  <TableCell>
                    Type <sup className='required-asterisk'>*</sup>
                  </TableCell>
                  <TableCell>
                    <Autocomplete
                      id='TicketType'
                      className='no-label-autocomplete-field'
                      fullWidth
                      disabled={true} // Disable editing ticket type in edit mode
                      onChange={(_, newValue) => handleTicketTypeChange(newValue)}
                      options={formState.ticketTypesApi}
                      loading={formState.ticketTypesLoading}
                      value={formState.selectedTicketType.length > 0 && formState.selectedTicketType[0] !== '' ? formState.selectedTicketType[0] : null}
                      filterSelectedOptions
                      sx={{
                        '& .MuiFilledInput-root': {
                          pt: 1,
                          pb: 0,
                          backgroundColor: 'action.disabledBackground', // Visual indication it's disabled
                        },
                        '& .MuiInputBase-input': { marginTop: '8px' },
                      }}
                      ChipProps={{
                        size: 'small',
                      }}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          placeholder='Select Type'
                          required
                          disabled
                          InputProps={{
                            ...params.InputProps,
                            readOnly: true, // Additional read-only protection
                          }}
                        />
                      )}
                    />
                  </TableCell>
                </TableRow>

                {/* Workflow Field */}
                <TableRow>
                  <TableCell>Workflow</TableCell>
                  <TableCell>
                    <Autocomplete
                      id='ticketform'
                      className='no-label-autocomplete-field'
                      fullWidth
                      disabled={true} // Disable editing workflow in edit mode
                      options={formState.workflowOptions}
                      onChange={(_, newValue) => handleWorkflowChange(newValue)}
                      value={formState.selectedTicketForm.length > 0 && formState.selectedTicketForm[0] !== '' ? formState.selectedTicketForm[0] : null}
                      loading={formState.workflowLoading}
                      filterSelectedOptions
                      sx={{
                        '& .MuiFilledInput-root': {
                          pt: 1,
                          pb: 0,
                          backgroundColor: 'action.disabledBackground', // Visual indication it's disabled
                        },
                        '& .MuiInputBase-input': { marginTop: '8px' },
                      }}
                      ChipProps={{
                        size: 'small',
                      }}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          placeholder='Select Workflow'
                          disabled
                          InputProps={{
                            ...params.InputProps,
                            readOnly: true, // Additional read-only protection
                          }}
                        />
                      )}
                    />
                  </TableCell>
                </TableRow>

                {/* Dynamic Fields */}
                {formState.selectedTicketType[0] !== '' && renderDynamicFields()}
              </TableBody>
            </Table>
          </Stack>
        </Scrollbar>
      }
    />
  );
};
