'use client';

import React, { useRef, useEffect, useCallback, useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Chip,
  Tooltip,
  InputBase,
  Paper,
  alpha,
  useTheme,
  useMediaQuery,
  type Theme,
  Button,
  Stack,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faArrowUp,
  faBolt,
  faCube,
  faLocationDot,
  faChartColumn,
  faWrench,
  faClipboardList,
  faLightbulb,
  faMagnifyingGlass,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { useOrchestratorChat } from './hooks/use-orchestrator-chat';
import PromptInput from './components/prompt-input';
import ThinkingIndicator from './components/thinking-indicator';
import ConfirmationCard from './components/confirmation-card';
import DisambiguationCard from './components/disambiguation-card';
import ProgressCard from './components/progress-card';
import ResultCard from './components/result-card';
import DataTableCard from './components/data-table-card';
import type { ChatMessage, DisambiguationOption } from './types/orchestrator';
import { getHeroGradient } from './utils/theme-helpers';
import NavInfo from '@/sections/dashboard/orchestrator/nav-info';

// ---------------------------------------------------------------------------
// Landing suggestion data — each triggers a specific demo scenario
// ---------------------------------------------------------------------------

interface Suggestion {
  label: string;
  icon: IconDefinition;
  color: string;
  query: string;
}

const SUGGESTIONS: Suggestion[] = [
  { label: 'Show emergency tickets', icon: faBolt, color: '#3b82f6', query: 'Show me open emergency tickets at Anaheim' },
  { label: 'Create a digital media asset', icon: faCube, color: '#8b5cf6', query: 'Create a digital media asset called Test Router at Anaheim' },
  { label: 'Browse Anaheim locations', icon: faLocationDot, color: '#10b981', query: 'Show me all Anaheim locations' },
  // { label: 'Summarize asset analytics', icon: faChartColumn, color: '#f59e0b', query: 'What assets are at the distribution center?' },
  { label: 'Overdue maintenance', icon: faWrench, color: '#ef4444', query: 'Show overdue maintenance tasks' },
  // { label: 'Asset creation fields', icon: faClipboardList, color: '#ec4899', query: 'What fields do I need to create an asset?' },
  { label: 'Get advice', icon: faLightbulb, color: '#06b6d4', query: 'Get advice' },
  // { label: 'Audit my workspace', icon: faMagnifyingGlass, color: '#8b5cf6', query: 'Audit my workspace' },
];

// ---------------------------------------------------------------------------
// Shared inline components
// ---------------------------------------------------------------------------

/** Blinking cursor shown while assistant tokens stream in. */
const StreamingCursor = ({ color }: { color: string }) => (
  <Box
    component="span"
    sx={{
      display: 'inline-block',
      width: 2,
      height: '1em',
      ml: 0.5,
      background: color,
      borderRadius: 0.5,
      verticalAlign: 'text-bottom',
      '@keyframes cursorBlink': {
        '0%, 100%': { opacity: 1 },
        '50%': { opacity: 0 },
      },
      animation: 'cursorBlink 1s step-end infinite',
    }}
  />
);

// ---------------------------------------------------------------------------
// Landing hero
// ---------------------------------------------------------------------------

function LandingHero({
  onSubmit,
  theme,
  isMobile,
}: {
  onSubmit: (text: string) => void;
  theme: Theme;
  isMobile: boolean;
}) {
  const [value, setValue] = useState('');

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue('');
  }, [value, onSubmit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit],
  );

  const bgGradient = getHeroGradient(theme);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 70px)',
        background: bgGradient,
        px: isMobile ? 2 : 3,
        pb: 8,
        gap: 0,
      }}
    >
      {/* Headline */}
      <Typography
        variant={isMobile ? 'h5' : 'h3'}
        sx={{
          fontWeight: 400,
          textAlign: 'center',
          lineHeight: 1.25,
          mb: 4,
          background: `linear-gradient(90deg, ${theme.palette.primary.main}, #a855f7)`,
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        Orchestrate Your Workflows
      </Typography>

      {/* Search input */}
      <Paper
        elevation={0}
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          width: '100%',
          maxWidth: 680,
          p: '12px 12px 12px 20px',
          borderRadius: 4,
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          background: theme.palette.background.paper,
          boxShadow: `0 4px 24px ${alpha(theme.palette.text.primary, 0.06)}`,
          transition: 'border-color 0.2s, box-shadow 0.2s',
          '&:focus-within': {
            borderColor: theme.palette.primary.main,
            boxShadow: `0 4px 24px ${alpha(theme.palette.primary.main, 0.10)}`,
          },
          mb: 4,
        }}
      >
        <InputBase
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Augment AI to help with your workspace..."
          multiline
          maxRows={4}
          sx={{
            flex: 1,
            fontSize: 15,
            lineHeight: 1.6,
            '& .MuiInputBase-input': {
              p: '6px 0',
              '&::placeholder': {
                color: theme.palette.text.disabled,
                opacity: 1,
              },
            },
          }}
        />
        <IconButton
          onClick={handleSubmit}
          disabled={!value.trim()}
          size="small"
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2.5,
            ml: 1,
            background: value.trim()
              ? theme.palette.primary.main
              : alpha(theme.palette.action.disabled, 0.1),
            color: value.trim() ? '#fff' : theme.palette.action.disabled,
            '&:hover': {
              background: value.trim()
                ? theme.palette.primary.dark
                : alpha(theme.palette.action.disabled, 0.15),
            },
            transition: 'all 0.2s ease',
          }}
        >
          <FontAwesomeIcon icon={faArrowUp} style={{ fontSize: 15 }} />
        </IconButton>
      </Paper>

      {/* Suggestion chips */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          justifyContent: 'center',
          maxWidth: 720,
        }}
      >
        {SUGGESTIONS.map((s) => (
          <Box
            key={s.label}
            onClick={() => onSubmit(s.query)}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 1.75,
              py: 0.9,
              borderRadius: 6,
              border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
              background: theme.palette.background.paper,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              '&:hover': {
                borderColor: s.color,
                background: alpha(s.color, 0.06),
                boxShadow: `0 2px 8px ${alpha(s.color, 0.10)}`,
              },
            }}
          >
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: 1.5,
                background: alpha(s.color, 0.12),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FontAwesomeIcon
                icon={s.icon}
                style={{ fontSize: 12, color: s.color }}
              />
            </Box>
            <Typography
              variant="body2"
              sx={{
                fontSize: 13,
                fontWeight: 500,
                color: theme.palette.text.primary,
                whiteSpace: 'nowrap',
              }}
            >
              {s.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Chat-mode message bubbles
// ---------------------------------------------------------------------------

function UserBubble({ content, theme }: { content: string; theme: Theme }) {
  const bgGradient = getHeroGradient(theme);
  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2.5 }}>
      <Box
        sx={{
          maxWidth: '70%',
          px: 2,
          py: 1.25,
          borderRadius: '16px 16px 4px 16px',
          background: theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
          fontSize: 14,
          lineHeight: 1.6,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {content}
      </Box>
    </Box>
  );
}

function AssistantBubble({
  message,
  theme,
  onConfirm,
  onDecline,
  onDisambiguationSelect,
  isConfirmationActive,
  isDisambiguationActive,
}: {
  message: ChatMessage;
  theme: Theme;
  onConfirm: () => void;
  onDecline: () => void;
  onDisambiguationSelect: (option: DisambiguationOption) => void;
  isConfirmationActive: boolean;
  isDisambiguationActive: boolean;
}) {
  const hasContent = message.content.length > 0;
  const hasThinking = message.isStreaming && !!message.thinking;
  const hasConfirmation = !!message.confirmation;
  const hasDisambiguation = !!message.disambiguation;
  const hasProgress = !!message.progress;
  const hasResultCard = !!message.resultCard;
  const hasTableData = !!message.tableData && message.tableData.length > 0;

  return (
    <Box sx={{ display: 'flex', mb: 2.5, gap: 1.25 }}>
      {/* Avatar */}
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          overflow: 'hidden',
          flexShrink: 0,
          mt: 0.5,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box
          component="img"
          src="/assets/augment-logo/tile-icon-logo/T2.png"
          alt="Augment"
          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </Box>

      <Box sx={{ maxWidth: '85%', minWidth: 0, flex: 1 }}>
        {/* Progress card renders first — text streams below it */}
        {hasProgress && (
          <ProgressCard
            progress={message.progress!}
            theme={theme}
          />
        )}

        {hasContent && (
          <Box
            sx={{
              mt: hasProgress || hasTableData ? 1.5 : 0,
              px: 2,
              py: 1.25,
              borderRadius: '4px 16px 16px 16px',
              background: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
              fontSize: 14,
              lineHeight: 1.7,
              color: theme.palette.text.primary,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {message.content}
            {message.isStreaming && !message.thinking && (
              <StreamingCursor color={theme.palette.primary.main} />
            )}
          </Box>
        )}

        {/* Data tables */}
        {hasTableData &&
          message.tableData!.map((td, i) => (
            <DataTableCard key={i} tableData={td} theme={theme} />
          ))
        }

        {hasThinking && (
          <Box sx={{ mt: hasContent || hasProgress ? 1 : 0 }}>
            <ThinkingIndicator content={message.thinking!} theme={theme} />
          </Box>
        )}

        {!hasContent && !hasThinking && !hasProgress && message.isStreaming && (
          <Box sx={{ mt: 0.25 }}>
            <ThinkingIndicator content="Processing..." theme={theme} />
          </Box>
        )}

        {hasConfirmation && (
          <ConfirmationCard
            confirmation={message.confirmation!}
            onConfirm={onConfirm}
            onDecline={onDecline}
            isActive={isConfirmationActive}
            theme={theme}
          />
        )}

        {hasResultCard && (
          <ResultCard
            resultCard={message.resultCard!}
            theme={theme}
          />
        )}

        {hasDisambiguation && (
          <DisambiguationCard
            disambiguation={message.disambiguation!}
            onSelect={onDisambiguationSelect}
            isActive={isDisambiguationActive}
            theme={theme}
          />
        )}
      </Box>
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Main page — switches between Landing and Chat modes
// ---------------------------------------------------------------------------

export default function OrchestratorPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  // ---- Top nav info -------------------------------------------------------
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Orchestrator"
          showProjectInfo={true}
          subTitle="AI-powered workspace assistant for search, actions, and automation"
        />,
      );
    }
  }, [isMounted, setComponent]);

  const {
    messages,
    isStreaming,
    requiresConfirmation,
    hasDisambiguation,
    messagesRemaining,
    sendMessage,
    stopStreaming,
    confirmAction,
    declineAction,
    selectDisambiguation,
    resetConversation,
  } = useOrchestratorChat();

  // ---- Auto-scroll (chat mode) -------------------------------------------

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const userScrolledRef = useRef(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!userScrolledRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const gap = el.scrollHeight - el.scrollTop - el.clientHeight;
    userScrolledRef.current = gap > 100;
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    if (userScrolledRef.current) {
      scrollTimeoutRef.current = setTimeout(() => {
        userScrolledRef.current = false;
      }, 10_000);
    }
  }, []);

  const handleSubmit = useCallback(
    (text: string) => {
      userScrolledRef.current = false;
      sendMessage(text);
    },
    [sendMessage],
  );

  // ---- Derived ------------------------------------------------------------

  const hasMessages = messages.length > 0;

  const activeConfirmationId = requiresConfirmation
    ? [...messages]
      .reverse()
      .find((m) => m.role === 'assistant' && m.requiresConfirmation)?.id ?? null
    : null;

  const activeDisambiguationId = hasDisambiguation
    ? [...messages]
      .reverse()
      .find((m) => m.role === 'assistant' && m.disambiguation)?.id ?? null
    : null;

  const quotaColor =
    messagesRemaining === null
      ? theme.palette.text.secondary
      : messagesRemaining > 10
        ? theme.palette.success.main
        : messagesRemaining > 0
          ? theme.palette.warning.main
          : theme.palette.error.main;

  // ========================================================================
  //  LANDING MODE
  // ========================================================================

  if (!hasMessages && !isStreaming) {
    return (
      <LandingHero
        onSubmit={handleSubmit}
        theme={theme}
        isMobile={isMobile}
      />
    );
  }

  // ========================================================================
  //  CHAT MODE
  // ========================================================================

  return (
    <Box
      component='main'
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 70px)',
        // maxWidth: 860,
        mx: 'auto',
        width: '100%',
        px: isMobile ? 1.5 : 3,
      }}
    >
      {/* Toolbar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 1,
          flexShrink: 0,
        }}
      >
        <Tooltip title="New conversation">
          <Button variant='outlined' startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 14 }} />} onClick={resetConversation} size="small">
            New Chat
          </Button>
        </Tooltip>

        {messagesRemaining !== null && (
          <Stack direction='row' display="flex" gap={2} alignItems="center">
            <Chip
              size="small"
              label={`Requests : ${messagesRemaining} left`}
              sx={{
                height: 32,
                px: 1,
                fontSize: 14,
                fontWeight: 600,
                background: alpha(quotaColor, 0.1),
                color: quotaColor,
              }}
            />
          </Stack>
        )}

      </Box>

      {/* Messages — scroll container is full-width so scrollbar sits at page edge */}
      <Box
        ref={containerRef}
        onScroll={handleScroll}
        sx={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          pb: 2,
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-thumb': {
            borderRadius: 3,
            background: alpha(theme.palette.text.primary, 0.12),
          },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
        }}
      >
        {/* Inner content wrapper — centered, max 860px */}
        <Box sx={{ maxWidth: 860, mx: 'auto' }}>
          {messages.map((msg) => {
            if (msg.role === 'user' && msg.content.startsWith('[LOCATION_SELECT]')) {
              return null;
            }
            return msg.role === 'user' ? (
              <UserBubble key={msg.id} content={msg.content} theme={theme} />
            ) : (
              <AssistantBubble
                key={msg.id}
                message={msg}
                theme={theme}
                onConfirm={confirmAction}
                onDecline={declineAction}
                onDisambiguationSelect={selectDisambiguation}
                isConfirmationActive={msg.id === activeConfirmationId}
                isDisambiguationActive={msg.id === activeDisambiguationId}
              />
            );
          })}
          <div ref={messagesEndRef} />
        </Box>
      </Box>

      {/* Input */}
      <Box sx={{ pb: 2, pt: 1, flexShrink: 0 }}>
        <PromptInput
          onSubmit={handleSubmit}
          onStop={stopStreaming}
          isStreaming={isStreaming}
          disabled={isStreaming}
          theme={theme}
        />
        {messagesRemaining !== null &&
          messagesRemaining <= 5 &&
          messagesRemaining > 0 && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                textAlign: 'center',
                mt: 0.75,
                color: theme.palette.warning.main,
                fontSize: 11,
              }}
            >
              {messagesRemaining} message
              {messagesRemaining !== 1 ? 's' : ''} remaining in this window
            </Typography>
          )}
      </Box>
    </Box>
  );
}
