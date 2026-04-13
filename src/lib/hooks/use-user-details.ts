import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/app/api/Users';
import { authApi } from '@/app/api/auth';
import type { GetUserDetailsResponse, UpdateUserRequest, UpdateUserResponse } from '@/types/user';
import { userGridKeys } from './use-user-grid';

// Query keys for cache management
export const userDetailsKeys = {
  all: ['user-details'] as const,
  detail: (userId: string) => [...userDetailsKeys.all, userId] as const,
};

/**
 * Hook for fetching any user's details (admin viewing other users)
 * Unlike useUserProfile, this does NOT sync to auth store
 *
 * @param userId - The user ID to fetch details for
 * @returns Query result with user details, loading state, and error state
 */
export function useUserDetails(userId: string | null | undefined) {
  return useQuery({
    queryKey: userDetailsKeys.detail(userId ?? ''),
    queryFn: () => userApi.getUserDetails(userId!),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

interface UpdateUserDetailsParams {
  userId: string;
  data: UpdateUserRequest;
}

/**
 * Hook for updating any user's details (admin updating other users)
 * Handles cache invalidation automatically
 *
 * @returns Mutation object with mutate function, loading state, and error state
 */
export function useUpdateUserDetails() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: UpdateUserDetailsParams) => userApi.updateUser(userId, data),
    onSuccess: async (response: UpdateUserResponse, { userId }) => {
      // Update the query cache with new data
      queryClient.setQueryData<GetUserDetailsResponse>(userDetailsKeys.detail(userId), oldData => {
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
      // Force a fresh fetch so server-computed/related fields (e.g. roleName) are reflected immediately
      await queryClient.invalidateQueries({ queryKey: userDetailsKeys.detail(userId) });
      // Invalidate user grid cache so changes reflect in the users list
      await queryClient.invalidateQueries({ queryKey: userGridKeys.all });
    },
  });
}

/**
 * Hook for deleting a user
 *
 * @returns Mutation object with mutate function, loading state, and error state
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => userApi.DeleteUserIndividual(userId),
    onSuccess: (_, userId) => {
      // Invalidate the user details cache
      queryClient.invalidateQueries({ queryKey: userDetailsKeys.detail(userId) });
      // Invalidate user grid cache so the deletion reflects in the users list
      queryClient.invalidateQueries({ queryKey: userGridKeys.all });
      queryClient.invalidateQueries({ queryKey: userGridKeys.count()})
    },
  });
}

interface ResetPasswordParams {
  email: string;
  tenantId: string;
}

/**
 * Hook for resetting a user's password
 *
 * @returns Mutation object with mutate function, loading state, and error state
 */
export function useResetPassword() {
  return useMutation({
    mutationFn: ({ email, tenantId }: ResetPasswordParams) => authApi.forgetPassword(email, tenantId),
  });
}
