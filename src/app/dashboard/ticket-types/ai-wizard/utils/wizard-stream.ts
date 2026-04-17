/**
 * Wizard mock-stream — converts static wizard messages into timed SSE-like events.
 *
 * Follows the exact Orchestrator contract:
 *   thinking (streamed line-by-line)
 *   → status (calling_tool / executing_tool)
 *   → tool_call + tool_result
 *   → token (streamed char-by-char with blinking cursor)
 *   → card_reveal (confirmation / error)
 */

import { SELECTED_FIELDS, AVAILABLE_FIELDS, type WizardMsg, type ActionButton } from './wizard-data';

// ---------------------------------------------------------------------------
// Helper: extract a ticket type name from user text
// ---------------------------------------------------------------------------

function extractTicketTypeName(text: string): string {
  // Try to find a quoted name
  const quoted = text.match(/["']([^"']+)["']/);
  if (quoted) return quoted[1];
  // Try "I need a ... type"
  const need = text.match(/(?:need|want|create)\s+(?:a|an)\s+(.+?)(?:\s+type|\s+for|\s+to\s)/i);
  if (need) return need[1].replace(/\b\w/g, (c) => c.toUpperCase());
  // Fallback: capitalize first few words
  const words = text.split(/\s+/).slice(0, 3).join(' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function extractDescription(text: string): string {
  const forMatch = text.match(/(?:for|to)\s+(.+)/i);
  if (forMatch) return forMatch[1].charAt(0).toUpperCase() + forMatch[1].slice(1);
  return text.length > 80 ? text.slice(0, 80) + '...' : text;
}

// ---------------------------------------------------------------------------
// Event types
// ---------------------------------------------------------------------------

export type ActionMeta = {
  actionType: 'create' | 'update' | 'delete' | 'read';
  target: string;
  detail?: string;
};

export type WizardStreamEvent =
  | { type: 'thinking'; content: string }
  | { type: 'status'; label: string }
  | { type: 'tool_call_start'; name: string; text: string }
  | { type: 'tool_call_done'; name: string }
  | { type: 'token'; content: string }
  | { type: 'msg_done' }
  | { type: 'user_complete'; text: string }
  | { type: 'card_reveal'; msg: WizardMsg }
  | { type: 'action_buttons'; actions: ActionButton[] }
  | { type: 'action_meta'; meta: ActionMeta }
  | { type: 'field_chips'; selectedFields: string[]; availableFields: string[] }
  | { type: 'step_done' };

type QueueItem = { event: WizardStreamEvent; delayMs: number };

// ---------------------------------------------------------------------------
// Tokenizer — identical to Orchestrator's mock-stream.ts
// ---------------------------------------------------------------------------

function tokenize(text: string): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    const len = Math.min(1 + Math.floor(Math.random() * 5), text.length - i);
    let end = i + len;
    const spaceIdx = text.indexOf(' ', end);
    if (spaceIdx !== -1 && spaceIdx - end < 3) end = spaceIdx + 1;
    chunks.push(text.slice(i, end));
    i = end;
  }
  return chunks;
}

function tokensFrom(text: string): QueueItem[] {
  return tokenize(text).map((chunk) => ({
    event: { type: 'token' as const, content: chunk },
    delayMs: 18 + Math.floor(Math.random() * 30),
  }));
}

// ---------------------------------------------------------------------------
// Thinking events — streamed line-by-line like real LLM reasoning
// ---------------------------------------------------------------------------

