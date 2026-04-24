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
import {
  mergePlanHistory,
  type PlanHistoryItem,
} from '../utils/workflow-stages';
import WizardToolbar from './wizard-toolbar';
import WizardStepsTracker from './wizard-steps-tracker';
import OrchestratorChat, { type OrchestratorChatHandle } from '../../../orchestrator/components/orchestrator-chat';
import type { TodoItem } from '../../../orchestrator/types/orchestrator';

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
  const [panelOpen, setPanelOpen] = useState(false);
  const [skippedSteps, setSkippedSteps] = useState<Set<number>>(new Set());
  const [chatInitiated, setChatInitiated] = useState(false);
  const [messagesRemaining, setMessagesRemaining] = useState<number | null>(null);
  const [ticketTypeReady, setTicketTypeReady] = useState(false);
  const chatRef = useRef<OrchestratorChatHandle>(null);

  // Running plan history fed by orchestrator SSE `todo_update` events.
  // Drives the step tracker's per-stage status (pending / active / done /
  // skipped) using the same merge + derivation rules as the reference
  // `frontend.html` (see utils/workflow-stages.ts).
  const [planHistory, setPlanHistory] = useState<PlanHistoryItem[]>([]);

  const handleTodosChange = useCallback((todos: TodoItem[]) => {
    setPlanHistory((prev) => mergePlanHistory(todos, prev));
  }, []);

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

  /** Returns a concise prompt to send to the chat agent for a given step/sub-step label. */
  const getStepPrompt = useCallback((label: string): string => {
    const prompts: Record<string, string> = {
      'Type basics': 'Let\'s set up the type basics.',
      'Fields': 'Configure the fields for this ticket type.',
      'Forms': 'Set up forms for this ticket type.',
      'Conditions': 'Configure form conditions.',
      'Validations': 'Set up field validations.',
      'Workflow': 'Configure the workflow.',
      'Statuses': 'Define the statuses.',
      'Transitions': 'Set up status transitions.',
      'Permissions': 'Configure permissions.',
      'Access Control': 'Set up access control rules.',
      'Field Visibility': 'Configure field visibility rules.',
      'Section Control': 'Set up section control rules.',
      'Notifications': 'Configure notifications.',
      'Review & Publish': 'Review and publish the ticket type.',
    };
    return prompts[label] ?? `Proceed to ${label}.`;
  }, []);

  const sendStepPrompt = useCallback((label: string) => {
    chatRef.current?.sendMessage(getStepPrompt(label));
  }, [getStepPrompt]);

  const sendSkipPrompt = useCallback((label: string) => {
    chatRef.current?.sendMessage(`Skip ${label} and move to the next step.`);
  }, []);

  const sendSkipAllPrompt = useCallback((targetLabel: string) => {
    chatRef.current?.sendMessage(`Skip all remaining steps and go to ${targetLabel}.`);
  }, []);

  const advanceToNextMainStep = useCallback(() => {
    if (currentStep < WIZARD_STEPS.length - 1) {
      const next = currentStep + 1;
      setCurrentStep(next);
      setSubStepState(null);
      userScrolledRef.current = false;
      sendStepPrompt(WIZARD_STEPS[next].label);
      playStep(WIZARD_STEPS[next].chat, WIZARD_STEPS[next].label);
    }
  }, [currentStep, playStep, sendStepPrompt]);

  const enterSubSteps = useCallback((stepIndex: number) => {
    const subs = WIZARD_STEPS[stepIndex].subSteps;
    if (!subs || subs.length === 0) return;
    setSubStepState({ parentIndex: stepIndex, current: 0, skipped: new Set(), expanded: true });
    userScrolledRef.current = false;
    sendStepPrompt(subs[0].label);
    playStep(subs[0].chat, subs[0].label);
  }, [playStep, sendStepPrompt]);

  // ---- Navigation ---------------------------------------------------------

  const advance = useCallback(() => {
    if (inSubSteps && subSteps) {
      // Inside sub-steps: advance to next sub-step or exit
      const nextSub = subStepState!.current + 1;
      if (nextSub < subSteps.length) {
        setSubStepState((prev) => prev ? { ...prev, current: nextSub } : prev);
        userScrolledRef.current = false;
        sendStepPrompt(subSteps[nextSub].label);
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
      sendStepPrompt(WIZARD_STEPS[next].label);
      playStep(WIZARD_STEPS[next].chat, WIZARD_STEPS[next].label);
    }
  }, [currentStep, step, subSteps, inSubSteps, subStepState, isStepComplete, playStep, advanceToNextMainStep, enterSubSteps, sendStepPrompt]);

  const skipStep = useCallback(() => {
    if (inSubSteps && subSteps && subStepState) {
      // Inside sub-steps: skip current sub-step, move to next
      const skippedLabel = subSteps[subStepState.current]?.label ?? step.label;
      const newSkippedSubs = new Set(subStepState.skipped);
      newSkippedSubs.add(subStepState.current);
      const nextSub = subStepState.current + 1;
      if (nextSub < subSteps.length) {
        sendSkipPrompt(skippedLabel);
        setSubStepState({ ...subStepState, current: nextSub, skipped: newSkippedSubs });
        userScrolledRef.current = false;
        playStep(subSteps[nextSub].chat, subSteps[nextSub].label);
      } else {
        // Last sub-step skipped → check if all skipped
        const allSkipped = newSkippedSubs.size === subSteps.length;
        if (allSkipped) {
          setSkippedSteps((prev) => new Set(prev).add(currentStep));
        }
        sendSkipPrompt(skippedLabel);
        setSubStepState(null);
        advanceToNextMainStep();
      }
    } else {
      // Main step skip — mark current as skipped, move to next
      sendSkipPrompt(step.label);
      const newSkipped = new Set(skippedSteps);
      newSkipped.add(currentStep);
      const next = Math.min(currentStep + 1, WIZARD_STEPS.length - 1);
      setSkippedSteps(newSkipped);
      setCurrentStep(next);
      setSubStepState(null);
      userScrolledRef.current = false;
      playStep(WIZARD_STEPS[next].chat, WIZARD_STEPS[next].label);
    }
  }, [currentStep, step, skippedSteps, inSubSteps, subSteps, subStepState, playStep, advanceToNextMainStep, sendSkipPrompt]);

  const skipAll = useCallback(() => {
    if (inSubSteps && subSteps && subStepState) {
      // Inside sub-steps: skip all remaining sub-steps, exit to next main step
      const nextMainLabel = currentStep < WIZARD_STEPS.length - 1
        ? WIZARD_STEPS[currentStep + 1].label
        : WIZARD_STEPS[WIZARD_STEPS.length - 1].label;
      sendSkipAllPrompt(nextMainLabel);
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
      sendSkipAllPrompt(WIZARD_STEPS[last].label);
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
  }, [currentStep, skippedSteps, isStepComplete, inSubSteps, subSteps, subStepState, playStep, advanceToNextMainStep, sendSkipAllPrompt]);

  /** Incrementing key forces OrchestratorChat to remount and reset all internal state. */
  const [chatResetKey, bumpChatResetKey] = useReducer((c: number) => c + 1, 0);

  const reset = useCallback(() => {
    setCurrentStep(0);
    setSkippedSteps(new Set());
    setSubStepState(null);
    setChatInitiated(false);
    setTicketTypeReady(false);
    setPlanHistory([]);
    resetAll();
    bumpChatResetKey();
    // Mark step 1 as complete immediately — the initial greeting + action
    // buttons are rendered by OrchestratorChat, not the wizard stream.
    skipToEnd([]);
  }, [resetAll, skipToEnd]);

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
          messagesRemaining={messagesRemaining}
          onResetQuota={() => {}}
          showStepChip={chatInitiated}
        />

        {/* Orchestrator chat — reusable message feed + input. The wizard
            injects its step tracker into the orchestrator's context panel
            via `contextPanelExtra`, keeping the panel component generic. */}
        <OrchestratorChat
          key={chatResetKey}
          initialMode="wizard"
          lockMode
          showToolbar={false}
          showHistory={false}
          showLandingHero={false}
          contextPanelOpen={!isMobile && panelOpen}
          onContextPanelOpenChange={setPanelOpen}
          contextPanelTitle="Steps to follow"
          hideContextPanelTodos
          contextPanelExtra={
            <WizardStepsTracker
              theme={theme}
              steps={WIZARD_STEPS}
              currentStep={currentStep}
              skippedSteps={skippedSteps}
              subStepState={subStepState}
              planHistory={planHistory}
            />
          }
          initialAssistantMessage="Do you want to create a new ticket type or edit an existing one?"
          initialActions={[
            { label: 'Create new ticket type', value: 'create' },
            { label: 'Edit existing ticket type', value: 'edit' },
          ]}
          chatRef={chatRef}
          onUserInteract={(actionValue) => { setChatInitiated(true); if (!isMobile && actionValue === 'create') setPanelOpen(true); }}
          onMessagesRemainingChange={setMessagesRemaining}
          onTodosChange={handleTodosChange}
          onToolResult={(toolName) => {
            if (toolName === 'admin_create_ticket_type' || toolName === 'admin_update_ticket_type') {
              setTicketTypeReady(true);
            }
          }}
          beforeInput={
            <Stack
              direction="row"
              display='flex'
              justifyContent="flex-end"
              alignItems="center"
              gap={1}
              sx={{ width: '90%', py: 1, flexShrink: 0 }}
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
              {/* Continue / Done — only after ticket type created/updated on step 0, otherwise when step complete */}
              {isStepComplete && chatInitiated && (currentStep > 0 || ticketTypeReady) && (
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  endIcon={
                    currentStep < totalSteps - 1 ? (
                      <FontAwesomeIcon
                        icon={faArrowRight as IconProp}
                        style={{ fontSize: 14 }}
                      />
                    ) : undefined
                  }
                  onClick={isDone ? onDone : advance}
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    textTransform: 'none',
                    borderRadius: 1.5,
                    px: 2,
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

    </Box>
  );
};

export default React.memo(WizardLayout);
