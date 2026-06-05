import React from 'react';
import { Button, Table, TableBody, TableRow, TableCell, TextField, Autocomplete, Stack, Switch, Typography } from '@mui/material';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { DynamicFieldRenderer } from './DynamicFieldRenderer';
import { useTicketCreation } from '../hooks/useTicketCreation';
import { getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { AssigneeOption } from '@/types/tickets';

interface TicketCreationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCloseByMistake: () => void;
  onSuccess?: () => void;
  showSnackbar?: (type: 'success' | 'error' | 'info' | 'warning', message: string) => void;
  onResetFormRef?: (resetFn: () => void) => void;
}

/**
 * Main ticket creation drawer component
 */
export const TicketCreationDrawer: React.FC<TicketCreationDrawerProps> = ({ isOpen, onClose, onCloseByMistake, onSuccess, showSnackbar, onResetFormRef }) => {
  const {
    formState,
    validation,
    successDialogOpen,
    cancelDialogOpen,
    handleTicketTypeChange,
    handleWorkflowChange,
    handlePriorityChange,
    handleFilesDrop,
    handleFileRemove,
    handleFilesRemoveAll,
    handleCreateTicket,
    markFieldTouched,
    fetchAssignees,
    fetchLocations,
    updateFormState,
    handleSuccessDialogClose,
    resetForm,
    isReadyForSubmission,
  } = useTicketCreation(showSnackbar);

  // Expose resetForm to parent via ref callback
  React.useEffect(() => {
    if (onResetFormRef) {
      onResetFormRef(resetForm);
    }
  }, [onResetFormRef, resetForm]);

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

  // Handle successful ticket creation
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
        onUploadStart={() => {}} // Files auto-upload via useEffect (matches page.tsx pattern)
        fetchLocations={fetchLocations}
        generateAvatarInitials={generateAvatarInitials}
        avatarBackgroundColors={avatarBackgroundColors}
        updateFormState={updateFormState}
        onFieldTouched={markFieldTouched}
      />
    ));
  };

  return (
    <CustomDrawer
      isOpen={isOpen}
      onClose={onCloseByMistake}
      title={'Tickets'}
      subTitle={'Create Ticket'}
      drawerWidth={'50vw'}
      actionButton={
        <>
          <Button onClick={onCloseByMistake} variant='text' sx={{ color: 'inherit' }}>
            Cancel
          </Button>
          <Button onClick={handleCreateTicket} disabled={!isReadyForSubmission} color='primary' variant='contained'>
            Create
          </Button>
        </>
      }
      content={
        <Stack sx={{ marginRight: '-12px' }}>
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)', paddingRight: '12px' }}>
            <Stack  mr={1.5} pt={'2px'}>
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
                        onChange={(_, newValue) => handleTicketTypeChange(newValue)}
                        options={formState.ticketTypesApi}
                        loading={formState.ticketTypesLoading}
                        value={formState.selectedTicketType.length > 0 && formState.selectedTicketType[0] !== '' ? formState.selectedTicketType[0] : null}
                        filterSelectedOptions
                        sx={{
                          '& .MuiFilledInput-root': {
                            pt: 1,
                            pb: 0,
                          },
                          '& .MuiInputBase-input': { marginTop: '8px' },
                        }}
                        ChipProps={{
                          size: 'small',
                        }}
                        renderInput={params => <TextField {...params} fullWidth placeholder='Select Type' required />}
                      />
                    </TableCell>
                  </TableRow>

                  {/* Form Field */}
                  <TableRow>
                    <TableCell>
                      Form <sup className='required-asterisk'>*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id='ticketform'
                        className='no-label-autocomplete-field'
                        fullWidth
                        disabled={formState.selectedTicketType.length <= 0 || formState.selectedTicketType[0] === ''}
                        options={formState.workflowOptions}
                        onChange={(_, newValue) => handleWorkflowChange(newValue)}
                        value={formState.selectedTicketForm.length > 0 && formState.selectedTicketForm[0] !== '' ? formState.selectedTicketForm[0] : null}
                        loading={formState.workflowLoading}
                        filterSelectedOptions
                        sx={{
                          '& .MuiFilledInput-root': {
                            pt: 1,
                            pb: 0,
                          },
                          '& .MuiInputBase-input': { marginTop: '8px' },
                        }}
                        ChipProps={{
                          size: 'small',
                        }}
                        renderInput={params => <TextField {...params} fullWidth placeholder='Select Form' required />}
                      />
                    </TableCell>
                  </TableRow>

                  {/* Dynamic Fields */}
                  {formState.selectedTicketType[0] !== '' && renderDynamicFields()}

                  {/* Linkages Section */}

                  <TableRow>
                    <TableCell>
                      <Typography color={'text.primary'}><strong>Linkages</strong></Typography>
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
        </Stack>
      }
    />
  );
};