const THINKING_PER_STEP: Record<string, string> = {
  // Main steps
  'Type basics':
    'The user wants to create a new ticket type.\n' +
    'I need to understand the category and purpose.\n' +
    'Let me classify this as a Maintenance Request under Operations.',
  Fields:
    'I need to determine the right fields for a maintenance workflow.\n' +
    'Standard fields include site, priority, assignee, dates, and equipment.\n' +
    'The user wants GPS and SLA added, Photos removed.',
  Forms:
    'Setting up dynamic form behaviour.\n' +
    'I\'ll walk through conditions (show/hide) and validations (data quality).\n' +
    'Auto-detecting patterns from field names and types.',
  Workflow:
    'Defining the ticket lifecycle.\n' +
    'I\'ll help set up statuses first, then transition rules between them.\n' +
    'SLA timers and gating rules will be auto-configured.',
  Permissions:
    'Reading the workflow to auto-generate permission rules.\n' +
    'I\'ll cover access control, field visibility, and section control.\n' +
    'Each role sees exactly what they need — no more, no less.',
  Notifications:
    'Auto-generating notification rules from workflow transitions.\n' +
    'Pending Review → notify supervisors + assigned user.\n' +
    'Completed → notify the ticket creator.\n' +
    'Recurring reminder for QC Review stalls.',
  'Review & Publish':
    'All configuration is complete. Compiling summary.\n' +
    '9 fields, 6 statuses, 9 form rules, 2 transitions, 4 permissions, 3 notifications.\n' +
    'Publishing to the system...',

  // Sub-steps
  Conditions:
    'Analysing field relationships for show/hide patterns.\n' +
    'Equipment type drives antenna vs. electrical sections.\n' +
    'Priority drives SLA tier requirements.',
  Validations:
    'Setting up data quality rules.\n' +
    'Non-negative costs, required descriptions, valid GPS format.\n' +
    'Cross-field check: cost vs. budget threshold.',
  Statuses:
    'Creating status workflow for maintenance tickets.\n' +
    'Standard flow: Open → In Progress → Review → Complete.\n' +
    'Alternate paths: On Hold, Cancelled.',
  Transitions:
    'Configuring transition restrictions.\n' +
    'Only Supervisors can close tickets.\n' +
    'Field Engineers limited to Open → In Progress.',
  'Access Control':
    'Configuring role-based access for 4 roles.\n' +
    'Field Engineer, Supervisor, QC Reviewer, Regional Manager.\n' +
    'Scoping: own tickets, group, or all.',
  'Field Visibility':
    'Configuring field-level visibility by role and status.\n' +
    'Cost estimate hidden from 3 roles.\n' +
    'GPS coordinates read-only after submission.',
  'Section Control':
    'Setting up section locking and visibility.\n' +
    'Equipment locked at Completed. Review section at Pending Review+.\n' +
    'All sections locked at Cancelled.',
};

function thinkingEvents(stepLabel: string): QueueItem[] {
  const text = THINKING_PER_STEP[stepLabel] || 'Processing request...\nAnalyzing configuration...';
  const lines = text.split('\n');
  const items: QueueItem[] = [];
  let accumulated = '';
  for (const line of lines) {
    accumulated += (accumulated ? '\n' : '') + line;
    items.push({
      event: { type: 'thinking' as const, content: accumulated },
      delayMs: 300 + Math.floor(Math.random() * 200),
    });
  }
  return items;
}

// ---------------------------------------------------------------------------
// Convert a single WizardMsg into a queue of timed events
// ---------------------------------------------------------------------------

