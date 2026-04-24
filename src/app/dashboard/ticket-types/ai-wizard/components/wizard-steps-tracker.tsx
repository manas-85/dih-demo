'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, Typography, alpha, type Theme } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faCircle,
  faRocket,
  faGear,
  faFileLines,
  faDiagramProject,
  faShieldCheck,
  faBell,
  faCircleCheck,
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
  faGear as IconProp,
  faFileLines as IconProp,
  faDiagramProject as IconProp,
  faShieldCheck as IconProp,
  faBell as IconProp,
  faCircleCheck as IconProp,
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
}

const WizardStepsTracker: React.FC<WizardStepsTrackerProps> = ({
  theme,
  steps,
  currentStep,
  skippedSteps = new Set(),
  subStepState,
  planHistory,
}) => {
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

  return (
    <Box>
      {steps.map((st, i) => {
        const hasSubSteps = !!st.subSteps && st.subSteps.length > 0;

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

        return (
          <React.Fragment key={i}>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    flexShrink: 0,
                    transition: 'all 0.3s ease',
                    ...(isSkipped
                      ? {
                          background: 'transparent',
                          color: theme.palette.text.disabled,
                          border: `1px dashed ${alpha(theme.palette.text.disabled, 0.4)}`,
                        }
                      : isDone
                        ? {
                            background: alpha(theme.palette.success.main, 0.15),
                            color: theme.palette.success.main,
                            border: `1px solid ${theme.palette.success.main}`,
                          }
                        : isActive
                          ? {
                              background: alpha(theme.palette.primary.main, 0.15),
                              color: theme.palette.primary.main,
                              border: `1px solid ${theme.palette.primary.main}`,
                            }
                          : {
                              background: 'transparent',
                              color: theme.palette.text.secondary,
                              border: `1px solid ${alpha(theme.palette.text.secondary, 0.6)}`,
                            }),
                  }}
                >
                  {isDone ? (
                    <FontAwesomeIcon icon={faCheck} style={{ fontSize: 14 }} />
                  ) : (
                    <FontAwesomeIcon
                      icon={STEP_ICONS[i] ?? (faCircle as IconProp)}
                      style={{ fontSize: 14, ...(isSkipped && { opacity: 0.4 }) }}
                    />
                  )}
                </Box>

                {i < steps.length - 1 && !isExpanded && stageItems.length === 0 && (
                  <Box
                    sx={{
                      width: 2,
                      flex: 1,
                      minHeight: 12,
                      background: isDone
                        ? theme.palette.success.main
                        : isSkipped
                          ? alpha(theme.palette.text.disabled, 0.2)
                          : alpha(theme.palette.text.secondary, 0.4),
                      transition: 'background 0.3s ease',
                    }}
                  />
                )}
              </Box>

              <Box
                onClick={hasSubSteps ? () => toggleExpand(i) : undefined}
                sx={{
                  py: 0.25,
                  pb: i < steps.length - 1 && !isExpanded && stageItems.length === 0 ? 1.5 : 0,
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
                    lineHeight: '28px',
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
                              ? theme.palette.primary.main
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
                          ? theme.palette.primary.main
                          : theme.palette.text.disabled,
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s ease',
                    }}
                  />
                )}
              </Box>
            </Box>

            {/* Stage-anchored items (live tool calls) — SSE mode only */}
            {stageItems.length > 0 && (
              <Box sx={{ pl: '20px', pt: 0.5, pb: i < steps.length - 1 ? 1.5 : 0 }}>
                {stageItems.map((item) => {
                  const itemDone = item.status === 'completed';
                  const itemActive =
                    item.status === 'pending' || item.status === 'in_progress';
                  const color = itemDone
                    ? theme.palette.success.main
                    : itemActive
                      ? theme.palette.primary.main
                      : theme.palette.text.disabled;
                  return (
                    <Box
                      key={item.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1,
                        py: 0.4,
                        pl: 1.5,
                        borderLeft: `2px solid ${alpha(color, 0.35)}`,
                      }}
                    >
                      <Box
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: color,
                          mt: '7px',
                          flexShrink: 0,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: 12,
                          lineHeight: 1.4,
                          color: itemDone ? 'text.secondary' : 'text.primary',
                          wordBreak: 'break-word',
                        }}
                      >
                        {item.content}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            )}

            {isExpanded && (
              <Box>
                {st.subSteps!.map((sub, si) => {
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

                  const isLastSub = si === st.subSteps!.length - 1;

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
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            flexShrink: 0,
                            ml: '4px',
                          }}
                        >
                          <Box
                            sx={{
                              width: 2,
                              height: 12,
                              background: alpha(theme.palette.primary.main, 0.25),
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
                                        background: alpha(theme.palette.primary.main, 0.15),
                                        border: `1.5px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main,
                                      }
                                    : {
                                        background: 'transparent',
                                        border: `1px solid ${alpha(theme.palette.text.secondary, 0.35)}`,
                                        color: theme.palette.text.disabled,
                                      }),
                            }}
                          >
                            {subDone ? (
                              <FontAwesomeIcon icon={faCheck} style={{ fontSize: 10 }} />
                            ) : (
                              <Typography
                                sx={{ fontSize: 10, fontWeight: 700, color: 'inherit' }}
                              >
                                {si + 1}
                              </Typography>
                            )}
                          </Box>
                          {(!isLastSub || i < steps.length - 1) && (
                            <Box
                              sx={{
                                width: 2,
                                flex: 1,
                                minHeight: isLastSub ? 16 : 0,
                                background: isLastSub
                                  ? alpha(theme.palette.text.secondary, 0.3)
                                  : alpha(theme.palette.primary.main, 0.25),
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
                                        ? theme.palette.primary.main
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
                        <Box sx={{ pl: '36px', py: 0.5 }}>
                          {subItems.map((item) => {
                            const itemDone = item.status === 'completed';
                            const itemActive =
                              item.status === 'pending' || item.status === 'in_progress';
                            const color = itemDone
                              ? theme.palette.success.main
                              : itemActive
                                ? theme.palette.primary.main
                                : theme.palette.text.disabled;
                            return (
                              <Box
                                key={item.id}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: 1,
                                  py: 0.3,
                                }}
                              >
                                <Box
                                  sx={{
                                    width: 5,
                                    height: 5,
                                    borderRadius: '50%',
                                    background: color,
                                    mt: '7px',
                                    flexShrink: 0,
                                  }}
                                />
                                <Typography
                                  sx={{
                                    fontSize: 11,
                                    lineHeight: 1.4,
                                    color: itemDone ? 'text.secondary' : 'text.primary',
                                    wordBreak: 'break-word',
                                  }}
                                >
                                  {item.content}
                                </Typography>
                              </Box>
                            );
                          })}
                        </Box>
                      )}
                    </React.Fragment>
                  );
                })}
              </Box>
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
};

export default React.memo(WizardStepsTracker);
