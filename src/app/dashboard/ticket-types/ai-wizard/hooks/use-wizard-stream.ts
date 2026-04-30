'use client';

import { useState, useRef, useCallback } from 'react';
import type { WizardMsg, ActionButton } from '../utils/wizard-data';
import { runWizardStep, runUserResponse, runConfirmCreateResponse, runEditCreateResponse, type WizardStreamEvent } from '../utils/wizard-stream';

type ActionType = 'create' | 'update' | 'delete' | 'read';
interface PerformingAction {
  type: ActionType;
  target: string;
  detail?: string;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WizardToolCall {
  name: string;
  text: string;
  isDone: boolean;
}

export interface RenderedMsg {
  type: WizardMsg['type'];
  text?: string;
  title?: string;
  detail?: string;
  confirmed?: boolean;
  thinking?: string | null;
  isThinkingLive?: boolean;
  statusLabel?: string | null;
  toolCalls?: WizardToolCall[];
  isStreaming?: boolean;
  stepLabel?: string;
  stepNumber?: number;
  /** Field chips accordion data. */
  fieldChips?: { selectedFields: string[]; availableFields: string[] };
  /** Action buttons for choice prompts. */
  actions?: ActionButton[];
  /** Whether action buttons have been clicked (disable after selection). */
  actionsDisabled?: boolean;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useWizardStream() {
  const [renderedMsgs, setRenderedMsgs] = useState<RenderedMsg[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isStepComplete, setIsStepComplete] = useState(false);
  const [performingAction, setPerformingAction] = useState<PerformingAction | null>(null);
  const baseActionRef = useRef<PerformingAction | null>(null);
  const cancelRef = useRef<{ cancel: () => void } | null>(null);
  /** When true, the next assistant event creates a fresh message instead of updating the last one. */
  const forceNewAssistantRef = useRef(false);

  const upsertAssistant = (
    prev: RenderedMsg[],
    updater: (msg: RenderedMsg) => RenderedMsg,
  ): RenderedMsg[] => {
    const last = prev[prev.length - 1];
    if (last?.type === 'assistant' && !forceNewAssistantRef.current) {
      return [...prev.slice(0, -1), updater(last)];
    }
    forceNewAssistantRef.current = false;
    return [...prev, updater({ type: 'assistant', text: '', thinking: null, toolCalls: [] })];
  };

  // ---- Shared event handler ------------------------------------------------

  const handleEvent = (evt: WizardStreamEvent, tokenBufferRef: { current: string }) => {
    switch (evt.type) {
      case 'user_complete': {
        tokenBufferRef.current = '';
        setRenderedMsgs((prev) => [...prev, { type: 'user', text: evt.text }]);
        break;
      }
      case 'thinking': {
        setRenderedMsgs((prev) =>
          upsertAssistant(prev, (msg) => ({ ...msg, thinking: evt.content, isThinkingLive: true })),
        );
        break;
      }
      case 'status': {
        setRenderedMsgs((prev) => {
          const last = prev[prev.length - 1];
          if (last?.type === 'assistant') {
            return [...prev.slice(0, -1), { ...last, statusLabel: evt.label }];
          }
          return [...prev, { type: 'assistant' as const, text: '', statusLabel: evt.label }];
        });
        break;
      }
      case 'token': {
        tokenBufferRef.current += evt.content;
        const snapshot = tokenBufferRef.current;
        setRenderedMsgs((prev) =>
          upsertAssistant(prev, (msg) => ({
            ...msg, text: snapshot, isStreaming: true, isThinkingLive: false, statusLabel: null,
          })),
        );
        break;
      }
      case 'msg_done': {
        tokenBufferRef.current = '';
        setRenderedMsgs((prev) =>
          upsertAssistant(prev, (msg) => ({ ...msg, isStreaming: false, statusLabel: null })),
        );
        break;
      }
      case 'tool_call_start': {
        tokenBufferRef.current = '';
        setRenderedMsgs((prev) =>
          upsertAssistant(prev, (msg) => ({
            ...msg, isThinkingLive: false, statusLabel: null,
            toolCalls: [...(msg.toolCalls ?? []), { name: evt.name, text: evt.text, isDone: false }],
          })),
        );
        break;
      }
      case 'tool_call_done': {
        setRenderedMsgs((prev) =>
          upsertAssistant(prev, (msg) => ({
            ...msg,
            toolCalls: (msg.toolCalls ?? []).map((tc) =>
              tc.name === evt.name && !tc.isDone ? { ...tc, isDone: true } : tc,
            ),
          })),
        );
        break;
      }
      case 'card_reveal': {
        tokenBufferRef.current = '';
        setRenderedMsgs((prev) => {
          const cleaned = prev.map((m) =>
            m.type === 'assistant' && m.statusLabel
              ? { ...m, statusLabel: null, isStreaming: false }
              : m,
          );
          return [...cleaned, {
            type: evt.msg.type, title: evt.msg.title,
            detail: evt.msg.detail, confirmed: evt.msg.confirmed,
          }];
        });
        break;
      }
      case 'action_buttons': {
        setRenderedMsgs((prev) => {
          // Embed actions into the last assistant or confirmation message
          const last = prev[prev.length - 1];
          if (last && (last.type === 'assistant' || last.type === 'confirmation')) {
            return [
              ...prev.slice(0, -1),
              { ...last, actions: evt.actions },
            ];
          }
          // Fallback: standalone card
          return [...prev, { type: 'action_buttons' as const, actions: evt.actions }];
        });
        break;
      }
      case 'field_chips': {
        setRenderedMsgs((prev) =>
          upsertAssistant(prev, (msg) => ({
            ...msg,
            fieldChips: {
              selectedFields: evt.selectedFields,
              availableFields: evt.availableFields,
            },
          })),
        );
        break;
      }
      case 'action_meta': {
        if (evt.meta.target === 'restoring') {
          // Restore to the base action (before cross-step modification)
          setPerformingAction(baseActionRef.current);
        } else {
          setPerformingAction({
            type: evt.meta.actionType,
            target: evt.meta.target,
            detail: evt.meta.detail,
          });
        }
        break;
      }
      case 'step_done': {
        setIsStepComplete(true);
        break;
      }
    }
  };

  // ---- Handle action button choice -----------------------------------------

  const handleActionChoice = useCallback((value: string, label: string, stepLabel: string) => {
    // Disable the action buttons on whichever message has them
    setRenderedMsgs((prev) =>
      prev.map((m) =>
        m.actions && !m.actionsDisabled
          ? { ...m, actionsDisabled: true }
          : m,
      ),
    );

    // Add user's choice as a bubble
    setRenderedMsgs((prev) => [...prev, { type: 'user' as const, text: label }]);

    cancelRef.current?.cancel();
    setIsStreaming(true);
    const tokenBufferRef = { current: '' };

    const suppressStepDone = (evt: WizardStreamEvent) => {
      if (evt.type === 'step_done') return;
      handleEvent(evt, tokenBufferRef);
    };

    // ---- Confirm create: show success card + step_done ----
    if (value.startsWith('confirm_create:')) {
      const parts = value.split(':');
      const typeName = parts[1] || 'Ticket Type';
      setPerformingAction((prev) => ({ type: prev?.type ?? 'create', target: 'Ticket Type', detail: typeName }));
      setRenderedMsgs((prev) =>
        prev.map((m) =>
          m.type === 'confirmation' && !m.confirmed
            ? { ...m, confirmed: true }
            : m,
        ),
      );
      const handle = runConfirmCreateResponse(
        value,
        (evt) => handleEvent(evt, tokenBufferRef),
        () => setIsStreaming(false),
      );
      cancelRef.current = handle;
      return;
    }

    // ---- Edit create: ask user to describe again ----
    if (value === 'edit_create') {
      setPerformingAction(null);
      const handle = runEditCreateResponse(
        suppressStepDone,
        () => setIsStreaming(false),
      );
      cancelRef.current = handle;
      return;
    }

    // ---- Initial choice: create vs edit ----
    if (value === 'create') {
      const action: PerformingAction = { type: 'create', target: 'Ticket Type' };
      setPerformingAction(action);
      baseActionRef.current = action;
    } else if (value === 'edit') {
      const action: PerformingAction = { type: 'update', target: 'Ticket Type' };
      setPerformingAction(action);
      baseActionRef.current = action;
    }

    const responseText = value === 'edit'
      ? 'Which ticket type do you need to edit? Tell me the name or describe it, and I\u2019ll pull up its current configuration so we can make changes together.'
      : 'Describe it in plain language and I\u2019ll set it up for you. For example: "I need a Maintenance Request type for tracking field repair work orders across our telecom sites."';

    const handle = runWizardStep(
      [{ type: 'assistant', text: responseText }],
      stepLabel,
      suppressStepDone,
      () => setIsStreaming(false),
    );
    cancelRef.current = handle;
  }, []);

  // ---- Play step (appends to existing chat) --------------------------------

  const playStep = useCallback((messages: WizardMsg[], stepLabel: string) => {
    cancelRef.current?.cancel();
    forceNewAssistantRef.current = true;
    setIsStreaming(true);
    // Update performing action target to current step
    setPerformingAction((prev) => {
      const updated = prev ? { ...prev, target: stepLabel } : prev;
      baseActionRef.current = updated;
      return updated;
    });

    const tokenBufferRef = { current: '' };
    const handle = runWizardStep(
      messages, stepLabel,
      (evt) => handleEvent(evt, tokenBufferRef),
      () => setIsStreaming(false),
    );
    cancelRef.current = handle;
  }, []);

  /** Clear all messages then play — used when entering a new step or substep. */
  const clearAndPlayStep = useCallback((messages: WizardMsg[], stepLabel: string) => {
    cancelRef.current?.cancel();
    setRenderedMsgs([]);
    setIsStreaming(true);
    setPerformingAction((prev) => {
      const updated = prev ? { ...prev, target: stepLabel } : prev;
      baseActionRef.current = updated;
      return updated;
    });

    const tokenBufferRef = { current: '' };
    const handle = runWizardStep(
      messages, stepLabel,
      (evt) => handleEvent(evt, tokenBufferRef),
      () => setIsStreaming(false),
    );
    cancelRef.current = handle;
  }, []);

  // ---- Skip to end (append instantly) --------------------------------------

  const skipToEnd = useCallback((messages: WizardMsg[]) => {
    cancelRef.current?.cancel();
    setIsStreaming(false);
    setIsStepComplete(true);

    setRenderedMsgs((prev) => [
      ...prev,
      ...messages.map((m) => ({
        type: m.type, text: m.text, title: m.title,
        detail: m.detail, confirmed: m.confirmed,
      } as RenderedMsg)),
    ]);
  }, []);

  // ---- Send user message (adds user bubble + streams AI response) ----------

  const sendUserMessage = useCallback((text: string, stepLabel: string) => {
    cancelRef.current?.cancel();
    setIsStreaming(true);

    // Add user message immediately
    setRenderedMsgs((prev) => [...prev, { type: 'user' as const, text }]);

    const actionType = performingAction?.type ?? 'create';
    const tokenBufferRef = { current: '' };
    const handle = runUserResponse(
      text, stepLabel, actionType,
      (evt) => handleEvent(evt, tokenBufferRef),
      () => setIsStreaming(false),
    );
    cancelRef.current = handle;
  }, [performingAction]);

  // ---- Stop streaming ------------------------------------------------------

  const stopStreaming = useCallback(() => {
    cancelRef.current?.cancel();
    setIsStreaming(false);
    setIsStepComplete(true);
    setRenderedMsgs((prev) =>
      prev.map((msg) => ({
        ...msg, isStreaming: false, isThinkingLive: false, statusLabel: null as any,
        toolCalls: msg.toolCalls?.map((tc) => ({ ...tc, isDone: true })),
      })),
    );
  }, []);

  // ---- Reset ---------------------------------------------------------------

  const resetAll = useCallback(() => {
    cancelRef.current?.cancel();
    setRenderedMsgs([]);
    setIsStreaming(false);
    setIsStepComplete(false);
    setPerformingAction(null);
  }, []);

  return {
    renderedMsgs, isStreaming, isStepComplete, performingAction,
    playStep, clearAndPlayStep, skipToEnd, stopStreaming, resetAll, sendUserMessage, handleActionChoice,
  };
}
