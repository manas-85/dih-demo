'use client';

import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  InputBase,
  CircularProgress,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faCircle,
  faCircleCheck,
  faCircleExclamation,
  faCircleXmark,
  faChevronDown,
  faComments,
  faListCheck,
  faMagnifyingGlass,
  faPlay,
  faPlus,
  faTrash,
  faXmark,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { TodoItem, TodoStatus } from '../../types/orchestrator';
import type { ConversationSummary } from '@/app/api/orchestrator';

/** Module: OrchestratorContextPanel — unified side panel with {Chat | Context} tab toggle. Chat tab shows conversation history; Context tab shows the live orchestrator plan (todo list) and caller-supplied extra content. */

const PANEL_WIDTH = 400;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function relativeAge(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diff = Date.now() - then;
  const s = Math.floor(diff / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo}mo ago`;
  return `${Math.floor(d / 365)}y ago`;
}

// ---------------------------------------------------------------------------
// Tab type
// ---------------------------------------------------------------------------

export type PanelTab = 'chat' | 'context';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface OrchestratorContextPanelProps {
  open: boolean;
  theme: Theme;
  todos: TodoItem[];
  title?: string;
  width?: number | string;
  extraContent?: React.ReactNode;
  extraContentTitle?: string;
  hideTodoSection?: boolean;
  onClearFailed?: () => void;
  isClearingFailed?: boolean;
  /** Active tab. Managed by parent for synchronization. */
  activeTab?: PanelTab;
  /** Called when the user switches tabs. */
  onTabChange?: (tab: PanelTab) => void;
  /** Hide the Chat tab entirely (e.g. when history is disabled). */
  hideChatTab?: boolean;
  /** Show the Context tab but disable it (e.g. no active conversation). */
  disableContextTab?: boolean;

  // -- Chat tab props --
  conversations?: ConversationSummary[];
  activeThreadId?: string | null;
  isLoadingConversations?: boolean;
  isOpeningThreadId?: string | null;
  conversationsError?: Error | null;
  onNewChat?: () => void;
  onAllChats?: () => void;
  isAllChatsActive?: boolean;
  onDeleteConversation?: (threadId: string) => void;
  onConversationClick?: (threadId: string) => void;
}

// ---------------------------------------------------------------------------
// Status → presentation mapping
// ---------------------------------------------------------------------------

const STATUS_META: Record<
  TodoStatus,
  { icon: IconProp; color: (t: Theme) => string; label: string }
> = {
  pending: {
    icon: faCircle as IconProp,
    color: (t) => t.palette.text.secondary,
    label: 'Pending',
  },
  in_progress: {
    icon: faPlay as IconProp,
    color: (t) => t.palette.primary.main,
    label: 'In progress',
  },
  completed: {
    icon: faCircleCheck as IconProp,
    color: (t) => t.palette.success.main,
    label: 'Completed',
  },
  failed: {
    icon: faCircleExclamation as IconProp,
    color: (t) => t.palette.error.main,
    label: 'Failed',
  },
  cancelled: {
    icon: faCircleXmark as IconProp,
    color: (t) => t.palette.text.disabled,
    label: 'Cancelled',
  },
};

// ---------------------------------------------------------------------------
// Single todo row
// ---------------------------------------------------------------------------

const TodoRow: React.FC<{
  todo: TodoItem;
  theme: Theme;
  isLast: boolean;
}> = React.memo(({ todo, theme, isLast }) => {
  const meta = STATUS_META[todo.status] ?? STATUS_META.pending;
  const color = meta.color(theme);
  const isActive = todo.status === 'in_progress';
  const isDone = todo.status === 'completed';
  const isCancelled = todo.status === 'cancelled';
  const isFailed = todo.status === 'failed';

  return (
    <Box sx={{ display: 'flex', gap: 1.5 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: 26,
            height: 26,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 0.3s ease',
            background: isDone
              ? alpha(theme.palette.success.main, 0.15)
              : isActive
                ? alpha(theme.palette.primary.main, 0.15)
                : isFailed
                  ? alpha(theme.palette.error.main, 0.15)
                  : 'transparent',
            border: `1px solid ${alpha(color, isCancelled ? 0.4 : 0.7)}`,
            color,
          }}
        >
          {isActive ? (
            <CircularProgress size={12} sx={{ color }} thickness={6} />
          ) : isDone ? (
            <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />
          ) : (
            <FontAwesomeIcon icon={meta.icon} style={{ fontSize: 11 }} />
          )}
        </Box>

        {!isLast && (
          <Box
            sx={{
              width: 2,
              flex: 1,
              minHeight: 14,
              background: isDone
                ? alpha(theme.palette.success.main, 0.4)
                : alpha(theme.palette.divider, 1),
            }}
          />
        )}
      </Box>

      <Box sx={{ flex: 1, minWidth: 0, pb: isLast ? 0 : 1.5 }}>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: isActive ? 600 : 500,
            lineHeight: 1.4,
            color: isCancelled ? 'text.disabled' : 'text.primary',
            textDecoration: isCancelled ? 'line-through' : 'none',
            wordBreak: 'break-word',
          }}
        >
          {todo.content}
        </Typography>
        <Typography
          sx={{
            mt: 0.25,
            fontSize: 11,
            fontWeight: 500,
            color,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          {meta.label}
          {todo.rule_type ? ` · ${todo.rule_type}` : ''}
        </Typography>
      </Box>
    </Box>
  );
});

// ---------------------------------------------------------------------------
// Context tab empty state
// ---------------------------------------------------------------------------

const EmptyState: React.FC<{ theme: Theme }> = ({ theme }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      py: 4,
      px: 2,
      color: theme.palette.text.secondary,
    }}
  >
    <FontAwesomeIcon
      icon={faCircleCheck as IconProp}
      style={{ fontSize: 24, opacity: 0.4, marginBottom: 8 }}
    />
    <Typography sx={{ fontSize: 13, fontWeight: 500 }}>
      No plan yet
    </Typography>
    <Typography sx={{ fontSize: 12, mt: 0.5, opacity: 0.7 }}>
      Switch to Orchestrate and ask the assistant to plan a task. Steps will appear here.
    </Typography>
  </Box>
);

// ---------------------------------------------------------------------------
// Tab toggle
// ---------------------------------------------------------------------------

const TabToggle: React.FC<{
  activeTab: PanelTab;
  onTabChange: (tab: PanelTab) => void;
  theme: Theme;
  hideChatTab?: boolean;
  disableContextTab?: boolean;
}> = React.memo(({ activeTab, onTabChange, theme, hideChatTab, disableContextTab }) => {
  if (hideChatTab) return null;

  const tabs: { key: PanelTab; label: string; icon: IconProp; disabled?: boolean }[] = [
    { key: 'chat', label: 'Chat', icon: faComments as IconProp },
    { key: 'context', label: 'Context', icon: faListCheck as IconProp, disabled: disableContextTab },
  ];

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 0.5,
        p: 0.5,
        borderRadius: 1.5,
        background: theme.palette.mode === 'dark'
          ? alpha(theme.palette.common.white, 0.06)
          : alpha(theme.palette.common.black, 0.04),
      }}
    >
      {tabs.map((tab) => {
        const isSelected = activeTab === tab.key;
        const isDisabled = !!tab.disabled;
        return (
          <Box
            key={tab.key}
            onClick={() => !isDisabled && onTabChange(tab.key)}
            sx={{
              flex: 1,
              py: 0.75,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.75,
              borderRadius: 1,
              cursor: isDisabled ? 'default' : 'pointer',
              fontSize: 14,
              fontWeight: 600,
              transition: 'all 0.15s ease',
              opacity: isDisabled ? 0.4 : 1,
              color: isSelected && !isDisabled ? theme.palette.primary.main : 'text.disabled',
              background: isSelected && !isDisabled ? theme.palette.background.paper : 'transparent',
              boxShadow: isSelected && !isDisabled
                ? `0 1px 3px ${alpha(theme.palette.common.black, 0.08)}`
                : 'none',
              '&:hover': isSelected || isDisabled
                ? undefined
                : {
                  color: alpha(theme.palette.primary.main, 0.7),
                  background: alpha(theme.palette.primary.main, 0.05),
                },
            }}
          >
            <FontAwesomeIcon icon={tab.icon} style={{ fontSize: 13 }} />
            {tab.label}
          </Box>
        );
      })}
    </Box>
  );
});

// ---------------------------------------------------------------------------
// Chat tab content
// ---------------------------------------------------------------------------

const ChatTabContent: React.FC<{
  theme: Theme;
  conversations: ConversationSummary[];
  activeThreadId: string | null;
  isLoading: boolean;
  isOpeningThreadId: string | null;
  error: Error | null;
  isAllChatsActive?: boolean;
  onNewChat?: () => void;
  onAllChats?: () => void;
  onDeleteConversation?: (threadId: string) => void;
  onConversationClick?: (threadId: string) => void;
}> = React.memo(({
  theme,
  conversations,
  activeThreadId,
  isLoading,
  isOpeningThreadId,
  error,
  isAllChatsActive = false,
  onNewChat,
  onAllChats,
  onDeleteConversation,
  onConversationClick,
}) => {
  const isDark = theme.palette.mode === 'dark';
  const [searchQuery, setSearchQuery] = useState('');
  const [recentsOpen, setRecentsOpen] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const confirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    if (confirmDeleteId) {
      confirmTimerRef.current = setTimeout(() => setConfirmDeleteId(null), 3000);
    }
    return () => { if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current); };
  }, [confirmDeleteId]);

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter((c) => c.display_title.toLowerCase().includes(q));
  }, [searchQuery, conversations]);

  const handleDelete = useCallback(
    (threadId: string) => {
      if (confirmDeleteId === threadId) {
        onDeleteConversation?.(threadId);
        setConfirmDeleteId(null);
      } else {
        setConfirmDeleteId(threadId);
      }
    },
    [confirmDeleteId, onDeleteConversation],
  );

  const scrollbarSx = {
    '&::-webkit-scrollbar': { width: 6 },
    '&::-webkit-scrollbar-thumb': {
      borderRadius: 3,
      background: isDark
        ? alpha(theme.palette.common.white, 0.25)
        : alpha(theme.palette.common.black, 0.25),
      '&:hover': {
        background: isDark
          ? alpha(theme.palette.common.white, 0.4)
          : alpha(theme.palette.common.black, 0.4),
      },
    },
    '&::-webkit-scrollbar-track': {
      background: isDark
        ? alpha(theme.palette.common.white, 0.05)
        : alpha(theme.palette.common.black, 0.05),
      borderRadius: 3,
    },
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      {/* New Chat button */}
      {onNewChat && (
        <Box sx={{ px: 2.5, pt: 0.5, pb: 1 }}>
          <Button
            fullWidth
            size="small"
            variant="outlined"
            disableElevation
            startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 14 }} />}
            onClick={onNewChat}
            sx={{
              fontSize: 14,
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 1.5,
              borderColor: theme.palette.divider,
              color: 'text.secondary',
              justifyContent: 'flex-start',
              px: 1.5,
              '&:hover': {
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
                background: alpha(theme.palette.primary.main, 0.04),
              },
            }}
          >
            New Chat
          </Button>
        </Box>
      )}

      {/* Search */}
      <Box sx={{ px: 2.5, pb: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            py: 0.75,
            borderRadius: 1.5,
            border: `1px solid ${theme.palette.divider}`,
            background: theme.palette.background.paper,
            '&:focus-within': {
              borderColor: theme.palette.primary.main,
              boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.12)}`,
            },
            transition: 'border-color 0.2s, box-shadow 0.2s',
          }}
        >
          <FontAwesomeIcon
            icon={faMagnifyingGlass as IconProp}
            style={{ fontSize: 14, color: theme.palette.text.disabled }}
          />
          <InputBase
            fullWidth
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ fontSize: 14, '& input::placeholder': { opacity: 0.6 } }}
          />
        </Box>
      </Box>

      {/* Conversation list */}
      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', ...scrollbarSx }}>
        {isLoading && conversations.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={22} />
          </Box>
        ) : error ? (
          <Box sx={{ py: 6, px: 3, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: 'error.main', fontSize: 14, fontWeight: 500 }}>
              Failed to load history
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 14, mt: 0.5, display: 'block' }}>
              {error.message}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ pt: 0.5, display: 'flex', flexDirection: 'column', gap: 0.5, '&:hover .view-all-link': { opacity: 1 } }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 2.5,
                pb: 0.5,
              }}
            >
              <Box
                onClick={() => setRecentsOpen((v) => !v)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >

                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: 'text.secondary',
                    lineHeight: 1,
                  }}
                >
                  Recents
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FontAwesomeIcon
                    icon={faChevronDown as IconProp}
                    style={{
                      fontSize: 10,
                      color: theme.palette.text.secondary,
                      transition: 'transform 0.2s',
                      transform: recentsOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                    }}
                  />
                </Box>
              </Box>
              {recentsOpen && onAllChats && (
                <Typography
                  className="view-all-link"
                  onClick={(e) => { e.stopPropagation(); onAllChats(); }}
                  sx={{
                    fontSize: 14,
                    fontWeight: 500,
                    lineHeight: 1,
                    color: 'text.disabled',
                    cursor: 'pointer',
                    opacity: 0,
                    transition: 'opacity 0.15s, color 0.15s',
                    '&:hover': { color: theme.palette.primary.main },
                  }}
                >
                  View all
                </Typography>
              )}
            </Box>
            {!recentsOpen ? null : filteredConversations.length === 0 ? (
              <Box sx={{ py: 4, px: 3, textAlign: 'center' }}>
                <Typography
                  variant="body2"
                  sx={{ color: 'text.disabled', fontWeight: 500, fontSize: 14 }}
                >
                  {searchQuery.trim() ? 'No matching conversations' : 'No conversation history'}
                </Typography>
              </Box>
            ) : (
              filteredConversations.map((conversation) => {
                const isActive = activeThreadId === conversation.thread_id;
                const isOpening = isOpeningThreadId === conversation.thread_id;

                return (
                  <Box
                    key={conversation.thread_id}
                    onClick={() => {
                      if (isOpening) return;
                      setConfirmDeleteId(null);
                      onConversationClick?.(conversation.thread_id);
                    }}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      px: 1,
                      mx: 1.5,
                      py: 1.25,
                      borderRadius: 2,
                      cursor: 'pointer',
                      background: isActive
                        ? isDark
                          ? alpha(theme.palette.common.white, 0.06)
                          : alpha(theme.palette.common.black, 0.04)
                        : 'transparent',
                      transition: 'background 0.15s',
                      '&:hover': {
                        background: isDark
                          ? alpha(theme.palette.common.white, 0.08)
                          : alpha(theme.palette.common.black, 0.06),
                      },
                      '&:hover .session-actions': { opacity: 1 },
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: 500,
                          color: isActive ? 'text.primary' : 'text.secondary',
                          lineHeight: 1.4,
                          display: '-webkit-box',
                          WebkitLineClamp: 1,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {conversation.display_title}
                      </Typography>
                    </Box>

                    <Box
                      className="session-actions"
                      sx={{
                        opacity: isOpening ? 1 : 0,
                        transition: 'opacity 0.15s',
                        flexShrink: 0,
                        width: 28,
                        height: 28,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {isOpening ? (
                        <CircularProgress size={14} />
                      ) : (
                        <IconButton
                          size="small"
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleDelete(conversation.thread_id);
                          }}
                          sx={{
                            p: 0.5,
                            color: confirmDeleteId === conversation.thread_id ? 'error.main' : 'text.disabled',
                            '&:hover': {
                              color: 'error.main',
                              background: alpha(theme.palette.error.main, 0.08),
                            },
                          }}
                        >
                          <FontAwesomeIcon icon={faTrash as IconProp} style={{ fontSize: 14 }} />
                        </IconButton>
                      )}
                    </Box>
                  </Box>
                );
              })
            )}
          </Box>
        )}
      </Box>

      {/* Footer */}
      <Box
        sx={{
          px: 2.5,
          py: 1.25,
          borderTop: `1px solid ${theme.palette.divider}`,
          flexShrink: 0,
        }}
      >
        <Typography variant="caption" sx={{ fontSize: 14, color: 'text.disabled', fontWeight: 500 }}>
          {filteredConversations.length} conversation{filteredConversations.length !== 1 ? 's' : ''}
        </Typography>
      </Box>
    </Box>
  );
});

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

