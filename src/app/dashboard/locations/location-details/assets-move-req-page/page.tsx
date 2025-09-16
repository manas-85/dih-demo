'use client';

import React, { ElementRef, useEffect, useState, MouseEvent } from 'react';
import Popover from '@mui/material/Popover';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import Link from '@mui/material/Link';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { useRouter } from 'src/hooks/use-router';
import { useDialog } from 'src/hooks/use-dialog';
import { Scrollbar } from 'src/components/scrollbar';
import { Grid, Stack, Typography } from '@mui/material';
import AssetRequestForm from './request-form';

const Page = () => {
  const router = useRouter();
  const AssetDetailsDialog = useDialog();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [anchorAssetBtn, setAnchorAssetBtn] = React.useState<null | HTMLElement>(null);
  const openAssetBtn = Boolean(anchorAssetBtn);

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
                    }}
                  >
                    FL04A
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 500,
                    }}
                  >
                    Create Move Request
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <AssetRequestForm />
    </>
  );
};

export default Page;
