import { useState, useCallback, useMemo } from 'react';
import { GridDensity, GridFilterModel, GridSortModel, GridLogicOperator } from '@mui/x-data-grid-pro';

/**
 * Pagination model for the user grid
 */
export interface UserGridPaginationModel {
  page: number;
  pageSize: number;
}

/**
 * Filter item structure for widget filters
 */
export interface WidgetFilterItem {
  field: string;
  operator: string;
  id: string;
}

interface UseUserGridStateReturn {
  // Pagination
  paginationModel: UserGridPaginationModel;
  setPaginationModel: (model: UserGridPaginationModel) => void;

  // Sorting
  sortModel: GridSortModel;
  setSortModel: (model: GridSortModel) => void;

  // Filtering
  filterModel: GridFilterModel;
  setFilterModel: (model: GridFilterModel) => void;
  queryOptions: GridFilterModel;
  setQueryOptions: (options: GridFilterModel) => void;
  isFiltering: boolean;
  setIsFiltering: (value: boolean) => void;
  pendingFilters: GridFilterModel;
  setPendingFilters: (filters: GridFilterModel) => void;
  appliedFilterCount: number;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Selection
  selectedRowIds: string[];
  setSelectedRowIds: (ids: string[]) => void;
  hasSelection: boolean;

  // Display
  density: GridDensity;
  setDensity: (density: GridDensity) => void;

  // Widget
  selectedWidget: string | null;
  setSelectedWidget: (widget: string | null) => void;

  // Last active filter
  selectedLastActiveFilter: string;
  setSelectedLastActiveFilter: (filter: string) => void;

  // Helper methods
  resetFilters: () => void;
  clearSelection: () => void;
  applyWidgetFilter: (filter: WidgetFilterItem[]) => void;

  // Params for query hook
  queryParams: {
    page: number;
    pageSize: number;
    searchQuery?: string;
    sortModel?: Array<{ field: string; sort: 'asc' | 'desc' }>;
    filterQuery?: {
      items?: Array<{ field: string; operator: string; value: string | string[] }>;
      logicOperator?: 'and' | 'or';
    };
  };
}

const DEFAULT_PAGE_SIZE = 100;

/**
 * Convert a date range filter value to start and end dates
 */
function getDateRange(range: string): { startDate: string | null; endDate: string | null } {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const last7Days = new Date(today);
  last7Days.setDate(today.getDate() - 7);

  const last14Days = new Date(today);
  last14Days.setDate(today.getDate() - 14);

  const last30Days = new Date(today);
  last30Days.setDate(today.getDate() - 30);

  switch (range) {
    case 'today':
      return {
        startDate: today.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      };
    case 'yesterday':
      return {
        startDate: yesterday.toISOString().split('T')[0],
        endDate: yesterday.toISOString().split('T')[0],
      };
    case 'last7Days':
      return {
        startDate: last7Days.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      };
    case 'last14Days':
      return {
        startDate: last14Days.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      };
    case 'last30Days':
      return {
        startDate: last30Days.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0],
      };
    default:
      return { startDate: null, endDate: null };
  }
}

/**
 * Hook for managing user grid state
 *
 * Consolidates pagination, sorting, filtering, search, selection,
 * and display density into a single state management hook
 *
 * @example
 * const gridState = useUserGridState();
 *
 * // Use with TanStack Query
 * const { data } = useUserGrid(gridState.queryParams);
 *
 * // Reset all filters
 * gridState.resetFilters();
 */
