'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Box, Button, Collapse, IconButton, InputBase, Stack, Tab, Tabs, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import {
  faArrowLeft,
  faArrowUp,
  faBars,
  faCheck,
  faChevronDown,
  faChevronUp,
  faCircleCheck,
  faEnvelope,
  faFlag,
  faGear,
  faMagnifyingGlass,
  faPlus,
  faSidebar,
  faSidebarFlip,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import { EXECUTIVE_DASHBOARD_TYPOGRAPHY, dashboardSidebarSectionTitleSx } from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { WorkbenchDealDetail } from './workbench-deal-detail-data';
import {
  ORCHESTRATOR_PLAN_LINES,
  ORCHESTRATOR_PLAN_THOUGHT,
  getOrchestratorOutboundQuestions,
  getOrchestratorRoutingContent,
  getOrchestratorRunActivity,
  getOrchestratorStatusUpdates,
  getOrchestratorSuggestions,
  getOrchestratorWorkstreams,
} from './workbench-deal-orchestrator-data';

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

const chatInputSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

const actionButtonSx = {
  borderRadius: '6px',
  boxShadow: 'none',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.button,
  fontWeight: 600,
  lineHeight: 1.25,
  minHeight: 32,
  px: 1.5,
  py: 0.5,
  textTransform: 'none',
} as const;

const toolbarIconSx = {
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '6px',
  color: 'text.secondary',
  height: 32,
  width: 32,
} as const;

function OrchestratorGlyph({ size = 20 }: { size?: number }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Box
      sx={{
        alignItems: 'center',
        border: '1px solid',
        borderColor: alpha(colors.primary, 0.35),
        borderRadius: '8px',
        display: 'flex',
        flexShrink: 0,
        height: size + 12,
        justifyContent: 'center',
        width: size + 12,
      }}
    >
      <FontAwesomeIcon icon={faConnectdevelop as IconProp} style={{ color: colors.primary, fontSize: size }} />
    </Box>
  );
}

function WorkstreamStatusIcon({ status }: { status: 'running' | 'complete' }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  if (status === 'complete') {
    return (
      <Box
        sx={{
          alignItems: 'center',
          bgcolor: colors.primary,
          borderRadius: '50%',
          color: 'primary.contrastText',
          display: 'flex',
          flexShrink: 0,
          height: 18,
          justifyContent: 'center',
          width: 18,
        }}
      >
        <FontAwesomeIcon icon={faCircleCheck as IconProp} style={{ fontSize: 10 }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        alignItems: 'center',
        border: `2px solid ${colors.primary}`,
        borderRadius: '50%',
        display: 'flex',
        flexShrink: 0,
        height: 18,
        justifyContent: 'center',
        width: 18,
      }}
    >
      <Box sx={{ bgcolor: colors.primary, borderRadius: '50%', height: 6, width: 6 }} />
    </Box>
  );
}

function ActivityIcon({ type }: { type: 'orchestrator' | 'review' | 'flag' }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const icon = type === 'orchestrator' ? faConnectdevelop : type === 'review' ? faMagnifyingGlass : faFlag;

  return (
    <Box
      sx={{
        alignItems: 'center',
        color: colors.primary,
        display: 'flex',
        flexShrink: 0,
        height: 18,
        justifyContent: 'center',
        width: 18,
      }}
    >
      <FontAwesomeIcon icon={icon as IconProp} style={{ fontSize: 12 }} />
    </Box>
  );
}

function ThoughtProcessSection({ open, onToggle, children }: { open: boolean; onToggle: () => void; children: ReactNode }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Box sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 1.5, pt: 1 }}>
      <Button
        fullWidth
        onClick={onToggle}
        sx={{
          alignItems: 'center',
          color: 'primary.main',
          display: 'flex',
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
          fontWeight: 700,
          justifyContent: 'space-between',
          letterSpacing: '0.06em',
          minHeight: 0,
          px: 0,
          py: 0.5,
          textTransform: 'uppercase',
        }}
      >
        <Stack alignItems='center' direction='row' spacing={0.75}>
          <FontAwesomeIcon icon={faBars as IconProp} style={{ fontSize: 11 }} />
          <span>Thought process</span>
        </Stack>
        <FontAwesomeIcon icon={(open ? faChevronUp : faChevronDown) as IconProp} style={{ fontSize: 10, color: theme.palette.text.secondary }} />
      </Button>
      <Collapse in={open}>
        <Box
          sx={{
            borderLeft: `3px solid ${colors.primary}`,
            mt: 1,
            pl: 1.25,
            py: 0.25,
          }}
        >
          <Typography sx={{ ...captionSx, color: 'text.secondary', fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetBody, lineHeight: 1.55 }}>
            {children}
          </Typography>
        </Box>
      </Collapse>
    </Box>
  );
}

