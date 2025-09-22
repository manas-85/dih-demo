# User Group Permission Service

This service provides simple permission checking for user-group management pages in the application.

## Overview

The User Group Permission Service is designed to:
- Check if the user is a System Administrator (`isSystemAdmin` boolean)
- Automatically redirect unauthorized users to the not-found page
- Simple access control - only System Admins can access user-group pages

## Files

- `user-group-permission-service.ts` - Core permission service
- `use-user-group-permissions.ts` - React hook for using permissions
- `user-group-permission-guard.tsx` - Guard component for protecting pages

## Usage

### 1. Using the Permission Guard Component

The easiest way to protect a page is to wrap it with the `UserGroupPermissionGuard` component:

```tsx
import { UserGroupPermissionGuard } from 'src/components/guards/user-group-permission-guard';

const MyPage = () => {
  return (
    <UserGroupPermissionGuard>
      <div>Your page content here</div>
    </UserGroupPermissionGuard>
  );
};
```

### 2. Using the React Hook

For more control, use the `useUserGroupPermissions` hook:

```tsx
import { useUserGroupPermissions } from 'src/lib/hooks/use-user-group-permissions';

const MyComponent = () => {
  const { hasAccess, isLoading } = useUserGroupPermissions();

  if (isLoading) return <div>Loading...</div>;
  if (!hasAccess) return <div>Access denied - System Admin only</div>;

  return (
    <div>
      <button>Create User</button>
      <button>View Groups</button>
      {/* All user-group features available for System Admins */}
    </div>
  );
};
```

### 3. Using the Service Directly

For programmatic access:

```tsx
import { userGroupPermissionService } from 'src/lib/services/user-group-permission-service';

// Check if user has access (System Admin only)
const hasAccess = userGroupPermissionService.hasUserGroupAccess();

// Get permission config
const permissions = userGroupPermissionService.getPermissionConfig();

// Check and redirect if denied
const allowed = userGroupPermissionService.checkPermissionAndRedirect();
```

## Permission Logic

The service implements simple access control:

### System Administrator
- Full access to all user-group management features
- `isSystemAdmin` must be `true`

### All Other Users
- No access to user-group management features
- Automatically redirected to not-found page

## Integration

The permission service has been integrated with the following pages:

- `src/app/dashboard/user-group/listings/groups/page.tsx`
- `src/app/dashboard/user-group/listings/users/page.tsx`
- `src/app/dashboard/user-group/create-group/general/page.tsx`
- `src/app/dashboard/user-group/create-user/page.tsx`
- `src/app/dashboard/user-group/user-details/page.tsx`

## Configuration

The permission logic is simple - it only checks the `isSystemAdmin` boolean:

```tsx
public hasUserGroupAccess(): boolean {
  const { user, isAuthenticated } = this.authStore.getState();
  
  if (!isAuthenticated || !user) {
    return false;
  }

  // Only System Admins have access
  const isSystemAdmin = user.isSystemAdmin === true;
  
  return isSystemAdmin;
}
```

## Error Handling

When a user doesn't have permission:
1. The service automatically redirects to the not-found page (`/not-found`)
2. The guard component prevents rendering of protected content
3. The hook provides access status for conditional rendering

## Testing

To test the permission service:

1. Login with a non-System Admin user
2. Navigate to user-group pages directly via URL
3. Verify that the user is redirected to not-found page
4. Login with a System Admin user
5. Check that the System Admin can access the pages normally

## Security Notes

- The service checks the `isSystemAdmin` boolean from the auth store
- Direct URL access is protected by the guard components
- The service integrates with the existing auth system
- Simple and straightforward - only System Admins have access
