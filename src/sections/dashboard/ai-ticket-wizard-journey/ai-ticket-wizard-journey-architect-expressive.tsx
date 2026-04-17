'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Alert from '@mui/material/Alert';
import Fade from '@mui/material/Fade';
import type { SelectChangeEvent } from '@mui/material/Select';
import { alpha, useTheme } from '@mui/material/styles';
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
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { SeverityPill } from 'src/components/severity-pill';

// ─── Animated SVG Components ──────────────────────────────────────

/** Floating neural-network nodes in the hero header background */
function HeroNetworkSvg({ color, isDark }: { color: string; isDark: boolean }) {
  const nodeOpacity = isDark ? 0.35 : 0.25;
  const lineOpacity = isDark ? 0.15 : 0.1;
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 600 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      {/* Connection lines with draw-in animation */}
      <line x1="80" y1="50" x2="220" y2="90" stroke={color} strokeOpacity={lineOpacity} strokeWidth="1.5">
        <animate attributeName="stroke-dasharray" from="0 200" to="200 0" dur="2s" fill="freeze" />
      </line>
      <line x1="220" y1="90" x2="370" y2="40" stroke={color} strokeOpacity={lineOpacity} strokeWidth="1.5">
        <animate attributeName="stroke-dasharray" from="0 200" to="200 0" dur="2s" begin="0.3s" fill="freeze" />
      </line>
      <line x1="370" y1="40" x2="500" y2="100" stroke={color} strokeOpacity={lineOpacity} strokeWidth="1.5">
        <animate attributeName="stroke-dasharray" from="0 200" to="200 0" dur="2s" begin="0.6s" fill="freeze" />
      </line>
      <line x1="220" y1="90" x2="300" y2="130" stroke={color} strokeOpacity={lineOpacity} strokeWidth="1">
        <animate attributeName="stroke-dasharray" from="0 150" to="150 0" dur="1.8s" begin="0.5s" fill="freeze" />
      </line>
      <line x1="370" y1="40" x2="440" y2="130" stroke={color} strokeOpacity={lineOpacity} strokeWidth="1">
        <animate attributeName="stroke-dasharray" from="0 150" to="150 0" dur="1.8s" begin="0.8s" fill="freeze" />
      </line>

      {/* Nodes with scale-in + gentle float */}
      {[
        { cx: 80, cy: 50, r: 5, delay: '0s' },
        { cx: 220, cy: 90, r: 7, delay: '0.3s' },
        { cx: 370, cy: 40, r: 6, delay: '0.6s' },
        { cx: 500, cy: 100, r: 5, delay: '0.9s' },
        { cx: 300, cy: 130, r: 4, delay: '0.5s' },
        { cx: 440, cy: 130, r: 4, delay: '0.8s' },
      ].map((node, i) => (
        <circle key={i} cx={node.cx} cy={node.cy} r={node.r} fill={color} opacity={nodeOpacity}>
          <animate attributeName="r" values={`0;${node.r}`} dur="0.5s" begin={node.delay} fill="freeze" />
          <animate
            attributeName="cy"
            values={`${node.cy};${node.cy - 4};${node.cy}`}
            dur="4s"
            begin={node.delay}
            repeatCount="indefinite"
          />
        </circle>
      ))}

      {/* Traveling pulse along the first line */}
      <circle r="2.5" fill={color} opacity={isDark ? 0.6 : 0.45}>
        <animateMotion dur="3s" repeatCount="indefinite" begin="1.5s" path="M80,50 L220,90 L370,40 L500,100" />
      </circle>
    </svg>
  );
}

/** Animated sparkle icon that rotates and pulses — used on the AI avatar */
function SparkleRingSvg({ color, size = 56 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ position: 'absolute', inset: 0 }}
      aria-hidden="true"
    >
      {/* Outer rotating ring of dashes */}
      <circle
        cx="28"
        cy="28"
        r="26"
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray="6 10"
        strokeLinecap="round"
        opacity="0.4"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 28 28"
          to="360 28 28"
          dur="20s"
          repeatCount="indefinite"
        />
      </circle>
      {/* Inner counter-rotating dashes */}
      <circle
        cx="28"
        cy="28"
        r="22"
        stroke={color}
        strokeWidth="1"
        strokeDasharray="4 14"
        strokeLinecap="round"
        opacity="0.25"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="360 28 28"
          to="0 28 28"
          dur="15s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
}

/** Pulsing concentric rings behind the AI avatar when typing */
function TypingPulseRings({ color }: { color: string }) {
  return (
    <svg
      width="50"
      height="50"
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ position: 'absolute', top: -8, left: -8 }}
      aria-hidden="true"
    >
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx="25"
          cy="25"
          r="10"
          stroke={color}
          strokeWidth="1"
          fill="none"
          opacity="0"
        >
          <animate attributeName="r" from="10" to="24" dur="2s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.5" to="0" dur="2s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}

/** Animated checkmark SVG that draws itself — for completed steps.
 *  viewBox is tight to the circle edge (1..23) so the rendered size
 *  matches the pending-circle Box pixel-for-pixel.                   */
function AnimatedCheckSvg({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="1 1 22 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="2" fill="none" opacity="0.2" />
      <circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="2" fill="none" strokeDasharray="60" strokeDashoffset="60" strokeLinecap="round">
        <animate attributeName="stroke-dashoffset" from="60" to="0" dur="0.6s" fill="freeze" />
      </circle>
      <path
        d="M8 12.5L10.5 15L16 9"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="20"
        strokeDashoffset="20"
      >
        <animate attributeName="stroke-dashoffset" from="20" to="0" dur="0.4s" begin="0.4s" fill="freeze" />
      </path>
    </svg>
  );
}

