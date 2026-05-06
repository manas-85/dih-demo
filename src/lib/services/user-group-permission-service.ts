import {useAuthStore} from 'src/lib/stores/auth-store';
import {paths} from 'src/paths';

export interface UserGroupPermissionConfig {
    // Boolean flag to enable/disable access to user-group pages
    hasUserGroupAccess: boolean;
}

export class UserGroupPermissionService {
    private static instance: UserGroupPermissionService;
    private router: { replace: (path: string) => void } | null;
    private authStore: unknown;

    private constructor() {
        // Private constructor for singleton pattern
        this.router = null;
        this.authStore = null;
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
    public initialize(router: { replace: (path: string) => void }, authStore: unknown): void {
        this.router = router;
        this.authStore = authStore;
    }

    /**
     * Check if user has permission to access user-group pages
     * This is the main permission check that should be used for page access
     */
    public hasUserGroupAccess(): boolean {
        const authStore = useAuthStore.getState();
        const {user, isAuthenticated} = authStore;

        if (!isAuthenticated || !user) {
            return false;
        }


        // Additional check: System admins always have access
        return user.isSystemAdmin == true;
    }

    /**
     * Get detailed permission configuration for the current user
     */
    public getPermissionConfig(): UserGroupPermissionConfig {
        const authStore = useAuthStore.getState();

        const {user, isAuthenticated} = authStore;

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
                this.router.replace(paths.notAuthorized);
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
