import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { tenantKey } from '@/lib/utils/query-keys';
import { locationsApi } from '@/app/api/locations';
import { LocationGridResponse, GridFilterOptionsResponse } from '@/types/location-types';

/**
 * Filter query structure for grid filtering
 */
interface FilterQuery {
  items?: Array<{
    field: string;
    operator: string;
    value: string | string[];
  }>;
  logicOperator?: 'and' | 'or';
}

/**
 * Parameters for locations grid query
 */
export interface LocationsGridParams {
  page: number;
  pageSize: number;
  searchQuery?: string;
  sortModel?: Array<{ field: string; sort: 'asc' | 'desc' }>;
  filterQuery?: FilterQuery;
  globalFilterQuery?: FilterQuery;
}

/**
 * Query key factory for locations grid related queries
 * Provides consistent, hierarchical keys for cache management
 */
export const locationsGridKeys = {
  get all() { return [tenantKey(), 'locations-grid'] as const; },
  list: (params: LocationsGridParams) => [...locationsGridKeys.all, 'list', params] as const,
  filterOptions: () => [...locationsGridKeys.all, 'filter-options'] as const,
};

/**
 * Transform a single filter query - maps field names to API filterField names
 */
function transformFilterQuery(filterQuery: FilterQuery | undefined, filterOptions?: GridFilterOptionsResponse): FilterQuery | undefined {
  if (!filterQuery?.items || !filterOptions?.columns) {
    return filterQuery;
  }

  return {
    ...filterQuery,
    items: filterQuery.items?.map(filterItem => {
      const filterItemName = filterItem.field?.trim();
      const column = filterOptions.columns?.find(x => x.field?.toLowerCase() === filterItemName?.toLowerCase());
      const filterField = column?.filterField || filterItemName;

      return {
        ...filterItem,
        field: filterField,
        value: filterItem.value ?? '',
      };
    }),
  };
}

/**
 * Transform filter params - maps field names to API filterField names for both filterQuery and globalFilterQuery
 */
function transformFilterParams(params: LocationsGridParams, filterOptions?: GridFilterOptionsResponse): LocationsGridParams {
  const transformedParams = { ...params };

  // Transform regular filter query (column filters)
  if (transformedParams.filterQuery) {
    transformedParams.filterQuery = transformFilterQuery(transformedParams.filterQuery, filterOptions);
  }

  // Transform global filter query (type filters)
  if (transformedParams.globalFilterQuery) {
    transformedParams.globalFilterQuery = transformFilterQuery(transformedParams.globalFilterQuery, filterOptions);
  }

  return transformedParams;
}

/**
 * Hook for fetching paginated locations grid data with search, sort, and filter support
 *
 * @param params - Grid parameters including page, pageSize, search, sort, and filter
 * @param filterOptions - Filter options for field name transformation
 * @param options - Additional query options
 * @returns TanStack Query result with locations grid data
 *
 * @example
 * const { data, isLoading } = useLocationsGrid({
 *   page: 1,
 *   pageSize: 100,
 *   searchQuery: 'warehouse',
 *   sortModel: [{ field: 'createdAt', sort: 'desc' }]
 * }, filterOptions);
 */
export function useLocationsGrid(
  params: LocationsGridParams,
  filterOptions?: GridFilterOptionsResponse | null,
  options?: { enabled?: boolean }
) {
  const queryKey = [...locationsGridKeys.list(params), filterOptions ? 'with-options' : 'no-options'];

  return useQuery({
    queryKey,
    queryFn: async (): Promise<LocationGridResponse> => {
      const transformedParams = transformFilterParams(params, filterOptions || undefined);

      // Map our params to the API expected structure (SearchQuerySkeleton)
      const apiParams: Record<string, unknown> = {
        page: transformedParams.page,
        pageSize: transformedParams.pageSize,
        sortModel: transformedParams.sortModel,
        // API expects globalSearch, not searchQuery
        globalSearch: transformedParams.searchQuery,
      };

      // Column filters with AND logic
      if (transformedParams.filterQuery?.items && transformedParams.filterQuery.items.length > 0) {
        apiParams.filterModel = {
          items: transformedParams.filterQuery.items,
          linkOperator: 'And',
        };
      }

      // Global filters (type filters) with OR logic
      if (transformedParams.globalFilterQuery?.items && transformedParams.globalFilterQuery.items.length > 0) {
        apiParams.globalFilterModel = {
          items: transformedParams.globalFilterQuery.items,
          linkOperator: 'Or',
        };
      }

      const response = await locationsApi.getLocationsGrid(apiParams);
      return response;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: options?.enabled !== false,
    placeholderData: keepPreviousData, // Keep showing old data while fetching new page
  });
}

/**
 * Hook for fetching filter options for the locations grid
 * Returns column definitions and available filter operators
 *
 * @returns TanStack Query result with filter configuration
 *
 * @example
 * const { data: filterOptions } = useLocationsFilterOptions();
 * // filterOptions.columns contains field definitions with filter operators
 */
export function useLocationsFilterOptions() {
  return useQuery({
    queryKey: locationsGridKeys.filterOptions(),
    queryFn: (): Promise<GridFilterOptionsResponse> => locationsApi.getGridFilterOptions(),
    staleTime: 10 * 60 * 1000, // 10 minutes - filter options rarely change
  });
}

/**
 * Hook to get the query client for manual cache operations
 * Useful for invalidating or updating cache after mutations
 *
 * @example
 * const { invalidateLocationsGrid } = useLocationsGridCache();
 * // After deleting locations:
 * invalidateLocationsGrid();
 */
export function useLocationsGridCache() {
  const queryClient = useQueryClient();

  return {
    /**
     * Invalidate all locations grid queries (list, filter options)
     * Use after any mutation that affects location data
     */
    invalidateLocationsGrid: () => {
      queryClient.invalidateQueries({ queryKey: locationsGridKeys.all });
    },

    /**
     * Invalidate only the list queries (keeps filter options cached)
     */
    invalidateLocationsList: () => {
      queryClient.invalidateQueries({ queryKey: [...locationsGridKeys.all, 'list'] });
    },

    /**
     * Refetch all locations grid queries
     * Use when you need to force a fresh fetch
     */
    refetchLocationsGrid: () => {
      queryClient.refetchQueries({ queryKey: locationsGridKeys.all });
    },
  };
}
