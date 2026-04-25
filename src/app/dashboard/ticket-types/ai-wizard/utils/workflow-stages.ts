import type { TodoItem, TodoStatus } from '@/app/dashboard/orchestrator/types/orchestrator';

// ---------------------------------------------------------------------------
// Wizard workflow stages — maps tool names / rule types to wizard steps so the
// SSE `todo_update` stream can drive the step tracker state. Mirrors the
// reference implementation in `frontend.html` (see WORKFLOW_STAGES there).
// ---------------------------------------------------------------------------

export type StageStatus = 'pending' | 'active' | 'done' | 'skipped';

export interface WorkflowChildStage {
  id: string;
  label: string;
  /** Tools whose execution advances this child. */
  tools?: string[];
  /** Rule-engine rule_type matched against the todo item. */
  ruleType?: string;
}

export interface WorkflowStage {
  id: string;
  label: string;
  tools?: string[];
  ruleType?: string;
  children?: WorkflowChildStage[];
}

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'type_basics',
    label: 'Type basics',
    tools: [
      'admin_create_ticket_type',
      'admin_update_ticket_type',
      'admin_delete_ticket_type',
    ],
  },
  {
    id: 'fields',
    label: 'Field Bank',
    tools: ['admin_update_ticket_field_bank'],
  },
  {
    id: 'forms',
    label: 'Forms',
    tools: [
      'admin_create_ticket_form',
      'admin_update_ticket_form',
      'admin_delete_ticket_form',
      'admin_publish_ticket_form',
    ],
    children: [
      { id: 'section-field', label: 'Sections & Fields', ruleType: 'section_field' },
      { id: 'conditions', label: 'Conditions', ruleType: 'form_condition' },
      { id: 'validations', label: 'Validations', ruleType: 'form_validation' },
    ],
  },
  {
    id: 'workflow',
    label: 'Workflow',
    children: [
      {
        id: 'statuses',
        label: 'Statuses',
        tools: ['admin_update_ticket_statuses'],
      },
      { id: 'transitions', label: 'Transitions', ruleType: 'transition' },
    ],
  },
  {
    id: 'permissions',
    label: 'Permissions',
    children: [
      { id: 'access_control', label: 'Access Control', ruleType: 'rbac' },
      {
        id: 'field_visibility',
        label: 'Field Visibility',
        ruleType: 'field_visibility',
      },
      {
        id: 'section_control',
        label: 'Section Control',
        ruleType: 'section_edit',
      },
    ],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    ruleType: 'notification_trigger',
  },
  {
    id: 'linking',
    label: 'Linking',
    ruleType: 'linking',
  },
];

// ---------------------------------------------------------------------------
// Plan history — running log of todo items across execution cycles. The
// backend emits fresh `todo_update` lists as the plan evolves; we merge them
// into history so completed work stays visible even after the plan is cleared.
// ---------------------------------------------------------------------------

export interface PlanHistoryItem extends TodoItem {
  /** Stage id resolved from tool / rule_type. */
  stageId: string | null;
}

/**
 * Apply the HTML-reference merge rules to a new `todo_update`:
 *   - empty array → backend "plan cleared"; keep terminal-state items
 *     (completed + failed) so the user retains a record of what ran.
 *   - non-empty → merge incoming (minus cancelled), dedup by id. Failed
 *     items are kept so they surface in red in the tracker.
 */
export function mergePlanHistory(
  incoming: TodoItem[],
  prev: PlanHistoryItem[],
): PlanHistoryItem[] {
  if (incoming.length === 0) {
    return prev.filter((t) => t.status === 'completed' || t.status === 'failed');
  }

  const terminalHistory = prev.filter(
    (t) => t.status === 'completed' || t.status === 'failed',
  );
  const incomingLive = incoming.filter((t) => t.status !== 'cancelled');
  const terminalIds = new Set(terminalHistory.map((c) => c.id));
  const newItems = incomingLive
    .filter((t) => !terminalIds.has(t.id))
    .map<PlanHistoryItem>((t) => ({ ...t, stageId: getStageForItem(t) }));

  return [...terminalHistory, ...newItems];
}

/** Resolve a todo's owning stage (parent or child) from its tool / rule_type. */
export function getStageForItem(item: TodoItem): string | null {
  const tool = item.tool ?? '';
  const ruleType = item.rule_type ?? '';

  for (const stage of WORKFLOW_STAGES) {
    if (stage.tools?.includes(tool)) return stage.id;
    if (stage.ruleType && stage.ruleType === ruleType) return stage.id;
    if (stage.children) {
      for (const child of stage.children) {
        if (child.tools?.includes(tool)) return child.id;
        if (child.ruleType && child.ruleType === ruleType) return child.id;
      }
    }
  }
  return null;
}

/**
 * Derive a stage's status by rolling up its own items + any child items.
 * Matches `getStageStatus` in the reference HTML.
 */
export function getStageStatus(
  stageId: string,
  children: WorkflowChildStage[] | undefined,
  history: PlanHistoryItem[],
): StageStatus {
  const directItems = history.filter((h) => h.stageId === stageId);
  const childIds = (children ?? []).map((c) => c.id);
  const childItems = history.filter((h) => childIds.includes(h.stageId ?? ''));
  const allItems = [...directItems, ...childItems];

  if (allItems.length === 0) return 'pending';
  if (allItems.some((i: TodoItem) => (i.status as TodoStatus) === 'in_progress')) return 'active';
  if (allItems.some((i: TodoItem) => (i.status as TodoStatus) === 'pending')) return 'active';
  if (allItems.every((i: TodoItem) => (i.status as TodoStatus) === 'completed')) return 'done';
  // mix of completed / failed / cancelled → treat as done (reference behaviour)
  return 'done';
}

/**
 * Roll up stage statuses for the full list of workflow stages. Applies the
 * "auto-skipped" rule: any `pending` stage strictly before the last touched
 * stage is marked `skipped`.
 */
export function deriveStageStatuses(
  history: PlanHistoryItem[],
): StageStatus[] {
  const raw = WORKFLOW_STAGES.map((s) =>
    getStageStatus(s.id, s.children, history),
  );
  const lastTouchedIdx = raw.reduce(
    (last, s, i) => (s !== 'pending' ? i : last),
    -1,
  );
  return raw.map((s, i) =>
    s === 'pending' && i < lastTouchedIdx ? 'skipped' : s,
  );
}

/** Roll up child-stage statuses for a parent stage. */
export function deriveChildStatuses(
  parent: WorkflowStage,
  history: PlanHistoryItem[],
): StageStatus[] {
  return (parent.children ?? []).map((c) =>
    getStageStatus(c.id, undefined, history),
  );
}

/** Items anchored to a specific stage (for inline "recently executed" rows). */
export function getStageItems(
  stageId: string,
  history: PlanHistoryItem[],
): PlanHistoryItem[] {
  return history.filter((h) => h.stageId === stageId);
}
