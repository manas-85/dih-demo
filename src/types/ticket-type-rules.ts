export enum RuleType {
  Rbac = 1,
  FieldVisibility = 2,
  SectionEdit = 3,
  Transition = 4,
  NotificationTrigger = 5,
  Linking = 6,
  FieldFormula = 7,
  FormCondition = 8,
  FormValidation = 9,
}

// Canonical action vocabulary for FieldVisibility rules.
export type FieldVisibilityRuleAction = 'edit' | 'readonly' | 'hidden';
// Legacy values still accepted when reading older persisted rules.
export type LegacyFieldVisibilityRuleAction = 'show' | 'hide';

export interface TicketTypeRule {
  id: string;
  ticketTypeId: string;
  ruleType?: string | number;
  scope: string;
  condition: string;
  action: string;
  targetEntityType: string;
  targetEntityId?: string;
  metadata: string | null;
  priority: number;
  isActive: boolean;
  configurationVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketTypeRuleRequest {
  ruleType?: string | number;
  scope: string;
  condition: string | null;
  action: string;
  targetEntityType: string;
  targetEntityId: string | null;
  metadata: string | null;
  priority: number;
}

export interface CreateTicketTypeRuleResponse {
  ruleType: string;
  scope: string;
  condition: string;
  action: string;
  targetEntityType: string;
  targetEntityId: string;
  metadata: string | null;
  priority: number;
}

export interface TicketTypeRuleVersion {
  id: string;
  version: number;
  snapshot: string;
  changedBy: string;
  changeReason: string | null;
  createdAt: string;
}

export interface TicketTypeRuleWithVersions {
  rule: TicketTypeRule;
  versions: TicketTypeRuleVersion[];
}

export interface GetTicketTypeRulesParams {
  ruleType?: string;
  isActive?: boolean;
}

export interface UpdateTicketTypeRuleRequest {
  ruleType: string | number;
  scope: string;
  condition: string | null;
  action: string;
  targetEntityType: string;
  targetEntityId: string | null;
  metadata: string | null;
  priority: number;
  isActive: boolean;
}

/**
 * Role summary returned by `GET /tickets/types/{id}/rules/rbac/roles`.
 * Represents a role that has at least one active RBAC rule configured on
 * this ticket type — i.e. the authoritative "configured roles" set for
 * Field Visibility and Section Control to follow.
 */
export interface RbacRole {
  id: string;
  name: string;
  description: string;
  isSystemRole: boolean;
}

export interface RbacRolesResponse {
  roles: RbacRole[];
}
