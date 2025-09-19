import type { FC, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'src/lib/hooks/use-router';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { userGroupPermissionService } from 'src/lib/services/user-group-permission-service';
import { paths } from 'src/paths';

interface UserGroupPermissionGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
  redirectOnDeny?: boolean;
}

/**
 * Guard component that checks user-group permissions and either renders children
 * or redirects to not-found page if access is denied
 */
export const UserGroupPermissionGuard: FC<UserGroupPermissionGuardProps> = (props) => {
  const { children, fallback = null, redirectOnDeny = true } = props;
  const router = useRouter();
  const authStore = useAuthStore();
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Initialize the permission service
    userGroupPermissionService.initialize(router, authStore);
    
    // Check permissions
    const checkPermissions = () => {
      const access = userGroupPermissionService.hasUserGroupAccess();
      setHasAccess(access);
      setIsChecking(false);

      // Redirect if access is denied and redirectOnDeny is enabled
      if (!access && redirectOnDeny) {
        router.replace(paths.notFound);
      }
    };

    checkPermissions();

    // Subscribe to auth state changes
    const unsubscribe = authStore.subscribe((state: any) => {
      checkPermissions();
    });

    return unsubscribe;
  }, [router, authStore, redirectOnDeny]);

  // Show loading state while checking permissions
  if (isChecking) {
    return null;
  }

  // If access is denied and we're not redirecting, show fallback
  if (hasAccess === false && !redirectOnDeny) {
    return <>{fallback}</>;
  }

  // If access is granted, render children
  if (hasAccess === true) {
    return <>{children}</>;
  }

  // Default case (should not reach here due to redirect)
  return null;
};
