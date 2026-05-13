import type { TodoItem, TodoStatus } from '../types/orchestrator';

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
    tools: ['admin_create_ticket_type', 'admin_update_ticket_type', 'admin_delete_ticket_type'],
  },
  {
    id: 'fields',
    label: 'Field Bank',
    tools: ['admin_update_ticket_field_bank'],
  },
  {
    id: 'forms',
    label: 'Forms',
    tools: ['admin_create_ticket_form', 'admin_delete_ticket_form'],
    children: [
      { id: 'section-field', label: 'Sections & Fields', ruleType: 'section_field', tools: ['admin_update_ticket_form'] },
      { id: 'conditions', label: 'Conditions', ruleType: 'form_condition' },
      { id: 'validations', label: 'Validations', ruleType: 'form_validation' },
      { id: 'publish-form', label: 'Publish Form', ruleType: 'publish_form', tools: ['admin_publish_ticket_form'] },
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
// History stage — catch-all for items whose tool / rule_type does not match
// any defined workflow stage. Kept separate from WORKFLOW_STAGES so it does
// not participate in the main stepper flow (skip logic, ordering, etc.).
// ---------------------------------------------------------------------------

export const HISTORY_STAGE_ID = '__history__';

export const HISTORY_STAGE: WorkflowStage = {
  id: HISTORY_STAGE_ID,
  label: 'History',
};

// ---------------------------------------------------------------------------
// Plan history — running log of todo items across execution cycles. The
// backend emits fresh `todo_update` lists as the plan evolves; we merge them
// into history so completed work stays visible even after the plan is cleared.
// ---------------------------------------------------------------------------

export interface PlanHistoryItem extends TodoItem {
  /** Stage id resolved from tool / rule_type (HISTORY_STAGE_ID if unmatched). */
  stageId: string;
}

/**
 * Apply the merge rules to a new `todo_update`:
 *   - empty array -> backend "plan cleared"; keep terminal-state items
 *     (completed + failed + cancelled) so the user retains a record of what ran.
 *   - non-empty -> backend sent a fresh full list; trust it verbatim.
 *
 * Cancelled items are PRESERVED (not filtered out) so the user can see them in
 * the stepper after a Stop press and decide whether to resume (Execute button
 * flips them back to pending) or drop them (Cancel button). The backend keeps
 * ``active_plan_tool_call_ids`` populated while cancelled items remain so the
 * resume/drop flows have a stable identity to act on.
 */
export function mergePlanHistory(incoming: TodoItem[], prev: PlanHistoryItem[]): PlanHistoryItem[] {
  const TERMINAL = new Set<TodoStatus>(['completed', 'failed', 'cancelled']);

  if (incoming.length === 0) {
    return prev.filter(t => TERMINAL.has(t.status as TodoStatus));
  }

  // Backend sends a fresh full list on every todo_update — trust it. Map each
  // incoming item to a PlanHistoryItem with its resolved stageId. Order is
  // preserved (backend builds it in insertion order).
  return incoming.map<PlanHistoryItem>(t => ({ ...t, stageId: getStageForItem(t) }));
}

/** Resolve a todo's owning stage (parent or child) from its tool / rule_type. */
export function getStageForItem(item: TodoItem): string {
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
  return HISTORY_STAGE_ID;
}

/**
 * Derive a stage's status by rolling up its own items + any child items.
 * Matches `getStageStatus` in the reference HTML.
 */
export function getStageStatus(stageId: string, children: WorkflowChildStage[] | undefined, history: PlanHistoryItem[]): StageStatus {
  const directItems = history.filter(h => h.stageId === stageId);
  const childIds = (children ?? []).map(c => c.id);
  const childItems = history.filter(h => childIds.includes(h.stageId));
  const allItems = [...directItems, ...childItems];

  if (allItems.length === 0) return 'pending';
  if (allItems.some((i: TodoItem) => (i.status as TodoStatus) === 'in_progress')) return 'active';
  if (allItems.some((i: TodoItem) => (i.status as TodoStatus) === 'pending')) return 'active';
  // A stage with cancelled items but no pending/in_progress is still "actionable"
  // (user can click Execute to resume them) so render it as `active` to draw the
  // user's eye — but never as `done` if any item is cancelled, since that would
  // be misleading.
  if (allItems.some((i: TodoItem) => (i.status as TodoStatus) === 'cancelled')) return 'active';
  if (allItems.every((i: TodoItem) => (i.status as TodoStatus) === 'completed')) return 'done';
  return 'done';
}

/**
 * Roll up stage statuses for the full list of workflow stages. Applies the
 * "auto-skipped" rule: any `pending` stage strictly before the last touched
 * stage is marked `skipped`.
 */
export function deriveStageStatuses(history: PlanHistoryItem[]): StageStatus[] {
  const raw = WORKFLOW_STAGES.map(s => getStageStatus(s.id, s.children, history));
  const lastTouchedIdx = raw.reduce((last, s, i) => (s !== 'pending' ? i : last), -1);
  return raw.map((s, i) => (s === 'pending' && i < lastTouchedIdx ? 'skipped' : s));
}

/** Roll up child-stage statuses for a parent stage. */
export function deriveChildStatuses(parent: WorkflowStage, history: PlanHistoryItem[]): StageStatus[] {
  return (parent.children ?? []).map(c => getStageStatus(c.id, undefined, history));
}

/** Items anchored to a specific stage (for inline "recently executed" rows). */
export function getStageItems(stageId: string, history: PlanHistoryItem[]): PlanHistoryItem[] {
  return history.filter(h => h.stageId === stageId);
}

/** Items that did not match any workflow stage (catch-all "History" bucket). */
export function getHistoryItems(history: PlanHistoryItem[]): PlanHistoryItem[] {
  return history.filter(h => h.stageId === HISTORY_STAGE_ID);
}

/** Status of the history stage derived from its items. */
export function getHistoryStageStatus(history: PlanHistoryItem[]): StageStatus {
  const items = getHistoryItems(history);
  if (items.length === 0) return 'pending';
  if (items.some(i => (i.status as TodoStatus) === 'in_progress')) return 'active';
  if (items.some(i => (i.status as TodoStatus) === 'pending')) return 'active';
  if (items.every(i => (i.status as TodoStatus) === 'completed')) return 'done';
  return 'done';
}
