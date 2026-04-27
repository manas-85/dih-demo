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
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { WizardStep } from '../utils/wizard-data';
import {
  WORKFLOW_STAGES,
  deriveStageStatuses,
  deriveChildStatuses,
  getStageItems,
  type PlanHistoryItem,
  type StageStatus,
} from '../utils/workflow-stages';

// ---------------------------------------------------------------------------
// Vertical stepper with sub-step accordion.
//
// Two drivers, in priority order:
//  1. `planHistory` (from SSE `todo_update`) — authoritative when non-empty.
//     Each wizard step maps 1:1 to a WORKFLOW_STAGE, and its status
//     (pending / active / done / skipped) is derived from the merged plan
//     history using the same rules as the reference `frontend.html`.
//  2. Click-driven `currentStep` / `subStepState` / `skippedSteps` — fallback
//     when the backend hasn't emitted any todos yet (pre-first-tool-call).
// ---------------------------------------------------------------------------

const STEP_ICONS: IconProp[] = [
  faRocket as IconProp,
  faPenField as IconProp,
  faFileLines as IconProp,
  faDiagramProject as IconProp,
  faShieldCheck as IconProp,
  faBell as IconProp,
  faLink as IconProp,
];

export interface SubStepState {
  parentIndex: number;
  current: number;
  skipped: Set<number>;
  expanded: boolean;
}

interface WizardStepsTrackerProps {
  theme: Theme;
  steps: WizardStep[];
  currentStep: number;
  skippedSteps?: Set<number>;
  subStepState?: SubStepState | null;
  /**
   * Running plan history merged from orchestrator `todo_update` events.
   * When non-empty, drives per-stage status instead of `currentStep`.
   */
  planHistory?: PlanHistoryItem[];
  /** Drives the active/done accent color — pink for orchestrate, blue for copilot. */
  executionMode?: import('@/app/dashboard/orchestrator/types/orchestrator').ExecutionMode;
  /**
   * When true, render the full predefined stepper — all `steps` rows show,
   * with derived statuses for each. When false (default), only stages the
   * orchestrator has actually touched are rendered, and the tracker stays
   * hidden entirely until any SSE activity arrives.
   */
  showAllStages?: boolean;
}

