import { useQuery } from '@tanstack/react-query';
import { WorkspacesApiInstance } from '@/app/api/workspaces';
import type { Workspace } from '@/types/user';

// Query keys for cache management
export const workspacesKeys = {
  all: ['workspaces'] as const,
  list: () => [...workspacesKeys.all, 'list'] as const,
};

/**
 * Hook for fetching workspaces list
 * Uses TanStack Query for caching and automatic refetching
 *
 * @returns Query result with workspaces array, loading state, and error state
 */
export function useWorkspaces() {
  return useQuery({
    queryKey: workspacesKeys.list(),
    queryFn: async () => {
      const response = await WorkspacesApiInstance.getWorkspaces();
      return response.workspaces;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - workspaces change infrequently
  });
}
