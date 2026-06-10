'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, Typography, alpha, type Theme } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircle,
  faRocket,
  faPenField,
  faFileLines,
  faDiagramProject,
  faShieldCheck,
  faBell,
  faLink,
  faChevronDown,
  faClockRotateLeft,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { WorkflowStep } from '../../utils/workflow-types';
import {
  deriveStageStatuses,
  deriveChildStatuses,
  getStageItems,
  getHistoryItems,
  getHistoryStageStatus,
  type WorkflowStage,
  type PlanHistoryItem,
  type StageStatus,
} from '../../utils/workflow-stages';
import type { ExecutionMode } from '../../types/orchestrator';

/** Module: WorkflowTracker — vertical step-progress panel driven by orchestrator SSE todo_update events. */

// ---------------------------------------------------------------------------
// Vertical stepper with sub-step accordion.
//
// Two drivers, in priority order:
//  1. `planHistory` (from SSE `todo_update`) — authoritative when non-empty.
//     Each workflow step maps 1:1 to a WORKFLOW_STAGE, and its status
//     (pending / active / done / skipped) is derived from the merged plan
//     history using the same rules as the reference `frontend.html`.
//  2. Click-driven `currentStep` / `subStepState` / `skippedSteps` — fallback
//     when the backend hasn't emitted any todos yet (pre-first-tool-call).
// ---------------------------------------------------------------------------

// ── Step circle style helpers ─────────────────────────────────────

/**
 * Returns background, border, and color CSS for a step circle based on its
 * derived status. The `variant` parameter selects between the two sizing
 * contexts — 'main' for top-level step & history circles (1.5px borders,
 * lower alpha fills) and 'sub' for child sub-step circles (mixed 1/1.5px
 * borders, higher alpha fills).
 */
function getStepCircleSx(
  status: StageStatus,
  theme: Theme,
  accent: string,
  variant: 'main' | 'sub' = 'main',
): { background: string; border: string; color: string } {
  if (variant === 'sub') {
    switch (status) {
      case 'skipped':
        return {
          background: 'transparent',
          border: `1px dashed ${alpha(theme.palette.text.disabled, 0.4)}`,
          color: theme.palette.text.disabled,
        };
      case 'done':
        return {
          background: alpha(theme.palette.success.main, 0.15),
          border: `1.5px solid ${theme.palette.success.main}`,
          color: theme.palette.success.main,
        };
      case 'active':
        return {
          background: alpha(accent, 0.15),
          border: `1.5px solid ${accent}`,
          color: accent,
        };
      default:
        return {
          background: 'transparent',
          border: `1px solid ${alpha(theme.palette.text.secondary, 0.35)}`,
          color: theme.palette.text.disabled,
        };
    }
  }

  // variant === 'main' (top-level steps & history)
  switch (status) {
    case 'skipped':
      return {
        background: 'transparent',
        border: `1.5px dashed ${alpha(theme.palette.text.disabled, 0.5)}`,
        color: theme.palette.text.disabled,
      };
    case 'done':
      return {
        background: alpha(theme.palette.success.main, 0.08),
        border: `1.5px solid ${theme.palette.success.main}`,
        color: theme.palette.success.main,
      };
    case 'active':
      return {
        background: alpha(accent, 0.08),
        border: `1.5px solid ${accent}`,
        color: accent,
      };
    default:
      return {
        background: 'transparent',
        border: `1.5px solid ${alpha(theme.palette.text.secondary, 0.4)}`,
        color: theme.palette.text.secondary,
      };
  }
}

// ── Helpers ────────────────────────────────────────────────────────

const EMPTY_SKIPPED = new Set<number>();

/** Maps each workflow step index to its corresponding FontAwesome icon. */
const STEP_ICONS: IconProp[] = [
  faRocket as IconProp,
  faPenField as IconProp,
  faFileLines as IconProp,
  faDiagramProject as IconProp,
  faShieldCheck as IconProp,
  faBell as IconProp,
  faLink as IconProp,
];

// ── Props ──────────────────────────────────────────────────────────

/** Tracks the current sub-step position, skip set, and accordion state within a parent step. */
export interface SubStepState {
  parentIndex: number;
  current: number;
  skipped: Set<number>;
  expanded: boolean;
}