function StatusUpdateCard({ title, body }: { title: string; body: string }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Stack alignItems='flex-start' direction='row' spacing={1}>
      <OrchestratorGlyph size={14} />
      <Box
        sx={{
          bgcolor: alpha(colors.primary, 0.06),
          border: '1px solid',
          borderColor: alpha(colors.primary, 0.28),
          borderRadius: '8px',
          flex: 1,
          minWidth: 0,
          px: 1.25,
          py: 1,
        }}
      >
        <Stack alignItems='center' direction='row' spacing={0.5} sx={{ mb: 0.35 }}>
          <FontAwesomeIcon icon={faCheck as IconProp} style={{ color: colors.primary, fontSize: 11 }} />
          <Typography sx={{ ...captionSx, color: 'primary.main', fontWeight: 700, lineHeight: 1.35 }}>{title}</Typography>
        </Stack>
        <Typography sx={{ ...captionSx, color: 'primary.main', lineHeight: 1.5 }}>{body}</Typography>
      </Box>
    </Stack>
  );
}

function OrchestratorToolbar({
  dealName,
  showSidebarToggle,
  sidebarOpen,
  onToggleSidebar,
}: {
  dealName: string;
  showSidebarToggle?: boolean;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Stack
      alignItems='center'
      direction='row'
      justifyContent='space-between'
      sx={{
        borderBottom: '1px solid',
        borderColor: 'divider',
        flexShrink: 0,
        px: 1.25,
        py: 0.75,
      }}
    >
      <Stack alignItems='center' direction='row' spacing={0.75}>
        <IconButton size='small' sx={toolbarIconSx}>
          <FontAwesomeIcon icon={faArrowLeft as IconProp} style={{ fontSize: 12 }} />
        </IconButton>
        <Button
          endIcon={<FontAwesomeIcon icon={faChevronDown as IconProp} style={{ fontSize: 10 }} />}
          sx={{
            ...captionSx,
            color: 'text.primary',
            fontWeight: 700,
            minWidth: 0,
            px: 0.75,
            py: 0.25,
            textTransform: 'none',
          }}
        >
          {dealName} · Full diligence run
        </Button>
      </Stack>
      <Stack direction='row' spacing={0.75}>
        <IconButton size='small' sx={toolbarIconSx}>
          <FontAwesomeIcon icon={faPlus as IconProp} style={{ fontSize: 12 }} />
        </IconButton>
        {showSidebarToggle ? (
          <IconButton
            aria-label={sidebarOpen ? 'Hide context panel' : 'Show context panel'}
            onClick={onToggleSidebar}
            size='small'
            sx={{
              ...toolbarIconSx,
              bgcolor: sidebarOpen ? alpha(colors.primary, 0.08) : 'transparent',
              borderColor: sidebarOpen ? alpha(colors.primary, 0.35) : 'divider',
              color: sidebarOpen ? 'primary.main' : 'text.secondary',
            }}
          >
            <FontAwesomeIcon
              icon={(sidebarOpen ? faSidebarFlip : faSidebar) as IconProp}
              style={{ fontSize: 12 }}
            />
          </IconButton>
        ) : null}
      </Stack>
    </Stack>
  );
}

function SignOffBanner({ pendingCount }: { pendingCount: number }) {
  if (pendingCount <= 0) return null;

  return (
    <Stack
      alignItems='center'
      direction='row'
      justifyContent='space-between'
      sx={{
        bgcolor: theme => alpha(theme.palette.warning.main, 0.14),
        borderBottom: '1px solid',
        borderColor: theme => alpha(theme.palette.warning.dark, 0.2),
        flexShrink: 0,
        px: 1.5,
        py: 0.75,
      }}
    >
      <Typography sx={{ ...captionSx, color: 'warning.dark', fontWeight: 700 }}>
        <Box component='span' sx={{ mr: 0.5 }}>
          ●
        </Box>
        {pendingCount} item{pendingCount === 1 ? '' : 's'} need your sign-off
      </Typography>
      <Typography sx={{ ...captionSx, color: 'warning.dark', cursor: 'pointer', fontWeight: 700 }}>Jump to next ↓</Typography>
    </Stack>
  );
}

