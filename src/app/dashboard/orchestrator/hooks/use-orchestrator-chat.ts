'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/stores/auth-store';
import { orchestratorApi, OrchestratorHttpError } from '@/app/api/orchestrator';
import type { ChatAttachment, OrchestratorSSEEvent, HistoryMessageEntry } from '@/app/api/orchestrator';
import type {
  AttachmentEventData,
  ChatBlock,
  ChatMessage,
  ChatMessageAttachment,
  ComponentEventData,
  ConfirmationEventData,
  DisambiguationEventData,
  DisambiguationOption,
  DoneEventData,
  ErrorEventData,
  ExecutionMode,
  FieldInfoEventData,
  FormEventData,
  MetadataEventData,
  SSEEvent,
  ProgressEventData,
  ResultCardEventData,
  RunStartedEventData,
  StatusEventData,
  TodoItem,
  TodoUpdateEventData,
  ToolCallEventData,
  ToolResultEventData,
  TokenRefreshEventData,
  UserMessageEventData,
  AssistantMessageEventData,
  AssistantThinkingEventData,
} from '../types/orchestrator';

/** Module: useOrchestratorChat — manages SSE streaming, message state, confirmation flow, disambiguation, rate limiting, and plan actions for the orchestrator chat. */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Generates a unique ID, preferring `crypto.randomUUID` with a timestamp+random fallback for environments without Web Crypto. */
function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/** 5 minutes in milliseconds — confirmation expiry window per contract. */
const CONFIRMATION_TTL_MS = 5 * 60 * 1000;

/**
 * Soft timeout for the cancellation handshake. When the user hits Stop / Esc,
 * the frontend POSTs `/chat/{conversation_id}/cancel` and waits for the
 * backend to emit `done(interrupt_type='cancelled')` on the existing SSE
 * stream.
 *
 * The backend's cancellation flow can take 10-20 seconds end-to-end:
 *  1. Current batch step completes (Augment-API tool call: 2-5s)
 *  2. ``execute_batch`` flips remaining commands to ``cancelled`` and emits
 *     a summary AIMessage (instant)
 *  3. ``call_llm`` runs the batch-summary LLM call to produce the
 *     user-facing "I've added X, cancelled Y" message (5-10s)
 *  4. Done event with ``interrupt_type='cancelled'`` arrives
 *
 * A 5s window was too aggressive — it force-aborted before the LLM summary
 * could arrive, leaving the user with just "Response interrupted by user."
 * and no narrative of what actually executed. 30s gives the backend time
 * to deliver the full summary on average; in pathological cases the safety
 * valve still fires.
 */
const CANCEL_HANDSHAKE_TIMEOUT_MS = 30000;

const YES_WORDS = ['yes', 'y', 'confirm', 'ok', 'sure', 'go ahead', 'proceed', 'do it'];
const NO_WORDS = ['no', 'n', 'cancel', 'decline', 'stop', 'nevermind', 'never mind'];

/**
 * Cast a raw OrchestratorSSEEvent (event: string, data: unknown) to the
 * typed SSEEvent discriminated union. Unknown event names are dropped.
 */
function toSSEEvent(raw: OrchestratorSSEEvent): SSEEvent | null {
  const knownEvents = [
    'run_started',
    'token', 'thinking', 'tool_call', 'tool_result', 'component', 'status',
    'confirmation', 'disambiguation', 'progress', 'result_card',
    'form_data', 'field_info', 'error', 'token_refresh',
    'metadata', 'todo_update', 'done',
    'attachment', 'user_message', 'assistant_message', 'assistant_thinking',
  ];
  if (!knownEvents.includes(raw.event)) return null;
  if (process.env.NODE_ENV !== 'production' && (raw.data == null || typeof raw.data !== 'object')) {
    console.warn(`[SSE] event "${raw.event}" has invalid data payload:`, raw.data);
  }
  return raw as unknown as SSEEvent;
}

/**
 * Append text to the current markdown block in `blocks`, opening a new
 * markdown block if `blocks` is empty or the last block is a component.
 */
function appendTokenToBlocks(blocks: ChatBlock[] | null | undefined, text: string): ChatBlock[] {
  const current = blocks ?? [];
  const last = current[current.length - 1];
  if (last && last.type === 'markdown') {
    const updated: ChatBlock = { ...last, text: last.text + text };
    return [...current.slice(0, -1), updated];
  }
  return [...current, { type: 'markdown', id: generateId(), text }];
}

const EXTENSION_TO_DOC_TYPE: Record<string, string> = {
  xlsx: 'Spreadsheet', xls: 'Spreadsheet', csv: 'Spreadsheet', tsv: 'Spreadsheet', ods: 'Spreadsheet',
  pdf: 'PDF',
  docx: 'Document', doc: 'Document', odt: 'Document', rtf: 'Document',
  pptx: 'Presentation', ppt: 'Presentation', odp: 'Presentation',
  txt: 'Text', md: 'Text',
  json: 'Data', xml: 'Data', yaml: 'Data', yml: 'Data', html: 'Data', htm: 'Data',
};

function docTypeFromFilename(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_TO_DOC_TYPE[ext] ?? 'File';
}

/** Append a component block keyed by the server-generated `block_id`. */
function appendComponentToBlocks(
  blocks: ChatBlock[] | null | undefined,
  data: ComponentEventData,
): ChatBlock[] {
  const current = blocks ?? [];
  return [
    ...current,
    { type: 'component', id: data.block_id, name: data.name, props: data.props },
  ];
}

