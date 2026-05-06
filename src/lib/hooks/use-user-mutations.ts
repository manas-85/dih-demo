import { useMutation } from '@tanstack/react-query';
import { userApi } from '@/app/api/Users';
import { authApi } from '@/app/api/auth';
import { useUserGridCache } from './use-user-grid';

/**
 * Result type for bulk operations
 */
export interface BulkOperationResult {
  successCount: number;
  errorCount: number;
  errors: string[];
}

/**
 * Hook for deleting multiple users
 * Performs sequential deletion with progress tracking
 *
 * @example
 * const deleteUsers = useDeleteUsers();
 * const result = await deleteUsers.mutateAsync({
 *   userIds: ['id1', 'id2'],
 *   onProgress: (progress) => setProgress(progress)
 * });
 */
export function useDeleteUsers() {
  const { invalidateUserGrid, invalidateUserCount } = useUserGridCache();

  return useMutation({
    mutationFn: async ({
      userIds,
      onProgress,
    }: {
      userIds: string[];
      onProgress?: (progress: { current: number; total: number; percent: number }) => void;
    }): Promise<BulkOperationResult> => {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < userIds.length; i++) {
        try {
          await userApi.DeleteUserIndividual(userIds[i]);
          successCount++;
        } catch (error: unknown) {
          errorCount++;
          const err = error as { message?: string; error?: string };
          const errorMessage = err?.message || err?.error || 'Unknown error occurred';
          errors.push(`User ID ${userIds[i]}: ${errorMessage}`);
        }

        onProgress?.({
          current: i + 1,
          total: userIds.length,
          percent: ((i + 1) / userIds.length) * 100,
        });
      }

      return { successCount, errorCount, errors };
    },
    onSuccess: () => {
      invalidateUserGrid();
      invalidateUserCount();

    },
  });
}

/**
 * Hook for deactivating multiple users
 *
 * @example
 * const deactivateUsers = useDeactivateUsers();
 * await deactivateUsers.mutateAsync({
 *   userIds: ['id1', 'id2']
 * });
 */
export function useDeactivateUsers() {
  const { invalidateUserGrid } = useUserGridCache();

  return useMutation({
    mutationFn: async ({
      userIds,
      onProgress,
    }: {
      userIds: string[];
      onProgress?: (progress: { current: number; total: number; percent: number }) => void;
    }): Promise<BulkOperationResult> => {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < userIds.length; i++) {
        try {
          await userApi.deactivateUser(userIds[i]);
          successCount++;
        } catch (error: unknown) {
          errorCount++;
          const err = error as { message?: string; error?: string };
          const errorMessage = err?.message || err?.error || 'Unknown error occurred';
          errors.push(`User ID ${userIds[i]}: ${errorMessage}`);
        }

        onProgress?.({
          current: i + 1,
          total: userIds.length,
          percent: ((i + 1) / userIds.length) * 100,
        });
      }

      return { successCount, errorCount, errors };
    },
    onSuccess: () => {
      invalidateUserGrid();
    },
  });
}

/**
 * Hook for reactivating multiple users
 *
 * @example
 * const reactivateUsers = useReactivateUsers();
 * await reactivateUsers.mutateAsync({
 *   userIds: ['id1', 'id2']
 * });
 */
export function useReactivateUsers() {
  const { invalidateUserGrid } = useUserGridCache();

  return useMutation({
    mutationFn: async ({
      userIds,
      onProgress,
    }: {
      userIds: string[];
      onProgress?: (progress: { current: number; total: number; percent: number }) => void;
    }): Promise<BulkOperationResult> => {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < userIds.length; i++) {
        try {
          await userApi.reactivateUser(userIds[i]);
          successCount++;
        } catch (error: unknown) {
          errorCount++;
          const err = error as { message?: string; error?: string };
          const errorMessage = err?.message || err?.error || 'Unknown error occurred';
          errors.push(`User ID ${userIds[i]}: ${errorMessage}`);
        }

        onProgress?.({
          current: i + 1,
          total: userIds.length,
          percent: ((i + 1) / userIds.length) * 100,
        });
      }

      return { successCount, errorCount, errors };
    },
    onSuccess: () => {
      invalidateUserGrid();
    },
  });
}

