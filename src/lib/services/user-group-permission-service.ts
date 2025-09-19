import { useAuthStore } from 'src/lib/stores/auth-store';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';

export interface UserGroupPermissionConfig {
  // Boolean flag to enable/disable access to user-group pages
  hasUserGroupAccess: boolean;
}

export class UserGroupPermissionService {
  private static instance: UserGroupPermissionService;
  private router: any;
  private authStore: any;

  private constructor() {
    // Private constructor for singleton pattern
  }

  public static getInstance(): UserGroupPermissionService {
    if (!UserGroupPermissionService.instance) {
      UserGroupPermissionService.instance = new UserGroupPermissionService();
    }
    return UserGroupPermissionService.instance;
  }

  /**
   * Initialize the service with required dependencies
   */
  public initialize(router: any, authStore: any): void {
    this.router = router;
    this.authStore = authStore;
  }

  /**
   * Check if user has permission to access user-group pages
   * This is the main permission check that should be used for page access
   */
  public hasUserGroupAccess(): boolean {
    const { user, isAuthenticated } = this.authStore.getState();
    
    if (!isAuthenticated || !user) {
      return false;
    }


    // Additional check: System admins always have access
    const isSystemAdmin = user.isSystemAdmin === true;
    
    return  isSystemAdmin;
  }

  /**
   * Get detailed permission configuration for the current user
   */
  public getPermissionConfig(): UserGroupPermissionConfig {
    const { user, isAuthenticated } = this.authStore.getState();
    
    if (!isAuthenticated || !user) {
      return this.getDefaultDeniedPermissions();
    }

    const baseAccess = this.hasUserGroupAccess();
    
    return {
      hasUserGroupAccess: baseAccess,
    };
  }

  /**
   * Check permission and redirect to not-found if denied
   */
  public checkPermissionAndRedirect(): boolean {
    const hasAccess = this.hasUserGroupAccess();
    
    if (!hasAccess) {
      // Redirect to not-found page
      if (this.router) {
        this.router.replace(paths.notFound);
      }
      return false;
    }
    
    return true;
  }


  /**
   * Get default denied permissions for unauthenticated users
   */
  private getDefaultDeniedPermissions(): UserGroupPermissionConfig {
    return {
      hasUserGroupAccess: false,
    };
  }
}

// Export singleton instance
export const userGroupPermissionService = UserGroupPermissionService.getInstance();
