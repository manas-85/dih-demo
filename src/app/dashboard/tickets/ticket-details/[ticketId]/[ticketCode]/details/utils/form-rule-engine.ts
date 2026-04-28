/**
 * Module: Form Rule Engine
 * Pure-function engine that evaluates form rules (conditions + validations) against
 * live field values to produce per-field visibility/editability state and validation
 * messages. Framework-agnostic — consumed via the sibling `../hooks/use-form-rule-engine`.
 *
 * Rule types handled:
 *  - **ruleType 7 (fieldFormulas)**: compute derived field values from math expressions
 *  - **ruleType 8 (formConditions)**: hide, require, or grant edit access to fields
 *  - **ruleType 9 (formValidations)**: produce error/warning messages that can block save
 */
import type {
  ConditionState,
  ConditionStateMap,
  FieldValueMap,
  FormRule,
  FormulaResultMap,
  GetFormRulesResponse,
  ParsedCondition,
  ParsedFormulaCondition,
  ParsedScope,
  ValidationResultMap,
} from '@/types/ticket-details';
import { evaluateExpression } from './expression-evaluator';

// Restrictiveness ranking — higher number = more restrictive (deny beats allow)
const CONDITION_RESTRICTIVENESS: Record<string, number> = {
  hidden: 3,
  require: 2,
  edit: 1,
};

// ── Date Parsing ─────────────────────────────────────────────

/** Parses dates from DD/MM/YYYY (backend rule format), ISO strings, or Date objects */
function parseDate(value: any): Date | null {
  if (!value) return null;
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;

  const str = String(value).trim();
  if (!str) return null;

  // DD/MM/YYYY
  const ddmmyyyy = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (ddmmyyyy) {
    const [, day, month, year] = ddmmyyyy;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return isNaN(date.getTime()) ? null : date;
  }

  // ISO / standard Date.parse
  const date = new Date(str);
  return isNaN(date.getTime()) ? null : date;
}

// ── Operator Evaluation ──────────────────────────────────────

/**
 * Evaluates a single condition operator against a source and compare value.
 * All string comparisons are case-insensitive. Numeric operators (`greater_than`,
 * `less_than`) try numeric comparison first, then fall back to date comparison.
 */
export function evaluateOperator(operator: string, sourceValue: any, compareValue: any): boolean {
  const src = sourceValue ?? null;
  const cmp = compareValue ?? null;

  switch (operator) {
    case 'equals':
      if (src === null && cmp === null) return true;
      if (src === null || cmp === null) return false;
      return String(src).toLowerCase() === String(cmp).toLowerCase();

    case 'not_equals':
      if (src === null && cmp === null) return false;
      if (src === null || cmp === null) return true;
      return String(src).toLowerCase() !== String(cmp).toLowerCase();

    case 'in': {
      if (src === null) return false;
      // compareValue can be an array, a JSON-encoded array string, or a comma-separated string
      let values: string[];
      if (Array.isArray(cmp)) {
        values = cmp.map(v => String(v).toLowerCase());
      } else {
        try {
          const parsed = JSON.parse(String(cmp));
          values = Array.isArray(parsed)
            ? parsed.map((v: any) => String(v).toLowerCase())
            : String(cmp)
                .split(',')
                .map(v => v.trim().toLowerCase());
        } catch {
          values = String(cmp)
            .split(',')
            .map(v => v.trim().toLowerCase());
        }
      }
      return values.includes(String(src).toLowerCase());
    }

    case 'not_in': {
      if (src === null) return true;
      let values: string[];
      if (Array.isArray(cmp)) {
        values = cmp.map(v => String(v).toLowerCase());
      } else {
        try {
          const parsed = JSON.parse(String(cmp));
          values = Array.isArray(parsed)
            ? parsed.map((v: any) => String(v).toLowerCase())
            : String(cmp)
                .split(',')
                .map(v => v.trim().toLowerCase());
        } catch {
          values = String(cmp)
            .split(',')
            .map(v => v.trim().toLowerCase());
        }
      }
      return !values.includes(String(src).toLowerCase());
    }

    case 'is_null':
      return src === null || src === undefined || src === '';

    case 'is_not_null':
      return src !== null && src !== undefined && src !== '';

    case 'greater_than': {
      if (src === null || cmp === null) return false;
      // Try numeric first; fall back to date comparison for date-typed fields
      const numSrc = Number(src);
      const numCmp = Number(cmp);
      if (!isNaN(numSrc) && !isNaN(numCmp)) return numSrc > numCmp;
      const dateSrc = parseDate(src);
      const dateCmp = parseDate(cmp);
      if (dateSrc && dateCmp) return dateSrc.getTime() > dateCmp.getTime();
      return false;
    }

    case 'less_than': {
      if (src === null || cmp === null) return false;
      const numSrc = Number(src);
      const numCmp = Number(cmp);
      if (!isNaN(numSrc) && !isNaN(numCmp)) return numSrc < numCmp;
      const dateSrc = parseDate(src);
      const dateCmp = parseDate(cmp);
      if (dateSrc && dateCmp) return dateSrc.getTime() < dateCmp.getTime();
      return false;
    }

    case 'before': {
      const dateSrc = parseDate(src);
      const dateCmp = parseDate(cmp);
      if (!dateSrc || !dateCmp) return false;
      return dateSrc.getTime() < dateCmp.getTime();
    }

    case 'after': {
      const dateSrc = parseDate(src);
      const dateCmp = parseDate(cmp);
      if (!dateSrc || !dateCmp) return false;
      return dateSrc.getTime() > dateCmp.getTime();
    }

    default:
      return false;
  }
}

