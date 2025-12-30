import { ReactNode, createContext } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

export interface SnackbarData {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string | null;
  top?: string | null;
}

export interface State {
  navComponent: ReactNode;
  openDrawer: boolean;
  changeMenu: boolean;
  changeTheMenu: boolean;
  snackbars: SnackbarData[];
  enableNotification: boolean;
  showAssetDetailsToggle: boolean;
}

// const theme = useTheme();
// const macSize = useMediaQuery(theme.breakpoints.down(1601));

// Safe localStorage access for SSR compatibility
const getLocalStorageItem = (key: string, defaultValue: string): string => {
  if (typeof window === 'undefined') {
    return defaultValue;
  }
  try {
    return localStorage.getItem(key) || defaultValue;
  } catch {
    return defaultValue;
  }
};

export const initialState: State = {
  navComponent: null,
  openDrawer: true,
  changeMenu: false,
  changeTheMenu: false,
  snackbars: [],
  enableNotification: getLocalStorageItem('enableNotification', 'true') === 'true',
  showAssetDetailsToggle: false,
};

export interface UiContextType extends State {
  setComponent: (component: ReactNode) => void;
  clearComponent: () => void;
  toggleDrawer: () => void;
  toggleMenu: () => void;
  showSnackbar: (
    type: 'success' | 'info' | 'warning' | 'error',
    message: string | null,
    top?: string | null
  ) => void;
  hideSnackbar: (id?: string) => void;
  toggleNotification: (enable: boolean) => void;
  setShowAssetDetailsToggle: (show: boolean) => void;
}

export const UiContext = createContext<UiContextType>({
  ...initialState,
  setComponent: () => {},
  clearComponent: () => {},
  toggleDrawer: () => {},
  toggleMenu: () => {},
  showSnackbar: () => {},
  hideSnackbar: () => {},
  toggleNotification: () => {},
  setShowAssetDetailsToggle: () => {},
});
