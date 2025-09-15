'use client';

import { UiContext } from '@/lib/hooks/use-ui';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Simple UI context provider for auth pages
  const uiContextValue = {
    toggleMenu: () => {
      console.log('Menu toggle (auth context)');
    },
  };

  return (
    <UiContext.Provider value={uiContextValue}>
      {children}
    </UiContext.Provider>
  );
}