/**
 * Hook for unlocking multiple users
 *
 * @example
 * const unlockUsers = useUnlockUsers();
 * await unlockUsers.mutateAsync({
 *   userIds: ['id1', 'id2']
 * });
 */
export function useUnlockUsers() {
  const { invalidateUserGrid } = useUserGridCache();

  return useMutation({
    mutationFn: async ({
      userIds,
      onProgress,
    }: {
      userIds: string[];
      onProgress?: (progress: { current: number; total: number; percent: number }) => void;
    }): Promise<BulkOperationResult> => {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < userIds.length; i++) {
        try {
          await userApi.unlockUser(userIds[i]);
          successCount++;
        } catch (error: unknown) {
          errorCount++;
          const err = error as { message?: string; error?: string };
          const errorMessage = err?.message || err?.error || 'Unknown error occurred';
          errors.push(`User ID ${userIds[i]}: ${errorMessage}`);
        }

        onProgress?.({
          current: i + 1,
          total: userIds.length,
          percent: ((i + 1) / userIds.length) * 100,
        });
      }

      return { successCount, errorCount, errors };
    },
    onSuccess: () => {
      invalidateUserGrid();
    },
  });
}

/**
 * Hook for resending activation emails to multiple users
 *
 * @example
 * const resendActivation = useResendActivation();
 * await resendActivation.mutateAsync({
 *   userIds: ['id1', 'id2']
 * });
 */
export function useResendActivation() {
  const { invalidateUserGrid } = useUserGridCache();

  return useMutation({
    mutationFn: async ({
      userIds,
      onProgress,
    }: {
      userIds: string[];
      onProgress?: (progress: { current: number; total: number; percent: number }) => void;
    }): Promise<BulkOperationResult> => {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < userIds.length; i++) {
        try {
          await userApi.resendActivationEmail(userIds[i]);
          successCount++;
        } catch (error: unknown) {
          errorCount++;
          const err = error as { message?: string; error?: string };
          const errorMessage = err?.message || err?.error || 'Unknown error occurred';
          errors.push(`User ID ${userIds[i]}: ${errorMessage}`);
        }

        onProgress?.({
          current: i + 1,
          total: userIds.length,
          percent: ((i + 1) / userIds.length) * 100,
        });
      }

      return { successCount, errorCount, errors };
    },
    onSuccess: () => {
      invalidateUserGrid();
    },
  });
}

/**
 * Hook for resetting passwords for multiple users
 * Uses authApi.resetPassword which requires email and tenantId
 *
 * @example
 * const resetPasswords = useResetUserPasswords();
 * await resetPasswords.mutateAsync({
 *   users: [{ email: 'user@example.com', tenantId: 'tenant1' }]
 * });
 */
export function useResetUserPasswords() {
  return useMutation({
    mutationFn: async ({
      users,
      onProgress,
    }: {
      users: Array<{ email: string; tenantId: string }>;
      onProgress?: (progress: { current: number; total: number; percent: number }) => void;
    }): Promise<BulkOperationResult> => {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < users.length; i++) {
        try {
          await authApi.forgetPassword(users[i].email, users[i].tenantId);
          successCount++;
        } catch (error: unknown) {
          errorCount++;
          const err = error as { message?: string; error?: string };
          const errorMessage = err?.message || err?.error || 'Unknown error occurred';
          errors.push(`${users[i].email}: ${errorMessage}`);
        }

        onProgress?.({
          current: i + 1,
          total: users.length,
          percent: ((i + 1) / users.length) * 100,
        });
      }

      return { successCount, errorCount, errors };
    },
    // No cache invalidation needed - password reset doesn't change user data
  });
}

/**
 * Hook for logging user export operations
 *
 * @example
 * const logExport = useLogUserExport();
 * await logExport.mutateAsync('csv');
 */
export function useLogUserExport() {
  return useMutation({
    mutationFn: (format: string) => userApi.logUserExport(format),
  });
}
