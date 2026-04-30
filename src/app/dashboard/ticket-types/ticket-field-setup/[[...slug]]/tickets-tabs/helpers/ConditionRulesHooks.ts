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
  onDirtyChange,
}: UseConditionRulesProps): UseConditionRulesReturn => {
  const abortControllerRef = useRef<AbortController | null>(null);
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
    return () => {
      abortControllerRef.current?.abort();
    };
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


  // Load existing rules on mount or when ticketTypeId/selectedFormId changes
  const fetchConditionRules = useCallback(async () => {
    if (!ticketTypeId || !selectedFormId) {
      // Still waiting for form selection, keep loading true
      return;
    }

    // Abort any in-flight request before starting a new one
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    try {
      const signal = controller.signal;

      // Fetch published form fields for conditions
      const [publishedFields, formRulesRes] = await Promise.all([
        accessControlApi.getPublishedFormFields(ticketTypeId, selectedFormId, signal).catch((): any[] => []),
        // Fetch form rules (types 7, 8, 9) filtered by formId on server
        accessControlApi.getFormRules(ticketTypeId, signal, selectedFormId).catch((): any[] => []),
      ]);

      // Ignore result if this request was aborted (a newer one is in progress)
      if (signal.aborted) return;

      // Filter out repeatable fields - they are not supported in conditions
      const nonRepeatableFields = publishedFields.filter((field) => !field.isRepeatable);
      setFormFields(nonRepeatableFields);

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
    } catch (err) {
      // Ignore abort errors (expected when switching forms rapidly)
      if (controller.signal.aborted) return;
      console.error('Failed to fetch condition rules:', err);
      setFetchError('Failed to load condition rules.');
    } finally {
      // Only clear loading if this request wasn't aborted
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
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
        const updateRequest = conditionItemToUpdateRequest(condition, !condition.isDisabled, formFields, selectedFormId);
        await accessControlApi.updateRule(ticketTypeId, existingRuleId, updateRequest);
        showSnackbar('success', 'Condition saved successfully.');
      } else {
        // Create new rule
        const createRequest = conditionItemToRequest(condition, formFields, selectedFormId);
        const response = await accessControlApi.createRule(ticketTypeId, createRequest);

        // Store the new rule ID (handle varying response shapes)
        const responseObj = response as unknown as Record<string, unknown>;
        const newRuleId = (typeof responseObj.ruleId === 'string' ? responseObj.ruleId : '')
          || (typeof responseObj.id === 'string' ? responseObj.id : '');

        if (newRuleId) {
          setRuleIdMap(prev => ({
            ...prev,
            [condition.id]: newRuleId,
          }));

          // Update condition with backend ID and refresh baseline using functional update
          setConditions(prev => {
            const updated = prev.map(c =>
              c.id === condition.id ? { ...c, backendRuleId: newRuleId } : c
            );
            // Update baseline with the new state to fix stale closure issue
            setBaselineSnapshot(JSON.stringify(updated));
            return updated;
          });
          setIsDirty(false);
          showSnackbar('success', 'Condition created successfully.');
          return; // Early return since baseline is already updated
        }

        showSnackbar('success', 'Condition created successfully.');
      }

      // Update baseline after successful save (for updates, use functional update)
      setConditions(currentConditions => {
        setBaselineSnapshot(JSON.stringify(currentConditions));
        return currentConditions;
      });
      setIsDirty(false);
    } catch (err) {
      console.error('Failed to save condition:', err);
      showSnackbar('error', 'Failed to save condition.');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, [ticketTypeId, ruleIdMap, formFields, selectedFormId, showSnackbar]);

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
      await accessControlApi.deleteRule(ticketTypeId, ruleId);

      setConditions(prev => prev.filter(c => c.id !== conditionId));
      setRuleIdMap(prev => {
        const next = { ...prev };
        delete next[conditionId];
        return next;
      });

      showSnackbar('success', 'Condition deleted successfully.');
    } catch (err) {
      console.error('Failed to delete condition:', err);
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
