'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { DomainConfig } from './types';

const DomainConfigContext = createContext<DomainConfig | null>(null);

export function useDomainConfig(): DomainConfig {
  const config = useContext(DomainConfigContext);
  if (!config) {
    throw new Error(
      'useDomainConfig must be used within a <DomainConfigProvider>.',
    );
  }
  return config;
}

interface DomainConfigProviderProps {
  config: DomainConfig;
  children: ReactNode;
}

export function DomainConfigProvider({
  config,
  children,
}: DomainConfigProviderProps) {
  return (
    <DomainConfigContext.Provider value={config}>
      {children}
    </DomainConfigContext.Provider>
  );
}