function msgToQueue(msg: WizardMsg, stepLabel: string): QueueItem[] {
  const q: QueueItem[] = [];

  switch (msg.type) {
    case 'user': {
      q.push({
        event: { type: 'user_complete', text: msg.text ?? '' },
        delayMs: 300,
      });
      break;
    }

    case 'assistant': {
      // Thinking → status → tokens (streamed)
      q.push(...thinkingEvents(stepLabel));

      // Status: processing
      q.push({
        event: { type: 'status', label: 'Processing response' },
        delayMs: 400,
      });

      // Stream text token-by-token
      const tokens = tokensFrom(msg.text ?? '');
      if (tokens.length > 0) tokens[0].delayMs = 300;
      q.push(...tokens);
      q.push({ event: { type: 'msg_done' }, delayMs: 50 });

      // If assistant message has embedded actions, emit them after text
      if (msg.actions && msg.actions.length > 0) {
        q.push({
          event: { type: 'action_buttons', actions: msg.actions },
          delayMs: 300,
        });
      }
      break;
    }

    case 'tool_call': {
      const toolName = extractToolName(msg.text ?? '');

      // Status: calling tool
      q.push({
        event: { type: 'status', label: `Calling ${toolName}` },
        delayMs: 150,
      });

      // Tool call start (spinner)
      q.push({
        event: { type: 'tool_call_start', name: toolName, text: msg.text ?? '' },
        delayMs: 200,
      });

      // Status: executing tool
      q.push({
        event: { type: 'status', label: `Executing ${toolName}` },
        delayMs: 300,
      });

      // Tool call done (green check)
      q.push({
        event: { type: 'tool_call_done', name: toolName },
        delayMs: 400 + Math.floor(Math.random() * 400),
      });
      break;
    }

    case 'action_buttons': {
      q.push({
        event: { type: 'action_buttons', actions: msg.actions ?? [] },
        delayMs: 300,
      });
      break;
    }

    case 'confirmation':
    case 'error': {
      // Status indicator before card
      q.push({
        event: {
          type: 'status',
          label: msg.type === 'confirmation' ? 'Awaiting confirmation' : 'Validating rules',
        },
        delayMs: 300,
      });
      q.push({
        event: { type: 'card_reveal', msg },
        delayMs: 400,
      });
      break;
    }
  }

  return q;
}

/** Extract a tool name from tool call text like "Called manage_fields — updated" */
function extractToolName(text: string): string {
  const match = text.match(/(?:Called\s+)?(\w+)/i);
  return match?.[1] ?? 'tool';
}

// ---------------------------------------------------------------------------
// Build queue for an entire step
// ---------------------------------------------------------------------------

export function buildStepQueue(messages: WizardMsg[], stepLabel: string): QueueItem[] {
  const q: QueueItem[] = [];
  for (const msg of messages) {
    q.push(...msgToQueue(msg, stepLabel));
  }
  // Don't emit step_done if step ends with actions — wait for user choice
  const lastMsg = messages[messages.length - 1];
  const hasActions = lastMsg?.type === 'action_buttons' || (lastMsg?.actions && lastMsg.actions.length > 0);
  if (!hasActions) {
    q.push({ event: { type: 'step_done' }, delayMs: 100 });
  }
  return q;
}

// ---------------------------------------------------------------------------
// Runner — dispatches events with chained setTimeout
// Same API as Orchestrator's runMockScenario
// ---------------------------------------------------------------------------

export function runWizardStep(
  messages: WizardMsg[],
  stepLabel: string,
  onEvent: (evt: WizardStreamEvent) => void,
  onComplete: () => void,
): { cancel: () => void } {
  const queue = buildStepQueue(messages, stepLabel);
  let cancelled = false;
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let idx = 0;

  function next() {
    if (cancelled || idx >= queue.length) {
      if (!cancelled) onComplete();
      return;
    }
    const item = queue[idx];
    idx += 1;
    timerId = setTimeout(() => {
      if (cancelled) return;
      onEvent(item.event);
      next();
    }, item.delayMs);
  }

  timerId = setTimeout(next, 250 + Math.floor(Math.random() * 150));

  return {
    cancel() {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    },
  };
}

// ---------------------------------------------------------------------------
// User message responder — generates a contextual AI reply
// ---------------------------------------------------------------------------

