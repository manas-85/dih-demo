'use client';

import { useState, useRef, useCallback } from 'react';
import type {
  ChatMessage,
  ConfirmationEventData,
  DisambiguationEventData,
  DisambiguationOption,
  DoneEventData,
  FormEventData,
  MockSSEEvent,
  ProgressEventData,
  ResultCardEventData,
  TableEventData,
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

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useOrchestratorChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);
  const [hasDisambiguation, setHasDisambiguation] = useState(false);
  const [messagesRemaining, setMessagesRemaining] = useState<number | null>(null);

  const conversationIdRef = useRef<string | null>(null);
  const requiresConfirmationRef = useRef(false);
  const hasDisambiguationRef = useRef(false);
  const cancelRef = useRef<{ cancel: () => void } | null>(null);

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
          updateAssistant((msg) => ({ ...msg, content: snapshot, thinking: null }));
          break;
        }
        case 'thinking': {
          updateAssistant((msg) => ({ ...msg, thinking: evt.data.content }));
          break;
        }
        case 'confirmation': {
          updateAssistant((msg) => ({ ...msg, confirmation: evt.data as ConfirmationEventData }));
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
        case 'done': {
          const done = evt.data as DoneEventData;
          conversationIdRef.current = done.conversation_id;
          setConversationId(done.conversation_id);
          requiresConfirmationRef.current = done.requires_confirmation;
          setRequiresConfirmation(done.requires_confirmation);
          setMessagesRemaining(done.messages_remaining);
          updateAssistant((msg) => ({
            ...msg,
            content: done.reply && !done.requires_confirmation ? done.reply : msg.content,
            isStreaming: false,
            thinking: null,
            requiresConfirmation: done.requires_confirmation,
          }));
          break;
        }
      }
    },
    [],
  );

  // ---- Send message -------------------------------------------------------

  const sendMessage = useCallback(
    (text: string) => {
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

      const wasConfirming = requiresConfirmationRef.current;
      const wasDisambiguating = hasDisambiguationRef.current;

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
        (evt) => handleEvent(evt, fullReplyRef, updateAssistant),
        () => setIsStreaming(false),
      );

      cancelRef.current = handle;
    },
    [handleEvent],
  );

  // ---- Stop streaming -----------------------------------------------------

  const stopStreaming = useCallback(() => {
    cancelRef.current?.cancel();
    cancelRef.current = null;
    // Finalize any in-progress assistant message
    setMessages((prev) =>
      prev.map((m) =>
        m.isStreaming ? { ...m, isStreaming: false, thinking: null } : m,
      ),
    );
    setIsStreaming(false);
  }, []);

  // ---- Confirmation helpers -----------------------------------------------

  const confirmAction = useCallback(() => {
    sendMessage('yes');
  }, [sendMessage]);

  const declineAction = useCallback(() => {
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
    setMessages([]);
    setConversationId(null);
    setIsStreaming(false);
    setRequiresConfirmation(false);
    setHasDisambiguation(false);
    setMessagesRemaining(null);
  }, []);

  // ---- Load a saved chat (pre-built messages) -----------------------------

  const loadChat = useCallback((chatMessages: ChatMessage[]) => {
    cancelRef.current?.cancel();
    cancelRef.current = null;
    requiresConfirmationRef.current = false;
    hasDisambiguationRef.current = false;
    setMessages(chatMessages);
    setConversationId(chatMessages[0]?.id ?? null);
    setIsStreaming(false);
    setRequiresConfirmation(false);
    setHasDisambiguation(false);
    setMessagesRemaining(45);
  }, []);

  return {
    messages,
    conversationId,
    isStreaming,
    requiresConfirmation,
    hasDisambiguation,
    messagesRemaining,
    sendMessage,
    stopStreaming,
    confirmAction,
    declineAction,
    selectDisambiguation,
    resetConversation,
    loadChat,
  };
}
