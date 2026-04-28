'use client';

import React, { useCallback, useEffect } from 'react';
import { Box, Breadcrumbs, Link, Stack, useTheme, useMediaQuery } from '@mui/material';
import { useRouter } from 'next/navigation';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from '@/components/router-link';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from '@/sections/dashboard/users/create-user/nav-info';
import WizardLayout from './components/wizard-layout';
import { getHeroGradient } from '@/custom-components/reusable-functions/functions';
import { paths } from 'src/paths';

// ---------------------------------------------------------------------------
// Standalone page — wraps WizardLayout with full-page chrome
// ---------------------------------------------------------------------------

export default function AIWizardPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const bgGradient = getHeroGradient(theme);
  const router = useRouter();

  const handleDone = useCallback(() => {
    router.push(paths.dashboard.configuration.ticket.index);
  }, [router]);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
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
          subTitle='Configure ticket types using natural language'
          showProjectInfo={false}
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
        // background: bgGradient,
      }}
    >
      <WizardLayout theme={theme} isMobile={isMobile} onDone={handleDone} />
    </Box>
  );
}
