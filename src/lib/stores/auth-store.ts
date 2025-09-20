import {create} from 'zustand';
import {devtools, persist} from 'zustand/middleware';
import {tokenRefreshService} from 'src/lib/services/token-refresh-service';

// Types
export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    tenantId: string;
    tenantName: string;
    firstName?: string;
    lastName?: string;
    isActive?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
    isSystemAdmin?: boolean;
    profileImage?: string;
    preferences?: {
        theme: 'light' | 'dark';
        notifications: boolean;
        language: string;
    };
}

export interface AuthSession {
    token: string;
    refreshToken: string;
    expiresAt: Date;
    user: User;
}

interface AuthStore {
    // State
    user: User | null;
    token: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    sessionExpiry: Date | null;
    expiresAt?: Date | string;

    // Actions
    setAuth: (session: AuthSession) => void;
    clearAuth: () => void;
    setUser: (user: User) => void;
    setLoading: (loading: boolean) => void;
    updateUserPreferences: (preferences: Partial<User['preferences']>) => void;
    initialize: () => void;

    // Computed
    isTokenExpired: () => boolean;
    shouldRefreshToken: () => boolean;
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
                sessionExpiry: null,
                expiresAt: null,

                // Actions
                setAuth: session => {
                    set(
                        {
                            user: session.user,
                            token: session.token,
                            expiresAt: session.expiresAt,
                            refreshToken: session.refreshToken,
                            sessionExpiry: session.expiresAt,
                            isAuthenticated: true,
                            isLoading: false,
                        },
                        false,
                        'setAuth'
                    );

                    // Store tokens in localStorage for API client (simplified storage)
                    if (typeof window !== 'undefined') {
                        localStorage.setItem('authToken', session.token);
                        localStorage.setItem('tenantId', session.user.tenantId);
                        localStorage.setItem('user', JSON.stringify(session.user));
                        localStorage.setItem('refreshToken', JSON.stringify(session.refreshToken));
                        localStorage.setItem('expiresAt', session.expiresAt.toISOString());
                        localStorage.setItem('sessionExpiry', session.expiresAt.toISOString());
                        // Note: Refresh token will be stored in httpOnly cookie by server
                        // localStorage.setItem('refreshToken', session.refreshToken);
                    }

                    // Start token refresh service if we have a refresh token and user is authenticated
                    if (session.refreshToken && session.user) {
                        tokenRefreshService.start();
                    }
                },

                clearAuth: () => {
                    // Stop token refresh service
                    tokenRefreshService.stop();

                    set(
                        {
                            user: null,
                            token: null,
                            refreshToken: null,
                            sessionExpiry: null,
                            isAuthenticated: false,
                            isLoading: false,
                            expiresAt: null,
                        },
                        false,
                        'clearAuth'
                    );

                    // Clear tokens from localStorage (simplified cleanup)
                    if (typeof window !== 'undefined') {
                        localStorage.removeItem('authToken');
                        localStorage.removeItem('tenantId');
                        localStorage.removeItem('user');
                        localStorage.removeItem('expiresAt');
                        localStorage.removeItem('sessionExpiry');
                        // Note: Refresh token in httpOnly cookie will be cleared by server
                        // localStorage.removeItem('refreshToken');
                    }
                },

                setUser: user => {
                    set({user}, false, 'setUser');
                },

                setLoading: loading => {
                    set({isLoading: loading}, false, 'setLoading');
                },

                updateUserPreferences: preferences => {
                    const {user} = get();
                    if (user && user.preferences) {
                        const updatedUser = {
                            ...user,
                            preferences: {
                                ...user.preferences,
                                ...preferences,
                            },
                        };
                        set({user: updatedUser}, false, 'updateUserPreferences');
                    }
                },

                initialize: () => {
                    if (typeof window !== 'undefined') {
                        const token = localStorage.getItem('authToken');
                        const refreshToken = localStorage.getItem('refreshToken');
                        const userStr = localStorage.getItem('user');
                        const expiresAtStr = localStorage.getItem('expiresAt');
                        const sessionExpiryStr = localStorage.getItem('sessionExpiry');

                        if (token && userStr) {
                            try {
                                const user = JSON.parse(userStr);
                                const expiresAt = expiresAtStr ? new Date(expiresAtStr) : null;
                                const sessionExpiry = sessionExpiryStr ? new Date(sessionExpiryStr) : expiresAt;

                                set({
                                    token,
                                    refreshToken,
                                    user,
                                    expiresAt,
                                    sessionExpiry,
                                    isAuthenticated: true,
                                    isLoading: false,
                                }, false, 'initialize');

                                // Start token refresh service after proper initialization
                                if (token && user) {
                                    tokenRefreshService.start();
                                }
                            } catch (error) {
                                console.error('Failed to parse user from localStorage:', error);
                                // Clear invalid data
                                localStorage.removeItem('authToken');
                                localStorage.removeItem('refreshToken');
                                localStorage.removeItem('user');
                                localStorage.removeItem('expiresAt');
                                localStorage.removeItem('sessionExpiry');
                            }
                        }
                    }
                },

                // Computed methods
                isTokenExpired: () => {
                    const {sessionExpiry} = get();
                    if (!sessionExpiry) return true;
                    return new Date() > sessionExpiry;
                },

                shouldRefreshToken: () => {
                    const {sessionExpiry} = get();
                    if (!sessionExpiry) return false;
                    // Refresh if token expires in next 5 minutes
                    const fiveMinutesFromNow = new Date(Date.now() + 5 * 60 * 1000);
                    return fiveMinutesFromNow > sessionExpiry;
                },
            }),
            {
                name: 'auth-store',
                partialize: state => ({
                    user: state.user,
                    token: state.token,
                    refreshToken: state.refreshToken,
                    sessionExpiry: state.sessionExpiry,
                    isAuthenticated: state.isAuthenticated,
                }),
            }
        ),
        {name: 'AuthStore'}
    )
);

// Selectors for optimized subscriptions
export const useAuth = () =>
    useAuthStore(state => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        isLoading: state.isLoading,
        token: state.token,
        expiresAt:state.expiresAt,
        sessionExpiry: state.sessionExpiry
    }));

export const useAuthActions = () =>
    useAuthStore(state => ({
        setAuth: state.setAuth,
        clearAuth: state.clearAuth,
        setUser: state.setUser,
        setLoading: state.setLoading,
        updateUserPreferences: state.updateUserPreferences,
        initialize: state.initialize,
    }));

