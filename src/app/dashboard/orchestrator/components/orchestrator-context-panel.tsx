'use client';

import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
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
  faPlay,
  faXmark,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { TodoItem, TodoStatus } from '../types/orchestrator';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface OrchestratorContextPanelProps {
  /** Whether the panel is visible. */
  open: boolean;
  theme: Theme;
  /** Full list of todos from the latest `todo_update` SSE event. */
  todos: TodoItem[];
  /** Whether a chat stream is currently running. */
  isStreaming?: boolean;
  /** Confirm & run the queued plan (orchestrate Phase A). */
  onConfirmPlan?: () => void;
  /** Discard the queued plan before execution. */
  onCancelPlan?: () => void;
  /** Label for the confirm button. Default: "Confirm & Run". */
  confirmLabel?: string;
  /** Label for the cancel button. Default: "Cancel Plan". */
  cancelLabel?: string;
  /** Header title. Default: "Plan". */
  title?: string;
  /** Optional width override. Default: 22% (min 280, max 400). */
  width?: number | string;
  /**
   * Caller-provided content rendered above the live SSE todo list (e.g. a
   * step tracker supplied by a wizard). Keeps the panel generic — the
   * orchestrator component owns no domain-specific UI.
   */
  extraContent?: React.ReactNode;
  /** Optional heading shown above `extraContent`. */
  extraContentTitle?: string;
  /** Hide the "Plan" (todo list) section entirely. */
  hideTodoSection?: boolean;
  /** Drives accent color of action buttons — pink for orchestrate, blue for copilot. */
  executionMode?: import('../types/orchestrator').ExecutionMode;
  /** Callback to clear all failed steps. Button shown when provided. */
  onClearFailed?: () => void;
  /** Whether a clear-failed request is in flight — disables the button. */
  isClearingFailed?: boolean;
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
}> = ({ todo, theme, isLast }) => {
  const meta = STATUS_META[todo.status] ?? STATUS_META.pending;
  const color = meta.color(theme);
  const isActive = todo.status === 'in_progress';
  const isDone = todo.status === 'completed';
  const isCancelled = todo.status === 'cancelled';
  const isFailed = todo.status === 'failed';

  return (
    <Box sx={{ display: 'flex', gap: 1.5 }}>
      {/* Icon column + connector */}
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

      {/* Text column */}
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
};

// ---------------------------------------------------------------------------
// Empty state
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
// Main component
// ---------------------------------------------------------------------------

const OrchestratorContextPanel: React.FC<OrchestratorContextPanelProps> = ({
  open,
  theme,
  todos,
  isStreaming,
  onConfirmPlan,
  onCancelPlan,
  confirmLabel = 'Confirm & Run',
  cancelLabel = 'Cancel Plan',
  title = 'Context',
  width,
  extraContent,
  extraContentTitle,
  hideTodoSection = false,
  executionMode,
  onClearFailed,
  isClearingFailed,
}) => {
  const isDark = theme.palette.mode === 'dark';
  const accentPalette =
    executionMode === 'copilot' ? theme.palette.info : theme.palette.primary;

  // Split active (plan + currently running) from historical (terminal states).
  const { activeTodos, historyTodos, hasPending, hasInProgress } = useMemo(() => {
    const active: TodoItem[] = [];
    const history: TodoItem[] = [];
    let hasPendingFlag = false;
    let hasInProgressFlag = false;

    for (const t of todos) {
      if (t.status === 'pending' || t.status === 'in_progress') {
        active.push(t);
        if (t.status === 'pending') hasPendingFlag = true;
        if (t.status === 'in_progress') hasInProgressFlag = true;
      } else {
        history.push(t);
      }
    }
    return {
      activeTodos: active,
      historyTodos: history,
      hasPending: hasPendingFlag,
      hasInProgress: hasInProgressFlag,
    };
  }, [todos]);

  // Confirm/Cancel buttons are available only while in Phase A — at least one
  // pending item exists AND no item is currently running.
  const canConfirmOrCancel = hasPending && !hasInProgress;

  const resolvedWidth = width ?? '22%';
  const minWidth = typeof width === 'number' ? width : 280;

  return (
    <Box
      sx={{
        width: open ? resolvedWidth : 0,
        minWidth: open ? minWidth : 0,
        maxWidth: 400,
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
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: isDark
            ? alpha(theme.palette.background.paper, 0.6)
            : alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Scrollable body — title lives at the top of the scrollable area
            so the header and content read as one continuous section, matching
            the old wizard panel's single-section layout. */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            pl: 2.5,
            pr: 1,
            pt: 2,
            pb: 2,
            '&::-webkit-scrollbar': { width: 4 },
            '&::-webkit-scrollbar-thumb': {
              borderRadius: 2,
              background: alpha(theme.palette.text.primary, 0.1),
            },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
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
          {/* Caller-supplied content (e.g. wizard step tracker). Rendered above
              the live plan so that domain UI sits with its own context. */}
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

          {/* Live SSE plan / history — shown only when not suppressed. */}
          {!hideTodoSection && (
            todos.length === 0 ? (
              // Only show the default empty state when there's no extra content
              // filling the panel, otherwise it's visual noise.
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

        {/* Action footer — Confirm & Run / Cancel Plan. Shown whenever the
            backend has queued a plan awaiting confirmation, regardless of
            whether the live todo list is hidden (e.g. the wizard hides it but
            still needs the buttons visible in its stepper drawer). */}
        {canConfirmOrCancel && (onConfirmPlan || onCancelPlan) ? (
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
            {onCancelPlan && (
              <Button
                fullWidth
                size="small"
                variant="outlined"
                disableElevation
                disabled={isStreaming}
                onClick={onCancelPlan}
                startIcon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />}
                sx={{
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  borderColor: theme.palette.divider,
                  color: theme.palette.text.secondary,
                }}
              >
                {cancelLabel}
              </Button>
            )}
            {onConfirmPlan && (
              <Button
                fullWidth
                size="small"
                variant="contained"
                disableElevation
                disabled={isStreaming}
                onClick={onConfirmPlan}
                startIcon={<FontAwesomeIcon icon={faPlay} style={{ fontSize: 12 }} />}
                sx={{
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  background: accentPalette.main,
                  color: accentPalette.contrastText,
                  '&:hover': { background: accentPalette.dark },
                }}
              >
                {confirmLabel}
              </Button>
            )}
          </Box>
        ) : onClearFailed ? (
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
      </Box>
    </Box>
  );
};

export default React.memo(OrchestratorContextPanel);
