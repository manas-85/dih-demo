'use client';

import React, { useMemo } from 'react';
import { Box, Typography, alpha, type Theme } from '@mui/material';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MarkdownBody from './markdown-body';
import MarkdownDataGrid from './markdown-data-grid';
import { ChatActionProvider } from './chat-action-context';
import ThinkingIndicator from './thinking-indicator';
import ConfirmationCard from './confirmation-card';
import DisambiguationCard from './disambiguation-card';
import ProgressCard from './progress-card';
import ResultCard from './result-card';
import FormCard from './form-card';
import ErrorCard from './error-card';
import FieldInfoCard from './field-info-card';
import ToolCallCard from './tool-call-card';
import StatusIndicator from './status-indicator';
import InterruptedIndicator from './interrupted-indicator';
import DynamicComponentRenderer from './dynamic/dynamic-component-renderer';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import { faRobot } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type {
  ChatMessage,
  DisambiguationOption,
  ExecutionMode,
} from '../types/orchestrator';
import { useTypewriter } from '../hooks/use-typewriter';

/**
 * Module: AssistantBubble
 *
 * Renders a single assistant chat message in the orchestrator conversation.
 * Composes multiple card types (progress, thinking, confirmation, form, error,
 * disambiguation, tool-call debug) with interleaved markdown + dynamic
 * component blocks streamed via SSE. Wraps everything in a `ChatActionProvider`
 * so nested dynamic components (DataGrids, TreeDataGrids) can send values back
 * to the chat input and read the current execution mode for theming.
 */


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

/** Props for the AssistantBubble component. */
interface AssistantBubbleProps {
  /** The chat message object containing content, blocks, metadata, and card payloads. */
  message: ChatMessage;
  /** MUI theme instance — passed explicitly to avoid repeated `useTheme()` in children. */
  theme: Theme;
  /** Called when the user accepts a confirmation card. */
  onConfirm: () => void;
  /** Called when the user declines a confirmation card. */
  onDecline: () => void;
  /** Called when the user picks a disambiguation option. */
  onDisambiguationSelect: (option: DisambiguationOption) => void;
  /** Called when the user submits a form card or inline form. */
  onFormSubmit: (text: string) => void;
  /** Sets the chat input value (used by DataGrid cell clicks). */
  onSetInputValue?: (text: string) => void;
  /** Retry callback shown on error cards. */
  onRetry?: () => void;
  /** Whether the confirmation card is still interactive (not yet answered). */
  isConfirmationActive: boolean;
  /** Whether the disambiguation card is still interactive. */
  isDisambiguationActive: boolean;
  /** Optional content rendered inside the response bubble card, after text and before thinking. */
  inlineExtra?: React.ReactNode;
  /** Drives the avatar bubble color/icon — pink for orchestrate, blue for copilot. */
  executionMode?: ExecutionMode;
}

/**
 * Renders a full assistant message bubble: avatar, response card (markdown +
 * dynamic component blocks), thinking indicator, tool-call debug cards, and
 * interactive cards (confirmation, form, disambiguation, error, result).
 */