const CONTEXTUAL_RESPONSES: Record<string, string> = {
  'Type basics':
    'A ticket type defines the category and configuration for a specific kind of work order. For example, "Maintenance Request" covers field repair and upkeep tasks. Each type gets its own fields, statuses, forms, permissions, and notifications. Would you like to proceed?',
  Fields:
    'Fields are the data points captured on each ticket. I\'ve selected 9 fields based on typical maintenance workflows — things like site name, priority, assignee, and equipment type. You can upload an Excel checklist or describe fields in plain English. Click Continue when ready.',
  Forms:
    'Forms define dynamic behaviour — conditions control which fields appear based on other values, and validations enforce data quality before submission. I auto-detect patterns from field names and types.',
  Conditions:
    'Conditions control show/hide logic. For example, selecting "Antenna" as equipment type reveals antenna diagnostic fields. These rules run locally on the device — no server round-trip needed.',
  Validations:
    'Validations ensure data quality. Non-negative costs, required descriptions, valid GPS format, and cross-field checks like cost vs. budget limits. Field workers see real-time feedback as they fill the form.',
  Workflow:
    'Workflow defines the ticket lifecycle — statuses and the transition rules between them. SLA timers, gating rules, and role restrictions are all configured here.',
  Statuses:
    'Statuses define the lifecycle stages. The workflow moves tickets through Open → In Progress → Pending Review → Completed, with On Hold and Cancelled as alternate paths.',
  Transitions:
    'Transitions control who can move tickets between statuses. Gating rules ensure required fields are filled before submission. Only Supervisors can close tickets.',
  Permissions:
    'Permissions control who can do what. Access is role-based with scoping (own, group, all). Field visibility and section control ensure each role sees exactly what they need.',
  'Access Control':
    'Access control defines create, view, edit, delete permissions per role. Field Engineers see only their own tickets; Supervisors see their group; Regional Managers see everything.',
  'Field Visibility':
    'Field visibility hides sensitive data from specific roles. Cost estimate is hidden from 3 roles. GPS coordinates become read-only after submission.',
  'Section Control':
    'Section control locks or hides entire form sections at certain statuses. Equipment details lock at Completed. All sections lock at Cancelled.',
  Notifications:
    'Notifications auto-generate from workflow transitions. Supervisors get alerted at Pending Review, creators at Completed, and recurring reminders fire for QC Review stalls. You don\'t write templates — the system generates them.',
  'Review & Publish':
    'Everything is configured! Your Maintenance Request type has 9 fields, 6 statuses, 9 form rules, 2 transitions, 4 permissions, and 3 notifications. Changes can be made anytime — just tell me what to update.',
};

// ---------------------------------------------------------------------------
// Intent step: user describes a ticket type → AI creates it → confirmation
// ---------------------------------------------------------------------------

let generatedTypeId = 0;

function buildIntentCreateQueue(userText: string, actionType: 'create' | 'update' | 'delete' | 'read' = 'create'): QueueItem[] {
  const q: QueueItem[] = [];
  const typeName = extractTicketTypeName(userText);
  const description = extractDescription(userText);
  generatedTypeId += 1;
  const typeId = `TT-${String(generatedTypeId).padStart(5, '0')}`;
  const isUpdate = actionType === 'update';
  const actionLabel = isUpdate ? 'Update' : 'Create';
  const actionLabelLower = isUpdate ? 'update' : 'create';

  // Thinking
  q.push({
    event: { type: 'thinking' as const, content: `The user wants to ${actionLabelLower} a ticket type.\nAnalyzing: "${userText}"` },
    delayMs: 400,
  });
  q.push({
    event: { type: 'thinking' as const, content: `The user wants to ${actionLabelLower} a ticket type.\nAnalyzing: "${userText}"\nExtracted name: "${typeName}"\nCategory: Operations\nI'll ${actionLabelLower} this and ask for confirmation.` },
    delayMs: 350,
  });

  // Tool calls
  q.push({
    event: { type: 'status' as const, label: 'Analyzing intent' },
    delayMs: 300,
  });
  q.push({
    event: { type: 'tool_call_start' as const, name: 'analyze_intent', text: 'Analyzing intent\u2026' },
    delayMs: 200,
  });
  q.push({
    event: { type: 'tool_call_done' as const, name: 'analyze_intent' },
    delayMs: 500,
  });
  q.push({
    event: { type: 'status' as const, label: `${actionLabel === 'Update' ? 'Updating' : 'Creating'} ticket type` },
    delayMs: 300,
  });
  q.push({
    event: { type: 'tool_call_start' as const, name: `${actionLabelLower}_ticket_type`, text: `${actionLabel === 'Update' ? 'Updating' : 'Creating'} ticket type\u2026` },
    delayMs: 200,
  });
  q.push({
    event: { type: 'tool_call_done' as const, name: `${actionLabelLower}_ticket_type` },
    delayMs: 600,
  });

  // Response text
  const response = isUpdate
    ? `I\u2019ve prepared the updates for the ticket type. Here\u2019s what I\u2019ll change:`
    : `I\u2019ve created the ticket type based on your description. Here\u2019s what I\u2019ve set up:`;
  const tokens = tokensFrom(response);
  if (tokens.length > 0) tokens[0].delayMs = 300;
  q.push(...tokens);
  q.push({ event: { type: 'msg_done' as const }, delayMs: 50 });

  // Confirmation card
  q.push({
    event: {
      type: 'card_reveal' as const,
      msg: {
        type: 'confirmation',
        title: `${actionLabel} ticket type`,
        detail: `<b>Name:</b> ${typeName}<br/><b>Category:</b> Operations<br/><b>Description:</b> ${description}`,
        confirmed: false,
      },
    },
    delayMs: 400,
  });

  // Action buttons
  q.push({
    event: {
      type: 'action_buttons' as const,
      actions: [
        { label: `Yes, ${actionLabelLower} it`, value: `confirm_create:${typeName}:${description}:${typeId}` },
        { label: 'No, let me change it', value: 'edit_create' },
      ],
    },
    delayMs: 300,
  });

  // No step_done — wait for user to confirm

  return q;
}