/** Progress shimmer bar that slides across the linear progress track */
function ProgressShimmerSvg({ width }: { width: string | number }) {
  return (
    <svg
      width={width}
      height="6"
      viewBox="0 0 400 6"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: '3px', overflow: 'hidden' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="shimmerGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="white" stopOpacity="0" />
          <stop offset="50%" stopColor="white" stopOpacity="0.35" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="120" height="6" fill="url(#shimmerGrad)" rx="3">
        <animateTransform
          attributeName="transform"
          type="translate"
          from="-120 0"
          to="520 0"
          dur="2s"
          repeatCount="indefinite"
        />
      </rect>
    </svg>
  );
}

/** Animated wave SVG for the chat empty area background */
function ChatWaveSvg({ color, isDark }: { color: string; isDark: boolean }) {
  const opacity = isDark ? 0.06 : 0.04;
  return (
    <svg
      width="100%"
      height="80"
      viewBox="0 0 1200 80"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ position: 'absolute', bottom: 0, left: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <path fill={color} opacity={opacity}>
        <animate
          attributeName="d"
          dur="8s"
          repeatCount="indefinite"
          values="
            M0,40 C200,70 400,10 600,40 C800,70 1000,10 1200,40 L1200,80 L0,80 Z;
            M0,40 C200,10 400,70 600,40 C800,10 1000,70 1200,40 L1200,80 L0,80 Z;
            M0,40 C200,70 400,10 600,40 C800,70 1000,10 1200,40 L1200,80 L0,80 Z
          "
        />
      </path>
      <path fill={color} opacity={opacity * 0.7}>
        <animate
          attributeName="d"
          dur="6s"
          repeatCount="indefinite"
          values="
            M0,50 C150,30 350,60 550,40 C750,20 950,55 1200,45 L1200,80 L0,80 Z;
            M0,45 C150,60 350,25 550,50 C750,65 950,30 1200,50 L1200,80 L0,80 Z;
            M0,50 C150,30 350,60 550,40 C750,20 950,55 1200,45 L1200,80 L0,80 Z
          "
        />
      </path>
    </svg>
  );
}

// ─── Types ────────────────────────────────────────────────────────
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

