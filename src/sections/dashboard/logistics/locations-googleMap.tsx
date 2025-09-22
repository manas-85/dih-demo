import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
  //Drawer,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Box,
  Fab,
  Tooltip,
  Typography,
  Stack,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { googleMapConfig, mapboxConfig } from 'src/config';
import type { Vehicle } from 'src/types/logistics';
import type { FlyToOptions } from 'mapbox-gl';
import { LocationsMapBoxDrawer } from './locations-mapBox-drawer';
import { LogisticsFleetToolbar } from './logistics-fleet-toolbar';
import { LocationsMapBoxList } from './locations-mapBox-list';
import { GoogleMap, LoadScript, Marker, useLoadScript, InfoWindow } from '@react-google-maps/api';
import { MarkerClusterer, SuperClusterAlgorithm } from '@googlemaps/markerclusterer';
import { PlacesAutocomplete } from './places-Autocomplete';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/pro-solid-svg-icons';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import styled from 'styled-components';
import {
  faChevronLeft,
  faTimes,
  faChevronDown,
  faChevronUp,
} from '@fortawesome/pro-solid-svg-icons';

interface StyledSelectWrapperProps {
  show: boolean;
}

const MarkerDetailDrawer = styled.div<{ show: boolean }>`
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
  width: 330px;
  background-color: white;
  border-left: 1px solid #ccc;
  z-index: 3;
  padding: 16px;
  overflow-y: auto; // camelCase
  border-top-left-radius: 20px;
  border-bottom-left-radius: 20px;
  display: ${({ show }) => (show ? 'block' : 'none')};
`;
const BackArrow = styled.a`
  margin-right: 1rem;
  cursor: pointer;
`;

const infoWindowStyle = {
  maxWidth: '200px',
  fontFamily: 'Arial, sans-serif',
  fontSize: '13px',
  lineHeight: '1.4',
};

const paragraphStyle = {
  margin: '4px 0',
};

const boldTextStyle = {
  fontWeight: 'bold',
};
export interface LocationData {
  id: string;
  latitude: number;
  longitude: number;
  locationType?: string;
  siteStatus?: string;
  city?: string;
  state?: string;
  region?: string;
}

interface LogisticsFleetMapProps {
  locationData?: LocationData[];
}

interface GeocodeResult {
  lat: number;
  lng: number;
}

type SelectedLocation = LocationData | GeocodeResult;

const mapContainerStyle = {
  height: 'calc(100vh - 188px)',
  width: '100%',
};

const defaultCenter = {
  lat: 39.3812661305678,
  lng: -97.9222112121185,
};

