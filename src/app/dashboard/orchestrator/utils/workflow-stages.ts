import type { TodoItem, TodoStatus } from '../types/orchestrator';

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

// ---------------------------------------------------------------------------
// History stage — catch-all for items whose tool / rule_type does not match
// any defined workflow stage.
// ---------------------------------------------------------------------------

/** Returns true if a todo item's tool/rule_type matches any stage in the given array. */
export function itemMatchesStages(item: TodoItem, stages: WorkflowStage[]): boolean {
  return getStageForItem(item, stages) !== HISTORY_STAGE_ID;
}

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
const TERMINAL_STATUSES = new Set<TodoStatus>(['completed', 'failed', 'cancelled']);

export function mergePlanHistory(incoming: TodoItem[], prev: PlanHistoryItem[], stages: WorkflowStage[]): PlanHistoryItem[] {
  if (incoming.length === 0) {
    return prev.filter(t => TERMINAL_STATUSES.has(t.status));
  }

  return incoming.map<PlanHistoryItem>(t => ({ ...t, stageId: getStageForItem(t, stages) }));
}

/** Resolve a todo's owning stage (parent or child) from its tool / rule_type. */
export function getStageForItem(item: TodoItem, stages: WorkflowStage[]): string {
  const tool = item.tool ?? '';
  const ruleType = item.rule_type ?? '';

  for (const stage of stages) {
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
  if (allItems.some((i) => i.status === 'in_progress')) return 'active';
  if (allItems.some((i) => i.status === 'pending')) return 'active';
  // A stage with cancelled items but no pending/in_progress is still "actionable"
  // (user can click Execute to resume them) so render it as `active` to draw the
  // user's eye — but never as `done` if any item is cancelled, since that would
  // be misleading.
  if (allItems.some((i) => i.status === 'cancelled')) return 'active';
  if (allItems.every((i) => i.status === 'completed')) return 'done';
  return 'done';
}

/**
 * Roll up stage statuses for the full list of workflow stages. Applies the
 * "auto-skipped" rule: any `pending` stage strictly before the last touched
 * stage is marked `skipped`.
 */
export function deriveStageStatuses(history: PlanHistoryItem[], stages: WorkflowStage[]): StageStatus[] {
  const raw = stages.map(s => getStageStatus(s.id, s.children, history));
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
  if (items.some(i => i.status === 'in_progress')) return 'active';
  if (items.some(i => i.status === 'pending')) return 'active';
  if (items.every(i => i.status === 'completed')) return 'done';
  return 'done';
}