function ChatInput({
  placeholder,
  value,
  onChange,
  onSubmit,
}: {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Box
      sx={{
        borderTop: '1px solid',
        borderColor: 'divider',
        flexShrink: 0,
        px: 1.5,
        pt: 1.25,
        pb: 2,
      }}
    >
      <Box
        sx={{
          alignItems: 'center',
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: alpha(colors.primary, 0.28),
          borderRadius: '999px',
          boxShadow: theme => `0 2px 12px ${alpha(theme.palette.common.black, 0.04)}`,
          display: 'flex',
          gap: 0.75,
          height: 40,
          pl: 1.75,
          pr: 0.75,
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          '&:focus-within': {
            borderColor: alpha(colors.primary, 0.55),
            boxShadow: `0 2px 12px ${alpha(colors.primary, 0.1)}`,
          },
        }}
      >
        <InputBase
          fullWidth
          onChange={e => onChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder={placeholder}
          sx={{
            ...chatInputSx,
            alignSelf: 'center',
            color: 'text.primary',
            flex: 1,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
            '& .MuiInputBase-input': {
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
              height: '1.4em',
              lineHeight: 1.4,
              p: 0,
              '&::placeholder': {
                color: 'text.secondary',
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
                lineHeight: 1.4,
                opacity: 1,
              },
            },
          }}
          value={value}
        />
        <IconButton size='small' sx={{ color: 'primary.main', flexShrink: 0 }}>
          <FontAwesomeIcon icon={faGear as IconProp} style={{ fontSize: 15 }} />
        </IconButton>
        <IconButton
          disabled={!value.trim()}
          onClick={onSubmit}
          size='small'
          sx={{
            bgcolor: value.trim() ? colors.primary : alpha(theme.palette.action.disabled, 0.12),
            borderRadius: '8px',
            color: value.trim() ? 'primary.contrastText' : 'action.disabled',
            flexShrink: 0,
            height: 34,
            width: 34,
            '&:hover': {
              bgcolor: value.trim() ? 'primary.dark' : alpha(theme.palette.action.disabled, 0.18),
            },
          }}
        >
          <FontAwesomeIcon icon={faArrowUp as IconProp} style={{ fontSize: 13 }} />
        </IconButton>
      </Box>
    </Box>
  );
}

function OrchestratorSidebar({ sidebarTab, onTabChange }: { sidebarTab: 'chat' | 'context'; onTabChange: (tab: 'chat' | 'context') => void }) {
  const workstreams = getOrchestratorWorkstreams();
  const runActivity = getOrchestratorRunActivity();

  return (
    <Box
      sx={{
        borderLeft: '1px solid',
        borderColor: 'divider',
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        flexShrink: 0,
        minHeight: 0,
        minWidth: 0,
        overflow: 'hidden',
        width: 280,
      }}
    >
      <Tabs
        onChange={(_, value: 'chat' | 'context') => onTabChange(value)}
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          minHeight: 36,
          px: 1,
          '& .MuiTab-root': {
            ...captionSx,
            fontWeight: 600,
            minHeight: 36,
            minWidth: 0,
            px: 1.5,
            textTransform: 'none',
          },
        }}
        value={sidebarTab}
      >
        <Tab label='Chat' value='chat' />
        <Tab label='Context' value='context' />
      </Tabs>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
        {sidebarTab === 'context' ? (
          <Stack spacing={1.5}>
            <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'text.secondary' }}>Workstream</Typography>
            <Stack spacing={1.25}>
              {workstreams.map(item => (
                <Stack key={item.id} alignItems='flex-start' direction='row' spacing={1}>
                  <Box sx={{ mt: 0.35 }}>
                    <WorkstreamStatusIcon status={item.status} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ ...captionSx, color: 'primary.main', fontWeight: 700, lineHeight: 1.3 }}>{item.label}</Typography>
                    <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.45, mt: 0.35 }}>{item.description}</Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Stack>
        ) : (
          <Stack spacing={1.5}>
            <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'text.secondary' }}>Run activity</Typography>
            <Stack spacing={1.25}>
              {runActivity.map(item => (
                <Stack key={item.id} alignItems='flex-start' direction='row' spacing={1}>
                  <Box sx={{ mt: 0.2 }}>
                    <ActivityIcon type={item.icon} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 600, lineHeight: 1.35 }}>{item.label}</Typography>
                    {item.meta ? <Typography sx={{ ...captionSx, color: 'text.secondary', mt: 0.25 }}>{item.meta}</Typography> : null}
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Stack>
        )}
      </Box>
    </Box>
  );
}

