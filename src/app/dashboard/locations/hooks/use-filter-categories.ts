import { useState, useMemo, useCallback, useRef } from 'react';
import type {
  FilterCategoryMapping,
  filterHeaderType,
  AdvancedFiltersPanelRef,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface FilterCategoryConfig {
  name: string;
  fieldType: 'text' | 'dropdown' | 'date';
  isExpanded?: boolean;
}

interface UseFilterCategoriesReturn {
  categoryItems: Record<string, filterHeaderType[]>;
  setCategoryItems: (categoryName: string, items: filterHeaderType[]) => void;
  initializeCategories: (data: Record<string, filterHeaderType[]>) => void;
  dateFilters: Record<string, Date | [Date | null, Date | null] | null>;
  handleDateChange: (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => void;
  selectedDropdownValue: Record<string, filterHeaderType[]>;
  handleDropdownValueChange: (categoryName: string) => (newValue: filterHeaderType[]) => void;
  appliedFilters: Record<string, any>;
  setAppliedFilters: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  appliedFilterCount: number;
  handleApplyFilters: (filters: any) => void;
  resetFilters: () => void;
  filterCategories: FilterCategoryMapping[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const normalizeCategoryName = (name: string): string =>
  name.replace(/\s+/g, '').replace(/^./, (s) => s.toLowerCase());

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useFilterCategories(
  categories: FilterCategoryConfig[],
  advancedFiltersPanelRef?: React.RefObject<AdvancedFiltersPanelRef | null>
): UseFilterCategoriesReturn {

  // ── Individual state per category using a Map of useState-like entries ──
  // Each category gets its own array in state. We use separate state objects
  // for items, dropdown values, and date filters so that updating one category
  // doesn't cause other categories to see new references.

  const [categoryItems, setCategoryItemsMap] = useState<Record<string, filterHeaderType[]>>(() => {
    const init: Record<string, filterHeaderType[]> = {};
    categories.forEach(c => { if (c.fieldType !== 'date') init[c.name] = []; });
    return init;
  });

  const [dateFilters, setDateFiltersMap] = useState<Record<string, Date | [Date | null, Date | null] | null>>(() => {
    const init: Record<string, Date | [Date | null, Date | null] | null> = {};
    categories.forEach(c => { if (c.fieldType === 'date') init[c.name] = null; });
    return init;
  });

  const [selectedDropdownValue, setSelectedDropdownMap] = useState<Record<string, filterHeaderType[]>>(() => {
    const init: Record<string, filterHeaderType[]> = {};
    categories.forEach(c => { if (c.fieldType === 'dropdown') init[c.name] = []; });
    return init;
  });

  const [appliedFilters, setAppliedFilters] = useState<Record<string, any>>(() => {
    const init: Record<string, any> = {};
    categories.forEach(c => {
      init[normalizeCategoryName(c.name)] = c.fieldType === 'date' ? null : [];
    });
    return init;
  });

  const initialItemsRef = useRef<Record<string, filterHeaderType[]>>({});

  // ── Handlers ──

  const setCategoryItems = useCallback((name: string, items: filterHeaderType[]) => {
    setCategoryItemsMap(prev => ({ ...prev, [name]: items }));
  }, []);

  const initializeCategories = useCallback((data: Record<string, filterHeaderType[]>) => {
    setCategoryItemsMap(prev => ({ ...prev, ...data }));
    initialItemsRef.current = { ...initialItemsRef.current, ...data };
  }, []);

  const handleDateChange = useCallback(
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFiltersMap(prev => ({ ...prev, [categoryName]: date }));
    }, []
  );

  const handleDropdownValueChange = useCallback(
    (categoryName: string) => (newValue: filterHeaderType[]) => {
      setSelectedDropdownMap(prev => ({ ...prev, [categoryName]: newValue }));
    }, []
  );

  const handleApplyFilters = useCallback((filters: any) => {
    setAppliedFilters(filters);
  }, []);

  const appliedFilterCount = useMemo(() => {
    let count = 0;
    Object.values(appliedFilters).forEach(value => {
      if (Array.isArray(value) && value.length > 0) count += value.length;
      else if (value && !Array.isArray(value)) count += 1;
    });
    return count;
  }, [appliedFilters]);

  const resetFilters = useCallback(() => {
    setCategoryItemsMap(prev => {
      const reset = { ...prev };
      Object.keys(reset).forEach(k => { reset[k] = initialItemsRef.current[k] || []; });
      return reset;
    });
    setAppliedFilters(prev => {
      const reset = { ...prev };
      Object.keys(reset).forEach(k => { reset[k] = Array.isArray(reset[k]) ? [] : null; });
      return reset;
    });
    setDateFiltersMap(prev => {
      const reset = { ...prev };
      Object.keys(reset).forEach(k => { reset[k] = null; });
      return reset;
    });
    setSelectedDropdownMap(prev => {
      const reset = { ...prev };
      Object.keys(reset).forEach(k => { reset[k] = []; });
      return reset;
    });
    advancedFiltersPanelRef?.current?.handleClearAll();
  }, [advancedFiltersPanelRef]);

  // ── Build filterCategories (NOT memoized — matches original working pattern) ──
  // The original code computed this every render without useMemo and it worked fine
  // because individual state references (items, selectedDropdownValue) are stable
  // between renders when unchanged. Memoizing caused MUI Autocomplete's
  // InputBase.checkDirty to infinite-loop when the dep array triggered rebuilds.

  const filterCategories: FilterCategoryMapping[] = categories.map(config => {
    const mapping: FilterCategoryMapping = {
      name: config.name,
      isExpanded: config.isExpanded ?? true,
      fieldType: config.fieldType,
      onChange: config.fieldType === 'date'
        ? handleDateChange(config.name)
        : (items: any) => setCategoryItems(config.name, items),
    };

    if (config.fieldType === 'date') {
      mapping.value = dateFilters[config.name];
    } else {
      mapping.items = categoryItems[config.name] || [];
    }

    if (config.fieldType === 'dropdown') {
      mapping.selectedDropdownValue = selectedDropdownValue[config.name] || [];
      mapping.setSelectedDropdownValue = handleDropdownValueChange(config.name);
    }

    return mapping;
  });

  return {
    categoryItems,
    setCategoryItems,
    initializeCategories,
    dateFilters,
    handleDateChange,
    selectedDropdownValue,
    handleDropdownValueChange,
    appliedFilters,
    setAppliedFilters,
    appliedFilterCount,
    handleApplyFilters,
    resetFilters,
    filterCategories,
  };
}

export default useFilterCategories;
