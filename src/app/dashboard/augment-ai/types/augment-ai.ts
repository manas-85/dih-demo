// ── Conversation & Chat ─────────────────────────────────────────────────────

export interface ConversationContextMessage {
  role: 'user' | 'assistant';
  content: string;
  visuals?: VisualData | null;
}

export interface ChatMessage {
  question: string;
  response: string;
}

// ── Visual / Chart Data ─────────────────────────────────────────────────────

export interface KpiItem {
  title?: string;
  value?: string | number;
  description?: string;
  [key: string]: unknown;
}

export interface ChartItem {
  title?: string;
  type?: string;
  data?: unknown;
  options?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface VisualsStructure {
  kpis: KpiItem[];
  charts: ChartItem[];
  column_mappings?: ColumnMappings;
}

export interface VisualData {
  kpis?: KpiItem[];
  charts?: ChartItem[];
  [key: string]: unknown;
}

// ── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardFilterDef {
  filter_id: string;
  label: string;
  options?: string[];
}

export interface ColumnMappings {
  suffixes?: string[];
  prefixes?: string[];
  keyword_mappings?: Record<string, string>;
}

// ── API ─────────────────────────────────────────────────────────────────────

export interface AugmentApiRequest {
  question: string;
  chat_id: string | null;
  history_context: ConversationContextMessage[];
  is_follow_up: boolean;
  is_regeneration: boolean;
  csv_uploaded?: boolean;
}

export interface SessionData {
  authenticated: boolean;
  [key: string]: unknown;
}
