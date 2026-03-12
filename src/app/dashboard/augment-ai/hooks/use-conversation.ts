import { useState, useEffect, useRef, useCallback } from 'react';
import type { ConversationContextMessage, VisualData } from '../types/augment-ai';

export interface ConversationHistoryItem {
  id: string;
  query: string;
  response: string;
  activeTab: 'response' | 'sources' | 'steps';
  shouldStart: boolean;
  assistantStepsExpanded?: boolean;
  thinkingContent?: string;
  visualData?: VisualData | null;
  questionExpanded?: boolean;
  showQuestionMore?: boolean;
}

export function useConversation() {
  // ---- State ----
  const [conversationHistory, setConversationHistory] = useState<Array<ConversationHistoryItem>>([]);
  const [submittedQuery, setSubmittedQuery] = useState<string>('');
  const [fullResponse, setFullResponse] = useState<string>('');
  const [bottomInput, setBottomInput] = useState<string>('');
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [conversationContext, setConversationContext] = useState<ConversationContextMessage[]>([]);
  const [hideHistory, setHideHistory] = useState<boolean>(false);
  const [isViewingLoadedHistory, setIsViewingLoadedHistory] = useState<boolean>(false);

  // ---- Refs ----
  const conversationHistoryRef = useRef(conversationHistory);
  const conversationRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const bottomInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const bottomInputBoxRef = useRef<HTMLDivElement | null>(null);

  // ---- Effects ----
  useEffect(() => {
    conversationHistoryRef.current = conversationHistory;
  }, [conversationHistory]);

  // ---- Helpers ----
  const formatDate = (timestamp: string): string => {
    const date = new Date(timestamp);
    const day = date.getDate();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    return `${day} ${month}`;
  };

  const groupChatsByPeriod = (chats: Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }>) => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const sections: Array<{ period: string; chats: Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }> }> = [];

    const previous30Days: Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }> = [];
    const byMonth: { [key: string]: { monthName: string; chats: Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }> } } = {};

    chats.forEach(chat => {
      const chatDate = new Date(chat.timestamp);

      if (chatDate >= thirtyDaysAgo) {
        previous30Days.push(chat);
      } else {
        const monthKey = `${chatDate.getFullYear()}-${chatDate.getMonth()}`;
        const monthName = chatDate.toLocaleString('default', { month: 'long' });

        if (!byMonth[monthKey]) {
          byMonth[monthKey] = { monthName, chats: [] };
        }
        byMonth[monthKey].chats.push(chat);
      }
    });

    if (previous30Days.length > 0) {
      sections.push({
        period: 'Previous 30 Days',
        chats: previous30Days,
      });
    }

    const sortedMonths = Object.keys(byMonth).sort((a, b) => b.localeCompare(a));
    sortedMonths.forEach(monthKey => {
      const monthData = byMonth[monthKey];
      if (monthData.chats.length > 0) {
        sections.push({
          period: monthData.monthName,
          chats: monthData.chats,
        });
      }
    });

    return sections;
  };

  // ---- Reset ----
  const resetConversation = useCallback(() => {
    setConversationHistory([]);
    setSubmittedQuery('');
    setFullResponse('');
    setBottomInput('');
    setEditingQuestionId(null);
    setCurrentChatId(null);
    setConversationContext([]);
    setHideHistory(false);
    setIsViewingLoadedHistory(false);
  }, []);

  return {
    // State + setters
    conversationHistory, setConversationHistory,
    submittedQuery, setSubmittedQuery,
    fullResponse, setFullResponse,
    bottomInput, setBottomInput,
    editingQuestionId, setEditingQuestionId,
    currentChatId, setCurrentChatId,
    conversationContext, setConversationContext,
    hideHistory, setHideHistory,
    isViewingLoadedHistory, setIsViewingLoadedHistory,
    // Refs
    conversationHistoryRef,
    conversationRefs,
    bottomInputRef,
    bottomInputBoxRef,
    // Helpers
    resetConversation,
    groupChatsByPeriod,
    formatDate,
  };
}
