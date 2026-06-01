'use client';

import { createContext, useContext } from 'react';
import type { ExecutionMode } from '../../types/orchestrator';

interface ExecutionModeContextValue {
  executionMode: ExecutionMode;
  setExecutionMode: (mode: ExecutionMode) => void;
  locked: boolean;
}

const ExecutionModeContext = createContext<ExecutionModeContextValue | null>(null);

export const ExecutionModeProvider = ExecutionModeContext.Provider;

export function useExecutionMode(): ExecutionModeContextValue {
  const ctx = useContext(ExecutionModeContext);
  if (!ctx) {
    throw new Error('useExecutionMode must be used within an <ExecutionModeProvider>.');
  }
  return ctx;
}