function EmptyOrchestratorState({ dealName, onStart }: { dealName: string; onStart: (text: string) => void }) {
  const suggestions = getOrchestratorSuggestions(dealName);
  const [input, setInput] = useState('');

  const submit = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      onStart(trimmed);
      setInput('');
    },
    [onStart]
  );

  return (
    <Stack sx={{ display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
      <Box
        sx={{
          alignItems: 'center',
          display: 'flex',
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'center',
          minHeight: 0,
          overflowY: 'auto',
          px: { xs: 2, md: 4 },
          py: { xs: 2, md: 2.5 },
        }}
      >
        <OrchestratorGlyph size={22} />
        <Typography
          sx={{
            color: 'primary.main',
            fontFamily: DIH_FONT_FAMILY,
            fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.stageCount,
            fontWeight: 700,
            lineHeight: 1.25,
            mt: 1.5,
            textAlign: 'center',
          }}
        >
          Brief the orchestrator on {dealName}
        </Typography>
        <Typography
          sx={{
            ...captionSx,
            color: 'text.secondary',
            lineHeight: 1.55,
            maxWidth: 560,
            mt: 1,
            textAlign: 'center',
          }}
        >
          Tell it what to look at and what matters. It proposes a plan, then dispatches agents across the nine workstreams — and checks in with you at the
          moments that need a human.
        </Typography>

        <Typography
          sx={{
            ...captionSx,
            color: 'text.secondary',
            fontWeight: 700,
            letterSpacing: '0.08em',
            mt: 3,
            textTransform: 'uppercase',
          }}
        >
          Try a starting point
        </Typography>

        <Stack spacing={1} sx={{ maxWidth: 585, mt: 1.25, width: '100%' }}>
          {suggestions.map(suggestion => (
            <Box
              key={suggestion.id}
              onClick={() => onStart(suggestion.text)}
              sx={{
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '8px',
                cursor: 'pointer',
                px: 1.5,
                py: 1.25,
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                '&:hover': {
                  borderColor: 'primary.main',
                  boxShadow: theme => `0 2px 8px ${alpha(theme.palette.primary.main, 0.08)}`,
                },
              }}
            >
              <Typography sx={{ ...captionSx, color: 'text.primary', lineHeight: 1.45 }}>{suggestion.text}</Typography>
            </Box>
          ))}
        </Stack>
      </Box>

      <ChatInput onChange={setInput} onSubmit={() => submit(input)} placeholder={`Brief the orchestrator on ${dealName}...`} value={input} />
    </Stack>
  );
}

function ActiveOrchestratorChat({
  dealName,
  sector,
  region,
  userPrompt,
  sidebarOpen,
}: {
  dealName: string;
  sector: string;
  region: string;
  userPrompt: string;
  sidebarOpen: boolean;
}) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);
  const outboundQuestions = getOrchestratorOutboundQuestions();
  const statusUpdates = getOrchestratorStatusUpdates();
  const findingsApprovedUpdate = statusUpdates.find(update => update.id === 'findings-approved');
  const sentToSellerUpdate = statusUpdates.find(update => update.id === 'sent-to-seller');
  const routingContent = getOrchestratorRoutingContent(dealName, sector, region);
  const [input, setInput] = useState('');
  const [sidebarTab, setSidebarTab] = useState<'chat' | 'context'>('context');
  const [planThoughtOpen, setPlanThoughtOpen] = useState(true);
  const [routingThoughtOpen, setRoutingThoughtOpen] = useState(true);
  const [findingsApproved, setFindingsApproved] = useState(false);
  const [questionsSent, setQuestionsSent] = useState(false);

  const pendingSignOffCount = (findingsApproved ? 0 : 1) + (questionsSent ? 0 : 1);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = messagesRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [findingsApproved, questionsSent]);

  return (
    <Stack sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <SignOffBanner pendingCount={pendingSignOffCount} />
      <Stack direction='row' sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <Stack sx={{ display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0, minWidth: 0, overflow: 'hidden' }}>
          <Box
            ref={messagesRef}
            sx={{
              flex: 1,
              minHeight: 0,
              overflowX: 'hidden',
              overflowY: 'auto',
              px: 1.5,
              py: 1.5,
            }}
          >
            <Stack spacing={1.5}>
            <Stack alignItems='flex-start' direction='row' spacing={1}>
              <OrchestratorGlyph size={14} />
              <Box
                sx={{
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '8px',
                  flex: 1,
                  minWidth: 0,
                  p: 1.5,
                }}
              >
                <Typography sx={{ ...captionSx, color: 'text.primary', lineHeight: 1.55 }}>
                  Here&apos;s the plan I&apos;ll run for{' '}
                  <Box component='span' sx={{ fontWeight: 700 }}>
                    {dealName}
                  </Box>
                  :
                </Typography>
                <Box component='ol' sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.55, m: 0, mt: 1, pl: 2.25 }}>
                  {ORCHESTRATOR_PLAN_LINES.map(line => (
                    <Box component='li' key={line} sx={{ mb: 0.5 }}>
                      {line}
                    </Box>
                  ))}
                </Box>
                <ThoughtProcessSection onToggle={() => setPlanThoughtOpen(open => !open)} open={planThoughtOpen}>
                  {ORCHESTRATOR_PLAN_THOUGHT}
                </ThoughtProcessSection>
              </Box>
            </Stack>

            <Typography sx={{ ...captionSx, color: 'text.secondary', textAlign: 'right' }}>You confirmed the plan</Typography>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Box
                sx={{
                  alignItems: 'center',
                  bgcolor: colors.primary,
                  borderRadius: '8px',
                  color: 'primary.contrastText',
                  display: 'inline-flex',
                  maxWidth: 320,
                  px: 1.25,
                  py: 0.875,
                }}
              >
                <Typography component='span' sx={{ ...chatInputSx, color: 'inherit', fontWeight: 500 }}>
                  {userPrompt}
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                bgcolor: alpha(theme.palette.warning.dark, 0.06),
                border: '1px solid',
                borderColor: alpha(theme.palette.warning.dark, 0.25),
                borderRadius: '8px',
                p: 1.5,
              }}
            >
              <Stack alignItems='center' direction='row' spacing={0.75} sx={{ mb: 0.75 }}>
                <FontAwesomeIcon icon={faFlag as IconProp} style={{ color: theme.palette.warning.dark, fontSize: 12 }} />
                <Typography sx={{ ...captionSx, color: 'warning.dark', fontWeight: 700 }}>Findings ready for your sign-off</Typography>
              </Stack>
              <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>
                4 findings are drafted and fully cited, with the Critic&apos;s challenges resolved. Nothing reaches the IC memo until you approve them.
              </Typography>
              <Stack direction='row' flexWrap='wrap' gap={0.75} sx={{ mt: 1.25 }} useFlexGap>
                <Button
                  sx={{
                    ...actionButtonSx,
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
                  }}
                  variant='contained'
                >
                  Review in Diligence
                </Button>
                {!findingsApproved ? (
                  <Button
                    onClick={() => setFindingsApproved(true)}
                    sx={{
                      ...actionButtonSx,
                      bgcolor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      color: 'text.primary',
                      '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.main' },
                    }}
                    variant='outlined'
                  >
                    Approve all
                  </Button>
                ) : null}
              </Stack>
            </Box>

            {findingsApproved && findingsApprovedUpdate ? (
              <StatusUpdateCard body={findingsApprovedUpdate.body} title={findingsApprovedUpdate.title} />
            ) : null}

            <Box
              sx={{
                bgcolor: alpha(theme.palette.warning.dark, 0.06),
                border: '1px solid',
                borderColor: alpha(theme.palette.warning.dark, 0.25),
                borderRadius: '8px',
                p: 1.5,
              }}
            >
              <Stack alignItems='center' direction='row' spacing={0.75} sx={{ mb: 0.75 }}>
                <FontAwesomeIcon icon={faEnvelope as IconProp} style={{ color: theme.palette.warning.dark, fontSize: 12 }} />
                <Typography sx={{ ...captionSx, color: 'warning.dark', fontWeight: 700 }}>Outbound questions need your approval</Typography>
              </Stack>
              <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>
                I&apos;ve drafted{' '}
                <Box component='span' sx={{ fontWeight: 700 }}>
                  3 questions
                </Box>{' '}
                for the seller to close open items. Approve to send — answers re-enter the run automatically.
              </Typography>
              <Box component='ul' sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5, m: 0, mt: 1, pl: 2 }}>
                {outboundQuestions.map(q => (
                  <Box component='li' key={q.id} sx={{ mb: 0.35 }}>
                    {q.text}
                  </Box>
                ))}
              </Box>
              <Stack direction='row' flexWrap='wrap' gap={0.75} sx={{ mt: 1.25 }} useFlexGap>
                {!questionsSent ? (
                  <Button
                    onClick={() => setQuestionsSent(true)}
                    sx={{
                      ...actionButtonSx,
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
                    }}
                    variant='contained'
                  >
                    Approve & send
                  </Button>
                ) : null}
                <Button
                  sx={{
                    ...actionButtonSx,
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    color: 'text.primary',
                    '&:hover': { bgcolor: 'background.paper', borderColor: 'primary.main' },
                  }}
                  variant='outlined'
                >
                  Open in queue
                </Button>
              </Stack>
            </Box>

            {questionsSent && sentToSellerUpdate ? (
              <StatusUpdateCard body={sentToSellerUpdate.body} title={sentToSellerUpdate.title} />
            ) : null}

            <Stack alignItems='flex-start' direction='row' spacing={1}>
              <OrchestratorGlyph size={14} />
              <Box
                sx={{
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '8px',
                  flex: 1,
                  minWidth: 0,
                  p: 1.5,
                }}
              >
                <Typography sx={{ ...captionSx, color: 'text.primary', fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetBody, lineHeight: 1.55 }}>
                  Routing to the{' '}
                  <Box component='span' sx={{ fontWeight: 700 }}>
                    Financial DD
                  </Box>{' '}
                  agent. {routingContent.body}
                </Typography>
                <Typography sx={{ ...captionSx, color: 'text.secondary', fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta, mt: 1 }}>
                  Representative orchestrator output · mockup
                </Typography>
                <ThoughtProcessSection onToggle={() => setRoutingThoughtOpen(open => !open)} open={routingThoughtOpen}>
                  {routingContent.thought}
                </ThoughtProcessSection>
              </Box>
            </Stack>
            </Stack>
          </Box>

          <ChatInput onChange={setInput} onSubmit={() => setInput('')} placeholder='Describe the diligence you need...' value={input} />
        </Stack>

        {sidebarOpen ? <OrchestratorSidebar onTabChange={setSidebarTab} sidebarTab={sidebarTab} /> : null}
      </Stack>
    </Stack>
  );
}

export function WorkbenchDealOrchestratorTab({ detail }: { detail: WorkbenchDealDetail }) {
  const [hasChat, setHasChat] = useState(false);
  const [userPrompt, setUserPrompt] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleStart = useCallback((text: string) => {
    setUserPrompt(text);
    setHasChat(true);
  }, []);

  return (
    <Box
      sx={{
        bgcolor: theme => alpha(theme.palette.grey[500], 0.04),
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '8px',
        display: 'flex',
        flex: 1,
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      <OrchestratorToolbar
        dealName={detail.deal}
        onToggleSidebar={() => setSidebarOpen(open => !open)}
        showSidebarToggle={hasChat}
        sidebarOpen={sidebarOpen}
      />
      {hasChat ? (
        <Box sx={{ display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <ActiveOrchestratorChat
            dealName={detail.deal}
            region={detail.region}
            sector={detail.sector}
            sidebarOpen={sidebarOpen}
            userPrompt={userPrompt}
          />
        </Box>
      ) : (
        <EmptyOrchestratorState dealName={detail.deal} onStart={handleStart} />
      )}
    </Box>
  );
}
