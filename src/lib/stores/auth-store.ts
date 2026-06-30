import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';
import { unifiedTokenRefreshManager } from 'src/lib/services/unified-token-refresh-manager';
import {
  refreshTokenCookieService,
  SessionRefreshError,
} from 'src/lib/services/refresh-token-cookie-service';
import { accessTokenCookieService } from 'src/lib/services/access-token-cookie-service';
import { AuthUser } from '@/types/user';
import { useChatStore } from './chat-store';
import { useKanbanStore } from './kanban-store';
import { useMailStore } from './mail-store';
import { useCalendarStore } from './calendar-store';
import { useAugmentAiStore } from './augment-ai-store';
import { useNotificationStore } from './notification-store';
import { useAppStore } from './app-store';

// Re-export for backward compatibility
export type User = AuthUser;

export interface AuthSession {
  token: string;
  refreshToken?: string;
  expiresAt: Date;
  user: User;
}

interface VerificationData {
  userId: string;
  email: string;
  verifiedAt: string;
  message: string;
  accessToken: string;
  tenantId: string;
}

interface AuthStore {
  // State
  user: User | null;
  token: string | null;
  refreshToken: string | null; // Keep for backward compatibility, but not persisted
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;
  sessionExpiry: Date | null;
  expiresAt?: Date | string;
  verificationData: VerificationData | null;
  passwordExpiringSoon: boolean;
  daysUntilPasswordExpiry: number | null;
  workspaces: number[]; // User's workspace access

  // Actions
  setAuth: (session: AuthSession) => Promise<void>;
  clearAuth: () => Promise<void>;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  updateUserPreferences: (preferences: Partial<User['preferences']>) => void;
  setVerificationData: (data: VerificationData) => void;
  clearVerificationData: () => void;
  setPasswordExpiry: (expiringSoon: boolean, daysUntilExpiry: number | null) => void;
  clearPasswordExpiry: () => void;
  setWorkspaces: (workspaces: number[]) => void;
  initialize: () => Promise<void>;

  // Computed
  isTokenExpired: () => boolean;
  shouldRefreshToken: () => boolean;
}

const safeLocalGetItem = (key: string): string | null => {
  if (typeof window === 'undefined') return null;

  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    console.error(`Failed to read localStorage key "${key}":`, error);
    return null;
  }
};

const safeLocalSetItem = (key: string, value: string): void => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.error(`Failed to write localStorage key "${key}":`, error);
  }
};

