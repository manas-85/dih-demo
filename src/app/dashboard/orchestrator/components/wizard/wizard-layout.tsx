'use client';

import React, { useRef, useCallback, useState, useEffect, useReducer, useMemo } from 'react';
import { Box, Typography, alpha, type Theme } from '@mui/material';
import {
  faPlus,
  faPenToSquare,
  faRectangleList,
  faListCheck,
  faBell,
  faShieldCheck,
} from '@fortawesome/pro-regular-svg-icons';
import { WIZARD_STEPS } from '../../utils/wizard-data';
import {
  deriveStageStatuses,
  mergePlanHistory,
  type PlanHistoryItem,
} from '../../utils/workflow-stages';
import WizardStepsTracker from './wizard-steps-tracker';
import OrchestratorChat, { type OrchestratorChatHandle } from '../chat/orchestrator-chat';
import type { Suggestion as LandingSuggestion } from '../chat/landing-hero';
import type { ExecutionMode, TodoItem } from '../../types/orchestrator';
import { useAuthStore } from 'src/lib/stores/auth-store';

/**
 * Module: WizardLayout — reusable wrapper that pairs OrchestratorChat with a
 * WizardStepsTracker context panel. Progress is driven entirely by `todo_update`
 * SSE events — there is no manual step navigation.
 */

// ── Props ──────────────────────────────────────────────────────────

/** Configuration for the wizard layout shell. */
interface WizardLayoutProps {
  theme: Theme;
  isMobile?: boolean;
  onClose?: () => void;
  background?: string;
  /** Override the default ticket-type suggestion pills. */
  suggestions?: LandingSuggestion[];
  /** Show the history sidebar panel. Default: false. */
  showHistory?: boolean;
}

// ── Component ──────────────────────────────────────────────────────

/** Composes OrchestratorChat + WizardStepsTracker into a full-page wizard experience. Manages plan history, reset, and context panel open/close state. Memoized via React.memo. */
const WizardLayout: React.FC<WizardLayoutProps> = ({
  theme,
  isMobile = false,
  onClose,
  background,
  suggestions: externalSuggestions,
  showHistory = false,
}) => {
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
      <Box>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 400,
            lineHeight: 1.25,
            background: `linear-gradient(90deg, ${theme.palette.primary.main}, #a855f7)`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Hello, {greetingName}
        </Typography>
        <Typography
          variant="h5"
          sx={{
            mt: 1,
            fontWeight: 400,
            color: alpha(theme.palette.text.primary, 0.7),
          }}
        >
          What would you like to build?
        </Typography>
      </Box>
    ),
    [greetingName, theme],
  );

  // ── Landing Suggestions ──────────────────────────────────────────────
  const landingSuggestions = useMemo<LandingSuggestion[]>(
    () => [
      {
        label: 'Create ticket type',
        icon: faPlus,
        query: 'Create a new ticket type with fields, statuses, and role permissions',
        actionValue: 'create',
      },
      {
        label: 'Edit ticket type',
        icon: faPenToSquare,
        query: 'I need to make some changes to a ticket type I already have',
        actionValue: 'edit',
      },
      {
        label: 'Build forms',
        icon: faRectangleList,
        query: 'Create a form by defining its sections, fields, and validations',
      },
      {
        label: 'Configure statuses',
        icon: faListCheck,
        query: 'Configure statuses and their transitions for a ticket type',
      },
      {
        label: 'Manage notifications',
        icon: faBell,
        query: 'Configure notification rules by defining triggers, recipients, and channels',
      },
      {
        label: 'Manage permissions',
        icon: faShieldCheck,
        query: 'Configure permissions by assigning role-based access at the field, section, and status level',
      },
    ],
    [theme.palette.primary.main],
  );

  // ── Plan History & SSE ───────────────────────────────────────────────
  // Running plan history fed by orchestrator SSE `todo_update` events.
  const [planHistory, setPlanHistory] = useState<PlanHistoryItem[]>([]);

  const handleTodosChange = useCallback((todos: TodoItem[]) => {
    setPlanHistory((prev) => mergePlanHistory(todos, prev));
  }, []);

  const handleClearFailed = useCallback(() => {
    setPlanHistory((prev) => prev.filter((t) => t.status !== 'failed'));
  }, []);

  // Auto-open the context panel on desktop when the stepper has content,
  // so the user sees plan progress without manually toggling.
  const stepperHasContent = planHistory.length > 0 || showFullStepper;
  useEffect(() => {
    if (!isMobile && stepperHasContent && !panelOpen) {
      setPanelOpen(true);
    }
  }, [stepperHasContent, isMobile]);

  // Expand the stepper to show all stages once the first stage (type_basics)
  // appears in history — signals the orchestrator is executing a full plan.
  useEffect(() => {
    if (showFullStepper) return;
    if (planHistory.some((t) => t.stageId === 'type_basics')) {
      setShowFullStepper(true);
    }
  }, [planHistory, showFullStepper]);

  // ── Derived State ────────────────────────────────────────────────────

  const totalSteps = WIZARD_STEPS.length;

  const currentStep = useMemo(() => {
    if (planHistory.length === 0) return 0;
    const statuses = deriveStageStatuses(planHistory);
    const firstActive = statuses.findIndex(
      (s) => s === 'active' || s === 'pending',
    );
    if (firstActive >= 0) return firstActive;
    return totalSteps - 1;
  }, [planHistory, totalSteps]);

  const [chatResetKey, bumpChatResetKey] = useReducer((c: number) => c + 1, 0);

  const handleReset = useCallback((resetChat: () => void) => {
    resetChat();
    setPlanHistory([]);
    setPanelOpen(false);
    setShowFullStepper(false);
    bumpChatResetKey();
  }, []);

  const handleConversationLoad = useCallback(() => {
    setPlanHistory([]);
    setPanelOpen(false);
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
      resetTooltip="Reset"
      showHistory={showHistory}
      showLandingHero
      landingHeadline={landingHeadline}
      landingSuggestions={externalSuggestions ?? landingSuggestions}
      onClose={onClose}
      background={background}
      contextPanelOpen={!isMobile && panelOpen}
      onContextPanelOpenChange={setPanelOpen}
      contextPanelTitle="Steps to follow"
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
              Each step will appear here as the orchestrator works through your request.
            </Typography>
          </Box>
        ) : (
          <WizardStepsTracker
            theme={theme}
            steps={WIZARD_STEPS}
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

export default React.memo(WizardLayout);
