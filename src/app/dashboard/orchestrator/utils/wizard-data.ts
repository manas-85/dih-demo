/**
 * Wizard journey step definitions — aligned with AI-Native Tickets Product Narrative.
 *
 * Steps:
 *   1. Type basics
 *   2. Fields
 *   3. Forms          → Conditions, Validations
 *   4. Workflow        → Statuses, Transitions
 *   5. Permissions     → Access Control, Field Visibility, Section Control
 *   6. Notifications
 *   7. Review & Publish
 */

// ---- Message types ----

export type WizardMsgType = 'user' | 'assistant' | 'tool_call' | 'confirmation' | 'error' | 'action_buttons' | 'result_card';

export interface ActionButton {
  label: string;
  value: string;
}

export interface WizardMsg {
  type: WizardMsgType;
  text?: string;
  title?: string;
  detail?: string;
  confirmed?: boolean;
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
  // ===== Step 1: Type basics =====
  {
    title: 'Step 1: Type basics',
    label: 'Type basics',
    chat: [
      {
        type: 'assistant',
        text: 'Do you want to create a new ticket type or edit an existing one?',
        actions: [
          { label: 'Create new ticket type', value: 'create' },
          { label: 'Edit existing ticket type', value: 'edit' },
        ],
      },
    ],
    panel: { title: 'Type basics', content: 'basics' },
  },

  // ===== Step 2: Field Bank =====
  {
    title: 'Step 2: Field Bank',
    label: 'Field Bank',
    chat: [
      {
        type: 'assistant',
        text: 'I’ve analysed typical maintenance workflows and selected 8 fields. You can upload an Excel checklist or describe your fields in plain English. Review the panel on the right — want to add, remove, or change any?',
      },
      {
        type: 'user',
        text: 'Add GPS coordinates and SLA tier. Remove Photos.',
      },
      { type: 'tool_call', text: 'Called manage_fields — updated field bank' },
      {
        type: 'assistant',
        text: 'Done. Added GPS coordinates and SLA tier, removed Photos. You now have 9 fields. The panel shows the updated list.',
      },
    ],
    panel: { title: 'Selected fields (9)', content: 'fields' },
  },

