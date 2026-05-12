import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { chatApi } from 'src/app/api/chat';
import type { Contact, Message, Thread } from 'src/types/chat';
import { objFromArray } from 'src/lib/utils/obj-from-array';

interface ChatState {
  contacts: {
    byId: Record<string, Contact>;
    allIds: string[];
  };
  currentThreadId?: string;
  threads: {
    byId: Record<string, Thread>;
    allIds: string[];
  };
}

interface ChatActions {
  getContacts: () => Promise<void>;
  getThreads: () => Promise<void>;
  getThread: (params: { threadKey: string }) => Promise<string | undefined>;
  markThreadAsSeen: (params: { threadId: string }) => Promise<void>;
  setCurrentThread: (params: { threadId?: string }) => void;
  addMessage: (params: {
    threadId?: string;
    recipientIds?: string[];
    body: string;
  }) => Promise<string>;
  reset: () => void;
}

type ChatStore = ChatState & ChatActions;

const initialState: ChatState = {
  contacts: {
    byId: {},
    allIds: [],
  },
  currentThreadId: undefined,
  threads: {
    byId: {},
    allIds: [],
  },
};

export const useChatStore = create<ChatStore>()(
  devtools(
    immer((set) => ({
      ...initialState,

      // Actions
      getContacts: async () => {
        try {
          const contacts = await chatApi.getContacts({});
          set((state) => {
            state.contacts.byId = objFromArray(contacts);
            state.contacts.allIds = Object.keys(state.contacts.byId);
          });
        } catch (error) {
          console.error('Failed to get contacts:', error);
          throw error;
        }
      },

      getThreads: async () => {
        try {
          const threads = await chatApi.getThreads();
          set((state) => {
            state.threads.byId = objFromArray(threads);
            state.threads.allIds = Object.keys(state.threads.byId);
          });
        } catch (error) {
          console.error('Failed to get threads:', error);
          throw error;
        }
      },

      getThread: async (params) => {
        try {
          const thread = await chatApi.getThread(params);
          if (thread) {
            set((state) => {
              state.threads.byId[thread.id!] = thread;
              if (!state.threads.allIds.includes(thread.id!)) {
                state.threads.allIds.unshift(thread.id!);
              }
            });
            return thread.id;
          }
        } catch (error) {
          console.error('Failed to get thread:', error);
          throw error;
        }
      },

      markThreadAsSeen: async (params) => {
        try {
          await chatApi.markThreadAsSeen(params);
          set((state) => {
            const thread = state.threads.byId[params.threadId];
            if (thread) {
              thread.unreadCount = 0;
            }
          });
        } catch (error) {
          console.error('Failed to mark thread as seen:', error);
          throw error;
        }
      },

      setCurrentThread: (params) => {
        set((state) => {
          state.currentThreadId = params.threadId;
        });
      },

      addMessage: async (params) => {
        try {
          const response = await chatApi.addMessage(params);
          set((state) => {
            const thread = state.threads.byId[response.threadId];
            if (thread) {
              thread.messages.push(response.message);
            }
          });
          return response.threadId;
        } catch (error) {
          console.error('Failed to add message:', error);
          throw error;
        }
      },
      reset: () => {
        set(() => initialState, false, 'reset');
      },
    })),
    { name: 'chat-store' }
  )
);
