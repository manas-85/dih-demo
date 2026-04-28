'use client';

import { useState } from 'react';
import Switch from '@mui/material/Switch';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import Grid from '@mui/material/Unstable_Grid2';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import SmartphoneRoundedIcon from '@mui/icons-material/SmartphoneRounded';

interface WorkflowNotificationsProps {
  ticketTypeId: string;
}

interface ChannelState {
  email: boolean;
  inApp: boolean;
  push: boolean;
}

interface StatusNotificationState {
  channels: ChannelState;
  audience: string;
  repeatReminder: boolean;
}

const statusRows = [
  { id: 'draft', label: 'Draft' },
  { id: 'in-progress', label: 'In-Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'expired', label: 'Expired' },
] as const;

const buildDefaultState = (statusId: string): StatusNotificationState => {
  if (statusId === 'draft') {
    return {
      channels: { email: false, inApp: true, push: true },
      audience: 'all-roles',
      repeatReminder: true,
    };
  }

  if (statusId === 'approved' || statusId === 'expired') {
    return {
      channels: { email: false, inApp: false, push: false },
      audience: 'all-roles',
      repeatReminder: false,
    };
  }

  return {
    channels: { email: true, inApp: true, push: false },
    audience: 'engineers-pm',
    repeatReminder: false,
  };
};

export const WorkflowNotifications = ({ ticketTypeId }: WorkflowNotificationsProps) => {
  void ticketTypeId;

  const [expandedStatus, setExpandedStatus] = useState<string>('draft');
  const [statusConfig, setStatusConfig] = useState<Record<string, StatusNotificationState>>(
    Object.fromEntries(statusRows.map(status => [status.id, buildDefaultState(status.id)]))
  );

  const updateStatus = (statusId: string, updates: Partial<StatusNotificationState>) => {
    setStatusConfig(prev => ({
      ...prev,
      [statusId]: {
        ...prev[statusId],
        ...updates,
      },
    }));
  };

  const toggleStatusChannel = (statusId: string, channel: keyof ChannelState) => {
    const current = statusConfig[statusId].channels;
    updateStatus(statusId, {
      channels: {
        ...current,
        [channel]: !current[channel],
      },
    });
  };

  return (
    <Card
      variant='outlined'
      sx={{
        borderColor: 'divider',
        borderRadius: 2.5,
        overflow: 'hidden',
      }}
    >
      <CardHeader
        avatar={<NotificationsNoneRoundedIcon color='primary' />}
        title='Notification Settings'
        subheader='Configure channels, audience, and reminder recurrence.'
        sx={{
          px: 2.5,
          py: 2,
          '& .MuiCardHeader-title': { fontWeight: 700 },
          '& .MuiCardHeader-subheader': { color: 'text.secondary' },
        }}
      />

      <Divider />

      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack spacing={1.25}>
          {statusRows.map(status => {
            const state = statusConfig[status.id];
            const statusAudienceLabel =
              state.audience === 'all-roles'
                ? 'All roles'
                : state.audience === 'engineers-pm'
                  ? 'Engineers, PMs'
                  : state.audience === 'approvers'
                    ? 'Approvers'
                    : 'Submitters';

            return (
              <Accordion
                key={status.id}
                disableGutters
                expanded={expandedStatus === status.id}
                onChange={(_, expanded) => setExpandedStatus(expanded ? status.id : '')}
                sx={{
                  borderRadius: '12px !important',
                  border: theme => `1px solid ${theme.palette.divider}`,
                  boxShadow: 'none',
                  '&:before': { display: 'none' },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreRoundedIcon />}
                  sx={{
                    minHeight: 58,
                    px: 2,
                    '& .MuiAccordionSummary-content': { my: 1, alignItems: 'center' },
                  }}
                >
                  <Grid container spacing={1} alignItems='center' sx={{ width: '100%' }}>
                    <Grid xs={12} md={4}>
                      <Stack direction='row' spacing={0.75} alignItems='center' useFlexGap flexWrap='wrap'>
                        <Typography variant='subtitle2' sx={{ color: 'text.primary' }}>
                          {status.label}
                        </Typography>
                        {state.channels.email && <Chip label='Email' size='small' color='primary' />}
                        {state.channels.inApp && <Chip label='In-App' size='small' color='primary' />}
                        {state.channels.push && <Chip label='Push' size='small' color='primary' />}
                        {!state.channels.email && !state.channels.inApp && !state.channels.push && <Chip label='Off' size='small' variant='outlined' />}
                      </Stack>
                    </Grid>
                    <Grid xs={12} md={4}>
                      <Typography variant='body2' color='text.secondary'>
                        {state.repeatReminder ? 'Every 1 day · 1x' : 'Disabled'}
                      </Typography>
                    </Grid>
                    <Grid xs={12} md={4}>
                      <Typography variant='body2' color='text.secondary'>
                        {statusAudienceLabel}
                      </Typography>
                    </Grid>
                  </Grid>
                </AccordionSummary>

                <AccordionDetails sx={{ px: 2, pb: 2 }}>
                  <Grid container spacing={2.5}>
                    <Grid xs={12} md={5.5}>
                      <Stack spacing={2.5}>
                        <Box>
                          <Typography variant='subtitle2' sx={{ mb: 1.25, fontWeight: 700 }}>
                            CHANNELS
                          </Typography>
                          <ToggleButtonGroup
                            aria-label='notification channels'
                            value={[]}
                            sx={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 1,
                              '& .MuiToggleButtonGroup-grouped': {
                                m: 0,
                                borderRadius: '10px !important',
                                border: theme => `1px solid ${theme.palette.divider}`,
                              },
                            }}
                          >
                            <ToggleButton
                              value='email'
                              selected={state.channels.email}
                              onChange={() => toggleStatusChannel(status.id, 'email')}
                              sx={{ px: 1.5, py: 0.8, textTransform: 'none', gap: 0.75 }}
                            >
                              <MailOutlineRoundedIcon sx={{ fontSize: 17 }} />
                              <Typography variant='body2' fontWeight={600}>
                                Email
                              </Typography>
                            </ToggleButton>
                            <ToggleButton
                              value='in-app'
                              selected={state.channels.inApp}
                              onChange={() => toggleStatusChannel(status.id, 'inApp')}
                              sx={{ px: 1.5, py: 0.8, textTransform: 'none', gap: 0.75 }}
                            >
                              <NotificationsOutlinedIcon sx={{ fontSize: 17 }} />
                              <Typography variant='body2' fontWeight={600}>
                                In-App
                              </Typography>
                            </ToggleButton>
                            <ToggleButton
                              value='push'
                              selected={state.channels.push}
                              onChange={() => toggleStatusChannel(status.id, 'push')}
                              sx={{ px: 1.5, py: 0.8, textTransform: 'none', gap: 0.75 }}
                            >
                              <SmartphoneRoundedIcon sx={{ fontSize: 17 }} />
                              <Typography variant='body2' fontWeight={600}>
                                Push
                              </Typography>
                            </ToggleButton>
                          </ToggleButtonGroup>
                        </Box>

                        <Box>
                          <Typography variant='subtitle2' sx={{ mb: 1.25, fontWeight: 700 }}>
                            AUDIENCE
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            size='small'
                            value={state.audience}
                            onChange={event =>
                              updateStatus(status.id, {
                                audience: event.target.value,
                              })
                            }
                          >
                            <MenuItem value='all-roles'>All roles</MenuItem>
                            <MenuItem value='engineers-pm'>Engineers, PMs</MenuItem>
                            <MenuItem value='approvers'>Approvers</MenuItem>
                            <MenuItem value='submitters'>Submitters</MenuItem>
                          </TextField>
                        </Box>
                      </Stack>
                    </Grid>

                    <Grid xs={12} md={6.5}>
                      <Stack spacing={2}>
                        <Stack direction='row' alignItems='center' justifyContent='space-between'>
                          <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                            RECURRENCE
                          </Typography>
                          <Switch
                            checked={state.repeatReminder}
                            onChange={event =>
                              updateStatus(status.id, {
                                repeatReminder: event.target.checked,
                              })
                            }
                          />
                        </Stack>
                        <Stack direction='row' alignItems='center' spacing={1} useFlexGap flexWrap='wrap'>
                          <Typography variant='body2' color='text.secondary'>
                            Repeat Every
                          </Typography>
                          <TextField size='small' type='number' defaultValue={1} sx={{ width: 72 }} />
                          <TextField select size='small' defaultValue='days' sx={{ minWidth: 120 }}>
                            <MenuItem value='days'>Day(s)</MenuItem>
                            <MenuItem value='weeks'>Week(s)</MenuItem>
                            <MenuItem value='months'>Month(s)</MenuItem>
                          </TextField>
                          <Typography variant='body2' color='text.secondary'>
                            Occurrences
                          </Typography>
                          <TextField size='small' type='number' defaultValue={1} sx={{ width: 72 }} />
                        </Stack>

                        <Box>
                          <Stack direction='row' alignItems='center' justifyContent='space-between' spacing={1.5}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                              CUSTOM EMAIL CONTENT
                            </Typography>
                            <Button variant='outlined' size='small' sx={{ minWidth: 180 }}>
                              Edit email template
                            </Button>
                          </Stack>
                        </Box>
                      </Stack>
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
};
