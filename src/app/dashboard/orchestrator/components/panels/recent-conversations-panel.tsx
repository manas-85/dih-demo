'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  Typography,
  IconButton,
  InputBase,
  Stack,
  CircularProgress,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPencil,
  faTrash,
  faXmark,
  faMagnifyingGlass,
  faCheck,
} from '@fortawesome/pro-regular-svg-icons';
import { faClockRotateLeft } from '@fortawesome/pro-light-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ChatHistorySessionSummary } from '@/app/api/orchestrator';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RecentConversationsPanelProps {
  open: boolean;
  theme: Theme;
  sessions: ChatHistorySessionSummary[];
  activeThreadId: string | null;
  isLoading?: boolean;
  isOpeningThreadId?: string | null;
  error?: Error | null;
  onClose: () => void;
  onRefresh?: () => void;
  onDeleteSession: (threadId: string) => void;
  onRenameSession: (threadId: string, title: string) => Promise<void> | void;
  onSessionClick: (threadId: string) => void;
}

const PANEL_WIDTH = 400;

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
// Component
// ---------------------------------------------------------------------------

const RecentConversationsPanel: React.FC<RecentConversationsPanelProps> = ({
  open,
  theme,
  sessions,
  activeThreadId,
  isLoading = false,
  isOpeningThreadId = null,
  error = null,
  onClose,
  onDeleteSession,
  onRenameSession,
  onSessionClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sessions;
    const q = searchQuery.toLowerCase();
    return sessions.filter((s) => (s.title ?? '').toLowerCase().includes(q));
  }, [searchQuery, sessions]);

  const startEdit = useCallback((s: ChatHistorySessionSummary) => {
    setEditingId(s.thread_id);
    setEditValue(s.title ?? '');
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditValue('');
  }, []);

  const commitEdit = useCallback(
    async (threadId: string) => {
      const title = editValue.trim();
      if (!title || title.length > 120) {
        cancelEdit();
        return;
      }
      try {
        setSavingId(threadId);
        await onRenameSession(threadId, title);
        setEditingId(null);
        setEditValue('');
      } finally {
        setSavingId(null);
      }
    },
    [editValue, onRenameSession, cancelEdit],
  );

  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        width: open ? PANEL_WIDTH : 0,
        minWidth: open ? PANEL_WIDTH : 0,
        flexShrink: 0,
        height: '100%',
        overflow: 'hidden',
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        borderLeft: open ? `1px solid ${theme.palette.divider}` : 'none',
      }}
    >
      <Box
        sx={{
          width: PANEL_WIDTH,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: isDark
            ? alpha(theme.palette.background.paper, 0.6)
            : alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Header */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2.5, pt: 2.5, pb: 1 }}
        >
          <Stack direction="row" alignItems="center" gap={1}>
            <FontAwesomeIcon
              icon={faClockRotateLeft as IconProp}
              style={{ fontSize: 15, color: theme.palette.text.secondary }}
            />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: 16 }}>
              Recent conversations
            </Typography>
          </Stack>
          <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faXmark as IconProp} style={{ fontSize: 16 }} />
          </IconButton>
        </Stack>

        {/* Search */}
        <Box sx={{ px: 2.5, pb: 1.5, pt: 0.5 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 1.5,
              py: 0.75,
              borderRadius: 2,
              border: `1px solid ${theme.palette.divider}`,
              background: alpha(theme.palette.background.default, 0.5),
              '&:focus-within': {
                borderColor: theme.palette.primary.main,
                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.15)}`,
              },
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
          >
            <FontAwesomeIcon
              icon={faMagnifyingGlass as IconProp}
              style={{ fontSize: 13, color: theme.palette.text.disabled }}
            />
            <InputBase
              fullWidth
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{ fontSize: 13 }}
            />
          </Box>
        </Box>

        {/* Scrollable body */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            '&::-webkit-scrollbar': { width: 4 },
            '&::-webkit-scrollbar-thumb': {
              borderRadius: 2,
              background: alpha(theme.palette.text.primary, 0.1),
            },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
          }}
        >
          <Box sx={{ px: 1.5 }}>
            {isLoading && sessions.length === 0 ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
                <CircularProgress size={22} />
              </Box>
            ) : error ? (
              <Box sx={{ py: 5, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: 'error.main', fontSize: 13 }}>
                  Failed to load history
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 12 }}>
                  {error.message}
                </Typography>
              </Box>
            ) : filteredSessions.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  py: 5,
                  gap: 1.5,
                }}
              >
                <Box sx={{ fontSize: 30, opacity: 0.25, color: 'text.secondary' }}>
                  <FontAwesomeIcon icon={faClockRotateLeft as IconProp} />
                </Box>
                <Typography
                  variant="body2"
                  sx={{ color: 'text.secondary', fontWeight: 500, fontSize: 13, textAlign: 'center' }}
                >
                  {searchQuery.trim() ? 'No matching conversations' : 'No conversation history'}
                </Typography>
              </Box>
            ) : (
              <Stack gap={0.25}>
                {filteredSessions.map((session) => {
                  const isEditing = editingId === session.thread_id;
                  const isActive = activeThreadId === session.thread_id;
                  const isOpening = isOpeningThreadId === session.thread_id;
                  const displayTitle = session.title ?? 'New conversation';

                  return (
                    <Box
                      key={session.thread_id}
                      onClick={() => {
                        if (isEditing || isOpening) return;
                        onSessionClick(session.thread_id);
                      }}
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.5,
                        px: 1.5,
                        py: 1.25,
                        borderRadius: 2,
                        cursor: isEditing ? 'default' : 'pointer',
                        background: isActive
                          ? alpha(theme.palette.primary.main, 0.1)
                          : 'transparent',
                        transition: 'background 0.15s',
                        '&:hover': {
                          background: isActive
                            ? alpha(theme.palette.primary.main, 0.14)
                            : alpha(theme.palette.primary.main, 0.06),
                        },
                        '&:hover .session-actions': { opacity: 1 },
                      }}
                    >
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        {isEditing ? (
                          <InputBase
                            fullWidth
                            autoFocus
                            value={editValue}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                void commitEdit(session.thread_id);
                              } else if (e.key === 'Escape') {
                                e.preventDefault();
                                cancelEdit();
                              }
                            }}
                            inputProps={{ maxLength: 120 }}
                            sx={{
                              fontSize: 14,
                              fontWeight: 500,
                              px: 1,
                              py: 0.25,
                              borderRadius: 1,
                              border: `1px solid ${theme.palette.primary.main}`,
                              background: theme.palette.background.paper,
                            }}
                          />
                        ) : (
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: 14,
                              fontWeight: 500,
                              color: session.title ? 'text.primary' : 'text.disabled',
                              lineHeight: 1.3,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              fontStyle: session.title ? 'normal' : 'italic',
                            }}
                          >
                            {displayTitle}
                          </Typography>
                        )}
                        <Typography
                          variant="caption"
                          sx={{ fontSize: 12, color: 'text.disabled', mt: 0.25, display: 'block' }}
                        >
                          {relativeAge(session.updated_at)}
                          {session.turn_count > 0 && ` · ${session.turn_count} turn${session.turn_count === 1 ? '' : 's'}`}
                        </Typography>
                      </Box>

                      <Stack
                        direction="row"
                        gap={0.25}
                        className="session-actions"
                        sx={{
                          opacity: isEditing || isActive ? 1 : 0,
                          transition: 'opacity 0.15s',
                          flexShrink: 0,
                          pt: 0.25,
                        }}
                      >
                        {isOpening ? (
                          <Box sx={{ px: 0.75, pt: 0.5 }}>
                            <CircularProgress size={14} />
                          </Box>
                        ) : isEditing ? (
                          <>
                            <IconButton
                              size="small"
                              disabled={savingId === session.thread_id}
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                void commitEdit(session.thread_id);
                              }}
                              sx={{
                                p: 0.5,
                                color: 'success.main',
                                '&:hover': { background: alpha(theme.palette.success.main, 0.08) },
                              }}
                            >
                              {savingId === session.thread_id ? (
                                <CircularProgress size={14} />
                              ) : (
                                <FontAwesomeIcon icon={faCheck as IconProp} style={{ fontSize: 14 }} />
                              )}
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                cancelEdit();
                              }}
                              sx={{
                                p: 0.5,
                                color: 'text.secondary',
                                '&:hover': { background: alpha(theme.palette.text.primary, 0.06) },
                              }}
                            >
                              <FontAwesomeIcon icon={faXmark as IconProp} style={{ fontSize: 14 }} />
                            </IconButton>
                          </>
                        ) : (
                          <>
                            <IconButton
                              size="small"
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                startEdit(session);
                              }}
                              sx={{
                                p: 0.5,
                                color: 'text.secondary',
                                '&:hover': {
                                  color: 'info.main',
                                  background: alpha(theme.palette.primary.main, 0.08),
                                },
                              }}
                            >
                              <FontAwesomeIcon icon={faPencil as IconProp} style={{ fontSize: 14 }} />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                onDeleteSession(session.thread_id);
                              }}
                              sx={{
                                p: 0.5,
                                color: 'text.secondary',
                                '&:hover': {
                                  color: 'error.main',
                                  background: alpha(theme.palette.error.main, 0.08),
                                },
                              }}
                            >
                              <FontAwesomeIcon icon={faTrash as IconProp} style={{ fontSize: 14 }} />
                            </IconButton>
                          </>
                        )}
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Box>
        </Box>

        {/* Footer count */}
        <Box
          sx={{
            px: 2.5,
            py: 1.5,
            borderTop: `1px solid ${theme.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <Typography variant="caption" sx={{ fontSize: 12, color: 'text.disabled' }}>
            {filteredSessions.length} conversation{filteredSessions.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default React.memo(RecentConversationsPanel);
