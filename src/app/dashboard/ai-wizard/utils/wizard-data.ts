/**
 * Wizard journey step definitions — all hardcoded chat/panel data.
 */

// ---- Message types ----

export type WizardMsgType = 'user' | 'assistant' | 'tool_call' | 'confirmation' | 'error';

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
}

export interface WizardPanelConfig {
  title: string;
  content: string;
}

export interface WizardStep {
  title: string;
  label: string;
  chat: WizardMsg[];
  panel: WizardPanelConfig;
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
        text: 'What kind of ticket type would you like to create? Describe it in plain language and I\u2019ll set it up for you.',
      },
      {
        type: 'user',
        text: 'I need a Maintenance Request type for tracking field repair and maintenance work orders across our telecom sites',
      },
      { type: 'tool_call', text: 'Analyzing intent\u2026' },
      {
        type: 'assistant',
        text: 'Got it. I\u2019ll create a Maintenance Request type under the Operations category. I\u2019ve picked 8 fields that are commonly used in telecom maintenance workflows. Let me confirm:',
      },
      {
        type: 'confirmation',
        title: 'Create ticket type',
        detail:
          '<b>Name:</b> Maintenance Request<br/><b>Category:</b> Operations<br/><b>Description:</b> Tracks field maintenance and repair work orders across telecom sites',
        confirmed: true,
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
        text: 'Let\u2019s set up access and visibility rules. Who should be able to use this ticket type, and are there any fields that should be restricted?',
      },
      {
        type: 'user',
        text: 'Technicians can create and view but not edit or delete. Hide Cost estimate from technicians. Lock the equipment section once a ticket is completed.',
      },
      { type: 'tool_call', text: 'Called add_rule \u2014 RBAC rule created' },
      { type: 'tool_call', text: 'Called add_rule \u2014 field visibility rule created' },
      { type: 'tool_call', text: 'Called add_rule \u2014 section edit rule created' },
      {
        type: 'confirmation',
        title: 'Add RBAC rule',
        detail:
          '<b>Technician:</b> Create \u2713, View \u2713, Edit \u2717, Delete \u2717<br/><b>Supervisor:</b> Create \u2713, View \u2713, Edit \u2713, Delete \u2717<br/><b>Admin:</b> Full access',
        confirmed: true,
      },
      {
        type: 'confirmation',
        title: 'Add field visibility rule',
        detail:
          '<b>Field:</b> Cost estimate<br/><b>Action:</b> Hidden<br/><b>When:</b> Role = Technician, any status',
        confirmed: true,
      },
      {
        type: 'confirmation',
        title: 'Add section edit rule',
        detail:
          '<b>Section:</b> Equipment details<br/><b>Action:</b> Locked (read-only)<br/><b>When:</b> Status = Completed, all roles',
        confirmed: true,
      },
    ],
    panel: { title: 'Active rules (4)', content: 'rules4' },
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
