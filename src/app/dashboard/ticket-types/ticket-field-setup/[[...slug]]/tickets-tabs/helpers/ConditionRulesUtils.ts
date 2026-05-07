import { RuleType } from '@/types/ticket-type-rules';
import type {
  TicketTypeRule,
  TicketTypeRuleWithVersions,
  CreateTicketTypeRuleRequest,
  UpdateTicketTypeRuleRequest,
} from '@/types/ticket-type-rules';
import type { RuleFormField } from '@/app/api/ticket-types/access-control';

// ── Condition Types ───────────────────────────────────────────────────

export type ConditionType = 'Show/Hide Field' | 'Update/Calculate Field' | 'Error/Warning Text';

export type CompareType = 'value' | 'field';

export interface IfRule {
  ifField: string;
  stateField: string;
  valueField: string;
  compareType: CompareType;
  compareToFieldId: string;
  formulaTokens: string[];
  userDefinedValues: Record<string, string>;
}

export interface ConditionItem {
  id: string;
  name: string;
  type: ConditionType;
  ifRules: IfRule[];
  ifMatchType: 'any' | 'all';
  doField: string;
  targetFields: string[];
  fromField: string;
  toField: string;
  summaryField: string;
  calculationFormulaTokens: string[];
  calculationUserDefinedValues: Record<string, string>;
  errorMessageText: string;
  warningMessageText: string;
  isDisabled: boolean;
}

export interface ConditionItemWithRuleId extends ConditionItem {
  backendRuleId?: string;
}

// ── Backend JSON Structures ───────────────────────────────────────────

export type FormConditionOperator = 'equals' | 'not_equals' | 'in' | 'not_in' | 'is_null' | 'is_not_null';
export type FormConditionAction = 'edit' | 'hidden';

export interface FormConditionCondition {
  sourceFieldId: string;
  operator: FormConditionOperator;
  value?: string;
}

export interface FormConditionScope {
  statusId?: string;
  formConfigurationId?: string;
}

export type FormValidationOperator = 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'before' | 'after' | 'is_null' | 'is_not_null';
export type FormValidationAction = 'error' | 'warning';

export interface FormValidationCondition {
  sourceFieldId: string;
  operator: FormValidationOperator;
  value?: string;
  compareToFieldId?: string;
}

export interface FormValidationMetadata {
  message: string;
}

export interface FormValidationScope {
  statusId?: string;
  formConfigurationId?: string;
}

export interface FormulaVariable {
  name: string;
  fieldId: string;
}

export interface FieldFormulaCondition {
  expression: string;
  variables: FormulaVariable[];
}

export interface FieldFormulaMetadata {
  triggerFieldIds: string[];
}

// ── Operator Mapping ──────────────────────────────────────────────────
// UI now uses same format as API (underscores), so mappings are mostly identity

const STATE_TO_OPERATOR: Record<string, FormConditionOperator> = {
  'equals': 'equals',
  'not_equals': 'not_equals',
  'in': 'in',
  'not_in': 'not_in',
  'is_null': 'is_null',
  'is_not_null': 'is_not_null',
};

const OPERATOR_TO_STATE: Record<string, string> = {
  'equals': 'equals',
  'not_equals': 'not_equals',
  'in': 'in',
  'not_in': 'not_in',
  'is_null': 'is_null',
  'is_not_null': 'is_not_null',
};

const STATE_TO_VALIDATION_OPERATOR: Record<string, FormValidationOperator> = {
  'equals': 'equals',
  'not_equals': 'not_equals',
  'greater_than': 'greater_than',
  'less_than': 'less_than',
  'before': 'before',
  'after': 'after',
  'is_null': 'is_null',
  'is_not_null': 'is_not_null',
};

const VALIDATION_OPERATOR_TO_STATE: Record<string, string> = {
  'equals': 'equals',
  'not_equals': 'not_equals',
  'greater_than': 'greater_than',
  'less_than': 'less_than',
  'before': 'before',
  'after': 'after',
  'is_null': 'is_null',
  'is_not_null': 'is_not_null',
};

export const mapStateFieldToOperator = (stateField: string): FormConditionOperator => {
  return STATE_TO_OPERATOR[stateField] || 'equals';
};

