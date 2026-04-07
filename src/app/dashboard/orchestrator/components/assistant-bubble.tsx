'use client';

import React from 'react';
import { Box, alpha, type Theme } from '@mui/material';
import ThinkingIndicator from './thinking-indicator';
import ConfirmationCard from './confirmation-card';
import DisambiguationCard from './disambiguation-card';
import ProgressCard from './progress-card';
import ResultCard from './result-card';
import DataTableCard from './data-table-card';
import FormCard from './form-card';
import ErrorCard from './error-card';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ChatMessage, DisambiguationOption } from '../types/orchestrator';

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

interface AssistantBubbleProps {
  message: ChatMessage;
  theme: Theme;
  onConfirm: () => void;
  onDecline: () => void;
  onDisambiguationSelect: (option: DisambiguationOption) => void;
  onFormSubmit: (text: string) => void;
  onRetry?: () => void;
  isConfirmationActive: boolean;
  isDisambiguationActive: boolean;
}

const AssistantBubble: React.FC<AssistantBubbleProps> = ({
  message,
  theme,
  onConfirm,
  onDecline,
  onDisambiguationSelect,
  onFormSubmit,
  onRetry,
  isConfirmationActive,
  isDisambiguationActive,
}) => {
  const hasContent = message.content.length > 0;
  const hasThinking = message.isStreaming && !!message.thinking;
  const hasConfirmation = !!message.confirmation;
  const hasDisambiguation = !!message.disambiguation;
  const hasProgress = !!message.progress;
  const hasResultCard = !!message.resultCard;
  const hasTableData = !!message.tableData && message.tableData.length > 0;
  const hasFormData = !!message.formData;
  const hasError = !!message.error;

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
          color: '#fff',
          // '@keyframes spin360': {
          //   '0%': { transform: 'rotate(0deg)' },
          //   '100%': { transform: 'rotate(360deg)' },
          // },
        }}
      >
        <FontAwesomeIcon
          icon={faConnectdevelop as IconProp}
          style={{ fontSize: 18, animation: 'spin360 5s linear infinite' }}
        />
      </Box>

      <Box sx={{ maxWidth: '85%', minWidth: 0, flex: 1 }}>
        {/* Progress card first */}
        {hasProgress && (
          <ProgressCard progress={message.progress!} theme={theme} />
        )}

        {/* Text content */}
        {hasContent && (
          <Box
            sx={{
              mt: hasProgress || hasTableData ? 1.5 : 0,
              px: 2,
              py: 1.25,
              borderRadius: '4px 16px 16px 16px',
              background: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
              fontSize: 14,
              lineHeight: 1.7,
              color: theme.palette.text.primary,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {message.content}
            {message.isStreaming && !message.thinking && (
              <StreamingCursor color={theme.palette.primary.main} />
            )}
          </Box>
        )}

        {/* Data tables */}
        {hasTableData &&
          message.tableData!.map((td, i) => (
            <DataTableCard key={i} tableData={td} theme={theme} />
          ))}

        {/* Schema-aware form */}
        {hasFormData && (
          <FormCard formData={message.formData!} theme={theme} onSubmit={onFormSubmit} />
        )}

        {/* Thinking indicator */}
        {hasThinking && (
          <Box sx={{ mt: hasContent || hasProgress ? 1 : 0 }}>
            <ThinkingIndicator content={message.thinking!} theme={theme} />
          </Box>
        )}

        {/* Initial loading state */}
        {!hasContent && !hasThinking && !hasProgress && message.isStreaming && (
          <Box sx={{ mt: 0.25 }}>
            <ThinkingIndicator content="Processing..." theme={theme} />
          </Box>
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
          />
        )}
      </Box>
    </Box>
  );
};

export default React.memo(AssistantBubble);