// ---------------------------------------------------------------------------
// Cross-step detection — detect what the user wants to modify
// ---------------------------------------------------------------------------

interface DetectedAction {
  actionType: 'create' | 'update' | 'delete' | 'read';
  target: string; // step label: Fields, Statuses, Rules, etc.
  detail: string; // what specifically
}

const FIELD_WORDS = /\b(fields?|columns?|attributes?|properties?|gps|sla|serial|vendor|cost|equipment|priority|assignee|due\s*date|site\s*name|description)\b/i;
const STATUS_WORDS = /\b(status(?:es)?|workflow|open|closed|in\s*progress|pending|on\s*hold|completed|cancelled)\b/i;
const RULE_WORDS = /\b(rules?|permissions?|rbac|access|visibility|lock|restrict|technician|supervisor|admin)\b/i;
const NOTIF_WORDS = /\b(notif(?:ication)?s?|alerts?|email|in-app|push|channels?|triggers?)\b/i;
const ADD_WORDS = /\b(add|include|append|insert|new|more|also|extra)\b/i;
const REMOVE_WORDS = /\b(remove|delete|drop|exclude|get\s*rid|take\s*out)\b/i;
const CHANGE_WORDS = /\b(change|update|modify|edit|rename|replace|set|make|adjust|switch)\b/i;

function detectCrossStepAction(userText: string): DetectedAction | null {
  const lower = userText.toLowerCase();
  const hasAdd = ADD_WORDS.test(lower);
  const hasRemove = REMOVE_WORDS.test(lower);
  const hasChange = CHANGE_WORDS.test(lower);
  const actionType: 'create' | 'update' | 'delete' = hasRemove ? 'delete' : hasAdd ? 'create' : hasChange ? 'update' : 'update';

  if (FIELD_WORDS.test(lower)) {
    const fieldMatch = lower.match(/\b(gps|sla|serial|vendor|cost|equipment|priority|assignee|due\s*date|site\s*name|description|region|photos?|contract)\b/i);
    return { actionType, target: 'Fields', detail: fieldMatch ? fieldMatch[0] : 'fields' };
  }
  if (STATUS_WORDS.test(lower)) {
    const statusMatch = lower.match(/\b(open|closed|in\s*progress|pending|on\s*hold|completed|cancelled)\b/i);
    return { actionType, target: 'Workflow', detail: statusMatch ? statusMatch[0] : 'statuses' };
  }
  if (RULE_WORDS.test(lower)) {
    return { actionType, target: 'Permissions', detail: 'rules' };
  }
  if (NOTIF_WORDS.test(lower)) {
    return { actionType, target: 'Notifications', detail: 'notifications' };
  }

  return null;
}

