/**
 * Workflow stage definitions for the Ticket Type Configuration workflow.
 *
 * Stages map backend tool names and rule types to stepper positions so
 * the UI can auto-advance the active step as SSE `todo_update` events
 * arrive. Each stage may have `children` for nested sub-steps.
 *
 * - `tools` — tool names whose execution marks this stage as active.
 * - `ruleType` — rule-engine rule_type matched against todo items.
 * - `children` — nested sub-stages for composite steps (e.g. Forms → Conditions + Validations).
 */

import type { WorkflowStage } from '../../utils/workflow-stages';

export const fieldforceWorkflowStages: WorkflowStage[] = [
  {
    id: 'type_basics',
    label: 'Type basics',
    tools: ['admin_create_ticket_type', 'admin_update_ticket_type', 'admin_delete_ticket_type'],
  },
  {
    id: 'fields',
    label: 'Field Bank',
    tools: ['admin_update_ticket_field_bank'],
  },
  {
    id: 'forms',
    label: 'Forms',
    tools: ['admin_create_ticket_form', 'admin_update_ticket_form', 'admin_delete_ticket_form'],
    children: [
      { id: 'conditions', label: 'Conditions', ruleType: 'form_condition' },
      { id: 'validations', label: 'Validations', ruleType: 'form_validation' },
    ],
  },
  {
    id: 'workflow',
    label: 'Workflow',
    children: [
      {
        id: 'statuses',
        label: 'Statuses',
        tools: ['admin_update_ticket_statuses'],
      },
      { id: 'transitions', label: 'Transitions', ruleType: 'transition' },
    ],
  },
  {
    id: 'permissions',
    label: 'Permissions',
    children: [
      { id: 'access_control', label: 'Access Control', ruleType: 'rbac' },
      {
        id: 'field_visibility',
        label: 'Field Visibility',
        ruleType: 'field_visibility',
      },
      {
        id: 'section_control',
        label: 'Section Control',
        ruleType: 'section_edit',
      },
    ],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    ruleType: 'notification_trigger',
  },
  {
    id: 'linking',
    label: 'Linking',
    ruleType: 'linking',
  },
];
