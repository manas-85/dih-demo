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
import { Scrollbar } from '@/components/scrollbar';
import Tooltip from '@mui/material/Tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBellRing, faBellSlash, faClockRotateLeft, faUsers } from '@fortawesome/pro-regular-svg-icons';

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
  audience: string[];
  repeatReminder: boolean;
  recurrenceEvery: number;
  recurrenceUnit: 'days' | 'weeks' | 'months';
  recurrenceOccurrences: number;
}

const audienceOptions = [
  { value: 'all-roles', label: 'All roles' },
  { value: 'engineers-pm', label: 'Engineers, PMs' },
  { value: 'approvers', label: 'Approvers' },
  { value: 'submitters', label: 'Submitters' },
] as const;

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
      audience: ['all-roles'],
      repeatReminder: true,
      recurrenceEvery: 1,
      recurrenceUnit: 'days',
      recurrenceOccurrences: 1,
    };
  }

  if (statusId === 'approved' || statusId === 'expired') {
    return {
      channels: { email: false, inApp: false, push: false },
      audience: ['all-roles'],
      repeatReminder: false,
      recurrenceEvery: 1,
      recurrenceUnit: 'days',
      recurrenceOccurrences: 1,
    };
  }

  return {
    channels: { email: true, inApp: true, push: false },
    audience: ['engineers-pm'],
    repeatReminder: false,
    recurrenceEvery: 1,
    recurrenceUnit: 'days',
    recurrenceOccurrences: 1,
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
        ...buildDefaultState(statusId),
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
    <>
      <Card
        variant='outlined'
        sx={{
          borderColor: 'divider',
          borderRadius: 2.5,
          overflow: 'hidden',
          height: 'calc(100vh - 238px)',
        }}
      >
        <CardHeader
          title='Notification Settings'
          subheader='Configure delivery channels, target audiences, and recurrence for each status.'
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
        />

        <Divider />

        <Scrollbar sx={{ height: 'calc(100vh - 340px)', marginTop: '0 !important', overflowX: 'hidden' }} autoHide={true}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Stack spacing={1.5}>
              {statusRows.map(status => {
                const state = {
                  ...buildDefaultState(status.id),
                  ...statusConfig[status.id],
                };
                const audienceValues = Array.isArray(state.audience) ? state.audience : [state.audience];
                const audienceLabels =
                  audienceValues.length > 0
                    ? audienceValues.map(value => audienceOptions.find(option => option.value === value)?.label ?? value)
                    : ['All roles'];
                const visibleAudienceLabels = audienceLabels.slice(0, 2);
                const hiddenAudienceLabels = audienceLabels.slice(2);
                const remainingAudienceCount = Math.max(audienceLabels.length - visibleAudienceLabels.length, 0);
                const recurrenceUnit = state.recurrenceUnit ?? 'days';
                const recurrenceEvery = state.recurrenceEvery ?? 1;
                const recurrenceOccurrences = state.recurrenceOccurrences ?? 1;
                const hasSelectedChannel = state.channels.email || state.channels.inApp || state.channels.push;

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
                      '&:hover': {
                        border: theme => `1px solid ${theme.palette.primary.main}`,
                      },
                      '&.Mui-expanded': {
                        border: theme => `1px solid ${theme.palette.primary.main}`,
                      },
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreRoundedIcon />}
                      sx={{
                        minHeight: 58,
                        px: 2,
                        flexDirection: 'row-reverse',
                        '& .MuiAccordionSummary-expandIconWrapper': {
                          mr: 1.25,
                        },
                        '& .MuiAccordionSummary-content': { my: 1, alignItems: 'center' },
                      }}
                    >
                      <Grid container spacing={1} alignItems='center' sx={{ width: '100%' }}>
                        <Grid xs={12} md={4}>
                          <Stack direction='row' spacing={1.5} alignItems='center' useFlexGap flexWrap='wrap'>
                            <Typography variant='subtitle2' sx={{ color: 'text.primary' }}>
                              {status.label}
                            </Typography>
                            <Stack direction='row' spacing={1} alignItems='center' ml={3}>
                              {hasSelectedChannel && (
                                <Stack direction='row' alignItems='center' color='text.secondary'>
                                  <Tooltip title='CHANNELS'>
                                    <FontAwesomeIcon icon={faBellRing} fontSize='16px' />
                                  </Tooltip>
                                </Stack>
                              )}
                              {state.channels.email && <Chip variant='outlined' sx={{ lineHeight: 1 }} label='Email' size='small' color='primary' />}
                              {state.channels.inApp && <Chip variant='outlined' sx={{ lineHeight: 1 }} label='In-App' size='small' color='primary' />}
                              {state.channels.push && <Chip variant='outlined' sx={{ lineHeight: 1 }} label='Push' size='small' color='primary' />}
                              {!hasSelectedChannel && (
                                <Stack direction='row' alignItems='center' color='text.secondary'>
                                  <Tooltip title='Off'>
                                    <FontAwesomeIcon icon={faBellSlash} fontSize='16px' />
                                  </Tooltip>
                                </Stack>
                              )}
                            </Stack>
                          </Stack>
                        </Grid>
                        {hasSelectedChannel && (
                          <Grid xs={12} md={4}>
                            <Stack direction='row' spacing={1.5} alignItems='center' useFlexGap flexWrap='wrap'>
                              <Stack direction='row' alignItems='center' color='text.secondary'>
                                <Tooltip title='AUDIENCE'>
                                  <FontAwesomeIcon icon={faUsers} fontSize='16px' />
                                </Tooltip>
                              </Stack>
                              <Stack direction='row' spacing={0.75} alignItems='center' useFlexGap flexWrap='wrap'>
                                {visibleAudienceLabels.map(label => (
                                  <Chip key={`${status.id}-${label}`} variant='outlined' color='primary' sx={{ lineHeight: 1 }} size='small' label={label} />
                                ))}
                                {remainingAudienceCount > 0 && (
                                  <Tooltip title={hiddenAudienceLabels.join(', ')}>
                                    <Chip size='small' color='primary' label={`+${remainingAudienceCount}`} />
                                  </Tooltip>
                                )}
                              </Stack>
                            </Stack>
                          </Grid>
                        )}
                        {hasSelectedChannel && (
                          <Grid xs={12} md={4}>
                            <Stack direction='row' spacing={1.5} alignItems='center' useFlexGap flexWrap='wrap'>
                              <Stack direction='row' alignItems='center' color='text.secondary'>
                                <Tooltip title='RECURRENCE'>
                                  <FontAwesomeIcon icon={faClockRotateLeft} fontSize='16px' />
                                </Tooltip>
                              </Stack>
                              <Typography variant='body2' color='text.primary'>
                                {state.repeatReminder
                                  ? `Repeat Every ${recurrenceEvery} ${recurrenceUnit.replace('s', '')}${recurrenceEvery > 1 ? 's' : ''} Occurrences ${recurrenceOccurrences}x`
                                  : 'Disabled'}
                              </Typography>
                            </Stack>
                          </Grid>
                        )}
                      </Grid>
                    </AccordionSummary>

                    <AccordionDetails sx={{ px: 2, py: 2 }}>
                      <Grid container spacing={8}>
                        <Grid xs={12} md={6}>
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
                                  gap: 1.5,
                                  '& .MuiToggleButtonGroup-grouped': {
                                    m: 0,
                                    borderRadius: '50% !important',
                                    height: '40px',
                                    width: '40px',
                                    border: theme => `1px solid ${theme.palette.text.secondary}`,
                                    '&:not(.Mui-selected)': {
                                      backgroundColor: theme => theme.palette.background.paper,
                                      color: theme => theme.palette.text.secondary,
                                    },
                                    '&.Mui-selected': {
                                      borderColor: theme => theme.palette.primary.main,
                                      backgroundColor: theme => theme.palette.background.paper,
                                      color: theme => theme.palette.primary.main,
                                      '&+.MuiToggleButtonGroup-grouped.Mui-selected': {
                                        borderLeft: '1px solid',
                                      },
                                      '&:hover': {
                                        borderColor: theme => theme.palette.primary.dark,
                                        color: theme => theme.palette.primary.dark,
                                      },
                                    },
                                    '&:hover': {
                                      borderColor: theme => theme.palette.primary.main,
                                      color: theme => theme.palette.primary.main,
                                    },
                                  },
                                }}
                              >
                                <Tooltip title='Email'>
                                  <ToggleButton
                                    value='email'
                                    selected={state.channels.email}
                                    onChange={() => toggleStatusChannel(status.id, 'email')}
                                    sx={{ px: 1.5, py: 0.8, textTransform: 'none', gap: 0.75 }}
                                  >
                                    <MailOutlineRoundedIcon sx={{ fontSize: 18 }} />
                                    {/* <Typography variant='body2' fontWeight={600}>
                                  Email
                                </Typography> */}
                                  </ToggleButton>
                                </Tooltip>
                                <Tooltip title='In-App'>
                                  <ToggleButton
                                    value='in-app'
                                    selected={state.channels.inApp}
                                    onChange={() => toggleStatusChannel(status.id, 'inApp')}
                                    sx={{ px: 1.5, py: 0.8, textTransform: 'none', gap: 0.75 }}
                                  >
                                    <NotificationsOutlinedIcon sx={{ fontSize: 19 }} />
                                    {/* <Typography variant='body2' fontWeight={600}>
                                  In-App
                                </Typography> */}
                                  </ToggleButton>
                                </Tooltip>
                                <Tooltip title='Push'>
                                  <ToggleButton
                                    value='push'
                                    selected={state.channels.push}
                                    onChange={() => toggleStatusChannel(status.id, 'push')}
                                    sx={{ px: 1.5, py: 0.8, textTransform: 'none', gap: 0.75 }}
                                  >
                                    <SmartphoneRoundedIcon sx={{ fontSize: 18 }} />
                                    {/* <Typography variant='body2' fontWeight={600}>
                                  Push
                                </Typography> */}
                                  </ToggleButton>
                                </Tooltip>
                              </ToggleButtonGroup>
                            </Box>

                            <Box sx={{ mt: '32px !important' }}>
                              <Stack direction='column' alignItems='flex-start' justifyContent='space-between' sx={{ '& .MuiInputBase-input': { py: 1 } }}>
                                <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                                  AUDIENCE
                                </Typography>
                                <TextField
                                  select
                                  disabled={!hasSelectedChannel}
                                  SelectProps={{
                                    multiple: true,
                                    renderValue: selected => {
                                      const selectedValues = selected as string[];
                                      if (selectedValues.length === 0) return 'Select audience';
                                      return (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                          {selectedValues.map(value => (
                                            <Chip
                                              key={value}
                                              size='small'
                                              label={audienceOptions.find(option => option.value === value)?.label ?? value}
                                              sx={{ height: 22 }}
                                            />
                                          ))}
                                        </Box>
                                      );
                                    },
                                  }}
                                  sx={{ width: '80%', mt: '10px !important' }}
                                  size='small'
                                  value={audienceValues}
                                  onChange={event =>
                                    updateStatus(status.id, {
                                      audience: typeof event.target.value === 'string' ? event.target.value.split(',') : event.target.value,
                                    })
                                  }
                                >
                                  {audienceOptions.map(option => (
                                    <MenuItem key={option.value} value={option.value}>
                                      {option.label}
                                    </MenuItem>
                                  ))}
                                </TextField>
                              </Stack>
                            </Box>
                          </Stack>
                        </Grid>

                        <Grid xs={12} md={6}>
                          <Stack spacing={2}>
                            <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mt: '-7px !important' }}>
                              <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                                RECURRENCE
                              </Typography>
                              <Switch
                                checked={state.repeatReminder}
                                disabled={!hasSelectedChannel}
                                onChange={event =>
                                  updateStatus(status.id, {
                                    repeatReminder: event.target.checked,
                                  })
                                }
                              />
                            </Stack>
                            <Stack
                              direction='row'
                              alignItems='center'
                              spacing={1.5}
                              useFlexGap
                              flexWrap='wrap'
                              sx={{ '& .MuiInputBase-input': { py: 1 }, mt: '3px !important' }}
                            >
                              <Typography variant='body2' color='text.secondary'>
                                Repeat Every
                              </Typography>
                              <TextField
                                size='small'
                                type='number'
                                disabled={!hasSelectedChannel}
                                value={recurrenceEvery}
                                onChange={event =>
                                  updateStatus(status.id, {
                                    recurrenceEvery: Number(event.target.value) > 0 ? Number(event.target.value) : 1,
                                  })
                                }
                                sx={{ width: 72 }}
                              />
                              <TextField
                                select
                                size='small'
                                disabled={!hasSelectedChannel}
                                value={recurrenceUnit}
                                onChange={event =>
                                  updateStatus(status.id, {
                                    recurrenceUnit: event.target.value as StatusNotificationState['recurrenceUnit'],
                                  })
                                }
                                sx={{ minWidth: 120 }}
                              >
                                <MenuItem value='days'>Day(s)</MenuItem>
                                <MenuItem value='weeks'>Week(s)</MenuItem>
                                <MenuItem value='months'>Month(s)</MenuItem>
                              </TextField>
                              <Typography variant='body2' color='text.secondary'>
                                Occurrences
                              </Typography>
                              <TextField
                                size='small'
                                type='number'
                                disabled={!hasSelectedChannel}
                                value={recurrenceOccurrences}
                                onChange={event =>
                                  updateStatus(status.id, {
                                    recurrenceOccurrences: Number(event.target.value) > 0 ? Number(event.target.value) : 1,
                                  })
                                }
                                sx={{ width: 72 }}
                              />
                            </Stack>

                            <Box sx={{ mt: '32px !important' }}>
                              <Stack direction='column' alignItems='flex-start' justifyContent='space-between' spacing={1.5}>
                                <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                                  CUSTOM EMAIL TEMPLATE
                                </Typography>
                                <Button variant='outlined' size='small' disabled={!hasSelectedChannel} sx={{ mt: '10px !important' }}>
                                  Configure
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
        </Scrollbar>
      </Card>
      <Grid container spacing={0} mt={'16px !important'}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
            <Button variant='text' color='inherit'>
              Cancel
            </Button>
            <Button variant='contained' color='primary'>
              Save
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};
