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
import { faArrowUp, faArrowLeft, faArrowRight, faXmark, faStop } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { WIZARD_STEPS } from '../utils/wizard-data';
import { useWizardStream } from '../hooks/use-wizard-stream';
import WizardToolbar from './wizard-toolbar';
import WizardSidebar from './wizard-sidebar';
import WizardChatMessage from './wizard-chat-message';
import WizardContextPanel from './wizard-context-panel';

// ---------------------------------------------------------------------------
// Reusable wizard layout — can be embedded in any page
// ---------------------------------------------------------------------------

interface WizardLayoutProps {
  theme: Theme;
  isMobile?: boolean;
  onClose?: () => void;
  background?: string;
}

const WizardLayout: React.FC<WizardLayoutProps> = ({
  theme,
  isMobile = false,
  onClose,
  background,
}) => {
  // ---- Wizard state -------------------------------------------------------

  const [currentStep, setCurrentStep] = useState(0);
  const [panelOpen, setPanelOpen] = useState(!isMobile);

  const {
    renderedMsgs,
    isStreaming,
    isStepComplete,
    playStep,
    skipToEnd,
    stopStreaming,
  } = useWizardStream();

  // Play the first step on mount
  useEffect(() => {
    playStep(WIZARD_STEPS[0].chat, WIZARD_STEPS[0].label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Auto-scroll --------------------------------------------------------

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const userScrolledRef = useRef(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Scroll on every rendered message change (streaming tokens trigger this)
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

  // ---- Navigation ---------------------------------------------------------

  const goToStep = useCallback(
    (idx: number, animate = true) => {
      setCurrentStep(idx);
      userScrolledRef.current = false;
      if (animate) {
        playStep(WIZARD_STEPS[idx].chat, WIZARD_STEPS[idx].label);
      } else {
        skipToEnd(WIZARD_STEPS[idx].chat);
      }
    },
    [playStep, skipToEnd],
  );

  const advance = useCallback(() => {
    if (isStreaming) {
      // If streaming, skip to end of current step
      stopStreaming();
      skipToEnd(WIZARD_STEPS[currentStep].chat);
      return;
    }
    if (currentStep < WIZARD_STEPS.length - 1) {
      goToStep(currentStep + 1, true);
    }
  }, [isStreaming, currentStep, goToStep, stopStreaming, skipToEnd]);

  const goBack = useCallback(() => {
    if (currentStep > 0) {
      goToStep(currentStep - 1, false); // show instantly when going back
    }
  }, [currentStep, goToStep]);

  const jumpTo = useCallback(
    (idx: number) => {
      // Jump: animate forward steps, show instantly for back/same
      goToStep(idx, idx > currentStep);
    },
    [currentStep, goToStep],
  );

  const reset = useCallback(() => {
    goToStep(0, true);
  }, [goToStep]);

  // ---- Derived ------------------------------------------------------------

  const step = WIZARD_STEPS[currentStep];
  const totalSteps = WIZARD_STEPS.length;
  const progressPct = Math.round((currentStep / (totalSteps - 1)) * 100);
  const isDone =
    currentStep === totalSteps - 1 && isStepComplete;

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
      {/* Left sidebar */}
      {!isMobile && (
        <WizardSidebar
          theme={theme}
          steps={WIZARD_STEPS}
          currentStep={currentStep}
          progressPct={progressPct}
          isComplete={isDone}
          onJumpTo={jumpTo}
        />
      )}

      {/* Main content area */}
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ flex: 1 }}>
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
            />
          </Box>
          {onClose && (
            <IconButton
              onClick={onClose}
              size="small"
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'error.main',
                  background: alpha(theme.palette.error.main, 0.08),
                },
              }}
            >
              <FontAwesomeIcon
                icon={faXmark as IconProp}
                style={{ fontSize: 20 }}
              />
            </IconButton>
          )}
        </Box>

        {/* Step title */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 1.5,
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{ fontSize: 18, fontWeight: 700, color: 'text.primary' }}
          >
            {step.title}
          </Typography>
        </Box>

        {/* Messages — scrollable */}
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
                key={`${currentStep}-${i}`}
                msg={m}
                theme={theme}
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
            <Button
              size="small"
              variant="outlined"
              startIcon={
                <FontAwesomeIcon
                  icon={faArrowLeft as IconProp}
                  style={{ fontSize: 12 }}
                />
              }
              onClick={goBack}
              disabled={isStreaming}
              sx={{
                fontSize: 13,
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: 1.5,
                borderColor: theme.palette.divider,
                color: theme.palette.text.secondary,
                visibility: currentStep === 0 ? 'hidden' : 'visible',
                '&:hover': { borderColor: theme.palette.text.secondary },
              }}
            >
              Back
            </Button>

            {isMobile && (
              <Stack direction="row" gap={0.5}>
                {WIZARD_STEPS.map((_, i) => (
                  <Box
                    key={i}
                    onClick={() => !isStreaming && jumpTo(i)}
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      cursor: isStreaming ? 'default' : 'pointer',
                      background:
                        i === currentStep
                          ? theme.palette.primary.main
                          : i < currentStep
                            ? theme.palette.success.main
                            : theme.palette.divider,
                      transform: i === currentStep ? 'scale(1.3)' : 'none',
                      transition: 'all 0.2s ease',
                    }}
                  />
                ))}
              </Stack>
            )}

            <Button
              size="small"
              variant="contained"
              disableElevation
              endIcon={
                !isStreaming && currentStep < totalSteps - 1 ? (
                  <FontAwesomeIcon
                    icon={faArrowRight as IconProp}
                    style={{ fontSize: 12 }}
                  />
                ) : undefined
              }
              onClick={advance}
              sx={{
                fontSize: 13,
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: 1.5,
                px: 2.5,
                ...(isStreaming && {
                  background: theme.palette.warning.main,
                  '&:hover': { background: theme.palette.warning.dark },
                }),
              }}
            >
              {isStreaming
                ? 'Skip'
                : isDone
                  ? 'Done'
                  : 'Continue'}
            </Button>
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
              placeholder="Describe what you need..."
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
                  advance();
                }
              }}
            />
            {isStreaming ? (
              <IconButton
                onClick={() => {
                  stopStreaming();
                  skipToEnd(WIZARD_STEPS[currentStep].chat);
                }}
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
                onClick={advance}
                size="small"
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 2,
                  background: theme.palette.primary.main,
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

      {/* Right-side context panel */}
      {!isMobile && (
        <WizardContextPanel
          open={panelOpen}
          theme={theme}
          panelTitle={step.panel.title}
          panelContent={step.panel.content}
        />
      )}
    </Box>
  );
};

export default React.memo(WizardLayout);
