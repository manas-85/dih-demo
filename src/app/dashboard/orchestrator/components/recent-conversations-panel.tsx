'use client';

import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  IconButton,
  InputBase,
  Stack,
  Chip,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPencil,
  faTrash,
  faXmark,
  faMagnifyingGlass,
  faEllipsis,
} from '@fortawesome/pro-regular-svg-icons';
import { faClockRotateLeft } from '@fortawesome/pro-light-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface HistorySession {
  id: string;
  title: string;
  age: string;
}

interface RecentConversationsPanelProps {
  open: boolean;
  theme: Theme;
  historySessions: HistorySession[];
  onClose: () => void;
  onDeleteSession: (id: string) => void;
  onSessionClick: (sessionId: string) => void;
}

// ---------------------------------------------------------------------------
// Static data
// ---------------------------------------------------------------------------

const FILTERS = ['All', 'Tickets', 'Assets', 'Locations'] as const;

type FilterType = (typeof FILTERS)[number];

/** Keywords per filter to match against session titles. */
const FILTER_KEYWORDS: Record<FilterType, string[]> = {
  All: [],
  Tickets: ['ticket', 'emergency'],
  Assets: ['asset', 'create', 'field', 'digital media'],
  Locations: ['location', 'browse', 'anaheim', 'distribution'],

};

interface ActivityCard {
  id: string;
  status: string;
  statusColor: string;
  title: string;
  description: string;
}

const ACTIVITY_CARDS: ActivityCard[] = [
  {
    id: 'a1',
    status: 'Processing',
    statusColor: '#22C55E',
    title: 'Ticket resolution pipeline',
    description: 'Auto-routing 3 new emergency tickets to field technicians.',
  },
  {
    id: 'a2',
    status: 'Analyzing',
    statusColor: '#8B5CF6',
    title: 'Cross-referencing asset records',
    description: 'Finding duplicate entries across 12 warehouse locations.',
  },
  {
    id: 'a3',
    status: 'Ready to review',
    statusColor: '#F59E0B',
    title: 'Generated maintenance schedule Q2',
    description: 'Extracted overdue tasks and proposed new rotation plan.',
  },
];

const PANEL_WIDTH = 400;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const RecentConversationsPanel: React.FC<RecentConversationsPanelProps> = ({
  open,
  theme,
  historySessions,
  onClose,
  onDeleteSession,
  onSessionClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');

  const filteredSessions = useMemo(() => {
    let result = historySessions;

    // Keyword filter
    if (activeFilter !== 'All') {
      const keywords = FILTER_KEYWORDS[activeFilter];
      result = result.filter((s) => {
        const t = s.title.toLowerCase();
        return keywords.some((k) => t.includes(k));
      });
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((s) => s.title.toLowerCase().includes(q));
    }

    return result;
  }, [searchQuery, activeFilter, historySessions]);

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

        {/* Filters */}
        <Stack direction="row" gap={0.75} sx={{ px: 2.5, pb: 1.5, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => {
            const isActive = activeFilter === f;
            return (
              <Chip
                key={f}
                label={f}
                size="small"
                onClick={() => setActiveFilter(f)}
                sx={{
                  height: 28,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: '1px solid',
                  borderColor: isActive ? 'primary.main' : 'divider',
                  background: isActive
                    ? alpha(theme.palette.primary.main, 0.12)
                    : 'transparent',
                  color: isActive ? 'primary.main' : 'text.secondary',
                  '&:hover': {
                    background: isActive
                      ? alpha(theme.palette.primary.main, 0.18)
                      : alpha(theme.palette.text.primary, 0.04),
                  },
                }}
              />
            );
          })}
        </Stack>

        {/* Search */}
        <Box sx={{ px: 2.5, pb: 1.5 }}>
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
          {/* Session list */}
          <Box sx={{ px: 1.5 }}>
            {filteredSessions.length === 0 ? (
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
                  {searchQuery.trim() || activeFilter !== 'All'
                    ? 'No matching conversations'
                    : 'No conversation history'}
                </Typography>
              </Box>
            ) : (
              <Stack gap={0.25}>
                {filteredSessions.map((session, index) => (
                  <Box
                    key={session.id}
                    onClick={() => onSessionClick(session.id)}
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1.5,
                      px: 1.5,
                      py: 1.25,
                      borderRadius: 2,
                      cursor: 'pointer',
                      transition: 'background 0.15s',
                      '&:hover': {
                        background: alpha(theme.palette.primary.main, 0.06),
                      },
                      '&:hover .session-actions': { opacity: 1 },
                    }}
                  >
                    {/* Number */}
                    {/* <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: 'text.disabled',
                        minWidth: 18,
                        pt: 0.25,
                      }}
                    >
                      {index + 1}.
                    </Typography> */}

                    {/* Content */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: 14,
                          fontWeight: 500,
                          color: 'text.primary',
                          lineHeight: 1,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {session.title}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ fontSize: 12, color: 'text.disabled', mt: 0.25, display: 'block' }}
                      >
                        {session.age} ago
                      </Typography>
                    </Box>

                    {/* Actions */}
                    <Stack
                      direction="row"
                      gap={0.25}
                      className="session-actions"
                      sx={{ opacity: 0, transition: 'opacity 0.15s', flexShrink: 0, pt: 0.25 }}
                    >
                      <IconButton
                        size="small"
                        onClick={(e: React.MouseEvent) => e.stopPropagation()}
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
                          onDeleteSession(session.id);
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
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>

          {/* Activity cards */}
          {/* <Box sx={{ px: 2.5, pt: 2, pb: 2 }}>
            <Typography
              variant="caption"
              sx={{
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: 0.8,
                color: 'text.disabled',
                mb: 1.25,
                display: 'block',
              }}
            >
              Activity
            </Typography>
            <Stack gap={1.25}>
              {ACTIVITY_CARDS.map((card) => (
                <Box
                  key={card.id}
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    border: `1px solid ${theme.palette.divider}`,
                    background: isDark
                      ? alpha(theme.palette.background.default, 0.4)
                      : theme.palette.background.paper,
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      borderColor: alpha(card.statusColor, 0.4),
                      boxShadow: `0 0 0 1px ${alpha(card.statusColor, 0.08)}`,
                    },
                  }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Chip
                      label={card.status}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: 12,
                        fontWeight: 700,
                        background: alpha(card.statusColor, 0.15),
                        color: card.statusColor,
                        borderRadius: 1,
                      }}
                    />
                    <IconButton
                      size="small"
                      sx={{ p: 0.25, color: 'text.disabled', '&:hover': { color: 'text.secondary' } }}
                    >
                      <FontAwesomeIcon icon={faEllipsis as IconProp} style={{ fontSize: 14 }} />
                    </IconButton>
                  </Stack>
                  <Typography
                    variant="body2"
                    sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary', mb: 0.5 }}
                  >
                    {card.title}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.5 }}
                  >
                    {card.description}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box> */}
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
