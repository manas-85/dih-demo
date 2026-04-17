// ─── Role DTOs ───────────────────────────────────────────────────────────────

export interface RoleDTO {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  moduleId: string | null;
  workspaces: number[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateRoleRequest {
  name: string;
  description: string;
  permissions: string[];
  moduleId: string | null;
  workspaces: number[];
}

export interface UpdateRoleRequest {
  name: string;
  description: string;
  permissions: string[];
  workspaces: number[];
}

export interface AssignUsersToRoleRequest {
  userIds: string[];
}

export interface RoleUserDTO {
  fullName?: string;
  id: string;
  name?: string;
  email?: string;
  assignedAt?: string;
}

export interface RoleUserSearchDTO {
  id: string;
  fullName: string;
  email: string;
  status: string;
  profilePictureUrl: string;
}

export interface PermissionDTO {
  moduleId: string;
  permissions: string[];
}
