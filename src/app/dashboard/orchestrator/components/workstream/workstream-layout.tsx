'use client';

import React, { type MutableRefObject, useRef, useCallback, useState, useEffect, useReducer, useMemo } from 'react';
import { Box, Typography, alpha, lighten, type Theme } from '@mui/material';
import {
  deriveStageStatuses,
  mergePlanHistory,
  itemMatchesStages,
  type PlanHistoryItem,
} from '../../utils/workflow-stages';
import type { WorkflowDefinition } from '../../domains/types';
import WorkflowTracker from './workflow-tracker';
import OrchestratorChat, { type OrchestratorChatHandle } from '../chat/orchestrator-chat';
import type { Suggestion as LandingSuggestion } from '../chat/chat-landing';
import type { ExecutionMode, TodoItem } from '../../types/orchestrator';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { useDomainConfig } from '../../domains/context';
import { useResponsiveLayout } from '../../hooks/use-responsive-layout';
import { chat } from '../shared/responsive-containers';

/** Module: WorkstreamLayout — reusable wrapper that pairs OrchestratorChat with a WorkflowTracker context panel. Progress is driven entirely by `todo_update` SSE events. */

// ── Props ──────────────────────────────────────────────────────────

interface WorkstreamLayoutProps {
  theme: Theme;
  isMobile?: boolean;
  onClose?: () => void;
  background?: string;
  /** Override the default suggestion pills. */
  suggestions?: LandingSuggestion[];
  /** Show the history sidebar panel. Default: false. */
  showHistory?: boolean;
}

// ── Component ──────────────────────────────────────────────────────