// ── Rule Filtering ───────────────────────────────────────────

/** Pre-filter: a rule must be active, target a field, have a parseable condition, and match the current status */
function isRuleApplicable(rule: FormRule, statusId: string | null): boolean {
  if (!rule.isActive) return false;
  if (!rule.parsedCondition?.sourceFieldId) return false;
  if (!rule.targetEntityId) return false;
  if (rule.targetEntityType !== 'field') return false;

  const scopeStatusId = (rule.parsedScope as ParsedScope | null)?.statusId;
  if (scopeStatusId && statusId && scopeStatusId !== statusId) return false;

  return true;
}

// ── Form Conditions (ruleType 8) ─────────────────────────────

/**
 * Evaluates ruleType 8 (formConditions) to produce a per-field `ConditionState`.
 * Rules are grouped by target field and resolved by priority (highest wins).
 * At equal priority, the more restrictive action wins (hidden > require > edit).
 *
 * Inverse defaults: when `edit` rules exist for a field but none fire, the field
 * defaults to readOnly — the condition _gates_ editability rather than revoking it.
 */
export function evaluateFormConditions(rules: FormRule[], fieldValues: FieldValueMap, statusId: string | null): ConditionStateMap {
  const result: ConditionStateMap = new Map();
  if (!rules || rules.length === 0) return result;

  const applicable = rules.filter(r => r.ruleType === 8 && isRuleApplicable(r, statusId));
  if (applicable.length === 0) return result;

  // Group by target field
  const byTarget = new Map<string, FormRule[]>();
  for (const rule of applicable) {
    if (!byTarget.has(rule.targetEntityId)) byTarget.set(rule.targetEntityId, []);
    byTarget.get(rule.targetEntityId)!.push(rule);
  }

  for (const [targetFieldId, targetRules] of byTarget) {
    // Sort by priority descending (higher evaluates first)
    const sorted = [...targetRules].sort((a, b) => b.priority - a.priority);

    const actionTypes = new Set(sorted.map(r => r.action));

    // Find winning action among rules whose conditions fire
    let winningAction: string | null = null;
    let winningPriority = -1;

    for (const rule of sorted) {
      const cond = rule.parsedCondition as ParsedCondition;
      const sourceValue = fieldValues.get(cond.sourceFieldId);
      const conditionMet = evaluateOperator(cond.operator, sourceValue, cond.value);

      if (!conditionMet) continue;

      const restrictiveness = CONDITION_RESTRICTIVENESS[rule.action] ?? 0;

      if (rule.priority > winningPriority) {
        winningAction = rule.action;
        winningPriority = rule.priority;
      } else if (rule.priority === winningPriority) {
        // Same priority: deny (more restrictive) beats allow
        const currentRestrictiveness = CONDITION_RESTRICTIVENESS[winningAction ?? ''] ?? 0;
        if (restrictiveness > currentRestrictiveness) {
          winningAction = rule.action;
        }
      }
    }

    const state: ConditionState = { hidden: false, readOnly: false, required: false };

    if (winningAction) {
      // Condition fired — apply action
      switch (winningAction) {
        case 'hidden':
          state.hidden = true;
          break;
        case 'require':
          state.required = true;
          break;
        case 'edit':
          state.readOnly = false;
          break;
      }
    } else {
      // No condition fired — apply inverse defaults for existing rule types
      // "edit" rules exist but none fired → field is readOnly
      if (actionTypes.has('edit')) {
        state.readOnly = true;
      }
    }

    result.set(targetFieldId, state);
  }

  return result;
}

