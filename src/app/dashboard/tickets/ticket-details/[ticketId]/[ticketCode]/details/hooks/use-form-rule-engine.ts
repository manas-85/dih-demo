import { useMemo } from 'react';
import type { GetFormRulesResponse, UseFormRuleEngineResult } from '@/types/ticket-details';
import { evaluateAllFormRules } from '../utils/form-rule-engine';

export function useFormRuleEngine(
  formRules: GetFormRulesResponse | null,
  ticketsData: any[],
  formikValues: Record<string, any>,
  statusId: string | null
): UseFormRuleEngineResult {
  return useMemo(() => evaluateAllFormRules(formRules, ticketsData, formikValues, statusId), [formRules, ticketsData, formikValues, statusId]);
}
