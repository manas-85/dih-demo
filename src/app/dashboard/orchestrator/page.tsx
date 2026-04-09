'use client';

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { Box, Typography, alpha, useTheme, useMediaQuery } from '@mui/material';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from '@/sections/dashboard/orchestrator/nav-info';
import { useOrchestratorChat } from './hooks/use-orchestrator-chat';
import { getHeroGradient } from './utils/theme-helpers';
import type { ChatMessage } from './types/orchestrator';
import PromptInput from './components/prompt-input';
import LandingHero from './components/landing-hero';
import UserBubble from './components/user-bubble';
import AssistantBubble from './components/assistant-bubble';
import ChatToolbar from './components/chat-toolbar';
import RecentConversationsPanel from './components/recent-conversations-panel';

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function OrchestratorPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const bgGradient = getHeroGradient(theme);

  // ---- Top nav info -------------------------------------------------------

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Orchestrator"
          showProjectInfo ={false}
          subTitle="AI-powered workspace assistant for search, actions, and automation"
        />,
      );
    }
  }, [isMounted, setComponent]);

  // ---- History state ------------------------------------------------------

  const [historySessions, setHistorySessions] = useState<Array<{ id: string; title: string; age: string }>>([]);
  const sessionSnapshotsRef = useRef<Record<string, ChatMessage[]>>({});
  const [historyOpen, setHistoryOpen] = useState(false);

  const toggleHistory = useCallback(() => {
    setHistoryOpen((prev) => !prev);
  }, []);

  const deleteSession = useCallback((id: string) => {
    setHistorySessions((prev) => prev.filter((s) => s.id !== id));
    delete sessionSnapshotsRef.current[id];
  }, []);

  // ---- Chat hook ----------------------------------------------------------

  const {
    messages,
    conversationId,
    isStreaming,
    requiresConfirmation,
    hasDisambiguation,
    messagesRemaining,
    rateLimitRetryAfter,
    conversationBusy,
    tokensUsed,
    tokenLimit,
    sendMessage,
    stopStreaming,
    confirmAction,
    declineAction,
    selectDisambiguation,
    resetConversation,
    loadChat,
  } = useOrchestratorChat();

  // ---- Track completed conversations in history --------------------------

  useEffect(() => {
    if (!conversationId || isStreaming || messages.length === 0) return;
    const title =
      messages.find((m) => m.role === 'user')?.content.slice(0, 60) ?? 'Conversation';
    setHistorySessions((prev) => {
      if (prev.some((s) => s.id === conversationId)) return prev;
      return [{ id: conversationId, title, age: 'just now' }, ...prev];
    });
    sessionSnapshotsRef.current[conversationId] = messages;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, isStreaming]);

  // ---- Auto-scroll --------------------------------------------------------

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

  const handleSessionClick = useCallback(
    (sessionId: string) => {
      const snapshot = sessionSnapshotsRef.current[sessionId];
      if (snapshot) {
        loadChat(snapshot);
        setHistoryOpen(false);
      }
    },
    [loadChat],
  );

  // ---- Derived ------------------------------------------------------------

  const hasMessages = messages.length > 0;
  const isTokenLimitReached = tokensUsed >= tokenLimit;

  const activeConfirmationId = requiresConfirmation
    ? [...messages].reverse().find((m) => m.role === 'assistant' && m.requiresConfirmation)?.id ?? null
    : null;

  const activeDisambiguationId = hasDisambiguation
    ? [...messages].reverse().find((m) => m.role === 'assistant' && m.disambiguation)?.id ?? null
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
  //  Render
  // ========================================================================

  return (
    <Box
      component="main"
      sx={{
        display: 'flex',
        flexDirection: 'row',
        height: 'calc(100vh - 74px)',
        width: '100%',
        background: bgGradient,
      }}
    >
      {/* Main content area */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          px: isMobile ? 1.5 : 3,
        }}
      >
        {/* Toolbar */}
        <ChatToolbar
          theme={theme}
          messagesRemaining={messagesRemaining}
          quotaColor={quotaColor}
          tokensUsed={tokensUsed}
          tokenLimit={tokenLimit}
          onToggleHistory={toggleHistory}
          isHistoryOpen={historyOpen}
          onNewConversation={resetConversation}
        />

        {/* Content — landing or chat */}
        {!hasMessages && !isStreaming ? (
          isTokenLimitReached ? (
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box
                sx={{
                  textAlign: 'center',
                  px: 4,
                  py: 5,
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                  background: alpha(theme.palette.error.main, 0.04),
                  maxWidth: 480,
                }}
              >
                <Typography sx={{ fontSize: 18, fontWeight: 700, color: 'error.main', mb: 1 }}>
                  Token limit reached (100k)
                </Typography>
                <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.6 }}>
                  Will be refreshed in 8 hrs or contact your administrator to allocate new tokens
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.disabled', mt: 2 }}>
                  You can still view your conversation history
                </Typography>
              </Box>
            </Box>
          ) : (
            <LandingHero onSubmit={handleSubmit} theme={theme} isMobile={isMobile} />
          )
        ) : (
          <>
            {/* Messages */}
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
              <Box sx={{ maxWidth: '80%', mx: 'auto' }}>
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
                      onFormSubmit={handleSubmit}
                      onRetry={() => handleSubmit('retry')}
                      isConfirmationActive={msg.id === activeConfirmationId}
                      isDisambiguationActive={msg.id === activeDisambiguationId}
                    />
                  );
                })}
                <div ref={messagesEndRef} />
              </Box>
            </Box>

            {/* Input area */}
            <Box sx={{ pb: 2, pt: 1, flexShrink: 0 }}>
              {isTokenLimitReached ? (
                /* Token limit reached — replace input entirely */
                <Box
                  sx={{
                    px: 2,
                    py: 2,
                    borderRadius: 3,
                    border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                    background: alpha(theme.palette.error.main, 0.04),
                    textAlign: 'center',
                  }}
                >
                  <Typography sx={{ fontSize: 14, fontWeight: 700, color: 'error.main' }}>
                    Token limit reached ({(tokenLimit / 1000).toFixed(0)}k)
                  </Typography>
                  <Typography sx={{ fontSize: 14, color: 'text.secondary', mt: 0.5 }}>
                    Will be refreshed in 8 hrs or contact your administrator to allocate new tokens
                  </Typography>
                </Box>
              ) : (
                /* Normal input */
                <>
                  {/* Rate limit banner */}
                  {rateLimitRetryAfter > 0 && (
                    <Box
                      sx={{
                        mb: 1,
                        px: 2,
                        py: 1,
                        borderRadius: 2,
                        background: alpha(theme.palette.error.main, 0.08),
                        border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                        textAlign: 'center',
                      }}
                    >
                      <Typography variant="caption" sx={{ fontSize: 12, color: 'error.main', fontWeight: 600 }}>
                        Rate limit exceeded — retry in {rateLimitRetryAfter}s
                      </Typography>
                    </Box>
                  )}

                  {/* Conversation busy banner */}
                  {conversationBusy && (
                    <Box
                      sx={{
                        mb: 1,
                        px: 2,
                        py: 1,
                        borderRadius: 2,
                        background: alpha(theme.palette.warning.main, 0.08),
                        border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
                        textAlign: 'center',
                      }}
                    >
                      <Typography variant="caption" sx={{ fontSize: 12, color: 'warning.main', fontWeight: 600 }}>
                        This conversation is active in another session
                      </Typography>
                    </Box>
                  )}

                  <PromptInput
                    onSubmit={handleSubmit}
                    onStop={stopStreaming}
                    isStreaming={isStreaming}
                    disabled={isStreaming || rateLimitRetryAfter > 0}
                    theme={theme}
                  />
                </>
              )}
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
                      fontSize: 12,
                    }}
                  >
                    {messagesRemaining} message
                    {messagesRemaining !== 1 ? 's' : ''} remaining in this window
                  </Typography>
                )}
              {messagesRemaining === 0 && (
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    textAlign: 'center',
                    mt: 0.75,
                    color: theme.palette.error.main,
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  No messages remaining — please wait for the rate limit to reset
                </Typography>
              )}
            </Box>
          </>
        )}
      </Box>

      {/* Right-side recent conversations panel */}
      <RecentConversationsPanel
        open={historyOpen}
        theme={theme}
        historySessions={historySessions}
        onClose={toggleHistory}
        onDeleteSession={deleteSession}
        onSessionClick={handleSessionClick}
      />
    </Box>
  );
}
