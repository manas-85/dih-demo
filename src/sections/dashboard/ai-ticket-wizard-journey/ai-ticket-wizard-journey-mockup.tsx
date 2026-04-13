'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import SendIcon from '@mui/icons-material/Send';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import AutorenewIcon from '@mui/icons-material/Autorenew';

type WizardMode = 'create' | 'update';
type MessageRole = 'assistant' | 'user' | 'system';
type StepId = 'intent' | 'fields' | 'statuses' | 'rules' | 'review';
type RuleSubStepId = 'rbac' | 'field-visibility' | 'transition' | 'notifications';

interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  tone?: 'default' | 'success' | 'error';
}

interface WizardState {
  ticketTypeName: string;
  category: string;
  description: string;
  fields: string[];
  statuses: string[];
}

const STEPS: { id: StepId; label: string; helper: string }[] = [
  { id: 'intent', label: 'Intent', helper: 'Define create or update intent' },
  { id: 'fields', label: 'Fields', helper: 'Confirm required field model' },
  { id: 'statuses', label: 'Statuses', helper: 'Shape lifecycle transitions' },
  { id: 'rules', label: 'Rules', helper: 'Set access and automation rules' },
  { id: 'review', label: 'Review', helper: 'Review and publish changes' },
];

const RULE_SUB_STEPS: { id: RuleSubStepId; label: string }[] = [
  { id: 'rbac', label: 'Role-based access control' },
  { id: 'field-visibility', label: 'Field visibility constraints' },
  { id: 'transition', label: 'Status transition restrictions' },
  { id: 'notifications', label: 'Notification triggers' },
];

const EXISTING_TICKET_TYPES = ['Maintenance Request', 'Inspection Ticket', 'Vendor Escalation'];

const INITIAL_STATE: WizardState = {
  ticketTypeName: 'Maintenance Request',
  category: 'Operations',
  description: 'Tracks field maintenance and repair work orders across telecom sites.',
  fields: ['Site Name', 'Priority', 'Assigned To', 'Due Date', 'Cost Estimate', 'Equipment Type'],
  statuses: ['Open', 'In Progress', 'Pending Review', 'Completed', 'Cancelled'],
};

function now() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createMessage(role: MessageRole, content: string, tone: ChatMessage['tone'] = 'default'): ChatMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    role,
    content,
    timestamp: now(),
    tone,
  };
}