  // ===== Step 3: Forms (Conditions + Validations) =====
  {
    title: 'Step 3: Forms',
    label: 'Forms',
    chat: [
      {
        type: 'assistant',
        text: 'Now let’s define dynamic form behaviour. I’ll walk you through conditions (show/hide rules, cascading dropdowns) and then validations (required checks, cross-field formulas). You can skip either section.',
      },
    ],
    panel: { title: 'Form behaviour', content: 'conditions' },
    subSteps: [
            {
        label: 'Sections & Fields',
        chat: [
          {
            type: 'assistant',
            text: 'Conditions control which fields appear based on other field values. I’ve auto-detected some patterns from your field names:\n\n• When Equipment type is "Antenna", show antenna diagnostic fields\n• When Equipment type is "Electrical", show wiring fields instead\n• When Priority is "Critical", require SLA tier to be filled\n\nWant to enable these or add your own?',
          },
          {
            type: 'user',
            text: 'Enable all three. Also hide GPS coordinates when equipment type is Electrical.',
          },
          { type: 'tool_call', text: 'Called add_condition — 4 show/hide rules created' },
          {
            type: 'confirmation',
            title: 'Add 4 conditional rules',
            detail:
              '<b>1.</b> When Equipment type = Antenna → Show antenna diagnostics<br/><b>2.</b> When Equipment type = Electrical → Show wiring fields<br/><b>3.</b> When Priority = Critical → Require SLA tier<br/><b>4.</b> When Equipment type = Electrical → Hide GPS coordinates',
            confirmed: true,
          },
          {
            type: 'assistant',
            text: 'All 4 conditions are active. The form will dynamically adapt as field workers fill it in — no server round-trip needed.',
          },
        ],
        panel: { title: 'Conditions (4)', content: 'conditions' },
      },
      // ---- 3a: Conditions ----
      {
        label: 'Conditions',
        chat: [
          {
            type: 'assistant',
            text: 'Conditions control which fields appear based on other field values. I’ve auto-detected some patterns from your field names:\n\n• When Equipment type is "Antenna", show antenna diagnostic fields\n• When Equipment type is "Electrical", show wiring fields instead\n• When Priority is "Critical", require SLA tier to be filled\n\nWant to enable these or add your own?',
          },
          {
            type: 'user',
            text: 'Enable all three. Also hide GPS coordinates when equipment type is Electrical.',
          },
          { type: 'tool_call', text: 'Called add_condition — 4 show/hide rules created' },
          {
            type: 'confirmation',
            title: 'Add 4 conditional rules',
            detail:
              '<b>1.</b> When Equipment type = Antenna → Show antenna diagnostics<br/><b>2.</b> When Equipment type = Electrical → Show wiring fields<br/><b>3.</b> When Priority = Critical → Require SLA tier<br/><b>4.</b> When Equipment type = Electrical → Hide GPS coordinates',
            confirmed: true,
          },
          {
            type: 'assistant',
            text: 'All 4 conditions are active. The form will dynamically adapt as field workers fill it in — no server round-trip needed.',
          },
        ],
        panel: { title: 'Conditions (4)', content: 'conditions' },
      },
      // ---- 3b: Validations ----
      {
        label: 'Validations',
        chat: [
          {
            type: 'assistant',
            text: 'Validations enforce data quality before submission. I’ve proposed these based on field types:\n\n• Cost estimate must be ≥ 0\n• Description is required at creation\n• GPS coordinates must match lat/long format\n• Due date cannot be in the past\n\nWant to adjust any of these?',
          },
          {
            type: 'user',
            text: 'Add a rule: Cost estimate cannot exceed 90% of budget. Keep the rest.',
          },
          { type: 'tool_call', text: 'Called add_validation — 5 validation rules created' },
          {
            type: 'confirmation',
            title: 'Add 5 validation rules',
            detail:
              '<b>1.</b> Cost estimate ≥ 0<br/><b>2.</b> Description required at creation<br/><b>3.</b> GPS coordinates: valid lat/long format<br/><b>4.</b> Due date ≥ today<br/><b>5.</b> Cost estimate ≤ budget × 0.9 (warn if exceeded)',
            confirmed: true,
          },
          {
            type: 'assistant',
            text: 'All validation rules are set. Field workers will see real-time feedback as they fill the form.',
          },
        ],
        panel: { title: 'Validations (5)', content: 'validations' },
      },
      // ---- 3c: Publish Form ----
      {
        label: 'Publish Form',
        chat: [
          {
            type: 'assistant',
            text: 'Your form is ready to publish. This will make it available for use in new tickets. Want me to publish it now?',
          },
          { type: 'user', text: 'Yes, publish it.' },
          { type: 'tool_call', text: 'Called admin_publish_ticket_form — form published' },
          {
            type: 'assistant',
            text: 'Form published successfully. It is now live and available for ticket creation.',
          },
        ],
        panel: { title: 'Publish Form', content: 'publish_form' },
      },
    ],
  },