// ---------------------------------------------------------------------------
// Cross-step action responses
// ---------------------------------------------------------------------------

const CROSS_STEP_RESPONSES: Record<string, Record<string, string>> = {
  Fields: {
    create: 'Done! I\u2019ve added the field to your configuration. The fields list has been updated. You can see the changes in the right panel once you reach the Fields step. For now, let\u2019s continue with the current step.',
    update: 'Done! I\u2019ve updated the field configuration. The changes will be reflected when you review the Fields step. Let\u2019s continue with what we were working on.',
    delete: 'Done! I\u2019ve removed the field from your configuration. The updated fields list will show when you reach the Fields step. Let\u2019s continue here.',
  },
  Statuses: {
    create: 'Done! I\u2019ve added the new status to the workflow. You\u2019ll see it in the Statuses configuration. Let\u2019s continue with the current step.',
    update: 'Done! I\u2019ve updated the status configuration. The changes are saved and will be reflected in the workflow. Let\u2019s continue.',
    delete: 'Done! I\u2019ve removed the status from the workflow. The remaining statuses have been adjusted. Let\u2019s continue.',
  },
  Rules: {
    create: 'Done! I\u2019ve added the new rule. It will be applied when the ticket type is published. Let\u2019s continue with the current step.',
    update: 'Done! I\u2019ve updated the rule. The changes are saved. Let\u2019s continue.',
    delete: 'Done! I\u2019ve removed the rule. The remaining rules are still active. Let\u2019s continue.',
  },
  Notifications: {
    create: 'Done! I\u2019ve added the notification rule. Your team will be alerted at the configured trigger. Let\u2019s continue.',
    update: 'Done! I\u2019ve updated the notification settings. Let\u2019s continue with the current step.',
    delete: 'Done! I\u2019ve removed the notification rule. Let\u2019s continue.',
  },
};

function buildCrossStepQueue(userText: string, action: DetectedAction): QueueItem[] {
  const q: QueueItem[] = [];
  const toolName = `manage_${action.target.toLowerCase()}`;

  // Emit action metadata so the hook can update performingAction
  q.push({
    event: { type: 'action_meta' as const, meta: { actionType: action.actionType, target: action.target, detail: action.detail } },
    delayMs: 0,
  });

  // Thinking
  q.push({
    event: { type: 'thinking' as const, content: `The user wants to ${action.actionType} ${action.detail} in ${action.target}.\nThis is a cross-step modification — I can handle it without changing the current step.` },
    delayMs: 400,
  });
  q.push({
    event: { type: 'thinking' as const, content: `The user wants to ${action.actionType} ${action.detail} in ${action.target}.\nThis is a cross-step modification — I can handle it without changing the current step.\nI'll update the ${action.target} configuration and confirm.` },
    delayMs: 300,
  });

  // Tool call
  q.push({
    event: { type: 'status' as const, label: `${action.actionType === 'create' ? 'Adding' : action.actionType === 'delete' ? 'Removing' : 'Updating'} ${action.detail}` },
    delayMs: 300,
  });
  q.push({
    event: { type: 'tool_call_start' as const, name: toolName, text: `${action.actionType === 'create' ? 'Adding' : action.actionType === 'delete' ? 'Removing' : 'Updating'} ${action.detail}\u2026` },
    delayMs: 200,
  });
  q.push({
    event: { type: 'tool_call_done' as const, name: toolName },
    delayMs: 600,
  });

  // Confirmation card
  const actionLabel = action.actionType === 'create' ? 'Add' : action.actionType === 'delete' ? 'Remove' : 'Update';
  q.push({
    event: {
      type: 'card_reveal' as const,
      msg: {
        type: 'confirmation',
        title: `${actionLabel} ${action.detail}`,
        detail: `<b>Action:</b> ${actionLabel}<br/><b>Target:</b> ${action.target}<br/><b>Detail:</b> ${action.detail}<br/><b>Scope:</b> Applied without changing current step`,
        confirmed: true,
      },
    },
    delayMs: 400,
  });

  // Response
  const responseMap = CROSS_STEP_RESPONSES[action.target];
  const response = responseMap?.[action.actionType] ?? `Done! I\u2019ve ${action.actionType}d the ${action.detail} in ${action.target}. Let\u2019s continue with the current step.`;

  const tokens = tokensFrom(response);
  if (tokens.length > 0) tokens[0].delayMs = 300;
  q.push(...tokens);
  q.push({ event: { type: 'msg_done' as const }, delayMs: 50 });

  // Show field chips accordion when updating Fields
  if (action.target === 'Fields') {
    q.push({
      event: {
        type: 'field_chips' as const,
        selectedFields: [...SELECTED_FIELDS],
        availableFields: [...AVAILABLE_FIELDS],
      },
      delayMs: 200,
    });
  }

  // Restore action meta back to current step context
  q.push({
    event: { type: 'action_meta' as const, meta: { actionType: 'create', target: 'restoring', detail: '' } },
    delayMs: 100,
  });

  return q;
}

