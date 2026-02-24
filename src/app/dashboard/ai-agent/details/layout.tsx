'use client';

import React from 'react';
// TODO: ai-agent context does not exist yet - create src/providers/ai-agent/ai-agent-context with AiAgentProvider and useAiAgent
// import { AiAgentProvider } from 'src/contexts/ai-agent/ai-agent-context';
// TODO: ai-agent tab layout does not exist yet - create src/layouts/ai-agent with TabLayout
// import { TabLayout } from 'src/layouts/ai-agent';

export default function Layout({ children }: { children: React.ReactNode }) {
  // TODO: Wrap with AiAgentProvider and TabLayout once they are created
  return (
    <>
      {children}
    </>
  );
}
