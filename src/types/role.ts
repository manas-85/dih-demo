// ─── Role DTOs ───────────────────────────────────────────────────────────────

export interface RoleDTO {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  moduleId: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateRoleRequest {
  name: string;
  description: string;
  permissions: string[];
  moduleId: string | null;
}

export interface UpdateRoleRequest {
  name: string;
  description: string;
  permissions: string[];
}

export interface AssignUsersToRoleRequest {
  userIds: string[];
}

export interface RoleUserDTO {
  id: string;
  name?: string;
  email?: string;
}

export interface PermissionDTO {
  key: string;
  name?: string;
  description?: string | string[];
  module?: string;
  permissions?: string[];
}
