'use client';

/**
 * Module: ChatActionContext
 *
 * Provides a React context so dynamic components rendered inside chat bubbles
 * (DataGrids, TreeDataGrids, form cards) can send values back to the chat
 * input and read the current execution mode for theme-aware styling.
 */

import { createContext, useContext } from 'react';
import type { ExecutionMode } from '../../types/orchestrator';

/** Values exposed to dynamic components inside a chat bubble via context. */
interface ChatActionContextValue {
  /** Submits a query string as if the user typed it into the chat input. */
  sendQuery: (query: string) => void;
  /** Sets the chat input value without submitting (e.g. on DataGrid cell click). */
  setInputValue?: (text: string) => void;
  /** Current execution mode — used by components for orchestrate vs copilot theming. */
  executionMode?: ExecutionMode;
}

const ChatActionContext = createContext<ChatActionContextValue | null>(null);

/** Provider component — wrap around chat bubble content in `AssistantBubble`. */
export const ChatActionProvider = ChatActionContext.Provider;

/** Returns the chat action context, or `null` if rendered outside a bubble. */
export function useChatAction(): ChatActionContextValue | null {
  return useContext(ChatActionContext);
}
