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

import type { WizardMsg, ActionButton } from './wizard-data';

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
  Intent:
    'The user wants to create a new ticket type.\n' +
    'I need to understand the category and purpose.\n' +
    'Let me classify this as a Maintenance Request under Operations.',
  Fields:
    'I need to determine the right fields for a maintenance workflow.\n' +
    'Standard fields include site, priority, assignee, dates, and equipment.\n' +
    'The user wants GPS and SLA added, Photos removed.',
  Statuses:
    'I need to create a status workflow for maintenance tickets.\n' +
    'Standard flow: Open → In Progress → Review → Complete.\n' +
    'The user also wants On Hold and Cancelled as alternate paths.\n' +
    'I detected a supervisor-only restriction for the Completed transition.',
  Rules:
    'The user is defining access control and field visibility rules.\n' +
    'Technician role: create + view only (no edit/delete).\n' +
    'Cost estimate field should be hidden from technicians.\n' +
    'Equipment section should lock after ticket completion.',
  Corrections:
    'The user wants to extend visibility rules to Viewers.\n' +
    'I detect a potential conflict with existing Technician rule.\n' +
    'Need to clarify scope: all statuses vs. specific status only.',
  Notifications:
    'Setting up notification rules for status transitions.\n' +
    'Pending Review → notify supervisors + assigned user.\n' +
    'Completed → notify the ticket creator.',
  Review:
    'All configuration is complete. Compiling summary.\n' +
    '9 fields, 6 statuses, 7 rules, 2 notification triggers.\n' +
    'Publishing to the system...',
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
  Intent:
    'Great question! A ticket type defines the category and configuration for a specific kind of work order. For example, "Maintenance Request" covers field repair and upkeep tasks. Each type gets its own fields, statuses, and rules. Would you like to proceed with the current setup, or would you like to change anything?',
  Fields:
    'Fields are the data points captured on each ticket. I\'ve selected 9 fields based on typical maintenance workflows — things like site name, priority, assignee, and equipment type. You can add custom fields later too. Click Continue when you\'re happy with the selection.',
  Statuses:
    'Statuses define the lifecycle of a ticket — from creation to completion. The workflow I\'ve set up moves tickets through Open → In Progress → Pending Review → Completed, with On Hold and Cancelled as alternate paths. Each transition can have rules attached to it.',
  Rules:
    'Rules control who can do what. Right now, technicians can create and view tickets but not edit or delete them. Cost estimate is hidden from technicians, and the equipment section locks once a ticket is completed. These rules ensure data integrity and proper access control.',
  Corrections:
    'I caught a potential conflict with your visibility rules and resolved it. Both Technician and Viewer roles now have Cost estimate hidden across all statuses. This prevents accidental data exposure while keeping the rules clean and maintainable.',
  Notifications:
    'Notifications keep your team informed at critical workflow transitions. Supervisors get alerted when tickets need review, and creators get notified when their tickets are completed. You can add more notification rules or change channels (email, in-app, push) anytime.',
  Review:
    'Everything is configured and published! Your Maintenance Request type has 9 fields, 6 statuses, 7 rules, and 2 notification triggers. Your team can start creating tickets immediately. You can always come back to modify the configuration later.',
};

// ---------------------------------------------------------------------------
// Intent step: user describes a ticket type → AI creates it → confirmation
// ---------------------------------------------------------------------------

let generatedTypeId = 0;

function buildIntentCreateQueue(userText: string): QueueItem[] {
  const q: QueueItem[] = [];
  const typeName = extractTicketTypeName(userText);
  const description = extractDescription(userText);
  generatedTypeId += 1;
  const typeId = `TT-${String(generatedTypeId).padStart(5, '0')}`;

  // Thinking
  q.push({
    event: { type: 'thinking' as const, content: `The user wants to create a ticket type.\nAnalyzing: "${userText}"` },
    delayMs: 400,
  });
  q.push({
    event: { type: 'thinking' as const, content: `The user wants to create a ticket type.\nAnalyzing: "${userText}"\nExtracted name: "${typeName}"\nCategory: Operations\nI'll create this and ask for confirmation.` },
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
    event: { type: 'status' as const, label: 'Creating ticket type' },
    delayMs: 300,
  });
  q.push({
    event: { type: 'tool_call_start' as const, name: 'create_ticket_type', text: 'Creating ticket type\u2026' },
    delayMs: 200,
  });
  q.push({
    event: { type: 'tool_call_done' as const, name: 'create_ticket_type' },
    delayMs: 600,
  });

  // Response text
  const response = `I\u2019ve created the ticket type based on your description. Here\u2019s what I\u2019ve set up:`;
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
        title: 'Create ticket type',
        detail: `<b>Name:</b> ${typeName}<br/><b>Category:</b> Operations<br/><b>Description:</b> ${description}`,
        confirmed: false,
      },
    },
    delayMs: 400,
  });

  // Action buttons: Confirm / Edit
  q.push({
    event: {
      type: 'action_buttons' as const,
      actions: [
        { label: 'Yes, create it', value: `confirm_create:${typeName}:${description}:${typeId}` },
        { label: 'No, let me change it', value: 'edit_create' },
      ],
    },
    delayMs: 300,
  });

  // No step_done — wait for user to confirm

  return q;
}

// ---------------------------------------------------------------------------
// Generic user response (non-Intent steps)
// ---------------------------------------------------------------------------

function buildUserResponseQueue(userText: string, stepLabel: string): QueueItem[] {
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

export function runUserResponse(
  userText: string,
  stepLabel: string,
  onEvent: (evt: WizardStreamEvent) => void,
  onComplete: () => void,
): { cancel: () => void } {
  // Intent step: create flow
  const queue = stepLabel === 'Intent'
    ? buildIntentCreateQueue(userText)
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
