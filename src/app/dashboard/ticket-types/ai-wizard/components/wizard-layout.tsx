'use client';

import React, { useRef, useCallback, useState, useReducer, useMemo } from 'react';
import type { Theme } from '@mui/material';
import { WIZARD_STEPS } from '../utils/wizard-data';
import {
  deriveStageStatuses,
  mergePlanHistory,
  type PlanHistoryItem,
} from '../utils/workflow-stages';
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
  const chatRef = useRef<OrchestratorChatHandle>(null);

  // Persisted execution mode — survives the `chatResetKey` remount so reset
  // does not snap the user's Copilot/Orchestrate choice back to the default.
  // Defaults to 'orchestrate' since the wizard is launched from the
  // "Create with orchestrator" CTA on the ticket-types page.
  const [executionMode, setExecutionModeState] = useState<ExecutionMode>('orchestrate');

  // Running plan history fed by orchestrator SSE `todo_update` events.
  // Drives the step tracker.
  const [planHistory, setPlanHistory] = useState<PlanHistoryItem[]>([]);

  const handleTodosChange = useCallback((todos: TodoItem[]) => {
    setPlanHistory((prev) => mergePlanHistory(todos, prev));
  }, []);

  // ---- Derived ------------------------------------------------------------

  const totalSteps = WIZARD_STEPS.length;

  /**
   * Current active step — first active/pending stage, or the last stage once
   * everything is done. Falls back to step 0 when no SSE activity has been
   * recorded yet.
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

  /** Incrementing key forces OrchestratorChat to remount and reset all internal state. */
  const [chatResetKey, bumpChatResetKey] = useReducer((c: number) => c + 1, 0);

  const handleReset = useCallback((resetChat: () => void) => {
    resetChat();
    setPlanHistory([]);
    setPanelOpen(false);
    bumpChatResetKey();
  }, []);

  // ========================================================================
  //  Render
  // ========================================================================

  return (
    <OrchestratorChat
      key={chatResetKey}
      initialMode="wizard"
      lockMode
          initialExecutionMode={executionMode}
          onExecutionModeChange={setExecutionModeState}
      showToolbar
      hideNewConversation
      hideQuota
      executionModeInToolbar
      onReset={handleReset}
      resetTooltip="Reset wizard"
      showHistory={false}
      showLandingHero={false}
      onClose={onClose}
      background={background}
      contextPanelOpen={!isMobile && panelOpen}
      onContextPanelOpenChange={setPanelOpen}
      contextPanelTitle="Steps to follow"
      hideContextPanelTodos
      contextPanelConfirmLabel="Execute"
      contextPanelCancelLabel="Cancel"
      contextPanelExtra={
        <WizardStepsTracker
          theme={theme}
          steps={WIZARD_STEPS}
          currentStep={currentStep}
          planHistory={planHistory}
          executionMode={executionMode}
        />
      }
      initialAssistantMessage="Do you want to create a new ticket type or edit an existing one?"
      initialActions={[
        { label: 'Create new ticket type', value: 'create' },
        { label: 'Edit existing ticket type', value: 'edit' },
      ]}
      chatRef={chatRef}
      onUserInteract={(actionValue) => {
        if (!isMobile && actionValue === 'create') setPanelOpen(true);
      }}
      onTodosChange={handleTodosChange}
    />
  );
};

export default React.memo(WizardLayout);
