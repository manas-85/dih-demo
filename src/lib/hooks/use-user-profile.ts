import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tenantKey } from '@/lib/utils/query-keys';
import { userApi } from '@/app/api/Users';
import { useAuthStore } from '@/lib/stores/auth-store';
import type { GetUserDetailsResponse, UpdateUserRequest, UpdateUserResponse } from '@/types/user';

// Query keys for cache management
export const userProfileKeys = {
  get all() { return [tenantKey(), 'user-profile'] as const; },
  detail: (userId: string) => [...userProfileKeys.all, userId] as const,
};

/**
 * Hook for fetching user profile details
 * Uses TanStack Query for caching, loading states, and error handling
 *
 * @param userId - The user ID to fetch details for
 * @returns Query result with user profile data, loading state, and error state
 */
export function useUserProfile(userId: string | undefined) {
  return useQuery({
    queryKey: userProfileKeys.detail(userId ?? ''),
    queryFn: () => userApi.getUserDetails(userId!),
    enabled: !!userId, // Only fetch when userId is available
    staleTime: 5 * 60 * 1000, // 5 minutes - profile data doesn't change often
  });
}

interface UpdateUserProfileParams {
  userId: string;
  data: UpdateUserRequest;
}

/**
 * Hook for updating user profile
 * Handles cache invalidation and auth store sync automatically
 *
 * @returns Mutation object with mutate function, loading state, and error state
 */
export function useUpdateUserProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore(state => state.setUser);
  const currentUser = useAuthStore(state => state.user);

  return useMutation({
    mutationFn: ({ userId, data }: UpdateUserProfileParams) => userApi.updateUser(userId, data),
    onSuccess: (response: UpdateUserResponse, { userId }) => {
      // Update the query cache with new data
      queryClient.setQueryData<GetUserDetailsResponse>(userProfileKeys.detail(userId), oldData => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          firstName: response.firstName,
          lastName: response.lastName,
          profilePicture: response.profilePicture,
          jobTitle: response.jobTitle,
          team: response.team,
          phoneNo: response.phoneNo,
          workspaces: response.workspaces,
          isSystemAdmin: response.isSystemAdmin,
          updatedAt: response.updatedAt,
        };
      });

      // Sync essential fields to auth store for header/navbar display
      // Note: profilePicture is NOT synced here - it's an object name, not base64
      // The page component downloads the image and syncs the base64 data URL
      if (currentUser) {
        setUser({
          ...currentUser,
          firstName: response.firstName,
          lastName: response.lastName,
          phoneNo: response.phoneNo,
          team: response.team,
          jobTitle: response.jobTitle,
          isSystemAdmin: response.isSystemAdmin,
        });
      }
    },
  });
}
