/**
 * Wizard journey step definitions — all hardcoded chat/panel data.
 */

// ---- Message types ----

export type WizardMsgType = 'user' | 'assistant' | 'tool_call' | 'confirmation' | 'error' | 'action_buttons' | 'result_card';

export interface ActionButton {
  label: string;
  value: string;
}

export interface WizardMsg {
  type: WizardMsgType;
  /** Chat text (user / assistant messages). */
  text?: string;
  /** Confirmation / error card title. */
  title?: string;
  /** HTML detail for confirmation / error cards. */
  detail?: string;
  /** Whether confirmation is auto-confirmed. */
  confirmed?: boolean;
  /** Action buttons for choice prompts. */
  actions?: ActionButton[];
}

export interface WizardPanelConfig {
  title: string;
  content: string;
}

export interface WizardSubStep {
  label: string;
  chat: WizardMsg[];
  panel: WizardPanelConfig;
}

export interface WizardStep {
  title: string;
  label: string;
  chat: WizardMsg[];
  panel: WizardPanelConfig;
  subSteps?: WizardSubStep[];
}

// ---- Field banks ----

export const SELECTED_FIELDS = [
  'Site name',
  'Priority',
  'Assigned to',
  'Due date',
  'Cost estimate',
  'Equipment type',
  'Description',
  'GPS coordinates',
  'SLA tier',
];

export const AVAILABLE_FIELDS = [
  'Serial number',
  'Vendor',
  'Contract ref',
  'Region',
  'Photos',
];

// ---- Steps ----

