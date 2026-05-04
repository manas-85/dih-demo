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
import { WIZARD_STEPS } from '../utils/wizard-data';
import {
  deriveStageStatuses,
  mergePlanHistory,
  type PlanHistoryItem,
} from '../utils/workflow-stages';
import WizardStepsTracker from './wizard-steps-tracker';
import OrchestratorChat, { type OrchestratorChatHandle } from '../../../orchestrator/components/orchestrator-chat';
import type { Suggestion as LandingSuggestion } from '../../../orchestrator/components/landing-hero';
import type { ExecutionMode, TodoItem } from '../../../orchestrator/types/orchestrator';
import { useAuthStore } from 'src/lib/stores/auth-store';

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
  // Drawer is closed by default. It opens the moment the user sends any
  // message — either via an initial-action button or a free-form prompt.
  const [panelOpen, setPanelOpen] = useState(false);

  // Whether to render the full predefined 7-stage stepper. Only set when the
  // user enters via the "Create new" / "Edit existing" buttons. Free-form
  // queries leave this false, and the stepper instead shows only the stages
  // the orchestrator actually touches via SSE.
  const [showFullStepper, setShowFullStepper] = useState(false);
  const chatRef = useRef<OrchestratorChatHandle>(null);

  // Persisted execution mode — survives the `chatResetKey` remount so reset
  // does not snap the user's Copilot/Orchestrate choice back to the default.
  // Defaults to 'orchestrate' since the wizard is launched from the
  // "Create with orchestrator" CTA on the ticket-types page.
  const [executionMode, setExecutionModeState] = useState<ExecutionMode>('orchestrate');

  // ---- Personalized greeting --------------------------------------------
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

  // ---- Ticket-type-focused suggestion chips ------------------------------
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

  // Running plan history fed by orchestrator SSE `todo_update` events.
  // Drives the step tracker.
  const [planHistory, setPlanHistory] = useState<PlanHistoryItem[]>([]);

  const handleTodosChange = useCallback((todos: TodoItem[]) => {
    setPlanHistory((prev) => mergePlanHistory(todos, prev));
  }, []);

  const handleClearFailed = useCallback(() => {
    setPlanHistory((prev) => prev.filter((t) => t.status !== 'failed'));
  }, []);

  // Auto-open the panel exactly when the stepper has something real to show
  // — i.e. the orchestrator has emitted a plan, or we've flipped into the
  // full predefined stepper. Until then the panel stays closed (matches
  // the empty-placeholder gate in `contextPanelExtra`).
  const stepperHasContent = planHistory.length > 0 || showFullStepper;
  useEffect(() => {
    if (!isMobile && stepperHasContent && !panelOpen) {
      setPanelOpen(true);
    }
  }, [stepperHasContent, isMobile]);

  // Plan-driven stepper visibility — generic, no string matching.
  // When the orchestrator's plan touches the `type_basics` stage
  // (i.e. it scheduled `admin_create_ticket_type` or
  // `admin_update_ticket_type`), the user is creating/updating the
  // ticket type itself, so we reveal the full predefined stepper.
  // Any other plan (just fields, just statuses, etc.) leaves it on
  // the deviated path. The mapping lives in WORKFLOW_STAGES, so
  // backend tool changes flow through automatically.
  useEffect(() => {
    if (showFullStepper) return;
    if (planHistory.some((t) => t.stageId === 'type_basics')) {
      setShowFullStepper(true);
    }
  }, [planHistory, showFullStepper]);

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
    setShowFullStepper(false);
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
      showLandingHero
      landingHeadline={landingHeadline}
      landingSuggestions={landingSuggestions}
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
    />
  );
};

export default React.memo(WizardLayout);