export function useUserGridState(): UseUserGridStateReturn {
  // Get stored density from localStorage
  const storedDensity =
    typeof window !== 'undefined' ? localStorage.getItem('GRID_DENSITY_PREFERENCES_USERS_LIST') || 'standard' : 'standard';

  // Pagination
  const [paginationModel, setPaginationModel] = useState<UserGridPaginationModel>({
    page: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });

  // Sorting
  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  // Filtering
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
  const [queryOptions, setQueryOptions] = useState<GridFilterModel>({ items: [] });
  const [isFiltering, setIsFiltering] = useState<boolean>(false);
  const [pendingFilters, setPendingFilters] = useState<GridFilterModel>({ items: [] });

  // Search
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selection
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  // Display
  const [density, setDensityState] = useState<GridDensity>(storedDensity as GridDensity);

  // Widget selection
  const [selectedWidget, setSelectedWidget] = useState<string | null>('total');

  // Last active filter
  const [selectedLastActiveFilter, setSelectedLastActiveFilter] = useState<string>('');

  // Computed values
  const hasSelection = selectedRowIds.length > 0;

  const appliedFilterCount = useMemo(() => {
    return filterModel.items.filter(item => item.value !== undefined && item.value !== '').length;
  }, [filterModel.items]);

  // Set density and persist to localStorage
  const setDensity = useCallback((newDensity: GridDensity) => {
    setDensityState(newDensity);
    if (typeof window !== 'undefined') {
      localStorage.setItem('GRID_DENSITY_PREFERENCES_USERS_LIST', newDensity);
    }
  }, []);

  // Reset all filters
  const resetFilters = useCallback(() => {
    setFilterModel({ items: [] });
    setQueryOptions({ items: [] });
    setSearchQuery('');
    setSelectedWidget('total');
    setSelectedLastActiveFilter('');
    setPaginationModel(prev => ({ ...prev, page: 0 }));
  }, []);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedRowIds([]);
  }, []);

  // Apply widget filter
  const applyWidgetFilter = useCallback((filter: WidgetFilterItem[]) => {
    if (!filter || filter.length === 0) {
      setFilterModel({ items: [] });
      setQueryOptions({ items: [] });
      return;
    }

    const filterItems = filter.map(filterItem => ({
      field: filterItem.field,
      operator: filterItem.operator,
      value: filterItem.id,
    }));

    const newFilterModel: GridFilterModel = {
      items: filterItems,
      logicOperator: 'and' as GridLogicOperator,
    };

    setQueryOptions(newFilterModel);
  }, []);

  // Query params for TanStack Query hook
  const queryParams = useMemo(() => {
    const params: UseUserGridStateReturn['queryParams'] = {
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
    };

    if (searchQuery) {
      params.searchQuery = searchQuery;
    }

    if (sortModel.length > 0) {
      params.sortModel = sortModel.map(s => ({
        field: s.field,
        sort: s.sort as 'asc' | 'desc',
      }));
    }

    // Combine queryOptions (from widgets) and filterModel (from grid filter panel)
    const allFilterItems: Array<{ field: string; operator: string; value: string | string[] }> = [
      ...(queryOptions.items || []).map(item => ({
        field: item.field,
        operator: item.operator || 'contains',
        value: item.value as string | string[],
      })),
      ...filterModel.items
        .filter(item => item.value !== undefined && item.value !== '')
        .map(item => ({
          field: item.field,
          operator: item.operator || 'contains',
          value: item.value as string | string[],
        })),
    ];

    // Add last active filter if selected
    if (selectedLastActiveFilter) {
      const dateRange = getDateRange(selectedLastActiveFilter);
      if (dateRange.startDate && dateRange.endDate) {
        const startDateISO = new Date(dateRange.startDate + 'T00:00:00.000Z').toISOString();
        const endDateISO = new Date(dateRange.endDate + 'T23:59:59.999Z').toISOString();
        allFilterItems.push({
          field: 'lastLoginAt',
          operator: 'between',
          value: [startDateISO, endDateISO],
        });
      }
    }

    if (allFilterItems.length > 0) {
      params.filterQuery = {
        items: allFilterItems,
        logicOperator: (filterModel.logicOperator || 'and') as 'and' | 'or',
      };
    }

    return params;
  }, [paginationModel, searchQuery, sortModel, queryOptions, filterModel, selectedLastActiveFilter]);

  return {
    // Pagination
    paginationModel,
    setPaginationModel,

    // Sorting
    sortModel,
    setSortModel,

    // Filtering
    filterModel,
    setFilterModel,
    queryOptions,
    setQueryOptions,
    isFiltering,
    setIsFiltering,
    pendingFilters,
    setPendingFilters,
    appliedFilterCount,

    // Search
    searchQuery,
    setSearchQuery,

    // Selection
    selectedRowIds,
    setSelectedRowIds,
    hasSelection,

    // Display
    density,
    setDensity,

    // Widget
    selectedWidget,
    setSelectedWidget,

    // Last active filter
    selectedLastActiveFilter,
    setSelectedLastActiveFilter,

    // Helper methods
    resetFilters,
    clearSelection,
    applyWidgetFilter,

    // Query params
    queryParams,
  };
}