export const mapOperatorToStateField = (operator: string): string => {
  return OPERATOR_TO_STATE[operator] || 'equals';
};

export const mapStateFieldToValidationOperator = (stateField: string): FormValidationOperator => {
  return STATE_TO_VALIDATION_OPERATOR[stateField] || 'equals';
};

export const mapValidationOperatorToStateField = (operator: string): string => {
  return VALIDATION_OPERATOR_TO_STATE[operator] || 'equals';
};

// ── JSON Parsing Helpers ──────────────────────────────────────────────

export function parseCondition<T>(condition: string | null): T | null {
  if (!condition) return null;
  try {
    return JSON.parse(condition) as T;
  } catch {
    return null;
  }
}

export function parseMetadata<T>(metadata: string | null): T | null {
  if (!metadata) return null;
  try {
    return JSON.parse(metadata) as T;
  } catch {
    return null;
  }
}

export function parseScope<T>(scope: string | null): T | null {
  if (!scope) return null;
  try {
    return JSON.parse(scope) as T;
  } catch {
    return null;
  }
}

/**
 * Extract formConfigurationId from a rule's scope
 */
export function getFormConfigurationIdFromRule(rule: TicketTypeRule): string | undefined {
  const scope = parseScope<FormConditionScope | FormValidationScope>(rule.scope);
  return scope?.formConfigurationId;
}

/**
 * Filter rules by formConfigurationId
 * Rules without formConfigurationId in scope are excluded unless formConfigurationId is not provided
 */
export function filterRulesByFormConfigurationId(
  rules: TicketTypeRuleWithVersions[],
  formConfigurationId?: string
): TicketTypeRuleWithVersions[] {
  if (!formConfigurationId) return rules;
  return rules.filter(({ rule }) => {
    const ruleFormId = getFormConfigurationIdFromRule(rule);
    // Include rules that match the form or have no form specified (legacy rules)
    return ruleFormId === formConfigurationId || !ruleFormId;
  });
}

// ── Response Normalization ────────────────────────────────────────────

interface FormRulesGroupedResponse {
  fieldFormulas?: TicketTypeRule[];
  formConditions?: TicketTypeRule[];
  formValidations?: TicketTypeRule[];
}

export const normalizeConditionRulesResponse = (input: unknown): TicketTypeRuleWithVersions[] => {
  const payload = input as unknown;

  // Handle grouped response: { fieldFormulas: [], formConditions: [], formValidations: [] }
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const grouped = payload as FormRulesGroupedResponse;
    if (grouped.fieldFormulas || grouped.formConditions || grouped.formValidations) {
      const allRules: TicketTypeRule[] = [
        ...(grouped.fieldFormulas || []),
        ...(grouped.formConditions || []),
        ...(grouped.formValidations || []),
      ];
      return allRules.map(rule => ({ rule, versions: [] as any[] }));
    }
  }

  // Handle flat array or { rules: [] } wrapper
  const rows = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object' && Array.isArray((payload as { rules?: unknown[] }).rules)
      ? (payload as { rules: unknown[] }).rules
      : [];

  return rows
    .map(item => {
      const maybeWrapped = item as Partial<TicketTypeRuleWithVersions>;
      if (maybeWrapped?.rule && typeof maybeWrapped.rule === 'object') {
        return { rule: maybeWrapped.rule as TicketTypeRule, versions: Array.isArray(maybeWrapped.versions) ? maybeWrapped.versions : [] };
      }
      const maybeRule = item as Partial<TicketTypeRule>;
      if (maybeRule?.id && maybeRule?.scope !== undefined) {
        return { rule: maybeRule as TicketTypeRule, versions: [] };
      }
      return null;
    })
    .filter((row): row is TicketTypeRuleWithVersions => Boolean(row));
};

// ── RuleType to ConditionType Mapping ─────────────────────────────────

export const ruleTypeToConditionType = (ruleType: number | string): ConditionType | null => {
  const numType = typeof ruleType === 'string' ? parseInt(ruleType, 10) : ruleType;
  switch (numType) {
    case RuleType.FormCondition:
      return 'Show/Hide Field';
    case RuleType.FieldFormula:
      return 'Update/Calculate Field';
    case RuleType.FormValidation:
      return 'Error/Warning Text';
    default:
      return null;
  }
};