export const WIZARD_STEPS: WizardStep[] = [
  {
    title: 'Step 1: What are you building?',
    label: 'Intent',
    chat: [
      {
        type: 'assistant',
        text: 'Do you want to create a new ticket type or edit an existing ticket type?',
        actions: [
          { label: 'Create new ticket type', value: 'create' },
          { label: 'Edit existing ticket type', value: 'edit' },
        ],
      },
    ],
    panel: { title: 'Type basics', content: 'basics' },
  },
  {
    title: 'Step 2: Fields',
    label: 'Fields',
    chat: [
      {
        type: 'assistant',
        text: 'I\u2019ve selected 8 fields based on typical maintenance workflows. Review them in the panel on the right. Want to add, remove, or change any?',
      },
      {
        type: 'user',
        text: 'Add GPS coordinates and SLA tier. Remove Photos.',
      },
      { type: 'tool_call', text: 'Called manage_fields \u2014 updated field bank' },
      {
        type: 'assistant',
        text: 'Done. Added GPS coordinates and SLA tier, removed Photos. You now have 9 fields. The panel on the right shows the updated list.',
      },
    ],
    panel: { title: 'Selected fields (9)', content: 'fields' },
  },
  {
    title: 'Step 3: Statuses & workflow',
    label: 'Statuses',
    chat: [
      {
        type: 'assistant',
        text: 'What statuses should this ticket type have? Describe the workflow stages.',
      },
      {
        type: 'user',
        text: 'Open, In Progress, Pending Review, On Hold, Completed, and Cancelled. Only supervisors can close tickets.',
      },
      { type: 'tool_call', text: 'Called manage_statuses \u2014 created 6 statuses' },
      { type: 'tool_call', text: 'Called add_rule \u2014 transition restriction created' },
      {
        type: 'confirmation',
        title: 'Create 6 statuses',
        detail:
          '<b>Flow:</b> Open \u2192 In Progress \u2192 Pending Review \u2192 Completed<br/><b>Alternate:</b> On Hold, Cancelled<br/><b>Initial:</b> Open <b>Final:</b> Completed, Cancelled',
        confirmed: true,
      },
      {
        type: 'confirmation',
        title: 'Add transition rule',
        detail:
          '<b>Rule:</b> Only Supervisor and Admin can transition to Completed<br/><b>Comment:</b> Required',
        confirmed: true,
      },
      {
        type: 'assistant',
        text: 'I created the statuses and also caught that you want to restrict who can close tickets. I\u2019ve added a transition rule for that automatically.',
      },
    ],
    panel: { title: 'Status workflow', content: 'statuses' },
  },
  {
    title: 'Step 4: Rules & permissions',
    label: 'Rules',
    chat: [
      {
        type: 'assistant',
        text: 'Let\u2019s set up access and visibility rules. I\u2019ll walk you through 8 rules one by one. You can skip any rule or skip all remaining rules at any time.',
      },
    ],
    panel: { title: 'Active rules', content: 'rules4' },
    subSteps: [
      {
        label: 'Rule 1: RBAC',
        chat: [
          {
            type: 'assistant',
            text: 'Rule 1: Role-based access control. Who should be able to create, view, edit, and delete tickets of this type?',
          },
          {
            type: 'user',
            text: 'Technicians can create and view but not edit or delete.',
          },
          { type: 'tool_call', text: 'Called add_rule \u2014 RBAC rule created' },
          {
            type: 'confirmation',
            title: 'Add RBAC rule',
            detail: '<b>Technician:</b> Create \u2713, View \u2713, Edit \u2717, Delete \u2717<br/><b>Supervisor:</b> Create \u2713, View \u2713, Edit \u2713, Delete \u2717<br/><b>Admin:</b> Full access',
            confirmed: true,
          },
        ],
        panel: { title: 'Rule 1: RBAC', content: 'rules4' },
      },
      {
        label: 'Rule 2: Transition',
        chat: [
          {
            type: 'assistant',
            text: 'Rule 2: Status transition restrictions. Should any status transitions be restricted to specific roles?',
          },
          {
            type: 'user',
            text: 'Only supervisors can close tickets.',
          },
          { type: 'tool_call', text: 'Called add_rule \u2014 transition restriction created' },
          {
            type: 'confirmation',
            title: 'Add transition rule',
            detail: '<b>Rule:</b> Only Supervisor and Admin can transition to Completed<br/><b>Comment:</b> Required',
            confirmed: true,
          },
        ],
        panel: { title: 'Rule 2: Transition', content: 'rules4' },
      },
      {
        label: 'Rule 3: Field visibility',
        chat: [
          {
            type: 'assistant',
            text: 'Rule 3: Field visibility. Should any fields be hidden from certain roles?',
          },
          {
            type: 'user',
            text: 'Hide Cost estimate from technicians.',
          },
          { type: 'tool_call', text: 'Called add_rule \u2014 field visibility rule created' },
          {
            type: 'confirmation',
            title: 'Add field visibility rule',
            detail: '<b>Field:</b> Cost estimate<br/><b>Action:</b> Hidden<br/><b>When:</b> Role = Technician, any status',
            confirmed: true,
          },
        ],
        panel: { title: 'Rule 3: Visibility', content: 'rules4' },
      },
      {
        label: 'Rule 4: Section lock',
        chat: [
          {
            type: 'assistant',
            text: 'Rule 4: Section locking. Should any form sections become read-only at certain statuses?',
          },
          {
            type: 'user',
            text: 'Lock the equipment section once a ticket is completed.',
          },
          { type: 'tool_call', text: 'Called add_rule \u2014 section edit rule created' },
          {
            type: 'confirmation',
            title: 'Add section edit rule',
            detail: '<b>Section:</b> Equipment details<br/><b>Action:</b> Locked (read-only)<br/><b>When:</b> Status = Completed, all roles',
            confirmed: true,
          },
        ],
        panel: { title: 'Rule 4: Section lock', content: 'rules4' },
      },
      {
        label: 'Rule 5: Viewer visibility',
        chat: [
          {
            type: 'assistant',
            text: 'Rule 5: Additional visibility restrictions. Should any fields be hidden from Viewer roles as well?',
          },
          {
            type: 'user',
            text: 'Hide Cost estimate from Viewers at all statuses.',
          },
          { type: 'tool_call', text: 'Called add_rule \u2014 field visibility rule created' },
          {
            type: 'confirmation',
            title: 'Add field visibility rule',
            detail: '<b>Field:</b> Cost estimate<br/><b>Action:</b> Hidden<br/><b>When:</b> Role = Viewer, all statuses',
            confirmed: true,
          },
        ],
        panel: { title: 'Rule 5: Viewer visibility', content: 'rules5' },
      },
      {
        label: 'Rule 6: Required fields',
        chat: [
          {
            type: 'assistant',
            text: 'Rule 6: Required fields. Should any fields be mandatory when creating or updating tickets?',
          },
          {
            type: 'user',
            text: 'Description should be required at creation.',
          },
          { type: 'tool_call', text: 'Called add_rule \u2014 required field rule created' },
          {
            type: 'confirmation',
            title: 'Add required field rule',
            detail: '<b>Field:</b> Description<br/><b>Required at:</b> Creation<br/><b>Applies to:</b> All roles',
            confirmed: true,
          },
        ],
        panel: { title: 'Rule 6: Required fields', content: 'rules4' },
      },
      {
        label: 'Rule 7: Auto-assignment',
        chat: [
          {
            type: 'assistant',
            text: 'Rule 7: Automatic assignment. Should tickets be auto-assigned to someone when created?',
          },
          {
            type: 'user',
            text: 'Assign to the site manager by default.',
          },
          { type: 'tool_call', text: 'Called add_rule \u2014 auto-assignment rule created' },
          {
            type: 'confirmation',
            title: 'Add auto-assignment rule',
            detail: '<b>Action:</b> Auto-assign<br/><b>Assign to:</b> Site manager<br/><b>Trigger:</b> On creation',
            confirmed: true,
          },
        ],
        panel: { title: 'Rule 7: Auto-assignment', content: 'rules4' },
      },
      {
        label: 'Rule 8: SLA enforcement',
        chat: [
          {
            type: 'assistant',
            text: 'Rule 8: SLA enforcement. Should tickets be escalated if they exceed their due date?',
          },
          {
            type: 'user',
            text: 'Escalate to supervisor if past due date.',
          },
          { type: 'tool_call', text: 'Called add_rule \u2014 SLA enforcement rule created' },
          {
            type: 'confirmation',
            title: 'Add SLA enforcement rule',
            detail: '<b>Trigger:</b> Due date exceeded<br/><b>Action:</b> Escalate to Supervisor<br/><b>Notification:</b> Email + In-app',
            confirmed: true,
          },
        ],
        panel: { title: 'Rule 8: SLA enforcement', content: 'rules4' },
      },
    ],
  },
  {
    title: 'Step 5: Error handling & corrections',
    label: 'Corrections',
    chat: [
      {
        type: 'user',
        text: 'Also hide Cost estimate from Viewers when status is Pending Review',
      },
      { type: 'tool_call', text: 'Called add_rule \u2014 validating\u2026' },
      {
        type: 'error',
        title: 'Rule conflict detected',
        detail:
          'Cost estimate is already hidden from Technician (all statuses). Adding a separate rule for Viewers at Pending Review is valid but consider: do you want to hide it from Viewers at <b>all</b> statuses, or only Pending Review?',
      },
      {
        type: 'user',
        text: 'Good catch. Hide it from Viewers at all statuses.',
      },
      { type: 'tool_call', text: 'Called add_rule \u2014 field visibility rule created' },
      {
        type: 'confirmation',
        title: 'Add field visibility rule',
        detail:
          '<b>Field:</b> Cost estimate<br/><b>Action:</b> Hidden<br/><b>When:</b> Role = Viewer, all statuses',
        confirmed: true,
      },
      {
        type: 'assistant',
        text: 'Done. Cost estimate is now hidden from both Technician and Viewer roles across all statuses.',
      },
    ],
    panel: { title: 'Active rules (5)', content: 'rules5' },
  },
  {
    title: 'Step 6: Notifications',
    label: 'Notifications',
    chat: [
      {
        type: 'assistant',
        text: 'Want to set up notifications? Tell me when people should be alerted and through which channels.',
      },
      {
        type: 'user',
        text: 'Notify supervisors by email and in-app when a ticket moves to Pending Review. Notify the creator when it\u2019s completed.',
      },
      { type: 'tool_call', text: 'Called add_rule \u2014 2 notification rules created' },
      {
        type: 'confirmation',
        title: 'Add notification: Pending Review',
        detail:
          '<b>Trigger:</b> Status \u2192 Pending Review<br/><b>Audience:</b> Supervisor role + Assigned user<br/><b>Channels:</b> Email, In-app',
        confirmed: true,
      },
      {
        type: 'confirmation',
        title: 'Add notification: Completed',
        detail:
          '<b>Trigger:</b> Status \u2192 Completed<br/><b>Audience:</b> Ticket creator<br/><b>Channels:</b> Email, In-app, Push',
        confirmed: true,
      },
    ],
    panel: { title: 'Notification rules (2)', content: 'notifs' },
  },
  {
    title: 'Step 7: Review & publish',
    label: 'Review',
    chat: [
      {
        type: 'assistant',
        text: 'Here\u2019s your complete configuration. Review the summary in the right panel. Everything look good?',
      },
      { type: 'user', text: 'Looks perfect. Publish it.' },
      { type: 'tool_call', text: 'Called configure_ticket_type \u2014 publishing\u2026' },
      { type: 'tool_call', text: 'Published successfully' },
      {
        type: 'assistant',
        text: 'Maintenance Request is now live. 9 fields, 6 statuses, 7 rules, 2 notification triggers. Your team can start creating tickets immediately.',
      },
    ],
    panel: { title: 'Configuration summary', content: 'summary' },
  },
];
