import React, { FC, useEffect, useState } from 'react';
import { useCallback } from 'react';
import Truck02Icon from '@untitled-ui/icons-react/build/esm/Truck02';
import LinearProgress from '@mui/material/LinearProgress';
import {
  Stack,
  ButtonBase,
  Avatar,
  Typography,
  Divider,
  Box,
  Collapse,
  SvgIcon,
  Chip,
} from '@mui/material';

import Timeline from '@mui/lab/Timeline';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import LocationOnIcon from '@mui/icons-material/LocationOn';

import type { Vehicle } from 'src/types/logistics';
import type { LngLat } from 'mapbox-gl';

interface SavedLocation {
  id: string;
  lngLat: LngLat;
  description: string;
  locationType?: string;
  siteStatus?: string;
}

interface LocationsMapBoxMarkerProps {
  onDeselect?: () => void;
  onSelect?: (id: string) => void;
  selected?: boolean;
  location?: SavedLocation;
}

export const LocationsMapBoxMarker: FC<LocationsMapBoxMarkerProps> = (props) => {
  const { onDeselect, onSelect, selected, location } = props;
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const handleToggle = useCallback((): void => {
    setIsCollapsed((prevIsCollapsed) => !prevIsCollapsed);
    if (!selected) {
      if (location) {
        onSelect?.(location.id);
      }
    } else {
      onDeselect?.();
    }
  }, [onDeselect, onSelect, selected, location]);
  return (
    <Stack component="li">
      <ButtonBase
        sx={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          p: 2,
          textAlign: 'left',
          width: '100%',
        }}
        onClick={handleToggle}
      >
        <Avatar sx={{ mr: 2 }}>
          <SvgIcon>{<LocationOnIcon />}</SvgIcon>
        </Avatar>
        <div style={{ width: '200px' }}>
          {location?.id && <Typography>{location?.id}</Typography>}
          <Typography
            color="text.secondary"
            variant="body2"
            sx={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {location?.description}
          </Typography>
        </div>
      </ButtonBase>
      <Collapse in={isCollapsed}>
        {location?.locationType && location?.siteStatus && <Divider />}
        {location?.locationType && location?.siteStatus && (
          <Box
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              // alignItems: 'center', // Center align the text horizontally
            }}
          >
              <div style={{ marginBottom: '8px' }}>
                <Typography variant="body2">Location Type</Typography>
                <Chip
                  label={location.locationType}
                  color="primary"
                  sx={{
                    mt: 1,
                    backgroundColor: 'primary.main',
                    color: 'white',
                  }}
                />
              </div>
              <div style={{ marginBottom: '8px' }}>
                <Typography variant="body2">Site Status</Typography>
                <Chip
                  label={location.siteStatus}
                  color="primary"
                  sx={{
                    mt: 1,
                    backgroundColor: 'primary.main',
                    color: 'white',
                  }}
                />
              </div>
          </Box>
        )}
      </Collapse>
    </Stack>
  );
};