export const conditionTypeToRuleType = (conditionType: ConditionType): RuleType => {
  switch (conditionType) {
    case 'Show/Hide Field':
      return RuleType.FormCondition;
    case 'Update/Calculate Field':
      return RuleType.FieldFormula;
    case 'Error/Warning Text':
      return RuleType.FormValidation;
  }
};

// ── UI to API Transformations ─────────────────────────────────────────

/**
 * Transform Show/Hide Field condition to FormCondition API request (RuleType 8)
 */
export function conditionItemToFormConditionRequest(
  item: ConditionItem,
  formConfigurationId?: string
): CreateTicketTypeRuleRequest {
  const firstIfRule = item.ifRules[0];

  // For text fields (no stateField selected), default to is_not_null
  // For dropdown fields, use the selected operator
  const operator = firstIfRule?.stateField
    ? mapStateFieldToOperator(firstIfRule.stateField)
    : 'is_not_null';

  const condition: FormConditionCondition = {
    sourceFieldId: firstIfRule?.ifField || '',
    operator,
  };

  // Only add value if operator requires it and value is provided
  if (!['is_null', 'is_not_null'].includes(condition.operator) && firstIfRule?.valueField) {
    condition.value = firstIfRule.valueField;
  }

  const scope: FormConditionScope = {};
  if (formConfigurationId) {
    scope.formConfigurationId = formConfigurationId;
  }

  // Map doField to action (backend accepts: 'hidden', 'edit')
  let action: FormConditionAction = 'edit';
  if (item.doField === 'hide-field') action = 'hidden';
  else if (item.doField === 'show-field') action = 'edit';

  return {
    ruleType: RuleType.FormCondition,
    scope: JSON.stringify(scope),
    condition: JSON.stringify(condition),
    action,
    targetEntityType: 'field',
    targetEntityId: item.targetFields[0] || '',
    metadata: null,
    priority: 0,
  };
}

/**
 * Transform Update/Calculate Field condition to FieldFormula API request (RuleType 7)
 */
export function conditionItemToFieldFormulaRequest(
  item: ConditionItem,
  formFields: RuleFormField[] = [],
  formConfigurationId?: string
): CreateTicketTypeRuleRequest {
  // Build expression from formula tokens using field names
  const expression = buildExpressionFromTokens(
    item.calculationFormulaTokens,
    item.calculationUserDefinedValues,
    formFields
  );

  // Extract variables from tokens (field references) with field names
  const variables = extractVariablesFromTokens(item.calculationFormulaTokens, formFields);

  const condition: FieldFormulaCondition = {
    expression,
    variables,
  };

  // Extract trigger field IDs (fields that should trigger recalculation)
  const triggerFieldIds = extractTriggerFieldIds(item);

  const metadata: FieldFormulaMetadata = {
    triggerFieldIds,
  };

  // Determine target field (where result goes)
  const targetFieldId = item.doField === 'update-field' ? item.toField : item.summaryField;

  const scope: FormConditionScope = {};
  if (formConfigurationId) {
    scope.formConfigurationId = formConfigurationId;
  }

  return {
    ruleType: RuleType.FieldFormula,
    scope: JSON.stringify(scope),
    condition: JSON.stringify(condition),
    action: 'calculate',
    targetEntityType: 'field',
    targetEntityId: targetFieldId || '',
    metadata: JSON.stringify(metadata),
    priority: 0,
  };
}

/**
 * Transform Error/Warning Text condition to FormValidation API request (RuleType 9)
 *
 * Field mapping:
 * - ifRules[0].ifField → condition.sourceFieldId (field being validated)
 * - ifRules[0].stateField → condition.operator
 * - ifRules[0].valueField → condition.value (literal comparison value)
 * - targetFields[0] → targetEntityId (field where error is attached/shown)
 * - doField → action (error or warning)
 * - errorMessageText/warningMessageText → metadata.message
 */
