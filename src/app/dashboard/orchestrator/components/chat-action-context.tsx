'use client';

import { createContext, useContext } from 'react';

interface ChatActionContextValue {
  sendQuery: (query: string) => void;
  setInputValue?: (text: string) => void;
}

const ChatActionContext = createContext<ChatActionContextValue | null>(null);

export const ChatActionProvider = ChatActionContext.Provider;

export function useChatAction(): ChatActionContextValue | null {
  return useContext(ChatActionContext);
}