/** Configuration for the workflow step tracker display. */
interface WorkflowTrackerProps {
  /** MUI theme instance used for palette colours and spacing. */
  theme: Theme;
  /** Ordered list of workflow steps (labels, sub-steps) that define the stepper skeleton. */
  steps: WorkflowStep[];
  /** Tool/rule-type → step mapping for the active workflow. */
  workflowStages: WorkflowStage[];
  /** Zero-based index of the currently active step (click-driven fallback). */
  currentStep: number;
  /**
   * Indices of steps the user chose to skip.
   * NOTE: the default `new Set()` creates a fresh reference on every render;
   * callers should memoize if referential stability matters for downstream effects.
   */
  skippedSteps?: Set<number>;
  /** Active sub-step accordion state — null when no sub-steps are expanded. */
  subStepState?: SubStepState | null;
  /** SSE-sourced plan history items; when non-empty these override click-driven status. */
  planHistory?: PlanHistoryItem[];
  /** Current execution mode — drives accent colour (copilot = info, autopilot = primary). */
  executionMode?: ExecutionMode;
  /**
   * When true every step/sub-step is rendered regardless of activity status.
   * When false (default) only active, done, or populated steps are visible —
   * this gates between a minimal "progress so far" view and the full stepper.
   */
  showAllStages?: boolean;
}

// ── Shared item row ───────────────────────────────────────────────

interface PlanItemRowProps {
  item: PlanHistoryItem;
  theme: Theme;
  accent: string;
  showBottomLine: boolean;
  isLastItem: boolean;
  /** Dot/connector size variant — 'normal' for stage/history, 'small' for sub-steps. */
  size?: 'normal' | 'small';
}

function deriveItemColor(
  status: string,
  theme: Theme,
  accent: string,
): string {
  if (status === 'failed') return theme.palette.warning.main;
  if (status === 'completed') return theme.palette.success.main;
  // "cancelled" is treated as a "paused active" step — not a terminal state.
  // The user pressed Stop mid-execution and can resume from the action bar,
  // so we render it in the same info color as pending/in_progress and DROP
  // the strike-through. Once the user drops the step via the Cancel button
  // or confirms a replacement plan, the backend removes it entirely.
  if (status === 'pending' || status === 'in_progress' || status === 'cancelled') {
    return theme.palette.primary.main;
  }
  return theme.palette.text.disabled;
}

const PlanItemRow = React.memo<PlanItemRowProps>(
  ({ item, theme, accent, showBottomLine, isLastItem, size = 'normal' }) => {
    const color = deriveItemColor(item.status, theme, accent);
    // Treat cancelled as another "active" sub-state so it renders identically
    // to pending — the user perceives it as "paused, waiting for me to
    // decide", not as a terminal failure-style entry.
    const isActive =
      item.status === 'pending'
      || item.status === 'in_progress'
      || item.status === 'cancelled';
    const isFailed = item.status === 'failed';
    const isDone = item.status === 'completed';
    const dotSize = size === 'small' ? 6 : 8;
    const topHeight = size === 'small' ? 8 : 10;
    const py = size === 'small' ? 0.3 : 0.4;

    return (
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <Box
          sx={{
            width: 32,
            minWidth: 32,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <Box sx={{ width: 2, height: topHeight, background: alpha(color, 0.35) }} />
          <Box
            sx={{
              width: dotSize,
              height: dotSize,
              borderRadius: '50%',
              background: color,
              flexShrink: 0,
            }}
          />
          {showBottomLine && (
            <Box
              sx={{
                width: 2,
                flex: 1,
                minHeight: isLastItem ? 10 : 6,
                background: alpha(color, 0.35),
              }}
            />
          )}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, py }}>
          <Typography
            sx={{
              fontSize: 14,
              lineHeight: 1.4,
              fontWeight: isFailed || isActive ? 500 : 400,
              color: isFailed
                ? theme.palette.warning.main
                : isDone
                  ? theme.palette.success.main
                  : isActive
                    ? theme.palette.primary.main
                    : theme.palette.text.secondary,
              wordBreak: 'break-word',
            }}
          >
            {item.content}
          </Typography>
        </Box>
      </Box>
    );
  },
);

// ── Component ──────────────────────────────────────────────────────

/**
 * Renders a vertical step-progress tracker for the orchestrator workstream.
 * Steps, sub-steps, and stage items reflect real-time plan execution status
 * derived from SSE todo_update events.
 *
 * When `planHistory` is provided and non-empty it is the authoritative source
 * for every step's status. Otherwise the component falls back to the
 * click-driven `currentStep` / `subStepState` / `skippedSteps` props.
 */
