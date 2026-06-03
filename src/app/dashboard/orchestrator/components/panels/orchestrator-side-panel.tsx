'use client';

import React, { useMemo, useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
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
  faXmark,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import CustomMenuButton from '@/custom-components/custom-menu-button/custom-menu-button';
import { ALL_CHATS_MENU_PROPS, buildConversationMenuItems } from './conversation-menu-utils';
import type { TodoItem, TodoStatus } from '../../types/orchestrator';
import type { ConversationSummary } from '@/app/api/orchestrator';
import { SIDE_PANEL_WIDTH } from '../../constants';

/** Module: OrchestratorSidePanel — unified side panel with {Chat | Context} tab toggle. Chat tab shows conversation history; Context tab shows the live orchestrator plan (todo list) and caller-supplied extra content. */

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
  if (m < 60) return `${m} minute${m !== 1 ? 's' : ''} ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h !== 1 ? 's' : ''} ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'yesterday';
  if (d < 7) return `${d} days ago`;
  const w = Math.floor(d / 7);
  if (w === 1) return 'last week';
  if (w < 5) return `${w} weeks ago`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo} month${mo !== 1 ? 's' : ''} ago`;
  const y = Math.floor(d / 365);
  return `${y} year${y !== 1 ? 's' : ''} ago`;
}

// ---------------------------------------------------------------------------
// Tab type
// ---------------------------------------------------------------------------