// ---------------------------------------------------------------------------
// Generic user response (contextual Q&A, no cross-step action)
// ---------------------------------------------------------------------------

function buildGenericResponseQueue(userText: string, stepLabel: string): QueueItem[] {
  const q: QueueItem[] = [];

  q.push({
    event: { type: 'thinking' as const, content: `The user is asking: "${userText}"\nLet me provide context about the current step: ${stepLabel}.` },
    delayMs: 400,
  });
  q.push({
    event: { type: 'thinking' as const, content: `The user is asking: "${userText}"\nLet me provide context about the current step: ${stepLabel}.\nI'll give a helpful explanation based on their question.` },
    delayMs: 300,
  });
  q.push({
    event: { type: 'status' as const, label: 'Generating response' },
    delayMs: 300,
  });

  const response = CONTEXTUAL_RESPONSES[stepLabel] ??
    `That's a good question about ${stepLabel.toLowerCase()}. The current configuration follows best practices for telecom maintenance workflows. Click Continue when you're ready to move to the next step, or ask me anything else.`;

  const tokens = tokensFrom(response);
  if (tokens.length > 0) tokens[0].delayMs = 300;
  q.push(...tokens);
  q.push({ event: { type: 'msg_done' as const }, delayMs: 50 });

  return q;
}

// ---------------------------------------------------------------------------
// Smart user response — detects cross-step actions or falls back to generic
// ---------------------------------------------------------------------------

function buildUserResponseQueue(userText: string, stepLabel: string): QueueItem[] {
  const crossAction = detectCrossStepAction(userText);
  if (crossAction) {
    return buildCrossStepQueue(userText, crossAction);
  }
  return buildGenericResponseQueue(userText, stepLabel);
}

export function runUserResponse(
  userText: string,
  stepLabel: string,
  actionType: 'create' | 'update' | 'delete' | 'read',
  onEvent: (evt: WizardStreamEvent) => void,
  onComplete: () => void,
): { cancel: () => void } {
  // Intent step: create/update flow
  const queue = stepLabel === 'Type basics'
    ? buildIntentCreateQueue(userText, actionType)
    : buildUserResponseQueue(userText, stepLabel);

  return dispatchQueue(queue, onEvent, onComplete);
}

// ---------------------------------------------------------------------------
// Confirm create — success card with ticket type details
// ---------------------------------------------------------------------------

