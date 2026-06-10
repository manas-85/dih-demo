import React from 'react';
import { Button, Table, TableBody, TableRow, TableCell, TextField, Autocomplete, Stack, CircularProgress, Box, Switch, Typography } from '@mui/material';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { DynamicFieldRenderer } from '../../create-ticket/components/DynamicFieldRenderer';
import { useTicketEdit } from '../hooks/useTicketEdit';
import { getColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { AssigneeOption } from '@/types/tickets';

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
    handleUpdateTicket,
    fetchAssignees,
    fetchLocations,
    updateFormState,
    handleSuccessDialogClose,
    resetForm,
    resetToOriginalTicketData,
    isReadyForSubmission,
  } = useTicketEdit(isOpen ? ticketId : null, showSnackbar);

  // Generate avatar initials
  const generateAvatarInitials = (name: string): string => {
    if (typeof name === 'string') {
      const nameParts = name.split(' ');
      return nameParts.map((part: string) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    }
    return '';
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
      // Reset form after success callback to ensure clean state
      resetForm();
      onClose();
    }
  }, [successDialogOpen, handleSuccessDialogClose, onSuccess, onClose, resetForm]);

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
        onUploadStart={() => {}} // Files auto-upload via useEffect (matches page.tsx pattern)
        fetchLocations={fetchLocations}
        generateAvatarInitials={generateAvatarInitials}
        avatarBackgroundColors={avatarBackgroundColors}
        updateFormState={updateFormState}
        isEditMode={true}
      />
    ));
  };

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
              resetForm();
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
        <>
          {isLoadingTicket ? (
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
          ) : (
            <>
              <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)', marginLeft: '-10px' }}>
                <Stack mr={1.5} pt={'2px'}>
                  <Table
                    className='editable-tasks-drawer noRowBorders standardPadding'
                    sx={{
                      minWidth: { xs: 'auto', sm: 700 },
                      '& .MuiTableCell-body:first-child': {
                        width: { xs: 'auto', sm: '226px' },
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
                            onChange={(_, newValue) => {
                              if (newValue) {
                                handleTicketTypeChange(newValue);
                              }
                            }}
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

                      {/* Form Field */}
                      <TableRow>
                        <TableCell>Form</TableCell>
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
                                placeholder='Select Form'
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

                      {/* Linkages Section */}
                      <TableRow>
                        <TableCell>
                          <Typography color={'text.primary'}>
                            <strong>Linkages</strong>
                          </Typography>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Link Ticket</TableCell>
                        <TableCell>
                          <Switch checked={Boolean(formState.allowTicketLinking)} onChange={e => updateFormState({ allowTicketLinking: e.target.checked })} />
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </Stack>
              </Scrollbar>
            </>
          )}
        </>
      }
    />
  );
};
