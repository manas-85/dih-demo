// ---- Chat Mode ----

export type ChatMode = 'chat' | 'wizard';

// ---- Execution Mode (copilot vs orchestrate) ----

export type ExecutionMode = 'copilot' | 'orchestrate';

// ---- Todo update (orchestrate plan/history checklist) ----

export type TodoStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'cancelled';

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

// ---- SSE Event Payloads ----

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

export interface ConfirmationEventData {
  prompt: string;
  title?: string;
  fields?: ConfirmationField[];
  tool_calls: ToolCall[];
}

export interface DisambiguationOption {
  code: string;
  name: string;
  city: string;
  state: string;
  type: string;
}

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

// ---- Dynamic component event ----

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

// ---- New contract events (tool_call, tool_result, status, metadata) ----

export interface ToolCallEventData {
  name: string;
  args: Record<string, unknown>;
  call_id: string;
}

export interface ToolResultEventData {
  name: string;
  call_id: string;
  /** JSON string — parse it for structured data. */
  content: string;
}

export type StatusState = 'calling_tool' | 'executing_tool' | 'awaiting_confirmation' | 'executing_command';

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

export type InterruptType = 'confirmation' | null;

export interface DoneEventData {
  conversation_id: string;
  requires_confirmation: boolean;
  messages_remaining: number;
  reply?: string | null;
  interrupt_type?: InterruptType;
}

// ---- Chat Message ----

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
  isStreaming?: boolean;
  requiresConfirmation?: boolean;
}

// ---- SSE Event ----

export type SSEEventType =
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
  | 'done';

export type SSEEvent =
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
  | { event: 'done'; data: DoneEventData };
