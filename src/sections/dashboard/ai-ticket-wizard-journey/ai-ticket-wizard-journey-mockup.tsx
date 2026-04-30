'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import { alpha } from '@mui/material/styles';
import SendIcon from '@mui/icons-material/Send';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import RuleRoundedIcon from '@mui/icons-material/RuleRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';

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
  attachments?: ChatAttachment[];
}

interface ChatAttachment {
  id: string;
  name: string;
  sizeLabel: string;
  type: string;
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isRulesPanelExpanded, setIsRulesPanelExpanded] = useState(true);
  const [isContextPanelExpanded, setIsContextPanelExpanded] = useState(true);
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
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

  const formatFileSize = (sizeInBytes: number) => {
    if (sizeInBytes < 1024 * 1024) return `${Math.max(1, Math.round(sizeInBytes / 1024))} KB`;
    return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const addAssistantMessageWithTyping = (content: string, tone: ChatMessage['tone'] = 'default') => {
    setIsAssistantTyping(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    const typingDelayMs = 1200 + Math.round(Math.random() * 1000);
    typingTimeoutRef.current = setTimeout(() => {
      addMessage(createMessage('assistant', content, tone));
      setIsAssistantTyping(false);
      typingTimeoutRef.current = null;
    }, typingDelayMs);
  };

  const handleChatSend = () => {
    const trimmed = chatInput.trim();
    if (!trimmed && pendingAttachments.length === 0) return;

    const userMessage = createMessage('user', trimmed || 'Shared attachments for context.');
    userMessage.attachments = pendingAttachments.length > 0 ? pendingAttachments : undefined;
    addMessage(userMessage);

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
    setPendingAttachments([]);
  };

  const handleChatInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleChatSend();
    }
  };

  const handleAttachmentPick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const mappedFiles = Array.from(files).map(file => ({
      id: `${Date.now()}-${file.name}-${Math.random().toString(16).slice(2, 6)}`,
      name: file.name,
      type: file.type || 'unknown',
      sizeLabel: formatFileSize(file.size),
    }));
    setPendingAttachments(prev => [...prev, ...mappedFiles]);
    event.target.value = '';
  };

  const removePendingAttachment = (attachmentId: string) => {
    setPendingAttachments(prev => prev.filter(item => item.id !== attachmentId));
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
    if (chatThreadRef.current) {
      chatThreadRef.current.scrollTo({ top: chatThreadRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isAssistantTyping]);

  const cardSx = {
    borderRadius: 4,
    border: (theme: any) => `1px solid ${alpha(theme.palette.divider, 0.75)}`,
    backgroundColor: (theme: any) => alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.72 : 0.88),
    backdropFilter: 'blur(8px)',
    boxShadow: (theme: any) =>
      theme.palette.mode === 'dark' ? '0 18px 42px rgba(0,0,0,0.42)' : '0 20px 45px rgba(15,23,42,0.1)',
  };

  return (
    <Stack
      spacing={3}
      sx={{
        maxWidth: 1520,
        mx: 'auto',
        px: { xs: 1, sm: 2, md: 3 },
        pb: { xs: 2, sm: 3, md: 4 },
      }}
    >
      <Stack
        spacing={1}
        sx={{
          p: { xs: 2.25, md: 3.5 },
          borderRadius: 4,
          background: theme =>
            `radial-gradient(circle at 10% 0%, ${alpha(theme.palette.primary.main, 0.16)} 0%, transparent 44%), linear-gradient(135deg, ${theme.palette.primary.lightest} 0%, ${theme.palette.background.paper} 64%)`,
          border: theme => `1px solid ${alpha(theme.palette.divider, 0.8)}`,
          boxShadow: theme => `inset 0 1px 0 ${alpha(theme.palette.common.white, theme.palette.mode === 'dark' ? 0.06 : 0.7)}`,
        }}
      >
        <Stack direction='row' spacing={1.25} alignItems='center'>
          <Avatar
            sx={theme => ({
              width: 34,
              height: 34,
              bgcolor: alpha(theme.palette.primary.main, 0.18),
              color: 'primary.main',
            })}
          >
            <AutoAwesomeIcon fontSize='small' />
          </Avatar>
          <Typography variant='h3' sx={{ lineHeight: 1.15 }}>
            AI Ticket Wizard Journey
          </Typography>
        </Stack>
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
        <CardContent sx={{ px: 2.5, py: 2 }}>
          <Stack spacing={1.4}>
            <Stack direction='row' justifyContent='space-between' alignItems='center' flexWrap='wrap' useFlexGap>
              <Stack spacing={0.2}>
                <Typography variant='subtitle2'>Wizard Tracker</Typography>
                <Typography variant='caption' color='text.secondary'>
                  {completedCount}/{STEPS.length} steps complete
                </Typography>
              </Stack>
              <Chip
                size='small'
                color='primary'
                label={`Current: ${currentStep.label}`}
                sx={{ borderRadius: 2 }}
              />
            </Stack>
            <Stack direction='row' spacing={0.75}>
              {STEPS.map((step, index) => {
                const isDone = completedSteps[step.id];
                const isCurrent = index === activeStep;
                return (
                  <Box
                    key={step.id}
                    sx={theme => ({
                      flex: 1,
                      height: 8,
                      borderRadius: 999,
                      transition: 'all 220ms ease',
                      bgcolor: isDone
                        ? theme.palette.success.main
                        : isCurrent
                          ? theme.palette.primary.main
                          : alpha(theme.palette.text.primary, 0.12),
                      boxShadow: isDone || isCurrent ? `0 0 0 2px ${alpha(theme.palette.common.white, 0.16)} inset` : 'none',
                    })}
                  />
                );
              })}
            </Stack>
            <Stack direction='row' spacing={0.75}>
              {STEPS.map((step, index) => {
                const isDone = completedSteps[step.id];
                const isCurrent = index === activeStep;
                return (
                  <Typography
                    key={`label-${step.id}`}
                    variant='caption'
                    sx={theme => ({
                      flex: 1,
                      textAlign: 'center',
                      fontSize: 10.5,
                      lineHeight: 1.2,
                      fontWeight: isCurrent ? 700 : isDone ? 600 : 500,
                      color: isCurrent
                        ? theme.palette.primary.main
                        : isDone
                          ? theme.palette.success.main
                          : theme.palette.text.secondary,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    })}
                  >
                    {step.label}
                  </Typography>
                );
              })}
            </Stack>
            <LinearProgress
              variant='determinate'
              value={progressValue}
              sx={{
                height: 5,
                borderRadius: 999,
                bgcolor: theme => alpha(theme.palette.text.primary, 0.08),
              }}
            />
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid item xs={12} lg={9}>
          <Card
            sx={{
              ...cardSx,
              minHeight: 680,
              transition: 'box-shadow 180ms ease, transform 180ms ease',
              '&:hover': { boxShadow: theme => `${theme.shadows[8]}`, transform: 'translateY(-1px)' },
            }}
          >
              <CardHeader
                title='AI Chat Interface'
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
                    border: theme => `1px solid ${alpha(theme.palette.divider, 0.78)}`,
                    borderRadius: 3,
                    p: 2.5,
                    minHeight: 420,
                    maxHeight: 520,
                    overflowY: 'auto',
                    bgcolor: theme =>
                      `linear-gradient(180deg, ${alpha(theme.palette.background.default, 0.85)} 0%, ${alpha(theme.palette.background.paper, 0.92)} 100%)`,
                    '&::-webkit-scrollbar': { width: 7 },
                    '&::-webkit-scrollbar-thumb': {
                      borderRadius: '8px',
                      backgroundColor: theme => theme.palette.action.disabled,
                    },
                  }}
                >
                  <Stack spacing={2}>
                    {messages.map(message => (
                      <Stack
                        key={message.id}
                        direction='row'
                        spacing={1.2}
                        sx={{ justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start' }}
                      >
                        {message.role !== 'user' && (
                          <Avatar
                            sx={theme => ({
                              width: 30,
                              height: 30,
                              mt: 0.5,
                              bgcolor:
                                message.role === 'assistant'
                                  ? alpha(theme.palette.primary.main, 0.18)
                                  : alpha(theme.palette.warning.main, 0.2),
                              color: message.role === 'assistant' ? 'primary.main' : 'warning.dark',
                            })}
                          >
                            {message.role === 'assistant' ? <SmartToyOutlinedIcon sx={{ fontSize: 17 }} /> : <SettingsSuggestIcon sx={{ fontSize: 17 }} />}
                          </Avatar>
                        )}
                        <Box
                          sx={{
                            maxWidth: { xs: '92%', md: '80%' },
                            borderRadius: 3,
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
                                message.role === 'user'
                                  ? alpha(theme.palette.primary.main, 0.24)
                                  : message.tone === 'success'
                                    ? theme.palette.success.light
                                    : message.tone === 'error'
                                      ? theme.palette.error.light
                                      : theme.palette.divider
                              }`,
                            boxShadow: theme => `0 10px 26px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.26 : 0.08)}`,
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
                          <Typography variant='overline' color='text.secondary' sx={{ letterSpacing: 0.35 }}>
                            {message.role.toUpperCase()} • {message.timestamp}
                          </Typography>
                          <Typography variant='body2' sx={{ mt: 0.5, lineHeight: 1.65 }}>
                            {message.content}
                          </Typography>
                          {message.attachments && message.attachments.length > 0 && (
                            <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap sx={{ mt: 1.2 }}>
                              {message.attachments.map(file => (
                                <Chip
                                  key={file.id}
                                  size='small'
                                  icon={<AttachFileIcon />}
                                  label={`${file.name} (${file.sizeLabel})`}
                                  variant='outlined'
                                  sx={{ borderRadius: 2, bgcolor: alpha('#ffffff', 0.35) }}
                                />
                              ))}
                            </Stack>
                          )}
                        </Box>
                        {message.role === 'user' && (
                          <Avatar
                            sx={theme => ({
                              width: 30,
                              height: 30,
                              mt: 0.5,
                              bgcolor: alpha(theme.palette.secondary.main, 0.2),
                              color: 'secondary.main',
                            })}
                          >
                            <PersonRoundedIcon sx={{ fontSize: 17 }} />
                          </Avatar>
                        )}
                      </Stack>
                    ))}
                  </Stack>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ xs: 'stretch', sm: 'flex-start' }}>
                  <TextField
                    fullWidth
                    variant='filled'
                    label='Message AI assistant'
                    value={chatInput}
                    onChange={event => setChatInput(event.target.value)}
                    onKeyDown={handleChatInputKeyDown}
                    placeholder='Ask to add/remove fields, statuses, or rules...'
                    helperText='Press Enter to send, Shift+Enter for a new line.'
                    sx={{ flex: 1 }}
                  />
                  <input
                    ref={fileInputRef}
                    type='file'
                    multiple
                    onChange={handleAttachmentPick}
                    style={{ display: 'none' }}
                  />
                  <IconButton
                    color='primary'
                    onClick={() => fileInputRef.current?.click()}
                    sx={theme => ({
                      alignSelf: { xs: 'flex-start', sm: 'flex-start' },
                      mt: { sm: 0.75 },
                      borderRadius: 2,
                      border: `1px solid ${alpha(theme.palette.primary.main, 0.28)}`,
                      bgcolor: alpha(theme.palette.primary.main, 0.08),
                      width: 40,
                      height: 40,
                      transition: 'all 180ms ease',
                      '&:hover': {
                        bgcolor: alpha(theme.palette.primary.main, 0.16),
                        transform: 'translateY(-1px)',
                      },
                    })}
                  >
                    <AttachFileIcon />
                  </IconButton>
                  <Button
                    variant='contained'
                    size='medium'
                    startIcon={<SendIcon fontSize='small' />}
                    onClick={handleChatSend}
                    disabled={isAssistantTyping}
                    sx={{
                      mt: { sm: 0.75 },
                      minWidth: 96,
                      height: 40,
                      borderRadius: 2,
                      px: 1.75,
                      background: theme =>
                        `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                      transition: 'transform 160ms ease, box-shadow 160ms ease, filter 160ms ease',
                      boxShadow: theme => `0 10px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
                      '&:hover': {
                        transform: 'translateY(-1px)',
                        boxShadow: theme => `0 14px 28px ${alpha(theme.palette.primary.main, 0.38)}`,
                        filter: 'saturate(1.08)',
                      },
                    }}
                  >
                    Send
                  </Button>
                </Stack>
                <Collapse in={pendingAttachments.length > 0}>
                  <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
                    {pendingAttachments.map(item => (
                      <Chip
                        key={item.id}
                        label={`${item.name} (${item.sizeLabel})`}
                        onDelete={() => removePendingAttachment(item.id)}
                        color='primary'
                        variant='outlined'
                        icon={<AttachFileIcon />}
                        sx={{ borderRadius: 2 }}
                      />
                    ))}
                  </Stack>
                </Collapse>

                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent='space-between'>
                  <Stack direction='row' spacing={1} flexWrap='wrap'>
                    <Button
                      variant='outlined'
                      onClick={() => setActiveStep(prev => Math.max(prev - 1, 0))}
                      disabled={activeStep === 0}
                      sx={{
                        borderRadius: 3,
                        transition: 'transform 160ms ease, background-color 160ms ease',
                        '&:hover': { transform: 'translateY(-1px)', bgcolor: 'action.hover' },
                      }}
                    >
                      Back
                    </Button>
                    <Button
                      variant='outlined'
                      onClick={() => setActiveStep(prev => Math.min(prev + 1, STEPS.length - 1))}
                      disabled={activeStep === STEPS.length - 1}
                      sx={{
                        borderRadius: 3,
                        transition: 'transform 160ms ease, background-color 160ms ease',
                        '&:hover': { transform: 'translateY(-1px)', bgcolor: 'action.hover' },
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
                        borderRadius: 3,
                        transition: 'transform 160ms ease, box-shadow 160ms ease',
                        boxShadow: theme => `0 10px 22px ${alpha(theme.palette.primary.main, 0.2)}`,
                        '&:hover': { transform: 'translateY(-1px)', boxShadow: theme => `0 12px 24px ${alpha(theme.palette.primary.main, 0.26)}` },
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
                        borderRadius: 3,
                        transition: 'transform 160ms ease, box-shadow 160ms ease',
                        boxShadow: theme => `0 10px 22px ${alpha(theme.palette.secondary.main, 0.22)}`,
                        '&:hover': { transform: 'translateY(-1px)', boxShadow: theme => `0 12px 24px ${alpha(theme.palette.secondary.main, 0.28)}` },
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
                  <Stack direction='row' spacing={1.2} alignItems='center'>
                    <Avatar
                      sx={theme => ({
                        width: 30,
                        height: 30,
                        mt: 0.5,
                        bgcolor: alpha(theme.palette.primary.main, 0.18),
                        color: 'primary.main',
                      })}
                    >
                      <SmartToyOutlinedIcon sx={{ fontSize: 17 }} />
                    </Avatar>
                    <Box
                      sx={{
                        alignSelf: 'flex-start',
                        maxWidth: 300,
                        borderRadius: '12px',
                        p: 1.5,
                        border: theme => `1px solid ${theme.palette.divider}`,
                        bgcolor: 'background.paper',
                        display: 'inline-flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: 1,
                        animation: 'typingFadeIn 220ms ease-out',
                        '@keyframes typingFadeIn': {
                          '0%': { opacity: 0, transform: 'translateY(4px)' },
                          '100%': { opacity: 1, transform: 'translateY(0)' },
                        },
                      }}
                    >
                      <Typography variant='caption' color='text.secondary'>
                        AI is generating response...
                      </Typography>
                      <LinearProgress sx={{ width: 170, height: 5, borderRadius: 999 }} />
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
                  </Stack>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={3}>
          <Stack spacing={2} sx={{ position: { lg: 'sticky' }, top: { lg: 16 }, alignSelf: 'flex-start' }}>
            <Card
              sx={{
                ...cardSx,
                transition: 'box-shadow 180ms ease, transform 180ms ease',
                '&:hover': { boxShadow: theme => `${theme.shadows[8]}`, transform: 'translateY(-1px)' },
              }}
            >
              <Accordion
                disableGutters
                expanded={isRulesPanelExpanded}
                onChange={() => setIsRulesPanelExpanded(prev => !prev)}
                elevation={0}
                sx={{
                  bgcolor: 'transparent',
                  transition: 'all 260ms ease',
                  '&:before': { display: 'none' },
                  '& .MuiAccordionSummary-expandIconWrapper': {
                    color: 'primary.main',
                    transition: 'transform 220ms ease',
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={theme => ({
                    px: 3,
                    py: 0.65,
                    borderRadius: 2.5,
                    bgcolor: alpha(theme.palette.primary.main, isRulesPanelExpanded ? 0.11 : 0.05),
                    transition: 'all 240ms ease',
                  })}
                >
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <RuleRoundedIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                    <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                      Rules Sub-Steps
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails
                  sx={theme => ({
                    px: 3,
                    pb: 3,
                    pt: 1.25,
                    bgcolor: alpha(theme.palette.primary.main, isRulesPanelExpanded ? 0.11 : 0.05),
                    borderBottomLeftRadius: 10,
                    borderBottomRightRadius: 10,
                  })}
                >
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
                        <Typography variant='body2' sx={{ fontWeight: 500 }}>
                          {subStep.label}
                        </Typography>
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
                </AccordionDetails>
              </Accordion>
            </Card>

            <Card
              sx={{
                ...cardSx,
                transition: 'box-shadow 180ms ease, transform 180ms ease',
                '&:hover': { boxShadow: theme => `${theme.shadows[8]}`, transform: 'translateY(-1px)' },
              }}
            >
              <Accordion
                disableGutters
                expanded={isContextPanelExpanded}
                onChange={() => setIsContextPanelExpanded(prev => !prev)}
                elevation={0}
                sx={{
                  bgcolor: 'transparent',
                  transition: 'all 260ms ease',
                  '&:before': { display: 'none' },
                  '& .MuiAccordionSummary-expandIconWrapper': {
                    color: 'secondary.main',
                    transition: 'transform 220ms ease',
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={theme => ({
                    px: 3,
                    py: 0.65,
                    borderRadius: 2.5,
                    bgcolor: alpha(theme.palette.secondary.main, isContextPanelExpanded ? 0.12 : 0.05),
                    transition: 'all 240ms ease',
                  })}
                >
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <InsightsRoundedIcon sx={{ color: 'secondary.main', fontSize: 20 }} />
                    <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                      Completed Step Context
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails
                  sx={theme => ({
                    px: 3,
                    pb: 3,
                    pt: 1.25,
                    bgcolor: alpha(theme.palette.secondary.main, isContextPanelExpanded ? 0.12 : 0.05),
                    borderBottomLeftRadius: 10,
                    borderBottomRightRadius: 10,
                  })}
                >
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
                </AccordionDetails>
              </Accordion>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
}
