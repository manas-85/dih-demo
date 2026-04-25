'use client';

import { useState, useRef, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/stores/auth-store';
import { orchestratorApi, OrchestratorHttpError } from '@/app/api/orchestrator';
import type { OrchestratorSSEEvent } from '@/app/api/orchestrator';
import type {
  ChatMessage,
  ChatMode,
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
  StatusEventData,
  TableEventData,
  TodoItem,
  TodoUpdateEventData,
  ToolCallEventData,
  ToolResultEventData,
  TokenRefreshEventData,
} from '../types/orchestrator';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/** 5 minutes in milliseconds — confirmation expiry window per contract. */
const CONFIRMATION_TTL_MS = 5 * 60 * 1000;

/**
 * Cast a raw OrchestratorSSEEvent (event: string, data: unknown) to the
 * typed SSEEvent discriminated union. Unknown event names are dropped.
 */
function toSSEEvent(raw: OrchestratorSSEEvent): SSEEvent | null {
  const knownEvents = [
    'token', 'thinking', 'tool_call', 'tool_result', 'status',
    'confirmation', 'disambiguation', 'progress', 'result_card',
    'table_data', 'form_data', 'field_info', 'error', 'token_refresh',
    'metadata', 'todo_update', 'done',
  ];
  if (!knownEvents.includes(raw.event)) return null;
  return raw as unknown as SSEEvent;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseOrchestratorChatOptions {
  initialMode?: ChatMode;
  /** Initial execution mode — defaults to 'copilot'. */
  initialExecutionMode?: ExecutionMode;
  /** Seed an assistant greeting that appears immediately on mount. */
  initialAssistantMessage?: string;
  /** Called when a tool_result SSE event arrives. */
  onToolResult?: (toolName: string, content: string) => void;
}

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
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);
  const [hasDisambiguation, setHasDisambiguation] = useState(false);
  const [messagesRemaining, setMessagesRemaining] = useState<number | null>(null);

  /** Chat mode — "chat" (default) or "wizard". */
  const [mode, setMode] = useState<ChatMode>(options?.initialMode ?? 'chat');

  /** Execution mode — "copilot" (default) or "orchestrate". */
  const [executionMode, setExecutionMode] = useState<ExecutionMode>(
    options?.initialExecutionMode ?? 'copilot',
  );

  /** Canonical orchestrate todo list — backend replaces wholesale on each todo_update. */
  const [todos, setTodos] = useState<TodoItem[]>([]);

  /** Rate limit — seconds until retry is allowed. 0 = not limited. */
  const [rateLimitRetryAfter, setRateLimitRetryAfter] = useState(0);

  /** Conversation busy flag — another tab has this conversation locked. */
  const [conversationBusy, setConversationBusy] = useState(false);

  /** Track unclear confirmation attempts (max 3 per contract). */
  const unclearAttemptsRef = useRef(0);

  const conversationIdRef = useRef<string | null>(null);
  const requiresConfirmationRef = useRef(false);
  const hasDisambiguationRef = useRef(false);
  const cancelRef = useRef<AbortController | null>(null);
  const executionModeRef = useRef<ExecutionMode>(options?.initialExecutionMode ?? 'copilot');
  executionModeRef.current = executionMode;
  const onToolResultRef = useRef(options?.onToolResult);
  onToolResultRef.current = options?.onToolResult;

  // ---- Rate-limit countdown timer ----------------------------------------

  const startRateLimitCountdown = useCallback((seconds: number) => {
    setRateLimitRetryAfter(seconds);
    let remaining = seconds;
    const timer = setInterval(() => {
      remaining -= 1;
      setRateLimitRetryAfter(remaining);
      if (remaining <= 0) clearInterval(timer);
    }, 1000);
  }, []);

  // ---- Shared event handler -----------------------------------------------

  type AssistantUpdater = (updater: (msg: ChatMessage) => ChatMessage) => void;

  const handleEvent = useCallback(
    (
      evt: SSEEvent,
      fullReplyRef: { current: string },
      updateAssistant: AssistantUpdater,
    ) => {
      if (evt.event === 'token') {
        console.debug('[SSE] token chunk:', evt.data.content);
      } else {
        console.log(`[SSE] ${evt.event}`, evt.data);
      }

      switch (evt.event) {
        case 'token': {
          fullReplyRef.current += evt.data.content;
          const snapshot = fullReplyRef.current;
          updateAssistant((msg) => ({ ...msg, content: snapshot }));
          break;
        }
        case 'thinking': {
          updateAssistant((msg) => ({ ...msg, thinking: evt.data.content }));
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
          // Detect result shape by tool name and populate the matching rich component.
          // No extra SSE events needed — the raw tool_result content IS the data.
          try {
            const parsed = JSON.parse(tr.content);
            if (parsed && typeof parsed === 'object') {
              if (Array.isArray(parsed.tickets) && parsed.total_count != null) {
                // Ticket list result → ResultCard (uses raw API field names)
                updateAssistant((msg) => ({
                  ...msg,
                  resultCard: {
                    label: tr.name,
                    total: parsed.total_count,
                    tickets: parsed.tickets,
                  },
                }));
              } else if (Array.isArray(parsed.assets) && parsed.total_count != null) {
                const cols = parsed.assets.length
                  ? Object.keys(parsed.assets[0]).map((k) => ({ key: k, label: k.replace(/_/g, ' ') }))
                  : [];
                updateAssistant((msg) => ({
                  ...msg,
                  tableData: [
                    ...(msg.tableData || []),
                    { title: tr.name, columns: cols, rows: parsed.assets, totalCount: parsed.total_count },
                  ],
                }));
              } else if (Array.isArray(parsed.locations) && parsed.total_count != null) {
                const cols = parsed.locations.length
                  ? Object.keys(parsed.locations[0]).map((k) => ({ key: k, label: k.replace(/_/g, ' ') }))
                  : [];
                updateAssistant((msg) => ({
                  ...msg,
                  tableData: [
                    ...(msg.tableData || []),
                    { title: tr.name, columns: cols, rows: parsed.locations, totalCount: parsed.total_count },
                  ],
                }));
              }
            }
          } catch {
            // content is not JSON — no rich component to render
          }
          break;
        }
        case 'status': {
          updateAssistant((msg) => ({ ...msg, status: evt.data as StatusEventData }));
          break;
        }
        case 'confirmation': {
          const expiresAt = Date.now() + CONFIRMATION_TTL_MS;
          unclearAttemptsRef.current = 0;
          updateAssistant((msg) => ({
            ...msg,
            confirmation: evt.data as ConfirmationEventData,
            confirmationExpiresAt: expiresAt,
          }));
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
        case 'table_data': {
          const table = evt.data as TableEventData;
          updateAssistant((msg) => ({
            ...msg,
            tableData: [...(msg.tableData || []), table],
          }));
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
        case 'done': {
          const done = evt.data as DoneEventData;
          conversationIdRef.current = done.conversation_id;
          setConversationId(done.conversation_id);
          requiresConfirmationRef.current = done.requires_confirmation;
          setRequiresConfirmation(done.requires_confirmation);
          setMessagesRemaining(done.messages_remaining);
          setConversationBusy(false);
          updateAssistant((msg) => ({
            ...msg,
            content: done.reply && !done.requires_confirmation ? done.reply : msg.content,
            isStreaming: false,
            status: null,
            requiresConfirmation: done.requires_confirmation,
          }));
          break;
        }
      }
    },
    [startRateLimitCountdown],
  );

  // ---- TanStack Query mutation --------------------------------------------

  const chatMutation = useMutation({
    mutationKey: ['orchestrator', 'chat'],
    mutationFn: async ({
      message,
      conversationId: convId,
      chatMode,
      execMode,
      confirmPlan,
      cancelPlan,
      signal,
      onEvent,
    }: {
      message: string;
      conversationId: string | null;
      chatMode: ChatMode;
      execMode: ExecutionMode;
      confirmPlan?: boolean;
      cancelPlan?: boolean;
      signal: AbortSignal;
      onEvent: (evt: SSEEvent) => void;
    }) => {
      const { token, getRefreshToken } = useAuthStore.getState();
      if (!token) throw new Error('Not authenticated');
      const refreshToken = await getRefreshToken();

      await orchestratorApi.streamChat(
        {
          message,
          conversationId: convId,
          accessToken: token,
          refreshToken,
          mode: chatMode,
          executionMode: execMode,
          confirmPlan,
          cancelPlan,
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

  // ---- Send message -------------------------------------------------------

  const sendMessage = useCallback(
    (
      text: string,
      opts?: { confirmPlan?: boolean; cancelPlan?: boolean },
    ) => {
      if (rateLimitRetryAfter > 0) return;

      const userMsg: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: text,
        timestamp: new Date(),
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
        const YES_WORDS = ['yes', 'y', 'confirm', 'ok', 'sure', 'go ahead', 'proceed', 'do it'];
        const NO_WORDS = ['no', 'n', 'cancel', 'decline', 'stop', 'nevermind', 'never mind'];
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
        chatMode: mode,
        execMode: executionModeRef.current,
        confirmPlan: opts?.confirmPlan,
        cancelPlan: opts?.cancelPlan,
        signal: abortController.signal,
        onEvent: (evt) => handleEvent(evt, fullReplyRef, updateAssistant),
      });
    },
    [handleEvent, rateLimitRetryAfter, chatMutation, mode],
  );

  // ---- Stop streaming -----------------------------------------------------

  const stopStreaming = useCallback(() => {
    const convId = conversationIdRef.current;
    const isOrchestrate = executionModeRef.current === 'orchestrate';

    // Fire the backend cancel for any active conversation, regardless of
    // mode. In orchestrate mode this stops the batch gracefully (in-flight
    // step completes, remaining steps flip to `cancelled`, summary arrives).
    // In copilot mode it tells the backend the user no longer wants the
    // current tool call to land if it hasn't already.
    if (convId) {
      (async () => {
        try {
          const { token, getRefreshToken } = useAuthStore.getState();
          if (!token) return;
          const refreshToken = await getRefreshToken();
          await orchestratorApi.cancelBatch(convId, token, refreshToken);
        } catch (err) {
          console.warn('[orchestrator] cancel request failed:', err);
        }
      })();
    }

    // Orchestrate keeps the SSE stream open so the frontend still receives
    // the final `todo_update` + summary after the backend cancels. In
    // copilot mode (or when there's no conversation yet) we abort the local
    // SSE stream so the spinner stops immediately.
    if (!isOrchestrate || !convId) {
      cancelRef.current?.abort();
      cancelRef.current = null;
      setMessages((prev) =>
        prev.map((m) =>
          m.isStreaming ? { ...m, isStreaming: false } : m,
        ),
      );
      setIsStreaming(false);
    }
  }, []);

  // ---- Orchestrate plan helpers ------------------------------------------

  /** Confirm & run a queued orchestrate plan (button fast-path). */
  const confirmPlan = useCallback(() => {
    sendMessage('Confirm plan', { confirmPlan: true });
  }, [sendMessage]);

  /** Discard a queued orchestrate plan before execution (button fast-path). */
  const cancelPlan = useCallback(() => {
    sendMessage('Cancel plan', { cancelPlan: true });
  }, [sendMessage]);

  // ---- Confirmation helpers -----------------------------------------------

  const confirmAction = useCallback(() => {
    unclearAttemptsRef.current = 0;
    sendMessage('yes');
  }, [sendMessage]);

  const declineAction = useCallback(() => {
    unclearAttemptsRef.current = 0;
    sendMessage('no');
  }, [sendMessage]);

  // ---- Disambiguation selection -------------------------------------------

  const selectDisambiguation = useCallback(
    (option: DisambiguationOption) => {
      sendMessage(`[LOCATION_SELECT] ${option.name} (${option.code})`);
    },
    [sendMessage],
  );

  // ---- Reset --------------------------------------------------------------

  const resetConversation = useCallback(() => {
    cancelRef.current?.abort();
    cancelRef.current = null;
    conversationIdRef.current = null;
    requiresConfirmationRef.current = false;
    hasDisambiguationRef.current = false;
    unclearAttemptsRef.current = 0;
    setMessages([]);
    setConversationId(null);
    setIsStreaming(false);
    setRequiresConfirmation(false);
    setHasDisambiguation(false);
    setMessagesRemaining(null);
    setConversationBusy(false);
    setTodos([]);
  }, []);

  // ---- Load a saved chat --------------------------------------------------

  const loadChat = useCallback((chatMessages: ChatMessage[], threadId?: string | null) => {
    cancelRef.current?.abort();
    cancelRef.current = null;
    requiresConfirmationRef.current = false;
    hasDisambiguationRef.current = false;
    unclearAttemptsRef.current = 0;
    setMessages(chatMessages);
    const nextId = threadId ?? null;
    conversationIdRef.current = nextId;
    setConversationId(nextId);
    setIsStreaming(false);
    setRequiresConfirmation(false);
    setHasDisambiguation(false);
    setConversationBusy(false);
    setTodos([]);
  }, []);

  return {
    messages,
    conversationId,
    isStreaming,
    requiresConfirmation,
    hasDisambiguation,
    messagesRemaining,
    rateLimitRetryAfter,
    conversationBusy,
    mode,
    setMode,
    executionMode,
    setExecutionMode,
    todos,
    sendMessage,
    stopStreaming,
    confirmAction,
    declineAction,
    confirmPlan,
    cancelPlan,
    selectDisambiguation,
    resetConversation,
    loadChat,
  };
}
