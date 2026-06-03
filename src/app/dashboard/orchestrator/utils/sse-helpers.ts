/**
 * Module: SSE helpers — single source of truth for SSE event type validation,
 * type guards, and pure message-building utilities.
 *
 * All SSE-related constants and pure functions live here so the main hook
 * and the MessageGrouper can share them without duplication.
 */

import type { OrchestratorSSEEvent } from '@/app/api/orchestrator';
import type {
  ChatBlock,
  ChatMessage,
  ChatMessageAttachment,
  ComponentEventData,
  SSEEvent,
  SSEEventType,
} from '../types/orchestrator';

// ---------------------------------------------------------------------------
// SSE event type validation — single source of truth
// ---------------------------------------------------------------------------

/** All valid SSE event type strings, derived from the SSEEventType union. */
export const SSE_EVENT_TYPES = [
  'run_started',
  'token', 'thinking', 'tool_call', 'tool_result', 'component', 'status',
  'confirmation', 'disambiguation', 'progress', 'result_card',
  'form_data', 'field_info', 'error', 'token_refresh',
  'metadata', 'todo_update', 'done',
  'attachment', 'user_message', 'assistant_message', 'assistant_thinking',
] as const satisfies readonly SSEEventType[];

const SSE_EVENT_SET = new Set<string>(SSE_EVENT_TYPES);

/**
 * Type guard that validates a raw SSE event and narrows it to the typed
 * discriminated union. Returns null for unknown event types or invalid
 * payloads.
 */
export function toSSEEvent(raw: OrchestratorSSEEvent): SSEEvent | null {
  if (!SSE_EVENT_SET.has(raw.event)) return null;
  if (raw.data == null || typeof raw.data !== 'object') {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[SSE] event "${raw.event}" has invalid data payload:`, raw.data);
    }
    return null;
  }
  return raw as SSEEvent;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const CONFIRMATION_TTL_MS = 5 * 60 * 1000;
export const ASSISTANT_ROLE = 'assistant' as const;
export const USER_ROLE = 'user' as const;

export const YES_WORDS = ['yes', 'y', 'confirm', 'ok', 'sure', 'go ahead', 'proceed', 'do it'];
export const NO_WORDS = ['no', 'n', 'cancel', 'decline', 'stop', 'nevermind', 'never mind'];

// ---------------------------------------------------------------------------
// ID generation
// ---------------------------------------------------------------------------

export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

// ---------------------------------------------------------------------------
// File type mapping
// ---------------------------------------------------------------------------

const EXTENSION_TO_DOC_TYPE: Record<string, string> = {
  xlsx: 'Spreadsheet', xls: 'Spreadsheet', csv: 'Spreadsheet', tsv: 'Spreadsheet', ods: 'Spreadsheet',
  pdf: 'PDF',
  docx: 'Document', doc: 'Document', odt: 'Document', rtf: 'Document',
  pptx: 'Presentation', ppt: 'Presentation', odp: 'Presentation',
  txt: 'Text', md: 'Text',
  json: 'Data', xml: 'Data', yaml: 'Data', yml: 'Data', html: 'Data', htm: 'Data',
};

export function docTypeFromFilename(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_TO_DOC_TYPE[ext] ?? 'File';
}

// ---------------------------------------------------------------------------
// Block-level helpers (pure)
// ---------------------------------------------------------------------------

export function appendTokenToBlocks(blocks: ChatBlock[] | null | undefined, text: string): ChatBlock[] {
  const current = blocks ?? [];
  const last = current[current.length - 1];
  if (last && last.type === 'markdown') {
    const updated: ChatBlock = { ...last, text: last.text + text };
    return [...current.slice(0, -1), updated];
  }
  return [...current, { type: 'markdown', id: generateId(), text }];
}

export function appendComponentToBlocks(
  blocks: ChatBlock[] | null | undefined,
  data: ComponentEventData,
): ChatBlock[] {
  const current = blocks ?? [];
  return [
    ...current,
    { type: 'component', id: data.block_id, name: data.name, props: data.props },
  ];
}

// ---------------------------------------------------------------------------
// Message visibility check (used by replay to filter empty bubbles)
// ---------------------------------------------------------------------------

export function hasVisibleReplayedAssistantSurface(message: ChatMessage): boolean {
  if (message.role !== 'assistant') return true;
  const hasPairedToolResults = !!message.toolCalls?.length && !!message.toolResults?.length;
  return Boolean(
    message.content
    || message.blocks?.length
    || hasPairedToolResults
    || message.progress
    || message.resultCard
    || message.formData
    || message.fieldInfo
    || message.error
    || message.confirmation
    || message.disambiguation
    || message.status,
  );
}

// ---------------------------------------------------------------------------
// Plan-action derivation from source field
// ---------------------------------------------------------------------------

export function planActionFromSource(source?: string | null): 'confirmed' | 'cancelled' | 'resumed' | undefined {
  if (source === 'confirm_plan_button') return 'confirmed';
  if (source === 'cancel_plan_button') return 'cancelled';
  if (source === 'resume_plan_button') return 'resumed';
  return undefined;
}

// ---------------------------------------------------------------------------
// Attachment helpers
// ---------------------------------------------------------------------------

export function buildAttachmentList(
  pending: ChatMessageAttachment[],
): ChatMessageAttachment[] | undefined {
  return pending.length > 0 ? pending : undefined;
}