const WorkflowTracker: React.FC<WorkflowTrackerProps> = ({
  theme,
  steps,
  workflowStages,
  currentStep,
  skippedSteps = EMPTY_SKIPPED,
  subStepState,
  planHistory,
  executionMode,
  showAllStages = false,
}) => {
  const accent = (executionMode === 'copilot'
    ? theme.palette.info
    : theme.palette.primary
  ).main;
  const usePlan = (planHistory?.length ?? 0) > 0;
  const isLastStep = currentStep === steps.length - 1;

  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set());

  const stageStatuses: StageStatus[] = useMemo(
    () => (usePlan ? deriveStageStatuses(planHistory!, workflowStages) : []),
    [usePlan, planHistory, workflowStages],
  );

  /** Auto-expand the accordion for the step that owns the current sub-step. */
  useEffect(() => {
    if (subStepState?.parentIndex != null) {
      setExpandedSteps((prev) => {
        if (prev.has(subStepState.parentIndex)) return prev;
        return new Set(prev).add(subStepState.parentIndex);
      });
    }
  }, [subStepState?.parentIndex]);

  /** Auto-expand parent steps whose children become active/done via SSE updates. */
  useEffect(() => {
    if (!usePlan) return;
    setExpandedSteps((prev) => {
      let next: Set<number> | null = null;
      for (let i = 0; i < workflowStages.length; i++) {
        const stage = workflowStages[i];
        if (!stage.children) continue;
        const childStatuses = deriveChildStatuses(stage, planHistory!);
        const anyActive = childStatuses.some((s) => s === 'active' || s === 'done');
        if (anyActive && !prev.has(i)) {
          if (!next) next = new Set(prev);
          next.add(i);
        }
      }
      return next ?? prev;
    });
  }, [usePlan, planHistory]);

  /** Toggle a step's sub-step accordion open/closed. */
  const toggleExpand = useCallback((stepIndex: number) => {
    setExpandedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepIndex)) next.delete(stepIndex);
      else next.add(stepIndex);
      return next;
    });
  }, []);

  // Determine which step indices are visible in the stepper.
  // When `showAllStages` is true every step is shown (full stepper mode).
  // Otherwise only steps whose derived status is active/done *or* that have
  // at least one stage item are included — this keeps the tracker compact,
  // revealing steps progressively as the plan executes.
  const visibleIndices = useMemo(
    () =>
      showAllStages
        ? steps.map((_, i) => i)
        : steps
            .map((_, i) => i)
            .filter((i) => {
              const status = stageStatuses[i] ?? 'pending';
              const items = usePlan
                ? getStageItems(workflowStages[i]?.id ?? '', planHistory!)
                : [];
              return status === 'active' || status === 'done' || items.length > 0;
            }),
    [showAllStages, steps, stageStatuses, usePlan, workflowStages, planHistory],
  );

  /** Plan items that belong to the catch-all "History" stage (no matching workflow stage). */
  const historyItems = useMemo(
    () => (usePlan ? getHistoryItems(planHistory!) : []),
    [usePlan, planHistory],
  );

  if (visibleIndices.length === 0 && historyItems.length === 0) return null;

  // ── Render ──
  return (
    <Box>
      {visibleIndices.map((i, visibleIdx) => {
        const st = steps[i];
        const hasSubSteps = !!st.subSteps && st.subSteps.length > 0;
        const isLastVisible = visibleIdx === visibleIndices.length - 1 && historyItems.length === 0;

        // ------ Resolve per-step status ------
        let isDone: boolean;
        let isActive: boolean;
        let isSkipped: boolean;
        if (usePlan) {
          const s = stageStatuses[i] ?? 'pending';
          isDone = s === 'done';
          isActive = s === 'active';
          isSkipped = s === 'skipped';
        } else {
          isSkipped = skippedSteps.has(i);
          const isSubStepParent = subStepState?.parentIndex === i;
          const parentDone =
            !isSkipped &&
            !isSubStepParent &&
            (i < currentStep || (isLastStep && i === currentStep));
          isDone = hasSubSteps
            ? parentDone
            : !isSkipped && (i < currentStep || (isLastStep && i === currentStep));
          isActive = hasSubSteps
            ? isSubStepParent
            : i === currentStep && !isLastStep && !isSkipped;
        }

        const isExpanded = hasSubSteps && expandedSteps.has(i);

        // ------ Stage-anchored items (SSE mode) ------
        const stageItems = usePlan
          ? getStageItems(workflowStages[i]?.id ?? '', planHistory!)
          : [];

        const showStepConnector =
          !isLastVisible && !isExpanded && stageItems.length === 0;
        return (
          <React.Fragment key={i}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Box
                sx={{
                  width: 32,
                  minWidth: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease',
                    ...getStepCircleSx(
                      isSkipped ? 'skipped' : isDone ? 'done' : isActive ? 'active' : 'pending',
                      theme,
                      accent,
                    ),
                  }}
                >
                  <FontAwesomeIcon
                    icon={STEP_ICONS[i] ?? (faCircle as IconProp)}
                    style={{
                      fontSize: 14,
                      ...(isSkipped && { opacity: 0.5 }),
                    }}
                  />
                </Box>
              </Box>

              <Box
                onClick={hasSubSteps ? () => toggleExpand(i) : undefined}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  cursor: hasSubSteps ? 'pointer' : 'default',
                  userSelect: 'none',
                  '&:hover': hasSubSteps ? { opacity: 0.8 } : {},
                }}
              >
                <Typography
                  sx={{
                    fontSize: 16,
                    fontWeight: isActive ? 600 : isDone ? 600 : 500,
                    lineHeight: '14px',
                    transition: 'color 0.3s ease',
                    ...(isSkipped
                      ? {
                          color: theme.palette.text.disabled,
                          textDecoration: 'line-through',
                          fontStyle: 'italic',
                        }
                      : {
                          color: isDone
                            ? theme.palette.success.main
                            : isActive
                              ? accent
                              : theme.palette.text.secondary,
                        }),
                  }}
                >
                  {st.label}
                  {isSkipped && ' (skipped)'}
                </Typography>
                {hasSubSteps && (
                  <FontAwesomeIcon
                    icon={faChevronDown as IconProp}
                    style={{
                      fontSize: 10,
                      color: isDone
                        ? theme.palette.success.main
                        : isActive
                          ? accent
                          : theme.palette.text.disabled,
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s ease',
                    }}
                  />
                )}
              </Box>
            </Box>

            {showStepConnector && (
              <Box sx={{ display: 'flex' }}>
                <Box
                  sx={{
                    width: 32,
                    minWidth: 32,
                    display: 'flex',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Box
                    sx={{
                      width: 2,
                      height: 16,
                      background: alpha(theme.palette.text.secondary, 0.25),
                    }}
                  />
                </Box>
              </Box>
            )}

            {stageItems.length > 0 && (
              <Box>
                {stageItems.map((item, itemIdx) => (
                  <PlanItemRow
                    key={item.id}
                    item={item}
                    theme={theme}
                    accent={accent}
                    showBottomLine={!(i === steps.length - 1 && itemIdx === stageItems.length - 1)}
                    isLastItem={itemIdx === stageItems.length - 1}
                  />
                ))}
              </Box>
            )}

            {/* IIFE: computes the visible sub-step list and renders the sub-step accordion tree conditionally. */}
            {isExpanded && (() => {
              const allSubs = st.subSteps!;
              // Same showAllStages gate as the parent: show all sub-steps or
              // only those with active/done status or populated stage items.
              const visibleSubIndices = showAllStages
                ? allSubs.map((_, si) => si)
                : allSubs
                    .map((_, si) => si)
                    .filter((si) => {
                      if (!usePlan) return true;
                      const parentStage = workflowStages[i];
                      const status =
                        parentStage?.children?.[si] && planHistory
                          ? deriveChildStatuses(parentStage, planHistory)[si]
                          : 'pending';
                      const subStageId =
                        parentStage?.children?.[si]?.id ?? '';
                      const items = subStageId
                        ? getStageItems(subStageId, planHistory!)
                        : [];
                      return (
                        status === 'active' ||
                        status === 'done' ||
                        items.length > 0
                      );
                    });

              if (visibleSubIndices.length === 0) return null;

              return (
                <Box>
                  {visibleSubIndices.map((si, visibleSubIdx) => {
                    const sub = allSubs[si];
                    let subDone: boolean;
                    let subActive: boolean;
                    let subSkipped: boolean;
                    if (usePlan) {
                      const parentStage = workflowStages[i];
                      const childStatus =
                        parentStage?.children?.[si] && planHistory
                          ? deriveChildStatuses(parentStage, planHistory)[si]
                          : 'pending';
                      subDone = childStatus === 'done';
                      subActive = childStatus === 'active';
                      subSkipped = childStatus === 'skipped';
                    } else {
                      const isSubStepParent = subStepState?.parentIndex === i;
                      subSkipped =
                        isSubStepParent && subStepState
                          ? subStepState.skipped.has(si)
                          : false;
                      subDone =
                        isDone ||
                        (isSubStepParent && subStepState
                          ? !subSkipped && si < subStepState.current
                          : false);
                      subActive =
                        isSubStepParent && subStepState
                          ? si === subStepState.current && !subSkipped
                          : false;
                    }

                    const isLastSub =
                      visibleSubIdx === visibleSubIndices.length - 1;

                  const subStageId = workflowStages[i]?.children?.[si]?.id ?? '';
                  const subItems =
                    usePlan && subStageId
                      ? getStageItems(subStageId, planHistory!)
                      : [];

                  return (
                    <React.Fragment key={si}>
                      <Box sx={{ display: 'flex', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 32,
                            minWidth: 32,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Box
                            sx={{
                              width: 2,
                              height: 12,
                              background: alpha(theme.palette.text.secondary, 0.25),
                            }}
                          />
                          <Box
                            sx={{
                              width: 22,
                              height: 22,
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              transition: 'background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease',
                              ...getStepCircleSx(
                                subSkipped ? 'skipped' : subDone ? 'done' : subActive ? 'active' : 'pending',
                                theme,
                                accent,
                                'sub',
                              ),
                            }}
                          >
                            <Typography
                              sx={{ fontSize: 10, fontWeight: 700, color: 'inherit' }}
                            >
                              {si + 1}
                            </Typography>
                          </Box>
                          {(!isLastSub || i < steps.length - 1) && (
                            <Box
                              sx={{
                                width: 2,
                                flex: 1,
                                minHeight: isLastSub ? 16 : 0,
                                background: alpha(theme.palette.text.secondary, 0.25),
                              }}
                            />
                          )}
                        </Box>

                        <Box sx={{ py: 0.25, pt: '14px', flex: 1, minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontSize: 16,
                              lineHeight: '22px',
                              fontWeight: subActive ? 600 : subDone ? 500 : 400,
                              transition: 'color 0.3s ease',
                              ...(subSkipped
                                ? {
                                    color: theme.palette.text.disabled,
                                    textDecoration: 'line-through',
                                    fontStyle: 'italic',
                                  }
                                : {
                                    color: subDone
                                      ? theme.palette.success.main
                                      : subActive
                                        ? accent
                                        : theme.palette.text.secondary,
                                  }),
                            }}
                          >
                            {sub.label}
                            {subSkipped && ' (skipped)'}
                          </Typography>
                        </Box>
                      </Box>

                      {subItems.length > 0 && (
                        <Box>
                          {subItems.map((item, itemIdx) => (
                            <PlanItemRow
                              key={item.id}
                              item={item}
                              theme={theme}
                              accent={accent}
                              size="small"
                              showBottomLine={!(itemIdx === subItems.length - 1 && isLastSub && i === steps.length - 1)}
                              isLastItem={itemIdx === subItems.length - 1}
                            />
                          ))}
                        </Box>
                      )}
                    </React.Fragment>
                  );
                })}
                </Box>
              );
            })()}
          </React.Fragment>
        );
      })}

      {/* History — catch-all for items not matching any workflow stage.
          IIFE: derives the history stage status and renders the "History" heading plus its child items. */}
      {historyItems.length > 0 && (() => {
        const historyStatus = getHistoryStageStatus(planHistory!);
        const isDone = historyStatus === 'done';
        const isActive = historyStatus === 'active';

        return (
          <Box sx={{ mt: 1 }}>
            {visibleIndices.length > 0 && (
              <Box sx={{ display: 'flex' }}>
                <Box sx={{ width: 32, minWidth: 32, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                  <Box sx={{ width: 2, height: 16, background: alpha(theme.palette.text.secondary, 0.25) }} />
                </Box>
              </Box>
            )}
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Box sx={{ width: 32, minWidth: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease',
                    ...getStepCircleSx(
                      isDone ? 'done' : isActive ? 'active' : 'pending',
                      theme,
                      accent,
                    ),
                  }}
                >
                  <FontAwesomeIcon icon={faClockRotateLeft as IconProp} style={{ fontSize: 14 }} />
                </Box>
              </Box>
              <Typography
                sx={{
                  fontSize: 16,
                  fontWeight: isActive ? 600 : isDone ? 600 : 500,
                  lineHeight: '14px',
                  transition: 'color 0.3s ease',
                  color: isDone ? theme.palette.success.main : isActive ? accent : theme.palette.text.secondary,
                }}
              >
                History
              </Typography>
            </Box>

            {historyItems.map((item, itemIdx) => (
              <PlanItemRow
                key={item.id}
                item={item}
                theme={theme}
                accent={accent}
                showBottomLine={itemIdx < historyItems.length - 1}
                isLastItem={itemIdx === historyItems.length - 1}
              />
            ))}
          </Box>
        );
      })()}
    </Box>
  );
};

/** Memoised export — re-renders only when props change by shallow comparison. */
export default React.memo(WorkflowTracker);