function buildConfirmCreateQueue(typeName: string, description: string, typeId: string): QueueItem[] {
  const q: QueueItem[] = [];

  q.push({
    event: { type: 'thinking' as const, content: `User confirmed the ticket type creation.\nProceeding to create "${typeName}" with ID ${typeId}.` },
    delayMs: 300,
  });
  q.push({
    event: { type: 'status' as const, label: 'Publishing ticket type' },
    delayMs: 400,
  });
  q.push({
    event: { type: 'tool_call_start' as const, name: 'publish_ticket_type', text: 'Publishing ticket type\u2026' },
    delayMs: 200,
  });
  q.push({
    event: { type: 'tool_call_done' as const, name: 'publish_ticket_type' },
    delayMs: 700,
  });

  // Success text
  const successText = `Ticket type created successfully! Here are the details:`;
  const tokens = tokensFrom(successText);
  if (tokens.length > 0) tokens[0].delayMs = 300;
  q.push(...tokens);
  q.push({ event: { type: 'msg_done' as const }, delayMs: 50 });

  // Result card
  q.push({
    event: {
      type: 'card_reveal' as const,
      msg: {
        type: 'result_card',
        title: typeName,
        detail: `<b>Ticket Type ID:</b> ${typeId}<br/><b>Name:</b> ${typeName}<br/><b>Category:</b> Operations<br/><b>Description:</b> ${description}<br/><b>Status:</b> Active`,
        confirmed: true,
      },
    },
    delayMs: 400,
  });

  // Final text
  const outroText = `Your ticket type "${typeName}" is now live. Click Continue to set up fields, statuses, and rules.`;
  q.push(...tokensFrom(outroText).map((t, i) => ({ ...t, delayMs: i === 0 ? 400 : t.delayMs })));
  q.push({ event: { type: 'msg_done' as const }, delayMs: 50 });
  q.push({ event: { type: 'step_done' }, delayMs: 100 });

  return q;
}

function buildEditCreateQueue(): QueueItem[] {
  const q: QueueItem[] = [];

  const response = `No problem! Describe the ticket type again with the changes you\u2019d like, and I\u2019ll set it up differently.`;
  q.push({
    event: { type: 'thinking' as const, content: 'User wants to change the ticket type details.\nI\'ll ask them to describe it again.' },
    delayMs: 300,
  });
  const tokens = tokensFrom(response);
  if (tokens.length > 0) tokens[0].delayMs = 300;
  q.push(...tokens);
  q.push({ event: { type: 'msg_done' as const }, delayMs: 50 });
  // No step_done — wait for user to describe again

  return q;
}

export function runConfirmCreateResponse(
  value: string,
  onEvent: (evt: WizardStreamEvent) => void,
  onComplete: () => void,
): { cancel: () => void } {
  // value format: "confirm_create:TypeName:Description:TypeId"
  const parts = value.split(':');
  const typeName = parts[1] || 'Ticket Type';
  const description = parts[2] || 'Custom ticket type';
  const typeId = parts[3] || 'TT-00001';

  const queue = buildConfirmCreateQueue(typeName, description, typeId);
  return dispatchQueue(queue, onEvent, onComplete);
}

export function runEditCreateResponse(
  onEvent: (evt: WizardStreamEvent) => void,
  onComplete: () => void,
): { cancel: () => void } {
  return dispatchQueue(buildEditCreateQueue(), onEvent, onComplete);
}

// ---------------------------------------------------------------------------
// Shared dispatcher
// ---------------------------------------------------------------------------

function dispatchQueue(
  queue: QueueItem[],
  onEvent: (evt: WizardStreamEvent) => void,
  onComplete: () => void,
): { cancel: () => void } {
  let cancelled = false;
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let idx = 0;

  function next() {
    if (cancelled || idx >= queue.length) {
      if (!cancelled) onComplete();
      return;
    }
    const item = queue[idx];
    idx += 1;
    timerId = setTimeout(() => {
      if (cancelled) return;
      onEvent(item.event);
      next();
    }, item.delayMs);
  }

  timerId = setTimeout(next, 200);

  return {
    cancel() {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    },
  };
}
