'use client';

import { createContext, useContext } from 'react';
import type { ExecutionMode } from '../types/orchestrator';

interface ChatActionContextValue {
  sendQuery: (query: string) => void;
  setInputValue?: (text: string) => void;
  executionMode?: ExecutionMode;
}

const ChatActionContext = createContext<ChatActionContextValue | null>(null);

export const ChatActionProvider = ChatActionContext.Provider;

export function useChatAction(): ChatActionContextValue | null {
  return useContext(ChatActionContext);
}
