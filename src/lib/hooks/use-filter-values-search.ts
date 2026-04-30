import { useQuery } from '@tanstack/react-query';
import { tenantKey } from '@/lib/utils/query-keys';
import { locationsApi } from '@/app/api/locations';
import { FilterValuesResponse } from '@/types/common';

/**
 * Query key factory for filter values search
 */
export const filterValuesKeys = {
  get all() { return [tenantKey(), 'filter-values'] as const; },
  search: (entity: string, field: string, search: string) =>
    [...filterValuesKeys.all, entity, field, search] as const,
};

/**
 * Options for the filter values search hook
 */
interface UseFilterValuesSearchOptions {
  /** Whether the query is enabled */
  enabled?: boolean;
  /** Minimum search length to trigger query (default: 2) */
  minSearchLength?: number;
  /** Maximum results to fetch (default: 50) */
  limit?: number;
}

/**
 * Hook for searching filter values via API
 *
 * @param entity - The entity name (e.g., 'locations', 'users', 'tickets')
 * @param field - The field name to search filter values for
 * @param search - The search term
 * @param options - Query options
 * @returns TanStack Query result with filter values
 *
 * @example
 * const { data, isLoading } = useFilterValuesSearch('locations', 'managerName', 'john');
 */
export function useFilterValuesSearch(
  entity: string,
  field: string,
  search: string,
  options?: UseFilterValuesSearchOptions
) {
  const { enabled = true, minSearchLength = 2, limit = 50 } = options || {};

  // Determine if search should be triggered
  const shouldSearch = enabled && search.length >= minSearchLength;

  return useQuery({
    queryKey: filterValuesKeys.search(entity, field, search),
    queryFn: async (): Promise<FilterValuesResponse> => {
      // Currently only locations is supported, but can be extended
      switch (entity) {
        case 'locations':
          return locationsApi.searchFilterValues(field, search, limit);
        // Add more entities as needed:
        // case 'users':
        //   return usersApi.searchFilterValues(field, search, limit);
        // case 'tickets':
        //   return ticketsApi.searchFilterValues(field, search, limit);
        // case 'assets':
        //   return assetsApi.searchFilterValues(field, search, limit);
        default:
          throw new Error(`Unknown entity: ${entity}`);
      }
    },
    enabled: shouldSearch,
    staleTime: 2 * 60 * 1000, // 2 minutes - search results can be cached briefly
    gcTime: 5 * 60 * 1000, // 5 minutes garbage collection time
  });
}
