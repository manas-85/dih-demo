'use client';

import React, { Suspense, useEffect, useMemo } from 'react';
import {
  Box,
  Breadcrumbs,
  Link,
  Stack,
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
import WorkstreamLayout from './components/workstream/workstream-layout';
import { DomainConfigProvider } from './domains/context';
import { fieldforceDomainConfig } from './domains/fieldforce';
import { useResponsiveLayout } from './hooks/use-responsive-layout';

function OrchestratorContent() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent, clearComponent } = useUI<UiContextType>();
  const searchParams = useSearchParams();
  const { page } = fieldforceDomainConfig;
  const responsive = useResponsiveLayout();

  const matchedRule = useMemo(
    () =>
      page.contextRules.find(
        (rule) => searchParams.get(rule.paramKey) === rule.paramValue,
      ),
    [page.contextRules, searchParams],
  );

  useEffect(() => {
    if (!isMounted()) return;

    // On smaller screens (below lg) the navComponent renders as a separate
    // row below the icon bar, consuming vertical space that causes a double
    // scroll. The orchestrator has its own ChatToolbar, so we explicitly
    // clear the NavInfo on those viewports.
    if (responsive.isBelowLg) {
      clearComponent();
      return;
    }

    if (matchedRule) {
      setComponent(
        <NavInfoUsers
          title={
            <Stack direction="row" gap={1}>
              <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize="small" />}>
                {matchedRule.breadcrumbs.map((crumb) =>
                  crumb.href ? (
                    <Link
                      key={crumb.label}
                      color="text.primary"
                      component={RouterLink}
                      href={crumb.href}
                      variant="h2"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <Link
                      key={crumb.label}
                      color="text.primary"
                      variant="h2"
                      sx={{
                        textDecoration: 'none !important',
                        fontWeight: 'bold',
                        textTransform: 'none',
                      }}
                    >
                      {crumb.label}
                    </Link>
                  ),
                )}
              </Breadcrumbs>
            </Stack>
          }
          subTitle={matchedRule.subtitle}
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
  }, [isMounted, setComponent, clearComponent, matchedRule, responsive.isBelowLg]);

  return (
    <DomainConfigProvider config={fieldforceDomainConfig}>
      <Box
        component="main"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: {
            xs: 'calc(100dvh - 49px)',
            sm: 'calc(100dvh - 73px)',
            lg: 'calc(100dvh - 73px)',
          },
          overflow: 'hidden',
          width: '100%',
        }}
      >
        <WorkstreamLayout
          theme={theme}
          showHistory
        />
      </Box>
    </DomainConfigProvider>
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
