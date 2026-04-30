/**
 * Module: useFormRuleEngine
 * Memoised React hook wrapping the pure-function rule engine (`@/utils/form-rule-engine`).
 * Uses structural equality checks (via `useRef`) to return the previous result reference
 * when the computed Maps haven't changed — preventing unnecessary downstream re-renders
 * in DataGrid columns, Formik validate, and cell renderers that depend on rule results.
 */
import { useMemo, useRef } from 'react';
import type {
  ConditionState,
  FormulaResult,
  GetFormRulesResponse,
  UseFormRuleEngineResult,
  ValidationMessage,
} from '@/types/ticket-details';
import { evaluateAllFormRules } from '../utils/form-rule-engine';

// ── Equality helpers (avoid new Map references when values haven't changed) ──

function conditionStateEqual(a: ConditionState, b: ConditionState): boolean {
  return a.hidden === b.hidden && a.readOnly === b.readOnly && a.required === b.required;
}

function mapsEqual<V>(prev: Map<string, V>, next: Map<string, V>, valueEqual: (a: V, b: V) => boolean): boolean {
  if (prev.size !== next.size) return false;
  for (const [key, val] of next) {
    const prevVal = prev.get(key);
    if (prevVal === undefined || !valueEqual(prevVal, val)) return false;
  }
  return true;
}

function validationMessagesEqual(a: ValidationMessage[], b: ValidationMessage[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].type !== b[i].type || a[i].message !== b[i].message || a[i].ruleId !== b[i].ruleId) return false;
  }
  return true;
}

function formulaResultEqual(a: FormulaResult, b: FormulaResult): boolean {
  return a.value === b.value && a.ruleId === b.ruleId && a.error === b.error;
}

/**
 * Evaluates all form rules (formulas, conditions, validations) against live field values.
 * Returns a referentially-stable result when rule outputs haven't changed, so consumers
 * that use the Maps in dependency arrays (useEffect, useMemo) don't re-fire unnecessarily.
 *
 * @param formRules - Parsed rule definitions (null before API response arrives)
 * @param ticketsData - Flat DataGrid rows providing field structure and formFieldIds
 * @param formikValues - Current Formik values keyed by row id
 * @param statusId - Current ticket status; rules can be scoped to specific statuses
 */
export function useFormRuleEngine(
  formRules: GetFormRulesResponse | null,
  ticketsData: any[],
  formikValues: Record<string, any>,
  statusId: string | null
): UseFormRuleEngineResult {
  const prevRef = useRef<UseFormRuleEngineResult | null>(null);

  return useMemo(() => {
    const next = evaluateAllFormRules(formRules, ticketsData, formikValues, statusId);
    const prev = prevRef.current;

    if (prev) {
      const condSame = mapsEqual(prev.conditionStates, next.conditionStates, conditionStateEqual);
      const valSame = mapsEqual(prev.validationResults, next.validationResults, validationMessagesEqual);
      const formSame = mapsEqual(prev.formulaResults, next.formulaResults, formulaResultEqual);

      // Reuse previous Map references when their contents are unchanged to preserve referential equality
      if (condSame) next.conditionStates = prev.conditionStates;
      if (valSame) next.validationResults = prev.validationResults;
      if (formSame) next.formulaResults = prev.formulaResults;

      // Return the previous result entirely if nothing changed — skips all downstream re-renders
      if (condSame && valSame && formSame && prev.hasBlockingErrors === next.hasBlockingErrors) {
        return prev;
      }
    }

    prevRef.current = next;
    return next;
  }, [formRules, ticketsData, formikValues, statusId]);
}
