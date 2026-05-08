import type { FC, ReactNode } from 'react';
import { useCallback, useMemo, useReducer } from 'react';
import { useShallow } from 'zustand/shallow';

import { authApi } from 'src/app/api/auth';
import { useAuthStore } from '@/lib/stores/auth-store';
import { Issuer } from 'src/lib/utils/auth';
import { isMockAuthEnabled } from 'src/lib/utils/jwt';

import { Roles, State } from './auth-context';
import { AuthContext } from './auth-context';

enum ActionType {
  SET_ROLE = 'SET_ROLE',
}

type SetRoleAction = {
  type: ActionType.SET_ROLE;
  payload: {
    role: Roles;
  };
}

type Action = SetRoleAction;

type Handler = (state: State, action: any) => State;

const handlers: Record<ActionType, Handler> = {
  SET_ROLE: (state: State, action: SetRoleAction): State => {
    const { role } = action.payload;
    return {
      ...state,
      role,
    };
  },
};

const reducer = (state: State, action: Action): State =>
  handlers[action.type] ? handlers[action.type](state, action) : state;

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = (props) => {
  const { children } = props;
  const [roleState, dispatch] = useReducer(reducer, {
    isAuthenticated: false,
    isInitialized: false,
    user: null,
    role: Roles.MANAGER,
  });
  const { user, isAuthenticated, isInitializing } = useAuthStore(
    useShallow(state => ({
      user: state.user,
      isAuthenticated: state.isAuthenticated,
      isInitializing: state.isInitializing,
    }))
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<void> => {
      if (!isMockAuthEnabled()) {
        throw new Error('Mock sign-in is disabled in this environment');
      }

      const { accessToken } = await authApi.signIn({ email, password });
      const user = await authApi.me({ accessToken });
      await useAuthStore.getState().setAuth({
        token: accessToken,
        refreshToken: '',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        user,
      });

      const role = (user.role?.toLowerCase() as Roles | undefined) ?? Roles.MANAGER;
      dispatch({ type: ActionType.SET_ROLE, payload: { role } });
    },
    [dispatch]
  );

  const signUp = useCallback(
    async (email: string, name: string, password: string): Promise<void> => {
      if (!isMockAuthEnabled()) {
        throw new Error('Mock sign-up is disabled in this environment');
      }

      const { accessToken } = await authApi.signUp({ email, name, password });
      const user = await authApi.me({ accessToken });
      await useAuthStore.getState().setAuth({
        token: accessToken,
        refreshToken: '',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        user,
      });

      const role = (user.role?.toLowerCase() as Roles | undefined) ?? Roles.MANAGER;
      dispatch({ type: ActionType.SET_ROLE, payload: { role } });
    },
    [dispatch]
  );

  const signOut = useCallback(async (): Promise<void> => {
    await useAuthStore.getState().clearAuth();
    dispatch({ type: ActionType.SET_ROLE, payload: { role: Roles.MANAGER } });
  }, [dispatch]);

  const setRole = useCallback(
    (role: Roles) => {
      const { user, setUser } = useAuthStore.getState();
      if (user) {
        setUser({ ...user, role });
      }
      dispatch({
        type: ActionType.SET_ROLE,
        payload: {
          role,
        },
      });
    },
    [dispatch]
  );

  const forgotPassword = useCallback(async (email: string): Promise<void> => {
    await console.log('Forgot Password');
  }, []);

  const forgotPasswordSubmit = useCallback(
    async (email: string, code: string, newPassword: string) => {
      await console.log('Reset Password');
    },
    []
  );

  const role = useMemo(() => {
    const userRole = user?.role?.toLowerCase() as Roles | undefined;
    return userRole ?? roleState.role;
  }, [user?.role, roleState.role]);

  return (
    <AuthContext.Provider
      value={{
        isInitialized: !isInitializing,
        isAuthenticated,
        user,
        role,
        issuer: Issuer.JWT,
        signIn,
        signUp,
        signOut,
        forgotPassword,
        forgotPasswordSubmit,
        setRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
