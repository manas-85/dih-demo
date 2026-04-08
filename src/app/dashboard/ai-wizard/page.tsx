'use client';

import React, { useEffect } from 'react';
import { Box, useTheme, useMediaQuery } from '@mui/material';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from '@/sections/dashboard/ai-wizard/nav-info';
import WizardLayout from './components/wizard-layout';
import { getHeroGradient } from '@/custom-components/reusable-functions/functions';

// ---------------------------------------------------------------------------
// Standalone page — wraps WizardLayout with full-page chrome
// ---------------------------------------------------------------------------

export default function AIWizardPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const bgGradient = getHeroGradient(theme);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="AI Wizard"
          subTitle="Configure ticket types with natural language"
        />,
      );
    }
  }, [isMounted, setComponent]);

  return (
    <Box
      component="main"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 74px)',
        width: '100%',
        background: bgGradient,
      }}
    >
      <WizardLayout theme={theme} isMobile={isMobile} background={bgGradient} />
    </Box>
  );
}
