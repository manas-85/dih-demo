'use client';

import React, { useRef, useCallback, useState, useReducer, useMemo } from 'react';
import { Box, type Theme } from '@mui/material';
import { WIZARD_STEPS } from '../utils/wizard-data';
import {
  deriveStageStatuses,
  mergePlanHistory,
  type PlanHistoryItem,
} from '../utils/workflow-stages';
import WizardToolbar from './wizard-toolbar';
import WizardStepsTracker from './wizard-steps-tracker';
import OrchestratorChat, { type OrchestratorChatHandle } from '../../../orchestrator/components/orchestrator-chat';
import type { ExecutionMode, TodoItem } from '../../../orchestrator/types/orchestrator';

// ---------------------------------------------------------------------------
// Reusable wizard layout
// - Wizard toolbar + step context panel wrap the orchestrator chat
// - Progress through the wizard is driven entirely by `todo_update` SSE
//   events emitted by the orchestrator; there is no manual step navigation.
// ---------------------------------------------------------------------------

interface WizardLayoutProps {
  theme: Theme;
  isMobile?: boolean;
  onClose?: () => void;
  /** Reserved for compatibility; the wizard no longer renders a Done button. */
  onDone?: () => void;
  background?: string;
}

const WizardLayout: React.FC<WizardLayoutProps> = ({
  theme,
  isMobile = false,
  onClose,
  background,
}) => {
  const [panelOpen, setPanelOpen] = useState(false);
  const [chatInitiated, setChatInitiated] = useState(false);
  const [messagesRemaining, setMessagesRemaining] = useState<number | null>(null);
  const chatRef = useRef<OrchestratorChatHandle>(null);

  // Persisted execution mode — survives the `chatResetKey` remount so reset
  // does not snap the user's Copilot/Orchestrate choice back to the default.
  const [executionMode, setExecutionModeState] = useState<ExecutionMode>('copilot');

  // Running plan history fed by orchestrator SSE `todo_update` events.
  // Drives the step tracker and the toolbar step chip.
  const [planHistory, setPlanHistory] = useState<PlanHistoryItem[]>([]);

  const handleTodosChange = useCallback((todos: TodoItem[]) => {
    setPlanHistory((prev) => mergePlanHistory(todos, prev));
  }, []);

  // ---- Derived ------------------------------------------------------------

  const totalSteps = WIZARD_STEPS.length;

  /**
   * Current step for the toolbar chip — first active/pending stage, or the
   * last stage once everything is done. Falls back to step 0 when no SSE
   * activity has been recorded yet.
   */
  const currentStep = useMemo(() => {
    if (planHistory.length === 0) return 0;
    const statuses = deriveStageStatuses(planHistory);
    const firstActive = statuses.findIndex(
      (s) => s === 'active' || s === 'pending',
    );
    if (firstActive >= 0) return firstActive;
    return totalSteps - 1;
  }, [planHistory, totalSteps]);

  const step = WIZARD_STEPS[currentStep];
  const progressPct = Math.round((currentStep / (totalSteps - 1)) * 100);

  /** Incrementing key forces OrchestratorChat to remount and reset all internal state. */
  const [chatResetKey, bumpChatResetKey] = useReducer((c: number) => c + 1, 0);

  const reset = useCallback(() => {
    setChatInitiated(false);
    setPlanHistory([]);
    bumpChatResetKey();
  }, []);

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
          stepLabel={step.label}
          progressPct={progressPct}
          isComplete={false}
          onReset={reset}
          onTogglePanel={() => setPanelOpen((p) => !p)}
          isPanelOpen={panelOpen}
          isMobile={isMobile}
          onClose={onClose}
          messagesRemaining={messagesRemaining}
          onResetQuota={() => {}}
          showStepChip={chatInitiated}
        />

        {/* Orchestrator chat — the wizard injects its step tracker into the
            orchestrator's context panel via `contextPanelExtra`, keeping the
            panel component generic. Progress is driven by `todo_update`
            events; no manual Continue/Skip navigation. */}
        <OrchestratorChat
          key={chatResetKey}
          initialMode="wizard"
          lockMode
          initialExecutionMode={executionMode}
          onExecutionModeChange={setExecutionModeState}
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
              planHistory={planHistory}
            />
          }
          initialAssistantMessage="Do you want to create a new ticket type or edit an existing one?"
          initialActions={[
            { label: 'Create new ticket type', value: 'create' },
            { label: 'Edit existing ticket type', value: 'edit' },
          ]}
          chatRef={chatRef}
          onUserInteract={(actionValue) => {
            setChatInitiated(true);
            if (!isMobile && actionValue === 'create') setPanelOpen(true);
          }}
          onMessagesRemainingChange={setMessagesRemaining}
          onTodosChange={handleTodosChange}
        />
      </Box>
    </Box>
  );
};

export default React.memo(WizardLayout);
