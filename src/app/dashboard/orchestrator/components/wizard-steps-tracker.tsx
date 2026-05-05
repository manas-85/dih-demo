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
import type { WizardStep } from '../utils/wizard-data';
import {
  WORKFLOW_STAGES,
  HISTORY_STAGE_ID,
  deriveStageStatuses,
  deriveChildStatuses,
  getStageItems,
  getHistoryItems,
  getHistoryStageStatus,
  type PlanHistoryItem,
  type StageStatus,
} from '../utils/workflow-stages';
import type { ExecutionMode } from '../types/orchestrator';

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
  planHistory?: PlanHistoryItem[];
  executionMode?: ExecutionMode;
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

  const historyItems = useMemo(
    () => (usePlan ? getHistoryItems(planHistory!) : []),
    [usePlan, planHistory],
  );

  if (visibleIndices.length === 0 && historyItems.length === 0) return null;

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
                            fontSize: 14,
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
                            const showBottomLine = !(
                              isLastSubItem &&
                              isLastSub &&
                              i === steps.length - 1
                            );
                            return (
                              <Box key={item.id} sx={{ display: 'flex', gap: 1.5 }}>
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
                                      fontSize: 14,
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

      {/* History — catch-all for items not matching any workflow stage */}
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
                    transition: 'all 0.3s ease',
                    ...(isDone
                      ? { background: alpha(theme.palette.success.main, 0.08), color: theme.palette.success.main, border: `1.5px solid ${theme.palette.success.main}` }
                      : isActive
                        ? { background: alpha(accent, 0.08), color: accent, border: `1.5px solid ${accent}` }
                        : { background: 'transparent', color: theme.palette.text.secondary, border: `1.5px solid ${alpha(theme.palette.text.secondary, 0.4)}` }),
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

            {historyItems.map((item, itemIdx) => {
              const itemDone = item.status === 'completed';
              const itemFailed = item.status === 'failed';
              const itemActive = item.status === 'pending' || item.status === 'in_progress';
              const color = itemFailed
                ? theme.palette.error.main
                : itemDone
                  ? theme.palette.success.main
                  : itemActive
                    ? accent
                    : theme.palette.text.disabled;
              const isLast = itemIdx === historyItems.length - 1;
              return (
                <Box key={item.id} sx={{ display: 'flex', gap: 1.5 }}>
                  <Box sx={{ width: 32, minWidth: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    <Box sx={{ width: 2, height: 10, background: alpha(color, 0.35) }} />
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
                    {!isLast && (
                      <Box sx={{ width: 2, flex: 1, minHeight: 6, background: alpha(color, 0.35) }} />
                    )}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0, py: 0.4 }}>
                    <Typography
                      sx={{
                        fontSize: 14,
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
        );
      })()}
    </Box>
  );
};

export default React.memo(WizardStepsTracker);