const WizardStepsTracker: React.FC<WizardStepsTrackerProps> = ({
  theme,
  steps,
  currentStep,
  skippedSteps = new Set(),
  subStepState,
  planHistory,
  executionMode,
  showAllStages = false,
}) => {
  // Active/in-progress accent — pink for orchestrate, blue for copilot.
  // Done stays green; skipped/pending stay neutral.
  const accent = (executionMode === 'copilot'
    ? theme.palette.info
    : theme.palette.primary
  ).main;
  const usePlan = (planHistory?.length ?? 0) > 0;
  const isLastStep = currentStep === steps.length - 1;

  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set());

  // ---- SSE-driven status rollups (memoised) -----------------------------
  const stageStatuses: StageStatus[] = useMemo(
    () => (usePlan ? deriveStageStatuses(planHistory!) : []),
    [usePlan, planHistory],
  );

  // Auto-expand any stage that has active children so users see where the
  // backend is working — parallels the click-driven subStepState behaviour.
  useEffect(() => {
    if (subStepState?.parentIndex != null) {
      setExpandedSteps((prev) => {
        if (prev.has(subStepState.parentIndex)) return prev;
        return new Set(prev).add(subStepState.parentIndex);
      });
    }
  }, [subStepState?.parentIndex]);

  useEffect(() => {
    if (!usePlan) return;
    setExpandedSteps((prev) => {
      let next: Set<number> | null = null;
      for (let i = 0; i < WORKFLOW_STAGES.length; i++) {
        const stage = WORKFLOW_STAGES[i];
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

  const toggleExpand = useCallback((stepIndex: number) => {
    setExpandedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepIndex)) next.delete(stepIndex);
      else next.add(stepIndex);
      return next;
    });
  }, []);

  // Two modes:
  //   • Full stepper (showAllStages=true): render every predefined stage
  //     in `steps` regardless of plan activity. Used when the user enters
  //     via the "Create new" / "Edit existing" wizard buttons.
  //   • Deviated stepper (default): only render stages the orchestrator
  //     has actually touched (active/done, or with stage items). Stages
  //     that `deriveStageStatuses` auto-marked 'skipped' (pending stages
  //     positioned before a later-touched stage) are intentionally
  //     excluded — the user didn't ask for them, so they shouldn't show.
  //     The whole tracker stays hidden until real activity arrives.
  const visibleIndices = showAllStages
    ? steps.map((_, i) => i)
    : steps
        .map((_, i) => i)
        .filter((i) => {
          const status = stageStatuses[i] ?? 'pending';
          const items = usePlan
            ? getStageItems(WORKFLOW_STAGES[i]?.id ?? '', planHistory!)
            : [];
          return status === 'active' || status === 'done' || items.length > 0;
        });

  if (visibleIndices.length === 0) return null;

  return (
    <Box>
      {visibleIndices.map((i, visibleIdx) => {
        const st = steps[i];
        const hasSubSteps = !!st.subSteps && st.subSteps.length > 0;
        const isLastVisible = visibleIdx === visibleIndices.length - 1;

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
          ? getStageItems(WORKFLOW_STAGES[i]?.id ?? '', planHistory!)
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
                    transition: 'all 0.3s ease',
                    ...(isSkipped
                      ? {
                          background: 'transparent',
                          color: theme.palette.text.disabled,
                          border: `1.5px dashed ${alpha(theme.palette.text.disabled, 0.5)}`,
                        }
                      : isDone
                        ? {
                            background: alpha(theme.palette.success.main, 0.08),
                            color: theme.palette.success.main,
                            border: `1.5px solid ${theme.palette.success.main}`,
                          }
                        : isActive
                          ? {
                              background: alpha(accent, 0.08),
                              color: accent,
                              border: `1.5px solid ${accent}`,
                            }
                          : {
                              background: 'transparent',
                              color: theme.palette.text.secondary,
                              border: `1.5px solid ${alpha(theme.palette.text.secondary, 0.4)}`,
                            }),
                  }}
                >
                  {/* Always render the stage's own icon — only the surrounding
                      color/border switches with status. Done is signalled by
                      the green ring + green icon, not a checkmark swap. */}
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
                    fontSize: 14,
                    fontWeight: isActive ? 600 : isDone ? 500 : 400,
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

            {/* Connector line between steps — rendered as a sibling after
                the step row (rather than inside the icon column) so the row
                itself can use alignItems:'center' to keep the circle and
                title vertically aligned. */}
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

            {/* Stage-anchored items (live tool calls) — SSE mode only.
                Each item reuses the parent's 32px icon column so its bullet
                sits directly on the stepper line (same vertical axis as the
                parent circle's center at x=16). */}
            {stageItems.length > 0 && (
              <Box>
                {stageItems.map((item, itemIdx) => {
                  const itemDone = item.status === 'completed';
                  const itemFailed = item.status === 'failed';
                  const itemActive =
                    item.status === 'pending' || item.status === 'in_progress';
                  const color = itemFailed
                    ? theme.palette.error.main
                    : itemDone
                      ? theme.palette.success.main
                      : itemActive
                        ? accent
                        : theme.palette.text.disabled;
                  const isLastOfLastStage =
                    i === steps.length - 1 && itemIdx === stageItems.length - 1;
                  const isLastItem = itemIdx === stageItems.length - 1;
                  const showBottomLine = !isLastOfLastStage;
                  return (
                    <Box
                      key={item.id}
                      sx={{ display: 'flex', gap: 1.5 }}
                    >
                      {/* Icon column — 32px wide, matches parent step column
                          so the bullet lands on the stepper line. */}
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
                            height: 10,
                            background: alpha(color, 0.35),
                          }}
                        />
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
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
                      <Box sx={{ flex: 1, minWidth: 0, py: 0.4 }}>
                        <Typography
                          sx={{
                            fontSize: 12,
                            lineHeight: 1.4,
                            fontWeight: itemFailed || itemActive ? 500 : 400,
                            color: itemFailed
                              ? theme.palette.error.main
                              : itemDone
                                ? theme.palette.success.main
                                : itemActive
                                  ? accent
                                  : theme.palette.text.secondary,
                            wordBreak: 'break-word',
                          }}
                        >
                          {item.content}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            )}

            {isExpanded && (() => {
              // Filter sub-steps the same way as parent stages: in deviated
              // mode (default), only render children the user actually
              // touched — active/done or with their own items. This keeps
              // expanded parents like "Permissions > Access Control" from
              // listing untouched siblings ("Field Visibility", "Section
              // Control"). When showAllStages is true, every child renders.
              const allSubs = st.subSteps!;
              const visibleSubIndices = showAllStages
                ? allSubs.map((_, si) => si)
                : allSubs
                    .map((_, si) => si)
                    .filter((si) => {
                      if (!usePlan) return true;
                      const parentStage = WORKFLOW_STAGES[i];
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
                    // ------ Resolve per-substep status ------
                    let subDone: boolean;
                    let subActive: boolean;
                    let subSkipped: boolean;
                    if (usePlan) {
                      const parentStage = WORKFLOW_STAGES[i];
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

                  // Sub-stage items in SSE mode.
                  const subStageId = WORKFLOW_STAGES[i]?.children?.[si]?.id ?? '';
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
                              transition: 'all 0.3s ease',
                              ...(subSkipped
                                ? {
                                    background: 'transparent',
                                    border: `1px dashed ${alpha(theme.palette.text.disabled, 0.4)}`,
                                    color: theme.palette.text.disabled,
                                  }
                                : subDone
                                  ? {
                                      background: alpha(theme.palette.success.main, 0.15),
                                      border: `1.5px solid ${theme.palette.success.main}`,
                                      color: theme.palette.success.main,
                                    }
                                  : subActive
                                    ? {
                                        background: alpha(accent, 0.15),
                                        border: `1.5px solid ${accent}`,
                                        color: accent,
                                      }
                                    : {
                                        background: 'transparent',
                                        border: `1px solid ${alpha(theme.palette.text.secondary, 0.35)}`,
                                        color: theme.palette.text.disabled,
                                      }),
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
                              fontSize: 13,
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
                          {subItems.map((item, itemIdx) => {
                            const itemDone = item.status === 'completed';
                            const itemFailed = item.status === 'failed';
                            const itemActive =
                              item.status === 'pending' || item.status === 'in_progress';
                            const color = itemFailed
                              ? theme.palette.error.main
                              : itemDone
                                ? theme.palette.success.main
                                : itemActive
                                  ? accent
                                  : theme.palette.text.disabled;
                            const isLastSubItem = itemIdx === subItems.length - 1;
                            // Bottom line continues unless we're the last sub-item
                            // of the last sub-step of the last stage.
                            const showBottomLine = !(
                              isLastSubItem &&
                              isLastSub &&
                              i === steps.length - 1
                            );
                            return (
                              <Box key={item.id} sx={{ display: 'flex', gap: 1.5 }}>
                                {/* Icon column — same 32px width as sub-step
                                    above, so this bullet lands on the same
                                    vertical stepper line. */}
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
                                      height: 8,
                                      background: alpha(color, 0.35),
                                    }}
                                  />
                                  <Box
                                    sx={{
                                      width: 6,
                                      height: 6,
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
                                        minHeight: isLastSubItem ? 10 : 6,
                                        background: alpha(color, 0.35),
                                      }}
                                    />
                                  )}
                                </Box>
                                <Box sx={{ flex: 1, minWidth: 0, py: 0.3 }}>
                                  <Typography
                                    sx={{
                                      fontSize: 11,
                                      lineHeight: 1.4,
                                      fontWeight: itemFailed || itemActive ? 500 : 400,
                                      color: itemFailed
                                        ? theme.palette.error.main
                                        : itemDone
                                          ? theme.palette.success.main
                                          : itemActive
                                            ? accent
                                            : theme.palette.text.secondary,
                                      wordBreak: 'break-word',
                                    }}
                                  >
                                    {item.content}
                                  </Typography>
                                </Box>
                              </Box>
                            );
                          })}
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
    </Box>
  );
};

export default React.memo(WizardStepsTracker);