function hasVisibleReplayedAssistantSurface(message: ChatMessage): boolean {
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

/**
 * Converts JSON message entries from `GET /conversations/{id}/messages`
 * into ChatMessage[] for prepending to the message list. Applies the same
 * message_id grouping as the SSE replay reducer.
 */
function convertHistoryEntries(entries: HistoryMessageEntry[]): ChatMessage[] {
  const result: ChatMessage[] = [];
  let bubble: ChatMessage | null = null;
  let groupMid: string | null = null;
  const toolCallBubbleIds = new Map<string, string>();
  let lastToolResultBubbleId: string | null = null;
  let pendingAttachments: ChatMessageAttachment[] = [];

  const flush = () => {
    if (bubble && hasVisibleReplayedAssistantSurface(bubble)) result.push(bubble);
    bubble = null;
    groupMid = null;
  };
  const findAssistantBubble = (id: string | null): ChatMessage | null => {
    if (!id) return null;
    if (bubble?.id === id && bubble.role === 'assistant') return bubble;
    return result.find((m) => m.id === id && m.role === 'assistant') ?? null;
  };
  const ensureAssistantBubble = () => {
    if (!bubble) {
      bubble = {
        id: generateId(),
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };
      groupMid = null;
    }
    return bubble;
  };

  for (const entry of entries) {
    switch (entry.type) {
      case 'attachment': {
        pendingAttachments.push({
          filename: entry.filename ?? '',
          doc_type: entry.doc_type ?? 'File',
        });
        break;
      }
      case 'user_message': {
        flush();
        const planAction = entry.source === 'confirm_plan_button' ? 'confirmed' as const
          : entry.source === 'cancel_plan_button' ? 'cancelled' as const
          : undefined;
        const attachments = pendingAttachments.length > 0 ? pendingAttachments : undefined;
        pendingAttachments = [];
        result.push({
          id: generateId(),
          role: 'user',
          content: entry.content ?? '',
          timestamp: new Date(),
          truncated: entry.truncated,
          planAction,
          attachments,
        });
        lastToolResultBubbleId = null;
        break;
      }
      case 'assistant_thinking': {
        const mid = entry.message_id ?? null;
        if (mid && mid === groupMid && bubble) {
          bubble.thinking = `${bubble.thinking ?? ''}${entry.content ?? ''}`;
          bubble.truncated = entry.truncated || bubble.truncated;
        } else {
          flush();
          groupMid = mid;
          bubble = {
            id: generateId(),
            role: 'assistant',
            content: '',
            thinking: entry.content ?? '',
            timestamp: new Date(),
            truncated: entry.truncated,
          };
          lastToolResultBubbleId = null;
        }
        break;
      }
      case 'assistant_message': {
        const mid = entry.message_id ?? null;
        const rawContent = entry.content ?? '';
        const stopped = rawContent === 'Stopped.';
        const content = stopped ? '' : rawContent;
        if (mid && mid === groupMid && bubble) {
          bubble.content = content;
          bubble.truncated = entry.truncated || bubble.truncated;
          if (stopped) bubble.interrupted = true;
        } else if (bubble && bubble.role === 'assistant' && !bubble.content && bubble.toolCalls?.length) {
          groupMid = mid;
          bubble.content = content;
          bubble.truncated = entry.truncated || bubble.truncated;
          if (stopped) bubble.interrupted = true;
        } else {
          flush();
          groupMid = mid;
          bubble = {
            id: generateId(),
            role: 'assistant',
            content,
            timestamp: new Date(),
            truncated: entry.truncated,
            ...(stopped && { interrupted: true }),
          };
          lastToolResultBubbleId = null;
        }
        break;
      }
      case 'tool_call': {
        const mid = entry.message_id ?? null;
        const tc: ToolCallEventData = { name: entry.name ?? '', args: entry.args ?? {}, call_id: entry.call_id ?? '', message_id: mid };
        if (mid && mid === groupMid && bubble) {
          bubble.toolCalls = [...(bubble.toolCalls || []), tc];
        } else {
          if (!bubble || bubble.role !== 'assistant' || groupMid !== mid) {
            flush();
          }
          groupMid = mid;
          if (!bubble) {
            bubble = { id: generateId(), role: 'assistant', content: '', timestamp: new Date() };
          }
          bubble.toolCalls = [...(bubble.toolCalls || []), tc];
        }
        if (tc.call_id && bubble) toolCallBubbleIds.set(tc.call_id, bubble.id);
        break;
      }
      case 'tool_result': {
        const tr: ToolResultEventData = { name: entry.name ?? '', call_id: entry.call_id ?? '', content: entry.content ?? '' };
        const target = findAssistantBubble(toolCallBubbleIds.get(tr.call_id) ?? null);
        if (!target) break;
        target.toolResults = [...(target.toolResults || []), tr];
        lastToolResultBubbleId = target.id;
        break;
      }
      case 'component': {
        const target = findAssistantBubble(lastToolResultBubbleId) ?? ensureAssistantBubble();
        const block: ChatBlock = { type: 'component', id: entry.block_id ?? generateId(), name: entry.name ?? '', props: entry.props ?? {} };
        target.blocks = [...(target.blocks || []), block];
        break;
      }
    }
  }
  flush();
  return result;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseOrchestratorChatOptions {
  /** Initial execution mode — defaults to 'copilot'. */
  initialExecutionMode?: ExecutionMode;
  /** Seed an assistant greeting that appears immediately on mount. */
  initialAssistantMessage?: string;
  /** Called when a tool_result SSE event arrives. */
  onToolResult?: (toolName: string, content: string) => void;
}

/** Core chat hook — connects to the orchestrator SSE endpoint, manages message lifecycle (streaming tokens, confirmations, disambiguation, plan actions), and exposes state + callbacks for the chat UI. */
export function useOrchestratorChat(options?: UseOrchestratorChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (options?.initialAssistantMessage) {
      return [{
        id: generateId(),
        role: 'assistant' as const,
        content: options.initialAssistantMessage,
        timestamp: new Date(),
      }];
    }
    return [];
  });
  // ── State & Refs ──────────────────────────────────────────

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);
  const [hasDisambiguation, setHasDisambiguation] = useState(false);
  /** Backend-reported message quota remaining for the current session (null = unknown). */
  const [messagesRemaining, setMessagesRemaining] = useState<number | null>(null);

  /** Execution mode — "orchestrate" (default) or "copilot". */
  const [executionMode, setExecutionMode] = useState<ExecutionMode>(
    options?.initialExecutionMode ?? 'orchestrate',
  );

  /** Canonical orchestrate todo list — backend replaces wholesale on each todo_update. */
  const [todos, setTodos] = useState<TodoItem[]>([]);

  /** Whether a clear-failed-steps request is in flight. */
  const [isClearingFailed, setIsClearingFailed] = useState(false);

  /** Cursor for loading older messages — from `done.tail_start_index`. null = full conversation loaded. */
  const [olderMessagesCursor, setOlderMessagesCursor] = useState<number | null>(null);
  const olderMessagesCursorRef = useRef<number | null>(null);
  /** Total messages in conversation — from `done.total_message_count`. */
  const [totalMessageCount, setTotalMessageCount] = useState<number | null>(null);
  /** True while a `fetchOlderMessages` request is in flight. */
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  /** Error from the most recent `fetchOlderMessages` attempt, or null. */
  const [paginationError, setPaginationError] = useState<string | null>(null);

  /** Rate limit — seconds until retry is allowed. 0 = not limited. */
  const [rateLimitRetryAfter, setRateLimitRetryAfter] = useState(0);

  /** Conversation busy flag — another tab has this conversation locked. */
  const [conversationBusy, setConversationBusy] = useState(false);

  /** Track unclear confirmation attempts (max 3 per contract). */
  const unclearAttemptsRef = useRef(0);

  // Refs mirror their corresponding state to allow access inside async
  // callbacks (closures) without stale captures.
  const conversationIdRef = useRef<string | null>(null);
  const requiresConfirmationRef = useRef(false);
  const hasDisambiguationRef = useRef(false);
  const cancelRef = useRef<AbortController | null>(null);
  const executionModeRef = useRef<ExecutionMode>(options?.initialExecutionMode ?? 'orchestrate');

  /** Tracks the current replay bubble for message_id grouping.
   *  Events with the same non-null message_id merge into one bubble. */
  const replayGroupRef = useRef<{ bubbleId: string | null; messageId: string | null }>({
    bubbleId: null,
    messageId: null,
  });
  const replayToolCallBubbleIdsRef = useRef<Record<string, string>>({});
  const replayBubbleMessageIdsRef = useRef<Record<string, string | null>>({});
  const replayLastToolResultBubbleIdRef = useRef<string | null>(null);

  /** Buffers `attachment` SSE events until the next `user_message` consumes them. */
  const pendingAttachmentsRef = useRef<ChatMessageAttachment[]>([]);

  const cancelHandshakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isCancellingRef = useRef(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const activeRunIdRef = useRef<string | null>(null);

  // ---- Message queue (FIFO) -------------------------------------------------
  const MAX_QUEUED_MESSAGES = 3;
  const isStreamingRef = useRef(false);
  const queuedMessagesRef = useRef<string[]>([]);
  const [queuedMessages, setQueuedMessages] = useState<string[]>([]);
  executionModeRef.current = executionMode;
  const onToolResultRef = useRef(options?.onToolResult);
  onToolResultRef.current = options?.onToolResult;

  // Keep isStreamingRef in sync for stable closure access.
  useEffect(() => { isStreamingRef.current = isStreaming; }, [isStreaming]);

  // ---- Rate-limit countdown timer ----------------------------------------

  const rateLimitTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearRateLimitTimer = useCallback(() => {
    if (rateLimitTimerRef.current) {
      clearInterval(rateLimitTimerRef.current);
      rateLimitTimerRef.current = null;
    }
    setRateLimitRetryAfter(0);
  }, []);

  useEffect(() => {
    return () => { clearRateLimitTimer(); };
  }, [clearRateLimitTimer]);

  const startRateLimitCountdown = useCallback((seconds: number) => {
    if (rateLimitTimerRef.current) clearInterval(rateLimitTimerRef.current);
    setRateLimitRetryAfter(seconds);
    let remaining = seconds;
    rateLimitTimerRef.current = setInterval(() => {
      remaining -= 1;
      setRateLimitRetryAfter(remaining);
      if (remaining <= 0) {
        clearInterval(rateLimitTimerRef.current!);
        rateLimitTimerRef.current = null;
      }
    }, 1000);
  }, []);

  // ---- Recalculate confirmation expiry on tab focus -------------------------
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      setMessages((prev) =>
        prev.map((m) => {
          if (!m.confirmationReceivedAt || !m.confirmationTtlMs) return m;
          const elapsed = Date.now() - m.confirmationReceivedAt;
          const remaining = m.confirmationTtlMs - elapsed;
          if (remaining <= 0) return { ...m, confirmationExpiresAt: 0 };
          return { ...m, confirmationExpiresAt: Date.now() + remaining };
        }),
      );
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // ---- Shared event handler -----------------------------------------------

  type AssistantUpdater = (updater: (msg: ChatMessage) => ChatMessage) => void;

  const handleEvent = useCallback(
    (
      evt: SSEEvent,
      fullReplyRef: { current: string },
      updateAssistant: AssistantUpdater,
      options?: { replay?: boolean },
    ) => {
      if (process.env.NODE_ENV !== 'production') {
        if (evt.event === 'token') {
          console.debug('[SSE] token chunk:', evt.data.content);
        } else {
          console.log(`[SSE] ${evt.event}`, evt.data);
        }
      }

      switch (evt.event) {
        case 'run_started': {
          const rs = evt.data as RunStartedEventData;
          conversationIdRef.current = rs.conversation_id;
          setConversationId(rs.conversation_id);
          activeRunIdRef.current = rs.run_id;
          if (rs.execution_mode) {
            setExecutionMode(rs.execution_mode);
            executionModeRef.current = rs.execution_mode;
          }
          break;
        }
        case 'token': {
          fullReplyRef.current += evt.data.content;
          const snapshot = fullReplyRef.current;
          const chunk = evt.data.content;
          updateAssistant((msg) => ({
            ...msg,
            content: snapshot,
            blocks: appendTokenToBlocks(msg.blocks, chunk),
          }));
          break;
        }
        case 'component': {
          const data = evt.data as ComponentEventData;
          updateAssistant((msg) => ({
            ...msg,
            blocks: appendComponentToBlocks(msg.blocks, data),
          }));
          break;
        }
        case 'thinking': {
          updateAssistant((msg) => ({
            ...msg,
            thinking: `${msg.thinking ?? ''}${evt.data.content}`,
          }));
          break;
        }
        case 'tool_call': {
          const tc = evt.data as ToolCallEventData;
          updateAssistant((msg) => ({
            ...msg,
            toolCalls: [...(msg.toolCalls || []), tc],
          }));
          break;
        }
        case 'tool_result': {
          const tr = evt.data as ToolResultEventData;
          updateAssistant((msg) => ({
            ...msg,
            toolResults: [...(msg.toolResults || []), tr],
          }));
          onToolResultRef.current?.(tr.name, tr.content);
          // No shape-sniffing — every list/query result that should render as a
          // table reaches the UI via the AI's render_component call, which
          // arrives as a 'component' SSE event handled below.
          break;
        }
        case 'status': {
          updateAssistant((msg) => ({ ...msg, status: evt.data as StatusEventData }));
          break;
        }
        case 'confirmation': {
          const conf = evt.data as ConfirmationEventData;
          const ttlMs = conf.expires_in_seconds !== undefined
            ? conf.expires_in_seconds * 1000
            : CONFIRMATION_TTL_MS;
          const receivedAt = Date.now();
          const expiresAt = receivedAt + ttlMs;
          unclearAttemptsRef.current = 0;
          updateAssistant((msg) => ({
            ...msg,
            confirmation: conf,
            confirmationExpiresAt: expiresAt,
            confirmationReceivedAt: receivedAt,
            confirmationTtlMs: ttlMs,
          }));
          // Do NOT reset replayGroupRef here — done immediately follows and
          // needs the same bubble target to apply requiresConfirmation.
          break;
        }
        case 'disambiguation': {
          hasDisambiguationRef.current = true;
          setHasDisambiguation(true);
          updateAssistant((msg) => ({ ...msg, disambiguation: evt.data as DisambiguationEventData }));
          break;
        }
        case 'progress': {
          updateAssistant((msg) => ({ ...msg, progress: evt.data as ProgressEventData }));
          break;
        }
        case 'result_card': {
          updateAssistant((msg) => ({ ...msg, resultCard: evt.data as ResultCardEventData }));
          break;
        }
        case 'form_data': {
          updateAssistant((msg) => ({ ...msg, formData: evt.data as FormEventData }));
          break;
        }
        case 'field_info': {
          updateAssistant((msg) => ({ ...msg, fieldInfo: evt.data as FieldInfoEventData }));
          break;
        }
        case 'error': {
          activeRunIdRef.current = null;
          const errorData = evt.data as ErrorEventData;
          const isRateLimit = (errorData.retry_after_seconds ?? 0) > 0;
          if (isRateLimit) {
            // Rate limit → render as regular assistant bubble, not error card
            const fallback = 'Please contact your administrator or try again in a few minutes.';
            updateAssistant((msg) => ({
              ...msg,
              content: `**Access Denied**\n\n${errorData.message || fallback}`,
              isStreaming: false,
              thinking: null,
            }));
            startRateLimitCountdown(errorData.retry_after_seconds!);
          } else {
            // All other SSE errors → keep as error card
            updateAssistant((msg) => ({ ...msg, error: errorData, isStreaming: false, thinking: null }));
          }
          if (errorData.messages_remaining != null) {
            setMessagesRemaining(errorData.messages_remaining);
          }
          break;
        }
        case 'metadata': {
          const meta = evt.data as MetadataEventData;
          updateAssistant((msg) => ({ ...msg, metadata: meta }));
          break;
        }
        case 'todo_update': {
          // Full-list replacement — do not merge.
          const update = evt.data as TodoUpdateEventData;
          setTodos(update.todos ?? []);
          break;
        }
        case 'token_refresh': {
          const refresh = evt.data as TokenRefreshEventData;
          if (refresh.accessToken) {
            const authState = useAuthStore.getState();
            if (authState.user && authState.sessionExpiry) {
              void authState.setAuth({
                token: refresh.accessToken,
                refreshToken: refresh.refreshToken ?? (authState.refreshToken ?? ''),
                expiresAt: authState.sessionExpiry,
                user: authState.user,
              });
            }
          }
          break;
        }
        case 'attachment': {
          const data = evt.data as AttachmentEventData;
          pendingAttachmentsRef.current = [
            ...pendingAttachmentsRef.current,
            { filename: data.filename, doc_type: data.doc_type },
          ];
          break;
        }
        case 'user_message': {
          const data = evt.data as UserMessageEventData;
          replayGroupRef.current = { bubbleId: null, messageId: null };
          replayToolCallBubbleIdsRef.current = {};
          replayBubbleMessageIdsRef.current = {};
          replayLastToolResultBubbleIdRef.current = null;
          const planAction = data.source === 'confirm_plan_button' ? 'confirmed' as const
            : data.source === 'cancel_plan_button' ? 'cancelled' as const
            : undefined;
          const attachments = pendingAttachmentsRef.current.length > 0
            ? pendingAttachmentsRef.current
            : undefined;
          pendingAttachmentsRef.current = [];
          setMessages((prev) => [...prev, {
            id: generateId(),
            role: 'user' as const,
            content: data.content,
            timestamp: new Date(),
            truncated: data.truncated,
            planAction,
            attachments,
          }]);
          break;
        }
        case 'assistant_message': {
          const data = evt.data as AssistantMessageEventData;
          const mid = data.message_id ?? null;
          const group = replayGroupRef.current;
          const stopped = data.content === 'Stopped.';
          const content = stopped ? '' : data.content;

          if (mid && group.messageId === mid && group.bubbleId) {
            const targetId = group.bubbleId;
            setMessages((prev) => prev.map((m) =>
              m.id === targetId ? { ...m, content, truncated: data.truncated || m.truncated, ...(stopped && { interrupted: true }) } : m,
            ));
          } else {
            setMessages((prev) => {
              const lastMsg = prev[prev.length - 1];
              if (lastMsg?.role === 'assistant' && !lastMsg.content && lastMsg.toolCalls?.length) {
                replayGroupRef.current = { bubbleId: lastMsg.id, messageId: mid };
                return prev.map((m) =>
                  m.id === lastMsg.id
                    ? { ...m, content, truncated: data.truncated || m.truncated, ...(stopped && { interrupted: true }) }
                    : m,
                );
              }
              const id = generateId();
              replayGroupRef.current = { bubbleId: id, messageId: mid };
              return [...prev, {
                id,
                role: 'assistant' as const,
                content,
                timestamp: new Date(),
                truncated: data.truncated,
                ...(stopped && { interrupted: true }),
              }];
            });
          }
          break;
        }
        case 'assistant_thinking': {
          const data = evt.data as AssistantThinkingEventData;
          const mid = data.message_id ?? null;
          const group = replayGroupRef.current;

          if (mid && group.messageId === mid && group.bubbleId) {
            const targetId = group.bubbleId;
            setMessages((prev) => prev.map((m) =>
              m.id === targetId
                ? {
                    ...m,
                    thinking: `${m.thinking ?? ''}${data.content}`,
                    truncated: data.truncated || m.truncated,
                  }
                : m,
            ));
          } else {
            const id = generateId();
            replayGroupRef.current = { bubbleId: id, messageId: mid };
            setMessages((prev) => [...prev, {
              id,
              role: 'assistant' as const,
              content: '',
              thinking: data.content,
              timestamp: new Date(),
              truncated: data.truncated,
            }]);
          }
          break;
        }
        case 'done': {
          const done = evt.data as DoneEventData;
          activeRunIdRef.current = null;
          conversationIdRef.current = done.conversation_id;
          setConversationId(done.conversation_id);
          requiresConfirmationRef.current = done.requires_confirmation;
          setRequiresConfirmation(done.requires_confirmation);
          setMessagesRemaining(done.messages_remaining);
          setConversationBusy(false);

          if (done.execution_mode) {
            setExecutionMode(done.execution_mode);
            executionModeRef.current = done.execution_mode;
          }

          if (done.tail_start_index !== undefined) {
            olderMessagesCursorRef.current = done.tail_start_index;
            setOlderMessagesCursor(done.tail_start_index);
          }
          if (done.total_message_count !== undefined) {
            setTotalMessageCount(done.total_message_count);
          }

          const wasCancelled = done.interrupt_type === 'cancelled';
          // Cancellation handshake handshake completed within the timeout —
          // clear the safety-valve force-abort timer and release the
          // double-press guard.
          if (wasCancelled) {
            if (cancelHandshakeTimerRef.current) {
              clearTimeout(cancelHandshakeTimerRef.current);
              cancelHandshakeTimerRef.current = null;
            }
            isCancellingRef.current = false;
            setIsCancelling(false);
          }
          updateAssistant((msg) => ({
            ...msg,
            content: (
              !options?.replay
              && done.reply
              && !done.requires_confirmation
              && !msg.content
            )
              ? done.reply
              : msg.content,
            isStreaming: false,
            status: null,
            thinking: wasCancelled ? null : msg.thinking,
            interrupted: wasCancelled ? true : msg.interrupted,
            requiresConfirmation: done.requires_confirmation,
          }));
          replayGroupRef.current = { bubbleId: null, messageId: null };
          break;
        }
      }
    },
    [startRateLimitCountdown],
  );

  // ── TanStack Query Mutation ───────────────────────────────

  /** Primary chat mutation — streams an SSE response from the orchestrator backend and routes each event to `handleEvent`. */
  const chatMutation = useMutation({
    mutationKey: ['orchestrator', 'chat'],
    mutationFn: async ({
      message,
      conversationId: convId,
      execMode,
      signal,
      onEvent,
      attachments,
    }: {
      message: string;
      conversationId: string | null;
      execMode: ExecutionMode;
      signal: AbortSignal;
      onEvent: (evt: SSEEvent) => void;
      attachments?: ChatAttachment[];
    }) => {
      const { token } = useAuthStore.getState();
      if (!token) throw new Error('Not authenticated');

      await orchestratorApi.streamChat(
        {
          message,
          conversationId: convId,
          accessToken: token,
          executionMode: execMode,
          attachments,
        },
        (raw) => {
          const typed = toSSEEvent(raw);
          if (typed) onEvent(typed);
        },
        signal,
      );
    },
    onSettled: () => {
      setIsStreaming(false);
    },
    onError: (error, variables) => {
      // Discard any orphaned attachment refs so they don't leak into the next turn.
      pendingAttachmentsRef.current = [];

      // User-initiated abort (Stop / Esc / TCP drop) surfaces here as a
      // DOMException with name "AbortError". Treat it as a graceful interrupt,
      // not a failure — `stopStreaming` already flipped `interrupted: true`,
      // so we just need to make sure no error card slips through.
      const isAbort =
        (typeof DOMException !== 'undefined' && error instanceof DOMException && error.name === 'AbortError')
        || (error instanceof Error && error.name === 'AbortError');
      if (isAbort) {
        setMessages((prev) =>
          prev.map((m) =>
            m.isStreaming
              ? { ...m, isStreaming: false, interrupted: true, status: null, thinking: null }
              : m,
          ),
        );
        return;
      }

      const isConflict = error instanceof OrchestratorHttpError && error.statusCode === 409;
      if (isConflict) {
        setConversationBusy(true);
        setMessages((prev) =>
          prev.map((m) =>
            m.isStreaming
              ? { ...m, isStreaming: false, content: error.message, thinking: null }
              : m,
          ),
        );
        return;
      }

      const isRateLimit = error instanceof OrchestratorHttpError && error.statusCode === 429;
      if (isRateLimit) {
        // Rate limit (429) → render as regular assistant bubble, not error card
        const fallback = 'Please contact your administrator or try again in a few minutes.';
        const content = `**Access Denied**\n\n${error.message || fallback}`;
        setMessages((prev) =>
          prev.map((m) =>
            m.isStreaming
              ? { ...m, isStreaming: false, content, thinking: null }
              : m,
          ),
        );
      } else {
        // All other errors → keep as error card
        const message = error instanceof Error ? error.message : 'Connection failed';
        setMessages((prev) =>
          prev.map((m) =>
            m.isStreaming
              ? { ...m, isStreaming: false, error: { message }, thinking: null }
              : m,
          ),
        );
      }
    },
  });

  // ── Send Message ─────────────────────────────────────────

  /**
   * Sends a user message and opens an SSE stream for the assistant reply.
   * Silently no-ops while rate-limited. Also tracks unclear confirmation
   * reprompt attempts so the UI can enforce the backend's max-3 limit.
   */
  const sendMessage = useCallback(
    (text: string, attachments?: ChatAttachment[]) => {
      // Block sends while the rate-limit countdown is active.
      if (rateLimitRetryAfter > 0) return;

      // Queue the message if a response is still streaming (FIFO).
      // Note: queued messages do NOT carry attachments — by the time the
      // queue drains the upload state has already been cleared. Attachments
      // are only meaningful on the *first* turn of a chat session anyway;
      // subsequent turns rely on the LangGraph checkpoint to retain the
      // document content. Users who want to attach to a queued message
      // should wait for the current turn to finish.
      if (isStreamingRef.current) {
        if (queuedMessagesRef.current.length >= MAX_QUEUED_MESSAGES) return;
        queuedMessagesRef.current = [...queuedMessagesRef.current, text];
        setQueuedMessages([...queuedMessagesRef.current]);
        return;
      }

      const userMsg: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: text,
        timestamp: new Date(),
        ...(attachments && attachments.length > 0
          ? { attachments: attachments.map((a) => ({ filename: a.filename, doc_type: docTypeFromFilename(a.filename) })) }
          : {}),
      };

      const assistantId = generateId();
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsStreaming(true);
      setConversationBusy(false);

      // Track unclear reprompt attempts client-side (backend enforces max 3)
      if (requiresConfirmationRef.current) {
        const lower = text.trim().toLowerCase();
        const isYes = YES_WORDS.includes(lower);
        const isNo = NO_WORDS.includes(lower);
        if (!isYes && !isNo) {
          unclearAttemptsRef.current += 1;
        } else {
          unclearAttemptsRef.current = 0;
        }
      }

      // Reset flags for the new response
      setRequiresConfirmation(false);
      requiresConfirmationRef.current = false;
      setHasDisambiguation(false);
      hasDisambiguationRef.current = false;

      const fullReplyRef = { current: '' };

      const updateAssistant: AssistantUpdater = (updater) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? updater(m) : m)),
        );
      };

      const abortController = new AbortController();
      cancelRef.current = abortController;

      chatMutation.mutate({
        message: text,
        conversationId: conversationIdRef.current,
        execMode: executionModeRef.current,
        signal: abortController.signal,
        onEvent: (evt) => handleEvent(evt, fullReplyRef, updateAssistant),
        attachments,
      });
    },
    [handleEvent, rateLimitRetryAfter, chatMutation],
  );

  // ---- Auto-drain queued messages when streaming ends ---------------------

  // Ref keeps a stable pointer so the drain effect doesn't re-run (and
  // cancel its own timeout) when `sendMessage` identity changes mid-render.
  const sendMessageRef = useRef(sendMessage);
  sendMessageRef.current = sendMessage;

  useEffect(() => {
    if (isStreaming) return;
    if (queuedMessagesRef.current.length === 0) return;
    const [next, ...rest] = queuedMessagesRef.current;
    queuedMessagesRef.current = rest;
    setQueuedMessages(rest);
    const t = setTimeout(() => sendMessageRef.current(next), 50);
    return () => clearTimeout(t);
  }, [isStreaming]);

  const clearQueue = useCallback(() => {
    queuedMessagesRef.current = [];
    setQueuedMessages([]);
  }, []);

  // ---- Stop streaming -----------------------------------------------------

  /**
   * Cancels the active SSE stream via a backend handshake.
   *
   * Unified flow for both copilot and orchestrate modes:
   *   1. Mark the streaming bubble as `interrupted` so transient indicators
   *      (`status`, `thinking`) clear immediately. UI feels responsive.
   *   2. POST `/chat/{conversation_id}/cancel` (idempotent on the backend).
   *      The backend's cancellation watcher cancels the in-flight LLM call,
   *      patches state (cancels queued steps, builds cancelled ToolMessages
   *      for any dangling AIMessage tool_calls), and emits a final
   *      `done(interrupt_type='cancelled')` event on the SSE stream.
   *   3. Wait up to `CANCEL_HANDSHAKE_TIMEOUT_MS` for `done` to arrive. The
   *      `done` handler in `handleEvent` clears the timer the moment it
   *      reads `interrupt_type='cancelled'`.
   *   4. On timeout, force-abort the local SSE connection. Should be rare.
   *
   * Why we no longer abort immediately in copilot mode: aborting the local
   * stream BEFORE the backend acknowledges means we miss the chance to
   * receive any cleanup events (cancelled ledger status, final todo_update)
   * AND it can leave the conversation in a half-baked state (AIMessage with
   * tool_calls but no matching ToolMessages, which makes the next message
   * 400 against OpenAI/Anthropic/Gemini).
   */
  const stopStreaming = useCallback(() => {
    if (isCancellingRef.current) return;
    if (!isStreamingRef.current && cancelHandshakeTimerRef.current === null) {
      // Nothing to cancel.
      return;
    }
    isCancellingRef.current = true;
    setIsCancelling(true);

    const convId = conversationIdRef.current;
    const runId = activeRunIdRef.current;

    // 1. Clear transient UI indicators on the streaming bubble.
    setMessages((prev) =>
      prev.map((m) =>
        m.isStreaming
          ? { ...m, interrupted: true, status: null, thinking: null }
          : m,
      ),
    );

    // 2. POST cancel with run_id — backend takes it from here.
    if (convId && runId) {
      (async () => {
        try {
          const { token } = useAuthStore.getState();
          if (!token) return;
          await orchestratorApi.cancelBatch(convId, token, runId);
        } catch (err) {
          console.warn('[orchestrator] cancel request failed:', err);
        }
      })();
    }

    // 3. Schedule the safety-valve force-abort. If `done(cancelled)` arrives
    //    first, the done handler in `handleEvent` clears this timer.
    if (cancelHandshakeTimerRef.current) {
      clearTimeout(cancelHandshakeTimerRef.current);
    }

    const forceAbort = () => {
      cancelHandshakeTimerRef.current = null;
      isCancellingRef.current = false;
      setIsCancelling(false);
      activeRunIdRef.current = null;
      console.warn(
        '[orchestrator] cancel handshake timed out — force-aborting local stream',
      );
      cancelRef.current?.abort();
      cancelRef.current = null;
      setMessages((prev) =>
        prev.map((m) =>
          m.isStreaming
            ? { ...m, isStreaming: false, interrupted: true, status: null, thinking: null }
            : m,
        ),
      );
      setIsStreaming(false);
    };

    // If we don't have both conversation_id and run_id (before run_started
    // arrived), fall back to immediate local abort.
    if (!convId || !runId) {
      forceAbort();
      return;
    }

    cancelHandshakeTimerRef.current = setTimeout(
      forceAbort,
      CANCEL_HANDSHAKE_TIMEOUT_MS,
    );
  }, []);

  // Cleanup on unmount — make sure we don't leave a force-abort timer firing
  // after the component is gone.
  useEffect(() => {
    return () => {
      if (cancelHandshakeTimerRef.current) {
        clearTimeout(cancelHandshakeTimerRef.current);
        cancelHandshakeTimerRef.current = null;
      }
    };
  }, []);

  // ── Orchestrate Plan Helpers ─────────────────────────────

  /**
   * Fire a plan action (confirm / cancel) without injecting a user message.
   * Creates an assistant bubble for the streaming response and routes all SSE
   * events through `handleEvent`.
   */
  // Bypasses useMutation intentionally — plan confirm/cancel needs direct
  // streaming to receive real-time SSE events for plan execution progress,
  // unlike simple CRUD mutations that return a single response.
  const firePlanAction = useCallback(
    async (flags: { confirmPlan?: boolean; cancelPlan?: boolean }) => {
      const convId = conversationIdRef.current;
      if (!convId || isStreaming) return;

      const hintId = generateId();
      const hintText = flags.confirmPlan
        ? 'User has confirmed the plan'
        : 'User has cancelled the plan';
      const hintAction: 'confirmed' | 'cancelled' = flags.confirmPlan
        ? 'confirmed'
        : 'cancelled';

      const assistantId = generateId();
      setMessages((prev) => [
        ...prev,
        {
          id: hintId,
          role: 'user' as const,
          content: hintText,
          timestamp: new Date(),
          planAction: hintAction,
        },
        {
          id: assistantId,
          role: 'assistant' as const,
          content: '',
          timestamp: new Date(),
          isStreaming: true,
        },
      ]);
      setIsStreaming(true);
      setRequiresConfirmation(false);
      requiresConfirmationRef.current = false;

      const fullReplyRef = { current: '' };
      const updateAssistant: AssistantUpdater = (updater) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? updater(m) : m)),
        );
      };

      const controller = new AbortController();
      cancelRef.current = controller;

      try {
        const { token } = useAuthStore.getState();
        if (!token) return;

        await orchestratorApi.streamChat(
          {
            message: hintText,
            conversationId: convId,
            accessToken: token,
            executionMode: executionModeRef.current,
            ...flags,
          },
          (raw) => {
            const typed = toSSEEvent(raw);
            if (typed) handleEvent(typed, fullReplyRef, updateAssistant);
          },
          controller.signal,
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Connection failed';
        updateAssistant((msg) => ({ ...msg, isStreaming: false, error: { message } }));
      } finally {
        setIsStreaming(false);
      }
    },
    [isStreaming, handleEvent],
  );

  const confirmPlan = useCallback(() => {
    firePlanAction({ confirmPlan: true });
  }, [firePlanAction]);

  const cancelPlan = useCallback(() => {
    firePlanAction({ cancelPlan: true });
  }, [firePlanAction]);

  // ── Clear Failed Steps ───────────────────────────────────

  /**
   * Sends a `removeFailedSteps` SSE request to strip errored plan steps from
   * the backend's todo list. Only listens for `todo_update` and `done` events.
   */
  const clearFailedSteps = useCallback(async () => {
    const convId = conversationIdRef.current;
    if (!convId) return;
    if (isClearingFailed) return;

    setIsClearingFailed(true);
    try {
      const { token } = useAuthStore.getState();
      if (!token) return;

      const controller = new AbortController();
      await orchestratorApi.streamChat(
        {
          message: 'Clear failed steps',
          conversationId: convId,
          accessToken: token,
          executionMode: 'orchestrate',
          removeFailedSteps: true,
        },
        (raw) => {
          const typed = toSSEEvent(raw);
          if (!typed) return;
          if (typed.event === 'todo_update') {
            const update = typed.data as TodoUpdateEventData;
            setTodos(update.todos ?? []);
          }
          if (typed.event === 'done') {
            const done = typed.data as DoneEventData;
            conversationIdRef.current = done.conversation_id;
            setConversationId(done.conversation_id);
          }
        },
        controller.signal,
      );
    } catch (err) {
      console.warn('[orchestrator] clear failed steps request failed:', err);
    } finally {
      setIsClearingFailed(false);
    }
  }, [isClearingFailed]);

  // ── Confirmation Helpers ─────────────────────────────────

  /** Confirms the pending action by sending "yes" and resetting the unclear-attempt counter. */
  const confirmAction = useCallback(() => {
    unclearAttemptsRef.current = 0;
    sendMessage('yes');
  }, [sendMessage]);

  /** Declines the pending action by sending "no" and resetting the unclear-attempt counter. */
  const declineAction = useCallback(() => {
    unclearAttemptsRef.current = 0;
    sendMessage('no');
  }, [sendMessage]);

  // ── Disambiguation ──────────────────────────────────────

  /** Resolves a disambiguation prompt by sending the selected location in the backend's expected format. */
  const selectDisambiguation = useCallback(
    (option: DisambiguationOption) => {
      sendMessage(`[LOCATION_SELECT] ${option.name} (${option.code})`);
    },
    [sendMessage],
  );

  // ── Lifecycle ────────────────────────────────────────────

  /** Fully resets the chat — aborts any in-flight stream, clears all messages, refs, and session state. */
  const resetConversation = useCallback(() => {
    cancelRef.current?.abort();
    cancelRef.current = null;
    if (cancelHandshakeTimerRef.current) {
      clearTimeout(cancelHandshakeTimerRef.current);
      cancelHandshakeTimerRef.current = null;
    }
    isCancellingRef.current = false;
    setIsCancelling(false);
    activeRunIdRef.current = null;
    conversationIdRef.current = null;
    requiresConfirmationRef.current = false;
    hasDisambiguationRef.current = false;
    unclearAttemptsRef.current = 0;
    pendingAttachmentsRef.current = [];
    replayGroupRef.current = { bubbleId: null, messageId: null };
    replayToolCallBubbleIdsRef.current = {};
    replayBubbleMessageIdsRef.current = {};
    replayLastToolResultBubbleIdRef.current = null;
    clearRateLimitTimer();
    queuedMessagesRef.current = [];
    setQueuedMessages([]);
    setMessages([]);
    setConversationId(null);
    setIsStreaming(false);
    setRequiresConfirmation(false);
    setHasDisambiguation(false);
    setMessagesRemaining(null);
    setConversationBusy(false);
    setTodos([]);
    olderMessagesCursorRef.current = null;
    setOlderMessagesCursor(null);
    setTotalMessageCount(null);
  }, [clearRateLimitTimer]);

  /**
   * Replays a conversation via SSE — resets local state, then streams replay
   * events through the same `handleEvent` reducer used for live chat. The
   * replay-only events (`user_message`, `assistant_message`, `assistant_thinking`)
   * push complete bubbles; shared events (tool_call, component, etc.) render
   * identically to live.
   */
  const replayConversation = useCallback(
    async (threadId: string) => {
      cancelRef.current?.abort();
      cancelRef.current = null;
      requiresConfirmationRef.current = false;
      hasDisambiguationRef.current = false;
      unclearAttemptsRef.current = 0;
      queuedMessagesRef.current = [];
      setQueuedMessages([]);
      setMessages([]);
      conversationIdRef.current = threadId;
      setConversationId(threadId);
      setIsStreaming(true);
      setRequiresConfirmation(false);
      setHasDisambiguation(false);
      setConversationBusy(false);
      setTodos([]);
      olderMessagesCursorRef.current = null;
      setOlderMessagesCursor(null);
      setTotalMessageCount(null);
      replayGroupRef.current = { bubbleId: null, messageId: null };
      replayToolCallBubbleIdsRef.current = {};
      replayBubbleMessageIdsRef.current = {};
      replayLastToolResultBubbleIdRef.current = null;
      pendingAttachmentsRef.current = [];

      const fullReplyRef = { current: '' };
      const controller = new AbortController();
      cancelRef.current = controller;

      const replayUpdater: AssistantUpdater = (updater) => {
        const targetId = replayGroupRef.current.bubbleId;
        if (!targetId) return;
        setMessages((prev) => prev.map((m) => (m.id === targetId ? updater(m) : m)));
      };
      const focusReplayBubble = (bubbleId: string) => {
        replayGroupRef.current = {
          bubbleId,
          messageId: replayBubbleMessageIdsRef.current[bubbleId] ?? null,
        };
      };
      const ensureReplayBubble = (messageId: string | null): string => {
        const group = replayGroupRef.current;
        const needNewBubble = messageId
          ? group.messageId !== messageId || !group.bubbleId
          : !group.bubbleId;
        if (!needNewBubble && group.bubbleId) return group.bubbleId;
        const id = generateId();
        replayGroupRef.current = { bubbleId: id, messageId };
        replayBubbleMessageIdsRef.current[id] = messageId;
        setMessages((prev) => [...prev, {
          id,
          role: 'assistant' as const,
          content: '',
          timestamp: new Date(),
        }]);
        return id;
      };

      try {
        const { token } = useAuthStore.getState();
        if (!token) throw new Error('Not authenticated');

        await orchestratorApi.replayConversation(
          threadId,
          token,
          (raw) => {
            const typed = toSSEEvent(raw);
            if (!typed) return;

            // Shared events with message_id need grouping during replay.
            // Ensure the correct bubble exists before the handler appends to it.
            if (typed.event === 'tool_call') {
              const data = typed.data as ToolCallEventData;
              const mid = data.message_id ?? null;
              const bubbleId = ensureReplayBubble(mid);
              replayBubbleMessageIdsRef.current[bubbleId] = mid;
              if (data.call_id) {
                replayToolCallBubbleIdsRef.current[data.call_id] = bubbleId;
              }
            } else if (typed.event === 'tool_result') {
              const data = typed.data as ToolResultEventData;
              const bubbleId = replayToolCallBubbleIdsRef.current[data.call_id];
              if (!bubbleId) return;
              focusReplayBubble(bubbleId);
              replayLastToolResultBubbleIdRef.current = bubbleId;
            } else if (typed.event === 'component') {
              const bubbleId = replayLastToolResultBubbleIdRef.current;
              if (bubbleId) {
                focusReplayBubble(bubbleId);
              } else {
                ensureReplayBubble(replayGroupRef.current.messageId);
              }
            }

            handleEvent(typed, fullReplyRef, replayUpdater, { replay: true });
          },
          controller.signal,
        );
      } catch (err) {
        const isAbort =
          (typeof DOMException !== 'undefined' && err instanceof DOMException && err.name === 'AbortError')
          || (err instanceof Error && err.name === 'AbortError');
        if (!isAbort) {
          const message = err instanceof Error ? err.message : 'Failed to load conversation';
          setMessages((prev) => [
            ...prev,
            { id: generateId(), role: 'assistant' as const, content: '', timestamp: new Date(), error: { message } },
          ]);
        }
      } finally {
        setMessages((prev) => prev.filter(hasVisibleReplayedAssistantSurface));
        setIsStreaming(false);
        replayGroupRef.current = { bubbleId: null, messageId: null };
        replayToolCallBubbleIdsRef.current = {};
        replayBubbleMessageIdsRef.current = {};
        replayLastToolResultBubbleIdRef.current = null;
      }
    },
    [handleEvent],
  );

  /**
   * Fetches older messages (scroll-up pagination) from the JSON endpoint
   * and prepends them to the current message list.
   */
  const fetchOlderMessages = useCallback(async () => {
    const convId = conversationIdRef.current;
    const cursor = olderMessagesCursorRef.current;
    if (!convId || cursor === null || isLoadingOlder) return;

    setIsLoadingOlder(true);
    setPaginationError(null);
    try {
      const { token } = useAuthStore.getState();
      if (!token) return;

      const res = await orchestratorApi.fetchOlderMessages(convId, token, cursor);

      const olderMessages = convertHistoryEntries(res.messages);
      if (olderMessages.length > 0) {
        setMessages((prev) => [...olderMessages, ...prev]);
      }

      olderMessagesCursorRef.current = res.next_before;
      setOlderMessagesCursor(res.next_before);
    } catch (err) {
      console.warn('[orchestrator] failed to fetch older messages:', err);
      setPaginationError(err instanceof Error ? err.message : 'Failed to load older messages');
    } finally {
      setIsLoadingOlder(false);
    }
  }, [isLoadingOlder]);

  /** Hydrates the chat with previously saved messages and thread ID, resetting all transient state. */
  const loadChat = useCallback((chatMessages: ChatMessage[], threadId?: string | null) => {
    cancelRef.current?.abort();
    cancelRef.current = null;
    if (cancelHandshakeTimerRef.current) {
      clearTimeout(cancelHandshakeTimerRef.current);
      cancelHandshakeTimerRef.current = null;
    }
    isCancellingRef.current = false;
    setIsCancelling(false);
    activeRunIdRef.current = null;
    requiresConfirmationRef.current = false;
    hasDisambiguationRef.current = false;
    unclearAttemptsRef.current = 0;
    pendingAttachmentsRef.current = [];
    replayGroupRef.current = { bubbleId: null, messageId: null };
    replayToolCallBubbleIdsRef.current = {};
    replayBubbleMessageIdsRef.current = {};
    replayLastToolResultBubbleIdRef.current = null;
    clearRateLimitTimer();
    queuedMessagesRef.current = [];
    setQueuedMessages([]);
    setMessages(chatMessages);
    const nextId = threadId ?? null;
    conversationIdRef.current = nextId;
    setConversationId(nextId);
    setIsStreaming(false);
    setRequiresConfirmation(false);
    setHasDisambiguation(false);
    setConversationBusy(false);
    setTodos([]);
    olderMessagesCursorRef.current = null;
    setOlderMessagesCursor(null);
    setTotalMessageCount(null);
  }, [clearRateLimitTimer]);

  // ── Public API ───────────────────────────────────────────

  return {
    messages,
    conversationId,
    isStreaming,
    requiresConfirmation,
    hasDisambiguation,
    messagesRemaining,
    rateLimitRetryAfter,
    conversationBusy,
    executionMode,
    setExecutionMode,
    todos,
    queuedMessages,
    clearQueue,
    sendMessage,
    stopStreaming,
    isCancelling,
    confirmAction,
    declineAction,
    confirmPlan,
    cancelPlan,
    clearFailedSteps,
    isClearingFailed,
    selectDisambiguation,
    resetConversation,
    replayConversation,
    loadChat,
    hasOlderMessages: olderMessagesCursor !== null,
    isLoadingOlder,
    paginationError,
    totalMessageCount,
    fetchOlderMessages,
  };
}
