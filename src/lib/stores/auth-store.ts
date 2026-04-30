import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';
import { unifiedTokenRefreshManager } from 'src/lib/services/unified-token-refresh-manager';
import { refreshTokenCookieService } from 'src/lib/services/refresh-token-cookie-service';
import { AuthUser } from '@/types/user';

// Re-export for backward compatibility
export type User = AuthUser;

export interface AuthSession {
  token: string;
  refreshToken: string;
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
  getRefreshToken: () => Promise<string | null>;

  // Computed
  isTokenExpired: () => boolean;
  shouldRefreshToken: () => boolean;
}

const safeSessionGetItem = (key: string): string | null => {
  if (typeof window === 'undefined') return null;

  try {
    return window.sessionStorage.getItem(key);
  } catch (error) {
    console.error(`Failed to read sessionStorage key "${key}":`, error);
    return null;
  }
};

const safeSessionSetItem = (key: string, value: string): void => {
  if (typeof window === 'undefined') return;

  try {
    window.sessionStorage.setItem(key, value);
  } catch (error) {
    console.error(`Failed to write sessionStorage key "${key}":`, error);
  }
};

const safeSessionRemoveItem = (key: string): void => {
  if (typeof window === 'undefined') return;

  try {
    window.sessionStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to remove sessionStorage key "${key}":`, error);
  }
};

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        user: null as any,
        token: null as any,
        refreshToken: null as any,
        isAuthenticated: false,
        isLoading: false,
        sessionExpiry: null as any,
        expiresAt: null as any,
        verificationData: null as any,
        passwordExpiringSoon: false,
        daysUntilPasswordExpiry: null as any,
        workspaces: [] as any[],

        // Actions
        setAuth: async session => {
          // Store refresh token in httpOnly cookie
          if (session.refreshToken) {
            const cookieSetSuccess = await refreshTokenCookieService.setRefreshToken(session.refreshToken);
            if (!cookieSetSuccess) {
              console.error('Failed to set refresh token cookie');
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

          // Clear password expiry dismissal from localStorage
          if (typeof window !== 'undefined') {
            localStorage.removeItem('passwordExpiryDismissed');
          }

          set(
            {
              user: null,
              token: null,
              refreshToken: null,
              sessionExpiry: null,
              isAuthenticated: false,
              isLoading: false,
              expiresAt: null,
              verificationData: null,
              passwordExpiringSoon: false,
              daysUntilPasswordExpiry: null,
              workspaces: [],
            },
            false,
            'clearAuth'
          );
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
          // With persist middleware, state is automatically restored from sessionStorage
          // We just need to start the token refresh service if we have valid auth data
          const { token, user, isAuthenticated } = get();

          if (token && user && isAuthenticated) {
            // Check if refresh token cookie exists
            const hasRefreshToken = await refreshTokenCookieService.hasRefreshToken();
            if (hasRefreshToken) {
              unifiedTokenRefreshManager.start();
            } else {
              console.warn('No refresh token cookie found, clearing auth state');
              // Clear auth state if no refresh token cookie exists
              await get().clearAuth();
            }
          }
        },

        getRefreshToken: async () => {
          // Get refresh token from httpOnly cookie
          return await refreshTokenCookieService.getRefreshToken();
        },

        // Computed methods
        isTokenExpired: () => {
          const { sessionExpiry } = get();
          if (!sessionExpiry) return true;
          return new Date() > sessionExpiry;
        },

        shouldRefreshToken: () => {
          const { sessionExpiry } = get();
          if (!sessionExpiry) return false;
          // Refresh if token expires in next 5 minutes
          const fiveMinutesFromNow = new Date(Date.now() + 5 * 60 * 1000);
          return fiveMinutesFromNow > sessionExpiry;
        },
      }),
      {
        name: 'auth-store',
        // Persist all necessary state for authentication (excluding refresh token)
        partialize: state => ({
          user: state.user,
          token: state.token,
          // refreshToken: state.refreshToken, // Not persisted - stored in httpOnly cookie
          sessionExpiry: state.sessionExpiry,
          expiresAt: state.expiresAt,
          isAuthenticated: state.isAuthenticated,
          verificationData: state.verificationData,
          passwordExpiringSoon: state.passwordExpiringSoon,
          daysUntilPasswordExpiry: state.daysUntilPasswordExpiry,
          workspaces: state.workspaces,
        }),
        // Custom storage to handle Date objects properly
        storage: {
          getItem: name => {
            let str = safeSessionGetItem(name);
            // One-time fallback: migrate legacy auth state from localStorage.
            if (!str && typeof window !== 'undefined') {
              str = window.localStorage.getItem(name);
              if (str) {
                safeSessionSetItem(name, str);
                window.localStorage.removeItem(name);
              }
            }
            if (!str) return null;
            try {
              const parsed = JSON.parse(str);
              // Convert date strings back to Date objects
              if (parsed.state) {
                if (parsed.state.sessionExpiry) {
                  parsed.state.sessionExpiry = new Date(parsed.state.sessionExpiry);
                }
                if (parsed.state.expiresAt) {
                  parsed.state.expiresAt = new Date(parsed.state.expiresAt);
                }
              }
              return parsed;
            } catch (error) {
              console.error('Failed to parse persisted auth state:', error);
              return null;
            }
          },
          setItem: (name, value) => {
            safeSessionSetItem(name, JSON.stringify(value));
          },
          removeItem: name => {
            safeSessionRemoveItem(name);
            if (typeof window !== 'undefined') {
              window.localStorage.removeItem(name);
            }
          },
        },
        // Handle hydration errors gracefully
        onRehydrateStorage: () => (state, error) => {
          if (error) {
            console.error('Failed to rehydrate auth store:', error);
            // Clear potentially corrupted data
            safeSessionRemoveItem('auth-store');
            if (typeof window !== 'undefined') {
              window.localStorage.removeItem('auth-store');
            }
          } else if (state) {
            // Initialize auth state after successful rehydration
            // Use setTimeout to ensure store is fully initialized
            setTimeout(async () => {
              await state.initialize();
            }, 100);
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
      isAuthenticated: state.isAuthenticated,
      isLoading: state.isLoading,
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
      getRefreshToken: state.getRefreshToken,
    }))
  );
