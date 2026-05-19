'use client';

import React, { useMemo, useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Checkbox,
  InputBase,
  Stack,
  Divider,
  CircularProgress,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ConversationSummary } from '@/app/api/orchestrator';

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
// Props
// ---------------------------------------------------------------------------

export interface AllChatsViewProps {
  theme: Theme;
  conversations: ConversationSummary[];
  activeThreadId: string | null;
  isLoading: boolean;
  isOpeningThreadId: string | null;
  error: Error | null;
  onNewChat?: () => void;
  onDeleteConversation?: (threadId: string) => void;
  onConversationClick?: (threadId: string) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const AllChatsView: React.FC<AllChatsViewProps> = ({
  theme,
  conversations,
  activeThreadId,
  isLoading,
  isOpeningThreadId,
  error,
  onNewChat,
  onDeleteConversation,
  onConversationClick,
}) => {
  const isDark = theme.palette.mode === 'dark';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter((c) => c.display_title.toLowerCase().includes(q));
  }, [searchQuery, conversations]);

  const toggleSelect = useCallback((threadId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(threadId)) next.delete(threadId);
      else next.add(threadId);
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedIds.size === filteredConversations.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredConversations.map((c) => c.thread_id)));
    }
  }, [filteredConversations, selectedIds.size]);

  const handleBulkDelete = useCallback(() => {
    selectedIds.forEach((id) => onDeleteConversation?.(id));
    setSelectedIds(new Set());
    setSelectMode(false);
  }, [selectedIds, onDeleteConversation]);

  const exitSelectMode = useCallback(() => {
    setSelectMode(false);
    setSelectedIds(new Set());
  }, []);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        maxWidth: 720,
        mx: 'auto',
        width: '100%',
      }}
    >
      {/* Header */}
      <Box sx={{ pt: 4, pb: 1.5, px: 2, flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" gap={1}>
            <Typography sx={{ fontSize: 24, fontWeight: 600, color: 'text.primary' }}>
              Chats
            </Typography>

          </Stack>
          <Stack direction="row" gap={1} alignItems="center">
            {selectMode ? (
              <>
                <Typography sx={{ fontSize: 14, color: 'text.disabled', fontWeight: 500,mr:1 }}>
                  {selectedIds.size} selected
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  onClick={handleSelectAll}
                  sx={{ fontSize: 14, fontWeight: 600, textTransform: 'none', borderRadius: 1.5, px: 2 }}
                >
                  Select all
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  disabled={selectedIds.size === 0}
                  onClick={handleBulkDelete}
                  color="error"
                  sx={{ fontSize: 14, fontWeight: 600, textTransform: 'none', borderRadius: 1.5, px: 2 }}
                >
                  Delete
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  onClick={exitSelectMode}
                  sx={{ fontSize: 14, fontWeight: 600, textTransform: 'none', borderRadius: 1.5, px: 2 }}
                >
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  onClick={() => setSelectMode(true)}
                  sx={{ fontSize: 14, fontWeight: 600, textTransform: 'none', borderRadius: 1.5, px: 2 }}
                >
                  Select chats
                </Button>
                {onNewChat && (
                  <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    onClick={onNewChat}
                    sx={{ fontSize: 14, fontWeight: 600, textTransform: 'none', borderRadius: 1.5, px: 2 }}
                  >
                    New chat
                  </Button>
                )}
              </>
            )}
          </Stack>
        </Stack>
      </Box>

      {/* Search */}
      <Box sx={{ pb: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 2,
            py: 1,
            borderRadius: 2,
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
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ fontSize: 14, '& input::placeholder': { opacity: 0.6 } }}
          />
        </Box>
      </Box>

      {/* Conversation list */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-thumb': {
            borderRadius: 3,
            background: isDark
              ? alpha(theme.palette.common.white, 0.25)
              : alpha(theme.palette.common.black, 0.25),
          },
          '&::-webkit-scrollbar-track': {
            background: isDark
              ? alpha(theme.palette.common.white, 0.05)
              : alpha(theme.palette.common.black, 0.05),
            borderRadius: 3,
          },
        }}
      >
        {isLoading && conversations.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={28} />
          </Box>
        ) : error ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <Typography sx={{ color: 'error.main', fontSize: 14, fontWeight: 500 }}>
              Failed to load conversations
            </Typography>
          </Box>
        ) : filteredConversations.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <Typography sx={{ color: 'text.secondary', fontSize: 14, fontWeight: 500 }}>
              {searchQuery.trim() ? 'No matching conversations' : 'No conversations yet'}
            </Typography>
          </Box>
        ) : (
          filteredConversations.map((conversation) => {
            const isActive = activeThreadId === conversation.thread_id;
            const isOpening = isOpeningThreadId === conversation.thread_id;
            const isSelected = selectedIds.has(conversation.thread_id);

            return (
              <React.Fragment key={conversation.thread_id}>
                <Box
                  onClick={() => {
                    if (selectMode) {
                      toggleSelect(conversation.thread_id);
                      return;
                    }
                    if (isOpening) return;
                    onConversationClick?.(conversation.thread_id);
                  }}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 2,
                    py: 1.5,
                    cursor: 'pointer',
                    background: isSelected
                      ? isDark
                        ? alpha(theme.palette.primary.main, 0.08)
                        : alpha(theme.palette.primary.main, 0.04)
                      : isActive && !selectMode
                        ? isDark
                          ? alpha(theme.palette.common.white, 0.04)
                          : alpha(theme.palette.common.black, 0.02)
                        : 'transparent',
                    transition: 'background 0.15s',
                    '&:hover': {
                      background: isDark
                        ? alpha(theme.palette.common.white, 0.06)
                        : alpha(theme.palette.common.black, 0.04),
                    },
                  }}
                >
                  {selectMode && (
                    <Checkbox
                      size="small"
                      checked={isSelected}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggleSelect(conversation.thread_id)}
                      sx={{ p: 0 }}
                    />
                  )}
                  {isOpening && (
                    <CircularProgress size={16} />
                  )}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: isActive ? 600 : 500,
                        color: 'text.primary',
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
                  <Typography
                    sx={{
                      fontSize: 14,
                      color: 'text.disabled',
                      fontWeight: 500,
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {relativeAge(conversation.updated_at)}
                  </Typography>
                </Box>
                <Divider />
              </React.Fragment>
            );
          })
        )}
      </Box>
    </Box>
  );
};

export default React.memo(AllChatsView);
