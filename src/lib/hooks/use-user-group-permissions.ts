import { useEffect, useState } from 'react';
import { useRouter } from 'src/lib/hooks/use-router';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { 
  userGroupPermissionService, 
  UserGroupPermissionConfig 
} from 'src/lib/services/user-group-permission-service';

export interface UseUserGroupPermissionsReturn {
  hasAccess: boolean;
  isLoading: boolean;
  checkPermissionAndRedirect: () => boolean;
}

/**
 * Hook to manage user-group permissions
 * Automatically checks permissions and can redirect to not-found if access is denied
 */
export const useUserGroupPermissions = (autoRedirect: boolean = true): UseUserGroupPermissionsReturn => {
  const router = useRouter();
  const authStore = useAuthStore();
  const { user, isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);

  // Calculate hasAccess based on current auth state
  const hasAccess = isAuthenticated && user?.isSystemAdmin === true;

  useEffect(() => {
    // Initialize the permission service
    userGroupPermissionService.initialize(router, authStore);
    setIsLoading(false);

    // Auto-redirect if access is denied and autoRedirect is enabled
    if (autoRedirect && !hasAccess) {
      userGroupPermissionService.checkPermissionAndRedirect();
    }
  }, [router, authStore, autoRedirect, hasAccess]);

  const checkPermissionAndRedirect = (): boolean => {
    return userGroupPermissionService.checkPermissionAndRedirect();
  };

  return {
    hasAccess,
    isLoading,
    checkPermissionAndRedirect,
  };
};
