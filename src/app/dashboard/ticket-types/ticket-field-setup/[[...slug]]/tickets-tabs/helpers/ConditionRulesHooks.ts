import { useCallback, useEffect, useRef, useState } from 'react';
import { useUI } from '@/lib/hooks/use-ui';
import { accessControlApi, type RuleFormField } from '@/app/api/ticket-types/access-control';
import {
  type ConditionItemWithRuleId,
  type ConditionType,
  normalizeConditionRulesResponse,
  ruleToConditionItem,
  conditionItemToRequest,
  conditionItemToUpdateRequest,
  createConditionItem,
} from './ConditionRulesUtils';

/**
 * Module: ConditionRulesHooks
 * Manages condition rule state, fetching from backend, and CRUD operations
 * for the Conditions tab (Show/Hide, Update/Calculate, Error/Warning rules).
 */

interface UseConditionRulesProps {
  ticketTypeId: string;
  selectedFormId?: string;
  /** Form fields passed from parent to avoid re-fetching */
  formFieldsFromParent?: RuleFormField[];
  onDirtyChange?: (dirty: boolean) => void;
}

export interface UseConditionRulesReturn {
  // State
  conditions: ConditionItemWithRuleId[];
  setConditions: React.Dispatch<React.SetStateAction<ConditionItemWithRuleId[]>>;
  isLoading: boolean;
  isSaving: boolean;
  isDirty: boolean;
  formFields: RuleFormField[];

  // Actions
  createCondition: (type: ConditionType, name: string) => ConditionItemWithRuleId;
  saveCondition: (condition: ConditionItemWithRuleId) => Promise<void>;
  deleteCondition: (conditionId: string) => Promise<void>;
  discardChanges: () => void;
  refetch: () => Promise<void>;

  // Helpers
  ruleIdMap: Record<string, string>;
}

/**
 * Hook for managing condition rules data and operations.
 * Handles fetching rules, form fields, and CRUD mutations.
 */
