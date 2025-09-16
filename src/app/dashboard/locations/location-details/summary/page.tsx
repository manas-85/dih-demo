'use client';

import React, { useEffect } from 'react';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { paths } from 'src/paths';
import { Breadcrumbs, Link, Stack, useTheme, Theme, Typography } from '@mui/material';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import { SummaryDetails } from './summary-details';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                justifyItems="center"
                alignItems="center"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.index}
                    variant="h2"
                  >
                    Locations
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyItems="center"
                      alignItems="center"
                      gap={2}
                    >
                      <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>FL04A</Typography>
                    </Stack>
                  </Link>
                </Breadcrumbs>
                <FavIcon />
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return <>{<SummaryDetails />}</>;
};

export default Page;
