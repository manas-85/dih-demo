'use client';

import type { Dispatch, RefObject, SetStateAction } from 'react';
import { useState, useRef, useCallback, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useDomainConfig } from '../domains/context';
import { orchestratorApi, OrchestratorHttpError } from '@/app/api/orchestrator';
import type {
  ChatMessage,
  ChatMessageAttachment,
  DisambiguationOption,
  ExecutionMode,
  ResultCardEventData,
  RunStartedEventData,
  SSEEvent,
  TodoItem,
  ToolCallEventData,
  ToolResultEventData,
} from '../types/orchestrator';
import {
  toSSEEvent,
  generateId,
  docTypeFromFilename,
  appendTokenToBlocks,
  appendComponentToBlocks,
  hasVisibleReplayedAssistantSurface,
  planActionFromSource,
  buildAttachmentList,
  CONFIRMATION_TTL_MS,
  ASSISTANT_ROLE,
  USER_ROLE,
  YES_WORDS,
  NO_WORDS,
} from '../utils/sse-helpers';
import { convertHistoryEntries } from '../utils/message-grouper';
import { useRateLimitCountdown } from './use-rate-limit-countdown';
import { useMessageQueue } from './use-message-queue';
import { useCancelHandshake } from './use-cancel-handshake';
import {
  RATE_LIMIT_FALLBACK_MESSAGE,
  CONNECTION_FAILED_MESSAGE,
  FAILED_LOAD_CONVERSATION_MESSAGE,
  FAILED_LOAD_OLDER_MESSAGES,
  CLEAR_FAILED_STEPS_MESSAGE,
  STOPPED_CONTENT_MARKER,
} from '../constants';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function useRefState<T>(initialValue: T): [T, Dispatch<SetStateAction<T>>, RefObject<T>] {
  const [state, setState] = useState(initialValue);
  const ref = useRef(state);
  ref.current = state;
  return [state, setState, ref];
}

type AssistantUpdater = (updater: (msg: ChatMessage) => ChatMessage) => void;

/** Creates a scoped updater that targets a single assistant bubble by id. */
function makeAssistantUpdater(
  assistantId: string,
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>,
): AssistantUpdater {
  return (updater) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === assistantId ? updater(m) : m)),
    );
  };
}

// ---------------------------------------------------------------------------
// Replay grouping refs — encapsulated as a single object
// ---------------------------------------------------------------------------

interface ReplayGroupRefs {
  group: RefObject<{ bubbleId: string | null; messageId: string | null }>;
  toolCallBubbleIds: RefObject<Record<string, string>>;
  bubbleMessageIds: RefObject<Record<string, string | null>>;
  lastToolResultBubbleId: RefObject<string | null>;
  pendingAttachments: RefObject<ChatMessageAttachment[]>;
}

function useReplayGroupRefs(): ReplayGroupRefs {
  return {
    group: useRef({ bubbleId: null, messageId: null }),
    toolCallBubbleIds: useRef({}),
    bubbleMessageIds: useRef({}),
    lastToolResultBubbleId: useRef(null),
    pendingAttachments: useRef([]),
  };
}

function resetReplayRefs(refs: ReplayGroupRefs): void {
  refs.group.current = { bubbleId: null, messageId: null };
  refs.toolCallBubbleIds.current = {};
  refs.bubbleMessageIds.current = {};
  refs.lastToolResultBubbleId.current = null;
  refs.pendingAttachments.current = [];
}

// ---------------------------------------------------------------------------
// Shared reset — eliminates duplication across reset/load/replay
// ---------------------------------------------------------------------------

interface TransientState {
  conversationIdRef: RefObject<string | null>;
  activeRunIdRef: RefObject<string | null>;
  requiresConfirmationRef: RefObject<boolean>;
  hasDisambiguationRef: RefObject<boolean>;
  isPlanPausedRef: RefObject<boolean>;
  unclearAttemptsRef: RefObject<number>;
  olderMessagesCursorRef: RefObject<number | null>;
  isLoadingOlderRef: RefObject<boolean>;
  replayRefs: ReplayGroupRefs;
}

