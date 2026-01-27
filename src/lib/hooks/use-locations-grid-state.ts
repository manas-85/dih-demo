import { useState, useCallback, useMemo } from 'react';
import { GridFilterModel, GridSortModel, GridLogicOperator, GridRowSelectionModel } from '@mui/x-data-grid-pro';

/**
 * Pagination model for the locations grid
 */
export interface LocationsGridPaginationModel {
  page: number;
  pageSize: number;
}

interface UseLocationsGridStateReturn {
  // Pagination
  paginationModel: LocationsGridPaginationModel;
  setPaginationModel: (model: LocationsGridPaginationModel) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Selection
  selectedRows: GridRowSelectionModel;
  setSelectedRows: (rows: GridRowSelectionModel) => void;
  hasSelection: boolean;
  clearSelection: () => void;

  // Filtering state (managed by usePersistentDataGridState, but we track pending state)
  isFiltering: boolean;
  setIsFiltering: (value: boolean) => void;
  pendingFilters: GridFilterModel;
  setPendingFilters: (filters: GridFilterModel) => void;

  // Helper to build query params for TanStack Query
  buildQueryParams: (options: {
    sortModel: GridSortModel;
    filterModel: GridFilterModel;
    typeFilterSelection?: Array<{ field: string; operator: string; value: any }>;
  }) => {
    page: number;
    pageSize: number;
    searchQuery?: string;
    sortModel?: Array<{ field: string; sort: 'asc' | 'desc' }>;
    filterQuery?: {
      items?: Array<{ field: string; operator: string; value: string | string[] }>;
      logicOperator?: 'and' | 'or';
    };
  };

  // Reset helpers
  resetPagination: () => void;
}

const DEFAULT_PAGE_SIZE = 100;

/**
 * Hook for managing locations grid state
 *
 * This hook manages state that is NOT handled by usePersistentDataGridState:
 * - Pagination (page, pageSize)
 * - Search query
 * - Row selection
 * - Pending filter state
 *
 * Sort, filter, density, and column visibility are managed by usePersistentDataGridState
 *
 * @example
 * const gridState = useLocationsGridState();
 * const persistentState = usePersistentDataGridState(DataGridId.LocationsList, {...});
 *
 * // Build query params combining both
 * const queryParams = gridState.buildQueryParams({
 *   sortModel: persistentState.sortModel,
 *   filterModel: persistentState.getCombinedFilterModel(),
 *   typeFilterSelection: persistentState.typeFilterSelection,
 * });
 *
 * // Use with TanStack Query
 * const { data } = useLocationsGrid(queryParams, filterOptions);
 */
export function useLocationsGridState(): UseLocationsGridStateReturn {
  // Pagination
  const [paginationModel, setPaginationModel] = useState<LocationsGridPaginationModel>({
    page: 1, // API uses 1-based pages
    pageSize: DEFAULT_PAGE_SIZE,
  });

  // Search
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selection
  const [selectedRows, setSelectedRows] = useState<GridRowSelectionModel>([]);

  // Filtering state
  const [isFiltering, setIsFiltering] = useState<boolean>(false);
  const [pendingFilters, setPendingFilters] = useState<GridFilterModel>({ items: [] });

  // Computed values
  const hasSelection = (selectedRows as string[]).length > 0;

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedRows([]);
  }, []);

  // Reset pagination to first page
  const resetPagination = useCallback(() => {
    setPaginationModel(prev => ({ ...prev, page: 1 }));
  }, []);

  // Build query params for TanStack Query
  const buildQueryParams = useCallback(
    (options: {
      sortModel: GridSortModel;
      filterModel: GridFilterModel;
      typeFilterSelection?: Array<{ field: string; operator: string; value: any }>;
    }) => {
      const { sortModel, filterModel, typeFilterSelection } = options;

      const params: UseLocationsGridStateReturn extends { buildQueryParams: (opts: any) => infer R } ? R : never = {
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

      // Combine filter model items with type filter selection
      const allFilterItems: Array<{ field: string; operator: string; value: string | string[] }> = [];

      // Add items from filterModel
      if (filterModel.items && filterModel.items.length > 0) {
        filterModel.items
          .filter(item => item.value !== undefined && item.value !== '')
          .forEach(item => {
            allFilterItems.push({
              field: item.field,
              operator: item.operator || 'contains',
              value: item.value as string | string[],
            });
          });
      }

      // Add type filter selection items
      if (typeFilterSelection && typeFilterSelection.length > 0) {
        typeFilterSelection.forEach(item => {
          allFilterItems.push({
            field: item.field,
            operator: item.operator || 'equals',
            value: item.value as string | string[],
          });
        });
      }

      if (allFilterItems.length > 0) {
        params.filterQuery = {
          items: allFilterItems,
          logicOperator: (filterModel.logicOperator || 'and') as 'and' | 'or',
        };
      }

      return params;
    },
    [paginationModel, searchQuery]
  );

  return {
    // Pagination
    paginationModel,
    setPaginationModel,

    // Search
    searchQuery,
    setSearchQuery,

    // Selection
    selectedRows,
    setSelectedRows,
    hasSelection,
    clearSelection,

    // Filtering state
    isFiltering,
    setIsFiltering,
    pendingFilters,
    setPendingFilters,

    // Helper methods
    buildQueryParams,
    resetPagination,
  };
}
