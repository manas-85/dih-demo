import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Types
export interface TenantInfo {
  id: string;
  name: string;
  domain: string;
  settings: Record<string, unknown>;
}

interface AppStore {
  // State
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  tenant: TenantInfo | null;
  isOnline: boolean;
  notifications: AppNotification[];

  // Actions
  /** Zustand light/dark preference — not MUI palette. Live styling uses Settings + `src/theme`. */
  setThemeMode: (theme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTenant: (tenant: TenantInfo | null) => void;
  setOnlineStatus: (isOnline: boolean) => void;
  addNotification: (notification: Omit<AppNotification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  resetUserState: () => void;
}

interface AppNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  persistent?: boolean;
}

export const useAppStore = create<AppStore>()(
  devtools(
    persist(
      (set): AppStore => ({
        // Initial state
        theme: 'light',
        sidebarCollapsed: false,
        tenant: null as TenantInfo | null,
        isOnline: true,
        notifications: [],

        // Actions
        setThemeMode: (theme: 'light' | 'dark') => {
          set({ theme }, false, 'setThemeMode');
          // Update document class for CSS theming
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', theme === 'dark');
          }
        },

        toggleSidebar: () => {
          set(
            state => ({
              sidebarCollapsed: !state.sidebarCollapsed,
            }),
            false,
            'toggleSidebar'
          );
        },

        setSidebarCollapsed: (collapsed: boolean) => {
          set({ sidebarCollapsed: collapsed }, false, 'setSidebarCollapsed');
        },

        setTenant: (tenant: TenantInfo | null) => {
          set({ tenant }, false, 'setTenant');
        },

        setOnlineStatus: (isOnline: boolean) => {
          set({ isOnline }, false, 'setOnlineStatus');
        },

        addNotification: (notification: Omit<AppNotification, 'id'>) => {
          const id = crypto.randomUUID();
          const newNotification: AppNotification = {
            ...notification,
            id,
            timestamp: new Date(),
            read: false,
          };

          set(
            state => ({
              notifications: [newNotification, ...state.notifications],
            }),
            false,
            'addNotification'
          );
        },

        removeNotification: (id: string) => {
          set(
            state => ({
              notifications: state.notifications.filter(n => n.id !== id),
            }),
            false,
            'removeNotification'
          );
        },

        clearNotifications: () => {
          set({ notifications: [] }, false, 'clearNotifications');
        },

        resetUserState: () => {
          set({ tenant: null, isOnline: true, notifications: [] }, false, 'resetUserState');
        },
      }),
      {
        name: 'app-store',
        partialize: state => ({
          theme: state.theme,
          sidebarCollapsed: state.sidebarCollapsed,
        }),
      }
    ),
    { name: 'AppStore' }
  )
);

// Selectors for optimized subscriptions
/** Zustand light/dark mode only — for MUI palette use `useTheme` from `@mui/material/styles`. */
export const useThemeMode = () => useAppStore(state => state.theme);
export const useSidebar = () =>
  useAppStore(state => ({
    collapsed: state.sidebarCollapsed,
    toggle: state.toggleSidebar,
    setCollapsed: state.setSidebarCollapsed,
  }));
export const useTenant = () => useAppStore(state => state.tenant);
export const useNotifications = () =>
  useAppStore(state => ({
    notifications: state.notifications,
    add: state.addNotification,
    remove: state.removeNotification,
    clear: state.clearNotifications,
  }));
