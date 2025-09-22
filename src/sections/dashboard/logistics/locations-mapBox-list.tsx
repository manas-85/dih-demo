import type { FC } from 'react';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';

import type { Vehicle } from 'src/types/logistics';

import type { LngLat } from 'mapbox-gl';
import { ListItem, ListItemText } from '@mui/material';
import { LocationsMapBoxMarker } from './locations-mapBox-marker';

interface SavedLocation {
  id: string;
  lngLat: LngLat;
  description: string;
  locationType?: string;
  siteStatus?: string;
}

interface LocationsMapBoxListDetailsProps {
  currentVehicleId?: string;
  onVehicleDeselect?: () => void;
  onVehicleSelect?: (vehicleId: string) => void;
  vehicles?: Vehicle[];
  savedLocations?: SavedLocation[];
  onLocationClick?: (lngLat: LngLat, locationId: string) => void;
  currentLocationId?: string;
}

export const LocationsMapBoxList: FC<LocationsMapBoxListDetailsProps> = (props) => {
  const { savedLocations = [], onLocationClick, currentLocationId } = props;

  return (
    <Stack
      component="ul"
      divider={<Divider />}
      sx={{
        borderBottomColor: 'divider',
        borderBottomStyle: 'solid',
        borderBottomWidth: 1,
        listStyle: 'none',
        m: 0,
        p: 0,
      }}
    >
      {savedLocations.map((location, index) => {
        const selected = currentLocationId ? currentLocationId === location.id : false;

        return (
          // <ListItem button key={index} onClick={() => onLocationClick?.(location.lngLat)}>
          //   <ListItemText primary={`Location ${index + 1}`} secondary={location.description} />
          // </ListItem>
          <LocationsMapBoxMarker
            key={index}
            location={location}
            selected={selected}
            onSelect={() => onLocationClick?.(location.lngLat, location.id)}
          />
        );
      })}
    </Stack>
  );
};
