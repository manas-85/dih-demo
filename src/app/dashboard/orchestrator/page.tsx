'use client';

import React, { useEffect, useState } from 'react';
import { Box, useTheme } from '@mui/material';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from '@/sections/dashboard/orchestrator/nav-info';
import { getHeroGradient } from './utils/theme-helpers';
import OrchestratorChat from './components/orchestrator-chat';
import type { ExecutionMode } from './types/orchestrator';

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function OrchestratorPage() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('orchestrate');
  const bgGradient = getHeroGradient(theme, executionMode);

  // ---- Top nav info -------------------------------------------------------

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Orchestrator"
          showProjectInfo={false}
          subTitle="AI-powered workspace assistant for search, actions, and automation"
        />,
      );
    }
  }, [isMounted, setComponent]);

  // ========================================================================
  //  Render
  // ========================================================================

  return (
    <Box
      component="main"
      sx={{
        height: 'calc(100vh - 74px)',
        width: '100%',
        background: bgGradient,
        transition: 'background 0.4s ease',
      }}
    >
      <OrchestratorChat
        showToolbar
        showHistory
        showLandingHero
        hideQuota
        executionModeInToolbar
        showContextPanel={false}
        initialExecutionMode={executionMode}
        onExecutionModeChange={setExecutionMode}
      />
    </Box>
  );
}
