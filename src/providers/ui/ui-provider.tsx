import type { FC, PropsWithChildren, ReactNode } from 'react';
import { useCallback, useEffect, useReducer } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import type { State } from './ui-context';
import { UiContext, initialState } from './ui-context';

// Safe localStorage utilities for SSR compatibility
const safeLocalStorage = {
  getItem: (key: string, defaultValue: string = ''): string => {
    if (typeof window === 'undefined') {
      return defaultValue;
    }
    try {
      return localStorage.getItem(key) || defaultValue;
    } catch {
      return defaultValue;
    }
  },
  setItem: (key: string, value: string): void => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(key, value);
    } catch {
      // Silently fail if localStorage is not available
    }
  },
};

enum ActionType {
  SET_COMPONENT = 'SET_COMPONENT',
  CLEAR_COMPONENT = 'CLEAR_COMPONENT',
  TOGGLE_DRAWER = 'TOGGLE_DRAWER',
  TOGGLE_MENU = 'TOGGLE_MENU',
  SHOW_SNACKBAR = 'SHOW_SNACKBAR',
  HIDE_SNACKBAR = 'HIDE_SNACKBAR',
  SET_DRAWER_STATE = 'SET_DRAWER_STATE',
  TOGGLE_NOTIFICATION = 'TOGGLE_NOTIFICATION',
  SET_SHOW_ASSET_DETAILS_TOGGLE = 'SET_SHOW_ASSET_DETAILS_TOGGLE',
}

type SetComponentAction = {
  type: ActionType.SET_COMPONENT;
  payload: {
    navComponent: ReactNode;
  };
};

type ClearComponentAction = {
  type: ActionType.CLEAR_COMPONENT;
};

type ToggleDrawerAction = {
  type: ActionType.TOGGLE_DRAWER;
};

type ToggleMenuAction = {
  type: ActionType.TOGGLE_MENU;
};

type ShowSnackbarAction = {
  type: ActionType.SHOW_SNACKBAR;
  payload: {
    id: string;
    type: 'success' | 'info' | 'warning' | 'error';
    message: string | null;
    top: string | null;
  };
};

type HideSnackbarAction = {
  type: ActionType.HIDE_SNACKBAR;
  payload?: {
    id: string;
  };
};

type SetDrawerStateAction = {
  type: ActionType.SET_DRAWER_STATE;
  payload: { openDrawer: boolean };
};

type ToggleNotificationAction = {
  type: ActionType.TOGGLE_NOTIFICATION;
  payload: { browserNotification: boolean };
};

type SetShowAssetDetailsToggleAction = {
  type: ActionType.SET_SHOW_ASSET_DETAILS_TOGGLE;
  payload: { show: boolean };
};

type Action =
  | SetComponentAction
  | ClearComponentAction
  | ToggleDrawerAction
  | ToggleMenuAction
  | ShowSnackbarAction
  | HideSnackbarAction
  | SetDrawerStateAction
  | ToggleNotificationAction
  | SetShowAssetDetailsToggleAction;
  ;
type Handler = (state: State, action: Action) => State;

const handlers: Record<ActionType, Handler> = {
  SET_COMPONENT: (state, action) => {
    if (action.type === ActionType.SET_COMPONENT) {
      return { ...state, navComponent: action.payload.navComponent };
    }
    return state;
  },

  CLEAR_COMPONENT: (state) => ({
    ...state,
    navComponent: null,
  }),

  TOGGLE_DRAWER: (state) => {
    const newOpenDrawer = !state.openDrawer;
    safeLocalStorage.setItem('openDrawer', JSON.stringify(newOpenDrawer));
    return { ...state, openDrawer: newOpenDrawer };
  },

  TOGGLE_MENU: (state: State): State => {
    const storedValue = safeLocalStorage.getItem('changeMenu', 'false');
    const changeMenu = storedValue ? JSON.parse(storedValue) : false;

    return {
      ...state,
      changeMenu: !changeMenu,
    };
  },

  SHOW_SNACKBAR: (state, action) => {
    if (action.type === ActionType.SHOW_SNACKBAR) {
      return {
        ...state,
        snackbars: [
          ...state.snackbars,
          {
            id: action.payload.id,
            type: action.payload.type,
            message: action.payload.message,
            top: action.payload.top,
          },
        ],
      };
    }
    return state;
  },

  HIDE_SNACKBAR: (state, action) => {
    if (action.type === ActionType.HIDE_SNACKBAR) {
      if (action.payload?.id) {
        // Remove specific snackbar by ID
        return {
          ...state,
          snackbars: state.snackbars.filter((snackbar) => snackbar.id !== action.payload!.id),
        };
      }
      // If no ID provided, remove all snackbars (backward compatibility)
      return {
        ...state,
        snackbars: [],
      };
    }
    return state;
  },

  SET_DRAWER_STATE: (state, action) => {
    if (action.type === ActionType.SET_DRAWER_STATE) {
      return {
        ...state,
        openDrawer: action.payload.openDrawer,
      };
    }
    return state;
  },

  TOGGLE_NOTIFICATION: (state, action) => {
    if (action.type === ActionType.TOGGLE_NOTIFICATION) {
      return {
        ...state,
        enableNotification: action.payload.browserNotification,
      };
    }
    return state;
  },

  SET_SHOW_ASSET_DETAILS_TOGGLE: (state, action) => {
    if (action.type === ActionType.SET_SHOW_ASSET_DETAILS_TOGGLE) {
      return { ...state, showAssetDetailsToggle: action.payload.show };
    }
    return state;
  },
};