export const LocationsGoogleMap: FC<LogisticsFleetMapProps> = ({ locationData = [] }) => {
  const router = useRouter();
  const [markers, setMarkers] = useState<{ [key: string]: google.maps.Marker }>({});
  const mapRef = useRef<google.maps.Map | null>(null);
  const clusterer = useRef<MarkerClusterer | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<any | null>(null);
  const [locationsChecked, setLocationsChecked] = useState(true); // State to control location visibility
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]); // State to track selected regions
  const [selectedStates, setSelectedStates] = useState<string[]>([]); // State to track selected state
  const [selectedLocationType, setSelectedLocationType] = useState<string[]>([]); // locationType to track selected locationType
  const [lastSelectedFilter, setLastSelectedFilter] = useState<string | null>(null);
  const [hoveredLocation, setHoveredLocation] = useState<any | null>(null);
  const [focusedMarkerId, setFocusedMarkerId] = useState('');
  const [isMarkerDetailDrawerOpen, setIsMarkerDetailDrawerOpen] = useState(false);
  const [MarkerDetaildrawerContent, setMarkerDetailDrawerContent] = useState<any | null>(null);
  // const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);

  const handleMarkerHover = (location: LocationData) => {
    setHoveredLocation(location);
    setFocusedMarkerId(location.id);
  };

  const handleMarkerOut = () => {
    setHoveredLocation(null);
    setFocusedMarkerId('');
  };

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: googleMapConfig.apiKey,
    libraries: ['places'],
  });
  // Initialize MarkerClusterer if the map has changed
  useEffect(() => {
    if (mapRef.current && !clusterer.current) {
      clusterer.current = new MarkerClusterer({ map: mapRef.current });
    }
  }, [mapRef.current]);

  useEffect(() => {
    if (locationsChecked) {
      clusterer.current?.clearMarkers();
      clusterer.current?.addMarkers(Object.values(markers));
    } else {
      clusterer.current?.clearMarkers();
    }
  }, [markers, locationsChecked]);

  const setMarkerRef = (marker: google.maps.Marker | null, key: string) => {
    if (marker && markers[key]) return;
    if (!marker && !markers[key]) return;

    setMarkers((prev) => {
      if (marker) {
        return { ...prev, [key]: marker };
      } else {
        const newMarkers = { ...prev };
        delete newMarkers[key];
        return newMarkers;
      }
    });
  };

  const handleInfoWindowClose = () => {
    setSelectedLocation(null);
  };

  const handleClick = useCallback((ev: google.maps.MapMouseEvent, location: LocationData) => {
    if (!mapRef.current) return;
    if (!ev.latLng) return;
    console.log('marker clicked:', ev.latLng.toString());
  
    handleInfoWindowClose();
    
    // Give a short delay to ensure the InfoWindow closes before setting the new location
    setTimeout(() => {
      setSelectedLocation(location);
      handleMarkerClick(location);
      if (ev.latLng) {
        mapRef.current?.panTo(ev.latLng);
      }
      mapRef.current?.setZoom(10); // Adjust the zoom level and animation as needed
    }, 0);
  }, []);

  useEffect(() => {
    if (selectedLocation && mapRef.current) {
      const { latitude, longitude } = selectedLocation;
      mapRef.current.panTo({ lat: latitude, lng: longitude });
      mapRef.current.setZoom(10);
    }
  }, [selectedLocation]);

  const handleMarkerClick = (location: LocationData) => {
    setMarkerDetailDrawerContent(location);
    setIsMarkerDetailDrawerOpen(true);
  };

  const handleMarkerDetailDrawerClose = () => {
    setIsMarkerDetailDrawerOpen(false);
    setMarkerDetailDrawerContent(null);
  };

  // Filter and group location data based on selected regions, state and location type
  const filteredLocationData = locationsChecked
    ? lastSelectedFilter === 'region' && selectedRegions.length > 0
      ? locationData.filter(
          (location) =>
            location.region &&
            selectedRegions.includes(location.region) &&
            (!selectedStates.length ||
              (location.state && selectedStates.includes(location.state))) &&
            (!selectedLocationType.length ||
              (location.locationType && selectedLocationType.includes(location.locationType)))
        )
      : lastSelectedFilter === 'state' && selectedStates.length > 0
      ? locationData.filter(
          (location) =>
            location.state &&
            selectedStates.includes(location.state) &&
            (!selectedRegions.length ||
              (location.region && selectedRegions.includes(location.region))) &&
            (!selectedLocationType.length ||
              (location.locationType && selectedLocationType.includes(location.locationType)))
        )
      : lastSelectedFilter === 'locationType' && selectedLocationType.length > 0
      ? locationData.filter(
          (location) =>
            location.locationType &&
            selectedLocationType.includes(location.locationType) &&
            (!selectedRegions.length ||
              (location.region && selectedRegions.includes(location.region))) &&
            (!selectedStates.length || (location.state && selectedStates.includes(location.state)))
        )
      : selectedRegions.length > 0 || selectedStates.length > 0 || selectedLocationType.length > 0
      ? locationData.filter(
          (location) =>
            (selectedRegions.length > 0
              ? location.region && selectedRegions.includes(location.region)
              : true) &&
            (selectedStates.length > 0
              ? location.state && selectedStates.includes(location.state)
              : true) &&
            (selectedLocationType.length > 0
              ? location.locationType && selectedLocationType.includes(location.locationType)
              : true)
        )
      : locationData
    : [];

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Box
        sx={{
          position: 'absolute',
          top: '10px',
          left: '0',
          transform: 'translateX(10px)',
          zIndex: 10,
          width: '330px',
        }}
      >
        <PlacesAutocomplete
          setSelected={setSelectedLocation}
          locationData={locationData}
          locationsChecked={locationsChecked}
          setLocationsChecked={setLocationsChecked}
          selectedRegions={selectedRegions}
          setSelectedRegions={setSelectedRegions}
          selectedStates={selectedStates}
          setSelectedStates={setSelectedStates}
          selectedLocationType={selectedLocationType}
          setSelectedLocationType={setSelectedLocationType}
          lastSelectedFilter={lastSelectedFilter}
          setLastSelectedFilter={setLastSelectedFilter}
        />
      </Box>

      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={defaultCenter}
        zoom={3}
        onLoad={(map) => {
          mapRef.current = map;
        }}
        options={{
          mapTypeControl: true,
          mapTypeControlOptions: {
            position: google.maps.ControlPosition.TOP_RIGHT,
          },
        }}
      >
        {filteredLocationData.map((location) => (
          <Marker
            key={location.id}
            position={{ lat: location.latitude, lng: location.longitude }}
            onLoad={(marker) => setMarkerRef(marker, location.id)}
            onUnmount={() => setMarkerRef(null, location.id)}
            onClick={(ev) => handleClick(ev, location)}
            onMouseOver={() => handleMarkerHover(location)}
            onMouseOut={handleMarkerOut}
          />
        ))}
        {/* {selectedLocation && selectedLocation.id ? (
          <InfoWindow
            anchor={markers[selectedLocation.id]}
            position={{ lat: selectedLocation.latitude, lng: selectedLocation.longitude }}
            onCloseClick={handleInfoWindowClose}
          >
            <div style={infoWindowStyle}>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Location ID:</span> {selectedLocation.id}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Location Type:</span> {selectedLocation.locationType}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>City:</span> {selectedLocation.city}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Region:</span> {selectedLocation.region}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>State:</span> {selectedLocation.state}
              </p>
            </div>
          </InfoWindow>
        ) : (
          hoveredLocation && (
            <InfoWindow
              anchor={markers[focusedMarkerId]}
              position={{ lat: hoveredLocation.latitude, lng: hoveredLocation.longitude }}
              onCloseClick={() => setHoveredLocation(null)}
            >
              <div style={infoWindowStyle}>
                <p style={paragraphStyle}>
                  <span style={boldTextStyle}>Location ID:</span> {hoveredLocation.id}
                </p>
                <p style={paragraphStyle}>
                  <span style={boldTextStyle}>Location Type:</span> {hoveredLocation.locationType}
                </p>
                <p style={paragraphStyle}>
                  <span style={boldTextStyle}>City:</span> {hoveredLocation.city}
                </p>
                <p style={paragraphStyle}>
                  <span style={boldTextStyle}>Region:</span> {hoveredLocation.region}
                </p>
                <p style={paragraphStyle}>
                  <span style={boldTextStyle}>State:</span> {hoveredLocation.state}
                </p>
              </div>
            </InfoWindow>
          )
        )} */}

        {/* {hoveredLocation && (
          <InfoWindow
            anchor={markers[focusedMarkerId]}
            position={{ lat: hoveredLocation.latitude, lng: hoveredLocation.longitude }}
            onCloseClick={() => setHoveredLocation(null)}
          >
            <div style={infoWindowStyle}>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Location ID:</span> {hoveredLocation.id}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Location Type:</span> {hoveredLocation.locationType}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>City:</span> {hoveredLocation.city}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Region:</span> {hoveredLocation.region}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>State:</span> {hoveredLocation.state}
              </p>
            </div>
          </InfoWindow>
        )} */}
        {selectedLocation && selectedLocation.id && (
          <InfoWindow
            anchor={markers[selectedLocation.id]}
            position={{ lat: selectedLocation.latitude, lng: selectedLocation.longitude }}
            onCloseClick={handleInfoWindowClose}
          >
            <div style={infoWindowStyle}>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Location ID:</span> {selectedLocation.id}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Location Type:</span> {selectedLocation.locationType}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>City:</span> {selectedLocation.city}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Region:</span> {selectedLocation.region}
              </p>
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>State:</span> {selectedLocation.state}
              </p>
            </div>
          </InfoWindow>
        )}
        <MarkerDetailDrawer show={isMarkerDetailDrawerOpen}>
          {MarkerDetaildrawerContent && (
            <>
              <BackArrow onClick={handleMarkerDetailDrawerClose}>
                <FontAwesomeIcon icon={faChevronLeft} />
              </BackArrow>
              <Stack
                spacing={1}
                mt={2}
              >
                <Typography
                  sx={{ mb: '16px !important' }}
                  variant="h6"
                >
                  Location Details
                </Typography>
                <Typography>
                  <strong>Location ID:</strong> {MarkerDetaildrawerContent.id}
                </Typography>
                <Typography>
                  <strong>Location Type:</strong> {MarkerDetaildrawerContent.locationType}
                </Typography>
                <Typography>
                  <strong>City:</strong> {MarkerDetaildrawerContent.city}
                </Typography>
                <Typography>
                  <strong>Region:</strong> {MarkerDetaildrawerContent.region}
                </Typography>
                <Typography>
                  <strong>State:</strong> {MarkerDetaildrawerContent.state}
                </Typography>
                <Typography>
                  <strong>Lat, Long:</strong> {MarkerDetaildrawerContent.latitude},{' '}
                  {MarkerDetaildrawerContent.longitude}
                </Typography>
              </Stack>
            </>
          )}
        </MarkerDetailDrawer>
      </GoogleMap>
    </>
  );
};
