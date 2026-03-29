import { useState, useMemo, useCallback, useRef } from 'react';
import type {
  FilterCategoryMapping,
  filterHeaderType,
  AdvancedFiltersPanelRef,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface FilterCategoryConfig {
  /** Display name shown in filter panel */
  name: string;
  /** Field type: 'text' for checkbox, 'dropdown' for searchable select, 'date' for date picker */
  fieldType: 'text' | 'dropdown' | 'date';
  /** Whether the category starts expanded */
  isExpanded?: boolean;
}

interface UseFilterCategoriesReturn {
  /** Current items for each category (by name) */
  categoryItems: Record<string, filterHeaderType[]>;
  /** Set items for a specific category */
  setCategoryItems: (categoryName: string, items: filterHeaderType[]) => void;
  /** Initialize all categories at once (used in useEffect after data fetch) */
  initializeCategories: (data: Record<string, filterHeaderType[]>) => void;
  /** Date filter values */
  dateFilters: Record<string, Date | [Date | null, Date | null] | null>;
  /** Handler for date filter changes */
  handleDateChange: (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => void;
  /** Dropdown selected values */
  selectedDropdownValue: Record<string, filterHeaderType[]>;
  /** Handler for dropdown value changes */
  handleDropdownValueChange: (categoryName: string) => (newValue: filterHeaderType[]) => void;
  /** Applied filters record */
  appliedFilters: Record<string, any>;
  /** Set applied filters */
  setAppliedFilters: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  /** Count of active filters */
  appliedFilterCount: number;
  /** Handle filter application from AdvancedFiltersPanel */
  handleApplyFilters: (filters: any) => void;
  /** Reset all filters to initial state */
  resetFilters: () => void;
  /** Built categoryMapping array for AdvancedFiltersPanel */
  filterCategories: FilterCategoryMapping[];
}

// ─── Hook ────────────────────────────────────────────────────────────────────

/**
 * Manages all filter category state for the AdvancedFiltersPanel.
 *
 * Replaces the repeated pattern of N×useState for items + N×useState for initials
 * + dateFilters + selectedDropdownValue + appliedFilters + resetFilters + categoryMapping.
 *
 * @param categories - Array of filter category configurations
 * @param advancedFiltersPanelRef - Ref to the AdvancedFiltersPanel (for clearAll on reset)
 *
 * @example
 * ```tsx
 * const filterState = useFilterCategories(
 *   [
 *     { name: 'Status', fieldType: 'text' },
 *     { name: 'Region', fieldType: 'text' },
 *     { name: 'Manager', fieldType: 'dropdown' },
 *     { name: 'Date', fieldType: 'date' },
 *   ],
 *   advancedFiltersPanelRef
 * );
 * ```
 */
/**
 * Normalize category name to match AdvancedFiltersPanel's key format.
 * E.g., 'Field Engineer' → 'fieldEngineer', 'Site Status' → 'siteStatus'
 */
const normalizeCategoryName = (name: string): string =>
  name.replace(/\s+/g, '').replace(/^./, (s) => s.toLowerCase());

export function useFilterCategories(
  categories: FilterCategoryConfig[],
  advancedFiltersPanelRef?: React.RefObject<AdvancedFiltersPanelRef | null>
): UseFilterCategoriesReturn {
  // Current items per category (keyed by display name)
  const [categoryItems, setCategoryItemsState] = useState<Record<string, filterHeaderType[]>>(() => {
    const initial: Record<string, filterHeaderType[]> = {};
    categories.forEach(c => { if (c.fieldType !== 'date') initial[c.name] = []; });
    return initial;
  });

  // Initial items (snapshot for reset)
  const initialItemsRef = useRef<Record<string, filterHeaderType[]>>({});

  // Date filters
  const [dateFilters, setDateFilters] = useState<Record<string, Date | [Date | null, Date | null] | null>>(() => {
    const initial: Record<string, Date | [Date | null, Date | null] | null> = {};
    categories.forEach(c => { if (c.fieldType === 'date') initial[c.name] = null; });
    return initial;
  });

  // Dropdown selected values
  const dropdownCategories = categories.filter(c => c.fieldType === 'dropdown');
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<Record<string, filterHeaderType[]>>(() => {
    const initial: Record<string, filterHeaderType[]> = {};
    dropdownCategories.forEach(c => { initial[c.name] = []; });
    return initial;
  });

  // Applied filters — keyed by NORMALIZED names to match AdvancedFiltersPanel output
  const [appliedFilters, setAppliedFilters] = useState<Record<string, any>>(() => {
    const initial: Record<string, any> = {};
    categories.forEach(c => {
      initial[normalizeCategoryName(c.name)] = c.fieldType === 'date' ? null : [];
    });
    return initial;
  });

  // Set items for a single category
  const setCategoryItems = useCallback((name: string, items: filterHeaderType[]) => {
    setCategoryItemsState(prev => ({ ...prev, [name]: items }));
  }, []);

  // Batch initialize all categories + store as initial snapshot
  const initializeCategories = useCallback((data: Record<string, filterHeaderType[]>) => {
    setCategoryItemsState(prev => ({ ...prev, ...data }));
    initialItemsRef.current = { ...initialItemsRef.current, ...data };
  }, []);

  // Date change handler
  const handleDateChange = useCallback(
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters(prev => ({ ...prev, [categoryName]: date }));
    },
    []
  );

  // Dropdown value change handler
  const handleDropdownValueChange = useCallback(
    (categoryName: string) => (newValue: filterHeaderType[]) => {
      setSelectedDropdownValue(prev => ({ ...prev, [categoryName]: newValue }));
    },
    []
  );

  // Apply filters
  const handleApplyFilters = useCallback((filters: any) => {
    setAppliedFilters(filters);
  }, []);

  // Applied filter count
  const appliedFilterCount = useMemo(() => {
    let count = 0;
    Object.values(appliedFilters).forEach(value => {
      if (Array.isArray(value) && value.length > 0) {
        count += value.length;
      } else if (value && !Array.isArray(value)) {
        count += 1;
      }
    });
    return count;
  }, [appliedFilters]);

  // Reset all filters
  const resetFilters = useCallback(() => {
    // Reset items to initial snapshot
    setCategoryItemsState(prev => {
      const reset = { ...prev };
      Object.keys(reset).forEach(key => {
        reset[key] = initialItemsRef.current[key] || [];
      });
      return reset;
    });

    // Reset applied filters
    setAppliedFilters(prev => {
      const reset = { ...prev };
      Object.keys(reset).forEach(key => { reset[key] = Array.isArray(reset[key]) ? [] : null; });
      return reset;
    });

    // Reset date filters
    setDateFilters(prev => {
      const reset = { ...prev };
      Object.keys(reset).forEach(key => { reset[key] = null; });
      return reset;
    });

    // Reset dropdown values
    setSelectedDropdownValue(prev => {
      const reset = { ...prev };
      Object.keys(reset).forEach(key => { reset[key] = []; });
      return reset;
    });

    // Clear panel
    advancedFiltersPanelRef?.current?.handleClearAll();
  }, [advancedFiltersPanelRef]);

  // Build FilterCategoryMapping array for AdvancedFiltersPanel
  const filterCategories: FilterCategoryMapping[] = useMemo(() => {
    return categories.map(config => {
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
  }, [categories, categoryItems, dateFilters, selectedDropdownValue, handleDateChange, handleDropdownValueChange, setCategoryItems]);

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