const reducer = (state: State, action: Action): State =>
  handlers[action.type] ? handlers[action.type](state, action) : state;

export const UiProvider: FC<PropsWithChildren> = ({ children }) => {
  const theme = useTheme();
  const macSize = useMediaQuery(theme.breakpoints.down(1601));

  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    openDrawer: !macSize,
  });

  const toggleNotification = useCallback((enable: boolean) => {
    dispatch({
      type: ActionType.TOGGLE_NOTIFICATION,
      payload: { browserNotification: enable },
    });
  }, []);

  // Effect to automatically close the drawer after 5 seconds when opened
  useEffect(() => {
    if (state.openDrawer && macSize) {
      const timer = setTimeout(() => {
        dispatch({ type: ActionType.TOGGLE_DRAWER });
      }, 5000);

      // Clear timeout if the drawer closes or if macSize changes before the delay completes
      return () => clearTimeout(timer);
    }
  }, [state.openDrawer, macSize]);

  useEffect(() => {
    // Sync the drawer state with macSize changes
    const newOpenDrawer = !macSize;
    safeLocalStorage.setItem('openDrawer', JSON.stringify(newOpenDrawer)); // Update localStorage
    dispatch({
      type: ActionType.SET_DRAWER_STATE,
      payload: { openDrawer: newOpenDrawer },
    });
  }, [macSize]);

  useEffect(() => {
    const storedValue = safeLocalStorage.getItem('changeMenu', 'false');
    const shouldChangeMenu = storedValue === '' || JSON.parse(storedValue);

    const storedDrawer = safeLocalStorage.getItem('openDrawer', 'true');
    const shouldChangeDrawer = storedDrawer === '' || JSON.parse(storedDrawer);

    dispatch({
      type: ActionType.SET_DRAWER_STATE,
      payload: { openDrawer: shouldChangeDrawer },
    });

    dispatch({
      type: ActionType.TOGGLE_MENU,
    });
  }, []);

  const setComponent = useCallback((component: ReactNode) => {
    dispatch({
      type: ActionType.SET_COMPONENT,
      payload: {
        navComponent: component,
      },
    });
  }, []);

  const clearComponent = useCallback(() => {
    dispatch({ type: ActionType.CLEAR_COMPONENT });
  }, []);

  const toggleDrawer = useCallback(() => {
    dispatch({ type: ActionType.TOGGLE_DRAWER });
  }, []);

  const toggleMenu = useCallback(() => {
    dispatch({ type: ActionType.TOGGLE_MENU });
  }, []);

  const showSnackbar = useCallback(
    (
      type: 'success' | 'info' | 'warning' | 'error',
      message: string | null,
      top?: string | null
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      dispatch({
        type: ActionType.SHOW_SNACKBAR,
        payload: {
          id,
          type,
          message,
          top: top ?? '0',
        },
      });
    },
    []
  );

  const hideSnackbar = useCallback((id?: string) => {
    dispatch({ 
      type: ActionType.HIDE_SNACKBAR,
      payload: id ? { id } : undefined,
    });
  }, []);

  const setShowAssetDetailsToggle = useCallback((show: boolean) => {
    dispatch({
      type: ActionType.SET_SHOW_ASSET_DETAILS_TOGGLE,
      payload: { show },
    });
  }, []);

  return (
    <UiContext.Provider
      value={{
        ...state,
        setComponent,
        clearComponent,
        toggleDrawer,
        toggleMenu,
        showSnackbar,
        hideSnackbar,
        toggleNotification,
        setShowAssetDetailsToggle,
      }}
    >
      {children}
    </UiContext.Provider>
  );
};