export function conditionItemToFormValidationRequest(
  item: ConditionItem,
  formConfigurationId?: string
): CreateTicketTypeRuleRequest {
  const firstIfRule = item.ifRules[0];

  const condition: FormValidationCondition = {
    sourceFieldId: firstIfRule?.ifField || '',
    operator: mapStateFieldToValidationOperator(firstIfRule?.stateField || 'equals'),
  };

  // Only add value/compareToFieldId if operator requires it
  if (!['is_null', 'is_not_null'].includes(condition.operator)) {
    if (firstIfRule?.compareType === 'field' && firstIfRule?.compareToFieldId) {
      condition.compareToFieldId = firstIfRule.compareToFieldId;
    } else if (firstIfRule?.valueField) {
      condition.value = firstIfRule.valueField;
    }
  }

  // Determine action and message
  const isError = item.doField === 'error-text';
  const action: FormValidationAction = isError ? 'error' : 'warning';
  const message = isError ? item.errorMessageText : item.warningMessageText;

  const metadata: FormValidationMetadata = {
    message: message || '',
  };

  const scope: FormValidationScope = {};
  if (formConfigurationId) {
    scope.formConfigurationId = formConfigurationId;
  }

  // targetEntityId is the field where the error/warning is shown (targetFields[0])
  // Falls back to sourceFieldId if no target specified
  const targetEntityId = item.targetFields[0] || firstIfRule?.ifField || '';

  return {
    ruleType: RuleType.FormValidation,
    scope: JSON.stringify(scope),
    condition: JSON.stringify(condition),
    action,
    targetEntityType: 'field',
    targetEntityId,
    metadata: JSON.stringify(metadata),
    priority: 0,
  };
}

/**
 * Main function to convert a ConditionItem to an API request based on its type
 */
export function conditionItemToRequest(
  item: ConditionItem,
  formFields: RuleFormField[] = [],
  formConfigurationId?: string
): CreateTicketTypeRuleRequest {
  switch (item.type) {
    case 'Show/Hide Field':
      return conditionItemToFormConditionRequest(item, formConfigurationId);
    case 'Update/Calculate Field':
      return conditionItemToFieldFormulaRequest(item, formFields, formConfigurationId);
    case 'Error/Warning Text':
      return conditionItemToFormValidationRequest(item, formConfigurationId);
  }
}

/**
 * Convert a ConditionItem to an UpdateTicketTypeRuleRequest
 */
export function conditionItemToUpdateRequest(
  item: ConditionItem,
  isActive: boolean,
  formFields: RuleFormField[] = [],
  formConfigurationId?: string
): UpdateTicketTypeRuleRequest {
  const baseRequest = conditionItemToRequest(item, formFields, formConfigurationId);
  return {
    ...baseRequest,
    ruleType: baseRequest.ruleType ?? conditionTypeToRuleType(item.type),
    isActive,
  };
}

// ── API to UI Transformations ─────────────────────────────────────────

/**
 * Transform FormCondition rule (RuleType 8) to Show/Hide Field UI state
 */
export function formConditionRuleToConditionItem(rule: TicketTypeRule, index: number): ConditionItemWithRuleId {
  const condition = parseCondition<FormConditionCondition>(rule.condition);

  // Backend actions: 'hidden', 'edit'
  const doField = rule.action === 'hidden' ? 'hide-field' : 'show-field';

  return {
    id: `condition-${rule.id}`,
    backendRuleId: rule.id,
    name: `Condition ${index + 1}`,
    type: 'Show/Hide Field',
    ifRules: [{
      ifField: condition?.sourceFieldId || '',
      stateField: mapOperatorToStateField(condition?.operator || 'equals'),
      valueField: condition?.value || '',
      compareType: 'value' as CompareType,
      compareToFieldId: '',
      formulaTokens: [],
      userDefinedValues: {},
    }],
    ifMatchType: 'any',
    doField,
    targetFields: rule.targetEntityId ? [rule.targetEntityId] : [],
    fromField: '',
    toField: '',
    summaryField: '',
    calculationFormulaTokens: [],
    calculationUserDefinedValues: {},
    errorMessageText: '',
    warningMessageText: '',
    isDisabled: !rule.isActive,
  };
}

