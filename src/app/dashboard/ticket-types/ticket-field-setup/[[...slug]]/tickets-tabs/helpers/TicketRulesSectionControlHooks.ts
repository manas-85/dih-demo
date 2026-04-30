import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useUI } from '@/lib/hooks/use-ui';
import { accessControlApi } from '@/app/api/ticket-types/access-control';
import { rolesApi } from '@/app/api/roles';
import { formConfigurationsApi } from '@/app/api/ticket-types/forms';
import { ticketStatusesApi } from '@/app/api/ticket-types/statuses';
import { RuleType } from '@/types/ticket-type-rules';
import type { RoleDTO } from '@/types/role';
import type { TicketStatus } from '@/types/ticket-types';
import type { CreateTicketTypeRuleRequest, UpdateTicketTypeRuleRequest } from '@/types/ticket-type-rules';
import {
  type RoleSectionRule,
  type RoleOption,
  type StatusOption,
  type SectionOption,
  type FormOption,
  type SectionAccessValue,
  parseRuleScope,
  getStatusIdFromKey,
  toAccessValueFromAction,
  toAccessValueFromMetadata,
  toRuleActionFromAccess,
  makeRuleCompositeKey,
  normalizeRulesResponse,
  getNextAccessValue,
} from './TicketRulesSectionControlUtils';

/**
 * Module: TicketRulesSectionControlHooks
 * Manages section-level access rule state, reconciliation with backend rules,
 * and save/discard workflows for the ticket rules section-control tab.
 */
interface UseTicketRulesProps {
  ticketTypeId: string;
  onDirtyChange?: (dirty: boolean) => void;
}

/**
 * Orchestrates section-control rule editing for a ticket type.
 * Handles lookup loading, baseline tracking, rule mutation, and persistence
 * while exposing UI-friendly actions and derived metadata.
 */