const WorkstreamLayout: React.FC<WorkstreamLayoutProps> = ({
  theme,
  isMobile = false,
  onClose,
  background,
  suggestions: externalSuggestions,
  showHistory = false,
}) => {
  const { landing, workflows } = useDomainConfig();
  const responsive = useResponsiveLayout();
  const panelIsInline = !responsive.isDrawerMode;
  const [panelOpen, setPanelOpen] = useState(false);

  const [showFullStepper, setShowFullStepper] = useState(false);
  const chatRef = useRef<OrchestratorChatHandle>(null);

  const [executionMode, setExecutionModeState] = useState<ExecutionMode>('orchestrate');

  // ── Personalized Greeting ────────────────────────────────────────────
  const authUser = useAuthStore((state) => state.user);
  const greetingName =
    authUser?.firstName?.trim() || authUser?.name?.trim().split(/\s+/)[0] || 'there';

  const landingHeadline = useMemo(
    () => (
      <Box sx={{ textAlign: { xs: 'center', sm: 'center' } }}>
        <Typography
          sx={{
            fontWeight: 400,
            lineHeight: 1.25,
            fontSize: chat.headlineFont,
            background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${lighten(theme.palette.primary.main, 0.35)})`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Hello, {greetingName}
        </Typography>
        <Typography
          sx={{
            mt: 'clamp(4px, 1vw, 8px)',
            fontWeight: 400,
            fontSize: chat.subtitleFont,
            color: alpha(theme.palette.text.primary, 0.7),
          }}
        >
          What would you like to build?
        </Typography>
      </Box>
    ),
    [greetingName, theme.palette.primary.main, theme.palette.text.primary],
  );

  const landingSuggestions = landing.workstreamSuggestions;

  // ── Active Workflow Detection ────────────────────────────────────────
  // Auto-detect which workflow is active from the first matching tool.
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowDefinition | null>(null);
  const activeWorkflowRef: MutableRefObject<WorkflowDefinition | null> = useRef(activeWorkflow);
  activeWorkflowRef.current = activeWorkflow;

  // ── Plan History & SSE ───────────────────────────────────────────────
  const [planHistory, setPlanHistory] = useState<PlanHistoryItem[]>([]);

  const activeStages = activeWorkflow?.stages ?? [];

  const handleTodosChange = useCallback((todos: TodoItem[]) => {
    if (!activeWorkflowRef.current && todos.length > 0) {
      const matched = workflows.find((wf) =>
        todos.some((t) => itemMatchesStages(t, wf.stages)),
      );
      if (matched) {
        setActiveWorkflow(matched);
        activeWorkflowRef.current = matched;
      }
    }
    setPlanHistory((prev) => {
      const stages = activeWorkflowRef.current?.stages
        ?? workflows.find((wf) => todos.some((t) => itemMatchesStages(t, wf.stages)))?.stages
        ?? [];
      return mergePlanHistory(todos, prev, stages);
    });
  }, [workflows]);

  const handleClearFailed = useCallback(() => {
    setPlanHistory((prev) => prev.filter((t) => t.status !== 'failed'));
  }, []);

  const planStepCount = planHistory.length;
  const prevStepCountRef = useRef(0);
  useEffect(() => {
    if (planStepCount > prevStepCountRef.current) {
      setPanelOpen(true);
    }
    prevStepCountRef.current = planStepCount;
  }, [planStepCount]);

  // Expand the stepper to show all stages once the first stage from the
  // active workflow appears — signals the orchestrator is executing a plan.
  useEffect(() => {
    if (showFullStepper || !activeWorkflow) return;
    const firstStageId = activeWorkflow.stages[0]?.id;
    if (firstStageId && planHistory.some((t) => t.stageId === firstStageId)) {
      setShowFullStepper(true);
    }
  }, [planHistory, showFullStepper, activeWorkflow]);

  // ── Derived State ────────────────────────────────────────────────────

  const activeSteps = activeWorkflow?.steps ?? [];
  const totalSteps = activeSteps.length;

  const currentStep = useMemo(() => {
    if (planHistory.length === 0 || activeStages.length === 0) return 0;
    const statuses = deriveStageStatuses(planHistory, activeStages);
    const firstActive = statuses.findIndex(
      (s) => s === 'active' || s === 'pending',
    );
    if (firstActive >= 0) return firstActive;
    return totalSteps - 1;
  }, [planHistory, totalSteps, activeStages]);

  const [chatResetKey, bumpChatResetKey] = useReducer((c: number) => c + 1, 0);

  const handleReset = useCallback((resetChat: () => void) => {
    resetChat();
    setPlanHistory([]);
    setPanelOpen(false);
    setShowFullStepper(false);
    setActiveWorkflow(null);
    bumpChatResetKey();
  }, []);

  const handleConversationLoad = useCallback(() => {
    setPlanHistory([]);
    setShowFullStepper(false);
  }, []);

  // ========================================================================
  //  Render
  // ========================================================================

  return (
    <OrchestratorChat
      key={chatResetKey}
      initialExecutionMode={executionMode}
      onExecutionModeChange={setExecutionModeState}
      showToolbar
      hideQuota
      executionModeInToolbar
      onReset={handleReset}
      resetTooltip="New chat"
      showHistory={showHistory}
      showChatLanding
      landingHeadline={landingHeadline}
      landingSuggestions={externalSuggestions ?? landingSuggestions}
      onClose={onClose}
      background={background}
      contextPanelOpen={panelOpen}
      onContextPanelOpenChange={setPanelOpen}
      contextPanelTitle="Workstream"
      hideContextPanelTodos
      contextPanelConfirmLabel="Execute"
      contextPanelCancelLabel="Cancel"
      onClearFailed={handleClearFailed}
      contextPanelExtra={
        planHistory.length === 0 && !showFullStepper ? (
          <Box sx={{ py: 1 }}>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 500,
                color: alpha(theme.palette.text.secondary, 0.7),
                lineHeight: 1.6,
              }}
            >
              Steps will stream in as work progresses.
            </Typography>
          </Box>
        ) : (
          <WorkflowTracker
            theme={theme}
            steps={activeSteps}
            workflowStages={activeStages}
            currentStep={currentStep}
            planHistory={planHistory}
            executionMode={executionMode}
            showAllStages={showFullStepper}
          />
        )
      }
      chatRef={chatRef}
      onTodosChange={handleTodosChange}
      onConversationLoad={handleConversationLoad}
    />
  );
};

export default React.memo(WorkstreamLayout);
