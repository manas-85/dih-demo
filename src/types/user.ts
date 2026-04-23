export enum UserStatus {
  PendingActivation = 1,
  Active = 2,
  Disabled = 3,
  Locked = 4,
}

/**
 * Workspace IDs for access control
 */
export const WORKSPACES = {
  // Main Navigation
  PROJECTS: 1,
  TICKETS: 2,
  LOCATIONS: 3,
  ASSETS: 4,
  // Admin Console
  USERS: 5,
  LOCATION_TYPE: 6,
  TICKET_TYPE: 7,
  ASSET_TYPE: 8,
  AUDIT_LOG: 9,
} as const;

export type WorkspaceId = (typeof WORKSPACES)[keyof typeof WORKSPACES];

export const ADMIN_WORKSPACE_IDS: readonly number[] = [5, 6, 7, 8, 9];
export const MAIN_NAV_WORKSPACE_IDS: readonly number[] = [1, 2, 3, 4];

/**
 * Response from /api/v1/users/me/access
 */
export interface UserAccessResponse {
  role: string;
  workspaces: number[];
}

/**
 * User preferences stored in auth context
 */
export interface UserPreferences {
  theme: 'light' | 'dark';
  notifications: boolean;
  language: string;
}

/**
 * AuthUser - User data stored in auth store
 * Used for authentication state and session management
 */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role?: string;
  tenantId?: string;
  tenantName?: string;
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  isSystemAdmin?: boolean;
  profilePicture?: string;
  uiMode?: string;
  preferences?: UserPreferences;
  // Profile fields - stored in auth store after profile fetch/update
  phoneNo?: string;
  jobTitle?: string;
  team?: string;
  // Workspace access control
  workspaces?: number[];
  // Legacy fields for backward compatibility with mock API
  avatar?: string;
  plan?: string;
}

/**
 * @deprecated Use AuthUser for auth store data, or GetUserDetailsResponse for API responses.
 * This interface is kept for backward compatibility during migration.
 * Used by mock data files (src/app/api/auth/data.ts)
 */
export interface User {
  id: string;
  avatar?: string;
  email?: string;
  name?: string;
  plan?: string;
  password?: string;
}

export interface UserGridResponseDTO {
  data: UserGridDTO[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserGridDTO {
  id: string;
  firstName: string;
  fullName: string;
  lastName: string;
  phoneNo: string;
  email: string;
  jobTitle: string;
  team: string;
  isSystemAdmin: string;
  createdAt: Date;
  updatedAt: Date;
  status: string;
  statusId: number;
  createdBy: string;
  updatedBy: string;
  isDeleted: boolean;
  lastActive: Date;
  lastLoginAt: Date | string;
}

export interface CreateUsersQueueRequest {
  firstName: string;
  lastName: string;
  email: string;
  isSystemAdmin: boolean;
  roleId?: string | null;
  workspace: string | any;
  shouldInvite: boolean;
  workspaces: any;
}

export interface WorkspaceChange {
  id: number;
  isDeleted: boolean;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  jobTitle?: string;
  team?: string;
  phoneNo?: string;
  roleId?: string | null;
  workspaces?: number[] | WorkspaceChange[];
  isSystemAdmin?: boolean;
}

export interface UpdateUserResponse {
  id: string;
  firstName: string;
  lastName: string;
  profilePicture: string;
  jobTitle: string;
  team: string;
  phoneNo: string;
  workspaces: number[];
  isSystemAdmin: boolean;
  updatedAt: string;
}

export interface GetUserDetailsResponse {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  profilePicture: string;
  jobTitle: string;
  team: string;
  phoneNo: string;
  workspaces: number[];
  isSystemAdmin: boolean;
  createdAt: string;
  updatedAt: string;
  roleId: string | null;
  roleName: string | null;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  isSystemAdmin?: boolean;
  shouldInvite?: boolean;
  workspaces?: { id: number }[] | null;
}

export interface CreateUserResponse {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface Workspace {
  id: number;
  name: string;
}

export interface GetWorkspacesResponse {
  workspaces: Workspace[];
}

export interface UserStatsWidgetDTO {
  totalUsers?: number;
  activeCount?: number;
  pendingActivationCount?: number;
  deactivatedCount?: number;
  generatedAt?: Date;
}
