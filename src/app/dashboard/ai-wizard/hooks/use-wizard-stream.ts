'use client';

import { useState, useRef, useCallback } from 'react';
import type { WizardMsg } from '../utils/wizard-data';
import { runWizardStep, type WizardStreamEvent } from '../utils/wizard-stream';

// ---------------------------------------------------------------------------
// Tool call record (mirrors Orchestrator's ToolCallEventData)
// ---------------------------------------------------------------------------

export interface WizardToolCall {
  name: string;
  text: string;
  isDone: boolean;
}

// ---------------------------------------------------------------------------
// Rendered message — what the UI displays
// Follows the Orchestrator's ChatMessage structure:
//   thinking + status → text (streaming) → tool calls → cards
// ---------------------------------------------------------------------------

export interface RenderedMsg {
  type: WizardMsg['type'];
  text?: string;
  title?: string;
  detail?: string;
  confirmed?: boolean;
  /** Thinking content (streamed line-by-line, collapsible). */
  thinking?: string | null;
  /** True while thinking is still streaming. */
  isThinkingLive?: boolean;
  /** Status label (e.g. "Calling tool", "Executing tool"). */
  statusLabel?: string | null;
  /** Tool calls within this assistant bubble. */
  toolCalls?: WizardToolCall[];
  /** True while assistant text is streaming token-by-token. */
  isStreaming?: boolean;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useWizardStream() {
  const [renderedMsgs, setRenderedMsgs] = useState<RenderedMsg[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isStepComplete, setIsStepComplete] = useState(false);
  const cancelRef = useRef<{ cancel: () => void } | null>(null);

  // Helper: get or create the last assistant message
  const upsertAssistant = (
    prev: RenderedMsg[],
    updater: (msg: RenderedMsg) => RenderedMsg,
  ): RenderedMsg[] => {
    const last = prev[prev.length - 1];
    if (last?.type === 'assistant') {
      return [...prev.slice(0, -1), updater(last)];
    }
    // Create a new assistant bubble
    return [...prev, updater({ type: 'assistant', text: '', thinking: null, toolCalls: [] })];
  };

  // ---- Play a step --------------------------------------------------------

  const playStep = useCallback((messages: WizardMsg[], stepLabel: string) => {
    cancelRef.current?.cancel();
    setRenderedMsgs([]);
    setIsStreaming(true);
    setIsStepComplete(false);

    let tokenBuffer = '';

    const handle = runWizardStep(
      messages,
      stepLabel,
      (evt: WizardStreamEvent) => {
        switch (evt.type) {
          case 'user_complete': {
            tokenBuffer = '';
            setRenderedMsgs((prev) => [
              ...prev,
              { type: 'user', text: evt.text },
            ]);
            break;
          }

          case 'thinking': {
            setRenderedMsgs((prev) =>
              upsertAssistant(prev, (msg) => ({
                ...msg,
                thinking: evt.content,
                isThinkingLive: true,
              })),
            );
            break;
          }

          case 'status': {
            setRenderedMsgs((prev) => {
              const last = prev[prev.length - 1];
              // Only update existing assistant bubble — don't create a new one just for status
              if (last?.type === 'assistant') {
                return [
                  ...prev.slice(0, -1),
                  { ...last, statusLabel: evt.label },
                ];
              }
              // No assistant bubble exists — show as a transient status (will be cleared by next event)
              return [
                ...prev,
                { type: 'assistant' as const, text: '', statusLabel: evt.label },
              ];
            });
            break;
          }

          case 'token': {
            tokenBuffer += evt.content;
            const snapshot = tokenBuffer;
            setRenderedMsgs((prev) =>
              upsertAssistant(prev, (msg) => ({
                ...msg,
                text: snapshot,
                isStreaming: true,
                isThinkingLive: false, // thinking is done once tokens start
                statusLabel: null, // clear status once text flows
              })),
            );
            break;
          }

          case 'msg_done': {
            tokenBuffer = '';
            setRenderedMsgs((prev) =>
              upsertAssistant(prev, (msg) => ({
                ...msg,
                isStreaming: false,
                statusLabel: null,
              })),
            );
            break;
          }

          case 'tool_call_start': {
            tokenBuffer = '';
            setRenderedMsgs((prev) =>
              upsertAssistant(prev, (msg) => ({
                ...msg,
                isThinkingLive: false,
                statusLabel: null,
                toolCalls: [
                  ...(msg.toolCalls ?? []),
                  { name: evt.name, text: evt.text, isDone: false },
                ],
              })),
            );
            break;
          }

          case 'tool_call_done': {
            setRenderedMsgs((prev) =>
              upsertAssistant(prev, (msg) => ({
                ...msg,
                toolCalls: (msg.toolCalls ?? []).map((tc) =>
                  tc.name === evt.name && !tc.isDone
                    ? { ...tc, isDone: true }
                    : tc,
                ),
              })),
            );
            break;
          }

          case 'card_reveal': {
            tokenBuffer = '';
            setRenderedMsgs((prev) => {
              // Clear statusLabel on the preceding assistant bubble
              const cleaned = prev.map((m) =>
                m.type === 'assistant' && m.statusLabel
                  ? { ...m, statusLabel: null, isStreaming: false }
                  : m,
              );
              return [
                ...cleaned,
                {
                  type: evt.msg.type,
                  title: evt.msg.title,
                  detail: evt.msg.detail,
                  confirmed: evt.msg.confirmed,
                },
              ];
            });
            break;
          }

          case 'step_done': {
            setIsStepComplete(true);
            break;
          }
        }
      },
      () => {
        setIsStreaming(false);
      },
    );

    cancelRef.current = handle;
  }, []);

  // ---- Skip to end --------------------------------------------------------

  const skipToEnd = useCallback((messages: WizardMsg[]) => {
    cancelRef.current?.cancel();
    setIsStreaming(false);
    setIsStepComplete(true);
    setRenderedMsgs(
      messages.map((m) => ({
        type: m.type,
        text: m.text,
        title: m.title,
        detail: m.detail,
        confirmed: m.confirmed,
      })),
    );
  }, []);

  // ---- Stop streaming -----------------------------------------------------

  const stopStreaming = useCallback(() => {
    cancelRef.current?.cancel();
    setIsStreaming(false);
    setIsStepComplete(true);
    setRenderedMsgs((prev) =>
      prev.map((msg) => ({
        ...msg,
        isStreaming: false,
        isThinkingLive: false,
        statusLabel: null,
        toolCalls: msg.toolCalls?.map((tc) => ({ ...tc, isDone: true })),
      })),
    );
  }, []);

  return {
    renderedMsgs,
    isStreaming,
    isStepComplete,
    playStep,
    skipToEnd,
    stopStreaming,
  };
}