export type PanelTab = 'chat' | 'context';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface OrchestratorSidePanelProps {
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
  onRenameConversation?: (threadId: string) => void;
  onStarConversation?: (threadId: string) => void;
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
            fontSize: 14,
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
            fontSize: 14,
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
      alignItems: 'flex-start',
      py: 4,
      px: 2,
      color: theme.palette.text.secondary,
    }}
  >
    <FontAwesomeIcon
      icon={faCircleCheck as IconProp}
      style={{ fontSize: 24, opacity: 0.4, marginBottom: 8 }}
    />
    <Typography sx={{ fontSize: 14, fontWeight: 500 }}>
      No plan yet
    </Typography>
    <Typography sx={{ fontSize: 14, mt: 0.5, opacity: 0.7 }}>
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
        gap: 0.375,
        p: 0.375,
        borderRadius: 1.25,
        background: theme.palette.mode === 'dark'
          ? alpha(theme.palette.common.white, 0.05)
          : alpha(theme.palette.common.black, 0.06),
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
              gap: 0.625,
              borderRadius: 1,
              cursor: isDisabled ? 'default' : 'pointer',
              fontSize: 14,
              fontWeight: 600,
              transition: 'all 0.15s ease',
              opacity: isDisabled ? 0.4 : 1,
              color: isSelected && !isDisabled ? theme.palette.text.primary : 'text.disabled',
              background: isSelected && !isDisabled ? theme.palette.background.paper : 'transparent',
              boxShadow: isSelected && !isDisabled
                ? `0 1px 2px ${alpha(theme.palette.common.black, 0.06)}`
                : 'none',
              '&:hover': isSelected || isDisabled
                ? undefined
                : {
                  color: theme.palette.text.secondary,
                  background: alpha(theme.palette.common.black, 0.03),
                },
            }}
          >
            <FontAwesomeIcon icon={tab.icon} style={{ fontSize: 14 }} />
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
  onRenameConversation?: (threadId: string) => void;
  onStarConversation?: (threadId: string) => void;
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
  onRenameConversation,
  onStarConversation,
  onConversationClick,
}) => {
  const isDark = theme.palette.mode === 'dark';
  const [searchQuery, setSearchQuery] = useState('');
  const [recentsOpen, setRecentsOpen] = useState(true);
  const [starredOpen, setStarredOpen] = useState(true);

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter((c) => c.display_title.toLowerCase().includes(q));
  }, [searchQuery, conversations]);

  const { starred, recent } = useMemo(() => {
    const s: ConversationSummary[] = [];
    const r: ConversationSummary[] = [];
    for (const c of filteredConversations) {
      if (c.is_favorite) s.push(c);
      else r.push(c);
    }
    return { starred: s, recent: r };
  }, [filteredConversations]);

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
        <Box sx={{ px: 2, pb: 1.5 }}>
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
              justifyContent: 'flex-start',
              py: 0.875,
              borderRadius: 1.5,
              borderColor: alpha(theme.palette.primary.main, 0.4),
              color: theme.palette.primary.main,
              background: alpha(theme.palette.primary.main, isDark ? 0.08 : 0.04),
              '&:hover': {
                borderColor: theme.palette.primary.main,
                background: alpha(theme.palette.primary.main, isDark ? 0.14 : 0.08),
              },
            }}
          >
            New Chat
          </Button>
        </Box>
      )}

      {/* Search */}
      <Box sx={{ px: 2, pb: 1.5 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search conversations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass as IconProp}
                  style={{ fontSize: 14, color: theme.palette.text.disabled }}
                />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiFilledInput-root': {
              fontSize: 14,
              alignItems: 'center',
              borderRadius:1.5,
              '&:hover': {
                borderColor: isDark ? alpha(theme.palette.divider, 1) : alpha(theme.palette.primary.main, 0.5),
              },
            },
            '& .MuiInputAdornment-root': {
              mt: '0 !important',
            },
            '& .MuiInputBase-input': { py: 1 },
            '& input::placeholder': { opacity: 0.55, fontSize:'14px' },
          }}
        />
      </Box>

      {/* Conversation list */}
      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', ...scrollbarSx }}>
        {isLoading && conversations.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress size={20} />
          </Box>
        ) : error ? (
          <Box sx={{ py: 6, px: 3 }}>
            <Typography variant="body2" sx={{ color: 'error.main', fontSize: 14, fontWeight: 500 }}>
              Failed to load history
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 14, mt: 0.5, display: 'block' }}>
              {error.message}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', '&:hover .view-all-link': { opacity: 1 }, '@media (hover: none)': { '& .view-all-link': { opacity: 1 } } }}>
            {/* ── Starred section ── */}
            {starred.length > 0 && (
              <>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    px: 2.5,
                    mt: 2,
                    mb: 1,
                  }}
                >
                  <Box
                    onClick={() => setStarredOpen((v) => !v)}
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
                        fontWeight: 600,
                        color: 'text.disabled',
                        lineHeight: 1,
                        textTransform: 'uppercase',
                        letterSpacing: 0.8,
                      }}
                    >
                      Starred
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FontAwesomeIcon
                        icon={faChevronDown as IconProp}
                        style={{
                          fontSize: 10,
                          color: theme.palette.text.disabled,
                          transition: 'transform 0.2s',
                          transform: starredOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
                {starredOpen && starred.map((conversation) => {
                  const isActive = activeThreadId === conversation.thread_id;
                  const isOpening = isOpeningThreadId === conversation.thread_id;

                  return (
                    <Box
                      key={conversation.thread_id}
                      onClick={() => {
                        if (isOpening) return;
                        onConversationClick?.(conversation.thread_id);
                      }}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        px: 2.5,
                        py: 0.875,
                        minHeight: 44,
                        cursor: 'pointer',
                        background: isActive
                          ? isDark
                            ? alpha(theme.palette.common.white, 0.06)
                            : alpha(theme.palette.common.black, 0.05)
                          : 'transparent',
                        transition: 'all 0.15s ease',
                        '&:hover': {
                          background: isDark
                            ? alpha(theme.palette.common.white, 0.08)
                            : alpha(theme.palette.common.black, 0.05),
                        },
                        '&:hover .session-actions': { opacity: 1 },
                        '@media (hover: none)': { '& .session-actions': { opacity: 1 } },
                      }}
                    >
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: isActive ? 600 : 500,
                            color: isActive ? 'text.primary' : 'text.secondary',
                            lineHeight: 1.3,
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
                        onClick={(e) => e.stopPropagation()}
                        sx={{
                          opacity: isOpening ? 1 : 0,
                          transition: 'opacity 0.15s',
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {isOpening ? (
                          <CircularProgress size={13} />
                        ) : (
                          <CustomMenuButton
                            {...ALL_CHATS_MENU_PROPS}
                            menuItems={buildConversationMenuItems({
                              isStarred: true,
                              onStar: () => onStarConversation?.(conversation.thread_id),
                              onRename: () => onRenameConversation?.(conversation.thread_id),
                              onDelete: () => onDeleteConversation?.(conversation.thread_id),
                            })}
                          />
                        )}
                      </Box>
                    </Box>
                  );
                })}
              </>
            )}

            {/* ── Recents section ── */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 2.5,
                mt: 2,
                mb: 1,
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
                    fontWeight: 600,
                    color: 'text.disabled',
                    lineHeight: 1,
                    textTransform: 'uppercase',
                    letterSpacing: 0.8,
                  }}
                >
                  Recents
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FontAwesomeIcon
                    icon={faChevronDown as IconProp}
                    style={{
                      fontSize: 10,
                      color: theme.palette.text.disabled,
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
            {!recentsOpen ? null : recent.length === 0 ? (
              <Box sx={{ py: 4, px: 2.5 }}>
                <Typography
                  variant="body2"
                  sx={{ color: 'text.disabled', fontWeight: 500, fontSize: 14 }}
                >
                  {searchQuery.trim() ? 'No matching conversations' : 'No conversation history'}
                </Typography>
              </Box>
            ) : (
              recent.map((conversation) => {
                const isActive = activeThreadId === conversation.thread_id;
                const isOpening = isOpeningThreadId === conversation.thread_id;

                return (
                  <Box
                    key={conversation.thread_id}
                    onClick={() => {
                      if (isOpening) return;
                      onConversationClick?.(conversation.thread_id);
                    }}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      px: 2.5,
                      py: 0.875,
                      minHeight: 44,
                      cursor: 'pointer',
                      background: isActive
                        ? isDark
                          ? alpha(theme.palette.common.white, 0.06)
                          : alpha(theme.palette.common.black, 0.05)
                        : 'transparent',
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        background: isDark
                          ? alpha(theme.palette.common.white, 0.08)
                          : alpha(theme.palette.common.black, 0.05),
                      },
                      '&:hover .session-actions': { opacity: 1 },
                      '@media (hover: none)': { '& .session-actions': { opacity: 1 } },
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: isActive ? 600 : 500,
                          color: isActive ? 'text.primary' : 'text.secondary',
                          lineHeight: 1.3,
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
                      onClick={(e) => e.stopPropagation()}
                      sx={{
                        opacity: isOpening ? 1 : 0,
                        transition: 'opacity 0.15s',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {isOpening ? (
                        <CircularProgress size={13} />
                      ) : (
                        <CustomMenuButton
                          {...ALL_CHATS_MENU_PROPS}
                          menuItems={buildConversationMenuItems({
                            onStar: () => onStarConversation?.(conversation.thread_id),
                            onRename: () => onRenameConversation?.(conversation.thread_id),
                            onDelete: () => onDeleteConversation?.(conversation.thread_id),
                          })}
                        />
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
          px: 2,
          py: 1,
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

const OrchestratorSidePanel: React.FC<OrchestratorSidePanelProps> = ({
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
  onRenameConversation,
  onStarConversation,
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

  const resolvedWidth = width ?? '20%';
  const isFullWidth = width === '100%';
  const minWidth = typeof width === 'number' ? width : isFullWidth ? 0 : 280;

  return (
    <Box
      sx={{
        width: open ? resolvedWidth : 0,
        minWidth: open ? minWidth : 0,
        maxWidth: isFullWidth ? '100%' : SIDE_PANEL_WIDTH,
        flexShrink: 0,
        height: '100%',
        overflow: 'hidden',
        transition: isFullWidth
          ? 'none'
          : 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        borderLeft: open && !isFullWidth ? `1px solid ${theme.palette.divider}` : 'none',
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: theme.palette.background.paper,
        }}
      >
        {/* Header with tab toggle */}
        <Box sx={{ px: 2, pt: 1.5, pb: 1.25, flexShrink: 0 }}>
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
            onRenameConversation={onRenameConversation}
            onStarConversation={onStarConversation}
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
                  <Typography sx={{ fontSize: 14, color: 'text.disabled', fontWeight: 500 }}>
                    {todos.length} {todos.length === 1 ? 'step' : 'steps'}
                  </Typography>
                )}
              </Box>

              {extraContent && (
                <Box sx={{ mb: !hideTodoSection && todos.length > 0 ? 3 : 0 }}>
                  {extraContentTitle && (
                    <Typography
                      sx={{
                        fontSize: 14,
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
                            fontSize: 14,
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
                            fontSize: 14,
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
                    ? <CircularProgress size={14} />
                    : <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
                  }
                  sx={{
                    fontSize: 14,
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

export default React.memo(OrchestratorSidePanel);