  // ===== Step 4: Workflow (Statuses + Transitions) =====
  {
    title: 'Step 4: Workflow',
    label: 'Workflow',
    chat: [
      {
        type: 'assistant',
        text: 'Let’s define the ticket lifecycle. I’ll help you set up statuses first, then the transition rules between them. Describe your workflow in plain English or let me propose one.',
      },
    ],
    panel: { title: 'Workflow', content: 'statuses' },
    subSteps: [
      // ---- 4a: Statuses ----
      {
        label: 'Statuses',
        chat: [
          {
            type: 'assistant',
            text: 'What statuses should this ticket type have? Describe the workflow stages.',
          },
          {
            type: 'user',
            text: 'Open, In Progress, Pending Review, On Hold, Completed, and Cancelled.',
          },
          { type: 'tool_call', text: 'Called manage_statuses — created 6 statuses' },
          {
            type: 'confirmation',
            title: 'Create 6 statuses',
            detail:
              '<b>Flow:</b> Open → In Progress → Pending Review → Completed<br/><b>Alternate:</b> On Hold, Cancelled<br/><b>Initial:</b> Open <b>Final:</b> Completed, Cancelled',
            confirmed: true,
          },
          {
            type: 'assistant',
            text: 'Created 6 statuses with Open as the initial status and Completed/Cancelled as final statuses. The workflow diagram is in the right panel.',
          },
        ],
        panel: { title: 'Statuses (6)', content: 'statuses' },
      },
      // ---- 4b: Transitions ----
      {
        label: 'Transitions',
        chat: [
          {
            type: 'assistant',
            text: 'Now let’s define who can move tickets between statuses. I’ve auto-generated transitions based on your workflow. Should any transitions be restricted to specific roles?',
          },
          {
            type: 'user',
            text: 'Only supervisors can close tickets. Field engineers can only move from Open to In Progress.',
          },
          { type: 'tool_call', text: 'Called add_rule — 2 transition restrictions created' },
          {
            type: 'confirmation',
            title: 'Add transition rules',
            detail:
              '<b>1.</b> Only Supervisor and Admin can transition to Completed<br/><b>2.</b> Field Engineer can only: Open → In Progress<br/><b>Gating:</b> Required fields must be filled before submission',
            confirmed: true,
          },
          {
            type: 'assistant',
            text: 'Transition restrictions are set. I’ve also auto-configured gating rules: required fields must be filled before engineers can submit for review.',
          },
        ],
        panel: { title: 'Transitions', content: 'transitions' },
      },
    ],
  },

  // ===== Step 5: Permissions (Access Control + Field Visibility + Section Control) =====
  {
    title: 'Step 5: Permissions',
    label: 'Permissions',
    chat: [
      {
        type: 'assistant',
        text: 'I’ve read your workflow and auto-generated permission rules. Let me walk you through access control, field visibility, and section control. You can adjust or skip any.',
      },
    ],
    panel: { title: 'Permissions', content: 'permissions' },
    subSteps: [
      // ---- 5a: Access Control ----
      {
        label: 'Access Control',
        chat: [
          {
            type: 'assistant',
            text: 'Access control determines who can create, view, edit, and delete tickets. Based on your workflow, here’s what I propose:\n\n• Field Engineers: Create + View own tickets\n• Supervisors: Full access to group tickets\n• QC Reviewers: View all + Edit at QC Review status\n• Regional Managers: View all + Approve\n\nAdjust?',
          },
          {
            type: 'user',
            text: 'Field engineers should also be able to edit their own tickets at Draft status. Otherwise looks good.',
          },
          { type: 'tool_call', text: 'Called add_rule — RBAC rules created' },
          {
            type: 'confirmation',
            title: 'Set access control rules',
            detail:
              '<b>Field Engineer:</b> Create ✓, View Own ✓, Edit Own (Draft) ✓<br/><b>Supervisor:</b> Full access (group scope)<br/><b>QC Reviewer:</b> View All, Edit at QC Review<br/><b>Regional Manager:</b> View All, Approve',
            confirmed: true,
          },
          {
            type: 'assistant',
            text: 'Access control is configured. Each role sees exactly what they need — no more, no less.',
          },
        ],
        panel: { title: 'Access Control', content: 'permissions' },
      },
      // ---- 5b: Field Visibility ----
      {
        label: 'Field Visibility',
        chat: [
          {
            type: 'assistant',
            text: 'Field visibility controls which fields each role sees at each status. I propose:\n\n• Cost estimate: hidden from Field Engineers and Viewers\n• SLA tier: visible only to Supervisors and above\n• GPS coordinates: read-only after submission\n\nAdjust?',
          },
          {
            type: 'user',
            text: 'Also hide Cost estimate from QC Reviewers. Keep the rest.',
          },
          { type: 'tool_call', text: 'Called add_rule — field visibility rules created' },
          {
            type: 'confirmation',
            title: 'Set field visibility rules',
            detail:
              '<b>Cost estimate:</b> Hidden from Field Engineer, Viewer, QC Reviewer<br/><b>SLA tier:</b> Visible to Supervisor + Regional Manager only<br/><b>GPS coordinates:</b> Read-only after submission (all roles)',
            confirmed: true,
          },
        ],
        panel: { title: 'Field Visibility', content: 'field_visibility' },
      },
      // ---- 5c: Section Control ----
      {
        label: 'Section Control',
        chat: [
          {
            type: 'assistant',
            text: 'Section control determines which form sections are editable, read-only, or hidden at each status. I propose:\n\n• Equipment section: locked at Completed status\n• Review section: visible only at Pending Review and later\n• Approval section: visible only to Regional Managers\n\nAdjust?',
          },
          {
            type: 'user',
            text: 'Looks good. Add one more: lock the entire form at Cancelled status.',
          },
          { type: 'tool_call', text: 'Called add_rule — section control rules created' },
          {
            type: 'confirmation',
            title: 'Set section control rules',
            detail:
              '<b>1.</b> Equipment section: locked at Completed<br/><b>2.</b> Review section: visible at Pending Review+<br/><b>3.</b> Approval section: visible to Regional Managers only<br/><b>4.</b> All sections: locked at Cancelled',
            confirmed: true,
          },
          {
            type: 'assistant',
            text: 'Section control is set. Field-level and section-level visibility are unified — no conflicts possible.',
          },
        ],
        panel: { title: 'Section Control', content: 'section_control' },
      },
    ],
  },

