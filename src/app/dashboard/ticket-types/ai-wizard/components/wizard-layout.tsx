'use client';

import React, { useRef, useEffect, useCallback, useState, useReducer } from 'react';
import {
  Box,
  Button,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { WIZARD_STEPS } from '../utils/wizard-data';
import { useWizardStream } from '../hooks/use-wizard-stream';
import WizardToolbar from './wizard-toolbar';
import WizardContextPanel from './wizard-context-panel';
import OrchestratorChat from '../../../orchestrator/components/orchestrator-chat';

// ---------------------------------------------------------------------------
// Reusable wizard layout
// - Wizard toolbar + step context panel wrap the orchestrator chat
// - The actual AI conversation runs through the orchestrator in wizard mode
// - Navigation buttons (skip/continue/done) control step progression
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

  const {
    isStepComplete,
    performingAction,
    resetAll,
    playStep,
    skipToEnd,
  } = useWizardStream();

  const userScrolledRef = useRef(false);

  // Mark step 1 as complete on mount — the initial greeting + action
  // buttons are rendered by OrchestratorChat, not the wizard stream.
  useEffect(() => {
    skipToEnd([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      // Main step skip — mark current as skipped, move to next
      const newSkipped = new Set(skippedSteps);
      newSkipped.add(currentStep);
      const next = Math.min(currentStep + 1, WIZARD_STEPS.length - 1);
      setSkippedSteps(newSkipped);
      setCurrentStep(next);
      setSubStepState(null);
      userScrolledRef.current = false;
      playStep(WIZARD_STEPS[next].chat, WIZARD_STEPS[next].label);
    }
  }, [currentStep, skippedSteps, inSubSteps, subSteps, subStepState, playStep, advanceToNextMainStep]);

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
      // Main step skip all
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

  /** Incrementing key forces OrchestratorChat to remount and reset all internal state. */
  const [chatResetKey, bumpChatResetKey] = useReducer((c: number) => c + 1, 0);

  const reset = useCallback(() => {
    setCurrentStep(0);
    setSkippedSteps(new Set());
    setSubStepState(null);
    resetAll();
    bumpChatResetKey();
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

        {/* Orchestrator chat — reusable message feed + input */}
        <OrchestratorChat
          key={chatResetKey}
          initialMode="wizard"
          lockMode
          showToolbar={false}
          showHistory={false}
          showLandingHero={false}
          initialAssistantMessage="Welcome to the AI-Native ticket type builder. Do you want to create a new ticket type or edit an existing one?"
          initialActions={[
            { label: 'Create new ticket type', value: 'create' },
            { label: 'Edit existing ticket type', value: 'edit' },
          ]}
          beforeInput={
            <Stack
              direction="row"
              justifyContent="flex-end"
              alignItems="center"
              gap={1}
              sx={{ maxWidth: '82%', mx: 'auto', py: 1, flexShrink: 0 }}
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
                    {inSubSteps ? 'Skip' : 'Skip'}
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
                    {inSubSteps ? 'Skip remaining' : 'Skip all'}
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
          }
        />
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