const OrchestratorContextPanel: React.FC<OrchestratorContextPanelProps> = ({
  open,
  theme,
  todos,
  title = 'Context',
  width,
  extraContent,
  extraContentTitle,
  hideTodoSection = false,
  onClearFailed,
  isClearingFailed,
  activeTab: activeTabProp,
  onTabChange,
  hideChatTab = false,
  disableContextTab = false,
  conversations = [],
  activeThreadId = null,
  isLoadingConversations = false,
  isOpeningThreadId = null,
  conversationsError = null,
  onNewChat,
  onAllChats,
  isAllChatsActive = false,
  onDeleteConversation,
  onConversationClick,
}) => {
  const isDark = theme.palette.mode === 'dark';

  const [internalTab, setInternalTab] = useState<PanelTab>('context');
  const activeTab = activeTabProp ?? internalTab;
  const handleTabChange = useCallback(
    (tab: PanelTab) => {
      if (onTabChange) onTabChange(tab);
      else setInternalTab(tab);
    },
    [onTabChange],
  );

  const { activeTodos, historyTodos } = useMemo(() => {
    const active: TodoItem[] = [];
    const history: TodoItem[] = [];
    for (const t of todos) {
      if (t.status === 'pending' || t.status === 'in_progress') {
        active.push(t);
      } else {
        history.push(t);
      }
    }
    return { activeTodos: active, historyTodos: history };
  }, [todos]);

  const resolvedWidth = width ?? '22%';
  const minWidth = typeof width === 'number' ? width : 280;

  return (
    <Box
      sx={{
        width: open ? resolvedWidth : 0,
        minWidth: open ? minWidth : 0,
        maxWidth: PANEL_WIDTH,
        flexShrink: 0,
        height: '100%',
        overflow: 'hidden',
        transition:
          'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        borderLeft: open ? `1px solid ${theme.palette.divider}` : 'none',
      }}
    >
      <Box
        sx={{
          width: typeof resolvedWidth === 'number' ? resolvedWidth : PANEL_WIDTH,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: theme.palette.background.paper,
        }}
      >
        {/* Header with tab toggle */}
        <Box sx={{ px: 2.5, pt: 2, pb: 1.5, flexShrink: 0 }}>
          <TabToggle
            activeTab={activeTab}
            onTabChange={handleTabChange}
            theme={theme}
            hideChatTab={hideChatTab}
            disableContextTab={disableContextTab}
          />
        </Box>

        {/* ── Chat tab ── */}
        {activeTab === 'chat' && !hideChatTab && (
          <ChatTabContent
            theme={theme}
            conversations={conversations}
            activeThreadId={activeThreadId}
            isLoading={isLoadingConversations}
            isOpeningThreadId={isOpeningThreadId}
            error={conversationsError}
            isAllChatsActive={isAllChatsActive}
            onNewChat={onNewChat}
            onAllChats={onAllChats}
            onDeleteConversation={onDeleteConversation}
            onConversationClick={onConversationClick}
          />
        )}

        {/* ── Context tab ── */}
        {(activeTab === 'context' || hideChatTab) && (
          <>
            <Box
              sx={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                pl: 2.5,
                pr: 1,
                pt: 1,
                pb: 2,
                '&::-webkit-scrollbar': { width: 6 },
                '&::-webkit-scrollbar-thumb': {
                  borderRadius: 3,
                  background: isDark
                    ? alpha(theme.palette.common.white, 0.25)
                    : alpha(theme.palette.common.black, 0.25),
                  '&:hover': {
                    background: isDark
                      ? alpha(theme.palette.common.white, 0.4)
                      : alpha(theme.palette.common.black, 0.4),
                  },
                },
                '&::-webkit-scrollbar-track': {
                  background: isDark
                    ? alpha(theme.palette.common.white, 0.05)
                    : alpha(theme.palette.common.black, 0.05),
                  borderRadius: 3,
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 1,
                }}
              >
                <Typography
                  variant="overline"
                  sx={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: 'text.secondary',
                    letterSpacing: 1,
                    display: 'block',
                  }}
                >
                  {title}
                </Typography>
                {!hideTodoSection && todos.length > 0 && (
                  <Typography sx={{ fontSize: 11, color: 'text.disabled', fontWeight: 500 }}>
                    {todos.length} {todos.length === 1 ? 'step' : 'steps'}
                  </Typography>
                )}
              </Box>

              {extraContent && (
                <Box sx={{ mb: !hideTodoSection && todos.length > 0 ? 3 : 0 }}>
                  {extraContentTitle && (
                    <Typography
                      sx={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'text.secondary',
                        textTransform: 'uppercase',
                        letterSpacing: 0.8,
                        mb: 1,
                      }}
                    >
                      {extraContentTitle}
                    </Typography>
                  )}
                  {extraContent}
                </Box>
              )}

              {!hideTodoSection && (
                todos.length === 0 ? (
                  extraContent ? null : <EmptyState theme={theme} />
                ) : (
                  <>
                    {activeTodos.length > 0 && (
                      <Box sx={{ mb: historyTodos.length > 0 ? 2 : 0 }}>
                        <Typography
                          sx={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: 'text.secondary',
                            textTransform: 'uppercase',
                            letterSpacing: 0.8,
                            mb: 1,
                          }}
                        >
                          Active plan
                        </Typography>
                        {activeTodos.map((t, idx) => (
                          <TodoRow
                            key={t.id}
                            todo={t}
                            theme={theme}
                            isLast={idx === activeTodos.length - 1}
                          />
                        ))}
                      </Box>
                    )}

                    {historyTodos.length > 0 && (
                      <Box>
                        <Typography
                          sx={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: 'text.disabled',
                            textTransform: 'uppercase',
                            letterSpacing: 0.8,
                            mb: 1,
                          }}
                        >
                          History
                        </Typography>
                        {historyTodos.map((t, idx) => (
                          <TodoRow
                            key={t.id}
                            todo={t}
                            theme={theme}
                            isLast={idx === historyTodos.length - 1}
                          />
                        ))}
                      </Box>
                    )}
                  </>
                )
              )}
            </Box>

            {onClearFailed ? (
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  borderTop: `1px solid ${theme.palette.divider}`,
                  flexShrink: 0,
                  display: 'flex',
                  gap: 1,
                }}
              >
                <Button
                  fullWidth
                  size="small"
                  variant="outlined"
                  disableElevation
                  disabled={isClearingFailed}
                  onClick={onClearFailed}
                  startIcon={isClearingFailed
                    ? <CircularProgress size={12} />
                    : <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
                  }
                  sx={{
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'none',
                    borderRadius: 1.5,
                    borderColor: alpha(theme.palette.error.main, 0.4),
                    color: theme.palette.error.main,
                    '&:hover': {
                      borderColor: theme.palette.error.main,
                      background: alpha(theme.palette.error.main, 0.06),
                    },
                  }}
                >
                  Clear failed steps
                </Button>
              </Box>
            ) : null}
          </>
        )}
      </Box>
    </Box>
  );
};

export default React.memo(OrchestratorContextPanel);
