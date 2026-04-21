import { useCallback, useState } from 'react';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Chip from '@mui/material/Chip';
import { faTimesCircle } from '@fortawesome/pro-light-svg-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { TicketRulesPermission } from './TicketRulesPermission';
import { TicketRulesFieldsVisibilityWithFilters } from './TicketRulesFieldsWithFilters';
import { TicketRulesSectionControl } from './TicketRulesSectionControl';

interface TicketRulesTabsProps {
  ticketTypeId: string;
  onDirtyChange?: (dirty: boolean) => void;
}

const ruleSections = [
  { value: 'permissions', label: 'Access Control' },
  { value: 'field-visibility', label: 'Field Visibility' },
  { value: 'sections', label: 'Section Control' },
] as const;

export const TicketRulesTabs = ({ ticketTypeId, onDirtyChange }: TicketRulesTabsProps) => {
  const [selectedSection, setSelectedSection] = useState<(typeof ruleSections)[number]['value']>('permissions');
  const [isPermissionsDirty, setIsPermissionsDirty] = useState(false);
  const [isFieldVisibilityDirty, setIsFieldVisibilityDirty] = useState(false);
  const [isSectionControlDirty, setIsSectionControlDirty] = useState(false);
  const [isTabSwitchDialogOpen, setIsTabSwitchDialogOpen] = useState(false);
  const [pendingSection, setPendingSection] = useState<(typeof ruleSections)[number]['value'] | null>(null);

  const handleSectionChange = (section: (typeof ruleSections)[number]['value']) => {
    if (section === selectedSection) return;

    const isCurrentDirty =
      (selectedSection === 'permissions' && isPermissionsDirty) || (selectedSection === 'field-visibility' && isFieldVisibilityDirty) || (selectedSection === 'sections' && isSectionControlDirty);

    if (isCurrentDirty) {
      setPendingSection(section);
      setIsTabSwitchDialogOpen(true);
      return;
    }

    setSelectedSection(section);
  };

  const handlePermissionsDirtyChange = useCallback(
    (dirty: boolean) => {
      setIsPermissionsDirty(dirty);
      onDirtyChange?.(dirty);
    },
    [onDirtyChange]
  );

  const handleFieldVisibilityDirtyChange = useCallback(
    (dirty: boolean) => {
      setIsFieldVisibilityDirty(dirty);
      onDirtyChange?.(dirty);
    },
    [onDirtyChange]
  );

  const handleSectionControlDirtyChange = useCallback(
    (dirty: boolean) => {
      setIsSectionControlDirty(dirty);
      onDirtyChange?.(dirty);
    },
    [onDirtyChange]
  );

  return (
    <>
      <Grid container spacing={0} mt={'0 !important'}>
        <Grid
          xl={12}
          lg={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack spacing={2}>
            <Stack direction='row' pt={2} spacing={2} alignItems='center'>
              {ruleSections.map(section => (
                <Chip
                  key={section.value}
                  label={section.label}
                  size='small'
                  onClick={() => handleSectionChange(section.value)}
                  variant={selectedSection === section.value ? 'filled' : 'outlined'}
                  sx={{
                    backgroundColor: selectedSection === section.value ? 'primary.main' : 'transparent',
                    color: selectedSection === section.value ? 'common.white' : 'text.secondary',
                    borderColor: selectedSection === section.value ? 'primary.main' : 'grey.300',
                    '&:hover': {
                      backgroundColor: selectedSection === section.value ? 'primary.dark' : 'action.hover',
                    },
                    fontWeight: selectedSection === section.value ? 600 : 400,
                    borderRadius: '20px',
                    px: 2,
                    py: 1,
                    height: '36px',
                    textTransform: 'uppercase',
                  }}
                />
              ))}
            </Stack>
          </Stack>
          {selectedSection === 'permissions' && <TicketRulesPermission ticketTypeId={ticketTypeId} onDirtyChange={handlePermissionsDirtyChange} />}
          {selectedSection === 'field-visibility' && (
            <TicketRulesFieldsVisibilityWithFilters ticketTypeId={ticketTypeId} onDirtyChange={handleFieldVisibilityDirtyChange} />
          )}
          {selectedSection === 'sections' && (
            <TicketRulesSectionControl ticketTypeId={ticketTypeId} onDirtyChange={handleSectionControlDirtyChange} />
          )}
        </Grid>
      </Grid>

      <CustomDialog
        isOpen={isTabSwitchDialogOpen}
        onClose={() => {
          setIsTabSwitchDialogOpen(false);
          setPendingSection(null);
        }}
        icon={faTimesCircle}
        iconBackgroundColor='warning.main'
        title='Unsaved Changes'
        content='You have unsaved changes. Are you sure you want to leave? Your changes will be lost.'
        button1Text='Cancel'
        button2Text='Leave'
        Button1={() => {
          setIsTabSwitchDialogOpen(false);
          setPendingSection(null);
        }}
        Button2={() => {
          setIsTabSwitchDialogOpen(false);
          if (pendingSection) {
            if (selectedSection === 'permissions') {
              setIsPermissionsDirty(false);
            } else if (selectedSection === 'field-visibility') {
              setIsFieldVisibilityDirty(false);
            } else if (selectedSection === 'sections') {
              setIsSectionControlDirty(false);
            }
            setSelectedSection(pendingSection);
          }
          setPendingSection(null);
        }}
      />
    </>
  );
};
