'use client';

import React, { Suspense, useEffect } from 'react';
import {
  Box,
  Breadcrumbs,
  Link,
  Stack,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useSearchParams } from 'next/navigation';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from '@/components/router-link';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from '@/sections/dashboard/orchestrator/nav-info';
import NavInfoUsers from '@/sections/dashboard/users/create-user/nav-info';
import WizardLayout from './components/wizard-layout';
import { paths } from 'src/paths';

/**
 * Module: OrchestratorPage — Next.js page for the orchestrator.
 * Renders the WizardLayout inside a Suspense boundary (required by useSearchParams).
 * Switches nav breadcrumbs based on entry context (standalone vs ticket-types).
 */

// ---------------------------------------------------------------------------
// Inner component — uses useSearchParams (requires Suspense boundary)
// ---------------------------------------------------------------------------

/** Inner component that reads search params and renders the wizard layout.
 *  Separated from the page export to satisfy Next.js Suspense boundary
 *  requirements for useSearchParams. */
function OrchestratorContent() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const searchParams = useSearchParams();
  const isTicketContext = searchParams.get('context') === 'ticket-types';

  // ---- Top nav info (changes based on entry context) ----------------------

  useEffect(() => {
    if (!isMounted()) return;

    if (isTicketContext) {
      setComponent(
        <NavInfoUsers
          title={
            <Stack direction="row" gap={1}>
              <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize="small" />}>
                <Link
                  color="text.primary"
                  component={RouterLink}
                  href={paths.dashboard.configuration.ticket.index}
                  variant="h2"
                >
                  Ticket Types
                </Link>
                <Link
                  color="text.primary"
                  variant="h2"
                  sx={{
                    // Overrides the default Link underline from MUI's global styles
                    textDecoration: 'none !important',
                    fontWeight: 'bold',
                    textTransform: 'none',
                  }}
                >
                  Orchestrator
                </Link>
              </Breadcrumbs>
            </Stack>
          }
          subTitle="Configure ticket types using natural language"
          showProjectInfo={false}
        />,
      );
    } else {
      setComponent(
        <NavInfo
          title="Orchestrator"
          showProjectInfo={false}
          subTitle="AI-powered workspace assistant for search, actions, and automation"
        />,
      );
    }
  }, [isMounted, setComponent, isTicketContext]);

  // ========================================================================
  //  Render
  // ========================================================================

  return (
    <Box
      component="main"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        // 74px accounts for the dashboard top nav bar height
        height: 'calc(100vh - 74px)',
        width: '100%',
      }}
    >
      <WizardLayout
        theme={theme}
        isMobile={isMobile}
        showHistory={false}
        hideNewConversation={isTicketContext}
      />
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Page — Suspense boundary required by useSearchParams
// ---------------------------------------------------------------------------

/** Page export — wraps OrchestratorContent in a Suspense boundary. */
export default function OrchestratorPage() {
  return (
    <Suspense>
      <OrchestratorContent />
    </Suspense>
  );
}
