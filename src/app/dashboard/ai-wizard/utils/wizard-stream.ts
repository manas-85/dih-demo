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

import type { WizardMsg } from './wizard-data';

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
  q.push({ event: { type: 'step_done' }, delayMs: 100 });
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
