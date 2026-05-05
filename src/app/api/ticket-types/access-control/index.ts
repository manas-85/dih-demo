import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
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

const BASE = '/api/v1/tickets';

class AccessControlApi {
  async getRules(
    ticketTypeId: string,
    params?: GetTicketTypeRulesParams,
    signal?: AbortSignal
  ): Promise<TicketTypeRuleWithVersions[]> {
    const queryParams: Record<string, string> = {};
    if (params?.ruleType) queryParams.ruleType = params.ruleType;
    if (params?.isActive !== undefined) queryParams.isActive = String(params.isActive);

    return handleApiCall<TicketTypeRuleWithVersions[]>(() =>
      apiClient.get(`${BASE}/types/${ticketTypeId}/rules`, {
        params: queryParams,
        signal,
      })
    );
  }

  async getFormRules(
    ticketTypeId: string,
    signal?: AbortSignal,
    formId?: string
  ): Promise<TicketTypeRuleWithVersions[]> {
    return handleApiCall<TicketTypeRuleWithVersions[]>(() =>
      apiClient.get(`${BASE}/types/${ticketTypeId}/rules/form-rules`, {
        params: formId ? { formId } : undefined,
        signal,
      })
    );
  }

  async createRule(
    ticketTypeId: string,
    request: CreateTicketTypeRuleRequest,
    signal?: AbortSignal
  ): Promise<CreateTicketTypeRuleResponse> {
    return handleApiCall<CreateTicketTypeRuleResponse>(() =>
      apiClient.post(`${BASE}/types/${ticketTypeId}/rules`, request, { signal })
    );
  }

  async updateRule(
    ticketTypeId: string,
    ruleId: string,
    request: UpdateTicketTypeRuleRequest,
    signal?: AbortSignal
  ): Promise<TicketTypeRule> {
    return handleApiCall<TicketTypeRule>(() =>
      apiClient.put(`${BASE}/types/${ticketTypeId}/rules/${ruleId}`, request, { signal })
    );
  }

  /**
   * Get the roles that have at least one active RBAC rule on this ticket type.
   * Primary path hits the dedicated endpoint; falls back to client-side
   * intersection of tenant roles ∩ active RBAC rule scopes if unavailable.
   */
  async getRbacRoles(ticketTypeId: string, signal?: AbortSignal): Promise<RbacRole[]> {
    try {
      const data = await handleApiCall<RbacRolesResponse | RbacRole[]>(() =>
        apiClient.get(`${BASE}/types/${ticketTypeId}/rules/rbac/roles`, { signal })
      );

      const roles = Array.isArray(data) ? data : Array.isArray(data?.roles) ? data.roles : [];
      return roles;
    } catch (primaryError) {
      if (signal?.aborted) throw primaryError;

      console.warn(
        '⚠️ getRbacRoles: dedicated endpoint unavailable, falling back to client-side intersection',
        primaryError
      );

      try {
        const [allRoles, rbacRulesResponse] = await Promise.all([
          rolesApi.getRoles(signal),
          this.getRules(ticketTypeId, { isActive: true, ruleType: RuleType.Rbac.toString() }, signal),
        ]);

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
          .filter((role) => configuredRoleIds.has(role.id))
          .map((role) => ({
            id: role.id,
            name: role.name,
            description: role.description ?? '',
            isSystemRole: false,
          }));
      } catch {
        throw primaryError;
      }
    }
  }

  async deleteRule(ticketTypeId: string, ruleId: string, signal?: AbortSignal): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/types/${ticketTypeId}/rules/${ruleId}`, { signal })
    );
  }

  async getPublishedFormFields(
    ticketTypeId: string,
    formId: string,
    signal?: AbortSignal
  ): Promise<RuleFormField[]> {
    const data = await handleApiCall<{ fields: RuleFormField[] } | RuleFormField[]>(() =>
      apiClient.get(`${BASE}/types/${ticketTypeId}/forms/published/fields`, {
        params: { formId },
        signal,
      })
    );

    return Array.isArray(data) ? data : Array.isArray(data?.fields) ? data.fields : [];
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
