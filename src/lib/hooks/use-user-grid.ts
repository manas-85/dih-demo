import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { tenantKey } from '@/lib/utils/query-keys';
import { userApi } from '@/app/api/Users';
import { UserGridResponseDTO, UserStatsWidgetDTO, UserGridDTO } from '@/types/user';
import { FilterResponseDTO } from '@/types/fiter-shared';

/**
 * Parameters for user grid query
 */
export interface UserGridParams {
  page: number;
  pageSize: number;
  searchQuery?: string;
  sortModel?: Array<{ field: string; sort: 'asc' | 'desc' }>;
  filterQuery?: {
    items?: Array<{
      field: string;
      operator: string;
      value: string | string[];
    }>;
    logicOperator?: 'and' | 'or';
  };
}

/**
 * Query key factory for user grid related queries
 * Provides consistent, hierarchical keys for cache management
 */
export const userGridKeys = {
  get all() { return [tenantKey(), 'user-grid'] as const; },
  list: (params: UserGridParams) => [...userGridKeys.all, 'list', params] as const,
  count: () => [...userGridKeys.all, 'count'] as const,
  filterOptions: () => [...userGridKeys.all, 'filter-options'] as const,
};

/**
 * Transform user grid data - combines firstName and lastName, normalizes statusId
 */
function transformUserGridData(data: UserGridDTO[]): UserGridDTO[] {
  return data.map(user => {
    const transformed = { ...user };
    // Combine first and last name into single display field
    transformed.firstName = `${user.firstName} ${user.lastName}`;

    // Normalize status IDs for consistent filtering/sorting
    if (transformed.statusId === undefined || transformed.statusId === null || transformed.statusId === 0) {
      if (transformed.status === 'Pending Activation') {
        transformed.statusId = 1;
      } else if (transformed.status === 'Active') {
        transformed.statusId = 2;
      } else if (transformed.status === 'Disabled') {
        transformed.statusId = 3;
      }
    }
    return transformed;
  });
}

/**
 * Transform filter params - maps field names to API filterField names
 */
function transformFilterParams(params: UserGridParams, filterOptions?: FilterResponseDTO): UserGridParams {
  if (!params.filterQuery?.items || !filterOptions?.columns) {
    return params;
  }

  const transformedParams = { ...params };
  if (transformedParams.filterQuery) {
    transformedParams.filterQuery = {
      ...transformedParams.filterQuery,
      items: transformedParams.filterQuery.items?.map(filterItem => {
        const filterItemName = filterItem.field?.trim();
        const column = filterOptions.columns?.find(x => x.field?.toLowerCase() === filterItemName?.toLowerCase());
        // Handle both FilterField and filterField (case variation in API response)
        const filterField = column?.filterField || column?.FilterField || filterItemName;

        return {
          ...filterItem,
          field: filterField,
          value: filterItem.value ?? '',
        };
      }),
    };
  }

  return transformedParams;
}

/**
 * Hook for fetching paginated user grid data with search, sort, and filter support
 *
 * @param params - Grid parameters including page, pageSize, search, sort, and filter
 * @param filterOptions - Filter options for field name transformation
 * @param options - Additional query options
 * @returns TanStack Query result with user grid data
 *
 * @example
 * const { data, isLoading } = useUserGrid({
 *   page: 0,
 *   pageSize: 25,
 *   searchQuery: 'john',
 *   sortModel: [{ field: 'createdAt', sort: 'desc' }]
 * }, filterOptions);
 */
export function useUserGrid(params: UserGridParams, filterOptions?: FilterResponseDTO | null, options?: { enabled?: boolean }) {
  // Include filterOptions in query key so query refetches when filterOptions loads
  const queryKey = [...userGridKeys.list(params), filterOptions ? 'with-options' : 'no-options'];

  return useQuery({
    queryKey,
    queryFn: async (): Promise<UserGridResponseDTO> => {
      // Transform filter params using filterOptions
      const transformedParams = transformFilterParams(params, filterOptions || undefined);

      // Build API params
      const apiParams = {
        page: transformedParams.page,
        pageSize: transformedParams.pageSize,
        sortModel: transformedParams.sortModel,
        filterQuery: transformedParams.filterQuery,
        searchQuery: transformedParams.searchQuery,
      };

      const response = await userApi.GetUserGridData(apiParams);

      return {
        ...response,
        data: transformUserGridData(response.data),
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: options?.enabled !== false,
    placeholderData: keepPreviousData, // Keep showing old data while fetching new page
  });
}

/**
 * Hook for fetching user statistics for dashboard widgets
 * Returns counts for total users, active, pending activation, and deactivated
 *
 * @returns TanStack Query result with user count statistics
 *
 * @example
 * const { data: stats } = useUserCount();
 * // stats.totalUsers, stats.activeCount, stats.pendingActivationCount, etc.
 */
export function useUserCount() {
  return useQuery({
    queryKey: userGridKeys.count(),
    queryFn: (): Promise<UserStatsWidgetDTO> => userApi.GetUserCount(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook for fetching filter options for the user grid
 * Returns column definitions and available filter operators
 *
 * @returns TanStack Query result with filter configuration
 *
 * @example
 * const { data: filterOptions } = useUserFilterOptions();
 * // filterOptions.columns contains field definitions with filter operators
 */
export function useUserFilterOptions() {
  return useQuery({
    queryKey: userGridKeys.filterOptions(),
    queryFn: (): Promise<FilterResponseDTO> => userApi.GetFilterOptions(),
    staleTime: 10 * 60 * 1000, // 10 minutes - filter options rarely change
  });
}

/**
 * Hook to get the query client for manual cache operations
 * Useful for invalidating or updating cache after mutations
 *
 * @example
 * const { invalidateUserGrid } = useUserGridCache();
 * // After deleting users:
 * invalidateUserGrid();
 */
export function useUserGridCache() {
  const queryClient = useQueryClient();

  return {
    /**
     * Invalidate all user grid queries (list, count, filter options)
     * Use after any mutation that affects user data
     */
    invalidateUserGrid: () => {
      queryClient.invalidateQueries({ queryKey: userGridKeys.all });
    },

    /**
     * Invalidate only the list queries (keeps count and filter options cached)
     */
    invalidateUserList: () => {
      queryClient.invalidateQueries({ queryKey: [...userGridKeys.all, 'list'] });
    },

    /**
     * Invalidate only the count query
     * Use after adding or deleting users
     */
    invalidateUserCount: () => {
      queryClient.invalidateQueries({ queryKey: userGridKeys.count() });
    },
  };
}
