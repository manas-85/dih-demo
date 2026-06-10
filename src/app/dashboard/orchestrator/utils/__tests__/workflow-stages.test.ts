import type { TodoItem } from '../../types/orchestrator';
import {
  HISTORY_STAGE_ID,
  HISTORY_STAGE,
  getStageForItem,
  itemMatchesStages,
  mergePlanHistory,
  getStageStatus,
  deriveStageStatuses,
  deriveChildStatuses,
  getStageItems,
  getHistoryItems,
  getHistoryStageStatus,
  type WorkflowStage,
  type PlanHistoryItem,
} from '../workflow-stages';

// ---------------------------------------------------------------------------
// Test fixtures
// ---------------------------------------------------------------------------

const STAGES: WorkflowStage[] = [
  {
    id: 'type_basics',
    label: 'Type basics',
    tools: ['admin_create_ticket_type', 'admin_update_ticket_type'],
  },
  {
    id: 'fields',
    label: 'Field Bank',
    tools: ['admin_update_ticket_field_bank'],
  },
  {
    id: 'forms',
    label: 'Forms',
    tools: ['admin_create_ticket_form'],
    children: [
      { id: 'conditions', label: 'Conditions', ruleType: 'form_condition' },
      { id: 'validations', label: 'Validations', ruleType: 'form_validation' },
    ],
  },
  {
    id: 'workflow',
    label: 'Workflow',
    children: [
      { id: 'statuses', label: 'Statuses', tools: ['admin_update_ticket_statuses'] },
      { id: 'transitions', label: 'Transitions', ruleType: 'transition' },
    ],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    ruleType: 'notification_trigger',
  },
];

function makeTodo(overrides: Partial<TodoItem> = {}): TodoItem {
  return {
    id: 'todo-1',
    content: 'test task',
    status: 'completed',
    tool: '',
    ...overrides,
  };
}

function makeHistoryItem(stageId: string, overrides: Partial<TodoItem> = {}): PlanHistoryItem {
  return {
    ...makeTodo(overrides),
    stageId,
  };
}

// ---------------------------------------------------------------------------
// getStageForItem
// ---------------------------------------------------------------------------

describe('getStageForItem', () => {
  it('matches a parent stage by tool name', () => {
    const item = makeTodo({ tool: 'admin_create_ticket_type' });
    expect(getStageForItem(item, STAGES)).toBe('type_basics');
  });

  it('matches a child stage by tool name', () => {
    const item = makeTodo({ tool: 'admin_update_ticket_statuses' });
    expect(getStageForItem(item, STAGES)).toBe('statuses');
  });

  it('matches a parent stage by ruleType', () => {
    const item = makeTodo({ rule_type: 'notification_trigger' });
    expect(getStageForItem(item, STAGES)).toBe('notifications');
  });

  it('matches a child stage by ruleType', () => {
    const item = makeTodo({ rule_type: 'form_condition' });
    expect(getStageForItem(item, STAGES)).toBe('conditions');
  });

  it('returns HISTORY_STAGE_ID for unmatched items', () => {
    const item = makeTodo({ tool: 'unknown_tool' });
    expect(getStageForItem(item, STAGES)).toBe(HISTORY_STAGE_ID);
  });

  it('returns HISTORY_STAGE_ID when tool and rule_type are empty', () => {
    const item = makeTodo({ tool: '', rule_type: '' });
    expect(getStageForItem(item, STAGES)).toBe(HISTORY_STAGE_ID);
  });

  it('prefers tool match over rule_type match when tool appears first', () => {
    const item = makeTodo({ tool: 'admin_create_ticket_form', rule_type: 'form_condition' });
    expect(getStageForItem(item, STAGES)).toBe('forms');
  });
});

// ---------------------------------------------------------------------------
// itemMatchesStages
// ---------------------------------------------------------------------------

