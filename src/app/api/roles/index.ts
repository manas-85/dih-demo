import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { RoleDTO, CreateRoleRequest, UpdateRoleRequest, AssignUsersToRoleRequest, RoleUserDTO, PermissionDTO, RoleUserSearchDTO } from '@/types/role';

const BASE = '/api/v1/roles';

class RolesApi {
  async getRoles(signal?: AbortSignal): Promise<RoleDTO[]> {
    return handleApiCall<RoleDTO[]>(() =>
      apiClient.get(BASE, { signal })
    );
  }

  async getRoleById(roleId: string, signal?: AbortSignal): Promise<RoleDTO> {
    return handleApiCall<RoleDTO>(() =>
      apiClient.get(`${BASE}/${roleId}`, { signal })
    );
  }

  async createRole(request: CreateRoleRequest): Promise<RoleDTO> {
    return handleApiCall<RoleDTO>(() =>
      apiClient.post(BASE, request)
    );
  }

  async updateRole(roleId: string, request: UpdateRoleRequest): Promise<RoleDTO> {
    return handleApiCall<RoleDTO>(() =>
      apiClient.put(`${BASE}/${roleId}`, request)
    );
  }

  async deleteRole(roleId: string, confirmDeleteWithAssignedUsers: boolean = false): Promise<void> {
    return handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/${roleId}`, {
        params: { confirmDeleteWithAssignedUsers },
      })
    );
  }

  async getRoleUsers(roleId: string, signal?: AbortSignal): Promise<RoleUserDTO[]> {
    return handleApiCall<RoleUserDTO[]>(() =>
      apiClient.get(`${BASE}/${roleId}/users`, { signal })
    );
  }

  async assignUsersToRole(roleId: string, request: AssignUsersToRoleRequest): Promise<void> {
    return handleApiCall<void>(() =>
      apiClient.post(`${BASE}/${roleId}/users`, request)
    );
  }

  async removeUserFromRole(roleId: string, userId: string): Promise<void> {
    return handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/${roleId}/users/${userId}`)
    );
  }

  async searchRoleUsers(
    roleId: string,
    options?: {
      search?: string;
      skip?: number;
      take?: number;
      excludeAssigned?: boolean;
    },
    signal?: AbortSignal
  ): Promise<RoleUserSearchDTO[]> {
    const params: Record<string, string> = {};
    if (options?.search) params.search = options.search;
    if (typeof options?.skip === 'number') params.skip = options.skip.toString();
    if (typeof options?.take === 'number') params.take = options.take.toString();
    if (typeof options?.excludeAssigned === 'boolean') params.excludeAssigned = options.excludeAssigned.toString();

    return handleApiCall<RoleUserSearchDTO[]>(() =>
      apiClient.get(`${BASE}/${roleId}/users/search`, { params, signal })
    );
  }

  async getPermissions(): Promise<PermissionDTO[]> {
    return handleApiCall<PermissionDTO[]>(() =>
      apiClient.get('/api/v1/permissions')
    );
  }
}

export const rolesApi = new RolesApi();
