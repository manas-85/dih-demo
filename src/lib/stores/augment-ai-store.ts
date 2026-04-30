import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

// ── Signal types ──────────────────────────────────────────────────────────────
// Signals carry data + a timestamp so each dispatch is unique (even with identical data).
// Components react to changes via useEffect watching the signal.

interface LoadDashboardSignal {
  dashboard_id: string;
  dashboard_name: string;
  timestamp: number;
}

interface LoadChatDetailsSignal {
  chat_id: string;
  model: string;
  title: string;
  timestamp: number;
}

interface FilterCategorySignal {
  category: string | null;
  timestamp: number;
}

interface SaveDashboardSignal {
  category: string | null;
  timestamp: number;
}

interface RefreshChatHistorySignal {
  model: string;
  timestamp: number;
}

interface ApiCallStartedSignal {
  timestamp: number;
}

// ── State ─────────────────────────────────────────────────────────────────────

interface AugmentAiState {
  // Navigation / Module
  toggleOption: string;
  sidebarExpanded: boolean;

  // Chat lifecycle
  newChatSignal: number;
  activeChatId: string | null;
  refreshChatHistorySignal: RefreshChatHistorySignal | null;

  // Dialogs
  searchDialogOpen: boolean;
  bookmarkDialogOpen: boolean;

  // Dashboard
  showDashboardSignal: number;
  loadDashboardSignal: LoadDashboardSignal | null;
  filterCategorySignal: FilterCategorySignal | null;
  saveDashboardSignal: SaveDashboardSignal | null;
  clearSelectedDashboardSignal: number;

  // API
  apiCallStartedSignal: ApiCallStartedSignal | null;
  loadChatDetailsSignal: LoadChatDetailsSignal | null;
}

// ── Actions ───────────────────────────────────────────────────────────────────

interface AugmentAiActions {
  setToggleOption: (option: string) => void;
  setSidebarExpanded: (expanded: boolean) => void;
  triggerNewChat: () => void;
  setActiveChatId: (id: string | null) => void;
  triggerRefreshChatHistory: (model: string) => void;
  setSearchDialogOpen: (open: boolean) => void;
  setBookmarkDialogOpen: (open: boolean) => void;
  triggerShowDashboard: () => void;
  triggerLoadDashboard: (dashboard_id: string, dashboard_name: string) => void;
  triggerFilterCategory: (category: string | null) => void;
  triggerSaveDashboard: (category: string | null) => void;
  triggerClearSelectedDashboard: () => void;
  triggerApiCallStarted: () => void;
  triggerLoadChatDetails: (chat_id: string, model: string, title: string) => void;
  resetPageSignals: () => void;
}

type AugmentAiStore = AugmentAiState & AugmentAiActions;

// ── Store ─────────────────────────────────────────────────────────────────────

export const useAugmentAiStore = create<AugmentAiStore>()(
  devtools(
    immer((set) => ({
      // Initial state
      toggleOption: 'Insight',
      sidebarExpanded: true,
      newChatSignal: 0,
      activeChatId: null as string | null,
      refreshChatHistorySignal: null as RefreshChatHistorySignal | null,
      searchDialogOpen: false,
      bookmarkDialogOpen: false,
      showDashboardSignal: 0,
      loadDashboardSignal: null as LoadDashboardSignal | null,
      filterCategorySignal: null as FilterCategorySignal | null,
      saveDashboardSignal: null as SaveDashboardSignal | null,
      clearSelectedDashboardSignal: 0,
      apiCallStartedSignal: null as ApiCallStartedSignal | null,
      loadChatDetailsSignal: null as LoadChatDetailsSignal | null,

      // Actions
      setToggleOption: (option: string) => {
        set(
          (state) => {
            state.toggleOption = option;
          },
          false,
          'setToggleOption'
        );
      },

      setSidebarExpanded: (expanded: boolean) => {
        set(
          (state) => {
            state.sidebarExpanded = expanded;
          },
          false,
          'setSidebarExpanded'
        );
      },

      triggerNewChat: () => {
        set(
          (state) => {
            state.newChatSignal += 1;
          },
          false,
          'triggerNewChat'
        );
      },

      setActiveChatId: (id: string | null) => {
        set(
          (state) => {
            state.activeChatId = id;
          },
          false,
          'setActiveChatId'
        );
      },

      triggerRefreshChatHistory: (model: string) => {
        set(
          (state) => {
            state.refreshChatHistorySignal = { model, timestamp: Date.now() };
          },
          false,
          'triggerRefreshChatHistory'
        );
      },

      setSearchDialogOpen: (open: boolean) => {
        set(
          (state) => {
            state.searchDialogOpen = open;
          },
          false,
          'setSearchDialogOpen'
        );
      },

      setBookmarkDialogOpen: (open: boolean) => {
        set(
          (state) => {
            state.bookmarkDialogOpen = open;
          },
          false,
          'setBookmarkDialogOpen'
        );
      },

      triggerShowDashboard: () => {
        set(
          (state) => {
            state.showDashboardSignal += 1;
          },
          false,
          'triggerShowDashboard'
        );
      },

      triggerLoadDashboard: (dashboard_id: string, dashboard_name: string) => {
        set(
          (state) => {
            state.loadDashboardSignal = {
              dashboard_id,
              dashboard_name,
              timestamp: Date.now(),
            };
          },
          false,
          'triggerLoadDashboard'
        );
      },

      triggerFilterCategory: (category: string | null) => {
        set(
          (state) => {
            state.filterCategorySignal = { category, timestamp: Date.now() };
          },
          false,
          'triggerFilterCategory'
        );
      },

      triggerSaveDashboard: (category: string | null) => {
        set(
          (state) => {
            state.saveDashboardSignal = { category, timestamp: Date.now() };
          },
          false,
          'triggerSaveDashboard'
        );
      },

      triggerClearSelectedDashboard: () => {
        set(
          (state) => {
            state.clearSelectedDashboardSignal += 1;
          },
          false,
          'triggerClearSelectedDashboard'
        );
      },

      triggerApiCallStarted: () => {
        set(
          (state) => {
            state.apiCallStartedSignal = { timestamp: Date.now() };
          },
          false,
          'triggerApiCallStarted'
        );
      },

      triggerLoadChatDetails: (chat_id: string, model: string, title: string) => {
        set(
          (state) => {
            state.loadChatDetailsSignal = {
              chat_id,
              model,
              title,
              timestamp: Date.now(),
            };
          },
          false,
          'triggerLoadChatDetails'
        );
      },

      resetPageSignals: () => {
        set(
          (state) => {
            state.loadDashboardSignal = null;
            state.loadChatDetailsSignal = null;
            state.filterCategorySignal = null;
            state.saveDashboardSignal = null;
            state.apiCallStartedSignal = null;
            state.activeChatId = null;
            state.newChatSignal = 0;
            state.showDashboardSignal = 0;
            state.clearSelectedDashboardSignal = 0;
            state.refreshChatHistorySignal = null;
            state.searchDialogOpen = false;
            state.bookmarkDialogOpen = false;
          },
          false,
          'resetPageSignals'
        );
      },
    })),
    { name: 'augment-ai-store' }
  )
);