import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import { augmentAiApi } from 'src/app/api/augment-ai';

export function useDashboardFilters(
  selectedDashboard: { dashboard_id: string; dashboard_name: string } | null,
  setDashboardState: React.Dispatch<React.SetStateAction<Record<string, unknown> | null>>,
  setDashboardUpdatedAt: (v: string | null) => void,
  showSnackbar: (type: 'success' | 'info' | 'warning' | 'error', message: string, top?: string | null) => void,
) {
  // ---- State ----
  const [dashboardFilterDefs, setDashboardFilterDefs] = useState<Array<{ filter_id: string; label: string; options?: string[] }>>([]);
  const [dashboardFilterState, setDashboardFilterState] = useState<Record<string, string[]>>({});
  const [isDashboardFilterApplying, setIsDashboardFilterApplying] = useState<boolean>(false);
  const [openFilterPanel, setOpenFilterPanel] = useState<boolean>(false);
  const [dashboardFilterItems, setDashboardFilterItems] = useState<Record<string, filterHeaderType[]>>({});

  // ---- Refs ----
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const pendingDashboardFilterState = useRef<Record<string, string[]>>({});
  const filterStateChangedRef = useRef<boolean>(false);

  // ---- API call to apply filters ----
  const applyDashboardFilters = async (newFilterState: Record<string, string[]>) => {
    if (!selectedDashboard?.dashboard_id) return;
    setIsDashboardFilterApplying(true);
    try {
      const result = await augmentAiApi.applyDashboardFilters(selectedDashboard.dashboard_id, newFilterState);
      if (result.success && result.visuals_json != null) {
        setDashboardState((prev: Record<string, unknown> | null) => {
          if (!prev) return null;
          const prevState = (prev.state || {}) as Record<string, unknown>;
          return {
            ...prev,
            state: {
              ...prevState,
              visuals_json: result.visuals_json,
              updated_at: result.updated_at ?? prevState.updated_at,
              filter_state: newFilterState,
            },
          };
        });
        setDashboardFilterState(newFilterState);
        if (result.updated_at) setDashboardUpdatedAt(result.updated_at);
      } else if (!result.success && result.error) {
        showSnackbar('error', result.error);
      }
    } catch (err) {
      showSnackbar('error', err instanceof Error ? err.message : 'Failed to apply filters.');
    } finally {
      setIsDashboardFilterApplying(false);
    }
  };

  // ---- Active filter count (for badge display) ----
  const activeFilterCount = Object.values(dashboardFilterState).filter(
    (v) => Array.isArray(v) && v.length > 0
  ).length;

  // ---- Normalization helpers ----
  const normalizeCategoryName = (categoryName: string) =>
    categoryName.replace(/\s+/g, '').replace(/^./, (str) => str.toLowerCase());

  // Bidirectional mapping: filter_id <-> normalized category name (used by AdvancedFiltersPanel)
  const { filterIdToNormalized, normalizedToFilterId } = useMemo(() => {
    const idToNorm: Record<string, string> = {};
    const normToId: Record<string, string> = {};
    dashboardFilterDefs.forEach((f) => {
      const normalized = normalizeCategoryName(f.label);
      idToNorm[f.filter_id] = normalized;
      normToId[normalized] = f.filter_id;
    });
    return { filterIdToNormalized: idToNorm, normalizedToFilterId: normToId };
  }, [dashboardFilterDefs]);

  // ---- Sync filter items state when defs or applied state change ----
  useEffect(() => {
    const itemsMap: Record<string, filterHeaderType[]> = {};
    dashboardFilterDefs.forEach((f) => {
      const selected = dashboardFilterState[f.filter_id] ?? [];
      itemsMap[f.filter_id] = (f.options ?? []).map((opt, idx) => ({
        id: idx,
        label: String(opt),
        checked: selected.includes(String(opt)),
      }));
    });
    setDashboardFilterItems(itemsMap);
  }, [dashboardFilterDefs, dashboardFilterState]);

  // ---- Build FilterCategoryMapping[] for AdvancedFiltersPanel ----
  const dashboardFilterCategories: FilterCategoryMapping[] = useMemo(() => {
    return dashboardFilterDefs.map((f) => ({
      name: f.label,
      items: dashboardFilterItems[f.filter_id] ?? [],
      onChange: (updatedItems: filterHeaderType[]) => {
        setDashboardFilterItems((prev) => ({
          ...prev,
          [f.filter_id]: updatedItems,
        }));
      },
      fieldType: 'text' as const,
      isExpanded: true,
    }));
  }, [dashboardFilterDefs, dashboardFilterItems]);

  // ---- Build appliedFilters object for the panel (keyed by normalized category name) ----
  const dashboardAppliedFilters = useMemo(() => {
    const result: Record<string, string[]> = {};
    Object.entries(dashboardFilterState).forEach(([filterId, values]) => {
      const normalizedKey = filterIdToNormalized[filterId];
      if (normalizedKey) {
        result[normalizedKey] = values;
      }
    });
    return result;
  }, [dashboardFilterState, filterIdToNormalized]);

  // ---- Called by AdvancedFiltersPanel on every checkbox change ----
  const handleDashboardFilterApply = useCallback((filters: Record<string, string[]>) => {
    const apiFilterState: Record<string, string[]> = {};
    Object.entries(filters).forEach(([normalizedKey, values]) => {
      const filterId = normalizedToFilterId[normalizedKey];
      if (filterId && Array.isArray(values) && values.length > 0) {
        apiFilterState[filterId] = values;
      }
    });
    pendingDashboardFilterState.current = apiFilterState;
    filterStateChangedRef.current = true;
  }, [normalizedToFilterId]);

  // ---- Called when the filter panel closes - apply if filters changed ----
  const handleFilterPanelClose = useCallback(() => {
    setOpenFilterPanel(false);
    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.resetTabValue();
    }
    if (filterStateChangedRef.current) {
      filterStateChangedRef.current = false;
      applyDashboardFilters(pendingDashboardFilterState.current);
    }
  }, [selectedDashboard?.dashboard_id]);

  return {
    // State
    dashboardFilterDefs, setDashboardFilterDefs,
    dashboardFilterState, setDashboardFilterState,
    isDashboardFilterApplying,
    openFilterPanel, setOpenFilterPanel,
    dashboardFilterItems,
    // Derived
    activeFilterCount,
    dashboardFilterCategories,
    dashboardAppliedFilters,
    // Callbacks
    handleDashboardFilterApply,
    handleFilterPanelClose,
    // Refs
    advancedFiltersPanelRef,
    pendingDashboardFilterState,
  };
}
