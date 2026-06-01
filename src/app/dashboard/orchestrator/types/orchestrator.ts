/**
 * Module: Orchestrator types — shared DTOs for the orchestrator SSE contract.
 * Consumed by `@/app/api/orchestrator`, `use-orchestrator-chat`, and all chat UI components.
 */

// ── Execution Mode ────────────────────────────────────────────────

/** Chat execution mode — 'copilot' confirms each action, 'orchestrate' plans then auto-executes. */
export type ExecutionMode = 'copilot' | 'orchestrate';

// ── Todo Update (plan/history checklist) ──────────────────────────

/** Lifecycle state of a single plan step. */
export type TodoStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'cancelled';

/** A single step in the orchestrator's execution plan, emitted via `todo_update` SSE events. */
export interface TodoItem {
  /** tool_call_id — stable per step, use as React key */
  id: string;
  content: string;
  status: TodoStatus;
  tool: string;
  rule_type?: string | null;
}

export interface TodoUpdateEventData {
  todos: TodoItem[];
}

// ── SSE Event Payloads ────────────────────────────────────────────

export interface TokenEventData {
  content: string;
}

export interface ThinkingEventData {
  content: string;
}

export interface ToolCall {
  name: string;
  args: Record<string, unknown>;
}

export interface ConfirmationField {
  label: string;
  value: string;
  resolved?: boolean;
  raw?: string;
  code?: string;
}

/** Payload for a `confirmation` SSE event — prompts the user to approve tool calls before execution. */
export interface ConfirmationEventData {
  prompt: string;
  title?: string;
  fields?: ConfirmationField[];
  tool_calls: ToolCall[];
  /** Server-computed remaining seconds before this confirmation expires.
   *  0 = already expired. Absent on older server builds (fall back to 5 min). */
  expires_in_seconds?: number;
}

export interface DisambiguationOption {
  code: string;
  name: string;
  city: string;
  state: string;
  type: string;
}

/** Payload for a `disambiguation` SSE event — presents multiple matching entities for the user to choose from. */
export interface DisambiguationEventData {
  prompt: string;
  options: DisambiguationOption[];
  total_matches: number;
}

export interface ProgressStep {
  label: string;
  detail: string;
}

export interface ProgressEventData {
  title: string;
  steps: ProgressStep[];
  /** Index of the step currently being executed (0-based). -1 = not started. */
  active_step: number;
}

export interface ResultCardTicket {
  id: string;
  ticket_id: string;
  summary: string;
  current_status_name: string;
  priority_name?: string;
  ticket_type_name?: string;
  created_by_user_name?: string;
  updated_at: string;
}

export interface ResultCardEventData {
  label: string;
  total: number;
  tickets: ResultCardTicket[];
}

export interface TableColumn {
  key: string;
  label: string;
}

export interface TableEventData {
  title: string;
  columns: TableColumn[];
  rows: Record<string, string | number | boolean | null | undefined>[];
  /** Total count when showing a partial list — enables "Show all" button. */
  totalCount?: number;
}

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'select' | 'textarea';
  options?: string[] | null;
  required: boolean;
}

export interface FormEventData {
  title: string;
  badge?: string;
  fields: FormField[];
  submitLabel: string;
}

// ── Dynamic Component Event ──────────────────────────────────────

export interface ComponentEventData {
  /** Component name registered in components/dynamic/registry.ts. */
  name: string;
  /** Props validated against the matching Zod schema in the registry. */
  props: Record<string, unknown>;
  /** Server-generated stable id used as React key and for history dedup. */
  block_id: string;
}

/** A single ordered piece of an assistant message — markdown text or a registered component. */
export type ChatBlock =
  | { type: 'markdown'; id: string; text: string }
  | { type: 'component'; id: string; name: string; props: Record<string, unknown> };

// ── New Contract Events (tool_call, tool_result, status, metadata) ────

export interface ToolCallEventData {
  name: string;
  args: Record<string, unknown>;
  call_id: string;
  message_id?: string | null;
}

export interface ToolResultEventData {
  name: string;
  call_id: string;
  /** JSON string — parse it for structured data. */
  content: string;
}

export type StatusState = 'calling_tool' | 'executing_tool' | 'awaiting_confirmation' | 'executing_command' | 'cancelling';

export interface StatusEventData {
  state: StatusState;
  tool?: string;
}

export interface MetadataEventData {
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
}

export type FieldInfoModule = 'tickets' | 'assets' | 'locations';

export interface FieldInfoEventData {
  module: FieldInfoModule;
}

export interface ErrorEventData {
  message: string;
  retry_after_seconds?: number | null;
  messages_remaining?: number | null;
}

export interface TokenRefreshEventData {
  accessToken?: string | null;
  refreshToken?: string | null;
}

export interface RunStartedEventData {
  conversation_id: string;
  run_id: string;
  execution_mode?: ExecutionMode | null;
}

export type InterruptType = 'confirmation' | 'cancelled' | 'step_complete' | null;