// ─── Constants ────────────────────────────────────────────────────
const STEPS: { id: StepId; label: string; helper: string; icon: string }[] = [
  { id: 'intent', label: 'Intent', helper: 'Define create or update intent', icon: '1' },
  { id: 'fields', label: 'Fields', helper: 'Confirm required field model', icon: '2' },
  { id: 'statuses', label: 'Statuses', helper: 'Shape lifecycle transitions', icon: '3' },
  { id: 'rules', label: 'Rules', helper: 'Set access and automation rules', icon: '4' },
  { id: 'review', label: 'Review', helper: 'Review and publish changes', icon: '5' },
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

// ─── Component ────────────────────────────────────────────────────
export function AiTicketWizardJourneyArchitectExpressive() {
  const theme = useTheme();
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
  const [isLoading, setIsLoading] = useState(true);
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
  const allRuleSubStepsComplete = RULE_SUB_STEPS.every((item) => ruleSubSteps[item.id]);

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

  const addMessage = (message: ChatMessage) => setMessages((prev) => [...prev, message]);

  const formatFileSize = (sizeInBytes: number) => {
    if (sizeInBytes < 1024 * 1024) return `${Math.max(1, Math.round(sizeInBytes / 1024))} KB`;
    return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const addAssistantMessageWithTyping = (content: string, tone: ChatMessage['tone'] = 'default') => {
    setIsAssistantTyping(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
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
    const mappedFiles = Array.from(files).map((file) => ({
      id: `${Date.now()}-${file.name}-${Math.random().toString(16).slice(2, 6)}`,
      name: file.name,
      type: file.type || 'unknown',
      sizeLabel: formatFileSize(file.size),
    }));
    setPendingAttachments((prev) => [...prev, ...mappedFiles]);
    event.target.value = '';
  };

  const removePendingAttachment = (attachmentId: string) => {
    setPendingAttachments((prev) => prev.filter((item) => item.id !== attachmentId));
  };

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1400);
    return () => {
      clearTimeout(timer);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  const handleStepComplete = () => {
    setCompletedSteps((prev) => ({ ...prev, [currentStep.id]: true }));
    addMessage(createMessage('system', `${currentStep.label} step marked complete.`));
  };

  const toggleRuleSubStep = (subStepId: RuleSubStepId) => {
    setRuleSubSteps((prev) => ({ ...prev, [subStepId]: !prev[subStepId] }));
  };

  const handleWizardModeChange = (event: SelectChangeEvent<WizardMode>) => {
    const mode = event.target.value as WizardMode;
    setWizardMode(mode);
    addMessage(createMessage('system', `Mode changed to ${mode === 'create' ? 'Create Ticket Type' : 'Update Ticket Type'}.`));
  };

  const handleActionSubmit = async () => {
    const requiredStepsDone = STEPS.every((step) => {
      if (step.id === 'rules') return completedSteps.rules && allRuleSubStepsComplete;
      return completedSteps[step.id];
    });
    if (!requiredStepsDone) {
      addMessage(createMessage('system', 'Cannot submit yet. Complete all wizard steps and all Rules sub-steps before publishing.', 'error'));
      return;
    }
    setIsSubmitting(true);
    const actionLabel = wizardMode === 'create' ? 'create' : 'update';
    addMessage(createMessage('system', `${actionLabel === 'create' ? 'Creating' : 'Updating'} ticket type...`));
    await new Promise((resolve) => setTimeout(resolve, 1200));

    if (simulateError) {
      addMessage(createMessage('system', `${wizardMode === 'create' ? 'Create' : 'Update'} failed. Please validate rule conflicts and retry.`, 'error'));
      setIsSubmitting(false);
      return;
    }
    setCompletedSteps((prev) => ({ ...prev, review: true }));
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

  // ─── Shared styles ──────────────────────────────────────────────
  const isDark = theme.palette.mode === 'dark';

  const glassSx = {
    backdropFilter: 'blur(12px)',
    backgroundColor: isDark ? 'rgba(17,25,39,0.7)' : 'rgba(255,255,255,0.7)',
    border: '1px solid',
    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.3)',
  };

  const cardBaseSx = {
    borderRadius: '20px',
    boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.24)' : '0 8px 32px rgba(0,0,0,0.08)',
  };

  // ─── Loading skeleton ──────────────────────────────────────────
  if (isLoading) {
    return (
      <Box sx={{ px: 3, pt: 2, pb: 3, maxWidth: 1520, mx: 'auto' }}>
        <Stack spacing={3}>
          <Skeleton variant="rounded" height={100} sx={{ borderRadius: '20px' }} animation="wave" />
          <Skeleton variant="rounded" height={80} sx={{ borderRadius: '20px' }} animation="wave" />
          <Grid container spacing={3}>
            <Grid xs={12} lg={9}>
              <Skeleton variant="rounded" height={700} sx={{ borderRadius: '20px' }} animation="wave" />
            </Grid>
            <Grid xs={12} lg={3}>
              <Stack spacing={3}>
                <Skeleton variant="rounded" height={260} sx={{ borderRadius: '20px' }} animation="wave" />
                <Skeleton variant="rounded" height={340} sx={{ borderRadius: '20px' }} animation="wave" />
              </Stack>
            </Grid>
          </Grid>
        </Stack>
      </Box>
    );
  }

  return (
    <Fade in timeout={500}>
      <Box sx={{ px: 3, pt: 2, pb: 3, maxWidth: 1520, mx: 'auto' }}>
        <Stack spacing={3}>
          {/* ─── Hero Header ────────────────────────────────────── */}
          <Box
            sx={{
              ...glassSx,
              borderRadius: '20px',
              p: { xs: 3, md: 4 },
              background: isDark
                ? `radial-gradient(ellipse at 15% 0%, ${alpha(theme.palette.primary.main, 0.24)} 0%, transparent 50%), linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.4)} 0%, ${theme.palette.background.paper} 60%)`
                : `radial-gradient(ellipse at 15% 0%, ${alpha(theme.palette.primary.main, 0.18)} 0%, transparent 50%), linear-gradient(135deg, ${theme.palette.primary.lightest} 0%, ${theme.palette.background.paper} 60%)`,
              position: 'relative',
              overflow: 'hidden',
              '@media (prefers-reduced-motion: reduce)': {
                '& svg animate, & svg animateTransform, & svg animateMotion': { display: 'none' },
              },
            }}
          >
            {/* Animated neural network background */}
            <HeroNetworkSvg color={theme.palette.primary.main} isDark={isDark} />

            <Stack direction="row" spacing={2} alignItems="center" sx={{ position: 'relative', zIndex: 1 }}>
              <Box sx={{ position: 'relative', width: 56, height: 56, flexShrink: 0 }}>
                <SparkleRingSvg color={theme.palette.primary.main} size={56} />
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    position: 'absolute',
                    top: 4,
                    left: 4,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                    color: theme.palette.primary.contrastText,
                    boxShadow: `0 4px 16px ${alpha(theme.palette.primary.main, 0.3)}`,
                    animation: 'heroAvatarPulse 3s ease-in-out infinite',
                    '@keyframes heroAvatarPulse': {
                      '0%, 100%': { boxShadow: `0 4px 16px ${alpha(theme.palette.primary.main, 0.3)}` },
                      '50%': { boxShadow: `0 4px 24px ${alpha(theme.palette.primary.main, 0.5)}` },
                    },
                    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                  }}
                >
                  <AutoAwesomeIcon />
                </Avatar>
              </Box>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                  AI Ticket Wizard Journey
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  AI chat-driven wizard for creating and updating ticket types with step-based validation, rules sub-steps, and completion context.
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* ─── Step Tracker ───────────────────────────────────── */}
          <Card sx={{ ...cardBaseSx, ...glassSx }}>
            <CardContent sx={{ padding: '32px 24px' }}>
              <Stack spacing={2.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap>
                  <Stack spacing={0.5}>
                    <Typography variant="h6">Wizard Tracker</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {completedCount}/{STEPS.length} steps complete
                    </Typography>
                  </Stack>
                  <SeverityPill color="primary">Current: {currentStep.label}</SeverityPill>
                </Stack>

                {/* Step pills */}
                <Stack direction="row" spacing={1.5} sx={{ overflowX: 'auto', pb: 0.5 }}>
                  {STEPS.map((step, index) => {
                    const isDone = completedSteps[step.id];
                    const isCurrent = index === activeStep;
                    return (
                      <Tooltip key={step.id} title={step.helper} placement="top" arrow>
                        <Box
                          onClick={() => setActiveStep(index)}
                          sx={{
                            flex: 1,
                            minWidth: 120,
                            cursor: 'pointer',
                            borderRadius: '14px',
                            p: 1.5,
                            textAlign: 'center',
                            border: '2px solid',
                            borderColor: isDone
                              ? theme.palette.success.main
                              : isCurrent
                                ? theme.palette.primary.main
                                : alpha(theme.palette.divider, 0.6),
                            bgcolor: isDone
                              ? alpha(theme.palette.success.main, 0.08)
                              : isCurrent
                                ? alpha(theme.palette.primary.main, 0.08)
                                : 'transparent',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              borderColor: isCurrent
                                ? theme.palette.primary.main
                                : isDone
                                  ? theme.palette.success.main
                                  : theme.palette.text.secondary,
                              transform: 'translateY(-2px)',
                              boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.24)' : '0 4px 16px rgba(0,0,0,0.08)',
                            },
                            '@media (prefers-reduced-motion: reduce)': {
                              transition: 'none',
                              '&:hover': { transform: 'none' },
                            },
                          }}
                        >
                          <Stack spacing={0.5} alignItems="center">
                            {isDone ? (
                              <AnimatedCheckSvg color={theme.palette.success.main} size={20} />
                            ) : isCurrent ? (
                              <Box
                                sx={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: '50%',
                                  border: `2px solid ${theme.palette.primary.main}`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  animation: 'currentStepPulse 2s ease-in-out infinite',
                                  '@keyframes currentStepPulse': {
                                    '0%, 100%': { boxShadow: `0 0 0 0px ${alpha(theme.palette.primary.main, 0.3)}` },
                                    '50%': { boxShadow: `0 0 0 4px ${alpha(theme.palette.primary.main, 0.1)}` },
                                  },
                                  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                                }}
                              >
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    bgcolor: 'primary.main',
                                  }}
                                />
                              </Box>
                            ) : (
                              <RadioButtonUncheckedIcon
                                sx={{ fontSize: 20, color: 'text.disabled' }}
                              />
                            )}
                            <Typography
                              variant="caption"
                              sx={{
                                fontWeight: isCurrent ? 700 : isDone ? 600 : 500,
                                color: isCurrent
                                  ? 'primary.main'
                                  : isDone
                                    ? 'success.main'
                                    : 'text.secondary',
                              }}
                            >
                              {step.label}
                            </Typography>
                          </Stack>
                        </Box>
                      </Tooltip>
                    );
                  })}
                </Stack>

                <Box sx={{ position: 'relative' }}>
                  <LinearProgress
                    variant="determinate"
                    value={progressValue}
                    sx={{
                      height: 6,
                      borderRadius: '3px',
                      bgcolor: alpha(theme.palette.text.primary, 0.08),
                      '& .MuiLinearProgress-bar': {
                        borderRadius: '3px',
                        background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.light} 100%)`,
                        transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                      },
                    }}
                  />
                  {progressValue > 0 && progressValue < 100 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: `${progressValue}%`,
                        height: '100%',
                        overflow: 'hidden',
                        borderRadius: '3px',
                        '@media (prefers-reduced-motion: reduce)': { display: 'none' },
                      }}
                    >
                      <ProgressShimmerSvg width="100%" />
                    </Box>
                  )}
                </Box>
              </Stack>
            </CardContent>
          </Card>

          {/* ─── Main Content ──────────────────────────────────── */}
          <Grid container spacing={3}>
            {/* Chat panel — 9 cols */}
            <Grid xs={12} lg={9}>
              <Card
                sx={{
                  ...cardBaseSx,
                  minHeight: 700,
                  position: 'relative',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: -1,
                    borderRadius: '21px',
                    padding: '1px',
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.3)}, transparent 40%, transparent 60%, ${alpha(theme.palette.primary.light, 0.2)})`,
                    mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    maskComposite: 'exclude',
                    WebkitMaskComposite: 'xor',
                    pointerEvents: 'none',
                    animation: 'borderGlow 4s ease-in-out infinite',
                    '@keyframes borderGlow': {
                      '0%, 100%': { opacity: 0.5 },
                      '50%': { opacity: 1 },
                    },
                  },
                  '@media (prefers-reduced-motion: reduce)': {
                    '&::before': { animation: 'none', opacity: 0.7 },
                  },
                }}
              >
                <CardHeader
                  title="AI Chat Interface"
                  subheader={`Current step: ${currentStep.label} — ${currentStep.helper}`}
                  titleTypographyProps={{ variant: 'h6' }}
                  subheaderTypographyProps={{ variant: 'body2' }}
                  action={
                    <FormControl size="small" sx={{ minWidth: 220 }}>
                      <InputLabel id="wizard-mode-label">Wizard Mode</InputLabel>
                      <Select
                        labelId="wizard-mode-label"
                        value={wizardMode}
                        label="Wizard Mode"
                        onChange={handleWizardModeChange}
                        variant="filled"
                      >
                        <MenuItem value="create">Create Ticket Type</MenuItem>
                        <MenuItem value="update">Update Ticket Type</MenuItem>
                      </Select>
                    </FormControl>
                  }
                  sx={{ padding: '32px 24px 16px' }}
                />
                <Divider />
                <CardContent sx={{ padding: '32px 24px' }}>
                  <Stack spacing={2.5}>
                    {/* Ticket type selector (update mode) */}
                    {wizardMode === 'update' && (
                      <Fade in>
                        <TextField
                          select
                          variant="filled"
                          label="Existing Ticket Type"
                          value={selectedExistingType}
                          onChange={(event) => setSelectedExistingType(event.target.value)}
                          helperText="Select the ticket type to update."
                          fullWidth
                        >
                          {EXISTING_TICKET_TYPES.map((option) => (
                            <MenuItem key={option} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Fade>
                    )}

                    {/* Form fields */}
                    <Grid container spacing={2}>
                      <Grid xs={12} md={6}>
                        <TextField
                          fullWidth
                          variant="filled"
                          label="Ticket Type Name"
                          value={wizardState.ticketTypeName}
                          onChange={(event) => setWizardState((prev) => ({ ...prev, ticketTypeName: event.target.value }))}
                        />
                      </Grid>
                      <Grid xs={12} md={6}>
                        <TextField
                          fullWidth
                          variant="filled"
                          label="Category"
                          value={wizardState.category}
                          onChange={(event) => setWizardState((prev) => ({ ...prev, category: event.target.value }))}
                        />
                      </Grid>
                      <Grid xs={12}>
                        <TextField
                          fullWidth
                          variant="filled"
                          label="Description"
                          multiline
                          minRows={2}
                          value={wizardState.description}
                          onChange={(event) => setWizardState((prev) => ({ ...prev, description: event.target.value }))}
                        />
                      </Grid>
                    </Grid>

                    {/* Chat thread */}
                    <Box
                      ref={chatThreadRef}
                      sx={{
                        border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                        borderRadius: '20px',
                        p: 3,
                        minHeight: 420,
                        maxHeight: 520,
                        overflowY: 'auto',
                        position: 'relative',
                        background: isDark
                          ? `linear-gradient(180deg, ${alpha(theme.palette.background.default, 0.6)} 0%, ${alpha(theme.palette.background.paper, 0.8)} 100%)`
                          : `linear-gradient(180deg, ${theme.palette.neutral[50]} 0%, ${theme.palette.background.paper} 100%)`,
                        '&::-webkit-scrollbar': { width: 7 },
                        '&::-webkit-scrollbar-thumb': {
                          borderRadius: '8px',
                          backgroundColor: theme.palette.action.disabled,
                        },
                        '@media (prefers-reduced-motion: reduce)': {
                          '& > svg': { display: 'none' },
                        },
                      }}
                    >
                      {/* Animated wave decoration at bottom of chat */}
                      <ChatWaveSvg color={theme.palette.primary.main} isDark={isDark} />
                      <Stack spacing={2}>
                        {messages.map((message) => (
                          <Stack
                            key={message.id}
                            direction="row"
                            spacing={1.5}
                            sx={{ justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start' }}
                          >
                            {message.role !== 'user' && (
                              <Avatar
                                sx={{
                                  width: 34,
                                  height: 34,
                                  mt: 0.5,
                                  background:
                                    message.role === 'assistant'
                                      ? `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`
                                      : alpha(theme.palette.warning.main, 0.2),
                                  color: message.role === 'assistant' ? theme.palette.primary.contrastText : theme.palette.warning.dark,
                                  boxShadow:
                                    message.role === 'assistant'
                                      ? `0 2px 8px ${alpha(theme.palette.primary.main, 0.25)}`
                                      : 'none',
                                }}
                              >
                                {message.role === 'assistant' ? (
                                  <SmartToyOutlinedIcon sx={{ fontSize: 18 }} />
                                ) : (
                                  <SettingsSuggestIcon sx={{ fontSize: 18 }} />
                                )}
                              </Avatar>
                            )}
                            <Box
                              sx={{
                                maxWidth: { xs: '90%', md: '78%' },
                                borderRadius: '16px',
                                p: 2,
                                bgcolor:
                                  message.role === 'user'
                                    ? alpha(theme.palette.primary.main, 0.08)
                                    : message.tone === 'success'
                                      ? alpha(theme.palette.success.main, 0.08)
                                      : message.tone === 'error'
                                        ? alpha(theme.palette.error.main, 0.08)
                                        : theme.palette.background.paper,
                                border: '1px solid',
                                borderColor:
                                  message.role === 'user'
                                    ? alpha(theme.palette.primary.main, 0.24)
                                    : message.tone === 'success'
                                      ? alpha(theme.palette.success.main, 0.24)
                                      : message.tone === 'error'
                                        ? alpha(theme.palette.error.main, 0.24)
                                        : theme.palette.divider,
                                boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.16)' : '0 4px 16px rgba(0,0,0,0.06)',
                                animation: 'chatBubbleIn 0.25s cubic-bezier(0.2,0.7,0.2,1)',
                                '@keyframes chatBubbleIn': {
                                  '0%': { opacity: 0, transform: 'translateY(8px) scale(0.98)' },
                                  '100%': { opacity: 1, transform: 'translateY(0) scale(1)' },
                                },
                                '@media (prefers-reduced-motion: reduce)': {
                                  animation: 'none',
                                },
                              }}
                            >
                              <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 0.5, fontSize: '0.75rem' }}>
                                {message.role.toUpperCase()} &bull; {message.timestamp}
                              </Typography>
                              <Typography variant="body2" sx={{ mt: 0.5, lineHeight: 1.65 }}>
                                {message.content}
                              </Typography>
                              {message.attachments && message.attachments.length > 0 && (
                                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
                                  {message.attachments.map((file) => (
                                    <Chip
                                      key={file.id}
                                      size="small"
                                      icon={<AttachFileIcon />}
                                      label={`${file.name} (${file.sizeLabel})`}
                                      variant="outlined"
                                      sx={{
                                        borderRadius: '8px',
                                        bgcolor: alpha(theme.palette.background.paper, 0.6),
                                      }}
                                    />
                                  ))}
                                </Stack>
                              )}
                            </Box>
                            {message.role === 'user' && (
                              <Avatar
                                sx={{
                                  width: 34,
                                  height: 34,
                                  mt: 0.5,
                                  bgcolor: alpha(theme.palette.secondary.main, 0.15),
                                  color: 'secondary.main',
                                }}
                              >
                                <PersonRoundedIcon sx={{ fontSize: 18 }} />
                              </Avatar>
                            )}
                          </Stack>
                        ))}

                        {/* Typing indicator */}
                        {isAssistantTyping && (
                          <Stack direction="row" spacing={1.5} alignItems="flex-start">
                            <Box sx={{ position: 'relative', width: 34, height: 34, mt: 0.5, flexShrink: 0 }}>
                              <TypingPulseRings color={theme.palette.primary.main} />
                              <Avatar
                                sx={{
                                  width: 34,
                                  height: 34,
                                  position: 'relative',
                                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                  color: theme.palette.primary.contrastText,
                                  boxShadow: `0 2px 8px ${alpha(theme.palette.primary.main, 0.25)}`,
                                }}
                              >
                                <SmartToyOutlinedIcon sx={{ fontSize: 18 }} />
                              </Avatar>
                            </Box>
                            <Box
                              sx={{
                                borderRadius: '16px',
                                p: 2,
                                border: `1px solid ${theme.palette.divider}`,
                                bgcolor: theme.palette.background.paper,
                                display: 'inline-flex',
                                flexDirection: 'column',
                                gap: 1,
                                animation: 'chatBubbleIn 0.2s ease-out',
                                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                              }}
                            >
                              <Typography variant="caption" color="text.secondary">
                                AI is generating response...
                              </Typography>
                              <LinearProgress sx={{ width: 160, height: 4, borderRadius: '3px' }} />
                              <Box sx={{ display: 'inline-flex', gap: 0.6 }}>
                                {[0, 1, 2].map((dot) => (
                                  <Box
                                    key={`dot-${dot}`}
                                    sx={{
                                      width: 6,
                                      height: 6,
                                      borderRadius: '50%',
                                      bgcolor: 'primary.main',
                                      opacity: 0.35,
                                      animation: 'dotPulse 1.2s infinite ease-in-out',
                                      animationDelay: `${dot * 0.15}s`,
                                      '@keyframes dotPulse': {
                                        '0%, 80%, 100%': { transform: 'translateY(0)', opacity: 0.35 },
                                        '40%': { transform: 'translateY(-2px)', opacity: 1 },
                                      },
                                      '@media (prefers-reduced-motion: reduce)': { animation: 'none', opacity: 0.6 },
                                    }}
                                  />
                                ))}
                              </Box>
                            </Box>
                          </Stack>
                        )}
                      </Stack>
                    </Box>

                    {/* Chat input area */}
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'flex-start' }}>
                      <TextField
                        fullWidth
                        variant="filled"
                        label="Message AI assistant"
                        value={chatInput}
                        onChange={(event) => setChatInput(event.target.value)}
                        onKeyDown={handleChatInputKeyDown}
                        placeholder="Ask to add/remove fields, statuses, or rules..."
                        helperText="Press Enter to send, Shift+Enter for a new line."
                        sx={{ flex: 1 }}
                      />
                      <input ref={fileInputRef} type="file" multiple onChange={handleAttachmentPick} style={{ display: 'none' }} />
                      <IconButton
                        color="primary"
                        onClick={() => fileInputRef.current?.click()}
                        aria-label="Attach file"
                        sx={{
                          alignSelf: { xs: 'flex-start', sm: 'flex-start' },
                          mt: { sm: 0.75 },
                          borderRadius: '12px',
                          border: `1px solid ${alpha(theme.palette.primary.main, 0.28)}`,
                          bgcolor: alpha(theme.palette.primary.main, 0.08),
                          width: 44,
                          height: 44,
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            bgcolor: alpha(theme.palette.primary.main, 0.16),
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                          },
                          '@media (prefers-reduced-motion: reduce)': {
                            '&:hover': { transform: 'none' },
                          },
                        }}
                      >
                        <AttachFileIcon />
                      </IconButton>
                      <Button
                        variant="contained"
                        size="medium"
                        startIcon={<SendIcon fontSize="small" />}
                        onClick={handleChatSend}
                        disabled={isAssistantTyping}
                        sx={{
                          mt: { sm: 0.75 },
                          minWidth: 100,
                          height: 44,
                          borderRadius: '12px',
                          px: 2.5,
                          textTransform: 'none',
                          fontWeight: 600,
                          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                          boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
                          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: `0 8px 28px ${alpha(theme.palette.primary.main, 0.4)}`,
                          },
                          '@media (prefers-reduced-motion: reduce)': {
                            transition: 'none',
                            '&:hover': { transform: 'none' },
                          },
                        }}
                      >
                        Send
                      </Button>
                    </Stack>

                    {/* Pending attachments */}
                    <Collapse in={pendingAttachments.length > 0}>
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {pendingAttachments.map((item) => (
                          <Chip
                            key={item.id}
                            label={`${item.name} (${item.sizeLabel})`}
                            onDelete={() => removePendingAttachment(item.id)}
                            color="primary"
                            variant="outlined"
                            icon={<AttachFileIcon />}
                            sx={{ borderRadius: '8px' }}
                          />
                        ))}
                      </Stack>
                    </Collapse>

                    {/* Action bar */}
                    <Box
                      sx={{
                        ...glassSx,
                        borderRadius: '20px',
                        p: 2,
                        position: 'sticky',
                        bottom: 24,
                        zIndex: 10,
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={2}
                        justifyContent="space-between"
                        alignItems={{ xs: 'stretch', md: 'center' }}
                      >
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon fontSize="small" />}
                            onClick={() => setActiveStep((prev) => Math.max(prev - 1, 0))}
                            disabled={activeStep === 0}
                            sx={{
                              borderRadius: '12px',
                              textTransform: 'none',
                              fontWeight: 600,
                              transition: 'all 0.2s ease',
                              '&:hover': { transform: 'translateY(-1px)' },
                              '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
                            }}
                          >
                            Back
                          </Button>
                          <Button
                            variant="outlined"
                            endIcon={<ArrowForwardIcon fontSize="small" />}
                            onClick={() => setActiveStep((prev) => Math.min(prev + 1, STEPS.length - 1))}
                            disabled={activeStep === STEPS.length - 1}
                            sx={{
                              borderRadius: '12px',
                              textTransform: 'none',
                              fontWeight: 600,
                              transition: 'all 0.2s ease',
                              '&:hover': { transform: 'translateY(-1px)' },
                              '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
                            }}
                          >
                            Next
                          </Button>
                          <Button
                            variant="contained"
                            color="primary"
                            startIcon={<DoneAllIcon fontSize="small" />}
                            onClick={handleStepComplete}
                            sx={{
                              borderRadius: '12px',
                              textTransform: 'none',
                              fontWeight: 600,
                              boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.25)}`,
                              transition: 'all 0.2s ease',
                              '&:hover': {
                                transform: 'translateY(-1px)',
                                boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
                              },
                              '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
                            }}
                          >
                            Complete Step
                          </Button>
                        </Stack>

                        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <Typography variant="caption" color="text.secondary">
                              Simulate error
                            </Typography>
                            <Switch size="small" checked={simulateError} onChange={(event) => setSimulateError(event.target.checked)} />
                          </Stack>
                          <Button
                            variant="contained"
                            color="secondary"
                            startIcon={
                              isSubmitting ? (
                                <CircularProgress size={16} color="inherit" />
                              ) : (
                                <AutorenewIcon fontSize="small" />
                              )
                            }
                            onClick={handleActionSubmit}
                            disabled={isSubmitting}
                            sx={{
                              borderRadius: '12px',
                              textTransform: 'none',
                              fontWeight: 600,
                              boxShadow: `0 4px 14px ${alpha(theme.palette.secondary.main, 0.25)}`,
                              transition: 'all 0.2s ease',
                              '&:hover': {
                                transform: 'translateY(-1px)',
                                boxShadow: `0 6px 20px ${alpha(theme.palette.secondary.main, 0.3)}`,
                              },
                              '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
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
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {/* Sidebar — 3 cols */}
            <Grid xs={12} lg={3}>
              <Stack spacing={3} sx={{ position: { lg: 'sticky' }, top: { lg: 16 }, alignSelf: 'flex-start' }}>
                {/* Rules sub-steps */}
                <Card sx={cardBaseSx}>
                  <Accordion
                    disableGutters
                    expanded={isRulesPanelExpanded}
                    onChange={() => setIsRulesPanelExpanded((prev) => !prev)}
                    elevation={0}
                    sx={{
                      bgcolor: 'transparent',
                      '&:before': { display: 'none' },
                      '& .MuiAccordionSummary-expandIconWrapper': {
                        color: 'primary.main',
                        transition: 'transform 0.2s ease',
                      },
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        px: 3,
                        py: 1,
                        borderRadius: isRulesPanelExpanded ? '20px 20px 0 0' : '20px',
                        bgcolor: alpha(theme.palette.primary.main, isRulesPanelExpanded ? 0.1 : 0.04),
                        transition: 'all 0.25s ease',
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar
                          sx={{
                            width: 28,
                            height: 28,
                            bgcolor: alpha(theme.palette.primary.main, 0.15),
                            color: 'primary.main',
                          }}
                        >
                          <RuleRoundedIcon sx={{ fontSize: 16 }} />
                        </Avatar>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          Rules Sub-Steps
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ px: 3, pb: 3, pt: 1.5 }}>
                      <Stack spacing={1.5}>
                        {RULE_SUB_STEPS.map((subStep, idx) => (
                          <Box
                            key={subStep.id}
                            onClick={() => toggleRuleSubStep(subStep.id)}
                            sx={{
                              border: `1px solid ${alpha(
                                ruleSubSteps[subStep.id] ? theme.palette.success.main : theme.palette.divider,
                                ruleSubSteps[subStep.id] ? 0.4 : 1
                              )}`,
                              borderRadius: '12px',
                              px: 2,
                              py: 1.5,
                              bgcolor: ruleSubSteps[subStep.id]
                                ? alpha(theme.palette.success.main, 0.06)
                                : theme.palette.background.default,
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              transition: 'all 0.2s ease',
                              animation: `ruleItemSlideIn 0.3s ease ${idx * 0.08}s both`,
                              '@keyframes ruleItemSlideIn': {
                                '0%': { opacity: 0, transform: 'translateX(-8px)' },
                                '100%': { opacity: 1, transform: 'translateX(0)' },
                              },
                              '&:hover': {
                                borderColor: ruleSubSteps[subStep.id]
                                  ? theme.palette.success.main
                                  : theme.palette.primary.main,
                                bgcolor: ruleSubSteps[subStep.id]
                                  ? alpha(theme.palette.success.main, 0.1)
                                  : alpha(theme.palette.primary.main, 0.04),
                                transform: 'translateX(4px)',
                              },
                              '@media (prefers-reduced-motion: reduce)': {
                                animation: 'none',
                                '&:hover': { transform: 'none' },
                              },
                            }}
                          >
                            <Stack direction="row" spacing={1} alignItems="center">
                              {ruleSubSteps[subStep.id] ? (
                                <AnimatedCheckSvg color={theme.palette.success.main} size={18} />
                              ) : (
                                <Box
                                  component="span"
                                  sx={{
                                    display: 'block',
                                    width: 18,
                                    height: 18,
                                    minWidth: 18,
                                    minHeight: 18,
                                    flexShrink: 0,
                                    boxSizing: 'border-box',
                                    borderRadius: '50%',
                                    border: `2px solid ${theme.palette.warning.main}`,
                                    animation: 'pendingPulse 2s ease-in-out infinite',
                                    '@keyframes pendingPulse': {
                                      '0%, 100%': { opacity: 0.6 },
                                      '50%': { opacity: 1 },
                                    },
                                    '@media (prefers-reduced-motion: reduce)': { animation: 'none', opacity: 0.8 },
                                  }}
                                />
                              )}
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {subStep.label}
                              </Typography>
                            </Stack>
                            <SeverityPill color={ruleSubSteps[subStep.id] ? 'success' : 'warning'}>
                              {ruleSubSteps[subStep.id] ? 'Complete' : 'Pending'}
                            </SeverityPill>
                          </Box>
                        ))}
                      </Stack>
                      {!allRuleSubStepsComplete && (
                        <Alert severity="warning" sx={{ mt: 2, borderRadius: '12px' }}>
                          Complete all rule sub-steps before publish.
                        </Alert>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </Card>

                {/* Completed step context */}
                <Card sx={cardBaseSx}>
                  <Accordion
                    disableGutters
                    expanded={isContextPanelExpanded}
                    onChange={() => setIsContextPanelExpanded((prev) => !prev)}
                    elevation={0}
                    sx={{
                      bgcolor: 'transparent',
                      '&:before': { display: 'none' },
                      '& .MuiAccordionSummary-expandIconWrapper': {
                        color: 'secondary.main',
                        transition: 'transform 0.2s ease',
                      },
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        px: 3,
                        py: 1,
                        borderRadius: isContextPanelExpanded ? '20px 20px 0 0' : '20px',
                        bgcolor: alpha(theme.palette.secondary.main, isContextPanelExpanded ? 0.1 : 0.04),
                        transition: 'all 0.25s ease',
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar
                          sx={{
                            width: 28,
                            height: 28,
                            bgcolor: alpha(theme.palette.secondary.main, 0.15),
                            color: 'secondary.main',
                          }}
                        >
                          <InsightsRoundedIcon sx={{ fontSize: 16 }} />
                        </Avatar>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          Completed Step Context
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ px: 3, pb: 3, pt: 1.5 }}>
                      <Stack spacing={1.5}>
                        {completedStepContext.map((item, idx) => (
                          <Box
                            key={item.step}
                            sx={{
                              border: '1px solid',
                              borderColor: item.isDone
                                ? alpha(theme.palette.success.main, 0.4)
                                : theme.palette.divider,
                              borderRadius: '12px',
                              p: 2,
                              bgcolor: item.isDone
                                ? alpha(theme.palette.success.main, 0.06)
                                : theme.palette.background.paper,
                              transition: 'all 0.2s ease',
                              animation: `contextItemFadeIn 0.3s ease ${idx * 0.06}s both`,
                              '@keyframes contextItemFadeIn': {
                                '0%': { opacity: 0, transform: 'translateY(6px)' },
                                '100%': { opacity: 1, transform: 'translateY(0)' },
                              },
                              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                            }}
                          >
                            <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="center">
                              <Stack direction="row" spacing={1} alignItems="center">
                                {item.isDone ? (
                                  <AnimatedCheckSvg color={theme.palette.success.main} size={18} />
                                ) : (
                                  <RadioButtonUncheckedIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
                                )}
                                <Typography variant="subtitle2">{item.step}</Typography>
                              </Stack>
                              <SeverityPill color={item.isDone ? 'success' : 'warning'}>
                                {item.isDone ? 'Done' : 'In Progress'}
                              </SeverityPill>
                            </Stack>
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: 'block', pl: 3.5 }}>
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
      </Box>
    </Fade>
  );
}