const AssistantBubble: React.FC<AssistantBubbleProps> = ({
  message,
  theme,
  onConfirm,
  onDecline,
  onDisambiguationSelect,
  onFormSubmit,
  onSetInputValue,
  onRetry,
  isConfirmationActive,
  isDisambiguationActive,
  inlineExtra,
  executionMode,
}) => {
  const isOrchestrate = executionMode !== 'copilot';
  const avatarPalette = isOrchestrate
    ? theme.palette.primary
    : theme.palette.info;
  const isInterrupted = !!message.interrupted;
  const hasContent = message.content.length > 0;
  const hasBlocks = !!message.blocks && message.blocks.length > 0;
  const hasThinking = !!message.thinking;
  // Thinking is "live" only while streaming AND no text content has arrived yet.
  // Once interrupted, nothing should render as "live" anymore.
  const isThinkingLive = message.isStreaming && !isInterrupted && hasThinking && !hasContent;
  const hasConfirmation = !!message.confirmation;
  const hasDisambiguation = !!message.disambiguation;
  const hasProgress = !!message.progress;
  const hasResultCard = !!message.resultCard;
  const hasFormData = !!message.formData;
  const hasFieldInfo = !!message.fieldInfo;
  const hasError = !!message.error;
  const hasToolCalls = !!message.toolCalls && message.toolCalls.length > 0;
  // Suppress the "calling tool / executing tool" status spinner once the user
  // has interrupted — those indicators describe an active backend operation
  // that no longer applies after Stop.
  const hasStatus = message.isStreaming && !isInterrupted && !!message.status;
  // The streaming cursor (blinking caret in the markdown body) is purely
  // cosmetic; freeze it on interrupt so the partial text reads as "final".
  const showStreamingCursor = message.isStreaming && !isInterrupted;
  const { blocks: revealedBlocks, isTyping } = useTypewriter(message.blocks, !!showStreamingCursor);
  const hasRevealedBlocks = !!revealedBlocks && revealedBlocks.length > 0;
  const lastRevealedIsMarkdown =
    hasRevealedBlocks && revealedBlocks![revealedBlocks!.length - 1]!.type === 'markdown';

  const canSeeToolDetails = true;

  const markdownComponents = useMemo(
    () => ({
      table: (props: React.HTMLAttributes<HTMLTableElement>) => (
        <MarkdownDataGrid {...props} />
      ),
    }),
    [],
  );

  const chatActionValue = useMemo(
    () => ({ sendQuery: onFormSubmit, setInputValue: onSetInputValue, executionMode }),
    [onFormSubmit, onSetInputValue, executionMode],
  );

  return (
    <ChatActionProvider value={chatActionValue}>
      <Box sx={{ display: 'flex', mb: 2.5, gap: 1.25 }}>
        {/* Avatar — switches color (and icon) with the execution mode. */}
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            flexShrink: 0,
            mt: 0.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 0,
            // background: alpha(avatarPalette.main, 0.2),
            color: theme.palette.mode === 'dark' ? '#fff' : avatarPalette.main,
            transition: 'background 0.2s ease, color 0.2s ease',
            '@keyframes spin360': {
              '0%': { transform: 'rotate(0deg)' },
              '100%': { transform: 'rotate(360deg)' },
            },
            '& > svg': {
              display: 'block',
              width: 24,
              height: 24,
            },
          }}
        >
          <FontAwesomeIcon
            icon={(isOrchestrate ? faConnectdevelop : faRobot) as IconProp}
            style={{
              fontSize: 24,
              animation: isOrchestrate ? 'spin360 5s linear infinite' : undefined,
            }}
          />
        </Box>

        <Box sx={{ maxWidth: '85%', minWidth: 0, flex: 1 }}>
        {/* Progress card first */}
        {hasProgress && (
          <ProgressCard
            progress={message.progress!}
            theme={theme}
            executionMode={executionMode}
          />
        )}

        {/* Response bubble — thinking + text + tool calls all inside */}
        {(hasContent || hasBlocks || hasToolCalls || hasThinking) && (
          <Box
            sx={{
              mt: hasProgress ? 1.5 : 0,
              borderRadius: '4px 16px 16px 16px',
              background: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
              overflow: 'hidden',
            }}
          >
            {/* Text + dynamic component blocks (interleaved) — primary
                rendering path while a stream is active. Falls back to flat
                content for legacy messages without blocks. */}
            {hasBlocks ? (
              <Box sx={{ px: 2, py: 1.25, color: theme.palette.text.primary }}>
                {revealedBlocks!.map((b) =>
                  b.type === 'markdown' ? (
                    <MarkdownBody key={b.id}>
                      <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{b.text}</Markdown>
                    </MarkdownBody>
                  ) : (
                    <DynamicComponentRenderer
                      key={b.id}
                      name={b.name}
                      props={b.props}
                      blockId={b.id}
                      animate={!!showStreamingCursor || isTyping}
                    />
                  ),
                )}
                {(showStreamingCursor || isTyping) && !hasThinking && lastRevealedIsMarkdown && (
                  <StreamingCursor color={theme.palette.primary.main} />
                )}
              </Box>
            ) : hasContent ? (
              <Box sx={{ px: 2, py: 1.25, color: theme.palette.text.primary }}>
                <MarkdownBody>
                  <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{message.content}</Markdown>
                </MarkdownBody>
                {(showStreamingCursor || isTyping) && !hasThinking && (
                  <StreamingCursor color={theme.palette.primary.main} />
                )}
              </Box>
            ) : null}

            {/* Inline extra (e.g. action buttons injected by parent) */}
            {inlineExtra}

            {/* Thinking (collapsible, under text) — tool results nested inside */}
            {hasThinking && (
              <ThinkingIndicator
                content={message.thinking!}
                theme={theme}
                isLive={isThinkingLive}
                executionMode={executionMode}
              >
                {hasToolCalls && !isThinkingLive && canSeeToolDetails && (
                  <ToolCallCard
                    toolCalls={message.toolCalls!}
                    toolResults={message.toolResults || []}
                    theme={theme}
                    executionMode={executionMode}
                  />
                )}
              </ThinkingIndicator>
            )}

            {/* Tool calls without thinking — standalone fallback */}
            {hasToolCalls && !hasThinking && !isThinkingLive && canSeeToolDetails && (
              <ToolCallCard
                toolCalls={message.toolCalls!}
                toolResults={message.toolResults || []}
                theme={theme}
                executionMode={executionMode}
              />
            )}
          </Box>
        )}

        {/* Field info table (API-driven) */}
        {hasFieldInfo && (
          <FieldInfoCard module={message.fieldInfo!.module} theme={theme} />
        )}

        {/* Schema-aware form */}
        {hasFormData && (
          <FormCard formData={message.formData!} theme={theme} onSubmit={onFormSubmit} />
        )}

        {/* Status indicator (agent state) */}
        {hasStatus && (
          <Box sx={{ mt: hasContent || hasProgress || hasToolCalls ? 1 : 0 }}>
            <StatusIndicator
              status={message.status!}
              theme={theme}
              executionMode={executionMode}
            />
          </Box>
        )}

        {/* Initial loading state — suppressed once interrupted so the user
            doesn't see "Processing..." linger after they hit Stop. */}
        {!hasContent && !hasThinking && !hasStatus && !hasProgress && !hasToolCalls && message.isStreaming && !isInterrupted && (
          <Box sx={{ mt: 0.25 }}>
            <ThinkingIndicator
              content="Processing..."
              theme={theme}
              isLive
              executionMode={executionMode}
            />
          </Box>
        )}

        {/* Interrupted indicator — calm, low-emphasis line shown when the user
            stopped the response (Esc / Stop button) or the connection dropped.
            Distinct from the red ErrorCard: cancellation is a user action,
            not a failure. Sits beneath the partial response so the user still
            sees what was streamed up to the point of interruption. */}
        {isInterrupted && !hasError && (
          <InterruptedIndicator theme={theme} />
        )}

        {/* Error card */}
        {hasError && (
          <ErrorCard error={message.error!} theme={theme} onRetry={onRetry} />
        )}

        {/* Confirmation card */}
        {hasConfirmation && (
          <ConfirmationCard
            confirmation={message.confirmation!}
            onConfirm={onConfirm}
            onDecline={onDecline}
            isActive={isConfirmationActive}
            theme={theme}
            expiresAt={message.confirmationExpiresAt}
            executionMode={executionMode}
          />
        )}

        {/* Result card */}
        {hasResultCard && (
          <ResultCard resultCard={message.resultCard!} theme={theme} />
        )}

        {/* Disambiguation card */}
        {hasDisambiguation && (
          <DisambiguationCard
            disambiguation={message.disambiguation!}
            onSelect={onDisambiguationSelect}
            isActive={isDisambiguationActive}
            theme={theme}
            executionMode={executionMode}
          />
        )}

        {/* Metadata (token usage) — hidden for now */}
        {/* {!message.isStreaming && message.metadata && (
          <Typography
            variant="caption"
            sx={{
              mt: 0.75,
              display: 'block',
              color: alpha(theme.palette.text.secondary, 0.5),
              fontStyle: 'italic',
            }}
          >
            Tokens: {message.metadata.input_tokens.toLocaleString()} In · {message.metadata.output_tokens.toLocaleString()} Out · {message.metadata.total_tokens.toLocaleString()} Total
          </Typography>
        )} */}
      </Box>
      </Box>
    </ChatActionProvider>
  );
};

export default React.memo(AssistantBubble);