export interface DoneEventData {
  conversation_id: string;
  requires_confirmation: boolean;
  messages_remaining: number;
  reply?: string | null;
  interrupt_type?: InterruptType;
  execution_mode?: ExecutionMode | null;
  tail_start_index?: number | null;
  total_message_count?: number | null;
  evicted_conversation_id?: string | null;
}

// ── Replay-only SSE Events ──────────────────────────────────────

export interface AttachmentEventData {
  filename: string;
  /** Server-derived category for icon mapping. */
  doc_type: 'Spreadsheet' | 'PDF' | 'Document' | 'Presentation' | 'Text' | 'Data' | 'File';
}

export interface UserMessageEventData {
  content: string;
  truncated?: boolean;
  source?: string | null;
}

export interface AssistantMessageEventData {
  content: string;
  truncated?: boolean;
  message_id?: string | null;
}

export interface AssistantThinkingEventData {
  content: string;
  truncated?: boolean;
  message_id?: string | null;
}

/** Display-only attachment metadata for a user bubble (live or replay). */
export interface ChatMessageAttachment {
  filename: string;
  doc_type: string;
}

// ── Chat Message ──────────────────────────────────────────────────

/** UI-side chat message — aggregates all possible SSE payloads into a single renderable object. */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  thinking?: string | null;
  confirmation?: ConfirmationEventData | null;
  disambiguation?: DisambiguationEventData | null;
  progress?: ProgressEventData | null;
  resultCard?: ResultCardEventData | null;
  formData?: FormEventData | null;
  fieldInfo?: FieldInfoEventData | null;
  error?: ErrorEventData | null;
  toolCalls?: ToolCallEventData[] | null;
  toolResults?: ToolResultEventData[] | null;
  status?: StatusEventData | null;
  metadata?: MetadataEventData | null;
  /**
   * Ordered text + component blocks built from `token` and `component` SSE
   * events. When present, the bubble renders this instead of `content`.
   * Unset on legacy messages (loaded history) — bubble falls back to `content`.
   */
  blocks?: ChatBlock[] | null;
  /** Timestamp when a confirmation will expire (5-min window). */
  confirmationExpiresAt?: number | null;
  /** Timestamp when the confirmation event was received — used to recalculate expiry on tab focus. */
  confirmationReceivedAt?: number | null;
  /** Original TTL in ms from the confirmation event. */
  confirmationTtlMs?: number | null;
  isStreaming?: boolean;
  requiresConfirmation?: boolean;
  /**
   * True when the user pressed Stop/Esc (or the connection dropped) before the
   * response finished. The bubble keeps any partial `content` / `blocks` it
   * already streamed, but renders a calm "Response interrupted" affordance and
   * suppresses transient status/thinking indicators. Distinct from `error` —
   * cancellation is a user action, not a failure.
   */
  interrupted?: boolean;
  /** When set, this message is a plan-action hint rendered as italic text on the right side. */
  planAction?: 'confirmed' | 'cancelled';
  /** Attachments on a user message — from local upload state (live) or replay `attachment` events. */
  attachments?: ChatMessageAttachment[];
  /** True when the message content was truncated server-side (>256 KB). */
  truncated?: boolean;
}

// ── SSE Event Discriminated Union ─────────────────────────────────

/** All possible SSE event type strings emitted by the orchestrator backend. */
export type SSEEventType =
  | 'run_started'
  | 'token'
  | 'thinking'
  | 'tool_call'
  | 'tool_result'
  | 'component'
  | 'status'
  | 'confirmation'
  | 'disambiguation'
  | 'progress'
  | 'result_card'
  | 'form_data'
  | 'field_info'
  | 'error'
  | 'token_refresh'
  | 'metadata'
  | 'todo_update'
  | 'done'
  | 'attachment'
  | 'user_message'
  | 'assistant_message'
  | 'assistant_thinking';

/** Discriminated union of all SSE events — use `evt.event` to narrow to a specific payload type. */
export type SSEEvent =
  | { event: 'run_started'; data: RunStartedEventData }
  | { event: 'token'; data: TokenEventData }
  | { event: 'thinking'; data: ThinkingEventData }
  | { event: 'tool_call'; data: ToolCallEventData }
  | { event: 'tool_result'; data: ToolResultEventData }
  | { event: 'component'; data: ComponentEventData }
  | { event: 'status'; data: StatusEventData }
  | { event: 'confirmation'; data: ConfirmationEventData }
  | { event: 'disambiguation'; data: DisambiguationEventData }
  | { event: 'progress'; data: ProgressEventData }
  | { event: 'result_card'; data: ResultCardEventData }
  | { event: 'form_data'; data: FormEventData }
  | { event: 'field_info'; data: FieldInfoEventData }
  | { event: 'error'; data: ErrorEventData }
  | { event: 'token_refresh'; data: TokenRefreshEventData }
  | { event: 'metadata'; data: MetadataEventData }
  | { event: 'todo_update'; data: TodoUpdateEventData }
  | { event: 'done'; data: DoneEventData }
  | { event: 'attachment'; data: AttachmentEventData }
  | { event: 'user_message'; data: UserMessageEventData }
  | { event: 'assistant_message'; data: AssistantMessageEventData }
  | { event: 'assistant_thinking'; data: AssistantThinkingEventData };