/**
 * Transform FieldFormula rule (RuleType 7) to Update/Calculate Field UI state
 */
export function fieldFormulaRuleToConditionItem(rule: TicketTypeRule, index: number): ConditionItemWithRuleId {
  const condition = parseCondition<FieldFormulaCondition>(rule.condition);

  // Parse expression back to tokens, converting variable names to field IDs
  const { tokens, userDefinedValues } = expressionToTokensWithVariables(
    condition?.expression || '',
    condition?.variables || []
  );

  return {
    id: `condition-${rule.id}`,
    backendRuleId: rule.id,
    name: `Condition ${index + 1}`,
    type: 'Update/Calculate Field',
    ifRules: [{
      ifField: '',
      stateField: '',
      valueField: '',
      compareType: 'value' as CompareType,
      compareToFieldId: '',
      formulaTokens: [],
      userDefinedValues: {},
    }],
    ifMatchType: 'any',
    doField: 'calculate-field',
    targetFields: [],
    fromField: '',
    toField: '',
    summaryField: rule.targetEntityId || '',
    calculationFormulaTokens: tokens,
    calculationUserDefinedValues: userDefinedValues,
    errorMessageText: '',
    warningMessageText: '',
    isDisabled: !rule.isActive,
  };
}

/**
 * Transform FormValidation rule (RuleType 9) to Error/Warning Text UI state
 */
export function formValidationRuleToConditionItem(rule: TicketTypeRule, index: number): ConditionItemWithRuleId {
  const condition = parseCondition<FormValidationCondition>(rule.condition);
  const metadata = parseMetadata<FormValidationMetadata>(rule.metadata);

  const isError = rule.action === 'error';
  const doField = isError ? 'error-text' : 'warning-text';

  return {
    id: `condition-${rule.id}`,
    backendRuleId: rule.id,
    name: `Condition ${index + 1}`,
    type: 'Error/Warning Text',
    ifRules: [{
      ifField: condition?.sourceFieldId || '',
      stateField: mapValidationOperatorToStateField(condition?.operator || 'equals'),
      valueField: condition?.value || '',
      compareType: (condition?.compareToFieldId ? 'field' : 'value') as CompareType,
      compareToFieldId: condition?.compareToFieldId || '',
      formulaTokens: [],
      userDefinedValues: {},
    }],
    ifMatchType: 'any',
    doField,
    targetFields: rule.targetEntityId ? [rule.targetEntityId] : [],
    fromField: '',
    toField: '',
    summaryField: '',
    calculationFormulaTokens: [],
    calculationUserDefinedValues: {},
    errorMessageText: isError ? (metadata?.message || '') : '',
    warningMessageText: !isError ? (metadata?.message || '') : '',
    isDisabled: !rule.isActive,
  };
}

/**
 * Main function to convert an API rule to a ConditionItem based on its ruleType
 */
export function ruleToConditionItem(rule: TicketTypeRule, index: number): ConditionItemWithRuleId | null {
  const ruleType = typeof rule.ruleType === 'string' ? parseInt(rule.ruleType, 10) : rule.ruleType;

  switch (ruleType) {
    case RuleType.FormCondition:
      return formConditionRuleToConditionItem(rule, index);
    case RuleType.FieldFormula:
      return fieldFormulaRuleToConditionItem(rule, index);
    case RuleType.FormValidation:
      return formValidationRuleToConditionItem(rule, index);
    default:
      return null;
  }
}

// ── Formula Expression Helpers ────────────────────────────────────────

const FORMULA_OPERATORS = ['(', ')', '%', '+', '-', '*', '/', '[', ']', '{', '}'];

/** Convert field name to valid variable name (replace spaces with underscores) */
const toVariableName = (fieldName: string): string => fieldName.replace(/\s+/g, '_');

/**
 * Build an expression string from formula tokens using field names
 */
export function buildExpressionFromTokens(
  tokens: string[],
  userDefinedValues: Record<string, string>,
  formFields: RuleFormField[]
): string {
  return tokens
    .map(token => {
      if (token.startsWith('user-value-')) {
        return userDefinedValues[token] || '0';
      }
      if (FORMULA_OPERATORS.includes(token)) {
        return token;
      }
      // Field reference - use the field name with spaces replaced by underscores
      const field = formFields.find(f => f.id === token);
      return field ? toVariableName(field.fieldName) : token;
    })
    .join(' ');
}

