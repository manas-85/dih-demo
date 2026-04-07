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
  summary: string;
  status: string;
  priority: string;
  assignee: string;
  location: string;
  updated: string;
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
  rows: Record<string, string | number>[];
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

export interface ErrorEventData {
  message: string;
  retry_after_seconds?: number | null;
  messages_remaining?: number | null;
}

export interface TokenRefreshEventData {
  accessToken?: string | null;
  refreshToken?: string | null;
}

export interface DoneEventData {
  conversation_id: string;
  requires_confirmation: boolean;
  messages_remaining: number;
  reply?: string | null;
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
  tableData?: TableEventData[] | null;
  formData?: FormEventData | null;
  error?: ErrorEventData | null;
  /** Timestamp when a confirmation will expire (5-min window). */
  confirmationExpiresAt?: number | null;
  isStreaming?: boolean;
  requiresConfirmation?: boolean;
}

// ---- SSE Event ----

export type SSEEventType =
  | 'token'
  | 'thinking'
  | 'confirmation'
  | 'disambiguation'
  | 'progress'
  | 'result_card'
  | 'table_data'
  | 'form_data'
  | 'error'
  | 'token_refresh'
  | 'done';

export type MockSSEEvent =
  | { event: 'token'; data: TokenEventData }
  | { event: 'thinking'; data: ThinkingEventData }
  | { event: 'confirmation'; data: ConfirmationEventData }
  | { event: 'disambiguation'; data: DisambiguationEventData }
  | { event: 'progress'; data: ProgressEventData }
  | { event: 'result_card'; data: ResultCardEventData }
  | { event: 'table_data'; data: TableEventData }
  | { event: 'form_data'; data: FormEventData }
  | { event: 'error'; data: ErrorEventData }
  | { event: 'token_refresh'; data: TokenRefreshEventData }
  | { event: 'done'; data: DoneEventData };