export function AiTicketWizardJourneyMockup() {
  const [wizardMode, setWizardMode] = useState<WizardMode>('create');
  const [selectedExistingType, setSelectedExistingType] = useState(EXISTING_TICKET_TYPES[0]);
  const [wizardState, setWizardState] = useState<WizardState>(INITIAL_STATE);
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Record<StepId, boolean>>({
    intent: false,
    fields: false,
    statuses: false,
    rules: false,
    review: false,
  });
  const [ruleSubSteps, setRuleSubSteps] = useState<Record<RuleSubStepId, boolean>>({
    rbac: true,
    'field-visibility': true,
    transition: false,
    notifications: false,
  });
  const [chatInput, setChatInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [simulateError, setSimulateError] = useState(false);
  const [isAssistantTyping, setIsAssistantTyping] = useState(false);
  const chatThreadRef = useRef<HTMLDivElement | null>(null);
  const lastMessageRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    createMessage(
      'assistant',
      'Describe the ticket type you want to create or update. I will guide you through intent, fields, statuses, rules, and review.'
    ),
  ]);

  const currentStep = STEPS[activeStep];
  const completedCount = useMemo(() => Object.values(completedSteps).filter(Boolean).length, [completedSteps]);
  const progressValue = (completedCount / STEPS.length) * 100;
  const allRuleSubStepsComplete = RULE_SUB_STEPS.every(item => ruleSubSteps[item.id]);

  const completedStepContext = useMemo(
    () => [
      {
        step: 'Intent',
        isDone: completedSteps.intent,
        details: `${wizardMode === 'create' ? 'Creating' : 'Updating'} ${wizardState.ticketTypeName}`,
      },
      {
        step: 'Fields',
        isDone: completedSteps.fields,
        details: `${wizardState.fields.length} selected fields`,
      },
      {
        step: 'Statuses',
        isDone: completedSteps.statuses,
        details: `${wizardState.statuses.length} workflow statuses`,
      },
      {
        step: 'Rules',
        isDone: completedSteps.rules,
        details: `${Object.values(ruleSubSteps).filter(Boolean).length}/${RULE_SUB_STEPS.length} rule sub-steps completed`,
      },
      {
        step: 'Review',
        isDone: completedSteps.review,
        details: 'Ready for create/update operation',
      },
    ],
    [completedSteps, ruleSubSteps, wizardMode, wizardState.fields.length, wizardState.statuses.length, wizardState.ticketTypeName]
  );

  const addMessage = (message: ChatMessage) => setMessages(prev => [...prev, message]);

  const addAssistantMessageWithTyping = (content: string, tone: ChatMessage['tone'] = 'default') => {
    setIsAssistantTyping(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      addMessage(createMessage('assistant', content, tone));
      setIsAssistantTyping(false);
      typingTimeoutRef.current = null;
    }, 700);
  };

  const handleChatSend = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    addMessage(createMessage('user', trimmed));

    if (currentStep.id === 'intent') {
      addAssistantMessageWithTyping(
        `Intent captured. I will ${wizardMode === 'create' ? 'create a new' : 'update the existing'} ticket type configuration for "${wizardState.ticketTypeName}".`
      );
    } else if (currentStep.id === 'fields') {
      addAssistantMessageWithTyping('Field updates noted. I updated your field model and sync context for review.');
    } else if (currentStep.id === 'statuses') {
      addAssistantMessageWithTyping('Workflow updates applied. Transition constraints can now be configured in Rules.');
    } else if (currentStep.id === 'rules') {
      addAssistantMessageWithTyping('Rules captured. Complete all rule sub-steps before final review.');
    } else {
      addAssistantMessageWithTyping('Review updates captured. You can submit when all required steps are completed.');
    }

    setChatInput('');
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const handleStepComplete = () => {
    setCompletedSteps(prev => ({ ...prev, [currentStep.id]: true }));
    addMessage(createMessage('system', `${currentStep.label} step marked complete.`));
  };

  const toggleRuleSubStep = (subStepId: RuleSubStepId) => {
    setRuleSubSteps(prev => ({ ...prev, [subStepId]: !prev[subStepId] }));
  };

  const handleWizardModeChange = (event: SelectChangeEvent<WizardMode>) => {
    const mode = event.target.value as WizardMode;
    setWizardMode(mode);
    addMessage(createMessage('system', `Mode changed to ${mode === 'create' ? 'Create Ticket Type' : 'Update Ticket Type'}.`));
  };

  const handleActionSubmit = async () => {
    const requiredStepsDone = STEPS.every(step => {
      if (step.id === 'rules') return completedSteps.rules && allRuleSubStepsComplete;
      return completedSteps[step.id];
    });

    if (!requiredStepsDone) {
      addMessage(
        createMessage('system', 'Cannot submit yet. Complete all wizard steps and all Rules sub-steps before publishing.', 'error')
      );
      return;
    }

    setIsSubmitting(true);
    const actionLabel = wizardMode === 'create' ? 'create' : 'update';
    addMessage(createMessage('system', `${actionLabel === 'create' ? 'Creating' : 'Updating'} ticket type...`));

    await new Promise(resolve => {
      setTimeout(resolve, 1200);
    });

    if (simulateError) {
      addMessage(
        createMessage(
          'system',
          `${wizardMode === 'create' ? 'Create' : 'Update'} failed. Please validate rule conflicts and retry.`,
          'error'
        )
      );
      setIsSubmitting(false);
      return;
    }

    setCompletedSteps(prev => ({ ...prev, review: true }));
    addAssistantMessageWithTyping(
      `${wizardMode === 'create' ? 'Ticket type created' : 'Ticket type updated'} successfully: "${wizardState.ticketTypeName}" at ${new Date().toLocaleString()}.`,
      'success'
    );
    setIsSubmitting(false);
  };

  useEffect(() => {
    if (lastMessageRef.current) {
      lastMessageRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
      return;
    }

    if (chatThreadRef.current) {
      chatThreadRef.current.scrollTo({ top: chatThreadRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isAssistantTyping]);

  const cardSx = {
    borderRadius: '20px',
    border: theme => `1px solid ${theme.palette.divider}`,
    boxShadow: theme =>
      theme.palette.mode === 'dark' ? '0px 3px 14px 0px rgba(0,0,0,0.24)' : '0px 3px 14px 0px rgba(0,0,0,0.08)',
  };

  return (
    <Stack
      spacing={3}
      sx={{
        maxWidth: 1600,
        mx: 'auto',
        px: { xs: 1, sm: 2, md: 3 },
        pb: { xs: 2, sm: 3, md: 4 },
      }}
    >
      <Stack
        spacing={1}
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: '20px',
          background: theme =>
            `linear-gradient(135deg, ${theme.palette.primary.lightest} 0%, ${theme.palette.background.paper} 60%)`,
          border: theme => `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography variant='h3' sx={{ lineHeight: 1.15 }}>
          AI Ticket Wizard Journey
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          AI chat-driven wizard for creating and updating ticket types with step-based validation, rules sub-steps, and completion context.
        </Typography>
      </Stack>

      <Card
        sx={{
          ...cardSx,
          transition: 'box-shadow 180ms ease, transform 180ms ease',
          '&:hover': { boxShadow: theme => `${theme.shadows[8]}`, transform: 'translateY(-1px)' },
        }}
      >
        <CardHeader
          title='Wizard Progress'
          subheader={`${completedCount} of ${STEPS.length} steps completed`}
          sx={{ px: 3, pt: 4, pb: 2 }}
        />
        <CardContent sx={{ px: 3, pb: 4 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {STEPS.map(step => (
              <Step key={step.id} completed={completedSteps[step.id]}>
                <StepLabel>
                  <Stack spacing={0.5}>
                    <Typography variant='subtitle2'>{step.label}</Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {step.helper}
                    </Typography>
                  </Stack>
                </StepLabel>
              </Step>
            ))}
          </Stepper>
          <Box sx={{ mt: 2, px: 1 }}>
            <Typography variant='caption' color='text.secondary'>
              Progress {Math.round(progressValue)}%
            </Typography>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid item xs={12} lg={8}>
          <Card
            sx={{
              ...cardSx,
              minHeight: 680,
              transition: 'box-shadow 180ms ease, transform 180ms ease',
              '&:hover': { boxShadow: theme => `${theme.shadows[8]}`, transform: 'translateY(-1px)' },
            }}
          >
            <CardHeader
              title='Chat Interface'
              subheader={`Current step: ${currentStep.label}`}
              action={
                <FormControl size='small' sx={{ minWidth: 220 }}>
                  <InputLabel id='wizard-mode-label'>Wizard Mode</InputLabel>
                  <Select
                    labelId='wizard-mode-label'
                    value={wizardMode}
                    label='Wizard Mode'
                    onChange={handleWizardModeChange}
                    variant='filled'
                  >
                    <MenuItem value='create'>Create Ticket Type</MenuItem>
                    <MenuItem value='update'>Update Ticket Type</MenuItem>
                  </Select>
                </FormControl>
              }
              sx={{ px: 3, pt: 4, pb: 2 }}
            />
            <Divider />
            <CardContent sx={{ px: 3, py: 3 }}>
              <Stack spacing={2}>
                {wizardMode === 'update' && (
                  <TextField
                    select
                    variant='filled'
                    label='Existing Ticket Type'
                    value={selectedExistingType}
                    onChange={event => setSelectedExistingType(event.target.value)}
                    helperText='Select the ticket type to update.'
                  >
                    {EXISTING_TICKET_TYPES.map(option => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </TextField>
                )}

                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      variant='filled'
                      label='Ticket Type Name'
                      value={wizardState.ticketTypeName}
                      onChange={event => setWizardState(prev => ({ ...prev, ticketTypeName: event.target.value }))}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      variant='filled'
                      label='Category'
                      value={wizardState.category}
                      onChange={event => setWizardState(prev => ({ ...prev, category: event.target.value }))}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      variant='filled'
                      label='Description'
                      multiline
                      minRows={2}
                      value={wizardState.description}
                      onChange={event => setWizardState(prev => ({ ...prev, description: event.target.value }))}
                    />
                  </Grid>
                </Grid>

                <Box
                  ref={chatThreadRef}
                  sx={{
                    border: theme => `1px solid ${theme.palette.divider}`,
                    borderRadius: '14px',
                    p: 2,
                    minHeight: 320,
                    maxHeight: 360,
                    overflowY: 'auto',
                    bgcolor: 'background.default',
                    '&::-webkit-scrollbar': { width: 7 },
                    '&::-webkit-scrollbar-thumb': {
                      borderRadius: '8px',
                      backgroundColor: theme => theme.palette.action.disabled,
                    },
                  }}
                >
                  <Stack spacing={2}>
                    {messages.map(message => (
                      <Box
                        key={message.id}
                        ref={message.id === messages[messages.length - 1]?.id ? lastMessageRef : null}
                        sx={{
                          alignSelf: message.role === 'user' ? 'flex-end' : 'flex-start',
                          maxWidth: '85%',
                          borderRadius: '12px',
                          p: 2,
                          bgcolor:
                            message.role === 'user'
                              ? 'primary.lightest'
                              : message.tone === 'success'
                                ? 'success.lightest'
                                : message.tone === 'error'
                                  ? 'error.lightest'
                                  : 'background.paper',
                          border: theme =>
                            `1px solid ${
                              message.tone === 'success'
                                ? theme.palette.success.light
                                : message.tone === 'error'
                                  ? theme.palette.error.light
                                  : theme.palette.divider
                            }`,
                          transformOrigin: message.role === 'user' ? 'right bottom' : 'left bottom',
                          animation: 'chatMessageIn 260ms cubic-bezier(0.2, 0.7, 0.2, 1)',
                          '@keyframes chatMessageIn': {
                            '0%': { opacity: 0, transform: 'translateY(10px) scale(0.98)' },
                            '100%': { opacity: 1, transform: 'translateY(0) scale(1)' },
                          },
                          '@media (prefers-reduced-motion: reduce)': {
                            animation: 'none',
                          },
                        }}
                      >
                        <Typography variant='overline' color='text.secondary' sx={{ letterSpacing: 0.4 }}>
                          {message.role.toUpperCase()} • {message.timestamp}
                        </Typography>
                        <Typography variant='body2' sx={{ mt: 0.5, lineHeight: 1.6 }}>
                          {message.content}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    fullWidth
                    variant='filled'
                    label='Message AI assistant'
                    value={chatInput}
                    onChange={event => setChatInput(event.target.value)}
                    placeholder='Ask to add/remove fields, statuses, or rules...'
                  />
                  <Button
                    variant='contained'
                    size='large'
                    startIcon={<SendIcon fontSize='small' />}
                    onClick={handleChatSend}
                    sx={{
                      minWidth: 160,
                      borderRadius: '12px',
                      transition: 'transform 160ms ease',
                      '&:hover': { transform: 'translateY(-1px)' },
                    }}
                  >
                    Send
                  </Button>
                </Stack>

                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent='space-between'>
                  <Stack direction='row' spacing={1} flexWrap='wrap'>
                    <Button
                      variant='outlined'
                      onClick={() => setActiveStep(prev => Math.max(prev - 1, 0))}
                      disabled={activeStep === 0}
                      sx={{
                        borderRadius: '12px',
                        transition: 'transform 160ms ease',
                        '&:hover': { transform: 'translateY(-1px)' },
                      }}
                    >
                      Back
                    </Button>
                    <Button
                      variant='outlined'
                      onClick={() => setActiveStep(prev => Math.min(prev + 1, STEPS.length - 1))}
                      disabled={activeStep === STEPS.length - 1}
                      sx={{
                        borderRadius: '12px',
                        transition: 'transform 160ms ease',
                        '&:hover': { transform: 'translateY(-1px)' },
                      }}
                    >
                      Next
                    </Button>
                    <Button
                      variant='contained'
                      color='primary'
                      startIcon={<DoneAllIcon fontSize='small' />}
                      onClick={handleStepComplete}
                      sx={{
                        borderRadius: '12px',
                        transition: 'transform 160ms ease',
                        '&:hover': { transform: 'translateY(-1px)' },
                      }}
                    >
                      Complete Step
                    </Button>
                  </Stack>

                  <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
                    <Typography variant='caption' color='text.secondary'>
                      Simulate API error
                    </Typography>
                    <Switch checked={simulateError} onChange={event => setSimulateError(event.target.checked)} />
                    <Button
                      variant='contained'
                      color='secondary'
                      startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <AutorenewIcon fontSize='small' />}
                      onClick={handleActionSubmit}
                      disabled={isSubmitting}
                      sx={{
                        borderRadius: '12px',
                        transition: 'transform 160ms ease',
                        '&:hover': { transform: 'translateY(-1px)' },
                      }}
                    >
                      {isSubmitting
                        ? wizardMode === 'create'
                          ? 'Creating...'
                          : 'Updating...'
                        : wizardMode === 'create'
                          ? 'Create Ticket Type'
                          : 'Update Ticket Type'}
                    </Button>
                  </Stack>
                </Stack>
                {isAssistantTyping && (
                  <Box
                    sx={{
                      alignSelf: 'flex-start',
                      maxWidth: 220,
                      borderRadius: '12px',
                      p: 1.5,
                      border: theme => `1px solid ${theme.palette.divider}`,
                      bgcolor: 'background.paper',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.75,
                      animation: 'typingFadeIn 220ms ease-out',
                      '@keyframes typingFadeIn': {
                        '0%': { opacity: 0, transform: 'translateY(4px)' },
                        '100%': { opacity: 1, transform: 'translateY(0)' },
                      },
                    }}
                  >
                    <Typography variant='caption' color='text.secondary'>
                      AI is typing
                    </Typography>
                    <Box sx={{ display: 'inline-flex', gap: 0.5 }}>
                      {[0, 1, 2].map(dot => (
                        <Box
                          key={`typing-dot-${dot}`}
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                            opacity: 0.35,
                            animation: 'typingDotPulse 1.2s infinite ease-in-out',
                            animationDelay: `${dot * 0.14}s`,
                            '@keyframes typingDotPulse': {
                              '0%, 80%, 100%': { transform: 'translateY(0)', opacity: 0.35 },
                              '40%': { transform: 'translateY(-2px)', opacity: 1 },
                            },
                          }}
                        />
                      ))}
                    </Box>
                  </Box>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={2} sx={{ position: { lg: 'sticky' }, top: { lg: 16 }, alignSelf: 'flex-start' }}>
            <Card
              sx={{
                ...cardSx,
                transition: 'box-shadow 180ms ease, transform 180ms ease',
                '&:hover': { boxShadow: theme => `${theme.shadows[8]}`, transform: 'translateY(-1px)' },
              }}
            >
              <CardHeader title='Rules Sub-Steps' sx={{ px: 3, pt: 4, pb: 2 }} />
              <CardContent sx={{ px: 3, pb: 4 }}>
                <Stack spacing={1}>
                  {RULE_SUB_STEPS.map(subStep => (
                    <Stack
                      key={subStep.id}
                      direction='row'
                      spacing={1}
                      justifyContent='space-between'
                      alignItems='center'
                      sx={{
                        border: theme => `1px solid ${theme.palette.divider}`,
                        borderRadius: '12px',
                        px: 1.5,
                        py: 1.5,
                        bgcolor: 'background.default',
                      }}
                    >
                      <Typography variant='body2'>{subStep.label}</Typography>
                      <Chip
                        size='small'
                        label={ruleSubSteps[subStep.id] ? 'Complete' : 'Pending'}
                        color={ruleSubSteps[subStep.id] ? 'success' : 'warning'}
                        onClick={() => toggleRuleSubStep(subStep.id)}
                        sx={{ cursor: 'pointer', transition: 'transform 140ms ease', '&:hover': { transform: 'scale(1.04)' } }}
                      />
                    </Stack>
                  ))}
                </Stack>
                {!allRuleSubStepsComplete && (
                  <Alert severity='warning' sx={{ mt: 2 }}>
                    Complete all rule sub-steps before publish.
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card
              sx={{
                ...cardSx,
                transition: 'box-shadow 180ms ease, transform 180ms ease',
                '&:hover': { boxShadow: theme => `${theme.shadows[8]}`, transform: 'translateY(-1px)' },
              }}
            >
              <CardHeader title='Completed Step Context' sx={{ px: 3, pt: 4, pb: 2 }} />
              <CardContent sx={{ px: 3, pb: 4 }}>
                <Stack spacing={1.5}>
                  {completedStepContext.map(item => (
                    <Box
                      key={item.step}
                      sx={{
                        border: theme => `1px solid ${theme.palette.divider}`,
                        borderRadius: '12px',
                        p: 2,
                        bgcolor: item.isDone ? 'success.lightest' : 'background.paper',
                      }}
                    >
                      <Stack direction='row' spacing={1} justifyContent='space-between' alignItems='center'>
                        <Typography variant='subtitle2'>{item.step}</Typography>
                        <Chip
                          size='small'
                          label={item.isDone ? 'Done' : 'In Progress'}
                          color={item.isDone ? 'success' : 'default'}
                          variant={item.isDone ? 'filled' : 'outlined'}
                          sx={{ transition: 'all 160ms ease' }}
                        />
                      </Stack>
                      <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                        {item.details}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
}
