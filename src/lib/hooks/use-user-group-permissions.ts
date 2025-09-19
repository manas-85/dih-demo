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
  const [hasAccess, setHasAccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize the permission service
    userGroupPermissionService.initialize(router, authStore);
    
    // Get current permissions
    const currentPermissions = userGroupPermissionService.getPermissionConfig();
    setHasAccess(currentPermissions.hasUserGroupAccess);
    setIsLoading(false);

    // Auto-redirect if access is denied and autoRedirect is enabled
    if (autoRedirect && !currentPermissions.hasUserGroupAccess) {
      userGroupPermissionService.checkPermissionAndRedirect();
    }
  }, [router, authStore, autoRedirect]);

  // Update permissions when auth state changes
  useEffect(() => {
    const unsubscribe = authStore.subscribe((state: any) => {
      const newPermissions = userGroupPermissionService.getPermissionConfig();
      setHasAccess(newPermissions.hasUserGroupAccess);
    });

    return unsubscribe;
  }, [authStore]);

  const checkPermissionAndRedirect = (): boolean => {
    return userGroupPermissionService.checkPermissionAndRedirect();
  };

  return {
    hasAccess,
    isLoading,
    checkPermissionAndRedirect,
  };
};