  // ===== Step 6: Notifications =====
  {
    title: 'Step 6: Notifications',
    label: 'Notifications',
    chat: [
      {
        type: 'assistant',
        text: 'I’ve auto-generated notification rules from your workflow transitions. Each transition is a potential trigger. Review and adjust:',
      },
      {
        type: 'user',
        text: 'Notify supervisors by email and in-app when a ticket moves to Pending Review. Notify the creator when it’s completed. Add a recurring reminder every 4 hours if a ticket stays at QC Review too long.',
      },
      { type: 'tool_call', text: 'Called add_rule — 3 notification rules created' },
      {
        type: 'confirmation',
        title: 'Add notification: Pending Review',
        detail:
          '<b>Trigger:</b> Status → Pending Review<br/><b>Audience:</b> Supervisor role + Assigned user<br/><b>Channels:</b> Email, In-app',
        confirmed: true,
      },
      {
        type: 'confirmation',
        title: 'Add notification: Completed',
        detail:
          '<b>Trigger:</b> Status → Completed<br/><b>Audience:</b> Ticket creator<br/><b>Channels:</b> Email, In-app, Push',
        confirmed: true,
      },
      {
        type: 'confirmation',
        title: 'Add notification: QC Review reminder',
        detail:
          '<b>Trigger:</b> Ticket at QC Review > 4 hours<br/><b>Audience:</b> Assigned reviewer<br/><b>Channels:</b> Email, Push<br/><b>Recurrence:</b> Every 4 hours until actioned',
        confirmed: true,
      },
      {
        type: 'assistant',
        text: '3 notification rules configured. The system will auto-generate message templates with ticket details. You don’t need to write them manually.',
      },
    ],
    panel: { title: 'Notification rules (3)', content: 'notifs' },
  },

  // ===== Step 7: Review & Publish =====
  {
    title: 'Step 7: Link',
    label: 'Linking',
    chat: [
      {
        type: 'assistant',
        text: 'Here’s your complete configuration. Every rule shows a confidence indicator — green for high confidence, amber for rules you should double-check. Review the summary in the right panel.',
      },
      { type: 'user', text: 'Looks perfect. Publish it.' },
      { type: 'tool_call', text: 'Called configure_ticket_type — publishing…' },
      { type: 'tool_call', text: 'Published successfully' },
      {
        type: 'assistant',
        text: 'Maintenance Request is now live. 9 fields, 6 statuses, 9 conditions & validations, 2 transition rules, 4 permission rules, 3 notification triggers. Your field workers can start creating tickets immediately. Changes can be made at any time — just tell me what to update.',
      },
    ],
    panel: { title: 'Configuration summary', content: 'summary' },
  },
];
