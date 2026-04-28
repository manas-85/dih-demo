import { createAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  TicketTypeRule,
  TicketTypeRuleWithVersions,
  GetTicketTypeRulesParams,
  CreateTicketTypeRuleRequest,
  CreateTicketTypeRuleResponse,
  UpdateTicketTypeRuleRequest,
  RbacRole,
  RbacRolesResponse,
  RuleType,
} from '@/types/ticket-type-rules';
import { rolesApi } from '@/app/api/roles';

class AccessControlApi {
  /**
   * Get all rules for a ticket type with optional filters
   * @param {string} ticketTypeId
   * @param {GetTicketTypeRulesParams} params
   * @returns {Promise<TicketTypeRuleWithVersions[]>}
   */
  async getRules(ticketTypeId: string, params?: GetTicketTypeRulesParams, signal?: AbortSignal): Promise<TicketTypeRuleWithVersions[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket rules...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const queryParams: { Key: string; Value: string | number | boolean | null }[] = [];
        if (params?.ruleType) queryParams.push({ Key: 'ruleType', Value: params.ruleType });
        if (params?.isActive !== undefined) queryParams.push({ Key: 'isActive', Value: params.isActive });

        const apiURL = createMultiOptionAPIStringNoMethodName(
          environmentPassing,
          `tickets/types/${ticketTypeId}/rules`,
          apiVersion,
          'GET',
          queryParams
        );

        const data = await handleApiCall<TicketTypeRuleWithVersions[]>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            signal,
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get all form rules (types 7, 8, 9) for a ticket type in a single call
   * @param {string} ticketTypeId
   * @param {boolean} isActive
   * @param {string} formId - Optional form configuration ID to filter rules
   * @returns {Promise<TicketTypeRuleWithVersions[]>}
   */
  async getFormRules(ticketTypeId: string, isActive: boolean = true, signal?: AbortSignal, formId?: string): Promise<TicketTypeRuleWithVersions[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting form rules (types 7, 8, 9)...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const queryParams: { Key: string; Value: string | number | boolean | null }[] = [
          { Key: 'isActive', Value: isActive },
        ];
        if (formId) {
          queryParams.push({ Key: 'formId', Value: formId });
        }

        const apiURL = createMultiOptionAPIStringNoMethodName(
          environmentPassing,
          `tickets/types/${ticketTypeId}/rules/form-rules`,
          apiVersion,
          'GET',
          queryParams
        );

        const data = await handleApiCall<TicketTypeRuleWithVersions[]>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            signal,
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Create a new ticket rule
   * @param {string} ticketTypeId
   * @param {CreateTicketTypeRuleRequest} request
   * @returns {Promise<CreateTicketTypeRuleResponse>}
   */
  async createRule(ticketTypeId: string, request: CreateTicketTypeRuleRequest, signal?: AbortSignal): Promise<CreateTicketTypeRuleResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating ticket rule...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/rules`, false, apiVersion);

        const data = await handleApiCall<CreateTicketTypeRuleResponse>(() =>
          axios.post(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            signal,
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Update an existing ticket rule
   * @param {string} ticketTypeId
   * @param {string} ruleId
   * @param {UpdateTicketTypeRuleRequest} request
   * @returns {Promise<TicketTypeRule>}
   */
  async updateRule(ticketTypeId: string, ruleId: string, request: UpdateTicketTypeRuleRequest, signal?: AbortSignal): Promise<TicketTypeRule> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Updating ticket rule...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/rules/${ruleId}`, false, apiVersion);

        const data = await handleApiCall<TicketTypeRule>(() =>
          axios.put(apiURL, request, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            signal,
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get the roles that have at least one active RBAC rule on this ticket type.
   * This is the authoritative "configured roles" list that Field Visibility and
   * Section Control filter against — deleting a role's RBAC rules removes it
   * from this response, hiding it from those tabs automatically.
   *
   * Primary path hits `GET /tickets/types/{id}/rules/rbac/roles`. If that
   * endpoint is unavailable (e.g. not yet deployed on an environment), falls
   * back to computing the set client-side: tenant role list ∩ active RBAC
   * rule scopes. The fallback is equivalent behaviourally but makes an extra
   * round trip, so it's strictly a transitional shim.
   *
   * @param {string} ticketTypeId
   * @returns {Promise<RbacRole[]>} unwrapped roles array; empty on malformed payloads
   */
  async getRbacRoles(ticketTypeId: string, signal?: AbortSignal): Promise<RbacRole[]> {
    try {
      console.log('🔄 Getting RBAC-configured roles...');

      const environmentPassing = env.api().baseUrl;
      const environmentTimeout = env.config().timeout;
      const apiVersion = env.config().apiVersion;

      const apiURL = createMultiOptionAPIStringNoMethodName(
        environmentPassing,
        `tickets/types/${ticketTypeId}/rules/rbac/roles`,
        apiVersion,
        'GET'
      );

      const data = await handleApiCall<RbacRolesResponse | RbacRole[]>(() =>
        axios.get(apiURL, {
          timeout: parseInt(environmentTimeout),
          headers: getHeaders(),
          signal,
        })
      );

      // Backend is documented to return `{ roles: [...] }`; tolerate a bare
      // array too so a future shape change doesn't silently break consumers.
      const roles = Array.isArray(data) ? data : Array.isArray(data?.roles) ? data.roles : [];
      return roles;
    } catch (primaryError) {
      if (signal?.aborted) throw handleApiError(primaryError);

      console.warn('⚠️ getRbacRoles: dedicated endpoint unavailable, falling back to client-side intersection', primaryError);

      try {
        const [allRoles, rbacRulesResponse] = await Promise.all([
          rolesApi.getRoles(signal),
          this.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Rbac.toString() }, signal),
        ]);

        // getRules may return either `TicketTypeRuleWithVersions[]` or a wrapped
        // `{ rules: [...] }` — normalise both, then tolerate bare TicketTypeRule
        // entries since the wire shape varies across environments.
        const rawList: unknown[] = Array.isArray(rbacRulesResponse)
          ? rbacRulesResponse
          : Array.isArray((rbacRulesResponse as unknown as { rules?: unknown[] })?.rules)
            ? (rbacRulesResponse as unknown as { rules: unknown[] }).rules
            : [];

        const configuredRoleIds = new Set<string>();
        for (const entry of rawList) {
          const rule = (entry as { rule?: TicketTypeRule })?.rule ?? (entry as TicketTypeRule);
          if (!rule?.scope) continue;
          try {
            const scope = JSON.parse(rule.scope) as { roleId?: string };
            if (scope?.roleId) configuredRoleIds.add(scope.roleId);
          } catch {
            // ignore malformed scope strings
          }
        }

        return allRoles
          .filter(role => configuredRoleIds.has(role.id))
          .map(role => ({
            id: role.id,
            name: role.name,
            description: role.description ?? '',
            isSystemRole: false,
          }));
      } catch (fallbackError) {
        // Surface the original error so the UI sees the real failure cause.
        throw handleApiError(primaryError);
      }
    }
  }

  /**
   * Delete a ticket rule (soft delete)
   * @param {string} ticketTypeId
   * @param {string} ruleId
   * @returns {Promise<void>}
   */
  async deleteRule(ticketTypeId: string, ruleId: string, signal?: AbortSignal): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting ticket rule...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/rules/${ruleId}`, false, apiVersion);

        await handleApiCall<void>(() =>
          axios.delete(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            signal,
          })
        );

        resolve();
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Get published form fields available for rule creation
   * @param {string} ticketTypeId
   * @param {string} formId
   * @returns {Promise<RuleFormField[]>}
   */
  async getPublishedFormFields(ticketTypeId: string, formId: string, signal?: AbortSignal): Promise<RuleFormField[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting published form fields for rules...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const queryParams = [{ Key: 'formId', Value: formId }];

        const apiURL = createMultiOptionAPIStringNoMethodName(
          environmentPassing,
          `tickets/types/${ticketTypeId}/forms/published/fields`,
          apiVersion,
          'GET',
          queryParams
        );

        const data = await handleApiCall<{ fields: RuleFormField[] } | RuleFormField[]>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
            signal,
          })
        );

        // Handle both wrapped and unwrapped response shapes
        const fields = Array.isArray(data) ? data : Array.isArray(data?.fields) ? data.fields : [];
        resolve(fields);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
}

/** Dropdown value option */
export interface DropdownValue {
  id: string;
  value: string;
  displayText: string;
  sortOrder: number;
}

/** Dropdown group with values */
export interface DropdownGroup {
  id: string;
  groupName: string;
  values: DropdownValue[];
}

/** Form field available for rules (from published fields endpoint) */
export interface RuleFormField {
  id: string;
  formId: string;
  formName: string;
  sectionId: string;
  sectionName: string;
  fieldName: string;
  displayName: string;
  inputTypeGroup: string;
  dataTypeId: number | null;
  dataTypeName: string | null;
  requirementLevel: string;
  sortOrder: number;
  dropdownGroupId?: string;
  dropdownGroup?: DropdownGroup | null;
  isRepeatable?: boolean;
}

export const accessControlApi = new AccessControlApi();