// ── Form Validations (ruleType 9) ────────────────────────────

/**
 * Evaluates ruleType 9 (formValidations) against live field values.
 * Supports both static-value comparisons and field-to-field comparisons
 * (via `parsedCondition.compareToFieldId`). User-facing messages are read
 * from `FormRule.metadata.message`; action determines severity (error vs. warning).
 */
export function evaluateFormValidations(rules: FormRule[], fieldValues: FieldValueMap, statusId: string | null): ValidationResultMap {
  const result: ValidationResultMap = new Map();
  if (!rules || rules.length === 0) return result;

  const applicable = rules.filter(r => r.ruleType === 9 && isRuleApplicable(r, statusId));
  if (applicable.length === 0) return result;

  // Sort by priority descending
  const sorted = [...applicable].sort((a, b) => b.priority - a.priority);

  for (const rule of sorted) {
    const cond = rule.parsedCondition as ParsedCondition;
    const sourceValue = fieldValues.get(cond.sourceFieldId);

    // Static value or field-to-field comparison
    const compareValue = cond.compareToFieldId ? fieldValues.get(cond.compareToFieldId) : cond.value;

    if (!evaluateOperator(cond.operator, sourceValue, compareValue)) continue;

    let message = 'Validation failed';
    if (rule.metadata) {
      try {
        const meta = typeof rule.metadata === 'string' ? JSON.parse(rule.metadata) : rule.metadata;
        message = meta?.message || message;
      } catch {
        message = String(rule.metadata);
      }
    }

    const targetId = rule.targetEntityId;
    if (!result.has(targetId)) result.set(targetId, []);
    result.get(targetId)!.push({
      type: rule.action === 'error' ? 'error' : 'warning',
      message,
      ruleId: rule.id,
    });
  }

  return result;
}

// ── Field Value Map Builder ──────────────────────────────────

/**
 * Builds a `formFieldId → value` lookup from DataGrid rows and Formik state.
 * Formik values take precedence (they reflect unsaved edits); row values are the fallback.
 * For repeatable sections, the first instance encountered wins.
 */
export function buildFieldValueMap(ticketsData: any[], formikValues: Record<string, any>): FieldValueMap {
  const map: FieldValueMap = new Map();

  for (const row of ticketsData) {
    if (!row.formFieldId) continue;
    if (row.isDeleted) continue;
    // First instance wins for repeatable sections
    if (map.has(row.formFieldId)) continue;

    const formikRow = formikValues?.[row.id];
    const value = formikRow?.value !== undefined ? formikRow.value : row.value;
    map.set(row.formFieldId, value);
  }

  return map;
}

// ── Field Formulas (ruleType 7) ─────────────────────────────

/**
 * Evaluates ruleType 7 (fieldFormulas) to compute derived field values.
 * Resolves named variables from live field values, evaluates the math expression,
 * and returns a numeric result for each target field. If multiple formulas target
 * the same field, the highest-priority rule wins.
 */
