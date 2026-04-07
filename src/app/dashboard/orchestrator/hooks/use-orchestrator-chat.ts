'use client';

import { useState, useRef, useCallback } from 'react';
import type {
  ChatMessage,
  ConfirmationEventData,
  DisambiguationEventData,
  DisambiguationOption,
  DoneEventData,
  ErrorEventData,
  FieldInfoEventData,
  FormEventData,
  MetadataEventData,
  MockSSEEvent,
  ProgressEventData,
  ResultCardEventData,
  StatusEventData,
  TableEventData,
  ToolCallEventData,
  ToolResultEventData,
  TokenRefreshEventData,
} from '../types/orchestrator';
import { runMockScenario } from '../utils/mock-stream';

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

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useOrchestratorChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);
  const [hasDisambiguation, setHasDisambiguation] = useState(false);
  const [messagesRemaining, setMessagesRemaining] = useState<number | null>(50);

  /** Rate limit — seconds until retry is allowed. 0 = not limited. */
  const [rateLimitRetryAfter, setRateLimitRetryAfter] = useState(0);

  /** Conversation busy flag — another tab has this conversation locked. */
  const [conversationBusy, setConversationBusy] = useState(false);

  /** Cumulative token usage across the session. */
  const [tokensUsed, setTokensUsed] = useState(0);
  const TOKEN_LIMIT = 100_000;

  /** Track unclear confirmation attempts (max 3 per contract). */
  const unclearAttemptsRef = useRef(0);

  const conversationIdRef = useRef<string | null>(null);
  const requiresConfirmationRef = useRef(false);
  const hasDisambiguationRef = useRef(false);
  const cancelRef = useRef<{ cancel: () => void } | null>(null);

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
      evt: MockSSEEvent,
      fullReplyRef: { current: string },
      updateAssistant: AssistantUpdater,
    ) => {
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
          break;
        }
        case 'status': {
          updateAssistant((msg) => ({ ...msg, status: evt.data as StatusEventData }));
          break;
        }
        case 'confirmation': {
          const expiresAt = Date.now() + CONFIRMATION_TTL_MS;
          unclearAttemptsRef.current = 0; // reset reprompt counter on fresh confirmation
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
          updateAssistant((msg) => ({ ...msg, error: errorData, isStreaming: false, thinking: null }));
          if (errorData.retry_after_seconds && errorData.retry_after_seconds > 0) {
            startRateLimitCountdown(errorData.retry_after_seconds);
          }
          if (errorData.messages_remaining != null) {
            setMessagesRemaining(errorData.messages_remaining);
          }
          break;
        }
        case 'metadata': {
          const meta = evt.data as MetadataEventData;
          updateAssistant((msg) => ({ ...msg, metadata: meta }));
          setTokensUsed((prev) => prev + meta.total_tokens);
          break;
        }
        case 'token_refresh': {
          const refresh = evt.data as TokenRefreshEventData;
          // In a real app, store the new tokens. For the mockup, log it.
          if (refresh.accessToken) {
            console.info('[orchestrator] Token refreshed (mock)');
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

  // ---- Send message -------------------------------------------------------

  const sendMessage = useCallback(
    (text: string) => {
      // Block if rate limited or token limit reached
      if (rateLimitRetryAfter > 0) return;
      if (tokensUsed >= TOKEN_LIMIT) return;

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

      const wasConfirming = requiresConfirmationRef.current;
      const wasDisambiguating = hasDisambiguationRef.current;

      // Track unclear reprompt attempts
      let unclearCount = 0;
      if (wasConfirming) {
        const lower = text.trim().toLowerCase();
        const YES_WORDS = ['yes', 'y', 'confirm', 'ok', 'sure', 'go ahead', 'proceed', 'do it'];
        const NO_WORDS = ['no', 'n', 'cancel', 'decline', 'stop', 'nevermind', 'never mind'];
        const isYes = YES_WORDS.includes(lower);
        const isNo = NO_WORDS.includes(lower);
        if (!isYes && !isNo) {
          unclearAttemptsRef.current += 1;
          unclearCount = unclearAttemptsRef.current;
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

      const handle = runMockScenario(
        text,
        conversationIdRef.current,
        wasConfirming,
        wasDisambiguating,
        unclearCount,
        (evt) => handleEvent(evt, fullReplyRef, updateAssistant),
        () => setIsStreaming(false),
      );

      cancelRef.current = handle;
    },
    [handleEvent, rateLimitRetryAfter, tokensUsed, TOKEN_LIMIT],
  );

  // ---- Stop streaming -----------------------------------------------------

  const stopStreaming = useCallback(() => {
    cancelRef.current?.cancel();
    cancelRef.current = null;
    setMessages((prev) =>
      prev.map((m) =>
        m.isStreaming ? { ...m, isStreaming: false } : m,
      ),
    );
    setIsStreaming(false);
  }, []);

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
    cancelRef.current?.cancel();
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
    // Keep messagesRemaining, tokensUsed, rateLimitRetryAfter — these are session-level, not per-conversation
    setConversationBusy(false);
  }, []);

  // ---- Load a saved chat (pre-built messages) -----------------------------

  const loadChat = useCallback((chatMessages: ChatMessage[]) => {
    cancelRef.current?.cancel();
    cancelRef.current = null;
    requiresConfirmationRef.current = false;
    hasDisambiguationRef.current = false;
    unclearAttemptsRef.current = 0;
    setMessages(chatMessages);
    setConversationId(chatMessages[0]?.id ?? null);
    setIsStreaming(false);
    setRequiresConfirmation(false);
    setHasDisambiguation(false);
    // Keep messagesRemaining, tokensUsed, rateLimitRetryAfter — session-level
    setConversationBusy(false);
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
    tokensUsed,
    tokenLimit: TOKEN_LIMIT,
    sendMessage,
    stopStreaming,
    confirmAction,
    declineAction,
    selectDisambiguation,
    resetConversation,
    loadChat,
  };
}