/**
 * Extract variables (field references) from formula tokens with field names
 */
export function extractVariablesFromTokens(
  tokens: string[],
  formFields: RuleFormField[]
): FormulaVariable[] {
  const variables: FormulaVariable[] = [];
  const seen = new Set<string>();

  tokens.forEach(token => {
    if (!token.startsWith('user-value-') && !FORMULA_OPERATORS.includes(token)) {
      if (!seen.has(token)) {
        seen.add(token);
        // Look up field name, use fieldName (with underscores) as variable name, token (UUID) as fieldId
        const field = formFields.find(f => f.id === token);
        variables.push({
          name: field ? toVariableName(field.fieldName) : token,
          fieldId: token,
        });
      }
    }
  });

  return variables;
}

/**
 * Extract trigger field IDs from a condition item
 */
export function extractTriggerFieldIds(item: ConditionItem): string[] {
  const fieldIds = new Set<string>();

  // Add fields from formula tokens
  item.calculationFormulaTokens.forEach(token => {
    if (!token.startsWith('user-value-') && !FORMULA_OPERATORS.includes(token)) {
      fieldIds.add(token);
    }
  });

  // Add from/to fields if present
  if (item.fromField) fieldIds.add(item.fromField);

  return Array.from(fieldIds);
}

/**
 * Parse expression back to tokens (simplified parsing)
 */
export function expressionToTokens(expression: string): string[] {
  if (!expression) return [];

  // Split by spaces and filter out empty strings
  return expression.split(/\s+/).filter(Boolean);
}

/**
 * Parse expression back to tokens, converting variable names to field IDs
 * and numeric literals to user-value-* tokens
 */
export function expressionToTokensWithVariables(
  expression: string,
  variables: FormulaVariable[]
): { tokens: string[]; userDefinedValues: Record<string, string> } {
  if (!expression) return { tokens: [], userDefinedValues: {} };

  const rawTokens = expression.split(/\s+/).filter(Boolean);
  const userDefinedValues: Record<string, string> = {};
  let userValueIndex = 0;

  const tokens = rawTokens.map(token => {
    // Check if it's an operator
    if (FORMULA_OPERATORS.includes(token)) {
      return token;
    }

    // Check if it's a variable name that maps to a field ID
    const variable = variables.find(v => v.name === token);
    if (variable) {
      return variable.fieldId;
    }

    // Check if it's a numeric literal
    if (/^-?\d+(?:\.\d+)?$/.test(token)) {
      const userValueKey = `user-value-${Date.now()}-${userValueIndex++}`;
      userDefinedValues[userValueKey] = token;
      return userValueKey;
    }

    // Unknown token, keep as-is
    return token;
  });

  return { tokens, userDefinedValues };
}

/**
 * Extract user-defined numeric values from an expression
 */
export function extractUserValuesFromExpression(expression: string): Record<string, string> {
  const values: Record<string, string> = {};

  // Match numeric values in the expression
  const numericPattern = /\b(\d+(?:\.\d+)?)\b/g;
  let match;
  let index = 0;

  while ((match = numericPattern.exec(expression)) !== null) {
    const token = `user-value-${Date.now()}-${index++}`;
    values[token] = match[1];
  }

  return values;
}

// ── Factory for New Conditions ────────────────────────────────────────

export const createConditionItem = (type: ConditionType, name: string): ConditionItem => ({
  id: `condition-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  name,
  type,
  ifRules: [{ ifField: '', stateField: '', valueField: '', compareType: 'value' as CompareType, compareToFieldId: '', formulaTokens: [], userDefinedValues: {} }],
  ifMatchType: 'any',
  doField: '',
  targetFields: [],
  fromField: '',
  toField: '',
  summaryField: '',
  calculationFormulaTokens: [],
  calculationUserDefinedValues: {},
  errorMessageText: '',
  warningMessageText: '',
  isDisabled: false,
});