export function evaluateFieldFormulas(rules: FormRule[], fieldValues: FieldValueMap, statusId: string | null): FormulaResultMap {
  const result: FormulaResultMap = new Map();
  if (!rules || rules.length === 0) return result;

  const applicable = rules.filter(r => {
    if (!r.isActive) return false;
    if (r.ruleType !== 7) return false;
    if (!r.targetEntityId) return false;
    if (r.targetEntityType !== 'field') return false;
    if (r.action !== 'calculate') return false;

    const scopeStatusId = (r.parsedScope as ParsedScope | null)?.statusId;
    if (scopeStatusId && statusId && scopeStatusId !== statusId) return false;

    return true;
  });

  // Higher priority evaluates first; first formula per target wins
  const sorted = [...applicable].sort((a, b) => b.priority - a.priority);

  for (const rule of sorted) {
    if (result.has(rule.targetEntityId)) continue;

    const cond = rule.parsedCondition as ParsedFormulaCondition;
    if (!cond?.expression) {
      result.set(rule.targetEntityId, { value: null, error: 'Invalid formula definition', ruleId: rule.id });
      continue;
    }

    const vars: Record<string, number | null> = {};
    for (const v of cond.variables || []) {
      const raw = fieldValues.get(v.fieldId);
      if (raw === null || raw === undefined || raw === '' || raw === '-') {
        vars[v.name] = null;
      } else {
        const num = Number(raw);
        vars[v.name] = isNaN(num) ? null : num;
      }
    }

    const evalResult = evaluateExpression(cond.expression, vars);

    if (evalResult.ok === true) {
      result.set(rule.targetEntityId, { value: evalResult.value, ruleId: rule.id });
    } else {
      const errMsg = (evalResult as { ok: false; error: { message: string } }).error.message;
      result.set(rule.targetEntityId, { value: null, error: errMsg, ruleId: rule.id });
    }
  }

  return result;
}

// ── Convenience: evaluate all rules in one call ──────────────

/** Combined output of the rule engine — consumed by the sibling `../hooks/use-form-rule-engine` */
export interface FormRuleEngineResult {
  conditionStates: ConditionStateMap;
  validationResults: ValidationResultMap;
  formulaResults: FormulaResultMap;
  /** True when any field has at least one 'error'-level validation message */
  hasBlockingErrors: boolean;
}

/**
 * Main entry point — evaluates formulas, conditions, and validations in a single pass.
 * Formulas run first so their computed values feed into condition/validation evaluation.
 */
export function evaluateAllFormRules(
  formRules: GetFormRulesResponse | null,
  ticketsData: any[],
  formikValues: Record<string, any>,
  statusId: string | null
): FormRuleEngineResult {
  const empty: FormRuleEngineResult = {
    conditionStates: new Map(),
    validationResults: new Map(),
    formulaResults: new Map(),
    hasBlockingErrors: false,
  };

  if (!formRules) return empty;

  const fieldValues = buildFieldValueMap(ticketsData, formikValues);

  // Evaluate formulas FIRST — their computed values feed into conditions & validations
  const formulaResults = evaluateFieldFormulas((formRules.fieldFormulas || []) as FormRule[], fieldValues, statusId);

  // Inject formula results into fieldValues so conditions/validations see computed values
  for (const [fieldId, fr] of formulaResults) {
    if (fr.value !== null) {
      fieldValues.set(fieldId, String(fr.value));
    }
  }

  const conditionStates = evaluateFormConditions((formRules.formConditions || []) as FormRule[], fieldValues, statusId);

  const validationResults = evaluateFormValidations((formRules.formValidations || []) as FormRule[], fieldValues, statusId);

  let hasBlockingErrors = false;
  for (const messages of validationResults.values()) {
    if (messages.some(m => m.type === 'error')) {
      hasBlockingErrors = true;
      break;
    }
  }

  return { conditionStates, validationResults, formulaResults, hasBlockingErrors };
}
