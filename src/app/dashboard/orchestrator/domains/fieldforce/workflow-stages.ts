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