describe('itemMatchesStages', () => {
  it('returns true when item matches a stage', () => {
    const item = makeTodo({ tool: 'admin_create_ticket_type' });
    expect(itemMatchesStages(item, STAGES)).toBe(true);
  });

  it('returns false when item does not match any stage', () => {
    const item = makeTodo({ tool: 'random_tool' });
    expect(itemMatchesStages(item, STAGES)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// HISTORY_STAGE constant
// ---------------------------------------------------------------------------

describe('HISTORY_STAGE', () => {
  it('has the expected id', () => {
    expect(HISTORY_STAGE.id).toBe(HISTORY_STAGE_ID);
  });

  it('has label "History"', () => {
    expect(HISTORY_STAGE.label).toBe('History');
  });
});

// ---------------------------------------------------------------------------
// mergePlanHistory
// ---------------------------------------------------------------------------

describe('mergePlanHistory', () => {
  it('replaces prev with mapped incoming when incoming is non-empty', () => {
    const incoming: TodoItem[] = [
      makeTodo({ id: 't1', tool: 'admin_create_ticket_type', status: 'in_progress' }),
      makeTodo({ id: 't2', tool: 'unknown', status: 'pending' }),
    ];
    const result = mergePlanHistory(incoming, [], STAGES);
    expect(result).toHaveLength(2);
    expect(result[0].stageId).toBe('type_basics');
    expect(result[1].stageId).toBe(HISTORY_STAGE_ID);
  });

  it('keeps only terminal-state items from prev when incoming is empty (plan cleared)', () => {
    const prev: PlanHistoryItem[] = [
      makeHistoryItem('type_basics', { id: 't1', status: 'completed' }),
      makeHistoryItem('fields', { id: 't2', status: 'in_progress' }),
      makeHistoryItem('forms', { id: 't3', status: 'failed' }),
      makeHistoryItem('workflow', { id: 't4', status: 'pending' }),
      makeHistoryItem('notifications', { id: 't5', status: 'cancelled' }),
    ];
    const result = mergePlanHistory([], prev, STAGES);
    expect(result).toHaveLength(3);
    expect(result.map((r) => r.id)).toEqual(['t1', 't3', 't5']);
  });

  it('returns empty array when both incoming and prev are empty', () => {
    expect(mergePlanHistory([], [], STAGES)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// getStageStatus
// ---------------------------------------------------------------------------

describe('getStageStatus', () => {
  it('returns pending when no items match the stage', () => {
    expect(getStageStatus('type_basics', undefined, [])).toBe('pending');
  });

  it('returns active when any item is in_progress', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem('type_basics', { status: 'completed' }),
      makeHistoryItem('type_basics', { status: 'in_progress' }),
    ];
    expect(getStageStatus('type_basics', undefined, history)).toBe('active');
  });

  it('returns active when any item is pending', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem('type_basics', { status: 'completed' }),
      makeHistoryItem('type_basics', { status: 'pending' }),
    ];
    expect(getStageStatus('type_basics', undefined, history)).toBe('active');
  });

  it('returns active when any item is cancelled', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem('type_basics', { status: 'completed' }),
      makeHistoryItem('type_basics', { status: 'cancelled' }),
    ];
    expect(getStageStatus('type_basics', undefined, history)).toBe('active');
  });

  it('returns done when all items are completed', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem('type_basics', { status: 'completed' }),
      makeHistoryItem('type_basics', { status: 'completed' }),
    ];
    expect(getStageStatus('type_basics', undefined, history)).toBe('done');
  });

  it('includes child items in the rollup', () => {
    const children = [
      { id: 'conditions', label: 'Conditions', ruleType: 'form_condition' },
    ];
    const history: PlanHistoryItem[] = [
      makeHistoryItem('forms', { status: 'completed' }),
      makeHistoryItem('conditions', { status: 'in_progress' }),
    ];
    expect(getStageStatus('forms', children, history)).toBe('active');
  });
});

// ---------------------------------------------------------------------------
// deriveStageStatuses
// ---------------------------------------------------------------------------

describe('deriveStageStatuses', () => {
  it('returns all pending when history is empty', () => {
    const result = deriveStageStatuses([], STAGES);
    expect(result).toEqual(STAGES.map(() => 'pending'));
  });

  it('marks untouched stages before the last touched stage as skipped', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem('notifications', { status: 'in_progress' }),
    ];
    const result = deriveStageStatuses(history, STAGES);
    expect(result[0]).toBe('skipped');
    expect(result[1]).toBe('skipped');
    expect(result[2]).toBe('skipped');
    expect(result[3]).toBe('skipped');
    expect(result[4]).toBe('active');
  });

  it('preserves non-pending statuses even before the last touched stage', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem('type_basics', { status: 'completed' }),
      makeHistoryItem('notifications', { status: 'in_progress' }),
    ];
    const result = deriveStageStatuses(history, STAGES);
    expect(result[0]).toBe('done');
    expect(result[1]).toBe('skipped');
    expect(result[2]).toBe('skipped');
    expect(result[3]).toBe('skipped');
    expect(result[4]).toBe('active');
  });
});

