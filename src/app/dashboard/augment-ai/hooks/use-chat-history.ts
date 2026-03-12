import { useState, useEffect, useMemo, useCallback } from 'react';
import { augmentAiApi } from 'src/app/api/augment-ai';
import { getModelForToggle } from '../utils/module-mappings';

type ChatHistoryItem = { chat_id: string; title: string; timestamp: string; pinned: string | null };
type BookmarkChatHistoryItem = { chat_id: string; title: string; timestamp: string; pinned: boolean | string | null };
type GroupedSection = { period: string; chats: ChatHistoryItem[] };

export function useChatHistory(
  toggleOption: string,
  groupChatsByPeriod: (chats: ChatHistoryItem[]) => GroupedSection[],
) {
  // ---- Search dialog state ----
  const [searchDialogOpen, setSearchDialogOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
  const [isLoadingChatHistory, setIsLoadingChatHistory] = useState<boolean>(false);

  // ---- Bookmark dialog state ----
  const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState<boolean>(false);
  const [bookmarkSearchQuery, setBookmarkSearchQuery] = useState<string>('');
  const [bookmarkChatHistory, setBookmarkChatHistory] = useState<BookmarkChatHistoryItem[]>([]);
  const [isLoadingBookmarkHistory, setIsLoadingBookmarkHistory] = useState<boolean>(false);

  // ---- Fetch chat history for search dialog ----
  const fetchChatHistoryForSearch = useCallback(
    async (model?: string) => {
      try {
        setIsLoadingChatHistory(true);
        const modelToUse = model || getModelForToggle(toggleOption);

        const response = await augmentAiApi.getChatHistory({
          model: modelToUse,
          limit: 20,
          summary: true,
        });
        setChatHistory(response.chats || []);
      } catch (error) {
        setChatHistory([]);
      } finally {
        setIsLoadingChatHistory(false);
      }
    },
    [toggleOption],
  );

  // Fetch chat history when search dialog opens
  useEffect(() => {
    if (searchDialogOpen) {
      fetchChatHistoryForSearch();
    }
  }, [searchDialogOpen, fetchChatHistoryForSearch]);

  // ---- Fetch bookmarked (pinned) chat history when bookmark dialog opens ----
  useEffect(() => {
    if (bookmarkDialogOpen) {
      const fetchPinnedChatHistory = async () => {
        try {
          setIsLoadingBookmarkHistory(true);
          const model = getModelForToggle(toggleOption);

          const response = await augmentAiApi.getChatHistory({
            model: model,
            limit: 100,
            summary: true,
          });

          const pinnedChats = (response.chats || [])
            .filter(chat => {
              const pinned = chat.pinned as boolean | string; // API can return boolean or string
              return pinned === true;
            })
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

          setBookmarkChatHistory(pinnedChats);
        } catch (error) {
          setBookmarkChatHistory([]);
        } finally {
          setIsLoadingBookmarkHistory(false);
        }
      };

      fetchPinnedChatHistory();
    }
  }, [bookmarkDialogOpen, toggleOption]);

  // ---- Grouped & filtered search chat history ----
  const groupedChatHistory = useMemo(() => groupChatsByPeriod(chatHistory), [chatHistory, groupChatsByPeriod]);

  const filteredChatHistory = useMemo(() => {
    if (!searchQuery.trim()) return groupedChatHistory;
    return groupedChatHistory
      .map(section => ({
        ...section,
        chats: section.chats.filter(chat =>
          chat.title.toLowerCase().includes(searchQuery.toLowerCase()),
        ),
      }))
      .filter(section => section.chats.length > 0);
  }, [searchQuery, groupedChatHistory]);

  // ---- Grouped & filtered bookmark chat history ----
  const groupedBookmarkChatHistory = useMemo(() => {
    const chatsWithStringPinned = bookmarkChatHistory.map(chat => ({
      ...chat,
      pinned: chat.pinned === true ? 'true' : (chat.pinned as string) || null,
    }));
    return groupChatsByPeriod(chatsWithStringPinned);
  }, [bookmarkChatHistory, groupChatsByPeriod]);

  const filteredBookmarkChatHistory = useMemo(() => {
    if (!bookmarkSearchQuery.trim()) {
      return groupedBookmarkChatHistory;
    }

    const query = bookmarkSearchQuery.toLowerCase();
    return groupedBookmarkChatHistory
      .map(section => ({
        period: section.period,
        chats: section.chats.filter(chat => chat.title.toLowerCase().includes(query)),
      }))
      .filter(section => section.chats.length > 0);
  }, [bookmarkSearchQuery, groupedBookmarkChatHistory]);

  return {
    // Search dialog
    searchDialogOpen,
    setSearchDialogOpen,
    searchQuery,
    setSearchQuery,
    chatHistory,
    setChatHistory,
    isLoadingChatHistory,
    fetchChatHistoryForSearch,
    filteredChatHistory,
    // Bookmark dialog
    bookmarkDialogOpen,
    setBookmarkDialogOpen,
    bookmarkSearchQuery,
    setBookmarkSearchQuery,
    bookmarkChatHistory,
    isLoadingBookmarkHistory,
    filteredBookmarkChatHistory,
  };
}