interface TransientSetters {
  setConversationId: Dispatch<SetStateAction<string | null>>;
  setIsStreaming: Dispatch<SetStateAction<boolean>>;
  setRequiresConfirmation: Dispatch<SetStateAction<boolean>>;
  setHasDisambiguation: Dispatch<SetStateAction<boolean>>;
  setMessagesRemaining: Dispatch<SetStateAction<number | null>>;
  setConversationBusy: Dispatch<SetStateAction<boolean>>;
  setTodos: Dispatch<SetStateAction<TodoItem[]>>;
  setIsPlanPaused: Dispatch<SetStateAction<boolean>>;
  setOlderMessagesCursor: Dispatch<SetStateAction<number | null>>;
  setTotalMessageCount: Dispatch<SetStateAction<number | null>>;
}

function resetTransientState(
  state: TransientState,
  setters: TransientSetters,
  clearRateLimitTimer: () => void,
  clearQueue: () => void,
  clearCancelState: () => void,
  cancelRef: RefObject<AbortController | null>,
): void {
  cancelRef.current?.abort();
  cancelRef.current = null;
  clearCancelState();
  state.conversationIdRef.current = null;
  state.activeRunIdRef.current = null;
  state.requiresConfirmationRef.current = false;
  state.hasDisambiguationRef.current = false;
  state.isPlanPausedRef.current = false;
  state.unclearAttemptsRef.current = 0;
  state.olderMessagesCursorRef.current = null;
  state.isLoadingOlderRef.current = false;
  resetReplayRefs(state.replayRefs);
  clearRateLimitTimer();
  clearQueue();
  setters.setConversationId(null);
  setters.setIsStreaming(false);
  setters.setRequiresConfirmation(false);
  setters.setHasDisambiguation(false);
  setters.setMessagesRemaining(null);
  setters.setConversationBusy(false);
  setters.setTodos([]);
  setters.setIsPlanPaused(false);
  setters.setOlderMessagesCursor(null);
  setters.setTotalMessageCount(null);
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseOrchestratorChatOptions {
  initialExecutionMode?: ExecutionMode;
  initialAssistantMessage?: string;
  onToolResult?: (toolName: string, content: string) => void;
}

export function useOrchestratorChat(options?: UseOrchestratorChatOptions) {
  const { disambiguation: disambigConfig } = useDomainConfig();
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (options?.initialAssistantMessage) {
      return [{
        id: generateId(),
        role: ASSISTANT_ROLE,
        content: options.initialAssistantMessage,
        timestamp: new Date(),
      }];
    }
    return [];
  });

  // ── Core state ──────────────────────────────────────────
  const [conversationId, setConversationId, conversationIdRef] = useRefState<string | null>(null);
  const [isStreaming, setIsStreaming, isStreamingRef] = useRefState(false);
  const [requiresConfirmation, setRequiresConfirmation, requiresConfirmationRef] = useRefState(false);
  const [hasDisambiguation, setHasDisambiguation, hasDisambiguationRef] = useRefState(false);
  const [messagesRemaining, setMessagesRemaining] = useState<number | null>(null);
  const [executionMode, setExecutionMode] = useState<ExecutionMode>(
    options?.initialExecutionMode ?? 'orchestrate',
  );
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [isPlanPaused, setIsPlanPaused] = useState(false);
  const isPlanPausedRef = useRef(false);
  const [conversationBusy, setConversationBusy] = useState(false);
  const [isClearingFailed, setIsClearingFailed] = useState(false);
  const isClearingFailedRef = useRef(false);

  // ── Pagination state ────────────────────────────────────
  const [olderMessagesCursor, setOlderMessagesCursor] = useState<number | null>(null);
  const olderMessagesCursorRef = useRef<number | null>(null);
  const [totalMessageCount, setTotalMessageCount] = useState<number | null>(null);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const isLoadingOlderRef = useRef(false);
  const [paginationError, setPaginationError] = useState<string | null>(null);

  // ── Refs ────────────────────────────────────────────────
  const tokenRafRef = useRef(0);
  const activeRunIdRef = useRef<string | null>(null);
  const executionModeRef = useRef<ExecutionMode>(options?.initialExecutionMode ?? 'orchestrate');
  executionModeRef.current = executionMode;
  const unclearAttemptsRef = useRef(0);
  const onToolResultRef = useRef(options?.onToolResult);
  onToolResultRef.current = options?.onToolResult;
  const replayRefs = useReplayGroupRefs();

  // ── Composed hooks ──────────────────────────────────────
  const {
    rateLimitRetryAfter,
    startRateLimitCountdown,
    clearRateLimitTimer,
  } = useRateLimitCountdown();

  const onInterruptBubble = useCallback(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.isStreaming
          ? { ...m, interrupted: true, status: null, thinking: null }
          : m,
      ),
    );
  }, []);

  const onForceAbort = useCallback(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.isStreaming
          ? { ...m, isStreaming: false, interrupted: true, status: null, thinking: null }
          : m,
      ),
    );
  }, []);

  const {
    isCancelling,
    cancelRef,
    stopStreaming,
    clearCancelState,
    onDoneCancelled,
  } = useCancelHandshake(
    conversationIdRef,
    isStreamingRef,
    setIsStreaming,
    onInterruptBubble,
    onForceAbort,
    activeRunIdRef,
  );

  // ── Confirmation expiry recalculation on tab focus ──────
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

  // ── Shared SSE event handler ────────────────────────────

  const handleEvent = useCallback(
    (
      evt: SSEEvent,
      fullReplyRef: { current: string },
      updateAssistant: AssistantUpdater,
      opts?: { replay?: boolean },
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
          if (!tokenRafRef.current) {
            tokenRafRef.current = requestAnimationFrame(() => {
              const snapshot = fullReplyRef.current;
              tokenRafRef.current = 0;
              updateAssistant((msg) => ({
                ...msg,
                content: snapshot,
                blocks: appendTokenToBlocks(msg.blocks, snapshot.slice(msg.content?.length ?? 0)),
              }));
            });
          }
          break;
        }
        case 'component': {
          updateAssistant((msg) => ({
            ...msg,
            blocks: appendComponentToBlocks(msg.blocks, evt.data),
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
          updateAssistant((msg) => ({
            ...msg,
            toolCalls: [...(msg.toolCalls || []), evt.data],
          }));
          break;
        }
        case 'tool_result': {
          updateAssistant((msg) => ({
            ...msg,
            toolResults: [...(msg.toolResults || []), evt.data],
          }));
          onToolResultRef.current?.(evt.data.name, evt.data.content);
          break;
        }
        case 'status': {
          updateAssistant((msg) => ({ ...msg, status: evt.data }));
          break;
        }
        case 'confirmation': {
          const ttlMs = evt.data.expires_in_seconds !== undefined
            ? evt.data.expires_in_seconds * 1000
            : CONFIRMATION_TTL_MS;
          const receivedAt = Date.now();
          const expiresAt = receivedAt + ttlMs;
          unclearAttemptsRef.current = 0;
          updateAssistant((msg) => ({
            ...msg,
            confirmation: evt.data,
            confirmationExpiresAt: expiresAt,
            confirmationReceivedAt: receivedAt,
            confirmationTtlMs: ttlMs,
          }));
          break;
        }
        case 'disambiguation': {
          hasDisambiguationRef.current = true;
          setHasDisambiguation(true);
          updateAssistant((msg) => ({ ...msg, disambiguation: evt.data }));
          break;
        }
        case 'progress': {
          updateAssistant((msg) => ({ ...msg, progress: evt.data }));
          break;
        }
        case 'result_card': {
          const d = evt.data;
          // Backend compat: older builds send `tickets` instead of `entities`.
          const raw = d as unknown as Record<string, unknown>;
          const entities = d.entities?.length
            ? d.entities
            : (raw.tickets as ResultCardEventData['entities'] | undefined) ?? [];
          updateAssistant((msg) => ({
            ...msg,
            resultCard: { label: d.label, total: d.total, entities },
          }));
          break;
        }
        case 'form_data': {
          updateAssistant((msg) => ({ ...msg, formData: evt.data }));
          break;
        }
        case 'field_info': {
          updateAssistant((msg) => ({ ...msg, fieldInfo: evt.data }));
          break;
        }
        case 'error': {
          activeRunIdRef.current = null;
          const errorData = evt.data;
          const isRateLimit = (errorData.retry_after_seconds ?? 0) > 0;
          if (isRateLimit) {
            const fallback = RATE_LIMIT_FALLBACK_MESSAGE;
            updateAssistant((msg) => ({
              ...msg,
              content: `**Access Denied**\n\n${errorData.message || fallback}`,
              isStreaming: false,
              thinking: null,
            }));
            startRateLimitCountdown(errorData.retry_after_seconds!);
          } else {
            updateAssistant((msg) => ({ ...msg, error: errorData, isStreaming: false, thinking: null }));
          }
          if (errorData.messages_remaining != null) {
            setMessagesRemaining(errorData.messages_remaining);
          }
          break;
        }
        case 'metadata': {
          updateAssistant((msg) => ({ ...msg, metadata: evt.data }));
          break;
        }
        case 'todo_update': {
          setTodos(evt.data.todos ?? []);
          break;
        }
        case 'token_refresh': {
          if (evt.data.accessToken) {
            const authState = useAuthStore.getState();
            if (authState.user && authState.sessionExpiry) {
              void authState.setAuth({
                token: evt.data.accessToken,
                refreshToken: evt.data.refreshToken ?? (authState.refreshToken ?? ''),
                expiresAt: authState.sessionExpiry,
                user: authState.user,
              });
            }
          }
          break;
        }
        case 'attachment': {
          replayRefs.pendingAttachments.current = [
            ...replayRefs.pendingAttachments.current,
            { filename: evt.data.filename, doc_type: evt.data.doc_type },
          ];
          break;
        }
        case 'user_message': {
          resetReplayRefs(replayRefs);
          const planAction = planActionFromSource(evt.data.source);
          let attachments = buildAttachmentList(replayRefs.pendingAttachments.current);
          replayRefs.pendingAttachments.current = [];
          if (!attachments && evt.data.document_filename) {
            attachments = [{
              filename: evt.data.document_filename,
              doc_type: docTypeFromFilename(evt.data.document_filename),
            }];
          }
          setMessages((prev) => [...prev, {
            id: generateId(),
            role: USER_ROLE,
            content: evt.data.content,
            timestamp: new Date(),
            truncated: evt.data.truncated,
            planAction,
            attachments,
          }]);
          break;
        }
        case 'assistant_message': {
          const mid = evt.data.message_id ?? null;
          const group = replayRefs.group.current;
          const stopped = evt.data.content === STOPPED_CONTENT_MARKER;
          const content = stopped ? '' : evt.data.content;

          if (mid && group.messageId === mid && group.bubbleId) {
            const targetId = group.bubbleId;
            setMessages((prev) => prev.map((m) =>
              m.id === targetId ? { ...m, content, truncated: evt.data.truncated || m.truncated, ...(stopped && { interrupted: true }) } : m,
            ));
          } else {
            setMessages((prev) => {
              const lastMsg = prev[prev.length - 1];
              if (lastMsg?.role === 'assistant' && !lastMsg.content && lastMsg.toolCalls?.length) {
                replayRefs.group.current = { bubbleId: lastMsg.id, messageId: mid };
                return prev.map((m) =>
                  m.id === lastMsg.id
                    ? { ...m, content, truncated: evt.data.truncated || m.truncated, ...(stopped && { interrupted: true }) }
                    : m,
                );
              }
              const id = generateId();
              replayRefs.group.current = { bubbleId: id, messageId: mid };
              return [...prev, {
                id,
                role: 'assistant' as const,
                content,
                timestamp: new Date(),
                truncated: evt.data.truncated,
                ...(stopped && { interrupted: true }),
              }];
            });
          }
          break;
        }
        case 'assistant_thinking': {
          const mid = evt.data.message_id ?? null;
          const group = replayRefs.group.current;

          if (mid && group.messageId === mid && group.bubbleId) {
            const targetId = group.bubbleId;
            setMessages((prev) => prev.map((m) =>
              m.id === targetId
                ? {
                    ...m,
                    thinking: `${m.thinking ?? ''}${evt.data.content}`,
                    truncated: evt.data.truncated || m.truncated,
                  }
                : m,
            ));
          } else {
            const id = generateId();
            replayRefs.group.current = { bubbleId: id, messageId: mid };
            setMessages((prev) => [...prev, {
              id,
              role: ASSISTANT_ROLE,
              content: '',
              thinking: evt.data.content,
              timestamp: new Date(),
              truncated: evt.data.truncated,
            }]);
          }
          break;
        }
        case 'done': {
          if (tokenRafRef.current) {
            cancelAnimationFrame(tokenRafRef.current);
            tokenRafRef.current = 0;
            const snapshot = fullReplyRef.current;
            updateAssistant((msg) => ({
              ...msg,
              content: snapshot,
              blocks: appendTokenToBlocks(msg.blocks, snapshot.slice(msg.content?.length ?? 0)),
            }));
          }
          activeRunIdRef.current = null;
          conversationIdRef.current = evt.data.conversation_id;
          setConversationId(evt.data.conversation_id);
          requiresConfirmationRef.current = evt.data.requires_confirmation;
          setRequiresConfirmation(evt.data.requires_confirmation);
          setMessagesRemaining(evt.data.messages_remaining);
          setConversationBusy(false);

          if (evt.data.execution_mode) {
            setExecutionMode(evt.data.execution_mode);
            executionModeRef.current = evt.data.execution_mode;
          }

          if (evt.data.tail_start_index !== undefined) {
            olderMessagesCursorRef.current = evt.data.tail_start_index;
            setOlderMessagesCursor(evt.data.tail_start_index);
          }
          if (evt.data.total_message_count !== undefined) {
            setTotalMessageCount(evt.data.total_message_count);
          }

          const wasCancelled = evt.data.interrupt_type === 'cancelled';
          const wasPaused = !!evt.data.plan_paused;
          if (wasCancelled || wasPaused) onDoneCancelled();

          isPlanPausedRef.current = wasPaused;
          setIsPlanPaused(wasPaused);

          updateAssistant((msg) => ({
            ...msg,
            content: (
              !opts?.replay
              && evt.data.reply
              && !evt.data.requires_confirmation
              && !msg.content
            )
              ? evt.data.reply
              : msg.content,
            isStreaming: false,
            status: null,
            thinking: wasCancelled ? null : msg.thinking,
            interrupted: wasCancelled ? true : (wasPaused ? false : msg.interrupted),
            requiresConfirmation: evt.data.requires_confirmation,
          }));
          replayRefs.group.current = { bubbleId: null, messageId: null };
          break;
        }
      }
    },
    [startRateLimitCountdown, onDoneCancelled, replayRefs],
  );

  // ── TanStack Query Mutation ─────────────────────────────

  const chatMutation = useMutation({
    mutationKey: ['orchestrator', 'chat'],
    mutationFn: async ({
      message,
      conversationId: convId,
      execMode,
      signal,
      onEvent,
      documentText,
      documentFilename,
    }: {
      message: string;
      conversationId: string | null;
      execMode: ExecutionMode;
      signal: AbortSignal;
      onEvent: (evt: SSEEvent) => void;
      documentText?: string;
      documentFilename?: string;
    }) => {
      const { token } = useAuthStore.getState();
      if (!token) throw new Error('Not authenticated');

      await orchestratorApi.streamChat(
        {
          message,
          conversationId: convId,
          accessToken: token,
          executionMode: execMode,
          documentText,
          documentFilename,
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
    onError: (error) => {
      replayRefs.pendingAttachments.current = [];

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
        const fallback = RATE_LIMIT_FALLBACK_MESSAGE;
        const content = `**Access Denied**\n\n${error.message || fallback}`;
        setMessages((prev) =>
          prev.map((m) =>
            m.isStreaming
              ? { ...m, isStreaming: false, content, thinking: null }
              : m,
          ),
        );
      } else {
        const message = error instanceof Error ? error.message : CONNECTION_FAILED_MESSAGE;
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

  // ── Send Message ────────────────────────────────────────

  const sendMessageCore = useCallback(
    (text: string, doc?: { documentText: string; documentFilename: string }) => {
      if (rateLimitRetryAfter > 0) return;

      const userMsg: ChatMessage = {
        id: generateId(),
        role: USER_ROLE,
        content: text,
        timestamp: new Date(),
        ...(doc
          ? { attachments: [{ filename: doc.documentFilename, doc_type: docTypeFromFilename(doc.documentFilename) }] }
          : {}),
      };

      const assistantId = generateId();
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: ASSISTANT_ROLE,
        content: '',
        timestamp: new Date(),
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsStreaming(true);
      setConversationBusy(false);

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

      setRequiresConfirmation(false);
      requiresConfirmationRef.current = false;
      setHasDisambiguation(false);
      hasDisambiguationRef.current = false;

      const fullReplyRef = { current: '' };
      const updateAssistant = makeAssistantUpdater(assistantId, setMessages);

      cancelRef.current?.abort();
      const abortController = new AbortController();
      cancelRef.current = abortController;

      chatMutation.mutate({
        message: text,
        conversationId: conversationIdRef.current,
        execMode: executionModeRef.current,
        signal: abortController.signal,
        onEvent: (evt) => handleEvent(evt, fullReplyRef, updateAssistant),
        documentText: doc?.documentText,
        documentFilename: doc?.documentFilename,
      });
    },
    [handleEvent, rateLimitRetryAfter, chatMutation, cancelRef],
  );

  const sendMessage = useCallback(
    (text: string, doc?: { documentText: string; documentFilename: string }) => {
      if (isStreamingRef.current) {
        messageQueue.enqueue(text);
        return;
      }
      sendMessageCore(text, doc);
    },
    [sendMessageCore, isStreamingRef],
  );

  // eslint-disable-next-line react-hooks/rules-of-hooks -- called unconditionally
  const messageQueue = useMessageQueue(isStreaming, sendMessageCore);

  // ── Plan Actions ────────────────────────────────────────

  const firePlanAction = useCallback(
    async (flags: { confirmPlan?: boolean; cancelPlan?: boolean; resumePlan?: boolean }) => {
      const convId = conversationIdRef.current;
      if (!convId || isStreaming) return;

      const hintText = flags.confirmPlan
        ? 'User has confirmed the plan'
        : flags.resumePlan
          ? 'User has resumed the plan'
          : 'User has cancelled the plan';
      const hintAction: 'confirmed' | 'cancelled' | 'resumed' = flags.confirmPlan
        ? 'confirmed'
        : flags.resumePlan
          ? 'resumed'
          : 'cancelled';

      if (flags.resumePlan || flags.cancelPlan) {
        isPlanPausedRef.current = false;
        setIsPlanPaused(false);
      }

      const assistantId = generateId();
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: USER_ROLE,
          content: hintText,
          timestamp: new Date(),
          planAction: hintAction,
        },
        {
          id: assistantId,
          role: ASSISTANT_ROLE,
          content: '',
          timestamp: new Date(),
          isStreaming: true,
        },
      ]);
      setIsStreaming(true);
      setRequiresConfirmation(false);
      requiresConfirmationRef.current = false;

      const fullReplyRef = { current: '' };
      const updateAssistant = makeAssistantUpdater(assistantId, setMessages);

      cancelRef.current?.abort();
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
        const message = err instanceof Error ? err.message : CONNECTION_FAILED_MESSAGE;
        updateAssistant((msg) => ({ ...msg, isStreaming: false, error: { message } }));
      } finally {
        setIsStreaming(false);
      }
    },
    [isStreaming, handleEvent, cancelRef],
  );

  const confirmPlan = useCallback(() => {
    firePlanAction({ confirmPlan: true });
  }, [firePlanAction]);

  const cancelPlan = useCallback(() => {
    firePlanAction({ cancelPlan: true });
  }, [firePlanAction]);

  const resumePlan = useCallback(() => {
    firePlanAction({ resumePlan: true });
  }, [firePlanAction]);

  // ── Clear Failed Steps ──────────────────────────────────

  const clearFailedSteps = useCallback(async () => {
    const convId = conversationIdRef.current;
    if (!convId || isClearingFailedRef.current) return;

    isClearingFailedRef.current = true;
    setIsClearingFailed(true);
    try {
      const { token } = useAuthStore.getState();
      if (!token) return;

      const controller = new AbortController();
      await orchestratorApi.streamChat(
        {
          message: CLEAR_FAILED_STEPS_MESSAGE,
          conversationId: convId,
          accessToken: token,
          executionMode: 'orchestrate',
          removeFailedSteps: true,
        },
        (raw) => {
          const typed = toSSEEvent(raw);
          if (!typed) return;
          if (typed.event === 'todo_update') {
            setTodos(typed.data.todos ?? []);
          }
          if (typed.event === 'done') {
            conversationIdRef.current = typed.data.conversation_id;
            setConversationId(typed.data.conversation_id);
          }
        },
        controller.signal,
      );
    } catch (err) {
      console.warn('[orchestrator] clear failed steps request failed:', err);
    } finally {
      isClearingFailedRef.current = false;
      setIsClearingFailed(false);
    }
  }, []);

  // ── Confirmation & Disambiguation ───────────────────────

  const confirmAction = useCallback(() => {
    unclearAttemptsRef.current = 0;
    sendMessage('yes');
  }, [sendMessage]);

  const declineAction = useCallback(() => {
    unclearAttemptsRef.current = 0;
    sendMessage('no');
  }, [sendMessage]);

  const selectDisambiguation = useCallback(
    (option: DisambiguationOption) => {
      const msg = disambigConfig.selectMessageFormat.replace(
        /\{(\w+)\}/g,
        (_, key) => option[key] ?? '',
      );
      sendMessage(msg);
    },
    [sendMessage, disambigConfig.selectMessageFormat],
  );

  // ── Lifecycle ───────────────────────────────────────────

  const transientState: TransientState = {
    conversationIdRef,
    activeRunIdRef,
    requiresConfirmationRef,
    hasDisambiguationRef,
    isPlanPausedRef,
    unclearAttemptsRef,
    olderMessagesCursorRef,
    isLoadingOlderRef,
    replayRefs,
  };

  const transientSetters: TransientSetters = {
    setConversationId,
    setIsStreaming,
    setRequiresConfirmation,
    setHasDisambiguation,
    setMessagesRemaining,
    setConversationBusy,
    setTodos,
    setIsPlanPaused,
    setOlderMessagesCursor,
    setTotalMessageCount,
  };

  const resetConversation = useCallback(() => {
    resetTransientState(
      transientState, transientSetters,
      clearRateLimitTimer, messageQueue.clearQueue, clearCancelState, cancelRef,
    );
    setMessages([]);
  }, [clearRateLimitTimer, messageQueue.clearQueue, clearCancelState, cancelRef]);

  const replayConversation = useCallback(
    async (threadId: string) => {
      resetTransientState(
        transientState, transientSetters,
        clearRateLimitTimer, messageQueue.clearQueue, clearCancelState, cancelRef,
      );
      setMessages([]);
      conversationIdRef.current = threadId;
      setConversationId(threadId);
      setIsStreaming(true);

      const fullReplyRef = { current: '' };
      const controller = new AbortController();
      cancelRef.current = controller;

      const replayUpdater: AssistantUpdater = (updater) => {
        const targetId = replayRefs.group.current.bubbleId;
        if (!targetId) return;
        setMessages((prev) => prev.map((m) => (m.id === targetId ? updater(m) : m)));
      };
      const focusReplayBubble = (bubbleId: string) => {
        replayRefs.group.current = {
          bubbleId,
          messageId: replayRefs.bubbleMessageIds.current[bubbleId] ?? null,
        };
      };
      const ensureReplayBubble = (messageId: string | null): string => {
        const group = replayRefs.group.current;
        const needNewBubble = messageId
          ? group.messageId !== messageId || !group.bubbleId
          : !group.bubbleId;
        if (!needNewBubble && group.bubbleId) return group.bubbleId;
        const id = generateId();
        replayRefs.group.current = { bubbleId: id, messageId };
        replayRefs.bubbleMessageIds.current[id] = messageId;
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

            if (typed.event === 'tool_call') {
              const data = typed.data as ToolCallEventData;
              const mid = data.message_id ?? null;
              const bubbleId = ensureReplayBubble(mid);
              replayRefs.bubbleMessageIds.current[bubbleId] = mid;
              if (data.call_id) {
                replayRefs.toolCallBubbleIds.current[data.call_id] = bubbleId;
              }
            } else if (typed.event === 'tool_result') {
              const data = typed.data as ToolResultEventData;
              const bubbleId = replayRefs.toolCallBubbleIds.current[data.call_id];
              if (!bubbleId) return;
              focusReplayBubble(bubbleId);
              replayRefs.lastToolResultBubbleId.current = bubbleId;
            } else if (typed.event === 'component') {
              const bubbleId = replayRefs.lastToolResultBubbleId.current;
              if (bubbleId) {
                focusReplayBubble(bubbleId);
              } else {
                ensureReplayBubble(replayRefs.group.current.messageId);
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
          const message = err instanceof Error ? err.message : FAILED_LOAD_CONVERSATION_MESSAGE;
          setMessages((prev) => [
            ...prev,
            { id: generateId(), role: ASSISTANT_ROLE, content: '', timestamp: new Date(), error: { message } },
          ]);
        }
      } finally {
        // Guard: if another replay superseded this one, cancelRef now holds
        // the newer controller. Only clean up if we're still the active replay.
        if (cancelRef.current === controller) {
          setMessages((prev) => prev.filter(hasVisibleReplayedAssistantSurface));
          setIsStreaming(false);
          resetReplayRefs(replayRefs);
        }
      }
    },
    [handleEvent, clearRateLimitTimer, messageQueue.clearQueue, clearCancelState, cancelRef, replayRefs],
  );

  const fetchOlderMessages = useCallback(async () => {
    const convId = conversationIdRef.current;
    const cursor = olderMessagesCursorRef.current;
    if (!convId || cursor === null || isLoadingOlderRef.current) return;

    isLoadingOlderRef.current = true;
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
      setPaginationError(err instanceof Error ? err.message : FAILED_LOAD_OLDER_MESSAGES);
    } finally {
      isLoadingOlderRef.current = false;
      setIsLoadingOlder(false);
    }
  }, []);

  const loadChat = useCallback((chatMessages: ChatMessage[], threadId?: string | null) => {
    resetTransientState(
      transientState, transientSetters,
      clearRateLimitTimer, messageQueue.clearQueue, clearCancelState, cancelRef,
    );
    setMessages(chatMessages);
    const nextId = threadId ?? null;
    conversationIdRef.current = nextId;
    setConversationId(nextId);
  }, [clearRateLimitTimer, messageQueue.clearQueue, clearCancelState, cancelRef]);

  // ── Public API ──────────────────────────────────────────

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
    queuedMessages: messageQueue.queuedMessages,
    clearQueue: messageQueue.clearQueue,
    sendMessage,
    stopStreaming,
    isCancelling,
    confirmAction,
    declineAction,
    confirmPlan,
    cancelPlan,
    resumePlan,
    isPlanPaused,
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
