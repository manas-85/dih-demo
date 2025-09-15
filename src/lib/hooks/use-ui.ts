'use client';

import { useContext, createContext } from 'react';

// Simple UI context for menu toggle functionality
interface UiContextType {
  toggleMenu: () => void;
}

// Create a simple context (in a real app, this would be in a separate context file)
export const UiContext = createContext<UiContextType>({
  toggleMenu: () => {},
});

export const useUI = <T = UiContextType>() => useContext(UiContext) as T;