// ---------------------------------------------------------------------------
// deriveChildStatuses
// ---------------------------------------------------------------------------

describe('deriveChildStatuses', () => {
  it('returns statuses for each child stage', () => {
    const parent = STAGES.find((s) => s.id === 'forms')!;
    const history: PlanHistoryItem[] = [
      makeHistoryItem('conditions', { status: 'completed' }),
    ];
    const result = deriveChildStatuses(parent, history);
    expect(result).toHaveLength(2);
    expect(result[0]).toBe('done');
    expect(result[1]).toBe('pending');
  });

  it('returns empty array for stage with no children', () => {
    const parent = STAGES.find((s) => s.id === 'fields')!;
    expect(deriveChildStatuses(parent, [])).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// getStageItems / getHistoryItems
// ---------------------------------------------------------------------------

describe('getStageItems', () => {
  it('returns items matching the given stage id', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem('type_basics', { id: 't1' }),
      makeHistoryItem('fields', { id: 't2' }),
      makeHistoryItem('type_basics', { id: 't3' }),
    ];
    const result = getStageItems('type_basics', history);
    expect(result.map((r) => r.id)).toEqual(['t1', 't3']);
  });

  it('returns empty array when no items match', () => {
    expect(getStageItems('type_basics', [])).toEqual([]);
  });
});

describe('getHistoryItems', () => {
  it('returns items with HISTORY_STAGE_ID', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem(HISTORY_STAGE_ID, { id: 't1' }),
      makeHistoryItem('type_basics', { id: 't2' }),
    ];
    expect(getHistoryItems(history)).toHaveLength(1);
    expect(getHistoryItems(history)[0].id).toBe('t1');
  });
});

// ---------------------------------------------------------------------------
// getHistoryStageStatus
// ---------------------------------------------------------------------------

describe('getHistoryStageStatus', () => {
  it('returns pending when no history items exist', () => {
    expect(getHistoryStageStatus([])).toBe('pending');
  });

  it('returns active when any history item is in_progress', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem(HISTORY_STAGE_ID, { status: 'in_progress' }),
    ];
    expect(getHistoryStageStatus(history)).toBe('active');
  });

  it('returns active when any history item is pending', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem(HISTORY_STAGE_ID, { status: 'pending' }),
    ];
    expect(getHistoryStageStatus(history)).toBe('active');
  });

  it('returns done when all history items are completed', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem(HISTORY_STAGE_ID, { status: 'completed' }),
      makeHistoryItem(HISTORY_STAGE_ID, { status: 'completed' }),
    ];
    expect(getHistoryStageStatus(history)).toBe('done');
  });

  it('ignores non-history items', () => {
    const history: PlanHistoryItem[] = [
      makeHistoryItem('type_basics', { status: 'in_progress' }),
    ];
    expect(getHistoryStageStatus(history)).toBe('pending');
  });
});
