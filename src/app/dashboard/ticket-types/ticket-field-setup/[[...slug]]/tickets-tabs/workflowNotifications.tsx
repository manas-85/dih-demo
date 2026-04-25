'use client';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';

interface WorkflowNotificationsProps {
  ticketTypeId: string;
}

export const WorkflowNotifications = ({ ticketTypeId }: WorkflowNotificationsProps) => {
  return (
    <Grid container spacing={0} mt={0}>
      <Grid
        xl={12}
        lg={12}
        md={12}
        sx={{
          margin: '0 auto',
        }}
      >
        <Card sx={{ mt: '16px !important' }}>
          <CardHeader
            title='Workflow Notifications'
            subheader='Configure the notifications that should be triggered for this workflow.'
          />
          <CardContent>
            <Stack
              spacing={2}
              alignItems='center'
              justifyContent='center'
              sx={{
                minHeight: 240,
                textAlign: 'center',
                borderRadius: 2,
                border: theme => `1px dashed ${theme.palette.divider}`,
                backgroundColor: 'background.default',
              }}
            >
              <NotificationsNoneRoundedIcon sx={{ fontSize: 42, color: 'text.secondary' }} />
              <Typography variant='h6'>Notifications panel is ready for this ticket type</Typography>
              <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 520 }}>
                Ticket type ID: {ticketTypeId}. Hook this tab up to the notifications API or builder when that flow is ready.
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};
