'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { paths } from 'src/paths';
import { Breadcrumbs, Link, Stack, Typography } from '@mui/material';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import { SummaryDetails } from './summary-details';
import { locationsApi } from '@/app/api/locations';
import { LocationMediaFileDto, LocationSummaryResponse } from '@/types/location-types';
import { storageApi } from '@/app/api/storage';

const Page = () => {
  const params = useParams();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [locationSummaryResponse, setLocationSummaryResponse] = useState<LocationSummaryResponse>();
  const [loading, setLoading] = useState(true);
  const locationCode = params?.locationCode as string;

  const fetchLocationSummaryData = useCallback(async () => {
    if (!params.id) return;
    try {
      setLoading(true);
      const data = await locationsApi.getLocationSummary(params.id as string);
      setLocationSummaryResponse(data);

      if (data.primaryImage?.objectName) {
        try {
          const image = await storageApi.downloadFile(data.primaryImage.objectName as string);
          setLocationSummaryResponse(prev =>
            prev && prev.primaryImage
              ? { ...prev, primaryImage: { ...(prev.primaryImage as LocationMediaFileDto), downloadUrl: image } }
              : prev
          );
        } catch {
          // Image download failed silently — placeholder will show
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch location summary';
      showSnackbar('error', errorMessage);
    } finally {
      setLoading(false);
    }
  }, [params.id, showSnackbar]);

  useEffect(() => {
    fetchLocationSummaryData();
  }, [fetchLocationSummaryData]);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <Stack direction="row" justifyItems="center" alignItems="center" gap={1}>
              <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize="small" />}>
                <Link color="text.primary" component={RouterLink} href={paths.dashboard.locations.index} variant="h2">
                  Locations
                </Link>
                <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>{locationCode}</Typography>
              </Breadcrumbs>
              <FavIcon />
            </Stack>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, locationCode]);

  return <SummaryDetails locationSummary={locationSummaryResponse} loading={loading} />;
};

export default Page;
