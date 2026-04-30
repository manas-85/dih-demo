'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  Button,
  Stack,
  Collapse,
  CircularProgress,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGear,
  faCircleExclamation,
  faCircleCheck,
  faChevronDown,
  faBrain,
  faSpinner,
} from '@fortawesome/pro-regular-svg-icons';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { RenderedMsg } from '../hooks/use-wizard-stream';
import { SafeHtml } from '@/components/safe-html';

// ---------------------------------------------------------------------------
// StreamingCursor — identical to Orchestrator's assistant-bubble.tsx
// ---------------------------------------------------------------------------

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
// ThinkingIndicator — identical to Orchestrator's thinking-indicator.tsx
// ---------------------------------------------------------------------------

const ThinkingIndicator: React.FC<{
  content: string;
  theme: Theme;
  isLive?: boolean;
}> = ({ content, theme, isLive }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Box>
      <Box
        onClick={() => setExpanded((p) => !p)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          cursor: 'pointer',
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          '&:hover': { background: alpha(theme.palette.action.hover, 0.04) },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isLive ? (
            <CircularProgress
              size={12}
              thickness={5}
              sx={{ color: theme.palette.text.secondary }}
            />
          ) : (
            <FontAwesomeIcon
              icon={faBrain as IconProp}
              style={{ fontSize: 14, color: theme.palette.text.secondary }}
            />
          )}
          <Typography
            variant="body2"
            sx={{ fontSize: 14, fontWeight: 600, color: 'text.secondary' }}
          >
            {isLive ? 'Thinking\u2026' : 'Thought process'}
          </Typography>
        </Box>
        <FontAwesomeIcon
          icon={faChevronDown as IconProp}
          style={{
            fontSize: 12,
            color: theme.palette.text.disabled,
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </Box>

      <Collapse in={expanded}>
        <Box
          sx={{
            mx: 2,
            my: 1.5,
            p: 1.5,
            borderRadius: 1.5,
            background: alpha(theme.palette.text.primary, 0.03),
            border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontSize: 14,
              color: 'text.secondary',
              whiteSpace: 'pre-wrap',
              lineHeight: 1.6,
            }}
          >
            {content}
          </Typography>
        </Box>
      </Collapse>
    </Box>
  );
};

// ---------------------------------------------------------------------------
// StatusIndicator — identical to Orchestrator's status-indicator.tsx
// ---------------------------------------------------------------------------

const StatusIndicator: React.FC<{ label: string; theme: Theme }> = ({
  label,
  theme,
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
    <CircularProgress
      size={14}
      thickness={5}
      sx={{ color: theme.palette.primary.main }}
    />
    <Typography
      variant="body2"
      sx={{ fontSize: 14, color: 'text.secondary', fontStyle: 'italic' }}
    >
      {label}&hellip;
    </Typography>
  </Box>
);

// ---------------------------------------------------------------------------
// FieldChipsAccordion — collapsible field chips display
// ---------------------------------------------------------------------------

const FieldChipsAccordion: React.FC<{
  selectedFields: string[];
  availableFields: string[];
  theme: Theme;
}> = ({ selectedFields, availableFields, theme }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Box>
      <Box
        onClick={() => setExpanded((p) => !p)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          cursor: 'pointer',
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          '&:hover': { background: alpha(theme.palette.action.hover, 0.04) },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FontAwesomeIcon
            icon={faGear as IconProp}
            style={{ fontSize: 14, color: theme.palette.primary.main }}
          />
          <Typography
            variant="body2"
            sx={{ fontSize: 14, fontWeight: 600, color: 'primary.main' }}
          >
            Updated fields ({selectedFields.length})
          </Typography>
        </Box>
        <FontAwesomeIcon
          icon={faChevronDown as IconProp}
          style={{
            fontSize: 12,
            color: theme.palette.text.disabled,
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </Box>

      <Collapse in={expanded}>
        <Box
          sx={{
            mx: 2,
            my: 1.5,
            p: 1.5,
            borderRadius: 1.5,
            background: alpha(theme.palette.text.primary, 0.03),
            border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          }}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {selectedFields.map((f) => (
              <Chip
                key={f}
                label={f}
                size="small"
                sx={{
                  height: 26,
                  fontSize: 12,
                  fontWeight: 500,
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: theme.palette.primary.main,
                  background: alpha(theme.palette.primary.main, 0.06),
                }}
              />
            ))}
          </Box>
          {availableFields.length > 0 && (
            <>
              <Typography
                sx={{ mt: 1.5, fontSize: 14, color: 'text.secondary', fontWeight: 500 }}
              >
                Available but not selected:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}>
                {availableFields.map((f) => (
                  <Chip
                    key={f}
                    label={f}
                    size="small"
                    variant="outlined"
                    sx={{
                      height: 26,
                      fontSize: 12,
                      fontWeight: 500,
                      borderColor: theme.palette.divider,
                      color: theme.palette.text.secondary,
                    }}
                  />
                ))}
              </Box>
            </>
          )}
        </Box>
      </Collapse>
    </Box>
  );
};

// ---------------------------------------------------------------------------
// ToolCallRow — matches Orchestrator's tool-call-card.tsx inline style
// ---------------------------------------------------------------------------

const ToolCallRow: React.FC<{
  name: string;
  text: string;
  isDone: boolean;
  theme: Theme;
}> = ({ name, text, isDone, theme }) => (
  <Box
    sx={{
      px: 2,
      py: 0.75,
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      borderTop: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
    }}
  >
    {isDone ? (
      <FontAwesomeIcon
        icon={faCircleCheck as IconProp}
        style={{ fontSize: 12, color: theme.palette.success.main }}
      />
    ) : (
      <CircularProgress size={12} thickness={5} sx={{ color: theme.palette.primary.main }} />
    )}
    <Chip
      size="small"
      label={name}
      sx={{
        height: 22,
        fontSize: 12,
        fontWeight: 600,
        background: alpha(theme.palette.primary.main, 0.1),
        color: theme.palette.primary.main,
      }}
    />
    <Typography sx={{ fontSize: 14, color: 'text.secondary', fontStyle: 'italic', flex: 1 }}>
      {text}
    </Typography>
  </Box>
);

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface WizardChatMessageProps {
  msg: RenderedMsg;
  theme: Theme;
  onActionChoice?: (value: string, label: string) => void;
}

const WizardChatMessage: React.FC<WizardChatMessageProps> = ({ msg, theme, onActionChoice }) => {
  // ---- Action buttons (card-style, matches confirmation card buttons) ----
  if (msg.type === 'action_buttons' && msg.actions) {
    return (
      <Box sx={{ pl: 5.5, mb: 2.5 }}>
        <Box
          sx={{
            mt: 1,
            borderRadius: 2.5,
            border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
            overflow: 'hidden',
            background: theme.palette.background.paper,
            maxWidth: '90%',
          }}
        >
          <Box sx={{ px: 2, py: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {msg.actions.map((action, idx) => (
              <Button
                key={action.value}
                size="small"
                variant={idx === 0 ? 'contained' : 'outlined'}
                disableElevation
                disabled={msg.actionsDisabled}
                onClick={() => onActionChoice?.(action.value, action.label)}
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  px: 2,
                  ...(idx > 0 && {
                    borderColor: theme.palette.divider,
                    color: theme.palette.text.secondary,
                  }),
                }}
              >
                {action.label}
              </Button>
            ))}
          </Box>
        </Box>
      </Box>
    );
  }

  // ---- User bubble ----
  if (msg.type === 'user') {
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
          {msg.text}
        </Box>
      </Box>
    );
  }

  // ---- Assistant bubble (single container — thinking + text + tool calls) ----
  if (msg.type === 'assistant') {
    const hasContent = !!msg.text && msg.text.length > 0;
    const hasThinking = !!msg.thinking;
    const hasToolCalls = !!msg.toolCalls && msg.toolCalls.length > 0;
    const hasStatus = !!msg.statusLabel;
    const hasActions = !!msg.actions && msg.actions.length > 0;
    const isThinkingLive = msg.isThinkingLive && !hasContent;
    const hasBubbleContent = hasContent || hasToolCalls || hasThinking || hasActions;
    const hasAnything = hasBubbleContent || hasStatus || msg.isStreaming;

    // Don't render empty assistant messages (orphan avatars)
    if (!hasAnything) return null;

    return (
      <Box sx={{ display: 'flex', mb: 2.5, gap: 1.25 }}>
        {/* Avatar */}
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            flexShrink: 0,
            mt: 0.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: alpha(theme.palette.primary.main, 0.2),
            color: theme.palette.mode === 'dark' ? '#fff' : theme.palette.primary.main,
          }}
        >
          <FontAwesomeIcon
            icon={faConnectdevelop as IconProp}
            spin
            style={{ fontSize: 18, animationDuration: '5s' }}
          />
        </Box>

        <Box sx={{ maxWidth: '85%', minWidth: 0, flex: 1 }}>
          {/* Response bubble */}
          {hasBubbleContent && (
            <Box
              sx={{
                borderRadius: '4px 16px 16px 16px',
                background: theme.palette.background.paper,
                border: `1px solid ${theme.palette.divider}`,
                overflow: 'hidden',
              }}
            >
              {/* Text content */}
              {hasContent && (
                <Box
                  sx={{
                    px: 2,
                    py: 1.25,
                    fontSize: 14,
                    lineHeight: 1.7,
                    color: theme.palette.text.primary,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {msg.text}
                  {msg.isStreaming && (
                    <StreamingCursor color={theme.palette.primary.main} />
                  )}
                </Box>
              )}

              {/* Embedded action buttons (above thinking) */}
              {msg.actions && msg.actions.length > 0 && (
                <Box sx={{ px: 2, py: 1.25, borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {msg.actions.map((action, idx) => (
                    <Button
                      key={action.value}
                      size="small"
                      variant={idx === 0 ? 'contained' : 'outlined'}
                      disableElevation
                      disabled={msg.actionsDisabled}
                      onClick={() => onActionChoice?.(action.value, action.label)}
                      sx={{
                        fontSize: 14,
                        fontWeight: 600,
                        textTransform: 'none',
                        borderRadius: 1.5,
                        px: 2,
                        ...(idx > 0 && {
                          borderColor: theme.palette.divider,
                          color: theme.palette.text.secondary,
                        }),
                      }}
                    >
                      {action.label}
                    </Button>
                  ))}
                </Box>
              )}

              {/* Field chips accordion */}
              {msg.fieldChips && (
                <FieldChipsAccordion
                  selectedFields={msg.fieldChips.selectedFields}
                  availableFields={msg.fieldChips.availableFields}
                  theme={theme}
                />
              )}

              {/* Thinking (collapsible) */}
              {hasThinking && (
                <ThinkingIndicator
                  content={msg.thinking!}
                  theme={theme}
                  isLive={isThinkingLive}
                />
              )}

              {/* Tool calls (under thinking) */}
              {hasToolCalls &&
                !isThinkingLive &&
                msg.toolCalls!.map((tc, i) => (
                  <ToolCallRow
                    key={`${tc.name}-${i}`}
                    name={tc.name}
                    text={tc.text}
                    isDone={tc.isDone}
                    theme={theme}
                  />
                ))}
            </Box>
          )}

          {/* Status indicator or initial loading state */}
          {!hasBubbleContent && (hasStatus || msg.isStreaming) && (
            <StatusIndicator
              label={msg.statusLabel ?? 'Processing'}
              theme={theme}
            />
          )}
        </Box>
      </Box>
    );
  }

  // ---- Confirmation card ----
  if (msg.type === 'confirmation') {
    return (
      <Box sx={{ pl: 5.5, mb: 2.5 }}>
        <Box
          sx={{
            mt: 1.5,
            borderRadius: 2.5,
            border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
            overflow: 'hidden',
            background: theme.palette.background.paper,
            maxWidth: '90%',
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 1.25,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                fontSize: 14,
              }}
            >
              {msg.title}
            </Typography>
            <Chip
              size="small"
              label={msg.confirmed ? 'Confirmed' : 'Awaiting confirmation'}
              sx={{
                height: 22,
                fontSize: 12,
                fontWeight: 600,
                background: msg.confirmed
                  ? alpha(theme.palette.success.main, 0.1)
                  : alpha(theme.palette.warning.main, 0.1),
                color: msg.confirmed
                  ? theme.palette.success.main
                  : theme.palette.warning.main,
              }}
            />
          </Box>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography
              component="div"
              sx={{
                fontSize: 14,
                color: 'text.secondary',
                lineHeight: 1.6,
                '& b': { color: theme.palette.text.primary, fontWeight: 600 },
              }}
            >
              <SafeHtml html={msg.detail ?? ''} />
            </Typography>
          </Box>
          {!msg.confirmed && msg.actions && msg.actions.length > 0 ? (
            <Box sx={{ px: 2, pb: 1.25, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {msg.actions.map((action, idx) => (
                <Button
                  key={action.value}
                  size="small"
                  variant={idx === 0 ? 'contained' : 'outlined'}
                  disableElevation
                  disabled={msg.actionsDisabled}
                  onClick={() => onActionChoice?.(action.value, action.label)}
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    textTransform: 'none',
                    borderRadius: 1.5,
                    px: 2,
                    ...(idx > 0 && {
                      borderColor: theme.palette.divider,
                      color: theme.palette.text.secondary,
                    }),
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </Box>
          ) : !msg.confirmed ? (
            <Box sx={{ px: 2, pb: 1.25, display: 'flex', gap: 1 }}>
              <Button size="small" variant="contained" disableElevation sx={{ fontSize: 14, fontWeight: 600, textTransform: 'none', borderRadius: 1.5, px: 2 }}>
                Confirm
              </Button>
              <Button size="small" variant="outlined" sx={{ fontSize: 14, fontWeight: 600, textTransform: 'none', borderRadius: 1.5, px: 2, borderColor: theme.palette.divider, color: theme.palette.text.secondary }}>
                Decline
              </Button>
            </Box>
          ) : null}
        </Box>
      </Box>
    );
  }

  // ---- Result card (success — ticket type created) ----
  if (msg.type === 'result_card') {
    return (
      <Box sx={{ pl: 5.5, mb: 2.5 }}>
        <Box
          sx={{
            mt: 1.5,
            borderRadius: 2.5,
            border: `1px solid ${alpha(theme.palette.success.main, 0.3)}`,
            background: alpha(theme.palette.success.main, 0.04),
            overflow: 'hidden',
            maxWidth: '90%',
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 1.25,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${alpha(theme.palette.success.main, 0.15)}`,
            }}
          >
            <Typography
              variant="caption"
              sx={{ fontWeight: 700, color: 'text.primary', fontSize: 14 }}
            >
              {msg.title}
            </Typography>
            <Chip
              size="small"
              icon={
                <FontAwesomeIcon
                  icon={faCircleCheck as IconProp}
                  style={{ fontSize: 12 }}
                />
              }
              label="Created"
              sx={{
                height: 22,
                fontSize: 12,
                fontWeight: 600,
                background: alpha(theme.palette.success.main, 0.1),
                color: theme.palette.success.main,
                '& .MuiChip-icon': { color: theme.palette.success.main },
              }}
            />
          </Box>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography
              component="div"
              sx={{
                fontSize: 14,
                color: 'text.secondary',
                lineHeight: 1.6,
                '& b': { color: theme.palette.text.primary, fontWeight: 600 },
              }}
            >
              <SafeHtml html={msg.detail ?? ''} />
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  // ---- Error card ----
  if (msg.type === 'error') {
    return (
      <Box sx={{ pl: 5.5, mb: 2.5 }}>
        <Box
          sx={{
            mt: 1.5,
            borderRadius: 2.5,
            border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
            background: alpha(theme.palette.error.main, 0.04),
            overflow: 'hidden',
            maxWidth: '90%',
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 1.25,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              borderBottom: `1px solid ${alpha(theme.palette.error.main, 0.15)}`,
            }}
          >
            <FontAwesomeIcon
              icon={faCircleExclamation as IconProp}
              style={{ fontSize: 14, color: theme.palette.error.main }}
            />
            <Typography
              variant="caption"
              sx={{ fontWeight: 700, color: 'error.main', fontSize: 14 }}
            >
              {msg.title}
            </Typography>
          </Box>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography
              component="div"
              sx={{
                fontSize: 14,
                color: 'text.secondary',
                lineHeight: 1.6,
                '& b': { color: theme.palette.text.primary, fontWeight: 600 },
              }}
            >
              <SafeHtml html={msg.detail ?? ''} />
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  return null;
};

export default React.memo(WizardChatMessage);
