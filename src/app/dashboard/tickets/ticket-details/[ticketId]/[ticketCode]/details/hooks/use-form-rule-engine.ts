import { useMemo, useRef } from 'react';
import type {
  ConditionState,
  FormulaResult,
  GetFormRulesResponse,
  UseFormRuleEngineResult,
  ValidationMessage,
} from '@/types/ticket-details';
import { evaluateAllFormRules } from '../utils/form-rule-engine';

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

      if (condSame) next.conditionStates = prev.conditionStates;
      if (valSame) next.validationResults = prev.validationResults;
      if (formSame) next.formulaResults = prev.formulaResults;

      if (condSame && valSame && formSame && prev.hasBlockingErrors === next.hasBlockingErrors) {
        return prev;
      }
    }

    prevRef.current = next;
    return next;
  }, [formRules, ticketsData, formikValues, statusId]);
}
