import { createAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { RoleDTO, CreateRoleRequest, UpdateRoleRequest, AssignUsersToRoleRequest, RoleUserDTO, PermissionDTO, RoleUserSearchDTO } from '@/types/role';

class RolesApi {
  /**
   * List all roles
   * @returns {Promise<RoleDTO[]>}
   */
  async getRoles(signal?: AbortSignal): Promise<RoleDTO[]> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'roles', apiVersion);

    return handleApiCall<RoleDTO[]>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
        signal,
      })
    );
  }

  /**
   * Get role by ID
   * @param {string} roleId
   * @returns {Promise<RoleDTO>}
   */
  async getRoleById(roleId: string, signal?: AbortSignal): Promise<RoleDTO> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'roles', roleId, true, apiVersion);

    return handleApiCall<RoleDTO>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
        signal,
      })
    );
  }

  /**
   * Create a new role
   * @param {CreateRoleRequest} request
   * @returns {Promise<RoleDTO>}
   */
  async createRole(request: CreateRoleRequest): Promise<RoleDTO> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'roles', apiVersion);

    return handleApiCall<RoleDTO>(() =>
      axios.post(apiURL, request, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }

  /**
   * Update an existing role
   * @param {string} roleId
   * @param {UpdateRoleRequest} request
   * @returns {Promise<RoleDTO>}
   */
  async updateRole(roleId: string, request: UpdateRoleRequest): Promise<RoleDTO> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'roles', roleId, true, apiVersion);

    return handleApiCall<RoleDTO>(() =>
      axios.put(apiURL, request, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }

  /**
   * Delete a role
   * @param {string} roleId
   * @param {boolean} confirmDeleteWithAssignedUsers
   * @returns {Promise<void>}
   */
  async deleteRole(roleId: string, confirmDeleteWithAssignedUsers: boolean = false): Promise<void> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'roles', roleId, false, apiVersion, 'confirmDeleteWithAssignedUsers', confirmDeleteWithAssignedUsers);

    return handleApiCall<void>(() =>
      axios.delete(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }

  /**
   * Get users assigned to a role
   * @param {string} roleId
   * @returns {Promise<RoleUserDTO[]>}
   */
  async getRoleUsers(roleId: string, signal?: AbortSignal): Promise<RoleUserDTO[]> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = `${environmentPassing}/api/${apiVersion}/roles/${roleId}/users`;

    return handleApiCall<RoleUserDTO[]>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
        signal,
      })
    );
  }

  /**
   * Assign users to a role
   * @param {string} roleId
   * @param {AssignUsersToRoleRequest} request
   * @returns {Promise<void>}
   */
  async assignUsersToRole(roleId: string, request: AssignUsersToRoleRequest): Promise<void> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = `${environmentPassing}/api/${apiVersion}/roles/${roleId}/users`;

    return handleApiCall<void>(() =>
      axios.post(apiURL, request, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }

  /**
   * Remove a user from a role
   * @param {string} roleId
   * @param {string} userId
   * @returns {Promise<void>}
   */
  async removeUserFromRole(roleId: string, userId: string): Promise<void> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = `${environmentPassing}/api/${apiVersion}/roles/${roleId}/users/${userId}`;

    return handleApiCall<void>(() =>
      axios.delete(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }

  /**
   * Search users for role assignment
   * @param {string} roleId
   * @param {string} search
   * @param {number} take
   * @returns {Promise<RoleUserSearchDTO[]>}
   */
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
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const searchParams = new URLSearchParams();

    if (options?.search) {
      searchParams.set('search', options.search);
    }

    if (typeof options?.skip === 'number') {
      searchParams.set('skip', options.skip.toString());
    }

    if (typeof options?.take === 'number') {
      searchParams.set('take', options.take.toString());
    }

    if (typeof options?.excludeAssigned === 'boolean') {
      searchParams.set('excludeAssigned', options.excludeAssigned.toString());
    }

    const queryString = searchParams.toString();
    const apiURL = `${environmentPassing}/api/${apiVersion}/roles/${roleId}/users/search${queryString ? `?${queryString}` : ''}`;

    return handleApiCall<RoleUserSearchDTO[]>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
        signal,
      })
    );
  }

  /**
   * List all available permissions
   * @returns {Promise<PermissionDTO[]>}
   */
  async getPermissions(): Promise<PermissionDTO[]> {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'permissions', apiVersion);

    return handleApiCall<PermissionDTO[]>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }
}

export const rolesApi = new RolesApi();