export const useConditionRules = ({
  ticketTypeId,
  selectedFormId,
  formFieldsFromParent,
  onDirtyChange,
}: UseConditionRulesProps): UseConditionRulesReturn => {
  const componentAbortRef = useRef<AbortController>(new AbortController());
  const { showSnackbar } = useUI();

  // ── Core State ──────────────────────────────────────────────────────
  const [conditions, setConditions] = useState<ConditionItemWithRuleId[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Start with loading until initial fetch completes
  const [isSaving, setIsSaving] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Rule ID mapping: local condition ID -> backend rule ID
  const [ruleIdMap, setRuleIdMap] = useState<Record<string, string>>({});

  // Form fields from the selected form
  const [formFields, setFormFields] = useState<RuleFormField[]>([]);

  // Dirty tracking
  const [baselineSnapshot, setBaselineSnapshot] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  // ── Lifecycle ───────────────────────────────────────────────────────
  useEffect(() => {
    const c = componentAbortRef.current;
    return () => c.abort();
  }, []);

  useEffect(() => {
    if (fetchError) {
      showSnackbar('error', fetchError);
      setFetchError(null);
    }
  }, [fetchError, showSnackbar]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  // ── Data Fetching ───────────────────────────────────────────────────

  // Reset state when form changes
  useEffect(() => {
    setConditions([]);
    setRuleIdMap({});
    setBaselineSnapshot(null);
    setIsDirty(false);
    setIsLoading(true);
  }, [selectedFormId]);

  // Sync form fields from parent - no API call needed since parent provides the data
  useEffect(() => {
    setFormFields(formFieldsFromParent ?? []);
  }, [formFieldsFromParent]);

  // Load existing rules on mount or when ticketTypeId/selectedFormId changes
  const fetchConditionRules = useCallback(async () => {
    if (!ticketTypeId || !selectedFormId) {
      // Still waiting for form selection, keep loading true
      return;
    }

    setIsLoading(true);
    try {
      const signal = componentAbortRef.current.signal;
      console.log('🔄 Fetching condition rules for form:', selectedFormId);

      // Fetch form rules (types 7, 8, 9) filtered by formId on server
      const formRulesRes = await accessControlApi.getFormRules(ticketTypeId, true, signal, selectedFormId).catch(() => []);
      const normalizedRules = normalizeConditionRulesResponse(formRulesRes);

      // Transform to UI state
      let index = 0;
      const loadedConditions: ConditionItemWithRuleId[] = [];
      const idMap: Record<string, string> = {};

      for (const item of normalizedRules) {
        const condition = ruleToConditionItem(item.rule, index++);
        if (condition) {
          loadedConditions.push(condition);
          if (condition.backendRuleId) {
            idMap[condition.id] = condition.backendRuleId;
          }
        }
      }

      setConditions(loadedConditions);
      setRuleIdMap(idMap);
      setBaselineSnapshot(JSON.stringify(loadedConditions));
      setIsDirty(false);
      console.log('✅ Loaded condition rules:', loadedConditions.length);
    } catch (err) {
      console.error('❌ Failed to fetch condition rules:', err);
      setFetchError('Failed to load condition rules.');
    } finally {
      setIsLoading(false);
    }
  }, [ticketTypeId, selectedFormId]);

  useEffect(() => {
    fetchConditionRules();
  }, [fetchConditionRules]);

  // Track dirty state
  useEffect(() => {
    if (!baselineSnapshot) return;
    const current = JSON.stringify(conditions);
    setIsDirty(current !== baselineSnapshot);
  }, [conditions, baselineSnapshot]);

  // Warn before unload if dirty
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  // ── Mutations ───────────────────────────────────────────────────────

  const createCondition = useCallback((type: ConditionType, name: string): ConditionItemWithRuleId => {
    const newCondition = createConditionItem(type, name) as ConditionItemWithRuleId;
    setConditions(prev => [...prev, newCondition]);
    return newCondition;
  }, []);

  const saveCondition = useCallback(async (condition: ConditionItemWithRuleId) => {
    if (!ticketTypeId) return;

    setIsSaving(true);
    try {
      // No abort signal for save - user-initiated actions should complete
      const existingRuleId = ruleIdMap[condition.id] || condition.backendRuleId;

      if (existingRuleId) {
        // Update existing rule
        console.log('🔄 Updating condition rule:', existingRuleId);
        const updateRequest = conditionItemToUpdateRequest(condition, !condition.isDisabled, formFields, selectedFormId);
        await accessControlApi.updateRule(ticketTypeId, existingRuleId, updateRequest);
        console.log('✅ Condition rule updated');
        showSnackbar('success', 'Condition saved successfully.');
      } else {
        // Create new rule
        console.log('🔄 Creating condition rule...');
        const createRequest = conditionItemToRequest(condition, formFields, selectedFormId);
        const response = await accessControlApi.createRule(ticketTypeId, createRequest);

        // Store the new rule ID
        const newRuleId = (response as unknown as { ruleId?: string; id?: string }).ruleId
          || (response as unknown as { ruleId?: string; id?: string }).id
          || '';

        if (newRuleId) {
          setRuleIdMap(prev => ({
            ...prev,
            [condition.id]: newRuleId,
          }));

          // Update condition with backend ID
          setConditions(prev =>
            prev.map(c =>
              c.id === condition.id ? { ...c, backendRuleId: newRuleId } : c
            )
          );
        }

        console.log('✅ Condition rule created:', newRuleId);
        showSnackbar('success', 'Condition created successfully.');
      }

      // Update baseline after successful save
      setBaselineSnapshot(JSON.stringify(conditions));
      setIsDirty(false);
    } catch (err) {
      console.error('❌ Failed to save condition:', err);
      showSnackbar('error', 'Failed to save condition.');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, [ticketTypeId, ruleIdMap, conditions, formFields, showSnackbar]);

  const deleteCondition = useCallback(async (conditionId: string) => {
    if (!ticketTypeId) return;

    const ruleId = ruleIdMap[conditionId];

    if (!ruleId) {
      // Local-only condition, just remove from state
      setConditions(prev => prev.filter(c => c.id !== conditionId));
      return;
    }

    setIsSaving(true);
    try {
      // No abort signal for delete - user-initiated actions should complete
      console.log('🔄 Deleting condition rule:', ruleId);
      await accessControlApi.deleteRule(ticketTypeId, ruleId);

      setConditions(prev => prev.filter(c => c.id !== conditionId));
      setRuleIdMap(prev => {
        const next = { ...prev };
        delete next[conditionId];
        return next;
      });

      console.log('✅ Condition rule deleted');
      showSnackbar('success', 'Condition deleted successfully.');
    } catch (err) {
      console.error('❌ Failed to delete condition:', err);
      showSnackbar('error', 'Failed to delete condition.');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, [ticketTypeId, ruleIdMap, showSnackbar]);

  const discardChanges = useCallback(() => {
    if (!baselineSnapshot) return;
    const baseline = JSON.parse(baselineSnapshot) as ConditionItemWithRuleId[];
    setConditions(baseline);
    setIsDirty(false);
  }, [baselineSnapshot]);

  // ── Public API ──────────────────────────────────────────────────────
  return {
    // State
    conditions,
    setConditions,
    isLoading,
    isSaving,
    isDirty,
    formFields,

    // Actions
    createCondition,
    saveCondition,
    deleteCondition,
    discardChanges,
    refetch: fetchConditionRules,

    // Helpers
    ruleIdMap,
  };
};