const safeLocalRemoveItem = (key: string): void => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to remove localStorage key "${key}":`, error);
  }
};

let _initPromise: Promise<void> | null = null;
const LEGACY_SESSION_MIGRATION_DEADLINE = new Date('2026-06-04T00:00:00.000Z');

const INIT_MAX_RETRIES = 2;
const INIT_RETRY_DELAY_MS = 3000;

async function refreshWithRetry(
  tenantId: string | undefined,
  onSuccess: (result: import('src/lib/services/refresh-token-cookie-service').RefreshSessionResult) => Promise<void>,
  onFailure: () => Promise<void>,
): Promise<void> {
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= INIT_MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        await new Promise((r) => setTimeout(r, INIT_RETRY_DELAY_MS * attempt));
      }
      const result = await refreshTokenCookieService.refreshSession(tenantId);
      await onSuccess(result);
      return;
    } catch (error) {
      lastError = error;
      if (error instanceof SessionRefreshError && error.isTransient) {
        console.warn(`Transient error on init attempt ${attempt + 1}:`, error.message);
        continue;
      }
      break;
    }
  }

  console.error('Session refresh failed after all attempts:', lastError);
  await onFailure();
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        isInitializing: true,
        sessionExpiry: null,
        expiresAt: undefined,
        verificationData: null,
        passwordExpiringSoon: false,
        daysUntilPasswordExpiry: null,
        workspaces: [],

        // Actions
        setAuth: async session => {
          // Store refresh token in httpOnly cookie
          if (session.refreshToken) {
            const cookieSetSuccess = await refreshTokenCookieService.setRefreshToken(session.refreshToken);
            if (!cookieSetSuccess) {
              console.error('Failed to set refresh token cookie');
            }
          }

          // Store access token + tenantId in httpOnly cookies for server-side proxy auth
          if (session.token) {
            const accessCookieSuccess = await accessTokenCookieService.setAccessToken(
              session.token,
              session.user?.tenantId ?? ''
            );
            if (!accessCookieSuccess) {
              console.error('Failed to set access token cookie');
            }
          }

          set(
            {
              user: session.user,
              token: session.token,
              expiresAt: session.expiresAt,
              refreshToken: session.refreshToken, // Keep in memory for backward compatibility
              sessionExpiry: session.expiresAt,
              isAuthenticated: true,
              isLoading: false,
            },
            false,
            'setAuth'
          );

          // Start token refresh service if we have a refresh token and user is authenticated
          if (session.refreshToken && session.user) {
            unifiedTokenRefreshManager.start();
          }
        },

        clearAuth: async () => {
          // Stop token refresh service
          unifiedTokenRefreshManager.stop();

          // Clear refresh token from httpOnly cookie
          const cookieClearSuccess = await refreshTokenCookieService.clearRefreshToken();
          if (!cookieClearSuccess) {
            console.error('Failed to clear refresh token cookie');
          }

          // Clear access token from httpOnly cookie
          const accessClearSuccess = await accessTokenCookieService.clearAccessToken();
          if (!accessClearSuccess) {
            console.error('Failed to clear access token cookie');
          }

          if (typeof window !== 'undefined') {
            document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; secure; samesite=strict';
            document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=strict';

            localStorage.removeItem('authToken');
            localStorage.removeItem('tenantId');
            localStorage.removeItem('user');
            localStorage.removeItem('Banner');
            localStorage.removeItem('Switch');
            localStorage.removeItem('Summary');
            localStorage.removeItem('changeMenu');
            localStorage.removeItem('passwordExpiryDismissed');
            localStorage.removeItem('auth-store');
          }

          set(
            {
              user: null,
              token: null,
              refreshToken: null,
              sessionExpiry: null,
              isAuthenticated: false,
              isLoading: false,
              isInitializing: false,
              expiresAt: undefined,
              verificationData: null,
              passwordExpiringSoon: false,
              daysUntilPasswordExpiry: null,
              workspaces: [],
            },
            false,
            'clearAuth'
          );

          useChatStore.getState().reset();
          useKanbanStore.getState().reset();
          useMailStore.getState().reset();
          useCalendarStore.getState().reset();
          useAugmentAiStore.getState().reset();
          useNotificationStore.getState().reset();
          useAppStore.getState().resetUserState();
        },

        setUser: user => {
          set({ user }, false, 'setUser');
        },

        setLoading: loading => {
          set({ isLoading: loading }, false, 'setLoading');
        },

        updateUserPreferences: preferences => {
          const { user } = get();
          if (user && user.preferences) {
            const updatedUser = {
              ...user,
              preferences: {
                ...user.preferences,
                ...preferences,
              },
            };
            set({ user: updatedUser }, false, 'updateUserPreferences');
          }
        },

        setVerificationData: data => {
          set({ verificationData: data }, false, 'setVerificationData');
        },

        clearVerificationData: () => {
          set({ verificationData: null }, false, 'clearVerificationData');
        },

        setPasswordExpiry: (expiringSoon, daysUntilExpiry) => {
          set(
            {
              passwordExpiringSoon: expiringSoon,
              daysUntilPasswordExpiry: daysUntilExpiry,
            },
            false,
            'setPasswordExpiry'
          );
        },

        clearPasswordExpiry: () => {
          set(
            {
              passwordExpiringSoon: false,
              daysUntilPasswordExpiry: null,
            },
            false,
            'clearPasswordExpiry'
          );
        },

        setWorkspaces: (workspaces) => {
          set({ workspaces }, false, 'setWorkspaces');
        },

        initialize: async () => {
          if (_initPromise) return _initPromise;
          _initPromise = (async () => {
            const { token, user, isAuthenticated } = get();

            if (!isAuthenticated) {
              // Drop stale httpOnly cookies so middleware does not bounce login <-> dashboard.
              await refreshTokenCookieService.clearRefreshToken().catch(() => {});
              await accessTokenCookieService.clearAccessToken().catch(() => {});
              set({ isInitializing: false }, false, 'initializeLoggedOut');
              return;
            }

            // Returning users: show the shell immediately while session refresh runs.
            if (user) {
              set({ isInitializing: false }, false, 'initializeEarlyUnlock');
            }

            try {
              if (token && user && isAuthenticated) {
                // In-memory session still valid — avoid redundant refresh on HMR/remount.
                if (!get().isTokenExpired() && !get().shouldRefreshToken()) {
                  unifiedTokenRefreshManager.start();
                  return;
                }

                try {
                  const sessionResult = await refreshTokenCookieService.refreshSession(user.tenantId);
                  await get().setAuth({
                    token: sessionResult.accessToken,
                    expiresAt: new Date(sessionResult.expiresAt || Date.now() + 15 * 60 * 1000),
                    user: user,
                  });
                } catch (error) {
                  if (error instanceof SessionRefreshError && error.isTransient) {
                    console.warn('Transient error verifying session, keeping current token');
                    unifiedTokenRefreshManager.start();
                  } else {
                    await get().clearAuth();
                  }
                }
              } else if (isAuthenticated && user && !token) {
                await refreshWithRetry(
                  user.tenantId,
                  async (result) => {
                    await get().setAuth({
                      token: result.accessToken,
                      expiresAt: new Date(result.expiresAt || Date.now() + 15 * 60 * 1000),
                      user: user,
                    });
                  },
                  async () => {
                    await get().clearAuth();
                  }
                );
              }
            } finally {
              set({ isInitializing: false }, false, 'initializeComplete');
            }
          })();
          return _initPromise;
        },

        // Computed methods
        isTokenExpired: () => {
          const { sessionExpiry } = get();
          if (!sessionExpiry) return true;
          const expiry =
            sessionExpiry instanceof Date ? sessionExpiry : new Date(sessionExpiry);
          if (Number.isNaN(expiry.getTime())) return true;
          return new Date() > expiry;
        },

        shouldRefreshToken: () => {
          const { sessionExpiry } = get();
          if (!sessionExpiry) return false;
          const expiry =
            sessionExpiry instanceof Date ? sessionExpiry : new Date(sessionExpiry);
          if (Number.isNaN(expiry.getTime())) return true;
          // Refresh if token expires in next 5 minutes
          const fiveMinutesFromNow = new Date(Date.now() + 5 * 60 * 1000);
          return fiveMinutesFromNow > expiry;
        },
      }),
      {
        name: 'auth-store',
        // Persist non-sensitive state only. Token, expiresAt, and sessionExpiry
        // are kept in-memory to mitigate XSS token theft from localStorage.
        // On new tabs the token is silently re-acquired via httpOnly refresh cookie.
        partialize: state => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          verificationData: state.verificationData,
          passwordExpiringSoon: state.passwordExpiringSoon,
          daysUntilPasswordExpiry: state.daysUntilPasswordExpiry,
          workspaces: state.workspaces,
        }),
        // Custom storage to handle Date objects properly
        storage: {
          getItem: name => {
            let str = safeLocalGetItem(name);
            // One-time fallback: migrate legacy auth state from sessionStorage.
            if (
              !str &&
              typeof window !== 'undefined' &&
              new Date() <= LEGACY_SESSION_MIGRATION_DEADLINE
            ) {
              try {
                str = window.sessionStorage.getItem(name);
                if (str) {
                  safeLocalSetItem(name, str);
                  window.sessionStorage.removeItem(name);
                }
              } catch {}
            }
            if (!str) return null;
            try {
              return JSON.parse(str);
            } catch (error) {
              console.error('Failed to parse persisted auth state:', error);
              return null;
            }
          },
          setItem: (name, value) => {
            safeLocalSetItem(name, JSON.stringify(value));
          },
          removeItem: name => {
            safeLocalRemoveItem(name);
          },
        },
        onRehydrateStorage: () => (state, error) => {
          if (error) {
            console.error('Failed to rehydrate auth store:', error);
            safeLocalRemoveItem('auth-store');
          }
          if (state) {
            void state.initialize();
          } else {
            useAuthStore.setState({ isInitializing: false });
          }
        },
      }
    ),
    { name: 'AuthStore' }
  )
);

// Selectors for optimized subscriptions
export const useAuth = () =>
  useAuthStore(
    useShallow(state => ({
      user: state.user,
      role: state.user?.role?.toLowerCase() ?? 'manager',
      isAuthenticated: state.isAuthenticated,
      isLoading: state.isLoading,
      isInitializing: state.isInitializing,
      token: state.token,
      expiresAt: state.expiresAt,
      sessionExpiry: state.sessionExpiry,
      workspaces: state.workspaces,
    }))
  );

export const useAuthActions = () =>
  useAuthStore(
    useShallow(state => ({
      setAuth: state.setAuth,
      clearAuth: state.clearAuth,
      setUser: state.setUser,
      setLoading: state.setLoading,
      updateUserPreferences: state.updateUserPreferences,
      setVerificationData: state.setVerificationData,
      clearVerificationData: state.clearVerificationData,
      setPasswordExpiry: state.setPasswordExpiry,
      clearPasswordExpiry: state.clearPasswordExpiry,
      setWorkspaces: state.setWorkspaces,
      initialize: state.initialize,
    }))
  );
