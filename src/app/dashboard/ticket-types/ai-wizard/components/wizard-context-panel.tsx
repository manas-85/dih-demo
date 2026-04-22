'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Chip,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faCircleCheck,
  faCircle,
  faCircleExclamation,
  faRocket,
  faGear,
  faFileLines,
  faDiagramProject,
  faShieldCheck,
  faBell,
  faChevronDown,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { SELECTED_FIELDS, AVAILABLE_FIELDS, type WizardStep } from '../utils/wizard-data';

// ---------------------------------------------------------------------------
// Step icons
// ---------------------------------------------------------------------------

const STEP_ICONS: IconProp[] = [
  faRocket as IconProp,         // Type basics
  faGear as IconProp,           // Fields
  faFileLines as IconProp,      // Forms
  faDiagramProject as IconProp, // Workflow
  faShieldCheck as IconProp,    // Permissions
  faBell as IconProp,           // Notifications
  faCircleCheck as IconProp,    // Review & Publish
];

// ---------------------------------------------------------------------------
// Sub-components for panel content
// ---------------------------------------------------------------------------

const StatusChip: React.FC<{
  color: string;
  label: string;
  badge?: string;
  theme: Theme;
}> = ({ color, label, badge, theme }) => (
  <Chip
    size="small"
    label={
      <Stack direction="row" alignItems="center" gap={0.75}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
        <span>{label}</span>
        {badge && (
          <Box
            component="span"
            sx={{
              fontSize: 10,
              fontWeight: 700,
              color: alpha(theme.palette.text.secondary, 0.7),
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            {badge}
          </Box>
        )}
      </Stack>
    }
    sx={{
      height: 30,
      fontSize: 12,
      fontWeight: 500,
      background: alpha(color, 0.08),
      border: `1px solid ${alpha(color, 0.25)}`,
      color: theme.palette.text.primary,
      '& .MuiChip-label': { px: 1 },
    }}
  />
);

const RuleRow: React.FC<{
  text: string;
  highlight?: boolean;
  theme: Theme;
}> = ({ text, highlight, theme }) => (
  <Box
    sx={{
      fontSize: 12,
      px: 1.5,
      py: 1,
      background: highlight
        ? alpha(theme.palette.success.main, 0.04)
        : theme.palette.background.paper,
      border: `1px solid ${highlight ? theme.palette.success.main : theme.palette.divider}`,
      borderRadius: 1.5,
      mb: 1,
      color: theme.palette.text.secondary,
      lineHeight: 1.5,
      display: 'flex',
      alignItems: 'center',
      gap: 1,
    }}
  >
    <FontAwesomeIcon
      icon={faShieldCheck as IconProp}
      style={{ fontSize: 12, color: highlight ? theme.palette.success.main : theme.palette.text.disabled, flexShrink: 0 }}
    />
    {text}
  </Box>
);

const InfoCard: React.FC<{
  title: string;
  children: React.ReactNode;
  theme: Theme;
}> = ({ title, children, theme }) => (
  <Box
    sx={{
      background: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      borderRadius: 2,
      p: 1.5,
      mb: 1,
    }}
  >
    <Typography
      sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary', mb: 0.5 }}
    >
      {title}
    </Typography>
    {children}
  </Box>
);

// ---------------------------------------------------------------------------
// Panel content renderer
// ---------------------------------------------------------------------------

const PanelContent: React.FC<{ content: string; theme: Theme }> = ({
  content,
  theme,
}) => {
  if (content === 'basics') {
    return (
      <InfoCard title="Maintenance Request" theme={theme}>
        <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
          Category: Operations
          <br />
          Description: Tracks field maintenance and repair work orders
        </Typography>
      </InfoCard>
    );
  }

  if (content === 'fields') {
    return (
      <>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
          {SELECTED_FIELDS.map((f) => (
            <Chip
              key={f}
              label={f}
              size="small"
              sx={{
                height: 26,
                fontSize: 12,
                fontWeight: 500,
                border: `1px solid ${theme.palette.primary.main}`,
                color: theme.palette.primary.main,
                background: alpha(theme.palette.primary.main, 0.06),
              }}
            />
          ))}
        </Box>
        <Typography
          sx={{ mt: 1.5, fontSize: 12, color: 'text.secondary', fontWeight: 500 }}
        >
          Available but not selected:
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}>
          {AVAILABLE_FIELDS.map((f) => (
            <Chip
              key={f}
              label={f}
              size="small"
              variant="outlined"
              sx={{
                height: 26,
                fontSize: 12,
                fontWeight: 500,
                borderColor: theme.palette.divider,
                color: theme.palette.text.secondary,
              }}
            />
          ))}
        </Box>
      </>
    );
  }

  if (content === 'statuses') {
    return (
      <>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
          <StatusChip color="#2970FF" label="Open" badge="Initial" theme={theme} />
          <StatusChip color="#F79009" label="In Progress" theme={theme} />
          <StatusChip color="#B54708" label="Pending Review" theme={theme} />
          <StatusChip color="#F04438" label="On Hold" theme={theme} />
          <StatusChip color="#10B981" label="Completed" badge="Final" theme={theme} />
          <StatusChip color="#D92D20" label="Cancelled" badge="Final" theme={theme} />
        </Box>
        <Typography
          sx={{ fontSize: 12, fontWeight: 600, color: 'text.primary', mb: 1 }}
        >
          Auto-detected rule:
        </Typography>
        <RuleRow text="Completed: Supervisor only" theme={theme} />
      </>
    );
  }

  if (content === 'conditions') {
    return (
      <>
        <RuleRow text="Equipment = Antenna → Show antenna diagnostics" theme={theme} />
        <RuleRow text="Equipment = Electrical → Show wiring fields" theme={theme} />
        <RuleRow text="Priority = Critical → Require SLA tier" theme={theme} />
        <RuleRow text="Equipment = Electrical → Hide GPS coordinates" theme={theme} />
      </>
    );
  }

  if (content === 'validations') {
    return (
      <>
        <RuleRow text="Cost estimate ≥ 0" theme={theme} />
        <RuleRow text="Description required at creation" theme={theme} />
        <RuleRow text="GPS: valid lat/long format" theme={theme} />
        <RuleRow text="Due date ≥ today" theme={theme} />
        <RuleRow text="Cost estimate ≤ budget × 0.9" highlight theme={theme} />
      </>
    );
  }

  if (content === 'transitions') {
    return (
      <>
        <RuleRow text="Completed: Supervisor + Admin only" theme={theme} />
        <RuleRow text="Field Engineer: Open → In Progress only" theme={theme} />
        <RuleRow text="Gating: required fields before submission" theme={theme} />
      </>
    );
  }

  if (content === 'permissions') {
    return (
      <>
        <RuleRow text="Field Engineer: Create + View Own + Edit Own (Draft)" theme={theme} />
        <RuleRow text="Supervisor: Full access (group scope)" theme={theme} />
        <RuleRow text="QC Reviewer: View All + Edit at QC Review" theme={theme} />
        <RuleRow text="Regional Manager: View All + Approve" theme={theme} />
      </>
    );
  }

  if (content === 'field_visibility') {
    return (
      <>
        <RuleRow text="Cost estimate: hidden from Engineer, Viewer, QC" theme={theme} />
        <RuleRow text="SLA tier: Supervisor + Manager only" theme={theme} />
        <RuleRow text="GPS coordinates: read-only after submission" theme={theme} />
      </>
    );
  }

  if (content === 'section_control') {
    return (
      <>
        <RuleRow text="Equipment section: locked at Completed" theme={theme} />
        <RuleRow text="Review section: visible at Pending Review+" theme={theme} />
        <RuleRow text="Approval section: Regional Manager only" theme={theme} />
        <RuleRow text="All sections: locked at Cancelled" highlight theme={theme} />
      </>
    );
  }

  if (content === 'rules4') {
    return (
      <>
        <RuleRow text="RBAC: Technician = Create + View only" theme={theme} />
        <RuleRow text="Transition → Completed: Supervisor only" theme={theme} />
        <RuleRow text="Cost estimate: hidden from Technician" theme={theme} />
        <RuleRow text="Equipment section: locked at Completed" theme={theme} />
      </>
    );
  }

  if (content === 'rules5') {
    return (
      <>
        <RuleRow text="RBAC: Technician = Create + View only" theme={theme} />
        <RuleRow text="Transition → Completed: Supervisor only" theme={theme} />
        <RuleRow text="Cost estimate: hidden from Technician" theme={theme} />
        <RuleRow text="Cost estimate: hidden from Viewer" highlight theme={theme} />
        <RuleRow text="Equipment section: locked at Completed" theme={theme} />
      </>
    );
  }

  if (content === 'notifs') {
    return (
      <>
        {[
          { trigger: 'Pending Review', audience: 'To: Supervisors + Assigned', channels: 'Via: Email, In-app' },
          { trigger: 'Completed', audience: 'To: Creator', channels: 'Via: Email, In-app, Push' },
          { trigger: 'QC Review > 4hrs', audience: 'To: Assigned reviewer', channels: 'Via: Email, Push (every 4hrs)' },
        ].map((n) => (
          <InfoCard key={n.trigger} title={n.trigger} theme={theme}>
            <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
              {n.audience}<br />{n.channels}
            </Typography>
          </InfoCard>
        ))}
      </>
    );
  }

  if (content === 'summary') {
    return (
      <>
        <InfoCard title="Maintenance Request" theme={theme}>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
            Category: Operations<br />
            9 fields &middot; 6 statuses &middot; 9 form rules &middot; 2 transitions &middot; 4 permissions &middot; 3 notifications
          </Typography>
        </InfoCard>
        <InfoCard title="What this means" theme={theme}>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.8 }}>
            &bull; 4 conditions + 5 validations on form<br />
            &bull; Supervisors only can close tickets<br />
            &bull; Role-based access for 4 roles<br />
            &bull; Cost estimate hidden from 3 roles<br />
            &bull; All sections locked at Cancelled<br />
            &bull; 3 notification triggers with auto-templates
          </Typography>
        </InfoCard>
        <Box
          sx={{
            mt: 1,
            px: 1.5,
            py: 1,
            background: alpha(theme.palette.success.main, 0.08),
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <FontAwesomeIcon
            icon={faCircleCheck as IconProp}
            style={{ fontSize: 14, color: theme.palette.success.main }}
          />
          <Typography sx={{ fontSize: 12, color: 'success.main', fontWeight: 600 }}>
            Published and live
          </Typography>
        </Box>
      </>
    );
  }

  return null;
};

// ---------------------------------------------------------------------------
// Main component — stepper on top + context content below
// ---------------------------------------------------------------------------

export type ActionType = 'create' | 'update' | 'delete' | 'read';

export interface PerformingAction {
  type: ActionType;
  /** What step/entity is being acted on (e.g. "Intent", "Fields") */
  target: string;
  /** Detail text (e.g. "Maintenance Request") */
  detail?: string;
}

export interface SubStepState {
  parentIndex: number;
  current: number;
  skipped: Set<number>;
  expanded: boolean;
}

interface WizardContextPanelProps {
  open: boolean;
  theme: Theme;
  steps: WizardStep[];
  currentStep: number;
  skippedSteps?: Set<number>;
  subStepState?: SubStepState | null;
  panelTitle: string;
  panelContent: string;
  isStepComplete: boolean;
  performingAction?: PerformingAction | null;
}

const ACTION_CONFIG: Record<ActionType, { label: string; color: string; icon: IconProp }> = {
  create: { label: 'Creating', color: '#2970FF', icon: faRocket as IconProp },
  update: { label: 'Updating', color: '#F79009', icon: faGear as IconProp },
  delete: { label: 'Deleting', color: '#F04438', icon: faCircleExclamation as IconProp },
  read:   { label: 'Viewing',  color: '#10B981', icon: faCircleCheck as IconProp },
};

const WizardContextPanel: React.FC<WizardContextPanelProps> = ({
  open,
  theme,
  steps,
  currentStep,
  panelTitle,
  panelContent,
  isStepComplete,
  performingAction,
  skippedSteps = new Set(),
  subStepState,
}) => {
  const isDark = theme.palette.mode === 'dark';
  const isLastStep = currentStep === steps.length - 1;

  // Accordion state — which step indices have their substeps expanded
  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set());

  // Auto-expand the active parent when subStepState changes
  useEffect(() => {
    if (subStepState?.parentIndex != null) {
      setExpandedSteps((prev) => {
        if (prev.has(subStepState.parentIndex)) return prev;
        return new Set(prev).add(subStepState.parentIndex);
      });
    }
  }, [subStepState?.parentIndex]);

  const toggleExpand = useCallback((stepIndex: number) => {
    setExpandedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepIndex)) {
        next.delete(stepIndex);
      } else {
        next.add(stepIndex);
      }
      return next;
    });
  }, []);

  return (
    <Box
      sx={{
        width: open ? '22%' : 0,
        minWidth: open ? 280 : 0,
        maxWidth: 400,
        flexShrink: 0,
        height: '100%',
        overflow: 'hidden',
        transition:
          'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        borderLeft: open ? `1px solid ${theme.palette.divider}` : 'none',
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: isDark
            ? alpha(theme.palette.background.paper, 0.6)
            : alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* ---- Step tracker (top section) ---- */}
        <Box
          sx={{
            px: 2.5,
            pt: 2,
            pb: 2,
            borderBottom: `1px solid ${theme.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <Typography
            variant="overline"
            sx={{
              fontSize: 12,
              fontWeight: 600,
              color: 'text.secondary',
              letterSpacing: 1,
              mb: 1,
              display: 'block',
            }}
          >
            Steps to follow
          </Typography>

          {/* Vertical stepper with connector lines */}
          {steps.map((st, i) => {
            const isSkipped = skippedSteps.has(i);
            const hasSubSteps = !!st.subSteps && st.subSteps.length > 0;
            const isSubStepParent = subStepState?.parentIndex === i;
            // Parent with sub-steps is "active" when user is inside its sub-steps
            const parentDone = !isSkipped && !isSubStepParent && (i < currentStep || (isLastStep && i === currentStep));
            const isDone = hasSubSteps ? parentDone : (!isSkipped && (i < currentStep || (isLastStep && i === currentStep)));
            const isActive = hasSubSteps
              ? isSubStepParent
              : (i === currentStep && !isLastStep && !isSkipped);
            const isExpanded = hasSubSteps && expandedSteps.has(i);

            return (
              <React.Fragment key={i}>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  {/* Icon column + connector line */}
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {/* Step circle */}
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

                    {/* Connector line (hidden when sub-steps are expanded — sub-steps provide their own) */}
                    {i < steps.length - 1 && !isExpanded && (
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

                  {/* Label + accordion chevron */}
                  <Box
                    onClick={hasSubSteps ? () => toggleExpand(i) : undefined}
                    sx={{
                      py: 0.25,
                      pb: (i < steps.length - 1 && !isExpanded) ? 1.5 : 0,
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
                      {st.label}{isSkipped && ' (skipped)'}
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

                {/* Sub-steps (nested, aligned with parent connector) */}
                {isExpanded && (
                  <Box>
                    {st.subSteps!.map((sub, si) => {
                      // For done parents (not currently active), all substeps are done
                      const subSkipped = isSubStepParent && subStepState ? subStepState.skipped.has(si) : false;
                      const subDone = isDone || (isSubStepParent && subStepState ? (!subSkipped && si < subStepState.current) : false);
                      const subActive = isSubStepParent && subStepState ? (si === subStepState.current && !subSkipped) : false;
                      const isLastSub = si === st.subSteps!.length - 1;

                      return (
                        <Box key={si} sx={{ display: 'flex', gap: 1.5 }}>
                          {/* Icon column + connector */}
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              flexShrink: 0,
                              ml: '4px',
                            }}
                          >
                            {/* Connector above sub-step dot */}
                            <Box
                              sx={{
                                width: 2,
                                height: 12,
                                background: alpha(theme.palette.primary.main, 0.25),
                              }}
                            />
                            {/* Sub-step circle */}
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
                                <Typography sx={{ fontSize: 10, fontWeight: 700, color: 'inherit' }}>
                                  {si + 1}
                                </Typography>
                              )}
                            </Box>
                            {/* Connector below sub-step dot (except last) */}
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

                          {/* Sub-step label */}
                          <Box sx={{ py: 0.25, pt: '14px' }}>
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
                              {sub.label}{subSkipped && ' (skipped)'}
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

        {/* ---- Performing Action section ---- */}
        {/* {performingAction && (
          <Box
            sx={{
              px: 2.5,
              py: 1,
              borderBottom: `1px solid ${theme.palette.divider}`,
              flexShrink: 0,
            }}
          >
            <Typography
              variant="overline"
              sx={{
                fontSize: 12,
                fontWeight: 700,
                color: 'text.secondary',
                letterSpacing: 1,
                mb: 1,
                display: 'block',
              }}
            >
              Performing Action
            </Typography>

            
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 1.5,
                borderRadius: 2,
                background: alpha(ACTION_CONFIG[performingAction.type].color, 0.06),
                border: `1px solid ${alpha(ACTION_CONFIG[performingAction.type].color, 0.2)}`,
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
                  background: alpha(ACTION_CONFIG[performingAction.type].color, 0.12),
                  color: ACTION_CONFIG[performingAction.type].color,
                  flexShrink: 0,
                }}
              >
                <FontAwesomeIcon
                  icon={ACTION_CONFIG[performingAction.type].icon}
                  style={{ fontSize: 14 }}
                />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary', lineHeight: 1.3 }}>
                  {ACTION_CONFIG[performingAction.type].label}
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.4 }}>
                  {performingAction.target}
                  {performingAction.detail && ` — ${performingAction.detail}`}
                </Typography>
              </Box>
              <Chip
                size="small"
                label={ACTION_CONFIG[performingAction.type].label}
                sx={{
                  height: 22,
                  fontSize: 11,
                  fontWeight: 600,
                  background: alpha(ACTION_CONFIG[performingAction.type].color, 0.1),
                  color: ACTION_CONFIG[performingAction.type].color,
                  flexShrink: 0,
                }}
              />
            </Box>
          </Box>
        )} */}

        {/* ---- Context content (only after step chat completes) ---- */}
        {/* {isStepComplete && (
          <>
            <Box sx={{ px: 2.5, pt: 2, flexShrink: 0 }}>
              <Typography
                variant="overline"
                sx={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: 1,
                  mb: 1,
                  display: 'block',
                }}
              >
                {panelTitle}
              </Typography>
            </Box>
            <Box
              sx={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                px: 2.5,
                pb: 2,
                '&::-webkit-scrollbar': { width: 4 },
                '&::-webkit-scrollbar-thumb': {
                  borderRadius: 2,
                  background: alpha(theme.palette.text.primary, 0.1),
                },
                '&::-webkit-scrollbar-track': { background: 'transparent' },
              }}
            >
              <PanelContent content={panelContent} theme={theme} />
            </Box>
          </>
        )} */}
      </Box>
    </Box>
  );
};

export default React.memo(WizardContextPanel);
