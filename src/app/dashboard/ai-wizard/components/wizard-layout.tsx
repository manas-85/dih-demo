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
  const [skippedSteps, setSkippedSteps] = useState<Set<number>>(new Set());

  // Sub-step tracking (null when not inside a step with sub-steps)
  const [subStepState, setSubStepState] = useState<{
    parentIndex: number;
    current: number;
    skipped: Set<number>;
    expanded: boolean;
  } | null>(null);

  const inSubSteps = subStepState !== null;

  const [inputValue, setInputValue] = useState('');

  const {
    renderedMsgs,
    isStreaming,
    isStepComplete,
    performingAction,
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
  const subSteps = step.subSteps;
  const currentSubStep = subStepState ? subSteps?.[subStepState.current] : null;

  // Step label for toolbar — includes sub-step info when active
  const toolbarStepLabel = inSubSteps && currentSubStep
    ? `${step.label} \u2014 ${currentSubStep.label}`
    : step.label;

  // ---- Helpers ------------------------------------------------------------

  const advanceToNextMainStep = useCallback(() => {
    if (currentStep < WIZARD_STEPS.length - 1) {
      const next = currentStep + 1;
      setCurrentStep(next);
      setSubStepState(null);
      userScrolledRef.current = false;
      playStep(WIZARD_STEPS[next].chat, WIZARD_STEPS[next].label);
    }
  }, [currentStep, playStep]);

  const enterSubSteps = useCallback((stepIndex: number) => {
    const subs = WIZARD_STEPS[stepIndex].subSteps;
    if (!subs || subs.length === 0) return;
    setSubStepState({ parentIndex: stepIndex, current: 0, skipped: new Set(), expanded: true });
    userScrolledRef.current = false;
    playStep(subs[0].chat, subs[0].label);
  }, [playStep]);

  // ---- Navigation ---------------------------------------------------------

  const advance = useCallback(() => {
    if (inSubSteps && subSteps) {
      // Inside sub-steps: advance to next sub-step or exit
      const nextSub = subStepState!.current + 1;
      if (nextSub < subSteps.length) {
        setSubStepState((prev) => prev ? { ...prev, current: nextSub } : prev);
        userScrolledRef.current = false;
        playStep(subSteps[nextSub].chat, subSteps[nextSub].label);
      } else {
        // All sub-steps done → advance to next main step
        advanceToNextMainStep();
      }
    } else if (step.subSteps && step.subSteps.length > 0 && isStepComplete) {
      // Current step has sub-steps and intro is complete → enter sub-step mode
      enterSubSteps(currentStep);
    } else if (currentStep < WIZARD_STEPS.length - 1) {
      // Normal main step advance
      const next = currentStep + 1;
      setCurrentStep(next);
      userScrolledRef.current = false;
      // If the next step has sub-steps, play its intro first
      playStep(WIZARD_STEPS[next].chat, WIZARD_STEPS[next].label);
    }
  }, [currentStep, step, subSteps, inSubSteps, subStepState, isStepComplete, playStep, advanceToNextMainStep, enterSubSteps]);

  const skipStep = useCallback(() => {
    if (inSubSteps && subSteps && subStepState) {
      // Inside sub-steps: skip current sub-step, move to next
      const newSkippedSubs = new Set(subStepState.skipped);
      newSkippedSubs.add(subStepState.current);
      const nextSub = subStepState.current + 1;
      if (nextSub < subSteps.length) {
        setSubStepState({ ...subStepState, current: nextSub, skipped: newSkippedSubs });
        userScrolledRef.current = false;
        playStep(subSteps[nextSub].chat, subSteps[nextSub].label);
      } else {
        // Last sub-step skipped → check if all skipped
        const allSkipped = newSkippedSubs.size === subSteps.length;
        if (allSkipped) {
          setSkippedSteps((prev) => new Set(prev).add(currentStep));
        }
        setSubStepState(null);
        advanceToNextMainStep();
      }
    } else {
      // Main step skip (existing logic)
      const newSkipped = new Set(skippedSteps);
      if (!isStepComplete) newSkipped.add(currentStep);
      let next = currentStep + 1;
      if (next < WIZARD_STEPS.length - 1) {
        newSkipped.add(next);
        next += 1;
      }
      if (next >= WIZARD_STEPS.length) next = WIZARD_STEPS.length - 1;
      setSkippedSteps(newSkipped);
      setCurrentStep(next);
      setSubStepState(null);
      userScrolledRef.current = false;
      playStep(WIZARD_STEPS[next].chat, WIZARD_STEPS[next].label);
    }
  }, [currentStep, skippedSteps, isStepComplete, inSubSteps, subSteps, subStepState, playStep, advanceToNextMainStep]);

  const skipAll = useCallback(() => {
    if (inSubSteps && subSteps && subStepState) {
      // Inside sub-steps: skip all remaining sub-steps, exit to next main step
      const newSkippedSubs = new Set(subStepState.skipped);
      for (let i = subStepState.current; i < subSteps.length; i++) {
        newSkippedSubs.add(i);
      }
      // Check if all sub-steps are now skipped
      const allSkipped = newSkippedSubs.size === subSteps.length;
      if (allSkipped) {
        setSkippedSteps((prev) => new Set(prev).add(currentStep));
      }
      setSubStepState(null);
      advanceToNextMainStep();
    } else {
      // Main step skip all (existing logic)
      const last = WIZARD_STEPS.length - 1;
      const newSkipped = new Set(skippedSteps);
      if (!isStepComplete) newSkipped.add(currentStep);
      for (let i = currentStep + 1; i < last; i++) {
        newSkipped.add(i);
      }
      setSkippedSteps(newSkipped);
      setCurrentStep(last);
      setSubStepState(null);
      userScrolledRef.current = false;
      playStep(WIZARD_STEPS[last].chat, WIZARD_STEPS[last].label);
    }
  }, [currentStep, skippedSteps, isStepComplete, inSubSteps, subSteps, subStepState, playStep, advanceToNextMainStep]);

  const handleSendMessage = useCallback(() => {
    const trimmed = inputValue.trim();
    if (!trimmed || isStreaming) return;
    setInputValue('');
    userScrolledRef.current = false;
    const label = inSubSteps && currentSubStep ? currentSubStep.label : step.label;
    sendUserMessage(trimmed, label);
  }, [inputValue, isStreaming, sendUserMessage, step, inSubSteps, currentSubStep]);

  const reset = useCallback(() => {
    setCurrentStep(0);
    setSkippedSteps(new Set());
    setSubStepState(null);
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
          stepLabel={toolbarStepLabel}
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
          {/* Navigation buttons */}
          <Stack
            direction="row"
            justifyContent="flex-end"
            alignItems="center"
            gap={1}
            sx={{ maxWidth: '82%', mx: 'auto', mb: 1 }}
          >
            {/* Skip buttons — visible after step 1, or when inside sub-steps */}
            {(inSubSteps || (currentStep > 0 && currentStep < totalSteps - 1)) && (
              <>
                <Button
                  size="small"
                  variant="text"
                  onClick={skipStep}
                  sx={{
                    fontSize: 12,
                    fontWeight: 500,
                    textTransform: 'none',
                    color: theme.palette.text.secondary,
                    '&:hover': { color: theme.palette.text.primary },
                  }}
                >
                  {inSubSteps ? 'Skip rule' : 'Skip'}
                </Button>
                <Button
                  size="small"
                  variant="text"
                  onClick={skipAll}
                  sx={{
                    fontSize: 12,
                    fontWeight: 500,
                    textTransform: 'none',
                    color: theme.palette.text.secondary,
                    '&:hover': { color: theme.palette.text.primary },
                  }}
                >
                  {inSubSteps ? 'Skip remaining rules' : 'Skip all'}
                </Button>
              </>
            )}
            {/* Continue / Done — only when step is complete */}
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
              sx={{
                flex: 1,
                fontSize: 14,
                lineHeight: 1.6,
                '& .MuiInputBase-input': {
                  p: '4px 8px',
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
                  color: theme.palette.text.secondary,
                  transition: 'all 0.2s ease',
                }}
              >
                <FontAwesomeIcon icon={faArrowUp} style={{ fontSize: 14}} />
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
          skippedSteps={skippedSteps}
          subStepState={subStepState}
          panelTitle={currentSubStep?.panel.title ?? step.panel.title}
          panelContent={currentSubStep?.panel.content ?? step.panel.content}
          isStepComplete={isStepComplete}
          performingAction={performingAction}
        />
      )}
    </Box>
  );
};

export default React.memo(WizardLayout);
