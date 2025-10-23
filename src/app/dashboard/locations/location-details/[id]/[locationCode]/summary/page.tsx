'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { paths } from 'src/paths';
import { Breadcrumbs, Link, Stack, useTheme, Theme, Typography } from '@mui/material';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import { SummaryDetails } from './summary-details';
import { locationsApi } from '@/app/api/locations';
import { LocationSummaryResponse } from '@/types/location-types';
import { storageApi } from '@/app/api/storage';

const Page = () => {
  const params = useParams();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [locationSummaryResponse, setLocationSummaryResponse] = useState<LocationSummaryResponse>();
  const [loading, setLoading] = useState(true);
  const [currentLocationCode, setCurrentLocationCode] = useState<string>(params?.locationCode as string);

  const fetchLocationSummaryData = async () => {
    if (params.id) {
      try {
        setLoading(true);
        const data = await locationsApi.getLocationSummary(params.id as string);
        setLocationSummaryResponse(data);
        if (data.primaryImage?.objectName) {
          storageApi
            .downloadFile(data.primaryImage?.objectName as string)
            .then(image => {
              setLocationSummaryResponse({ ...data, primaryImage: { ...data.primaryImage, downloadUrl: image } });
            })
            .catch(err => {
              console.error(err);
              // showSnackbar('error', err);
            });
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch location summary';
        showSnackbar('error', errorMessage);
        console.error('Error fetching location summary:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchLocationSummaryData();
  }, [params.id]);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack direction='row' justifyItems='center' alignItems='center' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.locations.index} variant='h2'>
                    Locations
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    <Stack direction='row' justifyItems='center' alignItems='center' gap={2}>
                      <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>{currentLocationCode}</Typography>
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
  }, [isMounted, setComponent, locationSummaryResponse]);

  return <>{<SummaryDetails locationSummary={locationSummaryResponse} loading={loading} />}</>;
};

export default Page;
