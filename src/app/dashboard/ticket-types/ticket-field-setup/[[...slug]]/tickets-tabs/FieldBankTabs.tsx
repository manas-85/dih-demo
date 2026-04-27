'use client';

import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Unstable_Grid2';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { TicketFormJiraStyle } from './TicketFormJIRAStyle';

const fieldBankSections = [
  { value: 'configuration', label: 'Configuration' },
  { value: 'permission', label: 'Permission' },
] as const;

interface FieldBankTabsProps {
  ticketTypeId: string;
}

export const FieldBankTabs = ({ ticketTypeId }: FieldBankTabsProps) => {
  const [selectedSection, setSelectedSection] = useState<(typeof fieldBankSections)[number]['value']>('configuration');

  return (
    <Grid container spacing={0} mt={'0 !important'}>
      <Grid
        xl={12}
        lg={12}
        md={12}
        sx={{ margin: '0 auto' }}
      >
        <Stack spacing={2}>
          <Stack direction='row' pt={2} spacing={2} alignItems='center'>
            {fieldBankSections.map(section => (
              <Chip
                key={section.value}
                label={section.label}
                size='small'
                onClick={() => setSelectedSection(section.value)}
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

        {selectedSection === 'configuration' && <TicketFormJiraStyle ticketTypeId={ticketTypeId} />}
        {selectedSection === 'permission' && (
          <Card sx={{ mt: 2, height: 'calc(100vh - 280px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CardContent>
              <Stack alignItems='center' spacing={1}>
                <Typography variant='h6' color='text.primary' fontWeight={600}>
                  Field Bank Permissions
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  Permission settings for the field bank will be configured here.
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Grid>
    </Grid>
  );
};
