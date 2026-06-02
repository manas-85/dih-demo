'use client';

import React, { useMemo, useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Checkbox,
  InputAdornment,
  TextField,
  Stack,
  CircularProgress,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faStar,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import CustomMenuButton from '@/custom-components/custom-menu-button/custom-menu-button';
import { ALL_CHATS_MENU_PROPS, buildConversationMenuItems } from './conversation-menu-utils';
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
  onRenameConversation?: (threadId: string) => void;
  onStarConversation?: (threadId: string) => void;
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
  onRenameConversation,
  onStarConversation,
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

  const btnBase = {
    fontSize: 14,
    fontWeight: 600,
    textTransform: 'none' as const,
    borderRadius: 1.5,
    px: 2,
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        maxWidth: { xs: '100%', sm: 720 },
        mx: 'auto',
        width: '100%',
      }}
    >
      {/* Header */}
      <Box sx={{ pt: { xs: 2, sm: 4 }, pb: { xs: 1.5, sm: 2 }, px: { xs: 1.5, sm: 2 }, flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography sx={{ fontSize: 20, fontWeight: 700, color: 'text.primary' }}>
            Chats
          </Typography>
          <Stack direction="row" gap={0.75} alignItems="center" sx={{ minHeight: 36 }}>
            {selectMode ? (
              <>
                <Typography sx={{ fontSize: 14, color: 'text.disabled', fontWeight: 500, mr: 0.5 }}>
                  {selectedIds.size} selected
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  disableElevation
                  onClick={handleSelectAll}
                  sx={{
                    ...btnBase,
                    borderColor: theme.palette.divider,
                    color: 'text.secondary',
                    '&:hover': {
                      borderColor: theme.palette.text.disabled,
                      background: alpha(theme.palette.common.black, 0.04),
                    },
                  }}
                >
                  {selectedIds.size === filteredConversations.length ? 'Deselect all' : 'Select all'}
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  disableElevation
                  disabled={selectedIds.size === 0}
                  onClick={handleBulkDelete}
                  sx={{
                    ...btnBase,
                    borderColor: alpha(theme.palette.error.main, 0.5),
                    color: theme.palette.error.main,
                    '&:hover': {
                      borderColor: theme.palette.error.main,
                      background: alpha(theme.palette.error.main, 0.06),
                    },
                  }}
                >
                  Delete
                </Button>
                <Button
                  size="small"
                  variant="text"
                  disableElevation
                  onClick={exitSelectMode}
                  sx={{
                    ...btnBase,
                    color: 'text.secondary',
                    '&:hover': { background: alpha(theme.palette.common.black, 0.04) },
                  }}
                >
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  disableElevation
                  onClick={() => setSelectMode(true)}
                  sx={{
                    ...btnBase,
                    borderColor: theme.palette.divider,
                    color: 'text.secondary',
                    '&:hover': {
                      borderColor: theme.palette.text.disabled,
                      background: alpha(theme.palette.common.black, 0.04),
                    },
                  }}
                >
                  Select
                </Button>
                {onNewChat && (
                  <Button
                    size="small"
                    variant="contained"
                    disableElevation
                    onClick={onNewChat}
                    sx={btnBase}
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
      <Box sx={{ pb: 2 }}>
        <TextField
          autoFocus
          fullWidth
          placeholder="Search chats..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FontAwesomeIcon icon={faMagnifyingGlass as IconProp} style={{ fontSize: 16, opacity: 0.5 }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiFilledInput-root': {
              fontSize: 14,
              alignItems: 'center',
              '&:hover': {
                borderColor: isDark ? alpha(theme.palette.divider, 1) : alpha(theme.palette.primary.main, 0.5),
              },
            },
            '& .MuiInputAdornment-root': {
              mt: '0 !important',
            },
            '& .MuiInputBase-input': { py: 1.5 },
            '& input::placeholder': { opacity: 0.55 },
          }}
        />
      </Box>

      {/* Column header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          borderBottom: `1px solid ${isDark ? alpha(theme.palette.divider, 1) : alpha(theme.palette.text.disabled, 0.15)}`,
        }}
      >
        <Typography sx={{ fontSize: 14, fontWeight: 600, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Conversations
        </Typography>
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
              : alpha(theme.palette.common.black, 0.2),
          },
          '&::-webkit-scrollbar-track': {
            background: isDark
              ? alpha(theme.palette.common.white, 0.05)
              : alpha(theme.palette.common.black, 0.03),
            borderRadius: 3,
          },
        }}
      >
        {isLoading && conversations.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={24} />
          </Box>
        ) : error ? (
          <Box sx={{ py: 8, px: 2 }}>
            <Typography sx={{ color: 'error.main', fontSize: 14, fontWeight: 500 }}>
              Failed to load conversations
            </Typography>
          </Box>
        ) : filteredConversations.length === 0 ? (
          <Box sx={{ py: 8, px: 2 }}>
            <Typography sx={{ color: 'text.secondary', fontSize: 14, fontWeight: 500 }}>
              {searchQuery.trim() ? 'No matching conversations' : 'No conversations yet'}
            </Typography>
          </Box>
        ) : (
          filteredConversations.map((conversation) => {
            const isActive = activeThreadId === conversation.thread_id;
            const isOpening = isOpeningThreadId === conversation.thread_id;
            const isSelected = selectedIds.has(conversation.thread_id);
            const conversationStarred = conversation.is_favorite;

            return (
              <Box
                key={conversation.thread_id}
                className="conversation-row"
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
                  py: 1.25,
                  minHeight: 51,
                  cursor: 'pointer',
                  borderBottom: `1px solid ${isDark ? alpha(theme.palette.divider, 1) : alpha(theme.palette.text.disabled, 0.1)}`,
                  background: isSelected
                    ? alpha(theme.palette.primary.main, isDark ? 0.1 : 0.05)
                    : isActive && !selectMode
                      ? isDark
                        ? alpha(theme.palette.common.white, 0.04)
                        : alpha(theme.palette.common.black, 0.03)
                      : 'transparent',
                  transition: 'background 0.15s',
                  '&:hover': {
                    background: isSelected
                      ? alpha(theme.palette.primary.main, isDark ? 0.14 : 0.07)
                      : isDark
                        ? alpha(theme.palette.common.white, 0.06)
                        : alpha(theme.palette.common.black, 0.04),
                    '& .MuiIconButton-root': { opacity: 1 },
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
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography
                    noWrap
                    sx={{
                      fontSize: 14,
                      fontWeight: isActive ? 600 : 500,
                      color: 'text.primary',
                      lineHeight: 1.4,
                      minWidth: 0,
                    }}
                  >
                    {conversation.display_title}
                  </Typography>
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
                {!selectMode && (
                  <Box
                    onClick={(e) => e.stopPropagation()}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      flexShrink: 0,
                    }}
                  >
                    {conversationStarred && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <FontAwesomeIcon
                          icon={faStar as IconProp}
                          style={{ fontSize: 14, color: theme.palette.warning.main }}
                        />
                      </Box>
                    )}
                    <Box
                      sx={{
                        opacity: conversationStarred ? 1 : 0,
                        transition: 'opacity 0.15s',
                        '.conversation-row:hover &': { opacity: 1 },
                      }}
                    >
                      <CustomMenuButton
                        {...ALL_CHATS_MENU_PROPS}
                        menuItems={buildConversationMenuItems({
                          isStarred: conversationStarred,
                          onSelect: () => {
                            setSelectMode(true);
                            toggleSelect(conversation.thread_id);
                          },
                          onStar: () => onStarConversation?.(conversation.thread_id),
                          onRename: () => onRenameConversation?.(conversation.thread_id),
                          onDelete: () => onDeleteConversation?.(conversation.thread_id),
                        })}
                      />
                    </Box>
                  </Box>
                )}
              </Box>
            );
          })
        )}
      </Box>

      {/* Footer */}
      <Box
        sx={{
          px: 2,
          py: 1,
          borderTop: `1px solid ${isDark ? alpha(theme.palette.divider, 1) : alpha(theme.palette.text.disabled, 0.15)}`,
          flexShrink: 0,
        }}
      >
        <Typography sx={{ fontSize: 14, color: 'text.disabled', fontWeight: 500 }}>
          {filteredConversations.length} conversation{filteredConversations.length !== 1 ? 's' : ''}
        </Typography>
      </Box>
    </Box>
  );
};

export default React.memo(AllChatsView);
