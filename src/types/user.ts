export enum UserStatus {
  PendingActivation = 1,
  Active = 2,
  Disabled = 3,
  Locked = 4,
}

export interface User {
  id: string;
  avatar?: string;
  email?: string;
  name?: string;
  plan?: string;
  password?: string;

  [key: string]: any;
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
    totalUsers?:             number;
    activeCount?:            number;
    pendingActivationCount?: number;
    deactivatedCount?:       number;
    generatedAt?:            Date;
}
