'use client';

import React, { useRef, useEffect, useCallback, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  InputBase,
  IconButton,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUp, faArrowRight, faStop } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { WIZARD_STEPS } from '../utils/wizard-data';
import { useWizardStream } from '../hooks/use-wizard-stream';
import WizardToolbar from './wizard-toolbar';
import WizardChatMessage from './wizard-chat-message';
import WizardContextPanel from './wizard-context-panel';

// ---------------------------------------------------------------------------
// Reusable wizard layout
// - No sidebar — step tracker lives in right panel
// - Continuous chat — messages append across steps
// - Steps are display-only (not navigatable)
// - User clicks Continue to advance, can ask questions freely
// ---------------------------------------------------------------------------

interface WizardLayoutProps {
  theme: Theme;
  isMobile?: boolean;
  onClose?: () => void;
  /** Called when user clicks Done after all steps are complete. */
  onDone?: () => void;
  background?: string;
}

const WizardLayout: React.FC<WizardLayoutProps> = ({
  theme,
  isMobile = false,
  onClose,
  onDone,
  background,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [panelOpen, setPanelOpen] = useState(!isMobile);

  const [inputValue, setInputValue] = useState('');

  const {
    renderedMsgs,
    isStreaming,
    isStepComplete,
    playStep,
    skipToEnd,
    stopStreaming,
    resetAll,
    sendUserMessage,
    handleActionChoice,
  } = useWizardStream();

  // Play step 1 on mount
  useEffect(() => {
    playStep(WIZARD_STEPS[0].chat, WIZARD_STEPS[0].label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Auto-scroll --------------------------------------------------------

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const userScrolledRef = useRef(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!userScrolledRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [renderedMsgs]);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const gap = el.scrollHeight - el.scrollTop - el.clientHeight;
    userScrolledRef.current = gap > 100;
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    if (userScrolledRef.current) {
      scrollTimeoutRef.current = setTimeout(() => {
        userScrolledRef.current = false;
      }, 10_000);
    }
  }, []);

  // ---- Derived ------------------------------------------------------------

  const step = WIZARD_STEPS[currentStep];
  const totalSteps = WIZARD_STEPS.length;
  const progressPct = Math.round((currentStep / (totalSteps - 1)) * 100);
  const isDone = currentStep === totalSteps - 1 && isStepComplete;

  // ---- Navigation ---------------------------------------------------------

  const advance = useCallback(() => {
    if (currentStep < WIZARD_STEPS.length - 1) {
      const next = currentStep + 1;
      setCurrentStep(next);
      userScrolledRef.current = false;
      playStep(WIZARD_STEPS[next].chat, WIZARD_STEPS[next].label);
    }
  }, [currentStep, playStep]);

  const handleSendMessage = useCallback(() => {
    const trimmed = inputValue.trim();
    if (!trimmed || isStreaming) return;
    setInputValue('');
    userScrolledRef.current = false;
    sendUserMessage(trimmed, step.label);
  }, [inputValue, isStreaming, sendUserMessage, step]);

  const reset = useCallback(() => {
    setCurrentStep(0);
    resetAll();
    playStep(WIZARD_STEPS[0].chat, WIZARD_STEPS[0].label);
  }, [resetAll, playStep]);

  // ========================================================================
  //  Render
  // ========================================================================

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        height: '100%',
        width: '100%',
        background: background ?? 'transparent',
      }}
    >
      {/* Main content area — takes full width */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          px: isMobile ? 1.5 : 3,
        }}
      >
        {/* Toolbar */}
        <WizardToolbar
          theme={theme}
          currentStep={currentStep}
          totalSteps={totalSteps}
          stepLabel={step.label}
          progressPct={progressPct}
          isComplete={isDone}
          onReset={reset}
          onTogglePanel={() => setPanelOpen((p) => !p)}
          isPanelOpen={panelOpen}
          isMobile={isMobile}
          onClose={onClose}
        />

        {/* Messages — continuous scrollable chat */}
        <Box
          ref={containerRef}
          onScroll={handleScroll}
          sx={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            pb: 2,
            '&::-webkit-scrollbar': { width: 6 },
            '&::-webkit-scrollbar-thumb': {
              borderRadius: 3,
              background: alpha(theme.palette.text.primary, 0.12),
            },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
          }}
        >
          <Box sx={{ maxWidth: '80%', mx: 'auto' }}>
            {renderedMsgs.map((m, i) => (
              <WizardChatMessage
                key={`msg-${i}`}
                msg={m}
                theme={theme}
                onActionChoice={(value, label) =>
                  handleActionChoice(value, label, step.label)
                }
              />
            ))}
            <div ref={messagesEndRef} />
          </Box>
        </Box>

        {/* Input + navigation footer */}
        <Box sx={{ pb: 2, pt: 1, flexShrink: 0 }}>
          {/* Back / Continue */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ maxWidth: '82%', mx: 'auto', mb: 1 }}
          >
            <Box />
            {/* Only show when current step is complete (chat finished) */}
            {isStepComplete && (
              <Button
                size="small"
                variant="contained"
                disableElevation
                endIcon={
                  currentStep < totalSteps - 1 ? (
                    <FontAwesomeIcon
                      icon={faArrowRight as IconProp}
                      style={{ fontSize: 12 }}
                    />
                  ) : undefined
                }
                onClick={isDone ? onDone : advance}
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  px: 2.5,
                  ...(isDone && {
                    background: theme.palette.success.main,
                    '&:hover': { background: theme.palette.success.dark },
                  }),
                }}
              >
                {isDone ? 'Done' : 'Continue'}
              </Button>
            )}
          </Stack>

          {/* Prompt input */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 1,
              p: 1.5,
              borderRadius: 3,
              maxWidth: '85%',
              mx: 'auto',
              border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
              background: theme.palette.background.paper,
              transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              '&:focus-within': {
                borderColor: theme.palette.primary.main,
                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.12)}`,
              },
            }}
          >
            <InputBase
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask a question or click Continue to proceed..."
              multiline
              maxRows={4}
              disabled={isStreaming}
              sx={{
                flex: 1,
                fontSize: 14,
                lineHeight: 1.6,
                '& .MuiInputBase-input': {
                  p: '4px 8px',
                  '&::placeholder': {
                    color: theme.palette.text.disabled,
                    opacity: 1,
                  },
                },
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (inputValue.trim()) {
                    handleSendMessage();
                  } else {
                    advance();
                  }
                }
              }}
            />
            {isStreaming ? (
              <IconButton
                onClick={stopStreaming}
                size="small"
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 2,
                  background: theme.palette.error.main,
                  color: '#fff',
                  '&:hover': { background: theme.palette.error.dark },
                }}
              >
                <FontAwesomeIcon icon={faStop} style={{ fontSize: 14 }} />
              </IconButton>
            ) : (
              <IconButton
                onClick={inputValue.trim() ? handleSendMessage : advance}
                disabled={isDone && !inputValue.trim()}
                size="small"
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 2,
                  background: inputValue.trim()
                    ? theme.palette.primary.main
                    : alpha(theme.palette.primary.main, 0.6),
                  color: '#fff',
                  '&:hover': { background: theme.palette.primary.dark },
                  transition: 'all 0.2s ease',
                }}
              >
                <FontAwesomeIcon icon={faArrowUp} style={{ fontSize: 14 }} />
              </IconButton>
            )}
          </Box>
        </Box>
      </Box>

      {/* Right panel — stepper + context */}
      {!isMobile && (
        <WizardContextPanel
          open={panelOpen}
          theme={theme}
          steps={WIZARD_STEPS}
          currentStep={currentStep}
          panelTitle={step.panel.title}
          panelContent={step.panel.content}
          isStepComplete={isStepComplete}
        />
      )}
    </Box>
  );
};

export default React.memo(WizardLayout);
