import type { FC, ReactNode } from 'react';
import { useCallback, useEffect, useReducer } from 'react';

import { authApi } from 'src/app/api/auth';
import { useAuthStore } from '@/lib/stores/auth-store';
import type { AuthUser } from 'src/types/user';
import { Issuer } from 'src/lib/utils/auth';

import { Roles, State } from './auth-context';
import { AuthContext, initialState } from './auth-context';

enum ActionType {
  INITIALIZE = 'INITIALIZE',
  SIGN_IN = 'SIGN_IN',
  SIGN_UP = 'SIGN_UP',
  SIGN_OUT = 'SIGN_OUT',
  SET_ROLE = 'SET_ROLE',
}

type InitializeAction = {
  type: ActionType.INITIALIZE;
  payload: {
    isAuthenticated: boolean;
    user: AuthUser | null;
  };
};

type SignInAction = {
  type: ActionType.SIGN_IN;
  payload: {
    user: AuthUser;
  };
};

type SignUpAction = {
  type: ActionType.SIGN_UP;
  payload: {
    user: AuthUser;
  };
};

type SignOutAction = {
  type: ActionType.SIGN_OUT;
};

type SetRoleAction = {
  type: ActionType.SET_ROLE;
  payload: {
    role: Roles;
  };
};

type Action = InitializeAction | SignInAction | SignUpAction | SignOutAction | SetRoleAction;

type Handler = (state: State, action: any) => State;

const handlers: Record<ActionType, Handler> = {
  INITIALIZE: (state: State, action: InitializeAction): State => {
    const { isAuthenticated, user } = action.payload;

    return {
      ...state,
      isAuthenticated,
      isInitialized: true,
      user,
    };
  },
  SIGN_IN: (state: State, action: SignInAction): State => {
    const { user } = action.payload;

    return {
      ...state,
      isAuthenticated: true,
      user,
    };
  },
  SIGN_UP: (state: State, action: SignUpAction): State => {
    const { user } = action.payload;

    return {
      ...state,
      isAuthenticated: true,
      user,
    };
  },
  SET_ROLE: (state: State, action: SetRoleAction): State => {
    const { role } = action.payload;
    return {
      ...state,
      role,
    };
  },
  SIGN_OUT: (state: State): State => ({
    ...state,
    isAuthenticated: false,
    user: null,
  }),
};

const reducer = (state: State, action: Action): State =>
  handlers[action.type] ? handlers[action.type](state, action) : state;

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = (props) => {
  const { children } = props;
  const [state, dispatch] = useReducer(reducer, initialState);

  const initialize = useCallback(async (): Promise<void> => {
    try {
      const { token: accessToken, user: authStoreUser, isAuthenticated } = useAuthStore.getState();
      if (accessToken) {
        const user = authStoreUser ?? (await authApi.me({ accessToken }));

        dispatch({
          type: ActionType.INITIALIZE,
          payload: {
            isAuthenticated: true,
            user,
          },
        });
      } else if (isAuthenticated && authStoreUser) {
        dispatch({
          type: ActionType.INITIALIZE,
          payload: {
            isAuthenticated: true,
            user: authStoreUser,
          },
        });
      } else {
        dispatch({
          type: ActionType.INITIALIZE,
          payload: {
            isAuthenticated: false,
            user: null,
          },
        });
      }
    } catch (err) {
      console.error(err);
      dispatch({
        type: ActionType.INITIALIZE,
        payload: {
          isAuthenticated: false,
          user: null,
        },
      });
    }
    try {
      const userRole = useAuthStore.getState().user?.role;
      const role = userRole?.toLowerCase() as Roles | undefined;
      if (role) {
        dispatch({
          type: ActionType.SET_ROLE,
          payload: {
            role: role,
          },
        });
      } else {
        dispatch({
          type: ActionType.SET_ROLE,
          payload: {
            role: Roles.MANAGER,
          },
        });
      }
    } catch (err) {
      console.error(err);
      dispatch({
        type: ActionType.SET_ROLE,
        payload: {
          role: Roles.MANAGER,
        },
      });
    }
  }, [dispatch]);

  useEffect(
    () => {
      initialize().then(r => console.log(r));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<void> => {
      const { accessToken } = await authApi.signIn({ email, password });
      const user = await authApi.me({ accessToken });
      await useAuthStore.getState().setAuth({
        token: accessToken,
        refreshToken: '',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        user,
      });

      dispatch({
        type: ActionType.SIGN_IN,
        payload: {
          user,
        },
      });
    },
    [dispatch]
  );

  const signUp = useCallback(
    async (email: string, name: string, password: string): Promise<void> => {
      const { accessToken } = await authApi.signUp({ email, name, password });
      const user = await authApi.me({ accessToken });
      await useAuthStore.getState().setAuth({
        token: accessToken,
        refreshToken: '',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        user,
      });

      dispatch({
        type: ActionType.SIGN_UP,
        payload: {
          user,
        },
      });
    },
    [dispatch]
  );

  const signOut = useCallback(async (): Promise<void> => {
    await useAuthStore.getState().clearAuth();
    dispatch({ type: ActionType.SIGN_OUT });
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

  return (
    <AuthContext.Provider
      value={{
        ...state,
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