export const useTicketRules = ({ ticketTypeId, onDirtyChange }: UseTicketRulesProps) => {
  // Keep one component-scoped abort signal so in-flight requests stop on unmount.
  const componentAbortRef = useRef<AbortController>(new AbortController());
  const { showSnackbar } = useUI();
  
  // ── Lifecycle & Core State ───────────────────────────────────────────

  useEffect(() => {
    const c = componentAbortRef.current;
    return () => c.abort();
  }, []);

  const [rules, setRules] = useState<RoleSectionRule[]>([]);
  const rulesRef = useRef<RoleSectionRule[]>(rules);
  rulesRef.current = rules;

  const [ruleIdsByComposite, setRuleIdsByComposite] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState({ current: 0, total: 0, currentRoleName: '' });
  const [fetchError, setFetchError] = useState<string | null>(null);
  
  const [allRoles, setAllRoles] = useState<RoleOption[]>([]);
  const [allStatuses, setAllStatuses] = useState<StatusOption[]>([]);
  const [allSections, setAllSections] = useState<SectionOption[]>([]);
  const [allForms, setAllForms] = useState<FormOption[]>([]);
  const [selectedFormId, setSelectedFormId] = useState<string>('');
  
  const [baselineSnapshot, setBaselineSnapshot] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!fetchError) return;
    showSnackbar('error', fetchError);
    setFetchError(null);
  }, [fetchError, showSnackbar]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  // ── Data Fetching & Derivations ──────────────────────────────────────

  useEffect(() => {
    const controller = new AbortController();

    const fetchAll = async () => {
      if (!ticketTypeId) {
        setAllRoles([]);
        setAllSections([]);
        setAllStatuses([]);
        return;
      }

      try {
        const [rolesData, statusesData, formsList] = await Promise.all([
          rolesApi.getRoles(controller.signal).catch(() => [] as RoleDTO[]),
          ticketStatusesApi.getTicketStatusesByType(ticketTypeId, controller.signal).catch(() => ({ categories: [] as any[] })),
          formConfigurationsApi.getFormConfigurations(ticketTypeId).catch((): any[] => []),
        ]);
        if (controller.signal.aborted) return;

        const roles: RoleOption[] = rolesData.map((r: RoleDTO) => ({ id: r.id, name: r.name }));
        const statuses: StatusOption[] = (statusesData.categories ?? [])
          .flatMap((c: { statuses?: TicketStatus[] }) => c.statuses ?? [])
          .map((s: TicketStatus) => ({ id: s.id, name: s.statusName, sortOrder: s.sortOrder }));

        const forms: FormOption[] = [];
        const hasPopulatedSections = formsList.some(f => f.sections && f.sections.length > 0);

        if (hasPopulatedSections) {
          for (const form of formsList) {
            const secs = (form.sections ?? [])
              .filter((sec: any) => sec.id && !sec.isDeleted)
              .map((sec: any) => ({ id: sec.id, name: sec.displayName || sec.sectionName }));
            if (secs.length > 0) {
              forms.push({ id: form.id, name: form.formName, sections: secs });
            }
          }
        } else if (formsList.length > 0) {
          // Some list endpoints return shallow form payloads; hydrate details lazily only when needed.
          const formDetails = await Promise.all(
            formsList.map(f => formConfigurationsApi.getFormConfiguration(f.id).catch((): any => null))
          );
          if (controller.signal.aborted) return;

          formDetails.forEach((form, i) => {
            const secs = (form?.sections ?? [])
              .filter((sec: any) => sec.id && !sec.isDeleted)
              .map((sec: any) => ({ id: sec.id, name: sec.displayName || sec.sectionName }));
            forms.push({ id: formsList[i].id, name: formsList[i].formName, sections: secs });
          });
        }

        setAllRoles(roles);
        setAllStatuses(statuses);
        setAllForms(forms);

        const firstFormWithSections = forms.find(f => f.sections.length > 0);
        if (firstFormWithSections) {
          setSelectedFormId(firstFormWithSections.id);
          setAllSections(firstFormWithSections.sections);
        } else {
          setSelectedFormId('');
          setAllSections([]);
        }

        if (!roles.length) setFetchError('Unable to load roles.');
        else if (!forms.length || !firstFormWithSections) setFetchError('No form sections found for this ticket type. Please configure forms first.');
        else if (!statuses.length) setFetchError('Unable to load statuses for this ticket type.');
      } catch (err) {
        if (!controller.signal.aborted) setFetchError('Failed to load data.');
      }
    };
    fetchAll();
    return () => controller.abort();
  }, [ticketTypeId]);

  const sectionNames = useMemo(() => allSections.map(s => s.name), [allSections]);
  
  const statusMeta = useMemo(
    () => [...allStatuses]
      .filter(s => s.id && s.name)
      .sort((a, b) => (a.sortOrder ?? Infinity) - (b.sortOrder ?? Infinity))
      .map(s => ({ key: `status_${s.id}`, label: s.name })),
    [allStatuses],
  );

  const buildDefaultRules = useCallback((): RoleSectionRule[] => {
    return allRoles.map(role => {
      const statusSections: Record<string, Record<string, SectionAccessValue>> = {};
      statusMeta.forEach(s => {
        statusSections[s.key] = sectionNames.reduce<Record<string, SectionAccessValue>>((acc, n) => {
          acc[n] = 'readOnly';
          return acc;
        }, {});
      });
      return { id: role.id, role: role.name, statusSections };
    });
  }, [allRoles, statusMeta, sectionNames]);

  const fetchSectionEditRules = useCallback(async (baseRules: RoleSectionRule[]) => {
    if (!ticketTypeId) return;
    let backendRules: any[] = [];
    try {
      const resp = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.SectionEdit.toString() }, componentAbortRef.current.signal);
      backendRules = normalizeRulesResponse(resp);
    } catch (err) {
      setFetchError('Unable to load section control rules.');
      return;
    }

    const sectionNameById = new Map(allSections.map(s => [s.id, s.name]));
    const statusKeyById = new Map(statusMeta.map(s => [getStatusIdFromKey(s.key), s.key]));
    const nextIds: Record<string, string> = {};
    const merged = baseRules.map(r => ({ ...r, statusSections: { ...r.statusSections } }));
    const mergedById = new Map(merged.map(r => [r.id, r]));

    backendRules.forEach(item => {
      const scope = parseRuleScope(item.rule.scope);
      if (!scope?.roleId || !scope.statusId) return;
      const statusKey = statusKeyById.get(scope.statusId);
      if (!statusKey) return;
      const sectionId = item.rule.targetEntityId;
      if (!sectionId) return;
      const sectionName = sectionNameById.get(sectionId);
      if (!sectionName) return;
      const match = mergedById.get(scope.roleId);
      if (!match) return;
      if (!match.statusSections[statusKey]) match.statusSections[statusKey] = {};
      const fromMeta = toAccessValueFromMetadata(item.rule.metadata);
      match.statusSections[statusKey][sectionName] = fromMeta ?? toAccessValueFromAction(item.rule.action);
      nextIds[makeRuleCompositeKey(scope.roleId, statusKey, sectionId)] = item.rule.id;
    });

    setRuleIdsByComposite(nextIds);
    setRules(merged);
    // Snapshot only the editable matrix so dirty tracking is stable across object identity changes.
    setBaselineSnapshot(JSON.stringify(merged.map(r => r.statusSections)));
    setIsDirty(false);
  }, [allSections, statusMeta, ticketTypeId]);

  useEffect(() => {
    if (!allRoles.length || !statusMeta.length) {
      setRules([]);
      return;
    }
    const defaults = buildDefaultRules();
    setRules(defaults);
    fetchSectionEditRules(defaults);
  }, [allRoles, statusMeta, sectionNames, buildDefaultRules, fetchSectionEditRules]);

  useEffect(() => {
    if (!baselineSnapshot) return;
    const current = JSON.stringify(rules.map(r => r.statusSections));
    setIsDirty(current !== baselineSnapshot);
  }, [rules, baselineSnapshot]);

  useEffect(() => {
    if (!isDirty) return;
    // Warn only after local edits exist to avoid unnecessary beforeunload prompts.
    const handler = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  // ── UI Actions ────────────────────────────────────────────────────────

  const cycleSectionAccess = useCallback((roleId: string, statusKey: string, sectionName: string) => {
    setRules(prev => prev.map(r => {
      if (r.id !== roleId) return r;
      return {
        ...r,
        statusSections: {
          ...r.statusSections,
          [statusKey]: {
            ...(r.statusSections[statusKey] ?? {}),
            [sectionName]: getNextAccessValue(r.statusSections[statusKey]?.[sectionName] ?? 'readOnly'),
          },
        },
      };
    }));
  }, []);

  const bulkSetAll = useCallback((roleId: string, statusKey: string, value: SectionAccessValue) => {
    setRules(prev => prev.map(r => {
      if (r.id !== roleId) return r;
      const updatedSections: Record<string, SectionAccessValue> = {};
      for (const name of sectionNames) {
        updatedSections[name] = value;
      }
      return {
        ...r,
        statusSections: {
          ...r.statusSections,
          [statusKey]: updatedSections,
        },
      };
    }));
  }, [sectionNames]);

  const toggleRole = useCallback((roleId: string) => {
    setExpandedRoles(prev => {
      const next = new Set(prev);
      if (next.has(roleId)) next.delete(roleId);
      else next.add(roleId);
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    setExpandedRoles(new Set(rules.map(r => r.id)));
  }, [rules]);

  const collapseAll = useCallback(() => {
    setExpandedRoles(new Set());
  }, []);

  const handleFormChange = useCallback((formId: string) => {
    setSelectedFormId(formId);
    const form = allForms.find(f => f.id === formId);
    setAllSections(form?.sections ?? []);
  }, [allForms]);

  const setRowAll = useCallback((roleId: string, sectionName: string | null, value: SectionAccessValue) => {
    setRules(prev => prev.map(r => {
      if (r.id !== roleId) return r;
      const nextStatusSections = { ...r.statusSections };
      for (const sk of Object.keys(nextStatusSections)) {
        if (sectionName) {
          nextStatusSections[sk] = { ...nextStatusSections[sk], [sectionName]: value };
        } else {
          const updated: Record<string, SectionAccessValue> = {};
          for (const name of sectionNames) { updated[name] = value; }
          nextStatusSections[sk] = updated;
        }
      }
      return { ...r, statusSections: nextStatusSections };
    }));
  }, [sectionNames]);

  // ── Persistence ───────────────────────────────────────────────────────

  const handleSave = useCallback(async () => {
    if (!ticketTypeId || !isDirty) return;
    setIsSaving(true);
    try {
      const abortSignal = componentAbortRef.current.signal;
      let addedCount = 0, updatedCount = 0;

      const baseline = baselineSnapshot ? JSON.parse(baselineSnapshot) as Record<string, Record<string, SectionAccessValue>>[] : null;
      const targets: { roleIdx: number; roleId: string; roleName: string; statusKey: string; sectionId: string; sectionName: string; value: SectionAccessValue }[] = [];

      rules.forEach((rule, rIdx) => {
        statusMeta.forEach(status => {
          allSections.forEach(section => {
            const current = rule.statusSections[status.key]?.[section.name] ?? 'readOnly';
            const base = baseline?.[rIdx]?.[status.key]?.[section.name] ?? 'readOnly';
            if (current !== base) {
              targets.push({ roleIdx: rIdx, roleId: rule.id, roleName: rule.role, statusKey: status.key, sectionId: section.id, sectionName: section.name, value: current });
            }
          });
        });
      });

      if (targets.length === 0) { setIsSaving(false); return; }

      setSaveProgress({ current: 0, total: targets.length, currentRoleName: 'Processing...' });

      // Re-read latest rules before write so concurrent edits do not create duplicate records.
      const latestResp = await accessControlApi.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.SectionEdit.toString() }, abortSignal);
      const latestRules = normalizeRulesResponse(latestResp);
      const statusKeyById = new Map(statusMeta.map(s => [getStatusIdFromKey(s.key), s.key]));
      const latestIdMap: Record<string, string> = {};
      latestRules.forEach(item => {
        const scope = parseRuleScope(item.rule.scope);
        if (!scope?.roleId || !scope.statusId || !item.rule.targetEntityId) return;
        const sk = statusKeyById.get(scope.statusId);
        if (sk) latestIdMap[makeRuleCompositeKey(scope.roleId, sk, item.rule.targetEntityId)] = item.rule.id;
      });
      let maxPriority = latestRules.reduce((m, i) => Math.max(m, i.rule.priority ?? 0), 0);

      const BATCH_SIZE = 5;
      let processed = 0;

      for (let i = 0; i < targets.length; i += BATCH_SIZE) {
        const batch = targets.slice(i, i + BATCH_SIZE);
        // Bound parallel writes to reduce API pressure while still keeping save latency reasonable.
        await Promise.all(batch.map(async (t) => {
          const statusId = getStatusIdFromKey(t.statusKey);
          const scope = JSON.stringify({ roleId: t.roleId, statusId });
          const action = toRuleActionFromAccess(t.value);
          const compositeKey = makeRuleCompositeKey(t.roleId, t.statusKey, t.sectionId);
          const existingId = latestIdMap[compositeKey] ?? ruleIdsByComposite[compositeKey];
          // Preserve existing priority; only allocate a new priority when creating a brand-new rule.
          const priority = existingId ? maxPriority : ++maxPriority;

          if (existingId) {
            const req: UpdateTicketTypeRuleRequest = {
              ruleType: RuleType.SectionEdit, scope, condition: null, action,
              targetEntityType: 'section', targetEntityId: t.sectionId, metadata: null, priority, isActive: true,
            };
            await accessControlApi.updateRule(ticketTypeId, existingId, req, abortSignal);
            updatedCount++;
          } else {
            const req: CreateTicketTypeRuleRequest = {
              ruleType: RuleType.SectionEdit, scope, condition: null as unknown as string, action,
              targetEntityType: 'section', targetEntityId: t.sectionId, metadata: null, priority,
            };
            await accessControlApi.createRule(ticketTypeId, req, abortSignal);
            addedCount++;
          }
        }));
        processed += batch.length;
        setSaveProgress({ current: processed, total: targets.length, currentRoleName: `Processing...` });
      }

      const defaults = buildDefaultRules();
      await fetchSectionEditRules(defaults);
      return { addedCount, updatedCount };
    } catch (err) {
      console.error('Failed to save section control rules:', err);
      throw err;
    } finally {
      setIsSaving(false);
      setSaveProgress({ current: 0, total: 0, currentRoleName: '' });
    }
  }, [ticketTypeId, isDirty, rules, statusMeta, allSections, baselineSnapshot, ruleIdsByComposite, buildDefaultRules, fetchSectionEditRules]);

  const handleDiscard = useCallback(() => {
    if (!baselineSnapshot) return;
    const baseline = JSON.parse(baselineSnapshot) as Record<string, Record<string, SectionAccessValue>>[];
    setRules(prev => prev.map((r, i) => ({ ...r, statusSections: baseline[i] ?? r.statusSections })));
    setIsDirty(false);
  }, [baselineSnapshot]);

  // ── Public API ────────────────────────────────────────────────────────

  return {
    rules,
    rulesRef,
    isSaving,
    saveProgress,
    allRoles,
    allStatuses,
    allSections,
    allForms,
    selectedFormId,
    isDirty,
    expandedRoles,
    statusMeta,
    sectionNames,
    cycleSectionAccess,
    bulkSetAll,
    toggleRole,
    expandAll,
    collapseAll,
    handleFormChange,
    setRowAll,
    handleSave,
    handleDiscard,
    setFetchError,
  };
};
